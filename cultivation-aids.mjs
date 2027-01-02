import {trainInherited} from './inherited-might.mjs';
import {nativePreparationSeconds} from './native-development.mjs';
import {potentialImprovement as martialPotential} from './martial-identity.mjs';
import {potentialImprovement as soulPotential} from './soul-identity.mjs';
import {potentialImprovement as arcanePotential} from './arcane-identity.mjs';
import {potentialImprovement as runicPotential} from './runic-identity.mjs';
import {potentialImprovement as dimensionalPotential} from './dimensional-identity.mjs';
import {potentialImprovement as transmutationPotential} from './transmutation-identity.mjs';
import {potentialImprovement as covenantPotential} from './covenant-identity.mjs';
import {potentialImprovement as mysticismPotential} from './mysticism-identity.mjs';
import {potentialImprovement as godhoodPotential} from './godhood-identity.mjs';
import {facilityOwner} from './facility-title.mjs';
import {targetsAt} from './validation-targets.mjs';
import {facilitiesAt,localFacilities,effectiveFacilityProperty} from './material-creation.mjs';
import {equipmentCondition,spendEquipmentWear,wornItem,heldPracticeWeapon} from './crafted-equipment.mjs';
import {craftedDose} from './field-items.mjs';
import {prepareKinship} from './families.mjs';
import {applyRecipeBatch} from './goods.mjs';
import {annihilatedLocation} from './world-scope.mjs';
import {functionalProperties,itemFunctionValue,effectiveItemFunction,ordinaryIntegrity,wearableSlot} from './item-functions.mjs';
import {embodiedCapability} from './native-durability.mjs';
// Native law owns progress and proof. Goods own physical stock, quality,
// provenance and wear. An assisted session is an explicit alternative.
const specs={martial:['martial','martialLaws',['condition','refine-pathway','study-technique']],soul:['souls','soulLaws',['study-perception','study-resonance','study-refinement']],arcane:['arcane','arcaneLaws',['study-principle','practice-spell']],runic:['runic','runicLaws',['study-glyph','practice-pattern']],dimensional:['dimensional','dimensionalLaws',['study']],transmutation:['transmutation','transmutationLaws',['study']],covenant:['covenant','covenantLaws',['study']],mysticism:['mysticism','mysticismLaws',['study-liturgy']],godhood:['divineFirmaments','divineFirmamentLaws',['refine-firmament']]};
// Only explicit personal transitions are supported. External applications,
 // new permissions, pacts and world claims never become aided shortcuts.
