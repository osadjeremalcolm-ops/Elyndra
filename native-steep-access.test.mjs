import {test} from 'node:test';
import assert from 'node:assert/strict';
import {prepareStartingWorld,createStartingWorld} from './starting-world.mjs';
import {validate,resolve,resolveWithinTime,nativeProgressionOptions} from './engine.mjs';
import {registerMartial,prepareMartial,martialView} from './martial.mjs';
import {historicalMC01,meridians,meridianRefinementBenchmark} from './martial-mc01.mjs';
import {registerArcane,developHistoricalArcane,prepareArcane,spellPracticeRequired,arcaneView} from './arcane.mjs';
import {conventionalGuildCurriculum} from './historical-eras.mjs';
import {registerSoul,historicalSoul,developHistoricalSoul,prepareSoul} from './soul.mjs';
import {ordinaryHuman} from './living-actor.mjs';
import {nativeLesson} from './professions.mjs';
const draft=prepareStartingWorld({campaignId:'steep-local',foundation:'authored'}).state;
const make=()=>structuredClone(draft);
const realm='trial-realm';
function place(s){s.world.entities[realm]={kind:'realm',name:'Trial Realm',summary:'A local circulation venue.',links:[],revision:s.revision};s.actors.a.location=realm;s.actors.a.attribute=100;}
function martial(s,profile,rank){registerMartial(s,{martialEnroll:{a:{law:'foundation-martial',talent:{group:'martial',disciplines:['martial'],profile},focus:'vital-regulation'}}});s.martial.a={...s.martial.a,...historicalMC01(s,'a',{realm:rank,meridians:216,gates:360,refined:rank===23?212:undefined,vital:1000,...(rank===23?{adaptedRealm:realm}:{})})};}
function action(s,id,intent){return resolve(s,{requestId:'training-'+s.revision,campaignId:s.campaignId,rulesVersion:s.rulesVersion,expectedRevision:s.revision,actorId:'a',targetId:id,intent},'player');}
const refTarget=subject=>({location:'training-hall',progress:0,martial:{law:'foundation-martial',kind:'refine-pathway',subject,seconds:30,dc:1,cost:0,effort:12,vitalCost:3}});
test('local proofs retain paid conditioning and cannot substitute for whole-body awakening',()=>{
 for(const legacy of [false,true]){
  const s=make();place(s);
  const law='foundation-martial',l=s.martialLaws[law];
  if(legacy)delete l.mc01.proofPercent;
  registerMartial(s,{martialEnroll:{a:{law,talent:{group:'martial',disciplines:['martial'],profile:'B'}}}});
  const m=s.martial.a;
  Object.assign(m,historicalMC01(s,'a',{realm:5}));
  s.targets.awaken={location:realm,progress:0,martial:{law,kind:'awaken-vital',seconds:120,dc:1,cost:0,vitalCost:0}};
  validate(s);
  const r=action(s,'awaken','cultivate-martial');
  if(legacy){
   assert.deepEqual(m.training,l.benchmarks);assert.equal(r.result.status,'committed');assert.equal(r.state.martial.a.awake,true);continue;
  }
  assert.equal(r.result.status,'rejected');assert.equal(r.result.reason,'martial-capability');
  assert.deepEqual(martialView(s,'a').martial.conditioning,{tissue:'bone',current:97920,required:115200,awakening:true});
  const step=nativeProgressionOptions(s,'a','player').find(x=>x.kind==='condition');
  assert.equal(step.subject,'bone');
  const paid=action(s,step.targetId,'cultivate-martial');
  assert.equal(paid.result.status,'committed');assert.ok(paid.state.martial.a.training.bone>m.training.bone);
  assert.ok(paid.state.time>s.time);assert.deepEqual(paid.state.martial.a.proofs,m.proofs);assert.equal(paid.state.martial.a.awake,false);
  validate(paid.state);
  // A fully conditioned practitioner may awaken, but even a one-point deficit is invalid afterwards.
  Object.assign(m.training,l.benchmarks);
  const ready=action(s,'awaken','cultivate-martial');assert.equal(ready.result.status,'committed');assert.equal(ready.state.martial.a.awake,true);
  validate(ready.state);ready.state.martial.a.training.organ--;assert.throws(()=>validate(ready.state),/invalid martial development/);
 }
});
test('sustained conditioning stops at a local proof, carries the whole paid session, and permits further exercise',()=>{
 const s=make();place(s);
 const law='foundation-martial',subject='bone';
 registerMartial(s,{martialEnroll:{a:{law,talent:{group:'martial',disciplines:['martial'],profile:'B'}}}});
 const m=s.martial.a;Object.assign(m,historicalMC01(s,'a',{realm:2}));
 const drill=s.targets.drill={location:realm,progress:0,martial:{law,kind:'condition',subject,seconds:120,dc:1,cost:0,vitalCost:0,effort:12}};
 s.targets.proof={location:realm,progress:0,martial:{law,kind:'prove',subject,seconds:60,dc:1,cost:0,vitalCost:0}};
 const gain=prepareMartial(s,{actorId:'a'},drill).gain;
 m.training.bone=97920-gain-1;
 validate(s);assert.equal(action(s,'proof','cultivate-martial').result.status,'rejected');
 const q={campaignId:s.campaignId,rulesVersion:s.rulesVersion,expectedRevision:s.revision,requestId:'condition-to-proof',actorId:'a',targetId:'drill',intent:'cultivate-martial',inputs:{sustainedSessions:10}};
 const r=resolveWithinTime(s,q,'player',s.time+1800,true);assert.equal(r.result.status,'committed',JSON.stringify(r.result));
 assert.equal(r.result.sustained.stop,'proof-ready');assert.equal(r.result.sustained.sessions,2);
 assert.equal(r.state.time-s.time,240);assert.equal(r.state.martial.a.training.bone,m.training.bone+2*gain);
 assert.deepEqual(resolve(r.state,q,'player').result,r.result);
 const proof=action(r.state,'proof','cultivate-martial');assert.equal(proof.result.status,'committed');
 const after=proof.state;assert.equal(after.martial.a.training.bone,r.state.martial.a.training.bone);
 assert.equal(action(after,'proof','cultivate-martial').result.status,'rejected');
 const more=action(after,'drill','cultivate-martial');assert.equal(more.result.status,'committed');
 assert.ok(more.state.martial.a.training.bone>after.martial.a.training.bone);validate(more.state);
 // An unpopulated authored foundation has no resident teacher.
 const mentor='bone-instructor';
 s.actors[mentor]={controller:'world',location:realm,attribute:10,proficiency:0,mana:0,knowledge:[],living:ordinaryHuman('Bone instructor'),
  agency:{personality:{ambition:40,diligence:85,caution:60,compassion:70,sociability:50},relationships:{},goals:[],memory:[],consents:[],shareable:[],carePolicy:'open'}};
 registerMartial(s,{martialEnroll:{[mentor]:{law,talent:{group:'martial',disciplines:['martial'],profile:'B'}}}});
 Object.assign(s.martial[mentor],historicalMC01(s,mentor,{realm:3}));validate(s);
 assert.equal(nativeLesson(s,'a',mentor,drill).remaining,gain+1);
 m.training.bone=97920;assert.equal(nativeLesson(s,'a',mentor,drill),null);
});
test('early Soul preparation funds only the next transformation and preserves earlier laws',()=>{
 for(const legacy of [false,true]){
  const s=make();place(s);
  const law='foundation-soul',l=s.soulLaws[law];
  if(legacy)delete l.foundationStudy;
  registerSoul(s,{soulEnroll:{a:{law,talent:{group:'soul',disciplines:['soul'],profile:'B'}}}});
  for(const [stage,k,prior] of [[2,'resonance',0],[3,'resonance',17280],[4,'refinement',0],[5,'refinement',34560],[6,'refinement',80640],[7,'refinement',144000]]){
   const m=s.souls.a=historicalSoul(s,'a',{stage,su:20});validate(s);
   assert.equal(m[k],legacy?0:prior);
   const option=nativeProgressionOptions(s,'a','player').find(x=>x.kind==='study-'+k);
   if(legacy&&stage!==3&&stage!==7){assert.equal(option,undefined);continue;}
   assert.ok(option,JSON.stringify({stage,k,legacy}));
   const r=action(s,option.targetId,'cultivate-soul');assert.equal(r.result.status,'committed');
   assert.equal(r.state.souls.a.su,m.su-1);assert.ok(r.state.souls.a[k]>m[k]);assert.deepEqual(r.state.souls.a.proofs,m.proofs);
   validate(r.state);
   if(m[k]){m[k]--;assert.throws(()=>validate(s),/invalid soul state/);}
  }
  const eighth=s.souls.a=historicalSoul(s,'a',{stage:8,su:20});validate(s);
  assert.equal(eighth.resonance,43200);assert.equal(eighth.refinement,230400);
 }
});
test('attained Martial circulation improves later paid practice without flattening effective marginal difficulty',()=>{
 for(const grade of ['F','B','S','SS']){
  const s=make();place(s);martial(s,grade,6);const l=s.martialLaws['foundation-martial'];
  const counts=[4,20,48,...l.mc01.foundationRefinementMinima,...l.mc01.refinementMinima];let previous=0,last=0;
  for(const [i,count] of counts.entries()){
   const rank=i+6;s.martial.a={...s.martial.a,...historicalMC01(s,'a',{realm:rank,meridians:216,gates:360,vital:1000,...(rank===23?{adaptedRealm:realm}:{})})};
   const subject=meridians.at(-1),p=prepareMartial(s,{actorId:'a'},refTarget(subject));assert.ok(p.gain>0,JSON.stringify({rank,p}));
   const total=meridians.map(k=>meridianRefinementBenchmark(l,k,rank+1)).sort((a,b)=>a-b).slice(0,count).reduce((a,b)=>a+b,0);
   const workload=(total-previous)/p.gain;assert.ok(workload>last,JSON.stringify({grade,rank,workload,last}));last=workload;previous=total;
  }
 }
});
test('remote Martial circulation venue supports the new depth and actual paid refinement',()=>{
 const s=make();place(s);martial(s,'B',23);const m=s.martial.a,l=s.martialLaws[m.law];
 s.targets.circulation={location:realm,progress:0,martial:{law:m.law,kind:'circulate',seconds:60,dc:1,cost:0,vitalCost:0,effort:24}};
 for(const k of meridians)s.targets['ref-'+k]=refTarget(k);
 validate(s);const options=nativeProgressionOptions(s,'a','player').filter(x=>x.kind==='refine-pathway');
 assert.ok(options.length>0);assert.ok(options.every(x=>x.source==='contextual'));
 const o=options[0],k=o.subject,before=m.depth.refined[k]??0;const result=action(s,o.targetId,'cultivate-martial');assert.equal(result.result.status,'committed',JSON.stringify(result.result));assert.equal(result.result.success,true);assert.ok(result.state.martial.a.depth.refined[k]>before);assert.equal(result.state.martial.a.vital,m.vital-3);assert.equal(result.state.martial.a.mc01.apex.completed.length,5);validate(result.state);
 // A local definition for the same exact pathway takes precedence.
 s.targets.local={...refTarget(k),location:realm};assert.ok(!nativeProgressionOptions(s,'a','player').some(x=>x.kind==='refine-pathway'&&x.subject===k&&x.source==='contextual'));
});
test('advanced Soul refinement can continue in an isolated realm, pays SU, and grants no transformation',()=>{
 const s=make();place(s);registerSoul(s,{soulEnroll:{a:{law:'foundation-soul',talent:{group:'soul',disciplines:['soul'],profile:'B'}}}});s.souls.a=historicalSoul(s,'a',{stage:8,su:20});validate(s);
 const m=s.souls.a,option=nativeProgressionOptions(s,'a','player').find(x=>x.kind==='study-refinement');assert.ok(option);assert.equal(option.source,'contextual');
 const o=action(s,option.targetId,'cultivate-soul');assert.equal(o.result.status,'committed',JSON.stringify(o.result));assert.equal(o.result.success,true);assert.ok(o.state.souls.a.refinement>m.refinement);assert.equal(o.state.souls.a.su,m.su-1);assert.equal(o.state.souls.a.proofs.length,8);validate(o.state);
});
test('final Soul study charges the last partial session exactly once and cannot grant Primordial Soul',()=>{
 const s=make();place(s);
 registerSoul(s,{soulEnroll:{a:{law:'foundation-soul',talent:{group:'soul',disciplines:['soul'],profile:'SS'}}}});
 const m=s.souls.a=historicalSoul(s,'a',{stage:8,su:20}),l=s.soulLaws[m.law];
 developHistoricalSoul(s,'a',{stage:16,world:realm,manifestationAnchors:{projection:'anchor-1',incarnation:'anchor-2',split:'anchor-3'}});
 const origin='astral-origin';
 s.world.entities[origin]={kind:'realm',name:'Astral origin',summary:'A separate realm for the astral trial.',links:[],revision:s.revision};
 s.world.facts['fact-astral']={entityId:realm,text:'The witnessed astral path',kind:'fact',discovery:'narrative',revision:s.revision};
 s.actors.a.location=origin;s.actors.a.knowledge.push('fact-astral');
 developHistoricalSoul(s,'a',{stage:17,astralFact:'fact-astral'});
 const t=s.targets.study={location:origin,progress:0,soul:{law:m.law,kind:'study-refinement',seconds:120,cost:0,dc:1,su:1,effort:4}};
 validate(s);
 const lesson=prepareSoul(s,{actorId:'a'},t),goal=l.refinementRequirements.at(-1);
 assert.ok(m.refinement>2**32&&lesson.gain>1);
 // Begin one point beyond what a single funded session could finish.
 m.refinement=goal-lesson.gain-1;validate(s);
 const q={campaignId:s.campaignId,requestId:'two-final-studies',actorId:'a',intent:'cultivate-soul',targetId:'study',expectedRevision:s.revision,rulesVersion:s.rulesVersion,inputs:{sustainedSessions:1000}};
 const out=resolveWithinTime(s,q,'player',s.time+12000,true);
 assert.equal(out.result.status,'committed');assert.equal(out.result.sustained.sessions,2);
 assert.equal(out.result.sustained.stop,'benchmark-ready');
 const saved=JSON.parse(JSON.stringify(out.state));validate(saved);
 assert.equal(saved.souls.a.refinement,goal);assert.equal(saved.souls.a.su,m.su-2);
 assert.equal(saved.time-s.time,lesson.action.seconds*2);assert.deepEqual(saved.souls.a.proofs,m.proofs);
 const replay=resolve(saved,q,'player');assert.equal(replay.state,saved);assert.deepEqual(replay.result,out.result);
 saved.souls.a.refinement++;assert.throws(()=>validate(saved),/invalid soul state/);
});

