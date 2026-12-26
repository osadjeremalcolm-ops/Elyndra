// Anonymous district residents share the existing civilian headcount.
// Count a person once by primary body. Secondary ancestry is an attribute
// of the same row. No name, age, loyalty or family is inferred from it.
import {racialProfile,validSubtype,validMixedHeritage} from './species.mjs';

const pools=['resident','displaced','allocated'];
const record=x=>x&&typeof x==='object'&&!Array.isArray(x);
const invalid=()=>{throw Error('invalid community roll')};
const sum=x=>Object.values(x).reduce((n,w)=>n+w,0);
const add=(x,k,n)=>{if(n)x[k]=(Object.hasOwn(x,k)?x[k]:0)+n;};
function profile(s,key){
 const parts=key.split('/'),[race,subtype]=parts;
 if(parts.length>2||!racialProfile(race,s)||parts.length===2&&!validSubtype(race,subtype,s))invalid();
 return {race,...(subtype?{subtype}:{})};
}
function identity(s,key){
 if(key==='?')return {};
 const parts=key.split('+'),first=profile(s,parts[0]);
 if(parts.length===1)return first;
 const other=profile(s,parts[1]);
 if(parts.length!==2||!validMixedHeritage(first.race,first.subtype,other,s))invalid();
 return {...first,mixedHeritage:other};
}
function check(s,c,roll){
 if(!record(roll)||Object.keys(roll).length!==pools.length)invalid();
 for(const pool of pools){
  const rows=roll[pool];
  if(!Object.hasOwn(roll,pool)||!record(rows))invalid();
  for(const [key,count] of Object.entries(rows)){
   if(!Number.isSafeInteger(count)||count<=0)invalid();
   identity(s,key);
  }
  if(sum(rows)!==c[pool])invalid();
 }
}
export function validateCommunities(s,c){
 if(Object.hasOwn(c,'communities'))check(s,c,c.communities);
}
export function registerCommunities(s,rolls){
 if(!record(rolls)||!Object.keys(rolls).length)invalid();
 for(const [id,entry] of Object.entries(rolls)){
  const c=s.civilianSettlements?.[id];
  if(!Object.hasOwn(s.civilianSettlements??{},id)||Object.hasOwn(c,'communities'))invalid();
  check(s,c,entry);
 }
 for(const [id,entry] of Object.entries(rolls)){
  s.civilianSettlements[id].communities=structuredClone(entry);
 }
 return Object.keys(rolls);
}
const unlisted=n=>n?{'?':n}:{};
function fill(c){
 return Object.fromEntries(pools.map(pool=>[pool,unlisted(c[pool])]));
}
// Systematic proportional sampling rounds each row by at most one.
// Rotate the starting point by cohort, so small transfers and births
// do not always choose the largest group. Never consume gameplay RNG.
function sample(rows,n,tag){
 const size=sum(rows),out={};
 if(!n)return out;
 if(!size)return unlisted(n);
 let hash=2166136261;
 for(const ch of tag)hash=Math.imul(hash^ch.charCodeAt(0),16777619);
 let carry=(hash>>>0)%size;
 for(const k of Object.keys(rows).sort()){
  const part=rows[k]*n+carry;
  add(out,k,Math.floor(part/size));carry=part%size;
 }
 return out;
}
function take(rows,n,tag){
 const out=sample(rows,n,tag);
 for(const [k,w] of Object.entries(out)){
  if(!(rows[k]>=w))invalid();
  if((rows[k]-=w)===0)delete rows[k];
 }
 return out;
}
function deposit(dest,items){
 for(const [k,n] of Object.entries(items))add(dest,k,n);
}
export function shiftCommunity(c,from,to,n,day){
 if(!c.communities||!n)return;
 const rows=c.communities[from??'resident'];
 const tag=[c.location,day,from,to,sum(rows)].join('/');
 const group=from?take(rows,n,tag):sample(rows,n,tag);
 if(to)deposit(c.communities[to],group);
}
export function moveCommunity(c,d,pool,n,day,founding){
 if(!c.communities&&!d.communities)return;
 const items=c.communities?take(c.communities[pool],n,[c.location,day,d.location,c[pool]].join('/')):unlisted(n);
 // A newly chartered settlement already includes its first arrivals in
 // the civilian roll. Only pre-existing residents need an unknown entry.
 if(!d.communities)d.communities=fill(d);
 if(founding)d.communities[pool]={};
 deposit(d.communities[pool],items);
}
export function communityBreakdown(s,c,partial=false){
 if(!c.communities&&!partial)return;
 const counts=c.communities??fill(c);
 const primary={},secondary={},subtypes={},rows=[];
 let unknown=0,total=0,mixed=0;
 for(const pool of pools)for(const [key,count] of Object.entries(counts[pool])){
  const body=identity(s,key);
  total+=count;
  if(!body.race)unknown+=count;
  else{
   add(primary,body.race,count);
   if(body.subtype)add(subtypes,body.subtype,count);
   if(body.mixedHeritage){mixed+=count;add(secondary,body.mixedHeritage.race,count);}
  }
  rows.push({pool,...body,count});
 }
 return {total,unknown,mixed,primary,secondary,subtypes,rows};
}
export function aggregateCommunity(group,report){
 const out=group.communities??={total:0,unknown:0,mixed:0,primary:{},secondary:{},subtypes:{}};
 for(const k of ['total','unknown','mixed'])out[k]+=report[k];
 for(const k of ['primary','secondary','subtypes'])deposit(out[k],report[k]);
}
// Keep evidence of a person's body apart from residence. Household
// membership and local representation imply neither kinship nor consent.
export function communityTies(s,id,atlas){
 const a=s.actors[id],l=a.living;
 const kind=s.spirits?.[id]?'spirit':l?.race?'recorded':l?.origin==='mortal'?'unrecorded':l?.origin??'unknown';
 const line=kind==='recorded'?[l.race,l.mixedHeritage?.race].filter(Boolean):[];
 const home=s.civilHomes?.homes?.[id]?.site,households=[];
 for(const house of s.kinship?.[id]?.houses??[]){
  const relatives=Object.entries(s.kinship).filter(([who,row])=>who!==id&&row.houses.includes(house));
  const names=new Set();
  for(const [who] of relatives){
   const body=s.actors[who]?.living;
   if(!s.spirits?.[who]&&body?.race){
    names.add(body.race);
    if(body.mixedHeritage)names.add(body.mixedHeritage.race);
   }
  }
  households.push({house,name:s.world.entities[house]?.name,otherMembers:relatives.length,recordedPeoples:[...names]});
 }
 const seats=atlas?.local?.homelands??[];
 const offices=[];
 for(const [key,org] of Object.entries(s.organisations??{})){
  const m=org.members?.[id];
  if(m)offices.push({organisation:key,role:m.role});
 }
 return {body:kind,...(home?{home}:{}),households,offices,
  local:seats.filter(x=>!x.suspended&&!x.dormant&&x.role!=='lost-seat').map(x=>x.id),
  related:seats.filter(x=>x.peoples.some(r=>line.includes(r))).map(x=>x.id)};
}
