import {test} from 'node:test';
import assert from 'node:assert/strict';
import {transferWorld} from './transfer-world.fixture.mjs';
import {transferArea,applyTransfer} from './territorial-transfer.mjs';
import {validateGeography,jurisdictionAt,crossingView} from './political-geography.mjs';
import {validateBorderPolicy} from './border-policy.mjs';
import {estateLedger,validateEstates} from './estate-charters.mjs';
import {currentFront,newFront,ownerAt,isCurrentFront,validateTerritorialContinuity} from './military-territory.mjs';
import {validateOccupation} from './military-settlement.mjs';

const day=86400;
const quote=s=>transferArea(s,'manor','liege','crown');
const enact=s=>applyTransfer(s,'manor','liege','crown');
const charter=s=>s.estateCharters.grants.manor;
test('a lawful handover preserves every local account, the charter calendar, and the ruling house',()=>{
 const s=transferWorld(),g=charter(s);
 s.time+=191*day;
 Object.assign(g,{paid:1,served:1,remitted:1});
 validateEstates(s);
 const before=structuredClone(s),next=estateLedger(s,'manor').next;
 assert.equal(quote(s).seat,'yard');
 assert.deepEqual(s,before);
 const report=enact(s);
 assert.equal(report.priorLiege,'upper');
 assert.equal(report.nextLiege,'court');
 assert.equal(jurisdictionAt(s,'yard').sovereign,'crown');
 assert.equal(jurisdictionAt(s,'yard').administration,'house');
 assert.equal(estateLedger(s,'manor').next,next);
 assert.deepEqual(g,{...charter(before),liege:'court'});
 for(const k of ['actors','courtGovernment','civilianSettlements','organisations','families',
                 'kinship','economy','goods','territorialDefence','time','history'])assert.deepEqual(s[k],before[k]);
 validateGeography(s);validateEstates(s);
 assert.throws(()=>enact(s));
});
test('one genuine international road suffices and only obsolete inspection orders retire',()=>{
 const s=transferWorld(false),g=s.politicalGeography;
 const order=(by,officer)=>({by,officer,issued:s.time});
 g.orders={manor:{court:order('liege','d')},court:{manor:order('crown','c')}};
 validateBorderPolicy(s);
 assert.equal(enact(s).retiredOrders,2);
 assert.deepEqual(g.orders,{});
 assert.equal(crossingView(s,'yard','port').kind,'provincial');
 assert.equal(crossingView(s,'yard','hall').kind,'international');
 validateBorderPolicy(s);
 const n=transferWorld(false);
 delete n.targets.road;
 assert.ok(quote(n));
 n.targets.back.travel.rift='passage';
 assert.equal(quote(n),undefined);
});
test('current dues, pending estate business, subordinate rights and adverse conditions suspend transfer',()=>{
 const original=transferWorld();
 for(const alter of [
  s=>s.time+=10*day,s=>s.time+=44*day,
  s=>Object.assign(charter(s),{petition:{reason:'funds',by:'b'},lastPetition:0}),
  s=>Object.assign(charter(s),{service:{opened:s.time}}),
  s=>Object.assign(charter(s),{lastOffer:0,amendment:{side:'house',opened:0}}),
  s=>s.estateCharters.grants.dependent={liege:'manor'},
  s=>s.diplomacy.capitals.liege='manor',
  s=>s.courtGovernment.seats.manor.docket={open:{expires:s.time+1000}},
  s=>s.creatureTerritories={b:{location:'yard'}},
  s=>s.civilianSettlements.town.resident=0,
  s=>s.civilianSettlements.town.founder='other',
  s=>s.conquest.wars.warning={home:'town',target:'east',expires:s.time+day},
  s=>s.worldScopes={area:{kind:'region',locations:['yard'],terrainIntegrity:0}}
 ]){
  const s=structuredClone(original);alter(s);
  const before=structuredClone(s);
  assert.equal(quote(s),undefined,String(alter));
  assert.throws(()=>enact(s));assert.deepEqual(s,before);
 }
});
test('freshly surveyed places and new districts are checked again at signature',()=>{
 const s=transferWorld();
 assert.ok(quote(s));
 s.politicalGeography.provinces.manor.locations.push('harbour');
 s.civilianSettlements.portside={...structuredClone(s.civilianSettlements.town),location:'harbour',founder:'crown'};
 assert.equal(quote(s),undefined);
 s.civilianSettlements.portside.founder='house';
 assert.deepEqual(quote(s).districts.sort(),['portside','town']);
});
test('a local officer may recognise an unstable passage without sharing a private map',()=>{
 const s=transferWorld();
 s.dimensionalAnchors={here:{location:'yard',fact:'known-shore'},there:{location:'port',fact:'far-shore'}};
 s.dimensionalRifts={channel:{from:'here',to:'there',opensAt:0,closesAt:s.time+300,fact:'rift'}};
 s.actors.b.knowledge.push('rift','known-shore');
 assert.ok(quote(s));
 assert.equal(transferArea(s,'manor','liege','crown','b'),undefined);
 assert.ok(transferArea(s,'manor','liege','crown','d'));
 s.time+=300;
 assert.ok(transferArea(s,'manor','liege','crown','b'));
});
function previous(other){
 const s=transferWorld();
 s.militaryCampaigns={old:{status:'active',sides:['liege',other]}};
 s.militaryFronts={gate:{campaign:'old',location:'yard',terrain:'fortified',fortification:54,owner:'liege',revision:s.revision}};
 assert.equal(quote(s),undefined);
 s.militaryCampaigns.old.status='ended';
 s.time+=300;s.revision++;
 const result=enact(s);
 assert.deepEqual(result.handovers,['gate']);
 s.geopolitics={version:1,settlements:{old:{...result,kind:'transfer',revision:s.revision,enacted:s.time}}};
 return s;
}
test('a signed handover between original opponents appends a lawful change to their old front',()=>{
 const s=previous('crown'),f=s.militaryFronts.gate;
 assert.equal(f.owner,'crown');
 assert.equal(f.occupations.length,1);
 assert.equal(f.occupations[0].from,'liege');
 assert.equal(ownerAt(s,'yard'),'house');
 assert.equal(isCurrentFront(s,'gate'),false);
 validateOccupation(s,f);
});
test('a third sovereign inherits control and surviving fortifications without joining an earlier conflict',()=>{
 const s=previous('third');
 assert.equal(s.militaryFronts.gate.owner,'liege');
 assert.equal(s.militaryFronts.gate.occupations,undefined);
 assert.equal(currentFront(s,'yard')[1].owner,'crown');
 assert.equal(ownerAt(s,'yard'),'house');
 s.militaryCampaigns.next={status:'planned',sides:['crown','third']};
 s.militaryFronts.later=newFront(s,'later',{campaign:'next',location:'yard',terrain:'fortified',owner:'crown',supersedes:'gate'});
 assert.equal(s.militaryFronts.later.fortification,54);
 validateTerritorialContinuity(s);
 s.geopolitics.settlements.old.handovers=['later'];
 assert.throws(()=>validateTerritorialContinuity(s));
});
