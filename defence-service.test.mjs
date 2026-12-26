import test from 'node:test';
import assert from 'node:assert/strict';
import {lockedGameplayOperation} from './gameplay.mjs';
import {validate,resolveCurrent} from './engine.mjs';
import {defenceWorld,warrant} from './defence-world.fixture.mjs';
import {scope,perform,register} from './estate-charters.fixture.mjs';
import {serviceChoices,serviceView,prepareService,applyService,validServiceInputs,validateService} from './defence-service.mjs';
import {territorialConditions} from './territorial-conditions.mjs';
import {localDesk} from './family-support.mjs';
import {historicalMC01} from './martial-mc01.mjs';
import {martialProductionFoundation} from './world-martial-law.mjs';
import {historicalSoul} from './soul.mjs';
import {soulFoundation} from './world-native-integration.mjs';

import {heritageFoundation} from './starting-world-heritage.mjs';
import {academyNativeFoundation} from './starting-world-academy-paths.mjs';
import {spatialLifeFoundation} from './world-native-spatial-life.mjs';
import {divineFoundation} from './starting-world-divine.mjs';
import {faithFoundation} from './starting-world-faiths.mjs';
import {historicalArcane} from './arcane.mjs';
import {historicalRunic} from './runic.mjs';
import {historicalGenesis} from './transmutation.mjs';
import {historicalDimensional} from './dimensional.mjs';
import {historicalCovenant} from './covenant.mjs';
import {historicalMysticism} from './mysticism.mjs';

