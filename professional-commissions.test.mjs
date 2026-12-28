import {test} from 'node:test';
import assert from 'node:assert/strict';
import {currentFixture,resolveCurrent,validate,view,decodeCurrent,inspectLocalActions,inspectWorkshop} from './engine.mjs';
import {ordinaryHuman} from './living-actor.mjs';
import {actionWindows} from './system-windows.mjs';
import {emptyWorld} from './world-registry.mjs';

function workshop(guild=false){
 const s=currentFixture('orders');s.world=emptyWorld('gm');
 for(const [id,name] of Object.entries({a:'Buyer',b:'Maker',c:'Neighbour'}))
  s.actors[id]={controller:'player',location:'yard',mana:100,attribute:60,proficiency:2,knowledge:[],living:ordinaryHuman(name)};
 const recognitions={trained:{title:'Trained smith',recognition:{mastery:{forging:40}}},
  trusted:{title:'Trusted smith',recognition:{commissions:1,reputation:5}}};
 s.economy={balances:{a:20,b:1,c:20},professions:{smith:{skills:['forging'],qualifications:['license'],recognitions}}};
 s.actors.b.career={smith:{skills:['forging'],qualifications:['license'],mastery:{forging:70},reputation:2}};
 s.actors.c.career=structuredClone(s.actors.b.career);
 const material={grade:6,rarity:'rare',purity:100,condition:100,origin:'Quarry',form:'ingot',properties:{hardness:100},traits:[]};
 const creation={profession:'smith',skills:['forging'],properties:{hardness:['metal']},challenge:75};
 const supplies={metal:6,hammer:1};
 s.goods={items:{metal:{name:'Steel',kind:'material',material},hammer:{name:'Hammer',kind:'tool'},
  blade:{name:'Blade',kind:'weapon'},scrap:{name:'Scrap',kind:'material'}},
  stocks:{a:{},b:{...supplies},c:{...supplies}},
  recipes:{blade:{inputs:{metal:2},outputs:{blade:1},tools:{hammer:1},failure:{scrap:1},
   credential:{profession:'smith',qualification:'license'},creation}}};
 const goods=(kind,params)=>({location:'yard',progress:0,goods:{kind,cost:0,seconds:3,dc:0,uses:1,...params}});
 const commission={work:'make',price:8,reputation:3,recognition:{recognitions:['trained']},...(guild?{}:{maker:'b'})};
 s.targets.order=goods('commission',{commission});
 s.targets.cancel=goods('cancel-commission',{order:'order'});
 s.targets.make=goods('craft',{order:'order',recipe:'blade',uses:3,dc:10});
 if(guild){
  s.world.entities.guild={name:'Guild',kind:'guild',summary:'Local smiths',links:[],revision:0};
  s.organisations={guild:{entryRole:'member',open:true,roles:{member:{title:'Associate',rank:0,permissions:[]},
   leader:{title:'Master',rank:1,permissions:['appoint','treasury']}},members:{b:{role:'leader',joinedAt:0,standing:0}},
   objectives:{blades:{description:'Forge blades',required:3,progress:0}}}};
  s.targets.make.affiliation={id:'guild',roles:['leader'],objective:'blades',progress:1,standing:1};
  s.targets.make.goods.institution={id:'guild',wage:3};s.economy.balances.guild=4;s.goods.stocks.guild={...supplies};
 }
 validate(s);return s;
}
function act(s,targetId,actorId=targetId==='make'?'b':'a',reason){
 const q={campaignId:s.campaignId,requestId:'action-'+s.revision,expectedRevision:s.revision,rulesVersion:s.rulesVersion,
  actorId,intent:s.targets[targetId].goods.kind,targetId};
 const before=structuredClone(s),r=resolveCurrent(s,q,'player');
 assert.deepEqual(s,before);
 if(reason){assert.equal(r.state,s);assert.equal(r.result.reason,reason);return;}
 assert.equal(r.result.status,'committed',JSON.stringify(r.result));validate(r.state);
 assert.deepEqual(resolveCurrent(r.state,q,'player'),r);
 return r;
}
const terms=s=>s.targets.order.goods.commission;
const inspect=(s,a)=>view(s,a,'player').commissions;
const panel=r=>actionWindows(r.result).windows.find(x=>x.kind==='commission');

