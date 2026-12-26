import {beastBand} from './beast-ranks.mjs';
import {speakingBeast,willingBeast} from './beast-speech.mjs';
import {unpersonified} from './species.mjs';
import {feralRush} from './ancestral-gifts.mjs';
// The GM selects the occasion. Publication, attending and participating are
// separate actions. There is no inferred ethnicity, allegiance or permission
// to pass on a private account. Use native owners for any actual power use.
import {culturalRecord,culturalPlaces,publicTradition} from './cultural-life.mjs';

const approaches={
 ordinary:[null,120,'light','Mark the pauses in the telling with a soft tap, then repeat it at a different pace.'],
 martial:['martial',180,'moderate','Carry a turn in the story through a change of guard. Stop the returning hand on the beat.'],
 arcane:['arcane',120,'light','Trace the changing outline with an empty hand, separating the shape of an effect from its timing.'],
 soul:['souls',120,'light','Give two tellers different breathing rhythms, then repeat the exchange with the voices reversed.'],
 runic:['runic',180,'light','Sketch an inert border in the air. Leave a break where a second reading could begin.'],
 dimensional:['dimensional',180,'moderate','Pace out the scene twice, once from the threshold and once from its far side. Compare the two routes.'],
 transmutation:['transmutation',180,'moderate','Shift the weight of the telling from shoulder to heel. Test how a different gait changes the silhouette.'],
 covenant:['covenant',120,'light','Rehearse a call that leaves room for a reply. End the verse gracefully when no answer comes.'],
 mysticism:['mysticism',120,'light','Distinguish the voice of a petitioner from the voice of a witness by changing the cadence of the same line.']
};
const own=(o,k)=>o!=null&&Object.hasOwn(o,k);
function participant(s,id){
 if(typeof id!=='string'||!own(s.actors,id))throw Error('unknown participant');
 return s.actors[id];
}
function available(s,id){
 return Object.keys(approaches).filter(k=>!approaches[k][0]||own(s[approaches[k][0]],id));
}
function source(s,k){
 const f=s.world?.facts?.[k];
 return f&&culturalRecord(k)&&f.kind==='fact'&&f.discovery==='narrative'&&!f.method;
}
const stage='fact-culture-depth-windholm-performing-arts';
function windholm(s,place){
 const f=s.world?.facts?.[stage];
 return source(s,stage)&&f.entityId===place&&s.world.entities[place]?.name==='Windholm Ward'&&f.text.includes('Three-Light');
}

// A place groups accounts, not identities. Childhood or family information
// belongs to the biography. An account can be carried far from its subject.
export function cultureContext(s,actorId){
 const a=participant(s,actorId),places=culturalPlaces(s,a.location);
 const memories=a.knowledge.filter(k=>source(s,k));
 const subjects=new Map();
 for(const k of memories){
  const id=s.world.facts[k].entityId;
  if(!subjects.has(id))subjects.set(id,{entityId:id,local:places.has(id),facts:[]});
  subjects.get(id).facts.push(k);
 }
 const biography=s.backgrounds?.[actorId]?.events.flatMap(e=>{
  const f=s.world?.facts?.[e.fact],entity=s.world?.entities?.[f?.entityId];
  return f?.kind==='fact'&&a.knowledge.includes(e.fact)&&entity?.kind==='person'&&
    entity.links.some(l=>l.kind==='actor'&&l.id===actorId)?[e.fact]:[];
 });
 const active=a.living?.health.hp>0&&!s.lifecycles?.[actorId]?.death&&!s.otherworld?.[actorId]?.released;
 return {location:a.location,...(biography?.length?{biography}:{}),accounts:[...subjects.values()],
  teachable:active&&(!unpersonified(a)||speakingBeast(s,actorId))?memories.filter(k=>publicAccount(s,k)&&canTell(a,k)):[],
  rehearse:active&&memories.length?available(s,actorId):[]};
}

function placeFor(s,actorId){
 const a=participant(s,actorId);
 if(!a.living?.health.hp||s.lifecycles?.[actorId]?.death||!own(s.world?.entities,a.location))
  throw Error('unavailable cultural participant or site');
 return a.location;
}
function proposal(s,actorId,targetId,target,fact,facts){
 if(own(s.targets,targetId)||facts&&own(s.world.facts,fact))throw Error('cultural record already exists');
 return {intent:'gm-register',inputs:{...(facts?{facts}:{}),targets:{[targetId]:target}},
  attempt:{actorId,intent:'attempt',targetId},fact};
}

