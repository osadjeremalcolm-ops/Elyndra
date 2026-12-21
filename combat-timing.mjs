// Combat tempo uses the world clock; no separate round counter or queued attack.
import {completedCombat} from './combat-routine.mjs';
const own=(o,k)=>!!o&&Object.hasOwn(o,k);
const int=(x,min=0,max=Number.MAX_SAFE_INTEGER)=>Number.isSafeInteger(x)&&x>=min&&x<=max;
const profiles=Object.freeze({quick:{seconds:2,recovery:2},committed:{seconds:5,recovery:5},heavy:{seconds:8,recovery:10}});
export function tempoProfile(tempo){return own(profiles,tempo)?profiles[tempo]:null;}
export function activeRecovery(s,a,seconds=0){
 const x=s.actors[a]?.combatRecovery;
 return x&&x.until>s.time&&x.until-s.time>=seconds?x:null;
}
export function validateRecovery(s,a){
 const x=s.actors[a].combatRecovery;if(!own(s.actors[a],'combatRecovery'))return;
 const t=s.targets[x?.targetId],r=typeof x?.receipt==='string'&&s.history?.[x.receipt]?.result,c=r?.combat;
 const e=c?.recovery?.find(z=>z.actorId===a),impact=c?.kind==='area'?c.impacts?.find(z=>z.opponent===a):c;
 if(!x||Object.keys(x).length!==5||!s.actors[a].living||!['strike','area'].includes(t?.combat?.kind)||!tempoProfile(t.combat.tempo)||!completedCombat(t)||!int(x.revision,1,s.revision)||!int(x.until,1)||x.until-s.time>10||!['exertion','stagger'].includes(x.cause)||r?.revision!==x.revision||r?.status!=='committed'||!['strike','area'].includes(c?.kind)||c.kind!==t.combat.kind||c.targetId!==x.targetId||!e||e.until!==x.until||e.cause!==x.cause||(x.cause==='exertion'?t.context.actorId!==a:(t.combat.kind==='area'?!t.combat.opponents.includes(a):t.combat.opponent!==a)||t.combat.tempo!=='heavy'||!impact?.hit||!impact.damage))throw Error('invalid combat recovery evidence');
}
export function prepareTempo(s,q,t,seconds){
 const c=t.combat,profile=tempoProfile(c.tempo);
 if(!profile)return null;
 if(seconds<profile.seconds||s.time>Number.MAX_SAFE_INTEGER-seconds-profile.recovery)return {reason:'combat-tempo'};
 return {tempo:c.tempo,recovery:profile.recovery};
}
export function exposedDefence(s,a,seconds){return activeRecovery(s,a,seconds)?3:0;}
export function commitTempo(s,q,p,harm){
 if(!p.tempo)return null;
 const recovery=[];
 const set=(a,duration,cause)=>{
  const actor=s.actors[a],until=s.time+duration,old=activeRecovery(s,a);
  if(old&&old.until>=until)return;
  actor.combatRecovery={until,cause,targetId:q.targetId,revision:s.revision,receipt:q.requestId};
  recovery.push({actorId:a,until,cause});
 };
 // A paid attack creates its opening even on an opposed miss.
 set(q.actorId,p.tempo.recovery,'exertion');
 // A heavy blow that actually reaches health may disrupt a standing guard and
 // stagger its target. Fully absorbed attacks never create this effect.
 const victim=s.actors[p.opponent],h=victim.living.health;
 const stagger=p.tempo.tempo==='heavy'&&h.hp>0&&-(harm?.hpDelta??0)>=Math.max(1,Math.ceil(h.maxHp/10));
 if(stagger){delete victim.combatGuard;set(p.opponent,4,'stagger');}
 return {tempo:p.tempo.tempo,targetId:q.targetId,recovery,...(stagger?{staggered:true}:{})};
}
export function recoveryView(s,a){const r=activeRecovery(s,a);return r?{combatRecovery:{until:r.until,remaining:r.until-s.time,cause:r.cause}}:{};}

// Direction for the trusted GM only. A duration is prose, never an input
// to a clock, a new event, a recovery award or an extension of an effect.
export const combatDirection=Object.freeze({
 pacing:'The GM chooses the fictional duration of the contest and which exchanges deserve detail. A single resolved action can settle a longer struggle. Do not add attacks to fill time or use action seconds as a fight timer.',
 choices:'Use the actual repertoire, including personal manifestations, and decide again after each consequence. Pause for the player’s decisions. Show only what the observer can know.',
 chronology:'Only committed world time governs expiry, recovery, reactions and deadlines. If a lull changes the world, resolve the actual passage after disengagement. Never wait through an active threat.'
});

