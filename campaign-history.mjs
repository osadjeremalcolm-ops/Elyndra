// A read or NPC selection can ask for the same relationships many times.
// Group only candidate receipts, in journal order. Ownership, success, expiry
// and visibility still belong to the individual rules on every query.
const index=Symbol('history for one read');

function relationshipRows(){
 return {nativeByActor:new Map(),social:[],loans:[],parties:[],rescue:[],mentorships:[],commitments:[],demonstrations:[],professional:new Map(),legacyShifts:[]};
}

export function historyView(state,arts,checks,reading){
 const rows=reading?relationshipRows():null;
 // The view is private to this synchronous read. Neither a new draft nor a
 // spread of the state carries the index into a changed campaign.
 Object.defineProperty(state,index,{value:{arts,checks,...rows}});
 return rows;
}

export function collectRelationships(rows,id,h){
 const r=h.result,x=r.social;
 if(h.energyUse)group(rows.nativeByActor,h.energyUse.actorId,h);
 else if(h.encounterAction?.intent?.startsWith('cultivate-'))group(rows.nativeByActor,h.encounterAction.actorId,h);
 else if(r.world){
  for(const kind of biographyKinds)if(r.world[kind])for(const [actor,row] of Object.entries(r.world[kind]))
   if(row?.resourcePractice||r.world.personalArts?.some(x=>x.owner===actor))group(rows.nativeByActor,actor,h);
 }
 if(x)rows.social.push(h);
 if(x?.loan)rows.loans.push(h);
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

// One synchronous wait. Keep the opening journal and the first detached
// draft distinct: an ordinary caller may own the former, and the first
// request can have a numeric key that precedes older entries. Subsequent
// cuts append only passage-* and routine-* keys to the private journal.
// Use journal identity so plans with a contextual target see the same
// completed work. No decisions, availability or remaining uses are cached.
const calendarRows=new WeakMap();
function group(map,id,h){
 if(id===undefined)return;
 let list=map.get(id);
 if(!list)map.set(id,list=[]);
 list.push(h);
}
function collectCalendar(rows,id,h,targets){
 collectRelationships(rows,id,h);
 const r=h.result;
 group(rows.demonstrationsByActor,(r.occupation??r.discovery?.practice)?.actorId,h);
 if(!hasSkillReceipt(h))return;
 rows.checks.push(h);
 // A check can name a student, a resisting actor or a historical pupil.
 // Keep one reference per participant. The practice owner still determines
 // which side learned, whether the roll counted and the value of failure.
 const ids=new Set([r.check?.actorId,h.resistance?.actorId,r.combat?.fighting?.actorId,r.rehearsal?.actorId]);
 if(h.priorPractice)ids.add(targets?.[h.priorPractice.targetId]?.context?.actorId);
 for(const actor of ids)group(rows.checksByActor,actor,h);
}
export function withCalendarHistory(start,run){
 const previous=new Map();
 function attach({history,targets,actors}){
  if(!previous.has(history))previous.set(history,calendarRows.get(history));
  const rows={...relationshipRows(),checks:[],checksByActor:new Map(),demonstrationsByActor:new Map()};
  // Routine work cannot start combat. A pre-existing restraint, surrender
  // or reinforcement can still lapse. Save candidate IDs only, in the
  // original actor order, and check the live records on each use.
  if(actors)rows.control=Object.keys(actors).filter(id=>{
   const a=actors[id];
   return a.combatHold||a.combatSurrender||a.combatReinforcement;
  });
  for(const id of Object.keys(history))collectCalendar(rows,id,history[id],targets);
  calendarRows.set(history,rows);
 }
 function appendReceipt(state,id){
  const journal=state.history;
  if(!previous.has(journal))attach(state);
  else collectCalendar(calendarRows.get(journal),id,journal[id],state.targets);
 }
 try{
  attach(start);
  return run(appendReceipt);
 }finally{
  for(const [history,prior] of previous){
   if(prior)calendarRows.set(history,prior);
   else calendarRows.delete(history);
  }
 }
}
// Locked GM turns own deeply frozen, validated snapshots. Build the
// opening candidate lists only on demand. Reuse the prefix for a held
// successor only when its journal actually begins with the very same
// receipts, in the same order (numeric request IDs can sort first).
// Never retain mutable drafts, preflight projections or results of checks.
const held=new WeakMap();
function immutableRows(s){
 const slot=held.get(s);
 if(!slot)return;
 if(slot.rows)return slot.rows;
 const ids=Object.keys(s.history),base=slot.opening;
 let rows,from=0;
 if(base&&base!==s){
  const keys=Object.keys(base.history);
  if(keys.length<=ids.length&&keys.every((k,i)=>ids[i]===k&&s.history[k]===base.history[k])){
   const prior=immutableRows(base);
   rows={};
   for(const [key,values] of Object.entries(prior))
    rows[key]=values instanceof Map?new Map(Array.from(values,([id,list])=>[id,list.slice()])):values.slice();
   from=keys.length;
  }
 }
 rows??={...relationshipRows(),checks:[]};
 for(let i=from;i<ids.length;i++){
  const id=ids[i],h=s.history[id];
  collectRelationships(rows,id,h);
  if(hasSkillReceipt(h))rows.checks.push(h);
 }
 // No consumer can alter the next query by modifying its candidate list.
 for(const pair of rows.parties)Object.freeze(pair);
 for(const list of Object.values(rows)){
  if(list instanceof Map){for(const group of list.values())Object.freeze(group);}
  else Object.freeze(list);
 }
 return slot.rows=rows;
}
const rowsFor=s=>s[index]??calendarRows.get(s.history)??immutableRows(s);

// Only the locked file owner supplies a fresh, already checked JSON tree.
// This scope does not confer validation authority. Detached handoffs keep
// immutable opening receipts and world records by reference.
function freezeTree(value){
 if(!value||typeof value!=='object')return;
 Object.freeze(value);
 for(const key of Object.keys(value))freezeTree(value[key]);
}
export function withGmJournal(opening,run){
 let last,live=true;
 freezeTree(opening);
 held.set(opening,{});
 function retain(state){
  if(!live)throw Error('closed GM journal');
  Object.freeze(state);
  for(const key of Object.keys(state)){
   const value=state[key];
   if(key==='history'){
    Object.freeze(value);
    for(const id of Object.keys(value))if(value[id]!==opening.history[id])freezeTree(value[id]);
   }else if(key==='world'&&value&&opening.world){
    Object.freeze(value);
    for(const book of Object.keys(value)){
     const entries=value[book];
     if(book==='facts'||book==='entities'){
      Object.freeze(entries);
      for(const id of Object.keys(entries))if(entries[id]!==opening.world[book][id])freezeTree(entries[id]);
     }else freezeTree(entries);
    }
   }else freezeTree(value);
  }
  if(last)held.delete(last);
  last=state;
  held.set(state,{opening});
 }
 try{return run(retain);}
 finally{
  live=false;
  held.delete(opening);
  if(last)held.delete(last);
 }
}
// Outside a scheduled passage a single action can also cross dawn. Share
// one read of the journal for all resident profiles at that boundary.
export function withPractitionerHistory(s,run){
 return !s.history||rowsFor(s)?.nativeByActor?run():withCalendarHistory(s,run);
}
export const calendarControl=s=>calendarRows.get(s.history)?.control;
// The map belongs to the current private journal, never the save. Only
// catalogue addresses may be shared between instants. Conditions stay live.
export function calendarPlaces(s){
 const rows=calendarRows.get(s.history);
 if(rows)return rows.places??={regions:new Map(),districts:new Map(),provinces:new Map()};
}

// Standalone planners still operate directly on their supplied history.
// Retain actor provenance. Only the resource owner decides whether the
// action was eligible, completed, sustained or provided any practice.
const biographyKinds=['historicalAttainment','priorExpertise','priorPractice','npcDevelopment'];
export function nativeHistory(s,actorId){
 const groups=rowsFor(s)?.nativeByActor;
 if(groups)return groups.get(actorId)??[];
 return Object.values(s.history??{}).filter(h=>h.energyUse?.actorId===actorId||h.encounterAction?.actorId===actorId&&
  h.encounterAction.intent?.startsWith('cultivate-')||h.result.world&&
  (h.result.world.personalArts?.some(x=>x.owner===actorId)||biographyKinds.some(k=>h.result.world[k]?.[actorId]?.resourcePractice)));
}
export const socialHistory=s=>rowsFor(s)?.social??Object.values(s.history??{});
// Household reserves need both issued and repaid loans in receipt order.
// Status, party, success and expiry are still resolved by dialogue.
export const loanHistory=s=>rowsFor(s)?.loans??socialHistory(s);
// Rescue permissions need only completed treatment and departure receipts.
export const rescueHistory=s=>rowsFor(s)?.rescue??Object.values(s.history??{});
export const partyHistory=s=>rowsFor(s)?.parties??Object.entries(s.history??{});
export function demonstrationHistory(s,actor){
 const rows=rowsFor(s);
 if(actor!==undefined&&rows?.demonstrationsByActor)return rows.demonstrationsByActor.get(actor)??[];
 return rows?.demonstrations??Object.values(s.history??{});
}
export const mentorshipHistory=s=>rowsFor(s)?.mentorships??Object.values(s.history??{});
export const commitmentHistory=s=>rowsFor(s)?.commitments??Object.values(s.history??{});
export const artHistory=s=>s[index]?.arts??Object.values(s.history??{});
export const hasSkillReceipt=h=>Object.hasOwn(h.result,'rehearsal')||Object.hasOwn(h.result,'check')||Object.hasOwn(h,'resistance')||
 Object.hasOwn(h,'priorPractice')||Object.hasOwn(h.result.combat??{},'fighting');
export const checkHistory=s=>rowsFor(s)?.checks??Object.values(s.history??{}).filter(hasSkillReceipt);
// Only an append-only calendar may use an incremental practice cursor.
// Standalone queries and validators must still handle reordered journals.
export function calendarChecks(s,actor){
 const groups=rowsFor(s)?.checksByActor;
 if(groups)return groups.get(actor)??[];
}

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
 const rows=rowsFor(s),byActor=rows?.professional;
 const legacy=byActor?rows.legacyShifts:[];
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
 const slot=held.get(s);
 const scope={base:s.history,world:slot&&!slot.opening?s.world:undefined};
 transactions.set(s.history,{scope,added:[]});
 try{return run(s);}
 finally{
  transactions.delete(s.history);
  scope.base=scope.world=null;
 }
}
// A continuing wait already owns these definitions. No calendar action
// needs a prior copy of them to settle the next cut. A cross-day tick,
// political decision or business transaction still requires its own
// comparison state for district changes, succession and the economy.
const fixedBooks=new Set(['checkProfiles','culturalHomelands','dynasticChronicles','legacyRecords',
 'kinship','families','academySponsorships','martialTechniques','arcaneSpells','runicPatterns',
 'supremeInheritances','inheritanceDraws','mortalSubtypes','birthRegions','divinePantheons']);
