import {ascentTrial} from './beast-heritage.mjs';
import {wildResponse} from './flourishing-wild.mjs';
// A beast's attained morph and subsequent capabilities are independent of
// the typical threat of its species and of its social recognition.
import {createHash} from 'node:crypto';
import {isDeepStrictEqual} from 'node:util';
import {beastBand,beastStages} from './beast-ranks.mjs';
import {biologicalBeast,biologicalForm,speciesBiologicalForms,personificationEvidence,historicalBeastLineage} from './biological-evolution.mjs';
import {partyAgreements} from './adventurer-contracts.mjs';
import {isPersonified,racialAdultYears,YEAR} from './species.mjs';
import {advanceHealth} from './living-actor.mjs';
import {activeBeastManifestation} from './beast-utility.mjs';
import {ancestryEvidence} from './ancestry-evidence.mjs';
import {feralRush} from './ancestral-gifts.mjs';
import {regionAt,worldAnnihilated} from './world-scope.mjs';
import {courtView,courtOptions,settleCourt,validateCourts} from './beast-courts.mjs';
import {speechOptions,settleSpeech,validateSpeech} from './people-cultures.mjs';
import {growBeastBody,naturalRecovery,functionalStaminaCapacity,staminaRecovery} from './physical-health.mjs';
import {bestiaryEncounters} from './starting-world-bestiary.mjs';

// Use actual, individually attained native stages. A method supplements
// one trial. Never enrol, spend somebody else's reserve or pool stages.
const methods={
 martial:[24,'Keep the weight of the old stance while changing gait'],
 arcane:[20,'Separate an innate discharge from the edges of a prepared spell'],
 soul:[18,'Recognise a foreign impulse without losing the original self'],
 runic:[16,'Maintain the order of a pattern across shifting anatomy'],
 dimensional:[19,'Trace the same boundary from two different frames of reference'],
 transmutation:[17,'Isolate inherited tissue from an acquired adaptation'],
 covenant:[15,'Distinguish a willing answer from an echo of the call'],
 mysticism:[18,'Hold a consecrated intention apart from the urge to command']
};
const challenges=[
 null,
 ['Recognise a particular call and answer it deliberately','Hold back an instinctive response until the call changes'],
 ['Recognise a threat to a second creature','Keep a natural ability under control while changing direction'],
 ['Project a warning beyond the familiar range','Maintain the form while directing attention to the border'],
 ['Sustain the inherited power under simultaneous demands','Withdraw the pressure without abandoning the guarded ground'],
 ['Concentrate the full lineage into a single release','Dissipate the release at the boundary of a living sanctuary'],
 ['Send a pulse through the whole home range without frightening its inhabitants','Recall the pulse through the living ground without draining it'],
 ['Follow one distant light through a storm of answering impressions','Cast a second shadow under another sky and draw it back intact'],
 ['Give every echo of the lineage its own voice without dividing the self','Fold all the voices into a single breath and leave the surrounding world still']
];
// Proof prices increase with the span and difficulty of the actual work.
// Failure keeps the charge and exertion spent. No birthdays unlock a tier.
const prices=[null,[180,3,2,10],[600,5,4,12],[1800,8,6,15],[7200,12,9,18],[21600,18,12,21],
 [28800,24,24576,22],[43200,36,196608,23],[64800,48,1572864,24]];
