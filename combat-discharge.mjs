// Price the prepared release after nativeOffense. Feeding the final debit
// back into damage would turn conduction losses into extra attack power.
// The native plans are disposable. No actor or equipment is changed here.
import {currentDeliveryLaw} from './native-combat-delivery.mjs';
import {martialAscensionMultiplier} from './martial-mc01.mjs';
import {arcaneAscension} from './arcane-refinement.mjs';
import {supremeArcaneLimits} from './arcane-identity.mjs';
import {soulAscension} from './soul-refinement.mjs';
import {runicCoreCapacity} from './runic.mjs';
import {runicArtifactAscension} from './runic-refinement.mjs';
import {dimensionalAscension} from './dimensional-refinement.mjs';
import {genesisAscension} from './transmutation-refinement.mjs';
import {covenantAscension} from './covenant-refinement.mjs';
import {mysticismAscension} from './mysticism-refinement.mjs';

const overflow={reason:'overflow'};
const positive=x=>Number.isSafeInteger(x)&&x>0;
// Price against the discounted work, never the bearer’s reserve size,
// health, opponent, clock, hit, number of victims or remaining balance.
// Give credit for energy already purchased by the native discharge law.
function floorCost(paid,base,n,d){
 if(!positive(paid)||!positive(base)||!Number.isSafeInteger(n)||n<0||!positive(d))return null;
 const floor=BigInt(base)+(BigInt(base)*BigInt(n))/BigInt(d);
 return floor>BigInt(Number.MAX_SAFE_INTEGER)?null:Math.max(paid,Number(floor));
}
function debit(p,key,available,reason,amount,resource,site){
 if(!positive(amount))return overflow;
 if(available<amount)return {reason,...(resource?{fundingNeed:{resource,amount:amount-available,...(site?{site}:{})}}:{})};
 p[key]=amount;
 return {};
}
// Material losses are local to the conducting circuit. Preserve the exact
// negotiated network/lattice split and never move a debit to another site.
function circuit(s,a,p,site,key){
 const v=s.runicArtifacts[site],pattern=s.runicPatterns[s.runicSites[site].pattern],law=s.runicLaws[pattern.law];
 if(!p[key]||!v.proven||v.owner!==a)return {};
 const flow=runicArtifactAscension(s,law,pattern,v);
 const price=floorCost(p[key],p[key],Math.max(0,Math.floor(Math.sqrt(flow))-2),8);
 if(price===null)return overflow;
 if(key==='cost')return debit(p,key,s.actors[a].mana,'resource',price);
 // Stored energy lost as heat does not traverse the outlet. The core
 // cannot expend more than its full charge in a single discharge.
 return debit(p,key,v.charge,'runic-charge',Math.min(price,runicCoreCapacity(law,pattern)),'runic-charge',site);
}
function runes(s,a,p){
 if(p.apex){
  for(const entry of p.costs){
   const r=circuit(s,a,entry,entry.site,'charge');
   if(r.reason)return r;
  }
  return {};
 }
 if(p.cost)return circuit(s,a,p,p.site,'cost');
 const local=circuit(s,a,p,p.site,'charge');
 if(local.reason)return local;
 if(p.donor)return circuit(s,a,p,p.donor,'donorCharge');
 if(p.latticeSupply)return circuit(s,a,p.latticeSupply,p.latticeSupply.site,'charge');
 return {};
}
export function priceCombatDischarge(s,a,t,c,p){
 if(t.combat?.scaling!=='native'||!['strike','area','guard'].includes(c?.kind))return {};
 const system=c.offense?.system??c.counter?.system;
 if(!system||system==='godhood'||system==='patronage')return {};
 const investor=p.investment??1;
 const ar=s.arcane?.[a],al=s.arcaneLaws?.[ar?.law];
 // Earlier authored High Sage histories can have the full steep study
 // requirements without the later masteryGrowth field.
 if(!currentDeliveryLaw(s,a,t,system,p)&&!(system==='arcane'&&s.embodiedAscension&&al?.refinementLaw&&al.groupedAptitude&&al.mastery>=720))return {};
 if(system==='martial'){
  const m=s.martial[a],q=p.technique;
  if(q.geography||t.martialUse?.scope)return {};
  const flow=martialAscensionMultiplier(s,m);
  const nominal=s.martialTechniques[q.technique]?.vitalCost??q.cost;
  // Dense circulation costs more than a light touch. Physical carrier
  // effort and previously paid manifestation uses remain separate.
  const work=Math.min(48,nominal*investor);
  return debit(q,'cost',m.vital,'vital-force',floorCost(q.cost,Math.min(q.cost,nominal*investor),Math.max(0,flow-4)*work,72));
 }
 if(system==='arcane'){
  const q=p.arcaneUse,spell=s.arcaneSpells[q.spell],flow=arcaneAscension(s,al,ar);
  const load=spell.components.reduce((sum,id)=>sum+al.principles[id].mu,0)*investor;
  const limit=supremeArcaneLimits(s,a,al,ar).throughput;
  // Quadratic load makes concentrated weaving expensive while a little
  // flame remains cheap. Inherited throughput and formula discounts survive.
  const work=Math.min(limit,load);
  return debit(q,'cost',s.actors[a].mana,'resource',floorCost(q.cost,q.formulaCost??q.cost,2*Math.max(0,flow-4)*work*work,limit*limit));
 }
 if(system==='runic')return runes(s,a,p.runicUse);
 if(system==='soul'){
  const q=p.soulAccess,m=s.souls[a],flow=soulAscension(s,s.soulLaws[m.law],m);
  if(q.consume||t.soulAccess.trait)return {};
  const focus={projection:2,incarnation:3,split:4,domain:5,world:6,primordial:7}[t.soulAccess.form];
  return debit(q,'su',m.su,'soul-units',floorCost(q.su,q.baseSU===undefined?q.su:q.baseSU*investor,Math.max(0,flow-6)*focus,12));
 }
 if(system==='dimensional'){
  const q=p.dimensional,m=s.dimensional[a],flow=dimensionalAscension(s,s.dimensionalLaws[m.law],m);
  if(q.proof||q.travel)return {};
  const load=t.dimensionalUse.application==='fold'?3:2;
  return debit(q,'sru',m.sru,'spatial-resonance',floorCost(q.sru,q.baseSRU===undefined?q.sru:q.baseSRU*investor,Math.max(0,flow-4)*load,12));
 }
 if(system==='transmutation'){
  const q=p.transmutation,m=s.transmutation[a],flow=genesisAscension(s,s.transmutationLaws[m.law],m);
  if(q.proof)return {};
  const units=t.transmutationUse.coupling?3:2;
  const energy=debit(q,'gcu',m.gcu,'genesis-charge',floorCost(q.gcu,Math.min(q.gcu,3*units*investor),flow-1,4));
  if(energy.reason)return energy;
  return debit(q,'metabolic',m.metabolic,'metabolic-reserve',floorCost(q.metabolic,Math.min(q.metabolic,units*investor),flow-1,8));
 }
 if(system==='covenant'){
  const q=p.covenant,m=s.covenant[a],flow=covenantAscension(s,s.covenantLaws[m.law],m,q.conductingGrade);
  if(q.proof)return {};
  const channels=q.networkUse?4:q.consumePermission?3:2;
  const base=q.networkUse?Math.min(q.cru,28*investor):q.cru;
  return debit(q,'cru',m.cru,'covenant-resonance',floorCost(q.cru,base,Math.max(0,flow-4)*channels,16),'CRU');
 }
 if(system==='mysticism'){
  const q=p.mysticism,m=s.mysticism[a];
  // A borrowed field, a blessing and a finite prepaid rite continue to
  // spend only the consent and uses actually granted by their source.
  if(!q.charge||q.source&&q.source!==a||q.kind==='use-blessing')return {};
  const flow=mysticismAscension(s,s.mysticismLaws[m.law],m);
  const full={domain:10,incarnation:16,concord:24,theophany:32}[t.mysticismUse.mode];
  const base=full?Math.min(q.charge,full*investor):q.charge;
  return debit(q,'charge',m.charge,'mysticism-charge',floorCost(q.charge,base,Math.max(0,flow-6),4),'sacred-charge');
 }
 return {};
}