// Read the committed journal in revision order. Group the chosen stretch of
// the fight without issuing another action or fabricating intermediate hits.
// A response belongs with its initiating action, even when the latter was
// interrupted and its own final clock increment was zero.
export function combatPassages(s,actors,request){
 const shape=(v,keys)=>v&&typeof v==='object'&&!Array.isArray(v)&&Object.keys(v).every(k=>keys.includes(k));
 const invalid=()=>{throw Error('invalid combat pacing');};
 if(!shape(request,['afterRevision','beats'])||!int(request.afterRevision,0,s.revision-1)||!Array.isArray(request.beats)||!request.beats.length)return invalid();
 let cursor=request.afterRevision;
 const boundaries=new Set([cursor]);
 for(const b of request.beats){
  if(!shape(b,['throughRevision','duration'])||!int(b.throughRevision,cursor+1,s.revision)||typeof b.duration!=='string'||!b.duration.trim()||b.duration.length>160)return invalid();
  boundaries.add(cursor=b.throughRevision);
 }
 const rows=[];
 for(const {result:r} of Object.values(s.history)){
  if(r.revision<=request.afterRevision)continue;
  const exchange=r.combat?.exchange??r.nativeExchange;
  if(exchange){
   const count=exchange.reactions?.length??1;
   for(let i=1;i<=count;i++)if(boundaries.has(r.revision-i))return invalid();
  }
  if(r.revision<=cursor)rows.push(r);
 }
 rows.sort((a,b)=>a.revision-b.revision);
 if(rows.length!==cursor-request.afterRevision)return invalid();
 // Native preparations such as raising a projection can have a shared
 // target with no named actor. Use the NPC's own matching record only.
 const selected=new Set(actors),participants=new Map();
 for(const id of selected)for(const e of s.actors[id]?.agency?.memory??[])
  if(e.actorId===id&&e.revision>request.afterRevision&&e.revision<=cursor)participants.set(e.revision,e);
 let index=0,worldSeconds=0;
 cursor=request.afterRevision;
 const beats=request.beats.map(({throughRevision,duration})=>{
  const afterRevision=cursor,actions=[],turningPoints=[];
  const byActor=new Map();
  while(cursor<throughRevision){
   const r=rows[index++],elapsed=r.concurrent?.worldElapsed??r.elapsed;
   cursor++;
   if(r.status!=='committed'||r.revision!==cursor||!int(elapsed)||!int(worldSeconds+elapsed))return invalid();
   worldSeconds+=elapsed;
   const c=r.combat,npc=r.npcAction;
   const native=npc?.intent?.startsWith('cultivate-')?npc.intent.slice(10):null;
   if(!c&&!r.nativeExchange&&!native&&!r.personalExpression)continue;
   const t=s.targets[npc?.targetId??c?.targetId],memory=participants.get(cursor);
   const actor=c?.actorId??t?.context?.actorId??r.personalExpression?.actorId??(npc&&memory?.targetId===npc.targetId?memory.actorId:undefined);
   const impacts=c?.impacts??(c?.opponent?[c]:[]);
   if(!selected.has(actor)&&!impacts.some(x=>selected.has(x.opponent))&&!selected.has(r.nativeExchange?.reaction?.actorId))continue;
   const kind=c?.kind??t?.[native]?.kind??'preparation';
   const technique=r.techniqueUse?.technique,spell=r.spellUse?.spell??(native==='arcane'?t?.arcane?.subject:undefined);
   const method=r.personalExpression?.name??s.martialTechniques?.[technique]?.name??s.arcaneSpells?.[spell]?.name??technique??spell??c?.mode??t?.context?.description??t?.[native]?.subject;
   const key=JSON.stringify([actor,kind,method,c?.opponent]);
   if(!byActor.has(key)){
    const summary={...(actor?{actor}:{}),kind,...(method?{method}:{}),...(c?.opponent?{opponent:c.opponent}:{}),first:r.revision,attempts:0,successes:0};
    byActor.set(key,summary);actions.push(summary);
   }
   const summary=byActor.get(key);
   summary.attempts++;summary.successes+=r.success?1:0;summary.last=r.revision;
   const mark=(event,who)=>turningPoints.push({revision:r.revision,event,...(who?{actor:who}:{})});
   if(c?.exchange?.simultaneous)mark('simultaneous');
   if(c?.interrupted||r.nativeExchange?.interrupted)mark('interrupted',actor);
   if(c?.kind==='control'&&c.established)mark(c.mode,actor);
   if(c?.kind==='reinforce'&&c.established)mark('reinforced',actor);
   if(c?.manifestationClash)mark('manifestation-clash');
   for(const v of impacts){
    if(v.injury)mark('injured',v.opponent);
    if(v.staggered)mark('staggered',v.opponent);
    if(v.fatal||v.incapacitated)mark(v.fatal?'killed':'incapacitated',v.opponent);
    if(v.reflection?.incapacitated)mark('incapacitated',actor);
   }
  }
  if(!actions.length)return invalid();
  return {afterRevision,throughRevision,narrativeDuration:duration.trim(),actions,turningPoints};
 });
 return {beats,mechanics:{worldSeconds,afterRevision:request.afterRevision,throughRevision:cursor}};
}
