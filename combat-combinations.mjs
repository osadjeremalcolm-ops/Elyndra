import {unpersonified} from './species.mjs';
import {preparePhysicalExertion} from './physical-health.mjs';
// Short openings are derived from the actual fighter's recovery and the
// action that caused it. Nothing queues a second decision or stores a buff.
import {isDeepStrictEqual} from 'node:util';
import {withinContact} from './native-imbuement.mjs';
import {contactSkill} from './close-combat.mjs';
import {offensiveSystem} from './combat-offense.mjs';

const owns=(x,k)=>x!=null&&Object.hasOwn(x,k);
const modes=new Map([
 // Extra coordination effort is charged in addition to scaled exertion.
 // A longer recovery after a continuation leaves room for a reply.
 ['press',  {step:2,effort:2,bonus:1,recovery:4}],
 ['switch', {step:2,effort:3,bonus:2,recovery:5}],
 ['exploit',{step:2,effort:2,bonus:3,recovery:4}],
 ['riposte',{step:2,effort:2,bonus:1,recovery:4}],
 ['finish', {step:3,effort:4,bonus:2,recovery:9}]
]);
export const combinationMode=mode=>modes.has(mode);
// Price just the bodily effort of a plain quick follow-up to a feint.
// This is not an opening. A real continuation needs a live, uninterrupted
// source, a successful contest, an in-range carrier and a fresh decision.
export function canFundExploit(actor,force,spent){
 const c={kind:'strike',damageKind:'kinetic',tempo:'quick'};
 const price=preparePhysicalExertion(actor,{combat:c},{bodilyForce:force,combination:modes.get('exploit')},{cost:1});
 return !price.reason&&actor.living.health.stamina>=spent+price.cost;
}
export const combinationReference=x=>x&&typeof x==='object'&&!Array.isArray(x)&&Object.keys(x).length===2&&
 owns(x,'from')&&owns(x,'mode')&&Number.isSafeInteger(x.from)&&x.from>0&&combinationMode(x.mode);
export const linked=c=>owns(c,'combination')||owns(c,'followUp');
const modeOf=c=>c.combination?.mode??c.followUp;
const localCarrier=(s,t)=>contactSkill(s,t,s.goods?.equipment?.[t.context.actorId]?.weapon);
export function validLink(t){
 const c=t.combat,mode=modeOf(c);
 if(!linked(c))return true;
 if(c.kind!=='strike'||!combinationMode(mode)||c.tempo!==(mode==='finish'?'committed':'quick')||
    t.context.seconds>5||t.context.successFacts.length||(c.reach??2)>2||
    ['fatal','injury','naturalForm','hunterKit','weaponPower','investment'].some(k=>owns(c,k)))return false;
 if(t.covenantUse)return !!c.imbue&&owns(c,'followUp')&&!owns(c,'combination')&&!c.repeatable;
 return !owns(c,'followUp')&&combinationReference(c.combination)&&c.repeatable===true;
}
function sourceFor(h,a,b,review=false){
 const c=h?.result.combat;
 if(!review&&h?.result?.arena||!c?.fighting||c.interrupted||c.fighting.actorId!==a||c.opponent!==b||
    h.encounterAction?.actorId!==a||c.fighting.targetId!==h.encounterAction.targetId||
    c.targetId!==h.encounterAction.targetId||!c.recovery?.some(x=>x.actorId===a&&x.cause==='exertion'))return;
 if(c.kind==='control'&&c.mode==='feint'&&c.feint)return c;
 if(c.kind==='strike'&&c.tempo)return c;
}
function sameDelivery(before,t){
 const c=t.combat;
 return !!before.weapon===!!c.weapon&&(before.offense?.system??null)===offensiveSystem(t);
}
function qualifies(before,mode,t){
 if(!before)return false;
 const hit=before.hit===true,damage=hit&&before.damage>0,feint=!!before.feint;
 if(mode==='riposte')return feint?!before.established:!hit||before.damage===0&&!!before.guard;
 if(mode==='exploit')return feint&&before.established;
 if(feint||!hit)return false;
 if(mode==='finish')return before.combination?.step===2&&damage;
 if(before.combination||before.tempo!=='quick')return false;
 return mode==='press'?damage&&sameDelivery(before,t):mode==='switch'&&!sameDelivery(before,t);
}
const openingValue=(mode,from,startedAt)=>({mode,from,startedAt,...modes.get(mode)});
const bad={reason:'combat-combination-opening'};

// Incoming and outgoing openings are distinct. Recovery of the wrong
// participant, an older attack or a stagger never substitutes for either.
function liveSource(s,a,b,now){
 const x=s.actors[a]?.combatRecovery;
 if(x?.cause!=='exertion'||x.until<=now)return;
 const h=s.history?.[x.receipt],c=sourceFor(h,a,b);
 if(!c||h.result.revision!==x.revision||!c.recovery.some(v=>v.actorId===a&&v.until===x.until))return;
 return {c,from:x.revision,until:x.until};
}
export function interruptedSince(s,a,b,from){
 if(s.revision===from)return false;
 // A participant's next exchange closes the old opportunity. This also
 // consumes a paid preparation that was stopped before it could land.
 for(const h of Object.values(s.history)){
  const r=h.result;
  if(r.revision<=from)continue;
  if(r.combat?.combination?.from===from||r.combat?.style?.response===from)return true;
  const actor=h.encounterAction?.actorId;
  if(actor===a||actor===b||[a,b].includes(r.combat?.opponent))return true;
 }
 return false;
}
export function prepareCombination(s,a,t,committed){
 const c=t.combat;
 if(!linked(c))return null;
 const b=c.opponent,mode=modeOf(c),reply=mode==='riposte';
 if(s.embodiedAscension!==true||!validLink(t)||!localCarrier(s,t)||!withinContact(s,a,b)||
    s.actors[a].living.health.injuries.some(i=>i.blocks?.includes('reflexes')))return bad;
 const source=reply?b:a,recipient=reply?a:b;
 const now=committed?.startedAt??s.time,prior=liveSource(s,source,recipient,now);
 if(!prior||c.combination&&prior.from!==c.combination.from||!qualifies(prior.c,mode,t))return bad;
 const value=openingValue(mode,prior.from,now);
 if(committed?!isDeepStrictEqual(committed,value):interruptedSince(s,a,b,prior.from))return bad;
 if(!Number.isSafeInteger(now+t.context.seconds+value.recovery))return {reason:'overflow'};
 return value;
}

