import {inheritAuctionClaims} from './business-auctions.mjs';
import {prepareTestament,applyTestament} from './testament-options.mjs';
import {prepareBusinessSuccession,inheritBusinesses} from './business-succession.mjs';
import {targetEntries,targetValues} from './validation-targets.mjs';
import {localCalendarDate} from './immersion.mjs';
import {drawPopulation} from './population.mjs';
import {racialAdultYears} from './species.mjs';
import {scopeLeaves,scopeContains} from './world-scope.mjs';
import {racialProfile,raceOf} from './species.mjs';
import {embodiedVitality} from './native-durability.mjs';
import {inheritableRunes,inheritRunes} from './runic-industry.mjs';
// Life history is separate from HP and from any future divine identity.
const own=(o,k)=>!!o&&Object.hasOwn(o,k);
const rec=x=>x!==null&&typeof x==='object'&&!Array.isArray(x);
const only=(o,ks)=>rec(o)&&Object.keys(o).every(k=>ks.includes(k));
const count=(o,k)=>own(o,k)?o[k]:0;
const uint=x=>Number.isSafeInteger(x)&&x>=0;
const actor=(s,a)=>typeof a==='string'&&own(s.actors,a)&&!!s.actors[a].living;
export const deceased=(s,a)=>!!s.lifecycles?.[a]?.death;
export const estateIntents=['bequeath','inherit'];
// A geographic death must arise from a committed successful native terrain
// collapse at the actual leaf, not a generic lethal flag or a forged target.
function geographicDeath(s,a,d){
 const t=s.targets[d.targetId],genesis=t?.transmutation?.kind==='unmake-biosphere',scope=genesis?t.transmutation.subject:['fracture-terrain','annihilate-world'].includes(t?.arcane?.kind)?t.arcane.scope:t?.martialUse?.scope&&!t.combat?t.martialUse.scope:null;
 if(!scope||!scopeContains(s,scope,s.actors[a].location))return false;
 return Object.values(s.history??{}).some(h=>{const r=h.result,e=genesis?r.transmutation?.scopeEffect:r.arcaneCultivation?.terrainEffect??r.techniqueUse?.terrainEffect;
  return r.revision===d.revision&&r.success===true&&e?.scope===scope&&(genesis?e.contacts?.some(x=>x.damage>0&&scopeContains(s,x.region,s.actors[a].location)):e.changes.some(x=>(x.change<0||['annihilate-world','martial-world-annihilation'].includes(e.kind)&&e.contacts?.some(c=>c.region===x.region&&c.damage>0))&&x.after===0&&scopeContains(s,x.region,s.actors[a].location)))&&e.inhabitants?.some(x=>x.actor===a&&x.death?.targetId===d.targetId||!x.actor&&x.deceased>0&&scopeContains(s,x.region,s.actors[a].location));});
}
export function validateLifecycles(s){
 if(s.lifecycles!==undefined&&!rec(s.lifecycles))throw Error('invalid lifecycle registry');
 for(const [a,l] of Object.entries(s.lifecycles??{})){
  if(!actor(s,a)||!only(l,['ageSeconds','registeredAt','birthCalendarLocation','will','death','settlement'])||!uint(l.ageSeconds)||!uint(l.registeredAt)||l.registeredAt>s.time||own(l,'birthCalendarLocation')&&(typeof l.birthCalendarLocation!=='string'||!l.birthCalendarLocation||l.birthCalendarLocation.length>80))throw Error('invalid lifecycle');
  if(l.will!==undefined&&(!only(l.will,['beneficiary','revision'])||!actor(s,l.will.beneficiary)||l.will.beneficiary===a||!uint(l.will.revision)||!l.will.revision||l.will.revision>s.revision))throw Error('invalid will');
  if(l.death!==undefined&&(!only(l.death,['time','revision','targetId'])||!uint(l.death.time)||l.death.time<l.registeredAt||l.death.time>s.time||!uint(l.death.revision)||!l.death.revision||l.death.revision>s.revision||!own(s.targets,l.death.targetId)||!(geographicDeath(s,a,l.death)||s.targets[l.death.targetId].transmutation?.kind==='unmake-biosphere'&&s.actors[a].wildlife&&scopeLeaves(s,s.targets[l.death.targetId].transmutation.subject).includes(s.actors[a].wildlife.region)||[s.targets[l.death.targetId].physical?.onSuccess,s.targets[l.death.targetId].physical?.onFailure].some(e=>e?.fatal)||s.targets[l.death.targetId].combat?.fatal===true&&(s.targets[l.death.targetId].combat.kind==='strike'&&s.targets[l.death.targetId].combat.opponent===a||s.targets[l.death.targetId].combat.kind==='area'&&s.targets[l.death.targetId].combat.opponents.includes(a)))||s.actors[a].living.health.hp!==0||l.will?.revision>l.death.revision))throw Error('invalid death');
  if(l.settlement!==undefined&&(!l.death||!l.will||!only(l.settlement,['beneficiary','revision'])||l.settlement.beneficiary!==l.will.beneficiary||!uint(l.settlement.revision)||l.settlement.revision<=l.death.revision||l.settlement.revision>s.revision||count(s.economy?.balances,a)!==0||Object.keys(s.goods?.stocks[a]??{}).length))throw Error('invalid estate settlement');
 }
 for(const t of targetValues(s))if(own(t,'estate')){
  const p=t.estate;if(!only(p,['kind','owner','beneficiary','seconds','cost','uses','knowledge'])||!estateIntents.includes(p.kind)||!actor(s,p.owner)||!own(s.lifecycles,p.owner)||!actor(s,p.beneficiary)||p.owner===p.beneficiary||!uint(p.seconds)||!p.seconds||!uint(p.cost)||!uint(p.uses)||own(p,'knowledge')&&s.world?.facts?.[p.knowledge]?.kind!=='fact'||['physical','travel','social','healthCare','nativePractice','nativeChallenge','profession','context','goods','organisation','political','affiliation'].some(k=>own(t,k)))throw Error('invalid estate target');
 }
}
// A rounded age is a range, not an anniversary. Use a separate reproducible
// population stream, leaving all other generation and gameplay RNG intact.
const YEAR=31536000;
const ageAt=(l,time)=>l.ageSeconds+time-l.registeredAt;
function birthdayOffset(s,a,cap){let seed=(s.rng^0x813be927)>>>0;for(const c of 'birthday|'+a)seed=Math.imul(seed^c.charCodeAt(0),16777619)>>>0;return drawPopulation({rng:seed},Math.max(0,Math.min(YEAR-1,Math.floor(cap)))+1);}
function ageCap(s,a,base,at,life,kin,care){let cap=Math.min(YEAR-1,Number.MAX_SAFE_INTEGER-base);
 for(const p of kin??[]){const l=life(p),body=s.actors[p]?.living;if(l&&body?.origin==='mortal')cap=Math.min(cap,ageAt(l,at)-racialAdultYears(body,s)*YEAR-base);}
 for(const [p,r] of Object.entries(care??{})){const l=life(p),body=s.actors[p]?.living;if(l&&body?.origin==='mortal')cap=Math.min(cap,ageAt(l,at)+(r.sinceAge??0)*YEAR-racialAdultYears(body,s)*YEAR-base);}
 return cap;
}
// Resolve all rounded inputs before the existing family/history owners check
// their chronology. Parents with established ages constrain younger records.
export function prepareLifecycleBirthdays(s,inputs){
 const ls=inputs.lifecycles??{},ordered=Object.entries(ls).filter(([,l])=>own(l,'generatedBirthday')).sort(([,a],[,b])=>b.ageSeconds-a.ageSeconds);
 const life=a=>s.lifecycles?.[a]??(ls[a]&&{...ls[a],registeredAt:s.time});
 for(const [a,l] of ordered){if(!only(l,['ageSeconds','generatedBirthday'])||l.generatedBirthday!==true||!uint(l.ageSeconds)||l.ageSeconds%YEAR||!actor(s,a)||own(s.lifecycles,a))throw Error('invalid rounded age');
  const cap=ageCap(s,a,l.ageSeconds,s.time,life,inputs.kinship?.[a]?.parents,inputs.kinshipCaregivers?.[a]);
  // Previously authored rounded genealogy may already have an inconsistent
  // adult-age gap. Do not rewrite it or widen that gap in this fix.
  ls[a]={ageSeconds:l.ageSeconds+birthdayOffset(s,a,cap),birthCalendarLocation:s.actors[a].location};
 }
}
export function generatedPlayerLifecycle(s,a,ageSeconds){return {ageSeconds:ageSeconds+birthdayOffset(s,a,Math.min(YEAR-1,Number.MAX_SAFE_INTEGER-ageSeconds)),registeredAt:s.time,birthCalendarLocation:s.actors[a].location};}
// Explicit one-time completion of a legacy rounded record, never a general
// age edit. Keep the current completed age and all prior events, family edges,
// resources and time. Actual recorded births and deceased actors are excluded.
export function completeBirthdays(s,inputs){
 for(const [a,v] of Object.entries(inputs.birthdays??{})){const l=s.lifecycles?.[a];if(!actor(s,a)||!l||own(l,'birthCalendarLocation')||l.death||!l.ageSeconds||l.ageSeconds%YEAR||!only(v,['location'])||!own(s.world?.entities,v.location))throw Error('invalid missing birthday');
  const cap=Math.min(YEAR-1-ageAt(l,s.time)%YEAR,ageCap(s,a,l.ageSeconds,l.registeredAt,p=>s.lifecycles?.[p],s.kinship?.[a]?.parents,s.kinship?.[a]?.caregivers));if(cap<0)throw Error('inconsistent birthday chronology');
  l.ageSeconds+=birthdayOffset(s,a,cap);l.birthCalendarLocation=v.location;
 }
}
export function registerLifecycles(s,inputs){
 if(!own(inputs,'lifecycles'))return;
 const ls=s.lifecycles??={};for(const [a,l] of Object.entries(inputs.lifecycles)){
  if(!actor(s,a)||own(ls,a)||!only(l,['ageSeconds','birthCalendarLocation'])||!uint(l.ageSeconds)||own(l,'birthCalendarLocation')&&l.birthCalendarLocation!==s.actors[a].location)throw Error('invalid new lifecycle');
  ls[a]={ageSeconds:l.ageSeconds,registeredAt:s.time,...(own(l,'birthCalendarLocation')?{birthCalendarLocation:l.birthCalendarLocation}:{})};
 }
}
export function recordDeath(s,a,targetId,health){
 if(!health?.fatal||health.hp!==0)return null;
 const l=s.lifecycles[a];l.death={time:s.time,revision:s.revision,targetId};
 return {...l.death};
}
export function prepareEstate(s,q,t){
 const p=t.estate;if(!p||p.kind!==q.intent)return {reason:'unsupported'};
 const l=s.lifecycles[p.owner];if(!p.uses)return {reason:'estate-unavailable'};
 if(p.knowledge&&!s.actors[q.actorId].knowledge.includes(p.knowledge))return {reason:'estate-unknown'};
 const local=prepareTestament(s,q,t);if(local)return local;
 if(p.kind==='bequeath'){
  if(q.actorId!==p.owner||l.death||deceased(s,p.beneficiary)||l.will?.beneficiary===p.beneficiary)return {reason:'estate-authority'};
 }else{
  if(q.actorId!==p.beneficiary||!l.death||l.settlement||l.will?.beneficiary!==q.actorId)return {reason:'estate-authority'};
  const b=s.economy?.balances,m=s.goods?.stocks,saved=s.economy?.circulation?.enterprises?.mobility?.people[p.owner]?.saved??0;
  const coins=count(b,p.owner)+saved,items=own(m,p.owner)?m[p.owner]:{};
  if(coins&&(!own(b,q.actorId)||b[q.actorId]>Number.MAX_SAFE_INTEGER-coins))return {reason:'estate-capacity'};
  if(Object.keys(items).length&&(!own(m,q.actorId)||Object.entries(items).some(([k,v])=>count(m[q.actorId],k)>Number.MAX_SAFE_INTEGER-v)))return {reason:'estate-capacity'};
  if(!own(b,q.actorId)&&Object.values(s.economy?.circulation?.enterprises?.firms??{}).some(f=>
    f.case?.creditor===p.owner&&f.case.recovered<f.case.loss))return {reason:'estate-capacity'};
  const succession=prepareBusinessSuccession(s,p.owner,q.actorId);
  if(succession?.reason)return succession;
  return {p,coins,items,...(saved?{saved}:{}),...(succession?{succession}:{}),runes:inheritableRunes(s,p.owner),action:{cost:p.cost,seconds:p.seconds,dc:0}};
 }
 return {p,action:{cost:p.cost,seconds:p.seconds,dc:0}};
}
export function applyEstate(s,q,{p,coins=0,items={},runes=[],succession,saved=0}){
 let businesses;
 const l=s.lifecycles[p.owner];s.targets[q.targetId].estate.uses--;
 if(p.kind==='bequeath'){l.will={beneficiary:p.beneficiary,revision:s.revision};applyTestament(s,q,p);}
 else{
  if(saved)s.economy.circulation.enterprises.mobility.people[p.owner].saved=0;
  if(coins){s.economy.balances[p.owner]=0;s.economy.balances[q.actorId]+=coins;}
  if(Object.keys(items).length){const m=s.goods.stocks[q.actorId];for(const [k,v] of Object.entries(items))m[k]=count(m,k)+v;s.goods.stocks[p.owner]={};}
  inheritRunes(s,q.actorId,runes);
  businesses=inheritBusinesses(s,p.owner,q.actorId,succession);
  const claims=inheritAuctionClaims(s,p.owner,q.actorId);
  if(claims?.length)businesses=[...(businesses??[]),...claims];
  l.settlement={beneficiary:q.actorId,revision:s.revision};
 }
 return {kind:p.kind,owner:p.owner,beneficiary:p.beneficiary,coins,...(saved?{savingsIncluded:saved}:{}),items:{...items},...(runes.length?{runes:[...runes]}:{}),...(businesses?{businesses}:{})};
}
// An heir must know the disclosed testament, not inspect private wills
// or inherit automatically. The same claim planner governs all actors.
export function estateGoals(s,a){
 const actor=s.actors[a];if(!actor?.agency||!actor.living?.health.hp||deceased(s,a))return [];
 return targetEntries(s,'estate').filter(([id,t])=>!t.secret&&t.location===actor.location&&t.estate?.kind==='inherit'&&t.estate.beneficiary===a&&t.estate.knowledge&&actor.knowledge.includes(t.estate.knowledge)&&!actor.agency.goals.some(g=>!g.done&&g.targetId===id)&&!prepareEstate(s,{actorId:a,intent:'inherit'},t).reason).map(([targetId])=>({id:targetId,targetId,intent:'inherit',source:'estate-continuity',motive:'duty',priority:60,repeat:false,done:false}));
}
export function birthDate(s,a){const l=s.lifecycles?.[a];if(!l||!own(l,'birthCalendarLocation'))return null;return localCalendarDate(s,l.birthCalendarLocation,BigInt(l.registeredAt)-BigInt(l.ageSeconds));}
export function lifecycleView(s,a){
 const l=s.lifecycles?.[a];if(!l)return {};
 const age=BigInt(l.ageSeconds)+BigInt((l.death?.time??s.time)-l.registeredAt);
 const vitality=embodiedVitality(s,a),race=racialProfile(raceOf(s.actors[a].living),s);
 const longevity=race&&vitality.longevityFactor>1?{typicalLifespanYears:race.typicalLifespan*vitality.longevityFactor,scope:'attained-biological-expectancy'}:null;
 const birth=birthDate(s,a);
 return {lifecycle:{...(birth?{birthDate:birth}:{}),...(longevity?{longevity}:{}),...(vitality.recoveryPerHour?{restRecoveryPerHour:vitality.recoveryPerHour}:{}),ageSeconds:age<=BigInt(Number.MAX_SAFE_INTEGER)?Number(age):age.toString(),status:l.death?'deceased':s.actors[a].living.health.hp===0?'incapacitated':'living',...(l.death?{death:{...l.death}}:{}),...(l.will?{will:{...l.will}}:{}),...(l.settlement?{settlement:{...l.settlement}}:{})}};
}
