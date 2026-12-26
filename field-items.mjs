import {needsFood} from './species.mjs';
import {finishedGradeView,knownAppraisals} from './creation-grades.mjs';
import {workAssessment} from './authored-methods.mjs';
import {manuscriptLayout} from './material-creation.mjs';
// Portable actions are narrowly limited to real inventory-backed self-care
// and equipment fitting/repair. No remote access to workshops or other actors.
import {contextualFitting,prepareEquipment,validEquipmentTarget} from './crafted-equipment.mjs';
import {itemFunctionValue,ordinaryIntegrity,ratedOutput} from './item-functions.mjs';
import {validStorageTarget} from './storage-items.mjs';
import {validLanguageRequirement,languageReady} from './professions.mjs';
import {legacyManuscript} from './legacy-item-content.mjs';
const own=(o,k)=>!!o&&Object.hasOwn(o,k);
const only=(o,keys)=>!!o&&typeof o==='object'&&!Array.isArray(o)&&Object.keys(o).every(k=>keys.includes(k));
export const fieldMedicines={
 'moonleaf-draught':{hp:20,seconds:30},
 'wintermoss-salve':{hp:14,seconds:30},
 'stonebreak-elixir':{hp:0,seconds:45,site:'legs',block:'walk',descriptions:['Stone-stiffened joints','Mineralized leg joints']},
 'venomclearing-tonic':{hp:6,seconds:45,site:'arm',block:'grip',descriptions:['Venomous puncture','Envenomed arm wound','Deep venomous puncture']}
};
// Portable ordinary provisions and restorative medicine use explicit
// physical ratings. Legacy purchased broth retains its identity and stock.
export function consumableProfile(s,key){
 const item=s.goods?.items[key];if(!item||item.creationRecord?.facility)return null;
 const serving=item.creationRecord&&s.goods.recipes?.[item.creationRecord.design]?.creation?.serving;
 const seconds=serving?.seconds??itemFunctionValue(item,'consume-seconds',key);
 if(item.kind==='food'){
  const stamina=itemFunctionValue(item,'food-stamina',key);
  if(seconds>0&&(!serving||stamina>0))return {kind:'eat',stamina,seconds};
 }
 if(item.kind==='medicine'&&!item.creationRecord&&!own(fieldMedicines,key)){
  const hp=itemFunctionValue(item,'medicine-hp',key);if(hp>0&&seconds>0)return {kind:'treat',hp,seconds};
 }
 return null;
}
function consumableCare(s,key){
 const p=consumableProfile(s,key);if(!p)return null;
 return {kind:p.kind,hp:p.hp??0,cost:0,seconds:p.seconds,uses:1,stockBacked:true,...(p.kind==='eat'?{food:{item:key,amount:1,stamina:p.stamina}}:{medicine:{item:key,amount:1}})};
}
export function contextualConsumption(s,a,key,intent){
 const actor=s.actors[a],care=consumableCare(s,key),targetId=(intent==='eat'?'eat-':'use-')+key;
 if(intent==='eat'&&!needsFood(actor?.living,s))return null;
 if(!actor?.living?.health.hp||!care||care.kind!==intent||targetId.length>80||own(s.targets,targetId)||!(s.goods.stocks[a]?.[key]>0))return null;
 return {targetId,target:{location:actor.location,progress:0,portableItem:true,healthCare:care}};
}
export function fieldRemedy(c,h){
 const m=fieldMedicines[c.medicine?.item];if(!m?.site)return;
 return h.injuries.find(i=>i.site===m.site&&i.blocks?.includes(m.block)&&m.descriptions.includes(i.description))?.id;
}
// Newly prepared medicines use the actual component-derived potency.
 // Fixed legacy remedies keep their original authored laws. Zero-potency
 // products are still physical items but cannot restore health.
