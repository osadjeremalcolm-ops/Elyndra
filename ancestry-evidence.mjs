// On-demand private deliberation. Read actual attainments and completed
// activity rather than inferring them from a name, age or aptitude.
import {raceOf,racialAdultYears,YEAR,isPersonified} from './species.mjs';
import {personalPaths} from './people-origins.mjs';
import {mcRealm} from './martial-mc01.mjs';
import {familyDependents} from './families.mjs';
import {culturalRecord} from './cultural-life.mjs';
import {hasCredential,skillDegree} from './professions.mjs';
import {experience,contested,timedAction} from './skill-practice.mjs';
import {newPhysicalSkills} from './weapon-training.mjs';

const fighting=new Set(['wrestling','footwork','archery','swordsmanship',...Object.keys(newPhysicalSkills)]);
function yearsOf(s,id){
 const l=s.lifecycles?.[id];
 if(!l)return null;
 const age=BigInt(l.ageSeconds)+BigInt((l.death?.time??s.time)-l.registeredAt);
 return Number(age/BigInt(YEAR));
}
function activeAdult(s,id){
 const body=s.actors[id]?.living;
 return (body?.origin==='mortal'||isPersonified(s.actors[id]))&&body.health.hp>0&&!s.lifecycles?.[id]?.death&&!s.reincarnations?.[id]&&
  yearsOf(s,id)>=racialAdultYears(body,s);
}

// Authority over an existing subordinate is evidence of leadership, never
// permission to act on their behalf. A family or household alone is not a band.
export function followersOf(s,id){
 if(!activeAdult(s,id))return [];
 const race=raceOf(s.actors[id].living),people=new Set();
 for(const org of Object.values(s.organisations??{})){
  if(!Object.hasOwn(org.members,id))continue;
  const role=org.roles[org.members[id].role];
  if(!role||!role.permissions.some(p=>p==='command'||p==='appoint')||
     role.credential&&!hasCredential(s.actors[id],role.credential))continue;
  for(const [other,member] of Object.entries(org.members)){
   if(other===id||org.roles[member.role].rank>=role.rank||raceOf(s.actors[other]?.living)!==race||!activeAdult(s,other))continue;
   people.add(other);
  }
 }
 return [...people].sort();
}

export {attainments as nativeAttainments};
function attainments(s,id){
 const earned=[];
 for(const path of personalPaths){
  const row=s[path==='soul'?'souls':path]?.[id];
  if(!row)continue;
  const stage=path==='martial'&&row.mc01?mcRealm(row):path==='arcane'?Math.max(0,row.circle):
   path==='runic'?row.order:row.proofs?.length??0;
  earned.push({path,stage});
 }
 return earned;
}

// Replay only settled party and expedition changes, in receipt order.
// Leaving a party cannot turn an old cooperative exercise into a victory.
// A later alliance cannot retroactively erase a genuine contest.
function companionHistory(s,id){
 const links=[];
 for(const [key,h] of Object.entries(s.history)){
  const r=h.result,x=r.social?.party,y=r.social?.expeditionRecord,z=r.occupation?.surveyReport;
  if(!r.success||(!x&&!y&&!z?.agreement))continue;
  links.push({key,at:r.revision,x,y,z,outcome:r.social?.outcome});
 }
 links.sort((a,b)=>a.at-b.at);
 const units=Object.values(s.organisations??{}).filter(o=>Object.hasOwn(o.members,id));
 return (other,revision)=>{
  // Shared schools, guilds and families do not by themselves imply an
  // alliance. An actual officer and their own troops are different.
  for(const o of units){
   const a=o.members[id],b=o.members[other];
   if(!b||a.joinedAt>revision||b.joinedAt>revision)continue;
   if([a,b].some(m=>o.roles[m.role].permissions.includes('command')))return true;
  }
  if(!links.length)return false;
  const groups=new Map();
  for(const {key,at,x,y,z,outcome} of links){
   if(at>=revision)break;
   if(x?.kind==='accepted'&&x.id===key&&x.revision===at){
    if(x.supersedes)groups.delete(x.supersedes);
    groups.set(key,x);
   }else if(x?.kind==='left')groups.delete(x.id);
   if(y){
    if(outcome==='accepted')groups.set('survey:'+y.agreement,y);
    else groups.delete('survey:'+y.agreement);
   }
   if(z?.agreement)groups.delete('survey:'+z.agreement);
  }
  const leaders=new Set([id]);
  for(const p of groups.values())if(p.companion===id)leaders.add(p.leader);
  if(leaders.has(other))return true;
  for(const p of groups.values())if(p.companion===other&&leaders.has(p.leader))return true;
  return false;
 };
}

