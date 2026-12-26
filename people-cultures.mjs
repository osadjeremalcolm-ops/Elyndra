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
 const active=a.living?.health.hp>0&&!s.lifecycles?.[actorId]?.death;
 return {location:a.location,...(biography?.length?{biography}:{}),accounts:[...subjects.values()],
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