test('a private order awaits a separate choice by the named maker and pays once on delivery',()=>{
 const initial=workshop(),placed=act(initial,'order'),s=placed.state;
 assert.deepEqual(s.economy.balances,initial.economy.balances);
 assert.deepEqual(s.goods.stocks,initial.goods.stocks);
 assert.deepEqual(s.actors.b.career,initial.actors.b.career);
 assert.equal(placed.result.inventory.commission.price,8);
 assert.equal(inspect(s,'c'),undefined);assert.deepEqual(inspect(s,'a'),inspect(s,'b'));
 assert.equal(inspect(s,'b')[0].maker,'b');assert.equal(inspect(s,'a')[0].independent,true);
 act(s,'make','a','commission-unavailable');act(s,'make','c','commission-unavailable');
 act(s,'cancel','b','commission-unavailable');act(s,'order','a','goods-unavailable');
 const r=act(s,'make'),n=r.state,v=r.result.inventory,x=v.commission,item=v.creation.item;
 assert.equal(panel(r).title,'Commission delivered');
 assert.ok(panel(r).rows.some(x=>x.label==='Agreed price'&&x.value===8));
 assert.equal(x.status,'complete');assert.equal(x.item,item);assert.equal(x.maker,'b');
 assert.equal(x.customerCoinDelta,-8);assert.equal(x.makerCoinDelta,8);assert.equal(v.coinDelta,8);
 assert.deepEqual(n.economy.balances,{a:12,b:9,c:20});assert.equal(v.treasuryDelta,undefined);
 assert.equal(n.goods.stocks.a[item],1);assert.deepEqual(n.goods.stocks.b,{metal:4,hammer:1});
 assert.equal(n.goods.items[item].creationRecord.institution,undefined);
 assert.equal(x.profession,'smith');assert.equal(x.reputation,5);assert.equal(x.reputationDelta,3);
 assert.deepEqual(x.newRecognitions,['Trusted smith']);assert.equal(n.actors.b.career.smith.cp,undefined);
 assert.equal(n.actors.c.career.smith.reputation,2);assert.equal(inspect(n,'c'),undefined);
 assert.equal(view(n,'b','player').career[0].completedCommissions,1);
 assert.equal(view(n,'c','player').career[0].completedCommissions,undefined);
 act(n,'make','b','commission-unavailable');act(n,'cancel','a','commission-unavailable');
 assert.deepEqual(decodeCurrent(JSON.stringify(n),n.campaignId),n);
});

test('only the buyer can cancel an open order, even after the maker leaves',()=>{
 const s=workshop();act(s,'order','b','commission-unavailable');act(s,'make','b','commission-unavailable');
 const n=act(s,'order').state;n.actors.b.location='annex';
 const r=act(n,'cancel');assert.equal(r.result.inventory.commission.status,'cancelled');
 assert.deepEqual(r.state.economy.balances,s.economy.balances);r.state.actors.b.location='yard';
 act(r.state,'make','b','commission-unavailable');act(r.state,'order','c','goods-unavailable');
});

test('the promised skill, recognised title, licence and presence apply before placement and again before work',()=>{
 for(const [change,reason] of [
  [s=>s.actors.b.career.smith.mastery.forging=20,'professional-recognition'],
  [s=>s.actors.b.career.smith.qualifications=[],'professional-capability'],
  [s=>s.economy.balances.a=7,'funds']
 ]){
  const s=workshop(),n=act(s,'order').state;change(s);change(n);
  act(s,'order','a',reason);act(n,'make','b',reason);
 }
 const s=workshop(),n=act(s,'order').state;s.actors.b.location='away';n.actors.a.location='away';
 act(s,'order','a','commission-unavailable');act(n,'make','b','commission-unavailable');
 n.actors.a.location='yard';n.economy.balances.b=Number.MAX_SAFE_INTEGER;act(n,'make','b','funds');
 const gone=workshop(),orphan=act(gone,'order').state;gone.actors.b.living.health.hp=0;orphan.actors.a.living.health.hp=0;
 act(gone,'order','a','commission-unavailable');act(orphan,'make','b','commission-unavailable');
 const unskilled=workshop();delete terms(unskilled).recognition;delete unskilled.actors.b.career.smith.mastery;
 unskilled.actors.b.career.smith.skills=[];act(unskilled,'order','a','professional-capability');
 const stock=workshop();delete stock.goods.stocks.b.hammer;
 act(act(stock,'order').state,'make','b','materials-or-tools');
});

