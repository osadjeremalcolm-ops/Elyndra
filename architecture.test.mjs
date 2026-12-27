import {test} from 'node:test';
import assert from 'node:assert/strict';
import {currentFixture,decodeCurrent,resolveCurrent,inspectWorkshop,view,validate} from './engine.mjs';
import {gmContext} from './world-registry.mjs';
import {ordinaryHuman} from './living-actor.mjs';
import {dailyCivilian} from './civilian-economy.mjs';
import {settlementProfile} from './settlement-development.mjs';
import {equipmentCondition,spendEquipmentWear} from './crafted-equipment.mjs';
import {contextualWindows,actionWindows} from './system-windows.mjs';

const scope=s=>({campaignId:s.campaignId,rulesVersion:s.rulesVersion,expectedRevision:s.revision,requestId:'build-'+s.revision});
const request=(s,inputs)=>({...scope(s),intent:'gm-register',inputs});
const step=(s,intent,targetId,actorId='a',inputs)=>({...scope(s),actorId,targetId,intent,...(inputs?{inputs}:{})});
const principal=(s,q)=>q.actorId?s.actors[q.actorId].controller:'gm';
function act(s,q){
 const before=JSON.stringify(s),p=principal(s,q);
 const out=resolveCurrent(s,q,p);
 assert.equal(out.result.status,'committed',JSON.stringify(out.result).slice(0,480));
 assert.equal(JSON.stringify(s)===before,true);
 validate(out.state);
 const replay=resolveCurrent(out.state,q,p);
 assert.equal(replay.state,out.state);assert.deepEqual(replay.result,out.result);
 return out;
}
function rejects(s,q,p=principal(s,q)){
 const before=JSON.stringify(s),out=resolveCurrent(s,q,p);
 assert.equal(out.result.status,'rejected',JSON.stringify(out.result).slice(0,240));
 assert.equal(out.state,s);assert.equal(JSON.stringify(s)===before,true);
}
const reload=s=>decodeCurrent(JSON.stringify(s),s.campaignId);
function world(){
 const s=currentFixture('builder'),a=s.actors.a;
 a.living=ordinaryHuman('Mason');a.attribute=80;
 a.knowledge.push('fact-lease','fact-charter');
 Object.assign(a.living.health,{stamina:100,maxStamina:100});
 s.actors.b={...structuredClone(a),controller:'second',living:ordinaryHuman('Carver')};
 s.actors.c={...structuredClone(a),controller:'visitor',knowledge:[],living:ordinaryHuman('Visitor')};
 const place=(kind,name,links=[])=>({kind,name,summary:name,links,revision:0});
 const nearby=[{kind:'entity',id:'yard'}];
 const fact=text=>({entityId:'yard',kind:'fact',discovery:'narrative',text,revision:0});
 s.world={gm:'gm',entities:{yard:place('place','West Bank'),farm:place('village','East Bank'),port:place('town','Port'),
  town:place('town','Town',nearby),guild:place('guild','Masons',nearby),shop:place('shop','Baker',nearby)},
  facts:{'fact-lease':fact('The masons offered the old toll yard to the builder for six copper.'),
   'fact-charter':fact('The town assigned the west bank to the masons for public works.')}};
 s.economy={currencyUnit:'copper',balances:{a:10,b:0,c:0,guild:50,shop:15},professions:{builder:{skills:['joinery'],qualifications:[],levels:[{cp:0,title:'Joiner'}]}}};
 const material={grade:6,rarity:'rare',purity:100,condition:100,origin:'Yard',form:'beam',properties:{strength:100,heat:80,'cultivation-martial':60},traits:[]};
 s.goods={items:{grain:{name:'Grain',kind:'food'},bread:{name:'Loaf',kind:'food'},beam:{name:'Oak beam',kind:'material',material},
   saw:{name:'Saw',kind:'tool'}},stocks:{a:{beam:20,saw:1},b:{beam:5,saw:1},c:{},guild:{beam:180,saw:1},town:{grain:20000},shop:{bread:12}},recipes:{}};
 s.targets.loaf={location:'yard',progress:0,goods:{kind:'buy',vendor:'shop',item:'bread',quantity:1,price:10,cost:0,seconds:60,dc:0,uses:6}};
 s.targets.path={location:'yard',progress:0,travel:{to:'port',seconds:60,cost:0,requires:['walk']}};
 s.organisations={guild:{roles:{member:{title:'Member',rank:0,permissions:[]},leader:{title:'Leader',rank:1,permissions:['appoint','treasury']}},
  members:{a:{role:'leader',standing:1,joinedAt:0},b:{role:'member',standing:0,joinedAt:0}},entryRole:'member',open:true,objectives:{}}};
 s.civilianSettlements={town:{name:'Town',location:'yard',founder:'guild',food:'grain',population:2000,storage:40000,productivity:30,resident:2000,displaced:0,
  allocated:0,infrastructure:100,stability:80,shortageDays:0,revision:0,governance:{confidence:{guild:65},grievances:0,serviceDays:{}}}};
 for(const actor of [a,s.actors.b])actor.career={builder:{cp:0,skills:['joinery'],qualifications:[],reputation:0,mastery:{joinery:70}}};
 validate(s);
 const provinces={centre:{name:'Township',seat:'yard',sovereign:'guild',locations:['yard','farm','port']}};
 const n=act(s,request(s,{economicExpansion:{version:1},politicalGeography:{version:1,provinces},settlementDevelopment:{version:1}})).state;
 n.civilianSettlements.town.development.prosperity=87;
 return n;
}
const room=(service,name,units=1,extra={})=>({service,name,units,profession:'builder',skill:'joinery',challenge:30,inputs:{beam:2},tools:{saw:1},structure:'strength',...extra});
const home=()=>({site:'home',title:{name:'Old Toll Yard',owner:'a',location:'yard',fact:'fact-lease',units:8,price:6,seller:'guild'},
 rooms:{loft:room('quarters','The hayloft',2),forge:room('workshop','Clay furnace',1,{properties:['heat'],requires:['loft']})}});
