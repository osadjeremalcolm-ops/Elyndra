import test from 'node:test';
import assert from 'node:assert/strict';
import {resolveCurrent,validate} from './engine.mjs';
import {estateWorld,step,scope,perform,register} from './estate-charters.fixture.mjs';
import {localDesk} from './family-support.mjs';
import {prepareRecords,applyRecords} from './court-records.mjs';
import {extract,channel,neighbours,day} from './sovereign-diplomacy.mjs';
import {diplomacyView,diplomaticChoices} from './diplomatic-actions.mjs';
import {heritageFoundation} from './starting-world-heritage.mjs';
import {faithFoundation} from './starting-world-faiths.mjs';
import {soulFoundation} from './world-native-integration.mjs';
import {spatialLifeFoundation} from './world-native-spatial-life.mjs';
import {divineFoundation} from './starting-world-divine.mjs';
import {martialProductionFoundation} from './world-martial-law.mjs';

const move=(s,targetId)=>step(s,{actorId:'a',intent:'move',targetId}).state;
const act=(s,id,inputs)=>perform(s,id,inputs).state;
const action=(mission,kind)=>({kind,mission,round:1});
const introduce={kind:'introduce-court',other:'crown'};
const draft=term=>({kind:'draft-accord',other:'crown',term});
function blocked(s,actorId,inputs){
 const q={...scope(s),intent:'enterprise',targetId:localDesk(s,actorId),actorId,inputs};
 const out=resolveCurrent(s,q,s.actors[actorId].controller);
 assert.equal(out.result.status,'rejected');assert.equal(out.state,s);
}
function isolated(){
 const s=estateWorld(false),p=s.politicalGeography.provinces.manor;
 p.sovereign='house';delete p.administration;
 // The traveller knows a private crossing. Royal couriers do not.
 s.world.facts['fact-crossing']={entityId:'yard',text:'A footpath crosses the estuary at ebb tide.',kind:'fact',discovery:'narrative',revision:0};
 s.actors.a.knowledge.push('fact-crossing');
 s.targets.road.travel.knowledge=s.targets.back.travel.knowledge='fact-crossing';
 const n=register(s,{courtGovernment:{version:1,seats:{manor:{form:'crown'},court:{form:'crown'}}},
  diplomacy:{version:1,capitals:{house:'manor',crown:'court'}}});
 for(const [province,id,loc] of [['court','c','port'],['manor','b','yard']])
  applyRecords(n,id,province,loc,prepareRecords(n,id,province,loc,0));
 validate(n);
 return n;
}
function visit(){
 const home=isolated();
 assert.equal(neighbours(home,'house').size,0);assert.equal(channel(home,'house','crown'),undefined);
 blocked(home,'b',draft('exchange'));blocked(home,'a',introduce);
 const s=move(home,'road');
 const read=act(s,'a',{kind:'consult-register',province:'court'});
 assert.equal(extract(read,'a','crown').reader,'a');
 assert.deepEqual(extract(read,'a','crown').guide.neighbours,[]);
 assert.equal(extract(read,'d','crown'),undefined);
 const n=move(read,'back');
 blocked(n,'d',introduce);
 const m=act(n,'a',introduce);
 assert.equal(m.diplomacy.introductions.house.crown,m.revision);
 assert.equal(m.diplomacy.introductions.crown,undefined);
 assert.deepEqual(m.actors.b.knowledge,home.actors.b.knowledge);
 blocked(m,'a',introduce);
 return act(m,'a',{kind:'consult-register',province:'manor'});
}
function seal(s,term){
 const start=perform(s,'b',draft(term)),k=start.result.finance.mission;
 const n=start.state;n.time+=3600;
 const sent=perform(n,'b',action(k,'send-accord'));
 assert.equal(sent.result.finance.delivery,0);
 return {s:sent.state,k};
}
function sign(s,k){
 const carried=act(s,'a',action(k,'carry-accord'));
 const there=move(carried,'road');
 assert.equal(there.diplomacy.missions[k].arrives,undefined);
 const n=act(there,'a',action(k,'deliver-accord'));
 assert.equal(n.diplomacy.missions[k].arrives,n.time);
 blocked(n,'c',action(k,'accept-accord'));n.time+=3600;
 return act(n,'c',action(k,'accept-accord'));
}
test('a private crossing permits introductions and personal delivery without creating a public route',()=>{
 const {s,k}=seal(visit(),'trade'),carry=action(k,'carry-accord'),deliver=action(k,'deliver-accord');
 assert.equal(diplomacyView(s,'c'),undefined);
 assert.equal(diplomacyView(s,'d'),undefined);
 assert.deepEqual(diplomaticChoices(s,'a'),[carry]);
 blocked(s,'d',carry);blocked(s,'b',carry);
 const n=act(s,'a',carry);
 assert.deepEqual(diplomacyView(n,'a'),[{label:'Sealed dispatch',value:'For Lake Crown'}]);
 blocked(n,'a',carry);blocked(n,'a',deliver);blocked(n,'c',deliver);
 n.time+=3600;blocked(n,'c',action(k,'accept-accord'));
 const there=move(n,'road'),arrived=act(there,'a',deliver);
 assert.equal(diplomacyView(there,'c'),undefined);
 assert.match(diplomacyView(arrived,'c')[0].value,/Received/);
 assert.ok(there.time>n.time);assert.equal(there.actors.a.location,'port');
 assert.equal(channel(arrived,'house','crown'),undefined);blocked(arrived,'a',deliver);
 assert.equal(arrived.politics?.treaties?.[k],undefined);
 const late=structuredClone(there);late.time=late.diplomacy.missions[k].expires;
 blocked(late,'a',deliver);
});
test('study allowance debits the host once per visitor across both boards, only while the exchange is active',()=>{
 const {s,k}=seal(visit(),'exchange'),claim=action(k,'claim-allowance');
 const signed=sign(s,k);blocked(signed,'a',claim);blocked(signed,'c',claim);
 const scholar=register(signed,{...martialProductionFoundation({progressionDifficulty:'high'}),
  martialEnroll:{a:{law:'foundation-martial',talent:{group:'martial',disciplines:['martial'],profile:'C'}}}});
 const {a,crown}=scholar.economy.balances;
 const paid=act(scholar,'a',claim);
 assert.equal(paid.economy.balances.a,a+2);assert.equal(paid.economy.balances.crown,crown-2);
 assert.deepEqual(paid.martial,scholar.martial);
 blocked(paid,'a',claim);
 const home=move(paid,'back');blocked(home,'a',claim);
 home.time=paid.time+90*day;
 const closed=act(home,'b',action(k,'end-accord'));blocked(closed,'a',claim);
 const repeat=act(home,'a',claim);
 assert.equal(repeat.economy.balances.house,home.economy.balances.house-2);
 assert.equal(repeat.economy.balances.crown,crown-2);assert.equal(repeat.economy.balances.a,a+4);
});
test('sanctuary relief counts savings and requires a funded treasury',()=>{
 const {s,k}=seal(visit(),'refuge'),claim=action(k,'claim-allowance');
 const n=sign(s,k);blocked(n,'a',claim);
 const saved=act(n,'a',{kind:'save-coins',amount:3});
 assert.equal(saved.economy.balances.a,0);blocked(saved,'a',claim);
 n.economy.balances.a=0;
 const empty=structuredClone(n);empty.economy.balances.crown=1;blocked(empty,'a',claim);
 const paid=act(n,'a',claim);assert.equal(paid.economy.balances.a,2);
 assert.equal(paid.economy.balances.crown,n.economy.balances.crown-2);
 blocked(paid,'a',claim);
});

