// Ordinary wildlife has no human combat policy. Compare only its own
// actionable motions against recent local assailants. The same goal list
// still admits authored duties, flight, independent healing and refusal.
import {combatAwareness,threatPriority} from './npc-combat.mjs';
import {activeBeastManifestation,utilitySpec} from './beast-utility.mjs';
import {beastMethod} from './beast-techniques.mjs';
import {innateBeastAbility,biologicalForm,naturalDelivery} from './biological-evolution.mjs';
import {inheritedSpec} from './beast-heritage.mjs';
import {beastBranch} from './native-durability.mjs';

const limit=v=>Math.max(-40,Math.min(40,Math.round(v)));
function recovery(s,id,targetId,key){
 if(s.creatureTerritories?.[id]?.breath===targetId)return s.creatureTerritories[id].recovery;
 if(!key)return 0;
 return (beastMethod(s,id,key)??biologicalForm(key,s)??inheritedSpec(key,s)??innateBeastAbility(s.actors[id].wildlife.species,s))?.ability?.recovery??0;
}
// An enemy's demonstrated range is evidence. Its hidden repertoire, DC,
// stamina, anticipated roll and current guard are never inputs to a bid.
function distanceAfter(s,actor,opponents,motion){
 let benefit=0;
 for(const id of opponents){
  const attack=actor.agency.memory.findLast(e=>e.actorId===id&&s.time-e.time<=90&&['attacked-hit','attacked-miss'].includes(e.outcome));
  const c=s.targets[attack?.targetId]?.combat,p=s.actors[id].combatCoordinates;
  if(!p||c?.kind!=='strike')continue;
  const reach=c.reach??(c.imbue||c.damageKind==='kinetic'?2:30);
  const gap=x=>Math.hypot(x.x-p.x,x.y-p.y);
  if(gap(motion.to)<gap(motion.from))return -20;
  if(gap(motion.to)>reach&&gap(motion.from)<=reach)benefit=Math.max(benefit,22+Math.min(5,(gap(motion.to)-reach)/2));
 }
 return benefit;
}
export function beastPreferences(s,id,opponents,seen,awareness,prepare){
 const actor=s.actors[id],n=actor.agency,h=actor.living.health;
 const {caution,ambition,diligence}=n.personality;
 const health=h.hp/h.maxHp,alert=awareness??combatAwareness(s,id);
 const hits=[...alert.threats.values()].filter(x=>x.hit);
 const branch=beastBranch(s,id),raised=activeBeastManifestation(s,id);
 const preferences=new Map(),shots=[],utilities=[];
 const options=[...seen];
 // Compare a local authored breath or guard without making a second
 // copy of that goal, borrowing its permission or evading its cooldown.
 for(const g of n.goals){
  const t=s.targets[g.targetId];
  if(!t||t.location!==actor.location||g.done||g.nextAt>s.time||g.requiresKnowledge&&!actor.knowledge.includes(g.requiresKnowledge))continue;
  if(t.beastUtility?.actor===id||t.combat?.kind==='strike'&&opponents.includes(t.combat.opponent)&&t.context?.actorId===id)
   options.push({targetId:g.targetId,target:t,intent:g.intent,authored:true});
 }
 for(const o of options){
  const t=o.target,u=t.beastUtility&&utilitySpec(t.beastUtility.key,s);
  const plan=prepare(o);
  if(plan.reason)continue;
  const {seconds,cost}=plan.action,effort=plan.exertion?.cost??0;
  const strain=Math.max(cost/Math.max(1,actor.mana),effort/Math.max(1,h.stamina));
  const quote={o,seconds,cost,effort,strain,u};
  if(u)utilities.push(quote);
  else if(t.combat?.kind==='strike'){
   const output=plan.combat?.physical?.onSuccess?.damage;
   if(output>0)shots.push({...quote,output});
  }
 }
 const best=Math.max(1,...shots.map(x=>x.output));
 const urgency=(100-health*100+caution)/100;
 for(const {o,seconds,strain,output} of shots){
  const c=o.target.combat;
  const wait=recovery(s,id,o.targetId,c.naturalForm),ready=naturalDelivery(s,id,o.target);
  const last=alert.history.find(e=>e.opponent===c.opponent&&e.kind===c.damageKind);
  const failed=last?.outcome==='combat-countered'||last?.outcome==='combat-suppressed';
  const repeated=last&&s.targets[last.targetId]?.combat?.naturalForm===c.naturalForm;
  // Compare impacts relative to this body. A star's greater output
  // competes with a much faster short strike and the next opening.
  let bid=12+Math.log2(output/best)*(10+ambition/10)
   -seconds*(urgency+(branch==='pursuit'?1:0))-wait*(0.04+urgency/12)
   -strain*(20+caution/2);
  if(raised&&ready&&raised.channel===c.damageKind&&raised.until>=s.time+seconds)bid+=16;
  if(failed)bid-=repeated?34:20;
  if(last?.outcome==='combat-miss'&&repeated)bid-=10;
  if(last?.outcome==='combat-staggered'&&repeated)bid+=7;
  if(!n.combatTactics)bid+=threatPriority(s,id,alert,c.opponent);
  preferences.set(o.targetId,limit(bid));
 }
 const openings=new Set();
 for(const {o,u,seconds,cost,effort,strain} of utilities){
  let bid=0;
  if(u.kind==='manifest'&&!o.authored){
   // Only invest if a matching, currently legal attack remains funded
   // through impact. At the next decision replan against the real scene.
   const duration=u.duration-u.recovery;
   const follows=shots.some(x=>naturalDelivery(s,id,x.o.target)&&x.o.target.combat.damageKind===u.channel&&
    x.seconds<=duration&&x.cost+cost<=actor.mana&&x.effort+effort<=(h.stamina??0)&&
    alert.threats.get(x.o.target.combat.opponent)?.time+90>=s.time+seconds+u.recovery);
   const aligned=hits.some(x=>x.kind===u.channel)&&u.resistance>0;
   const resisted=alert.history.some(e=>opponents.includes(e.opponent)&&['combat-countered','combat-suppressed'].includes(e.outcome));
   if(!follows||health<0.4||!aligned&&!resisted)continue;
   bid=18+(aligned?14:0)+(resisted?8:0)+diligence/10-30*strain;
   o.followThrough=u.recovery;
   openings.add(o.targetId);
  }else if(u.kind==='rest'){
   bid=health<0.35?16+caution/6-seconds/3:health<0.5?8:-12;
  }else if(u.kind==='reposition'){
   bid=distanceAfter(s,actor,opponents,o.target.combat)+(branch==='pursuit'?6:0)-6;
  }else if(u.kind==='guard'){
   bid=(hits.length?5:-10)+(health<0.5?15:0)+(u.mode==='brace'&&branch==='shelter'?7:0)+caution/10-10*strain;
  }
  preferences.set(o.targetId,limit(bid));
 }
 for(let i=seen.length-1;i>=0;i--){
  const o=seen[i],tag=o.target.beastUtility;
  if(tag&&utilitySpec(tag.key,s)?.kind==='manifest'&&!openings.has(o.targetId))seen.splice(i,1);
 }
 return preferences;
}
