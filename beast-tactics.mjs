// Ordinary wildlife has no human combat policy. Compare only its own
// actionable motions against recent local assailants. The same goal list
// still admits authored duties, flight, independent healing and refusal.
import {combatAwareness,threatPriority,setbacks,repeatedMiss} from './npc-combat.mjs';
import {activeBeastManifestation,utilitySpec,retreatValue} from './beast-utility.mjs';
import {beastMethod} from './beast-techniques.mjs';
import {innateBeastAbility,biologicalForm,naturalDelivery,evolvedProtection} from './biological-evolution.mjs';
import {inheritedSpec} from './beast-heritage.mjs';
import {beastBranch} from './native-durability.mjs';

const horizon=90;
const limit=v=>Math.max(-40,Math.min(40,Math.round(v)));
function recovery(s,id,targetId,key){
 if(s.creatureTerritories?.[id]?.breath===targetId)return s.creatureTerritories[id].recovery;
 if(!key)return 0;
 return (beastMethod(s,id,key)??biologicalForm(key,s)??inheritedSpec(key,s)??innateBeastAbility(s.actors[id].wildlife.species,s))?.ability?.recovery??0;
}
// Consider only recent contact with this assailant through this channel.
// A breakthrough resets the pattern. A miss calls for another delivery,
// whereas a stopped contact can justify a stronger one through the same line.
function obstruction(s,history,o,output){
 const c=o.target.combat;
 let misses=0,blocked=0,penalty=0;
 for(const e of history){
  if(e.opponent!==c.opponent||e.kind!==c.damageKind)continue;
  const same=c.naturalForm?s.targets[e.targetId]?.combat?.naturalForm===c.naturalForm:e.targetId===o.targetId;
  if(e.outcome==='combat-miss'){
   if(e.beforeMove)break;
   misses++;
   if(same)penalty+=10;
  }else if(e.outcome==='combat-countered'||e.outcome==='combat-suppressed'){
   const contact=e.strikeContact;
   // A brace that only stopped part of the impact is not immunity.
   if(contact?.delivered>0){
    if(same)penalty+=Math.ceil(12*(1-contact.delivered/contact.output));
    break;
   }
   blocked++;
   if(contact&&output>contact.output)penalty+=4;
   else penalty+=same?34:20;
  }else{
   if(!misses&&!blocked&&same&&e.outcome==='combat-staggered')penalty-=7;
   break;
  }
  if(misses+blocked>=3)break;
 }
 // Alternating two ineffective motions is still an ineffective approach.
 return {penalty:penalty+Math.max(0,misses+blocked-1)*10,blocked};
}

// Judge pressure separately for each assailant. Two cuts even from
// a patient hunter can warrant a much greater effort. Do not infer a
// rival's health, hidden strength or reserves from this animal's wounds.
function pressure(s,alert,h,opponent){
 if(!alert.threats.has(opponent))return 0;
 const wounds=(alert.incoming.get(opponent)??[]).filter(x=>x.loss>0&&!x.controlled);
 let stopped=0;
 for(const e of alert.history){
  if(e.opponent!==opponent)continue;
  if(e.strikeContact?.delivered!==0)break;
  if(++stopped===2)break;
 }
 if(wounds.length<2&&stopped<2)return 0;
 const loss=wounds.reduce((total,x)=>total+x.loss*(1-(s.time-x.time)/horizon),0);
 // Preserve the option to escape or heal when already badly hurt.
 const safety=Math.min(1,Math.max(0,5*(h.hp/h.maxHp-0.35)));
 return safety*Math.min(1,Math.max(stopped===2?0.75:0,loss*18/h.hp));
}

// A second useful release is an opportunity, never a reservation. Only
// consider prices and reach that the planner could establish now. Sharing
// a natural clock delays another technique, not territorial breath.
// A second hunter at the flank can be the next threat. Each prospective
// reply needs its own real target, range, expense and observation window.
function followThrough(actor,shots,peak,candidates){
 const useful=candidates.filter(x=>!x.blocked&&x.output>=peak/2&&x.o.target.combat.repeatable);
 if(!useful.length)return;
 for(const x of shots){
  x.funded=useful.some(y=>{
   const same=x.o.targetId===y.o.targetId;
   if(same&&x.o.authored&&!x.o.repeat)return false;
   const shared=x.o.target.combat.naturalForm&&y.o.target.combat.naturalForm;
   const delay=Math.max(x.exertion,same||shared?x.wait:0,same?x.o.cooldown??0:0);
   return x.seconds+delay+y.seconds<=y.remaining&&x.cost+y.cost<=actor.mana&&
    x.effort+y.effort<=(actor.living.health.stamina??0);
  });
 }
 return shots.some(x=>x.funded);
}