const marksNeeded=[0,0,0,2,4,5];
const highest=beastStages.length-1;
// These are individual demonstrations within the current stage. A court,
// native path, willing sparring partner or change of shape is unnecessary.
const heights={
 3:{scent:'Find one familiar trace beneath a hundred crossing trails',
    boundary:['Hold a quiet pocket inside a wave of territorial pressure','Track a moving boundary without crossing it']},
 4:{echo:'Separate a returning pulse from the next outgoing wave',
    mantle:['Turn a shock along the outer shell of the body','Change the path of a strike after releasing it'],
    restraint:'Recall every trace of a release before it touches a living neighbour'},
 5:{memory:'Call up an ancestral instinct without surrendering control',
    division:'Split the natural power into several currents and hold them apart',
    crossing:['Keep a living refuge intact as the currents cross','Carry a single trail through the crossing currents'],
    stillness:'Reunite the currents without sending a shock through the range'},
 6:{ground:'Trace a single living root through all the currents of the range',
    resonance:['Bear the shock of a breaking ridge without passing it into the soil','Follow a tremor to its source without disturbing a second trail']},
 7:{parallax:'Hold the same point in sight from two distant perspectives',
    orbit:'Turn a travelling pulse back into its own wake',
    eclipse:['Keep a refuge stable while its light is cut off','Catch a vanishing trace on the far side of a shadow']},
 8:{lineage:'Distinguish the impulse of each ancestral form within a single heartbeat',
    horizon:'Keep a boundary fixed as the distance to it changes',
    reflection:['Turn a returning wave around the smallest life inside the refuge','Intercept a returning wave without touching its reflection'],
    silence:'Withdraw the full presence of the lineage while keeping all its senses open'}
};
function attunements(band,branch){
 return Object.entries(heights[band]).map(([route,description])=>({route,
  description:Array.isArray(description)?description[branch==='shelter'?0:1]:description}));
}
const branches=['shelter','pursuit'];
const disciplines=Object.keys(methods);
const available=(s,id)=>s.actors[id]?.living?.health?.hp>0&&!s.actors[id].possession&&
 !s.lifecycles?.[id]?.death&&!s.reincarnations?.[id]&&!feralRush(s,id);
const identity=(id,revision,o)=>'beast-rise-'+createHash('sha256').update(JSON.stringify(
 [id,revision,o.kind,o.subject,o.site,o.region,o.band,o.route,o.branch,o.form])).digest('hex').slice(0,32);
