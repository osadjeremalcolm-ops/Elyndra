import {test} from 'node:test';
import assert from 'node:assert/strict';
import {currentFixture,resolveCurrent,validate,inspectLocalActions} from './engine.mjs';
import {ordinaryHuman} from './living-actor.mjs';
import {localDesk} from './family-support.mjs';
import {borderChoices,borderGoals,inspectionSeconds,validateBorderPolicy} from './border-policy.mjs';

const day=86400;
const scope=s=>({campaignId:s.campaignId,rulesVersion:s.rulesVersion,expectedRevision:s.revision,requestId:'border-'+s.revision});
const act=(s,actorId,intent,targetId)=>({...scope(s),actorId,intent,targetId});
const order=(s,inputs={},a='b')=>({...act(s,a,'enterprise',localDesk(s,a)),inputs:{kind:'inspect-border',province:'harbour',from:'upland',...inputs}});
const inspect=s=>inspectionSeconds(s,'yard','quay');
const lift={kind:'restore-passage'};
function step(s,q){
 const who=s.actors[q.actorId]?.controller??'gm',out=resolveCurrent(s,q,who);
 assert.equal(out.result.status,'committed',out.result.reason);validate(out.state);
 assert.equal(resolveCurrent(out.state,q,who).state,out.state);
 assert.deepEqual(out.state.economy.balances,s.economy.balances);
 return out.state;
}
function blocked(s,q){
 const out=resolveCurrent(s,q,s.actors[q.actorId].controller);
 assert.equal(out.result.status,'rejected');assert.equal(out.state,s);
}
function setup(){
 const s=currentFixture();s.actors.a.living=ordinaryHuman('Traveller');
 for(const [id,name,location] of [['b','Warden','quay'],['c','Collector','quay'],['d','Marshal','village']])
  s.actors[id]={...structuredClone(s.actors.a),controller:id,location,living:ordinaryHuman(name)};
 const entity=(kind,name,near)=>({kind,name,summary:name,links:near?[{kind:'entity',id:near}]:[],revision:0});
 s.world={gm:'gm',entities:{yard:entity('city','High Ford','hills'),quay:entity('city','Quay','coast'),village:entity('village','Town','coast'),
  hills:entity('kingdom','The Hills','yard'),coast:entity('kingdom','The Coast','quay')},facts:{}};
 const org=members=>({entryRole:'visitor',open:true,objectives:{},roles:{
  visitor:{title:'Visitor',rank:0,permissions:[]},collector:{title:'Collector',rank:1,permissions:['treasury']},
  general:{title:'Warden',rank:2,permissions:['command']},leader:{title:'Governor',rank:3,permissions:['appoint']}},
  members:Object.fromEntries(Object.entries(members).map(([id,role])=>[id,{role,joinedAt:0,standing:0}]))});
 s.organisations={hills:org({a:'leader'}),coast:org({b:'general',c:'collector',d:'leader'})};
 s.economy={currencyUnit:'copper',balances:{a:0,b:0,c:0,d:0,hills:50,coast:50},professions:{}};
 s.goods={items:{},recipes:{},stocks:{a:{},b:{},c:{},d:{},hills:{},coast:{}}};
 const road=(location,to)=>({location,travel:{to,cost:0,seconds:180,requires:['walk']},progress:0});
 Object.assign(s.targets,{road:road('yard','quay'),back:road('quay','yard'),local:road('village','quay'),away:road('quay','village')});
 validate(s);
 const inputs={economicExpansion:{version:1},enterpriseExpansion:{version:1},enterpriseGovernance:{version:1},enterpriseNetworks:{version:1},
  economicMobility:{version:1},economicPolitics:{version:1}};
 const n=step(s,{...scope(s),intent:'gm-register',inputs});
 assert.equal(inspect(n),0);assert.deepEqual(borderChoices(n,'b'),[]);
 const provinces={upland:{name:'Upper March',sovereign:'hills',seat:'yard',locations:['yard']},
  harbour:{name:'The Harbour',sovereign:'coast',seat:'quay',locations:['quay','village']}};
 return step(n,{...scope(n),intent:'gm-register',inputs:{politicalGeography:{version:1,provinces,unclaimed:[]}}});
}
function makeOfficer(s){
 const b=s.actors.b;b.controller='world';
 b.agency={personality:{caution:75,diligence:65,ambition:40,sociability:50,compassion:60},goals:[],
  relationships:{},memory:[],consents:[],shareable:[],carePolicy:'open',routine:{interval:3600,nextAt:0}};
}

