import {test} from 'node:test';
import assert from 'node:assert/strict';
import {currentFixture,resolveCurrent,validate} from './engine.mjs';
import {ordinaryHuman} from './living-actor.mjs';
import {businessView} from './enterprise-finance.mjs';
import {estateGoals,prepareEstate} from './lifecycle.mjs';
import {decodeCurrent} from './cloud-adapter.mjs';
import {lockedGameplayOperation} from './gameplay.mjs';

const scope=s=>({campaignId:s.campaignId,rulesVersion:s.rulesVersion,expectedRevision:s.revision,requestId:'estate-'+s.revision});
const action=(s,actorId,intent,targetId,inputs)=>({...scope(s),actorId,intent,targetId,...(inputs?{inputs}:{})});
const firm=s=>s.economy.circulation.enterprises.firms.baker;
const request=(s,id,kind)=>action(s,id,'enterprise',firm(s).desk,{kind});
const claim=s=>action(s,'b','inherit','claim');
const money=s=>Object.values(s.economy.balances).reduce((x,v)=>x+v,0);
function step(s,q,principal=s.actors[q.actorId]?.controller??'gm'){
 const out=resolveCurrent(s,q,principal);
 assert.equal(out.result.status,'committed',JSON.stringify(out.result));
 validate(out.state);assert.equal(money(out.state),money(s));return out.state;
}

function opening({owner=false,governance=true,npc=false}={}){
 const s=currentFixture();
 s.actors.a.living=ordinaryHuman('Testator');
 for(const [id,name] of [['b','Heir'],['c','Witness']])s.actors[id]={...structuredClone(s.actors.a),controller:id,living:ordinaryHuman(name)};
 if(npc)Object.assign(s.actors.b,{controller:'world',agency:{personality:{ambition:60,diligence:70,caution:60,compassion:50,sociability:60},
  relationships:{},goals:[],memory:[],consents:[],shareable:[],carePolicy:'open',routine:{interval:3600,nextAt:0}}});
 for(const actor of Object.values(s.actors))Object.assign(actor.living.health,{stamina:100,maxStamina:100});
 s.lifecycles={a:{ageSeconds:60*31536000,registeredAt:0},b:{ageSeconds:30*31536000,registeredAt:0}};
 s.world={gm:'gm',entities:{yard:{kind:'place',name:'Yard',summary:'Yard',revision:0,links:[]},
  baker:{kind:'market',name:'Baker',summary:'Local counter',links:[{kind:'entity',id:'yard'}],revision:0}},
  facts:{'fact-will':{entityId:'yard',text:'The testament names the beneficiary.',kind:'fact',discovery:'narrative',revision:0}}};
 s.actors.b.knowledge=['fact-will'];
 s.actors.c.knowledge=['fact-will'];
 s.economy={currencyUnit:'copper',professions:{},balances:{a:100,b:30,c:5,baker:0}};
 s.goods={items:{loaf:{kind:'food',name:'Loaf'}},stocks:{a:{},b:{loaf:1},c:{},baker:owner?{}:{loaf:4}},recipes:{}};
 s.targets.shop={location:'yard',progress:0,goods:{kind:'buy',vendor:'baker',item:'loaf',quantity:1,price:3,uses:5,cost:0,seconds:60,dc:0}};
 const terms={owner:'a',beneficiary:'b',seconds:60,uses:2,cost:0};
 s.targets.will={location:'yard',progress:0,estate:{...terms,kind:'bequeath'}};
 s.targets.claim={location:'yard',progress:0,estate:{...terms,kind:'inherit',knowledge:'fact-will'}};
 s.targets.fall={location:'yard',progress:0,context:{actorId:'a',seconds:30,dc:1,uses:1,cost:0,requiresKnowledge:[],successFacts:[],description:'The bridge collapses.'},
  physical:{onSuccess:{damage:10000,fatal:true},onFailure:{damage:10000,fatal:true}}};
 validate(s);
 return step(s,{...scope(s),intent:'gm-register',inputs:{economicExpansion:{version:1},enterpriseExpansion:{version:1},
  ...(governance?{enterpriseGovernance:{version:1}}:{}),businessTerms:{baker:owner?{founder:'a'}:{equity:true,credit:true}}}});
}
const testament=s=>step(s,action(s,'a','bequeath','will'));
const death=s=>step(s,action(s,'a','attempt','fall'));
function portfolio(){
 let s=opening();
 for(const [id,kind] of [['a','invest'],['b','invest'],['a','lend']])s=step(s,request(s,id,kind));
 return step(s,action(s,'a','buy','shop'));
}

test('a disclosed will transfers only existing ownership, fractional dividends and creditor rights on settlement, exactly once',()=>{
 let s=testament(portfolio());
 const before=structuredClone(firm(s));
 assert.equal(resolveCurrent(s,claim(s),'b').state,s);
 s=death(s);
 assert.ok(s.lifecycles.a.death);assert.deepEqual(firm(s),before);
 const hidden=structuredClone(s);hidden.actors.b.knowledge=[];
 assert.equal(resolveCurrent(hidden,claim(hidden),'b').result.reason,'estate-unknown');
 assert.equal(resolveCurrent(s,{...claim(s),actorId:'c'},'c').result.reason,'estate-authority');
 const q=claim(s),n=step(s,q),f=firm(n),receipt=n.history[q.requestId].result;
 assert.equal(n.economy.balances.b,s.economy.balances.a+s.economy.balances.b);
 assert.equal(n.economy.balances.baker,s.economy.balances.baker);
 assert.deepEqual(n.goods.stocks.b,{loaf:2});assert.deepEqual(n.goods.stocks.a,{});
 assert.equal(f.holders.a,undefined);assert.equal(f.holders.b.units,2);
 assert.ok(BigInt(before.holders.a.due)>0n);
 assert.equal(BigInt(f.holders.b.due),BigInt(before.holders.a.due)+BigInt(before.holders.b.due));
 assert.deepEqual(f.note,{...before.note,lender:'b'});
 assert.deepEqual(receipt.legacy.businesses,[{name:'Baker',ownership:10,earned:'0',outstanding:11,due:before.note.due}]);
 assert.equal(businessView(n,'a').length,0);
 const loaded=decodeCurrent(JSON.stringify(n),n.campaignId);validate(loaded);
 assert.equal(resolveCurrent(loaded,q,'b').state,loaded);
 assert.equal(resolveCurrent(loaded,claim(loaded),'b').state,loaded);
});

