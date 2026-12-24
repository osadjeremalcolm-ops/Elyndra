import {test} from 'node:test';
import assert from 'node:assert/strict';
import {currentFixture,validate,resolveCurrent,inspectLocalActions} from './engine.mjs';
import {ordinaryHuman} from './living-actor.mjs';
import {localDesk} from './family-support.mjs';
import {fiscalChoices,fiscalView,fiscalGoals,dutyPercent} from './fiscal-policy.mjs';

import {spendingPower} from './economic-circulation.mjs';
import {politicalEconomy,districtAt} from './political-economy.mjs';
import {contextualWindows} from './system-windows.mjs';

const day=86400;
const scope=s=>({campaignId:s.campaignId,rulesVersion:s.rulesVersion,expectedRevision:s.revision,requestId:'fiscal-'+s.revision});
const act=(s,actorId,intent,targetId)=>({...scope(s),actorId,intent,targetId});
const decision=(s,id,kind,extras={})=>({...act(s,id,'enterprise',localDesk(s,id)),inputs:{kind,district:'town',...extras}});
const money=s=>Object.values(s.economy.balances).reduce((a,b)=>a+b,0);
const policy=s=>s.economy.circulation.enterprises.political.districts.town.fiscal;
const citizen=s=>s.economy.circulation.enterprises.mobility.people.b;
function step(s,q){
 const principal=s.actors[q.actorId]?.controller??'gm',out=resolveCurrent(s,q,principal);
 assert.equal(out.result.status,'committed',out.result.reason);
 validate(out.state);assert.equal(money(out.state),money(s));assert.equal(resolveCurrent(out.state,q,principal).state,out.state);
 return out.state;
}
function blocked(s,q){
 const out=resolveCurrent(s,q,s.actors[q.actorId].controller);
 assert.equal(out.result.status,'rejected');assert.equal(out.state,s);
}
function world({market=true}={}){
 const s=currentFixture();s.actors.a.living=ordinaryHuman('Steward');
 for(const [k,name] of [['b','Citizen'],['c','Buyer']])s.actors[k]={...structuredClone(s.actors.a),controller:k,living:ordinaryHuman(name)};
 s.lifecycles=Object.fromEntries(Object.keys(s.actors).map(id=>[id,{ageSeconds:32*31536000,registeredAt:0}]));
 const place=(kind,name,links=[])=>({kind,name,summary:name,links,revision:0});
 const nearby=[{kind:'entity',id:'yard'}];
 s.world={gm:'gm',entities:{yard:place('place','Yard'),town:place('town','Town',nearby),guild:place('guild','Guild',nearby),shop:place('shop','Baker',nearby)},facts:{}};
 s.economy={currencyUnit:'copper',balances:{a:0,b:0,c:100,town:34,guild:20,shop:15},professions:{}};
 s.goods={items:{grain:{name:'Grain',kind:'food'},bread:{name:'Loaf',kind:'food'}},stocks:{a:{},b:{},c:{},guild:{},town:{grain:60},shop:{bread:12}},recipes:{}};
 if(market)s.targets.loaf={location:'yard',progress:0,goods:{kind:'buy',vendor:'shop',item:'bread',quantity:1,price:10,cost:0,seconds:60,dc:0,uses:6}};
 s.organisations={guild:{roles:{member:{title:'Member',rank:0,permissions:[]},leader:{title:'Leader',rank:1,permissions:['appoint','treasury']}},
  members:{a:{role:'leader',standing:1,joinedAt:0}},entryRole:'member',open:true,objectives:{}}};
 s.civilianSettlements={town:{name:'Town',location:'yard',founder:'guild',food:'grain',population:100,storage:100,productivity:10,resident:100,displaced:0,
  allocated:0,infrastructure:100,stability:80,shortageDays:0,revision:0,governance:{confidence:{guild:65},grievances:0,serviceDays:{}},
  fiscal:{reserveCoins:20,levyPercent:10,dailyCap:5}}};
 validate(s);
 return step(s,{...scope(s),intent:'gm-register',inputs:{economicExpansion:{version:1},enterpriseExpansion:{version:1},
  enterpriseGovernance:{version:1},enterpriseNetworks:{version:1},economicMobility:{version:1},economicPolitics:{version:1}}});
}
const offer=s=>step(s,decision(s,'a','open-relief',{amount:6}));
const makeNpc=a=>Object.assign(a,{controller:'world',agency:{personality:{ambition:60,diligence:75,caution:55,sociability:50,compassion:70},
 relationships:{},goals:[],memory:[],consents:[],shareable:[],carePolicy:'open',routine:{interval:3600,nextAt:0}}});

