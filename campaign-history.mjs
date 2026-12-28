// A read or NPC selection can ask for the same relationships many times.
// Group only candidate receipts, in journal order. Ownership, success, expiry
// and visibility still belong to the individual rules on every query.
const index=Symbol('history for one read');

export function historyView(state,arts,checks,reading){
 const rows=reading?{social:[],parties:[],rescue:[],mentorships:[],commitments:[],demonstrations:[]}:null;
 // The view is private to this synchronous read. Neither a new draft nor a
 // spread of the state carries the index into a changed campaign.
 Object.defineProperty(state,index,{value:{arts,checks,...rows}});
 return rows;
}

export function collectRelationships(rows,id,h){
 const r=h.result,x=r.social;
 if(x)rows.social.push(h);
 if(r.occupation?.actorId||r.discovery?.practice)rows.demonstrations.push(h);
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
