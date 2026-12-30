// Price the prepared release after nativeOffense. Feeding the final debit
// back into damage would turn conduction losses into extra attack power.
// The native plans are disposable. No actor or equipment is changed here.
import {currentDeliveryLaw,releaseQuality} from './native-combat-delivery.mjs';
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
// At higher investment the additional streams interfere with each other.
// Use the actual energy delivered through the chosen channel, with a
// discipline-specific conversion and upper bound on the extra work. A
// discounted native cost stays cheaper, even when output is unchanged.
// Apply this to every paid release. There is no action-count penalty and
// no long-lived fatigue counter that could leak between encounters.
function concentrated(cost,output,streams,conversion,divisor){
 if(!positive(cost)||!streams||output<=0n)return cost;
 const paid=BigInt(cost);
 const loss=paid*BigInt(streams)*output/(BigInt(divisor)*(output+paid*BigInt(conversion)));
 return paid+loss>BigInt(Number.MAX_SAFE_INTEGER)?null:Number(paid+loss);
}
function debit(p,key,available,reason,amount,resource,site,saving=0){
 if(!positive(amount))return overflow;
 // Reclaim at most one fifth of the losses. The original, already
 // validated payment, investment, wear and secondary burdens still stand.
 if(saving&&amount>p[key])amount-=Number(BigInt(amount-p[key])*BigInt(saving)/1000n);
 if(available<amount)return {reason,...(resource?{fundingNeed:{resource,amount:amount-available,...(site?{site}:{})}}:{})};
 p[key]=amount;
 return {};
}
// Material losses are local to the conducting circuit. Preserve the exact
// negotiated network/lattice split and never move a debit to another site.
function circuit(s,a,p,site,key,output=0n,extra=0,saving=0){
 const v=s.runicArtifacts[site],pattern=s.runicPatterns[s.runicSites[site].pattern],law=s.runicLaws[pattern.law];
 if(!p[key]||!v.proven||v.owner!==a)return {};
 const flow=runicArtifactAscension(s,law,pattern,v);
 const heat=floorCost(p[key],p[key],Math.max(0,Math.floor(Math.sqrt(flow))-2),8);
 const price=concentrated(heat,output,extra,12,6);
 if(price===null)return overflow;
 if(key==='cost')return debit(p,key,s.actors[a].mana,'resource',price,undefined,undefined,saving);
 // Stored energy lost as heat does not traverse the outlet. The core
 // cannot expend more than its full charge in a single discharge.
 return debit(p,key,v.charge,'runic-charge',Math.min(price,runicCoreCapacity(law,pattern)),'runic-charge',site,saving);
}
function runes(s,a,p,output,extra,saving){
 if(p.apex){
  for(const entry of p.costs){
   const r=circuit(s,a,entry,entry.site,'charge');
   if(r.reason)return r;
  }
  return {};
 }
 if(p.cost)return circuit(s,a,p,p.site,'cost',output,extra,saving);
 // A lattice may already have routed every local unit. Split the
 // metered load in the negotiated proportions without shifting funding.
 const remote=p.donorCharge??p.latticeSupply?.charge??0;
 const localOutput=remote?output*BigInt(p.charge)/(BigInt(p.charge)+BigInt(remote)):output;
 const local=circuit(s,a,p,p.site,'charge',localOutput,extra,saving);
 if(local.reason)return local;
 if(p.donor)return circuit(s,a,p,p.donor,'donorCharge',output-localOutput,extra);
 if(p.latticeSupply)return circuit(s,a,p.latticeSupply,p.latticeSupply.site,'charge',output-localOutput,extra);
 return {};
}
function resonancePrice(paid,base,flow,channels){
 return floorCost(paid,base,Math.max(0,flow-4)*channels,16);
}
// A pledge is still only a proposal. Before suggesting extra streams,
// allow for the maximum concentration loss without predicting a grant,
// taking a discount or inspecting the spirit's resources.
export function canRaisePactOffer(s,a,load,streams){
 const m=s.covenant[a],l=s.covenantLaws[m.law],paid=load.cru*streams;
 const price=resonancePrice(paid,paid,covenantAscension(s,l,m),3);
 return price!==null&&m.cru>=price+Math.floor(price*(streams-1)/5)&&m.strain+load.strain*streams<=l.maxStrain;
}
export function priceCombatDischarge(s,a,t,c,p,output=0n,saving){
 if(t.combat?.scaling!=='native'||!['strike','area','guard'].includes(c?.kind))return {};
 const system=c.offense?.system??c.counter?.system;
 if(!system||system==='godhood'||system==='patronage')return {};
 const investor=p.investment??1,extra=investor-1;
 const ar=s.arcane?.[a],al=s.arcaneLaws?.[ar?.law];
 // Earlier authored High Sage histories can have the full steep study
 // requirements without the later masteryGrowth field.
 if(!currentDeliveryLaw(s,a,t,system,p)&&!(system==='arcane'&&s.embodiedAscension&&al?.refinementLaw&&al.groupedAptitude&&al.mastery>=720))return {};
 saving??=releaseQuality(s,a,t,system,p).saving;
 if(!Number.isInteger(saving)||saving<0||saving>200)return overflow;
 const fuel=(q,key,available,reason,amount,resource)=>debit(q,key,available,reason,amount,resource,undefined,saving);
 if(system==='martial'){
  const m=s.martial[a],q=p.technique;
  if(q.geography||t.martialUse?.scope)return {};
  const flow=martialAscensionMultiplier(s,m);
  const nominal=s.martialTechniques[q.technique]?.vitalCost??q.cost;
  // Dense circulation costs more than a light touch. Physical carrier
  // effort and previously paid manifestation uses remain separate.
  const work=Math.min(48,nominal*investor);
  const price=floorCost(q.cost,Math.min(q.cost,nominal*investor),Math.max(0,flow-4)*work,72);
  // One active pulse conducts through the deployed technique, even at
  // ordinary intensity. Volley size is already in the paid native plan.
  const streams=q.personalBlade?Math.min(12,Math.max(0,flow-4)):extra;
  return fuel(q,'cost',m.vital,'vital-force',concentrated(price,output,streams,12,3));
 }
 if(system==='arcane'){
  const q=p.arcaneUse,spell=s.arcaneSpells[q.spell],flow=arcaneAscension(s,al,ar);
  const load=spell.components.reduce((sum,id)=>sum+al.principles[id].mu,0)*investor;
  const limit=supremeArcaneLimits(s,a,al,ar).throughput;
  // Quadratic load makes concentrated weaving expensive while a little
  // flame remains cheap. Inherited throughput and formula discounts survive.
  const work=Math.min(limit,load);
  const price=floorCost(q.cost,q.formulaCost??q.cost,2*Math.max(0,flow-4)*work*work,limit*limit);
  // A relay must transmit the spell to a real outlet. Merely having a
  // projection deployed while casting by hand adds no routing work.
  return fuel(q,'cost',s.actors[a].mana,'resource',concentrated(price,output,2*extra+(q.relay?1:0),8,1));
 }
 if(system==='runic')return runes(s,a,p.runicUse,output,extra,saving);
 if(system==='soul'){
  const q=p.soulAccess,m=s.souls[a],flow=soulAscension(s,s.soulLaws[m.law],m);
  if(q.consume||t.soulAccess.trait)return {};
  const focus={projection:2,incarnation:3,split:4,domain:5,world:6,primordial:7}[t.soulAccess.form];
  const price=floorCost(q.su,q.baseSU===undefined?q.su:q.baseSU*investor,Math.max(0,flow-6)*focus,12);
  return fuel(q,'su',m.su,'soul-units',concentrated(price,output,extra,20,4));
 }
 if(system==='dimensional'){
  const q=p.dimensional,m=s.dimensional[a],flow=dimensionalAscension(s,s.dimensionalLaws[m.law],m);
  if(q.proof||q.travel)return {};
  const load=t.dimensionalUse.application==='fold'?3:2;
  const price=floorCost(q.sru,q.baseSRU===undefined?q.sru:q.baseSRU*investor,Math.max(0,flow-4)*load,12);
  return fuel(q,'sru',m.sru,'spatial-resonance',concentrated(price,output,extra,16,4));
 }
 if(system==='transmutation'){
  const q=p.transmutation,m=s.transmutation[a],flow=genesisAscension(s,s.transmutationLaws[m.law],m);
  if(q.proof)return {};
  const units=t.transmutationUse.coupling?3:2;
  const energy=fuel(q,'gcu',m.gcu,'genesis-charge',concentrated(floorCost(q.gcu,Math.min(q.gcu,3*units*investor),flow-1,4),output,extra,18,4));
  if(energy.reason)return energy;
  const price=floorCost(q.metabolic,Math.min(q.metabolic,units*investor),flow-1,8);
  return debit(q,'metabolic',m.metabolic,'metabolic-reserve',concentrated(price,output,extra,24,6));
 }
 if(system==='covenant'){
  const q=p.covenant,m=s.covenant[a],flow=covenantAscension(s,s.covenantLaws[m.law],m,q.conductingGrade);
  if(q.proof)return {};
  const channels=q.networkUse?4:q.consumePermission?3:2;
  const base=q.networkUse?Math.min(q.cru,28*investor):q.cru;
  const price=resonancePrice(q.cru,base,flow,channels);
  return fuel(q,'cru',m.cru,'covenant-resonance',concentrated(price,output,extra,14,5),'CRU');
 }
 if(system==='mysticism'){
  const q=p.mysticism,m=s.mysticism[a];
  // A borrowed field, a blessing and a finite prepaid rite continue to
  // spend only the consent and uses actually granted by their source.
  if(!q.charge||q.source&&q.source!==a||q.kind==='use-blessing')return {};
  const flow=mysticismAscension(s,s.mysticismLaws[m.law],m);
  const full={domain:10,incarnation:16,concord:24,theophany:32}[t.mysticismUse.mode];
  const base=full?Math.min(q.charge,full*investor):q.charge;
  const price=floorCost(q.charge,base,Math.max(0,flow-6),4);
  return fuel(q,'charge',m.charge,'mysticism-charge',concentrated(price,output,extra,16,5),'sacred-charge');
 }
 return {};
}
