import {pursuitRole} from './company-roles.mjs';
import {otherworldOrigin} from './otherworld-origins.mjs';
import {nativeAttainments} from './ancestry-evidence.mjs';
import {unpersonified} from './species.mjs';
import {personalRadianceRenewal} from './mysticism-middle.mjs';
import {arenaMemory} from './academy-arena.mjs';
import {personalPreparation,personalPreparationScore,disclosedChorus} from './npc-fold.mjs';
import {reactiveGuardian} from './covenant-middle.mjs';
import {soulWardChannel} from './soul-refinement.mjs';
import {counterAbsorption} from './combat-defense.mjs';
import {canFundExploit} from './combat-combinations.mjs';
// Tactical deliberation only reads the actor's own capabilities, goals and observations.
import {recurringCombat,availableTacticalApplication} from './combat-routine.mjs';
import {seedFormula} from './arcane-middle.mjs';
import {bladeConceptAllows} from './martial-depth.mjs';
import {knownNativeAchievementPressure} from './military-strategy.mjs';
import {pursuitTrails,pursuitContacts,settledOpponent,combatDeparture} from './combat-pursuit.mjs';
import {recoveryDefinition,relevantRecovery,recoveryUrgency,ownedCostPressure,recoveryAddressesFailure,isCombatConditionFailure,recoveryFundingOpportunity} from './combat-endurance.mjs';
import {activeSurrender} from './combat.mjs';
import {tempoProfile,activeRecovery} from './combat-timing.mjs';
import {embodiedCapability,steepEmbodiedLaw} from './native-durability.mjs';
import {naturalRecovery} from './physical-health.mjs';
import {prepareDimensionalWard} from './dimensional-middle.mjs';
import {prepareBiologicalProtection} from './transmutation-middle.mjs';
import {protectiveCarapace} from './transmutation-advanced.mjs';
import {sacredProtectionCapacity} from './mysticism-apex.mjs';
import {covenantProtectionCapacity} from './covenant-apex.mjs';
import {divineProtectionCapacity} from './godhood-middle.mjs';
import {prepareMysticism} from './mysticism.mjs';
// Preserve method identity across separately composed targets. A missed
// flame formula is not proof that every magical attack will miss.
function strikeMethod(t){
 const c=t?.combat,method=baseMethod(t);
 // Keep the same formula history unless a specific weapon or taught move changes it.
 if(!c?.imbue||!method||!c.boundWeapon&&!c.style)return method;
 return JSON.stringify([method,c.imbue,c.boundWeapon,c.style?.fact,c.style?.move]);
}
function baseMethod(t){
 const c=t?.combat;if(c?.kind!=='strike')return null;
 // Retain the actually learned expression, not just its parent spell
 // or cultivation family. Failures of one delivery do not prove another
 // personal application ineffective.
 const personal=t.context?.requiresKnowledge?.find(k=>k.startsWith('fact-original-')&&k.endsWith('-proven'));
 const suffix=personal?':'+personal:'';
 if(t.arcaneUse?.spell)return 'arcane:'+t.arcaneUse.spell+(t.arcaneUse.application?':'+t.arcaneUse.application:'')+(t.arcaneUse.manifestation?':'+t.arcaneUse.manifestation:'')+(t.arcaneUse.projection?':projection:'+t.arcaneUse.projection:'');
 if(t.martialUse?.technique)return 'martial:'+t.martialUse.technique+(t.martialUse.application?':'+t.martialUse.application:'')+(c.weapon?':weapon:'+c.weapon:'');
 if(t.martialIntentUse)return 'martial-intent:'+t.martialIntentUse.domain;
 // Recognise different applications of an owned anchor or inscription.
 // No hidden susceptibility or target identity enters this method key.
 if(t.dimensionalUse)return 'dimensional:'+t.dimensionalUse.application+':'+(t.dimensionalUse.anchor??'')+(t.dimensionalUse.authority?':authority':'')+suffix;
 if(t.runicUse)return 'runic:'+t.runicUse.site+':'+t.runicUse.application;
 if(t.soulAccess?.form)return 'soul:'+t.soulAccess.form+suffix+(t.soulAccess.chorus?':'+t.soulAccess.chorus+':'+(t.soulAccess.chorusApplication??''):'');
 if(t.transmutationUse)return 'genesis:'+t.transmutationUse.application+suffix;
 if(t.covenantUse?.mode==='spirit-form')return 'spirit:'+t.covenantUse.ability;
 if(t.covenantUse)return 'covenant:'+t.covenantUse.pact+':'+(t.covenantUse.mode??'harmony');
 if(t.mysticismUse)return 'mysticism:'+t.mysticismUse.site+':'+(t.mysticismUse.mode??'blessing')+suffix;
 if(t.godhoodUse)return 'godhood:'+t.godhoodUse.domain+':'+t.godhoodUse.mode;
 if(c.weapon)return 'weapon:'+c.weapon;
 if(c.naturalForm)return 'natural:'+c.naturalForm;
 if(c.damageKind==='kinetic')return 'unarmed:'+(c.forceCap??'unrestricted')+':'+(c.tempo??'ordinary');
 return null;
}
const observed=new Set(['attacked-hit','attacked-miss']);
// Honour recorded contact even when an older journal labelled any hit
// a success. Do not rewrite the saved entry or infer hidden resistance.
const contactOutcome=e=>e.outcome==='combat-hit'&&e.strikeContact?.delivered===0?'combat-countered':e.outcome;
const outgoing=new Set(['combat-hit','combat-miss','combat-countered','combat-suppressed','combat-staggered','combat-defeated']);
const horizon=90;
const present=(s,a,b)=>b!==a&&s.actors[b]?.location===s.actors[a].location;
const recent=(s,e)=>s.time-e.time<=horizon;
// Identify only a recognized formula used in an actual observed attack.
// For composite forms this is deliberately conservative: the native
// counter planner must confirm the exact funded foundation. No opponent
// manifestation records are enumerated to infer an unknown root.
function recognizedArcaneLayer(s,a,t){
 const u=t.arcaneUse;if(!u?.spell)return null;
 const form=['release','domain'].includes(u.manifestation)?u.manifestation:!u.manifestation&&(u.projection||s.arcaneSpells[u.spell]?.sustained)?'sustained':null;
 const spell=form==='sustained'&&typeof u.projection==='string'?u.projection:u.spell;
 return form&&s.arcaneSpells[spell]?.manual&&s.actors[a].knowledge.includes(s.arcaneSpells[spell].manual)?{form,spell}:null;
}
// A rank can inform self-defence. It does not grant a standing order to
// fight. Explicit tactics, opt-outs and military command remain distinct.
export function personalDefender(s,id){
 const a=s.actors[id],n=a?.agency;
 if(!n)return false;
 if(n.combatTactics!==undefined)return n.combatTactics;
 if(a.controller!=='world'||!a.living?.health.hp||a.possession||!s.embodiedAscension||n.militaryStrategy)return false;
 // Registered otherworld people may share a wildlife record. Only their
 // personally learned, compatible paths apply. Their body is unchanged.
 const origin=unpersonified(a)?otherworldOrigin(s,id):null;
 if(unpersonified(a)&&!origin)return false;
 return nativeAttainments(s,id).some(x=>x.stage>0&&(!origin||origin.paths.includes(x.path))&&steepEmbodiedLaw(s,id,x.path));
}

// Consider a counterattack when a cautious defender's restraint has
// repeatedly failed to keep them safe. Judge their own losses alone.
// Harmless contact, a new cue, or injury by someone else is insufficient.
function underPressure(s,id,awareness,opponent){
 const rows=awareness.incoming?.get(opponent);
 if(!rows||rows.length<2||!rows[0].loss||rows[0].controlled)return false;
 let loss=0,hits=0,leaks=0;
 for(const row of rows){
  if(row.controlled||!row.loss)break;
  loss+=row.loss;hits++;
  if(row.guarded)leaks++;
 }
 if(hits<2)return false;
 const actor=s.actors[id],h=actor.living.health,p=actor.agency.personality;
 // A cautious defender can endure more before committing.
 // A succession of breached guards can also make an opening worth taking.
 const margin=Math.max(0,p.caution-p.ambition);
 return loss*100>=h.hp*(8+margin/4)||leaks>=2&&hits*25+p.diligence>=100+margin;
}
// Rank the *actual* counter or release. Familiarity can break a tie, but
// an inappropriate channel or repeatedly ineffective contact cannot earn
// a preference just because the technique has a personal name.
export function practisedPreference(s,a,awareness,p){
 const c=p.t.combat,n=s.actors[a].agency.personality;
 if(c.kind==='strike'){
  if(!preparedCombatAlternative(awareness,p.t,p))return 0;
  const previous=awareness.history.find(e=>e.opponent===c.opponent),method=strikeMethod(p.t);
  if(previous?.method===method&&previous.outcome==='combat-miss')return 0;
  if(repeatedMiss(s,awareness,p.t,undefined,p))return 0;
  return 4+Math.floor(n.diligence/12)+(previous?.outcome==='combat-countered'?Math.floor(n.ambition/5):0);
 }
 const kind=c.kind==='reinforce'?'kinetic':c.against;
 const threat=urgentThreat(s,a,awareness);
 if(!threat||kind!==threat.kind)return 0;
 const recent=awareness.defences?.find(e=>e.opponent===threat.actorId&&e.kind===kind);
 if(recent?.damage&&recent.mode==='counter'&&p.combat.counter?.capacity<recent.damage)return 0;
 return 4+Math.floor(n.diligence/12)+(underPressure(s,a,awareness,threat.actorId)?Math.floor(n.caution/5):0);
}
export function responseOpponents(s,id,awareness){
 const n=s.actors[id]?.agency;
 if(!n||!awareness?.threats?.size||n.combatTactics===false)return [];
 const p=n.personality,known=[...awareness.threats.keys()];
 if(p.ambition>p.caution)return known;
 if(!s.embodiedAscension||n.militaryStrategy||n.goals.some(g=>!g.done&&s.targets[g.targetId]?.combat)||
    !personalDefender(s,id)||activeSurrender(s,id))return [];
 // Once a cautious responder has struck back, wait for fresh aggression
 // before proposing another such strike. No offence is reserved or queued.
 return known.filter(b=>{
  if(!present(s,id,b)||!underPressure(s,id,awareness,b)||activeSurrender(s,b)?.recipient===id)return false;
  const last=awareness.incoming.get(b)[0];
  return !awareness.history.some(e=>e.opponent===b&&e.time>=last.time);
 });
}

// Compare only what this defender actually lost to still-present threats.
// Recent contacts matter more, one severe injury can outweigh repeated
// harmless taps, and a single opponent has no target-selection bonus.
export function threatPriority(s,id,awareness,opponent){
 if(!s.embodiedAscension||awareness?.threats?.size<2||!awareness?.threats?.has(opponent))return 0;
 const h=s.actors[id].living.health;
 const weight=b=>{
  const rows=awareness.incoming?.get(b)??[];
  let recentLoss=0;
  for(const [i,x] of rows.entries())
   recentLoss+=x.loss*(1-(s.time-x.time)/horizon)/(i+1);
  return Math.min(40,Math.floor(80*recentLoss/Math.max(1,h.hp+h.maxHp/4)));
 };
 const danger=weight(opponent);
 if(!danger)return 0;
 let least=danger;
 for(const id of awareness.threats.keys())least=Math.min(least,weight(id));
 return danger-least;
}
function urgentThreat(s,id,awareness){
 let best,rank=-Infinity;
 for(const t of awareness.threats.values()){
  const score=(t.preparing?100:0)+threatPriority(s,id,awareness,t.actorId)-Math.floor((s.time-(t.time??s.time))/6);
  if(!best||score>rank||score===rank&&t.time>best.time){best=t;rank=score;}
 }
 return best;
}

