import {manifestationForms} from './personal-manifestations.mjs';
import assert from 'node:assert/strict';
import {inspectLocalActions,inspectNativeManifestation,inspectOriginalManuscript,nativeProgressionReport,resolve,validate} from './engine.mjs';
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
 const groups=nativeProgressionReport(out.state,'a',principal).manifestations;
 assert.equal(groups.filter(x=>x.discipline===discipline).length,1);
 const learned=manifestationForms(groups).find(x=>x.foundation.id===personalExpression.id);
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
 const record=()=>manifestationForms(nativeProgressionReport(s,'a',principal).manifestations).find(x=>x.foundation.id===foundation);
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
  const guide=manifestationForms(compactScene(out.state,'a',{scene:'combat'}).manifestationGuide.repertoire).find(x=>x.from.id===foundation);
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
 tryFusion(s,final,task,principal);
 tryForms(s,final,task,principal);
}

// A maintained sky can enable several independent uses. A glimpse of
// the reflected horizon needs the rain, but spends none of its drops.
function tryForms(s,art,task,principal){
 const common=()=>({campaignId:s.campaignId,rulesVersion:s.rulesVersion,expectedRevision:s.revision,requestId:'sky-'+s.revision});
 const sustain=(id,name)=>task(name,{stage:'true',mastered:['fall'],sustain:{slot:'sky',forms:[{id,name}],seconds:30,uses:3}},
  {requiresKnowledge:['fact-rain-sky']});
 const rain={slot:'sky',form:'rain'},water={slot:'well',form:'water'};
 const setup=resolve(s,{...common(),intent:'gm-register',inputs:{targets:{
  hangRain:sustain('rain','Hanging rain'),freezeRain:sustain('frost','Frozen rain'),
  seeHorizon:task('Study a horizon reflected in the rain',{proven:['sky']}),
  castPair:task('Drop twin beads',{draw:[{...rain,units:2}]}),
  castLast:task('Drop a lone bead',{draw:[rain]}),
  openWell:task('Open the well',{sustain:{slot:'well',forms:[{id:'water',name:'Moon well'}],uses:2,refillable:true,seconds:60}}),
  emptyWell:task('Drain the well',{draw:[{...water,units:2}]}),
  catchDrops:task('Catch two drops in the well',{draw:[{...rain,units:2}],refill:water}),
  drinkWater:task('Drink from the well',{draw:[water]}),
  clearSky:task('Clear the sky',{release:'sky'}),
  countClouds:task('Watch the clouds drift past',{proven:['sky']},{seconds:30})
 }}},s.world.gm);
 assert.equal(setup.result.status,'committed',JSON.stringify(setup.result).slice(0,250));s=setup.state;
 const active=()=>manifestationForms(nativeProgressionReport(s,'a',principal).manifestations).find(x=>x.foundation.id===art.foundation.id).activeForms??[];
 const glimpse=()=>inspectNativeManifestation(s,'a',principal,art.discipline,{from:art.foundation,
  develop:{id:'glimpse',name:'Find the horizon',when:{active:[rain]},invoke:'seeHorizon'}});
 const request=(targetId,inputs)=>({...common(),actorId:'a',intent:'attempt',targetId,...(inputs?{inputs}:{})});
 const blocked=k=>{
  const out=resolve(s,request(k),principal);assert.equal(out.result.status,'rejected',k);assert.strictEqual(out.state,s);
 };
 const use=(k,inputs)=>{
  const {state,result}=resolve(s,request(k,inputs),principal);
  assert.ok(result.success,k+' '+JSON.stringify(result).slice(0,200));s=state;return result;
 };
 blocked('castPair');assert.equal(glimpse().ready,false);
 if(art.discipline==='martial'){
  const batch={campaignId:s.campaignId,actorId:'a',expectedRevision:s.revision,steps:[
   {principal,action:request('hangRain'),options:{worldTurns:0}},
   {principal,action:{...request('castPair'),requestId:'after-the-rain'},options:{worldTurns:0}}
  ]};
  const turn=runGmBatch(s,batch);
  assert.equal(turn.result.stop,'interruption');assert.equal(turn.state.targets.castPair.context.uses,1);
  const guide=manifestationForms(compactScene(turn.state,'a',{scene:'combat'}).manifestationGuide.repertoire).find(x=>x.from.id===art.foundation.id);
  assert.equal(guide.activeForms[0].name,'Hanging rain');assert.equal(guide.activeForms[0].remaining,3);
  assert.deepEqual(reconcileGmBatch(turn.state,batch,'gm').steps,turn.result.steps);
 }
 const raised=use('hangRain').manifestationForm,opening=s;
 assert.equal(raised.kind,'sustain');assert.equal(raised.active.until,s.time+30);
 assert.equal(raised.active.remaining,3);assert.equal(active()[0].form,'rain');
 const p=glimpse();assert.ok(p.ready,JSON.stringify(p));
 assert.equal(use(p.targetId,p.inputs).personalExpression.response,'glimpse');
 assert.equal(active()[0].remaining,3);
 const pair=request('castPair'),result=use('castPair'),draw=result.manifestationForm;
 assert.equal(draw.kind,'draw');assert.equal(draw.drawn[0].spent,2);assert.equal(draw.drawn[0].remaining,1);
 const rows=actionWindows(result).windows.flatMap(x=>x.rows);
 assert.equal(rows.find(x=>x.label==='Drawn from').value,'Hanging rain');
 assert.equal(rows.find(x=>x.label==='Uses remaining').value,1);
 s=JSON.parse(JSON.stringify(s));validate(s);
 const replay=resolve(s,pair,principal);assert.strictEqual(replay.state,s);assert.deepEqual(replay.result,result);
 assert.equal(active()[0].remaining,1);assert.equal(active()[0].until,raised.active.until);
 assert.equal(use('castLast').manifestationForm.drawn[0].spent,1);assert.deepEqual(active(),[]);validate(s);
 s=opening;
 const until=use('openWell').manifestationForm.active.until;
 blocked('catchDrops');use('emptyWell');blocked('drinkWater');
 const before=s.time,catching=request('catchDrops'),caught=use('catchDrops');
 assert.equal(s.time,before+2);assert.equal(s.revision,catching.expectedRevision+1);
 assert.deepEqual(caught.manifestationForm.refilled,{name:'Moon well',added:2,remaining:2,until});
 s=JSON.parse(JSON.stringify(s));validate(s);
 const again=resolve(s,catching,principal);assert.strictEqual(again.state,s);assert.deepEqual(again.result,caught);
 assert.equal(active().find(x=>x.slot==='sky').remaining,1);blocked('castPair');
 assert.equal(use('drinkWater').manifestationForm.drawn[0].remaining,1);validate(s);
 s=opening;
 assert.equal(use('freezeRain').manifestationForm.replaced,'Hanging rain');assert.equal(active()[0].form,'frost');
 blocked('castLast');assert.equal(glimpse().ready,false);
 assert.equal(use('clearSky').manifestationForm.kind,'release');assert.deepEqual(active(),[]);validate(s);
 s=opening;use('countClouds');assert.equal(s.time,raised.active.until);
 assert.deepEqual(active(),[]);blocked('castPair');assert.equal(glimpse().ready,false);validate(s);
}