test('failed and below-grade attempts consume ordinary supplies, retain unsold output and leave payment and reputation pending',()=>{
 const s=workshop();terms(s).minimumQuality=100;
 const n=act(s,'order').state;n.targets.make.goods.dc=15;n.actors.b.attribute=10;n.actors.b.proficiency=0;n.rng=1;
 const failed=act(n,'make');assert.equal(failed.result.success,false);assert.equal(failed.result.inventory.commission.status,'open');
 assert.equal(failed.state.goods.stocks.b.scrap,1);assert.equal(failed.state.goods.stocks.b.metal,4);
 const low=failed.state;low.targets.make.goods.dc=1;low.actors.b.attribute=10;low.actors.b.career.smith.mastery.forging=40;
 const declined=act(low,'make'),x=declined.result.inventory.commission;
 assert.equal(panel(declined).title,'Quality below agreement');
 assert.ok(panel(declined).rows.some(row=>row.label==='Finished quality'&&row.value===x.quality));
 assert.equal(declined.result.success,true);assert.equal(x.status,'open');assert.equal(x.price,8);
 assert.equal(declined.state.goods.stocks.b[x.declinedItem],1);assert.equal(declined.state.goods.stocks.a[x.declinedItem],undefined);
 for(const r of [failed,declined]){
  assert.deepEqual(r.state.economy.balances,s.economy.balances);assert.equal(r.result.inventory.coinDelta,0);
  assert.equal(r.state.actors.b.career.smith.reputation,2);assert.equal(r.result.inventory.commission.customerCoinDelta,0);
  assert.equal(r.result.inventory.commission.newRecognitions,undefined);
 }
});

test('guild authority, worker recognition, institutional supplies and agreed wage remain distinct from customer payment',()=>{
 const s=workshop(true);s.actors.b.career.smith.mastery.forging=10;
 const n=act(s,'order').state;act(n,'make','b','professional-recognition');act(n,'make','c','organisation-access');
 n.actors.b.career.smith.mastery.forging=70;n.actors.b.career.smith.reputation=99;
 const r=act(n,'make'),v=r.result.inventory;
 assert.equal(v.coinDelta,3);assert.equal(v.treasuryDelta,5);assert.equal(v.commission.makerCoinDelta,3);
 assert.equal(v.commission.customerCoinDelta,-8);assert.equal(v.commission.reputationDelta,1);
 assert.equal(v.commission.reputation,100);assert.equal(r.state.goods.stocks.b.metal,6);
 assert.equal(r.state.goods.stocks.guild.metal,4);assert.equal(r.state.economy.balances.guild,9);
 assert.equal(inspect(r.state,'c'),undefined);assert.equal(inspect(r.state,'b')[0].item,v.creation.item);
});

test('invalid order terms, substituted makers and forged settlement records cannot grant professional credit',()=>{
 const s=workshop();
 for(const change of [c=>delete c.maker,c=>c.maker='absent',c=>c.reputation=-1,c=>c.reputation=101,c=>c.reputation=1.2,
  c=>c.recognition={recognitions:['unknown']},c=>c.recognition={commissions:0}]){
  const n=structuredClone(s);change(terms(n));assert.throws(()=>validate(n),/commission/);
 }
 const changed=act(workshop(true),'order').state;terms(changed).price=100;
 assert.throws(()=>validate(changed),/commission/);
 const g=workshop(true);terms(g).maker='b';assert.throws(()=>validate(g),/commission/);
 delete g.targets.make.goods.institution;assert.throws(()=>validate(g),/commission/);
 const open=act(s,'order').state,done=act(open,'make').state;
 terms(open).maker='c';assert.throws(()=>validate(open),/commission/);
 done.goods.commissions.order.customer='c';assert.throws(()=>validate(done),/commission/);
});


test('commission options disclose price and quality while the workshop quote stays with the invited maker',()=>{
 const s=workshop();terms(s).minimumQuality=50;
 const options=(state,id)=>inspectLocalActions(state,id,'player').options;
 const work=(state,id)=>inspectWorkshop(state,id,'player').options.find(x=>x.targetId==='make');
 const offer=options(s,'a').find(x=>x.intent==='commission');
 assert.equal(offer.targetId,'order');assert.equal(offer.price,8);assert.equal(offer.minimumQuality,50);
 assert.equal(work(s,'b'),undefined);
 const n=act(s,'order').state;
 assert.ok(options(n,'a').some(x=>x.intent==='cancel-commission'&&x.targetId==='cancel'));
 assert.ok(!options(n,'c').some(x=>x.intent==='cancel-commission'));
 assert.equal(work(n,'b').price,8);assert.equal(work(n,'b').minimumQuality,50);
 assert.equal(work(n,'c'),undefined);assert.equal(work(n,'a'),undefined);
 assert.equal(inspectWorkshop(n,'c','player','make').reason,'workshop-access');
 assert.equal(work(act(n,'cancel').state,'b'),undefined);
});

test('a rejected guild piece earns the agreed craft wage without customer payment or career credit',()=>{
 const s=workshop(true);terms(s).minimumQuality=100;
 s.actors.b.attribute=10;s.actors.b.career.smith.mastery.forging=40;s.targets.make.goods.dc=1;
 const r=act(act(s,'order').state,'make'),v=r.result.inventory;
 assert.equal(v.commission.status,'open');assert.equal(v.commission.customerCoinDelta,0);
 assert.equal(v.commission.makerCoinDelta,3);assert.equal(v.coinDelta,3);assert.equal(v.treasuryDelta,-3);
 assert.equal(r.state.goods.stocks.guild[v.commission.declinedItem],1);
 assert.equal(r.state.actors.b.career.smith.reputation,2);
 assert.equal(view(r.state,'b','player').career[0].completedCommissions,undefined);
});

