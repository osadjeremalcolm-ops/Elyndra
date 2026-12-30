import {nativeCapacity,reserveFields} from './personal-reserves.mjs';
import {metabolicCapacity} from './transmutation-refinement.mjs';
import {runicCoreCapacity} from './runic.mjs';
import {practiceCondition} from './practice-recovery.mjs';
import {recoveryDefinition,recoveryBalance as balance,preparedRecoveryGain as gain} from './combat-endurance.mjs';
import {steepEmbodiedLaw} from './native-durability.mjs';
import {maxCoherence} from './soul-refinement.mjs';
const positive=x=>Number.isSafeInteger(x)&&x>0;

// Peaceful work can be interrupted before the next opportunity to practise.
// Consider personal readiness while another exercise is still affordable.
// The figures below are preferences, never a grant, combat estimate or cap.
// Return one suggestion so a hybrid cannot crowd out other motives.
const upkeepKinds=new Set(['circulate','stabilize','meditate','charge-core','recover','nourish','generate-charge','regulate','resonate','prepare-rite']);
export const peacefulUpkeep=kind=>upkeepKinds.has(kind);
const attained=(key,m)=>key==='arcane'?m.circle>=0:key==='martial'?m.awake:key==='runic'?m.order>0:m.proofs.length>0;
const percent=(x,max)=>positive(max)?Math.max(0,Math.min(100,Math.floor(100*x/max))):100;
function conditionPercent(s,a,d,m,l){
 const value=balance(s,a,d);
 if(d.field==='strain'){
  const headroom=100-percent(value,l.maxStrain??l.strain);
  return d.system==='dimensional'?Math.min(headroom,percent(m.integrity,l.integrity)):headroom;
 }
 if(d.field==='stability')return percent(value,l.stability);
 if(d.field==='coherence')return percent(value,maxCoherence(s,a,l,m));
 if(d.field==='metabolic')return percent(value,metabolicCapacity(s,a,l,m));
 if(d.site){
  const v=s.runicArtifacts[d.site],pattern=s.runicPatterns[s.runicSites[d.site].pattern];
  // No borrowing from a workshop, a neighbour's core or an unproven draft.
  return !v.proven||!v.integrity||!pattern.core?100:percent(value,runicCoreCapacity(l,pattern));
 }
 return percent(value,nativeCapacity(s,a,d.system));
}
export function peacefulReadiness(s,a,candidates,prepare){
 const actor=s.actors[a],n=actor.agency,h=actor.living.health;
 if(!s.embodiedAscension||!h.hp||!steepEmbodiedLaw(s,a))return;
 const {caution,ambition}=n.personality;
 const last=n.memory.findLast(e=>e.actorId===a);
 const previous=last?.outcome==='success'?s.targets[last.targetId]:null;
 // A deliberate recovery block aims higher than the level that starts
 // it. Once back at work a single modest expenditure won't restart it.
 const threshold=25+Math.floor(caution/4)+(n.combatTactics?12:0);
 const focus=Math.max(0,ambition-caution-40);
 let best,manaNeeded=false;
 const rests=[];
 for(const [id,t] of candidates){
  if(actor.location!==t.location||t.secret||t.opportunity)continue;
  if(t.healthCare?.manaRecovery){rests.push([id,t]);continue;}
  const d=recoveryDefinition(s,a,t);
  if(!d||!upkeepKinds.has(d.kind)||d.system==='godhood'||!steepEmbodiedLaw(s,a,d.system))continue;
  const key=d.system,m=s[key==='soul'?'souls':key][a],l=s[key+'Laws'][m.law];
  if(!attained(key,m))continue;
  // A scheduled, repeatable course explicitly owns its pause. Do not
  // slip a discretionary exercise of the same discipline into that break.
  if(n.goals.some(g=>!g.done&&g.repeat&&g.cooldown&&g.nextAt>s.time&&g.intent===d.intent&&g.motive==='growth'))continue;
  const same=previous?.[key]?.kind===d.kind&&(!d.site||previous[key].subject===d.site);
  const level=conditionPercent(s,a,d,m,l);
  if(level>=threshold+(same?20:0))continue;
  const p=prepare(id,t,d.intent);
  if(p.reason){if(p.reason==='resource')manaNeeded=true;continue;}
  const increase=gain(s,a,p,d)+(p.dimensional?.repair??0);
  if(!positive(increase)||d.resource==='mana'&&increase<=p.action.cost)continue;
  if(p.transmutation?.consume){
   const {item,amount}=p.transmutation.consume;
   if((s.goods?.stocks[a]?.[item]??0)-amount<(n.livelihood?.stock?.[item]??0))continue;
  }
  // A hungry practitioner shouldn't spend the last substrate on optional
  // reserve growth. Actual studies retain their ordinary funding options.
  if(key==='transmutation'&&d.kind==='generate-charge'&&m.metabolic<=p.transmutation.metabolic)continue;
  const condition=['strain','coherence','stability','metabolic'].includes(d.field);
  const priority=Math.max(1,43+Math.floor((threshold-level)/5)+(condition?4:0)+(n.combatTactics?3:0)-focus);
  const rate=increase/p.action.seconds;
  if(!best||priority>best.priority||priority===best.priority&&d.resource===best.resource&&rate>best.rate)best={id,t,intent:d.intent,priority,rate,resource:d.resource};
 }
 // Real settlement rest pays time, restores only what the planner quotes,
 // and never becomes a substitute for a discipline's native reserve.
 if(rests.length){
  const spent=(practiceCondition(actor,s.time)?.retentionPercent??100)<=55;
  const weary=percent(h.stamina,h.maxStamina)<threshold,wounded=percent(h.hp,h.maxHp)<threshold;
  if(spent||weary||wounded||manaNeeded&&!best)for(const [id,t] of rests){
   const r=prepare(id,t,'rest').care;
   if(r?.ordinaryRest&&r.patientId===a&&(spent||weary&&r.staminaGain||wounded&&r.hp||manaNeeded&&!best&&r.manaGain))
    return {id,t,intent:'rest',priority:spent||weary||wounded?48:Math.max(1,43-focus)};
  }
 }
 return best;
}

