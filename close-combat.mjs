import {unpersonified} from './species.mjs';
import {application} from './native-imbuement.mjs';
import {offensiveSystem} from './combat-offense.mjs';
// Learned physical skills are shared by ordinary people and practitioners.
// No stage, technique name, possession or enrolment supplies a fighting degree.
import {trainingEvidence,timedAction} from './skill-practice.mjs';
import {newPhysicalSkills,weaponSkill} from './weapon-training.mjs';

const holds=new Set(['grapple','escape','maintain','disarm','pin','capture']);
const skills=new Set(['footwork','wrestling','swordsmanship',...Object.keys(newPhysicalSkills)]);
const trainingBonus=parts=>Math.min(8,Math.max(parts.mastery??0,parts.specialty??0)+parts.practice);

export function closeTraining(s,actorId,skill){
 if(!skills.has(skill)||!Object.hasOwn(s.actors,actorId))return null;
 const {specialty,mastery,practice,count}=trainingEvidence(s,actorId,skill);
 const parts={practice};
 if(mastery||specialty)parts[mastery>=specialty?'mastery':'specialty']=Math.max(mastery,specialty);
 return {actorId,skill,bonus:trainingBonus(parts),practice:count,parts};
}

// Classify the actual carrier. Proximity alone never turns a cast into a
// sword cut, or a remotely applied command into physical wrestling.
export function contactSkill(s,t,item){
 const c=t?.combat;
 if(c?.kind==='control'&&c.mode==='feint')return c.carrier==='weapon'?weaponSkill(s,item):'unarmed';
 if(c?.kind==='control')return holds.has(c.mode)?'wrestling':null;
 if(c?.imbue)return c.weapon?weaponSkill(s,item):'unarmed';
 if(c?.kind!=='strike'||c.damageKind!=='kinetic'||(c.reach??2)>2||c.naturalForm||c.hunterKit)return null;
 if(c.scaling&&!(t.transmutationUse?.application==='metamorphic'||t.martialUse&&!t.martialUse.scope&&!['projection','intent','manifestation'].includes(t.martialUse.application)))return null;
 return c.weapon?weaponSkill(s,item):'unarmed';
}

export function contactTraining(s,q,skill){
 const a=s.actors[q.actorId],h=a.living?.health;
 if(!skill||unpersonified(a)||!h||!Object.hasOwn(h,'stamina'))return null;
 return {...closeTraining(s,q.actorId,skill),targetId:q.targetId};
}
export function defenceTraining(s,id,skill){
 const a=s.actors[id],h=a.living?.health;
 if(unpersonified(a)||!h?.stamina||h.injuries.some(i=>i.blocks?.some(k=>[skill,'movement','reflexes',...(skill==='wrestling'?['grip']:[])].includes(k))))return 0;
 return closeTraining(s,id,skill).bonus;
}

// Validate against the historical delivery, never the actor's current
// equipment, degree, location or remaining reserve.
export function verifyFighting(s,h){
 const r=h.result,c=r.combat,x=c.fighting,t=s.targets[x?.targetId],d=t?.combat;
 if(!x||!d||r.check||h.priorPractice||h.resistance||h.partner||c.interrupted||
    h.encounterAction?.actorId!==x.actorId||h.encounterAction.targetId!==x.targetId||h.encounterAction.intent!=='attempt'||
    x.actorId!==t.context.actorId||c.opponent!==d.opponent||c.kind!==d.kind||
    !skills.has(x.skill)||x.skill!==contactSkill(s,t,c.weapon?.item??c.feint?.item)||
    (c.kind==='control'?(c.established!==r.success||c.mode!==d.mode||c.acceptedSurrender||!r.dc):
     (c.hit!==r.success||!!d.weapon!==!!c.weapon))||
    typeof r.success!=='boolean'||!timedAction(r)||
    !Number.isSafeInteger(r.dc)||r.dc<1||
    (r.roll===null?r.total!==null||!r.success:
     !Number.isInteger(r.roll)||r.roll<1||r.roll>20||!Number.isSafeInteger(r.total)||r.success!==(r.total>=r.dc))||
    !Number.isSafeInteger(x.practice)||x.practice<0||!Number.isInteger(x.parts?.practice)||
    Object.entries(x.parts).some(([k,v])=>!['practice','mastery','specialty'].includes(k)||!Number.isSafeInteger(v)||v<0)||
    (x.parts.mastery&&x.parts.specialty)||x.bonus!==trainingBonus(x.parts))throw Error('invalid fighting receipt');
 if(d.mode==='feint'||c.feint){
  if(d.mode!=='feint'||d.carrier!==c.feint?.carrier||!!c.feint?.item!==(d.carrier==='weapon')||
     c.tempo!=='quick'||!c.recovery?.some(v=>v.actorId===x.actorId&&v.cause==='exertion'))throw Error('invalid feint receipt');
 }
 if(d.imbue||c.imbuement){
  const v=c.imbuement;
  if(!v||!d.imbue||d.imbue!==v.carrier||v.application!==application(t)||v.system!==offensiveSystem(t)||
     v.channel!==d.damageKind||v.system!==c.offense?.system||v.native!==c.offense?.bonus||
     d.boundWeapon!==c.weapon?.item||![v.physical,v.native].every(n=>Number.isSafeInteger(n)&&n>0)||
     c.hit&&v.physical+v.native!==c.impact?.output)throw Error('invalid imbued contact receipt');
 }
 return x;
}
