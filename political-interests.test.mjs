import test from 'node:test';
import assert from 'node:assert/strict';
import {warWorld,company} from './war-world.fixture.mjs';
import {localInterests,knownLocalDanger} from './political-interests.mjs';

const assess=(s,id='b')=>localInterests(s,id,'manor','crown');
const learn=(s,id,...facts)=>s.actors[id].knowledge.push(...facts);
const place=(kind,...links)=>({kind,links:links.map(id=>({kind:'entity',id}))});
function sharedRegion(s){
 s.world.entities.delta=place('region');
 s.worldScopes={delta:{kind:'region',parent:'earth',locations:['yard','port']}};
}

test('Only a local participant weighs actual hardship, a functioning watch and prosperity',()=>{
 const s=warWorld(),c=s.civilianSettlements.town;
 assert.deepEqual(assess(s),{score:0,reasons:[]});
 s.civilianSettlements.east.displaced=10;
 assert.equal(assess(s).score,0);
 c.development={prosperity:80,hunger:0};
 assert.equal(assess(s).score,-6);
 c.governance.serviceDays['public-safety']=Math.floor(s.time/86400);
 assert.equal(assess(s).score,-10);
 c.shortageDays=2;c.displaced=12;
 assert.equal(assess(s).score,10);
 s.time+=86400;
 assert.equal(assess(s).score,14);
 assert.equal(assess(s,'a').score,14);
 assert.deepEqual(assess(s,'c'),{score:0,reasons:[]});
 assert.equal(localInterests(s,'b','manor','unknown').score,0);
 s.militaryFronts={occupied:{location:'yard',owner:'crown'}};
 assert.ok(assess(s).score<0);
});

test('Local dangers require the speaker’s warning or both rift discoveries and the live hazard',()=>{
 const s=warWorld();
 s.creatureTerritories={d:{location:'yard',warning:'warning'}};
 s.dimensionalAnchors={near:{location:'yard',fact:'known-gate'},far:{location:'port',fact:'remote-gate'}};
 s.dimensionalRifts={gate:{from:'near',to:'far',opensAt:0,closesAt:s.time+100,fact:'report'}};
 assert.equal(knownLocalDanger(s,'b'),false);
 learn(s,'b','report','remote-gate');
 assert.equal(assess(s).score,0);
 learn(s,'b','known-gate');
 assert.equal(assess(s).score,6);
 learn(s,'b','warning');
 assert.equal(assess(s).score,11);
 assert.ok(knownLocalDanger(s,'b'));
 assert.equal(assess(s,'a').score,0);
 s.time+=100;s.actors.d.location='port';
 assert.equal(knownLocalDanger(s,'b'),false);
 assert.equal(assess(s).score,0);
 sharedRegion(s);s.worldScopes.delta.terrainIntegrity=40;
 assert.equal(knownLocalDanger(s,'b'),true);
 s.civilianSettlements.town.shortageDays=1;
 s.civilianSettlements.town.displaced=20;
 s.civilianSettlements.town.stability=30;
 s.actors.d.location='yard';s.dimensionalRifts.gate.closesAt+=100;
 assert.equal(assess(s).score,30);
});

test('Only disclosed successful local protection counts, independent of rank or scale',()=>{
 const s=company(warWorld(),'c','east'),unit=s.territorialDefence.districts.east.unit;
 const combat={kind:'battlefield',mode:'protect',unit,front:'field'};
 s.targets.ward={location:'port',context:{actorId:'c'},combat};
 s.history.warded={result:{status:'committed',success:true,combat:{...combat,hit:true,
  targetId:'ward',power:{system:'arcane',capacity:900}}}};
 s.world.facts.shield={nativeAchievement:{receipt:'warded'}};
 learn(s,'b','shield');
 assert.equal(assess(s).score,0);
 s.targets.ward.location='yard';
 assert.equal(assess(s).score,8);
 assert.equal(assess(s,'a').score,0);
 s.history.warded.result.combat.power.capacity=1;
 assert.equal(assess(s).score,8);
 s.targets.ward.secret=true;
 assert.equal(assess(s).score,0);
 delete s.targets.ward.secret;s.history.warded.result.success=false;
 assert.equal(assess(s).score,0);
});

test('Shared custom and school contacts provide evidence without inventing membership or grants',()=>{
 const s=warWorld();sharedRegion(s);
 s.world.entities.school=place('academy','yard','port');
 s.organisations.school={members:{}};
 s.world.facts['fact-culture-dance']={kind:'fact',entityId:'delta'};
 s.world.facts.school={kind:'fact',entityId:'school'};
 learn(s,'b','school','fact-culture-dance');
 assert.equal(assess(s).score,6);
 s.organisations.school.members.b={role:'student'};
 assert.equal(assess(s).score,10);
 s.academySponsorships={grant:{student:'b',issuer:'c',academy:'school',sponsor:'crown',
  actions:{},receipts:{issue:'grant-offer'},endsAt:s.time+1000,offerUntil:s.time+500}};
 assert.equal(assess(s).score,10);
 s.academySponsorships.grant.receipts.accept='grant-start';
 s.history['grant-start']={result:{sponsorship:{baseline:5}}};
 assert.equal(assess(s).score,12);
 s.time+=1000;
 assert.equal(assess(s).score,10);
 assert.equal(assess(s,'a').score,0);
});

test('A common observance, actual institutional service and professed faith remain distinct',()=>{
 const s=warWorld();
 s.world.entities.order=place('religious-order','yard','port');
 s.world.facts.ceremony={kind:'fact',entityId:'order'};
 s.organisations.order={members:{}};
 s.patronages={d:{organisation:'order',fact:'ceremony',status:'recognised',location:'port'}};
 learn(s,'b','ceremony');
 assert.equal(assess(s).score,2);
 s.organisations.order.members.b={role:'member'};
 assert.equal(assess(s).score,6);
 assert.equal(s.patronageFaith?.b,undefined);
 s.patronageFaith={b:'d'};
 const before=structuredClone(s);
 assert.equal(assess(s).score,7);
 assert.deepEqual(s,before);
 s.patronages.d.status='offered';
 assert.equal(assess(s).score,6);
});

test('Temple service needs an actual staff affiliation and a known site, never a presumed faith',()=>{
 const s=warWorld();
 s.mysticismTemples={chapel:{organisation:'house'}};
 s.mysticismSites={chapel:{location:'port',fact:'temple-record'}};
 s.world.facts['temple-record']={kind:'fact',entityId:'chapel'};
 assert.equal(assess(s).score,0);
 learn(s,'a','temple-record');learn(s,'b','temple-record');
 assert.equal(assess(s,'a').score,0);
 assert.equal(assess(s).score,6);
 assert.equal(s.patronageFaith?.b,undefined);
});
