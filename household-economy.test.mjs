import {test} from 'node:test';
import assert from 'node:assert/strict';
import {householdBudget,householdProvisionGoals,advanceHouseholds} from './household-economy.mjs';
import {prepareGoods,applyGoods} from './goods.mjs';
const day=86400,year=365*day;

function fixture(){
 const adult=name=>({controller:'world',location:'square',knowledge:['house'],living:{name,origin:'mortal',race:'human',health:{hp:100}},agency:{personality:{compassion:80,diligence:75,caution:50}}});
 const life=age=>({ageSeconds:age*year,registeredAt:0});
 const offer={kind:'buy',vendor:'stall',price:1,quantity:1,item:'rations',seconds:30,dc:0,cost:0,uses:5};
 return {time:0,history:{},actors:{mother:adult('Mother'),father:adult('Father'),child:adult('Child')},
  lifecycles:{mother:life(35),father:life(38),child:life(10)},
  kinship:{child:{parents:['mother','father'],fact:'house'}},
  targets:{talk:{location:'square',social:{kind:'greet',npc:'child',seconds:30}},food:{location:'square',progress:0,goods:offer}},
  economy:{currencyUnit:'copper',circulation:{version:1,retail:{food:{stockTarget:5}}},balances:{mother:8,father:0,child:0,stall:1}},
  goods:{items:{rations:{name:'Rations',kind:'food',functionalProperties:{'food-stamina':3}}},stocks:{mother:{},father:{},child:{},stall:{rations:5}}}};
}
function pass(s,time){
 const n=structuredClone(s);n.time=time;advanceHouseholds(s,n);return n;
}

