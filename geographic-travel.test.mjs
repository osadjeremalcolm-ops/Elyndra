import {test} from 'node:test';
import assert from 'node:assert/strict';
import {currentFixture,inspectCivicOrders,inspectLocalActions,resolveCurrent,validate} from './engine.mjs';
import {ordinaryHuman} from './living-actor.mjs';
import {routeToward} from './world-routines.mjs';
import {prepareTravel,roadInspection} from './travel-law.mjs';
import {localDesk} from './family-support.mjs';
import {prepareMountedTravel} from './adventurer-contracts.mjs';
import {prepareEnterprise} from './runic-enterprise.mjs';
import {prepareCivilian} from './civilian-economy.mjs';

const crossing={kind:'international',from:'Upper March',to:'The Harbour'};
const scope=s=>({campaignId:s.campaignId,rulesVersion:s.rulesVersion,expectedRevision:s.revision,requestId:'passage-'+s.revision});
function step(s,q){
 const request={...scope(s),...q},who=s.actors[q.actorId]?.controller??'gm';
 const out=resolveCurrent(s,request,who);
 assert.equal(out.result.status,'committed',out.result.reason);validate(out.state);
 assert.equal(resolveCurrent(out.state,request,who).state,out.state);
 return out;
}
const road=(location,to,seconds)=>({location,travel:{to,cost:0,seconds,requires:['walk']},progress:0});
function setup(){
 const s=currentFixture();s.actors.a.living=ordinaryHuman('Courier');
 s.actors.b={...structuredClone(s.actors.a),controller:'other',location:'quay',living:ordinaryHuman('Warden')};
 const entity=(kind,name,near)=>({kind,name,summary:name,links:near?[{kind:'entity',id:near}]:[],revision:0});
 s.world={gm:'gm',entities:{yard:entity('city','High Ford','hills'),quay:entity('city','Quay','coast'),ford:entity('village','North Ford'),
  hills:entity('kingdom','The Hills','yard'),coast:entity('kingdom','The Coast','quay')},facts:{}};
 const org=id=>({entryRole:'visitor',open:true,objectives:{},roles:{
  visitor:{title:'Visitor',rank:0,permissions:[]},leader:{title:'Governor',rank:1,permissions:['appoint','command']}},
  members:{[id]:{role:'leader',joinedAt:0,standing:0}}});
 s.organisations={hills:org('a'),coast:org('b')};
 s.economy={currencyUnit:'copper',balances:{a:20,b:15,hills:50,coast:50},professions:{}};
 s.goods={items:{},recipes:{},stocks:{a:{},b:{},hills:{},coast:{}}};
 Object.assign(s.targets,{road:road('yard','quay',120),back:road('quay','yard',120),
  detour:road('yard','ford',90),cross:road('ford','quay',90)});
 validate(s);
 const provinces={upland:{name:'Upper March',sovereign:'hills',seat:'yard',locations:['yard']},
  harbour:{name:'The Harbour',sovereign:'coast',seat:'quay',locations:['quay']}};
 const inputs={economicExpansion:{version:1},enterpriseExpansion:{version:1},enterpriseGovernance:{version:1},enterpriseNetworks:{version:1},
  economicMobility:{version:1},economicPolitics:{version:1},politicalGeography:{version:1,provinces,unclaimed:['ford']}};
 return step(s,{intent:'gm-register',inputs}).state;
}
const order=s=>step(s,{actorId:'b',intent:'enterprise',targetId:localDesk(s,'b'),inputs:{kind:'inspect-border',province:'harbour',from:'upland'}}).state;
const preview=s=>inspectLocalActions(s,'a','player').options.find(x=>x.targetId==='road'&&x.intent==='move');
const move=s=>step(s,{actorId:'a',intent:'move',targetId:'road'});

