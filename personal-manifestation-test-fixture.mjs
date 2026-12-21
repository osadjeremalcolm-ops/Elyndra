import assert from 'node:assert/strict';
import {inspectNativeManifestation,nativeProgressionReport,resolve,validate} from './engine.mjs';
import {ordinaryHuman} from './living-actor.mjs';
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
 tryTransfer(out.state,learned,principal);
 return out;
}

// Take a separate branch off each actual release. The successor has no
// discipline of their own. No native power or live pact should change hands.
function tryTransfer(s,art,principal){
 const location=s.actors.a.location,gm=s.world.gm;
 const heir={controller:'world',location,mana:0,attribute:40,proficiency:2,knowledge:['fact-rain'],
  living:ordinaryHuman('Apprentice'),agency:{personality:{ambition:60,diligence:70,caution:40,compassion:50,sociability:50},
   relationships:{},goals:[],memory:[],consents:[],shareable:[],carePolicy:'open',routine:{interval:60,nextAt:0}}};
 const task=(actorId,manifestationLink)=>({location,progress:0,context:{actorId,description:'Pass on the rain',dc:1,cost:0,
  seconds:1,uses:1,requiresKnowledge:['fact-rain'],successFacts:[],manifestationLink}});
 const step=(who,intent,params)=>{
  const out=resolve(s,{requestId:'gift-'+s.revision,expectedRevision:s.revision,campaignId:s.campaignId,rulesVersion:s.rulesVersion,intent,...params},who);
  assert.equal(out.result.status,'committed',JSON.stringify(out.result).slice(0,300));s=out.state;
 };
 step(gm,'gm-register',{inputs:{
  entities:{rain:{kind:'custom',name:art.name,summary:art.principle,links:[]}},
  facts:{'fact-rain':{entityId:'rain',kind:'fact',discovery:'narrative',text:'The rain can be passed on.'}},
  actors:{heir},targets:{
   offerRain:task('a',{kind:'pass',to:'heir',foundation:art.foundation.id,proven:['fall']}),
   acceptRain:task('heir',{kind:'accept',offer:'offerRain'})
  }
 }});
 step(gm,'gm-reveal',{inputs:{actorId:'a',facts:['fact-rain']}});
 step(principal,'attempt',{actorId:'a',targetId:'offerRain'});
 step(gm,'attempt',{actorId:'heir',targetId:'acceptRain'});validate(s);
 const inherited=nativeProgressionReport(s,'heir',gm).manifestations.find(x=>x.name===art.name);
 assert.equal(inherited?.discipline,art.discipline);assert.equal(inherited.appearance,art.appearance);
 assert.deepEqual(inherited.legacy,[{id:'fall',name:'A single drop falls'}]);
 assert.deepEqual(inherited.responses,[]);assert.deepEqual(inherited.demonstrations,{});
}
