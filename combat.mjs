import {applyOtherworldAim} from './otherworld-contact.mjs';
import {unpersonified} from './species.mjs';
import {giftThroughContact,mightForce} from './combat-ancestry.mjs';
import {validLink,linked,prepareCombination} from './combat-combinations.mjs';
import {calendarControl} from './campaign-history.mjs';
import {trainingEvidence} from './skill-practice.mjs';
import {bodilyImpact,validImbuement,application,covenantContactId} from './native-imbuement.mjs';
import {targetEntries,readGroups} from './validation-targets.mjs';
import {scopeContains,terrainImpact,annihilateWorld} from './world-scope.mjs';
import {protectTerrainDominion} from './dimensional-advanced.mjs';
import {protectPersonalTerrain} from './arcane-apex.mjs';
import {protectRunicTerrain,interceptRunicThreshold} from './runic.mjs';
import {beastScale,embodiedCapability,embodiedDevelopment,embodiedScale,nativeStructuralResistance,steepEmbodiedLaw} from './native-durability.mjs';
import {architectureCondition,combatNativeFunctionBlocked} from './native-trauma.mjs';
import {staminaRecovery,naturalRecovery,functionalStaminaCapacity} from './physical-health.mjs';
import {evolvedDamage,naturalDelivery} from './biological-evolution.mjs';
import {arenaForceLimit} from './academy-arena.mjs';
// Actor-targeted combat uses the engine's contextual action, roll and health owners.
import {validatePhysical,preparePhysical} from './physical-health.mjs';
import {offensiveSystem,nativeOffense,nativeBodilyForce,comprehensionContribution} from './combat-offense.mjs';
import {counterStreams,counterDefinition,prepareCounter,validCounter,counterAbsorption,martialWardForce,runicCounterReservoir,activeAnyGuard,activeCombatGuard,spendCombatGuard,interceptRegionalGuard} from './combat-defense.mjs';
export {activeCombatGuard,spendCombatGuard} from './combat-defense.mjs';
import {tempoProfile,activeRecovery,validateRecovery,prepareTempo,exposedDefence,recoveryView} from './combat-timing.mjs';
import {groupDefinition,validateGroupState,prepareGroup,prepareGroupStrike,consumeGroup,coverAbsorption,groupView,clearGroupMovement} from './combat-team.mjs';
import {validBattlefield,prepareBattlefield} from './military-native.mjs';
import {recurringCombat,validCombatRoutine,completedCombat} from './combat-routine.mjs';
import {deliveryPrecision,nativeEvasion,refinedNative,matchedNativeTracking,currentDeliveryLaw,reinforceDelivery} from './native-combat-delivery.mjs';
import {authorityContest} from './combat-authority.mjs';
import {tacticalBreach,supportedPressure} from './combat-survival.mjs';
import {domainContest,combinedAuthorityPressure} from './combat-domains.mjs';
import {validateHunterCounter,prepareHunterCounter,prepareCombatMount} from './adventurer-contracts.mjs';
import {validStyleTarget,prepareStyle,guardedStyle} from './fighting-styles.mjs';
import {contactSkill,contactTraining,defenceTraining} from './close-combat.mjs';
import {weaponDelivery,armorDelivery,spendEquipmentWear} from './crafted-equipment.mjs';
import {validInvestment} from './combat-investment.mjs';
import {bladeConceptAllows,bladeDeployment,bladeManifestationPresence} from './martial-depth.mjs';
import {trackingDefinition,prepareTracking} from './combat-pursuit.mjs';
import {spatialManifestationPresence} from './dimensional.mjs';
import {genesisManifestationPresence,metamorphicReinforcementSource} from './transmutation-advanced.mjs';
import {arcaneManifestationPresence} from './arcane-advanced.mjs';
import {reconcileProjectionDisplacement,activeSustainedCircuits} from './arcane-middle.mjs';
import {soulManifestationPresence} from './soul-manifestation.mjs';
import {divineEdictPresence} from './godhood-advanced.mjs';
import {artifactSpiritActive} from './runic-host.mjs';
import {covenantField} from './covenant-apex.mjs';
import {networkReinforcementSource} from './covenant-advanced.mjs';
import {covenantBodyScale,innateCovenant} from './covenant-refinement.mjs';
import {covenantSilenceResistance} from './covenant-identity.mjs';
const own=(o,k)=>!!o&&Object.hasOwn(o,k),rec=x=>x!==null&&typeof x==='object'&&!Array.isArray(x),only=(o,k)=>rec(o)&&Object.keys(o).every(x=>k.includes(x));
const int=(x,min=0,max=Number.MAX_SAFE_INTEGER)=>Number.isSafeInteger(x)&&x>=min&&x<=max;
const live=(s,a)=>!!s.actors[a]?.living&&!s.otherworld?.[a]?.released&&s.actors[a].living.health.hp>0&&!s.lifecycles?.[a]?.death&&!s.reincarnations?.[a];
const modes=['evade','brace','counter'],WINDOW=30;
// A dedicated paid circuit retains its finite stored interception longer
// through its actual stabilising glyphs. Ordinary counters remain brief.
function guardWindow(s,t,reservoir=false){
 if(!reservoir||!t?.runicUse||s.embodiedAscension!==true)return WINDOW;
 const site=s.runicSites?.[t.runicUse.site],pattern=s.runicPatterns?.[site?.pattern],law=s.runicLaws?.[pattern?.law];
 if(!law?.masteryGrowth)return WINDOW;
 const stability=pattern.glyphs.reduce((n,k)=>n+(law.glyphs[k]?.family==='stability'?(law.glyphs[k].guard??0):0),0);
 return WINDOW+Math.min(90,10*stability);
}
const native=['martialUse','martialIntentUse','arcaneUse','runicUse','soulAccess','dimensionalUse','transmutationUse','covenantUse','mysticismUse','godhoodUse'];
const basic=['location','progress','secret','context','combat','beastUtility'];
// Optional location-bound metre coordinates. The existing actor and clock
// remain the owners. Only trusted authored movement routes can establish
// or change position; no arbitrary player-supplied coordinate writes.
const coordinate=x=>only(x,['x','y'])&&Object.keys(x).length===2&&int(x.x,-1000000,1000000)&&int(x.y,-1000000,1000000);
const samePoint=(a,b)=>a.x===b.x&&a.y===b.y;
const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
function position(s,a){return s.actors[a]?.combatCoordinates??null;}
function contact(s,a,b,c,seconds,relay){
 const x=relay?.origin??position(s,a),y=position(s,b);
 if(!x&&!y&&c.reach===undefined)return null;
 if(!x||!y)return {reason:'combat-position-unknown'};
 const reach=c.reach??(c.imbue||c.damageKind==='kinetic'?2:30),d=distance(x,y);
 if(d>reach)return {reason:'combat-out-of-reach'};
 return {distance:d,reach,at:s.time+seconds,...(relay?{origin:{...relay.origin},relay:relay.index}:{})};
}
// One proven, paid native application modifies this action only. Discounts
// from genuine mastery preserve the authored nominal technique intensity.
function reinforcementDefinition(t){
 const c=t.combat;
 const soul=t.soulAccess?.form==='incarnation'&&!t.soulAccess.trait,covenant=t.covenantUse?.mode==='embodiment',network=t.covenantUse?.mode==='network';
 const runic=t.runicUse?.application==='brace'&&Object.keys(t.runicUse).length===2;
 const sacred=t.mysticismUse?.mode==='manifestation'&&t.mysticismUse.focus===1&&!t.mysticismUse.embodiment;
 const martial=t.martialUse?.application==='reinforcement',arcane=t.arcaneUse?.application==='bodily-enchantment'&&Object.keys(t.arcaneUse).every(k=>['spell','application'].includes(k)),genesis=t.transmutationUse?.application==='metamorphic',spatial=['weave','fold'].includes(t.dimensionalUse?.application)&&!t.dimensionalUse.authority;
 return c.reinforcement===true&&native.filter(k=>own(t,k)).length===1&&(c.kind==='reinforce'?(martial||arcane||soul||genesis||spatial||sacred||runic||covenant||network):c.kind==='reposition'?(martial||arcane||genesis||spatial):c.kind==='strike'&&c.damageKind==='kinetic'&&(martial||arcane||genesis||soul||covenant))&&!c.scaling&&(!c.weapon||c.kind==='strike'&&!c.weaponPower&&(c.reach??2)<=2)&&!c.naturalForm&&!c.hunterKit&&!c.fatal&&!c.injury&&!own(c,'forceCap')&&!own(c,'investment');
}
const SUSTAIN_WINDOW=12,SUSTAIN_COST=3;
const validAllocation=v=>only(v,['focus','output','seconds'])&&Object.keys(v).length===3&&['balanced','offense','defense'].includes(v.focus)&&int(v.output,1,4)&&int(v.seconds,12,120)&&v.seconds%12===0;
const reinforcementWindow=t=>t?.combat?.allocation?.seconds??SUSTAIN_WINDOW;
// A portable brace belongs to the actual artifact, not the operator's body.
function runicBraceSource(s,a,t){
 const u=t.runicUse,z=s.runicSites?.[u?.site],v=s.runicArtifacts?.[u?.site],p=s.runicPatterns?.[z?.pattern],l=s.runicLaws?.[p?.law];
 return z?.portable&&!z.host&&v?.owner===a&&v.proven&&v.integrity>0&&p?.core&&p.glyphs.some(k=>l.glyphs[k].family==='structure'&&l.glyphs[k].application==='brace')&&(!p.manual||s.actors[a].knowledge.includes(p.manual))?{artifact:v,pattern:p,law:l}:null;
}
// The consumed grant funds a finite union, not a permanent right to the spirit.
function covenantUnion(s,a,t){
 const u=t.covenantUse,b=s.covenantPacts?.[u?.pact],c=b?.state;
 return b?.initiator===a&&b.law===u.law&&c?.status==='fulfilled'&&c.channeled&&c.embodied&&c.embodimentUsed&&live(s,b.spirit)&&artifactSpiritActive(s,b.spirit)&&s.actors[b.spirit].location===t.location&&s.actors[a].knowledge.includes(b.fact)&&s.actors[b.spirit].knowledge.includes(b.fact)&&!(covenantField(s,t.location)?.mode==='silent'&&covenantSilenceResistance(s,a)===1)?c:null;
}
// Keep each prepaid reinforcement attached to its actual native presence.
function reinforcementSource(s,a,t,seconds=0){
 if(t.covenantUse?.mode==='network')return networkReinforcementSource(s,a,t,seconds);
 if(t.covenantUse){const c=covenantUnion(s,a,t),p=c?.permission;if(!p||p.mode!=='embodiment'||p.source!==t.location||s.targets[p.target]!==t)return null;const until=Math.min(p.until,c.until);return until>s.time&&until-s.time>=seconds?{until}:null;}
 if(t.arcaneUse){const m=s.arcane?.[a];return m?.stability&&m.spells[t.arcaneUse.spell]?.proven?activeSustainedCircuits(s,a,m,seconds).find(v=>v.spell===t.arcaneUse.spell):null;}
 if(t.soulAccess){const m=s.souls?.[a],v=m?.manifestations?.incarnation;return m?.law===t.soulAccess.law&&m.consciousness&&m.integrity&&m.coherence&&v?.location===s.actors[a].location&&v.until>s.time&&v.until-s.time>=seconds?v:null;}
 if(t.dimensionalUse){const u=t.dimensionalUse,m=s.dimensional?.[a],v=m?.boundary,def=s.dimensionalAnchors?.[u.anchor];return m?.law===u.law&&m.integrity&&v?.anchor===u.anchor&&m.anchors.includes(u.anchor)&&def?.law===u.law&&def.location===s.actors[a].location&&s.actors[a].knowledge.includes(def.fact)&&v.until>s.time&&v.until-s.time>=seconds?v:null;}
 if(t.transmutationUse){const m=s.transmutation?.[a];return m?.law===t.transmutationUse.law?metamorphicReinforcementSource(s,a,seconds):null;}
 if(t.mysticismUse){const u=t.mysticismUse,m=s.mysticism?.[a],v=m?.manifestation,d=s.mysticismSites?.[u.site];return m?.law===u.law&&m.vessel&&v?.site===u.site&&v.remaining>0&&d?.location===s.actors[a].location&&d.patron===m.patron&&live(s,m.patron)&&s.actors[a].knowledge.includes(d.fact)&&v.until>s.time&&v.until-s.time>=seconds?v:null;}
 return null;
}
function activeReinforcement(s,a,seconds=0){
 const actor=s.actors[a],x=actor?.combatReinforcement,t=x&&s.targets[x.targetId];
 if(!x||!t||!x.effect||s.embodiedAscension!==true||!live(s,a)||t.location!==actor.location||x.until<=s.time||x.until-s.time<seconds||architectureCondition(s,a,x.effect.system)<x.condition||combatNativeFunctionBlocked(s,a,t)||actor.living.health.injuries.some(i=>i.blocks?.includes('reinforcement')))return null;
 const b=x.effect;
 if(b.system==='martial'){
  const m=s.martial?.[a];
  if(!m||m.law!==t.martialUse?.law||!m.depth?.techniques[t.martialUse.technique]?.proven)return null;
  return {...b,vitalCost:0,prepaid:true,until:x.until};
 }
 if(b.system==='runic')return runicBraceSource(s,a,t)?{...b,chargeCost:0,integrityCost:0,prepaid:true,until:x.until}:null;
 if(b.system==='covenant'&&b.network)return networkReinforcementSource(s,a,t,seconds,b)?{...b,cruCost:0,strainCost:0,prepaid:true,until:x.until}:null;
 if(b.system==='covenant'){const c=covenantUnion(s,a,t);return c&&b.pact===t.covenantUse.pact&&c.until>=x.until?{...b,cruCost:0,strainCost:0,prepaid:true,until:x.until}:null;}
 const source=reinforcementSource(s,a,t,seconds);
 if(!source||source.until!==b.sourceUntil||b.system==='dimensional'&&source.anchor!==b.anchor||b.system==='transmutation'&&(source.kind!==b.form||(source.signature??null)!==(b.signature??null)))return null;
 const costs=b.system==='arcane'?{manaCost:0}:b.system==='soul'?{suCost:0,coherenceCost:0}:b.system==='dimensional'?{sruCost:0,strainCost:0}:b.system==='mysticism'?{chargeCost:0,manifestationUses:0}:{gcuCost:0,metabolicCost:0,strainCost:0,formUses:0};
 return {...b,...costs,prepaid:true,until:x.until};
}
function validateReinforcement(s,a){
 const actor=s.actors[a],x=actor.combatReinforcement;if(!own(actor,'combatReinforcement'))return;
 const t=s.targets[x?.targetId],r=s.history?.[x?.receipt]?.result,k=r?.combat,b=x?.effect;
 const common=s.embodiedAscension===true&&only(x,['targetId','receipt','revision','until','condition','effect'])&&actor.living&&t?.combat?.kind==='reinforce'&&reinforcementDefinition(t)&&t.context.actorId===a&&completedCombat(t,true)&&int(x.revision,1,s.revision)&&int(x.until,1)&&x.until-s.time<=reinforcementWindow(t)&&int(x.condition,40,100)&&r?.status==='committed'&&r.revision===x.revision&&r.success===true&&k?.kind==='reinforce'&&k.established===true&&k.actorId===a&&k.targetId===x.targetId&&k.until===x.until&&k.condition===x.condition&&JSON.stringify(k.reinforcement)===JSON.stringify(b);
 const allocation=()=>validAllocation(b?.allocation)&&JSON.stringify(b.allocation)===JSON.stringify(t.combat.allocation)&&int(b.addedResistance,1);
 let valid=false;
 if(common&&t.martialUse)valid=only(b,['system','technique','vitalCost','addedForce','addedSpeed','addedAcceleration','addedReflexes',...(t.combat.allocation?['allocation','addedResistance']:[])])&&(!t.combat.allocation||allocation())&&b.system==='martial'&&b.technique===t.martialUse.technique&&int(b.vitalCost,1)&&int(b.addedForce,1)&&['addedSpeed','addedAcceleration','addedReflexes'].every(k=>int(b[k]))&&r.techniqueUse?.vitalDelta===-b.vitalCost;
 else if(common&&allocation()&&int(b.sourceUntil,x.until)&&['addedForce','addedSpeed','addedAcceleration','addedReflexes'].every(k=>int(b[k]??0))){
  const shared=['system','allocation','sourceUntil','channel','addedResistance','addedForce','addedSpeed','addedAcceleration','addedReflexes'];
  if(t.arcaneUse)valid=only(b,[...shared,'spell','manaCost'])&&b.system==='arcane'&&b.spell===t.arcaneUse.spell&&b.channel==='magical'&&int(b.manaCost,1)&&r.spellUse?.spell===b.spell&&r.spellUse.manaDelta===-b.manaCost;
  if(t.soulAccess)valid=only(b,[...shared,'form','suCost','coherenceCost'])&&b.system==='soul'&&b.form==='incarnation'&&b.channel==='spiritual'&&int(b.suCost,1)&&int(b.coherenceCost)&&r.soulUse?.suDelta===-b.suCost&&(r.soulUse?.coherenceDelta??0)===-b.coherenceCost;
  if(t.dimensionalUse)valid=only(b,[...shared,'anchor','application','sruCost','strainCost','compression'])&&b.system==='dimensional'&&b.anchor===t.dimensionalUse.anchor&&b.application===t.dimensionalUse.application&&b.channel==='magical'&&int(b.sruCost,1)&&int(b.strainCost)&&int(b.compression,1)&&r.dimensional?.sruDelta===-b.sruCost&&r.dimensional?.strainDelta===b.strainCost;
  if(t.runicUse)valid=only(b,[...shared,'site','chargeCost','integrityCost'])&&b.system==='runic'&&b.channel==='kinetic'&&b.site===t.runicUse.site&&b.sourceUntil===x.until&&int(b.chargeCost,1)&&int(b.integrityCost,1)&&r.runeUse?.site===b.site&&r.runeUse.chargeDelta===-b.chargeCost&&r.runeUse.integrityDelta===-b.integrityCost;
  if(t.covenantUse?.mode==='network'){
   const grant=r.covenant?.reinforcementGrant,n=s.covenantNetworks?.[b.network];
   valid=only(b,[...shared,'network','conductingGrade','sources','cruCost','strainCost'])&&b.system==='covenant'&&b.channel==='spiritual'&&b.network===t.covenantUse.network&&n?.owner===a&&int(b.conductingGrade,12,15)&&rec(b.sources)&&Object.keys(b.sources).length===n.pacts.length&&n.pacts.every(k=>typeof b.sources[k]==='string')&&int(b.cruCost,1)&&int(b.strainCost)&&r.covenant?.network===b.network&&r.covenant.cruDelta===-b.cruCost&&grant?.network===b.network&&grant.until===b.sourceUntil&&grant.strain===b.strainCost&&grant.conductingGrade===b.conductingGrade&&JSON.stringify(grant.sources)===JSON.stringify(b.sources);
  }else if(t.covenantUse)valid=only(b,[...shared,'pact','cruCost','strainCost'])&&b.system==='covenant'&&b.pact===t.covenantUse.pact&&b.channel==='spiritual'&&int(b.cruCost,1)&&int(b.strainCost)&&r.covenant?.manifestation==='embodiment'&&r.covenant.cruDelta===-b.cruCost&&r.covenant.reinforcementGrant?.pact===b.pact&&r.covenant.reinforcementGrant.until===b.sourceUntil&&r.covenant.reinforcementGrant.strain===b.strainCost;
  if(t.mysticismUse)valid=only(b,[...shared,'site','form','chargeCost','manifestationUses'])&&b.system==='mysticism'&&b.site===t.mysticismUse.site&&b.form==='manifestation'&&b.channel==='spiritual'&&int(b.chargeCost,1)&&b.manifestationUses===b.allocation.seconds/SUSTAIN_WINDOW&&r.mysticism?.kind==='use-manifestation'&&r.mysticism.chargeSpent===b.chargeCost&&r.mysticism.manifestationUses===b.manifestationUses;
  if(t.transmutationUse)valid=only(b,[...shared,'form','signature','gcuCost','metabolicCost','strainCost','formUses'])&&b.system==='transmutation'&&['endurance','resilience','regulation'].includes(b.form)&&b.channel===(b.form==='regulation'?'magical':'kinetic')&&int(b.gcuCost,1)&&int(b.metabolicCost,1)&&int(b.strainCost)&&b.formUses===b.allocation.seconds/SUSTAIN_WINDOW&&r.transmutation?.gcuDelta===-b.gcuCost&&r.transmutation?.metabolicDelta===-b.metabolicCost&&r.transmutation?.strainDelta===b.strainCost&&r.transmutation?.formUses===b.formUses;
 }
 if(!valid)throw Error('invalid sustained reinforcement evidence');
}
export function applySustainedReinforcement(s,q,p,success){
 if(!success)return {kind:'reinforce',established:false};
 const x={targetId:q.targetId,receipt:q.requestId,revision:s.revision,until:p.until,condition:p.condition,effect:{...p.reinforcement}};
 s.actors[q.actorId].combatReinforcement=x;
 return {kind:'reinforce',established:true,actorId:q.actorId,targetId:q.targetId,until:x.until,condition:x.condition,reinforcement:{...x.effect},...(p.replaced?{replaced:{...p.replaced}}:{})};
}
// Native enhancements are distinct prepared effects, never conversions
// between energy units. Arcane enchantment uses its proven maintained
// formula and pays per use; Genesis spends active form capacity; spatial
// compression changes traversed distance rather than bodily force.
function prepareForeignReinforcement(s,a,t,plans){
 const bad={reason:'combat-reinforcement-capability'},depth=k=>embodiedDevelopment(s,a).find(([id])=>id===k)?.[1]??0;
 const motion=(system,extra)=>Math.floor(extra*architectureCondition(s,a,system)/100);
 if(t.runicUse){
  const p=plans.runicUse;
  if(t.combat.kind!=='reinforce'||t.combat.allocation?.focus!=='defense'||!runicBraceSource(s,a,t)||!int(p?.charge,1)||!int(p.wear,1)||p.cost||p.apex||p.donor||p.latticeSupply)return bad;
  // Reuse the actual powered brace's counter capacity; no extra activation.
  const guard=prepareCounter(s,a,{...t,combat:{kind:'guard',mode:'counter',against:'kinetic',scaling:'native',embodiedWard:true}},plans);
  return guard.reason?guard:{system:'runic',capacity:guard.capacity};
 }
 if(t.soulAccess){
  const m=s.souls?.[a],p=plans.soulAccess,incarnation=m?.manifestations?.incarnation;
  if(!depth('soul')||!p||!int(p.su,1)||p.consume||!incarnation||!m.consciousness||!m.integrity||!m.coherence)return bad;
  // Incarnated consciousness improves control, not muscular output.
  const l=s.soulLaws[m.law],limit=2*depth('soul');
  const control=l.groupedAptitude?1+Number(comprehensionContribution(m.resonance,l.resonance,limit-1)):Math.min(limit,Math.floor(m.resonance/2)+1);
  const reflexes=Math.floor(control*Math.min(100,m.consciousness,m.integrity,m.coherence)/100);
  if(!reflexes)return bad;
  return {system:'soul',form:'incarnation',suCost:p.su,until:incarnation.until,addedReflexes:reflexes};
 }
 if(t.mysticismUse){
  const p=plans.mysticism,m=s.mysticism?.[a],source=reinforcementSource(s,a,t,t.context.seconds);
  if(!depth('mysticism')||!m?.vessel||!source||p?.kind!=='use-manifestation'||p.source||p.radiance||!int(p.charge,1))return bad;
  // Focus an existing personal manifestation, not borrowed authority.
  const bonus=motion('mysticism',depth('mysticism')*2);if(!bonus)return bad;
  return {system:'mysticism',form:'manifestation',chargeCost:p.charge,until:source.until,addedReflexes:bonus};
 }
 if(t.covenantUse?.mode==='network'){
  const m=s.covenant?.[a],l=s.covenantLaws?.[m?.law],p=plans.covenant,source=reinforcementSource(s,a,t,t.context.seconds);
  if(!source||!p?.networkUse||p.proof||p.networkId!==t.covenantUse.network||!int(p.cru,1))return bad;
  // Harmonized spiritual control, not another spirit's physical body.
  const depth=source.conductingGrade-8,limit=depth+1;
  const control=l.studyRequirements?1+Number(comprehensionContribution(m.study.harmony,l.studyRequirements.harmony,limit-1)):Math.min(limit,1+Math.floor((m.study.harmony??0)/4));
  const throne=innateCovenant(s,a,l,'throne-of-ten-thousand-spirits','network')?1+(m.evolutions?.['throne-of-ten-thousand-spirits']?.length??0):0;
  const reflexes=motion('covenant',control+throne);if(!reflexes)return bad;
  return {system:'covenant',network:p.networkId,addedReflexes:reflexes};
 }
 if(t.covenantUse){
  const m=s.covenant?.[a],p=plans.covenant,pact=s.covenantPacts?.[t.covenantUse.pact],permission=pact?.state?.permission;
  if(!depth('covenant')||p?.manifestation!=='embodiment'||p.proof||!p.consumePermission||p.pactId!==t.covenantUse.pact||!int(p.cru,1)||permission?.target===undefined||!live(s,pact.spirit))return bad;
  // Only the current, independently authorised bodily union contributes.
  const l=s.covenantLaws[m.law],limit=depth('covenant')+1;
  const bonus=motion('covenant',l.studyRequirements?1+Number(comprehensionContribution(m.study.harmony,l.studyRequirements.harmony,limit-1)):Math.min(limit,1+Math.floor((m.study.harmony??0)/4)));
  if(!bonus)return bad;
  return {system:'covenant',pact:p.pactId,cruCost:p.cru,strainCost:p.strain,until:Math.min(permission.until,pact.state.until),addedForce:bonus,addedReflexes:bonus};
 }
 if(t.arcaneUse){
  const m=s.arcane?.[a],p=plans.arcaneUse,spell=s.arcaneSpells?.[t.arcaneUse.spell],window=reinforcementSource(s,a,t,t.context.seconds);
  if(!depth('arcane')||!p?.sustained||!spell?.sustained||window?.spell!==p.spell||!int(p.cost,1))return bad;
  const bonus=motion('arcane',Math.min(depth('arcane')+1,Math.floor(s.arcaneLaws[m.law].control[m.circle]/3)));
  if(!bonus)return bad;
  return {system:'arcane',spell:p.spell,manaCost:p.cost,until:window.until,addedSpeed:bonus,addedAcceleration:bonus,addedReflexes:bonus};
 }
 if(t.transmutationUse){
  const m=s.transmutation?.[a],p=plans.transmutation,form=m?.form?.kind;
  if(!depth('transmutation')||!p?.metamorph||p.proof||!int(p.gcu,1)||!int(p.metabolic,1)||!['endurance','resilience','regulation'].includes(form))return bad;
  const bonus=motion('transmutation',depth('transmutation'));
  if(!bonus||t.combat.kind==='reposition'&&form!=='endurance'||t.combat.kind==='strike'&&form==='endurance')return bad;
  return {system:'transmutation',form,gcuCost:p.gcu,metabolicCost:p.metabolic,until:m.form.until,...(form==='endurance'?{addedSpeed:bonus,addedAcceleration:bonus}:form==='resilience'?{addedForce:bonus*2}:{addedReflexes:bonus*2})};
 }
 if(t.dimensionalUse){
  const m=s.dimensional?.[a],p=plans.dimensional;
  if(!depth('dimensional')||!p||p.proof||p.travel||p.authorityUsed||!int(p.sru,1)||!m.integrity)return bad;
  const compression=1+motion('dimensional',Math.min(depth('dimensional'),p.kind==='fold'?3:1));
  if(compression<2)return bad;
  return {system:'dimensional',application:p.kind,sruCost:p.sru,strainCost:p.strain,compression};
 }
 return bad;
}
function prepareReinforcement(s,a,t,plans){
 if(!own(t.combat,'reinforcement'))return null;
 if(activeReinforcement(s,a)&&!(t.combat.kind==='reinforce'&&t.combat.replace===true))return {reason:'combat-reinforcement-active'};
 if(s.embodiedAscension!==true||!reinforcementDefinition(t)||!Object.hasOwn(s.actors[a].living.health,'stamina')||s.actors[a].living.health.injuries.some(i=>i.blocks?.includes('reinforcement')))return {reason:'combat-reinforcement-capability'};
 if(!t.martialUse)return prepareForeignReinforcement(s,a,t,plans);
 const m=s.martial?.[a],p=plans.technique,body=embodiedCapability(s,a),depth=embodiedDevelopment(s,a).find(([k])=>k==='martial')?.[1]??0;
 if(s.embodiedAscension!==true||!reinforcementDefinition(t)||!depth||!m?.awake||!p||p.technique!==t.martialUse.technique||!int(p.cost,1)||!Object.hasOwn(s.actors[a].living.health,'stamina'))return {reason:'combat-reinforcement-capability'};
 const nominal=s.martialTechniques[p.technique].vitalCost,condition=architectureCondition(s,a,'martial');
 // No multiplication of a hybrid practitioner's strongest foreign body:
 // augmentation is bounded by the Martial anatomy and nominal intensity.
 const effort=Math.min(nominal,2**depth),extraForce=Math.floor(effort*condition/100),extraMotion=Math.floor(Math.min(depth,effort)*condition/100);
 if(!extraForce)return {reason:'combat-reinforcement-capability'};
 const allocation=t.combat.allocation;
 if(allocation){
  // Explicit output allocation uses the same learned application and
  // paid native reserve. Higher concentration requires attained control.
  if(!validAllocation(allocation)||allocation.output>Math.min(4,1+Math.floor(depth/3))||condition<40)return {reason:'combat-reinforcement-capability'};
  const {focus,output}=allocation,forceShare=focus==='offense'?3:focus==='defense'?1:2,wardShare=4-forceShare;
  const force=Math.max(1,Math.floor(extraForce*output*forceShare/2));
  const motion=Math.floor(extraMotion*output*forceShare/2);
  // Local kinetic protection follows the supplying Martial body, not
  // the hybrid's largest HP pool or a foreign discipline's strength.
  const resistance=Math.max(1,Math.floor(Math.sqrt(embodiedScale(s,a,'martial',depth))*extraForce*output*wardShare/2));
  return {system:'martial',technique:p.technique,vitalCost:p.cost,addedForce:force,addedSpeed:motion,addedAcceleration:motion,addedReflexes:motion,addedResistance:resistance,allocation:{...allocation}};
 }
 return {system:'martial',technique:p.technique,vitalCost:p.cost,addedForce:extraForce,addedSpeed:extraMotion,addedAcceleration:extraMotion,addedReflexes:extraMotion};
}
// Extend the paid application, never create a second spell, soul or form.
function prepareSustainedForeign(s,a,t,plans,base,seconds){
 const bad={reason:'combat-reinforcement-capability'},allocation=t.combat.allocation,system=base.system,depth=embodiedDevelopment(s,a).find(([k])=>k===system)?.[1]??0,condition=architectureCondition(s,a,system);
 if(!validAllocation(allocation)||condition<40)return bad;
 const {focus,output,seconds:duration}=allocation;
 if(system==='runic'){
  const p=plans.runicUse,{artifact,pattern,law}=runicBraceSource(s,a,t),factor=SUSTAIN_COST*output*(duration/SUSTAIN_WINDOW),charge=p.charge*factor,wear=p.wear*factor,until=s.time+seconds+duration;
  // Output is limited by the constructed core, never by the user's Order.
  if(p.charge*output>law.cores[pattern.core].throughput)return bad;
  if(!int(charge,1)||!int(wear,1))return {reason:'overflow'};
  if(artifact.charge<charge)return {reason:'runic-charge'};if(artifact.integrity<=wear)return {reason:'runic-integrity'};
  Object.assign(p,{charge,wear});
  return {kind:'reinforce',until,condition,reinforcement:{system,allocation:{...allocation},sourceUntil:until,channel:'kinetic',addedResistance:Math.max(1,Math.floor(Math.sqrt(base.capacity)*output),law.masteryGrowth?Number(BigInt(base.capacity)*BigInt(output)/4n):0),site:t.runicUse.site,chargeCost:charge,integrityCost:wear}};
 }
 if(allocation.output>Math.min(4,1+Math.floor(depth/3)))return bad;
 const source=reinforcementSource(s,a,t,seconds+duration);
 if(!source||source.until-s.time<seconds+duration)return {reason:'combat-reinforcement-expiring'};
 // The larger body of a sovereign does not raise concentration limits
 // for a severed network that can currently conduct only Grade XII.
 if(base.network&&output>Math.min(4,1+Math.floor(Math.min(depth,source.conductingGrade-8)/3)))return bad;
 const blocks=duration/SUSTAIN_WINDOW,factor=SUSTAIN_COST*output*blocks,offense=focus==='offense'?3:focus==='defense'?1:2,defense=4-offense;
 const channel=['arcane','dimensional'].includes(system)?'magical':['soul','mysticism','covenant'].includes(system)?'spiritual':base.form==='regulation'?'magical':'kinetic';
 const intensity=Math.max(base.compression?base.compression-1:0,...['addedForce','addedSpeed','addedAcceleration','addedReflexes'].map(k=>base[k]??0)),scale=base.network?covenantBodyScale(s,s.covenantLaws[s.covenant[a].law],s.covenant[a],source.conductingGrade):embodiedScale(s,a,system,depth);
 const structure=nativeStructuralResistance(s,a,system,channel,base.network?source.conductingGrade:undefined);
 // At high attainment a paid defensive concentration must reinforce the
 // actual supplying structure, not become negligible beside its growth.
 // The source, native cost, duration, channel and output limits above
 // remain distinct. A weaker network cannot use the owner's full nexus.
 const structuralBonus=steepEmbodiedLaw(s,a,system)?Number(BigInt(structure)*BigInt(output*defense)/8n):0;
 const resistance=Math.max(1,Math.floor(Math.sqrt(scale)*intensity*output*defense/2),structuralBonus);
 if(!int(resistance,1)||!structure&&!(system==='transmutation'&&base.form==='regulation'))return bad;
 const effect={system,allocation:{...allocation},sourceUntil:source.until,channel,addedResistance:resistance};
 for(const k of ['addedForce','addedSpeed','addedAcceleration','addedReflexes'])if(own(base,k)){const value=Math.floor(base[k]*output*offense/2);if(!int(value))return {reason:'overflow'};effect[k]=value;}
 if(system==='arcane'){
  const p=plans.arcaneUse,cost=p.cost*factor;if(!int(cost,1))return {reason:'overflow'};if(s.actors[a].mana<cost)return {reason:'resource'};p.cost=cost;Object.assign(effect,{spell:p.spell,manaCost:cost});
 }else if(system==='soul'){
  const p=plans.soulAccess,m=s.souls[a],su=p.su*factor,coherence=p.coherence*factor;
  if(!int(su,1)||!int(coherence))return {reason:'overflow'};if(m.su<su)return {reason:'soul-units'};if(m.coherence<=coherence)return {reason:'soul-coherence'};
  p.su=su;p.coherence=coherence;Object.assign(effect,{form:'incarnation',suCost:su,coherenceCost:coherence});
 }else if(system==='dimensional'){
  const p=plans.dimensional,m=s.dimensional[a],l=s.dimensionalLaws[m.law],sru=p.sru*factor,strain=p.strain*factor;
  if(!int(sru,1)||!int(strain))return {reason:'overflow'};
  if(m.sru<sru)return {reason:'spatial-resonance'};if(m.strain+strain>l.strain)return {reason:'dimensional-strain'};
  Object.assign(p,{sru,strain});Object.assign(effect,{anchor:source.anchor,application:p.kind,sruCost:sru,strainCost:strain,compression:1+Math.floor((base.compression-1)*output*offense/2)});
 }else if(system==='covenant'){
  const p=plans.covenant,m=s.covenant[a],l=s.covenantLaws[m.law],cru=p.cru*factor,strain=p.strain*(base.network?output*blocks:factor);
  if(!int(cru,1)||!int(strain))return {reason:'overflow'};
  if(m.cru<cru)return {reason:'covenant-resonance',fundingNeed:{resource:'CRU',amount:cru-m.cru}};if(strain>l.maxStrain-m.strain)return {reason:'covenant-strain'};
  const identity=base.network?{network:base.network,conductingGrade:source.conductingGrade,sources:source.sources}:{pact:p.pactId};
  Object.assign(p,{cru,strain,reinforcementGrant:{...identity,until:source.until,strain}});Object.assign(effect,{...identity,cruCost:cru,strainCost:strain});
 }else if(system==='mysticism'){
  const p=plans.mysticism,m=s.mysticism[a],charge=p.charge*factor;
  if(!int(charge,1))return {reason:'overflow'};
  // Exhaustion or revocation must end the prepaid ward too.
  if(m.manifestation.remaining<=blocks)return bad;if(m.charge<charge)return {reason:'mysticism-charge'};
  Object.assign(p,{charge,combatUses:blocks,reinforcementUses:blocks});Object.assign(effect,{site:t.mysticismUse.site,form:'manifestation',chargeCost:charge,manifestationUses:blocks});
 }else if(system==='transmutation'){
  const p=plans.transmutation,m=s.transmutation[a],l=s.transmutationLaws[m.law],gcu=p.gcu*factor,metabolic=p.metabolic*factor,strain=p.strain*factor;
  if(!int(gcu,1)||!int(metabolic,1)||!int(strain))return {reason:'overflow'};
  if(m.form.remaining<blocks)return bad;if(m.gcu<gcu)return {reason:'genesis-charge'};if(m.metabolic<metabolic)return {reason:'metabolic-reserve'};if(strain>l.strain-m.strain)return {reason:'regulatory-strain'};
  Object.assign(p,{gcu,metabolic,strain,reinforcementUses:blocks});Object.assign(effect,{form:base.form,...(source.signature?{signature:source.signature}:{}),gcuCost:gcu,metabolicCost:metabolic,strainCost:strain,formUses:blocks});
 }else return bad;
 return {kind:'reinforce',until:s.time+seconds+duration,condition,reinforcement:effect};
}
// Active locomotion is a temporary native expression, never permanent anatomy
// or a second movement action. Scale only the contributing native body, not
// a stronger foreign path; keep actual route, terrain, injuries and stamina.
// A prepaid manifestation can reinforce its actual native structure without
// producing a second health bar, independent ward or extra action. Only the
// strongest channel-matched structure is considered at the existing contact.
export function manifestationResistance(s,a,channel,seconds=0){
 if(s.embodiedAscension!==true||!live(s,a))return null;
 const choices=[],add=(system,p,percent)=>{if(!p||!percent)return;const base=nativeStructuralResistance(s,a,system,channel);if(!base)return;
  const resistance=Number([BigInt(Number.MAX_SAFE_INTEGER),BigInt(base)*BigInt(100+percent)/100n].reduce((x,y)=>x<y?x:y));
  if(resistance>base)choices.push({system,channel,foundation:p.foundation,resistance,percent,...(system==='martial'&&p.bodyForm?{bodyStage:p.stage,until:p.until}:{})});};
 if(channel==='kinetic'){
  const p=bladeManifestationPresence(s,a,seconds,'resistance'),g=genesisManifestationPresence(s,a,seconds);
  add('martial',p,p?.structuralPercent??p?.motionPercent??0);add('transmutation',g,g?.motionPercent??0);
  }else if(channel==='magical'){
  const p=arcaneManifestationPresence(s,a,s.arcane?.[a],seconds,null,true),sp=spatialManifestationPresence(s,a,seconds),g=genesisManifestationPresence(s,a,seconds);
  add('arcane',p,p?.structuralPercent??(p?.magicalEvasion?Math.min(75,p.magicalEvasion*5):p?.form==='domain'?25:0));
  add('dimensional',sp,sp?.strainRelief?sp.strainRelief*15:0);
  add('transmutation',g,g?.strainRelief?25:0);
  const div=divineEdictPresence(s,a,seconds);
  if(s.divineFirmaments?.[a]?.personalEdicts?.[div?.foundation]?.channels.includes('magical'))add('godhood',div,div?.outputPercent??0);
 }else if(channel==='spiritual'){
  const p=soulManifestationPresence(s,a,seconds),div=divineEdictPresence(s,a,seconds);
  add('soul',p,p?.structuralPercent??(p?.spiritualEvasion?Math.min(100,p.spiritualEvasion*10):0));
  if(s.divineFirmaments?.[a]?.personalEdicts?.[div?.foundation]?.channels.includes('spiritual'))add('godhood',div,div?.outputPercent??0);
 }
 const reinforcement=activeReinforcement(s,a,seconds);
 if(reinforcement?.addedResistance&&(reinforcement.channel??'kinetic')===channel){
  const base=nativeStructuralResistance(s,a,reinforcement.system,channel,reinforcement.network?reinforcement.conductingGrade:undefined),resistance=Math.min(Number.MAX_SAFE_INTEGER,base+reinforcement.addedResistance);
  choices.push({system:reinforcement.system,channel,resistance,reinforcement:{...(reinforcement.technique?{technique:reinforcement.technique}:reinforcement.spell?{spell:reinforcement.spell}:reinforcement.anchor?{anchor:reinforcement.anchor,application:reinforcement.application}:reinforcement.site?{site:reinforcement.site,...(reinforcement.form?{form:reinforcement.form}:{})}:reinforcement.pact?{pact:reinforcement.pact}:reinforcement.network?{network:reinforcement.network,conductingGrade:reinforcement.conductingGrade}:{form:reinforcement.form,...(reinforcement.signature?{signature:reinforcement.signature}:{})}),allocation:reinforcement.allocation,until:reinforcement.until}});
 }
 return choices.sort((x,y)=>y.resistance-x.resistance||x.system.localeCompare(y.system))[0]??null;
}
export function manifestationLocomotion(s,a,seconds=0){
 const h=s.actors[a]?.living?.health;if(!h?.hp||s.embodiedAscension!==true||h.injuries.some(i=>i.blocks?.some(k=>['movement','exertion'].includes(k))))return [];
 const candidates=[['martial',bladeManifestationPresence(s,a,seconds,'motion')],['dimensional',spatialManifestationPresence(s,a,seconds)],['transmutation',genesisManifestationPresence(s,a,seconds)]],depths=new Map(embodiedDevelopment(s,a)),out=[];
 for(const [system,p] of candidates){const depth=depths.get(system);if(!p||!depth)continue;
  const motor=Math.max(depth,Math.floor(Math.sqrt(embodiedScale(s,a,system,depth)))),condition=architectureCondition(s,a,system)/100,coefficient=system==='transmutation'?2:3;
  const speed=1+Math.floor(motor*coefficient*condition*(100+(p.motionPercent??0))/100),acceleration=1+Math.floor(motor*2*condition*(100+(p.motionPercent??0))/100);
  out.push({system,foundation:p.foundation,until:p.until,speed,acceleration,efficiency:Math.floor((p.locomotionEfficiency??0)*condition),...(system==='martial'&&p.bodyForm&&p.motionPercent>0?{bodyStage:p.stage}:{})});
 }
 return out;
}
function prepareReposition(s,a,t,seconds,reinforcement,allowPresence=true){
 const c=t.combat,actor=s.actors[a],old=position(s,a);
 if(old&&!samePoint(old,c.from)||!actor.living?.health.hp)return {reason:'combat-position-unavailable'};
 const d=distance(c.from,c.to),body=embodiedCapability(s,a,null,seconds);
 const travelTime=(effect,presence)=>{
  const speed=Math.max(body.speed??1+body.agility,presence?.speed??0)+(effect?.addedSpeed??0),accel=Math.max(body.acceleration??0,presence?.acceleration??0)+(effect?.addedAcceleration??0);
  const traversed=d/(effect?.compression??1),travel=body.system&&accel?traversed<=speed*speed/accel?2*Math.sqrt(traversed/accel):traversed/speed+speed/accel:traversed/speed;
  return Math.max(seconds,Math.ceil(travel));
 };
 // Only claim accelerated arrival if the paid window covers the full
 // route. Otherwise resolve ordinary movement without a fictitious refill.
 const candidate=reinforcement??activeReinforcement(s,a),duration=travelTime(candidate);
 // A paid non-locomotor ward/concentration must not suppress another
 // attained movement expression. Select one usable movement carrier;
 // no stacking compression, extra speed or recovery across disciplines.
 const locomotor=x=>!!x&&(x.addedSpeed>0||x.addedAcceleration>0||x.compression>1);
 let usable=candidate?.prepaid&&(!locomotor(candidate)||!activeReinforcement(s,a,duration))?null:candidate;
 if(usable&&!usable.prepaid&&usable.until!==undefined&&usable.until-s.time<duration)return {reason:'combat-reinforcement-expiring'};
 const base=travelTime(usable),candidates=(!usable||usable.prepaid)&&allowPresence?manifestationLocomotion(s,a).map(x=>({...x,seconds:travelTime(null,x)})).filter(x=>x.until-s.time>=x.seconds&&(x.seconds<base||x.seconds===base&&x.efficiency>0&&!(usable?.compression>1))):[];
 const presence=candidates.sort((x,y)=>x.seconds-y.seconds||y.efficiency-x.efficiency||x.system.localeCompare(y.system))[0];
 if(presence)usable=null;
 const elapsed=presence?.seconds??base,travelled=d/(usable?.compression??1);
 // A burst of supernatural acceleration taxes the moving body. Ordinary
 // steps, paid spatial compression and a passenger's seat are not sprints.
 const burst=body.system&&body.system!=='godhood'&&steepEmbodiedLaw(s,a,body.system)?Math.max(0,travelled/elapsed-3):0;
 const effort=travelled/4+burst*Math.sqrt(body.force)/4;
 const staminaCost=Math.max(c.routeEffort??1,Math.ceil(effort*(100-(presence?.efficiency??0))/100));
 if(!Number.isSafeInteger(staminaCost))return {reason:'overflow'};
 return {kind:'reposition',from:{...c.from},to:{...c.to},distance:d,seconds:elapsed,staminaCost,...(presence?{manifestationMotion:presence}:{}),...(usable?{reinforcement:usable}: {})};
}
export function applyReposition(s,q,p,success){
 if(!success)return {kind:'reposition',moved:false};
 const a=s.actors[q.actorId],threshold=!p.spatialExchange?interceptRunicThreshold(s,q.actorId,p.from,p.to):null,to=threshold&&!threshold.passThrough?threshold.point:p.to;a.combatCoordinates={location:a.location,...to};
 delete a.combatGuard;clearGroupMovement(s,q.actorId);
 const projectionLoss=reconcileProjectionDisplacement(s,q.actorId,p.from);
 const m=p.mount;
 if(m){
  const b=s.actors[m.beast],from=position(s,m.beast);b.mana-=m.cost;if(m.staminaCost)b.living.health.stamina-=m.staminaCost;
  b.combatCoordinates={location:b.location,...to};delete b.combatGuard;clearGroupMovement(s,m.beast);
  projectionLoss.push(...reconcileProjectionDisplacement(s,m.beast,from));
 }
 return {kind:'reposition',targetId:q.targetId,moved:true,from:p.from,to:{...to},distance:threshold&&!threshold.passThrough?distance(p.from,to):p.distance,arrivedAt:s.time,...(projectionLoss.length?{projectionLoss}:{}),...(threshold?{threshold:{...threshold,intended:{...p.to}}}:{}),...(p.spatialExchange?{spatialExchange:p.spatialExchange}:{}),...(p.manifestationMotion?{manifestationMotion:p.manifestationMotion}:{}),...(p.reinforcement?{reinforcement:p.reinforcement}:{}),...(m?{mount:{beast:m.beast,agreement:m.agreement,permission:m.permission,manaDelta:-m.cost,...(m.staminaCost?{staminaDelta:-m.staminaCost}:{})}}:{})};
}
// A short paid physical hold is a combat condition, not a new ownership
// or imprisonment system. The held actor owns the optional receipt record.
const CONTROL_WINDOW=12,PIN_WINDOW=20,CAPTURE_WINDOW=30,SURRENDER_WINDOW=15,BIND_WINDOW=18,BIND_REACH=10;
const controlModes=['feint','grapple','escape','release','disarm','maintain','pin','capture','surrender','spare','sever-guard','devour-vital','bind-intent','displace-intent'];
const phaseWindow=phase=>phase==='bound'?BIND_WINDOW:phase==='captured'?CAPTURE_WINDOW:phase==='pinned'?PIN_WINDOW:CONTROL_WINDOW;
const holderModes=['maintain','pin','capture'];
// Displacement follows a real locally known corridor; never fabricate a
// destination, move across an unknown wall, or reuse a native-only route.
function displacementRoute(s,a,route,location){
 if(typeof route!=='string'||route.startsWith('composed-combat-'))return null;
 const t=s.targets[route],c=t?.combat;
 return t&&!t.secret&&t.location===location&&t.context?.actorId===a&&c?.kind==='reposition'&&c.repeatable===true&&!c.reinforcement&&coordinate(c.from)&&coordinate(c.to)&&!samePoint(c.from,c.to)&&!t.context.successFacts.length&&Object.keys(t).every(k=>['location','progress','context','combat'].includes(k))?c:null;
}
export function displacementPath(s,a,b,route,direction){
 const actor=s.actors[a],c=displacementRoute(s,a,route,actor.location),x=position(s,a),y=position(s,b);
 if(!c||!x||!y||s.actors[b]?.location!==actor.location||!s.targets[route].context.requiresKnowledge.every(k=>actor.knowledge.includes(k))||!['push','pull'].includes(direction))return null;
 const dx=c.to.x-c.from.x,dy=c.to.y-c.from.y,px=y.x-c.from.x,py=y.y-c.from.y,dot=px*dx+py*dy;
 const length=distance(y,c.to),before=distance(x,y),after=distance(x,c.to);
 if(px*dy!==py*dx||dot<0||dot>=dx*dx+dy*dy||length>6||before>12||(direction==='push'?after<=before:after>=before))return null;
 // The segment must not carry the victim through the caster or another
 // occupied endpoint. A new corridor or obstacle is authored by the GM.
 const vx=c.to.x-y.x,vy=c.to.y-y.y,cx=x.x-y.x,cy=x.y-y.y,along=cx*vx+cy*vy;
 if(cx*vy===cy*vx&&along>0&&along<=vx*vx+vy*vy)return null;
 if(Object.entries(s.actors).some(([id,z])=>id!==b&&z.location===s.actors[a].location&&live(s,id)&&position(s,id)&&samePoint(position(s,id),c.to)))return null;
 return {from:{x:y.x,y:y.y},to:{...c.to},distance:length,direction};
}
export function controlProfile(mode){
 if(mode==='feint')return {seconds:2,cost:2,requires:['grip','movement']};
 if(['release','surrender','spare'].includes(mode))return {seconds:1,cost:0,requires:[]};
 return {seconds:mode==='escape'?3:5,cost:1,requires:mode==='escape'?['movement']:['grip','movement']};
}
export function activeSurrender(s,a){
 const x=s.actors[a]?.combatSurrender;
 return x&&x.until>s.time&&live(s,a)&&live(s,x.recipient)&&s.actors[a].location===s.actors[x.recipient].location?x:null;
}
// A surrender addressed to this actor is an observable live offer, not
// acceptance or access to the surrendering actor's private record.
export function surrenderOffers(s,a){
 const offers=[];
 for(const id of calendarControl(s)??Object.keys(s.actors))if(s.actors[id].combatSurrender?.recipient===a){
  const offer=activeSurrender(s,id);if(offer)offers.push({opponent:id,until:offer.until});
 }
 return offers;
}
const blockedGrip=x=>x.living.health.injuries.some(i=>i.blocks?.some(k=>['grip','movement'].includes(k)));
function activeHold(s,victim){
 const x=s.actors[victim]?.combatHold,h=x&&s.actors[x.holder],v=s.actors[victim];
 if(!x||x.until<=s.time||!live(s,victim)||!live(s,x.holder)||h.location!==v.location||blockedGrip(h))return null;
 const a=position(s,victim),b=position(s,x.holder);
 if(!a||!b||distance(a,b)>(x.phase==='bound'?BIND_REACH:2))return null;
 if(x.phase==='bound'){const t=s.targets[x.targetId],expression=bladeDeployment(s,s.martial?.[x.holder],t?.martialUse?.technique);if(!t?.martialUse||!expression||expression.location!==h.location||expression.until<x.until||combatNativeFunctionBlocked(s,x.holder,t))return null;}
 return {...x,victim,...(x.phase==='captured'&&s.history[x.receipt]?.result?.combat?.acceptedSurrender?{acceptedSurrender:true}:{})};
}
// Index possible victims in actor order for this single read. Expiry,
// grip, geometry and surrender are still tested on the current actors.
function heldCandidates(s,a){
 const active=calendarControl(s);
 if(active)return active.map(id=>[id,s.actors[id]]);
 const groups=readGroups(s);
 if(!groups)return Object.entries(s.actors);
 let byHolder=groups.get('heldBy');
 if(!byHolder){
  byHolder=new Map();
  for(const entry of Object.entries(s.actors)){
   const holder=entry[1].combatHold?.holder;
   if(holder===undefined)continue;
   if(!byHolder.has(holder))byHolder.set(holder,[]);
   byHolder.get(holder).push(entry);
  }
  groups.set('heldBy',byHolder);
 }
 return byHolder.get(a)??[];
}
export function activeControl(s,a){
 const held=activeHold(s,a);if(held)return {...held,role:'held'};
 for(const [id,x] of heldCandidates(s,a))if(x.combatHold?.holder===a){const hold=activeHold(s,id);if(hold)return {...hold,role:'holder'};}
 return null;
}
export function reconcileControl(s){
 for(const id of calendarControl(s)??Object.keys(s.actors)){
  const a=s.actors[id];
  if(a.combatReinforcement&&!activeReinforcement(s,id))delete a.combatReinforcement;
  if(a.combatHold&&!activeHold(s,id))delete a.combatHold;
  if(a.combatSurrender&&!activeSurrender(s,id))delete a.combatSurrender;
 }
}
function validateControl(s,a){
 const actor=s.actors[a],x=actor.combatHold;
 if(own(actor,'combatHold')){
  const t=s.targets[x?.targetId],r=s.history?.[x?.receipt]?.result,c=r?.combat,phase=x?.phase??'grappled';
  if(!only(x,['holder','targetId','receipt','revision','until','phase'])||!['grappled','pinned','captured','bound'].includes(phase)||!actor.living||!own(s.actors,x.holder)||x.holder===a||t?.combat?.kind!=='control'||!['grapple','bind-intent',...holderModes].includes(t.combat.mode)||(phase==='bound')!==(t.combat.mode==='bind-intent')||t.combat.opponent!==a||t.context.actorId!==x.holder||!completedCombat(t,true)||!int(x.revision,1,s.revision)||!int(x.until,1)||x.until-s.time>phaseWindow(phase)||r?.revision!==x.revision||r.status!=='committed'||!r.success||c?.kind!=='control'||c.mode!==t.combat.mode||c.established!==true||c.actorId!==x.holder||c.opponent!==a||c.until!==x.until||c.targetId!==x.targetId||(c.phase??'grappled')!==phase)throw Error('invalid combat hold evidence');
 }
 if(own(actor,'combatSurrender')){
  const x=actor.combatSurrender,t=s.targets[x?.targetId],r=s.history?.[x?.receipt]?.result,c=r?.combat;
  if(!only(x,['recipient','targetId','receipt','revision','until'])||!actor.living||!own(s.actors,x.recipient)||x.recipient===a||t?.combat?.kind!=='control'||t.combat.mode!=='surrender'||t.context.actorId!==a||t.combat.opponent!==x.recipient||!completedCombat(t,true)||!int(x.revision,1,s.revision)||!int(x.until,1)||x.until-s.time>SURRENDER_WINDOW||r?.revision!==x.revision||r.status!=='committed'||!r.success||c?.kind!=='control'||c.mode!=='surrender'||c.established!==true||c.actorId!==a||c.opponent!==x.recipient||c.targetId!==x.targetId||c.until!==x.until)throw Error('invalid surrender evidence');
 }
}
// A feint threatens a credible attack. No contact, guard consumption,
// spell release or automatic reaction occurs on the false movement.
function prepareFeint(s,q,t,seconds){
 const a=q.actorId,c=t.combat,b=c.opponent,y=s.actors[b],h=s.actors[a].living.health;
 const bad={reason:'combat-feint-unavailable'};
 if(!s.embodiedAscension||!live(s,b)||y.location!==t.location||unpersonified(y)||
    activeControl(s,a)||activeControl(s,b)||activeSurrender(s,a)||activeSurrender(s,b)||
    h.injuries.some(i=>i.blocks?.includes('reflexes'))||!Number.isSafeInteger(s.time+seconds+3))return bad;
 const approach=contact(s,a,b,{damageKind:'kinetic'},seconds);
 if(approach?.reason)return approach;
 const weapon=c.carrier==='weapon'?weaponDelivery(s,a,{combat:{weapon:true,damage:1,damageKind:'kinetic'}},null,seconds):null;
 if(weapon?.reason)return weapon;
 const skill=contactSkill(s,t,weapon?.item),fighting=contactTraining(s,q,skill);
 if(!fighting||h.injuries.some(i=>i.blocks?.includes(skill)))return bad;
 const read=trainingEvidence(s,b,'observation');
 const awareness=Math.min(8,Math.max(read.specialty??0,read.mastery??0)+read.practice);
 const dc=Math.max(1,10+Math.floor((y.attribute-10)/2)+y.proficiency+Math.max(awareness,defenceTraining(s,b,'footwork')));
 if(!int(dc,1))return {reason:'overflow'};
 return {kind:'control',opponent:b,mode:'feint',dc,fighting,tempo:{tempo:'quick',recovery:3},
  feint:{carrier:c.carrier,...(weapon?{item:weapon.item}:{}),...(approach?{distance:approach.distance}:{})}};
}
function prepareControl(s,q,t,seconds){
 const a=q.actorId,c=t.combat,b=c.opponent,x=s.actors[a],y=s.actors[b],hold=activeControl(s,a),other=activeControl(s,b);
 const boundPair=hold?.phase==='bound'&&(hold.role==='holder'?hold.victim===b:hold.holder===b);
 const reach=c.mode==='displace-intent'?12:c.mode==='sever-guard'?15:c.mode==='devour-vital'?8:c.mode==='bind-intent'||boundPair&&['escape','release','surrender','spare'].includes(c.mode)?BIND_REACH:2;
 if(!live(s,b)||x.location!==y.location||!position(s,a)||!position(s,b)||distance(position(s,a),position(s,b))>reach||!Object.hasOwn(x.living.health,'stamina')||unpersonified(x)||unpersonified(y))return {reason:'combat-control-capability'};
 const owns=hold?.role==='holder'&&hold.victim===b,held=hold?.role==='held'&&hold.holder===b,phase=hold?.phase??'grappled';
 const base={kind:'control',mode:c.mode,opponent:b};
 if(c.mode==='sever-guard'){
  if(hold||other)return {reason:'combat-already-held'};
  const g=activeCombatGuard(s,b,seconds);if(!g||g.until<=s.time+seconds||g.counter&&g.counter.against!=='kinetic')return {reason:'concept-guard-unavailable'};
  const force=embodiedCapability(s,a,null,seconds).force,opposition=embodiedCapability(s,b,null,seconds).force+(activeReinforcement(s,b,seconds)?.addedForce??0);
  if(opposition>force*4)return {reason:'combat-control-force'};
  const dc=Math.max(1,14+Math.floor((y.attribute-10)/2)+y.proficiency+Math.round(4*Math.log2(opposition/force))+(g.mode==='counter'?4:g.mode==='evade'?2:0));
  if(!Number.isSafeInteger(dc))return {reason:'overflow'};
  return {...base,dc,guardTarget:g.targetId,guardRevision:g.revision,bodilyForce:Math.min(force,opposition)};
 }
 if(c.mode==='devour-vital'){
  if(hold||other)return {reason:'combat-already-held'};
  const force=embodiedCapability(s,a,null,seconds).force,opposition=embodiedCapability(s,b,null,seconds).force+(activeReinforcement(s,b,seconds)?.addedForce??0),g=activeCombatGuard(s,b,seconds);
  if(opposition>force*4)return {reason:'combat-control-force'};
  // A prepared kinetic interception contests the arriving intent blade, not the hidden reserve.
  const dc=Math.max(1,16+Math.floor((y.attribute-10)/2)+y.proficiency+Math.round(4*Math.log2(opposition/force))+(g?.mode==='counter'?6:g?.mode==='evade'?4:g?.mode==='brace'?2:0));
  if(!Number.isSafeInteger(dc))return {reason:'overflow'};
  return {...base,dc,bodilyForce:Math.min(force,opposition)};
 }
 if(c.mode==='displace-intent'){
  if(hold||other)return {reason:'combat-already-held'};
  const displacement=displacementPath(s,a,b,c.route,c.direction);if(!displacement)return {reason:'concept-displacement-route'};
  const force=embodiedCapability(s,a,null,seconds).force,opposition=embodiedCapability(s,b,null,seconds).force+(activeReinforcement(s,b,seconds)?.addedForce??0),g=activeCombatGuard(s,b,seconds);
  if(opposition>force*4)return {reason:'combat-control-force'};
  const dc=Math.max(1,16+Math.floor((y.attribute-10)/2)+y.proficiency+Math.round(4*Math.log2(opposition/force))+(g?.mode==='counter'?6:g?.mode==='evade'?3:g?.mode==='brace'?4:0)+Math.ceil(displacement.distance/2));
  if(!Number.isSafeInteger(dc))return {reason:'overflow'};
  return {...base,dc,displacement,route:c.route,bodilyForce:Math.min(force,opposition)};
 }
 if(c.mode==='bind-intent'){
  if(hold||other)return {reason:'combat-already-held'};
  const expression=bladeDeployment(s,s.martial?.[a],t.martialUse?.technique);if(!expression||expression.location!==s.actors[a].location||expression.until-s.time<seconds+BIND_WINDOW)return {reason:'personal-blades-inactive'};
  const force=embodiedCapability(s,a,null,seconds).force,opposition=embodiedCapability(s,b,null,seconds).force+(activeReinforcement(s,b,seconds)?.addedForce??0),g=activeCombatGuard(s,b,seconds);
  if(opposition>force*4)return {reason:'combat-control-force'};
  const dc=Math.max(1,15+Math.floor((y.attribute-10)/2)+y.proficiency+Math.round(4*Math.log2(opposition/force))+(g?.mode==='counter'?6:g?.mode==='evade'?4:g?.mode==='brace'?2:0));
  if(!Number.isSafeInteger(dc)||!Number.isSafeInteger(s.time+seconds+BIND_WINDOW))return {reason:'overflow'};
  return {...base,dc,phase:'bound',until:s.time+seconds+BIND_WINDOW,bodilyForce:Math.min(force,opposition)};
 }
 // Granting quarter answers a particular live offer. It does not establish
 // custody, transfer a weapon or consume a different person's restraint.
 if(c.mode==='spare'){
  const offer=activeSurrender(s,b);
  if(offer?.recipient!==a||offer.until<s.time+seconds||((hold||other)&&!owns))return {reason:'combat-surrender-unavailable'};
  return {...base,dc:0,acceptedSurrender:true};
 }
 if(boundPair&&!['escape','release','surrender'].includes(c.mode))return {reason:'combat-control-stage'};
 if(c.mode==='release')return owns?{...base,dc:0}:{reason:'combat-hold-unavailable'};
 if(c.mode==='surrender'){
  if(hold&&!held||other&&!owns&&!held||activeSurrender(s,a))return {reason:'combat-surrender-unavailable'};
  if(s.time>Number.MAX_SAFE_INTEGER-seconds-SURRENDER_WINDOW)return {reason:'overflow'};
  return {...base,dc:0,until:s.time+seconds+SURRENDER_WINDOW};
 }
 const submission=activeSurrender(s,b),accepted=c.mode==='capture'&&submission?.recipient===a&&submission.until>=s.time+seconds;
 if(c.mode==='escape'&&!held||holderModes.includes(c.mode)&&!owns&&!(accepted&&!hold&&!other))return {reason:'combat-hold-unavailable'};
 if(c.mode==='pin'&&phase!=='grappled'||c.mode==='capture'&&!accepted&&phase!=='pinned')return {reason:'combat-control-stage'};
 if((held&&c.mode==='escape'||owns&&['maintain','pin','capture','disarm'].includes(c.mode))&&hold.until<=s.time+seconds)return {reason:'combat-hold-expiring'};
 if(c.mode==='grapple'&&(hold||other))return {reason:'combat-already-held'};
 if(c.mode==='disarm'&&(hold&&!owns||other&&!(other.role==='held'&&other.holder===a)))return {reason:'combat-already-held'};
 const nextPhase=c.mode==='grapple'?'grappled':c.mode==='pin'?'pinned':c.mode==='capture'?'captured':c.mode==='maintain'?phase:null;
 if(nextPhase&&s.time>Number.MAX_SAFE_INTEGER-seconds-phaseWindow(nextPhase))return {reason:'overflow'};
 const weapon=c.mode==='disarm'?s.goods?.equipment?.[b]?.weapon:null;
 if(c.mode==='disarm'&&!weapon)return {reason:'equipment-unavailable'};
 // Existing prepaid bodily reinforcement contributes to a contest only
 // if it remains active through this contact. No reserve is spent twice.
 const controlForce=id=>embodiedCapability(s,id,null,seconds).force+(activeReinforcement(s,id,seconds)?.addedForce??0);
 const ownForce=controlForce(a),opposingForce=controlForce(b);
 if(!accepted&&opposingForce>ownForce*4&&!(held&&phase==='bound'&&c.mode==='escape'))return {reason:'combat-control-force'};
 const adjustment=Math.round(4*Math.log2(opposingForce/ownForce)),guard=activeCombatGuard(s,b,seconds);
 const escapePressure=c.mode==='escape'?(phase==='captured'?6:phase==='bound'?4:phase==='pinned'?3:0):0;
 const dc=accepted?0:Math.max(1,10+Math.floor((y.attribute-10)/2)+y.proficiency+adjustment+(guard?.mode==='evade'?4:guard?.mode==='brace'?2:0)+escapePressure+(c.mode==='pin'?2:0)-(c.mode==='disarm'&&owns?5:0));
 if(!Number.isSafeInteger(dc))return {reason:'overflow'};
 // Physical control works against actual opposing force, not the holder's
 // maximum theoretical output. An overwhelming practitioner need not exert
 // full strength to restrain a mortal; an opposed peer contest is costly.
 // Use the existing physical exertion curve, including prepaid reinforcement.
 const bodilyForce=s.embodiedAscension===true&&!accepted?Math.min(ownForce,opposingForce):1;
 return {...base,dc,...(bodilyForce>1?{bodilyForce}:{}),...(weapon?{weaponItem:weapon}:{}),...(nextPhase?{phase:nextPhase,until:s.time+seconds+phaseWindow(nextPhase)}:{}),...(accepted?{acceptedSurrender:true}:{})};
}
export function applyControl(s,q,p,success){
 const a=q.actorId,b=p.opponent,base={kind:'control',mode:p.mode,actorId:a,opponent:b,targetId:q.targetId,established:success,...(p.bodilyForce?{bodilyForce:p.bodilyForce}:{})};
 if(p.feint)return {...base,feint:{...p.feint}};
 if(!success)return base;
 if(p.mode==='sever-guard'){
  const g=activeCombatGuard(s,b);if(!g||g.targetId!==p.guardTarget||g.revision!==p.guardRevision)return {...base,established:false};
  delete s.actors[b].combatGuard;return {...base,severedGuard:g.mode};
 }
 if(p.mode==='devour-vital')return base;
 if(p.mode==='displace-intent'){
  const path=displacementPath(s,a,b,p.route,p.displacement.direction);if(!path||!samePoint(path.from,p.displacement.from)||!samePoint(path.to,p.displacement.to)||activeControl(s,a)||activeControl(s,b))return {...base,established:false};
  // A concept pushes a body along a real corridor; it is not a spatial
   // exchange. Resolve the victim's actual traversed path through the
   // same prepaid threshold owner as ordinary movement.
   const victim=s.actors[b],threshold=interceptRunicThreshold(s,b,path.from,path.to),to=threshold&&!threshold.passThrough?threshold.point:path.to;
   const traversed={...path,to:{...to},distance:distance(path.from,to)};
   victim.combatCoordinates={location:victim.location,...to};delete victim.combatGuard;clearGroupMovement(s,b);
   const projectionLoss=reconcileProjectionDisplacement(s,b,path.from);
   return {...base,displacement:traversed,...(threshold?{threshold:{...threshold,intended:{...path.to}}}:{}),...(projectionLoss.length?{projectionLoss}:{})};
 }
 if(p.mode==='surrender'){
  s.actors[a].combatSurrender={recipient:b,targetId:q.targetId,receipt:q.requestId,revision:s.revision,until:p.until};
  // Voluntary lowering of one's own weapon. No obligation on the recipient.
  const slots=s.goods?.equipment?.[a];if(slots){delete slots.weapon;if(!Object.keys(slots).length)delete s.goods.equipment[a];}
  delete s.actors[a].combatGuard;clearGroupMovement(s,a);
  return {...base,until:p.until};
 }
 if(p.phase){
  s.actors[b].combatHold={holder:a,targetId:q.targetId,receipt:q.requestId,revision:s.revision,until:p.until,...(p.phase==='grappled'?{}:{phase:p.phase})};
  if(p.acceptedSurrender)delete s.actors[b].combatSurrender;
  for(const id of [a,b]){delete s.actors[id].combatGuard;clearGroupMovement(s,id);}
  return {...base,until:p.until,phase:p.phase,...(p.acceptedSurrender?{acceptedSurrender:true}:{})};
 }
 if(p.mode==='spare'){
  delete s.actors[b].combatSurrender;
  delete s.actors[b].combatHold;
  return {...base,acceptedSurrender:true};
 }
 if(p.mode==='escape'||p.mode==='release'){const victim=p.mode==='escape'?a:b;delete s.actors[victim].combatHold;delete s.actors[victim].combatSurrender;return base;}
 const slots=s.goods.equipment[b];delete slots.weapon;if(!Object.keys(slots).length)delete s.goods.equipment[b];
 return {...base,disarmed:p.weaponItem};
}
function naturalBrace(s,t){
 return !!(s.embodiedAscension&&t.beastUtility&&t.combat.mode==='brace'&&t.context.seconds>=4&&t.context.cost>=5&&
  Number.isSafeInteger(s.actors[t.context.actorId]?.living?.health.stamina));
}
export function validateCombat(s){
 for(const [id,t] of targetEntries(s)){if(!own(t,'combat'))continue;const c=t.combat,a=t.context?.actorId;
  if(!rec(c)||!t.context||!s.actors[a]?.living||!only(t,[...basic,...native,...(c.kind==='battlefield'?['affiliation']:[])])||native.filter(k=>own(t,k)).length>1||!validCombatRoutine(s,t)||!validInvestment(s,t))throw Error('invalid combat target');
  if((own(c,'imbue')||own(c,'boundWeapon'))&&!validImbuement(s,t))throw Error('invalid imbued contact');
  if(t.covenantUse&&c.imbue||/^covenant-combat-i[0-9a-f]{32}-[0-9]+$/.test(id)){
   const revision=Number(id.slice(id.lastIndexOf('-')+1));
   if(!t.covenantUse||!c.imbue||!int(revision,0)||id!==covenantContactId(t,revision))throw Error('invalid covenant contact binding');
  }
  if(!validLink(t))throw Error('invalid combat combination');
  if(own(c,'style')&&!validStyleTarget(s,t))throw Error('invalid fighting style target');
  if(c.kind==='control'){
   if(!only(c,['kind','mode','opponent','requires','repeatable','style',...(c.mode==='feint'?['carrier']:[]),...(c.mode==='displace-intent'?['route','direction']:[])])||c.mode==='displace-intent'&&(!displacementRoute(s,a,c.route,t.location)||!['push','pull'].includes(c.direction)||!s.targets[c.route].context.requiresKnowledge.every(k=>t.context.requiresKnowledge.includes(k)))||c.mode==='feint'&&!['weapon','unarmed'].includes(c.carrier)||!controlModes.includes(c.mode)||a===c.opponent||!s.actors[c.opponent]?.living||(['sever-guard','devour-vital','bind-intent','displace-intent'].includes(c.mode)?!(native.filter(k=>own(t,k)).length===1&&t.martialUse?.application==='intent'&&s.martialTechniques?.[t.martialUse.technique]?.personalBlade===a&&bladeConceptAllows(s,s.martialTechniques[t.martialUse.technique],c.mode==='sever-guard'?'sever':c.mode==='bind-intent'?'binding':c.mode==='displace-intent'?'displacement':'hunger')):native.some(k=>own(t,k)))||c.repeatable!==true||t.context.successFacts.length||t.context.dc!==1||t.context.cost!==controlProfile(c.mode).cost||t.context.seconds!==controlProfile(c.mode).seconds||JSON.stringify(c.requires??[])!==JSON.stringify(controlProfile(c.mode).requires))throw Error('invalid combat control');
   validatePhysical({physical:{requires:c.requires}});continue;
  }
  if(['team','position'].includes(c.kind)){
   const veiled=c.kind==='position'&&c.mode==='soul-veiled';
   if((veiled?!t.soulAccess||native.filter(k=>own(t,k)).length!==1:native.some(k=>own(t,k)))||!groupDefinition(s,t)||!int(t.context.cost,veiled?0:1)||!int(t.context.seconds,veiled?2:1,WINDOW)||t.context.successFacts.length)throw Error('invalid combat group action');
   validatePhysical({physical:{requires:c.requires}});continue;
  }
  if(c.kind==='track'){
   if(!trackingDefinition(s,t)||native.filter(k=>own(t,k)).length!==1)throw Error('invalid native tracking action');continue;
  }
  if(c.kind==='reinforce'){
   if(!only(c,['kind','reinforcement','requires','repeatable','allocation','replace'])||own(c,'replace')&&(c.replace!==true||!c.allocation)||t.runicUse&&c.allocation?.focus!=='defense'||own(c,'allocation')&&!validAllocation(c.allocation)||!reinforcementDefinition(t)||c.repeatable!==true||t.context.successFacts.length||(t.martialUse?(t.context.seconds!==2||!int(t.context.cost,0,1)):(!c.allocation||!int(t.context.seconds,2)||!int(t.context.cost,t.arcaneUse||t.soulAccess||t.runicUse||t.transmutationUse?0:1)||(t.arcaneUse||t.runicUse)&&t.context.cost!==0))||t.context.dc!==1||JSON.stringify(c.requires)!==JSON.stringify(['movement','reinforcement']))throw Error('invalid sustained reinforcement target');
   continue;
  }
  if(c.kind==='reposition'){
   if(!only(c,['kind','from','to','requires','repeatable','reinforcement','routeEffort'])||own(c,'routeEffort')&&(!c.reinforcement||!int(c.routeEffort,2))||!coordinate(c.from)||!coordinate(c.to)||samePoint(c.from,c.to)||(own(t.dimensionalUse,'returnMark')?own(c,'reinforcement')||native.filter(k=>own(t,k)).length!==1:own(c,'reinforcement')?!reinforcementDefinition(t):native.some(k=>own(t,k)))||!int(t.context.cost,c.reinforcement?0:1)||t.context.dc!==1||t.context.successFacts.length)throw Error('invalid combat reposition');
   validatePhysical({physical:{requires:c.requires}});continue;
  }
  if(c.kind==='recover'){
   if(!only(c,['kind','repeatable'])||native.some(k=>own(t,k))||t.context.cost!==0||!int(t.context.seconds,1,10)||t.context.dc!==1||t.context.successFacts.length)throw Error('invalid combat recovery action');continue;
  }
  if(c.kind==='guard'){
   if(!modes.includes(c.mode)||t.context.seconds>WINDOW)throw Error('invalid combat guard');
   if(c.mode==='counter'){
    if(!only(c,['kind','mode','requires','against','scaling','repeatable','investment','embodiedWard','redirect','replace'])||own(c,'replace')&&(c.replace!==true||c.scaling!=='native')||own(c,'redirect')&&(c.redirect!==true||c.against!=='kinetic'||c.scaling!=='native'||own(c,'investment')||own(c,'embodiedWard')||t.martialUse?.application!=='projection'||s.martialTechniques?.[t.martialUse.technique]?.personalBlade!==a||!bladeConceptAllows(s,s.martialTechniques[t.martialUse.technique],'redirection'))||own(c,'embodiedWard')&&(c.embodiedWard!==true||c.scaling!=='native'||!['martial','runic','mysticism','godhood'].includes(counterDefinition(t)?.system)||own(c,'investment'))||!counterDefinition(t)||!int(t.context.cost)||c.scaling==='patronage'&&native.some(k=>own(t,k)))throw Error('invalid combat counter');
   }else if(!only(c,['kind','mode','requires','repeatable','style','hold'])||
     own(c,'hold')&&(c.hold!==true||c.mode!=='brace'||!c.repeatable||c.style||t.beastUtility||!c.requires?.includes('movement')||
      t.context.cost!==10||t.context.seconds!==4||!s.embodiedAscension)||native.some(k=>own(t,k))||!int(t.context.cost,1))throw Error('invalid combat guard');
   validatePhysical({physical:{requires:c.requires}});continue;
  }
  if(c.kind==='battlefield'){
   if(!validBattlefield(s,t)||c.scaling==='patronage'&&native.some(k=>own(t,k)))throw Error('invalid native battlefield application');
   validatePhysical({physical:{requires:c.requires}});continue;
  }
  if(c.kind==='area'){
   if(!only(c,['kind','opponents','damage','damageKind','fatal','injury','requires','scaling','tempo','repeatable','investment','reach','outputCap'])||own(c,'outputCap')&&(!Array.isArray(c.opponents)||!int(c.outputCap,c.opponents.length)||c.fatal||c.injury||t.martialUse?.scope||!['martial','arcane','soul','runic','dimensional','transmutation','covenant','mysticism'].includes(offensiveSystem(t)))||own(c,'reach')&&!int(c.reach,1,2000000)||!Array.isArray(c.opponents)||c.opponents.length<2||c.opponents.length>12||new Set(c.opponents).size!==c.opponents.length||c.opponents.some(b=>typeof b!=='string'||b===a||!own(s.actors,b)||!s.actors[b].living||c.fatal===true&&!own(s.lifecycles,b))||!int(c.damage,c.opponents.length)||!['kinetic','magical','spiritual'].includes(c.damageKind)||c.scaling!=='native'||!offensiveSystem(t)||!['committed','heavy'].includes(c.tempo)||t.context.seconds<tempoProfile(c.tempo).seconds)throw Error('invalid combat area');
   validatePhysical({physical:{requires:c.requires,onSuccess:effect(c)}});continue;
  }
  if(c.kind!=='strike'||!only(c,['kind','opponent','damage','damageKind','fatal','injury','requires','scaling','tempo','repeatable','investment','weapon','weaponPower','naturalForm','hunterKit','reach','forceCap','reinforcement','outputCap','style','imbue','boundWeapon','combination','followUp'])||own(c,'outputCap')&&(!int(c.outputCap,1)||c.scaling!=='native'||!['martial','arcane','soul','runic','dimensional','transmutation','covenant','mysticism'].includes(offensiveSystem(t))||c.weapon||c.fatal||c.injury||c.reinforcement||t.martialUse?.scope)||own(c,'reinforcement')&&!reinforcementDefinition(t)||own(c,'forceCap')&&(!int(c.forceCap,1)||c.damageKind!=='kinetic'||c.scaling||c.weapon||c.naturalForm||c.hunterKit||native.some(k=>own(t,k))||c.fatal||c.injury)||own(c,'reach')&&!int(c.reach,1,2000000)||own(c,'weapon')&&c.weapon!==true||own(c,'weaponPower')&&(c.weaponPower!==true||c.weapon!==true)||c.opponent===a||!own(s.actors,c.opponent)||!s.actors[c.opponent].living||!int(c.damage,1)||!['kinetic','magical','spiritual'].includes(c.damageKind)||c.fatal===true&&!own(s.lifecycles,c.opponent))throw Error('invalid combat strike');
  validateHunterCounter(s,t);
  if(own(c,'scaling')&&(!['native','patronage'].includes(c.scaling)||!offensiveSystem(t)||c.scaling==='patronage'&&native.some(k=>own(t,k)))||['covenantUse','mysticismUse','godhoodUse'].some(k=>own(t,k))&&c.scaling!=='native'&&!reinforcementDefinition(t)&&t.covenantUse?.mode!=='spirit-form')throw Error('invalid native combat scaling');
  if(own(c,'tempo')&&(!tempoProfile(c.tempo)||t.context.seconds<tempoProfile(c.tempo).seconds))throw Error('invalid combat tempo');
  validatePhysical({physical:{requires:c.requires,onSuccess:effect(c)}});
 }
 for(const [a,actor] of Object.entries(s.actors)){
  if(own(actor,'combatCoordinates')){const p=actor.combatCoordinates;if(!actor.living||!only(p,['location','x','y'])||p.location!==actor.location||!coordinate({x:p.x,y:p.y}))throw Error('invalid combat coordinates');}
  validateReinforcement(s,a);validateControl(s,a);validateRecovery(s,a);validateGroupState(s,a);if(!own(actor,'combatGuard'))continue;const g=actor.combatGuard,t=s.targets[g?.targetId];
  if(!only(g,['targetId','mode','until','revision','interceptions',...(g?.mode==='counter'?['counter','receipt','reserve']:recurringCombat(t)||t?.context?.manifestation?.fusion?['receipt']:[])])||!actor.living||t?.combat?.kind!=='guard'||t.context.actorId!==a||!completedCombat(t,true)||g.mode!==t.combat.mode||!int(g.revision,1,s.revision)||!int(g.until,1)||g.until-s.time>guardWindow(s,t,own(g,'reserve')&&!g.interceptions))throw Error('invalid combat guard state');
  if(own(g,'interceptions')&&!int(g.interceptions,1,4))throw Error('invalid guard interceptions');
  const arrival=t.context.manifestation?.fusion;
  if(g.mode!=='counter'&&(recurringCombat(t)||arrival)){
   const r=s.history?.[g.receipt]?.result,x=arrival?r?.combat?.guard:r?.combat;
   if(t.combat.hold||own(g,'interceptions')||own(x??{},'interceptions')){
    const natural=naturalBrace(s,t)&&r?.evolvedAbility?.form===t.beastUtility.key&&r.evolvedAbility.actor===a;
    if(!(t.combat.hold||natural)||x?.interceptions!==2||!int(g.interceptions,1,2)||!Number.isSafeInteger(r.staminaDelta)||
       r.staminaDelta> -t.context.cost)throw Error('invalid held brace');
   }
   if(arrival&&(r?.fusion?.parts?.[1]?.targetId!==g.targetId||r.combat?.arrivedAt+guardWindow(s,t)!==g.until))throw Error('invalid guard on arrival');
   if(typeof g.receipt!=='string'||r?.revision!==g.revision||r?.status!=='committed'||r?.success!==true||x?.kind!=='guard'||x.established!==true||x.actorId!==a||x.targetId!==g.targetId||x.mode!==g.mode||x.until!==g.until)throw Error('invalid recurring combat guard evidence');
  }
  if(g.mode!=='counter'&&own(g,'interceptions')&&!recurringCombat(t))throw Error('invalid held brace');
  if(g.mode==='counter'){
   const r=typeof g.receipt==='string'&&s.history?.[g.receipt]?.result,x=r?.combat;
   if(!validCounter(t,g.counter)||r?.revision!==g.revision||r?.success!==true||x?.kind!=='guard'||x.established!==true||x.actorId!==a||x.targetId!==g.targetId||x.mode!=='counter'||x.until!==g.until||!validCounter(t,x.counter)||x.counter.capacity!==g.counter.capacity||x.counter.reinforced!==g.counter.reinforced||own(g,'reserve')!==own(x,'reserve')||own(g,'reserve')&&(x.reserve!==x.counter.capacity||!int(g.reserve,1,x.reserve)))throw Error('invalid combat counter evidence');
   if(own(g,'interceptions')||own(x,'interceptions')){
    const streams=counterStreams(s,t,g.counter);
    if(!streams||x.interceptions!==streams||!int(g.interceptions,1,streams)||!own(g,'reserve')||
       (g.interceptions===streams)!==(g.reserve===x.reserve)||x.reserve-g.reserve<streams-g.interceptions)
     throw Error('invalid combat counter streams');
   }else if(own(g,'reserve')&&g.counter.system!=='runic')throw Error('invalid combat counter evidence');
  }
 }
}
function effect(c){return {damage:c.damage,damageKind:c.damageKind,...(own(c,'fatal')?{fatal:c.fatal}:{}),...(own(c,'injury')?{injury:c.injury}:{})};}
// A geographically scoped counter is a separately paid ordinary combat
// guard. It intercepts one actual regional impact, never a personal attack.
export function applyMartialTerrain(s,a,p){const changes=[],defences=[],contacts=[],structural=p.annihilation===true;let breached=0;for(const region of p.regions){const intercepted=interceptRegionalGuard(s,a,region,p.output,'kinetic');let output=intercepted.output;defences.push(...intercepted.defences);
 const amount=Math.floor(output/(100+20*s.worldScopes[region].resistance)),conditional=protectPersonalTerrain(s,a,region,amount,'kinetic'),defended=protectTerrainDominion(s,a,region,conditional.amount,structural),formed=protectRunicTerrain(s,a,region,defended.amount,structural);defences.push(...conditional.defences,...defended.defences,...formed.defences);if(structural&&formed.amount>=200+20*s.worldScopes[p.scope].resistance)breached++;const impact=terrainImpact(s,region,formed.amount,output,'kinetic',structural);if(impact){changes.push(impact.change);contacts.push(impact.contact);}}
 const annihilated=structural&&breached===p.regions.length&&annihilateWorld(s,p.scope);return {kind:structural?'martial-world-annihilation':'martial-terrain-impact',scope:p.scope,changes,defences,contacts,...(structural?{annihilated:!!annihilated,regions:p.regions}:{})};}
