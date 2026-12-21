import assert from 'node:assert/strict';
import {inspectLocalActions,inspectNativeManifestation,nativeProgressionReport,resolve,validate} from './engine.mjs';
import {ordinaryHuman} from './living-actor.mjs';
import {compactScene,runGmBatch,reconcileGmBatch} from './gm-turn.mjs';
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

// Each discipline starts from its own proven native release. This bearer
// masters one application before the rain itself reaches maturity.
function tryGrowth(s,art,principal){
 const foundation=art.foundation.id,location=s.actors.a.location;
 const task=(description,binding,context={})=>({location,progress:0,context:{actorId:'a',description,dc:1,cost:0,seconds:2,
  uses:1,requiresKnowledge:['fact-rain'],successFacts:[],...context,manifestation:{foundation,proven:['fall'],...binding}}});
 const cost=s.actors.a.mana>0?1:0,charged=s.actors.a.living.health.stamina>=3;
 const request=(targetId,inputs)=>({requestId:'growth-'+s.revision,campaignId:s.campaignId,rulesVersion:s.rulesVersion,
  expectedRevision:s.revision,actorId:'a',intent:'attempt',targetId,...(inputs?{inputs}:{})});
 const registration=resolve(s,{requestId:'rain-study-'+s.revision,campaignId:s.campaignId,rulesVersion:s.rulesVersion,
  expectedRevision:s.revision,intent:'gm-register',inputs:{
   facts:{'fact-rain-sky':{entityId:'rain',kind:'fact',discovery:'resolved',text:'Every reflection shares a single sky.'}},
   targets:{
    rainPartial:task('Suspend one droplet',{growth:{stage:'partial'}}),
    rainPractice:task('Separate two drops on the same leaf',{growth:{master:'fall',uses:2}}),
    rainMaster:task('Land a drop on a moving needle',{growth:{master:'fall',uses:1}},{cost}),
    rainDevelop:task('Hold the rain over a garden',{stage:'partial',growth:{stage:'developing'}}),
    rainMature:task('Let each drop carry a different reflection',{stage:'developing',mastered:['fall'],growth:{stage:'mature'}}),
    findSky:task('Read the sky in every drop',{stage:'mature',mastered:['fall'],
     ...(charged?{stamina:3,ease:{mastered:['fall'],stamina:2}}:{})},{successFacts:['fact-rain-sky']}),
    rainTrue:task('Reveal the sky beneath the rain',{proven:['sky'],stage:'mature',growth:{stage:'true'}},
     {requiresKnowledge:['fact-rain-sky']})
   }
  }},s.world.gm);
 assert.equal(registration.result.status,'committed',JSON.stringify(registration.result).slice(0,250));s=registration.state;
 const record=()=>nativeProgressionReport(s,'a',principal).manifestations.find(x=>x.foundation.id===foundation);
 const blocked=k=>{
  const out=resolve(s,request(k),principal);
  assert.equal(out.result.status,'rejected',k);assert.strictEqual(out.state,s);
 };
 const attempt=(k,inputs)=>{
  const q=request(k,inputs),out=resolve(s,q,principal);
  assert.ok(out.result.success,k+' '+JSON.stringify(out.result).slice(0,220));
  assert.equal(out.state.time,s.time+2);assert.equal(out.state.revision,s.revision+1);
  s=out.state;return {q,result:out.result};
 };
 const discover=(k,stage)=>{
  const done=attempt(k);
  assert.equal(done.result.manifestationGrowth.stage,stage);assert.equal(record().maturity,stage);
  return done;
 };
 const sky=()=>inspectNativeManifestation(s,'a',principal,art.discipline,{from:art.foundation,
  develop:{id:'sky',name:'One sky',when:{stage:'mature',mastered:['fall']},invoke:'findSky'}});
 const before=JSON.stringify(s),choices=inspectLocalActions(s,'a',principal).options.map(x=>x.targetId);
 assert.ok(choices.includes('rainMaster'));assert.ok(!choices.includes('rainTrue'));assert.equal(JSON.stringify(s),before);
 assert.equal(record().maturity,undefined);assert.deepEqual(record().mastered??[],[]);
 blocked('rainPractice');blocked('rainDevelop');blocked('findSky');
 discover('rainPartial','partial');
 const mana=s.actors.a.mana,master=attempt('rainMaster').result.manifestationGrowth;
 assert.equal(master.master,'fall');assert.equal(master.application,art.responses[0].name);
 assert.equal(s.actors.a.mana,mana-cost);assert.deepEqual(record().mastered,['fall']);assert.equal(record().maturity,'partial');
 discover('rainDevelop','developing');assert.equal(sky().ready,false);
 if(art.discipline==='martial'){
  // Use an actual current character for the gameplay gateway. A newly
  // unlocked application is a choice, never an automatic next order.
  const batch={campaignId:s.campaignId,actorId:'a',expectedRevision:s.revision,steps:[
   {principal,action:request('rainMature'),options:{worldTurns:0}},
   {principal,action:{...request('findSky'),requestId:'later-trial'},options:{worldTurns:0}}
  ]};
  const out=runGmBatch(s,batch);
  assert.equal(out.result.stop,'interruption',JSON.stringify(out.result).slice(0,250));
  assert.equal(out.state.revision,s.revision+1);assert.equal(out.state.targets.findSky.context.uses,1);
  assert.deepEqual(reconcileGmBatch(out.state,batch,'gm').steps,out.result.steps);
  const guide=compactScene(out.state,'a',{scene:'combat'}).manifestationGuide.repertoire.find(x=>x.from.id===foundation);
  assert.equal(guide.maturity,'mature');assert.equal(guide.techniques.find(x=>x.response==='fall').mastered,true);
 }
 discover('rainMature','mature');blocked('rainTrue');
 const p=sky(),stamina=s.actors.a.living.health.stamina;
 assert.ok(p.ready,JSON.stringify(p));assert.ok(!s.actors.a.knowledge.includes('fact-rain-sky'));
 const worked=attempt(p.targetId,p.inputs).result;
 if(charged){
  assert.equal(worked.manifestationAccess.savedStamina,2);assert.equal(s.actors.a.living.health.stamina,stamina-1);
 }
 assert.ok(s.actors.a.knowledge.includes('fact-rain-sky'));assert.equal(record().maturity,'mature');
 const {q,result}=discover('rainTrue','true');
 s=JSON.parse(JSON.stringify(s));validate(s);
 const replay=resolve(s,q,principal);assert.strictEqual(replay.state,s);assert.deepEqual(replay.result,result);
 const final=record();
 assert.equal(final.maturity,'true');assert.equal(final.discipline,art.discipline);
 assert.deepEqual(final.mastered,['fall']);assert.deepEqual(final.demonstrations,{fall:1,sky:1});
 assert.equal(final.responses.length,2);
}