const high={progressionDifficulty:'high'};
const watch={kind:'watch-defence',district:'town'},support={kind:'support-defence',district:'town'};
const day=86400,hour=3600;
const town=s=>s.civilianSettlements.town;
function open(){
 const s=warrant(defenceWorld());
 town(s).stability=70;town(s).governance.grievances=5;
 return s;
}
const request=(s,id,inputs)=>({...scope(s),actorId:id,intent:'enterprise',targetId:localDesk(s,id),inputs});
function blocked(s,id,inputs){
 const out=resolveCurrent(s,request(s,id,inputs),s.actors[id].controller);
 assert.equal(out.result.status,'rejected');assert.equal(out.state,s);
}
test('a paid, one-hour watch uses one restricted coin and no roll, soldiers, standing or food',()=>{
 const s=register(open(),{courtGovernment:{version:1,seats:{court:{form:'crown'}}},
  diplomacy:{version:1,capitals:{crown:'court'}}});
 const b=s.economy.balances,f=s.economy.militaryFunds.house;
 assert.deepEqual(serviceChoices(s,'a'),[watch,support]);
 assert.deepEqual(serviceChoices(s,'a',true),[]);assert.deepEqual(serviceChoices(s,'c'),[]);
 assert.equal(serviceView(s,'a').length,2);
 const {state:n,result:r}=perform(s,'a',watch);
 assert.equal(n.time-s.time,hour);assert.equal(n.rng,s.rng);assert.equal(r.roll,null);
 assert.equal(n.actors.a.living.health.stamina,s.actors.a.living.health.stamina-30);
 assert.deepEqual(n.economy.balances,{...b,a:b.a+1});
 assert.equal(n.economy.militaryFunds.house,f-1);
 assert.equal(n.economy.circulation.enterprises.mobility.people.a.earned,'1');
 assert.equal(town(n).governance.serviceDays['public-safety'],Math.floor(n.time/day));
 assert.equal(town(n).allocated,town(s).allocated);assert.equal(town(n).resident,town(s).resident);
 assert.deepEqual(n.militaryUnits,s.militaryUnits);assert.deepEqual(n.goods.stocks,s.goods.stocks);
 assert.deepEqual(n.organisations,s.organisations);
 assert.equal(territorialConditions(n,'yard','d').watch,true);
 blocked(n,'a',support);blocked(n,'d',watch);
 assert.deepEqual(serviceChoices(n,'d'),[support]);
 const m=perform(n,'d',support).state;
 assert.equal(town(m).stability,town(n).stability+1);
 assert.equal(town(m).governance.grievances,4);
 assert.equal(m.economy.militaryFunds.house,f-2);
 m.time+=day;
 assert.deepEqual(serviceChoices(m,'a'),[watch,support]);
 const renewed=perform(m,'a',support).state;
 assert.equal(renewed.territorialDefence.service.a.day,1);
 blocked(renewed,'a',watch);blocked(renewed,'d',support);
});
test('service needs a full live warrant, a free shift, an adult and an affordable wage',()=>{
 const s=open();blocked(defenceWorld(),'a',watch);
 const issued=s.territorialDefence.districts.town.warrant;
 for(const change of [
  n=>n.time=issued.until-hour,n=>n.time=issued.until,
  n=>n.lifecycles.a.ageSeconds=12*365*day,n=>n.economy.militaryFunds.house=0,
  n=>n.actors.a.living.health.stamina=1,n=>n.actors.a.location='port'
 ]){
  const n=structuredClone(s);change(n);
  assert.deepEqual(serviceChoices(n,'a'),[]);blocked(n,'a',watch);
 }
 const prior=structuredClone(s);
 assert.equal(serviceChoices(s,'b').length,0);
 assert.equal(validServiceInputs(request(s,'a',{kind:['watch-defence'],district:'town'})),false);
 town(prior).governance.serviceDays['public-safety']=Math.floor(prior.time/day);
 blocked(prior,'a',watch);
 const q={...request(s,'a',watch),requestId:'quoted-watch'},p=prepareService(s,q,s.targets[q.targetId]);
 const spent=structuredClone(s);spent.time+=hour;spent.economy.militaryFunds.house=0;
 assert.throws(()=>applyService(spent,q,p),/stale defence shift/);
 assert.equal(spent.economy.balances.a,s.economy.balances.a);
 const n=perform(s,'d',watch).state,before=structuredClone(n);
 assert.throws(()=>applyService(n,q,p),/stale defence shift/);assert.deepEqual(n,before);
 const corrupt=structuredClone(n);
 corrupt.territorialDefence.service.d.kind='support-defence';
 assert.throws(()=>validateService(corrupt),/invalid defence service/);
 for(const injected of [{wage:5},{worker:'d'},{unit:'militia'},{discipline:'godhood'},{discipline:'soul'}])
  assert.equal(validServiceInputs(request(s,'a',{...watch,...injected})),false);
});
test('a volunteer can choose service without displacing existing duties or obligating a player',()=>{
 const s=open(),a=s.actors.d;
 a.controller='world';
 a.agency={personality:{ambition:40,compassion:75,diligence:80,caution:55,sociability:60},
  goals:[],relationships:{},memory:[],consents:[],shareable:[],carePolicy:'open',routine:{interval:3600,nextAt:s.time}};
 assert.equal(serviceChoices(s,'d',true).length,1);
 const q={...scope(s),actorId:'c',targetId:'wait-period-10800',intent:'wait'};
 const out=lockedGameplayOperation(s,q,'c',{worldTurns:5,maxSeconds:10800});
 assert.equal(out.result.status,'committed');validate(out.state);
 assert.equal(out.state.time-s.time,3*hour);
 assert.equal(out.state.territorialDefence.service.d.kind,'watch-defence');
 assert.equal(out.state.economy.balances.d,s.economy.balances.d+1);
 assert.equal(out.state.territorialDefence.service.a,undefined);
 a.agency.goals.push({intent:'work',done:false});assert.deepEqual(serviceChoices(s,'d',true),[]);
 a.agency.goals=[];a.agency.personality.diligence=5;
 assert.deepEqual(serviceChoices(s,'d',true),[]);
 assert.deepEqual(serviceChoices(s,'d'),[watch,support]);
});
test('attained skills can guide civilian work without a cast, mandate, training or divine authority',()=>{
 const talent=k=>({group:k,disciplines:[k],profile:'C'});
 const s=register(open(),{...martialProductionFoundation(high),martialEnroll:{a:{law:'foundation-martial',talent:talent('martial')}}});
 const scout={...watch,discipline:'martial'},aid={...support,discipline:'soul'};
 blocked(s,'a',scout);
 Object.assign(s.martial.a,historicalMC01(s,'a',{realm:1}));
 validate(s);
 assert.ok(serviceChoices(s,'a').some(x=>x.discipline==='martial'));
 const n=perform(s,'a',scout).state;
 assert.deepEqual(n.martial,s.martial);assert.equal(town(n).stability,town(s).stability+1);
 const m=register(n,{...soulFoundation(high)[1],soulEnroll:{d:{law:'foundation-soul',talent:talent('soul')}}});
 blocked(m,'d',aid);
 Object.assign(m.souls.d,historicalSoul(m,'d',{stage:2}));validate(m);
 const settled=perform(m,'d',aid).state;
 assert.deepEqual(settled.souls,m.souls);assert.equal(town(settled).stability,town(m).stability+2);
 assert.equal(settled.economy.balances.d,m.economy.balances.d+1);
});

test('a shift crossing dawn respects recovery and belongs to the day it completes',()=>{
 const s=open();s.time=day-600;
 town(s).stability=99;town(s).governance.grievances=0;
 blocked(s,'a',support);
 const n=perform(s,'a',watch).state;
 assert.equal(town(n).stability,100);
 assert.equal(town(n).governance.serviceDays['public-safety'],1);
 assert.equal(n.territorialDefence.service.a.day,1);
 blocked(n,'d',watch);
});