// Only witnessed participants can see their own openings. These are
// tactical possibilities. Preview still verifies the actual next move.
export function combatOpenings(s,a,b){
 const x=s.actors[a],y=s.actors[b];
 if(!s.embodiedAscension||!x?.living?.health.hp||!y?.living?.health.hp||x.location!==y.location||
    unpersonified(x)||unpersonified(y)||!x.living.health.stamina||!withinContact(s,a,b)||
    x.living.health.injuries.some(i=>i.blocks?.includes('reflexes')))return [];
 const own=liveSource(s,a,b,s.time),incoming=liveSource(s,b,a,s.time);
 const available=[];
 function offer(v,mode){
  // Even a bare hand must pay for tempo and coordination.
  if(x.living.health.stamina<modes.get(mode).effort+(mode==='finish'?5:2)||interruptedSince(s,a,b,v.from))return;
  available.push({opponent:b,from:v.from,mode,remaining:v.until-s.time,tempo:mode==='finish'?'committed':'quick'});
 }
 if(own){
  const c=own.c;
  if(c.feint&&c.established)offer(own,'exploit');
  if(c.hit&&c.tempo==='quick'){
   if(!c.combination){if(c.damage>0)offer(own,'press');offer(own,'switch');}
   else if(c.combination.step===2&&c.damage>0)offer(own,'finish');
  }
 }
 if(!x.combatRecovery||x.combatRecovery.until<=s.time){
  if(incoming&&qualifies(incoming.c,'riposte'))offer(incoming,'riposte');
 }
 return available;
}

export function combinationChoices(s,a,options,opponents){
 const byOpponent=new Map();
 for(const id of opponents){
  const variants=combatOpenings(s,a,id);
  if(variants.length)byOpponent.set(id,variants);
 }
 if(!byOpponent.size)return options;
 const choices=[];
 for(const option of options){
  choices.push(option);
  const next=option.unarmed??option.weapon??option.martialStrike??option.genesisCombat??
   (option.imbue?Object.values(option).find(x=>x?.opponent):null);
  if(!next||next.powered||next.investment>1)continue;
  for(const {from,mode,tempo} of byOpponent.get(next.opponent)??[]){
   if(next.tempo===tempo)choices.push({...option,combination:{from,mode}});
  }
 }
 return choices;
}

export function validateCombinations(s,links){
 if(!links.length)return;
 const required=new Map(),spent=new Set();
 for(const h of links)required.set(h.result.combat?.combination?.from,null);
 for(const h of Object.values(s.history)){
  const rev=h.result.revision;
  if(!required.has(rev))continue;
  if(required.get(rev))throw Error('duplicate combination source');
  required.set(rev,h);
 }
 for(const h of links){
  const r=h.result,c=r.combat,q=h.encounterAction,t=s.targets[q?.targetId],d=t?.combat,v=c?.combination;
  if(!v||!d||!linked(d)||!validLink(t)||c.kind!=='strike'||c.opponent!==d.opponent||
     q.actorId!==t.context.actorId||v.mode!==modeOf(d)||v.from>=r.revision||spent.has(v.from)||
     d.combination&&d.combination.from!==v.from||!Number.isSafeInteger(v.startedAt)||v.startedAt<0||
     !isDeepStrictEqual(v,openingValue(v.mode,v.from,v.startedAt)))throw Error('invalid combination receipt');
  const a=q.actorId,b=d.opponent,reply=v.mode==='riposte',source=reply?b:a;
  const paid=c.execution?.expenditure?.find(e=>e.owner==='actor'&&e.resource==='stamina')?.amount;
  if(c.execution?.repeatable!==false||c.execution.investment!==1||
     !c.interrupted&&(!Number.isSafeInteger(paid)||paid<v.effort+(v.mode==='finish'?5:2)))throw Error('invalid combination expenditure');
  const before=sourceFor(required.get(v.from),source,reply?a:b,true);
  const until=before?.recovery.find(x=>x.actorId===source)?.until;
  if(!qualifies(before,v.mode,t)||v.startedAt>=until||v.startedAt<until-(before.combination?.recovery??
     (before.feint?3:({quick:2,committed:5,heavy:10})[before.tempo]))||
     (!c.interrupted&&(!c.fighting||c.tempo!==d.tempo||!c.recovery?.some(x=>x.actorId===a&&x.cause==='exertion'&&
       x.until===(c.exchange?.endedAt??v.startedAt+r.elapsed)+v.recovery))))throw Error('invalid combination opening');
  spent.add(v.from);
 }
}
