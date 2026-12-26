// Named participants perform a single paid civilian shift. Their presence
// cannot add a soldier to a formation or pledge anyone else's allegiance.
import {isDeepStrictEqual} from 'node:util';
import {defencePost} from './territorial-defence.mjs';
import {projectedMilitary} from './military-logistics.mjs';
import {militaryFunds} from './economic-funding.mjs';
import {localDesk} from './family-support.mjs';
import {prepareShiftEffort} from './physical-health.mjs';
import {adult,key,own} from './court-government.mjs';
import {territorialConditions} from './territorial-conditions.mjs';

const hour=3600,day=86400;
const map=x=>!!x&&typeof x==='object'&&!Array.isArray(x);
const exact=(x,fields)=>map(x)&&Object.keys(x).length===fields.length&&fields.every(k=>own(x,k));
const watch='watch-defence',support='support-defence';
const jobs={[watch]:'Staff the district watch',[support]:'Guide households to shelter'};

// These are mundane ways to use experience, never a cast, a blessing,
// a spirit's consent or an inference from ancestry or potential.
const roles={
 martial:[watch,'Plan patrol pacing',(s,id)=>s.martial?.[id]?.proofs.includes('flesh')],
 arcane:[watch,'Recognise spell warning signs',(s,id)=>Object.values(s.arcane?.[id]?.spells??{}).some(p=>p.proven)],
 runic:[watch,'Check warning inscriptions',(s,id)=>s.runic?.[id]?.order>=1],
 dimensional:[watch,'Mark approaches to a known unstable rift',(s,id)=>s.dimensional?.[id]?.proofs.includes('orient')&&
  territorialConditions(s,s.actors[id].location,id).unstable],
 soul:[support,'Lead grounding exercises',(s,id)=>s.souls?.[id]?.proofs.includes('perceive')],
 transmutation:[support,'Flag injuries for the healers',(s,id)=>s.transmutation?.[id]?.proofs.includes('tissue')],
 covenant:[support,'Explain precautions near spirits',(s,id)=>s.covenant?.[id]?.proofs.includes('communion')],
 mysticism:[support,'Organise a quiet space for worship',(s,id)=>s.mysticism?.[id]?.proofs.includes('Communion')]
};
export function validServiceInputs(q){
 const x=q.inputs;
 return q.intent==='enterprise'&&key(x?.kind)&&own(jobs,x.kind)&&key(x.district)&&
  (exact(x,['kind','district'])||exact(x,['kind','district','discipline'])&&key(x.discipline)&&
    own(roles,x.discipline)&&roles[x.discipline][0]===x.kind);
}
function available(s,id){
 const health=s.actors[id].living.health;
 return adult(s,id)&&health.stamina!==undefined&&
  !health.injuries.some(i=>i.blocks?.some(k=>['walk','movement','grip','exertion'].includes(k)));
}
function vacancy(s,h,kind,date){
 const {c,key:district}=h;
 if(!c.resident&&!c.displaced)return false;
 if(kind===watch)return !!c.governance&&c.governance.serviceDays['public-safety']!==date;
 return (c.stability<100||c.governance?.grievances>0)&&
  !Object.values(s.territorialDefence.service??{}).some(r=>r.district===district&&r.day===date&&r.kind===support);
}
function opening(s,id){
 const now=defencePost(s,id);
 if(!now?.open||!available(s,id)||!Number.isSafeInteger(s.time+hour))return;
 // Dawn may already restore stability and consume the need for shelter
 // work. Quote the same civil day and district that will pay the worker.
 return Math.floor((s.time+hour)/day)===Math.floor(s.time/day)?now:defencePost(projectedMilitary(s,hour),id);
}
function quote(s,id,h,x,settle=false){
 if(!h?.open||x.district!==h.key||!available(s,id))return;
 const {c,d,org}=h,end=s.time+(settle?0:hour),date=Math.floor(end/day);
 if(!Number.isSafeInteger(end)||end-hour<d.warrant.issued||end>=d.warrant.until||
    c.founder!==org||d.warrant.by===id||s.territorialDefence.service?.[id]?.day===date||
    militaryFunds(s,org)<1||!Number.isSafeInteger(s.economy.balances[id]+1)||
    !vacancy(s,h,x.kind,date))return;
 if(x.discipline){
  const eligible=roles[x.discipline][2];
  if(!eligible(s,id)||!settle&&x.discipline==='dimensional'&&!eligible({...s,time:end},id))return;
 }
 const action={seconds:hour,dc:0,cost:0},effort='light';
 // The engine has already charged the actor by the time of settlement.
 if(!settle&&prepareShiftEffort(s,id,{effort},action).reason)return;
 return {...x,issued:d.warrant.issued,org,day:date,coinDelta:1,effort,action,
  summary:(x.discipline?roles[x.discipline][1]:jobs[x.kind])+' · 1 hour · 1 copper'};
}
export function prepareService(s,q,t){
 if(validServiceInputs(q)&&t?.enterprise?.personal===true&&t===s.targets[q.targetId]&&q.targetId===localDesk(s,q.actorId)){
  const p=quote(s,q.actorId,opening(s,q.actorId),q.inputs);
  if(p)return p;
 }
 return {reason:'defence-service-unavailable'};
}
export function applyService(n,q,p){
 const id=q.actorId,h=defencePost(n,id);
 if(!p||!validServiceInputs(q)||!q.requestId||own(n.history,q.requestId)||q.targetId!==localDesk(n,id)||
    !isDeepStrictEqual(quote(n,id,h,q.inputs,true),p))throw Error('stale defence shift');
 const {c,org}=h,{day:date,kind,district,coinDelta}=p;
 const before=c.stability,grievances=c.governance?.grievances??0;
 n.economy.militaryFunds[org]--;n.economy.balances[id]++;
 if(kind===watch)c.governance.serviceDays['public-safety']=date;
 else{
  c.stability=Math.min(100,c.stability+1);
  if(grievances)c.governance.grievances--;
 }
 if(p.discipline)c.stability=Math.min(100,c.stability+1);
 c.revision=n.revision;
 (n.territorialDefence.service??={})[id]={district,kind,day:date,receipt:q.requestId};
 return {kind,district,worker:id,day:date,name:p.summary,coinDelta,wage:1,
  stabilityDelta:c.stability-before,grievanceDelta:(c.governance?.grievances??0)-grievances};
}
function volunteer(s,id,h){
 const a=s.actors[id],g=a.agency,hp=a.living.health;
 if(a.controller!=='world'||!g||g.livelihood||g.politicalStrategy||g.militaryStrategy||g.civilianStewardship||
    h.officer||h.treasurer||g.goals.some(x=>!x.done)||hp.hp*2<hp.maxHp||hp.stamina<hp.maxStamina/2||
    Object.values(s.militaryUnits??{}).some(u=>u.commander===id))return false;
 const {compassion,diligence,caution}=g.personality;
 return diligence>=40&&compassion+diligence>=80+Math.floor(caution/2);
}
export function serviceChoices(s,id,auto=false){
 const h=opening(s,id);
 if(!h?.open||auto&&!volunteer(s,id,h))return [];
 const out=[],district=h.key;
 const first=auto&&s.actors[id].agency.personality.compassion>=65&&(h.c.displaced||h.c.stability<60);
 for(const kind of first?[support,watch]:[watch,support]){
  const base={kind,district};
  if(!quote(s,id,h,base))continue;
  for(const [discipline,[job]] of Object.entries(roles)){
   const x={...base,discipline};
   if(kind===job&&quote(s,id,h,x))out.push(x);
  }
  out.push(base);
  if(auto)return out.slice(0,1);
 }
 return out;
}
export function serviceView(s,id){
 const h=defencePost(s,id);
 if(!h?.open)return [];
 const choices=serviceChoices(s,id);
 return choices.map(x=>({label:x.discipline?roles[x.discipline][1]:jobs[x.kind],value:'Voluntary · 1 hour · 1 copper'}));
}
export function validateService(s){
 const d=s.territorialDefence;
 if(!own(d,'service'))return;
 const fail=()=>{throw Error('invalid defence service');};
 if(!map(d.service))fail();
 const seen=new Set();
 for(const [id,x] of Object.entries(d.service)){
  if(!own(s.actors,id)||!exact(x,['day','district','kind','receipt'])||!key(x.district)||!own(d.districts,x.district)||
     !key(x.kind)||!own(jobs,x.kind)||!Number.isSafeInteger(x.day)||x.day<0||x.day>Math.floor(s.time/day)||
     typeof x.receipt!=='string'||!own(s.history,x.receipt))fail();
  const r=s.history[x.receipt].result,f=r?.finance,slot=JSON.stringify([x.district,x.day,x.kind]);
  if(seen.has(slot)||!r?.success||r.status!=='committed'||r.elapsed!==hour||f?.worker!==id||
     f.kind!==x.kind||f.district!==x.district||f.day!==x.day||f.wage!==1||f.coinDelta!==1)fail();
  seen.add(slot);
 }
}
