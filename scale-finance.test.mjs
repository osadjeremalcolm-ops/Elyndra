import {test} from 'node:test';
import assert from 'node:assert/strict';
import {currentFixture,resolveCurrent,validate,inspectLocalActions} from './engine.mjs';
import {ordinaryHuman} from './living-actor.mjs';
import {decodeCurrent} from './cloud-adapter.mjs';
import {businessView} from './enterprise-finance.mjs';

const platinum=1_000_000,day=86400;
const firm=s=>s.economy.circulation.enterprises.firms.wharf;
const scope=s=>({campaignId:s.campaignId,rulesVersion:s.rulesVersion,expectedRevision:s.revision,requestId:'fortune-'+s.revision});
const cash=s=>Object.values(s.economy.balances).reduce((sum,c)=>sum+BigInt(c),0n);
const order=(s,kind,inputs={},actorId='a')=>({...scope(s),actorId,intent:'enterprise',targetId:firm(s).desk,inputs:{kind,...inputs}});
function commit(s,q,principal=s.actors[q.actorId]?.controller??'gm'){
 const {state,result}=resolveCurrent(s,q,principal);
 assert.equal(result.status,'committed',JSON.stringify(result));validate(state);
 assert.equal(cash(s),cash(state));return state;
}
function blocked(s,q,principal='player'){
 const out=resolveCurrent(s,q,principal);assert.equal(out.result.status,'rejected');assert.equal(out.state,s);
}
const register=(s,inputs)=>commit(s,{...scope(s),intent:'gm-register',inputs});
const activate=s=>register(s,{economicHistory:{version:1}});
function opening(coins=0,terms={credit:true,equity:true,unitPrice:6}){
 const s=currentFixture();
 s.actors.a.living=ordinaryHuman('Financier');
 s.actors.b={...structuredClone(s.actors.a),controller:'second',living:ordinaryHuman('Proprietor')};
 s.actors.c={...structuredClone(s.actors.a),controller:'world',living:ordinaryHuman('Lender'),agency:{
  personality:{ambition:50,diligence:30,caution:10,compassion:90,sociability:70},relationships:{},
  goals:[],memory:[],consents:[],shareable:[],carePolicy:'open'}};
 s.world={gm:'gm',entities:{yard:{kind:'place',name:'Dock',summary:'Dock',revision:0,links:[]},
  wharf:{kind:'market',name:'Salt Wharf',summary:'Salt wharf',revision:0,links:[{kind:'entity',id:'yard'}]}},facts:{}};
 s.economy={currencyUnit:'copper',professions:{},balances:{a:2000*platinum,b:100*platinum,c:20*platinum,wharf:coins}};
 s.goods={items:{salt:{kind:'material',name:'Salt'}},stocks:{a:{salt:1},b:{},c:{},wharf:{}},recipes:{}};
 s.targets.greet={location:'yard',progress:0,social:{npc:'c',kind:'greet',seconds:20}};
 s.targets.counter={location:'yard',progress:0,goods:{kind:'buy',vendor:'wharf',item:'salt',quantity:1,price:10,uses:5,cost:0,seconds:60,dc:0}};
 return register(s,{economicExpansion:{version:1},enterpriseExpansion:{version:1},enterpriseGovernance:{version:1},businessTerms:{wharf:terms}});
}

