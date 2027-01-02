import {meansGuide} from './economic-history.mjs';
import {disclosedPeople} from './character-presentation.mjs';
import {socialHistory} from './campaign-history.mjs';
import {growthGuide} from './growth.mjs';
import {learningContext} from './learning-context.mjs';
import {livedWorld} from './lived-world.mjs';
// Private direction for the GM. Keep it outside facts, receipts and player views.
const economyGuide=[
 "Across the whole economy, automatically determine local prices and availability whenever relevant, including unlisted goods, services, work, property and projects.",
 "Honour current terms, stock and access. An action list can omit unaffordable offers. Distinguish bids from selling prices.",
 "Fill gaps yourself using local comparisons, wages, quality, scarcity and routes. Give the full local total and quantity available now. Include applicable labour, fees and delivery once. For shortages give sourcing terms and lead time where possible, or explain why supply is blocked.",
 "Distinguish estimates from confirmed offers. A quote spends nothing and grants no stock, rights or consent. Recheck before commitment."
].join(' ');
// Share this direction with the compact brief, which omits the full guide.
const breakthroughGuide=[
 "For GM-led breakthroughs by players and NPCs in Martial, Arcane, Soul, Runic, Dimensional, Living Transmutation, Spirit Covenant and Divine Mysticism, apply Contextual breakthroughs in NARRATIVE_STANDARD.md.",
 "Before resolution, judge the actual proof from preparation, condition, method, ambition, site and help. Reuse matching terms or register a distinct native target for materially different demands. Set its base DC independently of desired odds.",
 "Count each factor once. Keep native floors, gates, costs and consent. Resolve once, honour certainty and never reroll a settled proof."
].join(' ');
export const gmJudgement=growthGuide+' Invent freely where the record is open. Let people act from their own motives, including off screen. Apply How people stand apart in a scene in NARRATIVE_STANDARD.md. Read privateGM.portrayal or play.portrayal for individual voices, pressures, past responses and ties outside the player. Check whose business this is before giving anyone a line. A joke needs no chorus, a welcome promises no affection and a friend can object. Preserve established warmth and leave room for indifference, silence, mixed feelings and real friction. Respect knowledge and consent. Let rumours change with time, tellers and evidence. Remember who heard which version. Narrate passing details freely. Record what matters. For unlisted ideas, author what is missing and resolve real consequences once through existing rules. Respect history, ability, consent and player choices. Before naming a person or supplying a surname later, use nameCheck to inspect existing people, families and their histories. Record introductions by actor with names. Keep established relatives and distinguish unrelated families. Shared spelling alone grants no kinship. '+meansGuide+' '+breakthroughGuide+' For inherited constitutions and bloodlines use lineageActor privately and follow Inherited constitutions and bloodlines in play in NARRATIVE_STANDARD.md. Check privateGM.lineage after a consequential action. Natural achievements and outside stimuli can awaken even an unaware bearer. Use lineageJudgement before a specific contact for exceptional circumstances, signs or deferral. Respect actual gates, costs, consent and the one settled result. Deliberate awakening needs an evidenced method. Describe only perceptible signs. Establish identification and trained control separately for each person. Keep earlier expressions and earned evolution. Count scaling once. Never spend a named power for the player.';
export const gmGuide=[
 "LC-01. On opening or resuming use the approved scene panel. For every gameplay panel use renderChatPanel from gameplay-renderer.mjs or gm-turn.mjs panel. Send its complete html preview block unchanged, with narration outside. No Markdown substitute or decorative character borders. Follow PANEL_STANDARD.md for selected records, method, renewal and confirmed receipts. Never repeat a shown gain. Empty results and ordinary dialogue need no panel.",
 gmJudgement,
 "For practice, read grounding.learning.foundations for the viewpoint actor. Ask about a known move by name. Separate the recorded stage, mandatory gaps, optional support and personal proof. Master is tier six. A capped roll bonus grants no title. For an exact trainingTarget use the brief’s privateGM.training or inspect progression and the method. Offer only available focus. Check the drill rate, energy flow, usable stability, cost and consent. Settling grants no refill or repair. Let local Aether colour the scene without revealing hidden causes or granting personal energy. Narrate gains only on confirmation.",
 "Use privateGM.connections as leads. When continuity matters, check worldbuilding for earlier names and accounts. A retelling may omit, exaggerate, contradict or correct. Give news a credible route. Keep the earlier version and record a consequential retelling separately. Use ordinary facts for any subject, report for named figures and developSubject only for a needed identification. Neither fame nor player strength decides ability, location or allegiance.",
 "Use GM judgement. Let people and beasts act on their own motives, knowledge and abilities. Leave player choices open.",
 "Before creating or developing a practitioner, read gm-context with development.newCharacter true or development.actorId for that individual. In any personal discipline tie resourcePractice to specific work, access and time. Distinguish earlier estimates from documented hours and later paid practice. Never grant a stage for a title or invent a teacher’s knowledge for a pupil.",
 "Use the focused GM brief for the private gm-context play read. Reuse current evidence during the same exchange. Refresh when the subject, cast or situation changes. Harmless banter alone needs no write. Resolve consequential play with the existing turn command. Start at the last observed moment. Check earlier terms, who heard them, what is still happening and what the latest receipt changed. Treat links as leads, never as attendance or permission.",
 "Make high fantasy unmistakable in ordinary life. Use play.surroundings privately and grounding.world for known local accounts. Let actual wonders change the work, street, landscape and what people do in passing. Show an impossible action clearly, its scale and the small human response. Give different arts, peoples, beasts and spirits their own physical presence. Invent fitting everyday detail where open. Let it persist and change across turns. Leave room for a quiet line. Keep private lore, legends, past displays and live effects distinct.",
 "Give the place a life of its own. Where the record is silent, decide the ordinary answer from local life, history, resources and the people involved. Follow a motive through to a concrete choice or interruption when it matters. Create the missing person, place or opportunity in the existing registry before it needs to act. Carry lasting details forward, disclose only what is learned, and keep guesses, distant news and previews separate from events.",
 economyGuide,
 "For new and returning characters use gm-context and read people[].portrayal alongside history. Give the ambition a reason and the individual a life beyond any single theme. Explain the power plainly through what it does and its limits. Present one manifestation per bearer per discipline. Place earned forms and applications under it, including older ones. Group a beast’s releases under its native manifestation. Check each form’s own activation and costs. Keep private motives private. Resolve consequences once through existing rules and honour the result.",
 "For building requests use Free Creation. Quote the design and its effects even before a land deal. Check land rights and resources before resolving authorised construction shifts. Recheck access, integrity and the service before use. Improvise ordinary details. Flag only a real inability to resolve or record a consequence. A novel scene needs no new system."
].join(' ');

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