test('an authorised local order takes time and affects every ordinary inbound traveller until lifted or expired',()=>{
 const s=setup();assert.equal(inspect(s),0);
 const available=id=>inspectLocalActions(s,id,s.actors[id].controller).options.filter(x=>x.inputs?.kind==='inspect-border');
 assert.equal(available('b').length,1);assert.deepEqual(available('c'),[]);assert.deepEqual(available('d'),[]);
 const n=step(s,order(s));assert.equal(n.time-s.time,300);assert.equal(n.rng,s.rng);
 assert.equal(inspect(n),300);assert.equal(inspectionSeconds(n,'quay','yard'),0);
 assert.equal(inspectionSeconds(n,'village','quay'),0);
 blocked(n,order(n));
 const moved=step(n,act(n,'a','move','road'));
 assert.equal(moved.actors.a.location,'quay');assert.equal(moved.time-n.time,480);
 const returned=step(moved,act(moved,'a','move','back'));assert.equal(returned.time-moved.time,180);
 const clear=step(returned,order(returned,lift));assert.equal(inspect(clear),0);
 assert.deepEqual(clear.politicalGeography.orders,{});
 n.time+=3*day;assert.equal(inspect(n),0);blocked(n,order(n,lift));
});

test('treasury, remote office, false adjacency, alternate targets and forged timetables grant no mandate',()=>{
 const s=setup();
 blocked(s,order(s,{},'c'));blocked(s,order(s,{},'d'));blocked(s,order(s,{},'a'));
 for(const fields of [{from:'missing'},{from:'harbour'},{province:'missing'},{from:'constructor'},{issuer:'a'},{seconds:1},lift])
  blocked(s,order(s,fields));
 blocked(s,{...order(s),targetId:localDesk(s,'d')});
 s.actors.b.living.health.hp=0;assert.deepEqual(borderChoices(s,'b'),[]);blocked(s,order(s));
 s.actors.b.living.health.hp=100;
 const n=step(s,order(s));
 for(const fields of [{officer:'nobody'},{by:'hills'},{issued:n.time+1},{delay:1}]){
  const copy=structuredClone(n);Object.assign(copy.politicalGeography.orders.harbour.upland,fields);
  assert.throws(()=>validateBorderPolicy(copy),/border order/);
 }
 const copied=structuredClone(n);
 copied.politicalGeography.orders.harbour.harbour=copied.politicalGeography.orders.harbour.upland;
 assert.throws(()=>validateBorderPolicy(copied),/border order/);
});

test('treaties and occupation suspend an order without erasing its issuing authority',()=>{
 const s=setup(),n=step(s,order(s));
 for(const kind of ['trade','truce','alliance']){
  const protectedState=structuredClone(n);
  protectedState.politics={treaties:{agreement:{kind,from:'hills',to:'coast',status:'active'}}};
  assert.equal(inspect(protectedState),0);
  protectedState.politics.treaties.agreement.status='ended';assert.equal(inspect(protectedState),300);
 }
 const occupied=structuredClone(n);
 occupied.militaryFronts={front:{location:'quay',owner:'hills'}};
 assert.equal(inspect(occupied),0);assert.deepEqual(borderChoices(occupied,'b'),[]);
 assert.equal(occupied.politicalGeography.orders.harbour.upland.by,'coast');
});

test('only operative public crossings and an intact seat admit new orders',()=>{
 const s=setup(),n=step(s,order(s));
 s.actors.d.location='quay';
 assert.deepEqual(borderChoices(s,'d'),[order(s).inputs]);
 for(const extra of [{knowledge:'hidden'},{rift:'gate'},{natural:true},{requiresCompletion:'task'}]){
  const secret=structuredClone(s);Object.assign(secret.targets.road.travel,extra);
  assert.deepEqual(borderChoices(secret,'b'),[]);
 }
 for(const location of ['yard','quay']){
  for(const changed of [
   {militaryFronts:{front:{location,owner:location==='yard'?'coast':'hills'}}},
   {worldScopes:{land:{kind:'region',locations:[location],terrainIntegrity:0}}},
   {worldScopes:{land:{kind:'region',locations:[location],parent:'surface'},surface:{kind:'world',annihilated:true}}}
  ]){
   assert.deepEqual(borderChoices({...s,...changed},'b'),[]);
   const suspended={...n,...changed};
   assert.equal(inspect(suspended),0);validateBorderPolicy(suspended);
  }
 }
});

test('independent officers weigh hostile neighbours, leave peaceful borders alone, and can restore passage',()=>{
 const s=setup();makeOfficer(s);validate(s);assert.deepEqual(borderGoals(s,'b'),[]);
 s.politics={treaties:{},rivalries:[{from:'coast',to:'hills',revision:s.revision}],nominations:{}};
 s.actors.b.agency.personality.caution=10;
 assert.deepEqual(borderGoals(s,'b'),[]);
 const war=structuredClone(s);war.militaryCampaigns={clash:{sides:['coast','hills'],status:'active'}};
 assert.deepEqual(borderGoals(war,'b'),[order(war).inputs]);
 s.actors.b.agency.personality.caution=70;
 assert.deepEqual(borderGoals(s,'b'),[order(s).inputs]);
 const n=step(s,act(s,'b','npc-turn','b'));assert.equal(inspect(n),300);
 n.time+=day;n.politics.rivalries=[];
 assert.deepEqual(borderGoals(n,'b'),[order(n,lift).inputs]);
 const clear=step(n,act(n,'b','npc-turn','b'));assert.equal(inspect(clear),0);
});
