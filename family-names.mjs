// Private, derived from current world records. Never grant family membership,
// knowledge, a title or inheritance on the strength of a spelling.
const entries=o=>Object.entries(o??{});
const own=(o,k)=>o!=null&&Object.hasOwn(o,k);
const obj=o=>o!==null&&typeof o==='object'&&!Array.isArray(o);
const label=x=>typeof x==='string'&&x.trim().length>0&&x.length<=160;
const clean=x=>String(x??'').normalize('NFKC').trim().replace(/\s+/gu,' ').replace(/[’‘]/gu,"'").replace(/[‐‑]/gu,'-');
const key=x=>clean(x).toLowerCase();
const withoutTitle=x=>clean(x).replace(/^(?:master|mistress|captain|sir|dame|lord|lady|elder|doctor|professor|general|prince|princess)\s+/iu,'');
const textKey=x=>' '+key(x).replace(/[^\p{L}\p{M}\p{N}'-]+/gu,' ').trim()+' ';
const includes=(text,name)=>textKey(text).includes(textKey(name));
export function familySurname(label){
 return clean(label).replace(/^(?:house|family|clan|lineage)(?: of)?\s+/iu,'')
  .replace(/\s+(?:house|family|clan|lineage)$/iu,'').split(',')[0].trim();
}
function last(name){
 const words=withoutTitle(name).split(' ');
 return words.length>1?words.at(-1):'';
}
const actorsOf=e=>e?.links?.filter(l=>l.kind==='actor').map(l=>l.id)??[];
const isPerson=e=>e?.kind==='person';
const isFamily=e=>['family','clan','house','noble-house','royal-house'].includes(e?.kind);
const familyOf=(s,id)=>s.kinship?.[id]?.houses??[];
const intro=/\b(?:full names?|confirmed that exact name|family names?|surnames?|gave (?:his|her|their) names?|introduced (?:himself|herself|themselves) as)\b/i;
const proper=/^(?:Master |Mistress |Lady |Lord )?([\p{Lu}][\p{L}\p{M}'-]+) ([\p{Lu}][\p{L}\p{M}'-]+)(?=$|[\s.,:;’'])/u;
// A linked opening biography or a clear introduction can carry an older
// actor's surname even when the display label is only their given name.
function opening(name,text){
 const given=withoutTitle(name);
 if(!given||given.includes(' '))return;
 const m=proper.exec(clean(text));
 return m&&key(given)===key(m[1])?m[1]+' '+m[2]:undefined;
}
function namedPairs(text){
 if(!intro.test(text))return [];
 const result=[];
 for(const sentence of clean(text).split(/[.!?]\s+/u)){
  if(!intro.test(sentence))continue;
  for(const m of sentence.matchAll(/(?:^|[^\p{L}'-])(\p{Lu}[\p{L}\p{M}'-]+) (\p{Lu}[\p{L}\p{M}'-]+)(?=$|[^\p{L}'-])/gu))
   result.push([m[1],m[1]+' '+m[2]]);
 }
 return result;
}
const basic=x=>typeof x==='string'?{name:x}:x;
export function validatePersonalNames(s,f){
 if(!obj(f.names)||!entries(f.names).length||entries(f.names).length>16||f.kind!=='fact'||f.discovery!=='narrative')
  throw Error('invalid personal names');
 for(const [id,x] of entries(f.names)){
  const n=basic(x),registered=s.actors?.[id]?.living?.name;
  if(!own(s.actors,id)||!registered||!obj(n)||Object.keys(n).some(k=>!['name','surname'].includes(k))||
     !label(n.name)||!includes(f.text,n.name)||!includes(n.name,withoutTitle(registered))||
     (own(n,'surname')&&(!label(n.surname)||!includes(n.name,n.surname)||key(n.surname)===key(n.name)||key(n.surname)===key(registered)))||
     !last(n.name))throw Error('invalid personal name');
 }
}
function persons(s){
 const links=new Map(),history=new Map(),given=new Map();
 for(const [id,e] of entries(s.world?.entities)){
  if(!isPerson(e))continue;
  for(const a of actorsOf(e))links.set(a,id);
 }
 for(const [id,a] of entries(s.actors)){
  const n=key(withoutTitle(a.living?.name));
  if(!n||n.includes(' '))continue;
  if(!given.has(n))given.set(n,[]);
  given.get(n).push(id);
 }
 const add=(id,name,fact,surname)=>{
  if(!history.has(id))history.set(id,[]);
  history.get(id).push({name,fact,surname});
 };
 for(const [id,f] of entries(s.world?.facts)){
  if(f.kind!=='fact'||f.discovery!=='narrative'||f.passage)continue;
  if(f.names){
   for(const [a,x] of entries(f.names))add(a,basic(x).name,id,basic(x).surname);
   continue;
  }
  const e=s.world.entities[f.entityId];
  if(isPerson(e)){
   for(const a of actorsOf(e)){
    const name=opening(s.actors[a]?.living?.name,f.text);
    if(name)add(a,name,id);
   }
  }
  for(const [first,name] of namedPairs(f.text)){
   const ids=given.get(key(first));
   if(!ids)continue;
   // A mention of a namesake is not an identification. Only associate
   // an ambiguous old introduction when a single participant learned it.
   const witnesses=ids.filter(a=>s.actors[a].knowledge?.includes(id));
   if(witnesses.length===1)add(witnesses[0],name,id);
  }
 }
 return {links,history,given};
}

export function familyNameIndex(s={}){
 const full=new Map(),families=new Map(),byActor=new Map(),places=new Map();
 const put=(map,k,row)=>{if(k){if(!map.has(k))map.set(k,[]);map.get(k).push(row);}};
 const index=row=>{
  if(row.name)put(full,key(withoutTitle(row.name)),row);
  if(row.surname)put(families,key(row.surname),row);
  if(row.actorId)put(byActor,row.actorId,row);
 };
 const {links,history,given}=persons(s);
 for(const [id,a] of entries(s.actors)){
  if(!a.living?.name||a.wildlife)continue;
  const person=s.world?.entities?.[links.get(id)],houses=familyOf(s,id);
  const locations=new Set([a.location,s.populationOrigins?.[id]?.location].filter(Boolean));
  for(const h of houses)put(places,h,a.location);
  // A trip should not erase a resident's home from the name check.
  for(const l of person?.links??[])if(l.kind==='entity'&&['settlement','site','city','village','town','location'].includes(s.world.entities[l.id]?.kind))
   locations.add(l.id);
  const row={actorId:id,houses,locations,summary:person?.summary,fact:s.kinship?.[id]?.fact??s.backgrounds?.[id]?.events?.[0]?.fact};
  const seen=new Set();
  function record(name,fact,surname=last(name)){
   if(!name||seen.has(key(name)))return;
   seen.add(key(name));
   index({...row,name,surname,fact:fact??row.fact});
  }
  for(const x of history.get(id)??[])record(x.name,x.fact,x.surname);
  record(a.living.name);
  record(person?.name);
  record(opening(a.living.name,person?.summary));
 }
 for(const [id,e] of entries(s.world?.entities)){
  const family=own(s.families,id)||isFamily(e);
  if(!family&&(!isPerson(e)||actorsOf(e).length))continue;
  const locations=new Set([...(places.get(id)??[]),...(e.links??[]).filter(l=>l.kind==='entity').map(l=>l.id)]);
  const name=e.name;
  index({entityId:id,locations,houses:family?[id]:[],summary:e.summary,
   ...(family?{surname:familySurname(name)}:{name,surname:last(name)})});
 }
 const local=(row,location)=>!location||!row.locations.size||row.locations.has(location);
 const matches=(map,k,location)=>(map.get(key(k))??[]).filter(r=>local(r,location));
 function find(name,location,surname=last(name)){
  return [...new Set([...matches(full,withoutTitle(name),location),...matches(families,surname,location)])];
 }
 return {find,byActor,given,index,
  hasName:(name,location)=>matches(full,withoutTitle(name),location).length>0,
  hasSurname:(surname,location)=>matches(families,surname,location).length>0,
  reserve:(name,location,surname=last(name))=>index({name,surname,houses:[],locations:new Set(location?[location]:[])})};
}

function knownName(index,id,name){
 const records=index.byActor.get(id)??[];
 return records.some(r=>key(withoutTitle(r.name))===key(withoutTitle(name)));
}
function establishedHouse(person,s){
 return person.houses.some(id=>own(s.families,id)&&key(familySurname(s.world.entities[id]?.name))===key(person.surname));
}
function reasonFor(person,other,kin,s){
 const {actorId,entityId,houses,name}=person;
 if(actorId&&other.actorId===actorId||entityId&&other.entityId===entityId)return;
 if(name&&other.name&&key(withoutTitle(name))===key(withoutTitle(other.name)))return 'full-name';
 // Another branch (or an unrelated namesake) does not prevent an
 // acknowledged member of a recorded house from using its surname.
 if(houses.some(id=>other.houses.includes(id))||establishedHouse(person,s))return;
 if(actorId&&other.actorId){
  const parents=kin(actorId)?.parents??[],theirParents=kin(other.actorId)?.parents??[];
  if(parents.includes(other.actorId)||theirParents.includes(actorId)||parents.some(id=>theirParents.includes(id)))return;
 }
 return 'surname';
}

// A GM-only query. Return evidence for a human judgement, never inferred ties.
// Unlocated names stay visible, while a distant surname alone is advisory.
export function checkFamilyName(s,viewer,query){
 if(!obj(query)||Object.keys(query).some(k=>!['actorId','name','surname','location'].includes(k))||
    own(query,'actorId')&&(!label(query.actorId)||!s.actors[query.actorId]?.living)||
    own(query,'location')&&(!label(query.location)||!own(s.world.entities,query.location)&&query.location!==s.actors[viewer]?.location)||
    own(query,'name')&&!label(query.name)||own(query,'surname')&&!label(query.surname)||
    !query.name&&!query.surname)throw Error('invalid family name query');
 const {name='',surname=last(name),actorId,location=s.actors[actorId]?.location??s.actors[viewer].location}=query;
 const index=familyNameIndex(s),houses=familyOf(s,actorId),person={name,surname,actorId,houses};
 const samePlace=r=>!r.locations.size||r.locations.has(location);
 const found=index.find(name,undefined,surname);
 const matches=found.map(row=>{
  const conflict=reasonFor(person,row,id=>s.kinship?.[id],s);
  const history=[...new Set([row.fact,s.kinship?.[row.actorId]?.fact].filter(Boolean))];
  return {actorId:row.actorId,entityId:row.entityId,name:row.name,surname:row.surname,local:samePlace(row),
   conflict:conflict==='full-name'||samePlace(row)?conflict:undefined,
   summary:row.summary?.slice(0,350),houses:row.houses,
   history:history.map(id=>({id,text:s.world.facts[id]?.text.slice(0,300)}))};
 }).sort((a,b)=>Number(b.conflict==='full-name')-Number(a.conflict==='full-name')||Number(!!b.conflict)-Number(!!a.conflict)||Number(b.local)-Number(a.local));
 return {name,surname,location,available:!matches.some(r=>r.conflict),matches:matches.slice(0,12),total:matches.length};
}

// Run only for proposed changes. Established saves can contain historical
// namesakes. A repeated request is handled by the engine before registration.
export function checkNameRegistration(s,b){
 const facts=entries(b.facts).filter(([,f])=>f?.kind==='fact'&&f.discovery==='narrative'&&!f.passage);
 const entities=entries(b.entities).filter(([,e])=>isPerson(e)||isFamily(e));
 const naming=facts.filter(([,f])=>f.names||intro.test(f.text)||
  isPerson(b.entities?.[f.entityId]??s.world.entities[f.entityId])&&proper.test(clean(f.text)));
 if(!b.nameDistinctions&&!entities.length&&!naming.length&&!Object.keys(b.actors??{}).length)return;
 const index=familyNameIndex(s),pending=new Map(),kin=id=>b.kinship?.[id]??s.kinship?.[id];
 const actor=id=>b.actors?.[id]??s.actors[id];
 const entity=id=>b.entities?.[id]??s.world.entities[id];
 function propose(id,name,surname=last(name),entityId){
  if(!label(name)||!surname||knownName(index,id,name))return;
  const who=actor(id);
  if(id&&(!who?.living||who.wildlife))return;
  const location=who?.location??entity(entityId)?.links?.find(l=>l.kind==='entity')?.id;
  const candidate={actorId:id,entityId,name,surname,location,houses:kin(id)?.houses??[]};
  const owner=id?'actor:'+id:'person:'+entityId;
  if(pending.has(owner)&&key(withoutTitle(pending.get(owner).name))!==key(withoutTitle(name)))
   throw Error('conflicting personal names');
  pending.set(owner,candidate);
 }
 for(const [id,a] of entries(b.actors)){
  const given=key(withoutTitle(a?.living?.name));
  if(given&&!given.includes(' ')){
   if(!index.given.has(given))index.given.set(given,[]);
   index.given.get(given).push(id);
  }
  propose(id,a?.living?.name);
 }
 for(const [id,e] of entities){
  if(!isPerson(e))continue;
  const links=actorsOf(e);
  if(!links.length)propose(undefined,e.name,last(e.name),id);
  for(const a of links){
   propose(a,e.name);
   propose(a,opening(actor(a)?.living?.name,e.summary));
  }
 }
 for(const [,f] of naming){
  if(f.names){
   for(const [id,v] of entries(f.names)){
    const {name,surname}=basic(v)??{};
    const established=index.byActor.get(id)??[];
    if(established.some(r=>r.surname)&&!knownName(index,id,name))
     throw Error('use established personal name');
    propose(id,name,surname);
   }
   continue;
  }
  const e=entity(f.entityId);
  if(isPerson(e))for(const id of actorsOf(e))propose(id,opening(actor(id)?.living?.name,f.text));
  for(const [given,name] of namedPairs(f.text)){
   const ids=index.given.get(key(given))??[];
   if(ids.length===1){
    if((index.byActor.get(ids[0])??[]).some(r=>r.surname)&&!knownName(index,ids[0],name))
     throw Error('use established personal name');
    propose(ids[0],name);
   }
   else if(ids.length>1)throw Error('ambiguous introduction: supply names by actor');
  }
 }
 if(own(b,'nameDistinctions')&&(!obj(b.nameDistinctions)||!entries(b.nameDistinctions).length))
  throw Error('invalid name distinction');
 const distinguished=new Set();
 for(const [id,fact] of entries(b.nameDistinctions)){
  const row=pending.get('actor:'+id),f=b.facts?.[fact]??s.world.facts[fact];
  if(!row||typeof fact!=='string'||f?.kind!=='fact'||f.discovery!=='narrative'||f.passage||
     !actorsOf(entity(f.entityId)).includes(id)||!includes(f.text,row.name))
   throw Error('a distinct family requires its own named biography');
  distinguished.add(id);
 }
 for(const row of pending.values()){
  const {actorId,name,surname,location}=row;
  for(const other of index.find(name,undefined,surname)){
   const conflict=reasonFor(row,other,kin,s);
   if(conflict==='full-name')throw Error('duplicate full name: check existing person');
   if(conflict&&(!location||!other.locations.size||other.locations.has(location))&&!distinguished.has(actorId))
    throw Error('local surname in use: check family history');
  }
  index.index({...row,locations:new Set(location?[location]:[])});
 }
}
