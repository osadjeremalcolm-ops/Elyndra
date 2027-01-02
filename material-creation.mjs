import {huntEquipmentDesign} from './hunt-crafting.mjs';
import {earlierWork} from './architecture.mjs';
import {creationGradeNames,finishedGradeView,knownAppraisals} from './creation-grades.mjs';
import {workAssessment} from './authored-methods.mjs';
import {createHash} from 'node:crypto';
import {facilityOwner} from './facility-title.mjs';
import {advanceMastery,professionalApproach,creationSpecialisation,validCreationSpecialisation,validRecognition,meetsRecognition,professionalPrecision,validLanguageRequirement,languageReady} from './professions.mjs';
import {validConvergence,nativeCreationReady,contributorMatches,creationContributors,validContributorRecord,validNativeWorkRecord} from './creation-convergence.mjs';
import {validDistinction} from './artisan-distinction.mjs';
import {validEquipmentDesign,equipmentCondition} from './crafted-equipment.mjs';
import {writingCapability} from './contextual-checks.mjs';
import {effectiveItemFunction,itemFunctionValue,isAidProperty,ratedOutput} from './item-functions.mjs';
// Sparse material properties and component-driven personal creations.
// The goods ledger remains the sole owner of physical items.
const own=(o,k)=>!!o&&Object.hasOwn(o,k);
const rec=x=>x!==null&&typeof x==='object'&&!Array.isArray(x);
const id=x=>typeof x==='string'&&/^[a-zA-Z0-9_-]{1,80}$/.test(x)&&!['__proto__','constructor','prototype'].includes(x);
const int=(v,min=0,max=Number.MAX_SAFE_INTEGER)=>Number.isSafeInteger(v)&&v>=min&&v<=max;
const only=(x,keys)=>rec(x)&&Object.keys(x).every(k=>keys.includes(k));
const label=x=>typeof x==='string'&&x.trim().length>0;
const properties=x=>rec(x)&&Object.entries(x).every(([k,v])=>id(k)&&int(v));
export function validateMaterial(s,item){
 const m=item.material;
 if(m===undefined)return;
 if(!only(m,['grade','rarity','purity','condition','origin','properties','traits','form','unit','category','source','unitMass'])||m.category!==undefined&&!id(m.category)||m.source!==undefined&&(!id(m.source)||!own(s.world?.entities,m.source)||!own(s.world?.entities,m.origin)||item.creationRecord!==undefined)||!int(m.grade,1)||!label(m.rarity)||!int(m.purity,1,100)||!int(m.condition,1,100)||!label(m.origin)||!label(m.form)||m.unit!==undefined&&!id(m.unit)||m.unitMass!==undefined&&(!id(m.unit)||!int(m.unitMass,1))||!properties(m.properties)||!Array.isArray(m.traits)||!m.traits.every(label)||new Set(m.traits).size!==m.traits.length)throw Error('invalid material profile');
}
// An explicit unit defines a property-only slot independently of any item
// identity. Legacy exemplar slots keep their existing meaning.
const componentSlot=(r,slot)=>r.creation?.alternatives?.[slot]?.component===true;
const abstractSlot=(r,slot)=>own(r.creation?.alternatives?.[slot],'unit')||componentSlot(r,slot);
export function validRecipeInputs(s,r){
 return rec(r.inputs)&&Object.keys(r.inputs).length>0&&Object.entries(r.inputs).every(([slot,n])=>id(slot)&&int(n,1)&&(abstractSlot(r,slot)||own(s.goods.items,slot)));
}
function sourceProperty(s,r,slot,prop){
 return abstractSlot(r,slot)?own(r.creation.alternatives[slot].properties,prop):own(s.goods.items[slot]?.material?.properties,prop);
}
function compatibleMaterial(s,r,slot,key){
 if(!own(s.goods.items,key))return false;
 const exemplar=s.goods.items[slot],item=s.goods.items[key],m=item.material,rule=r.creation.alternatives?.[slot],process=r.creation.process;
 // Measured batches require explicit physical mass for every actual lot.
 // A legacy common-unit process must never silently discard such a measure.
 if(process&&(process.measured===true?!int(m?.unitMass,1):m?.unitMass!==undefined))return false;
 if(!rule)return slot===key;
 // A finished subassembly is a unique portable creation, not a mass lot.
 // Only realised workmanship properties are carried into assembly.
 if(componentSlot(r,slot)){
  const x=item.creationRecord;
  return !process&&item.kind==='component'&&!!x&&!x.facility&&!x.residue&&!m&&x.quantity===undefined&&(rule.minimumGrade===undefined||x.grade>=rule.minimumGrade)&&Object.entries(rule.properties??{}).every(([p,n])=>own(x.properties,p)&&x.properties[p]>=n)&&Object.entries(r.creation.properties??{}).every(([p,slots])=>!slots.includes(slot)||own(x.properties,p));
 }
 return !!m&&item.kind==='material'&&m.unit===(abstractSlot(r,slot)?rule.unit:exemplar?.material?.unit)&&(rule.category===undefined||m.category===rule.category)&&(rule.form===undefined||m.form===rule.form)&&(rule.minimumGrade===undefined||m.grade>=rule.minimumGrade)&&(rule.minimumPurity===undefined||m.purity>=rule.minimumPurity)&&(rule.minimumCondition===undefined||m.condition>=rule.minimumCondition)&&(rule.traits??[]).every(t=>m.traits.includes(t))&&Object.entries(rule.properties??{}).every(([p,n])=>own(m.properties,p)&&m.properties[p]>=n)&&Object.entries(r.creation.properties??{}).every(([p,slots])=>!slots.includes(slot)||own(m.properties,p));
}
function validAlternatives(s,r){
 const choices=r.creation.alternatives;
 return choices===undefined||rec(choices)&&Object.keys(choices).length>0&&Object.keys(choices).length<=32&&Object.entries(choices).every(([slot,v])=>own(r.inputs,slot)&&(componentSlot(r,slot)?!r.creation.process&&r.inputs[slot]===1&&only(v,['component','minimumGrade','properties'])&&(v.minimumGrade===undefined||int(v.minimumGrade,1))&&properties(v.properties)&&Object.keys(v.properties).length>0:only(v,['unit','form','category','minimumGrade','minimumPurity','minimumCondition','traits','properties'])&&(abstractSlot(r,slot)?id(v.unit):!!s.goods.items[slot]?.material&&s.goods.items[slot].kind==='material')&&(v.category===undefined||id(v.category))&&(v.form===undefined||label(v.form))&&(v.minimumGrade===undefined||int(v.minimumGrade,1))&&(v.minimumPurity===undefined||int(v.minimumPurity,1,100))&&(v.minimumCondition===undefined||int(v.minimumCondition,1,100))&&(v.traits===undefined||Array.isArray(v.traits)&&v.traits.every(label)&&new Set(v.traits).size===v.traits.length)&&(v.properties===undefined||properties(v.properties))&&(abstractSlot(r,slot)||compatibleMaterial(s,r,slot,slot))));
}
// Only the selected slot identities are variable, not quantity, design, tools
// or outputs. Aggregate same-lot allocations before any stock check.
export function resolveCreationMaterials(s,r,selection={}){
 if(!rec(selection)||Object.keys(selection).some(k=>!own(r.creation?.alternatives,k)||!id(selection[k])))return null;
 if(!r.creation)return Object.keys(selection).length?null:{recipe:r,selection:{}};
 const actual={},inputs={},chosen={};
 for(const [slot,n] of Object.entries(r.inputs)){
  if(abstractSlot(r,slot)&&!own(selection,slot))return null;
  const key=selection[slot]??slot;
  if(!compatibleMaterial(s,r,slot,key))return null;
  if(abstractSlot(r,slot)||key!==slot)chosen[slot]=key;
  actual[slot]=key;
  const total=(inputs[key]??0)+n;if(!int(total,1))return null;inputs[key]=total;
 }
 const d={...r.creation};
 if(d.mechanism){
  const stages=d.mechanism.stages.map(stage=>stage.map(k=>actual[k]));
  const parts=stages.flat();
  if(new Set(parts).size!==parts.length||parts.some(k=>inputs[k]!==1))return null;
  d.mechanism={...d.mechanism,stages};
 }
 if(d.properties)d.properties=Object.fromEntries(Object.entries(d.properties).map(([p,slots])=>[p,[...new Set(slots.map(k=>actual[k]))]]));
 return {recipe:{...r,inputs,creation:d},selection:chosen};
}
// Independent workers select a compatible owned lot. Reserve fixed inputs
// and named retained tools first; prefer the authored exemplar, then stable IDs.
export function chooseNpcCreationMaterials(s,r,stockOwner,a=stockOwner,{reserve={},supplies=[],fixed={}}={}){
 if(!rec(fixed)||Object.entries(fixed).some(([slot,key])=>!own(r.creation?.alternatives,slot)||!id(key)))return null;
 if(!r.creation?.alternatives)return {};
 const stock=s.goods.stocks[stockOwner],remaining={...stock},chosen={};
 for(const k of new Set([...Object.keys(r.tools),...Object.keys(reserve)]))remaining[k]=(remaining[k]??0)-Math.max(r.tools[k]??0,reserve[k]??0);
 for(const [k,n] of Object.entries(r.inputs))if(!own(r.creation.alternatives,k))remaining[k]=(remaining[k]??0)-n;
 // Resolve restrictive slots first, so an available specialised lot is
 // not consumed by a flexible slot merely because of authoring order.
 // Prefer owned stock over prospective suppliers; keep deterministic ties.
 const slots=Object.entries(r.inputs).filter(([slot])=>own(r.creation.alternatives,slot)).map(([slot,n])=>{
  const fits=k=>(!own(fixed,slot)||fixed[slot]===k)&&compatibleMaterial(s,r,slot,k)&&contributorMatches(s,r.creation,slot,k,a)&&(!abstractSlot(r,slot)&&k===slot||Object.values(s.goods.items[k].appraisal??{}).every(f=>s.actors[a].knowledge.includes(f)));
  const keys=[slot,...Object.keys(stock).filter(k=>k!==slot).sort()].filter(fits);
  const offered=[slot,...supplies.filter(k=>k!==slot).sort()].filter(k=>supplies.includes(k)&&fits(k));
  return {slot,n,keys,offered};
 });
 // A greedy assignment can strand a later slot even when the whole
 // design is affordable. Search alternate whole-lot assignments before
 // considering procurement. Keep a bounded deterministic search; no stock
 // is changed until the authoritative craft transaction commits.
 let visited=0;
 function allocate(pending,allowSupply){
  if(!pending.length)return true;
  if(++visited>20000)return false;
  const available=x=>x.keys.filter(k=>(remaining[k]??0)>=x.n);
  const ranked=pending.map(x=>({x,keys:available(x)})).sort((a,b)=>
   (allowSupply?(a.keys.length||Infinity)-(b.keys.length||Infinity):a.keys.length-b.keys.length)||b.x.n-a.x.n);
  const {x,keys}=ranked[0],{slot,n,offered}=x;
  const rest=pending.filter(v=>v!==x);
  const candidates=allowSupply?[...keys,...offered.filter(k=>!keys.includes(k))]:keys;
  for(const key of candidates){
   const prior=remaining[key]??0;
   remaining[key]=prior-n;
   if(abstractSlot(r,slot)||key!==slot)chosen[slot]=key;
   if(allocate(rest,allowSupply))return true;
   remaining[key]=prior;delete chosen[slot];
   if(visited>20000)break;
  }
  return false;
 }
 if(!allocate(slots,false)){
  if(!supplies.length)return null;
  visited=0;
  if(!allocate(slots,true))return null;
 }
 return chosen;
}
export {creationGradeNames};
export function creationGradeName(s,record,actor=record.maker){
 return finishedGradeView(s,record,knownAppraisals(s,actor)).gradeName;
}
export {isAidProperty};
// Sections organise already known passages. Their headings are authorial,
// not facts, discoveries or proof. Keep the underlying fact kinds intact.
export function manuscriptSections(sections,validReference=id){
 if(!Array.isArray(sections)||!sections.length||sections.length>32)return null;
 const refs=[];
 for(const [i,x] of sections.entries()){
  if(!only(x,['kind','title','facts','buildsOn'])||own(x,'buildsOn')&&
     (!Array.isArray(x.buildsOn)||!x.buildsOn.length||new Set(x.buildsOn).size!==x.buildsOn.length||!x.buildsOn.every(n=>int(n,1,i)))||!['instruction','observation','experiment','hypothesis','question','record'].includes(x.kind)||
     !label(x.title)||x.title.length>80||!Array.isArray(x.facts)||!x.facts.length||x.facts.length>32||!x.facts.every(validReference))return null;
  refs.push(...x.facts);
 }
 return refs.length<=32&&new Set(refs).size===refs.length?refs:null;
}
// A rated blank folio includes its writing materials. Longer passages take
// more leaves, writing time and study time. No prior manuscript is consumed.
export function writingCapacity(s,a,stationery){
 const item=s.goods?.items?.[stationery];
 if(item?.kind!=='material'||Object.values(item.appraisal??{}).some(k=>!s.actors[a].knowledge.includes(k)))return 0;
 return itemFunctionValue(item,'writing-capacity',stationery);
}
// A synopsis occupies the same leaves as its represented section. An
// ordinary passage still uses its actual length. Reuse both measures in
// study, design, supplies and revalidation of a completed personal copy.
export function manuscriptLayout(s,facts,excerpts={}){
 let leaves=0;
 for(const id of facts){
  const f=s.world?.facts?.[id]??excerpts[id];
  if(!f?.text)return null;
  leaves+=f.passage?.leaves??Math.ceil(f.text.length/800);
 }
 return {leaves,seconds:leaves*300,study:leaves*60};
}
export function personalCopy(s,stationery,facts,excerpts={}){
 const item=s.goods?.items?.[stationery];
 if(item?.kind!=='material')return null;
 const capacity=itemFunctionValue(item,'writing-capacity',stationery);
 const layout=capacity&&manuscriptLayout(s,facts,excerpts);
 return layout?{...layout,bundles:Math.ceil(layout.leaves/capacity)}:null;
}
function validateHandCopy(s,r){
 const d=r.creation,b=d.manuscript,key=b.stationery;
 if(!id(key)||!only(d,['manuscript','skills','properties','knowledge','challenge'])||
   !Array.isArray(d.skills)||d.skills.length!==1||d.skills[0]!=='writing'||d.challenge!==1||
   !only(d.properties,[])||!b.review&&b.subjectGrade!==1||!Array.isArray(b.facts)||!b.sections||
   Object.keys(r.inputs).length!==1||!own(r.inputs,key)||Object.keys(r.tools).length||Object.keys(r.failure).length)
   throw Error('invalid personal manuscript');
 const copy=personalCopy(s,key,b.facts);
 if(!copy||r.inputs[key]!==copy.bundles||b.seconds!==copy.study)throw Error('invalid manuscript supplies');
}
// Parallel devices contribute the same measured output. Connected
// stages share a through-rate limited by the weakest stage. Assemblies
// use realised individual components rather than template ratings.
export function validMechanism(x){
 if(!only(x,['property','stages'])||!id(x.property)||x.property==='service-life'||
    !Array.isArray(x.stages)||!x.stages.length||x.stages.length>8||
    !x.stages.every(stage=>Array.isArray(stage)&&stage.length&&stage.length<=8&&stage.every(id)))return false;
 const slots=x.stages.flat();
 return slots.length>=2&&slots.length<=16&&new Set(slots).size===slots.length;
}
function measuredOutput(s,property){
 return Object.values(s.goods.recipes).some(r=>own(r.creation?.capabilities,property));
}
export function assembleMechanism(s,recipe,kind,m){
 if(!validMechanism(m)||!['tool','component'].includes(kind)||!measuredOutput(s,m.property))return false;
 const d=recipe.creation,slots=m.stages.flat(),keys=[m.property,'service-life'];
 if(d.mechanism){
  const before=d.mechanism;
  if(before.property!==m.property||JSON.stringify(before.stages.flat().sort())!==JSON.stringify([...slots].sort())||
     JSON.stringify(before.stages.map(x=>[...x].sort()))===JSON.stringify(m.stages.map(x=>[...x].sort())))return false;
 }else if(slots.some(k=>own(recipe.inputs,k)||own(recipe.tools,k))||keys.some(k=>own(d.properties,k)))return false;
 d.alternatives??={};
 if(!d.mechanism)for(const slot of slots){
  recipe.inputs[slot]=1;
  d.alternatives[slot]={component:true,properties:{[m.property]:1,'service-life':1}};
 }
 for(const key of keys)d.properties[key]=[...slots];
 d.mechanism=structuredClone(m);
 return true;
}
function validateMechanism(s,r,kind){
 const d=r.creation,m=d.mechanism;
 if(!validMechanism(m)||!['tool','component'].includes(kind)||d.process||!measuredOutput(s,m.property))
  throw Error('invalid mechanism');
 const parts=m.stages.flat();
 for(const p of [m.property,'service-life']){
  if(JSON.stringify(d.properties[p])!==JSON.stringify(parts)||parts.some(k=>!componentSlot(r,k)||
     r.inputs[k]!==1||!(r.creation.alternatives[k].properties?.[p]>=1)))throw Error('invalid mechanism parts');
 }
}
function stageRatings(s,stages,property){
 const rates=stages.map(parts=>parts.reduce((sum,k)=>sum+BigInt(s.goods.items[k].creationRecord.properties[property]),0n));
 return {rates,capacity:rates.reduce((x,y)=>x<y?x:y)};
}
function mechanismCapacity(s,m){
 return stageRatings(s,m.stages,m.property).capacity;
}
export function mechanismView(s,r,selection){
 const d=r.creation,m=d.mechanism;
 if(!m)return;
 const stages=m.stages.map(stage=>stage.map(k=>selection[k]));
 const {rates,capacity}=stageRatings(s,stages,m.property);
 return {property:m.property,stages:stages.map((parts,i)=>({parts,capacity:String(rates[i]),limiting:rates[i]===capacity})),capacity:String(capacity)};
}
// A named technique controls one property already present in this design.
// The native application, if any, must be part of this same paid attempt.
function validMethods(d,profession){
 const seen=new Set(),skills=new Set(),paid=new Set();
 return Array.isArray(d.methods)&&d.methods.length>0&&d.methods.every(m=>{
  if(!only(m,['skill','property','minimum','native'])||!id(m.skill)||!d.skills.includes(m.skill)||
     !id(m.property)||seen.has(m.property)||skills.has(m.skill)||own(m,'minimum')&&!int(m.minimum,10,100))return false;
  const method=profession?.techniques?.[m.skill],t=d.process?.treatment,n=m.native;
  if(!method?.foundations||!Object.keys(method.foundations).some(k=>d.skills.includes(k)))return false;
  if(d.process?(!t||t.property!==m.property||!n):!own(d.properties,m.property))return false;
  if(n!==undefined){
   const matches=x=>x.system===n.system&&x.subject===n.subject&&x.application===n.application;
   if(!only(n,['system','subject','application'])||!id(n.application)||n.system==='godhood'||
      paid.has(n.system)||!d.native?.some(matches)||t&&!matches(t))return false;
   paid.add(n.system);
  }
  skills.add(m.skill);seen.add(m.property);
  return true;
 });
}
// This is a read-only description of the work for NPC study decisions.
// Material access, institutional permission and native use stay in the planner.
export function creationProfessionalRequirements(s,d,recipe){
 if(!d||d.manuscript?.stationery||!own(s.economy?.professions,d.profession))return null;
 const specialisation=recipe===undefined?d.specialisation:creationSpecialisation(s,recipe)??d.specialisation;
 return {kind:'work',profession:d.profession,requiresSkills:[...d.skills],requiresQualifications:[],
  minimumMastery:Object.fromEntries((d.methods??[]).map(m=>[m.skill,m.minimum??10])),
  ...(d.recognition?{recognition:d.recognition}:{}),...(specialisation?{specialisation}:{}),
  ...(d.knowledge?{requiresKnowledge:d.knowledge}:{})};
}
function creationMethods(d,profession,career){
 return d.methods.map(({skill,property,native})=>({skill,name:profession.techniques[skill].name,property,
  mastery:career.mastery?.[skill]??10,...(native?{native:{...native}}:{})}));
}
// Recover a share of the loss to workmanship using mastery at the bench.
// The ceiling is the actual limiting material/component or the paid
// treatment target. The method never changes mass, purity or overall grade.
function realiseMethods(s,r,properties,methods){
 const treatment=r.creation.process?.treatment,limits=treatment?null:derivedProperties(s,r,100);
 return methods.map(m=>{
  const before=properties[m.property],limit=treatment?.target??limits[m.property];
  const after=before+Number(BigInt(Math.max(0,limit-before))*BigInt(m.mastery)/100n);
  properties[m.property]=after;
  return {...m,before,after};
 });
}
function validMethodRecord(s,k,x,r){
 const d=r.creation;
 if(!d.methods||x.residue)return !own(x,'methods')&&!own(x,'methodReceipt');
 if(!Array.isArray(x.methods)||x.methods.length!==d.methods.length||!id(x.methodReceipt))return false;
 const result=s.history?.[x.methodReceipt]?.result,inventory=result?.inventory,c=inventory?.creation;
 if(!result?.success||result.status!=='committed'||result.revision!==x.revision||c?.maker!==x.maker||
    c.item!==k||c.design!==x.design||c.quality!==x.quality||c.methodReceipt!==x.methodReceipt||
    JSON.stringify(c.methods)!==JSON.stringify(x.methods))return false;
 const profession=s.economy.professions[d.profession];
 return d.methods.every(({skill,property,native,minimum},i)=>{
  const m=x.methods[i],growth=inventory.mastery?.[skill];
  return only(m,['skill','name','property','native','mastery','before','after'])&&m.skill===skill&&m.property===property&&
   m.name===profession.techniques[skill].name&&int(m.mastery,minimum??10,100)&&(!growth||growth.before===m.mastery)&&
   JSON.stringify(m.native)===JSON.stringify(native)&&int(m.before)&&int(m.after,m.before)&&x.properties[property]===m.after;
 });
}
// A maker may favour one useful property at the expense of another.
// The inspiration stays in the maker's known sources. Merely holding
// the finished object never teaches its story, its recipe or its magic.
const capability=k=>id(k)&&!k.startsWith('wear-slot-')&&
 !['mass-kg','storage-carried-content-percent','consume-seconds','durability-wear','inscription-layers'].includes(k);
