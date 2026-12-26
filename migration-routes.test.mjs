import test from 'node:test';
import assert from 'node:assert/strict';
import {migrationRoutes,migrationMap,settleMigration,validateMigration} from './migration-routes.mjs';
import {validateCivilians} from './civilian-economy.mjs';
import {estateWorld,step,register,scope} from './estate-charters.fixture.mjs';
import {resolveCurrent,validate,civilisationContext} from './engine.mjs';

const day=86400;
function valley(){
 const actor=location=>({location,knowledge:[],mana:100,living:{origin:'mortal',race:'human',health:{hp:100,stamina:100,injuries:[]}}});
 const district=(location,name)=>({name,location,founder:'council',population:100,resident:100,displaced:0,allocated:0,
  food:'grain',productivity:20,storage:200,stability:80,infrastructure:100,shortageDays:0,revision:0,
  development:{initial:100,capacity:110,born:0,hunger:0,growth:0,prosperity:50,uprooted:0,improvements:{housing:0,market:0,irrigation:0,granary:0}}});
 const entity=name=>({kind:'village',name,links:[]});
 const s={revision:3,time:1200,targets:{road:{location:'ward',progress:0,travel:{to:'ford',requires:['walk'],cost:0,seconds:1800}}},
  world:{entities:{ward:entity('Windholm'),ford:entity('Stoneridge'),town:entity('Lower ward'),village:entity('West lane')},facts:{}},
  worldScopes:{valley:{kind:'region',locations:['ward','ford'],parent:'elyndra'},elyndra:{kind:'world'}},
  organisations:{council:{roles:{leader:{permissions:['treasury']}},members:{chief:{role:'leader'}}}},
  civilianSettlements:{town:district('ward','Lower ward'),village:district('ford','West lane')},
  settlementDevelopment:{version:1},actors:{a:actor('ford'),b:actor('ward'),c:actor('ward'),chief:actor('ward')},
  goods:{items:{grain:{kind:'food'}},stocks:{town:{grain:80},village:{grain:80}}},economy:{balances:{chief:9,council:100}},
  civilHomes:{homes:{a:{site:'ford'},b:{site:'ward'}}}};
 return {s,h:['a','b'].map(actorId=>({civic:{actorId,kind:'hearth-sign',subject:s.actors[actorId].location}}))};
}
const option=({s},actor,kind)=>migrationRoutes(s,actor).options.find(o=>o.kind==='migration-'+kind);
function act(d,actorId,kind){
 const {s,h}=d,a=s.actors[actorId],o=option(d,actorId,kind);
 assert.ok(o,[actorId,kind].join(' '));
 const targetId='task-'+(++s.revision);
 s.targets[targetId]={location:a.location};
 s.time+=o.seconds;
 if(o.stamina)a.living.health.stamina-=o.stamina;
 const x=settleMigration(s,{...o,actorId,targetId});
 const civic={kind:o.kind,subject:o.subject,actorId,targetId,at:s.time,...x};
 h.push({revision:s.revision,civic,roll:null,success:true,elapsed:o.seconds,staminaDelta:-o.stamina,manaDelta:0,
  ...(x.learned.length?{discovery:{learned:x.learned}}:{})});
 validateMigration(s,h);
 return civic;
}
function signed(d){
 act(d,'a','invite');
 d.s.actors.a.location='ward';
 act(d,'b','petition');
 act(d,'chief','hear');
 return d;
}