export function craftedMedicine(s,key){
 const item=s.goods?.items[key],x=item?.creationRecord,m=x&&s.goods.recipes[x.design]?.creation?.medicine;
 if(item?.kind!=='medicine'||!m)return null;
 const hp=ratedOutput(x.properties,m);
 return hp>0?{hp,seconds:m.seconds}:null;
}
// A portion can be spent once, either on ordinary care or during a native
// session. A preparation need not heal HP to carry a cultivation property.
export function craftedDose(s,key){
 const item=s.goods?.items[key],record=item?.creationRecord;
 if(!record||!['medicine','food'].includes(item.kind))return null;
 const serving=s.goods.recipes?.[record.design]?.creation?.serving;
 const dose=serving??(item.kind==='medicine'?craftedMedicine(s,key):consumableProfile(s,key));
 return dose?{kind:item.kind,seconds:dose.seconds}:null;
}
// A registered design identifies the advertised medicine class; ownership
// and the individual derived potency decide which real dose is supplied.
export function validMedicineSupply(s,item,design,minimumPotency){
 const r=s.goods?.recipes?.[design];
 return !!r?.creation?.medicine&&Object.keys(r.outputs).length===1&&Object.hasOwn(r.outputs,item)&&Number.isSafeInteger(minimumPotency)&&minimumPotency>=1&&minimumPotency<=r.creation.medicine.maximum;
}
export function selectMedicineDose(s,owner,design,minimumPotency){
 const stock=s.goods?.stocks?.[owner]??{};
 return Object.keys(stock).sort().find(k=>stock[k]>0&&s.goods.items[k]?.creationRecord?.design===design&&(craftedMedicine(s,k)?.hp??0)>=minimumPotency);
}
export function installCraftedMedicine(s,key,location){
 const m=craftedMedicine(s,key);if(!m)return;
 const id='use-'+key;
 if(own(s.targets,id))throw Error('duplicate crafted medicine action');
 s.targets[id]={location,progress:0,portableItem:true,healthCare:{kind:'treat',hp:m.hp,cost:0,seconds:m.seconds,uses:1,medicine:{item:key,amount:1}}};
}
export function craftedManuscript(s,key){
 const item=s.goods?.items[key],x=item?.creationRecord;
 return x&&['book','manuscript','manual'].includes(item.kind)?s.goods.recipes[x.design]?.creation?.manuscript:null;
}
// Ordinary printed books use the same knowledge owner as crafted manuscripts.
// Content references authored world facts, never a direct native progression grant.
export function validateOrdinaryManuscript(s,item){
 const b=item.manuscript;if(b===undefined)return;
 const facts=x=>Array.isArray(x)&&x.length<=32&&new Set(x).size===x.length&&x.every(k=>typeof k==='string'&&own(s.world?.facts,k));
 if(item.creationRecord||item.material||!['book','manuscript','manual'].includes(item.kind)||!only(b,['facts','requiresKnowledge','seconds','language'])||!facts(b.facts)||!b.facts.length||!facts(b.requiresKnowledge)||b.facts.some(k=>b.requiresKnowledge.includes(k))||!Number.isSafeInteger(b.seconds)||b.seconds<1||b.seconds>86400||b.language!==undefined&&!validLanguageRequirement(s,b.language))throw Error('invalid ordinary manuscript');
}
// Passage numbers refer to the work in hand. An extract keeps its
// comprehension requirements, but never exposes the missing sections,
// their headings or an assessment of the full edition.
export function selectPassages(s,book,passages){
 if(!book||!Array.isArray(passages)||!passages.length||passages.length>book.facts.length||
    !passages.every((n,i)=>Number.isSafeInteger(n)&&n>(passages[i-1]??0)&&n<=book.facts.length))return null;
 if(passages.length===book.facts.length)return book;
 const facts=passages.map(n=>book.facts[n-1]);
 const part=manuscriptLayout(s,facts),whole=manuscriptLayout(s,book.facts);
 if(!part||!whole)return null;
 return {facts,requiresKnowledge:book.requiresKnowledge,seconds:Math.ceil(book.seconds*part.leaves/whole.leaves),
  excerpt:true,...(book.language?{language:book.language}:{}),...(book.edition?{edition:book.edition}:{})};
}
export function readableManuscript(s,key){
 const items=s.goods?.items,item=items?.[key];
 if(!item)return null;
 // Flatten copies against one original edition, even for extracts.
 if(own(item,'transcriptOf')){
  key=item.transcriptOf;
  if(!only(item,['name','kind','transcriptOf','transcriptPassages'])||item.kind!=='manuscript'||typeof key!=='string'||
     !own(items,key)||own(items[key],'transcriptOf')||items[key]?.name!==item.name)return null;
 }else if(own(item,'transcriptPassages'))return null;
 const book=items[key].creationRecord?craftedManuscript(s,key):items[key].manuscript??legacyManuscript(s,key);
 return own(item,'transcriptPassages')?selectPassages(s,book,item.transcriptPassages):book;
}
export function transcriptItem(s,item,passages){
 const book=readableManuscript(s,item);
 if(typeof item!=='string'||!book||passages&&!selectPassages(s,book,passages))return null;
 const source=s.goods.items[item],prior=source.transcriptPassages;
 const selection=passages&&passages.length<book.facts.length?passages.map(n=>prior?prior[n-1]:n):prior;
 return {name:source.name,kind:'manuscript',transcriptOf:source.transcriptOf??item,
  ...(selection?{transcriptPassages:[...selection]}:{})};
}
export function understandsManuscript(actor,book){
 return !!actor&&!!book&&languageReady(actor,book.language)&&book.requiresKnowledge.every(k=>actor.knowledge.includes(k));
}
// Inventory and transaction windows expose bibliographic data only.
// Even a section heading might disclose an unknown observation.
export function workSummary(s,key,assessed=false){
 const copy=s.goods?.items[key]?.transcriptOf,book=copy?readableManuscript(s,key):craftedManuscript(s,key);
 if(!book)return;
 return {title:s.goods.items[key].name,...(copy?{transcript:true}:{}),...(book.excerpt?{excerpt:true}:{}),edition:book.edition??1,passages:book.facts.length,
  sections:book.sections?.length??1,readingSeconds:book.seconds,
  ...(assessed&&book.review?{assessment:workAssessment(s,book)}:{})};
}
export function inspectWrittenWork(s,a,key){
 const actor=s.actors[a],book=readableManuscript(s,key);
 if(!actor?.living?.health.hp||!book||!(s.goods?.stocks[a]?.[key]>0))return {ready:false,reason:'manuscript-unavailable'};
 if(!understandsManuscript(actor,book))return {ready:false,reason:'manuscript-comprehension'};
 if(!book.facts.every(k=>actor.knowledge.includes(k)))return {ready:false,reason:'study-required',intent:'read',targetId:'read-'+key,seconds:book.seconds};
 const item=s.goods.items[key],author=item.creationRecord?.maker===a,source=item.transcriptOf;
 const knownSource=source&&(s.goods.stocks[a][source]>0||s.goods.items[source].creationRecord?.maker===a);
 const sections=book.sections??[{title:item.name,kind:'record',facts:book.facts}];
 return {ready:true,item:key,title:item.name,edition:book.edition??1,
  ...(item.creationRecord?finishedGradeView(s,item.creationRecord,knownAppraisals(s,a)):{}),
  ...(book.excerpt?{excerpt:true}:{}),...(source?{transcript:true,...(knownSource?{transcriptOf:source}:{})}:{}),
  ...(source&&book.language?{language:structuredClone(book.language)}:{}),
  ...(author?{designId:item.creationRecord.design,...(book.parent?{parent:book.parent}:{})}:{}),
  ...(book.review?{assessment:workAssessment(s,book)}:{}),
  sections:sections.map(({kind,title,facts,buildsOn})=>({kind,title,...(buildsOn?{buildsOn:[...buildsOn]}:{}),passages:facts.map(id=>{
   const f=s.world.facts[id];return {id,kind:f.kind,text:f.text,...(f.method?{method:structuredClone(f.method)}:{})};
  })}))};
}
export function contextualReading(s,a,key){
 const actor=s.actors[a],b=readableManuscript(s,key),targetId='read-'+key;
 if(!actor?.living?.health.hp||!b||targetId.length>80||own(s.targets,targetId)||!(s.goods.stocks[a]?.[key]>0))return null;
 return {targetId,target:{location:actor.location,progress:0,portableItem:true,goods:{kind:'read',item:key,cost:0,seconds:b.seconds,dc:0,uses:1}}};
}
export function installCraftedManuscript(s,key,location){
 const b=craftedManuscript(s,key);if(!b)return;
 const id='read-'+key;
 if(own(s.targets,id))throw Error('duplicate crafted manuscript action');
 s.targets[id]={location,progress:0,portableItem:true,goods:{kind:'read',item:key,cost:0,seconds:b.seconds,dc:0,uses:1}};
}
export function validManuscriptRead(s,p){
 const b=readableManuscript(s,p.item);
 return !!b&&only(p,['kind','item','cost','seconds','dc','uses'])&&p.kind==='read'&&p.cost===0&&p.dc===0&&p.seconds===b.seconds&&p.uses===1;
}
export function validateFieldItem(s,t){
 if(!own(t,'portableItem'))return;
 if(t.portableItem!==true||!only(t,['location','progress','goods','healthCare','portableItem'])||!!t.goods===!!t.healthCare)throw Error('invalid portable item action');
 if(t.goods){
  const p=t.goods;if(['store-item','retrieve-item'].includes(p.kind)){if(!validStorageTarget(s,p))throw Error('invalid portable storage action');return;}if(p.kind==='read'){if(!validManuscriptRead(s,p))throw Error('invalid portable manuscript action');return;}
  const record=s.goods?.items[p.item]?.creationRecord;
  if(!(record&&s.goods.recipes[record.design]?.creation?.equipment||p.kind==='repair'&&ordinaryIntegrity(s,p.item)||['equip','unequip'].includes(p.kind)&&validEquipmentTarget(s,p))||!['equip','unequip','repair'].includes(p.kind)||!only(p,['kind','item','cost','seconds','dc','uses','repair'])||p.kind==='repair'&&(!p.repair||p.repair.tool!==undefined&&s.goods.items[p.repair.tool]?.kind!=='tool')||p.kind!=='repair'&&(p.repair!==undefined||p.dc!==0||p.cost!==0))throw Error('invalid portable equipment action');
 }else{
  const c=t.healthCare;
  if(c.stockBacked===true){const expected=consumableCare(s,c.food?.item??c.medicine?.item);if(!expected||Object.keys(c).length!==Object.keys(expected).length||Object.entries(expected).some(([k,v])=>typeof v==='object'?JSON.stringify(c[k])!==JSON.stringify(v):c[k]!==v))throw Error('invalid stock-backed consumable');return;}
  const m=own(fieldMedicines,c.medicine?.item)?fieldMedicines[c.medicine.item]:craftedMedicine(s,c.medicine?.item);
  if(!m||s.goods?.items[c.medicine.item]?.kind!=='medicine'||!only(c,['kind','hp','cost','seconds','uses','medicine','remedy'])||c.kind!=='treat'||c.hp!==m.hp||c.cost!==0||c.seconds!==m.seconds||c.medicine.amount!==1||s.goods.items[c.medicine.item].creationRecord&&c.uses>1||!only(c.medicine,['item','amount'])||(m.site?c.remedy!==true:c.remedy!==undefined))throw Error('invalid portable medicine action');
 }
}
export function portableFieldAction(t){return t.portableItem===true;}
export function fieldItemView(s,a){
 const stock=s.goods?.stocks[a]??{},options=[];
 for(const [target,t] of Object.entries(s.targets)){
  if(!t.portableItem||['store-item','retrieve-item'].includes(t.goods?.kind))continue;
  const item=t.goods?.item??t.healthCare?.medicine?.item??t.healthCare?.food?.item;if(!(stock[item]>0)||!(t.goods?.uses??t.healthCare?.uses))continue;
  if(t.goods?.kind==='read'){const b=readableManuscript(s,item),known=s.actors[a].knowledge;if(b.facts.every(k=>known.includes(k)))continue;}
  if(['equip','unequip'].includes(t.goods?.kind)&&prepareEquipment(s,a,t.goods).reason)continue;
  options.push({target,item,name:s.goods.items[item].name,intent:t.goods?.kind??t.healthCare.kind,...(t.healthCare?{hp:t.healthCare.hp,...(t.healthCare.food?{stamina:t.healthCare.food.stamina}:{}),...(t.healthCare.remedy?{injury:fieldMedicines[item].site}: {})}:{})});
 }
 // Existing authored actions take precedence; new compatible objects
 // are projected from actual inventory without changing world state.
 for(const [item,quantity] of Object.entries(stock))if(quantity>0){
  const b=readableManuscript(s,item),read=b&&contextualReading(s,a,item);
  if(read&&b.facts.some(k=>!s.actors[a].knowledge.includes(k)))options.push({target:read.targetId,item,name:s.goods.items[item].name,intent:'read'});
  const profile=consumableProfile(s,item),use=profile&&contextualConsumption(s,a,item,profile.kind);
  if(use)options.push({target:use.targetId,item,name:s.goods.items[item].name,intent:profile.kind,...(profile.kind==='eat'?{stamina:profile.stamina}:{hp:profile.hp})});
  for(const intent of ['equip','unequip']){
   const fitting=contextualFitting(s,a,item,intent);
   if(fitting)options.push({target:fitting.targetId,item,name:s.goods.items[item].name,intent});
  }
 }
 return options.length?{portableItems:options}:{};
}