const commission=(s,architecture)=>act(s,request(s,{architecture})).state;
const build=(s,key,a)=>act(s,step(s,'craft','build-'+key,a));
test('a paid personal base expands room by room, carries its true costs, supports rest and unlocks workshop capability',()=>{
 const s=world(),original=s.time;
 let n=commission(s,home());
 assert.equal(n.time,original);assert.deepEqual(n.goods.stocks,s.goods.stocks);
 assert.equal(n.economy.balances.a,10);
 assert.equal(view(n,'c','visitor').architecture,undefined);
 const quote=inspectWorkshop(n,'a','player','build-home-loft');
 assert.ok(quote.ready);assert.equal(quote.architecture[0].fee,6);
 assert.equal(gmContext(n,'gm','a').architecture[0].rooms[1].status,'blocked');
 rejects(n,step(n,'craft','build-home-forge'));rejects(n,step(n,'craft','build-home-loft','b'));
 let out=build(n,'home-loft');n=reload(out.state);
 assert.ok(out.result.success);assert.equal(out.result.inventory.creation,undefined);
 assert.equal(out.result.inventory.architecture.fee,6);assert.equal(n.economy.balances.a,4);assert.equal(n.economy.balances.guild,56);
 assert.equal(n.goods.stocks.a.beam,18);assert.equal(n.time-original,3600);
 assert.equal(view(n,'a','player').facilities,undefined);
 out=build(n,'home-loft');n=reload(out.state);
 assert.equal(out.result.inventory.creation.components.beam,4);
 assert.equal(n.economy.balances.a,4);assert.equal(n.goods.stocks.a.beam,16);
 assert.equal(n.goods.stocks.a[out.result.inventory.creation.item],undefined);
 assert.ok(JSON.stringify(actionWindows(out.result)).includes('The hayloft'));
 rejects(n,step(n,'craft','build-home-loft'));
 const extra={site:'home',rooms:{studio:room('training','Dawn Court',1,{properties:['cultivation-martial'],capabilities:{heat:5}})}};
 n=commission(n,extra);
 rejects(n,step(n,'craft','build-home-studio'));
 n=build(n,'home-forge').state;
 const preview=inspectWorkshop(n,'a','player','build-home-studio');assert.ok(preview.ready);
 n=build(n,'home-studio').state;
 assert.equal(view(n,'a','player').architecture[0].built,4);
 assert.equal(view(n,'b','second').architecture,undefined);
 assert.match(JSON.stringify(contextualWindows(view(n,'a','player'),{records:['architecture']})),/Dawn Court/);
 n.targets.pause={location:'yard',progress:0,healthCare:{kind:'rest',hp:0,cost:0,seconds:1800,uses:1,manaRecovery:{amount:25,ceiling:100}}};
 n.actors.a.mana=75;n.actors.a.living.health.stamina=20;
 const rested=act(n,step(n,'rest','pause')).result;
 assert.ok(rested.health.quarters.stamina>0);
});

