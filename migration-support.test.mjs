import test from 'node:test';
import assert from 'node:assert/strict';
import {migrationSupport,settleSupport,validateSupport,welcomeAt} from './migration-support.mjs';
import {currentFixture,validate,resolveCurrent,civilisationContext} from './engine.mjs';
import {ordinaryHuman} from './living-actor.mjs';
import {ensurePurse} from './family-support.mjs';

const day=86400;
function district(){
 const person=()=>({location:'ford',knowledge:[],mana:100,living:{origin:'mortal',race:'human',
  health:{hp:100,stamina:100,injuries:[]}}});
 const s={time:120,revision:1,actors:{hand:person(),guest:person(),keeper:person()},targets:{},
  world:{entities:{ford:{kind:'town',name:'Stone Ford',links:[]},sea:{kind:'port',name:'West Port',links:[]}},facts:{}},
  goods:{stocks:{quarter:{grain:80}}},settlementDevelopment:{version:1},
  economy:{balances:{hand:10,keeper:0,guest:0},circulation:{enterprises:{mobility:{version:1}}}},
  organisations:{court:{members:{keeper:{role:'leader'}},roles:{leader:{permissions:['treasury']}}}},
  civilianSettlements:{quarter:{name:'South bank',location:'ford',founder:'court',population:100,
   resident:92,displaced:8,allocated:0,stability:80,infrastructure:100,productivity:20,storage:100,
   shortageDays:0,food:'grain',development:{initial:100,capacity:110}}}};
 ensurePurse(s,'ford');
 return {s,history:[]};
}
function choice(d,id='hand',kind='prepare',path=kind==='prepare'?'ordinary':undefined){
 return migrationSupport(d.s,id).options.find(o=>o.kind==='welcome-'+kind&&o.path===path);
}
function commit(d,id,kind,path){
 const {s,history}=d,o=choice(d,id,kind,path);
 assert.ok(o,[id,kind,path].join(' '));
 const a=s.actors[id],targetId='post-'+(++s.revision);
 s.targets[targetId]={location:a.location};
 s.time+=o.seconds;
 if(o.stamina)a.living.health.stamina-=o.stamina;
 const x=settleSupport(s,{...o,targetId,actorId:id});
 const civic={kind:o.kind,actorId:id,subject:o.subject,targetId,at:s.time,...(o.path?{path:o.path}:{}),...x};
 history.push({civic,success:true,roll:null,revision:s.revision,elapsed:o.seconds,staminaDelta:-o.stamina,manaDelta:0,
  ...(x.learned.length?{discovery:{learned:[...x.learned]}}:{})});
 validateSupport(s,history);
 return civic;
}

test('Ordinary and eight attained methods all prepare practical directions, independent reading and a bounded saving',()=>{
 const guides=new Set(),costs=new Set(),discounts=new Set();
 for(const path of ['ordinary','martial','soul','arcane','runic','dimensional','transmutation','covenant','mysticism']){
  const d=district(),{s}=d;
  if(path!=='ordinary'){
   const row={proofs:[],order:0,circle:0};
   s[path==='soul'?'souls':path]={hand:row};
   assert.ok(!choice(d,'hand','prepare',path));
   row.proofs.push('attained');row.order=row.circle=1;
  }
  const before=structuredClone(s);
  const q=choice(d,'hand','prepare',path);
  assert.deepEqual(s,before);
  assert.ok(q.stamina>0&&q.seconds>0);
  costs.add(q.stamina+'/'+q.seconds);
  const v=commit(d,'hand','prepare',path);
  assert.deepEqual(s.actors.guest.knowledge,[]);
  assert.equal(s.actors.hand.mana,100);
  assert.ok(!choice(d,'hand','consult')&&!choice(d,'guest','prepare'));
  const plan=welcomeAt(s,'ford',s.time,v.until);
  assert.equal(plan.path,path);
  assert.equal(welcomeAt(s,'ford',s.time,v.until+1),undefined);
  plan.until=0;
  assert.ok(welcomeAt(s,'ford',s.time,v.until));
  s.actors.hand.location='sea';
  const r=commit(d,'guest','consult');
  assert.deepEqual(v.learned,r.learned);
  guides.add(s.world.facts[r.learned[0]].text);
  assert.ok(!choice(d,'guest','consult'));
  assert.deepEqual(s.civilianSettlements,before.civilianSettlements);
  assert.ok(!s.civilHomes);
  const house=choice(d,'keeper','rehouse');
  assert.ok(house.seconds<3600);
  discounts.add(house.seconds);
 }
 assert.equal(guides.size,9);assert.equal(costs.size,9);assert.ok(discounts.size>=5);
});