const insight=(path,stage,band)=>stage>=Math.max(1,Math.ceil(methods[path][0]*[0,0,0.08,0.2,0.45,0.7,0.8,0.9,1][band]));
function historyOf(s,id){
 const heard=new Set(),history={renewals:0};
 for(const h of Object.values(s.history)){
  const r=h.result;
  if(r.world?.beastHistory?.[id])history.established=true;
  if(!r.success||r.status!=='committed'||r.possessedAction)continue;
  if(r.wildlifeMeal?.actor===id)history.provisioned=true;
  if(r.evolvedAbility?.actor===id&&r.evolvedAbility.utility==='manifest')history.manifested=true;
  if(r.naturalAttack?.actor===id&&r.combat?.hit)history.breath=true;
  const x=r.beastRise;
  if(x?.actorId!==id)continue;
  if(x.kind==='court-tend')history.steward=true;
  if(x.kind==='court-crown'&&x.confirmed)history.crowned=true;
  if(x.kind==='court-tend'&&x.renewal)history.renewals++;
  if(x.kind==='court-grant')heard.add(x.subject);
 }
 if(heard.size>=2)history.envoys=true;
 return history;
}
function atHome(s,a){
 const w=a.wildlife,region=regionAt(s,a.location);
 return w.region===region&&!!s.biospheres?.[region]?.populations[w.species]&&!worldAnnihilated(s,region);
}
function standing(s,id,band){
 const a=s.actors[id],w=a.wildlife,e=personificationEvidence(s,id);
 const forms=speciesBiologicalForms(w.species,s),f=e.form&&biologicalForm(e.form,s);
 const last=!!f&&!forms.some(k=>biologicalForm(k,s).parent===e.form);
 const home=atHome(s,a);
 const name=f?.name??s.world?.entities[w.species]?.name??w.species;
 const history=historyOf(s,id);
 const experience=ancestryEvidence(s,id);
 const trained=experience.disciplines.filter(x=>x.stage>0&&methods[x.path]);
 const channels=trained.filter(x=>band<highest&&insight(x.path,x.stage,band+1)).map(x=>x.path);
 const marks={
  matureLine:last||!forms.length&&(history.established||history.provisioned||e.territorial),
  ability:e.demonstrated||!!history.breath,
  guardianship:e.territorial||!!history.steward,
  contest:experience.combat>=2,
  understanding:experience.wisdom>=3&&experience.cultures>=2,
  nativeMastery:trained.some(x=>x.stage*2>=methods[x.path][0]),
  renewal:history.renewals>0,manifestation:!!history.manifested,recognition:!!history.envoys,sovereignty:!!history.crowned
 };
 // A solitary beast can reach the top without ruling anyone or becoming
 // humanoid. A coronation alone never proves sustained stewardship.
 const distinction=experience.combat>=3||history.renewals>=3||marks.manifestation||
  trained.some(x=>x.stage>=Math.ceil(methods[x.path][0]*0.8));
 const embodied=!!e.depth||!forms.length&&(!!history.established||!!history.provisioned||e.territorial||!!history.breath||e.demonstrated);
 const evidence=Object.keys(marks).filter(k=>marks[k]);
 const next=band+1,g=s.beastAscents?.[id];
 // The original achievements and in-flight proofs remain sufficient.
 // A solitary individual lacking those opportunities may instead commit
 // to a full series of demonstrations before starting the two proofs.
 const qualified=next<=5&&evidence.length>=marksNeeded[next]&&
  (band<3||marks.contest||marks.nativeMastery||marks.understanding||marks.renewal||marks.manifestation)&&
  (band<4||distinction);
 const trials=heights[next]&&(g.attuned||!qualified&&!g.first)?
  attunements(next,g.branch).map(t=>({...t,complete:g.attuned?.includes(t.route)??false})):null;
 // An individual's earlier achievements remain in evidence. A newly
 // attained body must recover enough to bear the next set of demands.
 const minimumHp=trials?Math.ceil(a.living.health.maxHp*(Math.max(1,band-4)/4)):0;
 const fit=home&&embodied&&(!band||marks.matureLine)&&a.living.health.hp>=minimumHp;
 const ready=band<highest&&fit&&(trials?trials.every(t=>t.complete):qualified);
 return {species:w.species,form:e.form??w.species,name,depth:e.depth,territorial:e.territorial,
  embodied,home,ready,distinction,evidence,renewals:history.renewals,channels,
  ...(trials?{attunements:trials,minimumHp,fit,required:trials.length}:band<highest?{required:marksNeeded[next]}:{})};
}
function trialPrice(band,route){
 const [seconds,cost,stamina,dc]=prices[band],guided=disciplines.includes(route);
 if(band>5&&Object.hasOwn(heights[band],route))
  return {seconds:seconds/3,cost:cost/2,stamina:stamina/2,dc:dc-2};
 return {seconds,cost,stamina:guided?stamina-1:stamina,dc:dc-(guided?2:0)};
}
function progression(s,id,x,band,add){
 const g=s.beastAscents?.[id],a=s.actors[id],h=a.living.health;
 if(!(x.ready||x.fit)||activeBeastManifestation(s,id)||(s.evolvedAbilities?.[id]?.readyAt??0)>s.time||
    (s.creatureBreaths?.[id]?.readyAt??0)>s.time||h.injuries.some(i=>i.blocks?.includes('exertion')))return;
 const next=band+1,base={band:next,form:x.form};
 if(!x.ready){
  for(const {route,description,complete} of x.attunements)if(!complete)
   add({...base,kind:'attune',intent:'demonstrate',route,...trialPrice(next,route),description:x.name+' · '+description});
  return;
 }
 if(!g?.first||!g.second){
  const first=!g?.first;
  for(const route of first?['voice']:['instinct',...x.channels]){
   const price=trialPrice(next,route);
   const task=methods[route]?.[1]??challenges[next][first?0:1];
   // Older naturally embodied creatures can have only a mana reserve.
   // Their first challenge spends that reserve. Growth opens endurance.
   if(h.stamina===undefined&&band===0){price.cost+=price.stamina;price.stamina=0;}
   add({...base,kind:'prove',intent:'demonstrate',route,...price,
    description:x.name+' · '+task});
  }
  return;
 }
 for(const branch of next===2?branches:[g.branch]){
  const seconds=prices[next][0],stamina=h.stamina===undefined?0:prices[next][2];
  add({...base,kind:'rise',seconds,stamina,...(branch?{branch}:{}),
   description:'Develop the '+x.name+' lineage · '+beastStages[next]+(next===2?' · '+branch:'')});
 }
}
const denSeconds=1800,denAmount=25;
export function denManaCapacity(s,id){
 const species=s.actors[id]?.wildlife?.species;
 return bestiaryEncounters.find(x=>x.species===species)?.mana??100;
}
function denRest(s,id){
 const a=s.actors[id],h=a.living.health;
 if(a.combatRecovery?.until>s.time||a.combatGuard?.until>s.time||a.combatHold?.until>s.time||
    activeBeastManifestation(s,id)||Object.values(s.actors).some(b=>b.combatHold?.holder===id&&b.combatHold.until>s.time))return;
 if(a.mana>=denManaCapacity(s,id)&&
    !(h.stamina<h.maxStamina&&staminaRecovery(h,denAmount,s.embodiedAscension===true,functionalStaminaCapacity(s,id)))&&
    !(h.hp<h.maxHp&&naturalRecovery(s,id,denSeconds)))return;
 return {kind:'den-rest',intent:'rest',description:'Rest in the home range',seconds:denSeconds,stamina:0};
}
export function beastDevelopment(s,id){
 const a=s.actors[id];
 if(!a)throw Error('unknown beast');
 if(!biologicalBeast(s,id))return;
 const h=a.living.health,band=beastBand(s,id),g=s.beastAscents?.[id];
 const line=standing(s,id,band),options=[];
 const view={band,stage:beastStages[band],line,options,...(g?.branch?{branch:g.branch}:{}),
  ...(band<highest?{next:beastStages[band+1],proofs:[g?.first,g?.second].filter(Boolean)}:{}),court:courtView(s,id)};
 if(!available(s,id))return view;
 const add=o=>{
  const targetId=identity(id,s.revision,o);
  if(Object.hasOwn(s.targets,targetId)||!Number.isSafeInteger(s.time+o.seconds)||a.mana<(o.cost??0)||
     (h.stamina??0)<o.stamina||o.stamina&&h.injuries.some(i=>i.blocks?.includes('exertion')))return;
  options.push({actorId:id,targetId,intent:'attempt',cost:0,...o});
 };
 progression(s,id,line,band,add);
 for(const o of [...speechOptions(s,id),...courtOptions(s,id)])add(o);
 // A real self-only rest at home. Use the shared recovery owner, including
 // functional impairment, normal reserve ceilings and ordinary interruptions.
 const rest=line.home&&denRest(s,id);
 if(rest)add(rest);
 return view;
}
// Authenticate only the transient target prepared for this individual.
// The saved target remains an ordinary spent rest. Copying its fields or
// naming a registered target like a den cannot author a higher ceiling.
const denOffers=new WeakMap();
export function denCareTarget(s,q,t){
 const offer=denOffers.get(t);
 if(!offer||offer.actor!==s.actors[q.actorId]||offer.targetId!==q.targetId||
   offer.revision!==s.revision||q.intent!=='rest'||!atHome(s,offer.actor))return t;
 const c=t.healthCare;
 const amount=denAmount+wildResponse(s,offer.actor.location).den;
 return {...t,healthCare:{...c,manaRecovery:{amount,ceiling:denManaCapacity(s,q.actorId)}}};
}
function targetFor(s,o){
 const {actorId:id,description,seconds,stamina,kind}=o;
 const t={location:s.actors[id].location,progress:0};
 if(kind==='den-rest'){
  t.healthCare={kind:'rest',hp:0,cost:0,seconds,uses:1,manaRecovery:{amount:denAmount,ceiling:100}};
  denOffers.set(t,{actor:s.actors[id],targetId:o.targetId,revision:s.revision});
  return t;
 }
 if(kind==='prove'||kind==='attune')return ascentTrial(id,{...t,nativeChallenge:{kind:'demonstrate',law:'guided-practice-v1',
  discipline:'beast-'+o.band,capability:o.route,minimumCP:0,seconds,cost:o.cost,dc:o.dc},
  physical:{requires:['exertion']}});
 return {...t,physical:{effort:'none',...(stamina?{requires:['exertion']}:{})},
  context:{actorId:id,description,seconds,cost:0,uses:1,requiresKnowledge:[],successFacts:[]}};
}
export function beastPlan(s,q){
 if(typeof q.targetId!=='string'||!q.targetId.startsWith('beast-rise-')||q.inputs!=null||!Object.hasOwn(s.actors,q.actorId)||
    Object.hasOwn(s.targets,q.targetId))return;
 const option=beastDevelopment(s,q.actorId)?.options.find(x=>x.targetId===q.targetId&&x.intent===q.intent);
 if(option)return {option,target:targetFor(s,option)};
}
// Keep existing commitments first. A free turn can be spent resting at
// home even at Instinct. No forced branch, crown, oath or change of body.
export function independentBeastAction(s,id){
 const g=s.beastAscents?.[id],a=s.actors[id],p=a.agency?.personality;
 if(!p||!available(s,id)||!biologicalBeast(s,id))return;
 const h=a.living.health;
 const fit=h.hp>=Math.ceil(h.maxHp/2);
 const court=fit&&s.beastCourts&&courtOptions(s,id).find(x=>
  x.kind==='court-tend'&&x.autonomous||x.kind==='court-watch'&&p.diligence>=60&&h.stamina>12);
 if(court){
  const option={actorId:id,targetId:identity(id,s.revision,court),intent:'attempt',...court};
  if(!Object.hasOwn(s.targets,option.targetId))return {option,target:targetFor(s,option)};
 }
 if(!g?.first){
  const pending=a.agency.routine?.pending;
  if(g?.attuned?.length||pending&&!pending.denRest||!atHome(s,a))return;
  const rest=denRest(s,id);
  if(!rest||!Number.isSafeInteger(s.time+rest.seconds)||partyAgreements(s,id).length)return;
  const option={actorId:id,targetId:identity(id,s.revision,rest),cost:0,...rest};
  if(!Object.hasOwn(s.targets,option.targetId))return {option,target:targetFor(s,option)};
  return;
 }
 if(!fit||g.second||p.diligence+p.ambition<=p.caution||p.diligence<50)return;
 const offers=beastDevelopment(s,id).options.filter(o=>o.kind==='prove'&&a.mana-o.cost>=10&&
  (h.stamina===undefined||h.stamina-o.stamina>=10));
 const option=offers.sort((a,b)=>a.dc-b.dc)[0];
 if(option)return {option,target:targetFor(s,option)};
}
function record(rows,x){
 const g=rows[x.actorId]??={band:0};
 if(x.kind==='attune')(g.attuned??=[]).push(x.route);
 else if(x.kind==='prove'){
  if(x.route==='voice')g.first=x.route;
  else g.second=x.route;
 }else{
  delete g.first;delete g.second;delete g.attuned;g.band=x.band;
  g.form=x.form;
  if(x.branch)g.branch=x.branch;
 }
}
const object=x=>!!x&&typeof x==='object'&&!Array.isArray(x);
function checkBiographies(s,records,revision){
 if(s.embodiedAscension!==true||!object(records)||!Object.keys(records).length)throw Error('invalid beast history');
 const seen=new Set();
 for(const [id,p] of Object.entries(records)){
  const a=s.actors[id],f=s.world.facts[p?.fact],entity=s.world.entities[f?.entityId];
  if(!Object.hasOwn(s.actors,id)||!biologicalBeast(s,id)||a.controller!=='world'||!a.agency||!a.living.name?.trim()||
     !object(p)||Object.keys(p).some(k=>!['fact','band','form','branch'].includes(k))||
     typeof p.fact!=='string'||seen.has(p.fact)||f?.revision!==revision||f.kind!=='fact'||f.discovery!=='narrative'||
     !entity?.links.some(l=>l.kind==='actor'&&l.id===id)||!Number.isInteger(p.band)||p.band<1||p.band>=beastStages.length||
     (p.band>=2?!branches.includes(p.branch):Object.hasOwn(p,'branch'))||
     (Object.hasOwn(p,'form')&&typeof p.form!=='string'))throw Error('invalid beast biography');
  seen.add(p.fact);
 }
}
function opening(p,a){
 return {band:p.band,form:p.form??a.wildlife.species,...(p.branch?{branch:p.branch}:{})};
}
// Only the GM can supply an individual's pre-existing history. Never
// infer attainment from age, title, territory, danger or potential. The
// narrative fact stays with this actor. No combat, court or trial is logged.
export function applyBeastHistory(s,records,receipt){
 checkBiographies(s,records,s.revision);
 const players=Object.values(s.actors).filter(a=>a.controller==='player');
 for(const [id,p] of Object.entries(records)){
  const a=s.actors[id],life=s.lifecycles?.[id],h=a.living.health;
  const adult=s.wildSpecies[a.wildlife.species].breeding?.minimumAge??racialAdultYears(a.living,s)*YEAR;
  if(!life||life.ageSeconds<adult||!available(s,id)||isPersonified(a)||h.hp!==h.maxHp||h.injuries.length||
     s.beastAscents?.[id]||s.biologicalForms?.[id]||s.evolvedAbilities?.[id]||s.creatureBreaths?.[id]||
     a.combatCoordinates||a.combatGuard?.until>s.time||a.combatRecovery?.until>s.time||a.combatHold?.until>s.time||
     Object.values(s.actors).some(b=>b.combatHold?.holder===id&&b.combatHold.until>s.time)||
     partyAgreements(s,id).length||players.some(b=>b.location===a.location||b.knowledge.includes(p.fact))||
     a.agency.memory.some(m=>m.actorId!==id&&s.actors[m.actorId]?.controller==='player'))
   throw Error('unavailable historical beast');
  const {morph,hp}=historicalBeastLineage(s,id,p.form,p.band,receipt,s.revision);
  const line=new Set();
  for(let x=morph;x;x=x.prior)line.add(x.form);
  if(a.living.evidence?.some(e=>e.discipline.startsWith('biology-')&&!line.has(e.discipline.slice(8))))
   throw Error('conflicting biological history');
  const before={...s,actors:{...s.actors,[id]:structuredClone(a)}};
  if(morph){
   s.biologicalForms={...s.biologicalForms,[id]:morph};
   a.living=advanceHealth(a.living,h.maxHp+hp,s);
  }
  s.beastAscents={...s.beastAscents,[id]:opening(p,a)};
  const growth=growBeastBody(before,s,id);
  // Mature capacity already existed. Keep any real expenditure intact.
  a.living.health.hp+=growth.maxHpDelta;
  a.living.health.stamina+=growth.maxStaminaDelta;
  if(!a.knowledge.includes(p.fact))a.knowledge.push(p.fact);
 }
 return structuredClone(records);
}
export function settleBeast(before,s,o,r){
 const {actorId,kind,targetId}=o;
 const x={actorId,targetId,kind,at:s.time};
 for(const key of ['band','route','form','branch'])if(o[key])x[key]=o[key];
 if(!r.success)return x;
 if(kind==='attune'||kind==='prove'||kind==='rise'){
  record(s.beastAscents??={},x);
  if(kind==='rise'){
   const growth=growBeastBody(before,s,actorId);
   Object.assign(x,growth);
   if(growth.maxHpDelta)r.maxHpDelta=growth.maxHpDelta;
   if(growth.maxStaminaDelta)r.maxStaminaDelta=growth.maxStaminaDelta;
  }
 }else if(kind.startsWith('court-'))Object.assign(x,settleCourt(s,actorId,o));
 else if(kind!=='den-rest')Object.assign(x,settleSpeech(s,actorId,o));
 return x;
}
export function validateBeastDevelopment(s,results){
 if(!results.length&&!Object.hasOwn(s,'beastAscents')&&!Object.hasOwn(s,'beastCourts'))return;
 if(Object.hasOwn(s,'beastAscents')&&!s.beastAscents)throw Error('invalid beast ascent');
 results.sort((a,b)=>a.revision-b.revision);
 const rows={},bad=()=>{throw Error('invalid beast ascent');};
 for(const r of results){
  if(Object.hasOwn(r.world??{},'beastHistory')){
   const records=r.world.beastHistory;
   if(r.beastRise||r.elapsed!==0)bad();
   checkBiographies(s,records,r.revision);
   for(const [id,p] of Object.entries(records)){
    let morph=s.biologicalForms?.[id];
    while(morph&&morph.revision>r.revision)morph=morph.prior;
    if(rows[id]||!r.world.registered.facts.includes(p.fact)||!s.actors[id].knowledge.includes(p.fact)||
       (p.form?!morph?.historical||morph.form!==p.form||morph.revision!==r.revision:
        morph||speciesBiologicalForms(s.actors[id].wildlife.species,s).length))bad();
    rows[id]=opening(p,s.actors[id]);
   }
   continue;
  }
  const x=r.beastRise,{actorId:id,kind,band,route,branch,form,targetId,at}=x??{},t=s.targets[targetId];
  if(!biologicalBeast(s,id)||!t||!Number.isSafeInteger(at)||at>s.time||at<r.elapsed||
     identity(id,r.revision-1,x)!==targetId||t.progress!==Number(r.success))bad();
  if(kind==='den-rest'){
   if(t.healthCare?.kind!=='rest'||r.elapsed!==1800||!r.success||r.roll!==null)bad();
   continue;
  }
  if(kind==='attune'||kind==='prove'||kind==='rise'){
   const g=rows[id]??{band:0};
   if(!Number.isInteger(band)||band!==g.band+1||band>highest||
      (form!==s.actors[id].wildlife.species&&biologicalForm(form,s)?.species!==s.actors[id].wildlife.species))bad();
   let morph=s.biologicalForms?.[id];
   while(morph&&morph.revision>=r.revision)morph=morph.prior;
   if(morph?morph.form!==form:form!==s.actors[id].wildlife.species||speciesBiologicalForms(form,s).length)bad();
   const price=trialPrice(band,route);
   if(price.seconds!==r.elapsed)bad();
   if(kind==='attune'){
    if(!heights[band]||!Object.hasOwn(heights[band],route)||g.first||g.attuned?.includes(route))bad();
   }else if((band>5||g.attuned)&&!Object.keys(heights[band]).every(k=>g.attuned?.includes(k)))bad();
   if(kind==='prove'||kind==='attune'){
    const p=t.nativeChallenge;
    if(!p||branch||g.second||kind==='prove'&&(!g.first?route!=='voice':route!=='instinct'&&!disciplines.includes(route))||
       p.discipline!=='beast-'+band||p.capability!==route||p.seconds!==r.elapsed||p.dc!==price.dc||
       r.manaDelta!==-p.cost||!(p.cost===price.cost&&r.staminaDelta===-price.stamina||
       band===1&&p.cost===price.cost+price.stamina&&!r.staminaDelta))bad();
    if(r.success&&!s.actors[id].living.evidence?.some(e=>e.revision===r.revision&&e.targetId===targetId&&
       e.capability===route&&e.discipline===p.discipline))bad();
   }else if(!g.first||!g.second||route||!r.success||r.roll!==null||
      (band===2?!branches.includes(branch):branch!==g.branch)||
      !(r.staminaDelta===-price.stamina||band===1&&!r.staminaDelta))bad();
   if(r.success)record(rows,x);
  }else if(['share-custom','withhold-custom'].includes(kind)){
   if(!rows[id]?.band||!s.actors[id].knowledge.includes(x.subject)||
      r.elapsed!==(kind==='share-custom'?60:6)||(r.staminaDelta??0)!==(kind==='share-custom'?-1:0))bad();
  }else if(!kind?.startsWith('court-'))bad();
  if(kind!=='prove'&&kind!=='attune'&&(!r.success||r.roll!==null||t.context?.actorId!==id||
      t.context.uses!==0||t.context.seconds!==r.elapsed||r.manaDelta!==0))bad();
 }
 if(!isDeepStrictEqual(rows,s.beastAscents??{}))bad();
 validateSpeech(s,results.filter(r=>r.beastRise));
 validateCourts(s,results);
}
