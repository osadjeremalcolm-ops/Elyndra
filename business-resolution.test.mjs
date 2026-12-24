import {test} from 'node:test';
import assert from 'node:assert/strict';
import {currentFixture,resolveCurrent,validate,inspectLocalActions} from './engine.mjs';
import {ordinaryHuman} from './living-actor.mjs';
import {lockedGameplayOperation} from './gameplay.mjs';
import {decodeCurrent} from './cloud-adapter.mjs';
import {prepareTrade} from './goods.mjs';
import {closedBusiness,managedBusiness} from './business-resolution.mjs';

const day=86400;
const firm=s=>s.economy.circulation.enterprises.firms.baker;
const cash=s=>Object.values(s.economy.balances).reduce((x,y)=>x+y,0);
const scope=s=>({campaignId:s.campaignId,rulesVersion:s.rulesVersion,expectedRevision:s.revision,requestId:'case-'+s.revision});
const act=(s,intent,targetId,actorId='a')=>({...scope(s),actorId,intent,targetId});
const finance=(s,kind,more={},id='a')=>({...act(s,'enterprise',firm(s).desk,id),inputs:{kind,...more}});
function commit(s,q){
 const {state:n,result}=resolveCurrent(s,q,s.actors[q.actorId]?.controller??'gm');
 assert.equal(result.status,'committed',JSON.stringify(result));validate(n);
 assert.equal(cash(n),cash(s));return n;
}
function blocked(s,q){
 const {state,result}=resolveCurrent(s,q,s.actors[q.actorId]?.controller??'gm');
 assert.equal(result.status,'rejected');assert.equal(state,s);
}
function elapse(s,days){
 const duration=days*day,q=act(s,'wait','wait-period-'+duration);
 const {state:n,result}=lockedGameplayOperation(s,q,'player',{worldTurns:1,maxSeconds:duration});
 assert.equal(result.status,'committed',result.reason);assert.equal(n.time,s.time+duration);
 validate(n);assert.equal(cash(n),cash(s));return n;
}
const quote={principal:5,interest:1,days:28};
function shop({founder=false,enabled=true}={}){
 const s=currentFixture();s.actors.a.living=ordinaryHuman('Creditor');
 s.actors.b={...structuredClone(s.actors.a),controller:'other',living:ordinaryHuman('Operator')};
 for(const a of Object.values(s.actors))Object.assign(a.living.health,{stamina:100,maxStamina:100});
 s.world={gm:'gm',entities:{yard:{kind:'place',name:'Yard',summary:'Street',revision:0,links:[]},
  baker:{kind:'shop',name:'Bakery',summary:'Public counter',links:[{kind:'entity',id:'yard'}],revision:0}},facts:{}};
 s.economy={currencyUnit:'copper',professions:{},balances:{a:70,b:50,baker:0}};
 s.goods={items:{loaf:{kind:'food',name:'Loaf'}},stocks:{a:{},b:{},baker:founder?{}:{loaf:8}},recipes:{}};
 s.targets.shop={location:'yard',progress:0,goods:{kind:'buy',vendor:'baker',item:'loaf',quantity:1,price:1,uses:5,cost:0,seconds:60,dc:0}};
 s.targets.bid={location:'yard',progress:0,goods:{kind:'sell',vendor:'baker',item:'loaf',quantity:1,price:1,uses:5,cost:0,seconds:60,dc:0}};
 const inputs={economicExpansion:{version:1},enterpriseExpansion:{version:1},
  ...(enabled?{enterpriseGovernance:{version:1}}:{}),businessTerms:{baker:founder?{founder:'b'}:{equity:true,credit:true}},
  ...(enabled&&!founder?{creditRequests:{baker:quote}}:{})};
 return commit(s,{...scope(s),intent:'gm-register',inputs});
}
function distressed(){
 const start=shop();let s=commit(start,finance(start,'lend'));
 s=commit(s,act(s,'work','casual-shift-baker','b'));
 s=elapse(s,21);assert.equal(firm(s).note.outstanding,2);assert.equal(s.economy.balances.baker,0);
 return commit(s,finance(s,'file-insolvency'));
}

