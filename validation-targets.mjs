// A private, short-lived view for one synchronous validation. Preserve key order
// and target identity (several laws compare targets by reference). No index is
// attached to the campaign, shared with a subsequent check or copied into
// derived states. Standalone validators still read the supplied registry.
const lists=Symbol('validation targets');
// During settlement the private proxy observes writes only. Iterating
// its live backing dictionary avoids a proxy trap for each posted action.
// Keep this association only until the observer is removed.
const observed=new WeakMap();
const registryOf=s=>observed.get(s.targets)??s.targets;

// A work-hours forecast moves only the clock. Share ordered target rows,
// but never a prior instant's permissions, actor groups or plans.
export function clockPreview(s,time){
 const state={...s,time},view=s[lists];
 if(view){
  const {entries,places,fields,local}=view;
  Object.defineProperty(state,lists,{value:{entries,places,fields,local}});
 }
 return state;
}

// Secondary lookups belong to this read only. A new instant or a
// speculative state must never inherit another view's permissions.
export const readGroups=s=>s[lists]?(s[lists].readGroups??=new Map()):undefined;

export function validationView(state){
 const entries=Object.entries(state.targets);
 const descriptors=Object.getOwnPropertyDescriptors(state);
 descriptors[lists]={value:{entries,validation:true,values:entries.map(([,target])=>target)}};
 return Object.create(Object.getPrototypeOf(state),descriptors);
}

// Validation asks which fields a target owns, including malformed null,
// undefined and non-enumerable terms. Ordinary planning instead filters
// on present values. Keep the two separate. Index positions once per
// validation so aliases remain distinct rows in original registry order.
function fieldPositions(view){
 const fields=new Map();
 for(let i=0;i<view.values.length;i++){
  for(const key of Object.getOwnPropertyNames(view.values[i])){
   if(key==='location'||key==='progress')continue;
   let rows=fields.get(key);
   if(!rows)fields.set(key,rows=[]);
   rows.push(i);
  }
 }
 return fields;
}
export function validationTargets(s,...keys){
 const view=s[lists];
 if(!view?.validation||!keys.length||keys.includes('location')||keys.includes('progress'))return targetValues(s);
 const positions=view.ownFields??=fieldPositions(view);
 const listsByKey=keys.map(k=>positions.get(k)).filter(Boolean);
 if(!listsByKey.length)return [];
 const rows=listsByKey.length===1?listsByKey[0]:Array.from(new Set(listsByKey.flat())).sort((a,b)=>a-b);
 return rows.map(i=>view.values[i]);
}

// Cache a pure part of one actor's decision, never the selected action.
// Dependencies are scalars or immutable law/definition books. The caller
// supplies current values of mutable properties, including array elements.
// One record per actor and purpose keeps old plans out of the next wait.
export function calendarSubplan(s,actor,purpose,dependencies,prepare,field){
 const scope=s[lists]?.plans;
 if(!scope)return prepare();
 const {byActor,editions}=scope;
 let edition;
 if(field){
  if(!editions.has(field))editions.set(field,{});
  edition=editions.get(field);
 }
 let plans=byActor.get(actor);
 if(!plans)byActor.set(actor,plans=new Map());
 const prior=plans.get(purpose);
 if(prior&&prior.edition===edition&&prior.dependencies.length===dependencies.length&&
    dependencies.every((value,i)=>Object.is(value,prior.dependencies[i])))return prior.value;
 const value=prepare();
 plans.set(purpose,{dependencies,edition,value});
 return value;
}

// Local catalogues depend on the ordered postings at one site, the
// named field and the target shape. Keep row references so a new progress
// count is read from the current target. Do not put permissions, a person's
// choices, affordability or the result of an exercise in these lists.
export function calendarCatalogue(s,site,field,purpose,build){
 const sites=s[lists]?.plans?.sites;
 if(!sites)return build();
 let fields=sites.get(site);
 if(!fields)sites.set(site,fields=new Map());
 let menus=fields.get(field);
 if(!menus)fields.set(field,menus=new Map());
 if(!menus.has(purpose))menus.set(purpose,build());
 return menus.get(purpose);
}