test('A host must travel to an independent witness. Only the officer who reads the request can arrange passage',()=>{
 const d=valley(),{s,h}=d,old=structuredClone(s);
 assert.equal(migrationMap(s).roads[0].room,4);
 assert.deepEqual(s,old);
 act(d,'a','invite');
 assert.ok(!option(d,'b','petition'));
 s.actors.a.location='ward';
 assert.ok(!option(d,'c','petition'));
 act(d,'b','petition');
 assert.ok(!option(d,'chief','dispatch')&&!option(d,'c','hear'));
 assert.equal(s.actors.chief.knowledge.length,0);
 const x=act(d,'chief','hear');
 assert.deepEqual(s.actors.chief.knowledge,x.learned);
 assert.ok(!option(d,'b','dispatch'));
 assert.equal(option(d,'chief','dispatch').seconds,1800);
 const result=act(d,'chief','dispatch'),{town:t,village:v}=s.civilianSettlements;
 assert.equal(result.transfer.provisionsConsumed,1);
 assert.equal(result.transfer.relocated,4);
 assert.deepEqual([t.population,t.resident,v.population,v.resident],[96,96,104,104]);
 assert.deepEqual([s.goods.stocks.town.grain,s.goods.stocks.village.grain],[79,80]);
 assert.deepEqual(s.economy,old.economy);
 assert.equal(s.actors.chief.location,'ward');
 assert.equal(s.actors.a.location,'ward');
 assert.deepEqual(s.actors.c.knowledge,[]);
 assert.ok(!option(d,'chief','dispatch'));
 assert.ok(!migrationMap(s).roads[0].available);
 assert.equal(migrationMap(s).passages[0].sponsor,'b');
 validateCivilians(s);
 const [copy,history]=JSON.parse(JSON.stringify([s,h]));
 validateMigration(copy,history);
 for(const change of [
  (n,r)=>r.at(-1).civic.transfer.relocated++,
  (n,r)=>r.at(-1).elapsed--,
  (n,r)=>r.at(-1).staminaDelta++,
  (n,r)=>r[3].civic.count++,
  n=>n.civilMigration.passages.road.cohort='displaced',
  n=>n.actors.chief.knowledge.pop()
 ]){
  const [n,r]=structuredClone([s,h]);
  change(n,r);assert.throws(()=>validateMigration(n,r));
 }
});
test('Displaced arrivals remain displaced, leaving allocation, resident headcount and the separate rehousing decision intact',()=>{
 const d=valley(),{s}=d;
 Object.assign(s.civilianSettlements.town,{resident:97,displaced:3});
 const x=act(signed(d),'chief','dispatch');
 assert.equal(x.cohort,'displaced');
 assert.equal(x.transfer.kind,'relocate-displaced');
 const {town:t,village:v}=s.civilianSettlements;
 assert.deepEqual([t.population,t.resident,t.displaced,v.population,v.resident,v.displaced],[97,97,0,103,100,3]);
 validateCivilians(s);
});
test('Refusal, expiry, changed access, an authored programme and missing reserves all stop a transfer',()=>{
 const d=signed(valley());
 for(const [id,kind] of [['a','withdraw'],['b','withdraw'],['chief','decline']]){
  const copy=structuredClone(d);
  act(copy,id,kind);
  assert.ok(!option(copy,'chief','dispatch'));
  assert.deepEqual(copy.s.goods,d.s.goods);
 }
 for(const change of [
  s=>s.time=s.civilMigration.pending.road.until-900,
  s=>s.actors.a.location='ford',
  s=>delete s.civilHomes.homes.b,
  s=>s.organisations.council.roles.leader.permissions=[],
  s=>s.civilianSettlements.village.development.capacity=103,
  s=>s.civilianSettlements.village.infrastructure=48,
  s=>s.goods.stocks.town.grain=30,
  s=>s.goods.stocks.village.grain=31,
  s=>s.targets.road.travel.rift='gate',
  s=>s.targets.road.secret=true,
  s=>s.targets.road.travel.requires=['flight'],
  s=>s.targets.road.travel.knowledge='fact-hidden',
  s=>s.targets.private={warfare:{kind:'relocate-residents',settlement:'town',destination:'village'}},
  s=>s.actors.chief.living.health.injuries.push({blocks:['walk']}),
  s=>s.worldScopes.valley.locations=['ward'],
  s=>s.actors.chief.living.health.stamina=0
 ]){
  const copy=structuredClone(d);change(copy.s);
  assert.ok(!option(copy,'chief','dispatch'),String(change));
 }
});
test('A valid welcome desk covers the entire undiscounted invitation, once per route',()=>{
 const d=valley(),{s}=d;
 s.migrationSupport={plans:{ford:[{revision:1,at:0,until:2400,path:'ordinary',actor:'a'}]}};
 assert.equal(option(d,'a','invite').seconds,900);
 const late=structuredClone(d);late.s.time++;
 assert.equal(option(late,'a','invite').seconds,1200);
 act(d,'a','invite');
 act(d,'a','withdraw');
 assert.equal(option(d,'a','invite').seconds,1200);
});
test('A public road alone cannot move a foreign household. A signed corridor requires both treasuries and an active agreement',()=>{
 const d=valley(),{s}=d;
 s.civilianSettlements.village.founder='ford-council';
 s.organisations['ford-council']={roles:{leader:{permissions:['treasury']}},members:{a:{role:'leader'}}};
 assert.equal(migrationMap(s).roads.length,0);
 s.targets.road.treatyAccess={org:'council',treaty:'passage'};
 const treaty={status:'active',kind:'trade',from:'council',to:'ford-council'};
 s.politics={treaties:{passage:treaty}};
 assert.equal(migrationMap(s).roads.length,1);
 signed(d);
 assert.ok(option(d,'chief','dispatch'));
 treaty.status='ended';
 assert.ok(!option(d,'chief','dispatch'));
 treaty.status='active';
 s.organisations['ford-council'].members={};
 assert.ok(!option(d,'chief','dispatch'));
});

