import {artHistory} from './campaign-history.mjs';
// Project the practitioner's own durable work. Native records, NPC biographies
// and successful receipts own identity and evidence. Never infer a
// personal power from a registered target, a pending request or a rank.
import {availableSoulFlow} from './soul-refinement.mjs';
import {bladeProfile,bladeExpressions,bladeOccupied} from './martial-depth.mjs';
import {middleView as arcaneCircuits,activeSustainedCircuits} from './arcane-middle.mjs';
import {arcaneManifestationPresence} from './arcane-advanced.mjs';
import {manifestationView as soulForms} from './soul-manifestation.mjs';
import {liveSpatialMark} from './dimensional.mjs';
import {intermediateView as spatialForms} from './dimensional-middle.mjs';
import {deployedGenesisAnatomy} from './transmutation-advanced.mjs';
import {activePersonalLattice} from './runic.mjs';
import {middleView as sacredForms} from './mysticism-middle.mjs';
import {guardianView} from './covenant-middle.mjs';
import {annihilatedLocation} from './world-scope.mjs';
import {facilityOwner} from './facility-title.mjs';
import {archivePlan,archiveReceipt,readArchive,checkArchives,heldReference} from './manifestation-archive.mjs';
import {fusedEquipment,reservableEquipment,equipmentCondition,applyEquipment} from './crafted-equipment.mjs';

const entries=x=>Object.entries(x??{});
const fields=(x,keys)=>Object.fromEntries(keys.filter(k=>Object.hasOwn(x,k)).map(k=>[k,x[k]]));

export function personalManifestations(s,a){
 if(!s.embodiedAscension)return [];
 const records=authoredArts(s,a);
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
 return groupManifestations(s,a,records);
}

// Identity belongs to one bearer and discipline. Keep the exact form/id
// address for every action, including earlier designs with the same name.
export function manifestationForms(groups){
 return groups.flatMap(({expressions,...root})=>[root,...(expressions??[])]);
}
export function mapManifestations(groups,describe){
 return groups.map(({expressions,...root})=>({...describe(root),
  ...(expressions?.length?{expressions:expressions.map(describe)}:{})}));
}
export function groupManifestations(s,a,records){
 const paths=new Map();
 for(const x of records){
  if(!disciplines.includes(x.discipline)||x.owner!==undefined&&x.owner!==a)continue;
  if(!paths.has(x.discipline))paths.set(x.discipline,[]);
  paths.get(x.discipline).push(x);
 }
 return [...paths].map(([path,forms])=>{
  if(forms.length===1)return forms[0];
  // A pursuit can explicitly name the design that produced a native
  // technique. Honour that evidence even if the inventories reorder.
  let source;
  if(path==='martial'&&forms.some(x=>['body','blade','concept'].includes(x.foundation.form))){
   for(const h of Object.values(s.history)){
    const link=h.result?.world?.personalPursuits?.[a]?.expression;
    if(!link||!forms.some(x=>x.foundation.form!=='personal'&&x.foundation.id===link.id))continue;
    source=forms.find(x=>x.foundation.form==='personal'&&x.foundation.id===link.source&&liveArt(x));
    if(source)break;
   }
  }
  const primary=source??forms.find(x=>liveArt(x)&&x.foundation.form==='personal'&&!x.bound)??
   forms.find(liveArt)??forms[0];
  return {...primary,expressions:forms.filter(x=>x!==primary)};
 });
}

// Private combat brief. Historical uses count demonstrations, never live
// charges. Only show a known design when its own native owner reports it
// deployed. A deployment does not promise a funded or permitted next use.
export function npcDeployments(s,a,groups=personalManifestations(s,a)){
 const records=manifestationForms(groups);
 const actor=s.actors[a],result=[];
 if(!records.length||!actor?.living?.health.hp||s.lifecycles?.[a]?.death||absentBody(actor))return result;
 const add=(discipline,form,id,v,details={})=>{
  const design=records.find(x=>x.discipline===discipline&&x.foundation.form===form&&x.foundation.id===id);
  if(!design||v.until<=s.time)return;
  const parent=groups.find(x=>x.discipline===discipline);
  result.push({discipline,foundation:{form,id},name:design.name,
   ...(parent?.expressions?.length?{manifestation:fields(parent,['name','foundation'])}:{}),...fields(v,['until','remaining']),...structuredClone(details)});
 };
 for(const art of records)for(const slot of art.activeForms??[]){
  if(art.owner===a&&liveArt(art))add(art.discipline,'personal',art.foundation.id,slot,{slot:slot.slot,expression:slot.name});
 }
 for(const v of bladeExpressions(s.martial?.[a])){
  const t=s.martialTechniques[v.technique];
  if(bladeOccupied(s,a,v))add('martial',t.bodyForm?'body':t.bladeConcept?'concept':'blade',v.technique,v,fields(v,['captured']));
 }
 const arc=s.arcane?.[a];
 if(arc?.middle?.personalProjections){
  const {projections}=arcaneCircuits(s,a,arc).intermediate;
  for(const v of activeSustainedCircuits(s,a,arc)){
   const x=projections.find(x=>x.spell===v.spell&&x.active);
   if(x)add('arcane','projection',v.spell,v,fields(x,['point','echo']));
  }
 }
 if(arc?.advanced)for(const form of ['release','domain','world']){
  const v=arcaneManifestationPresence(s,a,arc,0,null,false,form);
  if(v)add('arcane',form,v.foundation,v);
 }
 const soul=s.souls?.[a];
 if(soul?.manifestations){
  const v=soulForms(s,a,soul);
  for(const x of v.personalChoruses??[])if(x.presence?.active)add('soul','chorus',x.id,x.presence);
  for(const x of v.personalVessels??[])if(x.presence?.active)add('soul','vessel',x.method,x.presence);
 }
 const space=s.dimensional?.[a];
 for(const key of ['spatialMark','parallelSpatialMark']){
  const v=space?.[key]&&liveSpatialMark(s,a,0,space[key].id);
  if(v&&v.location===actor.location)add('dimensional','mark',v.id,v,{point:v.point,anchor:v.anchor});
 }
 if(space?.pocketAperture){
  const v=spatialForms(s,a,s.dimensionalLaws[space.law],space).pocket?.personalForm?.presence;
  if(v?.active)add('dimensional','aperture',space.pocket,v,{mode:v.mode});
 }
 const anatomy=deployedGenesisAnatomy(s,a);
 // A renewal seed grows spare organs without any attack charges.
 if(anatomy)add('transmutation','anatomy',anatomy.signature,anatomy.kind==='renewal-seed'?{until:anatomy.until}:anatomy,{mode:anatomy.kind,spares:anatomy.spares});
 for(const x of records)if(x.discipline==='runic'&&x.foundation.form==='inscription'){
  const site=x.foundation.id,v=s.runicArtifacts[site],threshold=v.personalThreshold;
  if(activePersonalLattice(s,a,site,v))add('runic','inscription',site,v.personalLattice,{mode:'lattice'});
  if(threshold?.remaining&&v.integrity>0&&s.runicSites[site].location===actor.location)add('runic','inscription',site,threshold,{mode:'threshold',point:threshold.point});
  if(v.personalFormation)add('runic','inscription',site,v.personalFormation,{mode:'formation',region:v.personalFormation.region});
 }
 const sacred=s.mysticism?.[a];
 if(sacred?.manifestation?.mission){
  const v=sacredForms(s,sacred).manifestation;
  if(v.active)add('mysticism','sacred',v.mission,v);
 }
 if(s.covenant?.[a])for(const v of guardianView(s,a)){
  if(v.owner===a&&v.active)add('covenant','guardian',v.target,v,{channel:v.channel,bearer:v.protect==='spirit'?v.spirit:a});
 }
 return result;
}

