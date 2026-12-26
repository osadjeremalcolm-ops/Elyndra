// A public account is carried by someone who consulted the original.
// The second village acquires a dated copy, never a new sovereign, a
// qualification or permission to enter the institution described in it.
import {homelandFact} from './homeland-registry.mjs';
import {createHash} from 'node:crypto';
import {isDeepStrictEqual} from 'node:util';
import {annihilatedLocation,regionAt,terrainCondition} from './world-scope.mjs';
import {culturalPlaces} from './cultural-life.mjs';
import {populationCanConverse} from './population.mjs';
import {artifactSpiritActive} from './runic-host.mjs';
import {feralRush} from './ancestral-gifts.mjs';
import {speakingBeast} from './beast-speech.mjs';

const own=(o,k)=>!!o&&Object.hasOwn(o,k);
const places=new Set(['settlement','city','town','village','district','estate','port','academy','camp','archive']);
const publicKinds=new Set([...places,'community','kingdom','guild','organisation','region','religious-order',
 'church','military-order','merchant-house','noble-house','royal-house','house','sect','ancestral-order','spirit-order']);
const rates={'memory-study':[180,1],'memory-tradition':[300,2],'memory-deposit':[600,3],'memory-consult':[120,1]};
const plain=f=>f?.discovery==='narrative'&&Object.keys(f).every(k=>['text','revision','entityId','discovery','kind'].includes(k));
const copyId=(site,key)=>'fact-civic-copy-'+createHash('sha256').update(JSON.stringify([site,key])).digest('hex').slice(0,32);
const invalid=()=>{throw Error('invalid civic record')};
function canVisit(s,id){
 const a=s.actors?.[id],place=a?.location;
 return a?.living?.health.hp>0&&s.world?.entities?.[place]&&!a.possession&&!s.lifecycles?.[id]?.death&&
  !s.reincarnations?.[id]&&!s.otherworld?.[id]?.released&&!place.startsWith('absent-')&&
  !feralRush(s,id)&&artifactSpiritActive(s,id)&&populationCanConverse(s,id)&&(!a.wildlife||speakingBeast(s,id))&&
  !annihilatedLocation(s,place)&&terrainCondition(s,regionAt(s,place))>0;
}
// Reuse the public whitelist on the actual notice. In particular, a
// personal archive, a secret teaching, a named biography or an unsent
// political dispatch is not public just because it mentions a town.
function eligible(s,key){
 const f=s.world.facts[key],e=s.world.entities[f?.entityId];
 if(!plain(f)||f.kind!=='fact'||!publicKinds.has(e?.kind)||e.links?.some(l=>l.kind==='actor'&&e.kind==='archive')||
    s.geopolitics?.annals?.[key]||key.startsWith('fact-civic-copy-'))return;
 if(key.startsWith('fact-era-transition-'))return 'predecessor';
 if(key.startsWith('fact-culture-'))return 'custom';
 if(key.startsWith('fact-era-history-'))return;
 if(key==='fact-'+f.entityId&&['kingdom','community','guild','house','noble-house','religious-order',
    'organisation','military-order','academy','church','sect','merchant-house'].includes(e.kind))return 'charter';
 if(/-(history|charter|three-fires|old-ways|observance|lineage)$/.test(key))return 'history';
}
const desk=(s,place)=>places.has(s.world.entities[place]?.kind)||
 Object.values(s.civilianSettlements??{}).some(v=>v.location===place&&v.resident>0);
