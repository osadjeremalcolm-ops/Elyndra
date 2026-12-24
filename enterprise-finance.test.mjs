import {test} from 'node:test';
import assert from 'node:assert/strict';
import {currentFixture,resolveCurrent,validate,inspectLocalActions} from './engine.mjs';
import {ordinaryHuman} from './living-actor.mjs';
import {compactScene} from './gm-turn.mjs';
import {lockedGameplayOperation} from './gameplay.mjs';
import {decodeCurrent} from './cloud-adapter.mjs';
import {businessView,enterpriseGoals,inArrears} from './enterprise-finance.mjs';

const day=86400;
const scope=s=>({campaignId:s.campaignId,rulesVersion:s.rulesVersion,expectedRevision:s.revision,requestId:'venture-'+s.revision});
const firms=s=>s.economy.circulation.enterprises.firms;
const desk=s=>firms(s).baker.desk;
const deal=(s,kind)=>({...scope(s),intent:'enterprise',targetId:desk(s),actorId:'a',inputs:{kind}});
const buy=s=>({...scope(s),actorId:'a',intent:'buy',targetId:'bread'});
const money=s=>Object.values(s.economy.balances).reduce((a,b)=>a+b,0);
function commit(s,q,principal='player'){
 const {state,result}=resolveCurrent(s,q,principal);
 assert.equal(result.status,'committed',JSON.stringify(result));validate(state);
 assert.equal(money(state),money(s));return state;
}
function opening(funds=8,stock=10){
 const s=currentFixture();s.actors.a.living=ordinaryHuman('Backer');
 Object.assign(s.actors.a.living.health,{stamina:100,maxStamina:100});
 s.world={gm:'gm',entities:{yard:{kind:'place',name:'Yard',summary:'Yard',revision:0,links:[]},
  baker:{kind:'market',name:'Baker',summary:'Public counter',links:[{kind:'entity',id:'yard'}],revision:0}},facts:{}};
 s.economy={currencyUnit:'copper',professions:{},balances:{a:150,baker:funds}};
 s.goods={items:{loaf:{kind:'food',name:'Loaf'}},stocks:{a:{},baker:stock?{loaf:stock}:{}},recipes:{}};
 s.targets.bread={location:'yard',progress:0,goods:{kind:'buy',vendor:'baker',item:'loaf',price:10,quantity:1,uses:10,cost:0,seconds:30,dc:0}};
 validate(s);return s;
}
const register=(s,terms={equity:true,credit:true})=>({...scope(s),intent:'gm-register',inputs:{
 economicExpansion:{version:1},enterpriseExpansion:{version:1},businessTerms:{baker:terms}}});
function start(funds,stock,terms){
 const s=opening(funds,stock);return commit(s,register(s,terms),'gm');
}

test('enrollment has no economic side effects and an ordinary purchase of equity is explicit, limited and replay safe',()=>{
 const s=opening(),q=register(s);
 assert.equal(resolveCurrent(s,q,'player').state,s);
 let a=commit(s,q,'gm');assert.equal(a.time,s.time);assert.equal(a.rng,s.rng);
 assert.deepEqual(a.economy.balances,s.economy.balances);assert.deepEqual(a.goods,s.goods);
 assert.equal(firms(a).baker.terms.unitPrice,6);
 assert.ok(inspectLocalActions(a,'a','player').options.some(x=>x.intent==='enterprise'&&x.coinDelta===-6));
 const request=deal(a,'invest'),b=commit(a,request);
 assert.equal(b.time,300);assert.equal(b.rng,s.rng);assert.equal(b.actors.a.proficiency,s.actors.a.proficiency);
 assert.equal(b.economy.balances.a,144);assert.equal(b.economy.balances.baker,14);
 assert.deepEqual(b.history[request.requestId].result.finance,{kind:'invest',name:'Baker',ownership:10,coinDelta:-6});
 assert.equal(b.history[request.requestId].result.roll,null);
 a=decodeCurrent(JSON.stringify(b),b.campaignId);
 assert.equal(resolveCurrent(a,request,'player').state,a);
 assert.equal(resolveCurrent(a,{...deal(a,'invest'),inputs:{kind:'invest',units:10}},'player').state,a);
 for(let i=0;i<3;i++)a=commit(a,deal(a,'invest'));
 assert.equal(businessView(a,'a')[0].ownership,40);
 assert.equal(resolveCurrent(a,deal(a,'invest'),'player').state,a);
 assert.equal(resolveCurrent(a,deal(a,'claim'),'player').state,a);
});

