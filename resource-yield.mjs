// A site supplies the opportunity to gather energy. The native law still
// decides access, the form of fuel, the stored maximum, strain and payment.
import {goldenDate} from './golden-age.mjs';
import {regionAt} from './world-scope.mjs';
import {resourceProfile,resourceLesson,resourcePracticeBoundary} from './resource-mastery.mjs';
import {energyState} from './energy-behaviour.mjs';
import {sourceAt,localSource} from './world-source.mjs';

const gathering={martial:'circulate',arcane:'circulate',soul:'meditate',runic:'charge-core',
 dimensional:'recover',transmutation:'generate-charge',covenant:'resonate',mysticism:'prepare-rite'};
const current=(s,l)=>s.embodiedAscension===true&&l?.groupedAptitude===true&&l.refinementLaw?.version===1;
// Wounds, an unstable circuit and accumulating native strain impair
// control. Discrete bands also give long practices exact points to reprice.
const control=q=>q.stability>=75?100:q.stability>=50?90:q.stability>=25?75:60;

function efficiency(s,a,system){
 const q=resourceProfile(s,a,system)?.quality;
 const density=sourceAt(s,s.actors[a].location)?.density??100;
 // A depleted place slows recovery. Purity reduces waste, flow moves
 // more through a channel and concentrated energy carries more per pass.
 // The three adjustments stay small even if all are perfected together.
 const local=(100+density)/200;
 if(!q)return {rate:local,retained:1};
 const handling=1+(q.purity-60)/400+(q.throughput-100)/200+(q.density-100)/1400;
 return {rate:local*q.recovery/100*handling,retained:control(q)/100};
}

// Ordinary practice below one fifth of the full vessel keeps its native
// yield. Oversized efforts approach one third per session before local
// conditions and handling. At peak quality even the richest site then
// supplies at most 78% from empty. Native ceilings remain absolute.
// Use full capacity here, never the missing amount. Topping off and a
// sustained sequence of identical doses must quote the same unit price.
export function recovered(s,a,system,l,raw,capacity=Number.MAX_SAFE_INTEGER,limit=capacity){
 if(!current(s,l)||!(raw>0)||!capacity)return Math.min(raw,limit);
 const ceiling=capacity/3,knee=capacity/5;
 const excess=Math.max(0,raw-knee),span=ceiling-knee;
 const accepted=excess?knee+excess*span/(span+excess):raw;
 const {rate,retained}=efficiency(s,a,system);
 // Damage affects what the vessel retains even if a powerful practitioner
 // is already reaching a fixed native delivery ceiling.
 return Math.min(limit,Math.max(1,Math.round(Math.min(limit,accepted*rate)*retained)));
}

// A new vessel cannot pull its entire capacity through a single untrained
// breath. Soft saturation preserves differences between gifts and aptitude.
// The restriction recedes with the formation of each meridian network.
export function martialIntake(s,a,l,m,raw,effort,capacity){
 if(!current(s,l)||!m.awake||!(raw>0))return raw;
 const network=m.mc01?.network??0;
 const adjusted=network<3?raw/(1+raw*(3-network)*80/(3*effort*capacity)):raw;
 return recovered(s,a,'martial',l,adjusted,capacity);
}

// A Runic core never creates charge from nothing. Its conductor can
// complete the same paid conversion faster, subject to physical throughput.
export function chargingSeconds(s,a,l,seconds){
 if(!current(s,l))return seconds;
 const {rate,retained}=efficiency(s,a,'runic');
 return Math.max(1,Math.round(seconds/(rate*retained)));
}

// Only direct personal utility costs can lose less fuel. No discount on
// opposed delivery, material inputs, proof, delegated channels or upkeep.
// Perfect purity saves up to 10%, flow and controlled compression up to
// another 10% combined. Only the saving can be lost when strained. Keep
// prices exact even for large integer costs and round savings down.
export function efficientCost(s,a,system,l,t,units){
 if(!current(s,l)||!Number.isSafeInteger(units)||units<5||!t.context||t.combat||t.warfare||
    t.context.successFacts?.some(k=>k.endsWith('-proven')))return units;
 const profile=resourceProfile(s,a,system),q=profile?.quality;
 if(!q)return units;
 const points=q.purity-60+(q.throughput-100)+Math.floor((q.density-100)/7);
 if(points<=0)return units;
 const benefit=BigInt(units)*BigInt(points)*BigInt(control(q));
 if(benefit<40000n)return units;
 const load=energyState(s,a,system,profile).load;
 const available=160-Math.max(0,load-20);
 return units-Number(benefit*BigInt(available)/6400000n);
}

// Two gathering actions accrue strain as well as fuel. Locate the first
// session that changes the next quote via the actual owner, preserving
// wound and precision effects. No passive time or speculative practice.
function strainBoundary(s,q,system,plan){
 if(!(plan?.strain>0)||!['covenant','transmutation'].includes(system))return;
 const id=q.actorId,m=s[system][id],l=s[system+'Laws'][m.law];
 const max=system==='covenant'?l.maxStrain:l.strain;
 const count=Math.min(q.inputs.sustainedSessions,Math.floor((max-m.strain)/plan.strain),
  Math.ceil(plan.sustainedRemaining/plan[plan.sustainedGainField??'gain']));
 if(!(count>1))return;
 const initial=control(resourceProfile(s,id,system).quality);
 const lower=n=>{
  const projected={...s,[system]:{...s[system],[id]:{...m,strain:m.strain+n*plan.strain}}};
  return control(resourceProfile(projected,id,system).quality)<initial;
 };
 // A change only after the last affordable exercise needs no earlier cut.
 let low=1,high=count-1;
 if(!lower(high))return;
 while(low<high){
  const mid=low+Math.floor((high-low)/2);
  if(lower(mid))high=mid;
  else low=mid+1;
 }
 return low;
}

// The last gathering session of a day must settle with that day's draw.
// Stop strictly before the boundary. A single session which itself crosses
// midnight is still a normal legal action, due on its own completion day.
// Other lessons can also carry a captured local density into their practice.
export function recoveryBounds(s,q,p,unit,startedAt){
 const system=q.intent.slice(10),work=p.t[system];
 if(!work||!resourceLesson(system,work.kind))return [];
 const source=localSource(s,s.actors[q.actorId].location).worldSource;
 const untilCivil=s.flourishing&&goldenDate(s,regionAt(s,s.actors[q.actorId].location),startedAt)?.midnight;
 const tomorrow=Math.min(86400-startedAt%86400,untilCivil??86400);
 const bounds=source?[['local-source',Math.max(1,Math.floor((tomorrow-1)/unit))]]:[];
 // All paid work settles against the world day, even for older laws
 // whose conversion rates do not depend on a practitioner's stage.
 if(current(s,s[system+'Laws']?.[work.law])&&gathering[system]===work.kind){
  const sessions=resourcePracticeBoundary(s,q.actorId,system,work.kind,q.inputs?.resourceFocus,unit,source?.density??100);
  if(Number.isFinite(sessions))bounds.push(['resource-stage',sessions]);
  const strain=strainBoundary(s,q,system,p[system]);
  if(strain)bounds.push(['resource-stability',strain]);
 }
 return bounds;
}