test('district duty replaces the default once, retains fractional pennies and responds to civic confidence',()=>{
 let s=world();
 assert.equal(dutyPercent(s,'town'),5);
 blocked(s,decision(s,'b','set-stall-duty',{percent:18}));
 blocked(s,decision(s,'a','set-stall-duty',{percent:26}));
 blocked(s,decision(s,'a','set-stall-duty',{percent:18,org:'guild'}));
 s.civilianSettlements.town.stability=40;
 blocked(s,decision(s,'a','set-stall-duty',{percent:18}));
 s.civilianSettlements.town.stability=80;
 function purchase(rate){
  const prior=s.economy.balances,fraction=s.economy.circulation.books.shop?.fraction??0;
  s=step(s,act(s,'c','buy','loaf'));
  const after=s.economy.balances,cost=prior.c-after.c,assessed=cost*rate+fraction,tax=Math.floor(assessed/100);
  assert.ok(cost>0);assert.equal(after.town-prior.town,tax);assert.equal(after.shop-prior.shop,cost-tax);
  assert.equal(s.economy.circulation.books.shop.fraction,assessed%100);
 }
 purchase(5);
 s=step(s,decision(s,'a','set-stall-duty',{percent:18}));
 assert.equal(s.economy.circulation.stallDutyPercent,5);
 assert.equal(s.civilianSettlements.town.governance.confidence.guild,62);
 assert.equal(fiscalView(s,'b','town').dutyPercent,18);
 purchase(18);
 blocked(s,decision(s,'a','set-stall-duty',{percent:0}));
 s.time+=7*day;
 s=step(s,decision(s,'a','set-stall-duty',{percent:0}));
 purchase(0);
 assert.equal(s.economy.circulation.books.shop.duties,s.economy.balances.town-34);
});

test('relief is a limited public offer and only actual local claims transfer money',()=>{
 let s=world();
 blocked(s,decision(s,'a','open-relief',{amount:15}));
 blocked(s,decision(s,'b','open-relief',{amount:1}));
 const original=s.economy.balances;
 s=offer(s);
 assert.deepEqual(s.economy.balances,original);
 assert.deepEqual(fiscalView(s,'b','town'),{dutyPercent:5,relief:{remaining:6,expires:s.time+3*day},availableAid:2});
 blocked(s,decision(s,'a','claim-relief'));blocked(s,decision(s,'c','claim-relief'));
 blocked(s,decision(s,'b','claim-relief',{amount:6}));
 assert.ok(inspectLocalActions(s,'b','b').options.some(x=>x.inputs?.kind==='claim-relief'&&x.coinDelta===2));
 const before=s.time,rng=s.rng;
 s=step(s,decision(s,'b','claim-relief'));
 assert.equal(s.time,before+60);assert.equal(s.rng,rng);
 assert.deepEqual(s.economy.balances,{...original,b:2,town:32});assert.equal(citizen(s).received,'2');
 assert.deepEqual(fiscalView(s,'c','town'),{dutyPercent:5,relief:{remaining:4,expires:before+3*day}});
 s.economy.balances.b=0;blocked(s,decision(s,'b','claim-relief'));
 const forged=structuredClone(s);policy(forged).relief.amount=1;assert.throws(()=>validate(forged));
 s.time+=3*day;
 assert.equal(fiscalView(s,'b','town').relief,undefined);
 blocked(s,decision(s,'a','open-relief',{amount:1}));
 s.time+=4*day;s=offer(s);assert.deepEqual(policy(s).relief.claims,{});
});

test('means checks include savings and current free treasury balance, and lapse at expiry',()=>{
 let s=offer(world());
 citizen(s).saved=2;blocked(s,decision(s,'b','claim-relief'));
 citizen(s).saved=1;assert.equal(fiscalView(s,'b','town').availableAid,1);
 citizen(s).saved=0;
 s.economy.balances.town=20;blocked(s,decision(s,'b','claim-relief'));
 s.economy.balances.town=21;
 const last=structuredClone(s);last.time+=3*day-60;blocked(last,decision(last,'b','claim-relief'));
 s.actors.b.location='away';assert.deepEqual(fiscalChoices(s,'b','town'),[]);s.actors.b.location='yard';
 s=step(s,decision(s,'b','claim-relief'));
 assert.equal(s.economy.balances.town,20);assert.equal(s.economy.balances.b,1);
});