test('only realised earnings after participation count, capital never pays a dividend, and collection settles once',()=>{
 let s=start();s=commit(s,buy(s));s=commit(s,deal(s,'invest'));
 assert.equal(businessView(s,'a')[0].earned,'0');
 s=commit(s,deal(s,'recapitalise'));assert.equal(businessView(s,'a')[0].earned,'0');
 s=commit(s,buy(s));assert.equal(businessView(s,'a')[0].earned,'0');
 s=commit(s,buy(s));assert.equal(businessView(s,'a')[0].earned,'1');
 const q=deal(s,'claim'),out=lockedGameplayOperation(s,q,'player',{worldTurns:1});
 assert.equal(out.result.status,'committed');assert.equal(out.state.time,s.time+300);
 assert.match(JSON.stringify(out.result),/business-update/);
 assert.equal(out.state.economy.balances.a,s.economy.balances.a+1);
 const replay=lockedGameplayOperation(out.state,q,'player',{worldTurns:1});
 assert.equal(replay.state,out.state);assert.equal(businessView(out.state,'a')[0].earned,'0');
 const panel=compactScene(out.state,'a',{records:['economy']}).status.windows[0];
 assert.match(JSON.stringify(panel),/10% stake/);assert.doesNotMatch(JSON.stringify(panel),/holders|baker.*opening|payroll/);
});

