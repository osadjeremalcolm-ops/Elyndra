import {unpersonified} from './species.mjs';
import {targetEntries} from './validation-targets.mjs';
// Group support and local positioning are separate, actor-owned contextual actions.
import {nativeEvasion} from './native-combat-delivery.mjs';
import {embodiedCapability} from './native-durability.mjs';
import {withinContact,bodilyImpact} from './native-imbuement.mjs';
import {isArenaTarget} from './academy-arena.mjs';
import {completedCombat} from './combat-routine.mjs';
import {canWitnessParty,ordinaryPartyPerson,expeditionDecision,expeditionWithdrawalWilling,partyAgreements,partyEntry,partyCanSupport} from './adventurer-contracts.mjs';
const own=(o,k)=>!!o&&Object.hasOwn(o,k),only=(x,keys)=>x&&typeof x==='object'&&!Array.isArray(x)&&Object.keys(x).every(k=>keys.includes(k));
const int=(x,min,max=Number.MAX_SAFE_INTEGER)=>Number.isSafeInteger(x)&&x>=min&&x<=max;
const kinds=['kinetic','magical','spiritual'],WINDOW=30;
const live=(s,a)=>own(s.actors,a)&&!!s.actors[a].living&&s.actors[a].living.health.hp>0&&!s.lifecycles?.[a]?.death&&!s.reincarnations?.[a];
const local=(s,a,b)=>live(s,a)&&live(s,b)&&s.actors[a].location===s.actors[b].location;
const other=(s,a,b)=>typeof b==='string'&&b!==a&&own(s.actors,b)&&!!s.actors[b].living;
// Accepted fieldwork is the existing source of cooperation. Never infer
// permanent allegiance or compel an independent companion to fight.
function expeditionCoverActive(s,a,leader,agreement){
 if(agreement.startsWith('party:')){const p=partyCanSupport(s,agreement.slice(6));return p?.companion===a&&p.leader===leader&&(p.beastBond===true||ordinaryPartyPerson(s,a))&&local(s,a,leader);}
 const p=s.targets[agreement]?.social;
 return p?.kind==='expedition-agreement'&&p.npc===a&&p.leader===leader&&local(s,a,leader)&&s.targets[p.report]?.profession?.uses>0&&expeditionDecision(s,agreement)?.outcome==='accepted';
}
// Record only those field partners who were present and able to see
// this contact. An attacker's private journal is not shared knowledge.
export function expeditionWitnesses(s,leader){
 const out=[];
 for(const [agreement,t] of targetEntries(s)){
  const p=t.social;
  if(p?.kind==='expedition-agreement'&&p.leader===leader&&canWitnessParty(s,p.npc)&&
     expeditionCoverActive(s,p.npc,leader,agreement))out.push(p.npc);
 }
 return out;
}
// Match only visible, uncontrolled, single-target exchanges. A signal
// cannot be reserved for a duel with caps, an area or a lethal mandate.
export function publicPartyStrike(t,incoming=false){
 const c=t?.combat;
 return c?.kind==='strike'&&(incoming||!c.fatal)&&!t.secret&&!t.opportunity&&c.forceCap===undefined&&c.outputCap===undefined&&kinds.includes(c.damageKind);
}
const reply=m=>m.outcome==='party-reply-stopped'||m.outcome==='party-reply-miss';
const witnessed=m=>m.outcome==='party-witness-hit'||m.outcome==='party-witness-miss';
export function recentTeamContact(s,a){
 const rows=s.actors[a].agency?.memory;
 if(!rows)return false;
 for(let i=rows.length-1;i>=0&&s.time-rows[i].time<=90;i--){
  if(rows[i].actorId===a)return false;
  if(witnessed(rows[i])||reply(rows[i])||rows[i].outcome==='party-reply-through')return true;
 }
 return false;
}
function partyPressure(s,a,leader,revision){
 const actor=s.actors[a],contacts=[];
 for(let i=actor.agency.memory.length-1;i>=0;i--){
  const m=actor.agency.memory[i];
  if(m.revision<=revision||s.time-m.time>90)break;
  const t=s.targets[m.targetId],c=t?.combat;
  if(m.actorId===a&&(m.intent==='move'||c?.kind==='team'))break;
  if(!witnessed(m)||m.actorId===a||!local(s,a,m.actorId)||t?.location!==actor.location||
     t.secret||t.context?.actorId!==m.actorId||c?.kind!=='strike'||c.opponent!==leader||
     c.forceCap!==undefined||c.outputCap!==undefined||!kinds.includes(c.damageKind))continue;
  contacts.push({opponent:m.actorId,channel:c.damageKind,hit:m.outcome==='party-witness-hit',revision:m.revision});
 }
 return contacts;
}
// Look only at what this companion saw after the same opponent engaged
// the ally. One solid stop or two misses suggest an angle to exploit.
// A successful reply, a move or the helper's last intervention ends the cue.
function frustratedReplies(s,a,leader,pressure){
 const rows=s.actors[a].agency.memory,seen=new Map();
 for(let i=rows.length-1;i>=0&&s.time-rows[i].time<=90;i--){
  const m=rows[i],t=s.targets[m.targetId];
  if(m.actorId===a&&(m.intent==='move'||t?.combat?.kind==='team'))break;
  if(m.actorId!==leader||!reply(m)&&m.outcome!=='party-reply-through')continue;
  if(!publicPartyStrike(t)||t.context.actorId!==leader||t.location!==s.actors[a].location)continue;
  const {opponent,damageKind:against}=t.combat;
  if(opponent===a||!pressure.some(x=>x.opponent===opponent&&x.revision<m.revision))continue;
  const last=seen.get(opponent);
  if(!last)seen.set(opponent,{opponent,against,stopped:m.outcome==='party-reply-stopped',miss:m.outcome==='party-reply-miss'});
  else if(last.miss&&last.repeated===undefined)last.repeated=against===last.against&&m.outcome==='party-reply-miss';
 }
 return [...seen.values()].filter(x=>x.stopped||x.repeated);
}
const signalling=(s,a,ally,opponent)=>!(s.actors[opponent].combatSurrender?.until>s.time)&&s.embodiedAscension&&canWitnessParty(s,a)&&canWitnessParty(s,ally)&&withinContact(s,a,ally)&&
 !s.actors[a].living.health.injuries.some(i=>i.blocks?.includes('movement'))&&s.actors[a].agency?.combatTactics!==false;
