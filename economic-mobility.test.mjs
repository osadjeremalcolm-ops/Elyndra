import {test} from 'node:test';
import assert from 'node:assert/strict';
import {currentFixture,resolveCurrent,validate,inspectLocalActions} from './engine.mjs';
import {ordinaryHuman} from './living-actor.mjs';
import {decodeCurrent} from './cloud-adapter.mjs';
import {financialView,savingsGoals} from './economic-mobility.mjs';
import {localDesk,strainView} from './family-support.mjs';
import {subsistenceGoals} from './subsistence-work.mjs';
import {spendingPower} from './economic-circulation.mjs';

const scope=s=>({campaignId:s.campaignId,rulesVersion:s.rulesVersion,expectedRevision:s.revision,requestId:'purse-'+s.revision});
const act=(s,intent,targetId,id='a')=>({...scope(s),actorId:id,intent,targetId});
const request=(s,kind,amount,id='a')=>({...act(s,'enterprise',localDesk(s,id),id),inputs:{kind,amount}});
const policy=s=>s.economy.circulation?.enterprises.mobility;
const total=s=>[...Object.values(s.economy.balances),...Object.values(policy(s)?.people??{}).map(x=>x.saved)].reduce((a,b)=>a+BigInt(b),0n);
function step(s,q){
 const principal=s.actors[q.actorId]?.controller??'gm',out=resolveCurrent(s,q,principal);
 assert.equal(out.result.status,'committed',out.result.reason);
 assert.equal(total(out.state),total(s));validate(out.state);
 assert.equal(resolveCurrent(out.state,q,principal).state,out.state);
 return out.state;
}
const config={economicExpansion:{version:1},enterpriseExpansion:{version:1},enterpriseGovernance:{version:1},enterpriseNetworks:{version:1},
 economicMobility:{version:1}};