test('public road preview matches the committed crossing without exposing orders, changing money or rolling',()=>{
 const start=setup(),s=order(start),option=preview(s);
 assert.deepEqual(preview(start).crossing,crossing);assert.equal(preview(start).seconds,120);
 assert.equal(option.seconds,420);assert.equal(option.inspectionSeconds,300);
 assert.deepEqual(option.crossing,crossing);assert.equal(option.check,undefined);
 const out=move(s);
 assert.deepEqual(out.result.movement,{from:'yard',to:'quay',crossing,inspectionSeconds:300});
 assert.equal(out.state.time-s.time,option.seconds);assert.equal(out.state.rng,s.rng);
 assert.deepEqual(out.state.economy.balances,s.economy.balances);
 assert.equal(out.state.targets.road.travel.seconds,120);
});

test('NPC route selection compares the actual crossing delay and independently resolves directed travel',()=>{
 const start=setup(),s=order(start);
 assert.equal(routeToward(start,start.actors.a,'quay')[0],'road');
 assert.equal(routeToward(s,s.actors.a,'quay')[0],'detour');
 const a=s.actors.a;a.controller='world';
 a.agency={personality:{caution:75,diligence:65,ambition:40,sociability:50,compassion:60},
  goals:[{id:'deliver',intent:'move',targetId:'road',motive:'duty',priority:100,repeat:false,done:false}],
  relationships:{},memory:[],consents:[],shareable:[],carePolicy:'open',routine:{interval:3600,nextAt:0}};
 const out=step(s,{actorId:'a',intent:'npc-turn',targetId:'a'});
 assert.equal(out.state.time-s.time,420);assert.equal(out.state.actors.a.location,'quay');
 assert.equal(out.result.movement.inspectionSeconds,300);
});

test('cargo slows the walk once without stretching the queue',()=>{
 const s=setup();
 s.goods.items.pack={kind:'material',name:'Pack',massKg:25};s.goods.stocks.a.pack=1;
 const n=order(s),before=preview(s),after=preview(n);
 assert.ok(before.seconds>120);assert.equal(after.seconds-before.seconds,300);
 assert.equal(move(n).state.time-n.time,after.seconds);
});

test('a parallel public road cannot add waiting or disclose jurisdiction on other kinds of passage',()=>{
 const s=order(setup()),a=s.actors.a;
 for(const extra of [{secret:true},{opportunity:{}},{dimensionalGateAccess:{}},{treatyAccess:{}},{beastUtility:{}},{martialAccess:{}}]){
  const t={...s.targets.road,...extra},plan=prepareTravel(a,t,s);
  assert.equal(plan.action.seconds,120);assert.equal(plan.crossing,undefined);
 }
 for(const data of [{natural:['flight']},{rift:'other'},{knowledge:'map'},{concealed:true},{requiresCompletion:'bridge'}]){
  const t=structuredClone(s.targets.road);Object.assign(t.travel,data);
  assert.equal(roadInspection(s,t),0);
 }
 assert.equal(roadInspection(s,{travel:s.targets.road.travel}),0);
 const sacred=prepareTravel(a,{...s.targets.road},s,{manifested:true});
 assert.equal(sacred.action.seconds,120);assert.equal(sacred.crossing,undefined);
 const old=structuredClone(s);delete old.politicalGeography;
 assert.deepEqual(prepareTravel(old.actors.a,old.targets.road,old),{to:'quay',action:{cost:0,seconds:120,dc:0}});
 s.targets.road.travel.seconds=Number.MAX_SAFE_INTEGER;
 assert.equal(prepareTravel(a,s.targets.road,s).reason,'overflow');
});