// A lasting defence can be valuable on its own. Use the same protection
// planner as an incoming hit to compare percentages against this body's
// existing hide, lineage, shelter and vulnerabilities. Only count wounds
// witnessed since the last release, from opponents still in the encounter.
function defensivePressure(s,id,alert,u){
 if(!u.resistance)return 0;
 const a=s.actors[id],h=a.living.health;
 const prior=s.evolvedAbilities?.[id]?.manifestationReceipt;
 const since=prior?s.history[prior]?.result?.revision:0;
 let hits=0,loss=0;
 for(const opponent of alert.threats.keys()){
  for(const row of alert.incoming.get(opponent)??[]){
   if(row.controlled||!row.loss||row.revision<=since||s.time+u.seconds>row.time+horizon)continue;
   const seen=a.agency.memory.findLast(m=>m.revision===row.revision&&m.actorId===opponent);
   if(s.targets[seen?.targetId]?.combat?.damageKind!==u.channel)continue;
   hits++;
   loss+=row.loss*(1-(s.time-row.time)/horizon);
  }
 }
 if(hits<2)return 0;
 const base=evolvedProtection(s,id,{onSuccess:{damage:100,damageKind:u.channel}},true).plan.onSuccess.damage;
 // A vulnerability takes precedence over a percentage ward. Otherwise
 // compare only the extra protection, never stacking with stronger scales.
 const benefit=base-(100-u.resistance);
 if(base>100||benefit<=0)return 0;
 return Math.min(1,loss*benefit/base*20/h.hp);
}

// A guard has its own price and precludes several natural abilities during
// recovery. Compare the last attempt to what actually reached this body.
// A new foe or a successful intervening action invites a fresh decision.
function guardExperience(s,id,alert){
 const a=s.actors[id];
 // A failed attack or a brief pause to recover does not erase the
 // failure of the last guard. A different successful tactic does.
 const e=a.agency.memory.findLast(x=>x.actorId===id&&
  !['combat-miss','combat-suppressed','combat-countered'].includes(x.outcome)&&
  s.targets[x.targetId]?.combat?.kind!=='recover');
 if(!e||s.time-e.time>horizon)return;
 const t=s.targets[e.targetId],c=t?.combat;
 if(t?.location!==a.location||c?.kind!=='guard'||!t.beastUtility)return;
 const mode=c.mode;
 if(a.combatGuard?.until>s.time)return {mode,penalty:38};
 for(const rows of alert.incoming.values()){
  const after=rows.filter(x=>x.revision>e.revision);
  if(!after.length)continue;
  const guarded=after.find(x=>x.guarded);
  if(guarded)return {mode,penalty:guarded.loss>0?28:10};
  if(rows.some(x=>x.revision<e.revision))return {mode,penalty:24};
 }
}
// Reconsider recovery when every available strike keeps missing and
// the animal's other means of attack are still recovering. A new target
// or delivery gets its own chance. Each pause needs fresh pressure.
function regroup(s,id,alert,shots){
 const until=Math.max(s.evolvedAbilities?.[id]?.readyAt??0,s.creatureBreaths?.[id]?.readyAt??0);
 if(!shots.length||until<=s.time)return false;
 const last=s.actors[id].agency.memory.findLast(e=>e.actorId===id);
 return shots.every(({o,missed})=>{
  const row=alert.incoming.get(o.target.combat.opponent)?.[0];
  return missed&&row&&!row.controlled&&row.revision>last?.revision;
 });
}
// Spend only an ordinary, priced breath. Never reserve the next attack
// or shorten either natural clock.
function pace(s,id,alert,seen,shots,tired,prepare,breathe){
 const a=s.actors[id],n=a.agency,h=a.living.health;
 if(!breathe||!Number.isSafeInteger(h.stamina)||!alert.threats.size)return;
 const exhausted=tired&&!shots.length;
 const winded=h.stamina<=Math.floor(h.maxStamina/4)&&
   (exhausted||shots.length&&shots.every(x=>x.effort*2>h.stamina));
 if(!winded&&!regroup(s,id,alert,shots))return;
 const rows=[...alert.incoming.values()].flat().filter(x=>!x.controlled);
 // Without even one affordable strike, the first fresh assault can
 // justify a breath. Otherwise look for sustained pressure.
 if(!rows.length||!exhausted&&rows.length<2)return;
 const existing=seen.find(o=>o.target.combat?.kind==='recover');
 const b=existing?null:breathe();
 if(!b&&!existing)return;
 const o=existing??{targetId:b.id,target:b.target,intent:'attempt'};
 const plan=prepare(o),gain=plan.combat?.staminaGain;
 if(plan.reason||!gain&&(winded||!plan.combat?.hpGain)||!rows.some(x=>x.time+horizon>=s.time+plan.action.seconds))return;
 // A credible escape or immediately needed defence can still outrank
 // breathing. Weigh exposure using this animal's recent wounds.
 const recent=rows.reduce((sum,x)=>sum+x.loss*(1-(s.time-x.time)/horizon),0);
 const benefit=Math.min(1,(gain??0)/Math.max(1,h.stamina));
 const urgency=Math.min(1,recent/h.hp*4);
 const priority=Math.min(100,Math.floor(75+benefit*20+n.personality.caution/10-urgency*20));
 if(existing)existing.priority=Math.max(existing.priority,priority);
 else seen.push({...o,priority});
}

