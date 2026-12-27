// Ordinary wildlife has no human combat policy. Compare only its own
// actionable motions against recent local assailants. The same goal list
// still admits authored duties, flight, independent healing and refusal.
import {combatAwareness,threatPriority} from './npc-combat.mjs';
import {activeBeastManifestation,utilitySpec,retreatValue} from './beast-utility.mjs';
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

// A guard has its own price and precludes several natural abilities during
// recovery. Compare the last attempt to what actually reached this body.
// A new foe or a successful intervening action invites a fresh decision.
function guardExperience(s,id,alert){
 const a=s.actors[id],e=a.agency.memory.findLast(x=>x.actorId===id);
 if(!e||s.time-e.time>90)return;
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
 const urgency=1-health+caution/100,guard=guardExperience(s,id,alert);
 const stopped=new Set();
 for(const {o,seconds,strain,output} of shots){
  const c=o.target.combat;
  const wait=recovery(s,id,o.targetId,c.naturalForm),ready=naturalDelivery(s,id,o.target);
  const {penalty,blocked}=obstruction(s,alert.history,o,output);
  if(blocked)stopped.add(o.targetId);
  // Compare impacts relative to this body. A star's greater output
  // competes with a much faster short strike and the next opening.
  let bid=12+Math.log2(output/best)*(10+ambition/10)
   -seconds*(urgency+(branch==='pursuit'?1:0))-wait*(0.04+urgency/12)
   -strain*(20+caution/2);
  if(raised&&ready&&raised.channel===c.damageKind&&raised.until>=s.time+seconds)bid+=16;
  bid-=penalty;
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
   const follows=shots.filter(x=>naturalDelivery(s,id,x.o.target)&&x.o.target.combat.damageKind===u.channel&&
    x.seconds<=duration&&x.cost+cost<=actor.mana&&x.effort+effort<=(h.stamina??0)&&
    alert.threats.get(x.o.target.combat.opponent)?.time+90>=s.time+seconds+u.recovery);
   const aligned=hits.some(x=>x.kind===u.channel)&&u.resistance>0;
   const resisted=follows.some(x=>stopped.has(x.o.targetId));
   if(!follows.length||health<0.4||!aligned&&!resisted)continue;
   bid=18+(aligned?14:0)+(resisted?8:0)+diligence/10-30*strain;
   o.followThrough=u.recovery;
   openings.add(o.targetId);
  }else if(u.kind==='rest'){
   bid=health<0.35?16+caution/6-seconds/3:health<0.5?8:-12;
  }else if(u.kind==='reposition'){
   bid=retreatValue(s,id,o.target.combat,alert)+(branch==='pursuit'?6:0)-6;
  }else if(u.kind==='guard'){
   bid=(hits.length?5:-10)+(health<0.5?15:0)+(u.mode==='brace'&&branch==='shelter'?7:0)+caution/10-10*strain;
   // One brace can answer a single blow. Clearing both lines of
   // attack becomes more valuable when this animal is surrounded.
   bid-=6*Math.min(3,Math.max(0,alert.threats.size-1));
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
