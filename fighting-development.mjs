// A drill is a proposal for the existing physical check owner. No private
// training meter, fixed build, made-up opponent or new source of rank.
import {inspectMethod} from './authored-methods.mjs';
import {fightingStyleView,stylePreference} from './fighting-styles.mjs';
import {heldPracticeWeapon,contextualFitting} from './crafted-equipment.mjs';
import {weaponSkill} from './weapon-training.mjs';
import {trainingEvidence} from './skill-practice.mjs';
import {checkHistory} from './campaign-history.mjs';
import {activeRecovery} from './combat-timing.mjs';
import {activeControl,activeSurrender,surrenderOffers} from './combat.mjs';
import {combatAwareness} from './npc-combat.mjs';
import {fightingExercises,culturalRecord} from './cultural-life.mjs';
import {fightingStudy} from './fighting-study.mjs';

const personal={martial:'martial',arcane:'arcane',soul:'souls',runic:'runic',dimensional:'dimensional',
 transmutation:'transmutation',covenant:'covenant',mysticism:'mysticism'};
const bare=['unarmed','footwork','wrestling'];
const drills={
 unarmed:'Stop a strike a finger short of a shifting mark',
 footwork:'Change direction between uneven markers without losing balance',
 wrestling:'Recover the base of a throw from a low stance'
};
const needsWeapon=skill=>!bare.includes(skill);
const practiceId='fighting-practice-';
const readiness=(s,id)=>{
 const a=s.actors[id],h=a?.living?.health;
 return s.embodiedAscension===true&&h?.hp>0&&h.stamina>0&&!a.wildlife&&!a.possession&&!s.spirits?.[id]?.artifact&&
  !activeRecovery(s,id)&&!activeControl(s,id)&&!activeSurrender(s,id)&&!surrenderOffers(s,id).length&&!s.lifecycles?.[id]?.death;
};

