// A read or NPC selection can ask for the same relationships many times.
// Group only candidate receipts, in journal order. Ownership, success, expiry
// and visibility still belong to the individual rules on every query.
const index=Symbol('history for one read');

export function historyView(state,arts,checks,reading){
 const rows=reading?{social:[],parties:[],rescue:[],mentorships:[],commitments:[],demonstrations:[],professional:new Map(),legacyShifts:[]}:null;
 // The view is private to this synchronous read. Neither a new draft nor a
 // spread of the state carries the index into a changed campaign.
 Object.defineProperty(state,index,{value:{arts,checks,...rows}});
 return rows;
}

export function collectRelationships(rows,id,h){
 const r=h.result,x=r.social;
 if(x)rows.social.push(h);
 if(r.occupation?.actorId||r.discovery?.practice)rows.demonstrations.push(h);
 const practitioner=professionalActor(r);
 if(practitioner){
  let events=rows.professional.get(practitioner);
  if(!events)rows.professional.set(practitioner,events=[]);
  events.push(r);
 }else if(legacyShift(id,r))rows.legacyShifts.push(r);
 if(x?.party)rows.parties.push([id,h]);
 if(r.movement||r.health?.fieldAid||h.encounterAction?.intent==='treat'||h.encounterAction?.intent==='request-care')rows.rescue.push(h);
 if(x?.mentorship||r.occupation?.mentorship||r.trainingMentorship?.id)rows.mentorships.push(h);
 if(r.commitment||x?.commitment||r.gameplayService?.length||x?.dialogue?.completedServices?.length)rows.commitments.push(h);
}

// Standalone planners still operate directly on their supplied history.
export const socialHistory=s=>s[index]?.social??Object.values(s.history??{});
// Rescue permissions need only completed treatment and departure receipts.
export const rescueHistory=s=>s[index]?.rescue??Object.values(s.history??{});
export const partyHistory=s=>s[index]?.parties??Object.entries(s.history??{});
export const demonstrationHistory=s=>s[index]?.demonstrations??Object.values(s.history??{});
export const mentorshipHistory=s=>s[index]?.mentorships??Object.values(s.history??{});
export const commitmentHistory=s=>s[index]?.commitments??Object.values(s.history??{});
export const artHistory=s=>s[index]?.arts??Object.values(s.history??{});
export const hasSkillReceipt=h=>Object.hasOwn(h.result,'check')||Object.hasOwn(h,'resistance')||
 Object.hasOwn(h,'priorPractice')||Object.hasOwn(h.result.combat??{},'fighting');
export const checkHistory=s=>s[index]?.checks??Object.values(s.history??{}).filter(hasSkillReceipt);

// A customer who ordered a piece, a teacher, an expedition partner and a
// trainee in the same guild are not the practitioner named on this receipt.
function professionalActor(r){
 if(r.occupation)return r.occupation.actorId;
 if(r.discovery?.practice)return r.discovery.practice.actorId;
 const x=r.inventory;
 if(x?.kind==='craft')return x.creation?.maker??(x.commission?.independent?x.commission.maker:undefined);
}
// Early player receipts lack worker and target IDs. Count only a
// successful, paid, skill-bearing player action with matching work terms
// and a single possible player. Never infer ownership from a request name.
// These records are descriptive only, outside demonstrationHistory.
function legacyShift(id,r){
 const x=r.occupation;
 return !!x&&!x.actorId&&!x.targetId&&!r.npcAction&&!r.concurrent&&r.success===true&&
  !!x.skill&&!x.qualification&&x.coinDelta>0&&
  (!!r.gameplaySpan||r.gameplayActivity?.steps?.[0]===id);
}
function* personalReceipts(s,actorId){
 const byActor=s[index]?.professional;
 const legacy=byActor?s[index].legacyShifts:[];
 if(byActor)yield* byActor.get(actorId)??[];
 else for(const id in s.history){
  const r=s.history[id].result;
  if(professionalActor(r)===actorId)yield r;
  else if(legacyShift(id,r))legacy.push(r);
 }
 if(!legacy.length||s.actors[actorId]?.agency||s.actors[actorId]?.controller!=='player'||
    Object.entries(s.actors).some(([id,a])=>id!==actorId&&!a.agency))return;
 const terms=(profession,skill,seconds,net)=>JSON.stringify([profession,skill,seconds,net]);
 const paid=new Set(),ambiguous=new Set();
 for(const t of Object.values(s.targets)){
  const p=t.profession;
  if(!p?.skill||p.wage<=p.fee||!t.progress)continue;
  const key=terms(p.profession,p.skill,p.seconds,p.wage-p.fee);
  if(p.kind==='work'&&!p.supportFor&&!p.surveyReport&&!p.premium)paid.add(key);
  else ambiguous.add(key);
 }
 for(const r of legacy){
  const x=r.occupation,key=terms(x.profession,x.skill,r.elapsed,x.coinDelta);
  if(paid.has(key)&&!ambiguous.has(key))yield r;
 }
}
function professionalActivity(s,r,actorId){
 const x=r.occupation??r.discovery?.practice;
 if(x){
  if(r.occupation&&!x.actorId&&!x.targetId)return {profession:x.profession,kind:'work'};
  const t=s.targets[x.targetId],p=r.occupation?t?.profession:t?.context?.research?.practice;
  if(!p||p.profession!==x.profession||p.supportFor)return;
  if(!r.occupation)return {profession:x.profession,kind:'research'};
  if(!['work','apprentice','qualify'].includes(p.kind))return;
  return {profession:x.profession,kind:p.kind};
 }
 const {creation,commission}=r.inventory;
 if(!creation){
  // Failed personal orders can still identify the worker. Ordinary failed
  // craft receipts without a maker cannot safely be attributed to anyone.
  const order=s.targets[commission?.id]?.goods?.commission;
  if(r.success||order?.maker!==actorId||order.work!==commission.work)return;
  const recipe=s.targets[order.work]?.goods?.recipe;
  return {profession:s.goods?.recipes[recipe]?.creation?.profession,kind:'craft'};
 }
 const made=s.goods?.items[creation.item]?.creationRecord;
 if(!r.success||!made||made.maker!==actorId||made.revision!==r.revision||made.design!==creation.design)return;
 const order=s.goods.commissions?.[commission?.id];
 const delivered=commission?.status==='complete'&&order?.status==='complete'&&
  order.maker===actorId&&order.completed===r.revision&&order.item===creation.item;
 return {profession:s.goods.recipes[made.design]?.creation?.profession,kind:delivered?'commission':'craft'};
}