test('an NPC officer considers public conditions and a local NPC may independently collect support',()=>{
 let s=world({market:false});makeNpc(s.actors.a);
 s.time+=day;s.civilianSettlements.town.shortageDays=1;
 assert.deepEqual(fiscalGoals(s,'a','town'),[]);
 s.civilianSettlements.town.stability=40;
 const goals=fiscalGoals(s,'a','town');assert.equal(goals[0].kind,'open-relief');
 s.economy.balances.b=80;assert.deepEqual(fiscalGoals(s,'a','town'),goals);
 s.economy.balances.b=0;s=step(s,act(s,'a','npc-turn','a'));
 assert.ok(policy(s).relief);
 assert.deepEqual(fiscalGoals(s,'b','town'),[]);
 makeNpc(s.actors.b);assert.deepEqual(fiscalGoals(s,'b','town'),[{kind:'claim-relief',district:'town'}]);
 const n=step(s,act(s,'b','npc-turn','b'));
 assert.equal(n.economy.balances.b,2);assert.equal(n.economy.balances.town,32);
});

test('authority follows the district, while applicants cannot exploit an old office or an absent body',()=>{
 let s=world();
 delete s.civilianSettlements.town.governance;
 s=step(s,decision(s,'a','set-stall-duty',{percent:12}));
 assert.equal(dutyPercent(s,'town'),12);
 s=offer(s);
 s.organisations.guild.members.b={role:'leader',standing:1,joinedAt:s.revision};
 s.organisations.guild.members.a.role='member';
 blocked(s,decision(s,'a','claim-relief'));
 blocked(s,decision(s,'b','claim-relief'));
 s.organisations.guild.members.b.role='member';
 assert.equal(fiscalView(s,'b','town').availableAid,2);
 s.actors.b.living.health.hp=0;
 assert.equal(fiscalView(s,'b','town'),undefined);
 assert.deepEqual(fiscalChoices(s,'b','town'),[]);
});

test('approved procurement and open relief compete for the same unprotected copper',()=>{
 let s=offer(world());
 s.goods.stocks.c.grain=5;
 s=step(s,decision(s,'c','offer-provisions',{quantity:5,price:13,kickback:0}));
 const ref={proposal:s.revision};
 s=step(s,decision(s,'a','approve-provisions',ref));
 const aidFirst=step(s,decision(s,'b','claim-relief'));
 blocked(aidFirst,decision(aidFirst,'c','supply-provisions',ref));
 assert.equal(aidFirst.economy.balances.town,32);
 assert.equal(aidFirst.goods.stocks.c.grain,5);
 const purchaseFirst=step(s,decision(s,'c','supply-provisions',ref));
 assert.equal(fiscalView(purchaseFirst,'b','town').availableAid,1);
 const last=step(purchaseFirst,decision(purchaseFirst,'b','claim-relief'));
 assert.equal(last.economy.balances.town,last.civilianSettlements.town.fiscal.reserveCoins);
 assert.equal(last.economy.balances.b,1);
 assert.equal(last.goods.stocks.town.grain,65);
});

const clean=(s,id='b')=>decision(s,id,'work-project');
const works=(s,id='a',shifts=2,wage=2)=>decision(s,id,'open-works',{shifts,wage});
const project=s=>politicalEconomy(s).districts.town.works;

test('public works pay once from the district, spend a real hour and stamina and improve stability without a roll',()=>{
 const s=world();
 Object.assign(s.actors.b.living.health,{stamina:100,maxStamina:100});
 blocked(s,works(s,'b'));blocked(s,works(s,'a',5));blocked(s,works(s,'a',1,5));
 const ready=step(s,works(s));
 assert.equal(ready.economy.balances.town,s.economy.balances.town);
 blocked(ready,clean(ready,'a'));blocked(ready,works(ready));
 const options=inspectLocalActions(ready,'b','b').options;
 assert.ok(options.some(x=>x.inputs?.kind==='work-project'&&x.seconds===3600&&x.coinDelta===2));
 const view=spendingPower(ready,'b',options);
 assert.equal(view.policy.works.remaining,2);assert.ok(view.wages.some(w=>w.wage===2&&w.name.includes('clean-up')));
 assert.ok(!JSON.stringify(view.policy).includes('workers'));
 const notices=contextualWindows({},{actorId:'b',records:['economy'],purchasingPower:view});
 assert.match(JSON.stringify(notices),/Clean-up shifts/);
 const n=step(ready,clean(ready));
 assert.equal(n.time,ready.time+3600);
 assert.deepEqual(n.rng,ready.rng);
 assert.ok(n.actors.b.living.health.stamina<100);
 assert.equal(n.economy.balances.town,32);assert.equal(n.economy.balances.b,2);
 assert.equal(citizen(n).earned,'2');assert.equal(n.civilianSettlements.town.stability,81);
 assert.deepEqual(project(n).workers,['b']);blocked(n,clean(n));
 const done=step(n,clean(n,'c'));
 assert.equal(spendingPower(done,'b').policy.works,undefined);
 assert.equal(done.civilianSettlements.town.infrastructure,100);
 assert.equal(done.economy.balances.town,30);
});