function enrol(s,discipline,inputs){
 const law='foundation-'+discipline;
 const talent=discipline==='runic'?'C':{group:discipline,disciplines:[discipline],profile:'C'};
 return register(s,{...inputs,[discipline+'Enroll']:{a:{law,talent}}});
}
function record(s,id,kind,text,actor,readers=['a']){
 const fact='fact-'+id;
 s.world.entities[id]={kind,name:id,summary:text,revision:0,links:actor?[{kind:'actor',id:actor}]:[]};
 s.world.facts[fact]={entityId:id,kind:'fact',text,revision:0,discovery:'narrative'};
 for(const reader of readers)s.actors[reader].knowledge.push(fact);
 return fact;
}
function specialist(s,job,discipline,earned){
 const x={...job,discipline};
 blocked(s,'a',x);
 Object.assign(s[discipline].a,earned);validate(s);
 assert.deepEqual(serviceChoices(s,'a').filter(i=>i.discipline),[x]);
 const before=structuredClone(s[discipline]);
 const n=perform(s,'a',x).state;
 assert.deepEqual(n[discipline],before);
 assert.deepEqual(n.actors.a.living.development,s.actors.a.living.development);
 assert.equal(n.actors.a.mana,s.actors.a.mana);
 assert.equal(n.economy.balances.a,s.economy.balances.a+1);
 assert.equal(town(n).stability,town(s).stability+(job===watch?1:2));
 return n;
}
test('spell recognition uses a proven repertoire, while inscription checks require earned Runic Order',()=>{
 const {arcaneLaws,runicLaws,items}=heritageFoundation(high);
 const a=enrol(open(),'arcane',{arcaneLaws,arcaneSpells:academyNativeFoundation().arcaneSpells});
 specialist(a,watch,'arcane',historicalArcane(a,'a',{circle:1,learnedSpells:['academy-flame-lance']}));
 const s=open(),fact=record(s,'inscriber','person','The traveller attained first Order.','a');
 const r=enrol(s,'runic',{runicLaws,items});
 specialist(r,watch,'runic',historicalRunic(r,'a',{order:1,learnedPatterns:[],learnedGlyphs:['structure-bind']},null,fact));
});
test('Dimensional orientation cannot expose a rift until the local end and opening are known',()=>{
 const s=register(open(),{courtGovernment:{version:1,seats:{court:{form:'crown'}}},
  diplomacy:{version:1,capitals:{crown:'court'}}});
 const {dimensionalLaws}=spatialLifeFoundation(high),law='foundation-dimensional';
 const west=record(s,'west','object','A local spatial landmark.');
 const east=record(s,'east','object','A distant spatial landmark.',null,[]);
 const fact=record(s,'passage','rift','A rift approaches closure.',null,[]);
 const m=enrol(s,'dimensional',{dimensionalLaws,dimensionalAnchors:{
   west:{law,location:'yard',fact:west},east:{law,location:'port',fact:east}},
   dimensionalRifts:{passage:{law,from:'west',to:'east',fact,opensAt:s.time,closesAt:s.time+6*hour,requires:['walk'],mana:5}}});
 const earned=historicalDimensional(m,'a',{attainment:2});
 const blind=structuredClone(m);Object.assign(blind.dimensional.a,earned);validate(blind);
 blocked(blind,'a',{...watch,discipline:'dimensional'});
 m.actors.a.knowledge.push(fact);
 const n=specialist(m,watch,'dimensional',earned);
 assert.equal(n.actors.a.knowledge.includes(east),false);
 assert.deepEqual(n.dimensionalRifts,m.dimensionalRifts);
});
test('Genesis tissue knowledge helps refer injuries without modifying any body',()=>{
 const {transmutationLaws,items}=spatialLifeFoundation(high);
 const g=enrol(open(),'transmutation',{transmutationLaws,items});
 const n=specialist(g,support,'transmutation',historicalGenesis(g,'a',{stage:4}));
 assert.deepEqual(n.actors.d.living,g.actors.d.living);
});
test('past Covenant communion supports precautions without consuming a pact or commanding a spirit',()=>{
 const s=open(),fact=record(s,'brook','spirit','An independent spirit of the brook.','d',['a','d']);
 const communionFact=record(s,'greeting','custom','A shared teaching at the brook.',null,['a','d']);
 const c=enrol(s,'covenant',{...faithFoundation(high),spirits:{d:{fact,axis:1,nature:'water'}}});
 const n=specialist(c,support,'covenant',historicalCovenant(c,'a',{grade:2,spirit:'d',communionFact}));
 assert.deepEqual(n.covenantPacts,c.covenantPacts);assert.deepEqual(n.spirits,c.spirits);
});
test('a consecrated Mystic may organise worship without granting a blessing or exercising Godhood',()=>{
 const s=open(),fact=record(s,'chapel','shrine','A local sanctuary.',null,['a','d']);
 s.actors.d.living.origin='divine';s.divinities={d:{origin:'traditional',revision:s.revision,dp:0}};
 const {mysticismLaws}=divineFoundation({batch:()=>({entities:{},facts:{}}),entity:()=>({}),fact:()=>({})},high);
 const m=enrol(s,'mysticism',{mysticismLaws,mysticismSites:{chapel:{law:'foundation-mysticism',location:'yard',patron:'d',fact}}});
 const n=specialist(m,support,'mysticism',historicalMysticism(m,'a',{consecration:1,site:'chapel'}));
 assert.deepEqual(n.divinities,m.divinities);assert.deepEqual(n.mysticismBlessings,m.mysticismBlessings);
 assert.equal(n.divineFirmaments?.a,undefined);
});