// Resolve shorthand in an authorized preview. The request that is committed
// uses the same full, native design as a hand-authored action. The native
// planner still checks witnesses, anatomy, inheritance, location and cost.
export function deriveManifestation(s,a,key,x){
 const {from,kind,expression:e,subject,anchor}=x;
 if(!from||Object.keys(from).length!==2||typeof from.id!=='string'||typeof from.form!=='string'||
    !e||typeof e!=='object'||Array.isArray(e)||!Object.keys(x).every(k=>['from','kind','expression','subject','anchor'].includes(k)))return null;
 const group=personalManifestations(s,a).find(r=>r.discipline===key);
 const v=group&&manifestationForms([group]).find(r=>r.foundation.id===from.id&&r.foundation.form===from.form);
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


// A practitioner supplies the identity and behaviour. The response is a
// recipe for ONE ordinary action. Descriptions cannot supply effects, costs,
// extra actors or permissions. Evidence lives with the original transaction.
const object=x=>!!x&&typeof x==='object'&&!Array.isArray(x);
const has=(x,k)=>Object.hasOwn(x,k);
const onlyKeys=(x,keys)=>object(x)&&Object.keys(x).every(k=>keys.includes(k));
const word=(x,n)=>typeof x==='string'&&x.trim()===x&&!!x&&x.length<=n;
const id=x=>word(x,80)&&/^[a-zA-Z0-9_-]+$/.test(x)&&!['constructor','prototype','__proto__'].includes(x);
const disciplines=['martial','arcane','runic','soul','dimensional','transmutation','covenant','mysticism'];
export const expressionUses={martial:'martialUse',arcane:'arcaneUse',soul:'soulAccess',runic:'runicUse',dimensional:'dimensionalUse',transmutation:'transmutationUse',covenant:'covenantUse',mysticism:'mysticismUse'};
export function knownSource(s,id,k){
 const f=s.world?.facts?.[k];
 return typeof k==='string'&&s.actors[id].knowledge.includes(k)&&f?.kind==='fact'&&f.discovery==='narrative'&&
  s.world.entities?.[f.entityId]?.links?.some(l=>l.kind==='actor'&&l.id===id);
}
const paths=['composition','method','shape','invoke','combine'];
const declaration=['name','appearance','principle','responses','evolves','requires','evolution','refinementOnly','origins'];
const proofs=xs=>Array.isArray(xs)&&xs.length>0&&xs.every(id)&&new Set(xs).size===xs.length;
const proven=(v,xs)=>!xs||xs.every(k=>has(v.demonstrations,k)&&v.demonstrations[k]>0);
// Optional descriptions of one power's development. Neither age nor a
// native rank grants these. A design can start complete or omit stages.
const stages=['partial','developing','mature','true'];
export const validStage=x=>stages.includes(x);
export const stageReached=(current,required)=>validStage(required)&&stages.indexOf(current)>=stages.indexOf(required);
const accomplished=(v,w)=>!w||(!w.stage||stageReached(v.maturity,w.stage))&&
 (!w.mastered||w.mastered.every(k=>v.mastered?.includes(k)));
const growthReady=(v,b)=>{
 if(!accomplished(v,b))return false;
 const x=b.growth;
 if(!x)return true;
 if(x.stage)return !stageReached(v.maturity,x.stage);
 return !v.mastered?.includes(x.master)&&has(v.demonstrations,x.master)&&v.demonstrations[x.master]>=(x.uses??1);
};
export function growthReceipt(access,targetId,growth){
 return {...fields(access,['foundation','discipline','name']),targetId,
  ...(growth.stage?fields(growth,['stage','appearance']):{master:growth.master,application:access.application})};
}
function readGrowth(s,index,h,used){
 const r=h.result,g=r.manifestationGrowth,k=g?.targetId,t=s.targets[k],c=t?.context,b=c?.manifestation;
 const v=index.found.get(b?.foundation),x=b?.growth;
 if(!id(k)||used.has(k)||!x||b.grant||!liveArt(v)||c.actorId!==v.owner||t.progress!==1||c.uses!==0||
    has(h,'personalArt')||has(r,'personalExpression')||has(r,'manifestationLink')||!demonstrated(r)||!proven(v,b.proven)||!growthReady(v,b)||!hasSupport(index,v,b.support))throw Error('invalid manifestation growth');
 const application=x.master?v.responses.find(y=>y.id===x.master)?.name:undefined;
 const expected=growthReceipt({foundation:v.foundation.id,discipline:v.discipline,name:v.name,application},k,x);
 if(r.manifestationAccess?.foundation!==b.foundation||JSON.stringify(canonical(expected))!==JSON.stringify(canonical(g)))
  throw Error('invalid growth receipt');
 used.add(k);
 if(x.stage){
  v.maturity=x.stage;
  if(x.appearance)v.appearance=x.appearance;
 }
 else (v.mastered??=[]).push(x.master);
 (v.milestones??=[]).push({...fields(x,['stage','master']),name:c.description,revision:r.revision});
}
// A link is an ordinary pair of recorded decisions. Replay the exact
// registered terms in revision order alongside demonstrations and losses.
// Never inspect today's location, health or title to rewrite a past choice.
// A manifestation can be borne by another mind. The tie concerns the
// manifested art alone. It never grants the controller of either actor.
const aspectOf=x=>x?.kind==='embody'||x?.kind==='summon';
export const absentSite=location=>typeof location==='string'&&/^absent-(?:personal|echo)-[0-9a-f]{32}$/.test(location);
export const absentBody=a=>absentSite(a?.location);
export const hiddenSite=id=>'absent-'+id;
const liveArt=v=>v&&!v.sacrificedFor&&!v.dismissed&&!v.retiredBy&&!v.passedOn&&!v.suppressed&&!v.usurped;
const handover=m=>m==='pass'||m==='bequeath';
const inheritanceOf=v=>{
 const records=[...(v.legacy??[])];
 for(const {id,name} of v.responses)if(has(v.demonstrations,id)&&!records.some(x=>x.id===id&&x.name===name))records.push({id,name});
 return records;
};
const offeredUses=(v,offer)=>v.responses.filter(x=>offer.proven.includes(x.id)).map(({id,name})=>({id,name}));
const contestReady=(s,a)=>{
 const m=s.souls?.[a];
 return !!(m?.proofs.length&&s.soulLaws[m.law].refinementLaw);
};
function beyondReach(s,owner,{to,reach}){
 const a=s.actors[owner],b=s.actors[to];
 if(a.location!==b.location)return true;
 const x=a.combatCoordinates,y=b.combatCoordinates;
 // A shared scene without measured positions establishes no distance.
 return !!(x&&y&&x.location===a.location&&y.location===b.location&&Math.hypot(x.x-y.x,x.y-y.y)>reach);
}
function authority(s,owner,offer){
 if(!offer.contest)return 'source';
 const delta=availableSoulFlow(s,owner)-availableSoulFlow(s,offer.to);
 return delta>0?'source':delta<0?'aspect':'equal';
}
// A bodily hold is scoped to a disclosed set of movements and contacts.
// There is no delegation of the host's credentials or private knowledge.
const involved=(s,id)=>s.actors[id].possession||Object.values(s.actors).some(a=>a.possession?.director===id);
function holdBroken(s,body,p){
 const terms=s.targets[p.offer]?.context,offer=terms?.manifestationLink;
 if(!offer?.possession||terms.actorId!==body||offer.to!==p.director)return 'link';
 if(p.until<=s.time)return 'expired';
 for(const k of [body,p.director]){
  const a=s.actors[k];
  if(!a?.living?.health.hp||absentBody(a)||s.lifecycles?.[k]?.death||s.reincarnations?.[k])return 'unavailable';
  if(a.location!==s.targets[p.offer].location)return 'separated';
 }
 if(beyondReach(s,body,offer))return 'separated';
 if(offer.contest&&authority(s,body,offer)!=='aspect')return 'outmatched';
}
// Terms are authored once on a specific bond. Recompute the bearer's
// earned protection at the decision, including during chronological replay.
function controlTerms(source,offer){
 let bonus=0,steady=false;
 const protectedActions=new Set();
 for(const rule of offer.control??[]){
  if(!accomplished(source,rule))continue;
  bonus+=rule.bonus??0;
  if(rule.steady)steady=true;
  for(const key of rule.protect??[])protectedActions.add(key);
 }
 const allowed=offer.possession?.actions.filter(k=>!steady&&!protectedActions.has(k))??[];
 return {bonus,steady,protectedActions,allowed};
}
export function possessionAllows(s,body,director,offer,targetId){
 const p=s.actors[body]?.possession;
 if(!p||p.director!==director||p.offer!==offer||holdBroken(s,body,p))return false;
 const terms=s.targets[offer].context.manifestationLink;
 if(!terms.control)return terms.possession.actions.includes(targetId);
 const grant=artIndex(s).offers.get(offer);
 return !!grant&&controlTerms(grant.source,terms).allowed.includes(targetId);
}
export function startPossession(s,q,x,result){
 const terms=s.targets[x.offer].context,body=terms.actorId,director=terms.manifestationLink.to;
 const until=s.time+terms.manifestationLink.possession.seconds;
 const hold={offer:x.offer,director,until,revision:s.revision};
 s.actors[body].possession=hold;
 result.bodyControl={...hold,body,startedAt:s.time,targetId:q.targetId};
}
function settlePossession(s,h,body,key,v){
 const p=s.actors[body].possession;
 if(!p||p.offer!==key)return;
 const r=h.result,decision=r.manifestationLink;
 const end=decision&&['resist','relinquish'].includes(decision.kind)&&s.targets[decision.targetId].context.manifestationLink.offer===key;
 const reason=end?decision.kind:!v.bound||v.suppressed?'link':holdBroken(s,body,p);
 if(!reason)return;
 delete s.actors[body].possession;
 (h.possessionEnds??=[]).push({body,offer:key,reason});
}
// Check transitions in receipt order without applying today's balance to
// old actions. The body owns the active condition just like a combat hold.
function readControl(s,index,h,active,ended){
 const r=h.result,p=r.bodyControl,order=r.possessedAction;
 if(r.manifestationLink?.kind==='possess'&&!r.bodyControl)throw Error('missing possession start');
 if(has(r,'bodyControl')){
  const target=s.targets[p?.targetId],x=target?.context?.manifestationLink;
  const grant=index.offers.get(x?.offer),v=index.found.get(grant?.received);
  if(!v?.bound||!grant.offer.possession||!controlTerms(grant.source,grant.offer).allowed.length||
     x.offer!==p.offer||p.director!==v.owner||p.body!==grant.source.owner||
     p.revision!==r.revision||!finite(p.startedAt)||p.startedAt>s.time||!finite(p.until)||p.until-p.startedAt!==grant.offer.possession.seconds||
     active.has(p.body)||target.context.uses!==0||!(x.kind==='possess'&&r.manifestationLink?.targetId===p.targetId||
       x.kind==='channel'&&x.takeover&&r.success===false))throw Error('invalid possession start');
  active.set(p.body,{offer:p.offer,director:p.director,until:p.until,revision:p.revision});
 }
 if(has(r,'possessedAction')&&order?.seed!==true){
  const target=r.npcAction?.targetId,exchange=r.combat?.exchange;
  let hold=active.get(order?.body);
  // The first entry of a two-contact exchange can end the hold.
  // Only its already committed, interrupted or simultaneous counterpart
  // may finish under that order, never a fresh action after expiry.
  const prior=ended.get(order?.body);
  if(!hold&&prior?.revision===r.revision-1&&exchange&&exchange.startedAt<prior.hold.until&&
     exchange.scheduledAt<=prior.hold.until&&(exchange.simultaneous||r.combat.interrupted&&!r.success))hold=prior.hold;
  if(!hold||order.offer!==hold.offer||order.director!==hold.director||!r.combat||
     !controlTerms(index.offers.get(hold.offer).source,s.targets[hold.offer].context.manifestationLink).allowed.includes(target))throw Error('invalid possessed action');
 }
 for(const event of h.possessionEnds??[]){
  if(!active.has(event?.body)||active.get(event.body).offer!==event.offer)throw Error('invalid possession end');
  ended.set(event.body,{revision:r.revision,hold:active.get(event.body)});
  active.delete(event.body);
 }
}
function checkHolds(s,active){
 const participants=new Set();
 for(const [body,a] of Object.entries(s.actors)){
  if(!has(a,'possession')||s.targets[a.possession?.offer]?.patronage?.kind==='offer-seed')continue;
  const p=active.get(body);
  if(!p||participants.has(body)||participants.has(p.director)||holdBroken(s,body,p)||
     JSON.stringify(canonical(a.possession))!==JSON.stringify(canonical(p)))throw Error('invalid possession');
  participants.add(body);participants.add(p.director);active.delete(body);
 }
 if(active.size)throw Error('missing possession');
}
function freeAspect(v){
 delete v.bound;
 delete v.dismissed;
 delete v.suppressed;
 v.independent=true;
}
function freeDependants(index,source){
 delete source.anchor;
 for(const grant of index.offers.values())if(grant.source===source&&aspectOf(grant.offer)){
  const v=index.found.get(grant.received);
  if(v?.bound)freeAspect(v);
 }
}
function decideLink(s,index,targetId,hash,receipt){
 const t=s.targets[targetId],c=t?.context,x=c?.manifestationLink;
 if(!x)return null;
 const {found,offers}=index,key=x.offer??targetId;
 const terms=s.targets[key].context,offer=terms.manifestationLink;
 const source=found.get(offer.foundation),kind=x.kind;
 let before=offers.get(key);
 if(!liveArt(source)||source.bound||source.owner!==terms.actorId||!proven(source,offer.proven))return null;
 // The death is a dated event. A future death cannot validate an early
 // claim or invalidate a transfer already completed during life.
 const at=receipt?.revision??s.revision+1;
 const dead=a=>s.lifecycles?.[a]?.death?.revision<at;
 if(dead(c.actorId)||!x.offer&&dead(offer.to))return null;
 if((kind==='accept'||kind==='decline')&&dead(terms.actorId)!==(offer.kind==='bequeath'))return null;
 const aspect=aspectOf(offer);
 const answer={targetId,kind,mode:offer.kind,name:source.name,discipline:source.discipline,
  ...fields(offer,['backlash','voluntary','archive']),
  ...(offer.works?{workTitles:offer.works.map(k=>s.goods.items[k].name)}:{}),
  ...(offer.possession?{controlSeconds:offer.possession.seconds}:{}),...(x.takeover?{takeover:true}:{}),
  ...(offer.bodily?{bodily:true}:{}),...(aspect&&offer.contest?{contest:offer.contest,reach:offer.reach}:{})};
 if(!x.offer){
  if(before)return null;
  before={source,offer,state:'pending'};
  offers.set(key,before);
  answer.to=offer.to;
  if(kind!=='summon')return answer;
  answer.bodyName=offer.body.name;
 }
 if(!before||before.source!==source)return null;
 const open=before.state==='pending',sharing=before.state==='accepted'&&offer.kind==='share';
 if(aspect&&before.state==='accepted'){
  const v=found.get(before.received);
  if(!v?.bound||dead(terms.actorId)||dead(offer.to))return null;
  // Validate the historical decision structurally. The present balance
  // can never be used to invalidate an earlier result.
  if(kind==='release'&&offer.voluntary){
   freeAspect(v);before.state='closed';
   return answer;
  }
  if(kind==='dismiss'||kind==='recall'){
   if(!v.summoned||!!v.dismissed!==(kind==='recall'))return null;
   if(kind==='dismiss'){
    if(!receipt&&authority(s,source.owner,offer)!=='source')return null;
    v.dismissed=true;index.forms.delete(v.foundation.id);
   }else delete v.dismissed;
   return {...answer,bodyName:offer.body.name};
  }
  if(v.dismissed&&kind!=='liberate')return null;
  if(offer.control&&['channel','compel','possess','resist'].includes(kind)){
   const rule=controlTerms(source,offer);
   const steady=rule.steady||(x.takeover||kind==='possess'?rule.allowed.length===0:rule.protectedActions.has(x.route));
   if(steady&&(kind==='compel'||kind==='possess'))return null;
   if(kind==='channel'||kind==='resist'){
    answer.controlState=steady?'steady':rule.protectedActions.size?'partial':'contested';
    if(rule.bonus&&!steady)answer.controlBonus=rule.bonus;
   }
  }
  if(['resist','relinquish'].includes(kind)){
   if(!offer.possession||!receipt&&s.actors[source.owner].possession?.offer!==key)return null;
   return answer;
  }
  if(!receipt&&s.actors[source.owner].possession)return null;
  if(kind==='channel'&&answer.controlState==='steady')return v.suppressed?null:answer;
  if(kind==='possess'||x.takeover){
   if(!offer.possession||v.suppressed||!receipt&&(involved(s,source.owner)||involved(s,v.owner)||
      offer.contest&&authority(s,source.owner,offer)!=='aspect'||offer.possession.seconds>Number.MAX_SAFE_INTEGER-s.time-c.seconds))return null;
   return answer;
  }
  if(kind==='compel'||kind==='channel'){
   if(!offer.bodily||v.suppressed)return null;
   if(kind==='compel'&&(!offer.contest||!receipt&&authority(s,source.owner,offer)!=='aspect'))return null;
   return answer;
  }
  if(kind==='suppress'){
   if(v.suppressed||!receipt&&authority(s,source.owner,offer)!=='source')return null;
   v.suppressed=true;index.forms.delete(v.foundation.id);
  }else if(kind==='restore'){
   if(!v.suppressed)return null;
   delete v.suppressed;
  }else if(kind==='liberate')freeAspect(v);
  else if(kind==='usurp'){
   if(v.suppressed||!offer.contest||!receipt&&(authority(s,source.owner,offer)!=='aspect'||beyondReach(s,source.owner,offer)))return null;
   source.usurped=true;
   freeDependants(index,source);
  }else return null;
  return answer;
 }
 if(!(open&&['accept','decline','withdraw','summon'].includes(kind)||sharing&&['withdraw','release'].includes(kind)))return null;
 const establish=kind==='accept'||kind==='summon';
 if(establish&&(handover(offer.kind)||aspect)){
  const {to}=offer;
  const next=hash?artId(hash,to,source.discipline,source):receipt?.manifestationLink.received;
  if(!id(next)||found.has(next))return null;
  // An aspect inherits only the disclosed applications. It can practise
  // new ones under its own identity, even before it gains independence.
  found.set(next,{owner:to,discipline:source.discipline,foundation:{form:'personal',id:next},
   ...fields(source,['name','appearance','principle','refinementOnly']),responses:[],demonstrations:{},
   ...(kind==='summon'?{summoned:true}:{}),
   ...(aspect?{bound:true,legacy:offeredUses(source,offer)}:{generation:(source.generation??1)+1,legacy:inheritanceOf(source)})});
  if(!aspect){source.passedOn=true;freeDependants(index,source);}
  before.received=next;
  answer.received=next;
 }
 before.state=establish?'accepted':'closed';
 return answer;
}

export function planManifestationLink(s,targetId,hash,eligible,knownOpponent){
 const {context:c,location}=s.targets[targetId],x=c.manifestationLink;
 const terms=x.offer?s.targets[x.offer].context:c,offer=terms.manifestationLink;
 const owner=terms.actorId,recipient=offer.to,aspect=aspectOf(offer);
 if(x.kind!=='withdraw'&&x.kind!=='release'&&x.kind!=='decline'){
  if(!eligible(c.actorId))return null;
  if(x.kind==='summon'){
   if(has(s.actors,recipient)||offer.contest&&!contestReady(s,owner))return null;
  }else if(offer.kind==='pass'||aspect&&(!x.offer||['accept','channel','compel','possess'].includes(x.kind))){
   if(!eligible(owner)||!eligible(recipient)||s.actors[owner].location!==location||s.actors[recipient].location!==location)return null;
   if(offer.contest&&(!contestReady(s,owner)||!contestReady(s,recipient)||beyondReach(s,owner,offer)))return null;
  }
  if(x.kind==='dismiss'&&(!eligible(recipient)||s.actors[recipient].location!==location))return null;
  if(x.kind==='recall'&&!absentBody(s.actors[recipient]))return null;
  if(offer.kind==='share'&&!eligible(owner))return null;
 }
 const index=artIndex(s),result=decideLink(s,index,targetId,hash);
 if(!result)return null;
 const source=index.found.get(offer.foundation);
 let control;
 if(offer.possession&&(!x.offer||['accept','possess'].includes(x.kind)||x.takeover)){
  const permitted=[];
  const actions=x.takeover||x.kind==='possess'?controlTerms(source,offer).allowed:offer.possession.actions;
  for(const targetId of actions){
   const {context,combat}=s.targets[targetId];
   if(!context.requiresKnowledge.every(f=>s.actors[c.actorId].knowledge.includes(f))||
      combat.opponent&&!knownOpponent(s,c.actorId,combat.opponent))return null;
   permitted.push({targetId,kind:combat.kind,name:context.description,seconds:context.seconds,
    ...(combat.opponent?{opponent:s.actors[combat.opponent].living.name}:{}),
    ...(combat.mode?{mode:combat.mode}:{}),...(combat.to?{to:structuredClone(combat.to)}:{})});
  }
  control={permitted};
 }
 const applications=(offer.kind==='share'||aspect?offeredUses(source,offer):inheritanceOf(source)).map(x=>x.name);
 return {result,applications,control,...(x.kind==='dismiss'?{bodyId:index.offers.get(x.offer).received}:{})};
}

// Only real changes to ongoing ties need a record. Keep it on the private
// side of the action that caused it, including travel by a third party.
// This preserves an escape through return travel, recovery and replay.
const bodyEnded=(s,a,revision)=>s.lifecycles?.[a]?.death?.revision===revision||s.reincarnations?.[a]?.revision===revision;
// Snapshot the network before any loss frees a survivor or returns a
// dismissed body. Only death transmits harm. Suppression leaves a tie intact.
function backlashTargets(s,{found,offers},revision){
 const groups=new Map(),targets=[];
 const died=id=>s.lifecycles?.[id]?.death?.revision===revision;
 const absent=new Set();
 for(const v of found.values())if(v.dismissed)absent.add(v.owner);
 for(const {source,offer,received} of offers.values()){
  if(!offer.backlash||!aspectOf(offer)||!found.get(received)?.bound||
     absent.has(source.owner)||absent.has(offer.to))continue;
  let peers=groups.get(source);
  if(!peers)groups.set(source,peers=new Map());
  peers.set(offer.to,offer.backlash);
 }
 for(const [{owner},peers] of groups){
  // Multiple deaths in one contact produce one shock per source. The
  // original bears the strongest loss, each peer only its agreed risk.
  let peak=0;
  for(const [id,damage] of peers)if(died(id))peak=Math.max(peak,damage);
  if(!peak&&!died(owner))continue;
  if(!died(owner))targets.push({actorId:owner,damage:peak});
  for(const [actorId,damage] of peers)if(!died(actorId))targets.push({actorId,damage});
 }
 return targets;
}
function validImpact(x){
 return finite(x.hp)&&Number.isSafeInteger(x.hpDelta)&&x.hpDelta<0&&finite(x.hp-x.hpDelta)&&
  x.incapacitated===(x.hp===0)&&-x.hpDelta===Math.min(x.damage,x.hp-x.hpDelta);
}
function checkBacklash(s,index,h){
 const impacts=h.manifestationBacklash;
 if(!Array.isArray(impacts)||!impacts.length||!Array.isArray(h.manifestationChanges)||!h.manifestationChanges.some(x=>x?.change==='loss'))
  throw Error('invalid manifestation backlash');
 const targets=backlashTargets(s,index,h.result.revision);
 // An already unconscious body is skipped. Its present HP cannot tell us
 // when it recovered. Match each paid loss to one original exposure only.
 let i=0;
 for(const x of impacts){
  while(i<targets.length&&targets[i].actorId!==x?.actorId)i++;
  if(!onlyKeys(x,['actorId','damage','hpDelta','hp','incapacitated'])||i===targets.length||targets[i++].damage!==x.damage||
     !validImpact(x))
   throw Error('invalid manifestation backlash');
 }
}
export function settleManifestations(s,h,harm,definitions=Object.values(s.targets)){
 if(!definitions.some(t=>t.progress&&aspectOf(t.context?.manifestationLink)))return;
 const index=artIndex(s),{found,offers}=index;
 for(const {actorId,damage} of backlashTargets(s,index,h.result.revision)){
  const actor=s.actors[actorId];
  if(!actor.living?.health.hp||absentBody(actor))continue;
  const {hpDelta,hp,incapacitated}=harm(actorId,damage);
  (h.manifestationBacklash??=[]).push({actorId,damage,hpDelta,hp,incapacitated});
 }
 for(const [key,{offer,source,received}] of offers){
  if(!aspectOf(offer))continue;
  const v=found.get(received);
  if(!v)continue;
  const a=source.owner,control=authority(s,a,offer);
  settlePossession(s,h,a,key,v);
  const loss=bodyEnded(s,a,h.result.revision)||bodyEnded(s,v.owner,h.result.revision);
  // A dissolved body returns at its original site if the bond ends.
  // Absence is never a travelled distance or an escape.
  if(v.summoned&&absentBody(s.actors[v.owner])&&(!v.bound||loss))s.actors[v.owner].location=s.targets[key].location;
  if(!v.bound)continue;
  if(loss){
   (h.manifestationChanges??=[]).push({offer:key,change:'loss'});
  }else if(control==='aspect'&&!absentBody(s.actors[a])&&!absentBody(s.actors[v.owner])&&beyondReach(s,a,offer)){
   (h.manifestationChanges??=[]).push({offer:key,change:'escape'});
  }else if(v.suppressed&&control!=='source'){
   (h.manifestationChanges??=[]).push({offer:key,change:'restore'});
  }
 }
}
// The outer expression is appended after the native action. A permanent
// replacement can free a body that was absent during that action.
export function returnReleasedBodies(s){
 if(!Object.values(s.actors).some(absentBody))return;
 const {found,offers}=artIndex(s);
 for(const [key,{received,offer}] of offers)if(offer.kind==='summon'&&found.get(received)?.independent&&absentBody(s.actors[offer.to])){
  s.actors[offer.to].location=s.targets[key].location;
 }
}
function applyChanges(s,index,h){
 const changes=h.manifestationChanges;
 if(!Array.isArray(changes)||!changes.length)throw Error('invalid manifestation change');
 const seen=new Set();
 for(const x of changes){
  const grant=index.offers.get(x?.offer),v=index.found.get(grant?.received);
  if(!onlyKeys(x,['offer','change'])||seen.has(x.offer)||!v?.bound||!aspectOf(grant.offer))throw Error('invalid manifestation change');
  seen.add(x.offer);
  const loss=bodyEnded(s,v.owner,h.result.revision)||bodyEnded(s,grant.source.owner,h.result.revision);
  if(loss&&x.change==='loss')freeAspect(v);
  else if(!loss&&grant.offer.contest&&x.change==='escape')freeAspect(v);
  else if(!loss&&grant.offer.contest&&x.change==='restore'&&v.suppressed)delete v.suppressed;
  else throw Error('invalid manifestation change');
 }
}

export function manifestationAccess(s,actor,binding,eligible){
 return workingAccess(artIndex(s),actor,binding,s.time,eligible,s.actors[actor].location);
}
function hasSupport({found,offers},v,key,eligible=()=>true){
 if(!key)return true;
 const right=offers.get(key),partner=found.get(right?.received);
 return right?.state==='accepted'&&right.source===v&&right.offer.voluntary&&
  partner?.bound&&liveArt(partner)&&eligible(partner.owner);
}
// A released duet ends immediately. Solo selections and genuinely learned
// skills survive. Suppression can end a call but cannot silently renew it.
function endUnsupported(index){
 for(const [key,slots] of index.forms)for(const [slot,x] of slots){
  if(x.support&&!hasSupport(index,index.found.get(key),x.support))slots.delete(slot);
 }
}
function workingAccess(index,actor,binding,at,eligible,site){
 const {found,offers}=index;
 let v=found.get(binding.foundation),holder=v;
 if(!v||!proven(v,binding.proven)||!hasSupport(index,v,binding.support,eligible)||binding.supplyMana&&v.anchor&&v.anchor.location!==site)return null;
 if(binding.grant){
  const right=offers.get(binding.grant);
  if(right?.state!=='accepted'||right.source!==v||right.offer.to!==actor||
     !binding.proven.every(k=>right.offer.proven.includes(k)))return null;
  if(binding.draw&&right.offer.kind!=='share')return null;
  if(right.offer.kind==='share'){
   if(!liveArt(v)||!eligible(v.owner))return null;
  }else{
   holder=found.get(right.received);
   if(!liveArt(holder)||holder.owner!==actor)return null;
  }
 }else if(!liveArt(v)||v.owner!==actor)return null;
 // A visitor may use a mature working with permission, but cannot
 // borrow the owner's personal skill or establish a milestone for them.
 if(holder.owner!==actor&&(binding.growth||binding.mastered))return null;
 if(!growthReady(holder,binding))return null;
 const ease=binding.ease,master=binding.growth?.master;
 const savedStamina=ease&&holder.owner===actor&&accomplished(holder,ease)?ease.stamina:0;
 // A temporary privilege still needs a fresh success by the active source.
 if(binding.within&&(!holder.last?.success||!binding.proven.includes(holder.last.response)||at-holder.last.at>binding.within))return null;
 return {name:holder.name,discipline:holder.discipline,...(holder.owner===actor?{foundation:holder.foundation.id}:{}),
  ...(binding.support?{supported:true}:{}),
  ...(master?{application:holder.responses.find(x=>x.id===master).name}:{}),
  ...(savedStamina?{savedStamina}:{}),...(binding.grant?{grant:binding.grant}:{})};
}
const finite=x=>Number.isSafeInteger(x)&&x>=0;
// The registered working owns the available choices. Keep only the
// realised selection in the chronological index, never on a second clock.
export function validFormList(xs,spend=false){
 return Array.isArray(xs)&&xs.length>0&&xs.every(x=>onlyKeys(x,spend?['slot','form','units']:['slot','form'])&&
  id(x.slot)&&id(x.form)&&(!has(x,'units')||finite(x.units)&&x.units>0))&&new Set(xs.map(x=>x.slot)).size===xs.length;
}
export const formWorking=b=>!!(b?.sustain||b?.release||b?.draw||b?.store||b?.reclaim||b?.forge||b?.anchor||b?.archive);
const elapsedLoss=(x,at)=>x.decay?Math.floor((at-x.since)/x.decay):0;
function remaining(x,at){
 if(x.uses===undefined)return undefined;
 // Count elapsed losses once. A deposit can fill an empty vessel without
 // owing losses from time spent empty or restarting its original clock.
 return Math.max(0,x.balance-(elapsedLoss(x,at)-x.tick));
}
function canRefill(x,at,site){
 return x?.refillable&&(!x.local||site===x.site)&&(x.until===undefined||at<x.until);
}
function available(x,start,end,site){
 return !!x&&start>=x.since&&(!x.local||site===x.site)&&
  (x.until===undefined||start<x.until&&end<=x.until)&&!(remaining(x,end)<=0);
}
const formView=(x,at)=>({...(x.refillable?{capacity:x.uses}:{}),...(x.support?{supported:true}:{}),...fields(x,['slot','form','name','appearance','until','decay','local','item','equipmentName','referenceTitle']),
 ...(x.uses===undefined?{}:{remaining:remaining(x,at)})});
function activeAt(index,v,refs,start,end,site){
 const slots=index.forms.get(v.foundation.id);
 return refs.every(r=>{
  const x=slots?.get(r.slot);
  return x?.form===r.form&&available(x,start,end,site);
 });
}
export function coversResponse(s,art,seconds){
 const refs=art.response.when?.active;
 if(!refs)return true;
 const index=artIndex(s),v=index.found.get(art.id);
 return liveArt(v)&&finite(seconds)&&activeAt(index,v,refs,s.time,s.time+seconds,s.actors[v.owner].location);
}
// Only a deposited object can leave the reserve. History owns the
// association, while the existing goods record owns condition and power.
export function reservedEquipment(s,item,index=artIndex(s)){
 return index.consumed.has(item)||[...index.archives.values()].some(books=>books.has(item))||[...index.found.values()].some(v=>v.reserve?.some(x=>x.item===item));
}
function reservePlan(s,index,t,start,replay){
 const c=t.context,b=c.manifestation,a=c.actorId,key=b.foundation;
 const v=index.found.get(key),slots=index.forms.get(key);
 const item=b.store??b.reclaim,gear=reservableEquipment(s,item);
 if(!gear||v?.owner!==a)return null;
 if(b.store){
  if(reservedEquipment(s,item,index))return null;
  if(!replay&&(s.goods.stocks[a]?.[item]!==1||Object.values(s.goods.stocks).filter(m=>has(m,item)).length!==1||
      Object.values(s.goods.equipment?.[a]??{}).includes(item)||
      equipmentCondition(s,item)?.remaining===0||Object.values(s.runicSites??{}).some(x=>x.host?.item===item)))return null;
 }else if(!v.reserve?.some(x=>x.item===item)||[...slots?.values()??[]].some(x=>
   x.item===item&&available(x,start,start,x.site)))return null;
 return {gear,quote:{kind:b.store?'store':'reclaim',name:gear.name}};
}
function canCall(s,index,v,old,item,replay){
 const gear=v?.reserve?.find(x=>x.item===item);
 if(!gear)return false;
 const current=calledSlot(index,v,item);
 if(current&&current!==old)return false;
 if(replay)return true;
 const equipped=s.goods.equipment?.[v.owner]?.[gear.slot];
 return (!equipped||old?.item===equipped)&&equipmentCondition(s,item)?.remaining!==0;
}
function removeReserve(v,item){
 const pos=v.reserve?.findIndex(x=>x.item===item);
 if(!(pos>=0))throw Error('missing reserved equipment');
 v.reserve.splice(pos,1);
 if(!v.reserve.length)delete v.reserve;
}
function calledSlot(index,v,item){
 return [...index.forms.get(v.foundation.id)?.values()??[]].find(x=>x.item===item);
}
export function calledEquipment(s,a,item,seconds=0,impact=false){
 const index=artIndex(s);
 for(const v of index.found.values()){
  if(v.owner!==a||!liveArt(v)||!v.reserve?.some(x=>x.item===item))continue;
  const x=calledSlot(index,v,item);
  // An impact ending at the boundary lands before removal. A new
  // action starting at that same instant cannot use the object.
  const start=impact&&x?.until===s.time?s.time-1:s.time;
  return available(x,start,s.time+seconds,s.actors[a].location);
 }
 return false;
}
const lostReserve=(s,v,revision)=>!!(v.sacrificedFor||v.resetAt===revision||v.retiredBy||v.usurped||v.passedOn||bodyEnded(s,v.owner,revision));
function readReturns(s,index,h,next,validate){
 // An NPC reply is journalled first. Reconstruct the committed attempt
 // against the selection that was held when preparation actually began.
 // The return still belongs to the reply, even at a simultaneous impact.
 if(index.pendingReturn){
  applyReturns(s,index,index.pendingReturn);
  delete index.pendingReturn;
 }
 if(has(h,'manifestationFractures'))readFractures(s,index,h);
 // During live settlement the return has yet to be posted. When replaying
 // a finished history require the release at the instant access was lost.
 if(validate)for(const [key,books] of index.archives){
  if(!books.size||!lostReserve(s,index.found.get(key),h.result.revision))continue;
  for(const item of books.keys())if(!h.manifestationReturns?.some(x=>x.foundation===key&&x.item===item&&x.reason==='archive'))
   throw Error('unreturned archive');
 }
 if(!has(h,'manifestationReturns'))return;
 const e=next?.combat?.exchange??next?.nativeExchange;
 if(e&&next.revision===h.result.revision+1&&e.reaction?.at===e.endedAt&&
    (e.simultaneous||next.combat?.interrupted||e.interrupted))index.pendingReturn=h;
 else applyReturns(s,index,h);
}
function applyReturns(s,index,h){
 const returns=h.manifestationReturns,seen=new Set();
 if(!Array.isArray(returns)||!returns.length)throw Error('invalid equipment return');
 for(const event of returns){
  const {foundation,item,reason}=event,v=index.found.get(foundation);
  if(reason==='archive'){
   if(!onlyKeys(event,['foundation','item','reason'])||!v||!lostReserve(s,v,h.result.revision)||
      !index.archives.get(foundation)?.delete(item))throw Error('invalid archive return');
   continue;
  }
  if(!onlyKeys(event,['foundation','item','reason'])||!v?.reserve?.some(x=>x.item===item)||seen.has(item)||
     !['loss','expiry','exhaustion','disarm','release','switch','return','breakage'].includes(reason)||
     (reason==='loss')!==lostReserve(s,v,h.result.revision)||
     reason==='disarm'&&h.result.combat?.disarmed!==item&&!(h.result.success&&h.result.combat?.mode==='surrender'&&
      v.reserve.some(x=>x.item===item&&x.slot==='weapon'))||
     reason==='release'&&!h.result.manifestationForm?.ended||reason==='switch'&&!h.result.manifestationForm?.active)throw Error('invalid equipment return');
  seen.add(item);
  const x=calledSlot(index,v,item);
  if(!x&&liveArt(v)&&!['switch','release','loss'].includes(reason)&&
     !(reason==='return'&&(h.result.manifestationLink||h.manifestationChanges||h.result.manifestationForm?.archive)))throw Error('invalid equipment return');
  if(x)index.forms.get(foundation).delete(x.slot);
  if(reason==='loss')removeReserve(v,item);
 }
}
function checkCustody(s,index){
 checkArchives(s,index,lostReserve);
 const items=new Set();
 for(const stock of Object.values(s.goods?.stocks??{}))for(const key of Object.keys(stock))
  if(index.consumed.has(key))throw Error('consumed equipment restored to stock');
 for(const v of index.found.values())if(v.anchor&&liveArt(v)&&brokenAnchor(s,v.anchor))
  throw Error('missing anchor destruction');
 for(const v of index.found.values())for(const {item,slot} of v.reserve??[]){
  if(items.has(item)||lostReserve(s,v,s.revision)||s.lifecycles?.[v.owner]?.death||
     Object.values(s.goods.stocks).some(m=>has(m,item)))throw Error('invalid reserved equipment');
  items.add(item);
  const active=calledSlot(index,v,item);
  if(active&&(!liveArt(v)||!available(active,s.time,s.time,s.actors[v.owner].location)||
    s.goods.equipment?.[v.owner]?.[slot]!==item||equipmentCondition(s,item)?.remaining===0))
   throw Error('invalid summoned equipment');
 }
}
// Settle after wear, combat, travel and changes to living ties. A permanent
// loss also releases unused objects to their original owner's ordinary stock.
export function settleHeldItems(before,s,h,actor,lossOnly=false,definitions=Object.values(s.targets)){
 if(!s.goods||!definitions.some(t=>t.progress&&(t.context?.manifestation?.store||t.context?.manifestation?.archive?.kind==='contribute')))return;
 const r=h.result,f=r.manifestationForm,b=s.targets[f?.targetId]?.context?.manifestation;
 // The underlying contact can end a call in the same instant that
 // a successful evolution permanently surrenders its source. Settle
 // that item once as a loss, including any unused items alongside it.
 if(lossOnly&&h.manifestationReturns){
  const d=h.personalArt.design;
  const retiring=new Set(d.evolution==='replace'?[d.evolves]:d.origins.filter(x=>x.surrender).map(x=>x.foundation));
  h.manifestationReturns=h.manifestationReturns.filter(x=>!retiring.has(x.foundation)||x.reason==='loss'||x.reason==='archive');
  if(!h.manifestationReturns.length)delete h.manifestationReturns;
 }
 const index=artIndex(s);
 if(!lossOnly){
  if(f?.stored)delete s.goods.stocks[actor][b.store];
  if(f?.reclaimed)s.goods.stocks[actor][b.reclaim]=1;
 }
 for(const [foundation,books] of index.archives){
  const v=index.found.get(foundation);
  if(!books.size||!lostReserve(s,v,r.revision))continue;
  const stock=s.goods.stocks[v.owner]??={};
  for(const item of books.keys()){
   stock[item]=(stock[item]??0)+1;
   (h.manifestationReturns??=[]).push({foundation,item,reason:'archive'});
  }
 }
 for(const [foundation,v] of index.found)for(const gear of v.reserve??[]){
  const {item,slot}=gear,a=v.owner,old=before.goods?.equipment?.[a]?.[slot]===item&&!before.goods.stocks[a]?.[item];
  const x=calledSlot(index,v,item),eq=s.goods.equipment?.[a]?.[slot];
  const lost=lostReserve(s,v,r.revision);
  if(!lost&&(lossOnly||!old))continue;
  let reason;
  if(lost)reason='loss';
  else if(f?.active?.item===item)continue;
  else if(equipmentCondition(s,item)?.remaining===0)reason='breakage';
  else if(x?.until<=s.time)reason='expiry';
  else if(x&&remaining(x,s.time)<=0)reason='exhaustion';
  else if(!x)reason=f?.ended?'release':f?.active?'switch':'return';
  else if(r.combat?.disarmed===item||r.success&&r.combat?.mode==='surrender'&&actor===a&&slot==='weapon'&&eq!==item)reason='disarm';
  else if(eq!==item||!liveArt(v)||!available(x,s.time,s.time,s.actors[a].location))reason='return';
  else continue;
  if(eq===item)applyEquipment(s,a,{kind:'unequip',slot,item});
  if(lost)s.goods.stocks[a][item]=1;
  (h.manifestationReturns??=[]).push({foundation,item,reason});
 }
 if(h.manifestationReturns){
  const own=h.manifestationReturns.filter(x=>index.found.get(x.foundation).owner===actor);
  if(own.length)r.manifestationReturns=own.map(x=>({name:s.goods.items[x.item].name,reason:x.reason}));
 }
 if(!lossOnly&&f?.active?.item){
  const item=f.active.item,{slot}=reservableEquipment(s,item);
  applyEquipment(s,actor,{kind:'equip',slot,item});
 }
}
// A manifestation can put its continued development at risk by taking
// physical form in a particular building. The facility owns all damage.
function brokenAnchor(s,x){
 return annihilatedLocation(s,x.location)||equipmentCondition(s,x.item)?.remaining===0;
}
function anchorPlan(s,index,t,replay){
 const b=t.context.manifestation,v=index.found.get(b.foundation),x=b.anchor,g=s.goods?.items?.[x.item];
 if(v.bound||v.anchor||g?.creationRecord?.facility?.location!==t.location||!equipmentCondition(s,x.item))return null;
 if(!replay&&(facilityOwner(g)!==v.owner||brokenAnchor(s,{item:x.item,location:t.location})))return null;
 return {quote:{kind:'anchor',name:g.name,...fields(x,['backlash'])}};
}
function resetAnchor(index,v,revision){
 const key=v.foundation.id,seed=index.seeds.get(key);
 // Preserve identity and original possibilities. All earned uses,
 // milestone appearance, later applications and grants belong to the lost art.
 for(const k of ['mastered','maturity','milestones','last','anchor','appearance'])delete v[k];
 if(seed?.appearance)v.appearance=seed.appearance;
 v.responses=structuredClone(seed?.responses??[]);
 v.demonstrations={};v.resets=(v.resets??0)+1;v.resetAt=revision;
 index.forms.delete(key);
 freeDependants(index,v);
 for(const grant of index.offers.values())if(grant.source===v)grant.state='closed';
}
function readFractures(s,index,h){
 if(!Array.isArray(h.manifestationFractures)||!h.manifestationFractures.length)throw Error('invalid anchor destruction');
 for(const event of h.manifestationFractures){
  const v=index.found.get(event?.foundation),x=v?.anchor;
  if(!x||x.item!==event.item||!liveArt(v)||
     !onlyKeys(event,['foundation','item','damage','hp','hpDelta','incapacitated']))throw Error('invalid anchor destruction');
  if(has(event,'damage')){
   if(!x.backlash||x.backlash!==event.damage||!validImpact(event))throw Error('invalid anchor backlash');
  }else if(!onlyKeys(event,['foundation','item']))throw Error('invalid anchor backlash');
  resetAnchor(index,v,h.result.revision);
 }
}
export function settleAnchors(s,h,actor,harm,definitions=Object.values(s.targets)){
 if(!s.goods||!definitions.some(t=>t.progress&&t.context?.manifestation?.anchor))return;
 const index=artIndex(s),r=h.result;
 for(const [foundation,v] of index.found){
  const x=v.anchor;
  if(!x||!liveArt(v)||!brokenAnchor(s,x))continue;
  const a=s.actors[v.owner],loss={};
  if(x.backlash&&a.living?.health.hp&&!absentBody(a)){
   const {hpDelta,hp,incapacitated}=harm(v.owner,x.backlash);
   Object.assign(loss,{damage:x.backlash,hpDelta,hp,incapacitated});
  }
  (h.manifestationFractures??=[]).push({foundation,item:x.item,...loss});
  if(actor===v.owner)(r.manifestationFractures??=[]).push({name:v.name,anchor:x.name,...loss});
  resetAnchor(index,v,r.revision);
 }
 // Backlash can incapacitate a participant in a different art's hold.
 if(h.manifestationFractures)for(const [key,{source,received,offer}] of index.offers){
  if(!received||!aspectOf(offer))continue;
  const guest=index.found.get(received);
  settlePossession(s,h,source.owner,key,guest);
  if(guest.independent&&guest.summoned&&absentBody(s.actors[guest.owner]))s.actors[guest.owner].location=s.targets[key].location;
 }
}

// The irreversible exchange names actual objects already outside circulation.
// Input ratings come from the equipment owner, never the proposed result.
function forgePlan(s,index,b,replay){
 const v=index.found.get(b.foundation),{items,name}=b.forge;
 if(v.bound||v.refinementOnly||!items.every(item=>v.reserve?.some(x=>x.item===item)&&!calledSlot(index,v,item))||
    !replay&&has(s.goods.items,'fused-'+(s.revision+1)))return null;
 const output=fusedEquipment(s,items,name,replay);
 if(!output)return null;
 return {output,quote:{kind:'forge',name,components:items.map(k=>s.goods.items[k].name),surrendered:v.name}};
}
export function installForging(s,a,output,item){
 const g=s.goods;
 if(has(g.items,item))throw Error('occupied equipment identity');
 g.items[item]=structuredClone(output);g.stocks[a][item]=1;
 const until=output.fusedFrom.reduce((n,k)=>Math.max(n,g.activationUntil?.[k]??0),0);
 if(until>s.time)(g.activationUntil??={})[item]=until;
}
function readForging(s,index,v,plan,item){
 if(JSON.stringify(canonical(s.goods.items[item]))!==JSON.stringify(canonical(plan.output)))
  throw Error('invalid fused equipment provenance');
 for(const key of plan.output.fusedFrom){
  removeReserve(v,key);index.consumed.add(key);
 }
 v.sacrificedFor=plan.output.name;
 index.forms.delete(v.foundation.id);
 freeDependants(index,v);
}
function formPlan(s,index,t,start,at,replay=false){
 const b=t.context.manifestation,slots=index.forms.get(b.foundation),p=b.sustain;
 if(b.archive)return archivePlan(s,index,t,replay);
 if(b.store||b.reclaim)return reservePlan(s,index,t,start,replay);
 if(b.forge)return forgePlan(s,index,b,replay);
 if(b.anchor)return anchorPlan(s,index,t,replay);
 const old=slots?.get(p?.slot??b.release),site=t.location;
 if(p){
  if(p.seconds&&!finite(at+p.seconds))return null;
  // Check every candidate before taking a random draw. No free rerolls
  // for a missing, broken or disallowed object.
  for(const x of p.forms)if(x.item&&!canCall(s,index,index.found.get(b.foundation),old,x.item,replay))return null;
  const quote={kind:'sustain',...fields(p,['seconds','uses','local','decay','refillable']),
   ...(p.forms.length===1?{name:p.forms[0].name}:{choices:p.forms.length})};
  if(p.reference){
   quote.referenceTitle=heldReference(s,index,t.context,replay);
   if(!quote.referenceTitle)return null;
  }
  // A site-bound privilege can be replaced from elsewhere, but never
  // silently. The bearer sees the old form in the quote.
  if(available(old,start,start,old?.site))quote.replaces=old.name;
  const names=p.forms.map(x=>x.item?s.goods.items[x.item].name:undefined);
  if(names.length===1&&names[0])quote.equipmentName=names[0];
  return {quote,names};
 }
 if(b.release)return available(old,start,start,site)||canRefill(old,start,site)?{quote:{kind:'release',name:old.name}}:null;
 const drawn=[];
 for(const r of b.draw){
  const x=slots?.get(r.slot);
  if(x?.form!==r.form||!available(x,start,at,site))return null;
  // Borrowing access to one application never spends a different,
  // private contribution with the same form and slot.
  if(b.grant&&!x.proven.every(k=>b.proven.includes(k)))return null;
  const left=remaining(x,at),cost=r.units??1;
  if(b.refill&&(x.item||left===undefined))return null;
  if(left===undefined?r.units!==undefined:left<cost)return null;
  drawn.push({...fields(x,['name','until']),...(left===undefined?{}:{spent:cost,remaining:left-cost})});
 }
 const quote={kind:'draw',drawn};
 if(b.refill){
  const dest=slots?.get(b.refill.slot);
  if(dest?.form!==b.refill.form||dest.since>start||!canRefill(dest,at,site))return null;
  const added=drawn.reduce((sum,x)=>sum+x.spent,0),left=remaining(dest,at);
  if(!finite(added)||added>dest.uses-left)return null;
  quote.refill={...fields(dest,['name','until']),added,remaining:left+added};
 }
 return {quote};
}
export function prepareForm(s,t,seconds){
 return formPlan(s,artIndex(s),t,s.time,s.time+seconds);
}
export function formReceipt(t,targetId,plan,at,success,choice,revision,inventory){
 const p=t.context.manifestation.sustain,{kind,drawn,name,replaces}=plan.quote;
 const receipt={targetId,kind,at};
 if(kind==='archive')return {...receipt,archive:archiveReceipt(plan,success,revision,inventory)};
 // Activation and release are conditional. A committed attempt at an
 // empowered action spends its uses even on a miss.
 if(drawn)return {...receipt,drawn,...(success&&plan.quote.refill?{refilled:plan.quote.refill}:{})};
 if(!success)return receipt;
 if(kind==='forge')return {...receipt,forged:{item:'fused-'+revision,...fields(plan.quote,['name','components','surrendered'])}};
 if(kind==='anchor')return {...receipt,anchored:fields(plan.quote,['name','backlash'])};
 if(plan.gear)return {...receipt,[kind==='store'?'stored':'reclaimed']:name};
 if(!p)return {...receipt,ended:name};
 const x=p.forms[choice];
 return {...receipt,active:{slot:p.slot,form:x.id,...fields(x,['name','appearance']),...fields(plan.quote,['referenceTitle']),
  ...(x.item?{item:x.item,equipmentName:plan.names[choice]}:{}),...fields(p,['local','decay']),
  ...(p.seconds?{until:at+p.seconds}:{}),...(p.uses?{remaining:p.uses}:{}),...(p.refillable?{capacity:p.uses}:{})},...(replaces?{replaced:replaces}:{})};
}
// A simultaneous reaction can account for the entire elapsed interval in
// the earlier entry. Use the real start of preparation for coverage.
function formStart(r,at){
 const exchange=r.combat?.exchange??r.nativeExchange;
 return exchange?exchange.startedAt:at-r.elapsed;
}
function readForm(s,index,h,used){
 const r=h.result,f=r.manifestationForm,k=f?.targetId,t=s.targets[k],c=t?.context,b=c?.manifestation;
 if(!id(k)||used.has(k)||!formWorking(b)||c.uses!==0||t.progress!==(r.success?1:0)||typeof r.success!=='boolean'||
    !finite(f.at)||f.at>s.time||!finite(r.elapsed)||f.at<r.elapsed||
    r.manifestationLink||r.manifestationGrowth||r.fusion||!r.manifestationAccess)throw Error('invalid sustained working');
 const start=formStart(r,f.at),v=index.found.get(b.foundation),right=workingAccess(index,c.actorId,b,start,()=>true,t.location);
 if(!finite(start)||start<index.formTime||start>f.at-r.elapsed)throw Error('invalid sustained interval');
 if(!right||!liveArt(v)||right.name!==r.manifestationAccess.name||right.foundation!==r.manifestationAccess.foundation||
    right.discipline!==r.manifestationAccess.discipline||b.grant&&index.offers.get(b.grant)?.offer.kind!=='share'||
    h.personalArt&&(!b.draw||h.personalArt.id!==b.foundation||h.personalArt.at!==f.at))throw Error('invalid sustained authority');
 const plan=formPlan(s,index,t,start,f.at,true);
 const choice=b.sustain&&r.success?b.sustain.forms.findIndex(x=>x.id===f.active?.form):0;
 if(!plan||choice<0||JSON.stringify(canonical(f))!==JSON.stringify(canonical(formReceipt(t,k,plan,f.at,r.success,choice,r.revision,r.inventory))))
  throw Error('invalid sustained effect');
 if(Object.keys(t).every(k=>['location','progress','context'].includes(k))&&
    (r.elapsed!==c.seconds||r.manaDelta!==-(b.supplyMana?0:c.cost)||
     (r.staminaDelta??0)!==-((b.stamina??0)-(right.savedStamina??0))))throw Error('invalid sustained cost');
 index.formTime=f.at;used.add(k);
 const slots=index.forms.get(b.foundation)??new Map();
 if(f.archive)readArchive(s,index,c,plan,r);
 else if(f.forged)readForging(s,index,v,plan,f.forged.item);
 else if(f.anchored)v.anchor={...f.anchored,item:b.anchor.item,location:t.location};
 else if(f.stored)(v.reserve??=[]).push(plan.gear);
 else if(f.reclaimed)removeReserve(v,b.reclaim);
 else if(f.active){
  const x=f.active;
  slots.set(x.slot,{...fields(x,['slot','form','name','appearance','until','local','decay','item','equipmentName','referenceTitle']),
   since:f.at,site:t.location,proven:b.proven,support:b.support,reference:b.sustain.reference,uses:b.sustain.uses,refillable:b.sustain.refillable,balance:b.sustain.uses,tick:0});
  index.forms.set(b.foundation,slots);
 }else if(f.ended)slots.delete(b.release);
 else if(f.drawn){
  for(const [i,d] of f.drawn.entries())if(d.spent)slots.get(b.draw[i].slot).balance-=d.spent;
  if(f.refilled){
   const dest=slots.get(b.refill.slot);
   dest.balance=f.refilled.remaining;dest.tick=elapsedLoss(dest,f.at);
  }
 }
}
function validCondition(w){
 if(!onlyKeys(w,['known','proven','stage','mastered','after','within','sameOpponent','minDistance','maxDistance','healthAtMost','healthAtLeast','injured','active']))return false;
 for(const k of ['minDistance','maxDistance','healthAtMost','healthAtLeast','within'])if(has(w,k)&&!finite(w[k]))return false;
 return (!has(w,'active')||validFormList(w.active))&&(!has(w,'stage')||validStage(w.stage))&&(!has(w,'mastered')||proofs(w.mastered))&&
  (!has(w,'proven')||proofs(w.proven))&&(!has(w,'known')||id(w.known))&&(!has(w,'after')||id(w.after))&&(!has(w,'within')||!!w.after&&w.within>0)&&
  (!has(w,'sameOpponent')||w.sameOpponent===true&&!!w.after)&&(!has(w,'injured')||typeof w.injured==='boolean')&&
  (w.healthAtLeast??0)<=(w.healthAtMost??100)&&(w.healthAtMost??100)<=100&&(w.minDistance??0)<=(w.maxDistance??Infinity);
}
function validResponse(x){
 if(!object(x))return false;
 if(has(x,'variation')&&(!onlyKeys(x.variation,['appearance','principle'])||
    !word(x.variation.appearance,500)||!word(x.variation.principle,500)||
    !x.when?.known||!x.when.mastered&&!x.when.proven))return false;
 if(!onlyKeys(x,['id','name','when','variation',...paths])||!id(x.id)||!word(x.name,100)||has(x,'when')&&!validCondition(x.when)||
    paths.filter(k=>has(x,k)).length!==1)return false;
 if(has(x,'composition'))return object(x.composition)&&(has(x.composition,'template')||Object.keys(x.composition).length===1);
 if(has(x,'shape'))return object(x.shape)&&id(x.shape.kind)&&object(x.shape.expression)&&!has(x.shape,'responses');
 if(has(x,'invoke'))return id(x.invoke);
 if(has(x,'combine'))return proofs(x.combine)&&x.combine.length>1;
 return id(x.method)||object(x.method)&&id(x.method.spell);
}
function validOrigins(xs){
 return Array.isArray(xs)&&xs.length>0&&new Set(xs.map(x=>x?.foundation)).size===xs.length&&
  xs.every(x=>onlyKeys(x,['foundation','proven','stage','mastered','surrender'])&&id(x.foundation)&&proofs(x.proven)&&
   (!has(x,'stage')||validStage(x.stage))&&(!has(x,'surrender')||typeof x.surrender==='boolean')&&
   (!has(x,'mastered')||proofs(x.mastered)&&x.mastered.every(k=>x.proven.includes(k))));
}
function validArt(d){
 if(!onlyKeys(d,declaration)||!word(d.name,80)||has(d,'appearance')&&!word(d.appearance,500)||!word(d.principle,500)||
    has(d,'origins')&&(has(d,'evolves')||!validOrigins(d.origins))||
    has(d,'evolves')&&!id(d.evolves)||has(d,'evolution')&&(!d.evolves||d.evolution!=='replace')||
    has(d,'requires')&&(!d.evolves||!proofs(d.requires))||has(d,'refinementOnly')&&d.refinementOnly!==true||
    !Array.isArray(d.responses)||!d.responses.length||!d.responses.every(x=>validResponse(x)&&!x.variation))return false;
 const keys=new Set(d.responses.map(x=>x.id));
 // Every sequence needs an entry point. Cycles with no entry never fire.
 if(keys.size!==d.responses.length)return false;
 const reachable=new Set();
 for(let n=-1;n!==reachable.size;){
  n=reachable.size;
  for(const {id,when:w} of d.responses)
   if((!w?.after||reachable.has(w.after))&&(!w?.stage||reachable.size>0)&&
      (!w?.mastered||w.mastered.every(k=>reachable.has(k)))&&(!w?.proven||w.proven.every(k=>reachable.has(k))))reachable.add(id);
 }
 return keys.size===reachable.size;
}
const artId=(hash,a,key,d)=>'personal-'+hash([a,key,d.name.toLowerCase()]).slice(0,32);
// A changed presentation alone does not establish a new behaviour.
const canonical=x=>Array.isArray(x)?x.map(canonical):object(x)?
 Object.fromEntries(Object.keys(x).sort().map(k=>[k,canonical(x[k])])):x;
function operation(x){
 const op=structuredClone(fields(x,paths));
 if(op.combine)op.combine.sort();
 if(op.shape?.expression){delete op.shape.expression.name;delete op.shape.expression.appearance;}
 // A higher entrance requirement alone cannot justify a successor.
 if(x.when){
  const {stage,mastered,...conditions}=x.when;
  if(Object.keys(conditions).length)op.when=conditions;
 }
 return JSON.stringify(canonical(op));
}
// A personal variation must change what its bearer does. Compare the
// native operation, never the prose, local target ID or cost of practice.
// Distinct channels, learned facets, tools, pact partners and form draws
// all matter. A differently named copy of the same exercise does not.
export function responseWorking(s,x){
 if(!x.invoke){
  const recipe=structuredClone(fields(x,paths));
  if(recipe.composition)for(const part of [recipe.composition,...Object.values(recipe.composition)]){
   if(object(part))delete part.investment;
  }
  return operation(recipe);
 }
 const t=s.targets[x.invoke];
 if(!t)return;
 const parts=fields(t,[...Object.values(expressionUses),'martialIntentUse','mysticism']);
 for(const [k,value] of Object.entries(parts)){
  const {personal,minimum,su,seconds,cost,dc,...method}=value;
  parts[k]=method;
 }
 if(t.combat)parts.combat=fields(t.combat,['kind','mode','damageKind','against','tempo','requires','carrier']);
 if(t.context?.manifestation)parts.working=fields(t.context.manifestation,['draw','sustain','release','anchor','reclaim','forge']);
 if(t.context?.check)parts.check=t.context.check;
 return JSON.stringify(canonical(parts));
}
function sameVariation(x,y){
 return x===undefined?y===undefined:onlyKeys(y,['appearance','principle'])&&x.appearance===y.appearance&&x.principle===y.principle;
}
function personalVariation(s,a,v,r){
 if(!r.variation)return true;
 if(!knownSource(s,a,r.when.known)||v.responses.some(x=>x.name.toLowerCase()===r.name.toLowerCase()))return false;
 const working=responseWorking(s,r);
 return !!working&&!v.responses.some(x=>responseWorking(s,x)===working);
}
const different=(parent,response)=>!!response&&!parent.responses.some(x=>operation(x)===operation(response));
function canEvolve(parent,d,response){
 return liveArt(parent)&&!parent.bound&&!parent.refinementOnly&&Object.keys(parent.demonstrations).length>0&&proven(parent,d.requires)&&different(parent,response);
}
// Resolve each choice against the original bearer's own living work.
// Store the same human-readable terms in preview, receipt and lineage.
// The successor carries its own evidence and cannot borrow source mastery.
function traceOrigins(origins,find,owner,discipline,response){
 const sources=[];
 for(const x of origins){
  const parent=find(x.foundation);
  if(parent?.owner!==owner||parent.discipline!==discipline||!accomplished(parent,x)||
     !canEvolve(parent,{requires:x.proven},response))return null;
  const applications=x.proven.map(k=>parent.responses.find(r=>r.id===k).name);
  sources.push({foundation:x.foundation,name:parent.name,applications,surrender:!!x.surrender});
 }
 return sources;
}
// Every contribution to a first combined release must be delivered once.
// Later refinements work only through the bearer's current foundation.
function fitsCombination(s,ids,origins,v){
 const required=origins?.flatMap(x=>x.proven.map(k=>x.foundation+'/'+k));
 if(required&&required.length!==ids.length)return false;
 const seen=new Set();
 for(const key of ids){
  const b=s.targets[key]?.context?.manifestation;
  if(!b?.fusion)return false;
  const token=b.foundation+'/'+b.proven[0];
  if(required?!required.includes(token):b.foundation!==v.foundation.id||!proven(v,b.proven))return false;
  if(seen.has(token))return false;
  seen.add(token);
 }
 return true;
}
// Once earned, the combined application is its own proof. A new site can
// offer fresh parts without reopening either the original tasks or a lost
// source. Changing the operation still calls for a new response.
function repeatsCombination(s,ids,v,x){
 if(!x.combine||!proofs(ids)||ids.length!==x.combine.length||!proven(v,[x.id]))return false;
 return ids.every((key,i)=>{
  const t=s.targets[key],b=t?.context?.manifestation,prior=s.targets[x.combine[i]]?.combat;
  return b?.fusion&&b.foundation===v.foundation.id&&b.proven[0]===x.id&&
   t.combat?.kind===prior?.kind&&t.combat?.mode===prior?.mode;
 });
}
export function demonstrated(r){
 const c=r.combat;
 return r.success===true&&c?.hit!==false&&c?.established!==false&&!c?.interrupted&&
  (c?.kind!=='area'||!!c.impacts?.some(x=>x.hit));
}
export const openDesign=x=>object(x)&&(has(x,'responses')||x.from?.form==='personal');

// Never infer an ability from a draft, an attempted cast, a foreign record
// or the form's fictional description. Only the first success or an NPC
// biography writes a recipe. Count live demonstrations independently.
export function authoredArts(s,actor,hash,history=artHistory(s)){
 const {found,offers,forms,archives}=artIndex(s,hash,history);
 for(const [k,books] of archives){
  const v=found.get(k);
  if(books.size&&actor===v.owner&&liveArt(v))v.archive=[...books.values()].map(x=>fields(x,['title','passages']));
 }
 for(const [k,slots] of forms){
  const v=found.get(k);
  if(!liveArt(v)||actor!==undefined&&actor!==v.owner)continue;
  const active=[...slots.values()].filter(x=>available(x,s.time,s.time,s.actors[v.owner].location));
  if(active.length)v.activeForms=active.map(x=>formView(x,s.time));
  const empty=[...slots.values()].filter(x=>canRefill(x,s.time,s.actors[v.owner].location)&&remaining(x,s.time)===0);
  if(empty.length)v.emptyForms=empty.map(x=>formView(x,s.time));
 }
 if(actor!==undefined)for(const [key,{offer,source,received}] of offers){
  if(!aspectOf(offer)||![source.owner,offer.to].includes(actor))continue;
  const v=found.get(received);
  if(!v?.bound)continue;
  const control=authority(s,source.owner,offer);
  const tie={control,...fields(offer,['contest','reach','bodily','backlash','voluntary']),...(v.summoned?{summoned:true,dismissed:!!v.dismissed}:{})};
  if(actor===source.owner&&offer.control){
   const terms=controlTerms(source,offer);
   tie.controlState=terms.steady?'steady':terms.protectedActions.size?'partial':'contested';
   if(!terms.steady&&terms.bonus)tie.controlBonus=terms.bonus;
  }
  if(actor===source.owner)(source.aspects??=[]).push({...tie,name:offer.body?.name??s.targets[key].context.description,suppressed:!!v.suppressed});
  else v.tie=tie;
 }
 return [...found.values()].filter(v=>actor===undefined||v.owner===actor);
}
// A missed first attempt has no new art, but still spent each component.
// Check the sources at that revision, before retiring any of them.
function readFusion(s,found,h,used){
 const r=h.result,parts=r.fusion?.parts,u=h.personalArt;
 if(!Array.isArray(parts)||parts.length<2||!r.personalExpression||r.manifestationLink||r.manifestationGrowth||
    (r.success&&!u))throw Error('invalid fusion receipt');
 const moving=parts.some(p=>s.targets[p?.targetId]?.combat);
 if(moving){
  const move=s.targets[parts[0]?.targetId]?.combat,guard=s.targets[parts[1]?.targetId]?.combat;
  const c=r.combat,point=(a,b)=>a?.x===b.x&&a.y===b.y;
  if(parts.length!==2||move?.kind!=='reposition'||guard?.kind!=='guard'||r.combat?.kind!=='reposition'||
     r.combat.moved!==r.success||r.combat.guard?.established!==r.success||parts[0].seconds<parts[1].seconds||
     r.success&&(c.targetId!==parts[0].targetId||c.guard.mode!==guard.mode||c.guard.actorId!==u.owner||
       c.guard.targetId!==parts[1].targetId||c.arrivedAt!==u.at||!point(c.from,move.from)||
       !point(c.threshold?.intended??c.to,move.to)||!point(c.to,c.threshold&&!c.threshold.passThrough?c.threshold.point:move.to)))
   throw Error('invalid fusion movement');
 }else if(r.combat)throw Error('invalid fusion combat');
 let owner,site,mana=0,stamina=0,elapsed=0;
 for(const p of parts){
  const k=p?.targetId,t=s.targets[k],c=t?.context,b=c?.manifestation;
  const v=found.get(b?.foundation);
  if(!id(k)||used.has(k)||!b?.fusion||!liveArt(v)||v.owner!==c.actorId||
     v.discipline!==r.personalExpression.discipline||!proven(v,b.proven)||!growthReady(v,b)||
     (u&&u.owner!==v.owner)||(owner&&(owner!==v.owner||site!==t.location))||
     c.uses!==0||t.progress!==(r.success?1:0))throw Error('invalid fusion source');
  const saved=b.ease&&accomplished(v,b.ease)?b.ease.stamina:0;
  const strain=(b.stamina??0)-saved;
  if(p.name!==c.description||p.manaCost!==(moving||b.supplyMana?0:c.cost)||
     (t.combat?.kind==='reposition'?!finite(p.seconds)||p.seconds<c.seconds:p.seconds!==c.seconds)||
     (moving?!finite(p.staminaCost)||p.staminaCost<strain+Math.max(c.cost,t.combat.kind==='guard'?5:1):p.staminaCost!==strain))throw Error('invalid fusion cost');
  mana+=p.manaCost;stamina+=p.staminaCost;elapsed=Math.max(elapsed,p.seconds);
  owner=v.owner;site=t.location;used.add(k);
 }
 if(r.manaDelta!==-mana||(r.staminaDelta??0)!==-stamina||r.elapsed!==elapsed)throw Error('invalid fusion totals');
}
// A biography describes the NPC's prior practice. It can establish a
// personally developed repertoire, never a live success, witness, active
// form, reserve, permission, inheritance or predecessor sacrifice.
export function historicalArt(owner,x,hash){
 if(!onlyKeys(x,['discipline','design','from','maturity','mastered'])||!disciplines.includes(x.discipline)||
    has(x,'design')===has(x,'from')||has(x,'maturity')&&!validStage(x.maturity)||
    has(x,'mastered')&&!proofs(x.mastered)||JSON.stringify(x).length>16384)
  throw Error('invalid personal practice');
 if(has(x,'design')){
  if(!validArt(x.design)||x.design.origins||x.design.evolves||x.design.responses.some(r=>r.combine))throw Error('invalid historical art');
 }else if(!id(x.from)||!x.maturity&&!x.mastered)throw Error('invalid historical development');
 return {owner,...structuredClone(x),id:x.from??artId(hash,owner,x.discipline,x.design)};
}
function readBiography(s,index,h,hash){
 const r=h.result,entries=r.world.personalArts,seen=new Set();
 if(!Array.isArray(entries)||!entries.length||!s.embodiedAscension||r.elapsed!==0||has(h,'personalArt')||
    has(r,'personalExpression')||has(r,'roll')||has(r,'manifestationGrowth'))throw Error('invalid art biography');
 for(const row of entries){
  const {owner,discipline,id:key,design,maturity,mastered}=row;
  const opening=r.world.historicalAttainment?.[owner],later=r.world.npcDevelopment?.[owner];
  const earlier=r.world.priorExpertise?.[owner];
  const prior=r.world.priorPractice?.[owner]??earlier,origin=opening??later??prior,actor=s.actors[owner];
  const documented=prior
   ? !opening&&!later&&!row.from&&prior.systems?.includes(discipline)&&r.world.registered?.facts.includes(prior.fact)&&
     (!earlier||r.world.registered[discipline+'Enroll']?.includes(owner))&&
     s.world.entities[s.world.facts[prior.fact]?.entityId]?.links.some(l=>l.kind==='actor'&&l.id===owner)
   : opening?r.world.registered?.actors.includes(owner)&&opening.systems.includes(discipline)&&!row.from
   : later?.kind==='authored'&&later.seconds>0;
  if(!id(owner)||!id(key)||seen.has(key)||actor?.controller!=='world'||!actor.agency||!documented||
     !s.world.facts[origin.fact]||!actor.knowledge.includes(origin.fact))
   throw Error('invalid personal biography owner');
  seen.add(key);
  if(hash){
   const {owner:a,id:k,...fields}=row;
   if(historicalArt(a,fields,hash).id!==k)throw Error('invalid personal biography identity');
  }
  let v=index.found.get(key);
  if(design){
   if(v)throw Error('duplicate historical manifestation');
   v={owner,discipline,foundation:{form:'personal',id:key},...structuredClone(design),demonstrations:{}};
   index.found.set(key,v);index.seeds.set(key,design);
  }
  if(!liveArt(v)||v.owner!==owner||v.discipline!==discipline||v.bound||v.legacy||
     maturity&&stageReached(v.maturity,maturity)||mastered?.some(k=>v.mastered?.includes(k)||!v.responses.some(x=>x.id===k)))
   throw Error('invalid personal biography progression');
  if(maturity)v.maturity=maturity;
  if(mastered)v.mastered=[...(v.mastered??[]),...mastered];
  (v.biography??=[]).push({fact:origin.fact,revision:r.revision,...fields(row,['maturity','mastered'])});
 }
}
function artIndex(s,hash,history=artHistory(s)){
 const found=new Map(),offers=new Map(),used=new Set(),index={found,offers,forms:new Map(),archives:new Map(),formTime:0,seeds:new Map(),consumed:new Set()};
 const active=hash?new Map():null,ended=hash?new Map():null;
 const uses=history.filter(h=>h.result.world?.personalArts||has(h,'personalArt')||has(h.result,'manifestationLink')||has(h.result,'manifestationGrowth')||has(h.result,'manifestationForm')||has(h,'manifestationChanges')||
  has(h,'manifestationBacklash')||has(h,'manifestationFractures')||has(h,'manifestationReturns')||
  active&&(has(h.result,'fusion')||has(h.result,'bodyControl')||has(h.result,'possessedAction')||has(h,'possessionEnds')));
 uses.sort((x,y)=>x.result.revision-y.result.revision);
 for(const [i,h] of uses.entries()){
  const {personalArt:u,result:r}=h;
  if(r.world?.personalArts)readBiography(s,index,h,hash);
  if(active&&has(r,'fusion'))readFusion(s,found,h,used);
  if(has(r,'manifestationForm')&&!u)readForm(s,index,h,used);
  if(has(r,'manifestationGrowth'))readGrowth(s,index,h,used);
  const linkDecision=has(r,'manifestationLink');
  if(linkDecision){
   const link=r.manifestationLink,k=link?.targetId,t=s.targets[k];
   if(u||!demonstrated(r)||!id(k)||!t?.context?.manifestationLink||t.context.uses||t.progress!==1||used.has(k)||
      JSON.stringify(canonical(decideLink(s,index,k,hash,r)))!==JSON.stringify(canonical(link)))throw Error('invalid manifestation link');
   used.add(k);
  }
  // A delivered response can be the movement or contact that breaks
  // its own support. Check its starting authority before removing the
  // link. New foundations still settle the old ties before retirement.
  if(active)readControl(s,index,h,active,ended);
  if(has(h,'manifestationBacklash'))checkBacklash(s,index,h);
  const afterUse=h.manifestationChanges&&u&&!u.design;
  if(has(h,'manifestationChanges')&&!afterUse)applyChanges(s,index,h);
  if(linkDecision||h.manifestationChanges&&!afterUse)endUnsupported(index);
  if(linkDecision||!has(h,'personalArt')){readReturns(s,index,h,uses[i+1]?.result,active);continue;}
  if(!onlyKeys(u,['owner','discipline','id','response','at','design','develop','site'])||!id(u.owner)||!has(s.actors,u.owner)||
     !disciplines.includes(u.discipline)||!id(u.id)||!id(u.response)||!finite(u.at)||u.at>s.time||s.embodiedAscension!==true||
     r.personalExpression?.id!==u.id||r.personalExpression.response!==u.response||r.personalExpression.discipline!==u.discipline)throw Error('invalid personal expression');
  const {owner,discipline,id:key}=u,earned=demonstrated(r);
  let v=found.get(key);
  if(has(u,'design')){
   const d=u.design,parent=d?.evolves&&found.get(d.evolves);
   if(v||!earned||has(u,'develop')||!validArt(d)||hash&&key!==artId(hash,owner,discipline,d)||
      d.evolves&&(parent?.owner!==owner||parent.discipline!==discipline||!canEvolve(parent,d,d.responses.find(x=>x.id===u.response))))throw Error('invalid personal foundation');
   v={owner,discipline,foundation:{form:'personal',id:key},...structuredClone(d),demonstrations:{}};
   if(d.origins){
    const lineage=traceOrigins(d.origins,k=>found.get(k),owner,discipline,d.responses.find(x=>x.id===u.response));
    if(!lineage||JSON.stringify(canonical(lineage))!==JSON.stringify(canonical(r.personalExpression.origins)))
     throw Error('invalid manifestation origins');
    v.origins=lineage;
    for(const x of lineage)if(x.surrender){
     const parent=found.get(x.foundation);
     parent.retiredBy=key;freeDependants(index,parent);
    }
   }
   // Keep the original record and its name reserved. Only the successful
   // descendant's receipt can close a foundation.
   if(d.evolution==='replace'){
    if(r.personalExpression.replaced!==parent.name)throw Error('invalid personal exchange');
    parent.retiredBy=key;freeDependants(index,parent);
   }
   found.set(key,v);index.seeds.set(key,d);
  }
  if(!liveArt(v)||v.owner!==owner||v.discipline!==discipline||
    has(r.personalExpression,'origins')&&!u.design?.origins||
    has(r.personalExpression,'replaced')&&u.design?.evolution!=='replace')throw Error('missing personal foundation');
  if(has(u,'develop')){
   if(u.develop?.id!==u.response||!validResponse(u.develop)||!personalVariation(s,owner,v,u.develop)||v.responses.some(x=>x.id===u.response)||
      u.develop.when?.after&&!has(v.demonstrations,u.develop.when.after))throw Error('invalid personal development');
   if(earned)v.responses.push(structuredClone(u.develop));
  }
  const x=u.develop??v.responses.find(x=>x.id===u.response);
  if(!x||!sameVariation(x.variation,r.personalExpression.variation)||
     !proven(v,x.when?.proven)||!accomplished(v,x.when)||r.personalExpression.name!==v.name||r.personalExpression.application!==x.name)throw Error('invalid personal response');
  if(has(u,'site')!==!!x.when?.active||x.when?.active&&!id(u.site))throw Error('invalid manifestation site');
  if(x.when?.active){
   // Recheck the window before a same-action draw spends its last use.
   if(!finite(r.elapsed)||u.at<r.elapsed||!activeAt(index,v,x.when.active,formStart(r,u.at),u.at,
     u.site))throw Error('inactive manifestation response');
  }
  if(has(r,'manifestationForm'))readForm(s,index,h,used);
  if(x.combine){
   const ids=r.fusion?.parts.map(p=>p.targetId);
   if(JSON.stringify(x.combine)===JSON.stringify(ids)?!fitsCombination(s,x.combine,u.design?.origins,v):
      u.design||u.develop||!repeatsCombination(s,ids,v,x))throw Error('invalid combined release');
  }else if(has(r,'fusion'))throw Error('invalid fusion receipt');
  if(earned)v.demonstrations[x.id]=(has(v.demonstrations,x.id)?v.demonstrations[x.id]:0)+1;
  v.last={response:x.id,at:u.at,success:earned,...(r.combat?.opponent?{opponent:r.combat.opponent}:{})};
  if(afterUse){applyChanges(s,index,h);endUnsupported(index);}
  readReturns(s,index,h,uses[i+1]?.result,active);
 }
 if(active){checkHolds(s,active);checkCustody(s,index);}
 return index;
}

function matches(s,a,w,last,opponent,distance){
 if(!w)return true;
 if(w.known&&!s.actors[a].knowledge.includes(w.known))return false;
 const health=s.actors[a].living?.health;
 if(!health?.hp||health.hp*100<(w.healthAtLeast??0)*health.maxHp||health.hp*100>(w.healthAtMost??100)*health.maxHp)return false;
 if(has(w,'injured')&&w.injured!==!!health.injuries?.length)return false;
 if(w.after&&(!last?.success||last.response!==w.after||w.within&&s.time-last.at>w.within||
    w.sameOpponent&&(!opponent||opponent!==last.opponent)))return false;
 return !(has(w,'minDistance')||has(w,'maxDistance'))||
   distance!==undefined&&distance>=(w.minDistance??0)&&distance<=(w.maxDistance??Infinity);
}

// The autonomous planner can repeat a known combat response. It cannot
// invent a design, unlock a branch, borrow an aspect or choose a sacrifice.
// Mastery is evidence of prior training, never a live use or a free charge.
export function* practisedResponses(s,a){
 const history=artHistory(s);
 if(!history.some(h=>h.personalArt?.owner===a||h.result.world?.personalArts?.some(x=>x.owner===a)))return;
 for(const v of authoredArts(s,a,undefined,history)){
  if(!liveArt(v)||v.bound||v.legacy)continue;
  for(const response of v.responses){
   if(!response.composition&&!response.invoke||
      !(v.mastered?.includes(response.id)||v.demonstrations[response.id]>0))continue;
   yield {record:v,response};
  }
 }
}

export function choosePersonalResponse(s,a,key,d,hash,distance,known){
 if(!disciplines.includes(key)||!onlyKeys(d,[...declaration,'from','response','develop','opponent','targetId','parts'])||
    ['opponent','targetId','response'].some(k=>has(d,k)&&!id(d[k]))||JSON.stringify(d).length>16384)return null;
 // Start in the bearer's own discipline. A native form can be a shape
 // for a response, but its ID cannot impersonate a personal design.
 const group=known??personalManifestations(s,a).find(x=>x.discipline===key);
 const records=group?manifestationForms([group]).filter(x=>x.owner===a&&x.discipline===key&&x.foundation.form==='personal'):[];
 let v,identity,develop;
 if(has(d,'from')){
  if(!onlyKeys(d.from,['form','id'])||d.from.form!=='personal'||declaration.some(k=>has(d,k)))return null;
  v=records.find(x=>x.foundation.id===d.from.id);if(!liveArt(v))return null;
  if(has(d,'develop')){
   develop=d.develop;
   if(!validResponse(develop)||!personalVariation(s,a,v,develop)||v.responses.some(x=>x.id===develop.id)||develop.when?.after&&!has(v.demonstrations,develop.when.after))return null;
  }
 }else{
  identity=fields(d,declaration);
  if(has(d,'develop')||!validArt(identity))return null;
  const id=artId(hash,a,key,identity);
  if(records.some(x=>x.foundation.id===id))return null;
  v={...identity,foundation:{form:'personal',id},demonstrations:{}};
 }
 const response=(develop?[develop]:v.responses).find(x=>(!d.response||x.id===d.response)&&proven(v,x.when?.proven)&&accomplished(v,x.when)&&
  (!x.when?.active||x.when.active.every(r=>v.activeForms?.some(y=>y.slot===r.slot&&y.form===r.form)))&&
  matches(s,a,x.when,v.last,d.opponent,distance));
 if(!response)return null;
 const parent=identity?.evolves&&records.find(x=>x.foundation.id===identity.evolves);
 if(identity?.evolves&&!canEvolve(parent,identity,response))return null;
 const origins=identity?.origins&&traceOrigins(identity.origins,k=>records.find(x=>x.foundation.id===k),a,key,response);
 if(identity?.origins&&!origins)return null;
 if(has(d,'parts')){
  if(identity||develop||!d.response||!repeatsCombination(s,d.parts,v,response))return null;
 }else if(response.combine&&!fitsCombination(s,response.combine,identity?.origins,v))return null;
 return {id:v.foundation.id,name:v.name,...fields(v,['appearance','principle']),response,...(origins?{origins}:{}),
  ...(identity?.evolution==='replace'?{replaces:parent.name}:{}),...(identity?{design:identity}:{}),...(develop?{develop}:{})};
}
