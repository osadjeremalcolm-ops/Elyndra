import test from 'node:test';
import assert from 'node:assert/strict';
import {fixture,currentFixture} from './engine.mjs';
import {emptyWorld} from './world-registry.mjs';
import {fightingDevelopment} from './fighting-development.mjs';
import {ordinaryHuman} from './living-actor.mjs';
import {skillContext} from './contextual-checks.mjs';
import {ordinaryProgress,ordinaryTier,skillStage,skillTier,maxSkillTier,advancement,verifyPractice} from './skill-practice.mjs';
import {evaluateRequirements,validRequirements} from './technique-requirements.mjs';
import {movementStage} from './fighting-styles.mjs';
import {contextualWindows,actionWindows} from './system-windows.mjs';

test('the named practice ladder keeps every existing practical threshold and the separate contact ladder',()=>{
 const names=['Novice','Initiate','Apprentice','Adept','Expert','Virtuoso','Master','Grandmaster','Sage','Transcendent','Pinnacle'];
 const steps=[0,3,10,25,60,150,900,4500,18000,72000,288000];
 for(const [tier,points] of steps.entries()){
  const e=ordinaryProgress({successes:Math.floor(points/2),setbacks:points%2});
  assert.equal(e.bonus,Math.min(5,tier));
  assert.equal(e.next,steps[tier+1]??null);
  if(tier)assert.equal(ordinaryTier(points-1),tier-1);
  assert.equal(skillStage(ordinaryTier(e.practice)),names[tier]);
  assert.equal(skillTier(names[tier]),tier);
  if(tier){
   const terms={mandatory:{skills:{footwork:names[tier]},resources:{circulation:tier}}};
   assert.ok(validRequirements(terms,'martial'));
  }
 }
 assert.deepEqual([0,1,2,3,4].map(k=>movementStage(k,true)),['Proven','Practised','Skilled','Expert','Mastered']);
 assert.equal(movementStage(0,false),'Unproven');
 assert.equal(maxSkillTier,10);
 assert.equal(skillStage(11),undefined);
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
 for(const stage of ['Novice','3','Vital Awakening','toString',null,11,[]]){
  assert.equal(validRequirements({mandatory:{skills:{balance:stage}}},'martial'),false);
 }
});

test('a capped legacy receipt preserves its exact award and cannot substitute a later threshold or bonus',()=>{
 const key='a:balance',old=ordinaryProgress({successes:74,setbacks:0});
 const {learning}=advancement(old,true);
 assert.deepEqual(learning,{gained:2,practice:150,bonus:5,next:900});
 const verify=changes=>{
  const records=new Map([[key,old]]);
  verifyPractice(records,{actorId:'a',skill:'balance',parts:{practice:4},practice:148,learning:{...learning,...changes}},true,true);
  return records.get(key);
 };
 assert.deepEqual(verify({next:null}),verify({}));
 for(const change of [{next:4500},{next:null,gained:3},{practice:900},{next:null,bonus:6}]){
  assert.throws(()=>verify(change),/invalid skill practice/);
 }
});

function practiceLedger(wins){
 const s=currentFixture('named-mastery');
 s.world=emptyWorld('gm');
 s.actors.a.living=ordinaryHuman('Student');
 Object.assign(s.actors.a.living.health,{stamina:100,maxStamina:100});
 s.targets.board={location:'yard',context:{description:'Balance across a narrow beam'}};
 for(let i=1;i<=wins;i++)s.history['lesson-'+i]={result:{revision:i,status:'committed',success:true,elapsed:90,roll:16,total:21,dc:18,
  check:{actorId:'a',skill:'balance',targetId:'board',outcome:'win',band:'clear',parts:{}}}};
 return s;
}
test('Master needs the real practice total even from a gifted background. The roll stays at +5',()=>{
 const gate={mandatory:{skills:{balance:'Master'}}},s=practiceLedger(450);
 const pupil=practiceLedger(449);
 pupil.actors.a.proficiency=10;pupil.checkProfiles={a:{specialties:['balance']}};
 assert.equal(evaluateRequirements(pupil,'a',gate).ready,false);
 assert.equal(evaluateRequirements(s,'a',gate).ready,true);
 assert.equal(evaluateRequirements(s,'a',{mandatory:{skills:{balance:'Grandmaster'}}}).ready,false);
 const x=skillContext(s,'a',{skill:'balance'});
 assert.equal(x.practiceStage,'Master');assert.equal(x.nextStage,'Grandmaster');
 assert.equal(x.contribution.parts.practice,5);
 const windows=contextualWindows({revision:450,time:50000,practicalSkills:[x.practice]},{records:['skills']}).windows;
 assert.equal(windows[0].rows[0].value,'Master · +5 · 900 / 4500');
 const {learning}=advancement(ordinaryProgress({successes:449,setbacks:0}),true);
 const receipt={status:'committed',success:true,roll:16,total:21,dc:18,
  check:{skill:'balance',outcome:'win',band:'clear',parts:{practice:5},modifier:5,learning}};
 const notice=actionWindows(receipt).windows[0];
 assert.equal(notice.rows.at(-1).value,'+2 · Master');
 assert.equal(notice.practice.next,4500);
});

test('a known high foundation can motivate a corrective drill beyond +5 until the named requirement is met',()=>{
 const s=practiceLedger(75),a=s.actors.a;
 a.controller='world';a.agency={personality:{ambition:75,diligence:70,caution:60,compassion:40,sociability:50},
  relationships:{},goals:[],memory:[],consents:[],shareable:[],carePolicy:'trusted'};
 const move={id:'step',name:'Swallow Turn',form:'evasion',skill:'footwork',role:'pupil',seconds:120,
  intensity:1,win:[],loss:[],foundations:{mandatory:{skills:{balance:'Master'}}}};
 s.world.facts['fact-step']={kind:'fact',revision:0,method:{kind:'fighting',author:'a',name:'Heron',starts:['step'],limit:1,moves:[move]}};
 const offered=()=>Object.values(fightingDevelopment(s,'a',v=>v[1].context.check.skill,{threats:new Set(),trails:[]}).targets)
  .some(t=>t.context?.check?.skill==='balance');
 assert.equal(offered(),false);
 a.knowledge.push('fact-step');assert.equal(offered(),true);
 move.foundations.mandatory.skills.balance='Virtuoso';assert.equal(offered(),false);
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