// Take a separate branch off each actual release. The successor has no
// discipline of their own. No native power or live pact should change hands.
function tryTransfer(s,art,principal){
 const location=s.actors.a.location,gm=s.world.gm;
 const heir={controller:'world',location,mana:0,attribute:40,proficiency:2,knowledge:['fact-rain'],
  living:ordinaryHuman('Apprentice'),agency:{personality:{ambition:60,diligence:70,caution:40,compassion:50,sociability:50},
   relationships:{},goals:[{id:'gather',targetId:'catchRain',intent:'attempt',motive:'duty',priority:100,repeat:false,done:false}],
   memory:[],consents:[],shareable:[],carePolicy:'open',routine:{interval:1,nextAt:0}}};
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
   acceptRain:task('heir',{kind:'accept',offer:'offerRain'}),
   callRain:task('a',{kind:'summon',to:'drop',foundation:art.foundation.id,proven:['fall'],
    body:{name:'A Drop of Rain',attribute:20,proficiency:2,mana:0,personality:heir.agency.personality,interval:1,goals:[]}}),
   hideRain:task('a',{kind:'dismiss',offer:'callRain'}),showRain:task('a',{kind:'recall',offer:'callRain'}),
   formRain:task('a',{kind:'embody',to:'heir',foundation:art.foundation.id,proven:['fall']}),
   takeForm:task('heir',{kind:'accept',offer:'formRain'}),
   muteRain:task('a',{kind:'suppress',offer:'formRain'}),
   freeRain:task('a',{kind:'liberate',offer:'formRain'}),
   renewRain:task('a',{kind:'restore',offer:'formRain'}),
   catchRain:{location,progress:0,context:{actorId:'heir',description:'Catch the waiting rain',dc:1,cost:5,seconds:2,
    requiresKnowledge:['fact-rain'],successFacts:[],uses:1,manifestation:{foundation:art.foundation.id,grant:'formRain',proven:['fall'],supplyMana:true}}}
  }
 }});
 step(gm,'gm-reveal',{inputs:{actorId:'a',facts:['fact-rain']}});
 const opening=s;
 tryGrowth(opening,art,principal);
 step(principal,'attempt',{actorId:'a',targetId:'callRain'});
 const projected=()=>nativeProgressionReport(s,'drop',gm).manifestations.find(x=>x.name===art.name);
 assert.equal(projected().discipline,art.discipline);assert.equal(projected().summoned,true);
 step(principal,'attempt',{actorId:'a',targetId:'hideRain'});
 assert.equal(projected().dismissed,true);assert.notEqual(s.actors.drop.location,location);
 step(principal,'attempt',{actorId:'a',targetId:'showRain'});
 assert.ok(!projected().dismissed);assert.equal(s.actors.drop.location,location);validate(s);
 s=opening;
 step(principal,'attempt',{actorId:'a',targetId:'formRain'});
 step(gm,'attempt',{actorId:'heir',targetId:'takeForm'});
 const linked=s,voice=()=>nativeProgressionReport(s,'heir',gm).manifestations.find(x=>x.name===art.name);
 assert.ok(voice().bound);
 const routine=()=>resolve(s,{requestId:'find-rain-'+s.revision,campaignId:s.campaignId,rulesVersion:s.rulesVersion,
  expectedRevision:s.revision,actorId:'heir',targetId:'heir',intent:'npc-turn'},'world');
 // Acceptance occupies the NPC's real routine slot. During suppression
 // the goal is unavailable, then usable as soon as the form returns.
 step(principal,'attempt',{actorId:'a',targetId:'muteRain'});
 const quiet=s;
 assert.ok(voice().suppressed);assert.notEqual(routine().result.npcAction?.targetId,'catchRain');
 step(principal,'attempt',{actorId:'a',targetId:'renewRain'});
 const use=routine();
 assert.equal(use.result.npcAction?.targetId,'catchRain',JSON.stringify(use.result).slice(0,260));
 assert.equal(use.result.manifestationAccess.suppliedMana,5);assert.equal(use.state.actors.heir.mana,0);validate(use.state);
 s=quiet;
 step(principal,'attempt',{actorId:'a',targetId:'freeRain'});
 assert.ok(voice().independent);assert.ok(!voice().suppressed);
 assert.equal(routine().result.npcAction?.targetId,'catchRain');
 assert.deepEqual(s.actors.heir.agency,linked.actors.heir.agency);validate(s);
 s=opening;
 step(principal,'attempt',{actorId:'a',targetId:'offerRain'});
 step(gm,'attempt',{actorId:'heir',targetId:'acceptRain'});validate(s);
 const inherited=nativeProgressionReport(s,'heir',gm).manifestations.find(x=>x.name===art.name);
 assert.equal(inherited?.discipline,art.discipline);assert.equal(inherited.appearance,art.appearance);
 assert.deepEqual(inherited.legacy,[{id:'fall',name:'A single drop falls'}]);
 assert.deepEqual(inherited.responses,[]);assert.deepEqual(inherited.demonstrations,{});
}
