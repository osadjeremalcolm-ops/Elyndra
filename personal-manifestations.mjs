// Project the practitioner's own durable work. Native records and successful
// receipts remain the only owners of identity and evidence. Never infer a
// personal power from a registered target, a pending request or a rank.
import {bladeProfile} from './martial-depth.mjs';

const entries=x=>Object.entries(x??{});
const fields=(x,keys)=>Object.fromEntries(keys.filter(k=>Object.hasOwn(x,k)).map(k=>[k,x[k]]));

export function personalManifestations(s,a){
 if(!s.embodiedAscension)return [];
 const records=[];
 const add=(discipline,form,id,name,details)=>records.push({discipline,foundation:{form,id},name,...structuredClone(details)});
 const martial=s.martial?.[a],arcane=s.arcane?.[a],soul=s.souls?.[a]?.manifestations,space=s.dimensional?.[a];
 const guards=new Map(),traversals=new Set(),missions=new Set(),guardians=new Set();
 if(martial||s.mysticism?.[a]||s.covenant?.[a])for(const {result:r} of Object.values(s.history)){
  if(!r?.success)continue;
  const c=r.combat,protection=c?.intrinsicProtection;
  if(c?.hit&&c.opponent===a&&protection?.absorbed>0&&protection.manifestation){
   const {foundation,extraAbsorbed=0}=protection.manifestation;
   guards.set(foundation,Math.max(guards.get(foundation)??0,extraAbsorbed));
  }
  if(r.mysticism?.personalManifestation?.owner===a)missions.add(r.mysticism.personalManifestation.mission);
  if(r.movement?.sacredTraversal)traversals.add(r.movement.sacredTraversal.mission);
  const g=r.covenant?.guardian;
  if(g&&s.covenantPacts?.[g.pact]?.initiator===a)guardians.add(g.target);
 }
 for(const [id,v] of entries(martial?.depth?.techniques)){
  const t=s.martialTechniques[id];
  if(!v.proven||t.personalBlade!==a)continue;
  const form=t.bodyForm?'body':t.bladeConcept?'concept':'blade';
  add('martial',form,id,t.name,{stage:bladeProfile(v,t).stage,...(t.bodyForm?{...t.bodyForm,absorbed:guards.has(id),peakAbsorption:guards.get(id)??0}:{}),
   ...(t.bladeConcept?{...t.bladeConcept,witnessed:!!v.bladeWitness}:{})});
 }
 for(const [form,store] of [['projection',arcane?.middle?.personalProjections],['release',arcane?.advanced?.personalReleases],
  ['domain',arcane?.advanced?.personalDomains],['world',arcane?.apex?.personalWorlds]]){
  for(const [id,x] of entries(store))add('arcane',form,id,x.name??s.arcaneSpells[id].name,x);
 }
 for(const [id,x] of entries(soul?.personalChoruses))add('soul','chorus',id,x.name,x);
 for(const [id,x] of entries(soul?.personalVessels))add('soul','vessel',id,x.name,x);
 for(const [id,x] of entries(space?.personalMarks))add('dimensional','mark',id,x.name,x);
 if(space?.pocketForm)add('dimensional','aperture',space.pocket,space.pocketForm.name,space.pocketForm);
 for(const [id,x] of entries(s.transmutation?.[a]?.personalForms))add('transmutation','anatomy',id,x.name,x);
 for(const [id,v] of entries(s.runicArtifacts)){
  if(v.owner!==a||v.creator!==a||!v.proven)continue;
  const pattern=s.runicSites[id].pattern,p=s.runicPatterns[pattern];
  if(p.personal!==a)continue;
  const threshold=v.personalThreshold;
  add('runic','inscription',id,p.name,{pattern,applications:v.personalApplications??[],networked:!!v.networked,
   ...(threshold?{threshold:{...fields(threshold,['appearance','contacts','direction','mode','remaining','until']),
    ...(threshold.outbound&&threshold.until>s.time&&v.integrity>0?{awaitingReturn:true}:{})}}:{}),
   ...(v.personalLattice?{demonstrated:v.personalLattice.demonstrated??[]}:{}),...fields(p,['evolves'])});
 }
 for(const id of missions){
  const p=s.targets[id]?.mysticism,x=p?.expression;
  if(x?.owner===a)add('mysticism','sacred',id,x.name,{site:p.site,...x,traversed:traversals.has(id)});
 }
 for(const id of guardians){
  const p=s.targets[id]?.covenantUse,b=s.covenantPacts?.[p?.pact];
  if(p?.guardian&&b?.initiator===a&&s.actors[a].knowledge.includes(b.fact))
   add('covenant','guardian',id,p.guardian.name,{pact:p.pact,mode:p.mode,...p.guardian});
 }
 return records;
}

