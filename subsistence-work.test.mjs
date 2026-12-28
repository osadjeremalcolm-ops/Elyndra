import {test} from 'node:test';
import assert from 'node:assert/strict';
import {currentFixture,resolve,validate} from './engine.mjs';
import {ordinaryHuman} from './living-actor.mjs';
import {lockedGameplayOperation} from './gameplay.mjs';
import {installWork,validateWork,replenishWork,subsistenceGoals} from './subsistence-work.mjs';
import {prepareProfession} from './professions.mjs';

function yard(funds=12){
 const s=currentFixture();
 s.actors.a.living=ordinaryHuman('Visitor');
 s.actors.b={...structuredClone(s.actors.a),controller:'world',living:ordinaryHuman('Pupil'),
  agency:{personality:{ambition:56,diligence:78,caution:45,compassion:52,sociability:70},relationships:{},goals:[],
   memory:[],consents:[],shareable:[],carePolicy:'open',routine:{interval:3600,nextAt:0}}};
 for(const a of Object.values(s.actors))Object.assign(a.living.health,{stamina:100,maxStamina:100});
 s.lifecycles={b:{ageSeconds:15*31536000,registeredAt:0}};
 s.world={gm:'gm',entities:{stall:{name:'Tea stall',kind:'market',summary:'Tea counter.',links:[],revision:0}},facts:{}};
 s.economy={currencyUnit:'copper',balances:{a:0,b:0,stall:funds},professions:{},circulation:{version:1,stallDutyPercent:5,retail:{},orders:{},books:{}}};
 s.goods={items:{tea:{name:'Tea',kind:'food'}},recipes:{},stocks:{a:{},b:{},stall:{tea:10}}};
 s.targets.tea={location:'yard',progress:0,goods:{kind:'buy',item:'tea',vendor:'stall',price:2,quantity:1,uses:10,cost:0,dc:0,seconds:10}};
 return s;
}
function action(s,id,targetId,intent){
 const q={requestId:'earn-'+s.revision,campaignId:s.campaignId,expectedRevision:s.revision,actorId:id,intent,targetId,rulesVersion:s.rulesVersion};
 return resolve(s,q,s.actors[id].controller);
}
test('public support work pays the worker once from real funds with no roll or training',()=>{
 const s=yard(),[job]=installWork(s);validateWork(s);validate(s);
 assert.deepEqual(installWork(s),[]);
 const npc=action(s,'b','b','npc-turn');
 assert.equal(npc.result.status,'committed',npc.result.reason);
 assert.equal(npc.result.npcAction.targetId,job);
 assert.deepEqual(npc.state.economy.balances,{a:0,b:1,stall:11});
 assert.equal(npc.state.actors.b.career,undefined);
 assert.equal(npc.result.pursuit,undefined);assert.equal(Object.hasOwn(npc.result.occupation,'cpDelta'),false);
 assert.equal(npc.result.occupation.coinDelta,1);assert.equal(npc.result.occupation.mastery,undefined);
 assert.equal(npc.state.actors.b.living.health.stamina,70);
 assert.equal(npc.state.actors.a.living.health.stamina,100);
 assert.equal(npc.state.rng,s.rng);assert.equal(npc.state.time,3600);
 assert.deepEqual(subsistenceGoals(npc.state,'b'),[]);
 const own=action(npc.state,'a',job,'work');validate(own.state);
 assert.deepEqual(own.state.economy.balances,{a:1,b:1,stall:10});
 assert.equal(own.state.actors.a.living.health.stamina,70);
 assert.equal(own.state.actors.a.career,undefined);
 assert.equal(own.result.pursuit,undefined);assert.equal(Object.hasOwn(own.result.occupation,'cpDelta'),false);
 assert.equal(own.result.occupation.coinDelta,1);assert.equal(own.result.occupation.mastery,undefined);
 assert.equal(own.result.roll,null);assert.equal(own.state.time,7200);
});
test('sales can fund idle shifts without touching contracted pay, reinstalling or creating money',()=>{
 const s=yard(1),[id]=installWork(s),t=s.targets[id];
 assert.equal(t.profession.uses,0);assert.equal(replenishWork(s,'stall',1),0);
 s.economy.balances.stall+=4;
 assert.equal(replenishWork(s,'stall',4),2);
 s.targets.contract={location:'yard',profession:{kind:'work',employer:'stall',wage:5,uses:1}};
 assert.ok(prepareProfession(s,s.actors.a,t,{actorId:'a',targetId:id,intent:'work'}).reason);
 assert.deepEqual(subsistenceGoals(s,'b'),[]);
 t.profession.uses=0;assert.deepEqual(installWork(s),[]);assert.equal(t.profession.uses,0);
 assert.equal(replenishWork(s,'stall',2),0);
});
test('support work respects location, youth, capabilities, money, rest, disclosures and existing priorities',()=>{
 for(const change of [s=>s.actors.b.location='away',s=>s.lifecycles.b.ageSeconds=12*31536000,
  s=>s.actors.b.living.health.stamina=20,s=>s.economy.balances.b=20,
  s=>s.actors.b.agency.goals.push({intent:'work',targetId:'job',done:false}),
  s=>s.actors.b.agency.politicalStrategy=true,s=>s.targets.tea.goods.requiresKnowledge=['receipt']]){
  const s=yard();change(s);installWork(s);assert.deepEqual(subsistenceGoals(s,'b'),[]);
 }
 const s=yard();delete s.economy.circulation;assert.deepEqual(installWork(s),[]);
 s.economy.circulation={version:1,stallDutyPercent:5,retail:{},orders:{},books:{}};s.targets.tea.secret='private';assert.deepEqual(installWork(s),[]);
 delete s.targets.tea.secret;s.targets['casual-shift-stall']=s.targets.stone;
 const [job]=installWork(s);assert.notEqual(job,'casual-shift-stall');
 const old=yard();installWork(old);delete old.economy.circulation;
 assert.throws(()=>validate(old),/inactive local support work/);
 s.targets[job].profession.cp=8;assert.throws(()=>validateWork(s),/support work/);
});