test('applied Martial mastery requires escalating demonstrated experience, not two successful trials',()=>{
 let s=make();place(s);martial(s,'SS',16);
 const use={law:'foundation-martial',technique:'mc-external',application:'external'};
 const drill=(intensity)=>({location:realm,progress:0,context:{actorId:'a',description:'Practise the attained external-force application.',dc:1,cost:0,seconds:120,uses:1,requiresKnowledge:[],successFacts:[]},martialUse:use,martialTrial:{intensity,training:true}});
 s.targets.simple=drill(1);s.targets.advanced=drill(10);validate(s);
 const current=()=>s.martial.a.appliedMastery?.['mc-external']?.external;
 const step=id=>{const o=action(s,id,'attempt');assert.equal(o.result.status,'committed',JSON.stringify(o.result));assert.equal(o.result.success,true,JSON.stringify(o.result));assert.ok(o.state.martial.a.vital<s.martial.a.vital);s=o.state;validate(s);return o.result;};
 for(let i=0;i<6;i++)step('simple');assert.equal(current().practice.points,6);assert.ok(current().practice.experience<4);
 let previous=current().practice.points,spent=0;
 for(let i=0;i<5;i++){
  const r=step('advanced'),x=current().practice;let price=0;
  for(let n=previous;n<x.points;n++)price+=n<10?4:n<30?24:144;
  spent+=price;assert.equal(r.martialMastery.experience.used,price);previous=x.points;
 }
 assert.ok(previous>6&&previous<60);assert.ok(spent>0);assert.equal(s.targets.advanced.context.uses,1);
});
test('risky application trials use the new marginal costs and retain old-law behaviour',()=>{
 const makeTrial=(s,intensity=10)=>({location:realm,progress:0,context:{actorId:'a',description:'Demonstrate external force against a demanding obstacle.',dc:1,cost:0,seconds:120,uses:1,requiresKnowledge:[],successFacts:[]},martialUse:{law:'foundation-martial',technique:'mc-external',application:'external'},martialTrial:{intensity},physical:{onFailure:{damage:5}}});
 for(const current of [true,false]){
  let s=make();place(s);if(!current){const {mc01}=s.martialLaws['foundation-martial'];delete mc01.refinementDepthPercent;delete mc01.proofPercent;}martial(s,'SS',16);
  s.targets.first=makeTrial(s);s.targets.second=makeTrial(s);validate(s);
  for(const id of ['first','second']){const o=action(s,id,'attempt');assert.equal(o.result.status,'committed',JSON.stringify(o.result));assert.equal(o.result.success,true);assert.equal(o.state.targets[id].context.uses,0);s=o.state;validate(s);}
  const v=s.martial.a.appliedMastery['mc-external'].external,points=Object.values(v.trials).reduce((n,x)=>n+x,0);
  assert.ok(current?points>0&&points<60:points===60,JSON.stringify({current,points}));
 }
});