// The same earned form can become a second art or be surrendered. The
// bearer hears a bell and sees its reflection in one simultaneous release.
function tryFusion(s,art,task,principal){
 const foundation=art.foundation.id,combine=['listenRain','readRain'],cost=s.actors.a.mana>=2?1:0;
 const stamina=s.actors.a.living.health.stamina>=2?1:0;
 const part=(name,id,fact,seconds)=>task(name,{fusion:true,proven:[id],...(stamina?{stamina}:{})},
  {seconds,cost,requiresKnowledge:['fact-belfry'],successFacts:[fact]});
 const common=()=>({campaignId:s.campaignId,rulesVersion:s.rulesVersion,expectedRevision:s.revision,requestId:'storm-'+s.revision});
 const fact=text=>({entityId:'rain',kind:'fact',discovery:'resolved',text});
 const setup=resolve(s,{...common(),intent:'gm-register',inputs:{
  facts:{'fact-belfry':{...fact('The belfry lies beneath the lake.'),discovery:'narrative'},
   'fact-tone':fact('The bell is ringing underwater.'),'fact-window':fact('The western window is open.')},
  targets:{listenRain:part('Hear the bell through the rain','fall','fact-tone',2),
   readRain:part('See the tower reflected in the sky','sky','fact-window',5),
   oldRain:task('Hold a single drop',{stage:'true'})}
 }},s.world.gm);
 assert.equal(setup.result.status,'committed',JSON.stringify(setup.result).slice(0,250));s=setup.state;
 const design=surrender=>({name:'The Drowned Belfry',principle:'Each sound in the rain draws a picture of its source.',
  origins:[{foundation,proven:['fall','sky'],stage:'true',mastered:['fall'],...(surrender?{surrender}:{})}],
  responses:[{id:'storm',name:'The lake tolls',combine}]});
 const inspect=d=>inspectNativeManifestation(s,'a',principal,art.discipline,d);
 assert.equal(inspect(design(true)).ready,false);
 const reveal=resolve(s,{...common(),intent:'gm-reveal',inputs:{actorId:'a',facts:['fact-belfry']}},s.world.gm);
 assert.equal(reveal.result.status,'committed');s=reveal.state;
 const request=(targetId,inputs)=>({...common(),actorId:'a',intent:'attempt',targetId,...(inputs?{inputs}:{})});
 for(const k of combine)assert.equal(resolve(s,request(k),principal).result.status,'rejected');
 for(const surrender of [false,true]){
  const p=inspect(design(surrender)),origins=[{foundation,name:art.name,applications:art.responses.map(x=>x.name),surrender}];
  assert.ok(p.ready,JSON.stringify(p));assert.deepEqual(p.personalExpression.origins,origins);
  const q=request(p.targetId,p.inputs),{state:n,result}=resolve(s,q,principal);
  assert.ok(result.success,JSON.stringify(result).slice(0,250));assert.deepEqual(result.personalExpression.origins,origins);
  assert.deepEqual(result.fusion.parts.map(x=>x.targetId),combine);
  const rows=actionWindows(result).windows.flatMap(x=>x.rows);
  assert.ok(rows.some(x=>x.label===(surrender?'Surrendered':'Retained at evolution')&&x.value.includes(art.name)));
  assert.ok(rows.some(x=>x.label==='Combined working'&&x.value.includes('tower')));
  if(art.discipline==='martial'){
   const batch={campaignId:s.campaignId,actorId:'a',expectedRevision:s.revision,steps:[
    {principal,action:q,options:{worldTurns:0}},
    {principal,action:{...request('oldRain'),requestId:'after-evolution'},options:{worldTurns:0}}
   ]};
   const turns=runGmBatch(s,batch);
   assert.equal(turns.result.stop,'interruption',JSON.stringify(turns.result).slice(0,320));
   assert.equal(turns.state.revision,s.revision+1);assert.equal(turns.state.targets.oldRain.context.uses,1);
   assert.deepEqual(reconcileGmBatch(turns.state,batch,'gm').steps,turns.result.steps);
   const repertoire=manifestationForms(compactScene(turns.state,'a',{scene:'combat'}).manifestationGuide.repertoire);
   assert.deepEqual(repertoire.find(x=>x.from.id===result.personalExpression.id).origins,origins);
   assert.equal(repertoire.some(x=>x.from.id===foundation),!surrender);
  }
  assert.equal(n.time,s.time+5);assert.equal(n.revision,s.revision+1);assert.equal(n.actors.a.mana,s.actors.a.mana-2*cost);
  if(stamina)assert.equal(n.actors.a.living.health.stamina,s.actors.a.living.health.stamina-2);
  for(const k of combine){assert.equal(n.targets[k].context.uses,0);assert.equal(n.targets[k].progress,1);}
  for(const k of ['fact-tone','fact-window'])assert.ok(n.actors.a.knowledge.includes(k)&&!s.actors.a.knowledge.includes(k));
  const saved=JSON.parse(JSON.stringify(n));validate(saved);
  const arts=manifestationForms(nativeProgressionReport(saved,'a',principal).manifestations);
  const child=arts.find(x=>x.foundation.id===result.personalExpression.id);
  assert.deepEqual(child.origins,origins);assert.deepEqual(child.demonstrations,{storm:1});
  assert.equal(arts.find(x=>x.foundation.id===foundation).retiredBy,surrender?child.foundation.id:undefined);
  assert.equal(inspectLocalActions(saved,'a',principal).options.some(x=>x.targetId==='oldRain'),!surrender);
  const old=resolve(saved,{...request('oldRain'),requestId:'old-rain-'+saved.revision,expectedRevision:saved.revision},principal);
  if(surrender){assert.equal(old.result.status,'rejected');assert.strictEqual(old.state,saved);}
  else assert.ok(old.result.success);
  const replay=resolve(saved,q,principal);assert.strictEqual(replay.state,saved);assert.deepEqual(replay.result,result);
  if(!surrender)continue;
  const binding={foundation:child.foundation.id,proven:['storm'],fusion:true};
  const again=resolve(saved,{...common(),requestId:'another-bell',expectedRevision:saved.revision,intent:'gm-register',
   inputs:{targets:{hearChime:task('Hear the second bell',binding),seeChime:task('Find its reflection',binding)}}},s.world.gm);
  assert.equal(again.result.status,'committed');
  const after=again.state,call=parts=>inspectNativeManifestation(after,'a',principal,art.discipline,{from:child.foundation,response:'storm',parts});
  assert.equal(call(['hearChime','hearChime']).ready,false);assert.equal(call(['hearChime','listenRain']).ready,false);
  const repeat=call(['hearChime','seeChime']);assert.ok(repeat.ready,JSON.stringify(repeat));
  const done=resolve(after,{...request(repeat.targetId,repeat.inputs),requestId:'repeat-bell',expectedRevision:after.revision},principal);
  assert.ok(done.result.success);assert.equal(done.result.personalExpression.origins,undefined);
  validate(JSON.parse(JSON.stringify(done.state)));
  const updated=manifestationForms(nativeProgressionReport(done.state,'a',principal).manifestations);
  assert.equal(updated.find(x=>x.foundation.id===foundation).retiredBy,child.foundation.id);
  assert.deepEqual(updated.find(x=>x.foundation.id===child.foundation.id).demonstrations,{storm:2});
 }
}

