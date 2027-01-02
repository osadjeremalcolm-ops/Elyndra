import {test} from 'node:test';
import assert from 'node:assert/strict';
import {currentFixture,validate,resolve,inspectOriginalPhysical} from './engine.mjs';
import {liveArcaneSetup,ready} from './arcane-test-fixture.mjs';
import {emptyWorld} from './world-registry.mjs';
import {ordinaryHuman} from './living-actor.mjs';
import {creationLearningApplication,retainedToolCapability} from './material-creation.mjs';
import {professionalPreference} from './professions.mjs';

const emphasis={source:'fact-eve',favor:'voice',sacrifice:'reach'};
const workshop='bellhouse';
const bell={name:'Bell of the Returning Sail',workshop,emphasis};
function opening(s=currentFixture('eve')){
 s.world??=emptyWorld('gm');
 s.world.entities.yard??={kind:'site',name:'Tower',summary:'The old harbour bellhouse',links:[],revision:0};
 for(const [id,text] of [['eve','A mother singing her child home at dusk'],['tide','Three bells on a rising tide']])
  s.world.facts['fact-'+id]={kind:'fact',entityId:'yard',discovery:'narrative',text,revision:0};
 const a=s.actors.a;
 a.living??=ordinaryHuman('Iona');
 a.knowledge.push('fact-eve','fact-tide');
 a.career={chimes:{skills:['tuning'],qualifications:[],reputation:0}};
 s.economy={masteryCurve:2,balances:{a:0,town:20},professions:{chimes:{skills:['tuning'],qualifications:[]}}};
 s.goods={items:{bronze:{name:'Bell bronze',kind:'material',material:{grade:4,rarity:'Common',purity:100,condition:100,
  origin:'Highwater',form:'ingot',properties:{voice:100,reach:100},traits:[]}},bell:{name:'Harbour bell',kind:'tool'}},
  stocks:{a:{bronze:10}},recipes:{cast:{inputs:{bronze:1},outputs:{bell:1},failure:{},tools:{},
   creation:{profession:'chimes',challenge:20,skills:['tuning'],properties:{voice:['bronze'],reach:['bronze']}}}}};
 s.targets[workshop]={location:'yard',progress:0,goods:{kind:'craft',cost:1,seconds:1800,dc:1,uses:10,recipe:'cast'}};
 s.targets.sing={location:'yard',progress:0,profession:{kind:'work',profession:'chimes',cost:0,seconds:3600,dc:1,
  fee:0,wage:2,reputation:0,employer:'town',uses:5,requiresSkills:['tuning'],requiresKnowledge:['fact-eve'],
  requiresQualifications:[],development:{skills:['tuning'],challenge:40,method:'fact-eve'}}};
 validate(s);
 return s;
}
const request=(s,targetId=workshop,inputs)=>({campaignId:s.campaignId,rulesVersion:s.rulesVersion,
 expectedRevision:s.revision,requestId:'action-'+s.revision,actorId:'a',targetId,intent:targetId==='sing'?'work':'craft',...(inputs?{inputs}:{})});
const play=(s,targetId,inputs)=>resolve(s,request(s,targetId,inputs),'player');
const inspect=(s,x=bell)=>inspectOriginalPhysical(s,'a','player',x);