// A calendar can change progress, terms and remaining uses in place.
// It can also register a new action or replace an existing definition.
// Reuse only the ordered groups of action kinds and places. Refresh the
// references before each synchronous read, discarding groups on a change
// in membership. History, permission and actor indexes always start empty.
export function calendarTargetView(){
 const plans={byActor:new Map(),editions:new Map(),sites:new Map()};
 // A copied target may have gained progress without changing its
 // lesson. If the old row was edited in place there is no comparison
 // available, so always invalidate that discipline.
 const invalidate=(t,prior)=>{
  const site=plans.sites.get(t.location);
  for(const field of Object.keys(t)){
   if(!plans.editions.has(field)&&!site?.has(field))continue;
   if(prior&&t[field]!==prior[field]&&JSON.stringify(t[field])===JSON.stringify(prior[field]))continue;
   plans.editions.delete(field);
   site?.delete(field);
  }
 };
 let registry,entries,places,fields,locations,local,preview,shapes,positions;
 const present=(t,k)=>t[k]!=null;
 function rebuild(targets,keys){
  plans.editions.clear();plans.sites.clear();
  registry=targets;
  entries=keys.map(key=>[key,targets[key]]);
  positions=new Map(keys.map((key,i)=>[key,i]));
  locations=entries.map(([,t])=>t.location);
  shapes=entries.map(([,t])=>Object.keys(t).filter(k=>present(t,k)));
  places=new Map();fields=new Map();local=new Map();
  for(const row of entries){
   const site=row[1].location;
   if(!places.has(site))places.set(site,[]);
   places.get(site).push(row);
  }
  preview=undefined;
 }
 // A newly generated action with a non-numeric ID goes last. A new
 // numeric key, deletion or reclassification still needs a full rebuild.
 function append(key,t){
  invalidate(t);
  const row=[key,t],site=t.location;
  positions.set(key,entries.length);
  entries.push(row);locations.push(site);
  shapes.push(Object.keys(t).filter(k=>present(t,k)));
  if(!places.has(site))places.set(site,[]);
  places.get(site).push(row);
  for(const [field,group] of fields)if(present(t,field))group.entries.push(row);
  local.delete(site);
  if(preview)preview[key]=t;
 }
 // After a private cut with a known write set, inspect only the rows
 // the settlement could replace, in original registration order.
 function refresh(targets,writes){
  if(registry!==targets||writes?.has(null))return rebuild(targets,Object.keys(targets));
  // Without a write set, even a nested definition could have changed.
  if(!writes){plans.editions.clear();plans.sites.clear();}
  const keys=writes??Object.keys(targets);
  if(!writes&&keys.length!==entries.length)return rebuild(targets,keys);
  let offset=0;
  for(const key of keys){
   const i=writes?positions.get(key):offset++,row=entries[i],t=targets[key];
   if(writes&&!row&&t&&typeof key==='string'&&!/^\d+$/.test(key)){
    append(key,t);continue;
   }
   if(!row||!t||row[0]!==key||locations[i]!==t.location)return rebuild(targets,Object.keys(targets));
   // Recheck classification even after an in-place change. No stale
   // menu entry may survive a moved, removed or repurposed action.
   const shape=shapes[i],names=Object.keys(t);
   if(names.length!==shape.length)return rebuild(targets,Object.keys(targets));
   for(let j=0;j<names.length;j++)if(names[j]!==shape[j]||!present(t,names[j]))return rebuild(targets,Object.keys(targets));
   if(writes)invalidate(t,row[1]);
   if(row[1]===t)continue;
   row[1]=t;
   if(preview)preview[key]=t;
  }
 }
 return (state,writes)=>{
  refresh(state.targets,writes);
  const read={...state};
  Object.defineProperty(read,lists,{value:{plans,entries,places,fields,local,preview:()=>preview??={...registry}}});
  return read;
 };
}