// Count only current, damaging contacts of the same kind. A stop, a
// change of channel or a practice exchange ends that opponent's sequence.
export function repeatedPressure(s,awareness,channel){
 let hits=0,sources=0,peak=0;
 for(const [id,rows] of awareness.incoming??[]){
  if(!awareness.threats.has(id))continue;
  let found=false;
  for(const r of rows){
   if(!r.channel||channel&&r.channel!==channel||r.controlled||!r.loss||s.time-r.time>30)break;
   hits++;found=true;peak=Math.max(peak,r.loss);
  }
  if(found)sources++;
 }
 return {hits,sources,peak};
}
export function combatAwareness(s,a){
 const settled=new Set(),incoming=new Map();let released=false,moved=false,repositioned=false;
 const n=s.actors[a].agency,threats=new Map(),history=[],defences=[],experience=n.combatStyle?new Map():null;
 for(let i=n.memory.length-1;i>=0;i--){
  const e=n.memory[i];
  if(arenaMemory(s,e))continue;
  const left=combatDeparture(a,e);
  if(left){
   if(left===a)moved=true;
   else settled.add(left);
   continue;
  }
  const t=s.targets[e.targetId],c=t?.combat;
  const partner=settledOpponent(s,a,e);
  if(partner){
   if(!moved&&recent(s,e)&&!settled.has(partner)&&!threats.has(partner)&&!history.some(x=>x.opponent===partner)&&
      e.actorId!==a&&e.outcome==='quarter-granted'&&t.location===s.actors[a].location)released=true;
   settled.add(partner);continue;
  }
  // A return to the same ground does not resume an earlier exchange.
  // Reverse order retains fresh aggression against this opponent while
  // leaving every other participant's current pressure intact.
  if(moved||!recent(s,e)||settled.has(e.actorId===a?c?.opponent:e.actorId)){
   // Past committed encounters remain personal experience, not present
   // knowledge of a rival. Sample the latest six contacts of each method
   // from the existing memory owner, without new progression or rewards.
   if(experience&&e.actorId===a&&outgoing.has(e.outcome)){
    const method=t?.context?.actorId===a?strikeMethod(t):null;
    if(method){
     const x=experience.get(method)??{successes:0,failures:0};
     if(x.successes+x.failures<6){
      if(['combat-hit','combat-staggered','combat-defeated'].includes(contactOutcome(e)))x.successes++;
      else x.failures++;
      experience.set(method,x);
     }
    }
   }
   continue;
  }
  if(e.actorId===a&&c?.kind==='reposition'&&['success','party-approach'].includes(e.outcome))repositioned=true;
  if(!['strike','area','control'].includes(c?.kind)&&!(c?.kind==='guard'&&c.redirect===true))continue;
  if(observed.has(e.outcome)&&(c.kind==='guard'&&c.redirect===true||(c.kind==='area'?c.opponents.includes(a):c.opponent===a))&&t.context.actorId===e.actorId&&present(s,a,e.actorId)&&t.location===s.actors[a].location){
   // A controlled demonstration is still remembered. It cannot by itself
   // mobilise an otherwise civilian practitioner for an unrestricted reply.
   if(!n.combatTactics&&(c.forceCap!==undefined||c.outputCap!==undefined))continue;
   const rows=incoming.get(e.actorId)??[];
   if(rows.length<3)rows.push({time:e.time,revision:e.revision,channel:c.damageKind,loss:e.harmTaken??e.defence?.damage??0,
    ...(e.defence?{guarded:true}:{}),...(c.forceCap!==undefined||c.outputCap!==undefined?{controlled:true}:{})});
   incoming.set(e.actorId,rows);
   if(!threats.has(e.actorId))threats.set(e.actorId,{actorId:e.actorId,kind:c.kind==='control'||c.kind==='guard'?'kinetic':c.damageKind,tempo:c.tempo,time:e.time,hit:e.outcome==='attacked-hit',...(t.martialUse||t.martialIntentUse?{martial:true}:{}),...(e.projectionContact?{projectionContact:e.projectionContact}:{}),...(recognizedArcaneLayer(s,a,t)?{arcaneLayerContact:recognizedArcaneLayer(s,a,t)}:{})});
  }
  if(e.defence&&observed.has(e.outcome)&&present(s,a,e.actorId)&&t.location===s.actors[a].location)defences.push({opponent:e.actorId,kind:c.damageKind,...e.defence});
  if(c.kind==='strike'&&outgoing.has(e.outcome)&&e.actorId===a&&t.context.actorId===a&&t.location===s.actors[a].location)history.push({
   opponent:c.opponent,kind:c.damageKind,outcome:contactOutcome(e),time:e.time,...(repositioned?{beforeMove:true}:{}),
   ...(e.partyFollow?{partyFollow:true}:{}),method:strikeMethod(t),targetId:e.targetId,investment:c.investment??1,
   ...(e.strikeContact?{strikeContact:{...e.strikeContact}}:{})});
 }
 // A hostile contextual or renewable native strike initiated by this
 // actor can establish a local engagement. A completed one-shot mission
 // does not. No incoming channel or preparation is invented, and no
 // actor is required to continue: retreat, surrender and expiry still work.
 if(s.embodiedAscension===true&&n.combatTactics&&!unpersonified(s.actors[a])&&n.personality.ambition>n.personality.caution){
  const seen=new Set();
  for(const e of history){
   const id=e.opponent;if(seen.has(id))continue;seen.add(id);
   // A restraint chosen by this actor is not evidence that the partner
   // has turned hostile. Actual return fire is observed independently.
   const strike=s.targets[e.targetId].combat;
   if(e.partyFollow||strike.outputCap!==undefined||strike.forceCap!==undefined)continue;
   const opponent=s.actors[id],offer=opponent?.combatSurrender;
   const recurring=steepEmbodiedLaw(s,a)&&recurringCombat(s.targets[e.targetId])&&!n.goals.some(g=>!g.done&&s.targets[g.targetId]?.combat);
   if(!threats.has(id)&&(e.targetId.startsWith('composed-combat-')||recurring)&&e.outcome!=='combat-defeated'&&present(s,a,id)&&opponent?.living?.health.hp>0&&!(offer?.recipient===a&&offer.until>s.time))threats.set(id,{actorId:id,time:e.time,hit:false,initiated:true});
  }
 }
 // A locally observed defeat ends that remembered threat until a later assault.
 for(const [id,t] of threats)if(history.some(e=>e.opponent===id&&e.outcome==='combat-defeated'&&e.time>=t.time))threats.delete(id);
 for(const e of pursuitContacts(s,a))if(!threats.has(e.actorId))threats.set(e.actorId,{actorId:e.actorId,time:e.time,hit:false});
 return {threats,history,defences,incoming,trails:pursuitTrails(s,a),...(released?{released:true}:{}),...(experience?{experience}:{})};
}
// A response is an intention, not consent to treatment, a sentence or
// a guaranteed capture. The ordinary contact planner checks each option.
export function surrenderResponses(s,a,opponent,wanted){
 if(wanted)return ['capture'];
 const n=s.actors[a].agency,r=n.relationships[opponent],p=n.personality;
 const goodwill=p.compassion+(r?.trust??0)-(r?.resentment??0);
 // A hostile recipient can ignore the offer. An active assault, if any,
 // must still compete normally and actually resolve.
 if(goodwill+p.caution<Math.floor(p.ambition/2))return [];
 if(goodwill>=p.ambition||goodwill>=p.caution+(r?.fear??0))return ['spare'];
 return ['capture','spare'];
}
export function holdResponses(s,a,held,wanted){
 const actor=s.actors[a],n=actor.agency,p=n.personality,h=actor.living.health;
 const injury=Math.floor(100*(h.maxHp-h.hp)/h.maxHp);
 const fatigue=Number.isSafeInteger(h.stamina)?Math.floor(100*(h.maxStamina-h.stamina)/h.maxStamina):0;
 if(held.role==='held'){
  const r=n.relationships[held.holder],fear=r?.fear??0;
  // A person who voluntarily yielded can remain still. A hostile captive
  // may reconsider. Neither a passive turn nor a new promise is charged.
  if(held.acceptedSurrender){
   const defiance=p.ambition+(r?.resentment??0)-(r?.trust??0);
   return defiance>p.caution+Math.floor((injury+fatigue+fear+p.diligence)/2)?['escape']:[];
  }
  const concede=p.caution+Math.floor(injury/2)+Math.floor(fatigue/2)+Math.floor(fear/2)+(held.phase==='captured'?15:0)>p.ambition+Math.floor(p.diligence/3)+45;
  return concede?['surrender','escape']:['escape','surrender'];
 }
 if(held.phase==='bound')return p.compassion>=p.ambition?['release']:[];
 if(wanted)return held.phase==='captured'?['maintain']:held.phase==='pinned'?['capture','maintain']:['pin','maintain'];
 if(held.acceptedSurrender){
  // Preserve an actual custody objective. Without one, the holder can
  // release the prisoner or let temporary restraint lapse without endless
  // renewals treating the same agreement as a fresh physical assault.
  if(n.goals.some(g=>!g.done&&s.targets[g.targetId]?.combat?.mode==='maintain'&&s.targets[g.targetId].combat.opponent===held.victim))return ['maintain'];
  const r=n.relationships[held.victim];
  return p.compassion+injury+fatigue+(r?.trust??0)>=p.caution+(r?.resentment??0)?['release']:[];
 }
 return p.compassion>=p.ambition?['release']:['capture','pin','disarm','maintain'];
}
export function tacticalAllowed(s,a,g,awareness){
 const t=s.targets[g.targetId];
 if(!t)return false;
 if(g.source==='combat'&&!disclosedChorus(s,a,t,awareness))return false;
 if(g.tactic==='retreat')return (awareness.threats.size>0||awareness.released===true)&&t.location===s.actors[a].location;
 if(g.tactic==='pursuit')return awareness.trails.some(x=>x.targetId===g.targetId)&&!awareness.threats.size;
 // No remote pursuit based on hidden enemy coordinates.
 if(t.combat&&t.location!==s.actors[a].location)return false;
 return true;
}
const clamp=(n,min,max)=>Math.max(min,Math.min(max,n));
const costPressure=ownedCostPressure;
// The NPC remembers spending a turn to establish this exact form.
// A credible first use of it matters more than a familiar fallback.
// Losing the opportunity, being intercepted or finding another useful
// response does not force a release or create a guaranteed success.
function freshDeployment(s,a,p){
 const root=p.arcaneUse?.personalProjection??p.technique?.bladeRoot;
 if(!root)return false;
 for(let i=s.actors[a].agency.memory.length-1;i>=0;i--){
  const e=s.actors[a].agency.memory[i];if(!recent(s,e))break;
  if(e.actorId!==a)continue;
  const t=s.targets[e.targetId];
  if(t?.arcaneUse?.projection&&(t.arcaneUse.projection===true?t.arcaneUse.spell:t.arcaneUse.projection)===root||
     t?.martialUse?.technique===root)return false;
  const setup=t?.arcane??t?.martial;
  if(setup?.subject===root&&['sustain-spell','raise-personal-blades'].includes(setup.kind))return e.outcome==='success';
 }
 return false;
}
// The newest successful exchange ends the current run of setbacks.
// Older method-specific evidence is still useful on its own channel.
export function setbacks(awareness,opponent,method){
 const failures=[];
 for(const e of awareness.history){
  if(e.opponent!==opponent||method&&e.method!==method)continue;
  if(!['combat-countered','combat-suppressed','combat-miss'].includes(contactOutcome(e)))break;
  failures.push(e);
  if(failures.length===3)break;
 }
 return failures;
}
// Two misses with the same delivery are still relevant after a different
// technique connects. Moving, making contact or earning a fresh opening
// gives that delivery another chance. Spending more is not a new angle.
// Where separate anatomical attacks have no named form, use their
// distinct target IDs instead of treating all limbs as one unarmed blow.
export function repeatedMiss(s,awareness,t,exactTarget,plan){
 const c=t.combat,method=exactTarget?null:strikeMethod(t);
 if(!exactTarget&&!method||!awareness.threats.has(c.opponent)||c.forceCap!==undefined||c.outputCap!==undefined||
    plan?.combat?.combination?.bonus>0||plan?.combat?.group?.opening)return false;
 if(plan?.combat?.group?.attackerPosition==='flanking'&&
    s.targets[s.actors[t.context.actorId].combatPosition?.targetId]?.combat?.opponent===c.opponent)return false;
 let missed=false;
 for(const e of awareness.history){
  if(e.beforeMove)break;
  if(e.opponent!==c.opponent||e.kind!==c.damageKind)continue;
  if(exactTarget?e.targetId!==exactTarget:e.method!==method)continue;
  const previous=s.targets[e.targetId]?.combat;
  if(previous?.forceCap!==undefined||previous?.outputCap!==undefined)continue;
  if(e.outcome!=='combat-miss')break;
  if(missed)return true;
  missed=true;
 }
 return false;
}
function adaptation(failures,traits){
 return Math.floor(Math.max(0,failures-1)*(traits.diligence+traits.caution)/20);
}
// In the open-space pilot, only already observed and still present
// assailants participate in the choice. Do not inspect their capabilities,
// reserve balances, hidden actors or remote positions.
// The end and midpoint of a long corridor can both overshoot an enemy.
// Project only witnessed positions onto the directed route's integer points.
// Composition still checks knowledge, course, direction, effort and reach.
export function closingPoints(s,a,t,awareness){
 const actor=s.actors[a],pos=actor.combatCoordinates,c=t.combat;
 if(!pos||t.context.requiresKnowledge.some(k=>!actor.knowledge.includes(k)))return [];
 const dx=c.to.x-c.from.x,dy=c.to.y-c.from.y;
 let n=Math.abs(dx),r=Math.abs(dy);
 while(r)[n,r]=[r,n%r];
 if(!n)return [];
 const x=dx/n,y=dy/n,points=new Map();
 for(const id of awareness.threats.keys()){
  const v=s.actors[id]?.combatCoordinates;
  if(!v||!present(s,a,id)||Math.hypot(v.x-pos.x,v.y-pos.y)<=2)continue;
  const k=Math.round(((v.x-pos.x)*x+(v.y-pos.y)*y)/(x*x+y*y));
  if(k<1)continue;
  const to={x:pos.x+k*x,y:pos.y+k*y};
  if(k>1&&Math.hypot(to.x-x-v.x,to.y-y-v.y)<=2){to.x-=x;to.y-=y;}
  if((to.x-c.to.x)*dx+(to.y-c.to.y)*dy>=0)continue;
  points.set(to.x+','+to.y,to);
 }
 return [...points.values()];
}
function spatialChange(s,a,c,awareness){
 if(!s.actors[a].combatCoordinates)return null;
 // The last witnessed projected contact is also a known danger point,
 // even when the practitioner's physical body is elsewhere. It is an
 // observation, not a read of the rival's current private deployment.
 const known=[...awareness.threats.entries()].filter(([b])=>present(s,a,b)).flatMap(([b,cue])=>[s.actors[b].combatCoordinates,cue.projectionContact?.point]).filter(Boolean);
 if(!known.length)return null;
 const nearest=p=>Math.min(...known.map(x=>Math.hypot(p.x-x.x,p.y-x.y)));
 return nearest(c.to)-nearest(c.from);
}
 // Repeated observed failures against a present foe are evidence of danger,
 // not a measurement of its hidden rank. Count only the most recent attempts.
 function failedResistance(awareness){
  return Math.max(0,...[...awareness.threats.keys()].map(id=>setbacks(awareness,id).length));
 }

