// GM-only scene advice. Read the same person across scenes, changing the
// situation, audience and stakes. No new dispositions, choices or RNG.
import {disclosedPeople} from './character-presentation.mjs';
import {unpersonified} from './species.mjs';
import {speakingBeast} from './beast-speech.mjs';
import {populationCanConverse} from './population.mjs';
import {castBonds} from './families.mjs';
import {portrayalSources} from './portrayal-sources.mjs';
import {learningPortrayal} from './npc-learning.mjs';
import {castTies} from './portrayal-ties.mjs';

const record=x=>x!==null&&typeof x==='object'&&!Array.isArray(x);
const only=(x,keys)=>record(x)&&Object.keys(x).every(k=>keys.includes(k));
const tones=['ordinary','playful','serious','formal','vulnerable','confrontational'];
const kinds=['banter','laugh','answer','question','challenge','dismiss','silence','redirect',
 'withdraw','support','confide','boundary','interrupt','defer','repair'];
const comic=k=>k==='banter'||k==='laugh';

// The account's prose is the witnessed event. These are only lookup tags
// on that event. They cannot set hidden feelings or alter relationships.
export function validateReactions(s,f,register=false){
 const bad=()=>{throw Error('invalid witnessed reactions');};
 if(!record(f.reactions)||f.kind!=='fact'||f.discovery!=='narrative'||f.sceneAt===undefined)bad();
 const rows=Object.entries(f.reactions);
 if(!rows.length||rows.length>6)bad();
 let place;
 for(const [id,r] of rows){
  if(!only(r,['to','kind'])||!kinds.includes(r.kind)||typeof r.to!=='string'||
     id===r.to||!Object.hasOwn(s.actors,id)||!s.actors[id].agency||!Object.hasOwn(s.actors,r.to))bad();
  // Historical accounts remain valid when someone later moves or dies.
  if(register){
   place??=s.actors[id].location;
   if([id,r.to].some(k=>s.actors[k].location!==place||s.lifecycles?.[k]?.death))bad();
  }
 }
}
export function witnessedFact(id,{reactions,...fact}){return {id,...fact};}

// Use only the speaker's own direct experience, never rumour, current
// proximity, a private aside they didn't hear, or a guessed sentiment.
function remembered(s,id,cast){
 const recent=[];
 const known=s.actors[id].knowledge;
 for(let i=known.length-1;i>=0;i--){
  const key=known[i],f=s.world?.facts[key],r=f?.reactions?.[id];
  if(!r||!cast.has(r.to)||!s.actors[r.to].knowledge.includes(key))continue;
  recent.push({fact:key,to:r.to,kind:r.kind,revision:f.revision,at:f.sceneAt});
 }
 return recent.sort((a,b)=>b.revision-a.revision||a.fact.localeCompare(b.fact)).slice(0,3);
}
function situation(input,viewer,ids){
 const bad=()=>{throw Error('invalid portrayal context');};
 if(!only(input,['speaker','addressed','tone','busy','onDuty','public','recent']))bad();
 const {speaker=input.tone!==undefined||input.addressed!==undefined?viewer:undefined,addressed=[],tone='ordinary',busy=[],onDuty=[],recent=[],public:inPublic=false}=input;
 const present=new Set([viewer,...ids]);
 if(speaker!==undefined&&!present.has(speaker)||!tones.includes(tone)||typeof inPublic!=='boolean')bad();
 for(const list of [addressed,busy,onDuty])
  if(!Array.isArray(list)||list.length>6||list.length!==new Set(list).size||
     list.some(id=>!present.has(id)||list===addressed&&id===speaker))bad();
 // Optional reminders for ephemeral banter. Never write these into the
 // journal, grant a memory, or treat a reminder as evidence for a choice.
 if(!Array.isArray(recent)||recent.length>6||recent.some(r=>!only(r,['actor','kind'])||
    !ids.includes(r.actor)||!kinds.includes(r.kind)))bad();
 return {speaker,addressed,tone,busy,onDuty,recent,inPublic};
}