// Publish a genuinely new public account. No existing fact ID, rumour,
// source material, personal memory or NPC speaker is repurposed as public.
export function cultureEncounter(s,request){
 const {actorId,tradition}=request,location=placeFor(s,actorId);
 if(Object.keys(request).some(k=>!['actorId','tradition'].includes(k)))throw Error('invalid encounter');
 let x=tradition;
 if(typeof x==='string'){
  const sample=publicTradition(x);
  if(!sample||x==='three-lights'&&!windholm(s,location))throw Error('unknown or nonlocal tradition');
  x=sample;
 }
 const {name,text,seconds=180}=x??{};
 if(typeof name!=='string'||!name.trim()||name.length>96||typeof text!=='string'||!text.trim()||
    !Number.isSafeInteger(seconds)||seconds<1||Object.keys(x).some(k=>!['name','text','seconds'].includes(k)))
  throw Error('invalid public tradition');
 const fact='fact-culture-gathering-'+s.revision;
 const facts={[fact]:{entityId:location,text:name.trim()+' · '+text.trim(),kind:'fact',discovery:'narrative'}};
 const context={publicNotice:true,description:'Watch '+name.trim(),seconds,cost:0,dc:1,uses:1,requiresKnowledge:[],successFacts:[fact]};
 return proposal(s,actorId,'attend-gathering-'+s.revision,{location,progress:0,context},fact,facts);
}

// Unpowered, individual rehearsal. A remembered custom remains usable after
// travelling. The real action still checks location, knowledge and exertion.
export function culturePractice(s,request){
 const {actorId,fact,discipline='ordinary'}=request,location=placeFor(s,actorId);
 if(Object.keys(request).some(k=>!['actorId','fact','discipline'].includes(k))||
    !s.actors[actorId].knowledge.includes(fact)||!source(s,fact)||!available(s,actorId).includes(discipline))
  throw Error('unknown account or unavailable approach');
 const [,seconds,effort,cue]=approaches[discipline],f=s.world.facts[fact];
 const subject=fact===stage&&windholm(s,f.entityId)?'Windholm’s three lantern shadows':
  fact.startsWith('fact-culture-gathering-')?f.text.split(' · ')[0]:s.world.entities[f.entityId].name;
 const context={actorId,description:subject+' · '+cue,seconds,cost:0,uses:1,requiresKnowledge:[fact],successFacts:[]};
 return proposal(s,actorId,'rehearse-gathering-'+s.revision,{location,progress:0,context,physical:{effort}},fact);
}

// A lesson is one shared routine. The initiator's controller chooses the
// action. A second player cannot be made a partner by naming them in a task.
// Only plain cultural accounts can pass, never a method, a private biography,
// a judgement about a speaker or the contents of the current scene.
function publicAccount(s,k){
 const f=s.world?.facts?.[k];
 return typeof k==='string'&&source(s,k)&&s.world.entities[f.entityId]?.kind!=='person'&&
  Object.keys(f).every(key=>['entityId','text','kind','discovery','revision'].includes(key));
}
const canTell=(a,k)=>a.knowledge.includes(k)&&(!a.agency||a.agency.shareable.includes(k));

// An awakened individual can open or close a single familiar account for
// future questions and lessons. Nobody learns it from this decision alone.
function voluntaryAccount(s,id,k){
 const territory=s.creatureTerritories?.[id];
 return publicAccount(s,k)&&k!==territory?.permission&&k!==territory?.warning;
}

export function speechOptions(s,id){
 const a=s.actors[id];
 if(!a?.wildlife||!a.agency||!beastBand(s,id)||!a.living.health.hp||a.possession||
    s.lifecycles?.[id]?.death||feralRush(s,id))return [];
 return a.knowledge.filter(k=>voluntaryAccount(s,id,k)).map(subject=>
   a.agency.shareable.includes(subject)?
    {kind:'withhold-custom',subject,description:'Stop offering this account in conversation and lessons.',seconds:6,stamina:0}:
    {kind:'share-custom',subject,description:'Prepare to tell this custom in your own words.',seconds:60,stamina:1});
}

export function settleSpeech(s,id,{kind,subject}){
 if(!speechOptions(s,id).some(x=>x.kind===kind&&x.subject===subject))throw Error('cultural disclosure unavailable');
 const list=s.actors[id].agency.shareable;
 if(kind==='share-custom')list.push(subject);
 else list.splice(list.indexOf(subject),1);
 return {subject};
}