// Previously acquired expressions and a first proposed personal design
// can compete as reactive preparations. Own proof and authorship precede
// first expression; the native planner owns every additional gate.
export function arcaneTacticalForm(s,a,t){
 const p=t.arcane,m=s.arcane?.[a];
 if(!p||!m||p.law!==m.law||s.embodiedAscension!==true)return null;
 const form={'raise-release':'release','raise-domain':'domain','raise-world':'world','sustain-spell':'projection'}[p.kind];
 if(!form)return null;
 // Ordinary learned sustained circuits are also combat preparation, not
 // only individually shaped projections. A real proven formula is required.
 if(form==='projection'&&!p.expression&&!m.middle?.personalProjections?.[p.subject]){
  const spell=s.arcaneSpells[p.subject],law=s.arcaneLaws[m.law],actor=s.actors[a];
  return !actor.agency?.goals.some(g=>!g.done&&s.targets[g.targetId]?.combat)&&m.circle>=7&&m.spells[p.subject]?.proven&&spell?.sustained&&(!spell.manual||actor.knowledge.includes(spell.manual))&&spell.components.some(k=>law.principles[k]?.applications?.some(x=>['heat','move','bodily-enchantment'].includes(x)))?'sustained':null;
 }
 const records=form==='world'?m.apex?.personalWorlds:form==='release'?m.advanced?.personalReleases:form==='projection'?m.middle?.personalProjections:m.advanced?.personalDomains,x=records?.[p.subject];
 if(x)return form;
 // Conventional learned manifestations are native preparations too.
 // A historical witness of the exact conventional spell is enough;
 // do not demand that every practitioner invent a personal expression.
 const proofs=form==='release'?m.advanced?.releaseProofs:form==='domain'?m.advanced?.domainProofs:form==='world'?m.apex?.worldProofs:null;
 if(!p.expression&&proofs?.includes(p.subject)&&m.advanced?.integrated?.includes(p.subject)&&!s.actors[a].agency?.goals.some(g=>!g.done&&s.targets[g.targetId]?.combat))return form;
 if(!p.expression||!p.subject?.startsWith('original-spell-')||!m.spells[p.subject]?.proven||(form==='projection'?(p.expression.mode==='seed'?!seedFormula(p.subject,s.arcaneSpells[p.subject]):p.expression.mode!=='projection'||!s.arcaneSpells[p.subject]?.sustained):!m.advanced?.integrated?.includes(p.subject))||!s.actors[a].knowledge.includes(s.arcaneSpells[p.subject]?.manual)||!s.world?.entities[p.subject]?.links.some(v=>v.kind==='actor'&&v.id===a))return null;
 return form;
}
// An attained Soul presence can be restored without repeating advancement.
// The native resolver retains anchor, locality, dependency and SU checks.
export function soulTacticalForm(s,a,t){
 const p=t.soul,m=s.souls?.[a],i=['project-soul','incarnate-soul','split-soul','raise-soul-domain'].indexOf(p?.kind);
 return s.embodiedAscension===true&&m&&p?.law===m.law&&i>=0&&m.proofs.length>=9+i&&!s.actors[a].agency?.goals.some(g=>!g.done&&s.targets[g.targetId]?.combat)?['projection','incarnation','split','domain'][i]:null;
}
// Personal style is authored from the whole character (training, experience,
 // temperament, capabilities and objectives), not an extra power or a forced
 // action. The existing planner still decides which methods are feasible.
function styleWeight(weights,key){
 return key&&weights&&Object.hasOwn(weights,key)?weights[key]:0;
}
// Small preferences within the existing choice set. These cannot create
// an attack, bypass willingness, cancel restraint or make a missed shot hit.
function dutyPreference(s,a,g,t,awareness){
 const n=s.actors[a].agency,practice=n.companyPractice??pursuitRole(s.actors[a],a),c=t?.combat;
 if(!practice||n.combatTactics===false||!c||!awareness.threats.size)return 0;
 const guard=c.kind==='guard',attack=c.kind==='strike',team=c.kind==='team',step=c.kind==='reposition';
 if(attack&&setbacks(awareness,c.opponent,strikeMethod(t)).length)return 0;
 switch(practice.approach){
  case 'protect':return team&&c.mode==='cover'?15:guard?7:0;
  case 'rescue':return team&&c.mode!=='opening'?16:step?6:0;
  case 'screen':return team?10:guard?5:0;
  case 'direct':return team&&c.mode==='opening'?14:attack&&c.tempo==='committed'?4:0;
  case 'supply':return team?9:guard?4:0;
  case 'breach':return attack&&c.tempo==='heavy'?9:0;
  case 'contain':return guard&&c.mode==='counter'?11:team?6:0;
  case 'harry':return attack&&c.tempo==='quick'?8:step?5:0;
  case 'evade':return guard&&c.mode==='evade'||step?10:0;
  case 'observe':return guard?6:attack&&c.tempo==='quick'?3:0;
 }
 return 0;
}
export function personalStyleAdjustment(s,a,g,awareness){
 const style=s.actors[a].agency.combatStyle,t=s.targets[g.targetId],c=t?.combat;
 if(!awareness.threats.size||!t)return 0;
 const duty=dutyPreference(s,a,g,t,awareness);
 if(!style)return duty;
 const method=strikeMethod(t);
 // Repeated past contact can build or erode confidence in a technique.
 // This is a small preference, never mastery, access or a damage bonus.
 const experience=method?awareness.experience?.get(method):null;
 let preference=styleWeight(style.methods,baseMethod(t))+(experience?clamp(2*(experience.successes-experience.failures),-12,12):0);
 // A favourite technique is a habit, not immunity to experience. Discount
 // that habit when the actor has actually seen it fail against this opponent.
 if(method&&preference>0){
  const failures=setbacks(awareness,c.opponent,method).length;
  preference=Math.floor(preference*Math.max(0,2-failures)/2);
 }
 if(c){
  preference+=styleWeight(style.actions,c.kind);
  for(const detail of new Set([c.mode,c.tempo].filter(Boolean)))preference+=styleWeight(style.actions,c.kind+':'+detail);
 }else if(g.tactic)preference+=styleWeight(style.actions,'tactic:'+g.tactic);
 else if(recoveryDefinition(s,a,t))preference+=styleWeight(style.actions,'recover');
 else if(g.intent.startsWith('cultivate-')){
  const owner=g.intent.slice('cultivate-'.length),kind=t[owner]?.kind;
  if(kind)preference+=styleWeight(style.actions,'prepare:'+owner+':'+kind);
 }
 return clamp(preference+duty,-40,40);
}
// Only the attacker's recent own contact evidence can justify looking
// for a better-funded alternative. A new effective hit supersedes earlier
// obstruction in that channel. This is not a prediction of enemy defense.
function throughLastBreakthrough(history,opponent,kind,match=()=>true){
 const failures=[];
 for(const e of history){
  if(e.opponent!==opponent||e.kind!==kind||!match(e))continue;
  if(['combat-hit','combat-staggered','combat-defeated'].includes(e.outcome))break;
  if(e.outcome==='combat-countered')failures.push(e);
  if(failures.length===3)break;
 }
 return failures;
}
function witnessedObstruction(awareness,opponent,channel){
 const same=awareness.history.filter(e=>e.opponent===opponent&&e.strikeContact).slice(0,6).filter(e=>e.kind===channel).slice(0,3);
 const latest=same[0]?.strikeContact;
 if(!latest||latest.delivered*2>latest.output)return null;
 const pass=same.findIndex(e=>e.strikeContact.delivered*2>e.strikeContact.output);
 const stopped=pass<0?same:same.slice(0,pass);
 return {amount:Math.max(...stopped.map(e=>e.strikeContact.output-e.strikeContact.delivered)),attempts:stopped.length};
}
export function witnessedCombatObstruction(awareness){
 return awareness.history.some(e=>awareness.threats.has(e.opponent)&&e.strikeContact&&witnessedObstruction(awareness,e.opponent,e.kind));
}
// Keep all lawful actions eligible. This only asks whether a ready action
// already supplies a plausible offensive alternative, so a cheap blocked
// attack or a ready guard no longer hides a real funding shortfall.
export function preparedCombatAlternative(awareness,t,p){
 if(p.reason)return false;
 const c=t.combat;
 if(c?.kind==='area')return true;
 if(c?.kind!=='strike')return false;
 const obstruction=witnessedObstruction(awareness,c.opponent,c.damageKind);
 if(!obstruction)return true;
 const output=p.combat?.physical?.onSuccess?.damage??p.combat?.weapon?.damage??p.combat?.offense?.potentialDamage;
 return !Number.isSafeInteger(output)||output>obstruction.amount;
}
// A failed attempt to draw breath into the core or establish a form
// makes a second attempt under pressure less appealing. Compare the
// actual working across target IDs. A later success clears the penalty.
function preparationRisk(s,a,g,p){
 if(g.source!=='combat'||p.combat||!s.embodiedAscension)return 0;
 const n=s.actors[a].agency;
 const key=g.intent.startsWith('cultivate-')?g.intent.slice(10):p.covenant?.guardian?'covenantUse':null;
 const work=key&&p.t[key];
 if(!work||key==='godhood')return 0;
 let failures=0;
 for(let i=n.memory.length-1;i>=0;i--){
  const e=n.memory[i];if(!recent(s,e))break;
  if(e.actorId!==a||e.intent!==g.intent)continue;
  const previous=s.targets[e.targetId]?.[key];
  if(!previous||previous.kind!==work.kind||previous.subject!==work.subject||previous.site!==work.site||
     previous.expression?.id!==work.expression?.id||previous.pact!==work.pact||previous.guardian?.name!==work.guardian?.name)continue;
  if(e.outcome==='success')break;
  if(e.outcome==='failure'&&++failures===2)break;
 }
 return Math.floor(failures*(n.personality.caution+n.personality.diligence)/5);
}
// A paid release can be worth concentrating, but a more expensive
// version is not necessarily stronger. Compare the same practitioner's
// observed method and channel with its current, fully priced output.
// Returning null keeps the original handling for an untried method,
// a journal without contact figures or an authored combat routine.
function releaseJudgement(s,a,c,p,awareness,trial,output){
 const foe=awareness.threats.get(c.opponent);
 if(!foe||!trial||!Number.isSafeInteger(output)||output<=0||
    !p.combat?.offense||['godhood','patronage'].includes(p.combat.offense.system)||
    c.outputCap!==undefined||c.forceCap!==undefined)return null;
 const previous=s.targets[trial.targetId]?.combat;
 if(previous?.forceCap!==undefined||previous?.outputCap!==undefined)return null;
 const {ambition,caution,diligence}=s.actors[a].agency.personality,extra=(c.investment??1)-1;
 // A miss is evidence about delivery, not a reason to spend yet
 // more of a scarce reserve on the same attempt.
 if(trial.outcome==='combat-miss')return -Math.floor(extra*(diligence+caution)/6);
 const hit=trial.strikeContact;
 if(!hit)return null;
 const advance=clamp((output-hit.output)/hit.output,0,1);
 if(hit.delivered*2<=hit.output){
  // A real breakthrough attempt, as distinct from paying more for a
  // release that cannot exceed the contact already stopped.
  if(advance>0)return Math.floor(advance*(diligence+ambition)/4);
  return -Math.floor(extra*(diligence+caution)/6);
 }
 // Do not read the other combatant's health. A visible recovery
 // interval only matters if this very application can finish in it.
 const finish=s.time+p.action.seconds;
 const opening=!foe.preparing&&foe.time+(tempoProfile(foe.tempo)?.recovery??0)>=finish||
  trial.outcome==='combat-staggered'&&trial.time+4>=finish;
 if(opening||underPressure(s,a,awareness,c.opponent))
  return Math.floor(advance*(ambition+diligence)/5);
 // Preserve a working cadence after effective delivery, particularly
 // for a careful operator or where a heavier release gives little gain.
 return -Math.floor(extra*(diligence+caution)*(2-advance)/8);
}

