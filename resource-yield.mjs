// A site supplies the opportunity to gather energy. The native law still
// decides access, the form of fuel, the stored maximum, strain and payment.
import {resourceProfile,resourceLesson,resourcePracticeBoundary} from './resource-mastery.mjs';
import {sourceAt,localSource} from './world-source.mjs';

const gathering={martial:'circulate',arcane:'circulate',soul:'meditate',runic:'charge-core',
 dimensional:'recover',transmutation:'generate-charge',covenant:'resonate',mysticism:'prepare-rite'};
const current=(s,l)=>s.embodiedAscension===true&&l?.groupedAptitude===true&&l.refinementLaw?.version===1;
function efficiency(s,a,system){
 const q=resourceProfile(s,a,system)?.quality;
 const density=sourceAt(s,s.actors[a].location)?.density??100;
 // Poor sites slow the process without turning corridors into hard locks.
 // Purity reduces loss during conversion. Recovery sets the rate at which
 // the body can take it in. Neither term changes the size of a reserve.
 return (100+density)/200*(q?q.recovery/100*(1+(q.purity-60)/400):1);
}

export function recovered(s,a,system,l,raw,limit=Number.MAX_SAFE_INTEGER){
 if(!current(s,l)||!(raw>0))return raw;
 return Math.min(limit,Math.max(1,Math.round(raw*efficiency(s,a,system))));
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
 return current(s,l)?Math.max(1,Math.round(seconds/efficiency(s,a,'runic'))):seconds;
}

// Only direct personal utility costs can lose less fuel. No discount on
// opposed delivery, material inputs, proof, delegated channels or upkeep.
// A full 10% saving requires 100 purity. Round savings down, never to zero
// cost. Keep large integer prices exact across the safe-integer range.
export function efficientCost(s,a,system,l,t,units){
 if(!current(s,l)||!Number.isSafeInteger(units)||units<10||!t.context||t.combat||t.warfare||
    t.context.successFacts?.some(k=>k.endsWith('-proven')))return units;
 const purity=resourceProfile(s,a,system)?.quality.purity;
 if(!(purity>60))return units;
 return units-Number(BigInt(units)*BigInt(purity-60)/400n);
}

// The last gathering session of a day must settle with that day's draw.
// Stop strictly before the boundary. A single session which itself crosses
// midnight is still a normal legal action, due on its own completion day.
// Other lessons can also carry a captured local density into their practice.
export function recoveryBounds(s,q,p,unit,startedAt){
 const system=q.intent.slice(10),work=p.t[system];
 if(!work||!resourceLesson(system,work.kind))return [];
 const source=localSource(s,s.actors[q.actorId].location).worldSource;
 const tomorrow=86400-startedAt%86400;
 const bounds=source?[['local-source',Math.max(1,Math.floor((tomorrow-1)/unit))]]:[];
 // All paid work settles against the world day, even for older laws
 // whose conversion rates do not depend on a practitioner's stage.
 if(current(s,s[system+'Laws']?.[work.law])&&gathering[system]===work.kind){
  const sessions=resourcePracticeBoundary(s,q.actorId,system,work.kind,q.inputs?.resourceFocus,unit,source?.density??100);
  if(Number.isFinite(sessions))bounds.push(['resource-stage',sessions]);
 }
 return bounds;
}