test('cash plans protect personal savings and actual debt without charging the actor',()=>{
 const s=fixture(),before=structuredClone(s);
 assert.deepEqual(householdBudget(s,'mother'),{reserve:3,goal:7,shortfall:0,disposable:5,dependents:1});
 assert.deepEqual(s,before);
 s.actors.mother.agency.livelihood={coinReserve:5};
 s.history.loan={result:{success:true,social:{loan:{kind:'issued',id:'note',amount:3,borrower:'mother',lender:'father',due:3*day}}}};
 assert.equal(householdBudget(s,'mother').disposable,0);
 assert.deepEqual(pass(s,day).economy.balances,s.economy.balances);
 s.history.pay={result:{success:true,social:{loan:{kind:'repaid',id:'note'}}}};
 assert.equal(householdBudget(s,'mother').disposable,3);
 delete s.economy.circulation;
 assert.equal(householdBudget(s,'mother'),null);
 assert.deepEqual(pass(s,day).economy.balances,s.economy.balances);
});
test('a co-resident NPC can provision a penniless child once from available savings, including across long waits',()=>{
 const s=fixture();s.economy.balances.father=10;
 const total=n=>Object.values(n.economy.balances).reduce((a,b)=>a+b,0);
 const early=pass(s,day-1),next=pass(early,day),late=pass(s,100*year);
 assert.equal(early.economy.balances.child,0);
 assert.equal(next.economy.balances.child,1);
 assert.equal(total(s),total(next));
 assert.deepEqual(late,pass(next,100*year));
 assert.equal(late.economy.balances.child,1);
 assert.equal(s.economy.balances.child,0);
});
test('the household law respects responsibility, agency, ages and private funds',()=>{
 for(const change of [
  s=>s.actors.mother.controller='player',s=>s.actors.child.controller='player',
  s=>s.actors.mother.agency.personality.compassion=0,s=>s.actors.mother.knowledge=[],
  s=>s.lifecycles.mother.death={},s=>s.actors.child.living.health.hp=0,
  s=>s.actors.child.location='elsewhere',s=>s.lifecycles.child.ageSeconds=18*year-day,
  s=>s.actors.mother.agency.livelihood={coinReserve:8},
  s=>s.actors.mother.agency.relationships={child:{resentment:60}},
  s=>s.kinship.child.parentFacts={mother:'secret'},s=>s.targets.talk.secret=true
 ]){
  const s=fixture();change(s);
  assert.deepEqual(pass(s,day).economy.balances,s.economy.balances,String(change));
 }
});
test('provisioning selects a real local offer and settles once through the normal goods owner',()=>{
 const s=fixture(),before=structuredClone(s);
 const [q]=householdProvisionGoals(s,'mother');
 assert.equal(q.targetId,'food');assert.deepEqual(s,before);
 const order={...q,actorId:'mother'},p=prepareGoods(s,s.actors.mother,s.targets.food,order);
 applyGoods(s,order,p,true);
 assert.deepEqual(s.goods.stocks.mother,{rations:1});
 assert.equal(s.economy.balances.mother,7);assert.equal(s.economy.balances.stall,2);
 assert.equal(s.goods.stocks.stall.rations,4);assert.deepEqual(householdProvisionGoals(s,'mother'),[]);
 for(const alter of [
  n=>n.economy.balances.mother=3,n=>n.actors.mother.controller='player',
  n=>n.goods.stocks.stall.rations=0,n=>n.targets.food.goods.requiresKnowledge=['undisclosed'],
  n=>n.targets.food.location='elsewhere',n=>n.goods.items.rations.creationRecord={},
  n=>delete n.economy.circulation.retail.food
 ]){
  const n=structuredClone(before);alter(n);assert.deepEqual(householdProvisionGoals(n,'mother'),[],String(alter));
 }
});
test('a coarse wait respects custody and actual dependency dates, including a known guardian',()=>{
 const s=fixture();
 s.kinship.child={parents:[],caregivers:{mother:{kind:'guardian',fact:'house'}},fact:'child'};
 s.justiceCases={court:{suspect:'mother',custody:{until:2*day+1,location:'square'}}};
 const locked=pass(s,2*day);
 assert.equal(locked.economy.balances.child,0);
 assert.equal(pass(locked,3*day).economy.balances.child,1);
 assert.deepEqual(pass(s,90*year),pass(pass(locked,3*day),90*year));
 s.lifecycles.child.ageSeconds=18*year-2*day;
 assert.equal(pass(s,90*year).economy.balances.child,0);
});
test('a household may replenish its modest staple buffer but must protect its independent trade reserve',()=>{
 const s=fixture();
 s.actors.mother.agency.livelihood={coinReserve:4,stock:{rations:2}};
 s.goods.stocks.mother.rations=2;
 assert.equal(householdProvisionGoals(s,'mother').length,1);
 s.goods.stocks.mother.rations=3;
 assert.equal(householdProvisionGoals(s,'mother').length,0);
 s.goods.stocks.mother.rations=2;
 s.economy.balances.mother=4;
 assert.equal(householdProvisionGoals(s,'mother').length,0);
});
test('a divine purse respects real coin obligations without mortal upkeep or automatic gifts',()=>{
 const s=fixture();s.actors.mother.living.origin='divine';
 s.actors.mother.agency.livelihood={coinReserve:3};
 s.history.loan={result:{success:true,social:{loan:{kind:'issued',id:'note',amount:2,borrower:'mother',lender:'father',due:3*day}}}};
 const plan=householdBudget(s,'mother');
 assert.equal(plan.reserve,5);assert.equal(plan.disposable,3);assert.equal(plan.dependents,0);
 assert.deepEqual(householdProvisionGoals(s,'mother'),[]);
 assert.deepEqual(pass(s,day).economy.balances,s.economy.balances);
 delete s.economy.balances.mother;
 assert.equal(householdBudget(s,'mother'),null);
});

test('a Builder budgets meals for a dependent who needs them, and retains real support obligations',()=>{
 const s=fixture();
 s.actors.mother.living.race='builder';
 assert.equal(householdBudget(s,'mother').reserve,1);
 assert.ok(householdProvisionGoals(s,'mother').length);
 s.actors.child.living.race='builder';
 assert.equal(householdBudget(s,'mother').reserve,0);
 assert.equal(householdBudget(s,'mother').dependents,1);
 assert.deepEqual(householdProvisionGoals(s,'mother'),[]);
 assert.equal(pass(s,day).economy.balances.child,1);
});