// An attack can arrive between a feint and the intended follow-up. Once
// that window is gone, repeating the same feint is a poor use of a turn.
// A successful contact or a real attempt to exploit the opening resets
// the preference. A different opponent has its own history.
function feintRisk(s,a,c,p,awareness){
 const actor=s.actors[a],n=actor.agency,{diligence,ambition}=n.personality;
 const follow=p.combat.tempo.recovery;
 if((n.routine?.interval??0)>=follow||
    !canFundExploit(actor,embodiedCapability(s,a).force,p.exertion?.cost??0))return 120;
 for(let i=n.memory.length-1;i>=0;i--){
  const e=n.memory[i];
  const left=combatDeparture(a,e);
  if(!recent(s,e)||left===a||left===c.opponent||settledOpponent(s,a,e)===c.opponent)break;
  if(e.actorId!==a)continue;
  const t=s.targets[e.targetId];
  if(t?.location!==actor.location||t.combat?.opponent!==c.opponent)continue;
  if(t.combat.kind==='strike'&&(e.strikeContact?.delivered>0||t.combat.combination?.mode==='exploit'||t.combat.followUp==='exploit'))break;
  if(t.combat.mode==='feint')return 40+Math.floor((diligence+ambition)/3);
 }
 // Misdirection can correct a miss. It cannot add force to an attack
 // which already landed twice without penetrating the same channel.
 const failure=setbacks(awareness,c.opponent).slice(0,2);
 return failure.length===2&&failure.every(e=>e.kind==='kinetic'&&e.strikeContact?.delivered===0)
  ?Math.floor((diligence+ambition)/3):0;
}

// Three recent encounters with the same attack channel give two observed
// intervals. Weigh a paid recovery against the shorter one. Every local
// attacker matters. Never infer a free action or predict unseen reserves.
function recoveryExposure(s,a,awareness,seconds){
 const h=s.actors[a].living.health;
 let risk=0;
 for(const [id,rows] of awareness.incoming??[]){
  const threat=awareness.threats.get(id);
  if(!threat||threat.preparing||rows.length<3||
     rows.some(x=>x.controlled||!x.loss||!x.channel||x.channel!==threat.kind))continue;
  const [last,mid,first]=rows;
  const gap=Math.min(last.time-mid.time,mid.time-first.time);
  if(gap<=0||s.time-last.time>=gap)continue;
  const overrun=Math.max(0,s.time+seconds-last.time-gap);
  // Guarded wounds are lower bounds on actual exposure. Use only what
  // the actor lost, never the attacker's private output or future choice.
  risk+=Math.min(2,overrun/gap)*(last.loss+mid.loss+first.loss)/(3*h.hp);
 }
 return Math.floor(Math.min(1,risk)*(25+s.actors[a].agency.personality.caution/2));
}