test('capital quotations protect newly identified fortunes, bind price and issue at most 40% of a business',()=>{
 let s=activate(opening(1500*platinum));
 const quotes=inspectLocalActions(s,'a','player').options.filter(x=>x.inputs?.kind==='invest');
 assert.deepEqual(quotes.map(x=>x.coinDelta),[-150,-300,-450,-600].map(x=>x*platinum));
 assert.match(quotes[1].name,/20% stake · 300 platinum/);
 blocked(s,order(s,'invest'));blocked(s,order(s,'invest',{units:2,unitPrice:6}));
 const q=order(s,'invest',quotes[1].inputs);s=commit(s,q);
 assert.equal(s.economy.balances.a,1700*platinum);assert.equal(s.economy.balances.wharf,1800*platinum);
 assert.equal(businessView(s,'a')[0].ownership,20);assert.equal(businessView(s,'a')[0].earned,'0');
 assert.equal(resolveCurrent(s,q,'player').state,s);
 blocked(s,order(s,'invest',quotes[1].inputs));
 blocked(s,order(s,'invest',{units:3,unitPrice:180*platinum}));
 s=commit(s,order(s,'invest',{units:2,unitPrice:180*platinum}));
 assert.equal(businessView(s,'a')[0].ownership,40);
 assert.equal(firm(s).terms.unitPrice,6);
 blocked(s,order(s,'recapitalise',{amount:30*platinum},'b'),'second');
 blocked(s,order(s,'recapitalise',{amount:2000*platinum}));
 s=commit(s,order(s,'recapitalise',{amount:30*platinum}));
 assert.equal(s.economy.balances.wharf,2190*platinum);
 assert.equal(businessView(s,'a')[0].ownership,40);
 assert.equal(businessView(s,'a')[0].earned,'0');
});
test('large working capital requires both parties, preserves the exact terms and settles once from cash on hand',()=>{
 let s=activate(opening(0,{founder:'b',unitPrice:10*platinum}));
 s=commit(s,order(s,'found',{},'b'));
 const x={principal:1200*platinum,interest:30*platinum,days:180};
 const option=inspectLocalActions(s,'b','second').options.find(o=>o.inputs?.kind==='request-credit');
 assert.equal(option.inputs.principal,10*platinum);
 blocked(s,order(s,'request-credit',x));blocked(s,order(s,'fund-request',x));
 s=commit(s,order(s,'request-credit',x,'b'));
 blocked(s,order(s,'fund-request',{...x,interest:1}));blocked(s,order(s,'fund-request',x,'b'),'second');
 s=commit(s,order(s,'fund-request',x));
 s=decodeCurrent(JSON.stringify(s),s.campaignId);
 assert.equal(s.economy.balances.a,800*platinum);
 assert.equal(firm(s).note.outstanding,1230*platinum);
 s.time=firm(s).note.due-30;
 const q={...scope(s),intent:'wait',actorId:'a',targetId:'wait-60'};
 s=commit(s,q);assert.equal(firm(s).note,undefined);
 assert.equal(s.economy.balances.a,2030*platinum);assert.equal(s.economy.balances.wharf,70*platinum);
 assert.equal(resolveCurrent(s,q,'player').state,s);
});
test('posted wholesale credit cannot be undercut by a ten-copper note and its loss is finite',()=>{
 const legacy=opening(),x={principal:1000*platinum,interest:2*platinum,days:90};
 const offer=terms=>({creditRequests:{wharf:terms}});
 blocked(legacy,{...scope(legacy),intent:'gm-register',inputs:offer(x)},'gm');
 let s=activate(legacy);
 for(const bad of [{...x,principal:Number.MAX_SAFE_INTEGER},{...x,days:366},{...x,interest:201*platinum}])
  blocked(s,{...scope(s),intent:'gm-register',inputs:offer(bad)},'gm');
 s=register(s,offer(x));blocked(s,order(s,'lend'));
 s=commit(s,order(s,'fund-request',x));
 s.time=firm(s).note.due+7*day;
 s=commit(s,{...scope(s),intent:'wait',actorId:'a',targetId:'wait-60'});
 assert.equal(firm(s).note.outstanding,x.interest);
 s=commit(s,order(s,'file-insolvency'));s.time+=7*day;
 s=commit(s,order(s,'close-business'));assert.equal(firm(s).case.loss,x.interest);
 blocked(s,order(s,'invest'));
});
test('exceptional personal credit needs authorised individual consent and leaves the lender a household reserve',()=>{
 let s=activate(opening());
 const request=(amount,extra={})=>({...scope(s),actorId:'a',intent:'interact',targetId:'greet',
  inputs:{purpose:'request-loan',utterance:'Can you lend the principal until winter?',days:180,amount,...extra}});
 const yes={npcDecision:true};
 blocked(s,request(platinum,yes));
 for(const [amount,choice,principal] of [[platinum,{},'player'],[platinum,{npcDecision:false},'gm'],[20*platinum,yes,'gm']]){
  const q=request(amount,choice),n=commit(s,q,principal);
  assert.equal(n.history[q.requestId].result.social.outcome,'declined');
  assert.deepEqual(n.economy.balances,s.economy.balances);
 }
 const q=request(12*platinum,yes);
 s=commit(s,q,'gm');assert.equal(s.economy.balances.c,8*platinum);
 s=commit(s,{...scope(s),actorId:'a',intent:'interact',targetId:'greet',
  inputs:{purpose:'repay-loan',loan:q.requestId,utterance:'Your loan, in full.'}});
 assert.equal(s.economy.balances.c,20*platinum);
});

test('a friendly counterparty cannot be stripped of a fortune through a self-priced sale',()=>{
 const s=activate(opening());
 const trade=(price,extra={})=>({...scope(s),actorId:'a',intent:'interact',targetId:'greet',
  inputs:{purpose:'offer-exchange',utterance:'My last block of salt.',direction:'give',item:'salt',quantity:1,price,...extra}});
 const yes={npcDecision:true};
 assert.equal(commit(s,trade(platinum)).economy.balances.c,20*platinum);
 assert.equal(commit(s,trade(20*platinum,yes),'gm').economy.balances.c,20*platinum);
 const sale=commit(s,trade(platinum,yes),'gm');
 assert.equal(sale.economy.balances.c,19*platinum);assert.equal(sale.goods.stocks.c.salt,1);
});

test('silver and gold subscription floors round upward, and overfull accounts refuse capital',()=>{
 for(const [balance,unitPrice] of [[101,11],[9999,1000],[10000,1000],[10001,1100],[1001*platinum+1,100_100_100]]){
  const s=activate(opening(balance));
  blocked(s,order(s,'invest',{units:1,unitPrice:unitPrice-1}));
  const n=commit(s,order(s,'invest',{units:1,unitPrice}));
  assert.equal(n.economy.balances.wharf,balance+unitPrice);
 }
 const s=activate(opening(Number.MAX_SAFE_INTEGER-100));
 s.economy.balances.a=Number.MAX_SAFE_INTEGER;
 blocked(s,order(s,'invest',{units:1,unitPrice:900_719_925_474_100}));
});
