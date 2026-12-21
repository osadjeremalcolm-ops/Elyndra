// The shelf is reconstructed from the same successful workings as the
// manifestation. The book, its author, and what a person has learned
// continue to belong to goods, manuscript creation and actor knowledge.
import {readableManuscript,transcriptItem,understandsManuscript} from './field-items.mjs';
import {writingCapacity,personalCopy} from './material-creation.mjs';
import {ordinaryIntegrity} from './item-functions.mjs';

export const archiveRights=['contribute','consult','study','copy','take'];
const owns=(map,key)=>typeof key==='string'&&!!map&&Object.hasOwn(map,key);
const removes=kind=>kind==='take'||kind==='steal';
const usesText=kind=>kind==='consult'||kind==='study';

// A maintained effect can depend on the presence of one particular work.
// Knowing its contents is independent of still having it to hand.
export function validReference(s,item){
 return owns(s.goods?.items,item)&&!!readableManuscript(s,item);
}
export function heldReference(s,index,c,replay){
 const b=c.manifestation,item=b.sustain.reference,entry=index.archives.get(b.foundation)?.get(item);
 if(!entry||!entry.proven.every(k=>b.proven.includes(k))||
    !replay&&!understandsManuscript(s.actors[c.actorId],readableManuscript(s,item)))return null;
 return entry.title;
}

export function validArchiveTask(s,c,b){
 const x=b.archive;
 if(!x||typeof x!=='object'||Array.isArray(x)||!validReference(s,x.item)||b.supplyMana||b.support||c.requirements||
    Object.keys(x).some(k=>!['kind','item','stationery'].includes(k))||
    (x.kind==='copy'?!owns(s.goods.items,x.stationery)||s.goods.items[x.stationery].kind!=='material':Object.hasOwn(x,'stationery')))return false;
 // A registered opportunity for a theft still needs real access to the
 // work. It cannot be disguised as a permitted withdrawal or a grant.
 if(x.kind==='steal'?!b.grant:!archiveRights.includes(x.kind))return false;
 if(x.kind!=='consult')return !c.successFacts.length;
 const book=readableManuscript(s,x.item);
 return c.successFacts.length>0&&c.successFacts.every(k=>{
  const f=s.world.facts[k];
  return !book.facts.includes(k)&&f.discovery==='resolved'&&f.kind==='fact'&&!f.skillAttainment;
 });
}

export function archivePlan(s,index,t,replay){
 const c=t.context,b=c.manifestation,{kind,item,stationery}=b.archive;
 const art=index.found.get(b.foundation),entry=index.archives.get(b.foundation)?.get(item);
 if(art.bound||art.anchor&&art.anchor.location!==t.location&&(b.grant||!usesText(kind)))return null;
 if(b.grant){
  const rights=index.offers.get(b.grant)?.offer.archive;
  if(!rights||(kind==='steal'?rights.includes('take')||!rights.some(k=>usesText(k)||k==='copy'):!rights.includes(kind)))return null;
  if(entry&&!entry.proven.every(k=>b.proven.includes(k)))return null;
 }
 const actor=s.actors[c.actorId],stock=s.goods.stocks[c.actorId],source=s.goods.items[item],book=readableManuscript(s,item);
 if(kind==='contribute'){
  if(entry||!replay&&(!(stock?.[item]>0)||Object.values(s.goods.equipment?.[c.actorId]??{}).includes(item)||
     ordinaryIntegrity(s,item)?.remaining===0))return null;
 }else if(!entry)return null;
 if(!replay&&removes(kind)&&!Number.isSafeInteger((stock?.[item]??0)+1))return null;
 const archive={kind,title:source.name,passages:book.facts.length};
 const plan={quote:{kind:'archive',archive}};
 if(usesText(kind)&&!replay){
  if(!understandsManuscript(actor,book))return null;
  const facts=kind==='study'?book.facts:c.successFacts;
  if(facts.every(k=>actor.knowledge.includes(k)))return null;
 }
 if(kind==='study'){
  if(c.seconds<book.seconds)return null;
  plan.study=book.facts;
 }
 if(kind==='copy'){
  // Transcription can reproduce an unfamiliar text without revealing a
  // single passage. The resulting volume still has the original gates.
  const cost=personalCopy(s,stationery,book.facts),key='transcript-'+(s.revision+1);
  if(!cost||c.seconds<cost.seconds||!replay&&(!writingCapacity(s,c.actorId,stationery)||
     !(stock?.[stationery]>=cost.bundles)||owns(s.goods.items,key)||owns(s.targets,'read-'+key)))return null;
  archive.bundles=cost.bundles;
  plan.paper={[stationery]:-cost.bundles};
  plan.transcript=transcriptItem(s,item);
  if(!plan.transcript)return null;
 }
 return plan;
}

