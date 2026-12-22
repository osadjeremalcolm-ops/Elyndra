import {disclosedPeople} from './character-presentation.mjs';
import {socialHistory} from './campaign-history.mjs';
// Knowledge is appended when learned. Registration revision can be much
// earlier. A topic is a search hint, never evidence of who was present.
function terms(topics){
 if(!Array.isArray(topics)||topics.length>6||topics.some(t=>typeof t!=='string'||!t.trim()||t.length>100))
  throw Error('invalid recall topics');
 return [...new Set(topics.map(t=>t.trim().toLowerCase()))];
}

// Keep the latest exchanges even when a callback reaches far into the past.
// Take turns between topics so a frequent name cannot crowd out a rare one.
export function recallFacts(facts,topics=[],recent=12){
 const queries=terms(topics),latest=facts.slice(-recent).reverse();
 if(!queries.length)return latest;
 const hits=queries.map(()=>[]);
 for(let i=facts.length-recent-1;i>=0;i--){
  const f=facts[i],text=f.text.toLowerCase();
  queries.forEach((q,j)=>{if(hits[j].length<6&&text.includes(q))hits[j].push(f);});
  if(hits.every(h=>h.length===6))break;
 }
 const selected=new Set(latest);
 for(let i=0;i<6;i++)for(const list of hits){
  if(list[i])selected.add(list[i]);
  if(selected.size===latest.length+6)return [...selected];
 }
 return [...selected];
}

// Learning an old account late must not make it the newest observation.
// Only an explicitly witnessed moment carries an engine time. Never reconstruct
// it by adding receipt durations, which can overlap between actors.
export function resumeMemory(facts,topics,time,recent=12){
 const memory=recallFacts(facts,topics,recent);
 let latest,observation;
 for(const f of facts){
  if(f.kind!=='fact'||f.discovery!=='narrative')continue;
  if(!latest||f.revision>=latest.revision)latest=f;
  if(f.sceneAt!==undefined&&(!observation||f.revision>=observation.revision))observation=f;
 }
 if(!latest)return {memory};
 for(const f of [latest,observation])if(f&&!memory.includes(f))memory.push(f);
 return {memory,resume:{latestAccount:latest.id,...(observation?{
  lastObservation:{id:observation.id,at:observation.sceneAt,secondsAgo:time-observation.sceneAt}
 }:{})}};
}

// A lead for the GM, never a ruling about presence, familiarity or consent.
// Use complete words, including names outside the Latin alphabet.
const words=s=>' '+s.normalize('NFC').toLowerCase().replace(/[^\p{L}\p{M}\p{N}]+/gu,' ').trim()+' ';
const older=(a,b)=>a.revision-b.revision;
const narrative=f=>f.kind==='fact'&&f.discovery==='narrative';

export function narrationGrounding(s,viewer,{actorIds,topics=[]}={}){
 const actor=s.actors[viewer],names=disclosedPeople(s,viewer);
 const local=id=>id!==viewer&&s.actors[id]?.location===actor.location;
 const candidates=new Map([...names].filter(([id])=>local(id)));
 if(actorIds!==undefined&&(!Array.isArray(actorIds)||actorIds.length>6||
    actorIds.some(id=>typeof id!=='string'||!candidates.has(id))))throw Error('invalid scene participants');
 if(!s.world)return {};
 const facts=actor.knowledge.flatMap(id=>{
  const f=s.world.facts[id];
  return f&&narrative(f)?[{id,text:f.text,revision:f.revision,entityId:f.entityId,
   ...(f.sceneAt!==undefined?{sceneAt:f.sceneAt}:{})}]:[];
 }).sort(older);
 const recent=facts.slice(-3).reverse(),cast=new Set(actorIds);
 const observation=facts.findLast(f=>f.sceneAt!==undefined);
 const exchanges=new Map();
 for(const {result:r} of socialHistory(s)){
  const d=r.social?.dialogue;
  if(!d)continue;
  const id=d.speaker===viewer?d.npc:d.npc===viewer?d.speaker:null;
  if(!id||!local(id))continue;
  const row={revision:r.revision,speaker:d.speaker,npc:d.npc,utterance:d.utterance,...(d.reply?{reply:d.reply}:{})};
  const pair=exchanges.get(id)??{first:row,last:row};
  if(older(row,pair.first)<0)pair.first=row;
  if(older(row,pair.last)>0)pair.last=row;
  exchanges.set(id,pair);
 }

 const labels=new Map();
 for(const [id,name] of names){
  if(id===viewer)continue;
  const key=words(name);
  if(key.trim())labels.set(key,[...(labels.get(key)??[]),id]);
 }
 // Never select everybody in a district. A repeated name needs a link
 // or a unique holder of that specific account to distinguish the two.
 function subjects(f){
  const text=words(f.text),ids=[];
  const links=s.world.entities[f.entityId]?.links??[];
  for(const [key,group] of labels){
   const direct=group.filter(id=>links.some(l=>l.kind==='actor'&&l.id===id));
   const matches=direct.length?direct:text.includes(key)?group.filter(id=>s.actors[id].knowledge.includes(f.id)):[];
   if(matches.length===1&&local(matches[0]))ids.push(matches[0]);
  }
  return ids;
 }
 if(actorIds===undefined){
  const last=[...exchanges.values()].map(x=>x.last).sort(older).at(-1);
  const partner=last&&(last.speaker===viewer?last.npc:last.speaker);
  if(last&&last.revision>=(recent[0]?.revision??0))cast.add(partner);
  for(const text of topics){
   const matches=labels.get(words(text));
   if(matches?.length===1&&local(matches[0]))cast.add(matches[0]);
  }
  for(const f of recent)for(const id of subjects(f))cast.add(id);
  if(!cast.size&&observation)for(const id of subjects(observation))cast.add(id);
  if(!cast.size&&last)cast.add(partner);
 }
 if(!cast.size&&!recent.length)return {};
 const accounts=new Map([...cast].slice(0,6).map(id=>[id,[]]));
 // Only the selected names (and their namesakes) need a historical lookup.
 for(const [key,ids] of labels)if(!ids.some(id=>accounts.has(id)))labels.delete(key);
 if(accounts.size)for(const f of facts)for(const id of subjects(f)){
  if(accounts.has(id)&&s.actors[id].knowledge.includes(f.id))accounts.get(id).push(f);
 }
 const sources=new Set(),people=[];
 for(const [id,shared] of accounts){
  const name=names.get(id),first=shared[0],last=shared.at(-1),dialogue=exchanges.get(id);
  if(first){sources.add(first);sources.add(last);}
  // A shared public account can predate the personal introduction.
  const intro=shared.find(f=>/\b(?:introduc(?:ed|tions?|ing)|first met|first meeting|met for the first time)\b/i.test(f.text));
  if(intro)sources.add(intro);
  // Keep the earlier account involving each pair (e.g. two friends
  // introduced today who each knew the player long before that).
  for(const p of people){
   const common=shared.find(f=>p.shared.has(f));
   if(common)sources.add(common);
  }
  people.push({id,name:name??'Unidentified person',shared:new Set(shared),
   ...(first?{earliestShared:first.id,latestShared:last.id}:{}),
   ...(dialogue?{firstDialogue:dialogue.first,...(dialogue.first!==dialogue.last?{lastDialogue:dialogue.last}:{})}:{})});
 }
 if(observation)sources.add(observation);
 for(const f of recent)sources.add(f);
 return {grounding:{people:people.map(({shared,...p})=>p),
  facts:[...sources].sort(older).map(f=>({...f,knownBy:[viewer,...people.filter(p=>s.actors[p.id].knowledge.includes(f.id)).map(p=>p.id)]}))}};
}