test('a real loan falls into arrears, protects wages, blocks optional work, and later sales can cure it',()=>{
 let s=start(0);const q=deal(s,'lend');s=commit(s,q);
 assert.equal(s.economy.balances.baker,10);assert.equal(s.economy.balances.a,140);
 assert.equal(firms(s).baker.note.due,s.time+14*day);
 assert.equal(resolveCurrent(s,deal(s,'lend'),'player').state,s);
 const shift={...scope(s),actorId:'a',intent:'work',targetId:'casual-shift-baker'};
 s=commit(s,shift);assert.equal(s.economy.balances.baker,9);
 // Put the test clock just before the expiry. The actual wait owns settlement.
 s.time=firms(s).baker.note.due-10;
 const wait={...scope(s),actorId:'a',intent:'wait',targetId:'wait-60'};
 s=commit(s,wait);assert.equal(firms(s).baker.note.outstanding,2);
 assert.ok(inArrears(s,'baker'));assert.equal(s.economy.balances.baker,0);
 assert.equal(resolveCurrent(s,{...shift,...scope(s)},'player').state,s);
 assert.equal(resolveCurrent(s,wait,'player').state,s);
 const n=commit(s,buy(s));assert.equal(n.economy.balances.a,s.economy.balances.a-10+2);
 assert.equal(firms(n).baker.note,undefined);assert.equal(inArrears(n,'baker'),false);
 assert.equal(businessView(n,'a').length,0);
});
test('a named founder must contribute actual cash to an empty business, never appropriating existing wealth',()=>{
 const s=opening();assert.equal(resolveCurrent(s,register(s,{founder:'a'}),'gm').state,s);
 const a=start(0,0,{founder:'a',unitPrice:2});
 assert.equal(resolveCurrent(a,deal(a,'invest'),'player').state,a);
 const b=commit(a,deal(a,'found'));assert.equal(b.economy.balances.baker,20);
 assert.equal(businessView(b,'a')[0].ownership,100);
 assert.equal(resolveCurrent(b,deal(b,'found'),'player').state,b);
 assert.equal(resolveCurrent(b,deal(b,'claim'),'player').state,b);
});
test('a merchant weighs a proven local business independently and protects household savings',()=>{
 let s=opening();s.actors.b={...structuredClone(s.actors.a),controller:'world',living:ordinaryHuman('Merchant'),
  agency:{personality:{ambition:90,diligence:65,caution:45,compassion:55,sociability:50},relationships:{},goals:[],
    memory:[],consents:[],shareable:[],carePolicy:'open',routine:{interval:3600,nextAt:0}}};
 s.lifecycles={b:{ageSeconds:35*365*day,registeredAt:0}};
 s.economy.balances.b=30;s.goods.stocks.b={};
 s.economy.professions.commerce={skills:[],qualifications:[],levels:[{cp:0,title:'Trader'}]};
 s.actors.b.career={commerce:{cp:0,skills:[],qualifications:[],reputation:0}};
 s=commit(s,register(s),'gm');
 assert.deepEqual(enterpriseGoals(s,'b'),[]);
 s=commit(s,buy(s));assert.equal(enterpriseGoals(s,'b')[0].inputs.kind,'invest');
 const poor=structuredClone(s);poor.economy.balances.b=4;assert.deepEqual(enterpriseGoals(poor,'b'),[]);
 const n=commit(s,{...scope(s),actorId:'b',targetId:'b',intent:'npc-turn'},'world');
 assert.equal(businessView(n,'b')[0].ownership,10);assert.deepEqual(businessView(n,'a'),[]);
 assert.equal(n.economy.balances.a,s.economy.balances.a);assert.deepEqual(enterpriseGoals(n,'b'),[]);
});
test('a full calendar passage settles an affordable note once at maturity without rolling a new loan',()=>{
 const first=start(2),issued=commit(first,deal(first,'lend'));
 const q={...scope(issued),actorId:'a',intent:'wait',targetId:'wait-period-'+(14*day)};
 const opts={worldTurns:1,maxSeconds:14*day};
 const result=lockedGameplayOperation(issued,q,'player',opts),s=result.state;
 assert.equal(result.result.status,'committed',result.result.reason);validate(s);
 assert.equal(s.time,issued.time+14*day);assert.equal(s.economy.balances.a,151);
 assert.equal(s.economy.balances.baker,1);assert.equal(money(s),money(issued));
 assert.equal(firms(s).baker.note,undefined);
 assert.equal(lockedGameplayOperation(s,q,'player',opts).state,s);
});
test('access and solvency are checked at acceptance and an invalid transaction cannot move funds',()=>{
 let s=start(0);
 const old=structuredClone(s);
 s.economy.balances.a=0;
 for(const kind of ['invest','found','claim','recapitalise','lend'])assert.equal(resolveCurrent(s,deal(s,kind),'player').state,s);
 const forged=structuredClone(old);
 forged.targets[desk(forged)].goods=structuredClone(forged.targets.bread.goods);
 assert.throws(()=>validate(forged),/desk/);
 const far=structuredClone(old);
 far.actors.a.location='distant';
 assert.notEqual(resolveCurrent(far,deal(far,'invest'),'player').result.status,'committed');
 assert.deepEqual(far.economy.balances,old.economy.balances);
});
test('founders can stock a real counter with their own goods, without paying themselves or inventing a sale',()=>{
 const fresh=opening(0,0);fresh.goods.stocks.a.loaf=1;
 const s=commit(fresh,register(fresh,{founder:'a'}),'gm');
 const a=commit(s,deal(s,'found'));
 const option=inspectLocalActions(a,'a','player').options.find(o=>o.inputs?.kind==='stock');
 assert.equal(option.inputs.listing,'bread');
 const q={...deal(a,'stock'),inputs:option.inputs},n=commit(a,q);
 assert.equal(n.goods.stocks.baker.loaf,1);assert.deepEqual(n.goods.stocks.a,{});
 assert.equal(n.economy.circulation.books.baker,undefined);
 assert.equal(businessView(n,'a')[0].operatingResult,'0');
 assert.deepEqual(n.economy.balances,a.economy.balances);
 assert.equal(resolveCurrent(n,q,'player').state,n);
 assert.equal(resolveCurrent(n,{...q,...scope(n)},'player').state,n);
 const next=commit(n,buy(n));assert.equal(next.goods.stocks.a.loaf,1);
 assert.equal(next.economy.circulation.books.baker.revenue,10);
});
