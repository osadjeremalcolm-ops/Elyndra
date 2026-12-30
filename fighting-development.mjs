import {unpersonified} from './species.mjs';
// A drill is a proposal for the existing physical check owner. No private
// training meter, fixed build, made-up opponent or new source of rank.
import {inspectMethod} from './authored-methods.mjs';
import {fightingStyleView,nextStylePractice,stylePreference,fightingSources as personal} from './fighting-styles.mjs';
import {heldPracticeWeapon,contextualFitting} from './crafted-equipment.mjs';
import {weaponSkill} from './weapon-training.mjs';
import {trainingEvidence} from './skill-practice.mjs';
import {checkHistory,calendarChecks} from './campaign-history.mjs';
import {activeRecovery} from './combat-timing.mjs';
import {activeControl,activeSurrender,surrenderOffers} from './combat.mjs';
import {combatAwareness} from './npc-combat.mjs';
import {fightingExercises,culturalRecord} from './cultural-life.mjs';
import {arenaBlocksTraining,inSupervisedBout} from './academy-arena.mjs';
import {prepareCheck} from './contextual-checks.mjs';
import {practiceCondition} from './practice-recovery.mjs';
import {fightingStudy} from './fighting-study.mjs';

const bare=['unarmed','footwork','wrestling'];
const drills={
 unarmed:'Stop a strike a finger short of a shifting mark',
 footwork:'Change direction between uneven markers without losing balance',
 balance:'Hold the landing on a narrow board as it tips underfoot',
 wrestling:'Recover the base of a throw from a low stance'
};
const needsWeapon=skill=>skill!=='balance'&&!bare.includes(skill);
const practiceId='fighting-practice-';
const lessonDC=[0,12,15,18];
const readiness=(s,id)=>{
 const a=s.actors[id],h=a?.living?.health;
 return s.embodiedAscension===true&&h?.hp>0&&h.stamina>0&&!unpersonified(a)&&!a.possession&&!s.spirits?.[id]?.artifact&&
  !activeRecovery(s,id)&&!activeControl(s,id)&&!activeSurrender(s,id)&&!surrenderOffers(s,id).length&&!s.lifecycles?.[id]?.death&&
  !inSupervisedBout(s,id);
};

