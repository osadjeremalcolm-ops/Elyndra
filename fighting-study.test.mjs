import test from 'node:test';
import assert from 'node:assert/strict';
import {currentFixture,resolveCurrent,resolveScheduledNpcTurn,validate} from './engine.mjs';
import {ordinaryHuman} from './living-actor.mjs';
import {emptyWorld} from './world-registry.mjs';
import {fightingStyleView} from './fighting-styles.mjs';
import {fightingStudy} from './fighting-study.mjs';

function school(){
 const s=currentFixture('fighting-study');
 s.world=emptyWorld('gm');
 s.actors.a.living=ordinaryHuman('Visitor');
 for(const id of ['tutor','pupil']){
  const agency={personality:{ambition:80,diligence:90,sociability:60,compassion:40,caution:40},
   relationships:{},goals:[],memory:[],consents:[],shareable:[],carePolicy:'trusted'};
  s.actors[id]={...structuredClone(s.actors.a),controller:'world',knowledge:[],living:ordinaryHuman(id),agency};
  Object.assign(s.actors[id].living.health,{stamina:100,maxStamina:100});
 }
 s.world.entities.court={kind:'manual',name:'Silt ferry',summary:'A school of open-hand fighting',links:[],revision:0};
 const move={id:'hook',name:'Lash of the boat rope',role:'pupil',skill:'unarmed',form:'attack',intensity:1,seconds:25,win:[],loss:[]};
 s.world.facts['fact-hook']={kind:'fact',entityId:'court',discovery:'narrative',text:'The ferry hook',revision:0,
  method:{kind:'fighting',author:'tutor',name:'River crossing',starts:['hook'],moves:[move],limit:1}};
 s.actors.tutor.knowledge.push('fact-hook');
 s.actors.tutor.agency.shareable.push('fact-hook');
 s.targets.ask={location:'yard',progress:0,social:{kind:'request-knowledge',topic:'fact-hook',npc:'tutor',seconds:90}};
 validate(s);
 return s;
}
function stall(){
 const s=school();
 delete s.targets.ask;
 s.world.entities.shop={kind:'business',name:'Bookseller',summary:'Manuscripts by the ferry',links:[],revision:0};
 s.world.entities.book={kind:'fighting-manual',name:'River crossing',summary:'Single copy for sale',links:[{kind:'target',id:'sale'}],revision:0};
 s.world.facts['fact-sale']={kind:'fact',entityId:'book',discovery:'narrative',text:'River crossing is sold here.',revision:0};
 s.economy={currencyUnit:'copper',balances:{pupil:9,shop:10},professions:{}};
 s.goods={items:{book:{kind:'manual',name:'River crossing',manuscript:{facts:['fact-hook'],requiresKnowledge:[],seconds:50}}},
  stocks:{pupil:{},shop:{book:1}},recipes:{}};
 s.targets.sale={location:'yard',progress:0,goods:{kind:'buy',vendor:'shop',item:'book',quantity:1,price:3,cost:0,uses:1,seconds:10,dc:0}};
 s.actors.pupil.knowledge.push('fact-sale');
 s.actors.pupil.agency.livelihood={coinReserve:6,stock:{},opportunities:{sale:'fact-sale'}};
 validate(s);
 return s;
}
function turn(s,intent){
 const q={campaignId:s.campaignId,rulesVersion:s.rulesVersion,expectedRevision:s.revision,requestId:'pupil-'+s.revision,
  actorId:'pupil',intent:'npc-turn',targetId:'pupil'};
 const before=structuredClone(s),out=resolveCurrent(s,q,'world');
 assert.equal(out.result.status,'committed',JSON.stringify(out.result));
 assert.equal(out.result.npcAction.intent,intent,JSON.stringify(out.result));
 assert.deepEqual(s,before);
 const saved=JSON.parse(JSON.stringify(out.state));validate(saved);
 const again=resolveCurrent(saved,q,'world');
 assert.deepEqual(again.result,out.result);assert.equal(again.state,saved);
 return out;
}
function learned(s){
 const [style]=fightingStyleView(s,'pupil').fightingStyles;
 assert.equal(style.fact,'fact-hook');
 assert.equal(style.moves[0].proven,false);
 assert.equal(style.moves[0].practice,0);
 assert.deepEqual(fightingStudy(s,'pupil').choices,[]);
}

test('an ordinary pupil can ask for a real style, without inheriting any skill proof',()=>{
 const s=school(),before=structuredClone(s),proposal=fightingStudy(s,'pupil');
 assert.equal(proposal.choices[0].targetId,'ask');
 assert.deepEqual(s,before);
 const {state,result}=turn(s,'interact');
 assert.equal(result.social.outcome,'shared');
 assert.equal(state.time,s.time+90);
 assert.deepEqual(state.actors.pupil.knowledge,['fact-hook']);
 learned(state);
});

test('a refusal stays private until the request and the pupil respects the same teacher across duplicate offers',()=>{
 const s=school(),allowed=fightingStudy(s,'pupil');
 s.actors.tutor.agency.shareable=[];
 assert.deepEqual(fightingStudy(s,'pupil'),allowed);
 const {state,result}=turn(s,'interact');
 assert.equal(result.social.outcome,'declined');
 assert.deepEqual(state.actors.pupil.knowledge,[]);
 state.targets.more=structuredClone(state.targets.ask);
 assert.deepEqual(fightingStudy(state,'pupil').choices,[]);
 assert.deepEqual(fightingStyleView(state,'pupil'),{});
});