// Match the subject separately from the cast. A name can narrow a match,
// but cannot make two otherwise unrelated exchanges relevant.
const stopWords=new Set((
 'about after all and any are asked been before but can could did does for from has have her him his how into '+
 'its just know more not other our out over own said she should some something than that the their them then '+
 'there they this told too was were what when where which who why will with would you your'
).split(' '));
function subjectSearch(focus,context,names,people){
 const cast=people.map(p=>words(p.name));
 const personal=new Set(names.flatMap(name=>words(name).trim().split(' ')));
 function keys(text){
  const parts=words(text).trim().split(' '),result=new Set();
  let previous;
  for(const part of parts){
   if(part.length<3||stopWords.has(part)||personal.has(part)){previous=null;continue;}
   const word=part.length>4&&part.endsWith('s')&&!part.endsWith('ss')?part.slice(0,-1):part;
   result.add(word);
   if(previous)result.add(previous+' '+word);
   previous=word;
  }
  return result;
 }
 const active=new Set(focus.flatMap(t=>[...keys(t)]));
 const nearby=new Set(context.flatMap(t=>[...keys(t)]));
 return (rows,limit)=>{
  if(!active.size&&!nearby.size)return [];
  const hits=[];
  for(const row of rows){
   const text=row.text??(row.utterance+' '+(row.reply??''));
   let direct=0,background=0;
   for(const key of keys(text)){
    const weight=key.includes(' ')?4:1;
    if(active.has(key))direct+=weight;
    if(nearby.has(key))background+=weight;
   }
   if(!direct&&!background)continue;
   const line=words(text);
   const participant=cast.some(name=>line.includes(name))||people.some(p=>p.id===row.speaker||p.id===row.npc);
   if(!direct&&background<(participant?2:3))continue;
   // An explicit subject change takes precedence over repeated scenery.
   // An isolated word in a longer line is a weaker hint.
   const focused=direct>1||direct===1&&active.size===1;
   const score=direct*3+background+(participant?4:0);
   hits.push({row,focused,score});
  }
  return hits.sort((a,b)=>b.focused-a.focused||b.score-a.score||older(b.row,a.row))
   .slice(0,limit).map(h=>h.row).sort(older);
 };
}