// A voluntary long practice block need not empty every pool simply because
// that many sessions are affordable. Preserve a working margin until the
// next decision. The planner still checks and charges every actual unit.
export function readinessSessions(s,q,goal,p,count){
 if(count<2||goal.source!=='native-development'||!q.intent.startsWith('cultivate-'))return count;
 const id=q.actorId,key=q.intent.slice(10),m=s[key==='soul'?'souls':key]?.[id],action=p[key];
 if(!m||!action||key==='godhood'||!steepEmbodiedLaw(s,id,key)||!attained(key,m))return count;
 const a=s.actors[id],h=a.living.health;
 const margin=(10+Math.floor(a.agency.personality.caution/6)+(a.agency.combatTactics?10:0))/100;
 // A legal individual action is still allowed when reserves are low.
 function budget(current,capacity,unit){
  if(!positive(unit)||!positive(capacity)||!Number.isSafeInteger(current))return;
  count=Math.min(count,Math.max(1,Math.floor((current-Math.floor(capacity*margin))/unit)));
 }
 if(p.action.cost)budget(a.mana,nativeCapacity(s,id,'arcane')||Math.min(100,a.mana),p.action.cost);
 budget(h.stamina,h.maxStamina,p.exertion?.cost);
 const field=reserveFields[key];
 const price=key==='martial'?action.p?.vitalCost:key==='soul'?action.p?.su:action.sru??action.gcu??action.cru;
 if(price)budget(m[field],nativeCapacity(s,id,key),price);
 if(action.strain||action.metabolic){
  const l=s[key+'Laws'][m.law],limit=l.maxStrain??l.strain;
  budget(limit-m.strain,limit,action.strain);
  if(key==='transmutation')budget(m.metabolic,metabolicCapacity(s,id,l,m),action.metabolic);
 }
 return count;
}