const city=()=>{
 const civic=(service,name,units,extra={})=>room(service,name,units,{district:'town',roles:['leader','member'],batch:units,wage:1,...extra});
 return {site:'bank',title:{name:'Westbank',owner:'guild',location:'yard',fact:'fact-charter',units:100},officer:'a',rooms:{
  homes:civic('housing','Quayside row',6),well:civic('works','Cistern',4),exchange:civic('market','Night market',5),
  bridge:civic('road','Twin Arches',5,{route:{to:'farm',seconds:480}}),
  hall:room('hall','Masons Hall',1,{roles:['leader']}),
  mill:room('production','Mill race',1,{roles:['leader'],production:{property:'strength',divisor:20}})}};
};
test('a supplied district builds a city exchange, housing, a public link, a mill and a real headquarters',()=>{
 const start=world(),read=s=>settlementProfile(s,'yard','a');
 let s=commission(start,city());
 assert.equal(read(s).roads,1);assert.equal(read(s).relief,0);
 assert.equal(s.targets['build-bank-homes'].progress,0);
 const beginning=s.goods.stocks.guild.beam;
 for(const k of ['homes','well','exchange'])s=build(s,'bank-'+k,'b').state;
 assert.equal(s.goods.stocks.guild.beam,beginning-30);assert.equal(s.economy.balances.b,3);
 assert.equal(read(s).capacity,read(start).capacity+6);
 assert.deepEqual(read(s).architecture,{places:6,improvements:2,markets:1});
 assert.equal(read(s).service,'market town');
 const built=build(s,'bank-bridge','b'),bridge=built.result.inventory.creation.item;
 s=reload(built.state);
 assert.equal(read(s).roads,2);assert.equal(read(s).service,'city');assert.equal(read(s).relief,15);
 assert.equal(s.civilianSettlements.town.resident,2000);
 const crossed=act(s,step(s,'move','out-'+bridge));
 assert.equal(crossed.state.actors.a.location,'farm');assert.equal(crossed.result.elapsed,480);
 assert.equal(act(crossed.state,step(crossed.state,'move','back-'+bridge)).state.actors.a.location,'yard');
 spendEquipmentWear(s,{item:bridge,wear:equipmentCondition(s,bridge).remaining});validate(s);
 assert.equal(read(s).roads,1);assert.equal(read(s).relief,10);
 rejects(s,step(s,'move','out-'+bridge));
 const repaired=act(s,step(s,'repair','mend-'+bridge));
 s=repaired.state;assert.equal(read(s).roads,2);
 const h=build(s,'bank-hall'),facility=h.result.inventory.creation.item;
 s=act(h.state,step(h.state,'establish-office','office-'+facility,'a',{name:'Old Quay',office:'headquarters',facility})).state;
 assert.equal(s.organisations.guild.offices[facility].office,'headquarters');
 const output=()=>dailyCivilian(s.civilianSettlements.town,s).production;
 const before=output(),mill=build(s,'bank-mill');s=reload(mill.state);
 assert.ok(output()>before);
 const visitor=view(s,'c','visitor');
 assert.equal(visitor.architecture[0].rooms.length,4);
 assert.doesNotMatch(JSON.stringify(visitor.architecture),/Masons Hall|Mill race|build-bank|Westbank.*beam/);
 assert.ok(mill.result.inventory.creation.quality>0);
});

test('private or unaffordable work, fabricated materials, overlapping grants and altered construction are refused',()=>{
 const s=world(),plan=home();
 rejects(s,request(s,{architecture:plan}),'player');
 for(const change of [p=>p.title.units=1,p=>p.title.fact='unknown',p=>p.rooms.loft.requires=['forge'],
   p=>p.rooms.forge.properties=['unearned'],p=>p.rooms.loft.bonus=500,p=>p.rooms.forge.service='housing',
   p=>p.rooms.loft.inputs.beam=0,p=>p.rooms.forge.challenge=500,p=>p.rooms.loft.inputs={saw:1}]){
  const p=home();change(p);rejects(s,request(s,{architecture:p}));
 }
 const invalid=city();invalid.officer='b';rejects(s,request(s,{architecture:invalid}));
 let n=commission(s,plan);rejects(n,request(n,{architecture:{...plan,site:'twin'}}));
 n.economy.balances.a=5;rejects(n,step(n,'craft','build-home-loft'));
 n.economy.balances.a=10;n.goods.stocks.a.beam=1;rejects(n,step(n,'craft','build-home-loft'));
 n.goods.stocks.a.beam=4;
 const first=build(n,'home-loft').state;
 const complete=build(first,'home-loft').state;
 for(const change of [x=>x.architecture.home.units++,x=>x.targets['build-home-loft'].progress--,
  x=>x.goods.recipes['build-home-loft'].creation.facility.architecture.service='market',
  x=>x.goods.items['crafted-'+x.revision].creationRecord.components.beam=1]){
  const copy=structuredClone(complete);change(copy);assert.throws(()=>validate(copy));
 }
});
test('a failed shift spends the materials and time, leaves the first payment pending and allows a retry',()=>{
 const s=world(),p=home();
 p.rooms.loft.challenge=80;s.actors.a.attribute=14;s.actors.a.proficiency=0;
 const n=commission(s,p),failed=build(n,'home-loft');
 assert.equal(failed.result.success,false);
 assert.equal(failed.state.goods.stocks.a.beam,18);
 assert.equal(failed.state.targets['build-home-loft'].goods.uses,2);
 assert.equal(failed.state.economy.balances.a,10);
 assert.equal(failed.result.inventory.architecture.completed,0);
 assert.ok(failed.result.elapsed>0);
 const retry=reload(failed.state);retry.actors.a.attribute=100;
 assert.equal(build(retry,'home-loft').result.inventory.architecture.fee,6);
});