// Literal terms only. Apply to place and offer ranking in the trusted
// read as well as the known accounts. Preserve non-Latin names.
export function subjectTerms(lines){
 const out=new Set();
 for(const line of lines)for(const w of words(line).trim().split(' ')){
  if((w.length>2||/[^a-z0-9]/.test(w))&&!stopWords.has(w)&&!omitted.has(w))out.add(w);
 }
 return out;
}
const omitted=new Set(('again back being down end first from good got here like made make master next now off one only '+
 'out over should some still take time under want went').split(' '));

// Search hints only. A quoted time can be a proposal, an old plan or a
// cancellation. Never turn prose into an appointment or advance a clock.
function earlierTerms(known,focus,observation,recent){
 const lines=focus.length?focus:[observation?.text??recent[0]?.text??''];
 const query=subjectTerms(lines);
 if(!query.size)return [];
 const pool=known.filter(f=>narrative(f)&&f!==observation);
 const frequency=new Map(),matches=[];
 for(const f of pool){
  const keys=[...new Set(words(f.text).trim().split(' '))].filter(k=>query.has(k));
  for(const key of keys)frequency.set(key,(frequency.get(key)??0)+1);
  if(keys.length&&/\b(?:paid|costs?|price|owes?|due|timetable|promis\w*|agree\w*|accept\w*|arrang\w*|declin\w*|refus\w*|invited|offered|booked|reserved|postpon\w*|cancel\w*|moved to|instead|no longer|still open|tomorrow|appointment|begins?|scheduled|starts?|ends?)\b/i.test(f.text))
   matches.push({f,keys});
 }
 const pairs=lines.flatMap(line=>{
  const terms=words(line).trim().split(' ');
  return terms.slice(1).flatMap((w,i)=>query.has(terms[i])&&query.has(w)?[' '+terms[i]+' '+w+' ']:[]);
 });
 const ranked=matches.map(({f,keys})=>{
  const text=words(f.text);
  const score=keys.reduce((n,k)=>n+1/frequency.get(k),0)+pairs.filter(pair=>text.includes(pair)).length;
  return {f,score,keys};
 })
  .filter(x=>x.keys.length>=2||query.size===1||x.keys.some(k=>k.length>=5&&frequency.get(k)<=2));
 ranked.sort((a,b)=>b.score-a.score||older(b.f,a.f));
 if(!ranked.length)return [];
 const best=ranked[0],rare=best.keys.filter(k=>frequency.get(k)<=Math.max(2,pool.length/8));
 const latest=matches.findLast(x=>x.f.revision>=best.f.revision&&
  x.keys.filter(k=>rare.includes(k)).length>=Math.min(2,Math.max(1,rare.length))&&
  /\b(?:postpon\w*|cancel\w*|instead|declin\w*|moved to|no longer|changed|withdr\w*|refus\w*)\b/i.test(x.f.text));
 return latest&&latest.f!==best.f?[latest.f,best.f]:[best.f];
}

// Subject hints extend the same dialogue search without claiming a witness.
const learningTerms=guide=>guide?[
 ...(guide.paths??[]).map(p=>p.discipline),...(guide.skills??[]),...(guide.professions??[])
].map(k=>k.replaceAll('-',' ')):[];

