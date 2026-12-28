// Paid shifts are evidence of workplace experience. A vacancy spends the
// existing employer's cash and advances an existing profession through work.
import {createHash} from 'node:crypto';
import {isDeepStrictEqual} from 'node:util';
import {meetsProfessionalRequirements,prepareProfession} from './professions.mjs';
import {businessCanBuy,inArrears} from './enterprise-finance.mjs';
import {managedBusiness} from './business-resolution.mjs';
import {householdBudget} from './household-economy.mjs';
import {racialAdultYears} from './species.mjs';
import {populationAdult} from './population.mjs';
import {localCalendarDate} from './immersion.mjs';
import {annihilatedLocation} from './world-scope.mjs';

const rec=x=>!!x&&typeof x==='object'&&!Array.isArray(x);
const own=(o,k)=>!!o&&Object.hasOwn(o,k);
const registry=s=>s.economy?.circulation?.enterprises;
const careers=s=>registry(s)?.mobility?.version===1?registry(s).mobility.work:null;
const key=(vendor,senior)=>'career-'+(senior?'senior':'entry')+'-'+createHash('sha256').update(vendor).digest('hex').slice(0,32);
const openFirm=(s,id)=>!managedBusiness(s,id)&&!inArrears(s,id);
const trades={'smithing':'forging','commerce':'accounting','workshop-service':'inspection','surveying':'survey'};

// Public workshop practice may teach a trade the employer already exercises.
// An ordinary merchant may instead pay for stock and ledger work.
function template(s,vendor,source,senior,uses){
 const f=registry(s).firms[vendor],anchor=s.targets[f?.anchor],support=anchor?.profession;
 if(!support?.supportFor||support.employer!==vendor)return;
 let profession='commerce';
 if(source){
  const t=s.targets[source],p=t?.profession;
  if(!own(s.targets,source)||!p||p.employer!==vendor||t.location!==anchor.location||
    !(source===support.supportFor||own(registry(s).networks?.shifts,source))||
    !Object.keys(t).every(k=>['location','progress','profession'].includes(k))||
    p.kind!=='work'||!p.wage||p.fee||p.requiresQualifications?.length||p.mentor||p.assessment||
    p.surveyReport||p.huntReport||p.specialisation||!own(trades,p.profession)||p.skill!==trades[p.profession]||
    p.requiresKnowledge?.some(x=>!support.requiresKnowledge?.includes(x)))return;
  profession=p.profession;
 }
 const skill=trades[profession];
 if(!s.economy.professions[profession]?.skills.includes(skill))return;
 // Keep the original vacancy shape for exact validation of existing posts.
 // Legacy cp and minimumCP never decide a vacancy, eligibility or pay.
 return {location:anchor.location,progress:0,profession:{kind:'work',employer:vendor,profession,skill,
  fee:0,wage:senior?4:2,cost:1,seconds:3600,uses,dc:senior?13:9,cp:1,reputation:0,
  minimumCP:senior?4:0,requiresSkills:senior?[skill]:[],requiresQualifications:[],
  ...(senior?{minimumMastery:{[skill]:20}}:{}),
  ...(support.requiresKnowledge?{requiresKnowledge:[...support.requiresKnowledge]}:{}),
  development:{skills:[skill],challenge:senior?40:25}}};
}

export function installCareers(s){
 const m=careers(s),e=registry(s),added=[];
 if(!m)return added;
 for(const [vendor,f] of Object.entries(e.firms)){
  if(own(e.mobility.ventures,vendor)&&!Object.keys(f.holders).length||f.case||own(m.posts,key(vendor,false)))continue;
  const sources=[s.targets[f.anchor]?.profession?.supportFor,...Object.keys(e.networks?.shifts??{}),null];
  const source=sources.find(x=>x!==undefined&&template(s,vendor,x,false,0));
  if(source===undefined)continue;
  for(const senior of [false,true]){
   const k=key(vendor,senior);
   if(own(s.targets,k)||own(m.posts,k))throw Error('career opportunity collision');
   m.posts[k]={vendor,source,senior};
   // Adoption has no wage commitment. A subsequent sale or paid shift
   // may open one new offer under the same employer's real budget.
   s.targets[k]=template(s,vendor,source,senior,0);
   added.push(k);
  }
 }
 return added;
}
export function validateCareers(s){
 const m=careers(s);if(m===null)return;
 if(!rec(m)||!rec(m.experience)||!rec(m.posts)||Object.keys(m).length!==2)throw Error('invalid professional mobility');
 for(const [id,n] of Object.entries(m.experience)){
  if(!own(s.actors,id)||!own(s.economy.balances,id)||!Number.isSafeInteger(n)||n<1)throw Error('invalid paid experience');
 }
 for(const [k,x] of Object.entries(m.posts)){
  const t=s.targets[k],p=t?.profession;
  if(!rec(x)||Object.keys(x).length!==3||!own(registry(s).firms,x.vendor)||typeof x.senior!=='boolean'||
     !(x.source===null||typeof x.source==='string'&&x.source.length)||k!==key(x.vendor,x.senior)||
     m.posts[key(x.vendor,!x.senior)]?.source!==x.source||!p||![0,1].includes(p.uses)||
     !isDeepStrictEqual({...t,progress:0},template(s,x.vendor,x.source,x.senior,p.uses)))throw Error('invalid paid opportunity');
 }
}