// Private GM projection. Call only after GM authorisation. The cast is
// selected explicitly: sharing a location does not make someone a witness.
export function sceneMemory(s,actorId,{actorIds=[],topics=[],since=0}){
 const cast=[...new Set([actorId,...actorIds])],query=terms(topics);
 const people=cast.map(id=>{
  const a=s.actors[id];
  const relationship=a.agency?.relationships?.[actorId];
  return {id,location:a.location,knowledge:new Set(a.knowledge),
   ...(a.living?.name?{name:a.living.name}:{}),...(relationship?{relationship}:{}),
   ...(a.agency?{personality:a.agency.personality,recentMemory:a.agency.memory.filter(m=>cast.includes(m.actorId)).slice(-4)}:{})};
 });
 const records=new Map();
 for(const p of people){
  const known=[];
  for(const id of p.knowledge){
   if(!Object.hasOwn(s.world.facts,id))continue;
   const {text,revision,kind,entityId,discovery,sceneAt}=s.world.facts[id];
   known.push({id,text,revision,kind,entityId,discovery,...(sceneAt!==undefined?{sceneAt}:{})});
  }
  const {memory,resume}=resumeMemory(known,topics,s.time,p.id===actorId?12:4);
  if(resume)p.resume=resume;
  for(const f of memory)records.set(f.id,f);
  // On reunion, recent individual business may obscure a shared past.
  if(p.id!==actorId)for(const f of known.filter(f=>people[0].knowledge.has(f.id)).slice(-3))records.set(f.id,f);
 }
 // Mark *all* holders in the selected cast, even when the same fact fell
 // outside one person's short list. Never infer permission to disclose it.
 const facts=[...records.values()].map(f=>({...f,knownBy:people.filter(p=>p.knowledge.has(f.id)).map(p=>p.id)}));
 const recent=[],callbacks=[];
 // Journal keys need not be in revision order. Keep only the short window.
 function retain(list,row,limit){
  list.push(row);
  list.sort((a,b)=>a.revision-b.revision);
  if(list.length>limit)list.shift();
 }
 for(const {result:r} of Object.values(s.history)){
  const d=r.social?.dialogue,c=r.check;
  if(d&&cast.includes(d.speaker)&&cast.includes(d.npc)){
   const row={revision:r.revision,...d,outcome:r.social.outcome};
   if(r.revision>since)retain(recent,row,12);
   if(query.length&&query.some(t=>(d.utterance+' '+d.reply).toLowerCase().includes(t)))retain(callbacks,row,16);
  }
  if(r.revision<=since)continue;
  // Only actual revelations count. Registering a fact or attempting
  // a check with a possible discovery does not teach it to anyone.
  if(r.world?.learned?.length&&cast.includes(r.world.actorId)){
   const learned=r.world.learned.filter(id=>records.has(id));
   if(learned.length)retain(recent,{revision:r.revision,actorId:r.world.actorId,learned},12);
  }
  if(c&&cast.includes(c.actorId))
   retain(recent,{revision:r.revision,actorId:c.actorId,skill:c.skill,targetId:c.targetId,outcome:c.outcome},12);
 }
 return {people:people.map(({knowledge,...p})=>p),facts,recent,
  earlierDialogue:callbacks.filter(d=>!recent.includes(d)).slice(-4)};
}
