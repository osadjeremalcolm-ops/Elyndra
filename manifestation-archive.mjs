// The shelf is reconstructed from the same successful workings as the
// manifestation. The book, its author, and what a person has learned
// continue to belong to goods, manuscript creation and actor knowledge.
import {isDeepStrictEqual} from 'node:util';
import {readableManuscript,transcriptItem,understandsManuscript,selectPassages} from './field-items.mjs';
import {writingCapacity,personalCopy} from './material-creation.mjs';
import {ordinaryIntegrity} from './item-functions.mjs';

export const archiveRights=['contribute','consult','study','copy','take'];
const owns=(map,key)=>typeof key==='string'&&!!map&&Object.hasOwn(map,key);
const removes=kind=>kind==='take'||kind==='steal';
const usesText=kind=>kind==='consult'||kind==='study';
const copies=kind=>kind==='copy'||kind==='pirate';
const illicit=kind=>kind==='steal'||kind==='pirate';
const references=ref=>Array.isArray(ref)?ref:[ref];
const covers=(offer,item)=>!offer.works||offer.works.includes(item);

// A maintained effect can depend on the presence of one or several particular works.
// Knowing its contents is independent of still having it to hand.
export function validReference(s,item){
 return owns(s.goods?.items,item)&&!!readableManuscript(s,item);
}
// A different physical copy of the same edition is not a second source.
export function distinctReferences(s,items){
 if(!Array.isArray(items)||items.length<2||!items.every(k=>validReference(s,k)))return false;
 const editions=items.map(k=>{
  const key=s.goods.items[k].transcriptOf??k;
  const design=s.goods.items[key].creationRecord?.design;
  return design?'design:'+design:'item:'+key;
 });
 return new Set(editions).size===items.length;
}
export function heldReference(s,index,c,replay){
 const b=c.manifestation,books=index.archives.get(b.foundation),titles=[];
 for(const item of references(b.sustain.reference)){
  const entry=books?.get(item);
  if(!entry||!entry.proven.every(k=>b.proven.includes(k))||
     !replay&&!understandsManuscript(s.actors[c.actorId],readableManuscript(s,item)))return null;
  titles.push(entry.title);
 }
 return titles.join(' · ');
}

export function validArchiveTask(s,c,b){
 const x=b.archive;
 if(!x||typeof x!=='object'||Array.isArray(x)||!validReference(s,x.item)||b.supplyMana||b.support||c.requirements||
    Object.keys(x).some(k=>!['kind','item','stationery','compare','passages'].includes(k))||
    (copies(x.kind)?!owns(s.goods.items,x.stationery)||s.goods.items[x.stationery].kind!=='material':Object.hasOwn(x,'stationery')))return false;
 if(illicit(x.kind)?!b.grant:!archiveRights.includes(x.kind))return false;
 const book=readableManuscript(s,x.item);
 if(Object.hasOwn(x,'passages')&&(x.kind!=='study'&&!copies(x.kind)||!selectPassages(s,book,x.passages)))return false;
 if(Object.hasOwn(x,'compare')&&(x.kind!=='consult'||!Array.isArray(x.compare)||!distinctReferences(s,[x.item,...x.compare])))return false;
 if(x.kind!=='consult')return !c.successFacts.length;
 const sources=[book,...(x.compare??[]).map(k=>readableManuscript(s,k))];
 return c.successFacts.length>0&&c.successFacts.every(k=>{
  const f=s.world.facts[k];
  return sources.every(b=>!b.facts.includes(k))&&f.discovery==='resolved'&&f.kind==='fact'&&!f.skillAttainment;
 });
}

// An invitation with fewer rights cannot turn an authorised act into a
// crime. Check accepted permissions at this site at the time of the act.
function permittedElsewhere(s,index,t,art,item,entry,right){
 for(const [key,x] of index.offers){
  const offer=x.offer;
  if(x.state==='accepted'&&x.source===art&&offer.to===t.context.actorId&&offer.archive?.includes(right)&&
     s.targets[key].location===t.location&&covers(offer,item)&&entry.proven.every(k=>offer.proven.includes(k)))return true;
 }
 return false;
}

export function archivePlan(s,index,t,replay){
 const c=t.context,b=c.manifestation,{kind,item,stationery,compare,passages}=b.archive;
 const art=index.found.get(b.foundation),books=index.archives.get(b.foundation);
 if(art.bound||art.anchor&&art.anchor.location!==t.location&&(b.grant||!usesText(kind)))return null;
 const actor=s.actors[c.actorId],stock=s.goods.stocks[c.actorId],source=s.goods.items[item],book=readableManuscript(s,item);
 const grant=b.grant&&index.offers.get(b.grant)?.offer;
 if(b.grant){
  const rights=grant?.archive;
  if(!rights||(illicit(kind)?!rights.some(k=>usesText(k)||k==='copy'):!rights.includes(kind)))return null;
 }
 const items=[item,...(compare??[])];
 for(const key of items){
  if(grant&&!covers(grant,key))return null;
  const entry=books?.get(key);
  if(kind==='contribute'){
   if(entry||!replay&&(!(stock?.[item]>0)||Object.values(s.goods.equipment?.[c.actorId]??{}).includes(item)||
      ordinaryIntegrity(s,item)?.remaining===0))return null;
  }else if(!entry||grant&&!entry.proven.every(k=>b.proven.includes(k)))return null;
  if(illicit(kind)&&permittedElsewhere(s,index,t,art,key,entry,kind==='pirate'?'copy':'take'))return null;
  if(!replay&&usesText(kind)&&!understandsManuscript(actor,readableManuscript(s,key)))return null;
 }
 if(!replay&&removes(kind)&&!Number.isSafeInteger((stock?.[item]??0)+1))return null;
 const archive={kind,title:source.name,passages:book.facts.length};
 const plan={quote:{kind:'archive',archive}};
 if(compare){
  if(c.seconds<items.reduce((n,k)=>n+readableManuscript(s,k).seconds,0))return null;
  archive.compared=compare.map(k=>s.goods.items[k].name);
 }
 const selection=passages?selectPassages(s,book,passages):book;
 if(!selection)return null;
 if(passages)archive.selected=[...passages];
 if(kind==='study'){
  plan.study=selection.facts;
  if(c.seconds<selection.seconds)return null;
 }
 if(!replay&&usesText(kind)&&(plan.study??c.successFacts).every(k=>actor.knowledge.includes(k)))return null;
 if(copies(kind)){
  // Tracing an unfamiliar script does not convey its meaning.
  const cost=personalCopy(s,stationery,selection.facts),key='transcript-'+(s.revision+1);
  if(!cost||c.seconds<cost.seconds||!replay&&(!writingCapacity(s,c.actorId,stationery)||
     !(stock?.[stationery]>=cost.bundles)||owns(s.goods.items,key)||owns(s.targets,'read-'+key)))return null;
  archive.bundles=cost.bundles;
  plan.paper={[stationery]:-cost.bundles};
  plan.transcript=transcriptItem(s,item,passages);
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
  if(!isDeepStrictEqual(actual,plan.transcript))throw Error('invalid transcript provenance');
 }
 if(kind==='contribute'){
  if(!index.archives.has(b.foundation))index.archives.set(b.foundation,new Map());
  index.archives.get(b.foundation).set(item,{proven:b.proven,title:x.title,passages:x.passages});
 }else if(removes(kind)){
  index.archives.get(b.foundation).delete(item);
  const slots=index.forms.get(b.foundation);
  for(const [slot,form] of slots??[])if(references(form.reference).includes(item))slots.delete(slot);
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
