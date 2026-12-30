// A short-lived aftereffect of a real personal release. The most recent
// settlement contains the residual pressure of the earlier ones. It is
// read against the existing world clock, with no ticking actor ledger.
import {nativeHistory} from './campaign-history.mjs';
import {personalRelease} from './combat-ancestry.mjs';

const channels={
 martial:['martialUse','technique','techniqueUse','vitalDelta','vital'],
 arcane:['arcaneUse','arcaneUse','spellUse','manaDelta','mana'],
 soul:['soulAccess','soulAccess','soulUse','suDelta','su'],
 runic:['runicUse','runicUse','runeUse','chargeDelta','charge'],
 dimensional:['dimensionalUse','dimensional','dimensional','sruDelta','sru'],
 transmutation:['transmutationUse','transmutation','transmutation','gcuDelta','gcu'],
 covenant:['covenantUse','covenant','covenant','cruDelta','cru'],
 mysticism:['mysticismUse','mysticism','mysticism','chargeDelta','charge']
};
const positive=n=>Number.isSafeInteger(n)&&n>0;
export function energyPayment(r,system){
 if(!Object.hasOwn(channels,system))return 0;
 const [,,field,key]=channels[system],part=r?.[field];
 if(!part)return 0;
 // Manifestations and higher rites settle the actual sacred debit
 // explicitly. A resulting reserve is never the amount spent.
 if(system==='mysticism'&&Object.hasOwn(part,'chargeSpent'))return positive(part.chargeSpent)?part.chargeSpent:0;
 const paid=system==='runic'&&part.chargeDelta===0?-(part.manaDelta??r.manaDelta):-part[key];
 return positive(paid)?paid:0;
}
const calm=Object.freeze({load:0,flow:'Settled',settlesIn:0});
function current(load,settlesIn){
 return load>0?{load,flow:load<=20?'Stirred':load<=55?'Strained':'Turbulent',settlesIn}:calm;
}
// Personal strain changes control at this instant. Damage to the native
// structure is separate and remains even after the ripples have passed.
export function usableStability(q,load){
 const excess=Math.max(0,load-20-(q.throughput-100));
 return Math.floor(q.stability*(100-Math.floor(excess/3))/100);
}
export function flowNotice(use){
 if(!use||use.load<=20)return;
 return {system:use.system,...current(use.load,Math.ceil(use.load/use.rate))};
}
export function energyState(s,a,system,profile,at=s.time){
 if(!s.history||!Number.isSafeInteger(at))return calm;
 let last,revision=-1;
 for(const h of nativeHistory(s,a)){
  const x=h.energyUse;
  if(!x||x.system!==system||x.actorId!==a||x.at>at||h.result?.status!=='committed')continue;
  if(!last||x.at>last.at||x.at===last.at&&h.result.revision>revision){
   last=x;revision=h.result.revision;
  }
 }
 if(!last)return calm;
 const rate=last.rate;
 const load=last.load-(at-last.at)*rate;
 return current(load,Math.ceil(load/rate));
}

// The debit belongs to the local actor. Ignore linked sources, mixed
// craft orders, proof, prepaid applications and actions that only spend
// effort. In particular a Runic user draws on the chosen artifact or
// on their own mana. The charge of a remote contributor is never theirs.
const systems=Object.keys(channels);
const owner=(s,a,k)=>s[k==='soul'?'souls':k]?.[a];
function readyUnits(s,a,r,k){
 if(k==='arcane'||k==='runic'&&!r.runeUse.chargeDelta)return s.actors[a].mana;
 if(k==='runic')return s.runicArtifacts?.[r.runeUse.site]?.charge;
 return owner(s,a,k)?.[channels[k][4]];
}
// Compression allows a heavier release through the same channel. Control
// and throughput moderate the disturbance. Recovery and purity determine
// how quickly it clears. Capture those conditions at the time of use.
export function releasePressure(quality,paid,available,previous=0){
 const q=quality;
 const share=Number(BigInt(paid)*100n/BigInt(available));
 const relief=(q.throughput-100)+Math.floor((q.density-100)/7);
 const loss=Math.floor((100-q.stability)/2);
 const rise=Math.floor(share*(100+loss-relief)/100);
 const rate=Math.max(1,2+Math.floor((2*(q.recovery-100)+q.purity-60)/25)-Math.floor((100-q.stability)/35));
 return {load:Math.min(100,previous+rise),rate};
}
export function paidRelease(s,q,t,plan,r,at,read){
 if(!s.embodiedAscension||!r.elapsed||q.intent.startsWith('cultivate-')||!t||
    r.combat?.interrupted||r.nativeExchange?.interrupted||t.context?.successFacts?.some(f=>f.endsWith('-proven')))return;
 // Fast path for ordinary play and independent background activity.
 if(!r.techniqueUse&&!r.spellUse&&!r.runeUse&&!r.soulUse&&!t.dimensionalUse&&!t.transmutationUse&&!t.covenantUse&&!t.mysticismUse)return;
 const actorId=q.actorId;
 let system;
 for(const k of systems){
  const [use,key]=channels[k];
  if(!t[use]||!plan[key])continue;
  if(system)return;
  system=k;
 }
 if(!system)return;
 const native=owner(s,actorId,system),law=s[system+'Laws']?.[native?.law];
 if(!law?.groupedAptitude||law.refinementLaw?.version!==1||!personalRelease(s,actorId,t,plan,system)||
   plan.transmutation?.consume||plan.mysticism?.votive||plan.covenant?.guardian)return;
 if(system==='runic'&&!r.runeUse?.chargeDelta){
  if(!positive(plan.runicUse.cost)||!r.runeUse)return;
  // Keep unrelated mana charges on the carrier out of the payment.
  r.runeUse.manaDelta=-plan.runicUse.cost;
 }
 const paid=energyPayment(r,system);
 if(!paid)return;
 const available=readyUnits(s,actorId,r,system);
 if(!positive(available)||paid>available)return;
 const profile=read(s,actorId,system);
 if(!profile)return;
 const previous=energyState(s,actorId,system,profile,at).load;
 return {actorId,system,at,paid,available,...releasePressure(profile.quality,paid,available,previous)};
}
export function validateEnergyUse(s,h){
 const x=h.energyUse,r=h.result,a=h.encounterAction;
 if(!x||typeof x!=='object'||Array.isArray(x)||Object.keys(x).length!==7||
    typeof x.actorId!=='string'||!Object.hasOwn(s.actors,x.actorId)||
    typeof x.system!=='string'||!Object.hasOwn(channels,x.system)||!owner(s,x.actorId,x.system)||
    (a&&(a.actorId!==x.actorId||a.intent?.startsWith('cultivate-')))||
    !positive(r.elapsed)||r.combat?.interrupted||r.nativeExchange?.interrupted||
    !positive(x.paid)||!positive(x.available)||x.paid>x.available||energyPayment(r,x.system)!==x.paid||
    !Number.isSafeInteger(x.at)||x.at<0||x.at>s.time||r.concurrent&&x.at!==r.concurrent.completedAt||
    !positive(x.rate)||x.rate>5||!Number.isInteger(x.load)||x.load<0||x.load>100)
  throw Error('invalid personal energy release');
}