export function tacticalAdjustment(s,a,g,p,awareness){
 return contextualTacticalAdjustment(s,a,g,p,awareness)+personalStyleAdjustment(s,a,g,awareness)-preparationRisk(s,a,g,p);
}
function contextualTacticalAdjustment(s,a,g,p,awareness){
 const actor=s.actors[a],n=actor.agency,h=actor.living.health,c=s.targets[g.targetId].combat,traits=n.personality;
 const hurt=Math.floor(100*(h.maxHp-h.hp)/h.maxHp),threat=awareness.threats.size>0;
 const reputation=knownNativeAchievementPressure(s,a,x=>awareness.threats.has(x.actor));
 const fear=Math.max(reputation,...[...awareness.threats.keys()].map(k=>n.relationships[k]?.fear??0));
 const caution=traits.caution,stress=Math.floor((hurt+caution+fear)/3),exhausted=Number.isSafeInteger(h.stamina)&&h.stamina<=Math.floor(h.maxStamina/10);
 // Recent wounds through one's own actual attempted defences provide
 // evidence that remaining on the defensive is not resolving the threat.
 // Do not use the opponent's unobserved output or read their reserves.
 const open=s.embodiedAscension===true&&!n.goals?.some(g=>!g.done&&s.targets[g.targetId]?.combat);
 const defensivePressure=opponent=>{
  if(!open)return 0;
  const contacts=(awareness.defences??[]).filter(d=>d.opponent===opponent).slice(0,6);
  const wounds=contacts.filter(d=>d.damage>0);
  if(wounds.length<2)return 0;
  return Math.min(100,Math.floor(100*wounds.reduce((sum,d)=>sum+d.damage,0)/h.maxHp)+Math.min(30,5*(wounds.length-1)));
 };
 let score=0,judgement=null;
 if(g.tactic==='pursuit')return traits.ambition-caution-hurt+20-Math.min(20,p.action.seconds)-costPressure(s,a,p);
 // A paid geometric preparation competes with direct action; do not
 // activate or move a projection when a cautious caster prefers safety.
 if(g.tactic==='guardian-request')return 35+Math.floor(caution/2)+Math.floor(traits.diligence/5)-Math.floor(hurt/3)-Math.min(20,p.action.seconds)-costPressure(s,a,p);
 if(g.tactic==='cooperative-request'){
  // Requesting aid competes with an immediate release. A known stopped
  // attack makes coordination attractive, but danger, elapsed time and
  // personal caution can make an immediate defence preferable.
  const failed=failedResistance(awareness);
  const application=g.targetId.endsWith('-prepare')?s.targets[g.targetId.slice(0,-8)]?.combat:null;
  const defensive=application?.kind==='guard'&&[...awareness.threats.values()].some(x=>x.kind===application.against);
  if(application?.kind==='guard'&&!defensive)return -100;
  return 35+Math.floor((defensive?caution:traits.ambition)/3)+failed*Math.floor(traits.diligence/7)-hurt-Math.min(20,p.action.seconds)-costPressure(s,a,p);
 }
 if(g.tactic==='projection-guidance')return 30+Math.floor((traits.ambition-caution)/2)-hurt-Math.min(20,p.action.seconds)-costPressure(s,a,p);
 if(g.tactic==='lattice-restoration')return 45+Math.floor(traits.diligence/5)+Math.floor((traits.ambition-caution)/2)-hurt-Math.min(20,p.action.seconds)-costPressure(s,a,p);
 if(g.tactic==='projection-restoration')return 40+Math.floor((traits.ambition-caution)/2)+Math.floor(traits.diligence/10)-hurt-Math.min(20,p.action.seconds)-costPressure(s,a,p);
 if(g.tactic==='projection-severance')return 70+Math.floor((caution+traits.diligence)/4)-Math.floor(hurt/2)-Math.min(20,p.action.seconds)-costPressure(s,a,p);
 if(g.tactic==='world-layer-resistance')return 65+Math.floor((traits.ambition+traits.diligence)/4)-Math.floor(hurt/2)-Math.min(20,p.action.seconds)-costPressure(s,a,p);
 if(g.tactic==='world-layer-overwrite')return 75+Math.floor((traits.ambition+traits.diligence)/4)-Math.floor(hurt/2)-Math.min(20,p.action.seconds)-costPressure(s,a,p);
 if(g.tactic==='retreat')return hurt+Math.floor(hurt*caution/100)+caution+fear-70-Math.floor(traits.ambition/2)+(exhausted?40:0)+failedResistance(awareness)*Math.floor((caution+traits.diligence)/5)-Math.min(20,p.action.seconds)-costPressure(s,a,p);
 if(!c){
  const d=recoveryDefinition(s,a,s.targets[g.targetId]);
  if(threat&&d&&relevantRecovery(s,a,d,awareness.threats,awareness.recoveryApplications,awareness.nativeOptions,p.action.seconds)){
   const urgency=recoveryUrgency(s,a,d,p);
   // Restore scarce native resources, but expose oneself to the time and
   // actual cost of the chosen action. High balances favour combat instead.
   // A real blocked application can motivate a useful replenishment even
   // when an inexpensive but ineffective attack remains affordable.
   const restores=urgency>0&&(awareness.recoveryApplications??[]).some(x=>recoveryAddressesFailure(s,a,d,awareness.threats,x,p.action.seconds));
   const need=restores&&open&&steepEmbodiedLaw(s,a)?12+Math.min(12,Math.floor(urgency/4)):0;
   // An actually blocked learned technique matters even if a cheap
   // fallback is affordable. Existing costs and personal priorities
   // still decide whether to take the restoration interval.
   const operational=restores&&open&&steepEmbodiedLaw(s,a)&&
    (awareness.recoveryApplications??[]).some(x=>isCombatConditionFailure(x.reason)&&recoveryAddressesFailure(s,a,d,awareness.threats,x,p.action.seconds))
    ?Math.floor(urgency*traits.diligence/400):0;
   // The actor need not expend the last affordable release before
   // considering maintenance. Credit only a real increase in the owned
   // release budget after the prepared recovery's own resource debits.
   const additional=open&&steepEmbodiedLaw(s,a)?recoveryFundingOpportunity(s,a,d,p,awareness.recoveryBudgets,awareness.recoveryApplications):0;
   const exposure=open&&steepEmbodiedLaw(s,a)?recoveryExposure(s,a,awareness,p.action.seconds):0;
   const maintenance=additional?10+Math.floor(traits.diligence/5)+8*additional:0;
   const opening=activeRecovery(s,a),remaining=opening?opening.until-s.time:0;
   // An independently chosen native replenishment can use an existing
   // exertion interval instead of spending it on an empty breath. This
   // only ranks a feasible, useful action that completes inside the
   // actual opening. Its original cost, roll and time remain unchanged;
   // stagger, major wounds and depleted stamina still favour safety.
   const spareOpening=open&&steepEmbodiedLaw(s,a)&&opening?.cause==='exertion'&&p.action.seconds<=remaining&&urgency>0&&hurt<25&&(!Number.isSafeInteger(h.stamina)||h.stamina>Math.floor(h.maxStamina/2));
   if(spareOpening)return 70+2*Math.min(30,remaining)+Math.min(12,Math.ceil(urgency/4))+maintenance-costPressure(s,a,p)-exposure;
   return urgency+need+operational+maintenance+Math.floor(caution/5)-35-Math.min(20,p.action.seconds)-costPressure(s,a,p)-exposure;
  }
  if(threat&&s.embodiedAscension===true&&(s.targets[g.targetId].arcane?.kind==='form-mana-barrier'||s.targets[g.targetId].soul?.kind==='raise-soul-ward'||s.targets[g.targetId].dimensional?.kind==='raise-boundary'&&!p.dimensional?.proof||s.targets[g.targetId].transmutation?.kind==='activate-adaptation'&&s.transmutation[a]?.proofs.includes('adaptation'))){
   const channels=s.targets[g.targetId].arcane?['magical']:s.targets[g.targetId].soul?['spiritual','kinetic'].filter(kind=>soulWardChannel(s,a,kind)):s.targets[g.targetId].transmutation?[s.targets[g.targetId].transmutation.subject]:['kinetic','magical'],matched=[...awareness.threats.values()].some(x=>channels.includes(x.kind));
   // A funded continuing ward is worth more than a single interception,
   // particularly to a cautious practitioner. Funding and formation time
   // still compete with immediate defence and other goals.
   return matched?65+Math.floor(caution/2)-costPressure(s,a,p)-Math.min(20,p.action.seconds):-100;
  }
  if(threat&&p.covenant?.guardian&&reactiveGuardian(s,a,s.targets[g.targetId],awareness.threats))
   return 65+Math.floor(caution/2)+Math.floor(traits.diligence/6)-costPressure(s,a,p)-Math.min(20,p.action.seconds);
  const personal=threat&&g.source==='combat'?personalPreparationScore(s,a,s.targets[g.targetId],p,awareness):null;
  if(personal!==null)return personal-costPressure(s,a,p)-Math.min(20,p.action.seconds);
  const soulForm=soulTacticalForm(s,a,s.targets[g.targetId]);
  if(threat&&soulForm){
   if(traits.ambition<=caution)return -100;
   return 36+Math.floor(traits.ambition/2)+Math.floor(traits.diligence/5)+5*['projection','incarnation','split','domain'].indexOf(soulForm)-Math.floor(hurt/2)-costPressure(s,a,p)-Math.min(20,p.action.seconds);
  }
  const arcaneForm=arcaneTacticalForm(s,a,s.targets[g.targetId]);
  if(threat&&arcaneForm){
   const magical=[...awareness.threats.values()].some(x=>x.kind==='magical');
   if(arcaneForm==='sustained'){
    // Do not prepare an ordinary local circuit against a foe outside its
    // normal direct casting reach. A known mobile or remote manifestation
    // may instead offer a real response through its own geometry.
    const pos=actor.combatCoordinates;
    const local=[...awareness.threats.keys()].some(id=>{const q=s.actors[id]?.combatCoordinates;return !pos||!q||Math.hypot(pos.x-q.x,pos.y-q.y)<=30;});
    if(!local||traits.ambition<=caution)return -100;
    const m=s.arcane[a],personal=Object.entries(m.spells).some(([id,x])=>x.proven&&id.startsWith('original-spell-')&&(m.advanced?.integrated?.includes(id)||s.arcaneSpells[id]?.sustained)&&(!s.arcaneSpells[id]?.manual||actor.knowledge.includes(s.arcaneSpells[id].manual)));
    // A generic sustained circuit remains an option, but does not receive
    // a preparation preference over an owned specialised expression.
    return 30+Math.floor(traits.ambition/2)+Math.floor(traits.diligence/5)-Math.floor(hurt/2)-(personal?35:0)-costPressure(s,a,p)-Math.min(20,p.action.seconds);
   }
   if(!magical&&traits.ambition<=caution)return -100;
   const target=s.targets[g.targetId].arcane,m=s.arcane[a],records=arcaneForm==='world'?m.apex?.personalWorlds:arcaneForm==='release'?m.advanced?.personalReleases:arcaneForm==='projection'?m.middle?.personalProjections:m.advanced?.personalDomains,learned=arcaneForm==='projection'?records?.[target.subject]?.uses>0:records?.[target.subject]?.witnessed.includes(target.subject)||!target.expression&&!records?.[target.subject];
   // Novel expression has an uncertainty cost. Temperament distinguishes
   // spatially distributed preparation from a mobile close-body mantle.
   const style=target.expression?.mode==='relay'?Math.floor((caution-traits.ambition)/8):0;
   return 35+Math.floor(traits.ambition/2)+Math.floor(traits.diligence/5)+(magical&&['domain','world'].includes(arcaneForm)?Math.floor(caution/3):0)+(learned?5:-5)+style-costPressure(s,a,p)-Math.min(20,p.action.seconds);
  }
  if(threat&&s.embodiedAscension===true&&(s.targets[g.targetId].mysticism?.kind==='sanctify'||s.targets[g.targetId].godhood?.kind==='fortify-manifestation')){
   return [...awareness.threats.values()].some(x=>['magical','spiritual'].includes(x.kind))?60+Math.floor(caution/2)-costPressure(s,a,p)-Math.min(20,p.action.seconds):-100;
  }
  if(threat&&s.embodiedAscension===true&&s.targets[g.targetId].martial?.kind==='raise-personal-blades'){const method=s.martialTechniques[s.targets[g.targetId].martial.subject],effect=method?.bladeConcept?.effect,kinetic=[...awareness.threats.values()].some(x=>x.kind==='kinetic'),crowd=awareness.threats.size>=2;const guarded=[...awareness.threats.keys()].some(id=>s.actors[id]?.combatGuard?.until>s.time);const martial=[...awareness.threats.values()].some(x=>x.martial||x.martialPreparation);if(method?.bodyForm?.focus==='guard'&&!kinetic&&(!open||traits.ambition<=caution))return -100;if(effect&&!((kinetic&&(bladeConceptAllows(s,method,'ward')||bladeConceptAllows(s,method,'redirection')))||(crowd&&bladeConceptAllows(s,method,'sweep'))||(guarded&&bladeConceptAllows(s,method,'sever'))||(martial&&bladeConceptAllows(s,method,'hunger'))||(threat&&bladeConceptAllows(s,method,'binding'))||(threat&&bladeConceptAllows(s,method,'displacement'))))return -100;return 35+Math.floor(traits.ambition/2)+Math.floor(traits.diligence/5)+(effect==='ward'||method?.bodyForm?.focus==='guard'?Math.floor(caution/4):effect==='sweep'?10:0)-costPressure(s,a,p)-Math.min(20,p.action.seconds);}
  if(threat&&open&&sacredRenewal(s,a,s.targets[g.targetId],awareness))return 40+Math.floor(traits.ambition/2)+Math.floor(traits.diligence/5)-Math.floor(hurt/3)-costPressure(s,a,p)-Math.min(20,p.action.seconds);
  if(threat&&s.embodiedAscension===true&&(s.targets[g.targetId].mysticism?.kind==='manifest'||s.targets[g.targetId].godhood?.kind==='manifest-authority'))return 35+Math.floor(traits.ambition/2)+Math.floor(traits.diligence/5)-costPressure(s,a,p)-Math.min(20,p.action.seconds);
  if(threat&&protectiveCarapace(s,a,s.targets[g.targetId],awareness))return 60+Math.floor(caution/2)+Math.floor(traits.diligence/6)-costPressure(s,a,p)-Math.min(20,p.action.seconds);
  if(threat&&s.embodiedAscension===true&&s.targets[g.targetId].transmutation?.kind==='activate-metamorphosis'&&s.transmutation[a]?.proofs.includes('metamorphosis')){
   return 35+Math.floor(traits.ambition/2)+Math.floor(traits.diligence/5)-Math.floor(caution/4)-costPressure(s,a,p)-Math.min(20,p.action.seconds);
  }
  if(threat)score+=g.intent==='rest'||g.intent==='treat'?hurt-25:-35;return score-costPressure(s,a,p);
 }
 if(c.kind==='recover'){
  const opening=activeRecovery(s,a);
  if(opening){
   const remaining=opening.until-s.time;
   // A ten-second breath may waste most of a two-second exertion
   // opening. Prefer recovering just long enough to act again, unless
   // low endurance or meaningful physical healing justifies the time.
   // Explicit authored routines and existing campaign laws are unchanged.
   const extended=Math.max(0,p.action.seconds-remaining);
   const depleted=Number.isSafeInteger(h.stamina)&&h.stamina<=Math.floor(h.maxStamina/4);
   const healing=Math.floor(100*(p.combat?.hpGain??0)/h.maxHp);
   const delay=open&&steepEmbodiedLaw(s,a)&&!depleted?Math.max(0,Math.min(30,3*extended)-healing):0;
   return 70+Math.min(30,remaining)*2-costPressure(s,a,p)-delay;
  }
  const healing=p.combat?.hpGain??0,stamina=p.combat?.staminaGain??0;
  const lowStamina=stamina>0&&h.stamina<=Math.floor(h.maxStamina/4);
  if(!lowStamina&&!healing)return -100;
  const urgency=s.embodiedAscension===true&&lowStamina?Math.max(0,25-Math.floor(100*h.stamina/h.maxStamina))*3:0;
  // A large absolute wound is not evidence that an ineffective breath
  // is worth spending another combat turn. Preserve the established
  // recovery preference for authored routines and legacy laws; independent
  // steep-law actors judge how much this actual interval can repair.
  const recoveryValue=healing?Math.floor(100*healing/Math.max(1,s.embodiedAscension===true?h.maxHp:h.maxHp-h.hp))+(open&&steepEmbodiedLaw(s,a)?Math.min(Math.floor(hurt*caution/100),Math.ceil(400*healing/h.maxHp)):Math.floor(hurt*caution/100)):0;
  // A real recovery interval can offset repeated peer contact even when
  // its gain is a small fraction of a mature body's enormous HP pool.
  // Compare only experienced wounds, never the rival's unobserved power.
  const wounds=(awareness.defences??[]).filter(d=>awareness.threats.has(d.opponent)&&d.damage>0).slice(0,4);
  const observed=wounds.length?wounds.reduce((sum,d)=>sum+d.damage,0)/wounds.length:0;
  const repairPressure=open&&steepEmbodiedLaw(s,a)&&observed>0&&healing>0
   ?Math.floor(Math.min(1,healing/observed)*(20+caution/4)):0;
  const exposure=open&&steepEmbodiedLaw(s,a)&&!unpersonified(actor)?recoveryExposure(s,a,awareness,p.action.seconds):0;
  return (lowStamina?45:0)+Math.floor(caution/4)+urgency+recoveryValue+repairPressure-Math.min(20,p.action.seconds)-exposure;
 }
 if(c.kind==='reposition'){
  const change=spatialChange(s,a,c,awareness);
  if(change===null||change===0)return -90-costPressure(s,a,p);
  // Distance has not bought safety if repeated contacts penetrated our
  // own defences. A willing combatant with no usable ranged reply can
  // close again rather than retreating indefinitely under the same fire.
  const pressed=open&&g.source==='combat'&&awareness.rangedReplies&&!exhausted&&traits.ambition>caution&&
   [...awareness.threats.keys()].some(id=>!awareness.rangedReplies.has(id)&&
    awareness.defences.filter(d=>d.opponent===id).slice(0,4).filter(d=>d.damage>0).length>=2);
  const retreat=!pressed&&(hurt>=40||exhausted||failedResistance(awareness)>=2);
  if(open&&g.source==='combat'){
   if(pressed&&change<0)score+=Math.floor((traits.diligence+traits.ambition)/4);
   // A return to the same exposed ground after an immediate pursuit
   // buys little. A fresh exchange from there may justify moving again.
   if(change>0){
    // Consecutive withdrawals that have already been run down reveal
    // an ineffective escape. Reconsider defence, recovery and engagement
    // instead of shuttling back to ground we just abandoned.
    let lost=0;
    for(let i=n.memory.length-1;i>=0;i--){
     const e=n.memory[i];if(!recent(s,e))break;
     if(e.actorId!==a)continue;
     const move=s.targets[e.targetId]?.combat;
     // A hurried guard after being caught is not evidence of escape.
     if(move?.kind==='guard')continue;
     if(move?.kind!=='reposition'||e.outcome!=='success')break;
     const retrace=move.from.x===c.to.x&&move.from.y===c.to.y;
     if(retrace)return -50;
     if(++lost>=2)break;
    }
    const caught=lost&&[...awareness.threats.keys()].some(id=>{
     const v=s.actors[id]?.combatCoordinates;
     return v&&present(s,a,id)&&Math.hypot(v.x-c.from.x,v.y-c.from.y)<=2;
    });
    if(caught&&!activeRecovery(s,a))return -50;
    score-=lost*Math.floor((traits.diligence+caution+hurt)/3);
   }
   if(!retreat&&change<0){
    const visible=[...awareness.threats.keys()].filter(b=>present(s,a,b)).map(b=>s.actors[b].combatCoordinates).filter(Boolean);
    const gap=point=>Math.min(...visible.map(v=>Math.hypot(v.x-point.x,v.y-point.y)));
    if(gap(c.from)<=2)return -50;
    // Prefer completing an approach to melee range over partial
    // advances. Being in reach is still not a successful strike.
    if(gap(c.to)<=2)score+=Math.floor(traits.diligence/4);
   }
  }
  const preference=retreat?caution+hurt+fear:traits.ambition-caution;
  // Choose an available authored route, not a teleport or guaranteed
  // escape. Time and physical expenditure still compete with striking.
  score+=(change>0?(retreat?preference:Math.max(-50,-preference)):(retreat?-preference:35+preference));
 }else if(c.kind==='team'){
  // Explicit ally-support goals express cooperation; never infer a private alliance.
  if(c.mode==='cover')score+=Math.floor(traits.compassion/2)+(threat?10:0)-Math.floor(hurt/3);
  else score+=Math.floor(traits.diligence/3)+(threat?15:0);
 }else if(c.kind==='position'){
  score+=c.mode==='soul-veiled'?([...awareness.threats.values()].some(x=>x.kind==='spiritual')?stress+Math.floor(caution/4):-60):c.mode==='sheltered'?(threat?stress+Math.floor(hurt/2):0):(awareness.threats.has(c.opponent)?20:0)+Math.floor((traits.ambition-caution)/5);
 }else if(c.kind==='reinforce'){
  score+=threat?15+Math.floor(traits.ambition/3):-60;
 }else if(c.kind==='guard'){
  if(threat){score+=20+stress;const latest=urgentThreat(s,a,awareness);
   if(c.mode==='counter')score+=c.against===latest.kind?45:-35;
   if(c.mode==='brace'&&latest.kind==='kinetic')score+=10;
   if(open&&p.combat?.interceptions&&!s.targets[g.targetId].beastUtility){
    const {hits,sources,peak}=repeatedPressure(s,awareness,c.against);
    if(c.hold){
     // A longer plant is worth considering if pressure comes from
     // different attackers and there is effort left to escape.
     score+=sources>=2&&!exhausted&&h.stamina>=2*(p.exertion?.cost??10)?Math.floor(caution/4)+6:-30;
    }else if(c.against===latest.kind&&hits>=2){
     // No reward for unused streams when the first blow is likely
     // to consume the whole ward, or for more streams than needed.
     const spare=Math.max(0,p.combat.reserve-peak);
     const further=Math.min(hits,p.combat.interceptions)-1;
     score+=Math.floor((caution+traits.diligence)*Math.min(further,spare/peak)/8);
    }
   }
   if(c.mode==='evade'&&hurt>40)score+=15;
   // Recent experienced penetration of this defence reduces confidence in
   // repeating it. Read only the actor's own observed wounds, not incoming
   // hidden output or another actor's reserves. A cautious or stubborn
   // practitioner may still prefer defence; no forced action switch.
   if(s.embodiedAscension===true){
    const trials=(awareness.defences??[]).filter(d=>d.opponent===latest.actorId&&d.kind===latest.kind&&d.mode===c.mode).slice(0,3);
    // A sound stop ends the run of breaches for this particular
    // response. A different assailant, guard or channel cannot erase it.
    const penetrated=[];
    for(const d of trials){if(!d.damage)break;penetrated.push(d);}
    if(open&&steepEmbodiedLaw(s,a)&&c.mode==='counter'&&c.against===latest.kind&&p.combat?.counter){
     // A stronger, genuinely funded counter can be worth preparing after
     // weaker stances or wards leaked damage. The prepared capacity comes
     // from the native planner, so no additional interception is created.
     const wounds=(awareness.defences??[]).filter(d=>d.opponent===latest.actorId&&d.kind===latest.kind&&d.damage>0).slice(0,3);
     if(wounds.length){
      const need=Math.max(...wounds.map(d=>d.damage));
      score+=Math.floor(Math.min(1,p.combat.counter.capacity/need)*(15+caution/4));
      if(p.combat.counter.system!=='godhood'&&need>=h.hp){
       // Actual suffered harm, not an opponent's undisclosed stats.
       // A funded typed interception which could prevent another lethal
       // contact matters more than merely choosing a larger attack.
       const prevented=counterAbsorption(p.combat.counter,need,latest.kind);
       if(need-prevented<h.hp)score+=Math.floor((45+caution/2)*prevented/need);
      }
     }
     // A paid Runic circuit's own capacity is known to its operator.
     // Distinguish a dedicated interception from a warming circuit
     // without consulting the opponent's undisclosed output. The body
     // and observed wounds give a bounded reference, not a damage roll.
     if(p.combat.counter.system==='runic'){
      const load=Math.max(1,h.maxHp,...wounds.map(d=>d.damage));
      const capacity=p.combat.counter.capacity;
      const stopped=counterAbsorption(p.combat.counter,load,latest.kind);
      score+=Math.floor((15+caution/3)*stopped/load+15*capacity/(capacity+load));
      // A genuinely reusable paid ward can be worth a turn when the
      // practitioner has already suffered serious harm. No forced choice,
      // guessed opponent output, or extra capacity enters this preference.
      if(p.combat.reserve>0)score+=Math.floor(Math.min(50,hurt)*(stopped/load)*(1+caution/100));
     }
    }
    if(c.mode==='counter'&&p.combat?.counter&&p.combat.counter.system!=='godhood'&&penetrated.length&&(c.investment??1)>1&&!n.goals.some(g=>!g.done&&s.targets[g.targetId]?.combat)){
     // The practitioner knows its own proposed capacity and the wounds
     // suffered through earlier counters. Stronger feasible investment
     // competes with movement, recovery and offense, rather than
     // automatically repeating the weakest interception.
     const need=Math.max(1,...penetrated.map(d=>d.damage));
     const capacity=p.combat.counter.capacity;
     score+=Math.min(35,Math.floor(12*(c.investment-1)*(traits.diligence+caution)/100)+Math.min(12,Math.floor(12*capacity/need)));
    }
    // A single severe penetration is already meaningful evidence.
    // Small wounds need repeated failures to outweigh a sound defence.
    if(penetrated.length){
     const loss=penetrated.reduce((sum,d)=>sum+d.damage,0);
     const severity=Math.min(45,Math.floor(100*loss/h.maxHp));
     score-=Math.min(75,severity+Math.floor((penetrated.length-1)*(traits.diligence+traits.ambition)/6));
    }
    // A guarded opponent that continues taking substantial harm should
    // weigh the opportunity cost of another defensive turn. Daring actors
    // value changing course more, without eliminating cautious defence.
    score-=Math.floor(defensivePressure(latest.actorId)*Math.max(0,traits.ambition-caution/2)/100);
   }
   if(s.embodiedAscension===true&&latest.martialPreparation&&c.mode==='counter'&&p.combat?.counter?.system==='martial'){
    // Judge the capacity of one's own prepared interception relative to
    // one's own durable body, not the undisclosed attack output. Visible
    // concentration and caution may justify committing additional force.
    const resistance=Math.max(1,embodiedCapability(s,a).resistance);
    const strength=Math.min(100,Math.floor(100*p.combat.counter.capacity/resistance));
    score+=Math.floor(strength*(latest.concentrated?80:35)/100)+Math.floor(caution/4);
   }
   // Only the actor's own existing paid ward informs this preference.
   // An imminent visible cast, a depleted barrier or serious injury can
   // still make a separate interception the sensible choice.
   const barrier=s.arcane?.[a]?.barrier;
   const soul=s.souls?.[a],funded=latest.kind==='magical'&&barrier?.until>s.time&&barrier.remaining>0&&actor.mana>=2&&s.arcane[a].stability||soulWardChannel(s,a,latest.kind)&&soul?.ward?.until>=s.time&&soul.su>=2||['kinetic','magical'].includes(latest.kind)&&!!prepareDimensionalWard(s,a,{location:actor.location},0)||!!latest.kind&&prepareBiologicalProtection(s,a,{location:actor.location},0)?.adapt===latest.kind||sacredProtectionCapacity(s,a,latest.kind)>0||covenantProtectionCapacity(s,a,latest.kind)>0||divineProtectionCapacity(s,a,latest.kind)>0;
   if(s.embodiedAscension===true&&!latest.preparing&&funded)
    score-=Math.max(0,30-Math.floor(caution/5)-Math.floor(hurt/3));
  }else score-=15;
 }else if(c.kind==='area'){
  const known=c.opponents.filter(id=>awareness.threats.has(id));score+=Math.min(50,known.length*15)-Math.floor(hurt*caution/150);
 }else if(c.kind==='control'){
  if(open&&g.source==='combat'&&c.mode==='feint'&&p.combat?.feint&&steepEmbodiedLaw(s,a))score-=feintRisk(s,a,c,p,awareness);
  if(c.mode==='surrender')score+=caution+hurt+fear-traits.ambition;
  if(['feint','grapple','disarm','sever-guard','devour-vital','bind-intent','displace-intent'].includes(c.mode)&&awareness.threats.has(c.opponent)){
   score+=Math.floor((traits.ambition+caution)/4);
   if(c.mode==='displace-intent')score+=Math.floor((caution+traits.compassion)/5);
   // Actual blocked contact can justify switching to restraint instead of
   // striking harder. Individual caution, compassion and diligence affect
   // that preference. The physical contest still determines feasibility.
   if(c.mode==='grapple'||c.mode==='bind-intent'){
    if(c.mode==='bind-intent')score+=Math.floor(traits.compassion/4);
    const blocked=setbacks(awareness,c.opponent).filter(e=>contactOutcome(e)==='combat-countered').length;
    score+=Math.floor(blocked*(traits.compassion+traits.diligence)/12);
   }
  }
  if(c.mode==='capture'&&p.combat.acceptedSurrender)score+=traits.compassion+traits.ambition;
 }else if(c.kind==='strike'){
  const foe=awareness.threats.get(c.opponent),rel=n.relationships[c.opponent];
  if(foe){score+=25+Math.floor((rel?.resentment??0)/4)+threatPriority(s,a,awareness,c.opponent);
   if(open)score+=Math.floor(defensivePressure(c.opponent)*Math.max(0,traits.ambition-caution)/100);
   const until=foe.time+(tempoProfile(foe.tempo)?.recovery??0);
   if(!foe.preparing&&until>=s.time+p.action.seconds&&
      (!open||!steepEmbodiedLaw(s,a)||preparedCombatAlternative(awareness,s.targets[g.targetId],p))){
    // Actual observed openings plus earned reflexes, not a free earlier
    // turn. Initiative depends on motive; a hesitant actor may decline.
    const body=embodiedCapability(s,a);
    const initiative=Math.floor((traits.ambition-traits.caution)/10);
    score+=25+initiative+Math.min(8,body.reflexes??0);
    // Value an earned opening after successive wounds, only if this
    // actual response can land in time. Caution, exhaustion and a failed
    // approach still count against pressing the advantage.
    if(open&&!exhausted&&underPressure(s,a,awareness,c.opponent))
     score+=Math.floor((traits.diligence+traits.ambition)/5);
   }
  }
  if(open&&g.source==='combat'&&freshDeployment(s,a,p)&&preparedCombatAlternative(awareness,s.targets[g.targetId],p))
   score+=Math.floor((traits.diligence+traits.ambition-caution)/4);
  const method=strikeMethod(s.targets[g.targetId]);
  const failures=setbacks(awareness,c.opponent);
  const stopped=failures.filter(e=>contactOutcome(e)!=='combat-miss');
  const recentAttempt=awareness.history.find(e=>e.opponent===c.opponent&&e.kind===c.damageKind&&(!method||!e.method||e.method===method));
  // A known channel obstruction remains a caution even when changing
  // formulae; ordinary misses only tell us about the attempted method.
  if(method&&!recentAttempt&&stopped.some(e=>e.kind===c.damageKind))score-=10;
  if(recentAttempt?.outcome==='combat-countered')score-=35-12*((c.investment??1)-1);
  if(recentAttempt?.outcome==='combat-suppressed')score-=40-8*((c.investment??1)-1);
  // Known alternative channels are considered from one's own observed results,
  // never a target's private susceptibility or current resource balance.
  if(stopped.some(e=>e.kind!==c.damageKind)&&!recentAttempt){
   score+=12;
   // A demonstrated obstruction to one channel is more useful than
   // absolute bodily force. A willing, experienced practitioner should
   // try a different owned channel before another speculative physical
   // blow. Keep the preference modest, only after observed failure,
   // and leave cautious defence, surrender and funding in competition.
   if(open&&steepEmbodiedLaw(s,a)&&p.combat?.offense&&traits.ambition>caution){
    const failed=stopped.filter(e=>e.kind!==c.damageKind).length;
    score+=Math.min(30,Math.floor(failed*(traits.diligence+traits.ambition-caution)/8));
   }
  }
  if(recentAttempt?.outcome==='combat-miss'){
   score-=15;
   if(open&&g.source==='combat'&&!unpersonified(actor)&&repeatedMiss(s,awareness,s.targets[g.targetId],undefined,p))
    score-=Math.floor((traits.diligence+caution)/4);
  }
  const learning=adaptation(failures.length,traits);
  if(recentAttempt&&['combat-countered','combat-suppressed','combat-miss'].includes(recentAttempt.outcome))score-=learning;
  else if(!recentAttempt)score+=learning;
  if(recentAttempt?.outcome==='combat-hit')score+=8;
  // Compare the practitioner's own known failed paid releases with
  // today's feasible application, never the rival's hidden resistance.
  // A substantially stronger application deserves a fresh attempt,
  // rather than repeatedly choosing nominally cheap stopped attacks.
  // Compare our own lawful prepared output, not predicted damage after
  // the opponent's hidden defences. A serious committed practitioner
  // values stronger delivery, while caution, duration and reserve costs
  // still compete through the existing tactical score.
  const offense=p.combat?.offense,steep=steepEmbodiedLaw(s,a);
  // Compare the actual prepared impact, including an ordinary embodied
  // blow or weapon carrier. A low-output native formula must not gain
  // preference merely because it has an offense record, while a more
  // powerful physical contact is invisible to the scoring function.
  // Neither comparison reads an opponent's hidden resistance or reserves.
  // On older scales, only count the extra bodily delivery when the actor
  // has trained that carrier. A new manoeuvre still competes at native value.
  const output=steep||p.combat?.imbuement&&p.combat.fighting?.bonus?p.combat?.physical?.onSuccess?.damage??p.combat?.weapon?.damage??offense?.potentialDamage:offense&&(p.combat.weapon?.damage??offense.potentialDamage);
  if(s.embodiedAscension===true&&threat&&Number.isSafeInteger(output)&&output>0&&(offense?.system!=='godhood'||steepEmbodiedLaw(s,a,'godhood'))){
   const resolveWeight=Math.max(0,traits.ambition-Math.floor(caution/2));
   const scale=steep?Math.max(1,8*embodiedCapability(s,a).force):Math.max(1,h.maxHp/16);
   score+=Math.min(48,Math.floor(24*Math.log2(1+output/scale)*resolveWeight/100));
  }
  // Compare witnessed contact against the actual output of a newly
  // prepared attack. A different quick blow is not a meaningful response
  // to a stronger blow that already failed against this channel.
  // This is a preference, not a damage prediction or a permanent immunity:
  // old evidence expires, guards change, and different channels compete.
  if(open&&steep&&threat&&Number.isSafeInteger(output)&&output>0){
   const contacts=awareness.history.filter(e=>e.opponent===c.opponent&&e.strikeContact).slice(0,6);
   const same=contacts.filter(e=>e.kind===c.damageKind).slice(0,3);
   const resolveWeight=Math.floor((traits.diligence+caution+traits.ambition)/3);
   const latest=same[0]?.strikeContact;
   const obstruction=witnessedObstruction(awareness,c.opponent,c.damageKind);
   if(obstruction){
    const witnessed=obstruction.amount;
    if(output<=witnessed){
     const deficit=Math.floor(100*(witnessed-output)/Math.max(1,witnessed));
     score-=Math.floor(Math.min(95,25+15*obstruction.attempts+deficit/2)*resolveWeight/100);
    }else{
     const improvement=Math.min(100,Math.floor(100*(output-witnessed)/Math.max(1,witnessed)));
     score+=Math.floor((12+improvement/3)*resolveWeight/100);
    }
   }else if(latest&&latest.delivered>0&&method===same[0].method){
    // A demonstrated effective release remains a reasonable choice even
    // when its earlier interception was classified as a counter.
    score+=Math.floor(12*latest.delivered/latest.output);
   }else if(!latest&&contacts.some(e=>e.strikeContact.delivered===0)){
    score+=Math.floor(resolveWeight/5);
   }
  }
  if(open&&steep&&method&&recentAttempt?.method===method)judgement=releaseJudgement(s,a,c,p,awareness,recentAttempt,output);
  const ownUse=s.targets[g.targetId].martialUse;
  // A failed quick contact can justify a committed or heavy delivery.
  // Compare the actor's own past attempts, not the rival's hidden defences.
  if(judgement===null&&s.embodiedAscension===true&&p.combat?.offense?.system==='martial'&&ownUse&&!['projection','intent','manifestation'].includes(ownUse.application)&&!c.weapon){
   const weight=tempo=>({quick:1,committed:2,heavy:3})[tempo]??1;
   const stopped=throughLastBreakthrough(awareness.history,c.opponent,c.damageKind);
   const previous=Math.max(0,...stopped.map(e=>{const t=s.targets[e.targetId];return t?.martialUse&&!['projection','intent','manifestation'].includes(t.martialUse.application)&&!t.combat.weapon?weight(t.combat.tempo):0;}));
   if(previous>0&&weight(c.tempo)>previous)score+=Math.floor(25+(traits.ambition+traits.diligence)/6);
  }

  if(judgement===null&&s.embodiedAscension===true&&p.combat?.offense?.system==='martial'&&['projection','intent','manifestation'].includes(ownUse?.application)){
   const stopped=throughLastBreakthrough(awareness.history,c.opponent,c.damageKind);
   const previous=stopped.map(e=>{
    const u=s.targets[e.targetId]?.martialUse;
    return ['projection','intent','manifestation'].includes(u?.application)?(s.martialTechniques[u.technique]?.vitalCost??0)*e.investment:0;
   });
   const attempted=Math.max(0,...previous),energy=(s.martialTechniques[ownUse.technique]?.vitalCost??0)*(c.investment??1);
   if(attempted>0){
    const improvement=Math.floor(100*(energy-attempted)/attempted);
    score+=improvement>0?Math.min(55,18+Math.floor(improvement*(traits.diligence+traits.ambition)/400)): -Math.floor((traits.diligence+traits.ambition)/8);
   }
  }
  // All other native methods can also concentrate a known failed release.
  // Only the actor's own observed method and investment enter this choice.
  if(judgement===null&&s.embodiedAscension===true&&method&&p.combat?.offense?.system&&p.combat.offense.system!=='martial'){
   const stopped=throughLastBreakthrough(awareness.history,c.opponent,c.damageKind,e=>e.method===method);
   const attempted=Math.max(0,...stopped.map(e=>e.investment)),funding=c.investment??1;
   if(attempted>0)score+=funding>attempted?Math.min(45,10+Math.floor((funding-attempted)*(traits.ambition+traits.diligence)/10)):-Math.floor((traits.diligence+traits.caution)/12);
  }
  if(awareness.history.some(e=>e.opponent===c.opponent&&e.outcome==='combat-staggered'&&e.time+4>=s.time+p.action.seconds))score+=20;
  if(c.tempo==='heavy')score+=Math.floor((traits.ambition-caution)/4)-Math.floor(hurt/5);
  if(c.tempo==='quick'&&threat)score+=Math.floor(stress/3);
  score-=Math.floor(hurt*caution/150);
 }
 if(judgement!==null)score+=judgement;
 else if((c.investment??1)>1){const extra=c.investment-1;score+=extra*(Math.floor((traits.ambition-caution)/12)+(threat?4:-8));}
 return clamp(score,-150,200)-costPressure(s,a,p)-Math.min(20,p.action.seconds);
}
// The existing strike receipt gives the actor its own prepared release
// and actual delivered contact. No enemy-specific hidden data is stored.
export function observedStrikeContact(result){
 const c=result.combat,x=c?.impact;
 if(c?.kind!=='strike'||!c.hit||!Number.isSafeInteger(x?.output)||x.output<=0||!Number.isSafeInteger(x.delivered)||x.delivered<0||x.delivered>x.output)return null;
 return {output:x.output,delivered:x.delivered};
}
export function tacticalOutcome(result,detailed=true){
 const c=result.combat;
 if(c?.kind!=='strike')return null;
 if(!c.hit)return (c.authorityPressure?c.authorityPressure==='suppressed':c.authorityContest?.outcome==='suppressed'||c.domainContest?.outcome==='suppressed')?'combat-suppressed':'combat-miss';
 if(c.incapacitated)return 'combat-defeated';
 if(c.staggered)return 'combat-staggered';
 // Compare actual intercepted output with delivered output, not HP lost.
 // A nearly defeated target's small remaining HP is not evidence of strong
 // resistance. Conversely, a fully stopped attack reveals a real obstacle.
 const impact=c.impact;
 if(c.damage===0)return 'combat-countered';
 // A brace, ally cover or paid counter that was mostly penetrated is a
 // successful contact, not evidence that the whole method failed.
 // The impact owner already accounts for these separate reductions.
 if(detailed&&impact&&Number.isFinite(impact.delivered)&&Number.isFinite(impact.nativeAbsorbed)){
  const stopped=Math.max(0,impact.guardAndCover??0)+Math.max(0,impact.equipmentAbsorbed??0)+Math.max(0,impact.nativeAbsorbed);
  if(stopped>0&&stopped>=impact.delivered)return 'combat-countered';
 }else if(c.counter?.absorbed>0||c.guard==='brace'||c.coordination?.absorbed>0||impact?.nativeAbsorbed>0&&impact.nativeAbsorbed>=impact.delivered)return 'combat-countered';
 return 'combat-hit';
}