test('A route crossing midnight prices both registers and preserves the original stock forecast',()=>{
 const d=signed(valley()),{s}=d;
 s.time=day-900;
 s.civilianSettlements.village.productivity=1;
 s.goods.stocks.village.grain=34;
 const before=structuredClone(s);
 assert.ok(!option(d,'chief','dispatch'));
 assert.deepEqual(s,before);
 s.time=day-1900;
 assert.ok(option(d,'chief','dispatch'));
});
function riverCourt(){
 const s=estateWorld(false),site=(kind,name)=>({kind,name,summary:name,links:[]});
 const district=(name,location)=>({name,location,population:100,founder:'house',productivity:20,storage:150,food:'grain'});
 const entities={town:site('settlement','Manor'),village:site('settlement','West Port'),market:site('market','West market')};
 const facts={'fact-shortage':{kind:'fact',discovery:'narrative',entityId:'market',text:'The boats need grain.'}},worldScopes={};
 for(const [id,kind,parent] of [['root','realm'],['globe','world','root'],['river','region','globe']]){
  const fact='fact-'+id;
  entities[id]=site(kind,id);
  facts[fact]={entityId:id,text:id,kind:'fact',discovery:'narrative'};
  worldScopes[id]={kind,resistance:1,fact,...(parent?{parent}:{}),...(id==='river'?{locations:['yard','port']}:{})};
 }
 return register(s,{entities,facts,worldScopes,biospheres:{river:{capacity:100,populations:{}}},
  civilianSettlements:{town:district('Manor','yard'),village:district('West Port','port')},settlementDevelopment:{version:1},
  accounts:['town','village','market'],items:{grain:{kind:'food',name:'Grain'}},stocks:{town:{grain:80},village:{grain:80},market:{grain:8}},
  targets:{graincall:{location:'port',progress:0,goods:{kind:'sell',cost:0,seconds:300,dc:0,uses:1,item:'grain',quantity:2,vendor:'market',price:8,requiresKnowledge:['fact-shortage']}}},
  worldEventLaws:{shortage:{name:'Port grain order',location:'port',fact:'fact-shortage',stockOwner:'market',item:'grain',threshold:8,
   duration:1200,response:'graincall',trigger:{kind:'migration',subject:'village',afterRevision:s.revision}}}});
}
test('A real dispatch opens a migration-triggered order once. The invitation, petition and officer reading alone do not',()=>{
 let s=riverCourt();
 const act=(actorId,kind,path)=>{
  const o=civilisationContext(s,actorId).options.find(x=>x.kind===kind&&x.path===path);
  assert.ok(o,kind);
  const {intent,targetId}=o;
  const n=step(s,{actorId,intent,targetId});s=n.state;return n.result;
 };
 for(const id of ['c','d']){act(id,'hearth-read');act(id,'hearth-sign');}
 act('c','welcome-prepare','ordinary');
 assert.equal(act('c','migration-invite').elapsed,900);
 s=step(s,{actorId:'c',intent:'move',targetId:'back'}).state;
 act('d','migration-petition');
 act('b','migration-hear');
 assert.ok(!s.worldEvents?.shortage);
 const q=civilisationContext(s,'b').options.find(x=>x.kind==='migration-dispatch');
 assert.equal(resolveCurrent(s,{...scope(s),actorId:'d',intent:'attempt',targetId:q.targetId},'d').result.status,'rejected');
 const r=act('b','migration-dispatch');
 assert.equal(r.elapsed,1200);
 assert.equal(r.roll,null);
 assert.equal(r.civic.transfer.relocated,4);
 assert.equal(s.worldEvents.shortage.status,'open');
 assert.equal(s.history[s.worldEvents.shortage.openingTrigger].result.revision,r.revision);
 assert.equal(s.actors.b.location,'yard');
 assert.equal(s.civilianSettlements.village.generations.from.town,4);
 validate(JSON.parse(JSON.stringify(s)));
});

test('A treasury NPC can hear, authorise or decline on separate paid turns with no instruction to the travellers',()=>{
 let s=riverCourt();
 const act=(actorId,kind)=>{
  const o=civilisationContext(s,actorId).options.find(x=>x.kind===kind);
  const {intent,targetId}=o;
  s=step(s,{actorId,intent,targetId}).state;
 };
 for(const id of ['c','d']){act(id,'hearth-read');act(id,'hearth-sign');}
 act('c','migration-invite');
 s=step(s,{actorId:'c',intent:'move',targetId:'back'}).state;
 act('d','migration-petition');
 Object.assign(s.actors.b,{controller:'world',agency:{
  personality:{ambition:40,diligence:65,caution:20,compassion:35,sociability:60},
  relationships:{},goals:[],memory:[],consents:[],shareable:[],carePolicy:'trusted'}});
 const turn=state=>step(state,{actorId:'b',targetId:'b',intent:'npc-turn'},'world');
 const heard=turn(s);
 assert.equal(heard.result.civic.kind,'migration-hear');
 assert.equal(heard.result.staminaDelta,-1);
 const reluctant=structuredClone(heard.state);
 Object.assign(reluctant.actors.b.agency.personality,{caution:95,compassion:5,diligence:5});
 const closed=turn(reluctant);
 assert.equal(closed.result.civic.kind,'migration-decline');
 assert.equal(closed.state.civilianSettlements.town.resident,100);
 const accepted=turn(heard.state);
 assert.equal(accepted.result.civic.kind,'migration-dispatch');
 assert.equal(accepted.result.staminaDelta,-2);
 assert.equal(accepted.state.civilianSettlements.town.resident,96);
 assert.equal(accepted.state.civilianSettlements.village.resident,104);
 assert.equal(accepted.state.actors.b.location,'yard');
});
