import {maximumProfessionalWage} from './economic-funding.mjs';
import {managedBusiness} from './business-resolution.mjs';
import {inArrears} from './enterprise-finance.mjs';
// Local, finite shifts use the same profession, wage and clock owners as skilled work.
import {embodiedDevelopment} from './native-durability.mjs';
import {racialAdultYears} from './species.mjs';
import {populationAdult} from './population.mjs';
import {localCalendarDate} from './immersion.mjs';
import {targetEntries,targetsAt} from './validation-targets.mjs';
import {prepareProfession} from './professions.mjs';
import {householdBudget} from './household-economy.mjs';
import {annihilatedLocation} from './world-scope.mjs';
import {isDeepStrictEqual} from 'node:util';

const enabled=s=>s.economy?.circulation?.version===1;
const job='market-assistance',day=86400,hour=3600;
const definition={skills:[],qualifications:[],levels:[{cp:0,title:'Market helper'}]};
const own=(o,k)=>!!o&&Object.hasOwn(o,k);
const plain=t=>Object.keys(t).every(k=>['location','progress','profession'].includes(k));
const support=p=>p?.profession===job&&own(p,'supportFor');

// No transfers from institutions, private parties or restricted stores. Keep the
// actual offer as the source of the location, employer and knowledge boundaries.
function source(s,id,t){
 if(!t||s.justiceActions?.[id]||Object.keys(t).some(k=>!['location','progress','goods','profession'].includes(k)))return;
 const x=t.goods??t.profession;
 if(!x||support(x)||x.theft||x.institution||x.creationSupply||x.medicineSupply||x.retail===false||
    x.beastTraining||x.surveyReport||x.huntReport||x.legacyHall||x.assessment||x.mentor)return;
 const vendor=x.kind==='buy'&&x.price?x.vendor:x.kind==='work'&&x.wage>x.fee?x.employer:null;
 if(!vendor||!own(s.economy.balances,vendor)||s.actors[vendor]||s.organisations?.[vendor]||
    s.civilianSettlements?.[vendor]||s.militaryDepots?.[vendor]||s.genesisSites?.[vendor]||
    !['market','shop','site','business'].includes(s.world?.entities?.[vendor]?.kind))return;
 return {vendor,x};
}
function shift(s,id,uses){
 const t=s.targets[id],anchor=source(s,id,t);
 if(!anchor)return;
 const {vendor,x}=anchor;
 return {kind:'work',profession:job,supportFor:id,employer:vendor,fee:0,wage:1,seconds:hour,
  dc:0,cp:0,reputation:0,cost:0,effort:'light',minimumCP:0,requiresSkills:[],requiresQualifications:[],uses,
  ...(x.requiresKnowledge?{requiresKnowledge:[...x.requiresKnowledge]}:{})};
}
// Preserve contracted wages and some working capital. Only the existing cash
// account funds a shift, even if a different worker took the last coin.
function capacity(s,vendor){
 const balance=s.economy.balances[vendor];let pledged=0;
 for(const [,t] of targetEntries(s,'profession')){
  const p=t.profession;
  if(p?.employer===vendor&&p.wage&&p.uses&&!support(p))pledged+=p.uses*maximumProfessionalWage(p);
 }
 return Math.max(0,Math.min(8,Math.floor(balance/2),balance-pledged));
}
export function installWork(s){
 const added=[];
 if(!enabled(s))return added;
 const definitions=s.economy.professions;
 if(own(definitions,job)&&!isDeepStrictEqual(definitions[job],definition))return added;
 const candidates=new Map(),installed=new Set();
 for(const [id,t] of targetEntries(s)){
  if(support(t.profession)){installed.add(t.profession.employer);continue;}
  const a=source(s,id,t);if(!a?.x.uses||annihilatedLocation(s,t.location))continue;
  const weight=a.x.requiresKnowledge?.length??0;
  if(!candidates.has(a.vendor)||candidates.get(a.vendor).weight>weight)candidates.set(a.vendor,{id,weight});
 }
 for(const [vendor,{id}] of candidates){
  if(installed.has(vendor))continue;
  const uses=capacity(s,vendor);
  const base='casual-shift-'+vendor.slice(0,57);
  let key=base,i=0;while(own(s.targets,key))key=base+'-'+(++i);
  definitions[job]??=structuredClone(definition);
  s.targets[key]={location:s.targets[id].location,progress:0,profession:shift(s,id,uses)};
  added.push(key);
 }
 return added;
}
export function replenishWork(s,vendor,salesCoins){
 if(!enabled(s)||managedBusiness(s,vendor)||!Number.isSafeInteger(salesCoins)||salesCoins<=0)return 0;
 for(const [,t] of targetEntries(s,'profession')){
  const p=t.profession;
  if(!support(p)||p.employer!==vendor)continue;
  const extra=Math.max(0,Math.min(salesCoins,capacity(s,vendor)-p.uses));
  p.uses+=extra;return extra;
 }
 return 0;
}
export function validateWork(s){
 if(!enabled(s))return;
 const seen=new Set();
 for(const [,t] of targetEntries(s,'profession')){
  const p=t.profession;if(!p||!own(p,'supportFor')&&!own(p,'effort'))continue;
  if(!support(p)||!plain(t)||!isDeepStrictEqual(s.economy.professions[job],definition)||
     seen.has(p.employer)||p.uses>8||t.location!==s.targets[p.supportFor]?.location||
     !isDeepStrictEqual(p,shift(s,p.supportFor,p.uses)))throw Error('invalid local support work');
  seen.add(p.employer);
 }
}
function workingAge(s,id){
 const a=s.actors[id],l=s.lifecycles?.[id];
 if(a.living?.origin!=='mortal'||a.wildlife||s.spirits?.[id]||l?.death||!populationAdult(s,id))return false;
 // Light work is open to older apprentices. Never route a child to a job
 // just because their balance is empty. Unknown ages require GM authorship.
 if(!l)return !a.agency;
 return l.ageSeconds+(s.time-l.registeredAt)>=Math.ceil(racialAdultYears(a.living,s)*5/6)*365*day;
}
export function supportAvailable(s,id,p){
 return enabled(s)&&support(p)&&!managedBusiness(s,p.employer)&&!inArrears(s,p.employer)&&capacity(s,p.employer)>=1&&lightWorkAvailable(s,id);
}
export function lightWorkAvailable(s,id){
 if(!workingAge(s,id))return false;
 const clock=localCalendarDate(s,s.actors[id].location);
 if(clock&&(clock.hour<7||clock.hour>=19))return false;
 const h=s.actors[id].living.health;
 return h.hp>0&&!h.injuries.some(i=>i.blocks?.some(k=>['walk','movement','grip','exertion'].includes(k)));
}
// A clock-only preview may reuse the current registry's local rows.
// All eligibility, prices, deadlines and household needs use preview time.
export function subsistenceGoals(s,id,registry=s){
 if(!enabled(s))return [];
 const a=s.actors[id],n=a?.agency,h=a?.living?.health;
 if(!n||n.livelihood||n.politicalStrategy||n.militaryStrategy||n.civilianStewardship||a.controller!=='world'||!workingAge(s,id)||
    !h.hp||h.hp*2<h.maxHp||h.stamina!==undefined&&h.stamina<h.maxStamina/3||
    n.memory.some(m=>m.intent==='work'&&m.actorId===id&&s.time-m.time<6*hour))return [];
 // Existing careers, leaders, operational duties and established practitioners
 // remain driven by their own offers, roles and strategies.
 if(n.goals.some(g=>!g.done&&['work','craft','buy','sell','gather'].includes(g.intent))||
    Object.values(s.organisations??{}).some(o=>o.members?.[id]&&o.roles[o.members[id].role].permissions.some(x=>['appoint','treasury'].includes(x))))return [];
 const skilled=Object.keys(a.career??{}).length>0||embodiedDevelopment(s,id).some(([,depth])=>depth>=2);
 const budget=householdBudget(s,id);if(!budget?.shortfall)return [];
 // After a sustained loss, a skilled worker with no viable professional
 // offer may consider ordinary work. Existing careers and titles survive.
 const record=s.economy.circulation.enterprises?.mobility?.people[id];
 const hardship=record?.lowSince!==undefined&&s.time-record.lowSince>=7*day&&
  s.economy.balances[id]<budget.reserve-record.saved;
 const clock=localCalendarDate(s,a.location);
 if(clock&&(clock.hour<7||clock.hour>=19))return [];
 const goals=[];
 for(const [targetId,t] of targetsAt(registry,a.location,'profession')){
  const p=t.profession;
  if(t.location!==a.location||p?.kind!=='work'||!plain(t)||!p.uses||p.fee||!p.wage||s.justiceActions?.[targetId]||
     n.goals.some(g=>g.targetId===targetId)||p.beastTraining||p.surveyReport||p.huntReport||p.legacyHall||
     p.assessment||p.mentor||p.requiresKnowledge?.some(f=>!a.knowledge.includes(f)))continue;
  // A stranger can answer a public call for help, never take an undisclosed
  // specialist commission or learn a new career through a background roll.
  if(support(p)?skilled&&!hardship:!a.career?.[p.profession]||!p.requiresKnowledge?.length&&!own(s.economy.circulation.enterprises?.networks?.shifts??{},targetId))continue;
  if(prepareProfession(s,a,t,{actorId:id,intent:'work',targetId}).reason)continue;
  const need=Math.ceil(40*budget.shortfall/Math.max(1,budget.goal));
  const priority=20+need+(support(p)?0:20);
  goals.push({id:targetId,source:'livelihood',targetId,intent:'work',motive:hardship?'survival':'duty',priority,repeat:true,done:false});
 }
 return goals;
}