// Day boundaries, cross-district journeys and political decisions still
// use complete prior records. These books are unchanged by a local shift,
// personal practice or same-day pause. Affiliation can affect an employer.
const localBooks=new Set(['civilianSettlements','lifecycles','spirits','worldScopes',
 'runicSites','politicalGeography','arenaMatches','circleContests','calendars',
 'biospheres','courtGovernment','politics','diplomacy','territorialDefence',
 'dimensionalAnchors','mysticismSites','personas','justiceActions','patronageShrines']);
// Within a single day, a passive wait cannot author a patronage,
// succession, pact, territory change or rite. Machinery, events and
// rift formation still have their own working copies.
const passiveBooks=new Set(['divinities','divineEssenceSources','divineDomains','patronages',
 'creatureTerritories','patronageAchievements','patronageInvestments','mysticismTemples',
 'mysticismRequests','patronageFaith','covenantPacts','estateCharters','conquest',
 'beastAscents','biologicalForms','patronageAwards']);
const personalBooks=new Set(['martial','souls','arcane','runic','dimensional','transmutation',
 'covenant','mysticism','divineFirmaments']);
// The private calendar already owns a detached, validated data graph.
// Copy its changing records and arrays directly. This preserves shared
// references within one snapshot without serialising every small book
// across the structured clone boundary for every individual settlement.
// Callers' states and the first cut still use structuredClone below.
function copyRecords(value,seen=new Map()){
 if(value===null||typeof value!=='object')return value;
 const prior=seen.get(value);
 if(prior)return prior;
 if(Array.isArray(value)){
  const copy=new Array(value.length);
  seen.set(value,copy);
  for(let i=0;i<value.length;i++)if(Object.hasOwn(value,i)){
   const v=value[i];
   copy[i]=v&&typeof v==='object'?copyRecords(v,seen):v;
  }
  return copy;
 }
 const prototype=Object.getPrototypeOf(value);
 if(prototype!==Object.prototype&&prototype!==null){
  const copy=structuredClone(value);
  seen.set(value,copy);
  return copy;
 }
 const copy={};
 seen.set(value,copy);
 for(const key of Object.keys(value)){
  const v=value[key],entry=v&&typeof v==='object'?copyRecords(v,seen):v;
  if(key==='__proto__')Object.defineProperty(copy,key,{value:entry,writable:true,enumerable:true,configurable:true});
  else copy[key]=entry;
 }
 return copy;
}
// A private calendar cut can append observations but cannot revise an
// earlier encounter. Combat annotations in the agency owner concern the
// newest entry. Detach that entry and the array, keeping the settled prefix
// in place even after thousands of prior turns. An ordinary draft and the
// opening calendar cut still detach the entire journal and every actor.
function participantDraft(actor,goalId){
 const {memory,goals}=actor?.agency??{},seen=new Map();
 // Knowledge is a list of fact IDs. Preserve its own appendable array
 // without visiting each string on every passage of the clock.
 if(Array.isArray(actor?.knowledge))seen.set(actor.knowledge,actor.knowledge.slice());
 if(memory?.length){
  const rows=memory.slice();
  seen.set(memory,rows);
  rows[rows.length-1]=copyRecords(rows.at(-1),seen);
 }
 // Only finishGoal and advanceRoutine can change a previously authored
 // goal during a solitary exercise. Both operate on the selected ID.
 if(goalId&&goals?.length){
  const choices=goals.slice();
  seen.set(goals,choices);
  const i=goals.findIndex(g=>g.id===goalId);
  if(i>=0)choices[i]=copyRecords(goals[i],seen);
 }
 return copyRecords(actor,seen);
}

