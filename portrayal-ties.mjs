// Private evidence, never a new relationship, memory or permission. Only
// follow the selected actors' records. The caller supplies the bond owner.
const dimensions=['trust','respect','affection','fear','resentment','loyalty','dependence','compatibility'];
const outcomes=new Set(['declined','accepted','accepted-apology','withdrawn','reserved','repaid','released','treated','attacked-hit','attacked-miss']);
const words=text=>' '+text.normalize('NFKC').toLowerCase().replace(/[^\p{L}\p{M}\p{N}'’-]+/gu,' ').trim()+' ';
const person=(entity,id)=>entity?.kind==='person'&&entity.links?.some(x=>x.kind==='actor'&&x.id===id);
const seen=(pair,key)=>key&&pair.every(p=>p.known.has(key));

// A shared account is a pointer to check, never a claim about the pair's
// feelings. Restrict prose recall to named joint activity in a witnessed
// scene. Co-presence, a common listener list and generic mentions do not count.
const joint=/^(?:agreed|argued|competed|disagreed|discussed|fought|gave their names|met|negotiated|played|practised|practiced|promised|raced|sparred|trained|worked) /u;
const directed=/^(?:asked|beat|challenged|confronted|defeated|helped|invited|taught|thanked|warned) /u;
function experience(a,b){
 if(!a.unique||!b.unique)return;
 const smaller=a.recent.length<=b.recent.length?a:b;
 for(const {id,text} of smaller.recent){
  if(!seen([a,b],id))continue;
  for(const [x,y] of [[a.name,b.name],[b.name,a.name]]){
   const pair=x+'and'+y,pos=text.indexOf(pair);
   if(pos>=0&&joint.test(text.slice(pos+pair.length)))return id;
   const at=text.indexOf(x);
   if(at<0)continue;
   const tail=text.slice(at+x.length),verb=directed.exec(tail);
   if(verb&&tail.startsWith(y,verb[0].length-1))return id;
  }
 }
}
function member(s,id,getBonds){
 const actor=s.actors[id],name=words(actor.living?.name??''),known=new Set(actor.knowledge);
 const entities=new Set(),recent=[],last=new Map();
 const register=k=>{if(person(s.world?.entities?.[k],id))entities.add(k);};
 register('person-'+id);
 for(const k of known){
  const f=s.world?.facts?.[k];
  if(f?.kind!=='fact'||f.discovery!=='narrative'||f.passage)continue;
  register(f.entityId);
  if(f.sceneAt!==undefined&&f.text.length<=1200)recent.push({id:k,f});
 }
 recent.sort((a,b)=>b.f.revision-a.f.revision);
 // An event can be important without its target, private words or amount.
 for(const m of (actor.agency?.memory??[]).slice(-32)){
  if(!['interact','request-care','treat','attempt'].includes(m.intent)||!outcomes.has(m.outcome))continue;
  const {intent,outcome,revision}=m;
  last.set(m.actorId,{intent,outcome,revision});
 }
 return {id,name,known,entities,last,agency:actor.agency,bonds:getBonds(id),
  recent:recent.slice(0,24).map(({id,f})=>({id,text:words(f.text)}))};
}
function relation(a,b){
 const r=a.agency?.relationships?.[b.id];
 if(!r)return;
 const entries=dimensions.filter(k=>Number.isInteger(r[k])&&r[k]).map(k=>[k,r[k]]);
 // A first welcome alone can award one trust point.
 if(entries.length&&!(entries.length===1&&r.trust===1))return Object.fromEntries(entries);
}
// Respect a separately disclosed parent fact at each generation. A
// family record known to one relative does not inform another.
function parents(s,pair,id){
 const k=s.kinship?.[id];
 if(!seen(pair,k?.fact))return [];
 return (k.parents??[]).filter(p=>!k.parentFacts?.[p]||seen(pair,k.parentFacts[p]));
}
function family(s,a,b,first){
 const disclosed=id=>parents(s,[a,b],id);
 const left=disclosed(a.id);
 if(left.includes(b.id))return 'child-of';
 if(!first||!left.length)return;
 const right=disclosed(b.id);
 if(left.some(id=>right.includes(id)))return 'shared-parent';
 const grandparents=new Set(left.flatMap(disclosed));
 if(right.some(id=>disclosed(id).some(p=>grandparents.has(p))))return 'shared-grandparent';
}
function linked(s,a,b){
 for(const key of a.entities)for(const l of s.world.entities[key].links)
  if(l.kind==='entity'&&b.entities.has(l.id))return true;
 return false;
}
function bond(a,b){
 const active=a.bonds.filter(x=>x.partner===b.id&&x.status==='active');
 const home=active.find(x=>x.kind==='confirmed');
 return home?(home.marriage?'marriage':'household'):active.some(x=>x.kind==='friendship')?'friendship':undefined;
}
export function castTies(s,viewer,ids,getBonds=()=>[]){
 const keys=[...new Set([...ids,viewer])].filter(id=>Object.hasOwn(s.actors,id)).sort();
 if(keys.length<2)return [];
 const cast=keys.map(id=>member(s,id,getBonds));
 for(const a of cast)a.unique=a.name.trim()!==''&&!cast.some(b=>a!==b&&a.name===b.name);
 const rows=[];
 for(const a of cast)for(const b of cast){
  if(a.id===b.id)continue;
  // Symmetric evidence appears once, preferentially on an NPC's row.
  const first=b.id===viewer||a.id!==viewer&&a.id<b.id;
  const row={from:a.id,to:b.id},kin=family(s,a,b,first);
  const rel=relation(a,b),last=a.last.get(b.id);
  if(rel)row.relationship=rel;
  if(last)row.last=last;
  if(kin)row.family=kin;
  if(linked(s,a,b))row.link='person';
  if(first){
   const active=bond(a,b),fact=experience(a,b);
   if(active)row.bond=active;
   if(fact)row.experience=fact;
  }
  if(Object.keys(row).length>2)rows.push(row);
 }
 // Stable ordering across selection changes. Keep strong ties first and
 // leave room for relationships which do not involve the viewpoint.
 const score=r=>(r.bond||r.family?8:0)+(r.relationship?4:0)+(r.link?3:0)+(r.experience?2:0)+(r.last?1:0);
 const counts=new Map(),chosen=[];
 for(const r of rows.sort((a,b)=>score(b)-score(a)||Number(a.to===viewer)-Number(b.to===viewer))){
  const participants=[r.from,r.to].filter(id=>id!==viewer);
  if(participants.some(id=>counts.get(id)>=3))continue;
  for(const id of participants)counts.set(id,(counts.get(id)??0)+1);
  chosen.push(r);
  if(chosen.length===12)break;
 }
 return chosen;
}
