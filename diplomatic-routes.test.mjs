import test from 'node:test';
import assert from 'node:assert/strict';
import {diplomaticRoute,diplomaticRoutes,diplomaticNetwork} from './diplomatic-routes.mjs';

const road=(location,to,seconds=100)=>({location,travel:{to,seconds,requires:['walk'],cost:0},progress:0});
function fixture(){
 const provinces={
  west:{seat:'keep',locations:['keep','bridge'],sovereign:'crown'},
  east:{seat:'port',locations:['quay','port'],sovereign:'council'},
  isle:{seat:'isle',locations:['isle'],sovereign:'house'}
 };
 return {time:1000,diplomacy:{version:1},politicalGeography:{version:1,provinces,orders:{}},
  targets:{approach:road('keep','bridge'),crossing:road('bridge','quay'),arrival:road('quay','port')}};
}
const outbound=s=>diplomaticRoute(s,'west','east');

test('couriers follow directed walking roads between seats, minimizing duration then legs',()=>{
 const s=fixture();
 s.targets.loop=road('bridge','keep');
 s.targets.direct=road('keep','port',301);
 const before=structuredClone(s),network=diplomaticNetwork(s);
 assert.deepEqual(network('west'),new Map([['east',{seconds:300,legs:3}]]));
 for(const k of ['east','isle','unknown'])assert.equal(network(k).size,0);
 assert.deepEqual(s,before);
 s.targets.direct.travel.seconds=300;
 assert.deepEqual(outbound(s),{seconds:300,legs:1});
 delete s.targets.arrival;
 delete s.targets.direct;
 assert.equal(outbound(s),undefined);
 assert.equal(diplomaticRoutes({},'west').size,0);
});

test('private, physically gated, dangerous and special travel cannot carry public dispatches',()=>{
 for(const field of ['physical','affiliation','secret','opportunity','martialAccess','treatyAccess','dimensionalGateAccess']){
  const s=fixture();
  s.targets.crossing[field]={};
  assert.equal(outbound(s),undefined,field);
 }
 for(const restriction of [{cost:1},{requires:['walk','swim']},{knowledge:'map'},{concealed:true},
  {requiresCompletion:'work'},{rift:'gate'},{natural:true},{journey:{hazard:1}},{seconds:Number.MAX_SAFE_INTEGER}]){
  const s=fixture();
  Object.assign(s.targets.crossing.travel,restriction);
  assert.equal(outbound(s),undefined,JSON.stringify(restriction));
 }
});

test('occupation, contested habitat, destroyed worlds and collapsed terrain interrupt real links',()=>{
 const s=fixture();
 for(const location of ['keep','bridge','quay','port']){
  s.militaryFronts={siege:{location,owner:'invader'}};
  assert.equal(outbound(s),undefined,location);
 }
 delete s.militaryFronts;
 s.actors={wolf:{location:'bridge',living:{health:{hp:1}}}};
 s.creatureTerritories={wolf:{location:'bridge'}};
 assert.equal(outbound(s),undefined);
 s.creatureTerritories.wolf.peaceful=true;
 assert.equal(outbound(s).seconds,300);
 s.worldScopes={earth:{kind:'world'},valley:{kind:'region',parent:'earth',locations:['bridge'],terrainIntegrity:0}};
 assert.equal(outbound(s),undefined);
 s.worldScopes.valley.terrainIntegrity=100;
 s.worldScopes.earth.annihilated=true;
 assert.equal(outbound(s),undefined);
 s.worldScopes.earth.annihilated=false;
 assert.equal(outbound(s).seconds,300);
});

test('road works and inspections use the shared directional rules at dispatch time',()=>{
 const s=fixture();
 s.targets.back=road('bridge','keep');
 s.estateCharters={grants:{west:{road:{route:'approach',reverse:'back',completed:s.time}}}};
 s.politicalGeography.orders.east={west:{issued:s.time,by:'council',officer:'warden'}};
 assert.deepEqual(outbound(s),{seconds:590,legs:3});
 s.politics={treaties:{pact:{kind:'trade',status:'active',from:'crown',to:'council'}}};
 assert.equal(outbound(s).seconds,290);
 s.politics.treaties.pact.status='expired';
 assert.equal(outbound(s).seconds,590);
 s.time+=3*86400;
 assert.equal(outbound(s).seconds,290);
 s.time+=27*86400;
 assert.equal(outbound(s).seconds,300);
});