// The caller supplies an end time only for actions without their own
// stock transfers. A new day, an opening settlement, a machinery cycle or
// a held item can still move goods. Never infer safety from visibility.
function unchangedStocks(s,{stockCheckAt:end,manifestationIds}){
 if(!Number.isSafeInteger(end)||end<s.time||Math.floor(end/86400)!==Math.floor(s.time/86400)||!Array.isArray(manifestationIds))return false;
 if(end>s.time&&Object.values(s.runicArtifacts??{}).some(a=>a.machinery?.nextAt<=end))return false;
 for(const a of Object.values(s.dimensionalAnchors??{})){
  const e=a.emergence;
  if(e&&e.opensAt<=end&&!Object.hasOwn(s.dimensionalRifts??{},'natural-'+e.key+'-out'))return false;
 }
 for(const id of manifestationIds){
  const t=s.targets[id],m=t?.context?.manifestation;
  if(t?.progress&&(m?.store||m?.archive?.kind==='contribute'))return false;
 }
 return true;
}

// A private calendar draft lives until the action has settled. A purse
// contains only integer balances. Leave the large directory alone until a
// payment, including an indirect one, actually changes it. A stock lookup
// exposes a mutable row, so detach that row before handing it to an owner.
// The map and every released row remain plain data outside this scope.
const borrowedLedgers=new WeakMap();
function ledgerDraft(source,stock=false){
 let current=source;
 const write=()=>current===source?(current={...source}):current;
 const copies=stock?new Map():undefined;
 function read(key){
  const value=current[key];
  if(!stock||!value||typeof value!=='object'||!Object.hasOwn(source,key)||value!==source[key])return value;
  if(!copies.has(value))copies.set(value,{...value});
  return copies.get(value);
 }
 const ledger=new Proxy(source,{
  get:(_,key)=>read(key),
  has:(_,key)=>Reflect.has(current,key),
  ownKeys:()=>Reflect.ownKeys(current),
  getOwnPropertyDescriptor(_,key){
   const d=Reflect.getOwnPropertyDescriptor(current,key);
   if(stock&&d)d.value=read(key);
   return d;
  },
  defineProperty:(_,key,descriptor)=>Reflect.defineProperty(write(),key,descriptor),
  deleteProperty:(_,key)=>Reflect.deleteProperty(write(),key)
 });
 borrowedLedgers.set(ledger,()=>{
  // Repair aliases even if just one of two shared rows was visited. Keep
  // deletions, replacements and newly registered accounts in actual order.
  if(copies?.size){
   write();
   for(const id of Object.keys(current)){
    const row=copies.get(current[id]);
    if(row)current[id]=row;
   }
  }
  return current;
 });
 return ledger;
}
export function finishDraft(n){
 const money=borrowedLedgers.get(n.economy?.balances),goods=borrowedLedgers.get(n.goods?.stocks);
 if(money)n.economy.balances=money();
 if(goods)n.goods.stocks=goods();
}

