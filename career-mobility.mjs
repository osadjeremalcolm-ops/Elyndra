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
import {demonstrationHistory} from './campaign-history.mjs';

const rec=x=>!!x&&typeof x==='object'&&!Array.isArray(x);
const own=(o,k)=>!!o&&Object.hasOwn(o,k);
const registry=s=>s.economy?.circulation?.enterprises;
const careers=s=>registry(s)?.mobility?.version===1?registry(s).mobility.work:null;
const key=(vendor,senior)=>'career-'+(senior?'senior':'entry')+'-'+createHash('sha256').update(vendor).digest('hex').slice(0,32);
const openFirm=(s,id)=>!managedBusiness(s,id)&&!inArrears(s,id);
const trades={'smithing':'forging','commerce':'accounting','workshop-service':'inspection','surveying':'survey'};

// A new trial may teach one ordinary skill already taught for pay by
// this employer. A specialist role, its licence or a protected technique
// can never be converted into a generic training shift.
function ordinarySource(s,id){
 const e=registry(s),t=s.targets[id],p=t?.profession;
 if(!p?.skill||p.kind!=='work'||!p.wage||p.fee||p.supportFor||p.requiresQualifications?.length||
    p.requiresSkills?.length||p.minimumMastery||p.minimumReputation!==undefined||p.recognition||
    p.mentor||p.assessment||p.surveyReport||p.huntReport||p.beastTraining||p.practice||p.legacyHall||
    p.specialisation||p.development?.method||p.development?.skills.some(k=>k!==p.skill)||
    s.justiceActions?.[id]||own(e.mobility.work.posts,id)||
    !Object.keys(t).every(k=>['location','progress','profession'].includes(k)))return false;
 const d=s.economy.professions[p.profession],r=s.goods?.recipes[e.production?.[id]?.recipe];
 return !!d?.skills.includes(p.skill)&&!own(d.techniques,p.skill)&&!r?.credential&&!r?.manual;
}

// Public workshop practice may teach a trade the employer already exercises.
// An ordinary merchant may instead pay for stock and ledger work.
function template(s,vendor,source,senior,uses,steep=s.economy.masteryCurve===2){
 const f=registry(s).firms[vendor],anchor=s.targets[f?.anchor],support=anchor?.profession;
 if(!support?.supportFor||support.employer!==vendor)return;
 let profession='commerce',skill=trades.commerce;
 if(source){
  const t=s.targets[source],p=t?.profession;
  // Preserve validation of the original four pre-existing template types.
  const legacy=(source===support.supportFor||own(registry(s).networks?.shifts,source))&&
    own(trades,p?.profession)&&p.skill===trades[p.profession];
  if(!own(s.targets,source)||!p||p.employer!==vendor||t.location!==anchor.location||
    !legacy&&!ordinarySource(s,source)||
    !Object.keys(t).every(k=>['location','progress','profession'].includes(k))||
    p.kind!=='work'||!p.wage||p.fee||p.requiresQualifications?.length||p.mentor||p.assessment||
    p.surveyReport||p.huntReport||p.specialisation||
    p.requiresKnowledge?.some(x=>!support.requiresKnowledge?.includes(x)))return;
  profession=p.profession;skill=p.skill;
 }
 if(!s.economy.professions[profession]?.skills.includes(skill))return;
 // On the full mastery curve the skilled wage requires Competent work.
 // Practising paid junior shifts must be able to reach that exact standard.
 // Keep the compact curve and previously offered contracts at the old terms.
 // Legacy cp and minimumCP never decide a vacancy, eligibility or pay.
 return {location:anchor.location,progress:0,profession:{kind:'work',employer:vendor,profession,skill,
  fee:0,wage:senior?4:2,cost:1,seconds:3600,uses,dc:senior?13:9,cp:1,reputation:0,
  minimumCP:senior?4:0,requiresSkills:senior?[skill]:[],requiresQualifications:[],
  ...(senior?{minimumMastery:{[skill]:steep?30:20}}:{}),
  ...(support.requiresKnowledge?{requiresKnowledge:[...support.requiresKnowledge]}:{}),
  development:{skills:[skill],challenge:senior?40:steep?30:25}}};
}