function military(){
 const s=order(setup());
 s.goods.items.rations={kind:'food',name:'Rations'};
 s.militaryCampaigns={campaign:{name:'Border watch',sides:['hills','coast'],status:'planned',revision:0}};
 s.militaryUnits={watch:{org:'hills',commander:'a',name:'Watch',kind:'infantry',location:'yard',capacity:10,
  training:50,supplyItem:'rations',reserve:0,active:10,wounded:0,dead:0,deserted:0,morale:70,supplies:2,revision:0}};
 const context={actorId:'a',description:'Travel under orders',cost:0,seconds:150,dc:1,uses:1,requiresKnowledge:[],successFacts:[]};
 s.targets.march={location:'yard',progress:0,context,warfare:{kind:'march',unit:'watch',route:'road',campaign:'campaign'}};
 validate(s);return s;
}
test('the whole march waits once and the delayed arrival must cover overnight provisions',()=>{
 const s=military(),q={actorId:'a',intent:'attempt',targetId:'march'};
 s.time=86400-200;
 const option=inspectCivicOrders(s,'a','player').militaryOptions.find(x=>x.targetId==='march');
 assert.equal(option.seconds,450);assert.equal(option.inspectionSeconds,300);
 assert.deepEqual(option.crossing,crossing);
 const out=step(s,q);
 assert.equal(out.state.time-s.time,450);assert.equal(out.result.movement.inspectionSeconds,300);
 assert.equal(out.state.militaryUnits.watch.location,'quay');
 assert.equal(out.state.militaryUnits.watch.supplies,0);
 s.militaryUnits.watch.supplies=1;
 const blocked=resolveCurrent(s,{...scope(s),...q},'player');
 assert.equal(blocked.result.reason,'military-supply');assert.equal(blocked.state,s);
});

test('convoy transfer, elapsed time and movement commit together',()=>{
 const s=military();
 s.organisations.hills.roles.leader.permissions.push('treasury');
 s.militaryDepots={};
 for(const [id,location] of [['up','yard'],['down','quay']]){
  s.world.entities[id]={kind:'place',name:id,summary:id,links:[],revision:0};
  s.militaryDepots[id]={org:'hills',location,capacity:20,revision:0};
  s.goods.stocks[id]=id==='up'?{rations:5}:{};
 }
 s.targets.convoy={location:'yard',progress:0,context:{...s.targets.march.context},
  warfare:{kind:'convoy',campaign:'campaign',route:'road',source:'up',destination:'down',item:'rations',amount:3}};
 validate(s);
 const out=step(s,{actorId:'a',intent:'attempt',targetId:'convoy'});
 assert.equal(out.state.time-s.time,450);assert.equal(out.result.movement.inspectionSeconds,300);
 assert.equal(out.state.goods.stocks.up.rations,2);assert.equal(out.state.goods.stocks.down.rations,3);
 assert.equal(out.state.actors.a.location,'quay');assert.equal(out.state.militaryUnits.watch.location,'yard');
});

test('a consenting mount changes riding speed but the pair waits only once',()=>{
 const s=order(setup());
 s.actors.a.career={'beast-training':{skills:['handling'],mastery:{handling:30}}};
 s.actors.mount={...structuredClone(s.actors.a),wildlife:{species:'horse',anatomy:['back']},
  agency:{relationships:{a:{trust:80,resentment:0,fear:0}}}};
 s.wildSpecies={horse:{mount:{part:'back',minimumHp:1,manaCost:0,secondsPercent:50,cargoKg:50}}};
 const bond={kind:'accepted',id:'bond',revision:1,beastBond:true,leader:'a',companion:'mount'};
 s.history.bond={result:{revision:1,success:true,social:{party:bond}}};
 s.history.ride={result:{success:true,social:{outcome:'accepted',mount:{agreement:'bond',rider:'a',beast:'mount',route:'road',expiresAt:s.time+120}}}};
 const q={actorId:'a',targetId:'road',inputs:{mount:'ride'}};
 assert.equal(prepareMountedTravel(s,q).seconds,360);
 s.time+=121;assert.equal(prepareMountedTravel(s,q).reason,'mount-permission');
});

test('physical workshop freight preserves handling time on top of a single inspection',()=>{
 const s=order(setup()),law={enterprise:true};
 s.organisations.hills.roles.leader.permissions.push('treasury');
 s.runicLaws={law};s.runicPatterns={forge:{law:'law',core:'heart'}};
 s.runic={a:{order:13}};s.runicSites={};s.runicArtifacts={};
 for(const [id,location] of [['sender','yard'],['receiver','quay']]){
  s.runicSites[id]={location,pattern:'forge'};
  s.runicArtifacts[id]={proven:true,creator:'a',apex:{construct:true},enterprise:{accepted:true,organisation:'hills'}};
  s.goods.stocks[id]=id==='sender'?{ore:1}:{};
 }
 const t={location:'yard',runic:{kind:'enterprise-freight',subject:'sender',other:'receiver',item:'ore',amount:1,route:'road',seconds:122}};
 const plan=prepareEnterprise(s,{actorId:'a'},t,law);
 assert.equal(plan.action.seconds,422);assert.equal(plan.travel.inspectionSeconds,300);
 assert.deepEqual(plan.travel.crossing,crossing);
});

