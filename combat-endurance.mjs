import {metabolicCapacity} from './transmutation-refinement.mjs';
import {runicCoreCapacity} from './runic.mjs';
// Sustained combat uses existing native recovery actions, not a second regeneration engine.
// The catalogue and NPC scoring share a read-only description of local recovery routes.
import {equipmentCondition} from './crafted-equipment.mjs';
import {availableTacticalApplication} from './combat-routine.mjs';
import {bladeDeployment} from './martial-depth.mjs';
import {markAt} from './dimensional.mjs';
import {soulWardChannel,maxCoherence} from './soul-refinement.mjs';
import {arcaneRecoveryYield} from './arcane-identity.mjs';
import {activeSustainedCircuits} from './arcane-middle.mjs';
import {steepEmbodiedLaw} from './native-durability.mjs';
import {prepareMysticism} from './mysticism.mjs';
import {reactiveGuardian} from './covenant-middle.mjs';
import {prepareGodhood} from './godhood.mjs';
import {earnedAdaptationChannels} from './transmutation-middle.mjs';
const definitions={
 martial:{circulate:['vital','vital','gain']},
 arcane:{circulate:['mana','mana','gain'],'absorb-mana':['mana','mana','gain'],stabilize:['arcane-stability','stability','gain']},
 soul:{meditate:['SU','su','gain'],stabilize:['soul-coherence','coherence','gain']},
 runic:{'charge-core':['runic-charge','charge','amount'],'transfer-charge':['runic-charge','charge','amount'],'route-charge':['runic-charge','charge','amount'],'bridge-charge':['runic-charge','charge','amount'],'repair-artifact':['runic-integrity','integrity',null]},
 dimensional:{recover:['SRU','sru','gain'],stabilize:['spatial-strain','strain','relief']},
 transmutation:{nourish:['metabolic','metabolic','metabolicGain'],'generate-charge':['GCU','gcu','chargeGain'],'convert-vital':['GCU','gcu','chargeGain'],regulate:['regulatory-strain','strain','relief'],'reconstruct-tissue':['HP','hp','heal'],'renew-tissue':['HP','hp','heal']},
 covenant:{resonate:['CRU','cru','gain'],regulate:['covenant-strain','strain','relief']},
 mysticism:{'prepare-rite':['sacred-charge','charge','gain']},
 godhood:{'draw-essence':['DEU','deu','gain'],'withdraw-domain':['DEU','deu','gain'],'withdraw-network':['DEU','deu','gain']}
};
// Only the native rules are static. Each candidate still has to meet
// the practitioner's current needs, access and resource requirements.
const recoveryKinds=Object.entries(definitions);
const states={soul:'souls',godhood:'divineFirmaments'};
const routedCharge=k=>['transfer-charge','route-charge','bridge-charge'].includes(k);
const positive=x=>Number.isSafeInteger(x)&&x>0;
const validLocal=(s,a,t)=>!!t&&!t.secret&&!t.opportunity&&t.location===s.actors[a]?.location;
export function recoveryDefinition(s,a,t){
 if(!validLocal(s,a,t))return null;
 for(const [system,kinds] of recoveryKinds){
  const p=t[system],d=p&&Object.hasOwn(kinds,p.kind)&&kinds[p.kind];
  if(!d)continue;
  const m=s[states[system]??system]?.[a];
  if(!m||m.law!==p.law)return null;
  if(system==='runic'){
   const site=s.runicSites?.[p.subject],pattern=s.runicPatterns?.[site?.pattern];
   if(s.runicArtifacts?.[p.subject]?.owner!==a||!pattern||pattern.manual&&!s.actors[a].knowledge.includes(pattern.manual))return null;
   if(routedCharge(p.kind)){
    const source=s.runicSites?.[p.other],design=s.runicPatterns?.[source?.pattern],v=s.runicArtifacts?.[p.other];
    if(p.other===p.subject||v?.owner!==a||!v.proven||!v.integrity||!v.charge||!design?.core||!pattern.core||design.law!==p.law||source.location!==t.location||site.location!==t.location||design.manual&&!s.actors[a].knowledge.includes(design.manual))return null;
   }
  }
  if(system==='arcane'&&p.kind==='absorb-mana'&&!positive(p.stock))return null;
  if(system==='transmutation'&&p.kind==='convert-vital'&&!s.martial?.[a]?.awake)return null;
  if(system==='transmutation'&&['reconstruct-tissue','renew-tissue'].includes(p.kind)&&(!m.proofs?.includes('tissue')&&p.kind==='reconstruct-tissue'||s.actors[a].living.health.hp>=s.actors[a].living.health.maxHp))return null;
  if(system==='godhood'){
   if(p.kind==='draw-essence'&&!s.actors[a].knowledge.includes(s.divineEssenceSources?.[p.subject]?.fact))return null;
   if(p.kind==='withdraw-domain'&&(m.proofs?.length<5||!m.reservoir?.balance||m.domain!==p.subject||s.divineDomains?.[p.subject]?.location!==t.location||!s.actors[a].knowledge.includes(s.divineDomains?.[p.subject]?.fact)))return null;
   if(p.kind==='withdraw-network'&&(m.proofs?.length<9||!m.network?.balance||m.satellite!==p.subject||s.divineDomains?.[p.subject]?.location!==t.location||!s.actors[a].knowledge.includes(s.divineDomains?.[p.subject]?.fact)))return null;
  }
  return {system,kind:p.kind,intent:'cultivate-'+system,resource:d[0],field:d[1],gainField:d[2],...(system==='runic'?{site:p.subject}:{})};
 }
 return null;
}
function balance(s,a,d){
 if(d.resource==='mana')return s.actors[a].mana;
 if(d.resource==='HP')return s.actors[a].living.health.hp;
 if(d.system==='runic')return s.runicArtifacts[d.site][d.field];
 return s[states[d.system]??d.system][a][d.field];
}
function arcaneRecovery(s,a,p,d){
 const m=s.arcane?.[a],l=s.arcaneLaws?.[m?.law];
 return d.system==='arcane'&&d.resource==='mana'&&m&&l&&positive(p.arcane?.gain)?arcaneRecoveryYield(s,a,l,m,d.kind,p.arcane.gain):null;
}
function gain(s,a,p,d){
 const arcane=arcaneRecovery(s,a,p,d);if(arcane)return arcane.mana;
 if(d.system==='runic'&&(d.kind==='charge-core'||routedCharge(d.kind)))return p.runic?.p?.amount??0;
 if(d.system==='runic')return p.runic?.restore??0; // Prepared material-backed restoration, not an assumed full repair.
 const n=p[d.system],gross=n?.[d.gainField]??0;
 // Meditation can have an authored SU investment. Only the net reserve
 // increase is usable after paying it; coherence restoration is separate.
 return d.system==='soul'&&d.kind==='meditate'?Math.max(0,gross-(n?.p?.su??0)):gross;
}
export {balance as recoveryBalance,gain as preparedRecoveryGain};
export function recoveryCatalogue(s,a,prepare){
 if(!s.actors[a]?.living?.health.hp||s.lifecycles?.[a]?.death||s.reincarnations?.[a])return [];
 const options=[];
 for(const [targetId,t] of Object.entries(s.targets)){
  if(validLocal(s,a,t)&&t.healthCare?.manaRecovery){const p=prepare(targetId,'rest');options.push({targetId,system:'ordinary',kind:'mana-rest',intent:'rest',resource:'mana',seconds:t.healthCare.seconds,ready:!p.reason,...(!p.reason?{manaCost:0,gain:p.care.manaGain,...(p.care.hp?{hpGain:p.care.hp}:{}),...(p.care.staminaGain?{staminaGain:p.care.staminaGain}:{})}:{})});continue;}
  const d=recoveryDefinition(s,a,t);if(!d)continue;
  const p=prepare(targetId,d.intent),ready=!p.reason,amount=ready?gain(s,a,p,d):0,arcane=ready?arcaneRecovery(s,a,p,d):null;
  options.push({targetId,system:d.system,kind:d.kind,intent:d.intent,resource:d.resource,seconds:ready?p.action.seconds:t[d.system].seconds,ready,...(d.site?{site:d.site}:{}),...(ready?{manaCost:p.action.cost,...(positive(amount)&&d.kind!=='convert-vital'&&!(d.system==='dimensional'&&d.kind==='stabilize')?(d.field==='strain'?{possibleStrainRelief:amount}:{possibleGain:amount}):{}),...(d.system==='dimensional'&&d.kind==='stabilize'?{possibleIntegrityGain:p.dimensional.repair,possibleStrainRelief:p.dimensional.relief}:{}),...(d.kind==='convert-vital'?{vitalCost:p.transmutation.vital,possibleChargeGain:p.transmutation.chargeGain,strain:p.transmutation.strain}:{}),...(d.resource==='HP'?{hpGain:amount,gcuCost:p.transmutation.gcu,metabolicCost:p.transmutation.metabolic,strain:p.transmutation.strain,...(p.transmutation.consume?{material:{...p.transmutation.consume}}:{})}:{}),...(d.system==='transmutation'&&d.resource!=='HP'&&d.kind!=='convert-vital'?{...(positive(p.transmutation?.gcu)?{gcuCost:p.transmutation.gcu}:{}),...(positive(p.transmutation?.metabolic)?{metabolicCost:p.transmutation.metabolic}:{}),...(positive(p.transmutation?.strain)?{strain:p.transmutation.strain}:{}),...(p.transmutation?.consume?{material:{...p.transmutation.consume}}:{})}:{}),...(d.kind==='repair-artifact'&&p.runic?.consume?.length?{materials:Object.entries(p.runic.consume.reduce((counts,id)=>(counts[id]=(counts[id]??0)+1,counts),{})).map(([item,amount])=>({item,amount}))}:{}),...(d.kind==='withdraw-domain'?{reservoir:p.godhood.p.subject}:d.kind==='withdraw-network'?{network:p.godhood.p.subject}:{}),...(arcane?.stability?{possibleStabilityGain:arcane.stability}:{}),...(d.kind==='absorb-mana'?{sourceDebit:p.arcane.gain}:d.kind==='draw-essence'&&positive(p.godhood?.gain)?{sourceDebit:p.godhood.gain,source:p.godhood.p?.subject??t.godhood.subject}:{}),...(d.system==='soul'&&positive(p.soul?.p?.su)?{suCost:p.soul.p.su}:{}),...(d.system==='runic'&&routedCharge(d.kind)?{source:p.runic.p.other,sourceDebit:amount,...(p.runic.wear||p.runic.path?{integrityCosts:(p.runic.wear??p.runic.path).map(site=>({site,amount:p.runic.bridgeCycles??1}))}:{})}:{})}:{})});
 }
 return options.sort((x,y)=>x.targetId<y.targetId?-1:x.targetId>y.targetId?1:0);
}
const nativeKey={martial:['martialUse','martialIntentUse'],arcane:['arcaneUse'],soul:['soulAccess'],runic:['runicUse'],dimensional:['dimensionalUse'],transmutation:['transmutationUse'],covenant:['covenantUse'],mysticism:['mysticismUse'],godhood:['godhoodUse']};
function knownCombat(s,a,t){
 return validLocal(s,a,t)&&availableTacticalApplication(s,a,t)&&t.context?.actorId===a&&t.context.requiresKnowledge.every(k=>s.actors[a].knowledge.includes(k));
}
// Only explicit funding failures from the existing transaction planner
// qualify an uncommitted direct application for reactive replenishment.
const recoveryFailures={resource:['mana'],'vital-force':['vital'],'soul-units':['SU'],'soul-coherence':['soul-coherence'],'spatial-resonance':['SRU'],'dimensional-strain':['spatial-strain'],'genesis-charge':['GCU'],'metabolic-reserve':['metabolic'],'regulatory-strain':['regulatory-strain'],'covenant-resonance':['CRU'],'covenant-strain':['covenant-strain'],'divine-essence':['DEU'],'mysticism-charge':['sacred-charge'],'runic-charge':['runic-charge'],'runic-integrity':['runic-integrity'],'runic-capability':['runic-charge','runic-integrity']};
export const isCombatFundingFailure=reason=>Object.hasOwn(recoveryFailures,reason);
// Condition exhaustion can disable a native route even with energy remaining.
export const isCombatConditionFailure=reason=>['soul-coherence','dimensional-strain','regulatory-strain','covenant-strain','runic-integrity'].includes(reason);
// Defensive practitioners need not know an attack to maintain their own
// attained protective apparatus. No opponent reserve, future consent or
// hidden capability is used; the ordinary planner still determines funding.
function defensiveRecovery(s,a,d,threats){
 if(s.embodiedAscension!==true||!threats.size)return false;
 const actor=s.actors[a],channels=new Set([...threats.values()].map(x=>x.kind));
 const arc=s.arcane?.[a],soul=s.souls?.[a],space=s.dimensional?.[a];
 if(d.system==='arcane'&&channels.has('magical')&&s.arcaneLaws?.[arc?.law]?.refinementLaw&&arc.circle>=2)return true;
 if(d.system==='soul'&&[...channels].some(kind=>soulWardChannel(s,a,kind)))return true;
 if(d.system==='dimensional'&&['kinetic','magical'].some(k=>channels.has(k))&&s.dimensionalLaws?.[space?.law]?.refinementLaw&&space.proofs.includes('boundary')&&space.anchors.some(k=>{const x=s.dimensionalAnchors?.[k];return x?.location===actor.location&&actor.knowledge.includes(x.fact);}))return true;
 if(d.system==='transmutation'&&d.resource==='HP')return actor.living.health.hp<actor.living.health.maxHp;
 if(d.system==='transmutation'&&earnedAdaptationChannels(s,a).some(k=>channels.has(k)))return true;
 // Sacred and divine preparation may itself be unfunded, before a live
 // cast is available. Recognise only the actor's actual attained and
 // locally known route to a defensive expression. An approved petition
 // is still finite and every preparation must pass the native planner.
 if(d.system==='mysticism'&&d.resource==='sacred-charge'||d.system==='godhood'&&d.resource==='DEU')
  return Object.values(s.targets).some(t=>observedProtectivePreparation(s,a,t,threats)===d.intent);
 return false;
}
export function observedCombatApplication(s,a,t,threats){
 if(!threats.size||!knownCombat(s,a,t))return false;
 const c=t.combat;
 if(c.kind==='strike'&&!threats.has(c.opponent)||c.kind==='area'&&!c.opponents.every(b=>threats.has(b)))return false;
 if(c.kind==='guard'&&c.mode==='counter'&&![...threats.values()].some(x=>x.kind===c.against))return false;
 return ['strike','area','guard'].includes(c.kind);
}
// Forming an earned personal defence is itself a combat application.
// Its funding is separate from the attacker's unobserved reserves. Only
// local, already attained, relevant personal protections are considered;
// no new pact, patron approval, ward proof or manifestation is inferred.
export function observedProtectivePreparation(s,a,t,threats){
 if(s.embodiedAscension!==true||!threats.size||!validLocal(s,a,t))return null;
 if(reactiveGuardian(s,a,t,threats))return 'attempt';
 const channels=new Set([...threats.values()].map(x=>x.kind));
 const arc=s.arcane?.[a],soul=s.souls?.[a],space=s.dimensional?.[a],gen=s.transmutation?.[a];
 if(t.arcane?.kind==='form-mana-barrier'&&t.arcane.law===arc?.law&&arc.circle>=2&&channels.has('magical'))return 'cultivate-arcane';
 if(t.soul?.kind==='raise-soul-ward'&&t.soul.law===soul?.law&&[...channels].some(kind=>soulWardChannel(s,a,kind)))return 'cultivate-soul';
 if(t.dimensional?.kind==='raise-boundary'&&t.dimensional.law===space?.law&&space.proofs.includes('boundary')&&['kinetic','magical'].some(k=>channels.has(k)))return 'cultivate-dimensional';
 if(t.transmutation?.kind==='activate-adaptation'&&t.transmutation.law===gen?.law&&gen.proofs.includes('adaptation')&&channels.has(t.transmutation.subject))return 'cultivate-transmutation';
 if(!['magical','spiritual'].some(k=>channels.has(k)))return null;
 const actor=s.actors[a],sacred=s.mysticism?.[a],req=s.mysticismRequests?.[a],ms=t.mysticism;
 if(ms&&sacred?.vessel&&s.mysticismLaws?.[sacred.law]?.liturgyRequirements&&ms.law===sacred.law&&req?.status==='approved'&&req.site===ms.site&&req.until>=s.time+ms.seconds){
  const site=s.mysticismSites?.[ms.site];
  if(site?.location===actor.location&&site.law===sacred.law&&actor.knowledge.includes(site.fact)&&
   (ms.kind==='manifest'&&sacred.proofs.length>=6&&req.purpose==='manifestation'||
    ms.kind==='sanctify'&&sacred.proofs.length>=8&&req.purpose==='sanctification'&&sacred.manifestation?.site===ms.site&&sacred.manifestation.remaining>0&&sacred.manifestation.until>=s.time+ms.seconds)){
   // Only the native owner can establish that the vessel, patron, exact
   // mission and current manifestations actually permit this action.
   const p=prepareMysticism(s,{actorId:a,targetId:req.mission},t);
   if(p&&(!p.reason||p.reason==='mysticism-charge'))return 'cultivate-mysticism';
  }
 }
 // Preserve the existing divine anchor protection only. This is not a new
 // personal Manifestation path, renewed delegation or authority grant.
 const divine=s.divineFirmaments?.[a],gd=t.godhood;
 if(gd&&divine?.proofs.length>=7&&s.divineFirmamentLaws?.[divine.law]?.alignmentRequirements&&gd.law===divine.law&&gd.subject===divine.domain&&divine.anchor?.domain===divine.domain){
  const domain=s.divineDomains?.[divine.domain],v=divine.manifestation;
  if(domain?.location===actor.location&&actor.knowledge.includes(domain.fact)&&
   (gd.kind==='manifest-authority'&&!(v?.remaining>0&&v.until>s.time)||gd.kind==='fortify-manifestation'&&v?.remaining>0&&v.until>=s.time+gd.seconds&&!v.guard)){
   const p=prepareGodhood(s,{actorId:a},t);
   if(p&&(!p.reason||p.reason==='divine-essence'))return 'cultivate-godhood';
  }
 }
 return null;
}
// Recovering resonance cannot extend an independent grant. Include both
// the chosen preparation and the formation itself in that permission.
function guardianRecoveryFits(s,target,delay){
 if(!target?.covenantUse?.guardian)return true;
 const grant=s.covenantPacts?.[target.covenantUse.pact]?.state?.permission;
 return !!grant&&s.targets[grant.target]===target&&grant.until-s.time>=delay+target.context.seconds;
}
// Share the precise blocked-action check with tactical recovery scoring.
// A mismatched artifact, unknown application or nonfunding failure cannot
// motivate spending resources merely because the actor is fighting.
export function recoveryAddressesFailure(s,a,d,threats,{target,reason,recoveryTarget,applicationReason},delay=0){
 if(!d||!(recoveryFailures[reason]??[]).includes(d.resource)||!(observedCombatApplication(s,a,target,threats)||observedProtectivePreparation(s,a,target,threats)))return false;
 if(!guardianRecoveryFits(s,target,delay))return false;
 if(recoveryTarget){
  // A prerequisite is evidence of a blocked, locally legal recovery route,
  // not permission to use an unrelated reserve or an unknown application.
  const needed=recoveryDefinition(s,a,recoveryTarget);
  return !!needed&&needed.resource!==d.resource&&reason!=='runic-capability'&&d.system!=='runic'&&
   recoveryAddressesFailure(s,a,needed,threats,{target,reason:applicationReason});
 }
 return d.system!=='runic'||target.runicUse?.site===d.site;
}
// Consider a single prerequisite of an actually unfunded combat method.
// The original native planner supplies the failed resource; preparation
// is read-only and a funded direct recovery takes precedence over a chain.
// Re-evaluate after every committed action instead of promising a sequence.
export function blockedRecoveryPrerequisites(s,a,threats,applications,candidates,prepare){
 const routes=candidates.flatMap(([id,t])=>{const d=recoveryDefinition(s,a,t);return d?[{id,t,d}]:[];}),plans=new Map(),result=[];
 for(const app of applications){
  const matching=routes.filter(x=>recoveryAddressesFailure(s,a,x.d,threats,app));
  if(!matching.length)continue;
  const attempted=matching.map(x=>{
   if(!plans.has(x.id))plans.set(x.id,prepare(x.id,x.t,x.d.intent));
   return {...x,plan:plans.get(x.id),reason:plans.get(x.id).reason};
  });
  // A payable one-unit transfer is not an adequate alternative to a
  // known eleven-unit circuit deficit. The native planner still owns
  // all prices and feasibility; only exact reported deficits qualify.
  const need=app.fundingNeed;
  if(attempted.some(x=>!x.reason&&(!need||!positive(need.amount)||x.d.resource!==need.resource||x.d.site!==need.site||gain(s,a,x.plan,x.d)>=need.amount)))continue;
  for(const x of attempted){
   if(x.reason==='runic-capability'||!isCombatFundingFailure(x.reason))continue;
   const entry={target:app.target,reason:x.reason,recoveryTarget:x.t,applicationReason:app.reason};
   if(routes.some(y=>recoveryAddressesFailure(s,a,y.d,threats,entry)))result.push(entry);
  }
 }
 return result;
}
export function relevantRecovery(s,a,d,threats,applications=[],nativeOptions=[],delay=0){
 // Only a capability the actor actually knows and can select against an
 // observed assailant justifies autonomous replenishment during a fight.
 if(!threats.size)return false;
 if(d.resource==='HP')return s.actors[a].living.health.hp<s.actors[a].living.health.maxHp;
 const knownApplication=t=>observedCombatApplication(s,a,t,threats);
 const matches=t=>{
  if(!knownApplication(t))return false;
  if(d.resource==='mana')return t.context.cost>0||!!t.arcaneUse||!!t.runicUse;
  if(d.system==='runic')return t.runicUse?.site===d.site;
  return nativeKey[d.system].some(k=>!!t[k]);
 };
 // Composed targets are persisted action receipts, not registered choices.
 // Re-evaluate current compositions through applications/nativeOptions only.
 return defensiveRecovery(s,a,d,threats)||Object.entries(s.targets).some(([id,t])=>!id.startsWith('composed-combat-')&&matches(t))||applications.some(x=>recoveryAddressesFailure(s,a,d,threats,x,delay))||
  nativeOptions.some(x=>d.system==='arcane'&&x.arcaneCast||d.resource==='vital'&&(x.martialStrike||x.martialCounter)||d.system==='soul'&&x.soulCast||d.system==='dimensional'&&x.spatialCast||d.system==='transmutation'&&x.genesisCombat||d.system==='covenant'&&x.covenantCombat||d.system==='mysticism'&&x.sacredCast||d.system==='godhood'&&x.divineCast||d.system==='runic'&&x.runicCast?.site===d.site);
}
export function recoveryUrgency(s,a,d,p){
 const current=balance(s,a,d),amount=gain(s,a,p,d);
 if(!Number.isSafeInteger(current)||current<0)return 0;
 if(d.resource==='HP'){
  const h=s.actors[a].living.health;
  // Recovery must be material to the injury. A tiny heal cannot dominate
  // a threatened apex practitioner's tactical choices just because HP is low.
  return positive(amount)&&positive(h.maxHp)?Math.min(100,Math.floor(100*(h.maxHp-current)/h.maxHp),Math.ceil(400*amount/h.maxHp)):0;
 }
 if(d.field==='strain'){
  const m=s[states[d.system]??d.system][a],l=s[d.system+'Laws']?.[m.law],limit=l?.maxStrain??l?.strain;
  const currentLaw=s.embodiedAscension===true&&steepEmbodiedLaw(s,a,d.system);
  // A small paid relief must not be valued as though it removes all accumulated strain.
  const strain=positive(limit)&&positive(amount)?Math.min(100,Math.floor(100*current/limit),currentLaw?Math.ceil(400*amount/limit):100):0;
  // Stabilization also repairs lattice integrity. It can be urgently
  // required with zero strain; never treat a real repair as zero recovery.
  const integrity=d.system==='dimensional'&&d.kind==='stabilize'&&positive(l?.integrity)&&Number.isSafeInteger(m.integrity)&&positive(p.dimensional?.repair)?Math.max(0,Math.min(100,Math.floor(100*(l.integrity-m.integrity)/l.integrity),currentLaw?Math.ceil(400*p.dimensional.repair/l.integrity):100)):0;
  // Value the restored operational headroom, not just the fraction of total strain removed.
  const headroomValue=currentLaw&&positive(limit)&&positive(amount)?Math.floor(100*amount/(Math.max(0,limit-current)+amount)):0;
  return Math.max(strain,integrity,headroomValue);
 }
 if(d.resource==='soul-coherence'){
  const m=s.souls[a],l=s.soulLaws[m.law];
  if(l.refinementRequirements){
   const limit=maxCoherence(s,a,l,m);
   // A mature Soul's condition is proportional to its real coherence
   // capacity, not the absolute number remaining. As with HP recovery,
   // credit only a meaningful prepared gain; preserve the urgency of
   // near-empty reserves, including repeated small stabilization steps.
   if(!positive(amount)||!positive(limit))return 0;
   const deficit=Math.max(0,Math.floor(100*(limit-current)/limit));
   return Math.max(Math.floor(100*amount/(Math.max(1,current)+amount)),Math.min(deficit,Math.ceil(400*amount/limit)));
  }
 }
 if(d.resource==='arcane-stability'){
  const m=s.arcane[a],limit=s.arcaneLaws?.[m.law]?.stability;
  if(positive(limit))return positive(amount)?Math.max(0,Math.min(100,Math.floor(100*(limit-current)/limit),s.embodiedAscension===true&&steepEmbodiedLaw(s,a,'arcane')?Math.ceil(400*amount/limit):100)):0;
 }
 // Gain relative to actual remaining reserve. This does not estimate enemy
 // reserves, promise recovery success, or add any resource to state.
 if(d.system==='runic'&&d.kind==='repair-artifact'){
  const site=s.runicSites[d.site],pat=s.runicPatterns[site.pattern],limit=s.runicLaws[pat.law].materials[pat.material].durability;
  if(!positive(limit))return 0;
  const deficit=Math.floor(100*(limit-current)/limit);
  // Existing laws retain their original preference. A steep-law artisan
  // considers what this specific paid repair actually restores, just as
  // an embodied practitioner values an actual recovery interval.
  if(s.runicLaws[pat.law].masteryGrowth)return positive(amount)?Math.min(deficit,Math.ceil(400*amount/limit)):0;
  return deficit;
 }
 const restored=arcaneRecovery(s,a,p,d)?.stability??0;
 const m=s.arcane?.[a],limit=s.arcaneLaws?.[m?.law]?.stability;
 const repair=positive(restored)&&positive(limit)?Math.min(100,Math.floor(100*(limit-m.stability)/limit),Math.ceil(400*restored/limit)):0;
 return Math.max(repair,positive(amount)?Math.floor(100*amount/(Math.max(1,current)+amount)):0);
}