test('A prepared desk augments an actual authorised project. It cannot consume a protected reserve, invent housing or bypass an authored response',()=>{
 const d=district(),{s}=d,c=s.civilianSettlements.quarter;
 commit(d,'hand','prepare');
 const can=()=>choice(d,'keeper','rehouse');
 assert.ok(!choice(d,'guest','rehouse'));
 const stock=s.goods.stocks.quarter;
 stock.grain=30;assert.ok(!can());
 stock.grain=80;
 c.development.capacity=92;assert.ok(!can());
 c.development.capacity=110;c.stability=29;assert.ok(!can());
 c.stability=70;
 s.targets.order={location:'ford',warfare:{kind:'resettle',settlement:'quarter'}};
 assert.ok(!can());delete s.targets.order;
 const balances=structuredClone(s.economy.balances);
 const x=commit(d,'keeper','rehouse');
 assert.equal(x.resettled,5);assert.equal(x.provisionsConsumed,1);
 assert.deepEqual([c.resident,c.displaced,c.population,stock.grain],[97,3,100,79]);
 assert.deepEqual(s.economy.balances,balances);
 s.time+=day;
 assert.ok(!can());
});
test('Expiry, a later issue and movement preserve the original plan, daily limit and receipt boundaries',()=>{
 const d=district(),{s,history}=d;
 const guide=commit(d,'hand','prepare'),first=s.time;
 s.actors.hand.location='sea';assert.ok(!choice(d));
 s.time=guide.until-3500;
 assert.ok(!choice(d,'keeper','rehouse'));
 s.time=guide.until-20;assert.ok(!choice(d,'guest','consult'));
 s.time=guide.until;assert.ok(!welcomeAt(s,'ford',s.time,s.time+1));
 s.actors.hand.location='ford';
 const renewed=commit(d,'hand','prepare');
 assert.deepEqual(renewed.learned,[]);
 assert.equal(welcomeAt(s,'ford',first,first+600).revision,history[0].revision);
 const x=commit(d,'guest','consult');
 assert.equal(x.plan,history[1].revision);
 for(const change of [r=>r[0].elapsed--,r=>r[0].civic.path='arcane',r=>r[1].staminaDelta=0,
  r=>r[2].civic.plan--,r=>r[2].discovery.learned=[]]){
  const h=structuredClone(history);change(h);assert.throws(()=>validateSupport(s,h));
 }
 s.migrationSupport.plans.ford[0].until++;
 assert.throws(()=>validateSupport(s,history));
});
test('Open seats work without inventing a census. Bodies, path restrictions and available effort still matter',()=>{
 const d=district(),{s}=d,a=s.actors.hand;
 a.location='sea';s.actors.guest.location='sea';
 a.living.race='builder';s.martial={hand:{proofs:['earned']}};
 assert.ok(!choice(d,'hand','prepare','martial'));
 a.possession={};assert.ok(!choice(d));delete a.possession;
 a.living.health.stamina=0;assert.ok(!choice(d));
 delete a.living.health.stamina;
 const x=commit(d,'hand','prepare');
 assert.equal(x.unmetered,true);
 assert.ok(choice(d,'guest','consult'));assert.ok(!choice(d,'guest','rehouse'));
 assert.deepEqual(Object.keys(s.civilianSettlements),['quarter']);
});

test('A paid volunteer and a second authorised steward use the real register and project exactly once',()=>{
 let s=currentFixture();
 s.actors.a.living=ordinaryHuman('Steward');
 s.actors.b={...structuredClone(s.actors.a),controller:'b',living:ordinaryHuman('Porter')};
 Object.assign(s.actors.b.living.health,{stamina:100,maxStamina:100});
 const ent=(kind,name)=>({kind,name,summary:name,links:[],revision:0});
 s.world={gm:'gm',entities:{yard:ent('town','Yard'),guild:ent('guild','Guild'),town:ent('town','Quarter')},facts:{}};
 s.economy={currencyUnit:'copper',balances:{a:0,b:0,town:34,guild:20},professions:{}};
 s.goods={items:{grain:{name:'Grain',kind:'food'}},stocks:{a:{},b:{},guild:{},town:{grain:60}},recipes:{}};
 s.organisations={guild:{roles:{member:{title:'Member',rank:0,permissions:[]},
  leader:{title:'Leader',rank:1,permissions:['appoint','treasury']}},
  members:{a:{role:'leader',standing:1,joinedAt:0}},entryRole:'member',open:true,objectives:{}}};
 s.civilianSettlements={town:{name:'Quarter',location:'yard',founder:'guild',food:'grain',population:100,storage:100,
  productivity:10,resident:92,displaced:8,allocated:0,infrastructure:100,stability:80,shortageDays:0,revision:0}};
 validate(s);
 const provinces={centre:{name:'Township',seat:'yard',sovereign:'guild',locations:['yard']}};
 const inputs={economicExpansion:{version:1},enterpriseExpansion:{version:1},enterpriseGovernance:{version:1},enterpriseNetworks:{version:1},
  economicMobility:{version:1},economicPolitics:{version:1},politicalGeography:{version:1,provinces},settlementDevelopment:{version:1}};
 function execute(who,prompt){
  const q={campaignId:s.campaignId,rulesVersion:s.rulesVersion,expectedRevision:s.revision,requestId:'project-'+s.revision,...prompt};
  const {result,state}=resolveCurrent(s,q,who);
  assert.equal(result.status,'committed',result.reason);
  assert.equal(state.rng,s.rng);
  validate(state);
  assert.equal(resolveCurrent(state,q,who).state,state);
  s=state;
  return result;
 }
 execute('gm',{intent:'gm-register',inputs});
 const option=(id,kind)=>civilisationContext(s,id).options.find(o=>o.kind===kind);
 function act(actorId,kind){
  const {intent,targetId,seconds,stamina}=option(actorId,kind);
  const r=execute(s.actors[actorId].controller,{actorId,intent,targetId});
  assert.equal(r.roll,null);assert.equal(r.elapsed,seconds);assert.equal(r.staminaDelta??0,stamina?-stamina:0);
  return r.civic;
 }
 act('b','welcome-prepare');
 assert.ok(!option('b','welcome-rehouse'));
 act('a','welcome-consult');
 const x=act('a','welcome-rehouse');
 assert.equal(x.resettled,5);
 assert.equal(s.civilianSettlements.town.displaced,3);
 assert.equal(s.civilianSettlements.town.resident,97);
 assert.equal(s.goods.stocks.town.grain,59);
 assert.ok(!option('a','welcome-rehouse'));
 validate(JSON.parse(JSON.stringify(s)));
});