export function installCareers(s){
 const m=careers(s),e=registry(s),added=[];
 if(!m)return added;
 // A shop's first registered counter need not be its workshop. Consider
 // the local firm's actual public teaching work before falling back to
 // bookkeeping. Never replace an enrolled pair of posts.
 const sources=new Map();
 for(const [id,t] of Object.entries(s.targets)){
  const p=t.profession;
  if(!p?.uses||!own(e.firms,p.employer)||!ordinarySource(s,id))continue;
  if(!sources.has(p.employer))sources.set(p.employer,[]);
  sources.get(p.employer).push(id);
 }
 for(const [vendor,f] of Object.entries(e.firms)){
  if(own(e.mobility.ventures,vendor)&&!Object.keys(f.holders).length||f.case||own(m.posts,key(vendor,false)))continue;
  const candidates=sources.get(vendor)??[];
  const source=candidates.find(x=>own(e.networks?.shifts,x)&&template(s,vendor,x,false,0))??
   candidates.find(x=>template(s,vendor,x,false,0))??null;
  // A restricted professional post alone does not advertise public
  // accounting practice. The fallback belongs to a real retail counter.
  if(source===null&&s.targets[s.targets[f.anchor]?.profession?.supportFor]?.goods?.kind!=='buy')continue;
  const entry=template(s,vendor,source,false,0),terms=entry?.profession;
  if(!terms||own(s.economy.professions[terms.profession].techniques,terms.skill))continue;
  for(const senior of [false,true]){
   const k=key(vendor,senior);
   if(own(s.targets,k)||own(m.posts,k))throw Error('career opportunity collision');
   m.posts[k]={vendor,source,senior};
   // Adoption has no wage commitment. A subsequent sale or paid shift
   // may open one new offer under the same employer's real budget.
   s.targets[k]=senior?template(s,vendor,source,true,0):entry;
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
     !isDeepStrictEqual({...t,progress:0},template(s,x.vendor,x.source,x.senior,p.uses))&&
     !(s.economy.masteryCurve===2&&isDeepStrictEqual({...t,progress:0},template(s,x.vendor,x.source,x.senior,p.uses,false))))throw Error('invalid paid opportunity');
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

// On a new sale, a returning junior who has actually worked here can
// keep a scarce opening useful until the skilled rate is within reach.
// A proprietor knows their own hires, not the private careers of passers-by.
function preferJunior(s,entry,lead,source,qualifiedTerms){
 if(!s.targets[entry].progress&&!s.targets[lead].progress&&(!source||!s.targets[source].progress))return false;
 const local=s.targets[entry].location,m=careers(s),seen=new Set();
 for(const h of demonstrationHistory(s)){
  const r=h.result,x=r.occupation,id=x?.actorId;
  if(!id||seen.has(id)||r.status!=='committed'||!r.success||!(x.coinDelta>0)||
     x.targetId!==entry&&x.targetId!==lead&&x.targetId!==source||!m.experience[id])continue;
  const actor=s.actors[id];
  if(actor?.location!==local||!actor.living?.health.hp||!careerEligible(s,id,entry)||
     !meetsProfessionalRequirements(s,id,s.targets[entry].profession))continue;
  if(meetsProfessionalRequirements(s,id,qualifiedTerms))return false;
  seen.add(id);
 }
 return seen.size>0;
}

function offer(s,vendor,actorId,counter){
 const m=careers(s);if(!m||!openFirm(s,vendor))return;
 const entry=key(vendor,false),lead=key(vendor,true);
 if(!own(m.posts,entry))return;
 const {source}=m.posts[entry],e=registry(s),location=s.targets[entry].location;
 if(annihilatedLocation(s,location)||s.targets[entry].profession.uses&&s.targets[lead].profession.uses)return;
 if(counter!==undefined){
  const sale=s.targets[counter],batch=source&&e.production?.[source];
  if(sale?.location!==location||sale.goods?.vendor!==vendor||sale.goods.kind!=='buy')return;
  if(batch&&!own(s.goods.recipes[batch.recipe].outputs,sale.goods.item))return;
 }else if(actorId&&s.actors[actorId].location!==location)return;
 // Assess a returning worker against the next offer, even when the
 // dormant post still carries a previous contract. Never reprice live work.
 const skilled=template(s,vendor,source,true,1)?.profession;
 if(!skilled)return;
 const junior=actorId?!meetsProfessionalRequirements(s,actorId,skilled):preferJunior(s,entry,lead,source,skilled);
 // Keep a cushion for working capital, including one lot of each posted
 // procurement order. Payroll and other committed shifts are checked by
 // the ordinary enterprise owner.
 let reserve=1;
 for(const k of Object.keys(registry(s).networks?.procurement??{})){
  const g=s.targets[k].goods;if(g.vendor===vendor)reserve+=g.price;
 }
 for(const id of junior?[entry]:[lead,entry]){
  if(s.targets[id].profession.uses)continue;
  const terms=id===lead?skilled:template(s,vendor,source,false,1)?.profession;
  if(!terms||!businessCanBuy(s,vendor,reserve+terms.wage,true))continue;
  s.targets[id].profession=terms;return;
 }
}
export function replenishCareers(s,vendor,receipts,counter){
 if(!careers(s)||!Number.isSafeInteger(receipts)||receipts<=0)return;
 offer(s,vendor,undefined,counter);
}
export function recordPaidShift(s,q,p,success){
 const m=careers(s);
 if(!m||!success||p.kind!=='work'||p.wage<=p.fee||!own(registry(s).firms,p.employer))return;
 const count=m.experience[q.actorId]??0;
 m.experience[q.actorId]=Math.min(Number.MAX_SAFE_INTEGER,count+1);
 // A paid trial is evidence of the very skill exercised. Helpers still
 // need experience, and a generated vacancy never renews itself.
 if(!own(m.posts,q.targetId)&&(m.experience[q.actorId]>=2||m.posts[key(p.employer,false)]?.source===q.targetId))
  offer(s,p.employer,q.actorId);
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