test('public works recheck surplus, local conditions, effort, expiry and receipts',()=>{
 const s=world();
 Object.assign(s.actors.b.living.health,{stamina:1,maxStamina:100});
 const n=step(s,works(s));
 blocked(n,clean(n));
 n.actors.b.living.health.stamina=100;
 n.lifecycles.b.ageSeconds=8*31536000;blocked(n,clean(n));
 n.lifecycles.b.ageSeconds=15*31536000;
 n.economy.balances.town=21;blocked(n,clean(n));
 n.economy.balances.town=22;
 n.civilianSettlements.town.stability=90;blocked(n,clean(n));
 n.civilianSettlements.town.stability=89;
 blocked(n,decision(n,'b','work-project',{wage:1}));
 const broken=structuredClone(n);project(broken).workers=['c','c'];assert.throws(()=>validate(broken),/public works/);
 n.time+=3*day-3599;blocked(n,clean(n));blocked(n,works(n,'a',1));
 n.time+=4*day+3600;
 const fresh=step(n,works(n,'a',1));assert.equal(project(fresh).shifts,1);
});

test('an independent official and worker can separately choose to run and take a shift',()=>{
 const s=world({market:false});
 s.civilianSettlements.town.stability=60;
 makeNpc(s.actors.a);makeNpc(s.actors.b);
 const ready=step(s,act(s,'a','npc-turn','a'));
 assert.equal(project(ready).issuer,'a');assert.equal(ready.economy.balances.b,0);
 const n=step(ready,act(ready,'b','npc-turn','b'));
 assert.deepEqual(project(n).workers,['b']);
 assert.equal(n.economy.balances.b,1);assert.equal(citizen(n).earned,'1');
});

test('political activation is additive and rejects a second installation, forged districts and fictitious ports',()=>{
 const s=world(),e=s.economy.circulation.enterprises;
 assert.equal(districtAt(s,'yard'),'town');
 assert.equal(districtAt(s,'unknown'),undefined);
 const request=cfg=>({...scope(s),intent:'gm-register',inputs:{economicPolitics:cfg}});
 assert.equal(resolveCurrent(s,request({version:1}),'gm').state,s);
 const bad=structuredClone(s);delete politicalEconomy(bad).districts.town;
 assert.throws(()=>validate(bad),/fiscal coverage/);
 delete e.political;validate(s);
 assert.ok(!spendingPower(s,'a').policy);blocked(s,works(s));
 for(const invalid of [{version:2},{version:1,ports:{guild:{location:'yard'}}},{version:1,districts:{}}])
  assert.equal(resolveCurrent(s,request(invalid),'gm').state,s);
 const n=step(s,request({version:1}));
 assert.deepEqual(n.actors,s.actors);assert.deepEqual(n.economy.balances,s.economy.balances);
 assert.deepEqual(n.goods,s.goods);assert.equal(n.time,s.time);
 assert.equal(districtAt(n,'yard'),'town');
});

test('a new district and an arriving NPC join existing policy with their own local rights',()=>{
 const base=world(),s=step(base,decision(base,'a','set-stall-duty',{percent:10}));
 const resident=structuredClone(s.actors.b);
 resident.living=ordinaryHuman('New resident');resident.location='village';makeNpc(resident);
 const entity=(kind,name,links=[])=>({kind,name,links,summary:name});
 const inputs={entities:{village:entity('place','Village'),ward:entity('town','Village ward',[{kind:'entity',id:'village'}]),
    visitor:entity('person','New resident',[{kind:'actor',id:'newcomer'}])},
  actors:{newcomer:resident},stocks:{ward:{},newcomer:{}},accounts:['newcomer','ward'],
  civilianSettlements:{ward:{name:'Village ward',location:'village',founder:'guild',food:'grain',population:25,
   storage:100,productivity:10,governance:true,fiscal:{reserveCoins:10,levyPercent:5,dailyCap:2}}}};
 const n=step(s,{...scope(s),intent:'gm-register',inputs});
 assert.ok(localDesk(n,'newcomer'));
 assert.equal(spendingPower(n,'newcomer').policy.dutyPercent,5);
 assert.equal(spendingPower(n,'a').policy.dutyPercent,10);
 assert.equal(spendingPower(n,'newcomer').policy.district,'ward');
 blocked(n,decision(n,'a','open-relief',{district:'ward',amount:1}));
});