const trainedOpening=(discipline,region)=>createStartingWorld({campaignId:'earned-'+discipline,playerName:'Mira',region,creation:{origin:'commoner',discipline,nativeHistory:'experienced'}});
const openingReceipts=s=>Object.entries(s.history).filter(([k])=>/^foundation-player-native-\d+$/.test(k)).map(([,h])=>h.result);

test('Valedorn academic preparation earns actual admission under the steep professional law',()=>{
 const s=trainedOpening('arcane','valedorn'),academy=s.organisations['valedorn-academy'],course=s.targets['valedorn-public-preparation'];
 // Reuse this real opening and its registered curricula. Historical
 // preparation is a successful work estimate, not a live time gate.
 let previous=Infinity;
 for(const grade of ['F','E','D','C','B','A','S','SS']){
  const entries=conventionalGuildCurriculum(s,'arcane',grade);
  assert.equal(entries.at(-1).native.circle,15);
  let hours=0,marginal=0;
  for(const entry of entries){
   const step=entry.hours-hours;
   assert.ok(step>marginal,JSON.stringify({grade,circle:entry.native.circle,step,marginal}));
   hours=entry.hours;marginal=step;
  }
  assert.ok(hours<previous);previous=hours;
 }
 const required=academy.academy.paths.find(p=>p.kind==='professional'&&p.subject==='research').minimum;
 const receipts=openingReceipts(s),admission=receipts.find(r=>r.institution?.admission);
 assert.ok(course.progress>12);
 assert.equal(s.actors.a.career.scholarship.mastery.research,required);
 assert.equal(admission.institution.admission.path,'professional');
 assert.equal(admission.institution.coinDelta,-academy.academy.tuition);
 assert.ok(academy.members.a);assert.equal(s.actors.a.location,'valedorn-capital');
 assert.ok(receipts.some(r=>r.arcaneCultivation?.kind==='ignite'&&r.success));
 assert.ok(s.arcane.a.study.flame>0);assert.equal(s.arcane.a.circle,0);assert.deepEqual(s.arcane.a.spells,{});
 validate(s);
});