export function beastPreferences(s,id,opponents,seen,awareness,prepare,breathe){
 const actor=s.actors[id],n=actor.agency,h=actor.living.health;
 const {caution,ambition,diligence}=n.personality;
 const health=h.hp/h.maxHp,alert=awareness??combatAwareness(s,id);
 const hits=[...alert.threats.values()].filter(x=>x.hit);
 const branch=beastBranch(s,id),raised=activeBeastManifestation(s,id);
 const preferences=new Map(),shots=[],utilities=[];
 const options=[...seen];
 let tired=false;
 // Compare a local authored breath or guard without making a second
 // copy of that goal, borrowing its permission or evading its cooldown.
 for(const g of n.goals){
  const t=s.targets[g.targetId];
  if(!t||t.location!==actor.location||g.done||g.nextAt>s.time||g.requiresKnowledge&&!actor.knowledge.includes(g.requiresKnowledge))continue;
  if(t.beastUtility?.actor===id||t.combat?.kind==='strike'&&opponents.includes(t.combat.opponent)&&t.context?.actorId===id)
   options.push({targetId:g.targetId,target:t,intent:g.intent,authored:true,repeat:g.repeat,cooldown:g.cooldown});
 }
 for(const o of options){
  const t=o.target,u=t.beastUtility&&utilitySpec(t.beastUtility.key,s);
  const plan=prepare(o);
  if(plan.reason==='stamina'&&t.combat?.kind==='strike'&&alert.threats.has(t.combat.opponent))tired=true;
  if(plan.reason)continue;
  const {seconds,cost}=plan.action,effort=plan.exertion?.cost??0;
  const strain=Math.max(cost/Math.max(1,actor.mana),effort/Math.max(1,h.stamina));
  const quote={o,seconds,cost,effort,strain,u,interceptions:plan.combat?.interceptions??1};
  if(u)utilities.push(quote);
  else if(t.combat?.kind==='strike'){
   const output=plan.combat?.physical?.onSuccess?.damage;
   if(output>0){
    const wait=recovery(s,id,o.targetId,t.combat.naturalForm);
    const remaining=(alert.threats.get(t.combat.opponent)?.time??-Infinity)+horizon-s.time;
    // A landed breath does not prove that the tail can reach the same
    // foe. Distinguish individual body attacks sharing one kinetic tempo.
    const missed=repeatedMiss(s,alert,t,t.combat.naturalForm?undefined:o.targetId,plan);
    shots.push({...quote,output,wait,remaining,missed,exertion:plan.combat.tempo?.recovery??0,...obstruction(s,alert.history,o,output)});
   }
  }
 }
 pace(s,id,alert,seen,shots,tired,prepare,breathe);
 const urgency=1-health+caution/100,guard=guardExperience(s,id,alert);
 // Two fruitless attempts against one hunter are a reason to turn
 // on a second active assailant. A paid hit that partially penetrated
 // or a successful intervening strike ends that sequence. A sheltering
 // or badly hurt animal still needs to consider escape first.
 const last=alert.history[0]?.opponent;
 const frustrated=health>=0.5&&alert.threats.size>1&&alert.threats.has(last)&&
  alert.history[1]?.opponent===last&&alert.history.slice(0,2).every(e=>
   e.outcome==='combat-miss'||e.outcome==='combat-suppressed'||e.strikeContact?.delivered===0);
 const stopped=new Set();
 for(const opponent of opponents){
  const choices=shots.filter(x=>x.o.target.combat.opponent===opponent);
  if(!choices.length)continue;
  const best=Math.max(...choices.map(x=>x.output));
  const danger=pressure(s,alert,h,opponent);
  // An elusive opponent need not be resistant. After two misses on
  // the same line prefer another means of reaching them, not simply
  // more force. A hit by any method ends this incentive.
  const misses=setbacks(alert,opponent).slice(0,2);
  const fresh=alert.incoming.get(opponent)?.[0];
  const turn=frustrated&&opponent!==last&&!misses.length&&fresh&&!fresh.controlled&&s.time-fresh.time<=30;
  const elusive=health>=0.5&&misses.length===2&&misses.every(x=>x.outcome==='combat-miss'&&x.kind===misses[0].kind)
   ?misses[0].kind:null;
  const continuation=alert.threats.has(opponent)&&followThrough(actor,choices,best,shots);
  for(const {o,seconds,strain,output,wait,penalty,blocked,funded,remaining,missed} of choices){
   const c=o.target.combat;
   if(blocked)stopped.add(o.targetId);
   // After repeated wounds or stopped impacts, trade some preference
   // for speed and a short recovery for immediate force. The chance to
   // preserve another meaningful release still matters under pressure.
   const force=output/best;
   const delay=seconds*(urgency+(branch==='pursuit'?1:0))+wait*(0.04+urgency/12);
   let bid=12+Math.log2(force)*(10+ambition/10)
    +danger*force*(14+ambition/10)-delay*(1-danger/2)
    -strain*(20+caution/2)*(1-danger/2);
   if(elusive&&elusive!==c.damageKind&&!blocked)bid+=(18+diligence/5)*(1-strain/2);
   if(turn&&!blocked&&seconds<=remaining)bid+=(12+diligence/6)*(1-strain/2);
   if(continuation&&!funded)bid-=(6+caution/6)*(1-danger/2);
   if(raised&&raised.channel===c.damageKind&&raised.until>=s.time+seconds&&naturalDelivery(s,id,o.target))bid+=16;
   // Preserve the two-miss discount when a different delivery on
   // this channel succeeded. Do not count the same misses twice.
   bid-=missed?Math.max(30,penalty):penalty;
   if(!n.combatTactics)bid+=threatPriority(s,id,alert,c.opponent);
   preferences.set(o.targetId,limit(bid));
  }
 }
 const openings=new Set();
 for(const {o,u,seconds,cost,effort,strain,interceptions} of utilities){
  let bid=0;
  if(u.kind==='manifest'&&!o.authored){
   // Offensive preparation requires a matching, funded attack. A
   // barrage may independently justify spending the reserve on defence.
   // Only the former creates a follow-through decision.
   const duration=u.duration-u.recovery;
   const follows=shots.filter(x=>naturalDelivery(s,id,x.o.target)&&x.o.target.combat.damageKind===u.channel&&
    x.seconds<=duration&&x.cost+cost<=actor.mana&&x.effort+effort<=(h.stamina??0)&&
    x.remaining>=seconds+u.recovery+x.seconds);
   const aligned=hits.some(x=>x.kind===u.channel)&&u.resistance>0;
   const resisted=follows.some(x=>stopped.has(x.o.targetId));
   if(health<0.4)continue;
   const danger=defensivePressure(s,id,alert,u);
   const defend=danger*(30+caution/5)-strain*(12-10*danger);
   const counter=follows.length&&(aligned||resisted);
   if(!counter&&defend<5)continue;
   bid=defend;
   if(counter){
    bid=Math.max(bid,18+(aligned?14:0)+(resisted?8:0)+diligence/10-30*strain);
    o.followThrough=u.recovery;
   }
   openings.add(o.targetId);
  }else if(u.kind==='rest'){
   bid=health<0.35?16+caution/6-seconds/3:health<0.5?8:-12;
  }else if(u.kind==='reposition'){
   bid=retreatValue(s,id,o.target.combat,alert)+(branch==='pursuit'?6:0)-6;
  }else if(u.kind==='guard'){
   bid=(hits.length?5:-10)+(health<0.5?15:0)+(u.mode==='brace'&&branch==='shelter'?7:0)+caution/10-10*strain;
   // Discount a guard when more attackers threaten than it can answer.
   // A held brace can cover two lines. An evasion covers only one.
   // A critically wounded animal already looking for a way out
   // cannot count on surviving the first partially absorbed impact.
   const answers=health<=1/3?1:interceptions;
   bid-=6*Math.min(3,Math.max(0,alert.threats.size-answers));
   if(guard)bid-=guard.penalty+(guard.mode===u.mode?6:0);
  }
  preferences.set(o.targetId,limit(bid));
 }
 for(let i=seen.length-1;i>=0;i--){
  const o=seen[i],tag=o.target.beastUtility;
  if(tag&&utilitySpec(tag.key,s)?.kind==='manifest'&&!openings.has(o.targetId))seen.splice(i,1);
 }
 return preferences;
}