// A second singer can end the duet. The bearer keeps what they learned
// together and can still play their solo part.
function trySupport(s,art,principal,link){
 const gm=s.world.gm,foundation=art.foundation.id,support='inviteSinger',cost=s.actors.a.mana?1:0;
 const request=()=>({campaignId:s.campaignId,rulesVersion:s.rulesVersion,expectedRevision:s.revision,requestId:'duet-'+s.revision});
 const work=(description,terms,mana=0)=>({location:s.actors.a.location,progress:0,context:{actorId:'a',description,
  dc:1,cost:mana,seconds:2,uses:1,requiresKnowledge:['fact-rain'],successFacts:[],manifestation:{foundation,proven:['fall'],...terms}}});
 const sustain=(slot,name)=>({slot,forms:[{id:'song',name}],uses:2});
 const setup=resolve(s,{...request(),intent:'gm-register',inputs:{targets:{
  inviteSinger:link('a',{kind:'embody',to:'heir',foundation,proven:['fall'],voluntary:true}),
  joinSong:link('heir',{kind:'accept',offer:support}),leaveSong:link('heir',{kind:'release',offer:support}),
  learnSong:work('Cut a falling note short',{support,growth:{master:'fall'}},cost),
  holdDuet:work('Sing together',{support,sustain:sustain('duet','Two voices')}),
  holdSolo:work('Hum the first note',{sustain:sustain('solo','One voice')}),
  harmonise:work('Find a second harmony',{support}),
  spendDuet:work('Release both voices',{draw:[{slot:'duet',form:'song'}]}),
  spendSolo:work('Release a single voice',{draw:[{slot:'solo',form:'song'}]})
 }}},gm);
 assert.equal(setup.result.status,'committed',JSON.stringify(setup.result).slice(0,250));s=setup.state;
 const action=(targetId,actorId)=>({...request(),intent:'attempt',actorId,targetId});
 const use=(k,actor='a',who=principal)=>{
  const q=action(k,actor),out=resolve(s,q,who);
  assert.ok(out.result.success,k+' '+JSON.stringify(out.result).slice(0,200));s=out.state;
  return {q,result:out.result};
 };
 const blocked=(k,actor='a',who=principal)=>{
  const out=resolve(s,action(k,actor),who);
  assert.equal(out.result.status,'rejected',k);assert.strictEqual(out.state,s);
 };
 const record=()=>manifestationForms(nativeProgressionReport(s,'a',principal).manifestations).find(x=>x.foundation.id===foundation);
 const slots=()=>record().activeForms.map(x=>x.slot).sort();
 const available=()=>inspectLocalActions(s,'a',principal).options.some(x=>x.targetId==='harmonise');
 use('inviteSinger');blocked('learnSong');blocked('holdDuet');assert.ok(!available());
 blocked('joinSong','heir','world');use('joinSong','heir',gm);assert.ok(available());
 const mana=s.actors.a.mana;
 use('learnSong');use('holdSolo');const together=use('holdDuet');
 assert.deepEqual(slots(),['duet','solo']);
 blocked('leaveSong');blocked('leaveSong','heir','player');
 const withdrawal=use('leaveSong','heir',gm);
 s=JSON.parse(JSON.stringify(s));validate(s);
 for(const [{q,result},who] of [[withdrawal,gm],[together,principal]]){
  const replay=resolve(s,q,who);assert.strictEqual(replay.state,s);assert.deepEqual(replay.result,result);
 }
 assert.ok(manifestationForms(nativeProgressionReport(s,'heir',gm).manifestations).find(x=>x.name===art.name).independent);
 assert.equal(s.actors.a.mana,mana-cost);assert.deepEqual(record().mastered,['fall']);
 assert.deepEqual(slots(),['solo']);assert.ok(!available());blocked('harmonise');blocked('spendDuet');
 assert.equal(use('spendSolo').result.manifestationForm.drawn[0].remaining,1);validate(s);
}