export function narrationGrounding(s,viewer,selection={},practice){
 const {actorIds,topics=[],exchange}=selection;
 terms(topics);
 if(exchange!==undefined&&(typeof exchange!=='string'||!exchange.trim()||exchange.length>4000))
  throw Error('invalid scene exchange');
 const actor=s.actors[viewer],names=disclosedPeople(s,viewer);
 const local=id=>id!==viewer&&s.actors[id]?.location===actor.location;
 const candidates=new Map([...names].filter(([id])=>local(id)));
 if(actorIds!==undefined&&(!Array.isArray(actorIds)||actorIds.length>6||
    actorIds.some(id=>typeof id!=='string'||!candidates.has(id))))throw Error('invalid scene participants');
 const known=actor.knowledge.flatMap(id=>{
  const f=s.world?.facts[id];
  return f?[{id,text:f.text,revision:f.revision,entityId:f.entityId,kind:f.kind,discovery:f.discovery,
   ...(f.sceneAt!==undefined?{sceneAt:f.sceneAt}:{})}]:[];
 }).sort(older);
 const facts=known.filter(narrative),recent=facts.slice(-3).reverse(),cast=new Set(actorIds);
 const observation=facts.findLast(f=>f.sceneAt!==undefined);
 const exchanges=new Map(),spoken=[];
 let latest;
 for(const {result:r} of socialHistory(s)){
  const d=r.social?.dialogue;
  if(!d)continue;
  const id=d.speaker===viewer?d.npc:d.npc===viewer?d.speaker:null;
  if(!id)continue;
  const row={revision:r.revision,speaker:d.speaker,npc:d.npc,utterance:d.utterance,...(d.reply?{reply:d.reply}:{})};
  spoken.push(row);
  if(!latest||older(row,latest)>0)latest=row;
  if(!local(id))continue;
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
  // A named contact may be the subject of a new lesson long after
  // disappearing from recent accounts. This is a lead, never attendance.
  if(exchange){
   const mention=words(exchange);
   for(const [key,group] of labels)if(group.length===1&&local(group[0])&&mention.includes(key))cast.add(group[0]);
  }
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
 // An observation can belong only to the viewer. It may settle a callback
 // without changing anyone else's knowledge or the last narrated moment.
 const shown=new Set(people.flatMap(p=>[p.firstDialogue,p.lastDialogue]));
 const focus=exchange?[exchange,...topics]:[...topics];
 // Stock engine replies can repeat across unrelated encounters.
 if(!focus.length&&latest?.utterance&&latest.revision>=(known.at(-1)?.revision??0)){
  focus.push(latest.utterance);
  shown.add(latest);
 }
 const context=known.slice(-3).map(f=>f.text);
 if(observation&&!context.includes(observation.text))context.push(observation.text);
 const include=f=>sources.add(f);
 const learning=learningContext(s,viewer,{selection,people,known,focus,recent,practice,include});
 // Use the actual subject, including completed work when no exchange was
 // supplied. Never use private target descriptions as spoken scene text.
 const subject=[...focus,...learningTerms(learning)];
 const world=livedWorld(s,viewer,{known,people,topic:subject,recent,include});
 // Terms agreed earlier can fall out of both the latest dialogue pair
 // and the last twelve memories. Keep the original account and holders.
 const arrangements=earlierTerms(known,subject,observation,recent);
 for(const f of arrangements)include(f);
 const search=subjectSearch([...focus,...learningTerms(learning)],context,[...names.values(),actor.living?.name??''],people);
 // Keep room for both what was said and what was independently learned.
 for(const discovery of ['narrative','resolved']){
  const other=known.filter(f=>!sources.has(f)&&f.discovery===discovery);
  for(const f of search(other,3))sources.add(f);
 }
 const earlierDialogue=search(spoken.filter(d=>!shown.has(d)),4);
 if(!learning&&!cast.size&&!known.length&&!spoken.length)return {};
 // Put the active exchange and its local evidence ahead of older callbacks.
 // The historical tail remains chronological. One account can serve both.
 const lead=new Set([observation?.id,...arrangements.map(f=>f.id),...(world?.context??[]).map(x=>x.fact),
  ...(learning?.discoveries??[]),...(learning?.transfer??[]).map(x=>x.fact)]);
 const order=new Map([...lead].map((id,i)=>[id,i]));
 const ordered=[...sources].sort((a,b)=>(order.get(a.id)??order.size)-(order.get(b.id)??order.size)||older(a,b));
 return {grounding:{...(arrangements.length?{earlierTerms:arrangements.map(f=>f.id)}:{}),...(world?{world}:{}),...(learning?{learning}:{}),
  facts:ordered.map(f=>({...f,knownBy:[viewer,...people.filter(p=>s.actors[p.id].knowledge.includes(f.id)).map(p=>p.id)]})),
  people:people.map(({shared,...p})=>p),...(earlierDialogue.length?{earlierDialogue}:{})}};
}

// Private GM projection. Call only after GM authorisation. The cast is
// selected explicitly: sharing a location does not make someone a witness.
export function sceneMemory(s,actorId,{actorIds=[],topics=[],since=0,learning:request}){
 const cast=[...new Set([actorId,...actorIds])],query=terms(topics);
 const people=cast.map(id=>{
  const a=s.actors[id];
  const relationship=a.agency?.relationships?.[actorId];
  return {id,location:a.location,knowledge:new Set(a.knowledge),
   ...(a.living?.name?{name:a.living.name}:{}),...(relationship?{relationship}:{}),
   ...(a.agency?{personality:a.agency.personality,recentMemory:a.agency.memory.filter(m=>cast.includes(m.actorId)).slice(-4)}:{})};
 });
 const records=new Map(),pool=new Map();
 let observations;
 for(const p of people){
  const known=[];
  for(const id of p.knowledge){
   if(!Object.hasOwn(s.world.facts,id))continue;
   const {text,revision,kind,entityId,discovery,sceneAt}=s.world.facts[id];
   known.push({id,text,revision,kind,entityId,discovery,...(sceneAt!==undefined?{sceneAt}:{})});
  }
  const {memory,resume}=resumeMemory(known,topics,s.time,p.id===actorId?12:4);
  for(const f of known)pool.set(f.id,f);
  if(p.id===actorId)observations=known.filter(narrative).sort(older).slice(-3).reverse();
  if(resume)p.resume=resume;
  for(const f of memory)records.set(f.id,f);
  // On reunion, recent individual business may obscure a shared past.
  if(p.id!==actorId)for(const f of known.filter(f=>people[0].knowledge.has(f.id)).slice(-3))records.set(f.id,f);
 }
 // Only this authorised view can search a participant's private history.
 // Keep the focus on the viewpoint actor's scene even when others know more.
 const learning=learningContext(s,actorId,{selection:{learning:request},people,known:pool.values(),
  focus:query,recent:observations,include:f=>records.set(f.id,f)});
 const world=livedWorld(s,actorId,{known:[...pool.values()].filter(f=>people[0].knowledge.has(f.id)),
  people:people.slice(1),topic:[...query,...learningTerms(learning)],recent:observations,include:f=>records.set(f.id,f)});
 // Mark *all* holders in the selected cast, even when the same fact fell
 // outside one person's short list. Never infer permission to disclose it.
 const facts=[...records.values()].map(f=>({...f,knownBy:people.filter(p=>p.knowledge.has(f.id)).map(p=>p.id)}));
 const recent=[],callbacks=[],subjects=[...query,...learningTerms(learning)];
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
   if(subjects.some(t=>(d.utterance+' '+d.reply).toLowerCase().includes(t)))retain(callbacks,row,16);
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
 return {...(world?{world}:{}),people:people.map(({knowledge,...p})=>p),facts,recent,...(learning?{learning}:{}),
  earlierDialogue:callbacks.filter(d=>!recent.includes(d)).slice(-4)};
}
