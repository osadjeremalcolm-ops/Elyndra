// A private, read-only menu. Every choice is priced again in the
// authenticated attempt transaction. No prayer or affiliation on read.
import {createHash} from 'node:crypto';
import {livedFaith,settleRite,validateRites} from './lived-faith.mjs';
import {pantheonAffairs,settleCouncil,validateCouncils} from './pantheon-affairs.mjs';
import {seedGifts,settleSeedGift,validateSeedGifts} from './seed-gifts.mjs';
import {divinePresence,settlePrayer,validatePrayers} from './divine-presence.mjs';
import {seedInfluence,settleInfluence,validateInfluence} from './seed-influence.mjs';

const families=new Map([['rite',settleRite],['prayer',settlePrayer],['council',settleCouncil],
 ['gift',settleSeedGift],['seed',settleInfluence]]);
const family=k=>families.get(k?.split('-')[0]);
const key=(revision,{actorId,kind,subject,path})=>
 (kind==='seed-resist'?'faith-resist-':'faith-action-')+createHash('sha256')
 .update(JSON.stringify([revision,actorId,kind,subject,path])).digest('hex').slice(0,32);
export const faithTarget=id=>/^faith-(action|resist)-/.test(id);
export function faithContext(s,actorId){
 const out={options:[]},a=s.actors[actorId];
 if(!a?.living?.health.hp||s.lifecycles?.[actorId]?.death||s.otherworld?.[actorId]?.released||
    s.reincarnations?.[actorId]||a.location.startsWith('absent-'))return out;
 for(const [name,read] of [['rites',livedFaith],['presence',divinePresence],['councils',pantheonAffairs],
    ['gifts',seedGifts],['influence',seedInfluence]]){
  const {options=[],...details}=read(s,actorId)??{};
  if(Object.keys(details).length)out[name]=details;
  for(const o of options){
   if(a.possession&&o.kind!=='seed-resist')continue;
   const row={...o,actorId,intent:'attempt'};
   row.targetId=key(s.revision,row);
   out.options.push(row);
  }
 }
 return out;
}
export function faithPlan(s,q){
 if(!faithTarget(q.targetId)||q.intent!=='attempt'||q.inputs!=null||
    !Object.hasOwn(s.actors,q.actorId)||Object.hasOwn(s.targets,q.targetId))return;
 const option=faithContext(s,q.actorId).options.find(o=>o.targetId===q.targetId);
 if(!option)return;
 const {actorId,description,seconds,stamina}=option;
 return {option,target:{location:s.actors[actorId].location,progress:0,
  physical:{effort:'none',...(stamina?{requires:['exertion']}:{})},
  context:{actorId,description,seconds,cost:0,uses:1,requiresKnowledge:[],successFacts:[]}}};
}
export function settleFaith(s,o,r){
 const {kind,subject,actorId,targetId,path}=o;
 const x={actorId,targetId,kind,subject,...(path?{path}:{}),at:s.time,...family(kind)(s,o)};
 if(x.learned?.length){
  r.discovery??={learned:[]};
  r.discovery.learned.push(...x.learned);
 }
 return x;
}
export function validateFaith(s,results){
 results.sort((a,b)=>a.revision-b.revision);
 for(const r of results){
  if(r.possessedAction?.seed===true&&!Object.hasOwn(r,'faith'))continue;
  const x=r.faith,t=s.targets[x?.targetId],c=t?.context;
  if(!c||t.progress!==1||!family(x.kind)||r.possessedAction||!r.success||r.roll!==null||r.elapsed!==c.seconds||c.uses!==0||
    !Number.isSafeInteger(x.at)||x.at>s.time||x.at<r.elapsed||c.actorId!==x.actorId||
    x.targetId!==key(r.revision-1,x))throw Error('invalid faith action');
 }
 validateRites(s,results);
 validatePrayers(s,results);
 validateCouncils(s,results);
 validateSeedGifts(s,results);
 validateInfluence(s,results);
}

// Compact scene cues contain only events this actor can notice now.
// Do not send other people's prayers, a hidden name, or a list of hooks
// to the ordinary narration view.
export function faithScene(s,id){
 if(!s.riteLife&&!s.divinePresence&&!s.divineSeeds)return {};
 const {rites,presence,gifts,influence,options}=faithContext(s,id),out={};
 if(presence?.appearances?.length)out.appearances=presence.appearances;
 if(presence?.pending?.length)out.petitions=presence.pending;
 const participating=rites?.local?.filter(x=>x.attended).map(({name,festival,served})=>({name,festival,served}));
 if(participating?.length)out.gatherings=participating;
 if(gifts){
  const {name,charge,capacity,until}=gifts;
  out.seed={name,charge,capacity,...(until?{until}:{})};
 }
 for(const bond of influence?.bonds??[]){
  if(!bond.request&&!bond.control&&bond.judgement!=='open')continue;
  const decisions=options.filter(o=>o.subject===bond.offer&&o.kind.startsWith('seed-'))
    .map(({kind,intent,targetId})=>({kind,intent,targetId}));
  (out.bonds??=[]).push({offer:bond.offer,decisions,...(bond.control?{heldUntil:bond.control.until}:{})});
 }
 return Object.keys(out).length?{observances:out}:{};
}