test('personal openings pay for Soul, Genesis and Covenant work before attempting proofs',()=>{
 const soul=trainedOpening('soul','valedorn');
 assert.ok(soul.souls.a.perception>0&&soul.souls.a.open.includes('facet-1'));
 assert.deepEqual(soul.souls.a.proofs,['awaken']);
 const genesis=trainedOpening('transmutation','elaris'),g=genesis.transmutation.a;
 const purchases=genesis.targets['buy-genesis-nutrient-fruit'],entries=openingReceipts(genesis).flatMap(r=>r.transmutation?[r.transmutation]:[]);
 assert.equal(purchases.progress,1);assert.equal(genesis.goods.stocks.a[purchases.goods.item]??0,0);
 assert.equal(entries.find(x=>x.kind==='nourish').consumed.amount,purchases.goods.quantity);
 assert.equal(g.gcu,entries.reduce((n,x)=>n+x.gcuDelta,0));assert.ok(g.study.vital>0);
 assert.deepEqual(g.proofs,['perception']);
 const pact=trainedOpening('covenant','elaris'),c=pact.covenant.a;
 assert.ok(c.study.communication>0&&c.open.includes('facet-1'));
 assert.equal(c.cru,openingReceipts(pact).reduce((n,r)=>n+(r.covenant?.cruDelta??0),0));
 assert.equal(c.perceived,'root-echo');assert.deepEqual(c.proofs,['perception']);
 for(const s of [soul,genesis,pact])validate(s);
});