// A single recent branch per school. inspectMethod retains the original
// role, reachable transitions, location and use of each previous step.
function continuations(s,id){
 const latest=new Map();
 for(const {result:r} of calendarChecks(s,id)??checkHistory(s)){
  const c=r.check,m=c?.method;
  if(c?.actorId===id&&m?.kind==='fighting'&&r.revision>(latest.get(m.fact)?.revision??-1))
   latest.set(m.fact,{revision:r.revision,after:m.next.length?c.targetId:null});
 }
 return latest;
}
function lessons(s,id,schools){
 const out=[],last=schools.length?continuations(s,id):null;
 for(const school of schools){
  const fact=school.fact,after=last.get(fact)?.after;
  for(const prior of after?[after,undefined]:[undefined]){
   const session=inspectMethod(s,id,fact,prior);
   if(!session.ready)continue;
   for(const x of session.choices){
    // A partner must have their own actual, authorised session. Solo
    // work cannot claim opposition or supply someone else's turn.
    if(x.foundation?.ready===false||x.opposition||x.system&&!s[personal[x.system]]?.[id])continue;
    const move=school.moves.find(m=>m.move===x.move);
    out.push({skill:x.skill,method:x.method,description:school.name+' · '+x.name,
     seconds:x.seconds,effort:x.intensity===3?'heavy':'moderate',dc:lessonDC[x.intensity],move,school,round:session.round});
   }
  }
 }
 return out;
}
// Suggest ordinary corrective practice only for a school actually known
// to the actor. An optional aid alone cannot create a new NPC obligation.
function foundations(s,id,schools,weapon){
 const skills=weapon?[weapon,...bare]:[...bare],gaps=new Set();
 for(const school of schools)for(const move of school.moves){
  if(!move.foundation||move.system&&!s[personal[move.system]]?.[id])continue;
  for(const row of move.foundation.rows){
   if(row.kind!=='skills'||row.met||row.role==='supporting'||!move.foundation.ready&&row.role!=='mandatory')continue;
   if(row.key==='balance'&&!skills.includes('balance'))skills.push('balance');
   if(skills.includes(row.key))gaps.add(row.key);
  }
 }
 return {skills,gaps};
}
const variants=[
 [12,''],[15,', on the weaker side'],[18,', reversing halfway'],[22,', through a broken rhythm on the weaker side'],
 [26,', alternating sides through a broken rhythm with eyes closed'],
 [30,', reversing twice in one breath with eyes closed'],
 [34,', reversing three times in one breath with eyes closed and no audible footfall'],
 [38,', reversing four times in one breath with eyes closed, silent feet and unbroken rhythm']
];
function fundamental(skill,rank){
 // The obstacle changes as a fighter takes on a more demanding exercise.
 // Its actual DC remains fixed at each level. Existing training still helps.
 const subject=drills[skill]??'Recover the weapon point before the next step';
 const [dc,variation]=variants[rank];
 return {skill,seconds:120+60*rank,dc,effort:rank<2?'moderate':'heavy',description:subject+variation};
}
// Rate different obstacles, never adjust the DC of the same movement.
// The usual drill stays available. A very easy or punishing drill may
// suggest another one. Use the real check profile, without drawing dice.
function assessment(s,id){
 const scores=new Map();
 return skill=>{
  if(!scores.has(skill)){
   const check=prepareCheck(s,{location:s.actors[id].location,context:{actorId:id,check:{skill}}});
   scores.set(skill,check.actor?.modifier);
  }
  return scores.get(skill);
 };
}
function exercises(skill,record,score,gap){
 if(score===undefined)return [];
 const rank=record.count>=60?3:record.count>=25?2:record.count>=10?1:0;
 const usual=fundamental(skill,rank);
 let r=rank;
 // A known foundation can call for an advanced variation even after all
 // four common drills are certain and therefore grant no more practice.
 const limit=gap||record.count>=150?variants.length-1:3;
 while(r<limit&&variants[r][0]-score<6)r++;
 while(r>0&&variants[r][0]-score>15)r--;
 return r===rank?[usual]:[usual,fundamental(skill,r)];
}
function traditions(s,id){
 return s.actors[id].knowledge.filter(culturalRecord).flatMap(fact=>fightingExercises(s,fact));
}
function candidate(s,id,x,item,hash){
 const {skill,method,description,seconds,effort,dc}=x,location=s.actors[id].location;
 if(needsWeapon(skill)&&(weaponSkill(s,item)!==skill||!heldPracticeWeapon(s,id,item,seconds)))return null;
 const target={location,progress:0,context:{actorId:id,description:description.slice(0,160),uses:1,seconds,dc,cost:0,
  check:{skill,effort},requiresKnowledge:method?[method.fact]:x.tradition?[x.tradition]:[],successFacts:[],...(method?{method}:{})}};
 // An unrelated world event cannot change the identity of an unfinished
 // exercise. A new check by this pupil always starts a fresh attempt.
 let prior=0;
 for(const {result:r} of calendarChecks(s,id)??checkHistory(s))if(r.check?.actorId===id)prior=Math.max(prior,r.revision);
 const targetId=practiceId+hash([prior,target,needsWeapon(skill)?item:null]).slice(0,32);
 if(Object.hasOwn(s.targets,targetId))return null;
 return {targetId,target,skill,...(x.tradition?{tradition:x.tradition}:{}),...(needsWeapon(skill)?{item}:{}),...(x.move?{move:x.move}:{})};
}
export function practiceOptions(s,id,hash){
 if(!readiness(s,id))return [];
 const item=s.goods?.equipment?.[id]?.weapon,weapon=weaponSkill(s,item);
 const score=assessment(s,id);
 const schools=fightingStyleView(s,id).fightingStyles??[],courses=lessons(s,id,schools);
 const {skills,gaps}=foundations(s,id,schools,weapon);
 for(const skill of skills)courses.push(...exercises(skill,trainingEvidence(s,id,skill),score(skill),gaps.has(skill)));
 return courses.concat(traditions(s,id)).map(x=>candidate(s,id,x,item,hash)).filter(Boolean);
}

