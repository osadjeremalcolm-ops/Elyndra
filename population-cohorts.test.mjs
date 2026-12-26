import {test} from 'node:test';
import assert from 'node:assert/strict';
import {advanceCivilians,applyCivilian,allocateRecruits,unmakeCivilianResidents,civilianPressureAt,civilianReserveAfter,validateCivilians,registerCivilians} from './civilian-economy.mjs';
import {installDevelopment,validateDevelopment} from './settlement-development.mjs';
import {supportDays,availableResidents,dependentCount,districtBalance,validateCohorts} from './population-cohorts.mjs';
import {turnout} from './territorial-defence.mjs';
import {populationSurvey} from './population-survey.mjs';
import {createStartingWorld} from './starting-world.mjs';
import {inspectGmContextState} from './bridge.mjs';
const day=86400;
function add(s,key='town',population=100,productivity=100){
 const inputs={entities:{[key]:{}},civilianSettlements:{[key]:{
  name:key,founder:'union',location:key,food:'grain',storage:1000000,population,productivity,governance:true}}};
 s.world.entities[key]={kind:'town',name:key};
 s.goods.stocks[key]={grain:50};
 registerCivilians(s,inputs);installDevelopment(s,inputs);
}
function town(population=100,productivity=100){
 const s={time:120,revision:1,actors:{visitor:{location:'away',knowledge:[]}},targets:{},world:{entities:{}},
  organisations:{union:{roles:{leader:{permissions:['treasury']}},members:{visitor:{role:'leader'}}}},
  goods:{items:{grain:{kind:'food'}},stocks:{}},politicalGeography:{version:1,provinces:{},unclaimed:[],orders:{}}};
 add(s,'town',population,productivity);
 installDevelopment(s,{settlementDevelopment:{version:1}});
 validateCivilians(s);validateDevelopment(s);return s;
}
function pass(s,days,only){
 const n=structuredClone(s);n.time+=days*day;n.revision++;
 advanceCivilians(s,n,only);
 validateCivilians(n);validateDevelopment(n);return n;
}

test('An observed birth closes after harvest and stays out of the muster through the last supported day',()=>{
 const s=town(1000),before=structuredClone(s);
 const quote=civilianReserveAfter(s,'town',180);
 assert.deepEqual(s,before);
 const n=pass(s,180),c=n.civilianSettlements.town;
 assert.equal(n.goods.stocks.town.grain,quote);
 assert.equal(c.resident,1010);
 assert.equal(availableResidents(c),1000);
 assert.equal(dependentCount(c),10);
 assert.equal(turnout({c,org:'union'}),120);
 assert.throws(()=>allocateRecruits(n,{location:'town',org:'union',capacity:1001,sourceSettlement:'town'}));
 const last=pass(n,supportDays-1),first=pass(last,1);
 assert.equal(districtBalance(last.civilianSettlements.town).change.grown,0);
 const v=districtBalance(first.civilianSettlements.town);
 assert.equal(v.change.grown,10);
 assert.equal(v.change.born,100);
 assert.equal(v.supported,90);
 assert.equal(availableResidents(first.civilianSettlements.town),1010);
 assert.equal(turnout({c:first.civilianSettlements.town,org:'union'}),121);
 const all=pass(s,180+supportDays);
 assert.deepEqual(all.civilianSettlements.town.generations,first.civilianSettlements.town.generations);
 assert.deepEqual(all.goods.stocks,first.goods.stocks);
});
test('Two destinations preserve the birth date of each transferred group through displacement, evacuation and rehousing',()=>{
 const t=town(1000);add(t,'ford',1000);add(t,'gate',1000);
 const s=pass(t,1800,new Set(['town'])),{town:c,ford,gate}=s.civilianSettlements;
 const transfer=(from,to,count,cohort)=>applyCivilian(s,{food:1,p:{kind:'relocate-'+cohort,
  settlement:from,destination:to,count,org:'union'}});
 transfer('town','ford',55,'residents');
 assert.equal(dependentCount(ford),5);
 assert.equal(dependentCount(c),95);
 assert.deepEqual(Object.keys(ford.generations.bands),['180','360','540','720','900']);
 civilianPressureAt(s,'ford',100);
 assert.equal(dependentCount(ford,'displaced'),3);
 transfer('ford','gate',ford.displaced,'displaced');
 assert.equal(dependentCount(gate,'displaced'),3);
 applyCivilian(s,{p:{kind:'resettle',settlement:'gate',org:'union',count:gate.displaced}});
 assert.equal(dependentCount(gate),3);
 validateCivilians(s);
 const snapshot=structuredClone(s);validateCohorts(snapshot);
 const total=Object.values(s.civilianSettlements).reduce((n,c)=>n+dependentCount(c),0);
 assert.equal(total,100);
 const after=pass(s,supportDays-1800+180);
 assert.equal(after.civilianSettlements.gate.generations.years[18].grown,1);
 for(const alter of [
  n=>n.town.generations.to.ford++,
  n=>n.ford.generations.years[4].youngOut++,
  n=>n.gate.generations.bands[180].resident++,
  n=>n.gate.generations.opening++,
  n=>n.gate.generations.years[4].housed=0
 ]){
  const v=structuredClone(s);alter(v.civilianSettlements);
  assert.throws(()=>validateCohorts(v));
 }
});
test('A shortage records uprooting on the correct day. Later deaths only affect the exposed roll',()=>{
 const s=pass(town(1000),1800);
 s.civilianSettlements.town.productivity=1;
 s.goods.stocks.town={};
 const x=pass(s,72),y=pass(pass(s,34),38);
 const a=x.civilianSettlements.town;
 assert.deepEqual(a.generations,y.civilianSettlements.town.generations);
 assert.equal(a.generations.years[5].uprooted,a.displaced);
 assert.equal(a.deceased,undefined);
 const prior=a.resident;
 x.embodiedAscension=true;x.worldScopes={low:{kind:'region',locations:['town']}};
 unmakeCivilianResidents(x,'low',10000000,'town');
 assert.equal(a.deceased,prior);
 assert.equal(dependentCount(a),0);
 assert.ok(dependentCount(a,'displaced')>0);
 assert.equal(districtBalance(a).change.net,-prior+100);
 validateCivilians(x);
});
test('The GM can see the scope of a register without treating every visitor as a counted resident',()=>{
 const s=createStartingWorld({campaignId:'aggregate-reading',playerName:'Lis',region:'valedorn'}),before=structuredClone(s);
 const p={peoples:{population:true}};
 const v=inspectGmContextState(s,'gm','a',p).peoples.population;
 assert.equal(v.named.totals.named,Object.keys(s.actors).length);
 assert.equal(v.totals.roll,Object.values(s.civilianSettlements??{}).reduce((n,c)=>n+c.population-(c.deceased??0),0));
 assert.deepEqual(v,populationSurvey(s));
 assert.throws(()=>inspectGmContextState(s,'player','a',p));
 assert.throws(()=>inspectGmContextState(s,'gm','a',{peoples:{population:'all'}}));
 assert.equal(inspectGmContextState(s,'gm','a',{peoples:{}}).peoples.population,undefined);
 assert.deepEqual(s,before);
});
