// One prepared defensive application. The native action pays for it at activation.
import {offensiveSystem,nativeOffense,nativeBodilyForce} from './combat-offense.mjs';
import {blessingCapacity} from './patronage.mjs';
import {refinedNative} from './native-combat-delivery.mjs';
import {embodiedDevelopment,embodiedCapability} from './native-durability.mjs';
import {architectureCondition} from './native-trauma.mjs';
import {runicDesignMinimum} from './runic-refinement.mjs';
import {scopeContains} from './world-scope.mjs';
const own=(o,k)=>!!o&&Object.hasOwn(o,k),positive=x=>Number.isSafeInteger(x)&&x>0;
// Maximum interception fraction, by actual kind of incoming harm, rather than
// a shared rank comparison. Native delivery is bounded independently by capacity.
const affinities=Object.freeze({
 martial:{kinetic:65,magical:40}, soul:{spiritual:70}, arcane:{magical:70},
 runic:{magical:65,kinetic:40}, dimensional:{kinetic:45,magical:65},
 transmutation:{kinetic:70}, covenant:{spiritual:65},
 mysticism:{magical:55,spiritual:65}, godhood:{kinetic:40,magical:75,spiritual:75},
 patronage:{kinetic:60,magical:60,spiritual:60}
});
const kinds=['kinetic','magical','spiritual'];
const asApplication=(t,channel)=>({...t,combat:{kind:'strike',scaling:'native',damage:1,damageKind:channel}});
export function counterDefinition(t){
 const c=t.combat;if(c?.kind!=='guard'||c.mode!=='counter'||!kinds.includes(c.against))return null;
 if(c.scaling==='patronage')return {system:'patronage',against:c.against};
 if(c.scaling!=='native')return null;
 for(const channel of kinds){const system=offensiveSystem(asApplication(t,channel));if(system&&own(affinities[system],c.against)){if(system==='martial'&&c.against==='magical'&&!((c.embodiedWard===true&&!t.martialUse?.scope||!!t.martialUse?.scope)&&['worldborne','primordial'].includes(t.martialUse?.application)))continue;return {system,against:c.against,channel};}}
 return null;
}
// A deliberately embodied counter is still one paid, typed interception.
// Inscribed structural braces, sacred vessels and divine anchors do not
// share a currency, grant invulnerability, or change permanent anatomy.
// Mastered world-adapted bodily technique can physically oppose a magical
// impact. It is neither innate magical immunity nor a free generic counter.
export function martialWardForce(s,a,t,plans){
 const u=t.martialUse,m=s.martial?.[a],l=s.martialLaws?.[m?.law],h=s.actors[a]?.living?.health;
 if(s.embodiedAscension!==true||t.combat?.embodiedWard!==true||t.combat.against!=='magical'||u?.scope||!['worldborne','primordial'].includes(u?.application)||l?.mc01?.apex?.[u.application]?.technique!==u.technique||!m.mc01?.apex?.completed.includes(u.application)||!m.depth?.techniques[u.technique]?.proven||!positive(plans.technique?.cost)||!Number.isSafeInteger(h?.stamina)||!h.hp)return 0;
 return embodiedCapability(s,a,'martial').force;
}
function embodiedWardCapacity(s,a,t,plans,system,capacity){
 if(s.embodiedAscension!==true)return 0;
 const depth=embodiedDevelopment(s,a).find(([id])=>id===system)?.[1]??0;
 if(!s.actors[a]?.living?.health.hp||system!=='runic'&&!depth)return 0;
 let extra=0;
 if(system==='martial')return martialWardForce(s,a,t,plans);
 if(system==='runic'){
  const u=t.runicUse,p=plans.runicUse,site=s.runicSites?.[u?.site],artifact=s.runicArtifacts?.[u?.site],pattern=s.runicPatterns?.[site?.pattern],law=s.runicLaws?.[pattern?.law];
  if(!site?.portable||site.host||!artifact?.proven||artifact.owner!==a||!pattern?.core||!p?.charge||u.application!=='brace'||!pattern.glyphs.some(k=>law.glyphs[k].family==='structure'&&law.glyphs[k].application==='brace')||t.combat.against!=='kinetic'||Object.keys(u).length!==2)return 0;
  // A brace is powered by its proven design, not the operator's Order.
  // The physical artifact retains its construction benefit on transfer.
  if(law.masteryGrowth){
   const glyphs=pattern.glyphs.map(k=>law.glyphs[k]),roots=glyphs.filter(g=>g.kind==='root').length;
   const minimum=runicDesignMinimum(glyphs,roots,glyphs.length-roots,pattern.core);
   const formed=[1,8,12,14,15,16].filter(k=>minimum>=k).length;
   const durability=law.materials[pattern.material].durability;
   extra=Math.min(capacity,Math.floor(formed*4*artifact.integrity/durability)+Math.floor(artifact.integrity/2));
  }else{
   if(!depth)return 0;
   extra=Math.min(capacity,depth*4+Math.floor(artifact.integrity/2));
  }
 }else if(system==='mysticism'){
  const p=plans.mysticism,m=s.mysticism?.[a];
  if(t.mysticismUse?.mode!=='manifestation'||p?.kind!=='use-manifestation'||!m?.vessel||!m.manifestation||!['magical','spiritual'].includes(t.combat.against))return 0;
  extra=Math.min(capacity,depth*5);
 }else if(system==='godhood'){
  const p=plans.godhood,m=s.divineFirmaments?.[a];
  if(t.godhoodUse?.mode!=='anchor'||p?.kind!=='use-anchor'||!positive(p.deu)||m?.anchor?.domain!==t.godhoodUse.domain||!['kinetic','spiritual'].includes(t.combat.against))return 0;
  extra=Math.min(capacity,depth*6);
 }
 return Math.floor(extra*architectureCondition(s,a,system)/100);
}
// A dedicated Runic interception channels a proven inscription's actual
// defensive modifiers. Unlike passive durability or an operator rank bonus,
// this is available only on a funded direct core discharge, and weakens with
// wear. Roots compete for the same structure; reinforcement and stability
// contribute their authored guard values without changing offensive output.
function runicGuardCapacity(s,a,t,plans,capacity){
 const u=t.runicUse,p=plans.runicUse,site=s.runicSites?.[u?.site],v=s.runicArtifacts?.[u?.site],pattern=s.runicPatterns?.[site?.pattern],law=s.runicLaws?.[pattern?.law];
 if(s.embodiedAscension!==true||!law?.masteryGrowth||!pattern?.core||!v?.proven||v.owner!==a||!positive(p?.charge)||p.apex||u.network||u.array||u.construct||u.authority)return capacity;
 const glyphs=pattern.glyphs.map(k=>law.glyphs[k]),roots=glyphs.filter(g=>g.kind==='root').length,guard=glyphs.reduce((n,g)=>n+(g.guard??0),0);
 if(!guard||!roots)return capacity;
 const extra=BigInt(capacity)*BigInt(guard)*BigInt(v.integrity)/(BigInt(roots)*BigInt(law.materials[pattern.material].durability));
 const total=BigInt(capacity)+extra;
 return Number(total>BigInt(Number.MAX_SAFE_INTEGER)?BigInt(Number.MAX_SAFE_INTEGER):total);
}
// Only a proven, directly powered circuit with both reinforcement and
// stability can retain unused interception energy. Ordinary counters
// remain single-contact; this does not add passive Runic resistance.
export function runicCounterReservoir(s,a,t,plans){
 const u=t.runicUse,p=plans.runicUse,site=s.runicSites?.[u?.site],v=s.runicArtifacts?.[u?.site],pattern=s.runicPatterns?.[site?.pattern],law=s.runicLaws?.[pattern?.law];
 if(s.embodiedAscension!==true||!law?.masteryGrowth||!pattern?.core||!v?.proven||v.owner!==a||!positive(p?.charge)||p.apex||p.donor||p.latticeSupply||u.network||u.array||u.construct||u.authority||u.relay)return false;
 const glyphs=pattern.glyphs.map(k=>law.glyphs[k]);
 return ['reinforcement','stability'].every(f=>glyphs.some(g=>g.kind==='modifier'&&g.family===f&&g.guard>0));
}
export function prepareCounter(s,a,t,plans){
 const d=counterDefinition(t),bad={reason:'combat-counter-capability'};
 if(!d)return bad;
 let capacity,reinforced=false;
 if(d.system==='patronage'){
  const p=plans.patronageEffect;
  if(!['aegis','sovereign-aegis'].includes(p?.effect))return {reason:'patronage-blessing-required'};
  capacity=blessingCapacity(p);reinforced=p.effect==='sovereign-aegis';
 }else{
  // Use the same eligible, already prepared native application; never resolve
  // an extra roll, deal an attack or charge an additional cost.
  const power=nativeOffense(s,a,asApplication(t,d.channel),d.system==='runic'?{...plans,runicGuard:true}:plans);
  if(power.reason)return power;
  reinforced=!!refinedNative(s,a,asApplication(t,d.channel),d.system,plans);
  // A proven local physical interception actually uses the native body
  // carrying that paid technique. Its physical contribution is already
  // in potentialDamage; do not multiply it or add a second reserve.
  // Projected, territorial, borrowed and expressly embodied foreign-
  // channel wards retain their own existing capacity calculation.
  const bodily=reinforced&&d.against==='kinetic'&&!t.combat.embodiedWard&&!t.martialUse?.scope&&['martial','transmutation'].includes(d.system)&&nativeBodilyForce(s,a,asApplication(t,d.channel),d.system)>1;
  capacity=plans.technique?.geography?.guard?plans.technique.geography.output:Math.max(1,bodily?power.potentialDamage:power.bonus);
  if(d.system==='runic'&&reinforced)capacity=runicGuardCapacity(s,a,t,plans,capacity);
 }
 if(t.combat.embodiedWard){
  const extra=embodiedWardCapacity(s,a,t,plans,d.system,capacity);
  if(!extra)return bad;
  capacity=Math.min(Number.MAX_SAFE_INTEGER,capacity+extra);if(d.system==='martial')reinforced=true;
 }
 return {system:d.system,against:d.against,capacity,...(reinforced?{reinforced:true}:{})};
}
export function validCounter(t,c){
 const d=counterDefinition(t);
 return !!d&&!!c&&(Object.keys(c).length===3&&!own(c,'reinforced')||Object.keys(c).length===4&&c.reinforced===true)&&c.system===d.system&&c.against===d.against&&positive(c.capacity);
}
export function counterAbsorption(c,damage,kind){
 if(!c||c.against!==kind)return 0;
 // A dedicated, already paid and channel-matched circuit is a finite
 // barrier, not a momentary redirection. Its stored output is the limit.
 // The reservoir flag exists only on the live read of the stored guard.
 if(c.system==='runic'&&c.reinforced&&c.reservoir===true)return Math.min(c.capacity,damage);
 const fraction=affinities[c.system]?.[kind]??0;
 // A paid refined defence with overwhelming capacity may stop the whole
 // incoming application; otherwise maintain its native channel affinity.
 if(c.reinforced&&fraction&&damage){
  const d=BigInt(damage),cap=BigInt(c.capacity),base=BigInt(fraction),relative=cap*base/d;
  const percent=relative<=base?base:base+(100n-base)*(relative-base)/(200n-base);
  return Math.min(c.capacity,damage,Number(d*(percent>100n?100n:percent)/100n));
 }
 return Math.min(c.capacity,Number(BigInt(damage)*BigInt(fraction)/100n));
}

