// Project the practitioner's own durable work. Native records and successful
// receipts remain the only owners of identity and evidence. Never infer a
// personal power from a registered target, a pending request or a rank.
import {bladeProfile} from './martial-depth.mjs';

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


// A practitioner supplies the identity and behaviour. The response is a
// recipe for ONE ordinary action. Descriptions cannot supply effects, costs,
// extra actors or permissions. Evidence lives with the original transaction.
const object=x=>!!x&&typeof x==='object'&&!Array.isArray(x);
const has=(x,k)=>Object.hasOwn(x,k);
const onlyKeys=(x,keys)=>object(x)&&Object.keys(x).every(k=>keys.includes(k));
const word=(x,n)=>typeof x==='string'&&x.trim()===x&&!!x&&x.length<=n;
const id=x=>word(x,80)&&/^[a-zA-Z0-9_-]+$/.test(x)&&!['constructor','prototype','__proto__'].includes(x);
const disciplines=['martial','arcane','runic','soul','dimensional','transmutation','covenant','mysticism'];
const paths=['composition','method','shape','invoke'];
const declaration=['name','appearance','principle','responses','evolves','requires','evolution','refinementOnly'];
const proofs=xs=>Array.isArray(xs)&&xs.length>0&&xs.every(id)&&new Set(xs).size===xs.length;
const proven=(v,xs)=>!xs||xs.every(k=>has(v.demonstrations,k)&&v.demonstrations[k]>0);
// A registered working can depend on successes from different scenes.
// An entry in the archive alone is never enough.
export function manifestationAccess(s,actor,binding){
 const v=authoredArts(s,actor).find(x=>x.foundation.id===binding.foundation);
 if(!v||v.retiredBy||!proven(v,binding.proven))return null;
 // An optional short-lived opening follows the most recent qualifying
 // success. A later miss closes the opportunity without erasing mastery.
 if(binding.within&&(!v.last?.success||!binding.proven.includes(v.last.response)||s.time-v.last.at>binding.within))return null;
 return {name:v.name,discipline:v.discipline,foundation:v.foundation.id};
}
const finite=x=>Number.isSafeInteger(x)&&x>=0;
function validCondition(w){
 if(!onlyKeys(w,['known','proven','after','within','sameOpponent','minDistance','maxDistance','healthAtMost','healthAtLeast','injured']))return false;
 for(const k of ['minDistance','maxDistance','healthAtMost','healthAtLeast','within'])if(has(w,k)&&!finite(w[k]))return false;
 return (!has(w,'proven')||proofs(w.proven))&&(!has(w,'known')||id(w.known))&&(!has(w,'after')||id(w.after))&&(!has(w,'within')||!!w.after&&w.within>0)&&
  (!has(w,'sameOpponent')||w.sameOpponent===true&&!!w.after)&&(!has(w,'injured')||typeof w.injured==='boolean')&&
  (w.healthAtLeast??0)<=(w.healthAtMost??100)&&(w.healthAtMost??100)<=100&&(w.minDistance??0)<=(w.maxDistance??Infinity);
}
function validResponse(x){
 if(!onlyKeys(x,['id','name','when',...paths])||!id(x.id)||!word(x.name,100)||has(x,'when')&&!validCondition(x.when)||
    paths.filter(k=>has(x,k)).length!==1)return false;
 if(has(x,'composition'))return object(x.composition)&&(has(x.composition,'template')||Object.keys(x.composition).length===1);
 if(has(x,'shape'))return object(x.shape)&&id(x.shape.kind)&&object(x.shape.expression)&&!has(x.shape,'responses');
 if(has(x,'invoke'))return id(x.invoke);
 return id(x.method)||object(x.method)&&id(x.method.spell);
}
function validArt(d){
 if(!onlyKeys(d,declaration)||!word(d.name,80)||has(d,'appearance')&&!word(d.appearance,500)||!word(d.principle,500)||
    has(d,'evolves')&&!id(d.evolves)||has(d,'evolution')&&(!d.evolves||d.evolution!=='replace')||
    has(d,'requires')&&(!d.evolves||!proofs(d.requires))||has(d,'refinementOnly')&&d.refinementOnly!==true||
    !Array.isArray(d.responses)||!d.responses.length||!d.responses.every(validResponse))return false;
 const keys=new Set(d.responses.map(x=>x.id));
 // Every sequence needs an entry point. Cycles with no entry never fire.
 if(keys.size!==d.responses.length)return false;
 const reachable=new Set();
 for(let n=-1;n!==reachable.size;){
  n=reachable.size;
  for(const {id,when:w} of d.responses)
   if((!w?.after||reachable.has(w.after))&&(!w?.proven||w.proven.every(k=>reachable.has(k))))reachable.add(id);
 }
 return keys.size===reachable.size;
}
const artId=(hash,a,key,d)=>'personal-'+hash([a,key,d.name.toLowerCase()]).slice(0,32);
// A changed presentation alone does not establish a new behaviour.
const canonical=x=>Array.isArray(x)?x.map(canonical):object(x)?
 Object.fromEntries(Object.keys(x).sort().map(k=>[k,canonical(x[k])])):x;