test('each native school may use a study exchange without granting its student another path',()=>{
 const {s,k}=seal(visit(),'exchange'),claim=action(k,'claim-allowance'),signed=sign(s,k);
 const high={progressionDifficulty:'high'};
 const {arcaneLaws,runicLaws,items}=heritageFoundation(high);
 const {mysticismLaws}=divineFoundation({batch:()=>({entities:{},facts:{}}),entity:()=>({}),fact:()=>({})},high);
 const {dimensionalLaws,transmutationLaws,items:substrates}=spatialLifeFoundation(high);
 const laws={arcaneLaws,runicLaws,mysticismLaws,dimensionalLaws,transmutationLaws,
   ...faithFoundation(high),...soulFoundation(high)[1]};
 for(const [name,book] of Object.entries(laws)){
  const discipline=name.slice(0,-4),owner=discipline==='soul'?'souls':discipline;
  const law='foundation-'+discipline,talent=discipline==='runic'?'C':{group:discipline,disciplines:[discipline],profile:'C'};
  const school=register(signed,{items:{...items,...substrates},[name]:book,[discipline+'Enroll']:{a:{law,talent}}});
  const paid=act(school,'a',claim);
  assert.deepEqual(paid[owner].a,school[owner].a);
  assert.equal(paid.martial,undefined);
  assert.equal(paid.economy.balances.a,school.economy.balances.a+2);
 }
});