// The investment has already passed the native law and been priced.
// A local counter can intercept as many times as the number of streams
// paid for. They share the original capacity. Dedicated Runic circuits
// instead retain their own reservoir, stability window and absorption.
export function counterStreams(s,t,counter){
 const count=t.combat.investment;
 if(!s.embodiedAscension||!counter.reinforced||!Number.isInteger(count)||count<2||count>4||
    t.combat.scaling!=='native'||t.martialUse?.scope||!['martial','arcane','soul','runic','dimensional',
    'transmutation','covenant','mysticism'].includes(counter.system))return 0;
 return count;
}
// One stored guard owner serves local and geographical contacts. The latter
// retains its explicit scope, and never consumes a personal guard.
export function activeAnyGuard(s,a,seconds=0){
 const actor=s.actors[a],g=actor?.combatGuard;
 if(!g||!actor.living?.health.hp||s.lifecycles?.[a]?.death||s.reincarnations?.[a]||g.until<=s.time||g.until-s.time<seconds)return null;
 const target=s.targets[g.targetId];
 if(target?.location!==actor.location)return null;
 if(g.interceptions&&g.mode==='brace'&&actor.living.health.injuries.some(i=>i.blocks?.some(k=>target.combat.requires.includes(k))))return null;
 return g;
}
export function activeCombatGuard(s,a,seconds=0,scope=null){
 const g=activeAnyGuard(s,a,seconds);
 if(!g||(s.targets[g.targetId].martialUse?.scope??null)!==scope)return null;
 return own(g,'reserve')?{...g,counter:{...g.counter,capacity:g.reserve,...(!g.interceptions?{reservoir:true}:{})}}:g;
}
// All interceptions spend the same prepared guard. A dedicated ward's
// original receipt and capacity remain immutable; only its paid reserve
// is reduced. A miss or mismatched channel cannot spend stored energy.
export function spendCombatGuard(s,a,absorbed=0){
 const g=s.actors[a]?.combatGuard;if(!g)return;
 if(g.interceptions){
  // A physical brace commits to the incoming attempt even on a miss.
  // A typed discharge spends a stream only if it intercepts actual harm.
  if(g.counter&&!absorbed)return;
  if(--g.interceptions===0||g.counter&&absorbed>=g.reserve)delete s.actors[a].combatGuard;
  else if(g.counter)g.reserve-=absorbed;
  return;
 }
 if(!own(g,'reserve')){delete s.actors[a].combatGuard;return;}
 if(!absorbed)return;
 g.reserve=Math.max(0,g.reserve-absorbed);
 if(!g.reserve)delete s.actors[a].combatGuard;
}

export function interceptRegionalGuard(s,attacker,region,output,channel){
 const defences=[];
 for(const owner of Object.keys(s.actors).sort()){
  if(owner===attacker||!output||!scopeContains(s,region,s.actors[owner].location))continue;
  const g=activeCombatGuard(s,owner,0,region);if(g?.counter?.system!=='martial'||g.counter.against!==channel)continue;
  // The existing physical regional counter retains its exact capacity.
  // Magical interception instead follows the native asymmetric affinity.
  const absorbed=channel==='kinetic'?Math.min(output,g.counter.capacity):counterAbsorption(g.counter,output,channel);
  if(!absorbed)continue;output-=absorbed;spendCombatGuard(s,owner,absorbed);
  defences.push({region,owner,absorbed,...(channel==='magical'?{system:'martial',channel}:{})});
 }
 return {output,defences};
}