test('inspiration can change the work from the first degree without teaching a secret or replacing material limits',()=>{
 const openingState=opening();
 assert.equal(inspect(openingState).ready,false);
 const first=play(openingState);
 assert.equal(first.result.success,true,JSON.stringify(first.result));
 const s=first.state;
 const raw=JSON.stringify(s);
 const plan=inspect(s);
 assert.equal(plan.ready,true,JSON.stringify(plan));
 assert.deepEqual(plan.emphasis,{favor:'voice',sacrifice:'reach'});
 assert.equal(JSON.stringify(s),raw);
 const {state,result}=play(s,plan.targetId,plan.inputs);
 assert.equal(result.success,true,JSON.stringify(result));
 const made=result.inventory.creation;
 assert.equal(made.properties.voice,made.quality+10);
 assert.equal(made.properties.reach,made.quality-10);
 assert.equal(made.grade,Math.floor(4*made.quality/100));
 assert.equal(retainedToolCapability(state,'a','voice').value,made.properties.voice);
 assert.equal(result.inventory.mastery.tuning.newApplication,true);
 assert.equal(result.inventory.mastery.tuning.experience.earned,75);
 assert.equal(state.time,5400);
 assert.equal(state.goods.stocks.a.bronze,8);
 assert.equal(state.actors.a.mana,98);
 assert.ok(!JSON.stringify(made).includes('fact-eve'));
 assert.ok(state.goods.recipes[made.design].creation.knowledge.includes('fact-eve'));
 validate(JSON.parse(JSON.stringify(state)));
 const forged=structuredClone(state);
 forged.goods.items[made.item].creationRecord.properties.voice++;
 assert.throws(()=>validate(forged),/provenance/);
 assert.equal(inspect(state,{...bell,parent:made.design}).ready,false);
 const renamed=inspect(state,{...bell,name:'The Mariner',emphasis:{...emphasis,source:'fact-tide'}});
 assert.ok(renamed.ready);
 const again=play(state,renamed.targetId,renamed.inputs);
 assert.equal(again.result.inventory.mastery.tuning.experience.earned,60);
 assert.equal(creationLearningApplication(again.state,made.design),creationLearningApplication(again.state,renamed.designId));
 validate(again.state);
});
test('a first demanding use of a known method matters to an apprentice without raising pay or bypassing the next degree',()=>{
 const s=opening(),c=s.actors.a.career.chimes;
 c.mastery={tuning:19};
 c.masteryExperience={tuning:85};
 const p=s.targets.sing.profession;
 const ordinary=structuredClone(s);delete ordinary.targets.sing.profession.development.method;
 const familiar=play(ordinary,'sing');
 assert.equal(familiar.result.occupation.mastery.tuning.after,19);
 const {state,result}=play(s,'sing');
 const x=result.occupation.mastery.tuning;
 assert.equal(x.before,19);
 assert.equal(x.after,20);
 assert.equal(x.newApplication,true);
 assert.equal(x.experience.earned,75);
 assert.equal(result.occupation.coinDelta,familiar.result.occupation.coinDelta);
 assert.equal(state.economy.balances.a,2);
 assert.equal(state.economy.balances.town,18);
 assert.equal(state.actors.a.career.chimes.masteryApplications,undefined);
 const again=play(JSON.parse(JSON.stringify(state)),'sing');
 assert.equal(again.result.occupation.mastery.tuning.newApplication,undefined);
 const original=professionalPreference(s,'a',p);
 assert.ok(original>professionalPreference(ordinary,'a',ordinary.targets.sing.profession));
 const hidden=opening();hidden.actors.a.knowledge=[];
 assert.equal(play(hidden,'sing').result.reason,'professional-knowledge');
 assert.equal(hidden.time,0);
 validate(again.state);
});

test('an inspired design still spends the actual spell and requires the particular caster to know it',()=>{
 const native={system:'arcane',subject:'spell-1',minimum:0,application:'heat'};
 const design={...bell,native};
 const untrained=play(opening(liveArcaneSetup())).state;
 assert.equal(inspect(untrained,design).ready,false);
 const s=play(opening(ready(liveArcaneSetup()))).state;
 const plan=inspect(s,design);
 assert.equal(plan.ready,true,JSON.stringify(plan));
 assert.ok(plan.nativeWork.arcaneMana>0);
 const {state,result}=play(s,plan.targetId,plan.inputs);
 assert.equal(result.success,true,JSON.stringify(result));
 assert.equal(result.spellUse.manaDelta,-plan.nativeWork.arcaneMana);
 const made=result.inventory.creation;
 assert.ok(made.properties.voice>made.properties.reach);
 assert.equal(made.nativeWork.application,native.application);
 assert.equal(made.nativeWork.mana,plan.nativeWork.arcaneMana);
 assert.equal(made.nativeWork.spell,native.subject);
 assert.equal(state.goods.stocks.a.bronze,8);
 validate(JSON.parse(JSON.stringify(state)));
});

test('an emphasis must cost a real property and cannot extract private knowledge or mint power',()=>{
 const s=play(opening()).state;
 for(const bad of [{favor:'mana'},{sacrifice:'voice'},{favor:'mass-kg'},{source:'fact-forgotten'},{bonus:1}])
  assert.equal(inspect(s,{...bell,emphasis:{...emphasis,...bad}}).ready,false);
 const draft=opening(),d=draft.goods.recipes.cast.creation;
 d.emphasis=emphasis;
 assert.throws(()=>validate(draft),/invalid craft emphasis/);
 d.knowledge=['fact-eve'];
 draft.actors.a.knowledge=['fact-tide'];
 assert.equal(play(draft).result.reason,'professional-capability');
 draft.actors.a.knowledge.push('fact-eve');
 draft.goods.items.bronze.material.properties.reach=1;
 const plain=play(draft).result.inventory,made=plain.creation;
 assert.equal(made.properties.reach,0);
 assert.equal(made.properties.voice,made.quality);
 assert.equal(plain.mastery.tuning.newApplication,undefined);
 const failed=opening();
 failed.targets.sing.profession.dc=18;
 const x=play(failed,'sing');
 assert.equal(x.result.success,false);
 assert.equal(x.state.actors.a.career.chimes.masteryApplications,undefined);
 assert.equal(x.state.economy.balances.a,0);
 assert.equal(x.state.time,3600);
});