const transitions={
 martial:['prove','awaken-vital','prove-network','form-dantian','condense-vital','form-vital-core','advance-embodiment','advance-apex'],
 soul:['awaken','perceive','fortify','resonate','condense','core','palace','refine','projection','incarnation','multiplicity','dominion','true-soul','undying-soul','sovereign-soul','world-soul','astral-soul','primordial-soul'],
 arcane:['advance-circle'],runic:['advance-order'],
 dimensional:['awaken','attune-anchor','raise-boundary','form-pocket','establish-sanctuary','assert-spatial-authority','establish-dominion','raise-world-boundary','unify-space'],
 transmutation:['attune','cellular','reconstruct-tissue','restore-organ','modify-organ','integrate-systems','refine-constitution','imprint-heredity','grow-architecture'],
 covenant:['attune-spirit'],mysticism:['commune','consecrate','benediction','form-vessel','manifest'],
 godhood:['ignite-spark','stabilize-circulation','anchor-existence','manifest-authority']
};
export const isNativeTransition=(system,kind)=>Object.hasOwn(transitions,system)&&transitions[system].includes(kind);
// Replenishment and repair are separate material properties, not a general
// cultivation bonus. Only actions with a native recovery owner qualify.
const recoveryKinds={
 martial:{circulate:'recovery','restore-meridian':'reconstruction'},soul:{meditate:'recovery',stabilize:'stabilization','restore-soul-anchor':'reconstruction'},
 arcane:{circulate:'recovery',stabilize:'stabilization','restore-circuit':'reconstruction'},runic:{},
 dimensional:{recover:'recovery',stabilize:'stabilization','restore-lattice':'reconstruction'},
 transmutation:{'generate-charge':'recovery',regulate:'stabilization','restore-genesis-core':'reconstruction'},
 covenant:{resonate:'recovery',regulate:'stabilization'},
 mysticism:{'prepare-rite':'recovery'},godhood:{'draw-essence':'recovery'}
};
// Only native internal construction and genuine inherited expressions.
const structureKinds={
 martial:['open-pathway','open-gate','open-linked-pathways','form-chamber'],
 soul:['open-structure'],arcane:['open-structure'],runic:[],
 dimensional:['open-position','open-lattice-batch'],
 transmutation:['open-position','open-genesis-batch'],
 covenant:['open-position','open-nexus-batch'],mysticism:[],
 godhood:['open-position','open-firmament-batch','open-inherited-anatomy']
};
const heritageKinds={
 martial:['awaken-trait','evolve-constitution'],soul:['awaken-trait','evolve-soul-constitution'],
 arcane:['awaken-arcane-trait','evolve-arcane-trait'],runic:['awaken-runic-trait','evolve-runic-trait'],
 dimensional:['awaken-dimensional-trait','evolve-dimensional-trait'],
 transmutation:['awaken-genesis-trait','evolve-genesis-trait'],
 covenant:['awaken-covenant-trait','evolve-covenant-trait'],
 mysticism:['awaken-mysticism-trait','evolve-mysticism-trait'],
 godhood:['awaken-divine-trait','evolve-divine-trait']
};
const improvePotential={martial:martialPotential,soul:soulPotential,arcane:arcanePotential,runic:runicPotential,dimensional:dimensionalPotential,transmutation:transmutationPotential,covenant:covenantPotential,mysticism:mysticismPotential,godhood:godhoodPotential};
const own=(o,k)=>!!o&&Object.hasOwn(o,k);
const property=(k,mode)=>mode?'native-'+mode+'-'+k:'cultivation-'+k;
const practiceWeapon=x=>x?.kind==='weapon'&&!x.creationRecord?.facility;
const hasCultivationProperty=x=>Object.entries(functionalProperties(x)).some(([k,v])=>/^(training-|cultivation-|native-recovery-|native-stabilization-|native-protection-|native-reconstruction-|native-structure-|native-heritage-|native-insight-|native-potential-)/.test(k)&&(v>=40||k==='training-apparatus-kg'&&v>0));
const consumable=kind=>kind==='food'||kind==='medicine';
const expendable=kind=>kind==='material'||consumable(kind);
const aidFactor=(x,kind,v)=>1+Math.min(kind==='material'&&(x.material?.grade??0)>=5?5:3,Math.floor(v/40));
// Concentrated absorption is an explicit risky use of two compatible rare
// trophies. Affinity is derived from actual material properties, not rank.
const concentrated=(x,k,v)=>x.kind==='material'&&x.material?.grade>=5&&v>=160&&x.material.properties[property(k)]===Math.max(...Object.entries(x.material.properties).filter(([p])=>p.startsWith('cultivation-')).map(([,n])=>n));
// Describe the native failure exposure to the GM and player before commitment.
const hazards={martial:'physical-exhaustion-or-vital-loss',soul:'coherence-loss',arcane:'stability-loss',runic:'mana-loss',dimensional:'strain-and-lattice-wear',transmutation:'regulatory-strain-and-metabolic-loss',covenant:'resonance-strain',mysticism:'sacred-charge-loss',godhood:'divine-essence-loss'};
function practice(s,t){
 const key=Object.keys(specs).find(k=>t[k]),p=key&&t[key],l=p&&s[specs[key][1]]?.[p.law];
 const recovery=p&&(recoveryKinds[key][p.kind]??(structureKinds[key].includes(p.kind)?'structure':heritageKinds[key].includes(p.kind)?'heritage':undefined));
 const insight=p&&specs[key][2].includes(p.kind)?(key==='soul'?p.kind.slice(6):key==='mysticism'?'liturgy':key==='godhood'?'alignment':p.subject):undefined;
 return l?.groupedAptitude&&(specs[key][2].includes(p.kind)||transitions[key].includes(p.kind)||recovery)?{key,p,l,breakthrough:transitions[key].includes(p.kind),recovery,insight}:null;
}
// Apparatus supplies actual mechanical resistance, not a free cultivation
// multiplier. Fixed installations retain the existing site/title/wear rules.
function apparatusRating(s,item,kind,d,nominal=false){
 if(d?.key!=='martial'||d.p.kind!=='condition'||!['flesh','tendon','bone'].includes(d.p.subject))return 0;
 const x=s.goods.items[item];
 return kind==='facility'&&x.creationRecord?.facility?(nominal?itemFunctionValue(x,'training-apparatus-kg'):effectiveFacilityProperty(s,item,'training-apparatus-kg')):kind==='treasure'&&x.kind==='tool'&&!x.creationRecord?.facility?(nominal?itemFunctionValue(x,'training-apparatus-kg'):effectiveItemFunction(s,item,'training-apparatus-kg')):0;
}
function value(s,item,key,kind,mode,practiceDescriptor){
 const x=s.goods?.items[item],prop=property(key,mode);
 if(!x)return 0;
 const p=practiceDescriptor?.p;
 // Narrow properties can assist a particular exercise or recovery action.
 const focusedValue=read=>p&&!practiceDescriptor.breakthrough&&(!mode||mode===practiceDescriptor.recovery)&&!['structure','heritage','reconstruction'].includes(mode)?Math.max(read('training-'+key+'-'+p.kind),p.subject?read('training-'+key+'-'+p.kind+'-'+p.subject):0):0;
 if(kind==='facility')return x.creationRecord?.facility?Math.max(effectiveFacilityProperty(s,item,prop),focusedValue(k=>effectiveFacilityProperty(s,item,k))):0;
 if(consumable(kind)){
  if(x.kind!==kind||!craftedDose(s,item))return 0;
  const read=p=>x.creationRecord.properties[p]??0;
  return Math.max(read(prop),focusedValue(read));
 }
 if(kind==='treasure'&&practiceWeapon(x))return key==='martial'&&p?.kind==='study-technique'&&!mode?focusedValue(k=>effectiveItemFunction(s,item,k)):0;
 if(kind==='treasure'&&(x.kind==='tool'||wearableSlot(x))){
  // Narrow reusable instruments assist compatible practice, never grant a
  // breakthrough, external permission, or an unrelated native resource.
  const focused=focusedValue(k=>effectiveItemFunction(s,item,k));
  return Math.max(effectiveItemFunction(s,item,prop),focused);
 }
 if(x.kind!==(kind==='treasure'?'tool':'material')||!x.material)return 0;
 const m=x.material;return Number(BigInt(m.properties[prop]??0)*BigInt(m.purity)*BigInt(m.condition)/10000n);
}
export function validCultivationAid(s,t){
 const a=t.cultivationAid,k=practice(s,t);
 if(!a||typeof a!=='object'||Array.isArray(a)||!k||!['material','medicine','food','facility','treasure'].includes(a.kind)||typeof a.item!=='string'||!own(s.goods?.items,a.item)||Object.keys(a).some(k=>!['kind','item','intensive','protection','insight','potential','lesson','loadKg'].includes(k))||a.intensive!==undefined&&(a.intensive!==true||a.kind!=='material'||k.breakthrough||k.recovery)||a.lesson!==undefined&&(typeof a.lesson!=='string'||!a.lesson||a.intensive||a.insight||a.potential||k.breakthrough||k.recovery)||a.potential!==undefined&&(a.potential!==true||a.kind!=='material'||a.insight||a.intensive||k.recovery||k.breakthrough)||a.insight!==undefined&&(a.insight!==true||!k.insight||a.intensive||!expendable(a.kind))||a.protection!==undefined&&(!a.intensive||typeof a.protection!=='string'||a.protection===a.item||!consumable(s.goods.items[a.protection]?.kind)||!s.goods.items[a.protection]?.creationRecord)||!Object.keys(t).every(k=>['location','progress', 'affiliation','kinshipAccess','sponsorshipAccess','cultivationAid',...Object.keys(specs)].includes(k))||Object.keys(specs).filter(k=>t[k]).length!==1)return false;
 if(a.loadKg!==undefined&&(!Number.isSafeInteger(a.loadKg)||a.loadKg<=0||Object.keys(a).length!==3||a.loadKg>apparatusRating(s,a.item,a.kind,k,true)))return false;
 const x=s.goods.items[a.item];return a.kind==='material'?x.kind==='material'&&!!x.material:consumable(a.kind)?x.kind===a.kind&&!!x.creationRecord:a.kind==='facility'?!!x.creationRecord?.facility:x.kind==='tool'||!!wearableSlot(x)||practiceWeapon(x)&&k.key==='martial'&&k.p.kind==='study-technique';
}
function access(s,a,t,k,modeOverride,paidSeconds){
 const d=t.cultivationAid,x=s.goods.items[d.item],actor=s.actors[a];
 if(actor.location!==t.location||annihilatedLocation(s,t.location))return null;
 if(t.kinshipAccess&&prepareKinship(s,t,a)?.reason)return null;
 const descriptor=practice(s,t),mode=modeOverride??(d.potential?'potential':d.insight?'insight-'+descriptor.insight:descriptor?.recovery),apparatus=d.loadKg!==undefined;
 if(apparatus&&d.loadKg>apparatusRating(s,d.item,d.kind,descriptor))return null;
 const v=apparatus?40:value(s,d.item,k,d.kind,mode,descriptor),effect=apparatus?{loadKg:d.loadKg}:{};
 if(v<40||d.potential&&(x.material?.grade<9||x.material?.rarity!=='heavenly'||!x.material?.source||v<600)||Object.values(x.appraisal??{}).some(f=>!actor.knowledge.includes(f))||d.intensive&&!concentrated(x,k,v))return null;
 if(d.kind==='facility'){
  const owner=facilityOwner(x),o=s.organisations?.[owner];
  // Private facilities require personal title or the exact known
  // affiliated institution; merely knowing the owner is insufficient.
  const institution=o&&o.members[a]&&actor.knowledge.includes(o.entryFact??'fact-'+owner)&&((t.affiliation?.id===owner)||(t.kinshipAccess?.family===owner))?owner:a;
  if(!localFacilities(s,a,institution).some(([id])=>id===d.item))return null;
  const integrity=equipmentCondition(s,d.item),wear=s.goods.recipes[x.creationRecord.design].creation.facility.durability?.wear??0;
  if(integrity&&integrity.remaining<wear)return null;
  return {kind:d.kind,item:d.item,owner,value:v,factor:apparatus?1:aidFactor(x,d.kind,v),...effect,...(wear?{wear}:{})};
 }
 if(d.kind==='treasure'&&wearableSlot(x)&&!wornItem(s,a,d.item))return null;
 if(d.kind==='treasure'&&practiceWeapon(x)&&!heldPracticeWeapon(s,a,d.item))return null;
 const family=d.kind==='treasure'&&!wearableSlot(x)&&!practiceWeapon(x)&&t.kinshipAccess?.family,owner=family||a;
 if(family&&(!s.organisations?.[family]?.members[a]||!actor.knowledge.includes(s.organisations[family].entryFact??'fact-'+family)))return null;
 const integrity=ordinaryIntegrity(s,d.item),wear=integrity?(x.functionalProperties?.['durability-wear']??1):0;
 if(integrity&&!integrity.remaining)return null;
 const amount=d.intensive?2:1;
 if(!((s.goods.stocks[owner]?.[d.item]??0)>=amount))return null;
 // Ordinary autonomous practice may not consume protected livelihood stock.
 if(expendable(d.kind)&&actor.agency&&(s.goods.stocks[owner][d.item]-amount)<(actor.agency.livelihood?.stock?.[d.item]??0))return null;
 if(consumable(d.kind)&&(paidSeconds??nativePreparationSeconds(k,descriptor.l,descriptor.p))<craftedDose(s,d.item).seconds)return null;
 return {kind:d.kind,item:d.item,owner,value:v,factor:apparatus?1:aidFactor(x,d.kind,v)*(d.intensive?2:1),...effect,...(wear?{wear}:{}),...(expendable(d.kind)?{amount}:{}),...(consumable(d.kind)?{name:x.name}:{}),...(d.intensive?{intensive:true,difficultyIncrease:8}:{})};
}
// A shared potential group is one existing innate grade. Recompute all
// its native families atomically, preserving their separate focus and
// requiring the same real heavenly specimen to resonate with every path.
// No implicit improvement of professions or unassessed/legacy families.
function potentialChanges(s,a,key,item){
 const entries=s.actors[a].living.development?.potential??[];
 const group=entries.find(g=>g.disciplines.includes(key));
 if(!group)return null;
 const changes=new Map();
 for(const system of group.disciplines){
  if(!own(specs,system)||value(s,item,system,'material','potential')<600)return null;
  const [registry,laws]=specs[system],m=s[registry]?.[a],l=s[laws]?.[m?.law];
  if(!m?.assessed||!l?.groupedAptitude)return null;
  const native=improvePotential[system](s,a,l);
  if(!native?.length)return null;
  for(const change of native){
   const prior=changes.get(change.group);
   if(prior&&(prior.before!==change.before||prior.after!==change.after))return null;
   if(!prior)changes.set(change.group,change);
  }
 }
 return [...changes.values()];
}
export function prepareCultivationAid(s,q,t,plans){
 if(q.intent?.startsWith('cultivate-')){
  const key=q.intent.slice(10),p=t[key],plan=plans[key];
  if(key!=='godhood'&&p&&specs[key]?.[2]?.includes(p.kind)&&plan&&!plan.reason){
   const m=s[specs[key][0]]?.[q.actorId],l=s[specs[key][1]]?.[p.law];
   const field=plan.sustainedGainField??(['transmutation','covenant'].includes(key)?'studyGain':'gain');
   const remaining=plan.sustainedRemaining??plan.preparationRemaining??(key==='mysticism'?l.liturgyRequirements?.[m.proofs.length]-(m.liturgy?.[m.proofs.length]??0):key==='covenant'?l.studyRequirements?.[p.subject]-(m.study[p.subject]??0):undefined);
   trainInherited(s,q.actorId,key,plan,remaining,field);
  }
 }
 if(!t.cultivationAid)return null;
 if(!validCultivationAid(s,t))return {reason:'cultivation-aid'};
 const {key,p,l,breakthrough,recovery,insight:subject}=practice(s,t),m=s[specs[key][0]]?.[q.actorId],plan=plans[key],support=access(s,q.actorId,t,key,undefined,plan?.action?.seconds);
 if(!m||!plan||plan.reason||!support)return {reason:'cultivation-aid'};
 // Native substrate and the supplemental material are distinct portions.
 // Applies to all eligible preparation, heritage, construction and proof
 // actions, including a Genesis organ modification or hereditary imprint.
 if(support.amount&&plan.consume?.item===support.item&&(s.goods.stocks[support.owner]?.[support.item]??0)<plan.consume.amount+support.amount+(s.actors[q.actorId].agency?.livelihood?.stock?.[support.item]??0))return {reason:'cultivation-aid'};
 if(t.cultivationAid.potential){
  // Only an assessed practitioner can attempt this rare irreversible
  // refinement. The actual specimen is spent even if absorption fails.
  if(!m.assessed||plan.action.seconds<60||plan.action.dc<=0)return {reason:'cultivation-aid'};
  const changes=potentialChanges(s,q.actorId,key,support.item);
  if(!changes?.length||!Number.isSafeInteger(plan.action.dc+12))return {reason:'cultivation-aid'};
  plan.action={...plan.action,dc:plan.action.dc+12};
  plan.intensiveCultivation=true;
  const {factor,...paid}=support;
  return {...paid,system:key,mode:'potential',difficultyIncrease:12,hazard:hazards[key],changes};
 }
 if(recovery==='structure'||recovery==='heritage'){
  if(!expendable(support.kind)||support.value<120)return {reason:'cultivation-aid'};
  // The ordinary native planner has already established eligibility,
  // including original reserve, sequence, rank and inherited identity.
  // Exceptional catalysts ease construction stress and its investment;
  // they cannot create extra positions or an unowned constitution.
  const discount=Math.min(60,Math.floor(support.value/40)*10);
  const fields={martial:[['p','vitalCost']],soul:[['p','su']],arcane:[['action','cost']],runic:[['action','cost']],dimensional:[[null,'sru'],[null,'strain']],transmutation:[[null,'gcu'],[null,'strain']],covenant:[[null,'cru'],[null,'strain']],mysticism:[[null,'charge']],godhood:[[null,'deu']]}[key];
  const effects=[];
  for(const [container,field] of fields){
   const base=container?plan[container]?.[field]:plan[field];
   if(!Number.isSafeInteger(base)||base<=0)continue;
   const cost=Number((BigInt(base)*BigInt(100-discount)+99n)/100n);
   // Structural strain may be absorbed entirely when it is one unit.
   const actual=field==='strain'?Math.floor(base*(100-discount)/100):Math.max(1,cost);
   if(actual>=base)continue;
   if(container)plan[container]={...plan[container],[field]:actual};else plan[field]=actual;
   effects.push({field,base,cost:actual});
  }
  // A zero-cost native awakening still has a real resolution hurdle.
  // Catalyst affects that roll only when no native investment is reduced.
  const proofModifier=effects.length?0:Math.min(5,Math.floor(support.value/40));
  if(proofModifier&&(!Number.isSafeInteger(plan.modifier+proofModifier)||plan.action.dc<=0))return {reason:'cultivation-aid'};
  plan.modifier+=proofModifier;
  const {factor,...paid}=support;
  return {...paid,system:key,mode:recovery,...(p.subject!==undefined?{subject:p.subject}:p.group!==undefined?{group:p.group}:{}),...(effects.length?{effects}:{proofModifier})};
 }
 if(recovery==='reconstruction'){
  // A real, already eligible native reconstruction is supported by a
  // compatible regenerative substrate. Do not remove injury gates or
  // replace ordinary Genesis substrate, time, or strain.
  if(!expendable(support.kind))return {reason:'cultivation-aid'};
  const discount=Math.min(50,Math.floor(support.value/40)*10);
  const field={martial:'vitalCost',soul:'su',arcane:'cost',dimensional:'sru',transmutation:'gcu'}[key];
  const container=key==='arcane'?'action':['martial','soul'].includes(key)?'p':null;
  const base=container?plan[container][field]:plan[field];
  if(!Number.isSafeInteger(base)||base<2)return {reason:'cultivation-aid'};
  const cost=Math.max(1,Math.ceil(base*(100-discount)/100));
  if(cost>=base)return {reason:'cultivation-aid'};
  if(container)plan[container]={...plan[container],[field]:cost};else plan[field]=cost;
  const {factor,...paid}=support;
  return {...paid,system:key,mode:recovery,injury:p.subject,resource:{field,base,cost}};
 }
 if(recovery){
  // Each field is still resolved by its native apply function, at normal
  // expenditure and time. Finite sources and existing recovery ceilings
  // cannot be overdrawn; no replenishment of an unopened reserve.
  const factor=1+Math.min(3,Math.floor(support.value/40));
  const fields=key==='dimensional'&&p.kind==='stabilize'
   ?[['relief',m.strain],['repair',l.integrity-m.integrity]]
   :[[plan.sustainedGainField??'gain',key==='godhood'?Math.min(p.amount,plan.sustainedRemaining??0):plan.sustainedRemaining]];
  const effects=[];
  for(const [field,remaining] of fields){
   const base=plan[field];if(!Number.isSafeInteger(base)||base<=0||!Number.isSafeInteger(remaining)||remaining<=base)continue;
   const gain=Number([BigInt(remaining),BigInt(base)*BigInt(factor)].reduce((a,b)=>a<b?a:b));
   if(gain>base)effects.push({field,base,planned:gain});
  }
  if(!effects.length)return {reason:'cultivation-aid'};
  for(const effect of effects)plan[effect.field]=effect.planned;
  delete plan.sustainedRemaining;
  return {...support,system:key,mode:recovery,factor,effects};
 }
 if(breakthrough){
  // The caller has already obtained the normal, payable native proof plan.
  // Certain repeated spatial/Genesis applications are not first breakthroughs.
  if(['dimensional','transmutation','covenant'].includes(key)&&!plan.proof||plan.action.dc<=0||!Number.isSafeInteger(plan.modifier))return {reason:'cultivation-aid'};
  // A recurrent sacred/divine application may have the same native kind
  // as a first proof. The existing rank determines which one is advancing.
  // All patron permissions, owned architecture and resource checks have
  // already passed in the native planner; none is supplied by the aid.
  if(key==='mysticism'&&({commune:0,consecrate:1,benediction:2,'form-vessel':4,manifest:5}[p.kind]!==m.proofs.length))return {reason:'cultivation-aid'};
  if(key==='godhood'&&({'ignite-spark':0,'stabilize-circulation':1,'anchor-existence':3,'manifest-authority':6}[p.kind]!==m.proofs.length))return {reason:'cultivation-aid'};
  const {factor,...paid}=support,proofModifier=Math.min(5,factor-1);
  if(!Number.isSafeInteger(plan.modifier+proofModifier))return {reason:'cultivation-aid'};
  plan.modifier+=proofModifier;
  return {...paid,system:key,mode:'breakthrough',proofModifier};
 }
 const field=plan.sustainedGainField??(['transmutation','covenant'].includes(key)?'studyGain':'gain');
 const remaining=plan.sustainedRemaining??(key==='mysticism'?l.liturgyRequirements?.[m.proofs.length]-(m.liturgy?.[m.proofs.length]??0):key==='godhood'?l.alignmentRequirements?.[m.proofs.length]-(m.alignment?.[m.proofs.length]??0):key==='covenant'?l.studyRequirements?.[p.subject]-(m.study[p.subject]??0):undefined);
 if(!Number.isSafeInteger(remaining)||remaining<=0||!Number.isSafeInteger(plan[field])||plan[field]<=0)return {reason:'cultivation-aid'};
 // Preparation quality never changes native proof or capacity.
 // Preserve environmental suppression and costs; consume the exact portions.
 // Do not expose an intensive session when ordinary absorption would
 // already finish the preparation. The native action owns the roll and
 // its failure effects; both portions are spent even on failure.
 if(t.cultivationAid.insight){
  // A specifically resonant treasure contains a finite insight, not a
  // universal learning multiplier. It adds bounded native preparation.
  if(support.value<120)return {reason:'cultivation-aid'};
  const base=plan[field],material=s.goods.items[support.item].material;
  const steep=key==='martial'?!!l.mc01?.refinementDepthPercent:key==='soul'?!!l.refinementRequirements:['arcane','runic'].includes(key)?!!l.masteryGrowth:key==='dimensional'?l.studyRequirements?.orientation>=43200:key==='transmutation'?l.studyRequirements?.vital>=57600:key==='covenant'?l.studyRequirements?.communication>=28800:key==='mysticism'?l.liturgyRequirements?.[0]>=3600:l.alignmentRequirements?.[0]>=4800;
  // A genuinely source-backed heavenly insight reveals a finite portion
  // of the exact matched native competency. Its relevance survives very
  // large advanced benchmarks, without a universal transferable currency.
  // Ordinary trophies, medicines and old law snapshots keep flat insight.
  const heavenly=steep&&support.kind==='material'&&material?.grade>=9&&material.rarity==='heavenly'&&material.source&&support.value>=600;
  const flat=BigInt(support.value)*10n,relative=heavenly?BigInt(remaining)*BigInt(Math.min(1000,support.value))/10000n:0n;
  const insight=relative>flat?relative:flat;
  const gain=Number([BigInt(remaining),BigInt(base)+insight].reduce((a,b)=>a<b?a:b));
  if(gain<=base)return {reason:'cultivation-aid'};
  plan[field]=gain;delete plan.sustainedRemaining;
  const {factor,...paid}=support;
  return {...paid,system:key,mode:'insight',subject,insightGain:gain-base};
 }
 let protection;
 if(support.intensive){
  if(t.cultivationAid.protection){
   const item=t.cultivationAid.protection,kind=s.goods.items[item].kind;
   const medicine=access(s,q.actorId,{...t,cultivationAid:{kind,item}},key,'protection',plan.action.seconds);
   if(!medicine)return {reason:'cultivation-aid'};
   protection={...(kind==='food'?{kind,name:medicine.name}:{}),item:medicine.item,owner:medicine.owner,amount:1,reduction:Math.min(75,Math.floor(medicine.value/40)*25)};
   plan.cultivationProtection=protection.reduction;
  }
  if(BigInt(plan[field])*BigInt(support.factor/2)>=BigInt(remaining)||!Number.isSafeInteger(plan.action.dc+support.difficultyIncrease))return {reason:'cultivation-aid'};
  plan.action={...plan.action,dc:plan.action.dc+support.difficultyIncrease};
  plan.intensiveCultivation=true;
 }
 const assisted=Number([BigInt(remaining),BigInt(plan[field])*BigInt(support.factor)].reduce((a,b)=>a<b?a:b));
 if(t.cultivationAid.lesson&&assisted<=plan[field])return {reason:'cultivation-aid'};
 plan[field]=assisted;
 if(key!=='godhood')plan.preparationRemaining=remaining;
 // Preserve a native repeatable preparation bound only for ordinary
 // stable aids. Never manufacture a sustained bound for a changing
 // environment, finite lesson, risky absorption, insight or worn facility.
 if(support.intensive||t.cultivationAid.lesson||support.kind==='facility')delete plan.sustainedRemaining;
 return {...support,system:key,...(support.intensive?{hazard:hazards[key]}:{}),...(protection?{protection}:{})};
}
export function applyCultivationAid(s,p,success=false){
 if(!p)return null;
 if(p.amount)applyRecipeBatch(s,p.owner,{success:{[p.item]:-p.amount}},true);
 if(p.protection)applyRecipeBatch(s,p.protection.owner,{success:{[p.protection.item]:-p.protection.amount}},true);
 const condition=p.wear?spendEquipmentWear(s,p):null;
 if(p.mode==='potential'){
  if(success){
   const entries=s.actors[p.owner].living.development.potential;
   for(const change of p.changes){
    const g=entries.find(x=>x.group===change.group);
    if(!g||g.profile!==change.before)throw Error('stale aptitude improvement');
    g.profile=change.after;
   }
  }
  const {changes,...receipt}=p;
  return {...receipt,improved:success,...(success?{changes}:{})};
 }
 return {...p,...(condition?{condition}:{})};
}
// Only authored or already derived local exercises are cloned, with all their
// institutional or household restrictions intact. A consumed or transferred
// item makes a previously registered assisted option unusable.
export function cultivationAidCandidates(s,a,contextual=[],lessons=[]){
 const actor=s.actors[a];if(!actor||!s.goods)return [];
 const stock=Object.entries(s.goods.stocks[a]??{}).filter(([id,n])=>n>0&&hasCultivationProperty(s.goods.items[id])).map(([id])=>id);
 const doses=kind=>stock.filter(id=>s.goods.items[id].kind===kind&&craftedDose(s,id));
 const food=doses('food'),medicine=doses('medicine');
 // Membership matters only for a real local facility or a family
 // exercise. Check title and access in the original owner order.
 const facilities=[],household=[];
 const installed=facilitiesAt(s,actor.location).some(([,item])=>hasCultivationProperty(item));
 const kin=targetsAt(s,actor.location,'kinshipAccess').length||contextual.some(t=>t.kinshipAccess);
 if(installed||kin){
  const groups=Object.keys(s.organisations??{}).filter(id=>s.organisations[id].members[a]);
  if(installed)for(const owner of [a,...groups])for(const [id,item] of localFacilities(s,a,owner))
   if(!facilities.includes(id)&&hasCultivationProperty(item))facilities.push(id);
  if(kin)for(const id of groups)if(s.families?.[id]&&!prepareKinship(s,{kinshipAccess:{family:id}},a)?.reason&&Object.keys(s.goods.stocks[id]??{}).some(k=>hasCultivationProperty(s.goods.items[k])))household.push(id);
 }
 if(!stock.some(id=>['material','medicine','food','tool'].includes(s.goods.items[id]?.kind)||!!wearableSlot(s.goods.items[id])||practiceWeapon(s.goods.items[id]))&&!facilities.length&&!household.length)return [];
 const result=[];
 for(const t of [...targetsAt(s,actor.location).map(([,t])=>t),...contextual]){
  if(t.location!==actor.location||t.cultivationAid||!Object.keys(t).every(k=>['location','progress','affiliation','kinshipAccess','sponsorshipAccess',...Object.keys(specs)].includes(k)))continue;
  const d=practice(s,t);if(!d||s[specs[d.key][0]]?.[a]?.law!==d.p.law)continue;
  const family=t.kinshipAccess?.family,items=family&&household.includes(family)?[...new Set([...Object.keys(s.goods.stocks[family]??{}),...stock.filter(id=>wearableSlot(s.goods.items[id])||practiceWeapon(s.goods.items[id]))])]:stock;
  for(const [kind,ids] of [['material',stock],['medicine',medicine],['food',food],['facility',facilities],['treasure',items]]){
   if(['facility','treasure'].includes(kind)&&d.key==='martial'&&d.p.kind==='condition')for(const item of ids){
    const rating=apparatusRating(s,item,kind,d),cap=Math.floor(embodiedCapability(s,a).loadKg??50);if(!rating||!cap)continue;
    const settings=new Set([Math.min(rating,Math.max(1,Math.floor(cap/10))),Math.min(rating,Math.max(1,Math.floor(cap/4))),Math.min(rating,Math.max(1,Math.floor(cap/2)))]);
    for(const loadKg of settings){const target={...structuredClone(t),progress:0,cultivationAid:{kind,item,loadKg}};if(access(s,a,target,d.key))result.push({key:d.key,target});}
   }
   // A player may save a better dose for later. Autonomous practice
   // and durable equipment keep the existing strongest-choice policy.
   const eligible=(mode,flags={})=>{
    const sorted=ids.map(item=>({item,value:value(s,item,d.key,kind,mode,d)}))
     .filter(x=>x.value>=(flags.insight?120:40)).sort((x,y)=>y.value-x.value||x.item.localeCompare(y.item));
    const usable=({item})=>access(s,a,{...t,cultivationAid:{kind,item,...flags}},d.key);
    if(consumable(kind)&&!actor.agency)return sorted.filter(usable);
    const best=sorted.find(usable);
    return best?[best]:[];
   };
   for(const {item} of eligible(d.recovery)){
    const target={...structuredClone(t),progress:0,cultivationAid:{kind,item}};
    result.push({key:d.key,target});
    // Only a genuine active accepted lesson on this registered exercise.
    if(!d.breakthrough&&!d.recovery)for(const lesson of lessons.filter(x=>x.native&&x.student===a&&x.status==='active'&&s.targets[x.target]===t)){
     result.push({key:d.key,target:{...target,cultivationAid:{...target.cultivationAid,lesson:lesson.id}}});
    }
   }
   if(kind==='material'&&!actor.agency&&!d.breakthrough&&!d.recovery&&nativePreparationSeconds(d.key,d.l,d.p)>=60&&s[specs[d.key][0]][a].assessed){
    for(const item of ids.filter(item=>value(s,item,d.key,kind,'potential')>=600&&access(s,a,{...t,cultivationAid:{kind,item,potential:true}},d.key)&&potentialChanges(s,a,d.key,item)))result.push({key:d.key,target:{...structuredClone(t),progress:0,cultivationAid:{kind,item,potential:true}}});
   }
   if(d.insight&&expendable(kind)){
    for(const {item} of eligible('insight-'+d.insight,{insight:true}))
     result.push({key:d.key,target:{...structuredClone(t),progress:0,cultivationAid:{kind,item,insight:true}}});
   }
   // Autonomous actors do not silently choose a risky alternative to their
   // existing ordinary practice. Explicit authored goals still use the planner.
   if(kind==='material'&&!actor.agency&&!d.breakthrough&&!d.recovery){
    const intensive=ids.map(item=>({item,kind,intensive:true,value:value(s,item,d.key,kind)})).filter(x=>x.value>=160).sort((x,y)=>y.value-x.value||x.item.localeCompare(y.item)).find(x=>access(s,a,{...t,cultivationAid:{item:x.item,kind,intensive:true}},d.key));
    if(intensive){
     const base={kind,item:intensive.item,intensive:true};
     result.push({key:d.key,target:{...structuredClone(t),progress:0,cultivationAid:base}});
     const guards=[...medicine,...food]
      .map(item=>({item,kind:s.goods.items[item].kind,value:value(s,item,d.key,s.goods.items[item].kind,'protection')}))
      .filter(x=>x.value>=40).sort((x,y)=>y.value-x.value||x.item.localeCompare(y.item))
      .filter(({item,kind})=>access(s,a,{...t,cultivationAid:{kind,item}},d.key,'protection'));
     for(const guard of guards)result.push({key:d.key,target:{...structuredClone(t),progress:0,cultivationAid:{...base,protection:guard.item}}});
    }
   }
  }
 }
 return result;
}
// Opening stock and recipes use the same finite market/creation laws as
// every other object. These are material properties, not new resources.
const material=(origin,form,properties,grade=3)=>({grade,rarity:grade>3?'rare':'uncommon',purity:90,condition:100,origin,form,unit:'piece',properties,traits:['cultivation-assist']});
export function cultivationGoods(){
 const items={
  'verdan-root':{name:'Verdan marrow root',kind:'material',material:material('Silvergrove','herb',{'cultivation-martial':90,'cultivation-transmutation':100,'native-recovery-martial':100,'native-stabilization-transmutation':100,medicine:120})},
  'lucent-quartz':{name:'Lucent resonance quartz',kind:'material',material:material('Luminspire','crystal',{'cultivation-arcane':120,'cultivation-runic':100,'cultivation-soul':80,'cultivation-dimensional':70,'native-recovery-arcane':100,'native-recovery-dimensional':80,'native-stabilization-arcane':80,hardness:160})},
  'votive-amber':{name:'Votive amber',kind:'material',material:material('Highmere','resin',{'cultivation-covenant':100,'cultivation-mysticism':90,'cultivation-godhood':70,'native-recovery-covenant':90,'native-recovery-mysticism':90})},
  'verdan-cultivation-tonic':{name:'Prepared Verdan cultivation tonic',kind:'medicine'},
  'lucent-practice-chamber':{name:'Lucent practice chamber',kind:'facility'},
  'verdan-conditioning-pavilion':{name:'Verdan conditioning pavilion',kind:'facility'},
  'votive-contemplation-sanctum':{name:'Votive contemplation sanctum',kind:'facility'}
 };
 for(const k of ['martial','soul','arcane','runic'])items['ancestral-'+k+'-focus']={name:'Ancestral '+k+' cultivation focus',kind:'tool',material:material('Ancestral household treasury','heirloom',{[property(k)]:180},6)};
 return items;
}