// One read-only budget calculation for actor-owned resources. A ceiling
// counts only current funding at the prepared price, not future availability,
// successful hits, renewed consent, duration, damage or passive recovery.
const headroom=(limit,used)=>Number.isSafeInteger(limit)&&Number.isSafeInteger(used)?Math.max(0,limit-used):undefined;
// The first contact can finish exactly at expiry. Only a subsequent attack
// needs to wait out the previous attack's actual exertion opening. A guard
// and an untimed strike carry no implicit recovery cost.
function contactsBeforeExpiry(s,p,until,delay){
 const seconds=p.action.seconds,recovery=p.combat?.tempo?.recovery??0;
 if(!Number.isSafeInteger(until)||!positive(seconds))return 0;
 const remaining=until-s.time-delay-seconds;
 return remaining<0?0:1+Math.floor(remaining/(seconds+recovery));
}
export function ownedCombatCosts(s,a,p){
 const pools=new Map(),actor=s.actors[a],finish=s.time+p.action.seconds;
 const add=(resource,cost,available,site,until)=>{
  if(!positive(cost)||!Number.isSafeInteger(available)||available<0)return;
  const key=JSON.stringify([resource,site??null]),old=pools.get(key);
  if(old)old.cost+=BigInt(cost);
  else pools.set(key,{resource,cost:BigInt(cost),available,...(site?{site}:{}),...(Number.isSafeInteger(until)?{until}:{})});
 };
 // Keep real stock separate from expiry. A closing window does not turn
 // an abundant reserve into a scarce one when choosing whether to act.
 const timed=(resource,cost,record,site,field='remaining')=>add(resource,cost,record?.[field]??0,site,record?.until);
 add('mana',p.action.cost,actor.mana);add('stamina',p.exertion?.cost,actor.living?.health?.stamina);
 // The prepared patronage blessing is a mission-specific, single-use grant.
 // It cannot be renewed by the recipient's mana or the patron's wealth.
 if(p.patronageEffect?.id){const b=s.patronageBlessings?.[p.patronageEffect.id];add('accepted-patronage-blessing',1,b?.status==='accepted'&&b.until>=finish?1:0,p.patronageEffect.id,b?.until);}
 const weapon=p.combat?.weapon;
 if(weapon?.wear&&s.goods?.equipment?.[a]?.weapon===weapon.item){
  add('equipment-integrity',weapon.wear,equipmentCondition(s,weapon.item)?.remaining,weapon.item);
 }
 add('vital',p.technique?.cost,s.martial?.[a]?.vital);
 const technique=p.technique,warrior=s.martial?.[a];
 if(technique?.personalBlade&&warrior){const b=bladeDeployment(s,warrior,technique.technique);if(b){timed('personal-blade-uses',technique.bladeUses,b,b.technique);if(technique.capturedForce)timed('captured-force',technique.capturedForce,b,b.technique,'captured');}}
 add('vital',p.martial?.p?.vitalCost,s.martial?.[a]?.vital);
 add('vital',p.transmutation?.vital,s.martial?.[a]?.vital);
 const soul=s.souls?.[a],space=s.dimensional?.[a],genesis=s.transmutation?.[a],covenant=s.covenant?.[a],sacred=s.mysticism?.[a],div=s.divineFirmaments?.[a];
 add('SU',p.soulAccess?.su,soul?.su);add('SU',p.soul?.p?.su,soul?.su);
 if(p.soulAccess?.consume)timed('soul-origin-uses',1,soul?.origins?.[p.soulAccess.consume],p.soulAccess.consume);
 // A repeatable invested spiritual application requires strictly more
 // coherence than its expenditure; leave the final functional unit intact.
 add('soul-coherence',p.soulAccess?.coherence,Number.isSafeInteger(soul?.coherence)?Math.max(0,soul.coherence-1):undefined);
 add('SRU',p.dimensional?.sru,space?.sru);
 // A successful exchange spends the selected physical reference, not the
 // sum of all active inherited markers. Failed exchanges keep that contact.
 const mark=p.dimensional?.spatialExchange?.id;
 if(mark)timed('spatial-marker-uses',1,markAt(space,mark),mark);
 add('spatial-strain',p.dimensional?.strain,headroom(s.dimensionalLaws?.[space?.law]?.strain,space?.strain));
 add('GCU',p.transmutation?.gcu,genesis?.gcu);
 add('metabolic',p.transmutation?.metabolic,genesis?.metabolic);
 add('regulatory-strain',p.transmutation?.strain,headroom(s.transmutationLaws?.[genesis?.law]?.strain,genesis?.strain));
 if(p.transmutation?.metamorph)timed('metamorphic-uses',p.transmutation.reinforcementUses??1,genesis?.form);
 add('CRU',p.covenant?.cru,covenant?.cru);
 // Base harmony is a paid, independently fulfilled permission, not a
 // renewable resonance technique. A high reserve never makes it repeatable.
 if(p.covenant?.channel&&p.covenant.pactId){
  const pact=s.covenantPacts?.[p.covenant.pactId],state=pact?.state;
  if(pact?.initiator===a)add('covenant-harmony-uses',1,state?.status==='fulfilled'&&!state.channeled&&state.until>=s.time+p.action.seconds?1:0,p.covenant.pactId,state?.until);
 }
 if(p.covenant?.consumePermission&&p.covenant.pactId){
  const pact=s.covenantPacts?.[p.covenant.pactId],state=pact?.state,grant=state?.permission;
  if(pact?.initiator===a)add('covenant-permission-uses',1,state?.status==='fulfilled'&&grant&&state.until>=s.time+p.action.seconds&&grant.until>=s.time+p.action.seconds&&s.actors[pact.spirit]?.living?.health?.hp>0&&s.actors[pact.spirit].location===grant.source?1:0,p.covenant.pactId,Math.min(state?.until,grant?.until));
 }
 // A coordinated network consumes the whole permission set, not a
 // permanent right to draw on its members. Native preparation still owns
 // the exact target, location and independent participant eligibility.
 if(p.covenant?.networkUse&&p.covenant.networkId){
  const n=s.covenantNetworks?.[p.covenant.networkId],perm=n?.state?.permissions;
  if(n?.owner===a){
   const until=n.pacts?.length?Math.min(...n.pacts.map(id=>Math.min(perm?.[id]?.until,s.covenantPacts?.[id]?.state?.until??Infinity))):undefined;
   add('covenant-network-permissions',1,until>=finish?1:0,p.covenant.networkId,until);
  }
 }
 add('covenant-strain',p.covenant?.strain,headroom(s.covenantLaws?.[covenant?.law]?.maxStrain,covenant?.strain));
 add('sacred-charge',p.mysticism?.charge,sacred?.charge);
 const rites=p.mysticism;
 const blessing=s.mysticismBlessings?.[a];
 if(rites?.kind==='use-blessing')add('sacred-blessing-uses',1,blessing?.status==='ready'&&blessing.until>=finish?1:0,undefined,blessing?.until);
 // The recipient owns an accepted opportunity, not the patron or partner's
 // reserves. A precise approved mission is spent even on a failed release.
 const purpose={'use-legate':'legate','use-mandate':'mandate','use-sovereign':'sovereignty','use-concord':'concord','use-theophany':'theophany'}[rites?.kind];
 if(purpose){
  const req=s.mysticismRequests?.[a];
  add('sacred-mission-uses',1,req?.status==='approved'&&req.purpose===purpose&&req.site===rites.p?.site&&req.until>=finish?1:0,req?.mission,req?.until);
  if(['concord','theophany'].includes(purpose)){
   const offer=sacred?.concordOffer;
   add('sacred-concord-uses',1,offer?.status==='accepted'&&offer.mission===req?.mission&&offer.partner===rites.partner&&offer.until>=finish&&(purpose!=='theophany'||offer.sealed)?1:0,offer?.mission,offer?.until);
  }
 }
 if(rites&&(rites.source===undefined||rites.source===a)){
  const fields={'use-manifestation':['manifestation'],'use-legate':['manifestation'],'use-sanctified':['sanctification'],'use-domain':['domain'],'use-mandate':['domain'],'use-incarnation':['incarnation','domain'],'use-sovereign':['incarnation','domain'],'use-sanctum':['domain']};
  for(const k of fields[rites.kind]??[]){if(k==='domain'&&rites.domainUses)continue;timed('sacred-'+k+'-uses',rites.combatUses??1,sacred?.[k]);}
  if(rites.domainUses)timed('sacred-domain-uses',rites.domainUses,sacred?.domain);
 }
 // A prepared delegated action already passed the native source-funding
 // check. Report the recipient's single accepted permission, never the
 // donor's current essence, manifestation stock or private health.
 const delegated=p.godhood;
 if(delegated?.kind==='use-delegated'&&delegated.source!==a){
  const source=s.divineFirmaments?.[delegated.source],grant=source?.delegation;
  add('divine-delegation-uses',1,grant?.status==='accepted'&&grant.recipient===a&&grant.until>=finish?1:0,grant?.mission);
 }
 if(delegated?.kind==='use-kingdom'&&delegated.source!==a){
  const grant=s.divineFirmaments?.[delegated.source]?.kingdom?.grant;
  add('divine-kingdom-grant-uses',1,grant?.recipient===a&&grant.status==='ready'&&grant.until>=finish?1:0,grant?.mission);
 }
 add('DEU',p.godhood?.deu,div?.deu);
 if(p.godhood?.kind==='withdraw-network')add('divine-network-reserve',p.godhood.gain,div?.network?.balance);
 if(p.godhood?.kind==='withdraw-domain')add('divine-domain-reserve',p.godhood.gain,div?.reservoir?.balance);
 if(p.godhood?.source===a)add('DEU',p.godhood.sourceDeu,div?.deu);
 if(p.godhood&&(p.godhood.source===undefined||p.godhood.source===a)){
  if(['use-kingdom','use-personal-law'].includes(p.godhood.kind))add('divine-network-reserve',p.godhood.reserveSpent,div?.network?.balance);
  if(p.godhood.kind==='restore-continuity')add('divine-continuity-reserve',p.godhood.reserveSpent,div?.continuity?.balance);
  if(p.godhood.kind==='use-manifestation'||p.godhood.kind==='use-delegated')timed('divine-manifestation-uses',p.godhood.combatUses??1,div?.manifestation);
 }
 const artifact=(site,charge,wear)=>{
  const v=s.runicArtifacts?.[site];if(v?.owner!==a)return;
  add('runic-charge',charge,v.charge,site);add('runic-integrity',wear,v.integrity,site);
 };
 const work=p.runic;
 if(routedCharge(work?.p?.kind)){
  const source=work.p.other;
  artifact(source,work.p.amount,0);
  for(const site of work.wear??work.path??[])artifact(site,0,work.bridgeCycles??1);
 }
 const rune=p.runicUse;
 if(rune?.apex)for(const x of rune.costs)artifact(x.site,x.charge,x.wear);
 else if(rune){artifact(rune.site,rune.charge,rune.wear);if(rune.donor)artifact(rune.donor,rune.donorCharge,1);if(rune.latticeSupply)artifact(rune.latticeSupply.site,rune.latticeSupply.charge,1);}
 // Native replenishment may itself consume finite materials. The same
 // pressure discourages burning the final substrate for an unnecessary refill.
 const stock=s.goods?.stocks[a],item=p.transmutation?.consume;
 if(item)add('material',item.amount,stock?.[item.item],item.item);
 if(Array.isArray(p.runic?.consume))for(const id of p.runic.consume)add('material',1,stock?.[id],id);
 return [...pools.values()];
}
// An active expression can run out of time without spending a token.
// A direct formula or ordinary Soul technique may benefit from a nearby
// manifestation without depending on it. Only price required sources.
// Keep time out of reserve pressure: hoarding mana cannot extend a release.
function applicationWindows(s,a,p,delay=0){
 const seconds=p.action.seconds,bounds=[];
 if(!positive(seconds))return bounds;
 const limit=(resource,until,site)=>{
  const uses=contactsBeforeExpiry(s,p,until,delay);
  bounds.push({resource,...(site?{site}:{}),uses});
 };
 const arc=p.arcaneUse,m=s.arcane?.[a];
 if(arc){
  if(arc.fieldUntil!==undefined)limit('arcane-field-uses',arc.fieldUntil);
  if(arc.sustained||arc.personalProjection){
   const circuits=activeSustainedCircuits(s,a,m,seconds);
   // A projected member spell may depend on a different maintained
   // foundation. Another active slot never extends the required circuit.
   if(arc.sustained)limit('arcane-sustained-uses',circuits.find(x=>x.spell===arc.spell)?.until);
   if(arc.personalProjection)limit('arcane-projection-uses',circuits.find(x=>x.spell===arc.personalProjection&&x.projection)?.until);
  }
  const form=arc.manifestation;
  if(form==='release'||form==='domain')limit('arcane-'+form+'-uses',m?.advanced?.[form]?.until);
  if(['world','personal','astral'].includes(form))limit('arcane-world-uses',m?.apex?.world?.until);
 }
 const access=p.t?.soulAccess;
 if(p.soulAccess&&access){
  const d=s.souls?.[a]?.manifestations,form=access.form;
  if(['projection','incarnation','split','domain'].includes(form))limit('soul-'+form+'-uses',d?.[form]?.until);
  if(access.chorus&&form!=='domain')limit('soul-chorus-uses',d?.chorus?.until);
 }
 const anchor=p.dimensional?.authorityUsed;
 if(anchor){
  const authority=s.dimensional?.[a]?.authority;
  limit('spatial-authority-uses',authority?.anchor===anchor?authority.until:undefined,anchor);
 }
 const rune=p.runicUse;
 if(rune?.apex&&rune.authorityUntil!==undefined&&s.runicArtifacts?.[rune.site]?.owner===a)limit('runic-authority-uses',rune.authorityUntil,rune.site);
 return bounds;
}
// Use the same wear, expiry and tempo rules for the present budget and
// for the budget after a proposed recovery. Neither spends the resource.
function fundedBounds(s,a,p,costs,delay=0,adjust=()=>0n){
 const bounds=costs.map(x=>{
  const stock=BigInt(x.available)+adjust(x);
  // A weapon permits a final partial wear payment. Native costs do not.
  const credit=x.resource==='equipment-integrity'?x.cost-1n:0n;
  let uses=stock>0n?Number((stock+credit)/x.cost):0;
  if(x.until!==undefined&&positive(p.action.seconds))uses=Math.min(uses,contactsBeforeExpiry(s,p,x.until,delay));
  return {resource:x.resource,...(x.site?{site:x.site}:{}),uses};
 });
 return bounds.concat(applicationWindows(s,a,p,delay));
}
export function fundingCeiling(s,a,p){
 const bounds=fundedBounds(s,a,p,ownedCombatCosts(s,a,p));
 if(!bounds.length)return null;
 const uses=Math.min(...bounds.map(x=>x.uses));
 return {scope:'owned-reserves-only',uses,limitedBy:bounds.filter(x=>x.uses===uses).map(({uses,...x})=>x)};
}
// Compare like-for-like releases at different investments. Only count
// follow-ups still possible in the existing window after paying the
// candidate's cost and serving its exertion interval. An expiring grant
// or spent one-use permission cannot be preserved by choosing less power.
export function remainingReleases(s,a,ordinary,candidate){
 const costs=ownedCombatCosts(s,a,ordinary);
 if(!costs.length||costs.some(x=>cooperativePermissions.has(x.resource)))return 0;
 const paid=candidate===ordinary?costs:ownedCombatCosts(s,a,candidate);
 const adjust=x=>-(paid.find(y=>x.resource===y.resource&&x.site===y.site)?.cost??0n);
 const delay=candidate.action.seconds+(candidate.combat?.tempo?.recovery??0);
 return Math.min(...fundedBounds(s,a,ordinary,costs,delay,adjust).map(x=>x.uses));
}
// Native preparation often stops at the first unaffordable step, before
// resolving the cost of actually delivering an attack. Requote one ordinary
// release with *only* that owned reserve at its lawful limit. A separate
// blocker, broken organ, missing assent or impossible price earns no bonus.
// Never encourage recovery just to multiply an affordable base strike.
const reserveFailure={
 'vital-force':'martial',resource:'arcane','soul-units':'soul',
 'spatial-resonance':'dimensional','genesis-charge':'transmutation','metabolic-reserve':'transmutation',
 'covenant-resonance':'covenant','mysticism-charge':'mysticism','runic-charge':'runic'
};
export function combatShortfall(s,a,target,p,prepare,nativeCapacity,reserveFields){
 const {reason}=p,entry={target,reason,...(p.fundingNeed?{fundingNeed:p.fundingNeed}:{})};
 const key=reserveFailure[reason],c=target.combat;
 if(!key||s.embodiedAscension!==true||!steepEmbodiedLaw(s,a,key)||!knownCombat(s,a,target)||
    c.scaling!=='native'||c.investment>1||!nativeKey[key].some(k=>target[k]))return entry;
 const site=key==='runic'?target.runicUse.site:undefined;
 const account=site?'runicArtifacts':key==='arcane'?'actors':states[key]??key;
 const id=site??a,m=s[account]?.[id];
 const field=site?'charge':reason==='metabolic-reserve'?'metabolic':reserveFields[key];
 if(!m||!Number.isSafeInteger(m[field]))return entry;
 let ceiling;
 if(site){
  const pattern=s.runicPatterns[s.runicSites[site]?.pattern];
  if(m.owner!==a||!m.proven||!pattern?.core)return entry;
  ceiling=runicCoreCapacity(s.runicLaws[pattern.law],pattern);
 }else if(field==='metabolic')ceiling=metabolicCapacity(s,a,s.transmutationLaws[m.law],m);
 else ceiling=nativeCapacity(s,a,key);
 if(!positive(ceiling)||m[field]>=ceiling)return entry;
 const plan=prepare({...s,[account]:{...s[account],[id]:{...m,[field]:ceiling}}});
 if(plan.reason||!plan.combat)return {target,reason};
 const resource=recoveryFailures[reason][0],costs=ownedCombatCosts(s,a,plan);
 const paid=costs.find(x=>x.resource===resource&&x.site===site);
 if(!paid)return {target,reason};
 const amount=Number(paid.cost)-paid.available;
 if(!positive(amount)||paid.cost>BigInt(ceiling))return {target,reason};
 // Keep only the owner's costs and time limits. No rolled result, opponent
 // defences or modified actor from the hypothetical quote survives.
 const {action,t,arcaneUse,soulAccess,runicUse,dimensional}=plan;
 const release={action,t,arcaneUse,soulAccess,runicUse,dimensional,combat:{tempo:plan.combat.tempo}};
 return {target,reason,fundingNeed:{resource,amount,...(site?{site}:{})},release,costs};
}
// Compare a prepared restoration with currently affordable repeat releases.
// This is a private, read-only budgeting estimate, not a future commitment.
// Finite permissions and temporary expressions are never treated as refillable.
export function recoveryFundingOpportunity(s,a,d,p,applications=[],blocked=[]){
 if(!d||!applications.length&&!blocked.length)return 0;
 let restored=gain(s,a,p,d);
 // Meditation's catalogue yield is already net SU. Use gross here because
 // the same debit is included in ownedCombatCosts below.
 if(d.system==='soul'&&d.kind==='meditate')restored=p.soul?.gain??0;
 if(!positive(restored))return 0;
 const match=x=>x.resource===d.resource&&(x.site??null)===(d.site??null);
 const debits=ownedCombatCosts(s,a,p);
 const adjust=x=>{
  const paid=debits.filter(y=>y.resource===x.resource&&y.site===x.site).reduce((n,y)=>n+y.cost,0n);
  return (match(x)?BigInt(restored):0n)-paid;
 };
 // An exact native deficit can justify restoring a disabled known
 // application, not just topping up an already affordable release.
 // This is one prospective operational opportunity, not a promise that
 // a subsequent roll, location, permission or other resource will work.
 let best=blocked.some(x=>{
  const need=x.fundingNeed;
  if(!need||!match(need)||!positive(need.amount)||restored<need.amount||x.target?.context?.actorId!==a||!guardianRecoveryFits(s,x.target,p.action?.seconds??0))return false;
  if(x.release)return !x.interrupted&&fundedBounds(s,a,x.release,x.costs,p.action.seconds,adjust).every(y=>y.uses>=1);
  if(d.system==='runic')return ['runic-charge','runic-integrity'].includes(d.resource)&&x.reason===d.resource&&x.target.runicUse?.site===d.site;
  if(d.system==='covenant')return d.resource==='CRU'&&x.reason==='covenant-resonance'&&!!x.target.covenantUse;
  return d.system==='mysticism'&&d.resource==='sacred-charge'&&x.reason==='mysticism-charge'&&!!x.target.mysticismUse;
 })?1:0;
 for(const application of applications){
  const costs=ownedCombatCosts(s,a,application);
  if(!costs.some(match)||costs.some(x=>cooperativePermissions.has(x.resource)))continue;
  const before=Math.min(...fundedBounds(s,a,application,costs).map(x=>x.uses));
  if(before<1||before>2)continue;
  // Replenishing one pool cannot extend another pool's finite lifetime.
  const after=Math.min(...fundedBounds(s,a,application,costs,p.action.seconds,adjust).map(x=>x.uses));
  best=Math.max(best,Math.min(2,after-before));
 }
 return best;
}
// An independently granted, exact one-use opportunity is not a renewable
// energy reserve. Do not hoard valid consent as though using it exhausted
// a cultivator's personal power. Funding ceilings still count every grant;
// an absent, expired or already spent permission remains unfunded.
const cooperativePermissions=new Set(['covenant-harmony-uses','covenant-permission-uses','covenant-network-permissions','sacred-blessing-uses','sacred-mission-uses','sacred-concord-uses','divine-delegation-uses','divine-kingdom-grant-uses','accepted-patronage-blessing']);
export function ownedCostPressure(s,a,p){
 const costs=ownedCombatCosts(s,a,p),current=s.embodiedAscension===true&&steepEmbodiedLaw(s,a);
 return costs.reduce((pressure,x)=>{
  const available=BigInt(x.available);
  if(current&&cooperativePermissions.has(x.resource)&&available>=x.cost)return pressure;
  const ratio=available===0n?35n:(x.cost*70n+available)/(2n*available);
  return Math.max(pressure,Number(ratio>35n?35n:ratio));
 },0);
}
