import {test} from 'node:test';
import assert from 'node:assert/strict';
import {guardedSite,territorialConditions,territorialNotice} from './territorial-conditions.mjs';
import {marketSite,scarcityRelief} from './settlement-development.mjs';
import {projectChoices,projectGoals,projectView} from './settlement-projects.mjs';
import {ensurePurse} from './family-support.mjs';
import {dailyCivilian} from './civilian-economy.mjs';

const day=86400;
function town(){
 const officer=()=>({controller:'world',location:'yard',living:{health:{hp:10}},knowledge:[],
  agency:{personality:{diligence:60,caution:60,ambition:60},memory:[]}});
 const s={time:600,revision:1,diplomacy:{version:1,capitals:{crown:'court'},missions:{}},
  politicalGeography:{version:1,provinces:{court:{seat:'yard',sovereign:'crown',locations:['yard','farm']}}},
  settlementDevelopment:{version:1},actors:{a:officer(),b:officer(),guardian:officer()},
  organisations:{crown:{members:{a:{role:'chief'},b:{role:'chief'}},roles:{chief:{permissions:['appoint']}}}},
  economy:{balances:{a:0,b:0},circulation:{enterprises:{mobility:{version:1}},retail:{stall:{}}}},
  goods:{stocks:{town:{grain:50},shop:{bread:10}},recipes:{}},
  targets:{road:{location:'yard',travel:{to:'farm',seconds:600}},stall:{location:'yard',goods:{kind:'buy',vendor:'shop',item:'bread',quantity:1}}},
  worldScopes:{vale:{kind:'region',locations:['yard','farm'],parent:'realm'},realm:{kind:'world'}},
  biospheres:{vale:{habitatMaximum:100,capacity:100}},
  civilianSettlements:{town:{location:'yard',founder:'crown',food:'grain',resident:100,displaced:0,allocated:0,storage:100,
   productivity:15,stability:80,infrastructure:100,governance:{grievances:0,serviceDays:{}},
   development:{initial:100,capacity:110,hunger:0,prosperity:75,improvements:{market:1,housing:0,irrigation:0,granary:0}}}}};
 ensurePurse(s,'yard');
 return s;
}
test('a live holder stops crews and market service independently of a personal passage',()=>{
 const s=town(),c=s.civilianSettlements.town;
 assert.equal(scarcityRelief(s,'yard'),10);
 assert.ok(projectChoices(s,'a').length);
 s.creatureTerritories={guardian:{location:'yard',warning:'sentinel'}};
 s.creaturePassages={guardian:{a:{until:700,revision:1}}};
 c.governance.serviceDays['public-safety']=0;
 assert.equal(guardedSite(s,'yard'),true);
 assert.equal(marketSite(s,'yard','a'),false);
 assert.equal(scarcityRelief(s,'yard'),0);
 assert.deepEqual(projectChoices(s,'a'),[]);
 assert.ok(!JSON.stringify(territorialNotice(s,'a')).includes('conduct'));
 s.actors.a.knowledge.push('sentinel');
 assert.match(territorialNotice(s,'a').join(' '),/safe conduct/);
 assert.doesNotMatch(territorialNotice(s,'b').join(' '),/conduct|crews|guardian/);
 c.development.project={kind:'housing',officer:'a',org:'crown',opened:s.time,shifts:4,wage:0,workers:[]};
 assert.equal(projectView(s,'town').paused,true);
 s.time=700;
 assert.doesNotMatch(territorialNotice(s,'a').join(' '),/conduct/);
 s.actors.guardian.location='farm';
 assert.equal(projectView(s,'town').paused,false);
 assert.equal(scarcityRelief(s,'yard'),10);
 s.creatureTerritories.guardian.location='farm';
 assert.equal(scarcityRelief(s,'yard'),0);
 s.actors.guardian.living.health.hp=0;
 assert.equal(scarcityRelief(s,'yard'),10);
 s.actors.guardian.living.health.hp=10;
 s.creatureTerritories.guardian.peaceful=true;
 assert.equal(scarcityRelief(s,'yard'),10);
});
test('real watch duty protects a market for its service day, never restoring habitat or food production',()=>{
 const s=town(),c=s.civilianSettlements.town;
 s.biospheres.vale.capacity=50;
 const before=structuredClone(s);
 assert.equal(territorialConditions(s,'yard').damaged,true);
 assert.equal(scarcityRelief(s,'yard'),0);
 assert.deepEqual(s,before);
 const yieldBefore=dailyCivilian(c,s);
 c.governance.serviceDays['public-safety']=0;
 assert.equal(scarcityRelief(s,'yard'),10);
 assert.deepEqual(dailyCivilian(c,s),yieldBefore);
 s.time=day;
 assert.equal(scarcityRelief(s,'yard'),0);
 s.biospheres.vale.capacity=100;
 assert.equal(scarcityRelief(s,'yard'),10);
 s.worldScopes.vale.terrainIntegrity=55;
 assert.equal(scarcityRelief(s,'yard'),0);
 c.governance.serviceDays['public-safety']=1;
 assert.equal(scarcityRelief(s,'yard'),10);
 s.worldScopes.vale.terrainIntegrity=40;
 assert.equal(scarcityRelief(s,'yard'),0);
});
test('only informed local officers plan for an unstable or closing rift, following native cycles',()=>{
 const s=town();
 s.dimensionalRifts={pass:{from:'near',to:'far',fact:'hidden',opensAt:0,closesAt:4*day,period:6*day,stability:{initial:100,loss:25,interval:day}}};
 s.dimensionalAnchors={near:{location:'yard',fact:'chart-yard'},far:{location:'beyond',fact:'chart-beyond'}};
 s.actors.a.knowledge.push('hidden');
 const choice=id=>projectGoals(s,id)[0]?.project;
 assert.equal(choice('a'),'housing');
 s.time=2*day;
 assert.equal(choice('a'),'housing');
 assert.equal(territorialNotice(s,'a'),undefined);
 s.actors.a.knowledge.push('chart-yard');
 s.actors.b.knowledge.push('chart-yard');
 assert.equal(choice('a'),'granary');
 assert.equal(choice('b'),'housing');
 assert.equal(territorialNotice(s,'b'),undefined);
 assert.doesNotMatch(territorialNotice(s,'a').join(' '),/hidden|beyond|near |pass/);
 assert.equal(territorialConditions(s,'farm','a').unstable,false);
 assert.equal(territorialConditions(s,'yard').unstable,false);
 assert.equal(scarcityRelief(s,'yard'),10);
 s.actors.a.agency.personality.caution=10;
 assert.equal(choice('a'),'housing');
 s.actors.a.agency.personality.caution=60;
 s.time=4*day;
 assert.equal(choice('a'),'housing');
 delete s.dimensionalRifts.pass.stability;
 s.time=9*day;
 assert.equal(choice('a'),'granary');
 s.dimensionalRifts.pass.severedAt=s.time;
 assert.equal(choice('a'),'housing');
});
test('older political campaigns keep their prior behavior until opted in',()=>{
 const s=town();
 delete s.diplomacy;
 s.creatureTerritories={guardian:{location:'yard',warning:'sentinel'}};
 s.biospheres.vale.capacity=10;
 assert.equal(guardedSite(s,'yard'),false);
 assert.equal(territorialNotice(s,'a'),undefined);
 assert.equal(scarcityRelief(s,'yard'),10);
 assert.ok(projectChoices(s,'a').length);
});