function operation(x){
 const op=structuredClone(fields(x,paths));
 if(op.shape?.expression){delete op.shape.expression.name;delete op.shape.expression.appearance;}
 if(x.when&&Object.keys(x.when).length)op.when=x.when;
 return JSON.stringify(canonical(op));
}
const different=(parent,response)=>!!response&&!parent.responses.some(x=>operation(x)===operation(response));
function canEvolve(parent,d,response){
 return parent&&!parent.retiredBy&&!parent.refinementOnly&&proven(parent,d.requires)&&different(parent,response);
}
export function demonstrated(r){
 const c=r.combat;
 return r.success===true&&c?.hit!==false&&c?.established!==false&&!c?.interrupted&&
  (c?.kind!=='area'||!!c.impacts?.some(x=>x.hit));
}
export const openDesign=x=>object(x)&&(has(x,'responses')||x.from?.form==='personal');

// Never infer an ability from a draft, an attempted cast, a foreign record
// or the form's fictional description. Only the first success writes the
// recipe, later contacts reference it and count their own demonstrations.
export function authoredArts(s,actor,hash,history=Object.values(s.history??{})){
 const found=new Map(),uses=[];
 for(const h of history)if(has(h,'personalArt')&&(actor===undefined||h.personalArt?.owner===actor))uses.push(h);
 uses.sort((x,y)=>x.result.revision-y.result.revision);
 for(const {personalArt:u,result:r} of uses){
  if(!onlyKeys(u,['owner','discipline','id','response','at','design','develop'])||!id(u.owner)||!has(s.actors,u.owner)||
     !disciplines.includes(u.discipline)||!id(u.id)||!id(u.response)||!finite(u.at)||u.at>s.time||s.embodiedAscension!==true||
     r.personalExpression?.id!==u.id||r.personalExpression.response!==u.response||r.personalExpression.discipline!==u.discipline)throw Error('invalid personal expression');
  const {owner,discipline,id:key}=u,earned=demonstrated(r);
  let v=found.get(key);
  if(has(u,'design')){
   const d=u.design,parent=d?.evolves&&found.get(d.evolves);
   if(v||!earned||has(u,'develop')||!validArt(d)||hash&&key!==artId(hash,owner,discipline,d)||
      d.evolves&&(parent?.owner!==owner||parent.discipline!==discipline||!canEvolve(parent,d,d.responses.find(x=>x.id===u.response))))throw Error('invalid personal foundation');
   v={owner,discipline,foundation:{form:'personal',id:key},...structuredClone(d),demonstrations:{}};
   // Keep the original record and its name reserved. Only the successful
   // descendant's receipt can close a foundation.
   if(d.evolution==='replace'){
    if(r.personalExpression.replaced!==parent.name)throw Error('invalid personal exchange');
    parent.retiredBy=key;
   }
   found.set(key,v);
  }
  if(!v||v.retiredBy||v.owner!==owner||v.discipline!==discipline||
    has(r.personalExpression,'replaced')&&u.design?.evolution!=='replace')throw Error('missing personal foundation');
  if(has(u,'develop')){
   if(u.develop?.id!==u.response||!validResponse(u.develop)||v.responses.some(x=>x.id===u.response)||
      u.develop.when?.after&&!has(v.demonstrations,u.develop.when.after))throw Error('invalid personal development');
   if(earned)v.responses.push(structuredClone(u.develop));
  }
  const x=u.develop??v.responses.find(x=>x.id===u.response);
  if(!x||!proven(v,x.when?.proven)||r.personalExpression.name!==v.name||r.personalExpression.application!==x.name)throw Error('invalid personal response');
  if(earned)v.demonstrations[x.id]=(has(v.demonstrations,x.id)?v.demonstrations[x.id]:0)+1;
  v.last={response:x.id,at:u.at,success:earned,...(r.combat?.opponent?{opponent:r.combat.opponent}:{})};
 }
 return [...found.values()];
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

export function choosePersonalResponse(s,a,key,d,hash,distance){
 if(!disciplines.includes(key)||!onlyKeys(d,[...declaration,'from','response','develop','opponent','targetId'])||
    ['opponent','targetId','response'].some(k=>has(d,k)&&!id(d[k]))||JSON.stringify(d).length>16384)return null;
 const records=authoredArts(s,a).filter(x=>x.discipline===key);
 let v,identity,develop;
 if(has(d,'from')){
  if(!onlyKeys(d.from,['form','id'])||d.from.form!=='personal'||declaration.some(k=>has(d,k)))return null;
  v=records.find(x=>x.foundation.id===d.from.id);if(!v||v.retiredBy)return null;
  if(has(d,'develop')){
   develop=d.develop;
   if(!validResponse(develop)||v.responses.some(x=>x.id===develop.id)||develop.when?.after&&!has(v.demonstrations,develop.when.after))return null;
  }
 }else{
  identity=fields(d,declaration);
  if(has(d,'develop')||!validArt(identity))return null;
  const id=artId(hash,a,key,identity);
  if(records.some(x=>x.foundation.id===id))return null;
  v={...identity,foundation:{form:'personal',id},demonstrations:{}};
 }
 const response=(develop?[develop]:v.responses).find(x=>(!d.response||x.id===d.response)&&proven(v,x.when?.proven)&&matches(s,a,x.when,v.last,d.opponent,distance));
 if(!response)return null;
 const parent=identity?.evolves&&records.find(x=>x.foundation.id===identity.evolves);
 if(identity?.evolves&&!canEvolve(parent,identity,response))return null;
 return {id:v.foundation.id,name:v.name,...fields(v,['appearance','principle']),response,
  ...(identity?.evolution==='replace'?{replaces:parent.name}:{}),...(identity?{design:identity}:{}),...(develop?{develop}:{})};
}