test('the employer and helper must both still afford the shift when it starts',()=>{
 for(const block of [s=>s.economy.balances.stall=0,s=>s.actors.a.living.health.stamina=29,
  s=>s.actors.a.living.health.injuries.push({id:'sprain',site:'hand',description:'Sprain',blocks:['grip']})]){
  const s=yard(),[id]=installWork(s);
  block(s);validate(s);
  const before=structuredClone(s),out=action(s,'a',id,'work');
  assert.equal(out.state,s);assert.deepEqual(out.state,before);
 }
});

test('two eligible workers competing on one clock settle one funded shift exactly once',()=>{
 const s=yard(2),[job]=installWork(s);
 s.actors.c=structuredClone(s.actors.b);s.actors.c.living.name='Neighbour';
 s.lifecycles.c={...s.lifecycles.b};s.economy.balances.c=0;s.goods.stocks.c={};
 validate(s);assert.equal(s.targets[job].profession.uses,1);
 for(const id of ['b','c'])assert.deepEqual(subsistenceGoals(s,id).map(g=>g.targetId),[job]);
 const q={requestId:'one-shift',campaignId:s.campaignId,rulesVersion:s.rulesVersion,expectedRevision:s.revision,
  actorId:'a',intent:'wait',targetId:'wait-period-7200'};
 const options={worldTurns:5,maxSeconds:7200};
 const {state:n,result}=lockedGameplayOperation(s,q,'player',options);
 assert.equal(result.status,'committed',result.reason);validate(n);
 assert.equal(n.time,7200);assert.equal(n.targets[job].profession.uses,0);assert.equal(n.targets[job].progress,1);
 assert.equal(n.economy.balances.stall,1);assert.equal(n.economy.circulation.books.stall.payroll,1);
 const paid=['b','c'].filter(id=>n.economy.balances[id]===1);assert.equal(paid.length,1);
 for(const id of ['b','c']){
  assert.equal(n.economy.balances[id],paid.includes(id)?1:0);
  assert.equal(n.actors[id].living.health.stamina,paid.includes(id)?70:100);
  assert.deepEqual(subsistenceGoals(n,id),[]);
 }
 assert.equal(Object.values(n.history).filter(h=>h.result.npcAction?.targetId===job).length,1);
 const persisted=structuredClone(n),replay=lockedGameplayOperation(n,q,'player',options);
 assert.equal(replay.state,n);assert.deepEqual(replay.state,persisted);assert.equal(replay.result.status,'committed');
 assert.deepEqual(replay.result,result);
});
test('a local background shift cannot stretch a quick purchase into an hour',()=>{
 const s=yard();const [job]=installWork(s);s.economy.balances.a=2;validate(s);
 const q={requestId:'tea-only',campaignId:s.campaignId,rulesVersion:s.rulesVersion,expectedRevision:s.revision,
  actorId:'a',intent:'buy',targetId:'tea'};
 const purchase=lockedGameplayOperation(s,q,'player',{worldTurns:2});
 assert.equal(purchase.result.status,'committed');validate(purchase.state);
 assert.equal(purchase.state.time,10);assert.equal(purchase.state.economy.balances.b,0);
 assert.equal(purchase.state.targets[job].progress,0);
 const shift=lockedGameplayOperation(s,{...q,requestId:'both',intent:'work',targetId:job},'player',{worldTurns:2});
 assert.equal(shift.result.status,'committed');validate(shift.state);
 assert.equal(shift.state.time,3600);
 assert.equal(shift.state.economy.balances.a,3);
 assert.equal(shift.state.economy.balances.b,1);
 assert.equal(shift.state.targets[job].progress,2);
});
