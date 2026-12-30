// Older accounts have their own order of transmission. Never backdate a
// political transaction, install a ruler or create a genealogy from prose.
import {jurisdictionAt} from './political-geography.mjs';
import {dynasticHistory,dynasticIndex} from './dynastic-history.mjs';
import {familySources} from './national-sources.mjs';
import {nationalSociety} from './national-societies.mjs';

const own=(v,k)=>!!v&&Object.hasOwn(v,k);
const key=k=>typeof k==='string'&&/^[a-z][a-z0-9-]{0,55}$/.test(k)&&!['constructor','prototype'].includes(k);
const rec=x=>!!x&&typeof x==='object'&&!Array.isArray(x);
const text=(x,n)=>typeof x==='string'&&x.trim()===x&&x.length>0&&x.length<=n;
const invalid=()=>{throw Error('invalid dynastic chronicle')};
const categories=['foundation','reign','interregnum','compact','tradition'];
const fields=['org','site','title','period','kind','account','house','holder','after','disputes','revision'];
export function chronicleConnected(s,x){
 const j=jurisdictionAt(s,x.site);
 return [j?.sovereign,j?.administration].includes(x.org)||
  s.world.entities[x.org]?.links.some(l=>l.kind==='entity'&&l.id===x.site)||
  s.world.entities[x.site]?.links.some(l=>l.kind==='entity'&&l.id===x.org);
}
export function validateChronicles(s){
 if(!own(s,'dynasticChronicles'))return;
 const rows=s.dynasticChronicles;
 if(!rec(rows)||!Object.keys(rows).length)invalid();
 for(const [id,x] of Object.entries(rows)){
  if(!key(id)||!rec(x)||!Object.keys(x).every(k=>fields.includes(k))||
     !Number.isSafeInteger(x.revision)||x.revision<1||x.revision>s.revision||
     !text(x.org,80)||!own(s.organisations,x.org)||!own(s.world?.entities,x.org)||
     !text(x.site,80)||!own(s.world.entities,x.site)||!text(x.title,120)||!text(x.period,100)||
     !text(x.account,1200)||!categories.includes(x.kind)||
     own(x,'house')&&(!text(x.house,80)||s.families?.[x.house]?.organisation!==x.org)||
     own(x,'holder')&&(x.kind!=='reign'||!text(x.holder,100))||
     own(x,'disputes')&&(x.kind!=='tradition'||own(x,'after')))invalid();
  for(const field of ['after','disputes'])if(own(x,field)){
   const y=rows[x[field]];
   if(!key(x[field])||!y||y.org!==x.org||y.revision>x.revision||
      field==='disputes'&&y.kind==='tradition')invalid();
  }
 }
 // Follow references once, including multiple entries in the same batch.
 const checked=new Set();
 for(const start of Object.keys(rows)){
  const trail=new Set();
  for(let id=start;id&&!checked.has(id);id=rows[id].after??rows[id].disputes){
   if(trail.has(id))invalid();
   trail.add(id);
  }
  for(const id of trail)checked.add(id);
 }
}
export function registerChronicles(s,entries){
 if(!rec(entries)||!Object.keys(entries).length||Object.keys(entries).length>40)invalid();
 const rows={...s.dynasticChronicles};
 for(const [id,x] of Object.entries(entries)){
  if(!key(id)||own(rows,id)||!rec(x)||own(x,'revision'))invalid();
  rows[id]={...structuredClone(x),revision:s.revision};
 }
 validateChronicles({...s,dynasticChronicles:rows});
 // At registration the archive must actually belong to this polity.
 // A later conquest cannot make an old record cease to exist.
 for(const id of Object.keys(entries))if(!chronicleConnected(s,rows[id]))invalid();
 s.dynasticChronicles=rows;
 return Object.keys(entries);
}

function accounts(s,org){
 const rows=s.dynasticChronicles??{},seen=new Set(),list=[];
 for(const [id,r] of Object.entries(rows)){
  if(r.org!==org||seen.has(id))continue;
  const batch=[];
  for(let k=id;k&&!seen.has(k);k=rows[k].after??rows[k].disputes){
   seen.add(k);batch.push({id:k,...rows[k]});
  }
  list.push(...batch.reverse());
 }
 return list;
}
// Only the explicit, trusted survey pays for a full cross-country read.
export function nationalSurvey(s){
 const index=dynasticIndex(s),polities=[],lines=[];
 const sovereigns=new Set(Object.values(s.politicalGeography?.provinces??{}).map(p=>p.sovereign));
 const offices=new Set([...sovereigns,...index.families.keys(),...index.transitions.keys(),
  ...Object.values(s.dynasticChronicles??{}).map(x=>x.org)]);
 for(const org of sovereigns){
  const nation=nationalSociety(s,org);
  if(nation)polities.push(nation);
 }
 for(const org of offices){
  const history=dynasticHistory(s,org,index);
  if(history)lines.push({...history,sources:familySources(s,org),chronicles:accounts(s,org)});
 }
 return {polities,lines};
}