// Someone already practising a trade can consider public piecework between
// commitments, even if the household is comfortable. The normal decision
// owner compares this opportunity with personal ambitions and other duties.
export function workshopGoals(s,id){
 const shifts=s.economy?.circulation?.enterprises?.networks?.shifts;
 const a=s.actors[id],n=a?.agency,h=a?.living?.health;
 if(!shifts||!n||a.controller!=='world'||!a.career||!workingAge(s,id)||!h.hp||
    h.hp*2<h.maxHp||h.stamina!==undefined&&h.stamina<h.maxStamina/2||
    n.politicalStrategy||n.militaryStrategy||n.civilianStewardship||
    n.memory.some(m=>m.actorId===id&&m.intent==='work'&&s.time-m.time<6*hour))return [];
 const clock=localCalendarDate(s,a.location);
 if(clock&&(clock.hour<7||clock.hour>=19))return [];
 const goals=[];
 for(const targetId of Object.keys(shifts)){
  const t=s.targets[targetId],p=t.profession;
  if(t.location!==a.location||!p.uses||!a.career[p.profession]||
     p.skill&&!a.career[p.profession].skills.includes(p.skill)||
     n.goals.some(g=>g.targetId===targetId&&!g.done)||s.justiceActions?.[targetId])continue;
  const budget=householdBudget(s,id);
  if(!budget||!budget.shortfall&&n.personality.ambition+n.personality.diligence<110)continue;
  if(prepareProfession(s,a,t,{actorId:id,intent:'work',targetId}).reason)continue;
  goals.push({id:targetId,source:'livelihood',targetId,intent:'work',motive:budget.shortfall?'duty':'growth',
   priority:budget.shortfall?54:24,repeat:true,done:false});
 }
 return goals;
}
