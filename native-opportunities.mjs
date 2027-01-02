// Private to an explicit GM request. A memory can suggest an action and a
// passing encounter can bound it. Neither supplies the power to perform it.
import {createHash} from 'node:crypto';
import {isDeepStrictEqual} from 'node:util';
import {nativeProgressionOptions,opportunityTerms} from './engine.mjs';
import {gmAuthorized} from './world-registry.mjs';
import {isNativeTransition} from './cultivation-aids.mjs';
import {fitNativePractice,isNativePreparation} from './native-development.mjs';

const owners={martial:'martial',arcane:'arcane',soul:'souls',runic:'runic',dimensional:'dimensional',
 transmutation:'transmutation',covenant:'covenant',mysticism:'mysticism',godhood:'divineFirmaments'};
const id=k=>typeof k==='string'&&/^[a-zA-Z0-9_-]{1,80}$/.test(k)&&!['__proto__','prototype','constructor'].includes(k);
const own=(x,k)=>x!=null&&Object.hasOwn(x,k);
const digest=x=>createHash('sha256').update(JSON.stringify(x)).digest('hex').slice(0,32);
const unavailable=()=>({ready:false,reason:'no-local-opportunity'});

// Besides ordinary preparation and native transitions, an insight can
// suggest one component or application the person can already attempt.
// Do not duplicate an existing window, personal application ID, mentorship,
// external response, paid aid, service, rite permission or proof of consent.
const steps={
 martial:['open-pathway','open-gate','form-chamber','prove-technique'],
 arcane:['ignite','open-structure','weave-spell','prove-spell','integrate-circuit'],
 soul:['open-structure'],runic:['draft-pattern','imprint-pattern'],
 dimensional:['open-position','harmonize-resonance','align-lattice-pair'],
 transmutation:['open-position','align-genesis-pair'],
 covenant:['open-position','align-nexus-pair'],
 godhood:['open-position','open-constellation']
};
function relevant(s,x,system){
 if(x.intent!=='cultivate-'+system||!['registered','contextual'].includes(x.source)||
    x.cultivationAid||x.trainingMentorship)return false;
 if(x.source==='registered'&&Object.keys(s.targets[x.targetId]).some(k=>!['location','progress',system].includes(k)))return false;
 return isNativePreparation(system,x.kind)||isNativeTransition(system,x.kind)||steps[system]?.includes(x.kind);
}

// Only private readings can generate these commands. Reusing a named
// source never converts it to a successful lesson or shares its contents.
// The GM selects the thing attempted before rolling and supplies the lived
// significance in the ordinary account, with its own witnesses.
export function nativeOpportunity(s,viewer,request){
 if(!gmAuthorized(s,'gm')||!id(viewer)||!own(s.actors,viewer)||s.actors[viewer].agency||
    !request||typeof request!=='object'||Array.isArray(request)||
    Object.keys(request).some(k=>!['system','actorId','source','event','seconds','targetId','requestId'].includes(k)))
  throw Error('invalid native opportunity');
 const {actorId=viewer,system,event,seconds,targetId,requestId}=request;
 if(!id(system)||!own(owners,system)||![actorId,request.source,event,targetId,requestId].every(k=>k===undefined||id(k))||
    !request.source&&!event||requestId&&!targetId||seconds!==undefined&&(!Number.isSafeInteger(seconds)||seconds<1||!Number.isSafeInteger(s.time+seconds)))
  throw Error('invalid native opportunity');
 const actor=s.actors[actorId],practitioner=s[owners[system]]?.[actorId];
 if(!practitioner||!actor?.living?.health.hp||actor.location!==s.actors[viewer].location||
    actorId!==viewer&&(!actor.agency||actor.controller!=='world'))return unavailable();
 const law=event&&s.worldEventLaws?.[event],window=event&&s.worldEvents?.[event];
 const source=request.source??law?.fact,known=k=>own(s.world.facts,k)&&actor.knowledge.includes(k);
 if(!known(source)||event&&(!law||law.location!==actor.location||!known(law.fact)||
     window?.status!=='open'||window.openedAt>s.time||window.closesAt<=s.time))return unavailable();
 const available=Math.min(seconds??Infinity,event?window.closesAt-s.time:Infinity);
 const principal=actor.agency?'gm':actor.controller;
 const origin={actorId,system,source,expectedRevision:s.revision,...(event?{event}:{}),...(Number.isFinite(available)?{available}:{})};
 // One window per lived source and specific exercise, independent of
 // request spelling, selected duration or later RNG.
 const keyFor=x=>digest([actorId,system,source,event,window?.openedAt,x.kind,x.subject,x.site,x.step,x.stage,x.positions,x.pathways]);
 const offered=key=>own(s.targets,'occasion-'+key)||own(s.history,'offer-'+key);
 if(!targetId){
  const options=nativeProgressionOptions(s,actorId,principal).filter(x=>relevant(s,x,system));
  const offers=options.filter(x=>(x.seconds<=available||isNativePreparation(system,x.kind))&&!offered(keyFor(x)));
  return {...origin,ready:false,options:offers.map(x=>({...x,...(x.seconds>available?{needsFit:true}:{})}))};
 }
 const {original,terms}=opportunityTerms(s,actorId,principal,system,targetId)??{};
 if(!original||!terms||!relevant(s,original,system))return unavailable();
 const key=keyFor(original),name='occasion-'+key,registration='offer-'+key;
 if(offered(key))return {...origin,ready:false,reason:'already-offered'};
 if(requestId&&(own(s.history,requestId)||requestId===registration))throw Error('native opportunity request collision');
 const short=original.seconds>available;
 if(short&&!isNativePreparation(system,original.kind))return {...origin,ready:false,reason:'insufficient-time'};
 const part=short?fitNativePractice(system,terms,original.seconds,available):terms;
 if(!part)return {...origin,ready:false,reason:'insufficient-time'};
 const duration=short?part.seconds:original.seconds;
 if(!Number.isSafeInteger(s.time+duration)||duration<1)return unavailable();
 const target={location:actor.location,progress:0,[system]:part,
  opportunity:{actorId,...(event?{event}:{}),intent:original.intent,knowledge:source,opensAt:s.time,
   closesAt:s.time+duration,uses:1,motive:'growth',priority:25}};
 const draft={...s,targets:{...s.targets,[name]:target}};
 const quote=nativeProgressionOptions(draft,actorId,principal).find(o=>o.targetId===name&&o.intent===original.intent);
 // Reprice against the actual local action. A complete proof must preserve
 // both the cost of its native target and its original duration.
 if(!quote||quote.seconds!==duration||short&&!quote.preparation||!short&&
    ['manaCost','deuCost','expenditure','preparation'].some(k=>!isDeepStrictEqual(original[k],quote[k])))return unavailable();
 if(!requestId)return {...origin,ready:true,quote};
 const commands=[{principal:'gm',intent:'gm-register',requestId:registration,inputs:{targets:{[name]:target}}}];
 // Leave uptake of an NPC's personal opportunity with their own scheduler.
 if(!actor.agency)commands.push({actorId,principal,requestId,targetId:name,intent:quote.intent});
 return {...origin,ready:true,quote,...(actor.agency?{independent:true}:{}),commands};
}