function publicSource(t,place){
 const c=t?.context;
 return t?.location===place&&c?.publicNotice===true&&!t.secret&&!t.opportunity&&!c.actorId&&!c.cost&&c.uses===1&&
  !c.requiresKnowledge?.length&&!c.requirements&&!c.check&&!c.method;
}
function sourceBook(s,place){
 const sources=new Map();
 if(!desk(s,place))return sources;
 for(const [notice,t] of Object.entries(s.targets??{})){
  if(!publicSource(t,place))continue;
  for(const key of t.context.successFacts){
   const type=eligible(s,key);
   if(type&&!sources.has(key))sources.set(key,{type,notice});
  }
 }
 // WG-02 annals preserve a local or world opening. A disputed oral
 // account is always a belief and requires knowledge of its dated source.
 const region=regionAt(s,place),world=s.worldScopes?.[region]?.parent;
 const links=s.world.entities[place].links??[];
 const scopes=new Set([region,world].filter(Boolean));
 for(const l of links)if(l.kind==='entity'&&['region','world'].includes(s.worldScopes?.[l.id]?.kind))scopes.add(l.id);
 // The five older court cities link to a kingdom rather than a region.
 // Only use a connected realm whose geography confirms a single world.
 if(!scopes.size){
  const kingdoms=new Set([...culturalPlaces(s,place)].filter(k=>s.world.entities[k]?.kind==='kingdom'));
  const worlds=new Set();
  for(const [id,row] of Object.entries(s.worldScopes??{})){
   if(row.kind==='region'&&s.world.entities[id]?.links.some(l=>l.kind==='entity'&&kingdoms.has(l.id)))worlds.add(row.parent);
  }
  if(worlds.size===1)scopes.add([...worlds][0]);
 }
 for(const scope of scopes){
  const archive='era-history-'+scope,base='fact-'+archive,e=s.world.entities[archive];
  if(e?.kind!=='archive'||!e.links.some(l=>l.kind==='entity'&&l.id===scope)||e.links.some(l=>l.kind==='actor'))continue;
  const f=s.world.facts[base];
  if(!plain(f)||f.entityId!==archive||f.kind!=='fact')continue;
  sources.set(base,{type:'opening',archive});
  const k=base+'-tradition',v=s.world.facts[k];
  if(plain(v)&&v.entityId===archive&&v.kind==='belief')sources.set(k,{type:'tradition',archive,requires:base});
 }
 return sources;
}
const ledger=()=>({studies:{},copies:{}});
// A direct reading can be carried in the same manner as other public
// history. A listener who merely hears a retelling never gains this credit.
function visit(rows,x,revision){
 const {actorId:id,location:origin,subject,at}=x,key=homelandFact(origin,subject);
 const studies=rows.studies[id]??={};
 if(!own(studies,key))studies[key]={origin,type:'custom',at,revision};
}
export function rememberVisit(s,x){
 visit(s.civilMemory??=ledger(),x,s.revision);
}
function describe(s,key,type){
 const f=s.world.facts[key],name=s.world.entities[f.entityId].name;
 return ({opening:'Consult the opening chronicle of ',tradition:'Hear a disputed older account from ',
  custom:'Study a public custom of ',predecessor:'Read the predecessor account kept by ',
  history:'Trace the public history of ',charter:'Study the charter of '})[type]+name;
}
function caption(s,record){
 const f=s.world.facts[record.source];
 const place=s.world.entities[record.origin].name;
 return {entityId:record.place,kind:f.kind,discovery:'narrative',revision:record.revision,
  text:(f.kind==='belief'?'A disputed tradition carried from ':'A historical copy carried from ')+place+'. '+f.text};
}
function price(kind,h){
 const [seconds,effort]=rates[kind];
 return {seconds,stamina:own(h,'stamina')?effort:0,cost:0};
}
export function settlementMemory(s,id){
 const options=[],known=[],out={options,known};
 if(!canVisit(s,id))return out;
 const a=s.actors[id],place=a.location,h=a.living.health;
 if(!desk(s,place))return out;
 const book=sourceBook(s,place),rows=s.civilMemory,studies=rows?.studies?.[id]??{};
 function add(kind,subject,description){
  const p=price(kind,h);
  if(!Number.isSafeInteger(s.time+p.seconds)||p.stamina&&
    (p.stamina>h.stamina||h.injuries?.some(i=>i.blocks?.includes('exertion'))))return;
  options.push({kind,subject,description:description.slice(0,540),...p});
 }
 for(const [key,source] of book){
  if(source.requires&&!a.knowledge.includes(source.requires))continue;
  if(own(studies,key))continue;
  add(source.requires?'memory-tradition':'memory-study',key,describe(s,key,source.type));
 }
 for(const [key,v] of Object.entries(studies)){
  if(!a.knowledge.includes(key))continue;
  known.push({fact:key,type:v.type,place:v.origin,at:v.at});
  if(v.origin===place||book.has(key)||own(s.world.facts,copyId(place,key)))continue;
  add('memory-deposit',key,'Leave an attributed '+(v.type==='tradition'?'oral tradition':'copy')+' from '+s.world.entities[v.origin].name);
 }
 for(const [key,v] of Object.entries(rows?.copies??{})){
  if(a.knowledge.includes(key))known.push({fact:key,type:v.type,place:v.place,origin:v.origin,at:v.at});
  else if(v.place===place)add('memory-consult',key,'Consult a '+(v.type==='tradition'?'tradition':'copy')+' carried from '+s.world.entities[v.origin].name);
 }
 return out;
}
function record(s,rows,x,revision,reading){
 const {subject:k,actorId:id,kind,location:place,at}=x;
 if(!own(s.actors,id)||!own(s.world.entities,place)||!own(s.world.facts,k)||!own(rates,kind)||x.path!==undefined)invalid();
 const f=s.world.facts[k],a=s.actors[id],studies=rows.studies[id];
 if(f.revision>=revision)invalid();
 if(kind==='memory-study'||kind==='memory-tradition'){
  const ref=reading.get(k);
  if(!ref||own(studies,k)||ref.type!==x.type||ref.requires&&!a.knowledge.includes(ref.requires)||
     !!ref.requires!==(kind==='memory-tradition'))invalid();
  if(ref.archive?x.evidence!==ref.archive:!publicSource(s.targets[x.evidence],place)||
     !s.targets[x.evidence].context.successFacts.includes(k))invalid();
  (rows.studies[id]??={})[k]={origin:place,type:ref.type,at,revision};
 }else if(kind==='memory-deposit'){
  const v=studies?.[k],key=copyId(place,k);
  if(!v||v.origin===place||v.type!==x.type||v.at>at||v.origin!==x.origin||x.copy!==key||
     !a.knowledge.includes(k)||own(rows.copies,key))invalid();
  rows.copies[key]={source:k,type:v.type,origin:v.origin,place,at,revision,carrier:id};
 }else{
  const copy=rows.copies[k];
  if(!copy||copy.place!==place||copy.at>at||copy.origin!==x.origin||copy.type!==x.type||
     !isDeepStrictEqual(f,caption(s,copy)))invalid();
 }
}
export function settleMemory(s,o){
 const {kind,subject:k,actorId:id}=o,a=s.actors[id],location=a.location;
 const rows=s.civilMemory??=ledger(),reading=sourceBook(s,location),x={location};
 if(kind==='memory-deposit'){
  const source=rows.studies[id]?.[k];
  x.type=source?.type;x.origin=source?.origin;x.copy=copyId(location,k);
  if(own(s.world.facts,x.copy)||reading.has(k))invalid();
 }else if(kind==='memory-consult'){
  const v=rows.copies[k];
  x.type=v?.type;x.origin=v?.origin;
  if(a.knowledge.includes(k))invalid();
 }else{
  const ref=reading.get(k);
  x.type=ref?.type;x.evidence=ref?.archive??ref?.notice;
 }
 record(s,rows,{...o,...x,at:s.time},s.revision,reading);
 if(x.copy)s.world.facts[x.copy]=caption(s,rows.copies[x.copy]);
 x.learned=[x.copy??k].filter(key=>!a.knowledge.includes(key));
 a.knowledge.push(...x.learned);
 return x;
}
export function validateMemory(s,results){
 const rows=ledger(),books=new Map();
 let found=false;
 for(const r of results){
  const x=r.civic;
  if(x?.kind==='homeland-visit'){
   visit(rows,x,r.revision);found=true;continue;
  }
  if(!x?.kind?.startsWith('memory-'))continue;
  const {actorId:id,location,subject:k,targetId,kind,at}=x,a=s.actors[id];
  if(!a||!own(rates,kind)||!r.success||r.roll!==null||!Number.isSafeInteger(at)||at<r.elapsed||at>s.time||
     own(x,'copy')!==(kind==='memory-deposit')||own(x,'origin')!==['memory-deposit','memory-consult'].includes(kind)||
     own(x,'evidence')!==['memory-study','memory-tradition'].includes(kind)||
     s.targets[targetId]?.location!==location||!Array.isArray(x.learned)||x.learned.length>1)invalid();
  const p=price(kind,a.living.health);
  if(r.elapsed!==p.seconds||r.manaDelta!==0||(r.staminaDelta??0)!==-p.stamina)invalid();
  if(!books.has(location))books.set(location,sourceBook(s,location));
  record(s,rows,x,r.revision,books.get(location));
  const key=x.copy??k;
  if(!a.knowledge.includes(key)||x.learned.some(v=>v!==key)||
    !isDeepStrictEqual(x.learned,r.discovery?.learned??[])||
    (kind==='memory-deposit'||kind==='memory-consult')&&x.learned.length!==1||
    x.copy&&!isDeepStrictEqual(s.world.facts[x.copy],caption(s,rows.copies[x.copy])))invalid();
  found=true;
 }
 if(found?!isDeepStrictEqual(rows,s.civilMemory):own(s,'civilMemory'))invalid();
}
