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

// A planner often needs a handful of targets of one type. Only group
// references for the lifetime of the read, in the same registry order.
// The live target still supplies all costs, knowledge and availability.
function byField(s,field){
 const view=s[lists];
 if(!view)return Object.entries(s.targets).filter(([,t])=>t[field]!=null);
 const groups=view.fields??=new Map();
 if(!groups.has(field))groups.set(field,{entries:view.entries.filter(([,t])=>t[field]!=null)});
 return groups.get(field).entries;
}
export const targetEntries=(s,field)=>field===undefined?s[lists]?.entries??Object.entries(s.targets):byField(s,field);
export function targetValues(s,field){
 if(field===undefined)return s[lists]?.values??Object.values(s.targets);
 if(!s[lists])return Object.values(s.targets).filter(t=>t[field]!=null);
 const entries=byField(s,field);
 return s[lists].fields.get(field).values??=entries.map(([,t])=>t);
}

// Many people at the same site choose at a single instant. Their options
// remain private, but filtering the ordered registry by place is identical.
export function targetsAt(s,location){
 const view=s[lists];
 if(!view)return targetEntries(s).filter(([,t])=>t.location===location);
 if(!view.places){
  view.places=new Map();
  for(const entry of view.entries){
   const site=entry[1].location;
   if(!view.places.has(site))view.places.set(site,[]);
   view.places.get(site).push(entry);
  }
 }
 return view.places.get(location)??[];
}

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
function clinicIndex(s){
 const view=s[lists];
 if(view?.clinics)return view.clinics;
 const local=new Map(),attending=new Map(),institutions=new Set();
 for(const entry of targetEntries(s)){
  const t=entry[1],c=t.healthCare;
  if(!c?.clinic)continue;
  const id=c.clinic.healer;
  if(!attending.has(id))attending.set(id,[]);
  attending.get(id).push(entry);
  if(!c.medicine?.institution)continue;
  institutions.add(c.medicine.institution);
  if(!local.has(t.location))local.set(t.location,[]);
  local.get(t.location).push(entry);
 }
 const responders=new Set();
 for(const id of institutions){
  const o=s.organisations[id],l=o.logistics;
  if(!l?.supply)continue;
  for(const actor of Object.keys(o.members))responders.add(actor);
  for(const x of Object.values(l.offers??{}))if(x.status==='offered')responders.add(x.courier);
  for(const x of Object.values(l.shipments))if(x.status==='in-transit')responders.add(x.carrier);
 }
 const index={local,attending,responders};
 if(view)view.clinics=index;
 return index;
}
export const localClinics=(s,location)=>clinicIndex(s).local.get(location)??[];
export const attendingClinics=(s,id)=>clinicIndex(s).attending.get(id)??[];
export const medicalResponder=(s,id)=>clinicIndex(s).responders.has(id);