// A visitor can leave a book they have never read. Custody, a paid
// transcript and each reader's knowledge have independent lifetimes.
function tryArchive(s,art,principal,link){
 const gm=s.world.gm,foundation=art.foundation.id,grant='guestOffer',title='The Rain Almanac';
 const secret='fact-rain-almanac',text='The tide turns at the ninth bell.';
 const chart='fact-rain-chart',crossing='fact-rain-crossing',ferry='fact-rain-ferry';
 const fact=(text,discovery='resolved')=>({entityId:'rain',kind:'fact',discovery,text});
 const common=()=>({campaignId:s.campaignId,rulesVersion:s.rulesVersion,expectedRevision:s.revision,requestId:'library-'+s.revision});
 const work=(kind,seconds=2,actorId='heir',outcome)=>({location:s.actors.a.location,progress:0,context:{actorId,
  description:kind+' the almanac',dc:1,cost:0,seconds,uses:1,
  requiresKnowledge:outcome?['fact-rain',chart]:['fact-rain'],successFacts:outcome?[outcome]:[],
  manifestation:{foundation,proven:['fall'],...(actorId==='heir'?{grant}:{}),
   archive:{kind,item:'rainBook',...(kind==='copy'?{stationery:'rainPaper'}:{})}}}});
 const effect=(description,term)=>{
  const t=work('study',2,'a');t.context.description=description;
  t.context.manifestation={foundation,proven:['fall'],...term};
  return t;
 };
 const setup=resolve(s,{...common(),intent:'gm-register',inputs:{
  facts:{[secret]:fact(text),[chart]:fact('At low tide the ferry grounds and the stepping stones emerge.','narrative'),
   [crossing]:fact('The stepping stones will be safe after the ninth bell.'),[ferry]:fact('The last ferry must leave before the ninth bell.')},
  items:{rainBook:{kind:'book',name:title,manuscript:{facts:[secret],requiresKnowledge:[],seconds:60}},
   rainPaper:{kind:'material',name:'Paper and ink',functionalProperties:{'writing-capacity':1}}},
  targets:{
   guestOffer:link('a',{kind:'share',to:'heir',foundation,proven:['fall'],archive:['contribute','study','copy','take','consult']}),
   enterLibrary:link('heir',{kind:'accept',offer:grant}),closeLibrary:link('a',{kind:'withdraw',offer:grant}),
   donateBook:work('contribute'),copyBook:work('copy',300),studyBook:work('study',60,'a'),
   takeBook:work('take'),recoverBook:work('take',2,'a'),
   archiveTides:effect('Turn the ink into a tide clock',{sustain:{slot:'tide',forms:[{id:'map',name:'Ink tide'}],reference:'rainBook',uses:2}}),
   archiveWind:effect('Catch the west wind',{sustain:{slot:'wind',forms:[{id:'sail',name:'West wind'}],uses:2}}),
   archiveTrace:effect('Trace the route at low tide',{draw:[{slot:'tide',form:'map'}]}),
   archiveBlow:effect('Fill a sail',{draw:[{slot:'wind',form:'sail'}]}),
   replaceBook:work('contribute',2,'a'),
   findCrossing:work('consult',60,'heir',crossing),checkFerry:work('consult',60,'heir',ferry)
  }
 }},gm);
 assert.equal(setup.result.status,'committed',JSON.stringify(setup.result).slice(0,250));s=structuredClone(setup.state);
 s.goods.stocks.a??={};s.goods.stocks.heir={...s.goods.stocks.heir,rainBook:1,rainPaper:1};validate(s);
 const shelves=()=>manifestationForms(nativeProgressionReport(s,'a',principal).manifestations).find(x=>x.foundation.id===foundation).archive??[];
 const knows=id=>s.actors[id].knowledge.includes(secret);
 const request=(targetId,actorId,intent='attempt')=>({...common(),intent,actorId,targetId});
 const use=(target,actor='heir',intent)=>{
  const q=request(target,actor,intent),who=actor==='a'?principal:gm,out=resolve(s,q,who);
  assert.ok(out.result.success,target+' '+JSON.stringify(out.result).slice(0,220));s=out.state;
  const kind=s.targets[target]?.context?.manifestation?.archive?.kind;
  if(kind){
   assert.equal(out.result.manifestationForm.archive.kind,kind);
   assert.equal(out.result.manifestationForm.archive.title,title);
  }
  return {q,who,result:out.result};
 };
 const blocked=(target,actor='heir')=>{
  const out=resolve(s,request(target,actor),actor==='a'?principal:gm);
  assert.equal(out.result.status,'rejected',target);assert.strictEqual(out.state,s);
 };
 use(grant,'a');blocked('donateBook');blocked('archiveTides','a');use('enterLibrary');
 const donation=use('donateBook'),stocked=s;
 assert.equal(s.goods.stocks.heir.rainBook,undefined);
 assert.deepEqual(shelves().map(x=>[x.title,x.passages]),[[title,1]]);
 // A chart makes new deductions possible. Neither consulting the book nor
 // seeing the action preview teaches its text or another reader's finding.
 blocked('findCrossing');
 const reveal=resolve(s,{...common(),intent:'gm-reveal',inputs:{actorId:'heir',facts:[chart]}},gm);
 assert.equal(reveal.result.status,'committed');s=reveal.state;
 const options=()=>inspectLocalActions(s,'heir',gm).options.filter(x=>['findCrossing','checkFerry'].includes(x.targetId));
 const preview=options();assert.equal(preview.length,2);
 for(const hidden of [text,secret,crossing,ferry])assert.ok(!JSON.stringify(preview).includes(hidden));
 const finding=use('findCrossing');assert.deepEqual(finding.result.discovery.learned,[crossing]);
 assert.ok(!knows('heir')&&!s.actors.a.knowledge.includes(crossing));
 assert.deepEqual(options().map(x=>x.targetId),['checkFerry']);
 tryCollectedFindings(s,principal,foundation,link,{chart,crossing,secret});
 use('recoverBook','a');assert.deepEqual(options(),[]);blocked('checkFerry');
 assert.ok(s.actors.heir.knowledge.includes(crossing)&&!s.actors.heir.knowledge.includes(ferry));
 assert.deepEqual(resolve(s,finding.q,gm).result,finding.result);
 s=stocked;
 const tide=use('archiveTides','a');assert.equal(tide.result.manifestationForm.active.referenceTitle,title);
 assert.ok(!knows('a'));use('archiveWind','a');
 assert.equal(use('archiveTrace','a').result.manifestationForm.drawn[0].remaining,1);
 s=stocked;
 use('closeLibrary','a');blocked('copyBook');blocked('takeBook');assert.equal(shelves().length,1);
 // Lending the art and passing on the art are different things. Real
 // possessions do not travel to the successor with a demonstrated response.
 if(art.discipline==='martial'){
  use('offerRain','a');use('acceptRain');
  assert.equal(s.goods.stocks.a.rainBook,1);assert.deepEqual(shelves(),[]);
  assert.ok(!knows('heir'));validate(s);
  const batch={campaignId:stocked.campaignId,actorId:'a',expectedRevision:stocked.revision,steps:[
   {principal:gm,action:{...donation.q,targetId:'copyBook',requestId:'make-transcript'}},
   {principal:gm,action:{...donation.q,targetId:'takeBook',requestId:'take-original'}}
  ]};
  const run=runGmBatch(stocked,batch);
  assert.equal(run.result.stop,'interruption');assert.equal(run.state.revision,stocked.revision+1);
  assert.equal(run.state.targets.takeBook.context.uses,1);
  assert.equal(run.state.goods.stocks.heir.rainBook,undefined);
  assert.deepEqual(reconcileGmBatch(run.state,batch,gm).steps,run.result.steps);
  assert.match(JSON.stringify(run.result.steps),/Copy made/);
  assert.ok(!JSON.stringify(run.result.steps).includes(secret));
 }
 s=stocked;
 const copy=use('copyBook'),transcript='transcript-'+s.revision,copied=s;
 assert.equal(s.time-stocked.time,300);assert.equal(s.goods.stocks.heir.rainPaper,undefined);
 assert.equal(s.goods.stocks.heir[transcript],1);assert.equal(shelves().length,1);
 assert.ok(!knows('a')&&!knows('heir'));
 const publicData=JSON.stringify([shelves(),donation.result,copy.result]);
 assert.ok(!publicData.includes(secret)&&!publicData.includes(text));
 if(art.discipline==='arcane'){
  const donateCopy=work('contribute'),transcribe=work('copy',300,'a');
  for(const t of [donateCopy,transcribe])t.context.manifestation.archive.item=transcript;
  const next=resolve(s,{...common(),intent:'gm-register',inputs:{targets:{donateCopy,transcribe}}},gm);
  assert.equal(next.result.status,'committed');s=next.state;
  s.goods.stocks.a.rainPaper=1;
  use('donateCopy');assert.equal(shelves().length,2);
  use('takeBook');assert.equal(shelves().length,1);
  const second=use('transcribe','a').result.manifestationForm.archive.copy;
  assert.notEqual(second,transcript);assert.equal(s.goods.stocks.a[second],1);
  assert.deepEqual(s.goods.items[second],{kind:'manuscript',name:title,transcriptOf:'rainBook'});
  assert.ok(!knows('a'));validate(s);s=copied;
 }
 use('takeBook');assert.equal(s.goods.stocks.heir.rainBook,1);blocked('studyBook','a');
 s=copied;
 use('archiveTides','a');use('archiveWind','a');
 const study=use('studyBook','a');assert.ok(knows('a')&&!knows('heir'));
 assert.deepEqual(study.result.discovery.learned,[]);
 assert.deepEqual(study.result.inventory.learned,[secret]);
 assert.equal(study.result.manifestationForm.archive.learned,1);
 const taken=use('recoverBook','a');use('closeLibrary','a');
 s=JSON.parse(JSON.stringify(s));validate(s);
 blocked('archiveTrace','a');assert.equal(use('archiveBlow','a').result.manifestationForm.drawn[0].remaining,1);
 const afterRemoval=s;
 use('replaceBook','a');blocked('archiveTrace','a');validate(s);
 s=afterRemoval;
 assert.deepEqual(shelves(),[]);assert.equal(s.goods.stocks.a.rainBook,1);assert.equal(s.goods.stocks.heir.rainBook,undefined);
 assert.ok(knows('a')&&!knows('heir'));
 for(const {q,who,result} of [donation,copy,study,taken]){
  const replay=resolve(s,q,who);assert.strictEqual(replay.state,s);assert.deepEqual(replay.result,result);
 }
 assert.deepEqual(inspectOriginalManuscript(s,'heir',gm,{item:transcript}),
  {ready:false,reason:'study-required',intent:'read',targetId:'read-'+transcript,seconds:60});
 const denied=resolve(s,request('read-'+transcript,'heir','read'),'player');
 assert.equal(denied.result.reason,'unauthorized');assert.strictEqual(denied.state,s);
 const reading=use('read-'+transcript,'heir','read');
 assert.ok(knows('heir'));validate(s);
 assert.deepEqual(resolve(s,reading.q,gm).result,reading.result);
}