test('legacy guild receipts still validate and a worker can use the employer stock without owning a workshop',()=>{
 const s=workshop(true);delete terms(s).recognition;delete terms(s).reputation;delete s.goods.stocks.b;
 const n=act(act(s,'order').state,'make').state,x=n.goods.commissions.order;
 const placed=n.history['action-0'].result.inventory,delivered=n.history['action-1'].result.inventory;
 placed.commission={id:'order',customer:'a',placed:x.placed,status:'open'};
 delivered.commission={id:'order',...x,price:8};
 validate(n);assert.equal(n.actors.b.career.smith.reputation,2);
 assert.equal(n.goods.stocks.a[x.item],1);assert.equal(n.economy.balances.b,4);
});

test('a local artisan chooses an authorised order within a known livelihood and respects protected materials',()=>{
 const s=workshop(),a=s.actors.b;
 s.world.entities.market={name:'The yard',kind:'guild',summary:'Local smiths',links:[],revision:0};
 s.world.facts['fact-notice']={entityId:'market',kind:'fact',text:'The forge accepts local orders.',discovery:'narrative',revision:0};
 a.knowledge.push('fact-notice');a.controller='world';
 a.agency={personality:{ambition:70,diligence:90,caution:20,compassion:55,sociability:50},
  relationships:{},goals:[],memory:[],consents:[],shareable:[],carePolicy:'open',
  livelihood:{coinReserve:1,stock:{metal:4},opportunities:{make:'fact-notice'}}};
 validate(s);
 const turn=s=>resolveCurrent(s,{campaignId:s.campaignId,requestId:'decision-'+s.revision,expectedRevision:s.revision,
  rulesVersion:s.rulesVersion,actorId:'b',targetId:'b',intent:'npc-turn'},'world');
 assert.notEqual(turn(s).result.npcAction?.targetId,'make');
 const n=act(s,'order').state,limited=structuredClone(n);
 limited.goods.stocks.b.metal=5;
 assert.notEqual(turn(limited).result.npcAction?.targetId,'make');
 assert.notEqual(turn(act(n,'cancel').state).result.npcAction?.targetId,'make');
 const made=turn(n);assert.equal(made.result.npcAction?.targetId,'make',JSON.stringify(made.result.npcAction??made.result.reason));
 assert.equal(made.state.goods.commissions.order.status,'complete');
 assert.equal(made.state.goods.stocks.b.metal,4);
 assert.equal(made.state.economy.balances.b,9);
 assert.notEqual(turn(made.state).result.npcAction?.targetId,'make');
 validate(made.state);
});

test('a chosen contract can motivate delivery to an actual customer who approached this maker',()=>{
 const s=workshop(),a=s.actors.b;
 a.controller='world';s.economy.balances.shop=20;
 a.agency={personality:{ambition:70,diligence:90,caution:20,compassion:55,sociability:50},
  relationships:{},goals:[{id:'contract',targetId:'inspect',intent:'work',motive:'duty',priority:100,repeat:false,done:false}],
  memory:[],consents:[],shareable:[],carePolicy:'open'};
 s.targets.inspect={location:'yard',progress:0,profession:{kind:'work',profession:'smith',cost:1,seconds:45,
  dc:1,uses:1,requiresSkills:['forging'],requiresQualifications:[],wage:5,fee:0,employer:'shop',reputation:0,
  recognition:{recognitions:['trusted']}}};
 validate(s);
 const turn=s=>resolveCurrent(s,{campaignId:s.campaignId,requestId:'choose-'+s.revision,expectedRevision:s.revision,
  rulesVersion:s.rulesVersion,actorId:'b',targetId:'b',intent:'npc-turn'},'world');
 assert.notEqual(turn(s).result.npcAction?.targetId,'make');
 const elsewhere=structuredClone(s);terms(elsewhere).maker='c';
 assert.notEqual(turn(act(elsewhere,'order').state).result.npcAction?.targetId,'make');
 const n=act(s,'order').state;
 const made=turn(n);assert.equal(made.result.npcAction?.targetId,'make',JSON.stringify(made.result.npcAction??made.result.reason));
 assert.equal(made.state.goods.commissions.order.status,'complete');
 const hired=turn(made.state);assert.equal(hired.result.npcAction?.targetId,'inspect');
 assert.equal(hired.state.economy.balances.b,14);validate(hired.state);
});