// Resolve shorthand in an authorized preview. The request that is committed
// uses the same full, native design as a hand-authored action. The native
// planner still checks witnesses, anatomy, inheritance, location and cost.
export function deriveManifestation(s,a,key,x){
 const {from,kind,expression:e,subject,anchor}=x;
 if(!from||Object.keys(from).length!==2||typeof from.id!=='string'||typeof from.form!=='string'||
    !e||typeof e!=='object'||Array.isArray(e)||!Object.keys(x).every(k=>['from','kind','expression','subject','anchor'].includes(k)))return null;
 const v=personalManifestations(s,a).find(r=>r.discipline===key&&r.foundation.id===from.id&&r.foundation.form===from.form);
 if(!v)return null;
 const {form,id}=from,only=(...keys)=>Object.keys(e).every(k=>keys.includes(k));
 const design=(expression,root=id)=>({kind,subject:root,expression});
 const identity=fields(v,['name','appearance']);
 if(Object.hasOwn(x,'anchor')&&!(form==='aperture'&&e.mode==='mobile'))return null;
 if(Object.hasOwn(x,'subject')&&!(form==='mark'&&kind==='manifest-spatial-mark'||key==='arcane'&&['develop-application','develop-projection'].includes(kind)))return null;
 switch(form){
  case 'body':
   if(kind==='evolve-body'&&v.focus==='guard'&&v.absorbed&&only('name','appearance','minimumAbsorption'))return design(e);
   break;
  case 'blade':
   if(kind==='develop-blade-application')return design(e);
   break;
  case 'projection':
   if(kind==='develop-projection'&&subject&&only())return design({parent:id},subject);
   if(['temper-projection','divide-projection'].includes(kind))return design(e);
   break;
  case 'release':case 'domain':case 'world':
   if(kind==='mature-manifestation'&&only('focus'))return design({form,...e});
   if(kind==='develop-application'&&subject&&only())return design({mode:'application',form,parent:id},subject);
   if(kind==='guide-release-outlet'&&form==='release')return design(e);
   if(kind==='evolve-release'&&form==='release'&&!Object.hasOwn(e,'evolves')&&!Object.hasOwn(e,'precursor'))return design({...fields(v,['evolves','precursor']),...e});
   if(kind==='evolve-domain'&&form==='domain'&&only('secondary'))return design({mode:'lattice',...e});
   if(form==='world'&&['evolve-world-horizon','inscribe-world-layer'].includes(kind))return design(e);
   break;
  case 'chorus':
   if(kind==='develop-soul-chorus')return {kind,expression:{id,application:e}};
   if(kind==='manifest-soul-chorus'&&only())return {kind,expression:{id,...identity}};
   break;
  case 'vessel':
   if(kind==='manifest-soul-vessel'&&only('mode'))return design({...identity,...e});
   break;
  case 'mark':
   if(kind==='develop-spatial-mark')return design(e);
   if(kind==='manifest-spatial-mark'&&subject&&only())return design({id,...identity},subject);
   break;
  case 'aperture':
   if(kind==='shape-pocket-aperture'&&only('mode'))return {...design({...identity,method:v.method,...e}),...(anchor?{anchor}:{})};
   break;
  case 'anatomy':
   if(kind==='develop-personal-form')return design(e);
   if(kind==='activate-metamorphosis'){
    const base=s.transmutation[a].refinement;
    if(only('reserve'))return design({...identity,id,...fields(v,['organs','evolves','response']),...e},base);
    if(only('id','name','appearance','organs','response'))return design({...e,evolves:id},base);
   }
   if(kind==='grow-renewal-form'&&only('reserve')&&!v.evolves)return design({...identity,id,...fields(v,['organs','response']),...e},'renewal-seed');
   break;
  case 'inscription':
   if(kind==='arm-personal-formation')return design(e);
   if(kind==='inscribe-personal-threshold'&&(!v.threshold||!Object.hasOwn(e,'appearance')))return design({...e,...(v.threshold?{appearance:v.threshold.appearance}:{})});
   break;
  case 'sacred':
   if(kind==='petition-manifestation'){
    if(only())return design({...identity,...fields(v,['capability','evolves','route','channel','traveller'])},v.site);
    if(v.traversed&&only('name','appearance','route','traveller'))return design({...e,evolves:id,capability:'bridge'},v.site);
   }
   break;
  case 'guardian':
   if(kind==='propose-guardian'&&only('mode','enduring','protect')){
    const guardian={...identity,channel:v.channel,mode:v.mode,...fields(v,['enduring','protect']),...e};
    if(guardian.protect==='practitioner')delete guardian.protect;
    return design(guardian,v.pact);
   }
 }
 return null;
}