// A single recent branch per school. inspectMethod retains the original
// role, reachable transitions, location and use of each previous step.
function continuations(s,id){
 const latest=new Map();
 for(const {result:r} of checkHistory(s)){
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
    if(x.opposition||x.system&&!s[personal[x.system]]?.[id])continue;
    const move=school.moves.find(m=>m.move===x.move);
    out.push({skill:x.skill,method:x.method,description:school.name+' · '+x.name,
     seconds:x.seconds,effort:x.intensity===3?'heavy':'moderate',dc:[0,12,15,18][x.intensity],move});
   }
  }
 }
 return out;
}
function fundamental(skill,record){
 // The obstacle changes as a fighter takes on a more demanding exercise.
 // Its actual DC remains fixed at each level. Existing training still helps.
 const subject=drills[skill]??'Recover the weapon point before the next step';
 const rank=record.count>=60?3:record.count>=25?2:record.count>=10?1:0;
 return {skill,seconds:[120,180,240,300][rank],dc:[12,15,18,22][rank],effort:rank<2?'moderate':'heavy',
  description:subject+['',', on the weaker side',', reversing halfway',', through a broken rhythm on the weaker side'][rank]};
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
 for(const {result:r} of checkHistory(s))if(r.check?.actorId===id)prior=Math.max(prior,r.revision);
 const targetId=practiceId+hash([prior,target,needsWeapon(skill)?item:null]).slice(0,32);
 if(Object.hasOwn(s.targets,targetId))return null;
 return {targetId,target,skill,...(x.tradition?{tradition:x.tradition}:{}),...(needsWeapon(skill)?{item}:{}),...(x.move?{move:x.move}:{})};
}
export function practiceOptions(s,id,hash){
 if(!readiness(s,id))return [];
 const item=s.goods?.equipment?.[id]?.weapon,weapon=weaponSkill(s,item);
 const courses=lessons(s,id,fightingStyleView(s,id).fightingStyles??[]);
 for(const skill of weapon?[weapon,...bare]:bare)courses.push(fundamental(skill,trainingEvidence(s,id,skill)));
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
  if(e.actorId!==id&&e.outcome==='attacked-hit')pressure=true;
  if(e.actorId===id&&['combat-miss','combat-suppressed','combat-countered'].includes(e.outcome)){
   const hit=checkHistory(s).find(h=>h.result.revision===e.revision)?.result.combat;
   if(hit?.fighting?.actorId===id){miss=hit.fighting.skill;break;}
  }
 }
 return {pressure,miss};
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
export function fightingDevelopment(s,id,hash,awareness,localTargets){
 const a=s.actors[id],n=a.agency,h=a.living?.health;
 const empty={choices:[],targets:{}};
 if(!n||!readiness(s,id)||n.militaryStrategy||n.routine?.study||
    h.hp<=h.maxHp/2||h.stamina<=h.maxStamina/4||
    n.goals.some(g=>!g.done&&s.targets[g.targetId]?.combat))return empty;
 const seen=awareness??combatAwareness(s,id);
 if(seen.threats.size||seen.trails.length)return empty;
 const {choices,targets}=fightingStudy(s,id,localTargets);
 const schools=fightingStyleView(s,id).fightingStyles??[],moves=lessons(s,id,schools);
 const fit=chooseWeapon(s,id,moves);
 function offer(x,intent,priority){
  if(!x)return;
  const {targetId,target}=x;
  if(target)targets[targetId]=target;
  choices.push({id:targetId,targetId,source:'research',intent,motive:'growth',priority,repeat:false,done:false});
 }
 if(fit)offer(fit,'equip',fit.priority);
 const item=s.goods?.equipment?.[id]?.weapon,weapon=weaponSkill(s,item);
 const {pressure,miss}=activity(s,id),p=n.personality;
 const last=n.memory.findLast(e=>e.actorId===id),repeating=last?.targetId?.startsWith(practiceId);
 // Vary independent practice and leave room for ordinary obligations.
 // No cooldown is imposed on an authored lesson or a player's choice.
 for(const x of moves){
  const step=x.method.after;
  if(repeating&&!step&&last.time===s.time)continue;
  const m=x.move;
  // Preserve access to a later lesson even if this entrance has become
  // familiar. Do not grind a solitary exercise for ranks that need contact.
  const authored=s.world.facts[x.method.fact].method.moves.find(v=>v.id===m.move);
  const branching=authored.win.length||authored.loss.length;
  if(!step&&!branching&&m.proven&&m.practice>=10+2*m.contacts)continue;
  const weight=(step?48:m.proven?17:39)+Math.floor(((m.form==='defence'||m.form==='evasion'?p.caution:p.ambition)-50)/10);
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
  for(const skill of weapon?[weapon,...bare]:bare){
   const record=trainingEvidence(s,id,skill);
   if(record.count>=150)continue;
   const committed=record.specialty||record.mastery||record.count||weapon===skill;
   const correcting=miss===skill||pressure&&skill==='footwork';
   if(!correcting&&!committed&&!n.combatTactics&&!(practitioner&&skill==='footwork'&&p.caution>p.ambition))continue;
   const preference=skill==='footwork'?p.caution:skill==='wrestling'?p.diligence:p.ambition;
   const weight=(correcting?33:committed?13:4)+Math.floor(preference/15)-record.practice*2-(repeating?12:0);
   if(weight>0)offer(candidate(s,id,fundamental(skill,record),item,hash),'attempt',weight);
  }
 }
 return {choices,targets};
}

// A spirit gets the actual proposal, including the specific movement.
// This only scores forms already proven by the person seeking permission.
export function covenantMovement(s,id,skill){
 let best;
 for(const {fact,moves} of fightingStyleView(s,id).fightingStyles??[])for(const x of moves){
  if(!x.proven||x.form!=='attack'||x.skill!==skill||x.system&&x.system!=='covenant')continue;
  const score=stylePreference(s.actors[id],x);
  if(score>(best?.score??0))best={style:{fact,move:x.move},score};
 }
 return best;
}
