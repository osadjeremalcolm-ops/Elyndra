// A private, short-lived view for one synchronous validation. Preserve key order
// and target identity (several laws compare targets by reference). No index is
// attached to the campaign, shared with a subsequent check or copied into
// derived states. Standalone validators still read the supplied registry.
const lists=Symbol('validation targets');

export function validationView(state){
 const entries=Object.entries(state.targets);
 const descriptors=Object.getOwnPropertyDescriptors(state);
 descriptors[lists]={value:{entries,values:entries.map(([,target])=>target)}};
 return Object.create(Object.getPrototypeOf(state),descriptors);
}

export const targetEntries=s=>s[lists]?.entries??Object.entries(s.targets);
export const targetValues=s=>s[lists]?.values??Object.values(s.targets);

// Only campaigns with evidence addressed by revision need this lookup.
// Preserve the original first match, including numeric request key order.
// No index survives a validation or substitutes for a direct request ID.
export const historyIds=s=>s[lists]?.historyIds??Object.keys(s.history);
export function receiptAtRevision(s,revision){
 const view=s[lists];
 if(!view)return Object.values(s.history??{}).find(h=>h.result?.revision===revision)?.result;
 if(!view.receipts){
  view.historyIds=Object.keys(s.history);
  view.receipts=new Map();
  for(const id of view.historyIds){
   const r=s.history[id].result;
   if(!view.receipts.has(r?.revision))view.receipts.set(r?.revision,r);
  }
 }
 return view.receipts.get(revision);
}

// All staff in one NPC scheduling pass share the same registry scan.
// Only target identities are indexed. Demand and stock are always live.
export function localClinics(s,location){
 const view=s[lists];
 if(view?.clinics)return view.clinics.get(location)??[];
 const clinics=new Map();
 for(const entry of targetEntries(s)){
  const t=entry[1];
  if(!t.healthCare?.clinic||!t.healthCare.medicine?.institution)continue;
  if(!clinics.has(t.location))clinics.set(t.location,[]);
  clinics.get(t.location).push(entry);
 }
 if(view)view.clinics=clinics;
 return clinics.get(location)??[];
}