// One summary per held profession. No persistence, automatic advancement or
// recipient identities. Include time actually spent on failed attempts and
// concurrent work, without adding that duration to the world's clock.
export function professionalHistory(s,actorId){
 const actor=s.actors[actorId],career=actor?.career;
 if(!career||!Object.keys(career).length)return {};
 const result=new Map(),seen=new Set();
 for(const r of personalReceipts(s,actorId)){
  const revision=r.revision;
  if(r.status!=='committed'||typeof r.success!=='boolean'||!Number.isSafeInteger(revision)||
     revision<=0||revision>s.revision||seen.has(revision))continue;
  const event=professionalActivity(s,r,actorId);
  if(!event?.profession||!Object.hasOwn(career,event.profession))continue;
  seen.add(revision);
  const {profession,kind}=event;
  let h=result.get(profession);
  if(!h){
   h={attempts:0,successes:0,paidShifts:0,lessons:0,supervisedLessons:0,exams:0,crafts:0,deliveries:0,research:0,
    seconds:0,firstRevision:revision,lastRevision:0};
   result.set(profession,h);
  }
  h.attempts++;
  if(Number.isSafeInteger(r.elapsed)&&r.elapsed>0)h.seconds+=r.elapsed;
  h.firstRevision=Math.min(h.firstRevision,revision);
  if(revision>h.lastRevision){
   h.lastRevision=revision;h.lastActivity=kind;
   const at=r.concurrent?.completedAt;
   if(Number.isSafeInteger(at)&&at>=0&&at<=s.time)h.lastAt=at;else delete h.lastAt;
  }
  if(!r.success)continue;
  h.successes++;
  if(kind==='work'&&r.occupation.coinDelta>0)h.paidShifts++;
  if(kind==='qualify'&&r.occupation.qualification)h.exams++;
  if(kind==='apprentice'){
   h.lessons++;
   if(r.occupation.mentorship)h.supervisedLessons++;
  }
  if(kind==='research')h.research++;
  if(kind==='craft'||kind==='commission')h.crafts++;
  if(kind==='commission')h.deliveries++;
 }
 // A participant's own memory may give the exact completion time of an
 // ordinary NPC shift. Elapsed duration alone cannot date a legacy action.
 for(const h of result.values())if(h.lastAt===undefined&&actor.agency){
  const at=actor.agency.memory.find(m=>m.actorId===actorId&&m.revision===h.lastRevision)?.time;
  if(Number.isSafeInteger(at)&&at>=0&&at<=s.time)h.lastAt=at;
 }
 return Object.fromEntries(result);
}

// Planners and historical practice never append receipts. Clone every
// mutable part of the world, borrowing the journal only until resolution.
export function planningDraft(s){
 const n=structuredClone({...s,history:undefined});
 n.history=s.history;
 return n;
}

// A file or provider transaction owns its fresh JSON parse. Its opening
// journal cannot alias live actors, targets or new receipts. Keep those
// receipts together with the changing world when cloning the next draft.
// Never opt in caller-owned states, public snapshots or subsequent calls.
const transactions=new WeakMap();
export function withParsedHistory(s,run){
 const scope={base:s.history};
 transactions.set(s.history,{scope,added:[]});
 try{return run(s);}
 finally{
  transactions.delete(s.history);
  scope.base=null;
 }
}
export function actionDraft(s,id,continuation){
 const working=transactions.get(s.history);
 // After the first wait owns a fully detached draft, the remaining cuts
 // are private to a single synchronous calendar. Retain that draft's
 // journal and registries. No caller can hold an intermediate state.
 // Keep prior and current actor, financial and native records separate.
 if(continuation){
  const {actorId,targetId,partner}=continuation;
  const {history,targets,actors,world,...dynamic}=s,shared={};
  for(const key of Object.keys(dynamic))if(key.endsWith('Laws')||['inheritanceCatalog','inheritancePools','wildSpecies','backgrounds'].includes(key)){
   shared[key]=dynamic[key];delete dynamic[key];
  }
  // Only the independently prepared participants have an action here.
  // The rest of the private draft stays in place between consecutive cuts.
  const n=Object.assign(structuredClone(dynamic),shared,{history,targets,actors:{...actors}});
  for(const who of [actorId,partner])if(who)n.actors[who]=structuredClone(actors[who]);
  if(targets[targetId])targets[targetId]=structuredClone(targets[targetId]);
  if(world!==undefined)n.world=world;
  if(working?.scope.base)working.added.push(id);
  return n;
 }
 if(!working?.scope.base)return structuredClone(s);
 const {scope,added}=working,tail={};
 for(const key of added)tail[key]=s.history[key];
 const n=structuredClone({...s,history:tail});
 n.history={...scope.base,...n.history};
 transactions.set(n.history,{scope,added:[...added,id]});
 return n;
}
