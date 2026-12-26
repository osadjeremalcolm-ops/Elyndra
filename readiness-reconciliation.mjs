import {personalReservoirs,reserveFields} from './personal-reserves.mjs';
import {reconcileEmbodiedHealth} from './embodied-health.mjs';
import {deceased} from './lifecycle.mjs';

const record=x=>!!x&&typeof x==='object'&&!Array.isArray(x);
const int=x=>Number.isSafeInteger(x)&&x>=0;
const own=(x,k)=>typeof k==='string'&&Object.hasOwn(x,k);
const fields=['id','path','source','context','old','current','percent'];
const valid=x=>record(x)&&Object.keys(x).length===fields.length&&fields.every(k=>Object.hasOwn(x,k));
const awake=(path,m)=>path==='martial'?m.awake:path==='arcane'?m.circle>0:m.proofs?.length>0;

// A private GM judgment about an original allocation, never a rest or a
// replacement for a live action. Every row names an existing formative
// record and a private fact about that person. Retain the net change from
// the old allocation, even where a technique was paid for very recently.
function correct(s,x,seen){
 if(!valid(x)||!own(s.actors,x.id)||!own(s.history,x.source)||!own(s.world.facts,x.context)||
    !int(x.old)||!int(x.current)||!int(x.percent)||x.percent<1||x.percent>100)
  throw Error('invalid opening correction');
 const {id,source,context,path}=x,actor=s.actors[id],w=s.history[source].result.world;
 const key=path==='metabolic'?'transmutation':path;
 if(!own(reserveFields,key)||actor.controller!=='world'||!actor.agency||!actor.living?.health?.hp||
    deceased(s,id)||s.reincarnations?.[id]||actor.possession||actor.combatRecovery?.until>s.time||
    actor.combatHold?.until>s.time||actor.combatCoordinates||!actor.knowledge.includes(context)||
    s.world.facts[context].entityId!=='person-'+id)throw Error('unavailable opening correction');
 const bio=w?.historicalAttainment?.[id]??w?.priorExpertise?.[id];
 const m=s[key==='soul'?'souls':key]?.[id];
 // The older sacred biography used the original consecration enrollment
 // with a populated liturgy. A bare enrollment cannot prove a biography.
 const sacred=key==='mysticism'&&m?.vessel&&m?.manifestation&&w?.registered?.mysticismEnroll?.includes(id);
 if(!m||bio?.openingRecorded||!awake(key,m)||!bio?.systems?.includes(key)&&!sacred||seen.has(id+'|'+path))
  throw Error('missing or duplicate opening history');
 seen.add(id+'|'+path);
 const account=personalReservoirs(s,id)[key];
 const {current,capacity}=path==='metabolic'?account.metabolic:account;
 const field=path==='metabolic'?path:reserveFields[key];
 // Restrict the operation to old generator defaults. Explicitly chosen
 // starting injuries, depleted live acquisitions and bespoke sums stay put.
 const legacy=key==='arcane'?[s.arcaneLaws[m.law].baseCapacity]:
  key==='martial'?[0,10,100]:key==='soul'?[0,20]:[0];
 if(!legacy.includes(x.old)||x.current!==current||x.old>=capacity||!int(capacity))
  throw Error('unrecognised or stale opening balance');
 // A larger balance can also be a deliberate bespoke opening. Only
 // attribute positive change to actual circulation in the legacy ledger.
 if(current>x.old){
  let gained=0;
  if(key==='martial')for(const h of Object.values(s.history)){
   if(h.result.revision>s.history[source].result.revision&&h.encounterAction?.actorId===id)
    gained+=h.result.cultivation?.vitalDelta??0;
  }
  if(gained!==current-x.old)throw Error('unsubstantiated change from opening');
 }
 const opening=Math.floor(capacity*x.percent/100),delta=opening-x.old;
 if(delta<=0||current+delta>capacity)throw Error('correction would erase earned change');
 const target=key==='arcane'?actor:m;
 target[field]+=delta;
 return {id,path,source,context,oldOpening:x.old,opening,capacity,before:current,after:target[field]};
}

export function reconcileReadiness(s,request){
 if(s.embodiedAscension!==true||!record(request)||Object.keys(request).length!==1||!Array.isArray(request.openings)||
    Object.values(s.history).some(h=>h.result.world?.readinessCorrection))throw Error('invalid or repeated readiness correction');
 const seen=new Set(),openings=request.openings.map(x=>correct(s,x,seen));
 const health={},ids=Object.keys(s.actors);
 for(const id of ids){
  const change=reconcileEmbodiedHealth(s,id);
  if(change.maxHpDelta||change.maxStaminaDelta)health[id]=change;
 }
 if(!openings.length&&!Object.keys(health).length)throw Error('no legacy adjustments');
 return {registered:{targets:[],actors:[],facts:[],entities:[]},accounts:[],
  readinessCorrection:{reviewed:ids.length,health,openings}};
}