export function careerLabel(s,targetId){
 const x=careers(s)?.posts[targetId];if(!x)return;
 const p=s.targets[targetId].profession;
 return (x.senior?'Skilled ':'Junior ')+p.skill+' · '+s.world.entities[p.employer].name;
}
export function careerEligible(s,id,targetId){
 const m=careers(s);if(!own(m?.posts,targetId))return true;
 const x=m.posts[targetId];
 const a=s.actors[id],p=s.targets[targetId].profession,c=a.career?.[p.profession];
 const life=s.lifecycles?.[id];
 if(!openFirm(s,x.vendor)||a.wildlife||life?.death||!populationAdult(s,id))return false;
 if(a.living?.origin==='mortal'&&life&&life.ageSeconds+s.time-life.registeredAt<
    Math.ceil(racialAdultYears(a.living,s)*5/6)*31536000)return false;
 // Existing, proven careers travel with their practitioners. The profession
 // owner also checks mastery, qualifications, fees, time and knowledge.
 return x.senior||m.experience[id]>=2||!!c?.skills.includes(p.skill);
}

function offer(s,vendor,actorId){
 const m=careers(s);if(!m||!openFirm(s,vendor))return;
 const entry=key(vendor,false),lead=key(vendor,true);
 if(!own(m.posts,entry))return;
 const senior=actorId&&meetsProfessionalRequirements(s,actorId,s.targets[lead].profession);
 // Keep a cushion for working capital, including one lot of each posted
 // procurement order. Payroll and other committed shifts are checked by
 // the ordinary enterprise owner.
 let reserve=1;
 for(const k of Object.keys(registry(s).networks?.procurement??{})){
  const g=s.targets[k].goods;if(g.vendor===vendor)reserve+=g.price;
 }
 for(const id of senior||!actorId?[lead,entry]:[entry]){
  const terms=s.targets[id].profession;
  if(terms.uses||!businessCanBuy(s,vendor,reserve+terms.wage,true))continue;
  terms.uses=1;return;
 }
}
export function replenishCareers(s,vendor,receipts){
 if(!careers(s)||!Number.isSafeInteger(receipts)||receipts<=0)return;
 offer(s,vendor);
}
export function recordPaidShift(s,q,p,success){
 const m=careers(s);
 if(!m||!success||p.kind!=='work'||p.wage<=p.fee||!own(registry(s).firms,p.employer))return;
 const count=m.experience[q.actorId]??0;
 m.experience[q.actorId]=Math.min(Number.MAX_SAFE_INTEGER,count+1);
 if(!own(m.posts,q.targetId)&&m.experience[q.actorId]>=2)offer(s,p.employer,q.actorId);
}

function eligiblePosts(s,id){
 const m=careers(s),a=s.actors[id],posts=[];
 if(!m||!a?.living?.health.hp||!own(s.economy.balances,id))return posts;
 for(const k in m.posts){
  const t=s.targets[k];
  if(t.location!==a.location||!t.profession.uses||
    prepareProfession(s,a,t,{intent:'work',actorId:id,targetId:k}).reason)continue;
  posts.push(k);
 }
 return posts;
}
export function mobilityCareerView(s,id){
 const m=careers(s);if(!m||!own(s.actors,id)||!own(s.economy.balances,id))return;
 return {shifts:m.experience[id]??0,qualified:eligiblePosts(s,id).length};
}
export function careerGoals(s,id){
 const a=s.actors[id],n=a?.agency,h=a?.living?.health;
 if(!careers(s)||!n||a.controller!=='world'||!h?.hp||!s.lifecycles?.[id]||a.wildlife||
    !populationAdult(s,id)||n.politicalStrategy||n.militaryStrategy||n.civilianStewardship||
    h.hp*2<h.maxHp||h.stamina!==undefined&&h.stamina<h.maxStamina/3||
    n.memory.some(m=>m.actorId===id&&m.intent==='work'&&s.time-m.time<21600)||
    annihilatedLocation(s,a.location))return [];
 const clock=localCalendarDate(s,a.location);
 if(clock&&(clock.hour<7||clock.hour>=19))return [];
 const budget=householdBudget(s,id);
 if(!budget||!budget.shortfall&&n.personality.ambition+n.personality.diligence<120)return [];
 const goals=[];
 for(const targetId of eligiblePosts(s,id)){
  const p=s.targets[targetId].profession,c=a.career;
  if(n.goals.some(g=>g.targetId===targetId&&!g.done)||
     !c?.[p.profession]&&Object.keys(c??{}).length&&!budget.shortfall)continue;
  goals.push({id:targetId,targetId,source:'livelihood',intent:'work',motive:budget.shortfall?'duty':'growth',
   priority:(budget.shortfall?54:22)+p.wage,repeat:true,done:false});
 }
 return goals;
}
