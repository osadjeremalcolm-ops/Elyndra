import test from 'node:test';
import assert from 'node:assert/strict';
import {fixture} from './engine.mjs';
import {ordinaryHuman} from './living-actor.mjs';
import {skillContext} from './contextual-checks.mjs';
import {progress,skillStage,skillTier} from './skill-practice.mjs';
import {evaluateRequirements,validRequirements} from './technique-requirements.mjs';
import {movementStage} from './fighting-styles.mjs';
import {contextualWindows,actionWindows} from './system-windows.mjs';

test('the named practice ladder keeps every existing practical threshold and the separate contact ladder',()=>{
 const names=['Novice','Initiate','Apprentice','Adept','Expert','Master'];
 for(const [tier,points] of [0,3,10,25,60,150].entries()){
  const e=progress({successes:Math.floor(points/2),setbacks:points%2});
  assert.equal(e.bonus,tier);
  assert.equal(skillStage(e.bonus),names[tier]);
  assert.equal(skillTier(names[tier]),tier);
 }
 assert.deepEqual([0,1,2,3,4].map(k=>movementStage(k,true)),['Proven','Practised','Skilled','Expert','Mastered']);
 assert.equal(movementStage(0,false),'Unproven');
 assert.equal(skillStage(6),undefined);
 const v={revision:7,time:1,practicalSkills:[{skill:'footwork',bonus:4,practice:92,next:150},{skill:'balance',bonus:3,practice:43,next:60}]};
 const record=contextualWindows(v,{records:['skills']}).windows[0];
 assert.deepEqual(record.rows.map(x=>x.value),['Expert · +4 · 92 / 150','Adept · +3 · 43 / 60']);
 const paid={status:'committed',roll:16,total:18,dc:13,success:true,check:{skill:'balance',outcome:'win',band:'clear',parts:{practice:2},
  modifier:2,learning:{gained:2,practice:26,bonus:3,next:60}}};
 const prior=structuredClone(paid);
 assert.match(JSON.stringify(actionWindows(paid)),/bonus now \+3 \(Adept\)/);
 assert.deepEqual(paid,prior);
});

test('skill and resource names are strict aliases, never substituted for percentages, realms or access',()=>{
 const s={actors:{a:{proficiency:3}},checkProfiles:{a:{specialties:['balance']}},history:{}};
 const named={mandatory:{skills:{balance:'Adept'},resources:{control:'Initiate'}},recommended:{quality:{purity:70}}};
 const numbered={mandatory:{skills:{balance:3},resources:{control:1}},recommended:{quality:{purity:70}}};
 const a=evaluateRequirements(s,'a',named,'martial');
 assert.ok(validRequirements(named,'martial'));
 assert.deepEqual(a,evaluateRequirements(s,'a',numbered,'martial'));
 assert.equal(a.ready,false);
 assert.equal(a.rows[0].currentStage,'Adept');
 assert.equal(a.rows[0].minimumStage,'Adept');
 assert.equal(a.missing[0].minimumStage,'Initiate');
 assert.equal(Object.hasOwn(a.missing[0],'currentStage'),false);
 assert.equal(Object.hasOwn(a.rows.at(-1),'minimumStage'),false);
 assert.equal(validRequirements({mandatory:{quality:{purity:'Expert'}}},'martial'),false);
 for(const stage of ['Novice','3','Pinnacle','Vital Awakening','toString',null,6,[]]){
  assert.equal(validRequirements({mandatory:{skills:{balance:stage}}},'martial'),false);
 }
});

test('practice stage in the private skill read stays distinct from a strong background',()=>{
 const s=fixture();
 s.actors.a.living=ordinaryHuman('Courier');
 s.checkProfiles={a:{specialties:['balance']}};
 const read=skillContext(s,'a',{skill:'balance'});
 assert.equal(read.practice,null);
 assert.equal(read.practiceStage,'Novice');
 assert.equal(read.nextStage,'Initiate');
 assert.equal(read.contribution.parts.specialty,s.actors.a.proficiency);
});

test('only one selected record carries local Aether, with no source identities or ordinary panel changes',()=>{
 const base={time:120,revision:1,martial:{awake:true,open:[]},runic:{order:{name:'Initiate'}}};
 const v={...base,worldSource:{name:'Aether',density:120,potential:140,equilibrium:105,trend:'falling',occupants:['private-actor']}};
 for(const options of [{scene:'training'},{records:['martial']},{records:['martial','runic','geography']},
  {scene:'exploration',jurisdiction:{kind:'unassigned'}}]){
  const windows=contextualWindows(v,options).windows;
  const source=windows.flatMap(w=>w.sections??[]).filter(x=>x.title==='Local Aether');
  assert.equal(source.length,1);
  assert.deepEqual(source[0].rows.map(x=>x.value),['120% · falling','140%','105%']);
  assert.doesNotMatch(JSON.stringify(windows),/private-actor/);
  if(options.scene==='exploration'||options.records?.includes('geography'))
   assert.equal(windows.find(x=>x.kind==='geography').sections[0],source[0]);
 }
 for(const options of [{scene:'dialogue'},{scene:'ordinary'},{scene:'training',hidden:['geography']},{records:['skills']}]){
  assert.deepEqual(contextualWindows(v,options),contextualWindows(base,options));
 }
});

test('Aether work reports the local change once and only shows wear actually incurred by the player',()=>{
 const work={densityBefore:98,density:98,potentialBefore:100,potential:103,kind:'plant',trend:'rising'};
 const r={status:'committed',revision:5,success:true,elapsed:60,aetherWork:work};
 const print=x=>actionWindows(x).windows.flatMap(p=>p.rows);
 assert.deepEqual(print(r),[{label:'Aether planting',value:'98% · rising'},{label:'Local potential',value:'100% → 103%'}]);
 assert.deepEqual(print({...r,npcAction:{actorId:'other'}}),[]);
 const wear={item:'private-id',remaining:4,maximum:10,wear:2};
 const failed=print({...r,success:false,aetherWork:{kind:'array',wear}});
 assert.deepEqual(failed,[{label:'Aether array',value:'Unsuccessful'},{label:'Array durability',value:'4 / 10'}]);
 const weave=print({...r,aetherWork:{...work,kind:'weave',density:99,potential:100}});
 assert.deepEqual(weave,[{label:'Aether weaving',value:'98% → 99% · rising'}]);
});