const controls=new Set(['grapple','pin','disarm','capture','escape','sever-guard','displace-intent','bind-intent']);
function contestedOpponents(s,id,h,opponents,companions){
 const q=h.encounterAction,r=h.result,c=r.combat;
 if(q?.intent!=='attempt'||!c||c.interrupted||!r.success)return;
 const t=s.targets[q.targetId],attack=t?.combat;
 if(t?.context?.actorId!==q.actorId||attack?.kind!==c.kind)return;
 for(const hit of c.kind==='area'?c.impacts??[]:[c]){
  const defending=hit.opponent===id,other=defending?q.actorId:hit.opponent;
  if(!defending&&q.actorId!==id||other===id||opponents.has(other))continue;
  if(c.kind==='area'?!attack.opponents.includes(hit.opponent):attack.opponent!==hit.opponent)continue;
  if(c.kind==='control'){
   if(defending||!c.established||c.acceptedSurrender||!controls.has(c.mode)||!contested(r))continue;
  }else if(!['strike','area'].includes(c.kind)||!hit.hit)continue;
  else if(defending){
   // Bracing, an unused guard or someone else's cover cannot teach a counter.
   if(hit.guard!=='counter'||!(hit.counter?.absorbed>0))continue;
  }else if(!(hit.damage>0)||!contested(r)&&!hit.incapacitated&&!hit.injury)continue;
  const adversary=s.actors[other],body=adversary?.living;
  // Use the same minimum peer-health comparison as a native pursuit.
  // A genuine final hit remains part of the record after the opponent dies.
  if(!body||!['mortal','wildlife','divine','spirit'].includes(body.origin)||
     body.health.maxHp<s.actors[id].living.health.maxHp/2||
     adversary.controller==='world'&&!adversary.agency&&!adversary.wildlife||
     adversary.controller!=='world'&&adversary.controller===s.actors[id].controller||
     companions(other,r.revision))continue;
  opponents.add(other);
 }
}

function learned(s,id,r,lessons){
 const actor=s.actors[id],d=r.discovery;
 if(d?.culturalLesson?.teacher===id&&d.culturalLesson.student!==id&&actor.knowledge.includes(d.culturalLesson.fact)&&
    s.actors[d.culturalLesson.student]?.knowledge.includes(d.culturalLesson.fact))
  lessons.add('teaching:'+d.culturalLesson.fact);
 if(d?.skillAttainment?.actor===id)lessons.add('craft:'+d.skillAttainment.fact);
 const survey=r.occupation?.surveyReport;
 if(survey?.agreement&&[survey.leader,survey.companion].includes(id))lessons.add('survey:'+survey.survey);
 const made=r.inventory?.creation;
 if(made?.maker===id&&made.design&&(made.work?.assessment?.originalContributions>0||
    made.qualityGrade>=4&&r.inventory.commission?.status==='complete'))lessons.add('design:'+made.design);
 if(r.pursuit?.actorId===id&&['service','expedition','masterwork'].includes(r.pursuit.source))
  lessons.add(r.pursuit.source+':'+r.pursuit.discipline);
 if(d?.survey?.actor===id||r.check?.actorId===id&&contested(r)){
  // Several facts from one survey or return visits to the same subject
  // count once. Hearing a rumour, reading a notice or watching does not.
  for(const fact of d?.learned??[]){
   const f=s.world?.facts[fact];
   if(f?.kind==='fact'&&f.discovery==='resolved'&&actor.knowledge.includes(fact))lessons.add('finding:'+f.entityId);
  }
 }
}

export function ancestryEvidence(s,id){
 if(!Object.hasOwn(s.actors,id))throw Error('unknown ancestry subject');
 const actor=s.actors[id],disciplines=attainments(s,id);
 const cultures=new Set(),opponents=new Set(),lessons=new Set();
 for(const k of actor.knowledge){
  const f=s.world?.facts[k];
  if(culturalRecord(k)&&f?.kind==='fact'&&f.discovery==='narrative'&&!f.method)cultures.add(f.entityId);
 }
 // Count breadth, not pooled ranks. One subject can demonstrate depth in
 // one native law without being a hybrid. Actual stages stay separately visible.
 for(const {path,stage} of disciplines)if(stage>0)lessons.add('native:'+path);
 for(const [profession,c] of Object.entries(actor.career??{}))
  if(c.qualifications.length||c.skills.some(k=>skillDegree(c.mastery?.[k]??10)?.degree>=3))lessons.add('profession:'+profession);
 let parties;
 for(const h of Object.values(s.history??{})){
  const r=h.result;
  if(r.status!=='committed'||!r.success||r.possessedAction||!timedAction(r))continue;
  if(r.combat)contestedOpponents(s,id,h,opponents,(other,revision)=>(parties??=companionHistory(s,id))(other,revision));
  else learned(s,id,r,lessons);
 }
 let practice=0;
 for(const row of experience(s,id))if(fighting.has(row.skill))practice=Math.max(practice,row.practice);
 return {adult:activeAdult(s,id),years:yearsOf(s,id),disciplines,cultures:cultures.size,wisdom:lessons.size,
  combat:opponents.size,practice,leadership:followersOf(s,id).length,household:familyDependents(s,id).length};
}