// Local and divided releases share the same actual paid concentration.
 // A native application still owns its own cost, control and manifestation;
 // this only guides the already-funded delivery. No new energy is supplied.
function paidDeliveryControl(s,a,t,plans,system,prepaid){
 if(prepaid?.system!==system||!prepaid.allocation||t.combat.weapon&&!t.combat.imbue)return 0;
 const u=t.soulAccess,cv=t.covenantUse,ms=t.mysticismUse,space=t.dimensionalUse,gen=t.transmutationUse;
 const eligible=system==='arcane'?t.arcaneUse&&!t.arcaneUse.relay&&t.arcaneUse.relay!==0&&!t.arcaneUse.projection&&!t.arcaneUse.origin:
  system==='soul'?u?.form==='incarnation'&&!u.trait&&!u.chorus&&!plans.soulAccess?.consume:
  system==='dimensional'?space?.anchor===prepaid.anchor&&['weave','fold'].includes(space?.application)&&!space.authority&&!plans.dimensional?.travel&&!plans.dimensional?.proof:
  system==='transmutation'?gen?.application==='metamorphic'&&prepaid.form==='regulation'&&plans.transmutation?.metamorph&&!plans.transmutation?.proof:
  system==='covenant'?(!plans.covenant?.proof&&(cv?.mode==='embodiment'&&cv.pact===prepaid.pact&&plans.covenant?.consumePermission||cv?.mode==='network'&&cv.network===prepaid.network&&plans.covenant?.networkUse&&plans.covenant.conductingGrade===prepaid.conductingGrade)):
  system==='mysticism'?ms?.mode==='manifestation'&&ms.site===prepaid.site&&!plans.mysticism?.source&&!plans.mysticism?.radiance&&plans.mysticism?.kind==='use-manifestation':false;
 if(!eligible)return 0;
 return Math.min(system==='arcane'?8:12,system==='dimensional'?Math.max(0,(prepaid.compression??1)-1):prepaid.addedReflexes??0);
}
export function prepareCombat(s,q,t,seconds,plans={}){
 const c=t.combat;
 let link;
 if(linked(c)){
  const a=q.actorId,b=c.opponent;
  if(activeControl(s,a)||activeControl(s,b)||activeSurrender(s,a)||activeSurrender(s,b)||
     unpersonified(s.actors[a])||unpersonified(s.actors[b]))return {reason:'combat-combination-unavailable'};
  link=prepareCombination(s,a,t,plans.committedCombination);
  if(link.reason)return link;
 }
 const p=prepareDelivery(s,q,t,seconds,plans,link);
 if(!p||p.reason)return p;
 applyOtherworldAim(s,q.actorId,t,seconds,p,plans);
 if(link){
  if(!p.fighting||!p.tempo)return {reason:'combat-combination-carrier'};
  p.combination=link;
  p.tempo.recovery=link.recovery;
  p.precision=(p.precision??0)+link.bonus;
 }
 if(!c.style)return p;
 // Only a fully funded delivery may carry a style. For physical guards and
 // holds check the same sustained window that protects the body.
 const paid=p.kind==='strike'?null:activeReinforcement(s,q.actorId,seconds);
 return prepareStyle(s,q,t,p,seconds,paid);
}
function prepareDelivery(s,q,t,seconds,plans,link){const c=t.combat;if(!c)return null;const a=q.actorId,bad={reason:'combat-capability'};
 if(q.intent!=='attempt'||t.context.actorId!==a||!live(s,a)||s.actors[a].location!==t.location||s.actors[a].living.health.injuries.some(i=>i.blocks?.some(k=>c.requires?.includes(k))))return bad;
 // Functional native wounds can disable a specific delivery apparatus;
 // ordinary structural wear still scales output rather than forbidding it.
 if(combatNativeFunctionBlocked(s,a,t,plans))return {reason:'combat-native-function-blocked'};
 if(c.kind==='control'){
  if(activeRecovery(s,a)&&!['escape','release','surrender','spare'].includes(c.mode))return {reason:'combat-recovering'};
  if(c.mode==='feint')return prepareFeint(s,q,t,seconds);
  const plan=prepareControl(s,q,t,seconds);
  if(plan.reason||!plan.dc||activeControl(s,a)?.phase==='bound')return plan;
  const fighting=contactTraining(s,q,contactSkill(s,t));
  if(!fighting)return plan;
  const dc=plan.dc+defenceTraining(s,c.opponent,'wrestling');
  return int(dc,1)?{...plan,dc,fighting}:{reason:'overflow'};
 }
 if(activeControl(s,a)&&c.kind!=='recover')return {reason:'combat-held'};
 if(c.kind==='recover'){
  const h=s.actors[a].living.health,staminaGain=Object.hasOwn(h,'stamina')?staminaRecovery(h,Math.floor(seconds/2),s.embodiedAscension===true,functionalStaminaCapacity(s,a)):0;
  const hpGain=naturalRecovery(s,a,seconds,true);
  return activeRecovery(s,a)||staminaGain||hpGain?{kind:'recover',...(staminaGain?{staminaGain}:{}),...(hpGain?{hpGain}:{})}:{reason:'combat-recovery-unneeded'};
 }
 const recovering=activeRecovery(s,a);
 if(recovering){
  // Releasing a technique creates a real opening, but an attained
  // Martial practitioner need not become helpless during ordinary
  // exertion. A limited, paid external/intent interception remains
  // feasible; stagger, restraint, injury and the original offensive
  // recovery deadline retain their normal meaning.
  const m=s.martial?.[a],l=s.martialLaws?.[m?.law],u=t.martialUse;
  const stage=u?.application==='projection'?'external':u?.application;
  const limited=s.embodiedAscension===true&&recovering.cause==='exertion'&&c.kind==='guard'&&c.mode==='counter'&&c.against==='kinetic'&&c.scaling==='native'&&!c.embodiedWard&&(c.investment??1)<=2&&
   ['external','intent','manifestation'].includes(stage)&&l?.refinementLaw&&l.mc01?.embodiment?.[stage]?.technique===u.technique&&m.mc01?.embodiment?.includes(stage)&&m.depth?.techniques[u.technique]?.proven&&
   (embodiedCapability(s,a,null,seconds).reflexes??0)>=8&&!s.actors[a].living.health.injuries.some(i=>i.blocks?.some(k=>['movement','reflexes'].includes(k)));
  // Other refined personal counters can be prepared within an actual
  // exertion opening. Retain the original deadline and native costs.
  // Borrowed authority, first proofs, shared sources and stagger are not
  // made eligible by this exception.
  const d=counterDefinition(t),arc=s.arcane?.[a],soul=s.souls?.[a],rune=plans.runicUse,space=s.dimensional?.[a],genesis=s.transmutation?.[a];
  const personal=d?.system==='arcane'?arc?.circle>=2&&arc.spells?.[t.arcaneUse.spell]?.proven&&plans.arcaneUse?.cost>0&&!plans.arcaneUse.sustained&&!plans.arcaneUse.origin&&!plans.arcaneUse.field&&(!plans.arcaneUse.manifestation||currentDeliveryLaw(s,a,t,'arcane',plans)&&['release','domain'].includes(plans.arcaneUse.manifestation)&&!own(t.arcaneUse,'relay')&&!t.arcaneUse.projection&&!t.arcaneUse.outlet):
   d?.system==='soul'?soul?.proofs.length>=9&&(t.soulAccess.form==='projection'||['incarnation','split','domain'].includes(t.soulAccess.form)&&currentDeliveryLaw(s,a,t,'soul',plans))&&plans.soulAccess?.su>0&&!plans.soulAccess.consume&&!t.soulAccess.chorus&&!t.soulAccess.trait:
   d?.system==='runic'?rune?.charge>0&&!rune.apex&&!rune.donor&&((s.runicSites?.[rune.site]?.portable&&!s.runicSites[rune.site].host&&s.runicArtifacts?.[rune.site]?.owner===a&&s.runicArtifacts[rune.site].proven)||runicCounterReservoir(s,a,t,plans)):
   d?.system==='dimensional'?space?.proofs.includes(t.dimensionalUse.application)&&plans.dimensional?.sru>0&&!plans.dimensional.proof&&!plans.dimensional.authorityUsed&&!plans.dimensional.travel:
   d?.system==='transmutation'?genesis?.proofs.includes('metamorphosis')&&plans.transmutation?.metamorph&&!plans.transmutation.proof&&!plans.transmutation.consume&&!plans.transmutation.vital&&!plans.transmutation.sanctuaryWards?.length:
   // A previously paid sacred presence can meet an opening with a finite
   // use; a cooperative counter must already carry the spirit's separate
   // exact permission. No automatic grant, borrowed authority or first proof.
   d?.system==='covenant'?currentDeliveryLaw(s,a,t,'covenant',plans)&&['cooperative','projection','embodiment'].includes(t.covenantUse?.mode)&&plans.covenant?.consumePermission===true&&plans.covenant.cru>0&&!plans.covenant.proof&&!plans.covenant.guardian:
   d?.system==='mysticism'?currentDeliveryLaw(s,a,t,'mysticism',plans)&&t.mysticismUse?.mode==='manifestation'&&plans.mysticism?.kind==='use-manifestation'&&!plans.mysticism.source&&!plans.mysticism.radiance&&s.mysticism[a]?.manifestation?.remaining>0:false;
  const other=s.embodiedAscension===true&&recovering.cause==='exertion'&&c.kind==='guard'&&c.mode==='counter'&&!c.embodiedWard&&(c.investment??1)<=2&&seconds<=recovering.until-s.time&&personal&&refinedNative(s,a,t,d.system,plans);
  // An exertion opening is vulnerability, not paralysis. Ordinary local
  // movement may use the already active native locomotion carrier, but
  // cannot initiate another powered application, mount or spatial exchange.
  // The original recovery remains in force, and movement still pays its
  // actual time and stamina and abandons the established guard.
  const disengage=s.embodiedAscension===true&&recovering.cause==='exertion'&&c.kind==='reposition'&&!c.reinforcement&&!q.inputs?.mount&&!['martialUse','arcaneUse','soulAccess','runicUse','dimensionalUse','transmutationUse','covenantUse','mysticismUse','godhoodUse'].some(k=>own(t,k));
  if(!limited&&!other&&!disengage&&!(link&&link.mode!=='riposte'&&recovering.cause==='exertion'))return {reason:'combat-recovering'};
 }
 let reinforcement=prepareReinforcement(s,a,t,plans);if(reinforcement?.reason)return reinforcement;
 if(reinforcement&&(c.kind!=='reinforce'||t.martialUse)){
  reinforcement=reinforceDelivery(s,a,t,plans,reinforcement);
  if(reinforcement.reason)return reinforcement;
 }
 if(c.kind==='reinforce'){
  const window=reinforcementWindow(t);
  if(!reinforcement||s.time>Number.MAX_SAFE_INTEGER-seconds-window)return bad;
  // Explicitly replacing a paid state prepares a fresh application, with
  // all normal costs and gates. Only successful resolution displaces the
  // previous one. Unused old energy is not refunded or transferred.
  const prior=c.replace&&activeReinforcement(s,a)?s.actors[a].combatReinforcement:null;
  const replaced=prior?{system:prior.effect.system,targetId:prior.targetId,until:prior.until}:null;
  if(!t.martialUse){
   const plan=prepareSustainedForeign(s,a,t,plans,reinforcement,seconds);
   if(plan.reason)return plan;
   plan.reinforcement=reinforceDelivery(s,a,t,plans,plan.reinforcement);
   if(plan.reinforcement.reason)return plan.reinforcement;
   return replaced?{...plan,replaced}:plan;
  }
  const cost=reinforcement.vitalCost*SUSTAIN_COST*(reinforcement.allocation?.output??1)*(window/SUSTAIN_WINDOW);
  if(!int(cost,1))return {reason:'overflow'};
  if(s.martial[a].vital<cost)return {reason:'vital-force'};
  plans.technique.cost=cost;
  return {kind:'reinforce',until:s.time+seconds+window,condition:architectureCondition(s,a,'martial'),reinforcement:{...reinforcement,vitalCost:cost},...(replaced?{replaced}:{})};
 }
 if(c.kind==='reposition'){
  if(own(t.dimensionalUse,'returnMark')){const x=plans.dimensional?.spatialExchange,old=position(s,a);if(!x||!old||!samePoint(old,x.from)||!samePoint(c.from,x.from)||!samePoint(c.to,x.to)||q.inputs?.mount||activeSurrender(s,a))return {reason:'combat-position-unavailable'};return {kind:'reposition',from:{...x.from},to:{...x.to},distance:distance(x.from,x.to),seconds,staminaCost:1,spatialExchange:x.id};}
  if(!q.inputs?.mount)return prepareReposition(s,a,t,seconds,reinforcement);
  const m=prepareCombatMount(s,q);if(m.reason)return m;
  if(!live(s,m.beast)||activeControl(s,m.beast)||activeRecovery(s,m.beast)||activeSurrender(s,m.beast)||activeSurrender(s,a))return {reason:'mount-combat-capability'};
  const carried=prepareReposition(s,m.beast,t,m.seconds,null,false);if(carried.reason)return carried;
  // Do not borrow a mount's native reinforcement or claim more speed than
  // its own existing physical movement planner can actually deliver.
  if(carried.reinforcement)return {reason:'mount-combat-reinforcement'};
  const h=s.actors[m.beast].living.health,staminaCost=Object.hasOwn(h,'stamina')?carried.staminaCost:0;
  if(staminaCost&&h.stamina<staminaCost)return {reason:'mount-stamina'};
  if(carried.seconds>m.expiresAt-s.time)return {reason:'mount-permission'};
  return {...carried,staminaCost:1,mount:{beast:m.beast,agreement:m.agreement,permission:m.permission,cost:m.cost,staminaCost}};
 }
 if(c.kind==='track')return prepareTracking(s,q,t,plans);
 if(c.kind==='battlefield'){const field=prepareBattlefield(s,q,t,seconds,plans);return field.reason?field:{...field,precision:deliveryPrecision(s,a,t,field.power.system,plans)};}
 if(['team','position'].includes(c.kind))return prepareGroup(s,q,t,seconds);
 if(c.kind==='guard'){
  if(activeAnyGuard(s,a)&&!c.replace||s.time>Number.MAX_SAFE_INTEGER-seconds-WINDOW)return bad;
  if(c.mode!=='counter'){
   // Bracing commits the actual available body, not an unfunded native ward.
   // Evasion remains ordinary positional preparation rather than full force.
   const force=s.embodiedAscension===true&&c.mode==='brace'?embodiedCapability(s,a,null,seconds).force:1;
   if(c.hold&&(!Number.isSafeInteger(s.actors[a].living.health.stamina)||activeControl(s,a)))return bad;
   return {kind:'guard',mode:c.mode,...(c.hold||naturalBrace(s,t)?{interceptions:2}:{}),...(force>1?{bodilyForce:force}:{})};
  }
  const counter=prepareCounter(s,a,t,plans);if(counter.reason)return counter;
  const reservoir=counter.system==='runic'&&counter.reinforced&&runicCounterReservoir(s,a,t,plans);
  if(s.time>Number.MAX_SAFE_INTEGER-seconds-guardWindow(s,t,reservoir))return bad;
  const streams=reservoir?0:counterStreams(s,t,counter);
  const bodilyForce=counter.system==='martial'&&c.embodiedWard?martialWardForce(s,a,t,plans):c.against==='kinetic'&&!t.martialUse?.scope?nativeBodilyForce(s,a,{...t,combat:{...c,kind:'strike',damageKind:'kinetic'}},counter.system):0;return {kind:'guard',mode:c.mode,counter,...(reservoir||streams?{reserve:counter.capacity}:{}),...(streams?{interceptions:streams}:{}),...(bodilyForce>1?{bodilyForce}:{})};
 }
 const tempo=prepareTempo(s,q,t,plans.preparationSeconds??seconds);if(tempo?.reason)return tempo;
 const gift=giftThroughContact(s,a,seconds);
 if(c.kind==='area'){
  const offense=nativeOffense(s,a,t,plans,null,gift);if(offense.reason)return offense;
  // Divide the single paid output over the authored footprint, even if some
  // intended occupants have moved away. No refund or concentration on survivors.
  const refined=!!refinedNative(s,a,t,offense.system,plans);
  if(own(c,'outputCap')&&!(s.embodiedAscension===true&&refined))return {reason:'combat-output-control-capability'};
  // The cap limits the entire release, not each contact. Unreached
  // targets retain their allotted share; the full native cost is paid.
  const released=own(c,'outputCap')?Math.min(offense.potentialDamage,c.outputCap):offense.potentialDamage;
  const controlledOutput=own(c,'outputCap')?{cap:c.outputCap,prepared:offense.potentialDamage,output:released}:null;
  const prepaid=activeReinforcement(s,a,seconds),focusedControl=refined?paidDeliveryControl(s,a,t,plans,offense.system,prepaid):0;
  const count=BigInt(c.opponents.length),power=BigInt(released),share=power/count,remainder=power%count;
  if(share===0n)return {reason:'combat-area-output'};
  const impacts=[];
  for(let i=0;i<c.opponents.length;i++){
   const b=c.opponents[i];if(!live(s,b)||s.actors[b].location!==t.location)continue;
   const approach=contact(s,a,b,c,seconds,plans.arcaneUse?.relay);if(approach?.reason)continue;
   const p=prepareImpact(s,q,{...t,combat:{...c,opponent:b}},seconds,Number(share+(BigInt(i)<remainder?1n:0n)),offense,refined,undefined,false,plans);
   if(approach)p.contact=approach;
   if(p.reason)return p;impacts.push(p);
  }
  if(!impacts.length)return {reason:'combat-opponent-unavailable'};
  const force=nativeBodilyForce(s,a,t,offense.system);
  return {kind:'area',dc:Math.min(...impacts.map(x=>x.dc)),offense,tempo,impacts,...(controlledOutput?{controlledOutput}:{}),precision:deliveryPrecision(s,a,t,offense.system,plans)+focusedControl,...(focusedControl?{reinforcedControl:focusedControl}:{}),...(force>1?{bodilyForce:force,bodilyOutput:offense.potentialDamage}:{})};
 }
 const b=c.opponent;if(!live(s,b)||s.actors[b].location!==t.location)return {reason:'combat-opponent-unavailable'};
 const approach=contact(s,a,b,c,seconds,plans.arcaneUse?.relay);if(approach?.reason)return approach;
 const system=offensiveSystem(t),prepaid=activeReinforcement(s,a,seconds);
 // Named bodily techniques use the same already paid force as ordinary
 // strikes. A projected art, unrelated native channel or weapon cannot
 // borrow this contact carrier. Exertion below uses that identical force.
 const carrier=prepaid?.system===system&&nativeBodilyForce(s,a,t,system,prepaid)>nativeBodilyForce(s,a,t,system)?prepaid:null;
 const offense=c.scaling?nativeOffense(s,a,t,plans,carrier,gift):null;if(offense?.reason)return offense;
 if(c.imbue)return prepareImbuedContact(s,q,t,seconds,plans,offense,prepaid,tempo,approach,gift);
 if(carrier)reinforcement=carrier;
 // A local physical delivery can express a paid bodily enhancement.
 // Resolve this before material limits and wear. The equipment owner still
 // verifies ownership, channel, activation, integrity and actual output.
 const skill=contactSkill(s,t,s.goods?.equipment?.[a]?.weapon);
 const closeWeapon=s.embodiedAscension===true&&c.weapon&&!!skill;
 if(c.weapon&&c.reinforcement&&!closeWeapon)return {reason:'combat-reinforcement-capability'};
 if(closeWeapon&&!offense&&!native.some(k=>own(t,k)))reinforcement=prepaid;
 const carrierForce=closeWeapon?mightForce(gift,embodiedCapability(s,a,offense?.system??null,seconds).force)+(reinforcement?.addedForce??0):1;
 const weapon=weaponDelivery(s,a,t,offense,seconds,carrierForce);if(weapon?.reason)return weapon;
 const kit=prepareHunterCounter(s,q,t);if(kit?.reason)return kit;
 const nativeDamage=weapon?.damage??offense?.potentialDamage??evolvedDamage(s,a,t,seconds),releasedForce=offense?.system==='martial'&&plans.technique?.capturedForce?Math.min(plans.technique.capturedForce,offense.potentialDamage,Number.MAX_SAFE_INTEGER-nativeDamage):0,baseDamage=nativeDamage+releasedForce;
 const body=embodiedCapability(s,a,null,seconds),unarmed=c.damageKind==='kinetic'&&!c.weapon&&!naturalDelivery(s,a,t)&&!c.hunterKit&&!offense&&(!native.some(k=>own(t,k))||!!reinforcement);
 if(c.forceCap!==undefined&&(!unarmed||!Object.hasOwn(s.actors[a].living.health,'stamina')||unpersonified(s.actors[a])))return {reason:'combat-force-capability'};
 if(unarmed&&!reinforcement)reinforcement=activeReinforcement(s,a,seconds);
 if(reinforcement?.until!==undefined&&reinforcement.until-s.time<seconds)return {reason:'combat-reinforcement-expiring'};
 const maximum=(unarmed&&skill?mightForce(gift,body.force):body.force)+(reinforcement?.addedForce??0);
 const nativeForce=offense?nativeBodilyForce(s,a,t,offense.system,carrier,gift):1;
 const limit=unarmed&&!unpersonified(s.actors[a])&&Object.hasOwn(s.actors[a].living.health,'stamina')?
  arenaForceLimit(s,q.targetId,c):undefined;
 const forceCap=limit??c.forceCap;
 // Natural weapons already include their earned force in evolvedDamage.
 // Charge the matching body once, independently of stronger personal paths.
 const naturalForce=naturalDelivery(s,a,t)&&c.damageKind==='kinetic'&&beastScale(s,a)>1?
  embodiedCapability(s,a,'beast',seconds).force:1;
 const force=unarmed?Math.min(maximum,forceCap??maximum):weapon?.bodilyForce??(naturalForce>1?naturalForce:nativeForce);
 const preparedDamage=unarmed?Number([BigInt(baseDamage)*BigInt(force),BigInt(Number.MAX_SAFE_INTEGER)].reduce((x,y)=>x<y?x:y)):baseDamage;
 const refined=!!offense&&!!refinedNative(s,a,t,offense.system,plans);
 // Deliberately withhold local contact output from an already funded,
 // proven native release. Do not reduce costs, exertion or preparation.
 if(own(c,'outputCap')&&!(s.embodiedAscension===true&&refined))return {reason:'combat-output-control-capability'};
 const damage=own(c,'outputCap')?Math.min(preparedDamage,c.outputCap):preparedDamage;
 const controlledOutput=own(c,'outputCap')?{cap:c.outputCap,prepared:preparedDamage,output:damage}:null;
 const focusedControl=refined?paidDeliveryControl(s,a,t,plans,offense.system,prepaid):0;
 if(focusedControl)reinforcement=prepaid;
 const fighting=unarmed||offense||weapon?contactTraining(s,q,skill):null;
 const p=prepareImpact(s,q,t,seconds,damage,offense,refined,reinforcement,unarmed||closeWeapon,plans,!!fighting);if(p.reason)return p;
 if(fighting)p.fighting=fighting;
 // Focus a funded direct native release on one local point. The
 // investment planner has already charged the actual native reserve
 // and verified control; no authored extra damage or unspent energy
 // qualifies. Area and weapon carriers retain their existing delivery.
 const nativeConcentration=c.kind==='strike'&&!c.weapon&&refined&&int(plans.investment,2,4)&&currentDeliveryLaw(s,a,t,offense.system,plans)?plans.investment:0;
 // The same actual bodily force used to deliver this ordinary impact
 // determines its physical expenditure. Native applications keep their
 // independent channel costs; a weapon or creature is not an unarmed blow.
 return {...p,...(controlledOutput?{controlledOutput}:{}),...(nativeConcentration?{nativeConcentration}:{}),...(releasedForce?{releasedForce}:{}),...(reinforcement?{reinforcement}:{}),...((unarmed||naturalForce>1||nativeForce>1||weapon?.bodilyForce)&&(force>1||forceCap!==undefined)?{bodilyForce:force,bodilyOutput:damage}:{}),...(forceCap!==undefined?{controlledForce:{expressed:force,cap:forceCap}}:{}),...(approach?{contact:approach}:{}),...(kit?{kit}:{}),...(tempo?{tempo}:{}),...(offense?{offense}:{}),...(weapon?{weapon}:{}),...(focusedControl?{reinforcedControl:focusedControl}:{}),...(offense||weapon?{precision:(offense?deliveryPrecision(s,a,t,offense.system,plans):0)+(weapon?.precision??0)+focusedControl}:{})};
}
// One contact and one contest. The body carries only its own force. The
// paid application contributes only its bonus, replacing its old carrier.
function prepareImbuedContact(s,q,t,seconds,plans,offense,prepaid,tempo,approach,gift){
 const a=q.actorId,c=t.combat,item=s.goods?.equipment?.[a]?.weapon;
 const skill=contactSkill(s,t,item),fighting=contactTraining(s,q,skill);
 if(!validImbuement(s,t)||!fighting||!(offense?.bonus>0)||c.weapon&&c.boundWeapon!==item||
    s.actors[a].living.health.injuries.some(i=>i.blocks?.includes(skill))||
    plans.arcaneUse?.relay||plans.technique?.capturedForce||plans.runicUse?.donor||
    t.covenantUse&&(!plans.covenant?.consumePermission||plans.covenant.networkUse||plans.covenant.proof)||
    t.mysticismUse&&(plans.mysticism?.source||plans.mysticism?.radiance))
  return {reason:'combat-imbuement-capability'};
 const {system,bonus:native}=offense,channel=c.damageKind;
 const bodySystem=['martial','transmutation'].includes(system)?system:null;
 const body=embodiedCapability(s,a,bodySystem,seconds),matching=prepaid?.system===system?prepaid:null;
 const refined=!!refinedNative(s,a,t,system,plans);
 const control=refined?paidDeliveryControl(s,a,t,plans,system,matching):0;
 const added=bodySystem&&matching?.prepaid?matching.addedForce??0:0;
 const available=Math.min(Number.MAX_SAFE_INTEGER,mightForce(gift,body.force)+added);
 const base=bodilyImpact(c.tempo);
 const ordinary={context:t.context,location:t.location,combat:{kind:'strike',opponent:c.opponent,
  damage:base,damageKind:'kinetic',tempo:c.tempo,...(c.weapon?{weapon:true}:{})}};
 const weapon=weaponDelivery(s,a,ordinary,null,seconds,available);
 if(weapon?.reason)return weapon;
 const force=weapon?weapon.bodilyForce??1:available;
 const physical=weapon?.damage??base*force,damage=physical+native;
 if(!Number.isSafeInteger(damage))return {reason:'overflow'};
 const split=channel!=='kinetic';
 const p=prepareImpact(s,q,t,seconds,split?native:damage,offense,refined,matching,!split,plans,true);
 if(p.reason)return p;
 if(split){
  // Passing the magical contest alone cannot defeat the target's footwork.
  // The same d20 must also clear the close approach. A guard triggers once.
  const bodily=prepareImpact(s,q,ordinary,seconds,physical,null,false,matching,true,{},true);
  if(bodily.reason)return bodily;
  p.dc=Math.max(bodily.dc,p.dc);
  if(bodily.counter){
   p.guard=bodily.guard;
   p.counter=bodily.counter;
   if(bodily.authorityContest)p.authorityContest=bodily.authorityContest;
  }
  p.physical.onSuccess.damage=damage;
 }
 const precision=deliveryPrecision(s,a,t,system,plans)+(weapon?.precision??0)+control;
 return {...p,tempo,offense,precision,fighting,bodilyForce:force,bodilyOutput:physical,
  imbuement:{system,carrier:c.imbue,channel,application:application(t),physical,native},
  ...(weapon?{weapon}:{}),...(approach?{contact:approach}:{}),...(control?{reinforcedControl:control}:{}),
  ...(added||control?{reinforcement:matching}:{})};
}
// Absolute supernatural reflex scores are not d20 modifiers. Compare the
// actual relative reaction advantage, keeping small differences intact.
// Every doubling of usable reaction capacity creates eight points of
// pressure; a vast superiority still overwhelms the roll. Damage, reach,
// movement, guard, native evasion and the paid reinforcement remain separate.
export function reactionPressure(attacker,defender){
 const difference=defender-attacker;
 if(!difference)return 0;
 const ratio=(Math.max(attacker,defender)+8)/(Math.min(attacker,defender)+8);
 return Math.sign(difference)*Math.min(Math.abs(difference),Math.round(8*Math.log2(ratio)));
}
function prepareImpact(s,q,t,seconds,damage,offense,refined,reinforcement,unarmed=false,plans={},localContact=false){
 const c=t.combat,b=c.opponent,x=s.actors[b];
 const opening=exposedDefence(s,b,seconds),group=prepareGroupStrike(s,q,t,seconds);
 const current=activeCombatGuard(s,b,seconds),guard=current?.mode==='counter'&&current.counter.against!==c.damageKind?null:current;
 const contest=authorityContest(t,offense,refined,damage,guard?.counter,s.targets[guard?.targetId]);
 const domain=domainContest(s,q.actorId,b,t,seconds,offense,refined,plans);
 const support=supportedPressure(combinedAuthorityPressure(contest,domain),group),pressure=support.adjustment;
 const breach=tacticalBreach(t,refined,group,opening);
 const reactive=!activeControl(s,b)&&!activeRecovery(s,b,seconds)&&!x.living.health.injuries.some(i=>i.blocks?.some(k=>['movement','reflexes'].includes(k)))?activeReinforcement(s,b,seconds):null;
 // A practiced Martial release tracks movement through the same earned
 // kinetic coordination that enables its user's evasion. Compare those
 // capabilities rather than treating a peer as an ordinary aim apparatus
 // facing a flat supernatural penalty. Physical reflex difference, active
 // evasion, paid counter and intrinsic resistance all remain independent.
 // A current Martial body's ordinary unarmed contact uses its own earned
 // motor coordination as well as reflexes, even with empty Vital Force.
 // This offsets only matching Martial native evasion, never other channels.
 const martialCarrier=unarmed&&(!offense||offense.system==='martial')||offense?.system==='martial'&&nativeBodilyForce(s,q.actorId,t,'martial')>1;
 const bodilyTracking=s.embodiedAscension===true&&martialCarrier&&c.damageKind==='kinetic'&&s.martialLaws?.[s.martial?.[q.actorId]?.law]?.refinementLaw?.version===1;
 const trackingSystem=bodilyTracking?'martial':s.embodiedAscension===true&&refined?offense?.system:null;
 const matched=bodilyTracking||trackingSystem==='martial'&&c.damageKind==='kinetic'&&['projection','intent','manifestation'].includes(t.martialUse?.application)||trackingSystem==='arcane'&&c.damageKind==='magical'&&t.arcaneUse&&!t.arcaneUse.field&&!t.arcaneUse.origin&&!t.arcaneUse.manifestation&&!s.arcaneSpells[t.arcaneUse.spell]?.sustained||trackingSystem==='soul'&&c.damageKind==='spiritual'&&['projection','incarnation','split','domain','world','primordial'].includes(t.soulAccess?.form)&&!t.soulAccess.trait||trackingSystem==='transmutation'&&c.damageKind==='kinetic'&&t.transmutationUse?.application==='metamorphic'||trackingSystem==='dimensional'&&c.damageKind==='magical'&&['weave','fold'].includes(t.dimensionalUse?.application)&&!t.dimensionalUse.authority||matchedNativeTracking(t,trackingSystem,c.damageKind);
 // A native release can track its own channel, not borrow a stronger
 // foreign discipline's evasion or erase a different type of defence.
 // Follow only passive movement. Paid evasion is defensive and cannot
 // be converted into extra offensive tracking, even between peers.
 const tracking=matched?nativeEvasion(s,q.actorId,c.damageKind,trackingSystem,trackingSystem,0,seconds,{passiveOnly:true}):0;
 const incoming=bodilyTracking?'martial':offense?.system;
 // A natural technique follows the usable beast body through contact.
 // A stronger personal discipline cannot substitute its own force.
 const natural=naturalDelivery(s,q.actorId,t)&&!offense;
 const follow=natural?Math.floor(2*Math.log2(embodiedCapability(s,q.actorId,'beast',seconds).force)):0;
 const evade=system=>nativeEvasion(s,b,c.damageKind,incoming,system,tracking,seconds,{follow});
 let evasion=evade();
 // Channel-matched paid magical/spiritual concentration improves its
 // own defensive execution, just as paid bodily control aids reactions.
 // Competing native evasions remain alternatives, not cumulative bonuses.
 const reactiveControl=reactive?.system==='dimensional'&&incoming==='dimensional'?Math.max(0,(reactive.compression??1)-1):reactive?.addedReflexes??0;
 if(c.damageKind!=='kinetic'&&reactive?.allocation&&reactive.channel===c.damageKind&&reactiveControl>0){
  const ownEvasion=evade(reactive.system);
  evasion=Math.max(evasion,ownEvasion+Math.min(reactive.system==='arcane'?8:12,reactiveControl));
 }
 let reaction=0;
 if(c.damageKind==='kinetic'){
  // A native kinetic technique carries the coordination of its own
  // attained body, just as its force already comes from that body.
  // Ordinary movement, physical attacks and defensive reactions retain
  // the strongest actually available shared physical faculties.
  const nativeCarrier=s.embodiedAscension===true&&['martial','transmutation'].includes(offense?.system)?offense.system:null;
  const attacker=embodiedCapability(s,q.actorId,nativeCarrier,seconds),defender=embodiedCapability(s,b,null,seconds);
  const attackingReinforcement=!nativeCarrier||reinforcement?.system===nativeCarrier?reinforcement:null;
  const attack=(attacker.reflexes??attacker.agility)+(attackingReinforcement?.addedReflexes??0),defence=(defender.reflexes??defender.agility)+(reactive?.addedReflexes??0);
  reaction=s.embodiedAscension===true&&(steepEmbodiedLaw(s,q.actorId)||steepEmbodiedLaw(s,b))?reactionPressure(attack,defence):defence-attack;
 }
 const footwork=localContact&&!activeControl(s,b)&&!activeRecovery(s,b,seconds)?defenceTraining(s,b,'footwork'):0;
 const defence=localContact&&guard&&!activeControl(s,b)&&!activeRecovery(s,b,seconds)?guardedStyle(s,b,guard,seconds,reactive):null;
 const dc=Math.max(1,10+Math.floor((x.attribute-10)/2)+x.proficiency+footwork+(guard?.mode==='evade'?4+(defence?.bonus??0):0)-opening+(group?.adjustment??0)+evasion+pressure+reaction);if(!int(dc,1))return {reason:'overflow'};
 const physical=preparePhysical(x,{physical:{onSuccess:effect({...c,damage})}},s.revision,q.targetId);if(physical.reason)return physical;
 return {kind:'strike',opponent:b,dc,physical,guard:guard?.mode??null,...(defence?{defence}:{}),...(group?{group}:{}),...(opening?{opening}:{}),...(guard?.counter?{counter:guard.counter}:{}),...(contest?{authorityContest:contest.report}:{}),...(domain?{domainContest:domain.report}:{}),...(breach?{breach}:{}),...(support.support?{authoritySupport:support.support}:{}),...((contest&&domain||support.support)?{authorityPressure:pressure>0?'suppressed':pressure<0?'dominant':'contested'}:{})};
}
export function applyCombatGuard(s,q,p,success){
 if(!success)return {kind:'guard',established:false};
 const a=s.actors[q.actorId],t=s.targets[q.targetId],tracked=recurringCombat(t)||t.context.manifestation?.fusion;
 const until=s.time+guardWindow(s,t,!!p.reserve&&!p.interceptions);
 const defence={mode:p.mode,until,...(p.reserve?{reserve:p.reserve}:{}),...(p.interceptions?{interceptions:p.interceptions}:{})};
 const evidenced=!!p.counter||tracked;
 a.combatGuard={...defence,targetId:q.targetId,revision:s.revision,...(p.counter?{counter:{...p.counter}}:{}),...(evidenced?{receipt:q.requestId}:{})};
 return {kind:'guard',established:true,...defence,...(p.counter?{counter:{...p.counter}}:{}),...(evidenced?{actorId:q.actorId,targetId:q.targetId}:{})};
}
export function incomingCombat(s,p,success){const b=s.actors[p.opponent];consumeGroup(s,p.group);if(!success){if(p.guard)spendCombatGuard(s,p.opponent);return null;}
 const raw=p.physical.onSuccess;
 if(p.imbuement&&p.imbuement.channel!=='kinetic')return incomingImbuement(s,p,b);
 // An ordinary stance can divert a fraction of an impact only within the
 // body's existing living capacity. It is not a percentage-based native
 // shield against unlimited output. Retain historical campaign semantics.
 const braceLoad=s.embodiedAscension===true?Math.min(raw.damage,b.living.health.maxHp):raw.damage;
 const absorbed=p.guard==='brace'?Math.min(braceLoad,Math.floor(braceLoad/3)+(p.defence?.bonus??0)):counterAbsorption(p.counter,raw.damage,raw.damageKind);if(p.guard)spendCombatGuard(s,p.opponent,absorbed);const cover=coverAbsorption(p.group,raw.damage-absorbed);const armor=armorDelivery(s,p.opponent,raw.damageKind,raw.damage-absorbed-cover),damage=raw.damage-absorbed-cover-(armor?.absorbed??0);return {...p.physical,onSuccess:{...raw,damage,...(!damage?{injury:undefined,fatal:false}:{})},...(cover?{groupAbsorbed:cover}:{}),...(armor?{armor:{item:armor.item,absorbed:armor.absorbed,...(armor.wear?{integrity:spendEquipmentWear(s,armor)}:{})}}:{})};
}
// A brace meets the carrier. A paid counter can intercept only its own
// channel. Shared cover is finite, and one suit takes wear once.
function incomingImbuement(s,p,b){
 let {physical,native,channel}=p.imbuement;
 const load=Math.min(physical,b.living.health.maxHp);
 const kinetic=p.guard==='brace'||p.counter?.against==='kinetic';
 const absorbed=p.guard==='brace'?Math.min(load,Math.floor(load/3)+(p.defence?.bonus??0)):
  counterAbsorption(p.counter,kinetic?physical:native,kinetic?'kinetic':channel);
 if(p.guard)spendCombatGuard(s,p.opponent,absorbed);
 if(kinetic)physical-=absorbed;else native-=absorbed;
 const cover=coverAbsorption(p.group,physical+native),front=Math.min(physical,cover);
 physical-=front;native-=cover-front;
 const plate=armorDelivery(s,p.opponent,'kinetic',physical);
 const armor=plate??armorDelivery(s,p.opponent,channel,native);
 if(plate)physical-=plate.absorbed;else if(armor)native-=armor.absorbed;
 return {...p.physical,onSuccess:{...p.physical.onSuccess,damage:physical+native},kineticPortion:physical,
  ...(cover?{groupAbsorbed:cover}:{}),...(armor?{armor:{item:armor.item,absorbed:armor.absorbed,
   ...(armor.wear?{integrity:spendEquipmentWear(s,armor)}:{})}}:{})};
}
export function combatView(s,a){const manifested=['kinetic','magical','spiritual'].map(channel=>manifestationResistance(s,a,channel)).filter(Boolean);const g=activeAnyGuard(s,a);const hold=activeControl(s,a),surrender=activeSurrender(s,a),offers=surrenderOffers(s,a),reinforcement=activeReinforcement(s,a);return {...(manifested.length?{manifestedResistance:manifested}:{}),...(offers.length?{combatSurrenderOffers:offers}:{}),...(reinforcement?{combatReinforcement:reinforcement}:{}),...(surrender?{combatSurrender:{recipient:surrender.recipient,until:surrender.until}}:{}),...(hold?{combatHold:{role:hold.role,opponent:hold.role==='held'?hold.holder:hold.victim,until:hold.until,...(hold.phase?{phase:hold.phase}:{}),...(hold.acceptedSurrender?{acceptedSurrender:true}:{})}}:{}),...recoveryView(s,a),...groupView(s,a),...(position(s,a)?{combatCoordinates:{...position(s,a)}}:{}),...(g?{combatGuard:{mode:g.mode,until:g.until,...(s.targets[g.targetId].martialUse?.scope?{scope:s.targets[g.targetId].martialUse.scope}:{}),...(g.counter?{counter:{...g.counter}}:{}),...(own(g,'reserve')?{reserve:g.reserve}:{}),...(g.interceptions?{interceptions:g.interceptions}:{})}}:{})};}
