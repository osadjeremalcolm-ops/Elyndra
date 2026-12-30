// Private retrospective only. The GM caller binds viewer to the original
// player request. Never reconstruct a person's past from today's targets,
// locations, relationships, ranks, or state of knowledge.
const uint=x=>Number.isSafeInteger(x)&&x>=0;
const fields=[
 'death','survivingSoul','survivingSpirit','divine','legacy','political','military','institution',
 'development','nativeEnrollment','sponsorship','arena','combat','nativeExchange','social',
 'occupation','finance','inventory','discovery','movement','health','formation','patronage',
 'cultivation','arcaneCultivation','soulCultivation','runicCultivation','dimensional',
 'transmutation','covenant','mysticism','godhood','spellUse','runeUse','soulUse','techniqueUse',
 'publicService','interception','evacuation','check','waiting'
];
const routine=new Set(['waiting','check','health','cultivation','arcaneCultivation','soulCultivation',
 'runicCultivation','dimensional','transmutation','covenant','mysticism','godhood']);
const scalar=x=>typeof x==='string'&&x.length<=160||typeof x==='boolean'||Number.isSafeInteger(x);
function pick(source,keys){
 const out={};
 for(const k of keys)if(scalar(source?.[k]))out[k]=source[k];
 return out;
}
export function passageActor(entry){
 const r=entry.result;
 return entry.personalArt?.owner??entry.encounterAction?.actorId??r.npcAction?.actorId??entry.traveller??r.occupation?.actorId??
  r.discovery?.practice?.actorId??r.check?.actorId??r.departure?.actorId??r.social?.dialogue?.speaker??
  r.sponsorship?.actor??r.arena?.actor;
}
function range(s,requestId){
 const h=s?.history;
 if(!h||!Object.hasOwn(h,requestId))return;
 const r=h[requestId]?.result,a=r?.gameplayActivity,b=r?.gameplaySpan;
 if(!r||!!a===!!b)return;
 const steps=a?a.steps:[requestId],end=(a??b).endRevision;
 if(!Array.isArray(steps)||steps[0]!==requestId||new Set(steps).size!==steps.length||
    !uint(r.revision)||!uint(end)||end<r.revision||end>s.revision||
    a&&(!uint(a.elapsed)||a.maxSeconds!==undefined&&(!uint(a.maxSeconds)||a.maxSeconds<a.elapsed)))return;
 // The engine commits the opposing reactions immediately before the
 // initiating exchange, as in the GM turn reconciler.
 const exchange=r.combat?.exchange??r.nativeExchange;
 const start=r.revision-(exchange?(exchange.reactions?.length??1):0);
 const ids=Object.keys(h);
 if(!uint(start)||end-start>=ids.length)return;
 const ordered=new Array(end-start+1);
 for(const id of ids){
  const x=h[id]?.result;
  if(!uint(x?.revision)||x.revision<start||x.revision>end)continue;
  const i=x.revision-start;
  if(ordered[i]!==undefined||x.status!=='committed'||id!==requestId&&(x.gameplayActivity||x.gameplaySpan))return;
  ordered[i]=id;
 }
 if(ordered.includes(undefined))return;
 let previous=start-1;
 for(const id of steps){
  if(typeof id!=='string'||!Object.hasOwn(h,id))return;
  const x=h[id]?.result;
  if(!uint(x?.revision)||x.revision<=previous||x.revision>end||x.npcAction)return;
  previous=x.revision;
 }
 return {start,end,ordered,steps:new Set(steps),a};
}
function count(bucket,r){
 bucket.actions++;
 if(r.success===false)bucket.failed++;
 if(r.sustained)bucket.sessions+=r.sustained.sessions;
}
const bucket=()=>({actions:0,sessions:0,failed:0});
const exact=x=>Number.isSafeInteger(Number(x))?Number(x):String(x);
function milestone(r){
 const o=r.occupation;
 if(o?.qualification)return {qualification:o.qualification};
 if(o?.newSpecialisations?.length)return {specialisation:o.newSpecialisations[0]};
 if(o?.newRecognitions?.length)return {recognition:o.newRecognitions[0]};
 if(o?.technique?.learned)return {technique:o.technique.name};
 if(o?.title)return {title:o.title};
 const mastery=(o??r.discovery?.practice??r.inventory)?.mastery;
 for(const k in mastery){
  const x=mastery[k];
  if(x.after>x.before)return {skill:k,before:x.before,after:x.after};
 }
}
// Evidence IDs point directly into history. Category counts may overlap.
// Sessions count only units explicitly recorded by sustained actions.
export function passageReview(s,viewer,requestId,focus=[]){
 if(typeof viewer!=='string'||!viewer||typeof requestId!=='string'||!Array.isArray(focus))return;
 const span=range(s,requestId);
 if(!span)return;
 const binding=s.history[requestId].passage;
 if(binding&&binding.viewer!==viewer)return;
 const {start,end,ordered,steps,a}=span;
 const people=new Map(),choices=new Map(),money=new Map(),systems={},examples=new Map();
 for(const id of [viewer,...focus.slice(0,9)]){
  if(typeof id==='string'&&id&&!people.has(id))people.set(id,{actorId:id,...bucket(),rows:[]});
  if(people.size===9)break;
 }
 const totals={receipts:ordered.length,...bucket(),playerActions:0,npcActions:0,unattributed:0,
  passageCuts:0,sustainedActions:0,milestones:0,worldEvents:0,machinery:0};
 let elapsed=0;
 for(const id of ordered){
  const entry=s.history[id],r=entry.result,player=steps.has(id);
  if(!a){
   const seconds=r.concurrent?r.concurrent.worldElapsed:r.elapsed;
   if(!uint(seconds)||!uint(elapsed+=seconds))return;
  }
  // The primary wait already contains all later calendar cuts' world
  // notifications and machine cycles. Separate NPC actions remain distinct.
  if(r.waiting&&!player&&!r.npcAction){totals.passageCuts++;continue;}
  if(r.sustained&&!uint(r.sustained.sessions))return;
  const actorId=player?viewer:passageActor(entry),person=people.get(actorId);
  if(player)totals.playerActions++;
  if(r.npcAction)totals.npcActions++;
  if(player&&passageActor(entry)&&passageActor(entry)!==viewer)return;
  if(!actorId)totals.unattributed++;
  if(r.sustained)totals.sustainedActions++;
  count(totals,r);
  if(!uint(totals.sessions))return;
  const action=r.npcAction??entry.encounterAction;
  const intent=action?.intent;
  if(typeof intent==='string'){
   if(!choices.has(intent))choices.set(intent,{intent,...bucket(),requestId:id});
   count(choices.get(intent),r);
  }
  let primary;
  for(const field of fields)if(r[field]){
   primary??=field;
   systems[field]=(systems[field]??0)+1;
  }
  const evidence={requestId:id,revision:r.revision};
  for(const field of ['worldEvents','machinery']){
   const list=r[field];
   if(!list?.length)continue;
   totals[field]+=list.length;
   examples.set(field,{...evidence,system:field,...pick(list.at(-1),['id','status','actor','site','mode','outcome','recipe','units','at'])});
  }
  for(const report of [r.occupation,r.inventory,r.finance]){
   const delta=report?.coinDelta;
   if(!Number.isSafeInteger(delta)||!delta)continue;
   const unit=r.currencyUnit??null;
   if(!money.has(unit))money.set(unit,{unit,credits:0n,debits:0n,requestId:id});
   const account=money.get(unit);
   if(delta>0)account.credits+=BigInt(delta);else account.debits-=BigInt(delta);
  }
  const gain=milestone(r);
  if(gain)totals.milestones++;
  const category=r.success===false?'failure':gain?'milestone':primary;
  const show=category&&!routine.has(category);
  if(!person&&!show)continue;
  const detail=r[primary];
  const row={...evidence,...(actorId?{actorId}:{}),...pick(action,['intent','targetId']),...pick(r,['success']),
   ...(primary?{system:primary}:{}),...pick(detail,['kind','subject','skill','profession','status','outcome',
    'org','other','treaty','npcId','from','to','student','discipline','capability','coinDelta','divineId',
    'trainingDelta','practiceDelta','studyDelta','liturgyGain','alignmentGain','passageSeconds','seconds']),
   ...pick(gain,['qualification','specialisation','recognition','technique','title','skill','before','after']),
   ...pick(r.sustained,['sessions']),...pick(r.social?.dialogue,['purpose']),
   ...(r.discovery?.learned?.length?{learned:r.discovery.learned.length}:{})};
  if(person){
   count(person,r);
   if(person.rows.length===2)person.rows.shift();
   person.rows.push(row);
  }
  if(show)examples.set(category,row);
  if(gain&&r.success===false)examples.set('milestone',row);
 }
 // Retain examples by subject, so busy routines cannot crowd out a death,
 // treaty, failure, or settlement. No unbounded journal is copied into a turn.
 const highlights=[];
 for(const k of ['death','divine','legacy','worldEvents','political','military','failure','milestone','social','machinery',...fields]){
  if(examples.has(k)){highlights.push({category:k,...examples.get(k)});examples.delete(k);}
  if(highlights.length===12)break;
 }
 const economy=Array.from(money.values(),({unit,credits,debits,requestId})=>
  ({unit,credits:exact(credits),debits:exact(debits),net:exact(credits-debits),requestId}));
 const changes=s.history[requestId].passageChanges;
 return {gmOnly:true,requestId,startRevision:start,...(changes?{changedRecords:structuredClone(changes)}:{}),endRevision:end,elapsed:a?.elapsed??elapsed,
  ...(a?{stop:a.stop}:{}),...(a?.maxSeconds!==undefined?{maxSeconds:a.maxSeconds,remaining:a.maxSeconds-a.elapsed}:{}),
  totals,systems,choices:[...choices.values()].sort((x,y)=>y.actions-x.actions).slice(0,12),
  economy:economy.slice(0,8),people:[...people.values()],highlights};
}
