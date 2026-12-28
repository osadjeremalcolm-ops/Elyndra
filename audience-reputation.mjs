import {disclosedName,disclosedPeople} from './character-presentation.mjs';
import {mentorshipHistory} from './campaign-history.mjs';
const own=(o,k)=>!!o&&Object.hasOwn(o,k);
// Disclosed contextual opinion, not a universal actor score.
export const attitudes={esteemed:20,trusted:12,neutral:0,disputed:0,distrusted:-20,feared:-12};
function knownReputation(s,observer,subject){
 const latest=new Map();
 for(const k of s.actors[observer]?.knowledge??[]){
  const f=s.world?.facts[k],x=f?.audienceReputation;
  if(!x||subject!==undefined&&x.actor!==subject)continue;
  const key=x.actor+'|'+x.audience,prior=latest.get(key);
  if(!prior||f.revision>prior.revision||f.revision===prior.revision&&k>prior.fact)latest.set(key,{fact:k,...x,kind:f.kind,revision:f.revision,text:f.text});
 }
 return [...latest.values()];
}
export function audienceReputationView(s,a){
 const rows=knownReputation(s,a);
 if(!rows.length)return {};
 // A report can describe someone before the observer learns their identity.
 const known=disclosedPeople(s,a);
 const nameOf=id=>id===a?s.actors[a].living?.name??a:disclosedName(s,a,id,known);
 return {audienceReputation:rows.map(x=>{
  const audience=s.world.entities[x.audience];
  let audienceName=audience.name;
  if(['person','spirit'].includes(audience.kind)){
   const links=audience.links.filter(l=>l.kind==='actor');
   if(links.length===1)audienceName=nameOf(links[0].id);
   else if(!s.actors[a].knowledge.some(k=>s.world.facts[k]?.kind==='fact'&&s.world.facts[k].entityId===x.audience))audienceName='Unidentified person';
  }
  return {...x,audienceName,subject:nameOf(x.actor)};
 })};
}
export function audienceImpression(s,observer,subject){
 const a=s.actors[observer];if(!a?.agency||a.wildlife)return 0;
 let score=0;
 for(const x of knownReputation(s,observer,subject)){
  if(!own(s.organisations?.[x.audience]?.members,observer)&&a.location!==x.audience)continue;
  const weight=attitudes[x.attitude];score+=x.kind==='rumour'?Math.trunc(weight/2):weight;
 }
 return Math.max(-20,Math.min(20,score));
}

// A customer saw a delivered piece. A tutor saw a completed exercise.
// Neither can infer a stranger's career, other clients or guild office.
// Keep these counts private to the deciding NPC and GM, outside actor views.
export function professionalStanding(s,observer,subject,profession){
 const person=s.actors[observer],items=new Set(),lessons=new Set();
 if(observer===subject||!person?.agency||person.wildlife||!s.actors[subject]?.living||!own(s.economy?.professions,profession))return null;
 for(const [id,x] of Object.entries(s.goods?.commissions??{})){
  if(x.status!=='complete'||x.customer!==observer||x.maker!==subject)continue;
  const order=s.targets[id]?.goods,c=order?.commission,work=s.targets[c?.work]?.goods;
  const made=s.goods.items[x.item]?.creationRecord;
  if(order?.kind!=='commission'||work?.kind!=='craft'||work.order!==id||!made||
     made.revision!==x.completed||made.maker!==subject||made.design!==work.recipe||
     made.quality<(c.minimumQuality??1)||s.goods.recipes[made.design]?.creation?.profession!==profession)continue;
  items.add(x.item);
 }
 for(const {result:r} of mentorshipHistory(s)){
  const x=r.occupation;
  if(r.status!=='committed'||r.success!==true||!x?.mentorship||x.actorId!==subject||x.profession!==profession)continue;
  const agreement=s.history[x.mentorship]?.result.social?.mentorship;
  if(agreement?.kind==='accepted'&&agreement.mentor===observer&&agreement.student===subject&&agreement.target===x.targetId&&
     s.targets[x.targetId]?.profession?.mentor?.actor===observer)lessons.add(x.targetId);
 }
 // Repeating the same lesson cannot increase confidence indefinitely.
 return items.size||lessons.size?{deliveries:items.size,lessons:lessons.size,impression:Math.min(10,4*items.size+2*lessons.size)}:null;
}
export function professionalImpression(s,observer,subject,profession){
 return professionalStanding(s,observer,subject,profession)?.impression??0;
}