export function actionDraft(s,id,continuation,witness,additions=false){
 const working=transactions.get(s.history);
 // After an ordinary authoring step in a private JSON transaction, a
 // revelation appends to the witness's knowledge and can post testament
 // offers. Detach both destinations and the receipt map even on failure.
 // An in-memory caller can supply aliased records, so it keeps the full
 // clone below. Never reuse a private draft after the transaction closes.
 if(working?.scope.base&&typeof witness==='string'&&Object.hasOwn(s.actors,witness)){
  const {scope,added}=working;
  const actors={...s.actors,[witness]:structuredClone(s.actors[witness])};
  const history={...s.history};
  transactions.set(history,{scope,added:[...added,id]});
  return {...s,actors,history,targets:{...s.targets}};
 }
 // After the first wait owns a fully detached draft, the remaining cuts
 // are private to a single synchronous calendar. Retain that draft's
 // journal and registries. No caller can hold an intermediate state.
 // Keep prior and current actor, financial and native records separate.
 if(continuation){
  const {actorId,targetId,partner}=continuation;
  const {history,targets,actors,world}=s;
  // Keep the ordinary save order, with law books after mutable
  // records, and preserve aliases between the deeply copied books.
  // Build the new root once instead of spreading, deleting, then
  // reassigning every entry on every intermediate passage.
  const n={},seenBooks=new Map(),shared=[];
  // Only the independently prepared participants have an action here.
  // The rest of the private draft stays in place between consecutive cuts.
  // Keep key order stable. These snapshots never escape a calendar cut.
  // A wait uses a synthetic ID. A registry entry with a matching name
  // must never narrow the snapshot for a day boundary.
  const t=targetId.startsWith('wait-')?undefined:targets[targetId];
  // Ordinary jobs and private contextual work cannot cause another
  // practitioner's ascension. Preserve a distinct snapshot of the actor
  // for the health owner's comparison, even when a job uses a native art.
  const contextual=!partner&&t?.context&&Object.keys(t).every(k=>['location','progress','context','physical'].includes(k));
  // A solitary institutional drill also updates the actor's standing
  // and the institution's objective. Keep that ledger distinct while
  // sharing the same non-participating records as a private drill.
  const lesson=!partner&&t?.affiliation&&Object.keys(t).every(k=>
   ['location','progress','affiliation','martial','soul','arcane','dimensional','runic','transmutation','covenant','mysticism','godhood'].includes(k));
  const quiet=continuation.simple||contextual||lesson;
  const pause=continuation.simple&&targetId.startsWith('wait-')&&continuation.stockCheckAt>s.time&&
   unchangedStocks(s,continuation);
  const shift=!partner&&!!t?.profession;
  const solo=quiet||shift||!partner&&(t?.enterprise||t?.goods);
  for(const key of Object.keys(s)){
   if(key==='history'||key==='actors'||key==='targets'||key==='world')continue;
   if(key.endsWith('Laws')||key==='inheritanceCatalog'||key==='inheritancePools'||key==='wildSpecies'||key==='backgrounds'){
    shared.push(key);continue;
   }
   const book=s[key];
   // Quiet cuts still settle loan arrears, and the purse ledger must
   // see the exact old balances. Savings and equity trades can only
   // change on the full path. A change of day also takes that path.
   if(quiet&&key==='economy'&&book?.balances)n[key]={...book,balances:continuation.deferred?ledgerDraft(book.balances):{...book.balances}};
   else if(shift&&key==='economy'&&book?.circulation?.enterprises?.mobility?.people){
    // Payroll and production can settle debt and accrue dividends. Preserve
    // the old firm books and balances, but no job can move restricted
    // savings. The purse owner will apply each earned change once.
    const {circulation}=book,{enterprises}=circulation;
    // Vacancies change the offer on the target and experience on the
    // worker. The source and grade definitions of the posts stay fixed.
    // Detach the dictionaries in case a new frontier adds definitions.
    // Balances and paid experience have only integer values.
    const definitions=new Map([[enterprises.mobility.people,enterprises.mobility.people]]);
    for(const entry of [book.professions,enterprises.mobility.work?.posts,
     enterprises.production,circulation.orders,book.balances,enterprises.mobility.work?.experience]){
     if(entry)definitions.set(entry,{...entry});
    }
    n[key]=copyRecords(book,definitions);
   }else if((quiet||shift)&&key==='goods'&&book){
    // Old stocks, wear and equipment can all matter when a hold expires.
    // The underlying item and recipe definitions are unchanged.
    // When goods can move, copy all owners' quantities in one operation.
    // Even an idle passage keeps its own wear and equipment records.
    const {items,recipes,stocks}=book;
    if(continuation.simple&&stocks&&(pause||unchangedStocks(s,continuation))){
     n[key]=Object.assign(copyRecords({...book,items:undefined,recipes:undefined,stocks:undefined}),{items,recipes,stocks});
    }else if(continuation.deferred&&stocks){
     n[key]=Object.assign(copyRecords({...book,items:undefined,recipes:undefined,stocks:undefined}),{items,recipes,stocks:ledgerDraft(stocks,true)});
    }else if(stocks){
     // A stock is a flat dictionary of integer item counts. Keep every
     // owner's quantities detached, including suppliers and counterparties.
     const detached={...stocks},seen=new Map([[stocks,detached]]);
     for(const id of Object.keys(stocks)){
      const row=stocks[id],copy=seen.get(row)??{...row};
      seen.set(row,copy);
      detached[id]=copy;
     }
     n[key]=Object.assign(copyRecords({...book,items:undefined,recipes:undefined},seen),{items,recipes});
    }else n[key]=Object.assign(structuredClone({...book,items:undefined,recipes:undefined}),{items,recipes});
   }else if(key==='organisations'&&book&&shift&&t.profession.employer){
    // Preserve both sides of the contract, even if the institution
    // conferring standing is different from the one paying the wage.
    const employer=t.profession.employer,office=t.affiliation?.id;
    const next={...book};
    if(Object.hasOwn(book,employer))next[employer]=copyRecords(book[employer]);
    if(office&&office!==employer&&Object.hasOwn(book,office))next[office]=copyRecords(book[office]);
    n[key]=next;
   }else if(pause&&passiveBooks.has(key)||solo&&fixedBooks.has(key)||(quiet||shift)&&localBooks.has(key)||
            quiet&&!lesson&&key==='organisations')n[key]=book;
   else if(solo&&personalBooks.has(key)){
    n[key]=book?.[actorId]?{...book,[actorId]:copyRecords(book[actorId])}:book;
   }else if(key==='__proto__')Object.defineProperty(n,key,{value:copyRecords(book,seenBooks),writable:true,enumerable:true,configurable:true});
   else n[key]=copyRecords(book,seenBooks);
  }
  for(const key of shared)n[key]=s[key];
  n.history=history;n.targets=targets;n.actors={...actors};
  const goalId=continuation.simple&&!partner?continuation.goalId:undefined;
  if(actorId)n.actors[actorId]=participantDraft(actors[actorId],goalId);
  if(partner&&partner!==actorId)n.actors[partner]=participantDraft(actors[partner]);
  if(targets[targetId])targets[targetId]=copyRecords(targets[targetId]);
  if(world!==undefined)n.world=world;
  if(working?.scope.base)working.added.push(id);
  return n;
 }
 if(!working?.scope.base)return structuredClone(s);
 const {scope,added}=working,tail={};
 for(const key of added)tail[key]=s.history[key];
 // Facts and entity definitions are additive. Borrow only immutable
 // opening rows. Keep their dictionaries writable, and clone every new or
 // replaced row in the same operation as the other books and the tail.
 // Opening records cannot alias other data in the file's fresh JSON parse.
 const draft={...s,history:tail},shared={};
 // A locked additive registration can add a fresh target, never edit a
 // previous one. Share its existing rows just for this definition. Every
 // subsequent attempt detaches the playable registry before changing it.
 // The original parsed state and its journal stay private to this turn.
 const appendOnly=additions&&scope.world;
 if(appendOnly)draft.targets=undefined;
 if(scope.world&&s.world){
  draft.world={...s.world};
  for(const book of ['entities','facts']){
   const records=s.world[book],base=scope.world[book],delta={};
   shared[book]={...records};
   for(const id of Object.keys(records))if(records[id]!==base[id])delta[id]=records[id];
   draft.world[book]=delta;
  }
 }
 const n=structuredClone(draft);
 if(appendOnly)n.targets={...s.targets};
 for(const book of Object.keys(shared)){
  for(const id of Object.keys(n.world[book]))shared[book][id]=n.world[book][id];
  n.world[book]=shared[book];
 }
 n.history={...scope.base,...n.history};
 transactions.set(n.history,{scope,added:[...added,id]});
 return n;
}
