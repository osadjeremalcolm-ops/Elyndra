import assert from 'node:assert/strict';
import {inspectNativeManifestation,nativeProgressionReport,resolve,validate} from './engine.mjs';
import {actionWindows} from './system-windows.mjs';

// Offer the same idea to eight practitioners in their own earned situations.
export const rain=response=>({name:'The Rain That Waits',appearance:'Raindrops hang in the air. Each holds a reflection of a place the bearer misses.',
 principle:'When the bearer exhales, the waiting rain falls towards the reflection.',
 responses:[{id:'fall',name:'A single drop falls',...response}]});

export function tryRain(s,discipline,response,native,principal='player'){
 const design=rain(response),old=JSON.stringify(s);
 const p=inspectNativeManifestation(s,'a',principal,discipline,design);
 assert.equal(JSON.stringify(s),old);
 assert.ok(p.ready,JSON.stringify(p));
 assert.equal(p.nativeTarget,native.targetId);
 assert.equal(p.personalExpression.appearance,design.appearance);
 const common={requestId:'rain-'+s.revision,actorId:'a',campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion};
 const request={...common,intent:p.intent,targetId:p.targetId,inputs:p.inputs};
 const ordinary=resolve(s,{...common,intent:native.intent??'attempt',targetId:native.targetId,...(native.inputs?{inputs:native.inputs}:{})},principal);
 const out=resolve(s,request,principal);
 assert.ok(out.result.success,JSON.stringify(out.result).slice(0,650));validate(out.state);
 const {personalExpression,...result}=out.result;
 assert.deepEqual(result,ordinary.result);
 assert.deepEqual(out.state.actors,ordinary.state.actors);
 assert.equal(out.state.time,ordinary.state.time);
 assert.equal(out.state.revision,ordinary.state.revision);
 assert.match(JSON.stringify(actionWindows(out.result)),/The Rain That Waits/);
 const again=resolve(out.state,request,principal);
 assert.strictEqual(again.state,out.state);assert.deepEqual(again.result,out.result);
 const learned=nativeProgressionReport(out.state,'a',principal).manifestations.find(x=>x.foundation.id===personalExpression.id);
 assert.equal(learned.discipline,discipline);assert.deepEqual(learned.demonstrations,{fall:1});
 assert.deepEqual(learned.responses,design.responses);
 return out;
}
