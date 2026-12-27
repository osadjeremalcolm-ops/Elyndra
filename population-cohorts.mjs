import {housingCapacity} from './architecture-district.mjs';
import {shiftCommunity,moveCommunity} from './community-rolls.mjs';
// A district is an anonymous provisioning roll. Newly recorded birth days
// travel with the household. No age, ancestry or death date is inferred
// for the opening population, named people, or allocated personnel.
const DAY=86400,YEAR=365;
export const supportDays=18*YEAR;
const own=(x,k)=>!!x&&Object.hasOwn(x,k);
const valid=n=>Number.isSafeInteger(n)&&n>=0;
const fields=['born','grown','arrived','departed','lost','uprooted','housed',
 'youngIn','youngOut','youngLost','displacedIn','displacedOut'];
const only=(x,keys)=>x&&typeof x==='object'&&!Array.isArray(x)&&Object.keys(x).every(k=>keys.includes(k));
const invalid=()=>{throw Error('invalid district population history')};
const sum=(obj,key)=>Object.values(obj).reduce((a,b)=>a+(key?b[key]:b),0);
const add=(o,k,n)=>{if(n)o[k]=(o[k]??0)+n};
function open(c,day,founders=0){
 return c.generations??={since:day,opening:c.resident+c.allocated+c.displaced-founders,
  displaced:c.displaced,priorBorn:c.development?.born??0,priorLost:c.deceased??0,
  bands:{},years:{},from:{},to:{}};
}
const year=(g,day)=>g.years[Math.floor(day/YEAR)]??={};
export function dependentCount(c,pool='resident'){
 return c.generations?sum(c.generations.bands,pool):0;
}
export const availableResidents=c=>c.resident-dependentCount(c);
export function nextMajority(c){
 if(c.generations)for(const d in c.generations.bands)return Number(d)+supportDays;
 return Infinity;
}
export function ageCohorts(c,day){
 const g=c.generations;
 if(!g)return;
 for(const [d,x] of Object.entries(g.bands)){
  const due=Number(d)+supportDays;
  if(due>day)break;
  add(year(g,due),'grown',x.resident+x.displaced);
  delete g.bands[d];
 }
}
const band=(g,d)=>g.bands[d]??={resident:0,displaced:0};
export function civilBirth(c,day,count){
 shiftCommunity(c,null,'resident',count,day);
 const g=open(c,day);
 band(g,day).resident+=count;
 add(year(g,day),'born',count);
}
// Apportion known dependants to a household group using its share of
// the source pool. Distribute whole people by largest remainder and
// retain original birth dates even when a frontier or year is crossed.
function moveYoung(c,pool,count,dest,to){
 const size=c[pool],total=dependentCount(c,pool);
 if(!total||!count)return 0;
 const n=Math.round(total*count/size);
 if(!n)return 0;
 let left=n;
 const bands=c.generations.bands;
 const parts=Object.entries(bands).filter(([,v])=>v[pool]).map(([d,v])=>{
  const take=Math.floor(n*v[pool]/total);
  left-=take;
  return {d,take,remainder:(n*v[pool])%total};
 }).sort((a,b)=>b.remainder-a.remainder||a.d-b.d);
 for(const part of parts){
  const {d}=part,take=part.take+Number(left>0);
  if(left>0)left--;
  const x=bands[d];
  x[pool]-=take;
  if(dest&&take)band(dest,d)[to]+=take;
  if(!x.displaced&&!x.resident)delete bands[d];
 }
 return n;
}
// Call immediately before the existing owner changes resident counts.
export function localShift(c,day,count,kind){
 if(!count)return;
 const g=open(c,day),r=year(g,day);
 shiftCommunity(c,kind==='housed'?'displaced':'resident',kind==='lost'?null:kind==='housed'?'resident':'displaced',count,day);
 add(r,kind,count);
 if(kind==='lost')add(r,'youngLost',moveYoung(c,'resident',count));
 else if(kind==='housed')moveYoung(c,'displaced',count,g,'resident');
 else if(kind==='uprooted')moveYoung(c,'resident',count,g,'displaced');
 else invalid();
}
export function transferCohorts(s,from,to,pool,count,founding=false){
 const c=s.civilianSettlements[from],d=s.civilianSettlements[to],day=Math.floor(s.time/DAY);
 if(!c||!d||c===d||!['resident','displaced'].includes(pool)||!valid(count)||!count||count>c[pool])invalid();
 const origin=open(c,day),dest=open(d,day,founding?count:0),a=year(origin,day),b=year(dest,day);
 moveCommunity(c,d,pool,count,day,founding);
 const young=moveYoung(c,pool,count,dest,pool);
 add(origin.to,to,count);add(dest.from,from,count);
 add(a,'departed',count);add(b,'arrived',count);
 add(a,'youngOut',young);add(b,'youngIn',young);
 if(pool==='displaced'){add(a,'displacedOut',count);add(b,'displacedIn',count);}
}
function totals(g){
 const out=Object.fromEntries(fields.map(k=>[k,0]));
 for(const row of Object.values(g.years))for(const k of fields)out[k]+=row[k]??0;
 return out;
}
export function validateCohorts(s){
 const all=s.civilianSettlements??{},day=Math.floor(s.time/DAY),global={};
 for(const [id,c] of Object.entries(all)){
  if(!own(c,'generations'))continue;
  const g=c.generations,keys=['since','opening','displaced','priorBorn','priorLost'];
  if(!only(g,[...keys,'bands','years','from','to'])||keys.some(k=>!valid(g[k]))||
     g.since>day||g.displaced>g.opening||g.opening>1000000||
     ['bands','years','from','to'].some(k=>!g[k]||typeof g[k]!=='object'||Array.isArray(g[k]))||!Object.keys(g.years).length)invalid();
  for(const [period,row] of Object.entries(g.years)){
   const yr=Number(period);
   if(!valid(yr)||String(yr)!==period||yr>Math.floor(day/YEAR)||yr<Math.floor(g.since/YEAR)||
      !only(row,fields)||!Object.keys(row).length||Object.values(row).some(n=>!valid(n)||!n)||
      (row.youngIn??0)>(row.arrived??0)||(row.youngOut??0)>(row.departed??0)||
      (row.displacedIn??0)>(row.arrived??0)||(row.displacedOut??0)>(row.departed??0)||
      (row.youngLost??0)>(row.lost??0))invalid();
   const agg=global[period]??={};
   for(const k of ['arrived','departed','youngIn','youngOut','displacedIn','displacedOut'])add(agg,k,row[k]);
  }
  for(const [date,b] of Object.entries(g.bands)){
   const d=Number(date);
   if(!valid(d)||String(d)!==date||d>day||d+supportDays<=day||!only(b,['resident','displaced'])||
      !valid(b.resident)||!valid(b.displaced)||!b.resident&&!b.displaced)invalid();
  }
  for(const [side,other] of [['from','to'],['to','from']])for(const [k,n] of Object.entries(g[side]))
   if(k===id||!valid(n)||!n||!own(all,k)||all[k].generations?.[other]?.[id]!==n)invalid();
  const v=totals(g),home=dependentCount(c),away=dependentCount(c,'displaced');
  if(!Object.values(v).every(valid)||sum(g.to)!==v.departed||sum(g.from)!==v.arrived||
     v.born+g.priorBorn!==(c.development?.born??0)||v.lost+g.priorLost!==(c.deceased??0)||
     g.opening+v.born+v.arrived-v.departed-v.lost!==c.resident+c.displaced+c.allocated||
     g.displaced+v.displacedIn-v.displacedOut+v.uprooted-v.housed!==c.displaced||
     home>c.resident||away>c.displaced||v.born+v.youngIn-v.youngOut-v.youngLost-v.grown!==home+away)invalid();
 }
 for(const r of Object.values(global))
  if(r.arrived!==r.departed||r.youngIn!==r.youngOut||r.displacedIn!==r.displacedOut)invalid();
}
export function districtBalance(c,history=false,s){
 const g=c.generations,home=dependentCount(c),away=dependentCount(c,'displaced'),due=nextMajority(c);
 const roll=c.resident+c.displaced+c.allocated,capacity=c.development&&housingCapacity(s,c);
 const out={roll,resident:c.resident,displaced:c.displaced,allocated:c.allocated,
  supported:home+away,supportedDisplaced:away,...(Number.isFinite(due)?{nextMajorityDay:due}:{}),
  ...(c.development?{housing:capacity,freeHomes:Math.max(0,capacity-roll)}:{})};
 if(!g)return out;
 const v=totals(g);
 out.sinceDay=g.since;out.opening=g.opening;
 out.change={...v,natural:v.born-v.lost,netMovement:v.arrived-v.departed,net:roll-g.opening};
 if(history){
  out.years=structuredClone(g.years);
  out.from={...g.from};out.to={...g.to};
  out.cohorts=Object.entries(g.bands).map(([day,x])=>({bornDay:Number(day),...x}));
 }
 return out;
}
