import {ordinaryTask,routineTask} from './physical-health.mjs';
// Conditional plans are GM input. They never enter a player action, choose a
// die result, grant a capability or replace an ordinary native receipt.
const has=(v,k)=>Object.hasOwn(v,k);
const obj=x=>!!x&&typeof x==='object'&&!Array.isArray(x);
const accountBranch=Symbol('witness account');

export function appendAccount(steps,scope,account,id){
 if(!obj(account))throw Error('invalid scene account');
 const {requestId,factId,entityId,text,witnesses,outcomeOf,after,names,reactions,learning,...other}=account;
 const conditional=has(account,'outcomeOf');
 const line=x=>typeof x==='string'&&x.trim();
 if(conditional&&after!==undefined||Object.keys(other).length||!id(factId)||!id(entityId)||!obj(witnesses)||
    !Object.keys(witnesses).length||Object.keys(witnesses).some(k=>!id(k))||
    (conditional?(!id(outcomeOf)||!obj(text)||!Object.keys(text).length||
      Object.entries(text).some(([key,v])=>!['success','failure','win','loss','tie'].includes(key)||!line(v))):!line(text)))
  throw Error('invalid scene account');
 // Record actual responses only after the exchange. An unplayed
 // conditional branch must never preselect an NPC's response.
 if(learning!==undefined&&(conditional||names!==undefined||reactions!==undefined||!obj(learning)||
    Object.keys(witnesses).length!==1||learning.actor!==Object.keys(witnesses)[0]))throw Error('invalid private learning');
 if(reactions!==undefined&&(conditional||!obj(reactions)||Object.entries(reactions).some(([actor,r])=>
   !obj(r)||!has(witnesses,actor)||!has(witnesses,r.to))))throw Error('invalid witnessed reactions');
 // Each audience has its own registration and individual knowledge receipts.
 // A conditional registration is filled only after its source has committed.
 const add=(key,intent,inputs)=>steps.push({principal:'gm',action:{...scope,requestId:key,intent,inputs},
  ...(after!==undefined?{after}:{}),
  ...(conditional?{[accountBranch]:{source:outcomeOf,text,factId,witnesses:Object.keys(witnesses)}}:{})});
 add(requestId,'gm-register',{facts:{[factId]:{entityId,kind:'fact',discovery:'narrative',scene:true,...(learning===undefined?{}:{learning}),...(reactions===undefined?{}:{reactions}),...(names===undefined?{}:{names}),...(conditional?{}:{text})}}});
 for(const [viewer,key] of Object.entries(witnesses))add(key,'gm-reveal',{actorId:viewer,facts:[factId]});
}

// Only real attempted actions are eligible as dependencies, always backwards.
// Absent 'after' retains ordinary sequential stop semantics. [] explicitly
// declares independence. A failed or skipped prerequisite suppresses its branch.
export function validateFlow(steps,authoring,scene=false){
 const prior=new Set(),contests=new Set();
 for(const step of steps){
  const a=step.action,branch=step[accountBranch];
  if(has(step,'after')&&(!Array.isArray(step.after)||new Set(step.after).size!==step.after.length||
     step.after.some(k=>!prior.has(k))))throw Error('invalid turn dependency');
  if(branch&&!prior.has(branch.source))throw Error('invalid account source');
  if(branch&&Object.keys(branch.text).some(k=>!['success','failure'].includes(k))){
   if(!contests.has(branch.source)||'success' in branch.text||'failure' in branch.text)throw Error('invalid contest account');
  }
  if(has(step,'onLimit')&&(!scene||step.onLimit!=='continue'||a.intent!=='attempt'||step.principal==='gm'||
     !Number.isSafeInteger(step.options?.maxSeconds)||step.options.sequence!==undefined||(step.options.repeat??1)!==1))
   throw Error('invalid scene interval');
  const score=scene&&step.onMiss==='score'&&step.principal==='gm'&&!step.options&&!a.inputs;
  if(score)contests.add(a.requestId);
  if(has(step,'onMiss')&&(!score&&step.onMiss!=='continue'||a.intent!=='attempt'||
     step.options?.sequence!==undefined||(step.options?.repeat??1)!==1))throw Error('invalid miss policy');
  if(!authoring.has(a.intent))prior.add(a.requestId);
 }
}

