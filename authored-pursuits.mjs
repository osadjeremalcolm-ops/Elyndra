// A private reason for a choice, an action within reach and something the
// actor might learn. Compile into the normal registry and agency. There is
// no second clock, artificial practice, promised success or scripted turn.
import {ordinarySkillNames} from './contextual-checks.mjs';
import {absentBody} from './personal-manifestations.mjs';
import {developNpcDisposition} from './npc-agency.mjs';
import {applyReveal} from './world-registry.mjs';

const record=x=>x!==null&&typeof x==='object'&&!Array.isArray(x);
const fields=(x,keys)=>record(x)&&Object.keys(x).every(k=>keys.includes(k));
const nonempty=x=>typeof x==='string'&&!!x.trim();
export function authoredPursuits(s,plans,register){
 if(!record(plans)||!Object.keys(plans).length||Object.keys(plans).length>33)throw Error('invalid pursuits');
 const facts={},targets={},goals={},records={};
 for(const [id,p] of Object.entries(plans)){
  const a=s.actors[id];
  if(!Object.hasOwn(s.actors,id)||a?.controller!=='world'||!a.agency||!a.living?.health.hp||
     a.possession||absentBody(a)||s.lifecycles?.[id]?.death||s.reincarnations?.[id]||
     !fields(p,['entityId','text','action','skill','finding','motive','priority','seconds','dc','expression','practice'])||
     ![p.text,p.action,p.finding].every(nonempty)||!ordinarySkillNames.includes(p.skill)||
     Object.hasOwn(p,'practice')&&(!fields(p.practice,['personalArts','manifestations'])||Object.hasOwn(p,'expression'))||
     !s.world.entities[p.entityId]?.links.some(l=>l.kind==='actor'&&l.id===id))throw Error('invalid pursuit owner or action');
  const {entityId,text,motive,priority,seconds,dc}=p;
  const fact='fact-direction-'+id,learning='fact-finding-'+id,targetId='pursue-own-'+id;
  facts[fact]={entityId,text,kind:'fact',discovery:'narrative'};
  facts[learning]={entityId,text:p.finding,kind:'fact',discovery:'resolved'};
  targets[targetId]={location:a.location,progress:0,context:{actorId:id,description:p.action,
   dc,check:{skill:p.skill},cost:0,seconds,uses:1,requiresKnowledge:[fact],successFacts:[learning]}};
  goals[id]={id:targetId,intent:'attempt',targetId,motive,priority,repeat:false,requiresKnowledge:fact};
  records[id]={fact,targetId};
 }
 const world=register(s,{facts,targets});
 for(const [actorId,goal] of Object.entries(goals)){
  applyReveal(s,{actorId,facts:[goal.requiresKnowledge]});
  developNpcDisposition(s,actorId,{newGoals:[goal]});
 }
 world.personalPursuits=records;
 return world;
}