// A background effect (a new encounter, testament or job) can write
// another key during an otherwise ordinary settlement. Observe dictionary
// writes on the private draft only. The selected row was already copied
// before settlement. Nested changes to its terms remain visible by identity.
// No proxy enters planning, the journal or a returned campaign.
export function observeTargetWrites(draft,targetId,writes){
 const raw=draft.targets;
 if(Object.hasOwn(raw,targetId))writes.add(targetId);
 const watched=new Proxy(raw,{
  defineProperty(targets,key,descriptor){
   writes.add(key);
   return Reflect.defineProperty(targets,key,descriptor);
  },
  deleteProperty(targets,key){
   // Even reinserting the same key may change the order.
   writes.add(null);
   return Reflect.deleteProperty(targets,key);
  }
 });
 observed.set(watched,raw);
 draft.targets=watched;
 return ()=>{observed.delete(watched);if(draft.targets===watched)draft.targets=raw;};
}

// Use a spare dictionary for a temporary target. Removing it even on
// rejection keeps the next observer's planning state uncontaminated.
export function withPreviewTarget(s,id,target,run){
 const targets=s[lists].preview();
 targets[id]=target;
 try{return run({...s,targets});}
 finally{delete targets[id];}
}

// A planner often needs a handful of targets of one type. Only group
// references for the lifetime of the read, in the same registry order.
// The live target still supplies all costs, knowledge and availability.
function byField(s,field){
 const view=s[lists];
 if(!view)return Object.entries(registryOf(s)).filter(([,t])=>t[field]!=null);
 const groups=view.fields??=new Map();
 if(!groups.has(field))groups.set(field,{entries:view.entries.filter(([,t])=>t[field]!=null)});
 return groups.get(field).entries;
}
export const targetEntries=(s,field)=>field===undefined?s[lists]?.entries??Object.entries(registryOf(s)):byField(s,field);
export function targetValues(s,field){
 if(field===undefined)return s[lists]?(s[lists].values??=s[lists].entries.map(([,t])=>t)):Object.values(registryOf(s));
 if(!s[lists])return Object.values(registryOf(s)).filter(t=>t[field]!=null);
 const entries=byField(s,field);
 const values=s[lists].valuesByField??=new Map();
 if(!values.has(field))values.set(field,entries.map(([,t])=>t));
 return values.get(field);
}

// Many people at the same site choose at a single instant. Their options
// remain private, but filtering the ordered registry by place is identical.
export function targetsAt(s,location,field){
 const view=s[lists];
 if(!view)return targetEntries(s).filter(([,t])=>t.location===location&&(field===undefined||t[field]!=null));
 if(!view.places){
  view.places=new Map();
  for(const entry of view.entries){
   const site=entry[1].location;
   if(!view.places.has(site))view.places.set(site,[]);
   view.places.get(site).push(entry);
  }
 }
 const entries=view.places.get(location);
 if(!entries)return [];
 if(field===undefined)return entries;
 const local=view.local??=new Map();
 if(!local.has(location))local.set(location,new Map());
 const fields=local.get(location);
 if(!fields.has(field))fields.set(field,entries.filter(([,t])=>t[field]!=null));
 return fields.get(field);
}

// Mixed disciplines can compete for a single choice. Filter once in
// registry order, including a multi-purpose offer only once.
export function targetsOfKindsAt(s,location,...kinds){
 const entries=targetsAt(s,location),local=s[lists]?.local;
 const matches=([,t])=>kinds.some(k=>t[k]!=null);
 if(!entries.length||!local)return entries.filter(matches);
 if(!local.has(location))local.set(location,new Map());
 const fields=local.get(location),key=JSON.stringify(kinds);
 if(!fields.has(key))fields.set(key,entries.filter(matches));
 return fields.get(key);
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
 for(const entry of targetEntries(s,'healthCare')){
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
