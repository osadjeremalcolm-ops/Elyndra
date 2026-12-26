import test from 'node:test';
import assert from 'node:assert/strict';
import {currentFixture,resolveCurrent,validate} from './engine.mjs';
import {ordinaryHuman} from './living-actor.mjs';
import {emptyWorld} from './world-registry.mjs';
import {ordinarySkillView} from './contextual-checks.mjs';
import {closeTraining,contactSkill} from './close-combat.mjs';
import {actionWindows} from './system-windows.mjs';

function yard(){
 const s=currentFixture('local-fighting');
 s.world=emptyWorld('gm');
 s.actors.a.living=ordinaryHuman('Visitor');
 s.actors.b={...structuredClone(s.actors.a),controller:'guest',living:ordinaryHuman('Partner')};
 for(const a of Object.values(s.actors))Object.assign(a.living.health,{stamina:100,maxStamina:100});
 return s;
}
function offer(s,id,check,combat,dc=12){
 const context={actorId:'a',description:'A contested exercise',uses:1,seconds:5,cost:1,
  requiresKnowledge:[],successFacts:[],dc,...(check?{check}:{})};
 s.targets[id]={location:'yard',context,progress:0,...(combat?{combat}:{})};
}
function strike(s,id,extra={}){
 offer(s,id,null,{kind:'strike',damageKind:'kinetic',opponent:'b',damage:1,requires:['grip','movement'],...extra},1);
}
function act(s,targetId){
 const q={requestId:'exercise-'+s.revision,actorId:'a',expectedRevision:s.revision,campaignId:s.campaignId,
  rulesVersion:s.rulesVersion,intent:'attempt',targetId};
 const before=structuredClone(s),o=resolveCurrent(s,q,'player');
 assert.equal(o.result.status,'committed',JSON.stringify(o.result));
 assert.deepEqual(before,s);validate(o.state);
 const replay=resolveCurrent(o.state,q,'player');
 assert.deepEqual(replay.result,o.result);assert.equal(replay.state,o.state);
 return o;
}
function arm(s,name='Practice sword'){
 s.goods={items:{item:{kind:'weapon',name,functionalProperties:{'weapon-kinetic':3,'durability-max':30,'durability-wear':1}}},
  stocks:{a:{item:1}},recipes:{},equipment:{a:{weapon:'item'}}};
}
test('an ordinary fighter learns once across drills, a contested blow and a later lesson',()=>{
 let s=yard();
 offer(s,'first',{skill:'unarmed'});offer(s,'later',{skill:'unarmed'});
 strike(s,'second');strike(s,'third');
 s.rng=123456789;
 const lesson=act(s,'first');assert.equal(lesson.result.check.attribute,'dexterity');
 assert.equal(lesson.result.check.learning.gained,2);s=lesson.state;
 const out=act(s,'second'),r=out.result;
 assert.equal(r.elapsed,5);assert.equal(r.check,undefined);assert.ok(r.staminaDelta<0);
 assert.equal(r.combat.fighting.practice,2);assert.equal(r.combat.fighting.bonus,0);
 assert.equal(r.combat.fighting.learning.bonus,1);
 assert.equal(r.total-r.roll,4);
 const shown=JSON.stringify(actionWindows(r));
 assert.match(shown,/unarmed practice/i);
 const reloaded=JSON.parse(JSON.stringify(out.state));
 reloaded.history=Object.fromEntries(Object.entries(reloaded.history).reverse());
 validate(reloaded);
 const next=act(reloaded,'third').result;
 assert.equal(next.combat.fighting.bonus,1);assert.equal(next.total-next.roll,5);
 const drill=act(reloaded,'later').result;
 assert.equal(drill.check.parts.practice,1);
 assert.equal(closeTraining(reloaded,'a','swordsmanship').practice,0);
 assert.equal(reloaded.martial?.a,undefined);
 for(const change of [x=>x.learning.gained++,x=>x.practice++,x=>x.skill='axes',x=>x.actorId='b',x=>x.bonus++]){
  const bad=structuredClone(reloaded);change(bad.history['exercise-1'].result.combat.fighting);
  assert.throws(()=>validate(bad),/practice|fighting/);
 }
});
test('misses teach within existing setback limits, guaranteed and impossible blows do not',()=>{
 let s=yard();s.rng=1;
 strike(s,'first');strike(s,'second');
 const miss=act(s,'first');assert.equal(miss.result.success,false);
 assert.equal(miss.result.combat.fighting.learning.gained,1);
 const retry=miss.state;retry.rng=1;
 const again=act(retry,'second');assert.equal(again.result.success,false);
 assert.equal(again.result.combat.fighting.learning,undefined);
 assert.equal(closeTraining(again.state,'a','unarmed').practice,1);
 for(const id of ['a','b']){
  s=yard();s.actors[id].attribute=100;strike(s,'hit');
  const o=act(s,'hit');assert.equal(o.result.success,id==='a');
  assert.equal(o.result.combat.fighting.learning,undefined);
  assert.deepEqual(ordinarySkillView(o.state,'a'),{});
 }
});
test('a weapon uses the stronger matching background, alongside its own output and wear',()=>{
 const s=yard();arm(s);strike(s,'cut',{weapon:true});
 s.checkProfiles={a:{specialties:['swordsmanship']}};
 s.economy={currencyUnit:'copper',balances:{a:0},professions:{
  guard:{skills:['swordsmanship'],qualifications:[],levels:[{cp:0,title:'Guard'}]}}};
 s.actors.a.career={guard:{cp:0,skills:['swordsmanship'],qualifications:[],reputation:0,mastery:{swordsmanship:40}}};
 const {result:r,state}=act(s,'cut');
 assert.equal(r.combat.fighting.bonus,4);assert.equal(r.total-r.roll,8);
 assert.equal(r.combat.weapon.bonus,3);assert.ok(r.combat.weapon.integrity);
 assert.equal(closeTraining(state,'a','swordsmanship').practice,2);
 assert.equal(closeTraining(state,'a','unarmed').practice,0);
 const spear=structuredClone(s);spear.goods.items.item.name='Practice spear';
 const other=act(spear,'cut').result;
 assert.equal(other.combat.fighting.skill,'polearms');assert.equal(other.total-other.roll,4);
 assert.equal(r.combat.damage,other.combat.damage);
});
test('wrestling contests both participants and distinguishes yielding or a remote restraint',()=>{
 const s=yard();
 s.checkProfiles={a:{specialties:['wrestling']},b:{specialties:['wrestling']}};
 s.actors.a.combatCoordinates={location:'yard',x:0,y:0};s.actors.b.combatCoordinates={location:'yard',x:1,y:0};
 const control=mode=>({kind:'control',mode,opponent:'b',repeatable:true,requires:mode==='surrender'?[]:['grip','movement']});
 offer(s,'lock',null,control('grapple'),1);
 offer(s,'yield',null,control('surrender'),1);
 Object.assign(s.targets.yield.context,{seconds:1,cost:0});
 const r=act(s,'lock').result;
 assert.equal(r.combat.fighting.skill,'wrestling');assert.equal(r.total-r.roll,6);
 assert.equal(r.dc,16);assert.equal(r.combat.fighting.learning.gained,2);
 assert.equal(act(s,'yield').result.combat.fighting,undefined);
 assert.equal(contactSkill(s,{combat:control('bind-intent')}),null);
});
test('mobile footwork helps close defence only and discloses no opposing skill record',()=>{
 const s=yard();strike(s,'strike');
 const dc=act(s,'strike').result.dc;
 s.checkProfiles={b:{specialties:['footwork']}};
 const r=act(s,'strike').result;
 assert.equal(r.dc,dc+2);assert.doesNotMatch(JSON.stringify(r.combat),/footwork/);
 s.actors.b.living.health.stamina=0;
 assert.equal(act(s,'strike').result.dc,dc);
 for(const extra of [{reach:3},{damageKind:'magical'},{kind:'area'},{naturalForm:true},{hunterKit:true}])
  assert.equal(contactSkill(s,{combat:{...s.targets.strike.combat,...extra}}),null);
});
test('new drills have physical defaults and preserve older explicit skill definitions',()=>{
 for(const [skill,attribute] of Object.entries({unarmed:'dexterity',polearms:'dexterity',axes:'strength',
   'blunt-weapons':'strength','short-blades':'dexterity','close-weapons':'dexterity'})){
  const s=yard();offer(s,'lesson',{skill});offer(s,'old',{skill,attribute:'constitution'});
  const lesson=act(s,'lesson');
  assert.equal(lesson.result.check.attribute,attribute);
  assert.equal(act(lesson.state,'old').result.check.attribute,'constitution');
 }
});
test('a hybrid taking down a peer with a physical skill cannot turn the victory into unrelated Martial credit',async()=>{
 const {recordPursuit}=await import('./pursuit-learning.mjs');
 const s=yard();
 s.arcane={a:{circle:3}};s.martial={a:{proofs:['foundation']}};
 const q={actorId:'a',requestId:'contact',intent:'attempt'};
 const r={success:true,elapsed:2,combat:{hit:true,incapacitated:true,opponent:'b',fighting:{skill:'swordsmanship'}}};
 recordPursuit(s,q,{},r);assert.equal(r.pursuit,undefined);
 r.combat.reinforcement={system:'arcane',prepaid:true,addedResistance:3};
 recordPursuit(s,q,{},r);assert.equal(r.pursuit,undefined);
 r.combat.reinforcement.addedReflexes=2;
 recordPursuit(s,q,{},r);assert.equal(r.pursuit.discipline,'arcane');
 assert.equal(s.actors.a.pursuitLearning.martial,undefined);
});
