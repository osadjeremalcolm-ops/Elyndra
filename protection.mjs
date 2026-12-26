// Protection is a directional article of an existing alliance. The allied
// court retains its own law, borders, military command and right to leave.
import {own,only,key} from './court-government.mjs';
import {militaryFunds,allocateMilitary,canAllocate} from './economic-funding.mjs';
import {knownLocalDanger} from './political-interests.mjs';
import {diplomaticRoute} from './diplomatic-routes.mjs';

const day=86400,subsidy=6;
export function protector(s,org){
 if(!s.geopolitics)return;
 return Object.values(s.diplomacy.missions).find(m=>m.term==='protection'&&m.status==='signed'&&m.from===org)?.to;
}
export function available(s,from,to){
 if(!s.geopolitics||protector(s,from))return false;
 const seen=new Set([from]);
 for(let k=to;k;k=protector(s,k)){
  if(seen.has(k))return false;
  seen.add(k);
 }
 return true;
}
export function emergency(s,h){
 const org=h.org;
 if(knownLocalDanger(s,h.id))return true;
 if(Object.values(s.civilianSettlements??{}).some(c=>h.p.locations.includes(c.location)&&
    (c.shortageDays||c.displaced||c.stability<40)))return true;
 for(const [k,w] of Object.entries(s.conquest.wars)){
  if(w.to!==org||w.cancelled!==undefined||!(s.time>=w.arrives))continue;
  if(w.declared===undefined?s.time<w.expires:s.militaryCampaigns[k].status==='active')return true;
 }
 return false;
}
export function openAppeal(s,m){
 const a=m.appeal;
 return m.status==='signed'&&!!a&&a.paid===undefined&&s.time>=a.arrives&&s.time<a.arrives+14*day;
}
export function aidPlan(s,h,m,x,end){
 if(m.term!=='protection'||!s.geopolitics||!h.sign)return;
 const {id,org}=h;
 const o=s.organisations[org],peer=org===m.to?m.from:m.to;
 if(own(s.organisations[peer].members,id))return;
 if(x.kind==='invoke-protection'){
  if(org!==m.from||!emergency(s,h)||Object.values(s.diplomacy.missions).some(v=>
     v.from===org&&v.appeal&&s.time-v.appeal.sent<90*day))return;
  const delay=diplomaticRoute({...s,time:end},h.province,s.diplomacy.capitals[m.to])?.seconds;
  if(delay&&delay<14*day&&Number.isSafeInteger(end+delay+14*day))
   return {delay,summary:'Request defence aid from '+s.world.entities[m.to].name};
 }else if(x.kind==='honour-protection'){
  if(org!==m.to||id===m.appeal?.by||!openAppeal(s,m)||end>=m.appeal.arrives+14*day||
     !o.roles[o.members[id].role].permissions.includes('treasury')||!canAllocate(s,org,subsidy)||
     !Number.isSafeInteger(militaryFunds(s,m.from)+subsidy))return;
  return {summary:'Underwrite the defence of '+s.world.entities[m.from].name+' · 6 copper'};
 }
}
export function settleAid(s,m,p,id){
 if(p.kind==='invoke-protection'){
  m.appeal={by:id,sent:s.time,arrives:s.time+p.delay};
  return {delivery:p.delay};
 }
 // The patron pays a book transfer to the allied defence fund. No unit,
 // physical equipment, provisions or personal money changes hands.
 const funds=s.economy;
 allocateMilitary(s,m.to,subsidy);
 funds.militaryFunds[m.to]-=subsidy;
 funds.militaryFunds[m.from]=militaryFunds(s,m.from)+subsidy;
 m.appeal.paid=s.time;m.appeal.signer=id;
 return {aid:{from:m.to,to:m.from,amount:subsidy}};
}
export function validateProtection(s,m){
 const fail=()=>{throw Error('invalid protection compact');};
 if(m.term!=='protection'){if(own(m,'appeal'))fail();return;}
 if(!s.geopolitics)fail();
 if(m.status==='signed'){
  const seen=new Set([m.from]);
  for(let o=m.to;o;o=protector(s,o)){
   if(seen.has(o))fail();
   seen.add(o);
  }
  if(Object.values(s.diplomacy.missions).filter(v=>v.from===m.from&&v.status==='signed'&&v.term==='protection').length!==1)fail();
 }
 if(!own(m,'appeal'))return;
 const a=m.appeal,actor=k=>key(k)&&own(s.actors,k),limit=m.status==='ended'?m.changed:s.time;
 if(!['signed','ended'].includes(m.status)||!only(a,['by','sent','arrives','paid','signer'])||
    !actor(a.by)||!Number.isSafeInteger(a.sent)||a.sent<m.ratified||a.sent>limit||
    !Number.isSafeInteger(a.arrives)||a.arrives<=a.sent||a.arrives>=a.sent+14*day||
    own(a,'paid')!==own(a,'signer')||own(a,'paid')&&(!actor(a.signer)||a.signer===a.by||
     !Number.isSafeInteger(a.paid)||a.paid<a.arrives+300||a.paid>=a.arrives+14*day||a.paid>limit))fail();
}