// The same eligibility applies to a registered or newly composed preparation.
// Re-petition only for an expression already attained and actually spent.
// A denial or an outstanding request is not another free application.
// No patron action is generated here, and no private enemy state is read.
function sacredRenewal(s,a,t,observed){
 if(personalRadianceRenewal(s,a,t,observed))return true;
 const m=s.mysticism?.[a],p=t.mysticism,r=s.mysticismRequests?.[a],site=s.mysticismSites?.[p?.site],actor=s.actors[a];
 return s.embodiedAscension===true&&m?.proofs.length>=6&&s.mysticismLaws[m.law]?.liturgyRequirements?.[0]>=3600&&p?.kind==='petition'&&p.purpose==='manifestation'&&!p.mission&&r?.status==='spent'&&r.purpose==='manifestation'&&!r.mission&&r.site===p.site&&m.patron===site?.patron&&site.location===actor.location&&actor.knowledge.includes(site.fact)&&!(m.manifestation?.remaining>0&&m.manifestation.until>s.time)&&[...observed.threats.values()].some(x=>['magical','spiritual'].includes(x.kind))&&!prepareMysticism(s,{actorId:a},t)?.reason;
}
export function reactiveNativeGoal(s,a,targetId,t,observed){
 const actor=s.actors[a],n=actor.agency;
 if(!observed.threats.size||!personalDefender(s,a))return null;
  const d=recoveryDefinition(s,a,t);
  const local=s.embodiedAscension===true&&!t.secret&&!t.opportunity&&t.location===actor.location;
  const personal=local&&personalPreparation(s,a,t,observed);
  const guardian=local&&reactiveGuardian(s,a,t,observed.threats);
  const arcane=local&&(t.arcane?.kind==='form-mana-barrier'&&t.arcane.law===s.arcane?.[a]?.law&&[...observed.threats.values()].some(x=>x.kind==='magical')||!!arcaneTacticalForm(s,a,t));
  const spiritual=local&&(!!soulTacticalForm(s,a,t)||t.soul?.kind==='raise-soul-ward'&&t.soul.law===s.souls?.[a]?.law&&[...observed.threats.values()].some(x=>soulWardChannel(s,a,x.kind)));
  const spatial=local&&t.dimensional?.kind==='raise-boundary'&&t.dimensional.law===s.dimensional?.[a]?.law&&s.dimensional[a].proofs.includes('boundary')&&[...observed.threats.values()].some(x=>['kinetic','magical'].includes(x.kind));
  const genesis=s.transmutation?.[a],g=t.transmutation;
  const adaptation=local&&g?.kind==='activate-adaptation'&&g.law===genesis?.law&&genesis.proofs.includes('adaptation')&&[...observed.threats.values()].some(x=>x.kind===g.subject);
  // A graft nursery has no personal combat uses. A carapace competes
  // through its protective role, including its choice to withhold a plate.
  const form=local&&(g?.kind==='activate-metamorphosis'&&g.law===genesis?.law&&genesis.proofs.includes('metamorphosis')&&!g.expression?.evolves&&!g.expression?.response||protectiveCarapace(s,a,t,observed));
  const sacred=s.mysticism?.[a],divine=s.divineFirmaments?.[a],req=s.mysticismRequests?.[a],ms=t.mysticism,gd=t.godhood;
  const approved=local&&!!ms&&!!sacred&&ms.law===sacred.law&&req?.status==='approved'&&req.site===ms?.site&&(ms.kind==='manifest'&&sacred.proofs.length>=6&&req.purpose==='manifestation'||ms.kind==='sanctify'&&sacred.proofs.length>=8&&req.purpose==='sanctification');
  const authority=local&&gd?.law===divine?.law&&divine?.proofs.length>=7&&gd.subject===divine.domain&&['manifest-authority','fortify-manifestation'].includes(gd.kind);
  const blades=local&&t.martial?.kind==='raise-personal-blades'&&s.martialTechniques?.[t.martial.subject]?.personalBlade===a&&s.martial?.[a]?.depth?.techniques[t.martial.subject]?.proven;
  const renewal=local&&sacredRenewal(s,a,t,observed);
  const barrier=personal||guardian||blades||arcane||spiritual||spatial||adaptation||form||approved||authority||renewal,intent=guardian?'attempt':personal?personal:blades?'cultivate-martial':arcane?'cultivate-arcane':spiritual?'cultivate-soul':spatial?'cultivate-dimensional':adaptation||form?'cultivate-transmutation':approved||renewal?'cultivate-mysticism':authority?'cultivate-godhood':d?.intent;
  if(!intent||!barrier&&!relevantRecovery(s,a,d,observed.threats,observed.recoveryApplications,observed.nativeOptions)||n.goals.some(g=>g.targetId===targetId&&g.intent===intent))return null;
 return {id:targetId,source:'combat',targetId,intent,motive:'survival',priority:20,repeat:true,done:false};
}