test('a GM-designed kiln enables a specific local task only while accessible and hot enough',()=>{
 const p=home();
 p.rooms={kiln:room('custom','Mirror kiln',1,{purpose:'Turn sand into navigators’ lenses.',properties:['heat']})};
 const built=build(commission(world(),p),'home-kiln'),item=built.result.inventory.creation.item;
 const s=built.state,temperature=s.goods.items[item].creationRecord.properties.heat;
 const task=actorId=>({location:'yard',progress:0,context:{actorId,description:'Test a lens blank in the mirror kiln.',
  seconds:1200,cost:0,dc:1,uses:1,requiresKnowledge:['fact-lease'],successFacts:['fact-focus'],
  requirements:{tools:{},supplies:{},facility:{item,property:'heat',minimum:temperature}}}});
 const inputs={facts:{'fact-focus':{entityId:'yard',kind:'fact',discovery:'resolved',text:'One rim cools before the other.'}},
  targets:{focus:task('a'),again:task('a'),trespass:task('b')}};
 const bad=structuredClone(inputs);bad.targets.focus.context.requirements.facility.property='miracle';
 rejects(s,request(s,bad));
 let n=act(s,request(s,inputs)).state;
 rejects(n,step(n,'attempt','trespass','b'));
 const trial=act(n,step(n,'attempt','focus'));
 assert.ok(trial.state.actors.a.knowledge.includes('fact-focus'));
 assert.equal(trial.result.discovery.facility.wear,1);
 n=reload(trial.state);rejects(n,step(n,'attempt','again'));
 n=act(n,step(n,'repair','mend-'+item)).state;
 assert.ok(act(n,step(n,'attempt','again')).result.success);
});

test('the contextual GM and the live workshop share a build and cannot charge again on replay',async()=>{
 const {runGmBatch,compactScene}=await import('./gm-turn.mjs');
 const {inspectWorkshop:workshop}=await import('./gameplay.mjs');
 const s=world();
 const batch={campaignId:s.campaignId,actorId:'a',expectedRevision:s.revision,steps:[
  {principal:'gm',action:request(s,{architecture:home()})},
  ...['first','second'].map(requestId=>({principal:'player',action:{...step(s,'craft','build-home-loft'),requestId},options:{worldTurns:0}}))
 ]};
 const out=runGmBatch(s,batch);
 assert.equal(out.result.stop,'complete',JSON.stringify(out.result).slice(-400));
 const n=reload(out.state);
 assert.equal(n.economy.balances.a,4);
 assert.equal(n.goods.stocks.a.beam,16);
 const actual=workshop({text:JSON.stringify(n)},n.campaignId,'player','a','build-home-forge');
 assert.ok(actual.ready);assert.equal(actual.architecture[0].built,2);
 assert.match(JSON.stringify(compactScene(n,'a',{scene:'workshop'}).status),/Clay furnace/);
 assert.equal(runGmBatch(n,batch).state,n);
});

test('a staffed rampart contributes once to a defensive front, loses power with wear and gives no help to a different holder',async()=>{
 const {prepareFormationBattle}=await import('./military-battle.mjs');
 const plan=city();
 const wall=name=>room('rampart',name,8,{district:'town',batch:8,roles:['leader']});
 plan.rooms={outer:wall('Brick curtain'),inner:wall('Inner curtain')};
 const s=commission(world(),plan);
 const contest=(n,owner='guild')=>{
  const unit=org=>({org,kind:'guardian',location:'yard',training:50,morale:50,active:20,supplies:20});
  const front={owner,location:'yard',terrain:'plain',campaign:'war'};
  const trial={...n,politics:{rivalries:[{from:'guild',to:'raiders'}]},militaryCampaigns:{war:{sides:['guild','raiders'],status:'active'}},
   militaryUnits:{attack:unit('raiders'),defend:unit('guild')},militaryFronts:{east:front}};
  return prepareFormationBattle(trial,{front:'east',unit:'attack',campaign:'war'},10);
 };
 const base=contest(s).dc;
 const first=build(s,'bank-outer'),second=build(first.state,'bank-inner');
 assert.equal(contest(first.state).dc,base+2);
 assert.equal(contest(second.state).dc,base+2);
 assert.equal(contest(second.state,'raiders').dc,base);
 const n=second.state;
 for(const x of [first,second])spendEquipmentWear(n,{item:x.result.inventory.creation.item,wear:1000});
 assert.equal(contest(n).dc,base);validate(n);
});