const activeHelpFor=(s,a,leader)=>Object.keys(s.actors).filter(id=>id!==a&&s.actors[id].combatTeam)
 .map(id=>active(s,id,'team')).filter(x=>x?.ally===leader);
function partners(s,a){
 const parties=[];
 for(const p of partyAgreements(s,a)){
  const agreement='party:'+p.id;
  if(p.companion===a&&expeditionCoverActive(s,a,p.leader,agreement))
   parties.push({agreement,leader:p.leader,revision:p.revision});
 }
 if(!unpersonified(s.actors[a]))for(const [agreement,t] of targetEntries(s)){
  const p=t.social;
  if(p?.kind==='expedition-agreement'&&p.npc===a&&expeditionCoverActive(s,a,p.leader,agreement)&&!expeditionWithdrawalWilling(s,agreement))
   parties.push({agreement,leader:p.leader,revision:expeditionDecision(s,agreement).revision});
 }
 return parties;
}
// Follow a specific ally's successful reply, never an invitation alone.
// This is the observer's evidence. It grants no personal wound, reaction,
// knowledge of hidden resources or permission to continue chasing a foe.
export function alliedContact(s,a){
 const actor=s.actors[a],n=actor.agency,h=actor.living?.health,p=n?.personality;
 if(!s.embodiedAscension||!n||n.militaryStrategy||n.combatTactics===false||!h?.hp||h.hp*2<h.maxHp||
    h.stamina<=h.maxStamina/4||p.compassion<40||!canWitnessParty(s,a)||active(s,a,'team')||
    !actor.wildlife&&p.ambition<=p.caution)return;
 const rows=n.memory;
 // Use the latest reply only. No switches back to an old target, and
 // no second response to a single attack even on a later routine tick.
 let reply;
 for(let i=rows.length-1;i>=0&&s.time-rows[i].time<WINDOW;i--){
  const m=rows[i];
  if(m.actorId===a||m.outcome==='party-departure'||m.outcome==='party-received-offer'||
     m.outcome==='party-offered-surrender'||m.outcome==='party-accepted-yield'||
     m.outcome==='party-spared'||m.outcome==='party-accepted-custody'||m.outcome==='party-freed-captive')break;
  if(!reply){
   // A new incoming attack has already changed the exchange. Reassess
   // cover and wait to see the leader's next answer.
   if(witnessed(m))break;
   if(!m.outcome.startsWith('party-reply-'))continue;
   if(m.outcome!=='party-reply-through')break;
   const t=s.targets[m.targetId];
   if(!publicPartyStrike(t)||t.context.actorId!==m.actorId||t.location!==actor.location)break;
   reply={ally:m.actorId,opponent:t.combat.opponent,channel:t.combat.damageKind,revision:m.revision};
   continue;
  }
  if(!witnessed(m)||m.actorId!==reply.opponent)continue;
  const {ally,opponent}=reply,attack=s.targets[m.targetId],r=n.relationships[ally],other=n.relationships[opponent];
  if(!publicPartyStrike(attack,true)||attack.context.actorId!==opponent||attack.combat.opponent!==ally||attack.location!==actor.location||
     m.revision>=reply.revision||!local(s,a,opponent)||!local(s,a,ally)||opponent===a||
     !canWitnessParty(s,ally)||!r||r.trust+r.loyalty-r.resentment<40||
     (other?.fear??0)>p.ambition||(other?.trust??0)>(r.trust-r.resentment)||
     partyAgreements(s,ally).some(x=>x.companion===opponent)||
     !partners(s,a).some(x=>x.leader===ally&&x.revision<m.revision))break;
  return {...reply,against:attack.combat.damageKind,time:m.time,until:m.time+WINDOW};
 }
}
// A companion can choose to use a disclosed, single-use support action.
// The named ally still has to choose and pay for their own strike or exit.
export function companionResponses(s,a){
 const actor=s.actors[a],n=actor.agency;
 if(!n||!actor.living?.health.hp||active(s,a,'team')||n.combatTactics===false||
    n.militaryStrategy||!canWitnessParty(s,a)||!n.memory.some(witnessed))return [];
 const out=[],person=n.personality;
 for(const {agreement,leader,revision} of partners(s,a)){
  const pressure=partyPressure(s,a,leader,revision);
  if(!pressure.length)continue;
  const activeHelp=activeHelpFor(s,a,leader);
  const channels=[...new Set(pressure.map(x=>x.channel))];
  const close=!s.embodiedAscension||withinContact(s,a,leader);
  if(close&&person.compassion>=40)for(const against of channels){
   if(activeHelp.some(x=>x.mode==='cover'&&x.against===against))continue;
   const hits=pressure.filter(x=>x.channel===against&&x.hit).length;
   const priority=s.embodiedAscension?Math.min(99,50+Math.floor(person.compassion/3)+Math.min(14,hits*7)+(against===pressure[0].channel?2:0)):99;
   const target={location:actor.location,progress:0,context:{actorId:a,description:agreement.startsWith('party:')?'Cover a travelling companion against an observed attack.':'Cover a consenting expedition partner against an observed attack.',dc:1,cost:1,seconds:3,uses:1,requiresKnowledge:[],successFacts:[]},combat:{kind:'team',mode:'cover',ally:leader,against,agreement,requires:['movement'],repeatable:true}};
   out.push({target,priority});
  }
  if(!s.embodiedAscension||person.compassion<40||!close)continue;
  for(const {opponent,against} of frustratedReplies(s,a,leader,pressure)){
   if(!signalling(s,a,leader,opponent)||activeHelp.some(x=>x.mode==='opening'&&x.opponent===opponent))continue;
   const priority=Math.min(100,50+Math.floor((person.diligence+person.ambition)/3));
   const target={location:actor.location,progress:0,context:{actorId:a,description:'Draw the foe’s attention as a companion changes their angle.',dc:1,cost:1,seconds:3,uses:1,requiresKnowledge:[],successFacts:[]},
    combat:{kind:'team',mode:'opening',ally:leader,opponent,against,agreement,requires:['movement'],repeatable:true}};
   out.push({target,priority});
  }
  for(const [targetId,t] of targetEntries(s)){
   const c=t.combat,x=t.context;
   if(c?.kind!=='team'||!['opening','withdrawal'].includes(c.mode)||x?.actorId!==a||t.location!==actor.location||
      t.secret||t.opportunity||t.progress||x.uses!==1||x.requiresKnowledge.some(k=>!actor.knowledge.includes(k))||
      n.goals.some(g=>g.targetId===targetId)||activeHelp.some(v=>v.mission===c.mission))continue;
   const d=groupDefinition(s,t),mission=s.targets[c.mission];
   if(d?.ally!==leader||mission.secret||mission.opportunity)continue;
   if(d.mode==='opening'){
    if(activeHelp.some(v=>v.mode==='opening'&&v.opponent===d.opponent)||!pressure.some(v=>v.opponent===d.opponent)||mission.context.uses!==1||
       mission.combat.fatal||mission.combat.forceCap!==undefined||mission.combat.outputCap!==undefined||
       mission.context.seconds>WINDOW||mission.context.requiresKnowledge.some(k=>!actor.knowledge.includes(k)))continue;
    out.push({targetId,priority:Math.min(100,45+Math.floor((person.diligence+person.ambition)/3))});
   }else if(pressure.filter(v=>v.hit).length>=2&&(!mission.travel.knowledge||actor.knowledge.includes(mission.travel.knowledge))){
    out.push({targetId,priority:Math.min(100,45+Math.floor((person.compassion+person.caution)/3))});
   }
  }
 }
 return out;
}
export function groupDefinition(s,t){
 const c=t.combat,a=t.context.actorId;
 if(c.kind==='team'){
  if(c.mode==='opening'&&!own(c,'agreement')){
   const m=s.targets[c.mission],b=m?.context?.actorId,foe=m?.combat?.opponent;
   if(!only(c,['kind','mode','mission','requires'])||!own(s.targets,c.mission)||m.combat?.kind!=='strike'||!other(s,a,b)||!other(s,a,foe)||b===foe||m.location!==t.location)return null;
   return {kind:'team',mode:c.mode,ally:b,opponent:foe,mission:c.mission};
  }
  if(c.mode==='withdrawal'&&only(c,['kind','mode','ally','mission','requires'])&&other(s,a,c.ally)&&own(s.targets,c.mission)){
   const route=s.targets[c.mission];
   if(route.travel&&!route.secret&&route.location===t.location)return {kind:'team',mode:c.mode,ally:c.ally,mission:c.mission};
  }
  const signal=c.mode==='opening'&&own(c,'agreement')&&other(s,a,c.opponent)&&c.opponent!==c.ally;
  if((signal||c.mode==='cover')&&only(c,['kind','mode','ally','against','requires','agreement','repeatable',...(signal?['opponent']:[])])&&other(s,a,c.ally)&&kinds.includes(c.against)){
   if(own(c,'agreement')||own(c,'repeatable')){
    const p=typeof c.agreement==='string'&&c.agreement.startsWith('party:')?partyEntry(s,c.agreement.slice(6)):s.targets[c.agreement]?.social;
    if(!p||unpersonified(s.actors[a])&&p.kind!=='accepted'||!(p.kind==='expedition-agreement'&&p.npc===a||p.kind==='accepted'&&p.companion===a)||p.leader!==c.ally||c.repeatable!==true||t.context.cost!==1||t.context.seconds!==3||t.context.dc!==1||JSON.stringify(c.requires)!==JSON.stringify(['movement']))return null;
   }
   return {kind:'team',mode:c.mode,ally:c.ally,against:c.against,...(signal?{opponent:c.opponent}:{}),...(c.agreement?{agreement:c.agreement}:{})};
  }
 }else if(c.kind==='position'){
  if(c.mode==='intercept'&&only(c,['kind','mode','opponent','mission','requires'])&&other(s,a,c.opponent)&&own(s.targets,c.mission)){
   const route=s.targets[c.mission];if(route.travel&&!route.secret&&route.location===t.location)return {kind:'position',mode:c.mode,opponent:c.opponent,mission:c.mission};
  }
  if(c.mode==='soul-veiled'&&only(c,['kind','mode','requires','repeatable'])&&t.soulAccess?.form==='projection'&&t.soulAccess.minimum>=9&&t.soulAccess.su>=3&&s.soulLaws?.[t.soulAccess.law]?.refinementLaw)return {kind:'position',mode:c.mode};
  if(c.mode==='sheltered'&&only(c,['kind','mode','requires']))return {kind:'position',mode:c.mode};
  if(c.mode==='flanking'&&only(c,['kind','mode','opponent','requires'])&&other(s,a,c.opponent))return {kind:'position',mode:c.mode,opponent:c.opponent};
 }
 return null;
}
const field=k=>k==='team'?'combatTeam':'combatPosition';
function active(s,a,k,seconds=0){
 const x=s.actors[a]?.[field(k)],t=s.targets[x?.targetId];
 if(!x||!t||!live(s,a)||x.until<=s.time||x.until-s.time<seconds||t.location!==s.actors[a].location)return null;
 const d=groupDefinition(s,t);
 if(!d||d.kind!==k||d.ally&&!local(s,a,d.ally)||d.opponent&&!local(s,a,d.opponent)||d.mode==='opening'&&d.mission&&s.targets[d.mission].context.uses!==1)return null;
 if(d.agreement&&!expeditionCoverActive(s,a,d.ally,d.agreement))return null;
 if(d.mode==='opening'&&d.agreement&&!signalling(s,a,d.ally,d.opponent))return null;
 const paid=k==='team'&&s.history[x.receipt]?.result?.combat;
 if(paid?.supportAgreement&&!expeditionCoverActive(s,a,d.ally,paid.supportAgreement))return null;
 if(d.mode==='cover'&&s.embodiedAscension&&(!withinContact(s,a,d.ally)||
    s.actors[a].living.health.injuries.some(i=>i.blocks?.includes('movement'))))return null;
 if(d.mode==='soul-veiled'){
  const m=s.souls?.[a],presence=m?.manifestations?.projection;
  if(!m?.coherence||!m.integrity||!m.consciousness||presence?.location!==s.actors[a].location||presence.until<=s.time||presence.until-s.time<seconds||!nativeEvasion(s,a,'spiritual')||s.actors[a].living.health.injuries.some(i=>i.blocks?.some(k=>['perception','soul-projection'].includes(k))))return null;
 }
 const force=paid?.coverForce;
 const capacity=force?bodilyImpact('committed')*Math.min(force,embodiedCapability(s,a,null,seconds).force):0;
 return {...d,until:x.until,provider:a,revision:x.revision,...(capacity?{capacity}:{})};
}
export function validateGroupState(s,a){
 for(const kind of ['team','position']){
  const key=field(kind),actor=s.actors[a];if(!own(actor,key))continue;
  const x=actor[key],t=s.targets[x?.targetId],r=typeof x?.receipt==='string'&&s.history?.[x.receipt]?.result,e=r?.combat;
  if(e?.coverForce!==undefined&&(e.mode!=='cover'||!int(e.coverForce,2,Math.floor(Number.MAX_SAFE_INTEGER/bodilyImpact('committed')))||
     !Number.isSafeInteger(r.staminaDelta)||r.staminaDelta> -Math.ceil((e.coverForce+9)/2)))throw Error('invalid combat cover expenditure');
  if(!only(x,['targetId','until','revision','receipt'])||!actor.living||t?.combat?.kind!==kind||t.context.actorId!==a||!completedCombat(t,true)||!groupDefinition(s,t)||!int(x.until,1)||x.until-s.time>WINDOW||!int(x.revision,1,s.revision)||r?.revision!==x.revision||r?.status!=='committed'||r?.success!==true||e?.kind!==kind||e.established!==true||e.actorId!==a||e.targetId!==x.targetId||e.until!==x.until||e.mode!==t.combat.mode||t.combat.mode==='soul-veiled'&&!(r.soulUse?.suDelta<=-3))throw Error('invalid combat group evidence');
 }
}
export function prepareGroup(s,q,t,seconds){
 const d=groupDefinition(s,t),a=q.actorId,bad={reason:'combat-group-capability'};
 if(!d||s.time>Number.MAX_SAFE_INTEGER-seconds-WINDOW||seconds>WINDOW||d.ally&&!local(s,a,d.ally)||d.opponent&&!local(s,a,d.opponent)||d.mode==='opening'&&d.mission&&s.targets[d.mission].context.uses!==1)return bad;
 if(d.agreement){
  if(!expeditionCoverActive(s,a,d.ally,d.agreement)||s.actors[a].agency.personality.compassion<40)return bad;
  const party=d.agreement.startsWith('party:');
  const start=party?partyCanSupport(s,d.agreement.slice(6)):expeditionDecision(s,d.agreement);
  if(!start||!party&&expeditionWithdrawalWilling(s,d.agreement)||!canWitnessParty(s,a))return bad;
  const pressure=partyPressure(s,a,d.ally,start.revision);
  if(d.mode==='opening'){
   if(!signalling(s,a,d.ally,d.opponent)||activeHelpFor(s,a,d.ally).some(v=>v.mode==='opening'&&v.opponent===d.opponent)||
      !frustratedReplies(s,a,d.ally,pressure).some(x=>x.opponent===d.opponent&&x.against===d.against))return bad;
  }else if(!pressure.some(v=>v.channel===d.against))return bad;
 }
 if(d.mode==='soul-veiled'){
  const m=s.souls?.[a],p=m?.manifestations?.projection;
  if(s.embodiedAscension!==true||!m?.proofs.includes('projection')||!m.open.includes('veil-1')||!p||p.location!==s.actors[a].location||p.until<=s.time+seconds||nativeEvasion(s,a,'spiritual')<2)return bad;
 }
 if(d.mode==='intercept'){
  const route=s.targets[d.mission].travel;if(route.knowledge&&!s.actors[a].knowledge.includes(route.knowledge))return bad;
  const foe=s.actors[d.opponent];return {...d,dc:Math.max(1,10+Math.floor((foe.attribute-10)/2)+foe.proficiency)};
 }
 if(d.kind==='team'&&active(s,a,'team'))return bad;
 if(d.kind==='team'&&s.embodiedAscension){
  if(d.mode==='cover'){
   if(!withinContact(s,a,d.ally)||s.actors[a].living.health.injuries.some(i=>i.blocks?.includes('movement')))return bad;
   // Charge the same bodily effort as bracing. A legacy actor without
   // an endurance pool keeps the ordinary, mana-paid intervention.
   const h=s.actors[a].living.health;
   const force=Number.isSafeInteger(h.stamina)?embodiedCapability(s,a,null,seconds).force:1;
   if(force>1)d.bodilyForce=force;
  }else{
   const p=partyAgreements(s,a).find(x=>x.companion===a&&x.leader===d.ally&&partyCanSupport(s,x.id));
   if(p)d.supportAgreement='party:'+p.id;
  }
 }
 const pos=active(s,a,'position');if(d.kind==='position'&&pos?.mode===d.mode&&pos.opponent===d.opponent)return bad;
 return d;
}
export function applyGroup(s,q,p,success){
 if(!success)return {kind:p.kind,established:false};
 const actor=s.actors[q.actorId],until=p.mode==='soul-veiled'?Math.min(s.time+WINDOW,s.souls[q.actorId].manifestations.projection.until):s.time+WINDOW;
 actor[field(p.kind)]={targetId:q.targetId,until,revision:s.revision,receipt:q.requestId};
 return {kind:p.kind,mode:p.mode,actorId:q.actorId,targetId:q.targetId,established:true,until,...(p.bodilyForce?{coverForce:p.bodilyForce}:{}),...(p.supportAgreement?{supportAgreement:p.supportAgreement}:{}),...(p.ally?{ally:p.ally}:{}),...(p.opponent?{opponent:p.opponent}:{}),...(p.mission?{mission:p.mission}:{}),...(p.against?{against:p.against}:{})};
}
// Only registered local ground can be used for shelter or a flank.
// A one-use opening is still spent by the normal position transaction.
// A route that leads to another place, a veiling technique or an ambush
// mandate has a different owner and cannot be converted into cover here.
export function positionResponses(s,id,seen,opponents){
 const actor=s.actors[id],n=actor.agency,h=actor.living.health;
 if(!s.embodiedAscension||!seen?.incoming?.size||active(s,id,'position')||
    n.militaryStrategy||n.combatTactics===false)return [];
 const pressure=[...seen.threats].filter(([b,cue])=>local(s,id,b)&&cue.kind!=='spiritual'&&
  seen.incoming.get(b)?.some(row=>row.loss&&!row.controlled));
 const exposed=pressure.length>1||h.hp*2<h.maxHp||pressure.some(([b])=>
  seen.incoming.get(b).filter(x=>x.loss&&!x.controlled).length>=2);
 const choices=[];
 for(const [targetId,t] of targetEntries(s)){
  const c=t.combat,x=t.context;
  if(c?.kind!=='position'||!['flanking','sheltered'].includes(c.mode)||t.location!==actor.location||
     x?.actorId!==id||x.uses!==1||t.secret||t.opportunity||t.progress||x.successFacts.length||
     x.requiresKnowledge.some(k=>!actor.knowledge.includes(k))||n.goals.some(g=>g.targetId===targetId))continue;
  let priority;
  if(c.mode==='sheltered'){
   if(!pressure.length||!exposed)continue;
   priority=30+Math.floor(n.personality.caution/4)+Math.min(18,6*pressure.length);
  }else{
   // A side angle improves accuracy. It cannot solve a resistance
   // problem, nor does knowing one enemy authorise flanking another.
   const b=c.opponent,latest=seen.history.find(x=>x.opponent===b);
   if(!opponents.includes(b)||!local(s,id,b)||!seen.incoming.get(b)?.some(row=>!row.controlled)||
      latest?.outcome!=='combat-miss'||h.hp*2<h.maxHp)continue;
   priority=30+Math.floor(n.personality.diligence/3);
  }
  // Wildlife compares these with existing survival goals on its own scale.
  if(unpersonified(actor))priority=Math.min(100,priority+35);
  choices.push({id:targetId,targetId,source:'combat',intent:'attempt',motive:'survival',priority,repeat:false,done:false});
 }
 return choices;
}
export function prepareGroupStrike(s,q,t,seconds){
 const a=q.actorId,b=t.combat.opponent,k=t.combat.damageKind,positions=[active(s,a,'position',seconds),active(s,b,'position',seconds)];
 const candidates=Object.keys(s.actors).filter(id=>id!==a&&id!==b&&local(s,a,id)).map(id=>active(s,id,'team',seconds)).filter(Boolean).sort((x,y)=>x.revision-y.revision||(x.provider<y.provider?-1:x.provider>y.provider?1:0));
 const opening=candidates.find(x=>x.mode==='opening'&&x.ally===a&&x.opponent===b&&
  (x.mission?x.mission===q.targetId:x.agreement&&x.against===k&&publicPartyStrike(t)&&t.context.actorId===a&&!isArenaTarget(s,q.targetId)));
 const cover=candidates.find(x=>x.mode==='cover'&&x.ally===b&&x.against===k);
 const [attacker,defender]=positions.map(p=>p?.mode==='soul-veiled'?null:p);
 let adjustment=opening?-3:0;
 if(attacker?.mode==='flanking'&&attacker.opponent===b)adjustment-=2;
 if(attacker?.mode==='sheltered'&&k==='kinetic')adjustment+=2;
 if(defender?.mode==='sheltered'&&k!=='spiritual')adjustment+=2;
 if(defender?.mode==='flanking'&&k==='kinetic')adjustment-=2;
 if(!opening&&!cover&&!attacker&&!defender)return null;
 return {adjustment,...(opening?{opening:opening.provider}:{}),...(cover?{cover:cover.provider,...(cover.capacity?{coverCapacity:cover.capacity}:{})}:{}),...(attacker?{attackerPosition:attacker.mode}:{}),...(defender?{defenderPosition:defender.mode}:{})};
}
export function consumeGroup(s,p){
 if(p?.opening)delete s.actors[p.opening].combatTeam;
 if(p?.cover)delete s.actors[p.cover].combatTeam;
}
export function coverAbsorption(p,damage){return p?.cover?Math.min(p.coverCapacity??12,Math.floor(damage/4)):0;}
export function clearGroupMovement(s,a){
 delete s.actors[a].combatPosition;delete s.actors[a].combatTeam;
 for(const [id,actor] of Object.entries(s.actors)){
  if(id===a)continue;
  for(const kind of ['team','position']){
   const key=field(kind),t=s.targets[actor[key]?.targetId];
   if(!t)continue;
   const d=groupDefinition(s,t);if(d?.ally===a||d?.opponent===a)delete actor[key];
  }
 }
}
// An active paid spiritual veil masks a preparation, not an actor's known
// identity, position or past attacks. No unrelated channel is affected.
export function spiritualConcealment(s,a){
 const p=active(s,a,'position');
 return p?.mode==='soul-veiled'?Math.max(1,Math.floor(nativeEvasion(s,a,'spiritual')/2)):0;
}
export function groupView(s,a){
 const team=active(s,a,'team'),position=active(s,a,'position');
 const view=x=>{const {provider,revision,...v}=x;return v;};
 return {...(team?{combatTeam:view(team)}:{}),...(position?{combatPosition:view(position)}:{})};
}

export function withdrawalSupport(s,a,targetId,seconds){
 return Object.keys(s.actors).filter(id=>id!==a&&local(s,a,id))
  .map(id=>active(s,id,'team',seconds)).filter(x=>x?.mode==='withdrawal'&&x.ally===a&&x.mission===targetId)
  .sort((x,y)=>x.revision-y.revision||(x.provider<y.provider?-1:x.provider>y.provider?1:0))[0]??null;
}

export function interceptionSupport(s,a,targetId,seconds){
 const candidates=Object.keys(s.actors).filter(id=>id!==a&&local(s,a,id))
  .map(id=>active(s,id,'position',seconds)).filter(x=>x?.mode==='intercept'&&x.opponent===a&&x.mission===targetId)
  .sort((x,y)=>x.revision-y.revision||(x.provider<y.provider?-1:x.provider>y.provider?1:0));
 const x=candidates[0];return x?{provider:x.provider,delay:3}:null;
}