// A tendency and its possible counterpressure, never a moral diagnosis.
// In particular a gregarious person need not like the speaker or be witty.
function delivery(p){
 const open=p.sociability>=67,quiet=p.sociability<=33;
 if(quiet)return p.caution>=65?'Wait for privacy or choose words carefully.':
  p.compassion>=65?'Small practical gestures can carry warmth.':'Few words, or stay with the task.';
 if(open)return p.compassion<=33&&p.ambition>=65?'May use an audience to gain leverage or embarrass a rival.':
  p.compassion<=33?'May dominate or talk past a concern.':
  p.caution>=65?'Talk readily while choosing what to reveal.':
  p.ambition>=75?'May take the floor on a subject of personal interest.':'Readily opens a subject of their own.';
 if(p.diligence>=70)return 'Concrete details may matter more than conversation.';
 if(p.caution<=30)return 'May interrupt or speak before thinking.';
 if(p.caution>=70)return 'Check the premise before answering.';
 if(p.compassion>=70)return 'May offer help without taking sides.';
 if(p.compassion<=30)return 'May weigh inconvenience or advantage first.';
 if(p.ambition>=70)return 'Consider who stands to gain or lose face.';
 return 'Let history, company and the immediate task set the register.';
}
function response(a,id,c,memory){
 const p=a.agency.personality,rel=(c.speaker&&a.agency.relationships[c.speaker])??{};
 const direct=c.addressed.includes(id),busy=c.busy.includes(id),duty=c.onDuty.includes(id);
 const last=memory.find(r=>r.to===c.speaker);
 const situation=id===c.speaker?'speaking':direct?'addressed':c.addressed.length?'aside':'open';
 const health=a.living?.health;
 const strain=health&&(health.stamina<=health.maxStamina*.15||health.injuries?.length);
 let attention;
 if(id===c.speaker)attention='Keep their own purpose in view.';
 else if(last?.kind==='boundary'||last?.kind==='withdraw')
  attention='Check the earlier limit and any repair before resuming familiarity.';
 else if(rel.fear>20)attention='Consider safe distance, caution or outward compliance without trust.';
 else if(rel.resentment>15||rel.trust< -10)
  attention=rel.affection>15?'Care can coexist with hurt or a firm objection.':'Suspicion, a curt answer or disengagement may fit.';
 else if(duty)attention='Protect the responsibility first. Familiarity and exceptions need separate grounds.';
 else if(strain)attention=direct?'Consider a brief answer or asking for space.':'Leave room to rest without joining in.';
 else if(busy)attention=direct?'Consider deferring the answer until a natural pause.':'Can stay with the task or a partner.';
 else if(situation==='aside')attention='Can continue something else or listen without joining.';
 else if(c.tone==='playful'){
  if(last&&comic(last.kind))attention='Check whether the joke has run its course.';
  else if(c.inPublic&&p.caution>=55)attention='Consider embarrassment or a straight answer in company.';
  else if(p.sociability<=35||p.diligence>=75)attention='A literal answer or no uptake may fit.';
  else if(rel.affection>15||rel.compatibility>20)attention='Check this particular joke against familiar boundaries.';
  else attention='Interest in conversation need not extend to this joke.';
 }else if(c.tone==='vulnerable')attention=p.compassion>=60?'Consider quiet help or listening.':'May feel awkward, change subject or leave space.';
 else if(c.tone==='confrontational')attention=p.caution<45?'Consider direct disagreement or interruption.':'Consider postponing the dispute or holding ground quietly.';
 else if(c.tone==='formal'||c.inPublic&&p.caution>=65)attention='Weigh status and who can overhear.';
 else if(c.tone==='serious')attention='Give the issue its weight. Leave room for sincere disagreement.';
 else if(direct)attention='Consider an honest answer, objection or refusal.';
 return {situation,...(attention?{attention}:{}),...(strain?{strained:true}:{}),
  ...(duty?{onDuty:true}:{}),...(busy?{busy:true}:{})};
}
function openGoal(a){
 let best;
 for(const g of a.agency.goals)if(!g.done&&(!g.requiresKnowledge||a.knowledge.includes(g.requiresKnowledge))&&
   (!best||g.priority>best.priority))best=g;
 if(!best)return;
 const {intent,motive,nextAt}=best;
 return {intent,motive,...(nextAt===undefined?{}:{nextAt})};
}
function review(c,people){
 // Compare against actual recent exchanges, never prescribe an opposite
 // reaction, speaker rotation, a quota or a compulsory counter-joke.
 const warnings=[];
 const repeated=[],chorus=new Set(),byFact=new Map();
 for(const row of people){
  const recent=c.recent.filter(r=>r.actor===row.id).map(r=>r.kind);
  const past=(row.recent??[]).filter(r=>!c.speaker||r.to===c.speaker);
  const patterns=[...recent,...past.map(r=>r.kind)];
  if(patterns.length>=2&&patterns[0]===patterns[1])repeated.push(row.id);
  if(comic(recent[0]))chorus.add(row.id);
  if(comic(past[0]?.kind)){
   const id=past[0].fact;
   byFact.set(id,(byFact.get(id)??0)+1);
  }
 }
 if(chorus.size>1||[...byFact.values()].some(n=>n>1))
  warnings.push('Several joined the last joke. Check who still has a stake before extending it.');
 if(repeated.length)warnings.push('Check repeated responses against changed circumstances for '+repeated.join(', ')+'.');
 if(people.length>=3&&c.addressed.length<2)
  warnings.push('Leave room for silence, competing business and exchanges between others.');
 return warnings;
}
export function scenePortrayal(s,viewer,ids,input={},profile,learningScene=false){
 const cast=[...new Set(ids)].filter(id=>id!==viewer&&s.actors[id]?.agency&&
  s.actors[id].location===s.actors[viewer].location&&!s.lifecycles?.[id]?.death).sort();
 const c=situation(input,viewer,cast),members=new Set([viewer,...cast]);
 if(!cast.length)return;
 const people=cast.map(id=>{
  const a=s.actors[id],p=a.agency.personality,voice=a.living?.presentation?.profile?.voice;
  const recent=remembered(s,id,members),goal=openGoal(a);
  const nonverbal=!populationCanConverse(s,id)||unpersonified(a)&&!speakingBeast(s,id);
  const details=profile(s,id),sources=portrayalSources(s,id);
  const partner=id===c.speaker&&c.addressed.length===1?c.addressed[0]:c.speaker;
  // A reunion need not drift into another lesson just because the
  // speaker trained yesterday. Honour the existing scene focus.
  const learning=learningScene&&!nonverbal?learningPortrayal(s,id,partner):undefined;
  // Never truncate a long qualification. Refer to the full owner instead.
  const detail=Object.fromEntries(['beyond','motive'].filter(k=>details?.[k]?.length<=210).map(k=>[k,details[k]]));
  return {id,...(nonverbal?{nonverbal:true}:voice&&voice.length<=160?{voice}:{}),
   ...detail,...(sources.length?{anchor:sources[0]}:{}),
   temperament:{ambition:p.ambition,caution:p.caution,compassion:p.compassion,diligence:p.diligence,sociability:p.sociability},
   ...(goal?{goal}:{}),...(learning?{learning}:{}),...(recent.length?{recent}:{}),
   ...(nonverbal?{delivery:'Behaviour only. Respect actual means of communication.'}:
    {delivery:delivery(p),...response(a,id,c,recent)})};
 });
 const bonds=castBonds(s,[...members]);
 const ties=castTies(s,viewer,cast,id=>bonds.get(id));
 return {...(c.speaker?{speaker:c.speaker}:{}),tone:c.tone,cast:people,ties,review:review(c,people),
  guide:'Private possibilities only. Verify presence, hearing and language. History outranks tendencies. A welcome grants no affection. Check each witness before disclosure. Use normal action, consent and relationship rules.'};
}
export function focusedPortrayal(s,viewer,request,profile){
 if(!only(request,['actorIds','interaction'])||!Array.isArray(request.actorIds)||
   request.actorIds.length>6||new Set(request.actorIds).size!==request.actorIds.length)throw Error('invalid portrayal selection');
 const known=disclosedPeople(s,viewer);
 for(const id of request.actorIds)
  if(!known.has(id)||id===viewer||!s.actors[id]?.agency||s.actors[id].location!==s.actors[viewer].location||
     s.lifecycles?.[id]?.death)throw Error('invalid scene participants');
 return scenePortrayal(s,viewer,request.actorIds,request.interaction,profile);
}