export function archiveReceipt(plan,success,revision,inventory){
 const x=plan.quote.archive;
 return {...x,...(success&&plan.transcript?{copy:'transcript-'+revision}:{}),
  ...(success&&plan.study?{learned:inventory?.learned?.length}:{})};
}

// Called once at commit. Context pays for paper. Goods settles reading.
// The physical volume moves only on success.
export function deliverArchive(s,c,plan,receipt){
 const {item,kind}=c.manifestation.archive,stock=s.goods.stocks[c.actorId]??={};
 if(kind==='contribute'){
  if(stock[item]===1)delete stock[item];else stock[item]--;
 }else if(removes(kind))stock[item]=(stock[item]??0)+1;
 else if(receipt.copy){
  if(owns(s.goods.items,receipt.copy))throw Error('occupied transcript identity');
  s.goods.items[receipt.copy]=structuredClone(plan.transcript);
  stock[receipt.copy]=1;
 }
}

export function readArchive(s,index,c,plan,r){
 const b=c.manifestation,{kind,item}=b.archive,x=r.manifestationForm.archive;
 if(plan.study&&(r.inventory?.kind!=='read'||r.inventory.reading?.title!==x.title||r.discovery?.learned?.length))
  throw Error('invalid archive study');
 const learned=plan.study?r.inventory.learned:r.discovery?.learned,allowed=plan.study??c.successFacts;
 if(!Array.isArray(learned)||new Set(learned).size!==learned.length||
    (r.success?!!allowed.length!==!!learned.length:learned.length>0)||learned.some(k=>!allowed.includes(k))||
    JSON.stringify(r.discovery.supplies)!==JSON.stringify(plan.paper))throw Error('invalid archive costs or learning');
 if(!r.success)return;
 if(x.copy){
  const actual=s.goods.items[x.copy];
  if(!actual||Object.keys(actual).length!==Object.keys(plan.transcript).length||
     Object.entries(plan.transcript).some(([k,v])=>actual[k]!==v))throw Error('invalid transcript provenance');
 }
 if(kind==='contribute'){
  if(!index.archives.has(b.foundation))index.archives.set(b.foundation,new Map());
  index.archives.get(b.foundation).set(item,{proven:b.proven,title:x.title,passages:x.passages});
 }else if(removes(kind)){
  index.archives.get(b.foundation).delete(item);
  const slots=index.forms.get(b.foundation);
  for(const [slot,form] of slots??[])if(form.reference===item)slots.delete(slot);
 }
}

export function checkArchives(s,index,lostReserve){
 const held=new Set();
 for(const [key,books] of index.archives){
  const v=index.found.get(key);
  if(books.size&&(lostReserve(s,v,s.revision)||s.lifecycles?.[v.owner]?.death))throw Error('unreturned archive');
  for(const item of books.keys()){
   const src=s.goods.items[item];
   if(!src.creationRecord&&!src.transcriptOf&&!ordinaryIntegrity(s,item))continue;
   if(held.has(item)||Object.values(s.goods.stocks).some(m=>owns(m,item)))throw Error('duplicate archived manuscript');
   held.add(item);
  }
 }
}