test('a holder with no will leaves unsettled assets untouched and the pre-governance estate law is unchanged',()=>{
 let s=opening();s=step(s,request(s,'a','invest'));s=death(s);
 assert.equal(resolveCurrent(s,claim(s),'b').state,s);
 assert.equal(firm(s).holders.a.units,1);
 let old=opening({governance:false});old=step(old,request(old,'a','invest'));old=death(testament(old));
 const q=claim(old),n=step(old,q);
 assert.deepEqual(firm(n),firm(old));assert.equal(n.history[q.requestId].result.legacy.businesses,undefined);
});

test('a beneficiary still needs a receiving account if the estate holds no cash',()=>{
 for(const kind of ['lend','invest']){
  let s=opening();
  s.economy.balances.a=kind==='lend'?10:firm(s).terms.unitPrice;
  delete s.economy.balances.b;
  s=step(s,request(s,'a',kind));s=death(testament(s));
  assert.equal(s.economy.balances.a,0);
  assert.equal(prepareEstate(s,claim(s),s.targets.claim).reason,'estate-capacity');
  assert.equal(resolveCurrent(s,claim(s),'b').state,s);
  assert.equal(s.lifecycles.a.settlement,undefined);
 }
});

test('a successor can operate a wholly owned shop while its original founder stays recorded',()=>{
 let s=opening({owner:true});s=step(s,request(s,'a','found'));
 s=step(s,action(s,'a','enterprise',firm(s).desk,{kind:'request-credit',principal:8,interest:1,days:12}));
 s=death(testament(s));assert.equal(firm(s).request.principal,8);
 s=step(s,claim(s));
 assert.equal(firm(s).request,undefined);
 assert.equal(firm(s).terms.founder,'a');assert.equal(firm(s).holders.b.units,10);
 const n=step(s,action(s,'b','enterprise',firm(s).desk,{kind:'stock',listing:'shop'}));
 assert.deepEqual(n.goods.stocks.b,{});assert.deepEqual(n.goods.stocks.baker,{loaf:1});
});

test('an heir succeeds to an unpaid credit claim without reopening the case or assuming a private debt',()=>{
 let s=opening();s=step(s,request(s,'a','lend'));
 s=step(s,action(s,'b','work','casual-shift-baker'));
 const span=21*86400,q=action(s,'a','wait','wait-period-'+span);
 const out=lockedGameplayOperation(s,q,'player',{maxSeconds:span,worldTurns:1});
 assert.equal(out.result.status,'committed',out.result.reason);s=out.state;
 assert.equal(firm(s).note.outstanding,2);
 s=step(s,request(s,'a','file-insolvency'));
 const previous=structuredClone(firm(s));assert.equal(previous.case.stage,'administration');
 s=death(testament(s));assert.equal(firm(s).note.lender,'a');
 const n=step(s,claim(s));
 assert.deepEqual(firm(n).note,{...previous.note,lender:'b'});
 assert.deepEqual(firm(n).case,previous.case);
 assert.equal(n.economy.balances.baker,0);
});

test('an NPC beneficiary can independently claim a disclosed estate with all its business rights',()=>{
 let s=opening({npc:true});s=step(s,request(s,'a','invest'));s=death(testament(s));
 const concealed=structuredClone(s);concealed.actors.b.knowledge=[];
 assert.deepEqual(estateGoals(concealed,'b'),[]);assert.equal(estateGoals(s,'b')[0].targetId,'claim');
 const n=step(s,action(s,'b','npc-turn','b'),'world');
 assert.equal(firm(n).holders.b.units,1);assert.equal(firm(n).holders.a,undefined);
 assert.deepEqual(estateGoals(n,'b'),[]);
});
test('the beneficiary does not assume an unaccepted personal offer from either side of a sale',()=>{
 for(const seller of ['a','b']){
  const s=testament(portfolio()),f=firm(s);
  f.offer={seller,buyer:seller==='a'?'b':'a',units:1,price:3,expires:s.time+7*86400};
  validate(s);
  const dead=death(s),n=step(dead,claim(dead));
  assert.equal(firm(n).offer,undefined);
  assert.equal(firm(n).holders.b.units,2);
  assert.equal(n.economy.balances.b,dead.economy.balances.a+dead.economy.balances.b);
 }
});

test('an oversized combined entitlement rejects the entire estate before any ordinary assets change hands',()=>{
 const s=death(testament(portfolio()));
 firm(s).holders.b.due='9'.repeat(38);
 const before=structuredClone(s),out=resolveCurrent(s,claim(s),'b');
 assert.equal(out.result.reason,'estate-capacity');assert.equal(out.state,s);
 assert.deepEqual(out.state,before);
});