// A visitor publishes a deduction from an earlier consultation. The keeper
// can combine it with a second source, learn just one passage, or lose it.
function tryCollectedFindings(open,principal,foundation,link,{chart,crossing,secret}){
 const scribe='heir',gm=open.world.gm,location=open.actors.a.location;
 let s=structuredClone(open);
 s.goods.stocks[scribe].rainPaper=3;
 s.goods.stocks.a.rainPaper=2;
 const q=()=>({campaignId:s.campaignId,rulesVersion:s.rulesVersion,expectedRevision:s.revision,requestId:'folio-'+s.revision});
 const act=(fields,principal)=>{
  const request={...q(),...fields},out=resolve(s,request,principal);
  assert.equal(out.result.status,'committed',JSON.stringify(out.result).slice(0,300));
  assert.notEqual(out.result.success,false);s=out.state;
  return {request,result:out.result};
 };
 const attempt=(targetId,actorId='a')=>act({intent:'attempt',actorId,targetId},actorId==='a'?principal:gm);
 const blocked=(targetId,actorId='a')=>{
  const out=resolve(s,{...q(),intent:'attempt',actorId,targetId},actorId==='a'?principal:gm);
  assert.equal(out.result.status,'rejected',targetId);assert.strictEqual(out.state,s);
 };
 const outline={name:'The Pilot’s Notes',sections:[{kind:'observation',title:'First approach',facts:[crossing,chart]}]};
 const proposal=inspectOriginalManuscript(s,scribe,gm,{...outline,stationery:'rainPaper'});
 assert.ok(proposal.ready,JSON.stringify(proposal));
 const written=act({actorId:scribe,intent:proposal.intent,targetId:proposal.targetId,inputs:proposal.inputs},gm);
 const notes=written.result.inventory.creation.item;
 assert.equal(s.goods.stocks[scribe].rainPaper,1);
 assert.equal(s.goods.items[notes].creationRecord.maker,scribe);
 const clue='fact-rain-ford';
 const work=(archive,seconds,grant)=>({location,progress:0,context:{actorId:grant?scribe:'a',description:'Examine the route',
  dc:1,cost:0,seconds,uses:1,requiresKnowledge:['fact-rain'],successFacts:archive.kind==='consult'?[clue]:[],
  manifestation:{foundation,proven:['fall'],...(grant?{grant}:{}),archive}}});
 const compare={kind:'consult',item:'rainBook',compare:[notes]},one={kind:'study',item:notes,passages:[1]};
 const together=work(one,2);
 together.context.manifestation={foundation,proven:['fall'],sustain:{slot:'guide',forms:[{id:'path',name:'Path of lights'}],
  reference:['rainBook',notes],uses:2}};
 const limited=link('a',{kind:'share',to:scribe,foundation,proven:['fall'],archive:['consult','study'],works:['rainBook']});
 const targets={
  fileNotes:work({kind:'contribute',item:notes},2,'guestOffer'),readFirst:work(one,60),rushed:work(one,59),
  traceChart:work({kind:'copy',item:notes,passages:[2],stationery:'rainPaper'},300),
  traceAll:work({kind:'copy',item:notes,stationery:'rainPaper'},300),
  readRest:work({kind:'study',item:notes,passages:[2]},60),compareNotes:work(compare,180),rushComparison:work(compare,179),
  compareAsGuest:work(compare,180,'limited'),withholdNotes:work({kind:'take',item:notes},2,'guestOffer'),
  together,limited,enterLimited:link(scribe,{kind:'accept',offer:'limited'}),endLimited:link(scribe,{kind:'release',offer:'limited'}),
  illicitCopy:work({kind:'pirate',item:'rainBook',stationery:'rainPaper'},300,'limited'),
  illicitRemoval:work({kind:'steal',item:'rainBook'},2,'limited'),
  hiddenCopy:work({kind:'pirate',item:notes,stationery:'rainPaper'},600,'limited')
 };
 act({intent:'gm-register',inputs:{facts:{[clue]:{entityId:'rain',kind:'fact',discovery:'resolved',
  text:'The safest crossing is upstream of the ferry.'}},targets}},gm);
 const known=key=>s.actors.a.knowledge.includes(key);
 const active=()=>manifestationForms(nativeProgressionReport(s,'a',principal).manifestations).find(x=>x.foundation.id===foundation).activeForms?.map(x=>x.name)??[];
 blocked('together');blocked('readFirst');blocked('compareNotes');
 attempt('fileNotes',scribe);
 assert.equal(s.goods.stocks[scribe][notes],undefined);
 assert.ok(!known(crossing)&&!known(chart)&&!known(secret));
 const stocked=s;
 // The excerpt can circulate on its own. Recopied excerpts neither
 // reconstruct unselected pages nor count as independent corroboration.
 blocked('traceAll');
 const trace=attempt('traceChart'),leaf=trace.result.manifestationForm.archive.copy;
 assert.equal(s.goods.stocks.a.rainPaper,1);
 assert.equal(s.goods.items[leaf].transcriptOf,notes);assert.deepEqual(s.goods.items[leaf].transcriptPassages,[2]);
 const forged=structuredClone(s);forged.goods.items[leaf].transcriptPassages=[1];
 assert.throws(()=>validate(forged),/transcript provenance/);
 const repeat=work({kind:'copy',item:leaf,stationery:'rainPaper'},300);
 for(const x of [{...compare,item:leaf},{...repeat.context.manifestation.archive,passages:[2]}]){
  const out=resolve(s,{...q(),intent:'gm-register',inputs:{targets:{misuse:work(x,300)}}},gm);
  assert.equal(out.result.status,'rejected');assert.strictEqual(out.state,s);
 }
 act({intent:'gm-register',inputs:{targets:{fileLeaf:work({kind:'contribute',item:leaf},2),repeat}}},gm);
 attempt('fileLeaf');
 const second=attempt('repeat').result.manifestationForm.archive.copy;
 assert.deepEqual(s.goods.items[second],s.goods.items[leaf]);
 attempt('withholdNotes',scribe);attempt('closeLibrary');
 assert.ok(!known(chart)&&!known(crossing));
 assert.deepEqual(inspectOriginalManuscript(s,'a',principal,{item:second}),
  {ready:false,reason:'study-required',intent:'read',targetId:'read-'+second,seconds:60});
 const read=act({intent:'read',targetId:'read-'+second,actorId:'a'},principal);
 assert.deepEqual(read.result.inventory.learned,[chart]);assert.ok(!known(crossing));
 const leafView=inspectOriginalManuscript(s,'a',principal,{item:second});
 assert.ok(leafView.excerpt&&!leafView.assessment&&!leafView.designId&&!leafView.transcriptOf);
 for(const hidden of [crossing,notes,outline.sections[0].title])assert.ok(!JSON.stringify(leafView).includes(hidden));
 assert.match(JSON.stringify(actionWindows(read.result)),/Extract/);
 validate(s);
 s=stocked;
 attempt('limited');
 const accepted=attempt('enterLimited',scribe);
 assert.deepEqual(accepted.result.manifestationLink.workTitles,['The Rain Almanac']);
 assert.ok(!JSON.stringify(actionWindows(accepted.result)).includes(outline.name));
 // Neither restriction permits a crime while a second permission covers it.
 blocked('illicitCopy',scribe);blocked('illicitRemoval',scribe);blocked('hiddenCopy',scribe);blocked('compareAsGuest',scribe);
 attempt('closeLibrary');
 const options=inspectLocalActions(s,scribe,gm).options;
 assert.ok(options.some(x=>x.targetId==='illicitCopy')&&options.some(x=>x.targetId==='illicitRemoval'));
 for(const k of ['hiddenCopy','compareAsGuest'])assert.ok(!options.some(x=>x.targetId===k));
 blocked('hiddenCopy',scribe);blocked('compareAsGuest',scribe);
 const stolen=attempt('illicitCopy',scribe),copy=stolen.result.manifestationForm.archive.copy;
 assert.equal(s.goods.items[copy].transcriptOf,'rainBook');assert.equal(s.goods.stocks[scribe].rainPaper,undefined);
 assert.ok(!s.actors[scribe].knowledge.includes(secret));
 assert.match(JSON.stringify(actionWindows(stolen.result)),/Unauthorised copy made/);
 attempt('endLimited',scribe);blocked('illicitRemoval',scribe);
 attempt('recoverBook');
 assert.ok(inspectLocalActions(s,scribe,gm).options.some(x=>x.targetId==='read-'+copy));
 act({actorId:scribe,intent:'read',targetId:'read-'+copy},gm);
 assert.ok(s.actors[scribe].knowledge.includes(secret)&&!known(secret));
 assert.deepEqual(resolve(s,stolen.request,gm).result,stolen.result);
 s=stocked;
 blocked('rushed');blocked('rushComparison');
 const presented=inspectLocalActions(s,'a',principal).options.filter(x=>['compareNotes','readFirst','together'].includes(x.targetId));
 assert.equal(presented.length,3);
 for(const k of [notes,crossing,chart,secret,clue])assert.ok(!JSON.stringify(presented).includes(k));
 const joined=attempt('together');
 assert.match(joined.result.manifestationForm.active.referenceTitle,/The Rain Almanac.*Pilot/);
 attempt('archiveTides');
 const insight=attempt('compareNotes');
 assert.deepEqual(insight.result.discovery.learned,[clue]);assert.ok(!known(crossing)&&!known(chart)&&!known(secret));
 assert.deepEqual(insight.result.manifestationForm.archive.compared,[s.goods.items[notes].name]);
 const selected=attempt('readFirst');
 assert.deepEqual(selected.result.inventory.learned,[crossing]);
 assert.deepEqual(selected.result.discovery.learned,[]);
 assert.deepEqual(selected.result.manifestationForm.archive.selected,[1]);
 assert.ok(!known(chart)&&known(crossing));
 assert.equal(inspectOriginalManuscript(s,'a',principal,{...outline,sections:[{...outline.sections[0],facts:[crossing]}]}).assessment.originalContributions,0);
 assert.deepEqual(active().sort(),['Ink tide','Path of lights']);
 attempt('withholdNotes',scribe);blocked('readRest');assert.deepEqual(active(),['Ink tide']);
 assert.equal(s.goods.stocks[scribe][notes],1);assert.ok(known(clue)&&known(crossing)&&!known(chart)&&!known(secret));
 s=JSON.parse(JSON.stringify(s));validate(s);
 for(const {request,result} of [insight,selected]){
  const replay=resolve(s,request,principal);assert.strictEqual(replay.state,s);assert.deepEqual(replay.result,result);
 }
 const tampered=structuredClone(s);
 tampered.history[selected.request.requestId].result.inventory.learned=[chart];
 assert.throws(()=>validate(tampered),/invalid archive/);
 if(s.actors.a.controller==='player'){
  for(const invalid of [{...one,passages:[0]},{...one,passages:[2,2]},{...one,passages:[3]},
   {...compare,compare:['rainBook']},{...compare,compare:[]},{...one,compare:['rainBook']}]){
   const bad=resolve(s,{...q(),intent:'gm-register',inputs:{targets:{bad:work(invalid,300)}}},gm);
   assert.equal(bad.result.status,'rejected');assert.strictEqual(bad.state,s);
  }
 }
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
 trySupport(opening,art,principal,task);
 tryArchive(opening,art,principal,task);
 tryGrowth(opening,art,principal);
 step(principal,'attempt',{actorId:'a',targetId:'callRain'});
 const projected=()=>manifestationForms(nativeProgressionReport(s,'drop',gm).manifestations).find(x=>x.name===art.name);
 assert.equal(projected().discipline,art.discipline);assert.equal(projected().summoned,true);
 step(principal,'attempt',{actorId:'a',targetId:'hideRain'});
 assert.equal(projected().dismissed,true);assert.notEqual(s.actors.drop.location,location);
 step(principal,'attempt',{actorId:'a',targetId:'showRain'});
 assert.ok(!projected().dismissed);assert.equal(s.actors.drop.location,location);validate(s);
 s=opening;
 step(principal,'attempt',{actorId:'a',targetId:'formRain'});
 step(gm,'attempt',{actorId:'heir',targetId:'takeForm'});
 const linked=s,voice=()=>manifestationForms(nativeProgressionReport(s,'heir',gm).manifestations).find(x=>x.name===art.name);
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
 const inherited=manifestationForms(nativeProgressionReport(s,'heir',gm).manifestations).find(x=>x.name===art.name);
 assert.equal(inherited?.discipline,art.discipline);assert.equal(inherited.appearance,art.appearance);
 assert.deepEqual(inherited.legacy,[{id:'fall',name:'A single drop falls'}]);
 assert.deepEqual(inherited.responses,[]);assert.deepEqual(inherited.demonstrations,{});
}