test('an experienced Runic opening pays for eligible glyph study without an automatic Order',()=>{
 const s=trainedOpening('runic','asteria'),m=s.runic.a;
 assert.ok(s.targets['continental-runic-warm'].progress>2);
 assert.ok(m.study['thermal-warm']>0);assert.equal(m.order,0);assert.deepEqual(m.patterns,{});
 assert.equal(s.targets['continental-runic-precision'].progress,0);validate(s);
});

test('Arcane practice pays for interactions in the actual formula and preserves earlier law receipts',()=>{
 const s=make();place(s);
 const law='foundation-arcane',l=s.arcaneLaws[law],spell={law,name:'Sunlit lance',components:['light','lance'],seconds:4};
 registerArcane(s,{arcaneSpells:{sun:spell},arcaneEnroll:{a:{law,talent:{group:'arcane',disciplines:['arcane'],profile:'B'}}}});
 const old=structuredClone(l);delete old.linkPractice;
 assert.equal(spellPracticeRequired(old,spell),1440);
 assert.equal(spellPracticeRequired(l,spell),l.mastery+l.linkPractice);
 const trio={...spell,components:[...spell.components,'focus']};
 assert.equal(spellPracticeRequired(l,trio)-spellPracticeRequired(old,trio),3*l.linkPractice);
 const past=structuredClone(s);past.arcaneLaws[law]=old;
 developHistoricalArcane(past,'a',{circle:0,learnedSpells:['sun']});validate(past);
 assert.equal(past.arcane.a.spells.sun.practice,1440);
 assert.equal(arcaneView(past,'a').arcane.spells.sun.requiredPractice,1440);
 developHistoricalArcane(s,'a',{circle:0,learnedSpells:[],studiedPrinciples:spell.components});
 for(const kind of ['circulate','weave-spell','practice-spell','prove-spell']){
  const effort=['circulate','practice-spell'].includes(kind)?{effort:6}:{};
  s.targets[kind]={location:realm,progress:0,arcane:{law,kind,seconds:120,dc:1,...effort,...(kind==='circulate'?{}:{subject:'sun'})}};
 }
 validate(s);
 const act=(state,id)=>{
  const o=action(state,id,'cultivate-arcane');assert.equal(o.result.status,'committed',JSON.stringify(o.result));
  assert.equal(o.result.success,true);validate(o.state);return o.state;
 };
 const ready=act(act(s,'circulate'),'weave-spell'),plan=prepareArcane(ready,{actorId:'a'},ready.targets['practice-spell']);
 const required=spellPracticeRequired(l,spell);
 assert.equal(plan.sustainedRemaining,required);
 const trained=act(ready,'practice-spell');
 assert.equal(ready.actors.a.mana-trained.actors.a.mana,plan.action.cost);
 assert.equal(trained.time-ready.time,plan.action.seconds);
 assert.equal(arcaneView(trained,'a').arcane.spells.sun.requiredPractice,required);
 assert.deepEqual(trained.arcane.a.spells.sun,{practice:plan.gain,proven:false});
 assert.equal(action(trained,'prove-spell','cultivate-arcane').result.status,'rejected');
});