// The shared owner supplies ordered receipts. Earlier offers
// may be withdrawn, but the last decision still governs each account.
export function validateSpeech(s,results){
 const decisions=new Map();
 for(const r of results){
  const {actorId:id,kind,subject}=r.beastRise;
  if(kind!=='share-custom'&&kind!=='withhold-custom')continue;
  const a=s.actors[id],share=kind==='share-custom';
  if(!r.success||!a?.agency||!a.knowledge.includes(subject)||!voluntaryAccount(s,id,subject))
   throw Error('invalid cultural disclosure');
  if(!decisions.has(id))decisions.set(id,new Map());
  const prior=decisions.get(id);
  if(prior.get(subject)===share)throw Error('repeated cultural disclosure');
  prior.set(subject,share);
 }
 for(const [id,accounts] of decisions)for(const [subject,share] of accounts)
  if(s.actors[id].agency.shareable.includes(subject)!==share)throw Error('inconsistent cultural disclosure');
}

function willing(a,other,teaching){
 const n=a.agency;
 if(!n)return true;
 const p=n.personality,r=n.relationships[other];
 const disposition=r?r.trust-r.resentment:0;
 const interest=teaching?p.compassion+p.sociability:p.ambition+p.diligence;
 return disposition>=-10&&Math.floor(interest/2)+disposition>=35+Math.floor(p.caution/4);
}

export function validateCultureLesson(s,t){
 const c=t.context,x=c.culturalLesson,p=t.physical;
 if(!x||typeof x!=='object'||Object.keys(x).some(k=>!['teacher','student','discipline','fact'].includes(k))||
    ![x.teacher,x.student].every(id=>typeof id==='string'&&own(s.actors,id)&&s.actors[id].living)||
    x.teacher===x.student||![x.teacher,x.student].includes(c.actorId)||
    !publicAccount(s,x.fact)||typeof x.discipline!=='string'||!own(approaches,x.discipline))throw Error('invalid cultural lesson');
 const [,seconds,effort]=approaches[x.discipline];
 if(!p?.partner||p.partner.actorId!==(c.actorId===x.teacher?x.student:x.teacher)||
    !s.actors[p.partner.actorId].agency||s.actors[p.partner.actorId].controller!=='world'||
    c.seconds!==seconds||p.effort!==effort||p.partner.effort!==effort||own(c,'check')||own(c,'dc')||
    c.successFacts.length||c.requiresKnowledge.length||own(c,'requirements')||own(c,'requiresCompletion'))
  throw Error('invalid cultural partners or price');
}

// Check again at the time of participation. A registered invitation cannot
// keep an absent, unwilling or incapacitated participant in the room.
export function cultureLessonBarrier(s,t){
 const {teacher,student,discipline,fact}=t.context.culturalLesson;
 for(const id of [teacher,student]){
  const a=s.actors[id];
  if(a.location!==t.location||!a.living.health.hp||s.lifecycles?.[id]?.death||s.otherworld?.[id]?.released||a.possession||
     feralRush(s,id)||unpersonified(a)&&!speakingBeast(s,id))return 'cultural-participant-unavailable';
 }
 const from=s.actors[teacher],to=s.actors[student];
 if(!canTell(from,fact)||!available(s,teacher).includes(discipline)||
    !willingBeast(s,teacher,student)||!willingBeast(s,student,teacher)||
    !willing(from,student,true)||!willing(to,teacher,false))return 'cultural-lesson-unavailable';
 if(to.knowledge.includes(fact))return 'already-known';
}

export function cultureLesson(s,request){
 const {actorId,teacher,student,fact,discipline='ordinary'}=request,location=placeFor(s,actorId);
 if(Object.keys(request).some(k=>!['actorId','teacher','student','fact','discipline'].includes(k))||
    typeof discipline!=='string'||!own(approaches,discipline))throw Error('invalid cultural lesson');
 const [,seconds,effort,cue]=approaches[discipline];
 const lesson={teacher,student,fact,discipline};
 const context={actorId,description:'Demonstrate and repeat a local custom. '+cue,seconds,cost:0,uses:1,
  requiresKnowledge:[],successFacts:[],culturalLesson:lesson};
 const t={location,progress:0,context,physical:{effort,partner:{actorId:teacher===actorId?student:teacher,effort}}};
 validateCultureLesson(s,t);
 const reason=cultureLessonBarrier(s,t);
 if(reason)throw Error(reason);
 return proposal(s,actorId,'pass-tradition-'+s.revision,t,fact);
}

export function applyCultureLesson(s,q){
 const x=s.targets[q.targetId].context.culturalLesson;
 s.actors[x.student].knowledge.push(x.fact);
 for(const actor of [x.student,x.teacher])s.actors[actor].agency?.memory.push({
  actorId:actor===x.teacher?x.student:x.teacher,revision:s.revision,time:s.time,
  intent:q.intent,targetId:q.targetId,outcome:actor===x.teacher?'taught-custom':'learned-custom'
 });
 // "learned" always refers to the acting person, even when the teacher
 // initiated the exchange and the recipient is the other participant.
 return {learned:q.actorId===x.student?[x.fact]:[],culturalLesson:{...x}};
}