function yard(balance=10){
 const s=currentFixture();s.actors.a.living=ordinaryHuman('Maker');
 s.actors.b={...structuredClone(s.actors.a),controller:'second',living:ordinaryHuman('Heir'),knowledge:['fact-will']};
 for(const a of Object.values(s.actors))Object.assign(a.living.health,{stamina:100,maxStamina:100});
 s.lifecycles={a:{ageSeconds:50*31536000,registeredAt:0},b:{ageSeconds:25*31536000,registeredAt:0}};
 s.world={gm:'gm',entities:{yard:{kind:'place',name:'Yard',summary:'Street',links:[],revision:0},
  shop:{kind:'market',name:'Bakery',summary:'Bakery',links:[{kind:'entity',id:'yard'}],revision:0}},
  facts:{'fact-will':{entityId:'yard',text:'The heir knows the will.',kind:'fact',discovery:'narrative',revision:0}}};
 s.economy={currencyUnit:'copper',balances:{a:balance,b:5,shop:36},professions:{}};
 s.goods={items:{bread:{name:'Bread',kind:'food'}},stocks:{a:{},b:{},shop:{bread:8}},recipes:{}};
 s.targets.bread={location:'yard',progress:0,goods:{kind:'buy',vendor:'shop',item:'bread',price:2,quantity:1,uses:6,cost:0,seconds:60,dc:0}};
 const terms={owner:'a',beneficiary:'b',seconds:60,uses:1,cost:0};
 s.targets.will={location:'yard',progress:0,estate:{...terms,kind:'bequeath'}};
 s.targets.claim={location:'yard',progress:0,estate:{...terms,kind:'inherit',knowledge:'fact-will'}};
 s.targets.fall={location:'yard',progress:0,context:{actorId:'a',seconds:30,dc:1,uses:1,cost:0,requiresKnowledge:[],successFacts:[],description:'An accident.'},
  physical:{onSuccess:{damage:10000,fatal:true},onFailure:{damage:10000,fatal:true}}};
 validate(s);return s;
}
const register=(s,inputs=config)=>({...scope(s),intent:'gm-register',inputs});
const start=(balance=10)=>{const s=yard(balance);return step(s,register(s));};
test('activation is prospective, respects the real purse and has no effect on actors, stock or clock',()=>{
 const s=yard(),n=step(s,register(s));assert.deepEqual(n.actors,s.actors);assert.deepEqual(n.goods,s.goods);
 assert.equal(n.time,s.time);assert.deepEqual(n.economy.balances,s.economy.balances);
 assert.deepEqual(Object.keys(policy(n).people),['a','b']);assert.equal(financialView(n,'a').opening,10);
 assert.equal(financialView(n,'a').earned,'0');assert.equal(financialView(n,'shop'),undefined);
 assert.deepEqual(savingsGoals(n,'a'),[]);
 for(const inputs of [{economicMobility:{version:1}},{economicMobility:{version:1,cash:200}}])
  assert.equal(resolveCurrent(n,register(n,inputs),'gm').state,n);
 assert.equal(resolveCurrent(s,register(s,{economicMobility:{version:1}}),'gm').state,s);
});
function historicalResident(coins){
 const name='Nara',fact='fact-nara';
 return {actors:{nara:{controller:'world',location:'yard',mana:100,attribute:14,proficiency:2,knowledge:[fact],living:ordinaryHuman(name),
  agency:{personality:{ambition:40,diligence:65,caution:55,compassion:50,sociability:45},relationships:{},goals:[],memory:[],consents:[],
   shareable:[],carePolicy:'trusted',routine:{interval:3600,nextAt:3600}}}},
  entities:{'person-nara':{kind:'person',name,summary:'A lamp maker.',links:[{kind:'actor',id:'nara'}]}},
  facts:{[fact]:{kind:'fact',discovery:'narrative',entityId:'person-nara',text:'Nara brings the proceeds of her earlier work.'}},
  lifecycles:{nara:{ageSeconds:39*31536000}},accounts:['nara'],stocks:{nara:{}},historicalAttainment:{nara:{fact,coins}}};
}
test('historical wealth opens a new purse without windfall, hardship or changes to older accounts',()=>{
 let s=start();
 s=step(s,request(s,'save-coins',3));s=step(s,act(s,'buy','bread'));
 const earlier=structuredClone(policy(s).people),q=register(s,historicalResident(26));
 const {state:n,result}=resolveCurrent(s,q,'gm');
 assert.equal(result.status,'committed',result.detail);assert.equal(result.world.historicalAttainment.nara.coins,26);
 assert.equal(n.time,s.time);assert.equal(total(n),total(s)+26n);
 for(const [id,r] of Object.entries(earlier))assert.deepEqual(policy(n).people[id],r);
 const restored=decodeCurrent(JSON.stringify(n),n.campaignId),v=financialView(restored,'nara');
 assert.equal(v.opening,26);assert.equal(v.peak,'26');assert.equal(v.liquid,'26');assert.equal(v.change,'0');
 assert.equal(v.received,'0');assert.equal(v.earned,'0');assert.equal(policy(restored).people.nara.lowSince,undefined);
 assert.equal(strainView(restored,'nara').recoveries,0);
 assert.equal(resolveCurrent(restored,q,'gm').state,restored);
 const overwrite=register(restored,{historicalAttainment:historicalResident(50).historicalAttainment});
 assert.equal(resolveCurrent(restored,overwrite,'gm').result.status,'rejected');
});
test('historical wealth below reserve remains strained whether mobility starts at registration or later',()=>{
 for(const simultaneous of [true,false]){
  const s=yard(),q=register(s,{...historicalResident(1),...(simultaneous?config:{})});
  const {state:n,result}=resolveCurrent(s,q,'gm');assert.equal(result.status,'committed',result.detail);
  const active=simultaneous?n:step(n,register(n));
  const v=financialView(active,'nara');
  assert.equal(v.opening,1);assert.equal(v.peak,'1');assert.equal(v.change,'0');
  assert.equal(policy(active).people.nara.lowSince,active.time);assert.equal(strainView(active,'nara').deficit,1);
  assert.equal(financialView(active,'a').opening,10);
 }
});
test('savings require actual coins, forbid double spending and stay out of earned income through reload',()=>{
 const s=start(),n=step(s,request(s,'save-coins',10));
 assert.equal(n.time-s.time,60);assert.equal(n.economy.balances.a,0);assert.equal(n.economy.balances.shop,36);
 assert.equal(policy(n).people.a.saved,10);assert.equal(strainView(n,'a').deficit,0);assert.equal(financialView(n,'a').spent,'0');
 assert.equal(resolveCurrent(n,act(n,'buy','bread'),'player').state,n);
 assert.equal(financialView(n,'b').saved,0);assert.equal(financialView(n,'a').change,'0');
 const restored=decodeCurrent(JSON.stringify(n),n.campaignId),draw=step(restored,request(restored,'draw-savings',4));
 const sale=step(draw,act(draw,'buy','bread')),v=spendingPower(sale,'a').finances;
 assert.equal(v.saved,6);assert.equal(v.peak,'10');assert.equal(v.received,'0');assert.equal(v.earned,'0');
 assert.equal(v.spent,String(4-sale.economy.balances.a));assert.equal(v.change,'-'+v.spent);
 assert.ok(inspectLocalActions(sale,'a','player').options.some(o=>o.inputs?.kind==='draw-savings'));
});
test('a purse cannot use another actor, another target, malformed input or future records',()=>{
 const s=start();
 for(const amount of [0,-1,1.5,Number.MAX_SAFE_INTEGER+1,11,'3']){
  const q=request(s,'save-coins',amount);assert.equal(resolveCurrent(s,q,'player').state,s);
 }
 const q=request(s,'save-coins',1);
 for(const wrong of [{...q,inputs:{...q.inputs,owner:'b'}},{...q,targetId:'bread'},{...q,actorId:'b'},
                     {...q,targetId:s.economy.circulation.enterprises.firms.shop.desk}]){
  assert.equal(resolveCurrent(s,wrong,'player').state,s);
 }
 assert.equal(resolveCurrent(s,request(s,'draw-savings',1),'player').state,s);
 for(const patch of [{saved:-1},{earned:'bad'},{lowSince:s.time+1},{peak:'9'}]){
  const bad=structuredClone(s);Object.assign(policy(bad).people.a,patch);assert.throws(()=>validate(bad));
 }
});
test('actual wages repair a shortfall without counting the opening purse or repeating a recovery',()=>{
 let s=start(0);assert.equal(strainView(s,'a').deficit,2);
 for(let i=1;i<=3;i++){
  s=step(s,act(s,'work','casual-shift-shop'));
  const v=spendingPower(s,'a');
  assert.equal(v.finances.earned,String(i));assert.equal(v.finances.change,String(i));assert.equal(v.finances.peak,String(i));
  assert.equal(v.strain.recoveries,i<2?0:1);assert.equal(v.career.shifts,i);
 }
});
test('a valid will conveys purse plus savings once and keeps inheritance separate from wages',()=>{
 let s=start();s=step(s,request(s,'save-coins',7));s=step(s,act(s,'bequeath','will'));
 const claim=x=>act(x,'inherit','claim','b');
 assert.equal(resolveCurrent(s,claim(s),'second').state,s);
 s=step(s,act(s,'attempt','fall'));assert.equal(policy(s).people.a.saved,7);
 const q=claim(s),paid=step(s,q),receipt=paid.history[q.requestId].result.legacy;
 assert.equal(receipt.coins,10);assert.equal(receipt.savingsIncluded,7);
 assert.equal(paid.economy.balances.b,15);assert.equal(paid.economy.balances.a,0);assert.equal(policy(paid).people.a.saved,0);
 const heir=financialView(paid,'b');assert.equal(heir.inherited,'10');assert.equal(heir.earned,'0');assert.equal(heir.change,'10');
 assert.equal(resolveCurrent(paid,claim(paid),'second').state,paid);
});
test('world characters can protect new earnings and recover from a later setback without free income',()=>{
 let s=start(18);s=step(s,act(s,'work','casual-shift-shop'));
 const a=s.actors.a;a.controller='world';a.agency={personality:{ambition:50,diligence:70,caution:75,compassion:55,sociability:60},
  relationships:{},goals:[],memory:[],consents:[],shareable:[],carePolicy:'open',routine:{interval:3600,nextAt:0}};
 validate(s);const g=savingsGoals(s,'a')[0];assert.equal(g.inputs.kind,'save-coins');
 const n=step(s,act(s,'npc-turn','a'));assert.ok(policy(n).people.a.saved>0);assert.deepEqual(savingsGoals(n,'a'),[]);
 const lost=n.economy.balances.a;n.economy.balances.a=0;n.economy.balances.shop+=lost;
 const draw=savingsGoals(n,'a')[0];assert.equal(draw.inputs.kind,'draw-savings');
 n.time=Math.max(n.time,n.actors.a.agency.routine.nextAt);const restored=step(n,act(n,'npc-turn','a'));assert.equal(financialView(restored,'a').earned,'1');
 assert.equal(strainView(restored,'a').deficit,0);
});
test('extended hardship gives a skilled worker a real fallback without stripping a career or ignoring duties',()=>{
 const s=start(0),a=s.actors.a;
 s.economy.professions.smith={skills:['smithing'],qualifications:[],levels:[{cp:0,title:'Smith'}]};
 a.career={smith:{cp:12,skills:['smithing'],qualifications:[],reputation:3}};
 a.controller='world';a.agency={personality:{ambition:60,diligence:70,caution:75,compassion:50,sociability:60},
  relationships:{},goals:[],memory:[],consents:[],shareable:[],carePolicy:'open',routine:{interval:3600,nextAt:0}};
 validate(s);assert.deepEqual(subsistenceGoals(s,'a'),[]);
 s.time=7*86400;assert.equal(strainView(s,'a').status,'hardship');
 assert.equal(subsistenceGoals(s,'a')[0]?.targetId,'casual-shift-shop');
 const n=step(s,act(s,'npc-turn','a'));assert.equal(n.economy.balances.a,1);
 assert.deepEqual(n.actors.a.career,a.career);
 a.agency.goals.push({intent:'craft',done:false});assert.deepEqual(subsistenceGoals(s,'a'),[]);
});
