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

// Private GM projection. Call only after GM authorisation. The cast is
// selected explicitly: sharing a location does not make someone a witness.
export function sceneMemory(s,actorId,{actorIds=[],topics=[],since=0}){
 const cast=[...new Set([actorId,...actorIds])],query=terms(topics);
 const people=cast.map(id=>{
  const a=s.actors[id];
  const relationship=a.agency?.relationships?.[actorId];
  return {id,location:a.location,knowledge:new Set(a.knowledge),
   ...(a.living?.name?{name:a.living.name}:{}),...(relationship?{relationship}:{}),
   ...(a.agency?{recentMemory:a.agency.memory.filter(m=>cast.includes(m.actorId)).slice(-4)}:{})};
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