export function reactiveCombatGoals(s,a,contactAwareness){
 const actor=s.actors[a],n=actor.agency;
 if(!n.combatTactics&&(!contactAwareness?.threats.size||!personalDefender(s,a)))return [];
 const observed=contactAwareness??combatAwareness(s,a),recovering=!!activeRecovery(s,a);
 if(!observed.threats.size&&!recovering&&!observed.trails.length&&!observed.released)return [];
 const actions=Object.entries(s.targets).filter(([id,t])=>{
  // Committed contextual targets are historical receipts, not authored
  // preferences. Recompose them in the fallback so an earlier guard cannot
  // permanently crowd out a newly feasible strike or movement.
  if(id.startsWith('composed-combat-')||id.startsWith('combat-breath-')||t.secret||!availableTacticalApplication(s,a,t)||t.context.actorId!==a||t.location!==actor.location||t.context.requiresKnowledge.some(k=>!actor.knowledge.includes(k))||n.goals.some(g=>g.targetId===id&&g.intent==='attempt'))return false;
  const c=t.combat;
  if(c.kind==='recover')return recovering||observed.threats.size>0&&(Number.isSafeInteger(actor.living.health.stamina)&&actor.living.health.stamina<=Math.floor(actor.living.health.maxStamina/4)||naturalRecovery(s,a,t.context.seconds,true)>0);
  if(!observed.threats.size)return false;
  if(c.kind==='reinforce')return observed.threats.size>0;
  if(c.kind==='guard')return c.mode!=='counter'||[...observed.threats.values()].some(x=>x.kind===c.against);
  if(c.kind==='strike')return observed.threats.has(c.opponent);
  if(c.kind==='control'&&['feint','grapple','disarm','sever-guard','devour-vital','bind-intent','displace-intent'].includes(c.mode))return observed.threats.has(c.opponent);
  if(c.kind==='reposition')return spatialChange(s,a,c,observed)!==null;
  if(c.kind==='position'&&c.mode==='soul-veiled')return [...observed.threats.values()].some(x=>x.kind==='spiritual');
  // Never generate a reactive area attack that also includes unobserved actors.
  return c.kind==='area'&&c.opponents.every(b=>observed.threats.has(b));
 }).map(([targetId,t])=>({id:targetId,source:'combat',targetId,intent:'attempt',motive:'survival',priority:20,repeat:recurringCombat(t),done:false}));
 if(observed.threats.size)for(const [targetId,t] of Object.entries(s.targets)){
  const goal=reactiveNativeGoal(s,a,targetId,t,observed);if(goal)actions.push(goal);
 }
 // Self-preservation does not require a pre-authored retreat goal. A cautious
 // combatant may consider an already known local route, not an invented safe
 // destination. The shared movement planner still determines feasibility.
 const h=actor.living.health;
 // A freed participant can leave even after both have stood down. A
 // wounded or cautious person still needs a known, affordable way out.
 const withdraw=observed.released&&!observed.threats.size&&(n.personality.caution>=n.personality.ambition||h.hp<=Math.floor(h.maxHp*0.4));
 if(withdraw||observed.threats.size&&(h.hp<=Math.floor(h.maxHp*0.4)||Number.isSafeInteger(h.stamina)&&h.stamina<=Math.floor(h.maxStamina/10)||failedResistance(observed)>=2)){
  for(const [targetId,t] of Object.entries(s.targets)){
   const route=t.travel;
   if(!route||t.secret||t.location!==actor.location||route.to===actor.location||!route.knowledge||!actor.knowledge.includes(route.knowledge)||n.goals.some(g=>!g.done&&g.targetId===targetId&&g.intent==='move'))continue;
   actions.push({id:targetId,source:'combat',targetId,intent:'move',tactic:'retreat',motive:'survival',priority:withdraw?45:20,repeat:true,done:false});
  }
 }
 // Pursuit is a choice, never a compelled response to flight.
 if(!observed.threats.size&&!recovering&&n.personality.ambition>=n.personality.caution+20&&h.hp>Math.floor(h.maxHp/2)){
  for(const targetId of new Set(observed.trails.map(x=>x.targetId))){
   if(n.goals.some(g=>!g.done&&g.targetId===targetId&&g.intent==='move'))continue;
   actions.push({id:targetId,source:'combat',targetId,intent:'move',tactic:'pursuit',motive:'survival',priority:20,repeat:true,done:false});
  }
 }
 return actions;
}