export function validEmphasis(x){
 return only(x,['source','favor','sacrifice'])&&id(x.source)&&capability(x.favor)&&
  capability(x.sacrifice)&&x.favor!==x.sacrifice;
}
function validEmphasisDesign(s,d){
 const x=d.emphasis;
 return validEmphasis(x)&&!d.process&&!d.manuscript?.stationery&&
  d.knowledge?.includes(x.source)&&s.world?.facts[x.source]?.kind==='fact'&&
  (d.methods===undefined||Array.isArray(d.methods))&&
  [x.favor,x.sacrifice].every(k=>own(d.properties,k)&&!d.methods?.some(m=>m?.property===k));
}
export function validateCreation(s,r){
 const d=r.creation;if(d===undefined)return;
 const personal=d?.manuscript?.stationery!==undefined;
 if(personal)validateHandCopy(s,r);
 const profession=s.economy?.professions[d?.profession],out=Object.entries(r.outputs),process=d?.process;
 if(!only(d,['profession','skills','properties','knowledge','challenge','process','insight','capabilities','specialisation','alternatives','equipment','medicine','serving','mechanism','native','methods','contributors','distinction','recognition','manuscript','facility','gradeCeiling','emphasis'])||!personal&&(!profession||!Array.isArray(d.skills)||!d.skills.length||new Set(d.skills).size!==d.skills.length||!d.skills.every(k=>profession.skills.includes(k)))||!int(d.challenge,1,100)||d.knowledge!==undefined&&(!Array.isArray(d.knowledge)||!d.knowledge.every(k=>id(k)&&own(s.world?.facts,k)))||d.capabilities!==undefined&&(!properties(d.capabilities)||Object.values(d.capabilities).some(v=>v<1))||d.insight!==undefined&&(!label(d.insight)||s.world?.facts[d.insight]?.discovery!=='resolved'||s.world.facts[d.insight].kind!=='fact')||out.length!==1||(!process&&(!rec(d.properties)||!d.manuscript&&!Object.keys(d.properties).length||out[0][1]!==1))||s.goods.items[out[0][0]].creationRecord||Object.keys(r.failure).some(k=>s.goods.items[k].creationRecord))throw Error('invalid creation design');
 if(own(d,'emphasis')&&!validEmphasisDesign(s,d))throw Error('invalid craft emphasis');
 if(d.mechanism!==undefined)validateMechanism(s,r,s.goods.items[out[0][0]].kind);
 if(d.gradeCeiling!==undefined&&!creationGradeNames.includes(d.gradeCeiling))throw Error('invalid creation grade classification');
 if(d.facility!==undefined){
  const x=d.facility,kind=s.goods.items[out[0][0]].kind;
  if(own(x,'architecture')){
   const plan=x.architecture,key=s.architecture?.[plan?.site]?.rooms?.[plan?.room];
   if(!key||s.goods.recipes[key]!==r)throw Error('uncommissioned building plan');
  }
  if(x?.production!==undefined&&(!only(x.production,['property','divisor'])||!own(d.properties,x.production.property)||!int(x.production.divisor,1)||!x.durability))throw Error('invalid facility production design');
  if(process||d.manuscript||d.equipment||d.medicine||!['building','facility','structure','infrastructure'].includes(kind)||!only(x,['access','durability','production','architecture'])||!['private','public'].includes(x.access)||x.durability!==undefined&&(!only(x.durability,['property','divisor','wear'])||!own(d.properties,x.durability.property)||!int(x.durability.divisor,1)||!int(x.durability.wear,1)))throw Error('invalid fixed facility design');
 }
 if(d.manuscript!==undefined){
  const b=d.manuscript,kind=s.goods.items[out[0][0]].kind;
  // Content is existing world knowledge, not a player-supplied truth or a
  // grant of native mastery. The subject grade is authored independently
  // of the physical substrate; workmanship limits the realised grade.
  const facts=x=>Array.isArray(x)&&x.length<=32&&new Set(x).size===x.length&&x.every(k=>own(s.world?.facts,k));
  if(process||d.equipment||d.medicine||!['book','manuscript','manual'].includes(kind)||!only(b,['facts','requiresKnowledge','subjectGrade','seconds','language','sections','stationery','parent','edition','review'])||b.language!==undefined&&!validLanguageRequirement(s,b.language)||!facts(b.facts)||!b.facts.length||!facts(b.requiresKnowledge)||b.facts.some(k=>b.requiresKnowledge.includes(k))||!int(b.subjectGrade,1)||!int(b.seconds,1,86400))throw Error('invalid manuscript design');
  if(b.sections!==undefined&&JSON.stringify(manuscriptSections(b.sections))!==JSON.stringify(b.facts))throw Error('invalid manuscript sections');
  if(b.review!==undefined){
   const v=b.review,work=s.world.entities[out[0][0]];
   if(!b.sections||!only(v,['author','revision','sources'])||own(v,'sources')&&(!rec(v.sources)||!Object.keys(v.sources).length)||!own(s.actors,v.author)||!int(v.revision,0,s.revision)||
      work?.revision!==v.revision||!work.links.some(x=>x.kind==='actor'&&x.id===v.author)||
      b.facts.some(key=>s.world.facts[key].revision>v.revision))throw Error('invalid manuscript review');
   const assessed=workAssessment(s,b).subjectGrade;
   if(b.stationery?b.subjectGrade!==assessed:b.subjectGrade<assessed)throw Error('invalid manuscript subject grade');
  }
  if(b.parent!==undefined){
   const prior=s.goods.recipes[b.parent]?.creation?.manuscript;
   if(!id(b.parent)||!prior||!int(b.edition,2)||b.edition!==(prior.edition??1)+1||
      !b.facts.some(k=>prior.facts.includes(k))||!b.facts.some(k=>!prior.facts.includes(k))&&b.facts.length===prior.facts.length||
      prior.requiresKnowledge.some(k=>!b.requiresKnowledge.includes(k))||
      JSON.stringify(b.language)!==JSON.stringify(prior.language))throw Error('invalid manuscript edition');
  }else if(b.edition!==undefined&&b.edition!==1)throw Error('invalid manuscript edition');
 }
 if(d.recognition!==undefined&&!validRecognition(profession,d.recognition,s))throw Error('invalid creation recognition');
 if(!validDistinction(d))throw Error('invalid creation distinction');
 if(!validConvergence(s,r))throw Error('invalid creation convergence');
 if(own(d,'methods')&&(personal||!validMethods(d,profession)))throw Error('invalid creation methods');
 if(!validEquipmentDesign(s,d,s.goods.items[out[0][0]].kind))throw Error('invalid creation equipment design');
 if(d.serving!==undefined){
  // Duration belongs to the preparation. Strength comes exclusively from
  // the properties of the lots actually used, never from the serving.
  const kind=s.goods.items[out[0][0]].kind;
  if(process||d.medicine||!['food','medicine'].includes(kind)||!only(d.serving,['seconds'])||
    !int(d.serving.seconds,1,3600)||own(d.properties,'consume-seconds')||
    !Object.keys(d.properties).some(p=>kind==='food'&&p==='food-stamina'||isAidProperty(p)))
   throw Error('invalid crafted serving');
 }
 if(d.medicine!==undefined){
  const m=d.medicine;
  if(process||d.equipment||s.goods.items[out[0][0]].kind!=='medicine'||!only(m,['property','divisor','maximum','seconds'])||!id(m.property)||!own(d.properties,m.property)||!int(m.divisor,1,1000000)||!int(m.maximum,1,1000)||!int(m.seconds,1,3600))throw Error('invalid medicinal creation design');
 }
 if(!validAlternatives(s,r))throw Error('invalid creation material alternatives');
 if(d.specialisation!==undefined&&(!id(d.specialisation)||!validCreationSpecialisation(profession,d.specialisation,d.skills)))throw Error('invalid creation specialisation');
 if(process!==undefined){
  const units=Object.keys(r.inputs).map(k=>abstractSlot(r,k)?d.alternatives[k].unit:s.goods.items[k]?.material?.unit),template=s.goods.items[out[0][0]];
  const measured=process.measured===true,validMass=m=>measured?int(m?.unitMass,1):m?.unitMass===undefined;
  if(!only(process,['purity','recovery','residue','measured','treatment'])||own(process,'measured')&&!measured||!int(process.purity,1,100)||!int(process.recovery,1,100)||d.properties!==undefined||template.kind!=='material'||!template.material||!validMass(template.material)||units.some(unit=>!unit||!measured&&unit!==template.material.unit)||Object.keys(r.inputs).some(k=>!abstractSlot(r,k)&&!validMass(s.goods.items[k]?.material))||Object.keys(r.failure).some(k=>s.goods.items[k].material))throw Error('invalid material process');
  if(process.residue!==undefined){const x=process.residue,m=s.goods.items[x?.item];if(!only(x,['item','maximum'])||!id(x.item)||own(r.outputs,x.item)||!int(x.maximum,1)||m?.kind!=='material'||!m.material||!m.material.unit||!validMass(m.material)||!measured&&m.material.unit!==template.material.unit||m.creationRecord)throw Error('invalid material residue');}
  if(process.treatment!==undefined){
   const x=process.treatment;
   // A treatment is an authored physical outcome of one actually paid
   // native application, not an independent ability or a free property.
   if(!only(x,['system','subject','application','property','target'])||!id(x.property)||!int(x.target,1)||!d.native?.some(v=>v.system===x.system&&v.subject===x.subject&&v.application===x.application&&typeof v.application==='string')||!Object.keys(r.inputs).some(slot=>sourceProperty(s,r,slot,x.property)))throw Error('invalid native material treatment');
  }
  return;
 }
 for(const [prop,sources] of Object.entries(d.properties??{})){
  if(!id(prop)||!Array.isArray(sources)||!sources.length||new Set(sources).size!==sources.length||sources.some(k=>!own(r.inputs,k)||!sourceProperty(s,r,k,prop)))throw Error('invalid creation property sources');
 }
}
function totalComponents(r){
 const shifts=r.creation?.facility?.architecture?.shifts??1;
 return Object.fromEntries(Object.entries(r.inputs).map(([k,n])=>[k,n*shifts]));
}
function finishedGrade(s,r,quality){
 const ceiling=r.creation.manuscript?.subjectGrade??Math.max(1,...Object.keys(r.inputs).map(k=>s.goods.items[k].material?.grade??(s.goods.items[k].kind==='component'?s.goods.items[k].creationRecord?.grade:undefined)??1));
 return Math.max(1,Number(BigInt(ceiling)*BigInt(quality)/100n));
}
export function validateCreatedItem(s,k,item){
 const x=item.creationRecord;if(x===undefined)return;
 if(!only(x,['design','maker','revision','quality','properties','components','grade','quantity','selection','contributors','institution','facility','nativeWork','methods','methodReceipt','residue'])||x.residue!==undefined&&x.residue!==true||x.institution!==undefined&&!own(s.organisations,x.institution)||!own(s.actors,x.maker)||!own(s.goods.recipes,x.design)||!int(x.revision,1,s.revision)||k!==`crafted-${x.revision}${x.residue?'-residue':''}`||!int(x.quality,1,100)||!int(x.grade,1)||!properties(x.properties)||!rec(x.components))throw Error('invalid crafted item');
 const design=s.goods.recipes[x.design],selected=resolveCreationMaterials(s,design,x.selection??{});
 if(!selected||x.selection!==undefined&&(!Object.keys(selected.selection).length||JSON.stringify(x.selection)!==JSON.stringify(selected.selection)))throw Error('invalid crafted material selection');
 const r=selected.recipe,d=r.creation;
 if(!d||!validMethodRecord(s,k,x,r)||!validContributorRecord(s,design,x)||!validNativeWorkRecord(s,design,x.residue?`crafted-${x.revision}`:k,x)||JSON.stringify(x.components)!==JSON.stringify(totalComponents(r))||item.kind!==s.goods.items[Object.keys(r.outputs)[0]].kind||Object.keys(r.inputs).some(key=>s.goods.items[key].creationRecord?.revision>=x.revision))throw Error('invalid crafted item provenance');
 if(d.facility){
  const p=x.facility,t=s.targets[p?.target];
  if(!only(p,['target','location'])||!id(p.location)||t?.location!==p.location||t.goods?.kind!=='craft'||t.goods.recipe!==x.design||(t.goods.institution?.id??null)!==(x.institution??null))throw Error('invalid fixed facility provenance');
 }else if(x.facility!==undefined)throw Error('invalid fixed facility provenance');
 if(x.residue){
  const primary=s.goods.items[`crafted-${x.revision}`]?.creationRecord;
  if(!d.process?.residue||!primary||primary.residue||['design','maker','revision','quality','grade'].some(k=>primary[k]!==x[k])||['components','selection','contributors','institution','nativeWork'].some(k=>JSON.stringify(primary[k])!==JSON.stringify(x[k])))throw Error('invalid material residue provenance');
 }
 const process=d.process?processedProfile(s,r,x.quality):null,expected=x.residue?process?.residue:process;
 if(d.process&&!expected)throw Error('invalid material residue provenance');
 let derived;
 if(x.methods){
  derived=expected?.material.properties??derivedProperties(s,r,x.quality);
  if(JSON.stringify(realiseMethods(s,r,derived,x.methods))!==JSON.stringify(x.methods))throw Error('invalid creation method result');
 }
 if(d.process){
  if(!expected.quantity||x.quantity!==expected.quantity||JSON.stringify(item.material)!==JSON.stringify(expected.material)||JSON.stringify(x.properties)!==JSON.stringify(expected.material.properties)||x.grade!==expected.material.grade)throw Error('invalid processed material provenance');
 }else{
  const verify=d.emphasis||x.methods||x.selection!==undefined||d.equipment||d.medicine||d.manuscript||d.facility||d.serving||d.mechanism||
   ['food','clothing','accessory','container','storage'].includes(item.kind);
  if(x.quantity!==undefined||item.material!==undefined||
     Object.keys(x.properties).length!==Object.keys(d.properties).length||
     Object.keys(x.properties).some(p=>!own(d.properties,p))||
     verify&&(JSON.stringify(x.properties)!==JSON.stringify(derived??derivedProperties(s,r,x.quality))||
              x.grade!==finishedGrade(s,r,x.quality)))throw Error('invalid crafted item provenance');
 }
 let count=0n;for(const stock of Object.values(s.goods.stocks)){count+=BigInt(stock[k]??0);if(count>BigInt(d.facility?0:x.quantity??1))throw Error('duplicate crafted item');}
}
// Fixed infrastructure remains in the goods creation registry, not a
// duplicate building ledger. Access is determined by site and stock owner.
export function facilitiesAt(s,location){
 return Object.entries(s.goods?.items??{}).filter(([,item])=>item.creationRecord?.facility?.location===location&&!!item.creationRecord?.facility);
}
export function effectiveFacilityProperty(s,key,property){
 const raw=s.goods.items[key].creationRecord.properties[property]??0,condition=equipmentCondition(s,key);
 return condition?Number(BigInt(raw)*BigInt(condition.remaining)/BigInt(condition.maximum)):raw;
}
export function localFacilities(s,a,stockOwner=a){
 const location=s.actors[a]?.location;
 return facilitiesAt(s,location).filter(([,item])=>{
  const x=item.creationRecord,p=x?.facility;
  if(!p||p.location!==location)return false;
  const access=s.goods.recipes[x.design]?.creation?.facility?.access;
  return access==='public'||facilityOwner(item)===stockOwner;
 });
}
export function facilityView(s,a,known=knownAppraisals(s,a)){
 const owners=[a,...Object.entries(s.organisations??{}).filter(([,o])=>own(o.members,a)).map(([id])=>id)],seen=new Map();
 for(const owner of owners)for(const [item,v] of localFacilities(s,a,owner)){const x=v.creationRecord;seen.set(item,{item,name:v.name,location:x.facility.location,owner:facilityOwner(v),access:s.goods.recipes[x.design].creation.facility.access,grade:x.grade,...finishedGradeView(s,x,known),quality:x.quality,properties:{...x.properties},...(equipmentCondition(s,item)?{integrity:equipmentCondition(s,item)}:{})});}
 return seen.size?{facilities:[...seen.values()]}:{};
}
// A retained tool's realised property is shared by crafting and field
// work. Its actual quality, purity and condition are authoritative.
export function retainedToolCapability(s,stockOwner,property,consumed={}){
 let value=0,item;
 for(const [key,n] of Object.entries(s.goods?.stocks?.[stockOwner]??{})){
  const t=s.goods.items[key];
  if(t.kind!=='tool'||n<=(consumed[key]??0))continue;
  const effective=effectiveItemFunction(s,key,property);
  if(effective>value){value=effective;item=key;}
 }
 return {item,value};
}
export function prepareCreation(s,a,recipe,stockOwner=a,selected=resolveCreationMaterials(s,s.goods.recipes[recipe]),institutionOwner=stockOwner){
 if(!selected)return {reason:'material-selection'};
 const r=selected.recipe,d=r.creation;if(!d)return null;
 const actor=s.actors[a],career=actor.career?.[d.profession],mastery=career?.mastery??{};
 const design=s.goods.recipes[recipe];
 if(d.mechanism&&mechanismCapacity(s,d.mechanism)>BigInt(Number.MAX_SAFE_INTEGER))return {reason:'overflow'};
 if(Object.entries(selected.selection).some(([slot,k])=>(abstractSlot(design,slot)||slot!==k)&&Object.values(s.goods.items[k].appraisal??{}).some(f=>!actor.knowledge.includes(f))))return {reason:'material-unappraised'};
 if(d.knowledge?.some(k=>!actor.knowledge.includes(k))||!d.manuscript?.stationery&&d.skills.some(k=>!career?.skills.includes(k)))return {reason:'professional-capability'};
 if(d.manuscript&&[...d.manuscript.facts,...d.manuscript.requiresKnowledge].some(k=>!actor.knowledge.includes(k)))return {reason:'manuscript-knowledge'};
 if(d.manuscript&&!languageReady(actor,d.manuscript.language))return {reason:'manuscript-comprehension'};
 if(!Number.isSafeInteger(s.revision+1)||own(s.goods.items,`crafted-${s.revision+1}`)||d.process?.residue&&own(s.goods.items,`crafted-${s.revision+1}-residue`))return {reason:'creation-identity'};
 if(d.manuscript?.stationery){
  const writer=writingCapability(s,a);
  if(writer.reason)return writer;
  return {recipe,competency:Math.max(1,Math.min(100,writer.score)),
   personalModifier:writer.modifier,tools:{},selection:selected.selection,contributors:{}};
 }
 const profession=s.economy.professions[d.profession],key=creationSpecialisation(s,recipe)??d.specialisation;
 const specialisation=key===undefined?null:professionalApproach(s,a,d.profession,key,recipe);
 if(key!==undefined&&!specialisation)return {reason:'professional-capability'};
 if(d.methods?.some(m=>(mastery[m.skill]??10)<(m.minimum??10)))return {reason:'professional-capability'};
 if(d.methods&&d.process&&!Object.keys(r.inputs).some(k=>own(s.goods.items[k].material?.properties,d.process.treatment.property)))return {reason:'material-selection'};
 // The before/after reading cannot serve as a free assay. An unrelated
 // seal, e.g. on the origin of an otherwise known metal, is immaterial.
 const emphasis=d.emphasis?[{property:d.emphasis.favor},{property:d.emphasis.sacrifice}]:[];
 for(const {property} of [...(d.methods??[]),...emphasis]){
  for(const k of d.process?Object.keys(r.inputs):d.properties[property]){
   const seals=s.goods.items[k].appraisal;
   if(seals&&['purity','condition','properties','property-'+property].some(field=>own(seals,field)&&!actor.knowledge.includes(seals[field])))
    return {reason:'material-unappraised'};
  }
 }
 if(!meetsRecognition(s,a,d.profession,d.recognition))return {reason:'professional-recognition'};
 if(!nativeCreationReady(s,a,d))return {reason:'creation-native-capability'};
 const contributors=creationContributors(s,s.goods.recipes[recipe],selected.selection,a);if(!contributors)return {reason:'creation-contributor'};
 // Familiar designs train a learned speciality through the same attempt.
 // A new learner keeps the benefit of their established forging skill.
 const beast=career.skills.includes('beast-forging')&&huntEquipmentDesign(s,recipe);
 const practiceSkills=beast?[...new Set([...d.skills,'beast-forging'])]:undefined;
 // A property-specific method affects only its assigned work. Its foundation
 // still sets general workmanship, and both skills practise exactly once.
 const methods=d.methods?creationMethods(d,profession,career):undefined;
 const general=methods?d.skills.filter(k=>!methods.some(m=>m.skill===k)):d.skills;
 const skills=beast&&mastery['beast-forging']>(mastery.forging??10)
  ?general.map(k=>k==='forging'?'beast-forging':k):general;
 const competency=Math.floor(skills.reduce((sum,k)=>sum+(mastery[k]??10),0)/skills.length);
 // Challenge is technique complexity, not an elapsed-time requirement.
 // Ordinary generic attribute and proficiency still contribute to the roll.
 const tools={};
 let support=0;
 // A facility condition is a measurable capability of any available retained
 // tool, not a workstation name or recipe-specific item requirement.
 for(const [property,minimum] of Object.entries(d.capabilities??{})){
  let {item:chosen,value:best}=retainedToolCapability(s,stockOwner,property,r.inputs);
  for(const [key,item] of localFacilities(s,a,institutionOwner)){const value=effectiveFacilityProperty(s,key,property);if(value>best){best=value;chosen=key;}}
  if(best<minimum)return {reason:'workshop-capability'};
  tools[property]={item:chosen,value:best};
  support=Math.max(support,Number((BigInt(best)-BigInt(minimum))*4n/BigInt(minimum)>4n?4n:(BigInt(best)-BigInt(minimum))*4n/BigInt(minimum)));
 }
 const adjustment=Math.floor((competency-d.challenge)/10)+support+(specialisation?.precision??0)+professionalPrecision(actor,profession,career,skills);
 return {recipe,competency,adjustment,...(specialisation?{approach:specialisation}:{}),...(methods?{methods}:{}),...(practiceSkills?{practiceSkills}:{}),tools,workmanship:specialisation?.workmanship??0,selection:selected.selection,contributors,...(institutionOwner!==a&&own(s.organisations,institutionOwner)?{institution:institutionOwner}:{})};
}
// Legacy batches use a common registered unit. Explicit measured batches
// use grams per stock unit; different stock forms then share real mass.
// Recoverable pure content is conserved; missing properties dilute blends.
function processedProfile(s,r,quality){
 const d=r.creation,template=s.goods.items[Object.keys(r.outputs)[0]].material,measured=d.process.measured===true;
 const unitMass=m=>measured?BigInt(m.unitMass):1n,outputMass=unitMass(template);
 const inputs=Object.entries(r.inputs).map(([k,v])=>({m:s.goods.items[k].material,n:BigInt(v)*unitMass(s.goods.items[k].material)}));
 const mass=inputs.reduce((n,x)=>n+x.n,0n),pure=inputs.reduce((n,x)=>n+x.n*BigInt(x.m.purity),0n);
 const base=Number(pure/mass),purity=Math.max(1,base+Math.trunc((d.process.purity-base)*quality/100));
 const recovery=BigInt(d.process.recovery)*BigInt(100+quality);
 const recovered=pure*recovery/20000n;
 const cap=BigInt(Object.values(r.outputs)[0]),available=recovered/(BigInt(purity)*outputMass);
 const quantity=Number([mass/outputMass,cap,available].reduce((a,b)=>a<b?a:b));
 const props={};
 for(const k of new Set(inputs.flatMap(x=>Object.keys(x.m.properties)))){
  const weighted=inputs.reduce((n,x)=>n+x.n*BigInt(x.m.purity)*BigInt(x.m.properties[k]??0),0n);
  props[k]=Number(weighted/pure);
 }
 // A treatment changes the primary material toward an authored absolute
 // property target by realised workmanship. Reprocessing cannot exceed
 // the target, and untreated residue retains the original composition.
 const untreated={...props},treatment=d.process.treatment;
 if(treatment&&own(props,treatment.property)){
  const p=treatment.property,original=BigInt(props[p]),target=BigInt(treatment.target);
  if(target>original)props[p]=Number(original+(target-original)*BigInt(quality)/100n);
 }
 const traits=inputs[0].m.traits.filter(t=>inputs.every(x=>x.m.traits.includes(t)));
 const grade=Number(inputs.reduce((n,x)=>n+x.n*BigInt(x.m.purity)*BigInt(x.m.grade),0n)/pure);
 const condition=Math.min(...inputs.map(x=>x.m.condition));
 const origin=[...new Set(inputs.map(x=>x.m.origin))].join(' + '),material={grade,rarity:template.rarity,purity,condition,origin,form:template.form,unit:template.unit,properties:props,traits,...(template.category?{category:template.category}:{}),...(measured?{unitMass:template.unitMass}:{})};
 // Recover a bounded portion of the residual measured mass. Its remaining
 // pure content cannot exceed what the primary output did not consume.
 let residue;
 if(d.process.residue&&quantity){
  const delivered=BigInt(quantity)*outputMass,rest=mass-delivered,remaining=pure-delivered*BigInt(purity),spec=d.process.residue,form=s.goods.items[spec.item].material;
  if(rest>0n&&remaining>0n){const fraction=remaining/rest,cap=BigInt(spec.maximum),available=rest/unitMass(form),amount=available<cap?available:cap;
   if(fraction>0n&&amount>0n)residue={quantity:Number(amount),material:{...material,properties:untreated,rarity:form.rarity,purity:Number(fraction>100n?100n:fraction),form:form.form,...(measured?{unit:form.unit,unitMass:form.unitMass}:{}),...(form.category?{category:form.category}:{})}};
   if(residue&&!form.category)delete residue.material.category;
  }
 }
 return {quantity,material,...(residue?{residue}:{})};
}
function derivedProperties(s,r,quality,effect){
 const derived={},emphasis=r.creation.emphasis;
 // Redistribute at most ten points of workmanship in each property's
 // own units. Never exceed the real stock, turn a zero into a bonus,
 // lower a functioning part to zero, or get a free gain from rounding.
 const shift=emphasis?Math.min(10,100-quality,quality-1):0;
 let improved,reduced;
 for(const [prop,sources] of Object.entries(r.creation.properties??{})){
  const effective=sources.map(k=>{const item=s.goods.items[k],m=item.material;return m?BigInt(m.properties[prop])*BigInt(m.purity)*BigInt(m.condition)/10000n:BigInt(item.creationRecord.properties[prop]);});
  const mechanism=r.creation.mechanism;
  const base=mechanism?.property===prop?mechanismCapacity(s,mechanism):effective.reduce((a,b)=>a<b?a:b);
  derived[prop]=Number(base*BigInt(quality)/100n);
  if(mechanism&&prop==='service-life')derived[prop]=Math.max(1,derived[prop]);
  if(shift&&prop===emphasis.favor)improved=Number(base*BigInt(quality+shift)/100n);
  if(shift&&prop===emphasis.sacrifice)reduced=Math.max(1,Number(base*BigInt(quality-shift)/100n));
 }
 if(shift&&derived[emphasis.favor]>0&&improved>derived[emphasis.favor]&&reduced<derived[emphasis.sacrifice]){
  derived[emphasis.favor]=improved;
  derived[emphasis.sacrifice]=reduced;
  if(effect)effect.traded=true;
 }
 return derived;
}
// The design's material, tool and functional structure defines a learning
// application, not the workshop target, item name or recipe identifier.
export function creationLearningApplication(s,recipe){
 const r=s.goods.recipes[recipe],d=r.creation;
 const canonical=x=>Array.isArray(x)?x.map(canonical):rec(x)?Object.fromEntries(Object.keys(x).sort().map(k=>[k,canonical(x[k])])):x;
 const {challenge,recognition,distinction,gradeCeiling,...method}=d;
 if(d.emphasis){
  const {source,...trade}=d.emphasis;
  method.emphasis=trade;
  method.knowledge=method.knowledge.filter(k=>k!==source);
  if(!method.knowledge.length)delete method.knowledge;
 }
 // Each original has a distinct manual for access. Its title and maker
 // do not turn the same physical operation into new practical experience.
 if(recipe.startsWith('original-physical-')&&method.knowledge){
  method.knowledge=method.knowledge.filter(k=>!/^fact-original-physical-[a-f0-9]{32}$/.test(k));
  if(!method.knowledge.length)delete method.knowledge;
 }
 const output=Object.keys(r.outputs)[0],item=s.goods.items[output];
 const structure=canonical({inputs:r.inputs,tools:r.tools,output:{kind:item.kind,quantity:r.outputs[output],material:item.material??null},method});
 return 'craft:'+createHash('sha256').update(JSON.stringify(structure)).digest('hex');
}
function finishedPractice(s,a,plan,d,seconds,effect){
 if(d.manuscript?.stationery)return {};
 const application=d.emphasis&&!effect.traded?undefined:creationLearningApplication(s,plan.recipe);
 const firstUse=()=>{
  // Completing a design leaves permanent maker provenance even if the
  // lot was sold, given away or consumed. Ignore the just-made product.
  if(!d.emphasis&&!d.methods&&!d.mechanism&&!d.manuscript&&!d.insight&&
     !d.native?.some(n=>n.application)&&!plan.recipe.startsWith('original-physical-'))return false;
  const seen=new Set();
  for(const item of Object.values(s.goods.items)){
   const x=item.creationRecord;
   if(!x||x.residue||x.maker!==a||x.revision>=s.revision||seen.has(x.design))continue;
   if(x.design===plan.recipe||creationLearningApplication(s,x.design)===application)return false;
   seen.add(x.design);
  }
  return true;
 };
 let fresh;
 return advanceMastery(s.actors[a].career[d.profession],plan.practiceSkills??d.skills,d.challenge,s.actors[a],s.economy.professions[d.profession],s,
  {application,seconds,firstUse:()=>fresh??=firstUse()});
}
function creationQuality(plan,d,margin){
 return Math.min(100,Math.max(1,50+Math.floor(plan.competency/2)+Math.min(20,margin)-Math.floor(d.challenge/4)+(plan.workmanship??0)));
}
// Avoid spending the last ingredients on a formulation whose best
// possible result cannot meet a clinician's minimum. Never resolve a
// roll or reveal sealed material properties through the planner.
export function possibleMedicine(s,a,plan,minimum){
 const r=resolveCreationMaterials(s,s.goods.recipes[plan.recipe],plan.selection)?.recipe,d=r?.creation;
 if(!d?.medicine||Object.keys(r.inputs).some(k=>Object.values(s.goods.items[k].appraisal??{}).some(f=>!s.actors[a].knowledge.includes(f))))return false;
 const properties=derivedProperties(s,r,creationQuality(plan,d,20));
 if(plan.methods)realiseMethods(s,r,properties,plan.methods);
 return ratedOutput(properties,d.medicine)>=minimum;
}
export function finishCreation(s,a,plan,total,dc,modifier,nativeWork,seconds,receipt){
 const selected=resolveCreationMaterials(s,s.goods.recipes[plan.recipe],plan.selection??{});if(!selected)throw Error('invalid resolved material selection');
 const r=selected.recipe,d=r.creation,template=s.goods.items[Object.keys(r.outputs)[0]];
 const margin=Math.max(0,(total??(modifier+1))-dc);
 const shiftQuality=creationQuality(plan,d,margin),work=d.facility?.architecture;
 if(work&&s.targets[plan.recipe].progress<work.shifts){
  const growth=advanceMastery(s.actors[a].career[d.profession],plan.practiceSkills??d.skills,d.challenge,s.actors[a],s.economy.professions[d.profession],s,{application:creationLearningApplication(s,plan.recipe),seconds});
  return {shiftQuality,growth};
 }
 const quality=work?Math.floor((earlierWork(s,plan.recipe)+shiftQuality)/work.shifts):shiftQuality;
 const processed=d.process?processedProfile(s,r,quality):null;
 if(processed&&!processed.quantity)return {quantity:0,quality,growth:{}};
 const effect={},derived=processed?processed.material.properties:derivedProperties(s,r,quality,effect);
 const methods=plan.methods?realiseMethods(s,r,derived,plan.methods):null;
 // A high-grade constituent or subject does not guarantee a high-grade result.
 const grade=processed?processed.material.grade:finishedGrade(s,r,quality);
 const key=`crafted-${s.revision}`;
 const creationRecord={design:plan.recipe,maker:a,revision:s.revision,quality,properties:derived,components:totalComponents(r),grade,...(plan.facility?{facility:{...plan.facility}}:{}),...(plan.institution?{institution:plan.institution}:{}),...(processed?{quantity:processed.quantity}:{}),...(Object.keys(selected.selection).length?{selection:{...selected.selection}}:{}),...(Object.keys(plan.contributors??{}).length?{contributors:structuredClone(plan.contributors)}:{}),...(nativeWork?{nativeWork:structuredClone(nativeWork)}:{})};
 s.goods.items[key]={name:template.name,kind:template.kind,creationRecord,...(processed?{material:processed.material}:{})};
 let residue;
 if(processed?.residue){const v=processed.residue,lot=key+'-residue',record={...creationRecord,residue:true,quantity:v.quantity,properties:v.material.properties};s.goods.items[lot]={name:s.goods.items[d.process.residue.item].name,kind:'material',creationRecord:record,material:v.material};residue={item:lot,quantity:v.quantity};}
 // Residue is untreated. Only the primary product bears the technique.
 if(methods)Object.assign(creationRecord,{methods,methodReceipt:receipt});
 const growth=finishedPractice(s,a,plan,d,seconds,effect);
 const learned=d.insight&&!s.actors[a].knowledge.includes(d.insight)?[d.insight]:[];
 s.actors[a].knowledge.push(...learned);
 return {key,record:creationRecord,growth,...(work?{shiftQuality}:{}),quantity:processed?.quantity??1,learned,...(residue?{residue}:{})};
}
