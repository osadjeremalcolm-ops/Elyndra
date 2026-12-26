import {unpersonified} from './species.mjs';
// Acquisition proposes ordinary actions. Only the existing interaction and
// reading owners can reveal a method. Neither one demonstrates a movement.
import {targetEntries} from './validation-targets.mjs';
import {contextualReading,readableManuscript,understandsManuscript} from './field-items.mjs';
import {marketPrice} from './goods.mjs';

export function fightingStudy(s,id,localTargets){
 const actor=s.actors[id],n=actor?.agency,choices=[],targets={};
 if(!s.embodiedAscension||!s.world||!n||unpersonified(actor)||!actor.living?.health.hp)return {choices,targets};
 const known=new Set(actor.knowledge),reserved=new Set(n.goals.filter(g=>!g.done).map(g=>g.targetId));
 const traits=n.personality;
 function propose(targetId,intent,weight,target){
  if(reserved.has(targetId))return;
  if(target)targets[targetId]=target;
  choices.push({id:targetId,source:'research',targetId,intent,motive:'growth',priority:weight,repeat:false,done:false});
 }
 const unfamiliar=fact=>!known.has(fact)&&s.world.facts[fact]?.method?.kind==='fighting';
 const stock=s.goods?.stocks?.[id];
 for(const [item,count] of Object.entries(stock??{})){
  if(!count)continue;
  const book=readableManuscript(s,item);
  if(!understandsManuscript(actor,book)||book.facts.every(k=>known.has(k)))continue;
  // A volume can have a known catalogue entry. A private work or an
  // excerpt can also be studied once physically in its reader's hands.
  if(!book.facts.some(unfamiliar)&&!(s.world.entities[item]?.kind==='fighting-manual'&&
     actor.knowledge.some(k=>s.world.facts[k]?.entityId===item)))continue;
  const targetId='read-'+item,t=s.targets[targetId];
  if(t){
   if(!t.portableItem||t.goods?.kind!=='read'||t.goods.item!==item||t.secret||t.opportunity)continue;
   propose(targetId,'read',40+Math.floor(traits.diligence/20));
  }else{
   const available=contextualReading(s,id,item);
   if(available)propose(targetId,'read',40+Math.floor(traits.diligence/20),available.target);
  }
 }
 for(const [targetId,t] of localTargets??targetEntries(s)){
  const p=t.social;
  if(p?.kind!=='request-knowledge'||p.npc===id||t.location!==actor.location||t.secret||t.opportunity||
     !unfamiliar(p.topic)||reserved.has(targetId))continue;
  // A public lesson request advertises the subject. The pupil cannot
  // inspect the speaker's knowledge, share policy or eventual decision.
  const teacher=s.actors[p.npc],r=n.relationships[p.npc];
  if(!teacher?.living?.health.hp||teacher.location!==actor.location||unpersonified(teacher)||
     s.lifecycles?.[p.npc]?.death||r&&r.resentment-r.trust>20)continue;
  if(n.memory.some(e=>{
   if(e.actorId!==id||e.intent!=='interact'||e.outcome!=='declined')return false;
   const past=s.targets[e.targetId]?.social;
   return past?.npc===p.npc&&past.topic===p.topic;
  }))continue;
  propose(targetId,'interact',34+Math.floor((traits.sociability+(r?.trust??0))/20));
 }
 // Spending requires a known, explicit local advertisement for this exact
 // offer in the buyer's own livelihood policy. Never infer an offer from
 // the contents of an unseen book, a vendor's title or a shop's stock.
 const policy=n.livelihood,coins=s.economy?.balances?.[id];
 if(stock&&policy&&Number.isSafeInteger(coins))for(const [targetId,notice] of Object.entries(policy.opportunities)){
  if(!known.has(notice)||reserved.has(targetId))continue;
  const t=s.targets[targetId],p=t?.goods,fact=s.world.facts[notice],ad=s.world.entities[fact?.entityId];
  if(p?.kind!=='buy'||p.quantity!==1||!p.uses||p.institution||p.creationSupply||p.medicineSupply||
     t.location!==actor.location||t.secret||t.opportunity||p.requiresKnowledge?.some(k=>!known.has(k))||
     fact?.kind!=='fact'||fact.entityId!==p.item||ad?.kind!=='fighting-manual'||ad.name!==s.goods.items[p.item]?.name||
     !ad.links.some(l=>l.kind==='target'&&l.id===targetId)||!s.goods.stocks[p.vendor]?.[p.item]||
     stock[p.item]||policy.commerce?.some(r=>r.buy===targetId))continue;
  if(!understandsManuscript(actor,readableManuscript(s,p.item))||n.memory.some(e=>
    e.actorId===id&&['read','buy'].includes(e.intent)&&e.outcome==='success'&&s.targets[e.targetId]?.goods?.item===p.item))continue;
  const price=marketPrice(s,p,'local',id);
  if(!Number.isSafeInteger(price)||coins-price<policy.coinReserve)continue;
  propose(targetId,'buy',22+Math.floor((traits.ambition-traits.caution)/10));
 }
 return {choices,targets};
}