test('an advertised manuscript requires two independent decisions, real local funds and a timed reading',()=>{
 const s=stall(),{state:bought,result}=turn(s,'buy');
 assert.equal(result.inventory.coinDelta,-3);
 assert.equal(bought.economy.balances.shop,13);
 assert.equal(bought.economy.balances.pupil,6);
 assert.deepEqual(bought.goods.stocks.pupil,{book:1});
 assert.deepEqual(bought.goods.stocks.shop,{});
 assert.equal(bought.targets['read-book'],undefined);
 assert.deepEqual(bought.actors.pupil.knowledge,['fact-sale']);
 const {state}=turn(bought,'read');
 assert.equal(state.time,s.time+60);
 assert.equal(state.actors.pupil.knowledge.includes('fact-hook'),true);
 assert.deepEqual(state.goods.stocks,bought.goods.stocks);
 assert.deepEqual(state.economy.balances,bought.economy.balances);
 learned(state);
});

test('a public shelf, hidden topic or unknown advertisement cannot trigger speculative spending',()=>{
 for(const change of [s=>s.actors.pupil.knowledge=[],s=>s.world.entities.book.links=[],
   s=>s.world.entities.book.name='A different volume',s=>s.world.facts['fact-sale'].entityId='court',
   s=>delete s.goods.stocks.pupil,s=>delete s.economy.balances.pupil,s=>s.goods.stocks.shop={},
   s=>s.world.entities.book.kind='business',s=>s.targets.sale.secret=true,
   s=>s.actors.pupil.agency.livelihood.coinReserve=7,s=>s.actors.pupil.agency.livelihood.opportunities={},
   s=>s.targets.sale.goods.market={stockTarget:2,minPercent:50,maxPercent:200}]){
  const s=stall();change(s);assert.deepEqual(fightingStudy(s,'pupil').choices,[]);
 }
 const s=school();s.targets.ask.secret=true;
 assert.deepEqual(fightingStudy(s,'pupil').choices,[]);
 assert.deepEqual(fightingStudy(s,'a').choices,[]);
});

test('owned manuals respect prior literacy, portable use and ordinary access after the seller leaves',()=>{
 const s=stall();
 s.goods.stocks.pupil={book:1};s.goods.stocks.shop={};
 s.goods.items.book.manuscript.requiresKnowledge=['fact-sale'];
 s.actors.pupil.knowledge=[];
 assert.deepEqual(fightingStudy(s,'pupil').choices,[]);
 s.actors.pupil.knowledge.push('fact-sale');
 s.targets['read-book']=fightingStudy(s,'pupil').targets['read-book'];
 delete s.actors.pupil.agency.livelihood;
 validate(s);
 const {state}=turn(s,'read');
 learned(state);
 assert.equal(state.time,s.time+50);
});

test('a buyer uses the advertised title and cannot inspect unseen pages or pay twice for the edition',()=>{
 const s=stall();
 const before=fightingStudy(s,'pupil');
 s.world.facts['fact-lesson']={kind:'fact',entityId:'court',discovery:'narrative',text:'The way upriver',revision:0};
 s.goods.items.book.manuscript.facts=['fact-lesson'];
 validate(s);
 assert.deepEqual(fightingStudy(s,'pupil'),before);
 const {state}=turn(s,'buy');
 assert.equal(state.actors.pupil.knowledge.includes('fact-lesson'),false);
 const {state:after}=turn(state,'read');
 assert.equal(after.actors.pupil.knowledge.includes('fact-lesson'),true);
 assert.deepEqual(fightingStyleView(after,'pupil'),{});
 const resold=structuredClone(state);
 resold.goods.stocks.shop={book:1};resold.goods.stocks.pupil={};resold.targets.sale.goods.uses=1;
 resold.economy.balances.pupil=9;
 assert.deepEqual(fightingStudy(resold,'pupil').choices,[]);
});

test('an independent teacher has time for only one of two concurrent requests in a short interval',()=>{
 const before=school();
 before.targets.ask.location=before.actors.tutor.location=before.actors.pupil.location='ferry';
 before.actors.pupil.agency.routine={interval:600,nextAt:0};
 before.actors.rival=structuredClone(before.actors.pupil);
 const now=structuredClone(before);now.time+=90;
 const options={parallelBefore:before,parallelFocus:'a',completeBy:now.time,occupied:new Map(),deferred:new Map()};
 const first=resolveScheduledNpcTurn(now,'world',options);
 assert.ok(first);
 assert.equal(first.result.social?.outcome,'shared');
 assert.equal(first.state.time,now.time);
 assert.equal(options.occupied.get('tutor').through,now.time);
 assert.equal(resolveScheduledNpcTurn(first.state,'world',options),null);
 assert.equal(['pupil','rival'].filter(id=>first.state.actors[id].knowledge.includes('fact-hook')).length,1);
 validate(first.state);
});
