import {test} from 'node:test';
import assert from 'node:assert/strict';
import {currentFixture,validate,resolveCurrent,inspectLocalActions} from './engine.mjs';
import {dailyCivilian} from './civilian-economy.mjs';
import {ordinaryHuman} from './living-actor.mjs';
import {localDesk} from './family-support.mjs';
import {projectChoices,projectGoals,projectView,validateProjects} from './settlement-projects.mjs';
const day=86400;
const scope=s=>({campaignId:s.campaignId,rulesVersion:s.rulesVersion,expectedRevision:s.revision,requestId:'project-'+s.revision});
const order=(s,id,project)=>({...scope(s),actorId:id,intent:'enterprise',targetId:localDesk(s,id),
 inputs:project?{kind:'commission-project',district:'town',project}:{kind:'build-project',district:'town'}});
const total=s=>Object.values(s.economy.balances).reduce((a,b)=>a+b,0);
const progress=s=>s.civilianSettlements.town.development;
function resolve(s,q){
 const who=s.actors[q.actorId]?.controller??'gm',out=resolveCurrent(s,q,who);
 assert.equal(out.result.status,'committed',out.result.reason+' '+out.result.detail);
 const n=out.state;
 validate(n);assert.equal(total(n),total(s));assert.equal(n.rng,s.rng);
 assert.equal(resolveCurrent(n,q,who).state,n);
 return out;
}
function blocked(s,q){
 const out=resolveCurrent(s,q,s.actors[q.actorId].controller);
 assert.equal(out.result.status,'rejected');assert.equal(out.state,s);
}
function world(fiscal=true,notice){
 const s=currentFixture();s.actors.a.living=ordinaryHuman('Steward');
 const crew=['b','c','d','e','f'];
 for(const id of crew)s.actors[id]={...structuredClone(s.actors.a),controller:id,living:ordinaryHuman('Resident '+id)};
 for(const id of crew)Object.assign(s.actors[id].living.health,{stamina:100,maxStamina:100});
 s.lifecycles=Object.fromEntries(Object.keys(s.actors).map(id=>[id,{ageSeconds:32*31536000,registeredAt:0}]));
 const place=(kind,name,links=[])=>({kind,name,summary:name,links,revision:0});
 const nearby=[{kind:'entity',id:'yard'}];
 s.world={gm:'gm',entities:{yard:place('place','Yard'),farm:place('village','Farm'),town:place('town','Town',nearby),
  guild:place('guild','Guild',nearby),shop:place('shop','Baker',nearby)},facts:{}};
 s.economy={currencyUnit:'copper',balances:{a:0,b:0,c:0,d:0,e:0,f:0,...(fiscal?{town:34}:{}),guild:20,shop:15},professions:{}};
 s.goods={items:{grain:{name:'Grain',kind:'food'},bread:{name:'Loaf',kind:'food'}},
  stocks:{a:{},b:{},c:{},d:{},e:{},f:{},guild:{},town:{grain:60},shop:{bread:12}},recipes:{}};
 if(fiscal)s.targets.loaf={location:'yard',progress:0,goods:{kind:'buy',vendor:'shop',item:'bread',quantity:1,price:10,cost:0,seconds:60,dc:0,uses:6}};
 if(notice){
  s.world.facts[notice]={entityId:'shop',kind:'fact',discovery:'narrative',text:'Fresh loaves here.',revision:0};
  s.targets.loaf.goods.requiresKnowledge=[notice];
 }
 s.targets.path={location:'yard',progress:0,travel:{to:'farm',seconds:60,cost:0,requires:['walk']}};
 s.organisations={guild:{roles:{member:{title:'Member',rank:0,permissions:[]},
  leader:{title:'Leader',rank:1,permissions:fiscal?['appoint','treasury']:['appoint']}},
  members:{a:{role:'leader',standing:1,joinedAt:0}},entryRole:'member',open:true,objectives:{}}};
 s.civilianSettlements={town:{name:'Town',location:'yard',founder:'guild',food:'grain',population:100,storage:100,productivity:10,resident:100,displaced:0,
  allocated:0,infrastructure:100,stability:80,shortageDays:0,revision:0,governance:{confidence:{guild:65},grievances:0,serviceDays:{}},
  ...(fiscal?{fiscal:{reserveCoins:20,levyPercent:10,dailyCap:5}}:{})}};
 validate(s);
 const provinces={centre:{name:'Township',seat:'yard',sovereign:'guild',locations:['yard','farm']}};
 const inputs={economicExpansion:{version:1},enterpriseExpansion:{version:1},enterpriseGovernance:{version:1},enterpriseNetworks:{version:1},
  economicMobility:{version:1},economicPolitics:{version:1},politicalGeography:{version:1,provinces}};
 const n=resolve(s,{...scope(s),intent:'gm-register',inputs}).state;
 assert.deepEqual(projectChoices(n,'a'),[]);
 return resolve(n,{...scope(n),intent:'gm-register',inputs:{settlementDevelopment:{version:1}}}).state;
}
const start=(s,kind)=>resolve(s,order(s,'a',kind)).state;
function finish(s){
 const ids=['b','c','d','e','f'];let result;
 while(progress(s).project){
  s.time=projectView(s,'town').nextShift;
  const id=ids.shift(),out=resolve(s,order(s,id));
  s=out.state;result=out.result.finance;
 }
 assert.equal(result.completed,true);
 return {state:s,result};
}
function autonomous(actor){
 actor.controller='world';
 actor.agency={personality:{ambition:60,diligence:75,caution:55,sociability:50,compassion:70},
 relationships:{},goals:[],memory:[],consents:[],shareable:[],carePolicy:'open',routine:{interval:3600,nextAt:0}};
}
test('a housing order consumes provisions and pays only for completed local shifts with real exertion',()=>{
 const s=world(),n=start(s,'housing');
 assert.equal(n.time-s.time,600);
 assert.equal(n.goods.stocks.town.grain,52);assert.equal(n.economy.balances.town,34);
 assert.equal(projectView(n,'town').remaining,4);
 assert.ok(inspectLocalActions(n,'b','b').options.some(x=>x.inputs?.kind==='build-project'&&x.coinDelta===1&&x.seconds===3600));
 const out=resolve(n,order(n,'b')),m=out.state;
 assert.equal(m.time-n.time,3600);assert.equal(m.economy.balances.b,1);assert.equal(m.economy.balances.town,33);
 assert.equal(m.economy.circulation.enterprises.mobility.people.b.earned,'1');
 assert.ok(m.actors.b.living.health.stamina<n.actors.b.living.health.stamina);
 assert.equal(progress(m).capacity,110);assert.equal(out.result.finance.remaining,3);
 assert.equal(projectView(m,'town').nextShift,n.time+day);
 blocked(m,order(m,'c'));blocked(m,order(m,'b'));blocked(m,order(m,'a'));blocked(m,order(m,'a','granary'));
 const done=finish(n);
 assert.equal(done.state.time,n.time+3*day+3600);assert.equal(done.result.capacity,135);assert.equal(progress(done.state).capacity,135);
 assert.equal(done.state.economy.balances.town,30);
 blocked(done.state,order(done.state,'a','granary'));
 done.state.time+=30*day;assert.ok(projectChoices(done.state,'a').length);
});
test('a village without a treasury can commission voluntary local labour and finish irrigation over several days',()=>{
 let s=world(false);for(const id of ['a','b','c'])autonomous(s.actors[id]);
 assert.equal(projectGoals(s,'a')[0].project,'irrigation');
 const npc=(n,id)=>resolve(n,{...scope(n),actorId:id,targetId:id,intent:'npc-turn'}).state;
 s=npc(s,'a');assert.equal(projectView(s,'town').wage,0);
 assert.equal(projectGoals(s,'b')[0].kind,'build-project');
 s=npc(s,'b');assert.equal(projectView(s,'town').remaining,3);
 assert.deepEqual(projectGoals(s,'b'),[]);
 s.actors.b.agency.personality.compassion=10;
 s.time+=day;assert.deepEqual(projectGoals(s,'b'),[]);
 s.actors.b.agency.personality.compassion=70;
 for(const id of ['c','b','c']){s=npc(s,id);s.time+=day;}
 assert.equal(progress(s).improvements.irrigation,1);assert.equal(dailyCivilian(s.civilianSettlements.town,s).production,12);
 assert.equal(s.economy.balances.town,undefined);assert.equal(s.economy.balances.b,0);
});
test('a granary creates storage only and a market needs prosperity, a supplied stall and public access',()=>{
 const s=world(),g=finish(start(s,'granary'));
 assert.equal(g.result.storage,150);assert.equal(g.state.goods.stocks.town.grain,54);
 blocked(s,order(s,'a','market'));progress(s).prosperity=70;
 const closed=structuredClone(s);closed.targets.path.secret=true;
 assert.ok(!projectChoices(closed,'a').some(x=>x.project==='market'));
 const bare=structuredClone(s);delete bare.goods.stocks.shop.bread;
 blocked(bare,order(bare,'a','market'));
 const notice='fact-shop-notice';
 const known=world(true,notice);progress(known).prosperity=70;
 blocked(known,order(known,'a','market'));
 known.actors.a.knowledge.push(notice);
 const m=finish(start(known,'market'));
 assert.ok(!m.state.actors.b.knowledge.includes(notice));assert.equal(m.result.markets,1);assert.equal(progress(m.state).improvements.market,1);
 m.state.time+=30*day;blocked(m.state,order(m.state,'a','market'));
});
test('no remote, forged or underfunded mandate, no ration or wage below reserves, and no payment after expiry',()=>{
 const s=world();
 blocked(s,order(s,'b','housing'));
 blocked(s,{...order(s,'a','housing'),inputs:{...order(s,'a','housing').inputs,wage:50}});
 const away=structuredClone(s);away.actors.a.location='farm';
 assert.deepEqual(projectChoices(away,'a'),[]);
 const overnight=structuredClone(s);overnight.time=day-300;overnight.civilianSettlements.town.productivity=1;
 overnight.goods.stocks.town.grain=38;blocked(overnight,order(overnight,'a','housing'));assert.equal(overnight.goods.stocks.town.grain,38);
 const poor=structuredClone(s);poor.economy.balances.town=23;blocked(poor,order(poor,'a','housing'));
 const n=start(s,'housing');n.economy.balances.town=20;blocked(n,order(n,'b'));
 n.economy.balances.town=34;n.goods.stocks.town.grain=29;
 assert.equal(projectView(n,'town').paused,true);blocked(n,order(n,'b'));n.goods.stocks.town.grain=40;
 const occupied=structuredClone(n);occupied.militaryFronts={front:{location:'yard',owner:'outsider'}};
 assert.deepEqual(projectChoices(occupied,'b'),[]);
 n.time+=14*day;blocked(n,order(n,'b'));assert.equal(projectView(n,'town'),undefined);
});
test('malformed project state, duplicate shifts and an invalid workforce fail validation',()=>{
 const n=start(world(),'housing'),s=resolve(n,order(n,'b')).state;
 for(const change of [w=>w.wage=50,w=>w.workers.push(w.workers[0]),w=>w.org='elsewhere',w=>w.shifts=1,
  w=>w.workers[0].actor='a',w=>w.workers[0].at=1,w=>w.officer='nobody']){
  const c=structuredClone(s);change(progress(c).project);
  assert.throws(()=>validateProjects(c),/settlement project/);
 }
});
test('crossing midnight cannot open a second shift or spend below the updated reserve',()=>{
 const s=world();s.time=day-2400;
 const n=start(s,'granary');
 const low=structuredClone(n);low.civilianSettlements.town.productivity=1;low.goods.stocks.town.grain=35;
 blocked(low,order(low,'b'));
 const m=resolve(n,order(n,'b')).state;
 assert.equal(m.time,day+1800);blocked(m,order(m,'c'));
 m.time=n.time+day-1;blocked(m,order(m,'b'));
 m.time++;assert.equal(resolve(m,order(m,'b')).result.finance.remaining,1);
});
test('recovery rehouses existing civilians through an authorised local decision without spending protected grain',()=>{
 const s=world(),c=s.civilianSettlements.town;
 c.resident-=8;c.displaced+=8;
 const q=id=>({...order(s,id),inputs:{kind:'resettle-households',district:'town'}});
 blocked(s,q('b'));
 const food=s.goods.stocks.town.grain;
 s.goods.stocks.town.grain=dailyCivilian(c).need*3;
 blocked(s,q('a'));s.goods.stocks.town.grain=food;
 assert.ok(projectChoices(s,'a').some(x=>x.kind==='resettle-households'));
 const {state:n,result:r}=resolve(s,q('a')),next=n.civilianSettlements.town;
 assert.equal(n.time,s.time+3600);assert.equal(r.finance.resettled,5);
 assert.equal(next.resident,97);assert.equal(next.displaced,3);
 assert.equal(next.population,c.population);assert.equal(n.goods.stocks.town.grain,food-1);
 assert.ok(next.governance.confidence.guild>c.governance.confidence.guild);
 const authored=structuredClone(s);
 authored.targets.registered={location:'yard',warfare:{kind:'resettle',settlement:'town'}};
 assert.ok(!projectChoices(authored,'a').some(x=>x.kind==='resettle-households'));
});