// A student's own prior attempts, a real weapon, school or specialisation
// can motivate study. Neither a native rank nor a surname teaches a style.
function activity(s,id){
 const actor=s.actors[id],n=actor.agency;
 let pressure,miss;
 for(let i=n.memory.length-1;i>=0;i--){
  const e=n.memory[i];
  if(e.actorId===id&&e.targetId?.startsWith(practiceId))break;
  if(e.actorId!==id&&['attacked-hit','arena-hit-received'].includes(e.outcome))pressure=true;
  if(e.actorId===id&&['arena-miss','combat-miss','combat-suppressed','combat-countered'].includes(e.outcome)){
   const hit=checkHistory(s).find(h=>h.result.revision===e.revision)?.result.combat;
   if(hit?.fighting?.actorId===id){miss=hit.fighting.skill;break;}
  }
 }
 return {pressure,miss};
}
// Two fruitless attempts at the very same form suggest working on
// its physical foundation. Another activity or a new branch breaks the run.
function repeatedSetback(s,id){
 let prior;
 for(let i=s.actors[id].agency.memory.length-1;i>=0;i--){
  const e=s.actors[id].agency.memory[i];
  if(e.actorId!==id)continue;
  if(e.outcome!=='failure'||!e.targetId.startsWith(practiceId))return;
  const c=s.targets[e.targetId]?.context;
  if(!c?.method)return;
  if(prior)return prior.fact===c.method.fact&&prior.move===c.method.move?c.check.skill:undefined;
  prior=c.method;
 }
}
function chooseWeapon(s,id,moves){
 const a=s.actors[id];
 if(s.goods?.equipment?.[id]?.weapon)return;
 for(const [item,count] of Object.entries(s.goods?.stocks?.[id]??{})){
  if(!count)continue;
  const skill=weaponSkill(s,item);
  if(!skill)continue;
  const school=moves.some(x=>x.skill===skill);
  if(!school&&!trainingEvidence(s,id,skill).specialty&&!a.agency.combatTactics)continue;
  const targetId='equip-'+item,t=s.targets[targetId];
  if(a.agency.goals.some(g=>!g.done&&g.targetId===targetId))continue;
  const fit=t?.portableItem&&!t.secret&&!t.opportunity&&t.goods?.kind==='equip'&&t.goods.item===item&&t.goods.cost===0?
   {targetId}:contextualFitting(s,id,item,'equip');
  if(fit)return {...fit,priority:school?37:11};
 }
}
// An already familiar entrance is worth repeating if it leads to real
// work later. Search only this pupil's reachable solo branches. A certain
// success cannot lead to the failure branch. Cycles spend session rounds.
function usefulLesson(s,id,x,item,score){
 const rule=s.world.facts[x.method.fact].method;
 const byId=new Map(rule.moves.map(m=>[m.id,m])),role=byId.get(x.method.move).role;
 const seen=new Set();
 let level=[x.method.move];
 for(let round=x.round;round<=rule.limit&&level.length;round++){
  const next=new Set();
  for(const key of level){
   if(seen.has(key))continue;
   seen.add(key);
   const a=byId.get(key);
   if(a.role!==role||a.opposition||a.system&&!s[personal[a.system]]?.[id])continue;
   if(needsWeapon(a.skill)&&(weaponSkill(s,item)!==a.skill||!heldPracticeWeapon(s,id,item,a.seconds)))continue;
   const m=x.school.moves.find(v=>v.move===key);
   if(m.foundation?.ready===false)continue;
   const value=score(a.skill),needed=lessonDC[a.intensity]-value-(m.foundation?.modifier??0);
   if(value===undefined||needed>20)continue;
   if(!m.proven||needed>1&&m.practice<(nextStylePractice(m.rank)??0))return true;
   for(const v of a.win)next.add(v);
   if(needed>1)for(const v of a.loss)next.add(v);
  }
  level=[...next];
 }
 return false;
}
export function fightingDevelopment(s,id,hash,awareness,localTargets){
 const a=s.actors[id],n=a.agency,h=a.living?.health;
 const empty={choices:[],targets:{}};
 if(!n||!readiness(s,id)||n.militaryStrategy||n.routine?.study||
    h.hp<=h.maxHp/2||h.stamina<=h.maxStamina/4||
    n.goals.some(g=>!g.done&&s.targets[g.targetId]?.combat&&arenaBlocksTraining(s,g.targetId)))return empty;
 const seen=awareness??combatAwareness(s,id);
 if(seen.threats.size||seen.trails.length)return empty;
 const {choices,targets}=fightingStudy(s,id,localTargets);
 const schools=fightingStyleView(s,id).fightingStyles??[],moves=lessons(s,id,schools);
 const fit=chooseWeapon(s,id,moves);
 function offer(x,intent,priority){
  if(!x)return;
  const {targetId,target}=x;
  if(target)targets[targetId]=target;
  if(intent==='attempt')priority-=strain;
  choices.push({id:targetId,targetId,source:'research',intent,motive:'growth',priority,repeat:false,done:false});
 }
 const item=s.goods?.equipment?.[id]?.weapon,weapon=weaponSkill(s,item);
 const {pressure,miss}=activity(s,id),p=n.personality,score=assessment(s,id);
 const setback=repeatedSetback(s,id);
 // A tiring drill competes with tending injuries, ordinary work and rest.
 // This changes only the appeal of an optional proposal. The action still
 // owns the real exertion, native recovery and capability check.
 const fatigue=100-(practiceCondition(a,s.time)?.retentionPercent??100);
 const burden=100*(1-h.hp/h.maxHp)+100*(1-h.stamina/h.maxStamina)+Math.min(20,h.injuries.length*10)+fatigue;
 const strain=Math.floor(burden*(50+p.caution)/150);
 if(fit)offer(fit,'equip',fit.priority);
 const last=n.memory.findLast(e=>e.actorId===id),repeating=last?.targetId?.startsWith(practiceId);
 // Vary independent practice and leave room for ordinary obligations.
 // No cooldown is imposed on an authored lesson or a player's choice.
 for(const x of moves){
  const step=x.method.after;
  if(repeating&&!step&&last.time===s.time)continue;
  const m=x.move;
  if(!usefulLesson(s,id,x,item,score))continue;
  const focus=m.form==='defence'||m.form==='evasion'?p.caution:p.ambition;
  const weight=(m.proven?12:39)+(step?9:0)+Math.floor((focus-50)/10)-(repeating&&!step?15:0);
  offer(candidate(s,id,x,item,hash),'attempt',weight);
 }
 if(!repeating||last.time!==s.time){
  // A familiar teaching image can suggest a specific voluntary exercise.
  // Its difficulty and effort come from the exercise, never nationality.
  for(const x of traditions(s,id)){
   const record=trainingEvidence(s,id,x.skill);
   if(record.count>=25)continue;
   const affinity=x.skill==='footwork'?p.caution:x.skill==='unarmed'?p.ambition:p.diligence;
   const priority=14+Math.floor(affinity/10)-record.practice*2-(repeating?10:0);
   if(priority>0)offer(candidate(s,id,x,item,hash),'attempt',priority);
  }
  const practitioner=Object.values(personal).some(k=>s[k]?.[id]);
  const {skills,gaps}=foundations(s,id,schools,weapon);
  for(const skill of skills){
   const record=trainingEvidence(s,id,skill);
   // A known method can still need practice after the check bonus caps.
   // Do not turn higher proficiency into a blanket demand for more drills.
   if(record.count>=150&&!gaps.has(skill))continue;
   // One corrective drill after a fright need not become a career.
   const committed=record.specialty||record.mastery||record.count>=10||weapon===skill;
   const correcting=gaps.has(skill)||miss===skill||setback===skill||pressure&&skill==='footwork';
   if(!correcting&&!committed&&!n.combatTactics&&!(practitioner&&skill==='footwork'&&p.caution>p.ambition))continue;
   const preference=skill==='footwork'?p.caution:skill==='wrestling'?p.diligence:p.ambition;
   const weight=(setback===skill?45:correcting?33:committed?13:4)+Math.floor(preference/15)-record.practice*2-(repeating?12:0);
   if(weight>0){
    const value=score(skill),exercise=exercises(skill,record,value,gaps.has(skill)).at(-1);
    if(exercise&&exercise.dc>value+1)offer(candidate(s,id,exercise,item,hash),'attempt',weight);
   }
  }
 }
 return {choices,targets};
}

// A spirit gets the actual proposal, including the specific movement.
// This only scores forms already proven by the person seeking permission.
export function covenantMovement(s,id,skill){
 let best;
 for(const {fact,moves} of fightingStyleView(s,id).fightingStyles??[])for(const x of moves){
  if(!x.proven||x.foundation?.ready===false||x.form!=='attack'||x.skill!==skill||x.system&&x.system!=='covenant')continue;
  const score=stylePreference(s.actors[id],x);
  if(score>(best?.score??0))best={style:{fact,move:x.move},score};
 }
 return best;
}