test('a voluntary civilian cohort provisions for the additional day only when the queue makes it necessary',()=>{
 const s=order(setup());
 s.organisations.hills.roles.leader.permissions.push('treasury');
 s.worldScopes={valley:{kind:'region',parent:'land',locations:['yard','quay']}};
 s.civilianSettlements={};
 for(const [id,location] of [['up','yard'],['down','quay']]){
  s.civilianSettlements[id]={founder:'hills',location,food:'rice',resident:30,population:30,displaced:0,infrastructure:80,stability:80};
  s.goods.stocks[id]={rice:30};
 }
 const t={location:'yard',context:{actorId:'a',requiresKnowledge:['offer'],seconds:86300,cost:0,uses:1},
  warfare:{kind:'relocate-residents',org:'hills',destinationOrg:'hills',settlement:'up',destination:'down',count:12,route:'road'}};
 s.targets.road.travel.seconds=t.context.seconds;
 const prepare=()=>prepareCivilian(s,{actorId:'a'},t);
 assert.equal(prepare().food,4);
 s.goods.stocks.up.rice=2;assert.equal(prepare().reason,'civilian-capability');
 s.time+=3*86400;assert.equal(prepare().food,2);
});

test('Highmere evacuation consumes both travellers’ supplies and charges only the actual exposure and effort',async()=>{
 const {ready,recruit}=await import('./tidevault-fixture.mjs');
 const {partyAgreements}=await import('./adventurer-contracts.mjs');
 const s=recruit(ready('martial')),route='highmere-survey-out',t=s.targets[route],leg=t.travel.journey;
 const patient='warden',agreement=partyAgreements(s,'a').find(x=>x.companion===patient).id;
 for(const actor of [s.actors.a,s.actors.warden]){
  actor.location=t.location;actor.combatCoordinates.location=t.location;
  actor.knowledge.push(t.travel.knowledge);
 }
 s.targets.greetWarden.location=t.location;
 const tent='worn-tent',wear={'durability-max':1,'durability-wear':1};
 leg.shelter=tent;
 leg.weather=[{from:0,until:s.time+864000,condition:'Bitter wind',visibility:'poor',durationPercent:150,extraExposure:4,closed:false}];
 s.goods.items[tent]={name:'Worn tent',kind:'tool',functionalProperties:{'mass-kg':4,...wear}};
 s.goods.items.fleece={name:'Fleece mantle',kind:'clothing',functionalProperties:{'wear-slot-cloak':1,'weather-protection':4,...wear}};
 Object.assign(s.goods.stocks.a,{[tent]:1,'trail-rations':4,'drinking-water':4});
 s.goods.stocks.warden={fleece:1,'drinking-water':2,'trail-rations':2};
 (s.goods.equipment??={}).warden={'wear-cloak':'fleece'};
 const location=t.location;
 s.actors.guard={location,controller:'other',attribute:200,proficiency:99,mana:100,knowledge:[t.travel.knowledge],
  living:ordinaryHuman('Guard'),combatCoordinates:{location,x:1,y:1}};
 for(const [key,description,combat] of [
  ['collapse','Break the ledge beneath the warden.',{kind:'strike',opponent:patient,damageKind:'magical',damage:100000000,
   injury:{site:'leg',description:'Broken ankle',blocks:['walk','movement']}}],
  ['intercept','Cut off the hill path.',{kind:'position',mode:'intercept',opponent:'a',mission:route,requires:['movement']}]
 ])s.targets[key]={location,progress:0,context:{actorId:'guard',description,cost:1,dc:1,seconds:3,uses:1,requiresKnowledge:[],successFacts:[]},combat};
 const asked=step(s,{actorId:'a',intent:'interact',targetId:'greetWarden',inputs:{purpose:'request-evacuation',
  patient,agreement,route,utterance:'If your leg gives out, may I take you to Highmere? I packed for both of us.'}});
 assert.equal(asked.result.social.outcome,'accepted');
 const injured=step(asked.state,{actorId:'guard',intent:'attempt',targetId:'collapse'}).state,h=injured.actors.warden.living.health;
 assert.equal(h.hp,0);assert.ok(h.injuries.some(i=>i.blocks?.includes('walk')));
 const q={actorId:'a',intent:'move',targetId:route,inputs:{evacuate:{patient,agreement}}};
 function denied(change,reason){
  const n=structuredClone(injured);change(n);validate(n);
  const before=JSON.stringify(n),out=resolveCurrent(n,{...scope(n),...q},'player');
  assert.equal(out.result.reason,reason);assert.equal(out.state,n);assert.ok(JSON.stringify(n)===before);
 }
 // The carrier cannot open the casualty's pack to cover a shortage.
 denied(n=>n.goods.stocks.a['drinking-water']=3,'journey-supplies');
 denied(n=>n.targets[route].travel.journey.weather[0].closed=true,'weather-closed');
 denied(n=>delete n.goods.stocks.a[tent],'journey-exposure');
 denied(n=>{delete n.goods.stocks.a[tent];n.actors.warden.living.health.hp=6;},'journey-exposure');
 const quote=n=>inspectLocalActions(n,'a','player').options.find(x=>x.kind==='evacuation'&&x.targetId===route);
 const unasked=step(s,{actorId:'guard',intent:'attempt',targetId:'collapse'}).state;
 assert.equal(quote(unasked),undefined);
 assert.equal(resolveCurrent(unasked,{...scope(unasked),...q},'player').result.reason,'evacuation-agreement');
 const preview=quote(injured);
 assert.deepEqual(preview.journey,{supplies:{'trail-rations':4,'drinking-water':4},fatigue:4,exposure:0,passengerExposure:0,sheltered:true});
 const ambush=step(injured,{actorId:'guard',intent:'attempt',targetId:'intercept'}).state;
 const held=step(ambush,q);
 assert.equal(held.result.evacuation.interrupted,'interception');assert.equal(held.result.elapsed,3);
 assert.deepEqual(held.state.goods.stocks.a,ambush.goods.stocks.a);
 assert.deepEqual(held.state.goods.wear,ambush.goods.wear);assert.deepEqual(held.state.actors.warden.living.health,h);
 const out=step(injured,q),{journey:j,evacuation:e}=out.result.movement;
 assert.equal(held.result.staminaDelta,-e.stamina);
 assert.equal(preview.seconds,out.result.elapsed);assert.equal(preview.stamina,-out.result.staminaDelta);
 assert.deepEqual(j.supplies,{'trail-rations':-4,'drinking-water':-4});
 assert.equal(out.result.elapsed,129600+e.liftSeconds+e.extraSeconds);
 assert.equal(injured.actors.a.living.health.stamina-out.state.actors.a.living.health.stamina,e.stamina+4);
 assert.equal(j.shelterIntegrity.wear,1);assert.equal(j.shelterIntegrity.remaining,0);
 assert.deepEqual(out.state.goods.stocks.a,{[tent]:1});
 assert.deepEqual(out.state.goods.stocks.warden,injured.goods.stocks.warden);
 assert.equal(out.state.goods.wear.fleece,undefined);
 assert.equal(out.state.actors.warden.location,t.travel.to);
 assert.deepEqual(out.state.actors.warden.living.health,h);
 // A conscious casualty can survive this leg only with the worn mantle.
 const exposed=structuredClone(injured);delete exposed.goods.stocks.a[tent];
 exposed.actors.warden.living.health.hp=7;
 const risk=quote(exposed).journey;
 assert.equal(risk.exposure,10);assert.equal(risk.passengerExposure,6);
 const walked=step(exposed,q),weather=walked.result.movement.journey;
 assert.equal(weather.health.hpDelta,-10);
 assert.equal(weather.passenger.health.hpDelta,-6);
 assert.equal(walked.state.goods.wear.fleece,1);
 assert.deepEqual(walked.state.actors.warden.living.health,{...h,hp:1});
});