test('working capital requires actual agreement, exact quoted terms, one purse transfer and an affordable repayment',()=>{
 const s=shop();assert.ok(!firm(s).note);assert.deepEqual(firm(s).request,quote);
 const list=inspectLocalActions(s,'a','player').options.filter(o=>o.inputs?.kind==='fund-request');
 assert.equal(list.length,1);assert.equal(list[0].coinDelta,-5);
 blocked(s,finance(s,'fund-request',{...quote,interest:2}));
 const q=finance(s,'fund-request',quote),n=commit(s,q);
 assert.equal(n.economy.balances.a,65);assert.equal(n.economy.balances.baker,5);
 assert.equal(firm(n).note.outstanding,6);assert.equal(firm(n).note.due,n.time+28*day);
 assert.equal(firm(n).request,undefined);blocked(n,finance(n,'lend'));
 const r=decodeCurrent(JSON.stringify(n),n.campaignId);assert.equal(resolveCurrent(r,q,'player').state,r);
 const x=commit(r,act(r,'buy','shop','b'));const matured=elapse(x,28);
 assert.equal(firm(matured).note,undefined);assert.equal(matured.economy.balances.a,71);
});
test('a proprietor can seek or withdraw credit, but cannot commit a lender, change the accepted price or fund both sides',()=>{
 const fresh=shop({founder:true});let s=commit(fresh,finance(fresh,'found',{},'b'));
 blocked(s,finance(s,'request-credit',quote));
 blocked(s,finance(s,'request-credit',{...quote,days:0},'b'));
 blocked(s,finance(s,'request-credit',{...quote,interest:9},'b'));
 const proposed=commit(s,finance(s,'request-credit',quote,'b'));
 assert.deepEqual(proposed.economy.balances,s.economy.balances);
 blocked(proposed,finance(proposed,'fund-request',quote,'b'));
 const withdrawn=commit(proposed,finance(proposed,'withdraw-credit',{},'b'));
 blocked(withdrawn,finance(withdrawn,'fund-request',quote));
 s=commit(withdrawn,finance(withdrawn,'request-credit',{...quote,days:20},'b'));
 blocked(s,finance(s,'fund-request',quote));
 const funded=commit(s,finance(s,'fund-request',{...quote,days:20}));
 assert.equal(firm(funded).note.lender,'a');assert.equal(funded.economy.balances.baker,15);
 assert.equal(funded.economy.balances.b,40);assert.equal(firm(funded).interest,'1');
});
test('a lender may give one extension with no extra fee and a later sale can rescue the firm',()=>{
 const s=shop(),n=commit(s,finance(s,'lend'));
 blocked(n,finance(n,'extend-credit'));const due=elapse(n,14);
 blocked(due,finance(due,'file-insolvency'));blocked(due,finance(due,'extend-credit',{},'b'));
 const relief=commit(due,finance(due,'extend-credit'));
 assert.equal(firm(relief).note.due,firm(due).note.due+14*day);assert.equal(firm(relief).note.outstanding,1);
 assert.equal(firm(relief).interest,'1');
 const late=elapse(relief,14);blocked(late,finance(late,'extend-credit'));
 const recovered=commit(late,act(late,'buy','shop','b'));
 assert.equal(firm(recovered).note,undefined);assert.ok(!managedBusiness(recovered,'baker'));
});
test('voluntary recovery uses real public stock at its live price and the last lot cures the case',()=>{
 const s=distressed();assert.ok(managedBusiness(s,'baker'));
 blocked(s,finance(s,'recover-stock',{listing:'shop'},'b'));blocked(s,finance(s,'recover-stock',{listing:'bid'}));
 blocked(s,finance(s,'invest'));blocked(s,finance(s,'close-business'));
 const q=finance(s,'recover-stock',{listing:'shop'}),n=commit(s,q);
 assert.equal(n.goods.stocks.a.loaf,1);assert.equal(n.goods.stocks.baker.loaf,7);
 assert.equal(firm(n).note.outstanding,1);assert.deepEqual(n.economy.balances,s.economy.balances);
 assert.equal(resolveCurrent(n,q,'player').state,n);
 const m=commit(n,finance(n,'recover-stock',{listing:'shop'}));
 assert.equal(m.goods.stocks.a.loaf,2);assert.equal(m.goods.stocks.baker.loaf,6);
 assert.equal(firm(m).note,undefined);assert.equal(firm(m).case,undefined);
 assert.equal(m.economy.circulation.books.baker.revenue,0);
});
test('only the actual creditor can close an unresolved firm after administration, preserving inventory and previous receipts',()=>{
 const opened=distressed(),s=elapse(opened,7);assert.ok(!closedBusiness(s,'baker'));
 blocked(s,finance(s,'close-business',{},'b'));
 const q=finance(s,'close-business'),n=commit(s,q);
 assert.ok(closedBusiness(n,'baker'));assert.equal(firm(n).case.loss,2);assert.equal(firm(n).note,undefined);
 assert.deepEqual(n.goods.stocks,s.goods.stocks);assert.deepEqual(n.economy.balances,s.economy.balances);
 blocked(n,act(n,'buy','shop'));blocked(n,act(n,'work','casual-shift-baker','b'));
 blocked(n,finance(n,'invest'));blocked(n,finance(n,'lend'));blocked(n,finance(n,'file-insolvency'));
 assert.equal(prepareTrade(n,'a',n.targets.shop.goods).reason,'business-closed');
 assert.equal(prepareTrade(n,'baker',n.targets.shop.goods).reason,'business-closed');
 assert.equal(resolveCurrent(n,q,'player').state,n);
 const restored=decodeCurrent(JSON.stringify(n),n.campaignId);
 assert.equal(firm(restored).case.closedAt,n.time);assert.equal(restored.history[q.requestId].result.finance.loss,2);
});
test('pre-policy actions, duplicate activation, forged notes and invalid debt relief cannot change the accounts',()=>{
 const s=shop({enabled:false});blocked(s,finance(s,'fund-request',quote));
 blocked(s,{...scope(s),intent:'gm-register',inputs:{enterpriseGovernance:{version:2}}});
 const p=commit(s,{...scope(s),intent:'gm-register',inputs:{enterpriseGovernance:{version:1}}});
 blocked(p,{...scope(p),intent:'gm-register',inputs:{enterpriseGovernance:{version:1}}});
 const n=commit(p,finance(p,'lend'));
 firm(n).note.due+=day;assert.throws(()=>validate(n),/invalid business credit/);
});