// One cursor for live execution and readback. Never use another turn's
// result (or a forecast) to select a narrative account.
export function routeTurn(steps){
 const watched=new Set(steps.flatMap(s=>s[accountBranch]?[s[accountBranch].source]:[]));
 const outcomes=new Map(),scores=new Map(),present=new Map(),omitted=[];
 let missed=false;
 function committed(step,receipt,live){
  // On readback the exact original reveals are already in the journal.
  // A later location cannot tell us who witnessed an earlier exchange.
  if(live&&watched.has(step.action.requestId)){
   const where=live.actors[step.action.actorId].location;
   present.set(step.action.requestId,new Set(Object.keys(live.actors).filter(k=>live.actors[k].location===where)));
  }
  outcomes.set(step.action.requestId,receipt.success);
  if(step.onMiss==='score')scores.set(step.action.requestId,receipt.check?.outcome);
  if(receipt.success===false&&step.onMiss)missed=true;
 }
 function decide(step){
  const branch=step[accountBranch];
  if(branch){
   if(!outcomes.has(branch.source))return 'omit';
   const value=outcomes.get(branch.source);
   const chosen=has(branch.text,'success')||has(branch.text,'failure')?
    value===true?branch.text.success:value===false?branch.text.failure:undefined:branch.text[scores.get(branch.source)];
   if(chosen===undefined)return 'omit';
   const local=present.get(branch.source);
   if(local&&branch.witnesses.some(k=>!local.has(k)))return 'stop';
   if(step.action.intent==='gm-register')step.action.inputs.facts[branch.factId].text=chosen;
  }else if(step.after!==undefined){
   if(step.after.some(k=>outcomes.get(k)!==true))return 'omit';
  }else if(missed)return 'stop';
  return 'run';
 }
 return {decide,committed,omitted,omit:step=>omitted.push(step.action.requestId)};
}

// Opt-in only for a simple unopposed check, never an opposed attempt,
// resource investment, consent, travel gate, combat, hazardous or native
// action. The caller still evaluates ALL existing interruption conditions.
export function incidentalMiss(before,after,step,entry,viewer){
 if(step.onMiss!=='continue')return false;
 const q=step.action,t=before.targets[q.targetId],c=t?.context,r=entry.result;
 if(!c?.check||c.check.opponent||c.cost!==0||c.requirements||t.secret||t.physical?.feat||t.physical?.onFailure||
    r.success!==false||r.check?.outcome!=='loss'||r.check.opposed||r.check.targetId!==q.targetId||
    r.check.actorId!==q.actorId||r.gameplayActivity||r.social||r.manaDelta||r.health||entry.resistance||
    r.discovery?.learned?.length||r.worldEvents?.length)return false;
 for(const k of new Set([viewer,q.actorId,c.check.partner?.actorId].filter(Boolean))){
  const a=before.actors[k],b=after.actors[k],x=a?.living?.health,y=b?.living?.health;
  if(!x||!y||a.location!==b.location||y.hp<x.hp||y.incapacitated||y.stamina<=0||
     JSON.stringify(x.injuries)!==JSON.stringify(y.injuries))return false;
 }
 return true;
}

// Only an explicitly bounded, fully completed mundane interval can lead
// straight to the next decision. A shortened wait or other stop still wins.
export function finishedInterval(before,after,step,r){
 const span=r.gameplayActivity,t=before.targets[step.action.targetId];
 return step.onLimit==='continue'&&r.success===true&&r.resolution==='certain'&&routineTask(t)&&
  span?.stop==='time-limit'&&span.requested===1&&span.steps.length===1&&span.elapsed===span.maxSeconds&&
  t.context.seconds===span.elapsed&&r.elapsed===span.elapsed&&after.time-before.time===span.elapsed;
}
// Score is opt-in only for harmless, independent, two-NPC practice.
// A real fight, a player resisting an action, or an uncertain result
// always yields to the ordinary interruption handling in gm-turn.
export function settledContest(before,after,step,entry,viewer){
 const q=step.action,t=before.targets[q.targetId],c=t?.context,r=entry.result;
 const other=c?.check?.opponent?.actorId;
 if(!other||[q.actorId,other].some(k=>k===viewer||!before.actors[k]?.agency||
    before.actors[k].controller!=='world'||before.actors[k].location!==before.actors[viewer].location))return false;
 return ordinaryTask(t)&&!t.secret&&!t.physical?.onFailure&&!t.physical?.onSuccess&&
  !c.method&&!c.requirements&&c.cost===0&&!c.successFacts.length&&
  r.check?.opposed===true&&r.check.targetId===q.targetId&&r.check.actorId===q.actorId&&
  entry.resistance?.actorId===other&&['win','loss','tie'].includes(r.check.outcome)&&
  !r.gameplayActivity&&!r.social&&!r.health&&!r.manaDelta&&!r.discovery?.learned?.length&&
  !r.worldEvents?.length&&after.time-before.time===r.elapsed;
}
export function sceneBoundary(before,after,step,viewer){
 const q=step.action,t=before.targets[q.targetId],c=t?.context;
 for(const k of new Set([viewer,q.actorId,c?.check?.opponent?.actorId,c?.check?.partner?.actorId,t?.physical?.partner?.actorId].filter(Boolean))){
  const a=before.actors[k],b=after.actors[k],x=a?.living?.health,y=b?.living?.health;
  if(!a||!b||a.location!==b.location||x&&(!y||y.hp<x.hp||y.incapacitated||y.stamina<=0||
     JSON.stringify(x.injuries)!==JSON.stringify(y.injuries)))return true;
 }
 return false;
}
