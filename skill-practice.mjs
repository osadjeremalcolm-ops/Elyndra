// One journal for deliberate lessons, resistance and contested physical contact.
// This is a derived view. Reading or previewing never writes skill progress.
import {checkHistory,calendarChecks} from './campaign-history.mjs';
import {isDeepStrictEqual} from 'node:util';
import {skillDegree} from './professions.mjs';

// A simultaneous reply already advanced the shared clock. Both fighters
// performed the strike for that interval, although one receipt adds zero.
export function timedAction(r){
 if(r.elapsed!==0)return Number.isSafeInteger(r.elapsed)&&r.elapsed>0;
 const c=r.combat,x=c?.exchange;
 return c?.kind==='strike'&&x?.simultaneous===true&&x.reaction?.kind==='strike'&&
  x.reaction.actorId===c.opponent&&x.reaction.at===x.endedAt&&x.scheduledAt===x.endedAt&&
  Number.isSafeInteger(x.startedAt)&&Number.isSafeInteger(x.endedAt)&&x.endedAt>x.startedAt;
}
export function contested(r){
 if(!Number.isInteger(r.roll)||r.roll<1||r.roll>20||!timedAction(r))return false;
 const needed=r.dc-(r.total-r.roll);
 return needed>1&&needed<=20;
}

// A teacher can name the stage without disclosing the student's ledger.
// These are practice stages, not professional credentials or native realms.
const stages=Object.freeze(['Novice','Initiate','Apprentice','Adept','Expert','Virtuoso','Master',
 'Grandmaster','Sage','Transcendent','Pinnacle']);
export const maxSkillTier=stages.length-1;
export const skillStage=tier=>Number.isInteger(tier)?stages[tier]:undefined;
export const skillTier=value=>typeof value==='string'?stages.indexOf(value):value;
const steps=[3,10,25,60,150];
export const practiceBonusCap=steps.length;
const ordinarySteps=[...steps,900,4500,18000,72000,288000];
export const ordinaryTier=points=>ordinarySteps.filter(min=>points>=min).length;

function progress(e,thresholds=steps){
 const practice=e.successes*2+Math.min(e.setbacks,e.successes+1)+(e.familiar??0);
 const bonus=thresholds.filter(min=>practice>=min).length;
 return {...e,practice,bonus,next:thresholds[bonus]??null};
}
// The five familiar bonuses remain the limit for a rolled check. Beyond
// that point, additional practice qualifies the pupil for harder methods.
// Movement contact ranks and other users of progress keep their own rules.
export function ordinaryProgress(e){
 const p=progress(e,ordinarySteps);
 if(p.bonus>practiceBonusCap){p.tier=p.bonus;p.bonus=practiceBonusCap;}
 return p;
}
function earlierLesson(s,h){
 const {targetId,skill,personalDc}=h.priorPractice;
 return {actorId:s.targets[targetId].context.actorId,skill,won:h.result.total>=(personalDc??h.result.dc)};
}
// Only the private actor lists grow monotonically. A fresh draft has
// different lists and a new cursor. Never expose the mutable tallies.
const tallies=new WeakMap();
function experience(s,actor){
 const personal=calendarChecks(s,actor),checks=personal??checkHistory(s);
 const cursor=tallies.get(checks)??{through:0,bySkill:new Map()};
 const {bySkill}=cursor;
 for(let i=cursor.through;i<checks.length;i++){
  const h=checks[i];
  const r=h.result,c=r.check;
  const q=r.rehearsal;
  if(q?.actorId===actor){
   const e=bySkill.get(q.skill)??{skill:q.skill,successes:0,setbacks:0};
   e.familiar=(e.familiar??0)+q.gained;
   e.carry=((e.carry??0)+q.seconds%1800)%1800;
   bySkill.set(q.skill,e);
  }
  if(r.roll===null||!timedAction(r))continue;
  const defending=h.resistance?.actorId===actor;
  const fighting=r.combat?.fighting;
  if(fighting&&!contested(r))continue;
  const side=fighting??(h.priorPractice?earlierLesson(s,h):defending?h.resistance:c);
  if(side?.actorId!==actor)continue;
  const skill=side.skill;
  const e=bySkill.get(skill)??{skill,successes:0,setbacks:0};
  if(fighting?r.success:h.priorPractice?side.won:c.outcome===(defending?'loss':'win'))e.successes++;
  else e.setbacks++;
  bySkill.set(skill,e);
 }
 if(personal&&checks.length){
  cursor.through=checks.length;
  tallies.set(checks,cursor);
 }
 return [...bySkill.values()].map(ordinaryProgress);
}
function advancement(old,won){
 const next=ordinaryProgress({...old,successes:old.successes+Number(won),setbacks:old.setbacks+Number(!won)});
 const gained=next.practice-old.practice;
 return {next,learning:gained?{gained,practice:next.practice,bonus:next.bonus,next:next.next}:undefined};
}
// Carry the fraction across real paid intervals. No invented win, setback,
// method completion or bank of unused awards after a skill reaches its cap.
// A first demonstration can make a beginner comfortable. Further fluency
// depends on actual uses, and rehearsal alone cannot make an expert.
export function rehearse(old,seconds){
 const prior=old??{successes:0,setbacks:0};
 const carry=(prior.carry??0)+seconds%1800,earned=prior.familiar??0;
 const room=Math.max(0,Math.min(60,3+prior.successes*2)-earned);
 const gained=Math.min(room,Math.floor(seconds/1800)+Math.floor(carry/1800));
 return {gained,next:ordinaryProgress({...prior,familiar:earned+gained,carry:carry%1800})};
}
export function rehearsalReceipt(s,actorId,targetId,skill,seconds){
 const old=experience(s,actorId).find(e=>e.skill===skill);
 const {gained,next}=rehearse(old,seconds);
 return {actorId,targetId,skill,seconds,gained,practice:next.practice};
}
export function recordPractice(s,side,won){
 const old=experience(s,side.actorId).find(e=>e.skill===side.skill)??progress({successes:0,setbacks:0});
 const {learning}=advancement(old,won);
 if(learning)side.learning=learning;
}

// Validate the previous bonus and the new displayed award against the
// chronology, even if a save serialises its request keys in another order.
function verifyPractice(records,x,rolled,won){
 const key=x.actorId+':'+x.skill;
 const old=records.get(key)??progress({successes:0,setbacks:0});
 const {next,learning}=rolled?advancement(old,won):{next:old};
 // Earlier records ended their displayed ladder at +5. Accept only that
 // historical null next target. All earned points and rolls still match.
 const expected=learning?.bonus===practiceBonusCap&&x.learning?.next===null?{...learning,next:null}:learning;
 if((x.parts.practice??0)!==old.bonus||x.practice!==undefined&&x.practice!==old.practice||!isDeepStrictEqual(x.learning,expected))throw Error('invalid skill practice');
 records.set(key,next);
}

export function trainingEvidence(s,actor,skill){
 const a=s.actors[actor],p=s.checkProfiles?.[actor];
 const specialty=p?.specialties?.includes(skill)?a.proficiency:0;
 const mastery=Math.max(0,...Object.values(a.career??{}).map(c=>c.skills.includes(skill)?skillDegree(c.mastery?.[skill]??10)?.degree??0:0));
 const entry=experience(s,actor).find(e=>e.skill===skill);
 return {specialty,mastery,practice:entry?.bonus??0,count:entry?.practice??0};
}

export {progress,earlierLesson,experience,advancement,verifyPractice};
