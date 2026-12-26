import assert from 'node:assert/strict';
import test from 'node:test';
import {defenceWorld,warrant,raised,watch,order} from './defence-world.fixture.mjs';
import {scope,perform,register} from './estate-charters.fixture.mjs';
import {defencePost,day,turnout,provisions} from './territorial-defence.mjs';
import {defenceChoices,defenceGoals,prepareDefence,applyDefence,defenceView,nextDefenceBoundary} from './defence-actions.mjs';
import {localDesk} from './family-support.mjs';
import {resolveCurrent,validate,inspectLocalActions} from './engine.mjs';
import {compactScene} from './gm-turn.mjs';
import {advanceMilitary,projectedMilitary} from './military-logistics.mjs';
import {defenceCover} from './defence-pressure.mjs';
import {lockedGameplayOperation} from './gameplay.mjs';

const district='town',base=()=>warrant(defenceWorld()),company=()=>raised(base());
const entry=s=>s.territorialDefence.districts.town;
const unit=s=>s.militaryUnits[entry(s).unit];
const town=s=>s.civilianSettlements.town;
const inputs=(kind,extra={})=>({kind,district,...extra});
const proposal=(s,actorId,x)=>({...scope(s),actorId,intent:'enterprise',targetId:localDesk(s,actorId),inputs:x});
function blocked(s,kind,extras={},id='b'){
 const a=s.actors[id],out=resolveCurrent(s,proposal(s,id,inputs(kind,extras)),a.controller);
 assert.equal(out.result.status,'rejected');assert.equal(out.state,s);
}
function after(s,seconds){
 const n=structuredClone(s);n.time+=seconds;n.revision++;
 advanceMilitary(s,n);validate(n);return n;
}
function worldActor(s,id,style={}){
 const a=s.actors[id];a.controller='world';
 a.agency={personality:{caution:65,diligence:90,compassion:55,ambition:50,sociability:40,...style},
  goals:[],relationships:{},memory:[],consents:[],shareable:[],carePolicy:'open',routine:{interval:600,nextAt:s.time}};
}
test('Opt-in registration is additive. Later civilian communities join the same law',()=>{
 const s=defenceWorld(false);assert.deepEqual(defenceChoices(s,'b'),[]);
 const n=register(s,{territorialDefence:{version:1}});
 assert.deepEqual(n.territorialDefence,{version:1,districts:{town:{}}});
 for(const k of ['actors','goods','economy','civilianSettlements','targets','militaryUnits'])assert.deepEqual(n[k],s[k]);
 const bad=x=>resolveCurrent(n,{...scope(n),intent:'gm-register',inputs:{territorialDefence:x}},'gm');
 assert.equal(bad({version:1}).state,n);assert.equal(bad({version:1,districts:{}}).state,n);
 const charter={name:'East Ward',location:'port',founder:'crown',food:'grain',population:150,storage:200,productivity:15};
 const future=register(n,{entities:{east:{kind:'town',name:'East Ward',summary:'East Ward',links:[]}},
  stocks:{east:{grain:85}},civilianSettlements:{east:charter}});
 assert.deepEqual(future.territorialDefence.districts.east,{});
 assert.equal(defencePost(future,'c').key,'east');
});
test('The local desk enforces eligibility, physical attendance, authority, budget, popular trust and food',()=>{
 const s=defenceWorld();
 assert.ok(inspectLocalActions(s,'b','b').options.some(x=>x.inputs?.kind==='open-defence'));
 for(const a of ['a','c','d'])blocked(s,'open-defence',{},a);
 const junior=structuredClone(s);junior.lifecycles.b.ageSeconds=15*365*day;
 blocked(junior,'open-defence');
 blocked(s,'fund-defence',{amount:20});
 const n=order(s,'open-defence');blocked(n,'open-defence');
 blocked(n,'fund-defence',{amount:101});blocked(n,'raise-company',{count:5});
 const paid=order(n,'fund-defence',{amount:30});
 assert.equal(paid.economy.balances.house,70);assert.equal(paid.economy.militaryFunds.house,30);
 assert.equal(turnout(defencePost(paid,'b')),20);
 assert.equal(provisions(paid,defencePost(paid,'b')),120);
 for(const count of [0,3,5.5,21,31])blocked(paid,'raise-company',{count});
 blocked(paid,'raise-company',{count:10,kind:'raise-company',org:'crown'});
 for(const mutate of [
  n=>n.goods.stocks.town.grain=66,n=>town(n).governance.confidence.house=20,
  n=>town(n).governance.grievances=65,n=>town(n).stability=20,n=>n.actors.b.location='port',
  n=>{n.organisations.house.members.b.role='member';n.organisations.house.members.d={role:'leader',standing:0,joinedAt:0};},n=>n.time=entry(n).warrant.until-1700
 ]){
  const v=structuredClone(paid);mutate(v);blocked(v,'raise-company',{count:10});
 }
 const closed=order(paid,'close-defence');blocked(closed,'raise-company',{count:10});
 const released=order(closed,'release-defence',{amount:30});
 assert.equal(released.economy.balances.house,100);assert.equal(released.economy.militaryFunds.house,0);
});
test('Muster conserves real people, food, restricted funding, prior targets and receipts',()=>{
 const s=base(),x=inputs('raise-company',{count:10}),q=proposal(s,'b',x),t=s.targets[q.targetId];
 const price=prepareDefence(s,q,t),stale=structuredClone(s);
 stale.time+=price.action.seconds;stale.economy.militaryFunds.house=1;
 assert.throws(()=>applyDefence(stale,q,price),/stale/);
 const {state:n,result:r}=perform(s,'b',x),u=unit(n);
 assert.equal(r.success,true);assert.equal(r.elapsed,1800);assert.equal(r.finance.recruited,10);
 assert.equal(town(n).allocated,10);assert.equal(town(n).resident,190);
 assert.equal(u.active,10);assert.equal(u.reserve,0);assert.equal(u.supplies,7);
 assert.equal(s.goods.stocks.town.grain-n.goods.stocks.town.grain,7);
 assert.equal(n.economy.militaryFunds.house,10);assert.deepEqual(n.actors.a,s.actors.a);
 assert.equal(n.militaryCampaigns,undefined);assert.equal(n.militaryFronts,undefined);
 blocked(n,'raise-company',{count:10});
 const back=order(n,'stand-down');
 assert.equal(town(back).resident,200);assert.equal(unit(back).released,10);
 assert.equal(back.goods.stocks.town.grain,s.goods.stocks.town.grain);
 assert.equal(back.economy.militaryFunds.house,10);
 const again=raised(back);
 assert.equal(unit(again).capacity,10);assert.equal(unit(again).active,10);
 assert.equal(town(again).allocated,10);assert.equal(again.economy.militaryFunds.house,0);
});
test('Daily drills cost stamina and supplies. Trained guardians use the existing formation type',()=>{
 let s=company();
 blocked(s,'train-guardians');
 s=order(s,'supply-company',{amount:7});
 const original=s.actors.b.living.health.stamina;
 s=order(s,'drill-company');
 assert.equal(unit(s).training,30);assert.ok(s.actors.b.living.health.stamina<original);
 assert.equal(unit(s).supplies,13);blocked(s,'drill-company');
 for(let i=0;i<3;i++){s=after(s,day);s.actors.b.living.health.stamina=original;s=order(s,'drill-company');}
 assert.equal(unit(s).training,45);
 s=after(s,day);s.actors.b.living.health.stamina=original;s=order(s,'train-guardians');
 assert.equal(unit(s).kind,'guardian');assert.equal(s.economy.militaryFunds.house,0);
 blocked(s,'train-guardians');
 const home=order(s,'stand-down');
 const fresh=raised(order(home,'fund-defence',{amount:10}));
 assert.equal(unit(fresh).training,25);assert.equal(unit(fresh).kind,'infantry');
});
test('Ordinary expiry, split skips, recall and standing down preserve the same finite cohort',()=>{
 const s=watch(company()),span=entry(s).paidUntil-s.time;
 assert.equal(nextDefenceBoundary(s,'b'),entry(s).watch.until);
 assert.equal(defenceCover(s,district),1);
 const one=after(s,span+2*day),split=after(after(s,span-1),1+2*day);
 assert.equal(unit(one).active,0);assert.equal(unit(one).reserve,10);
 assert.equal(unit(one).supplies,0);assert.equal(unit(one).deserted,0);
 for(const k of ['active','reserve','wounded','deserted','supplies','dead'])assert.equal(unit(one)[k],unit(split)[k]);
 assert.equal(town(one).allocated,10);assert.equal(defenceCover(one,district),0);
 const opt=order(one,'open-defence');
 const onDuty=order(opt,'recall-company');assert.equal(unit(onDuty).active,10);
 assert.equal(town(onDuty).allocated,10);assert.equal(onDuty.economy.militaryFunds.house,0);
 const back=order(onDuty,'stand-down');assert.equal(town(back).resident,200);
 const close=after(s,span-120);
 assert.equal(unit(projectedMilitary(close,121)).reserve,10);assert.equal(unit(close).active,10);
});
test('A deployed or wounded formation cannot send home casualties, prisoners or deserters as healthy workers',()=>{
 let s=company();unit(s).location='port';blocked(s,'stand-down');blocked(s,'post-watch');
 unit(s).location='yard';unit(s).wounded=2;unit(s).active=5;unit(s).dead=2;unit(s).deserted=1;
 blocked(s,'stand-down');
 s=order(s,'tend-company');assert.equal(unit(s).wounded,1);assert.equal(unit(s).supplies,6);
 s=order(s,'tend-company');s=order(s,'stand-down');
 assert.equal(town(s).resident,197);assert.equal(town(s).allocated,3);
 assert.equal(unit(s).dead,2);assert.equal(unit(s).deserted,1);
 const n=order(s,'raise-company',{count:10});assert.equal(unit(n).capacity,13);
 assert.equal(unit(n).active,10);assert.equal(town(n).allocated,13);
});
test('Succession preserves the unit. A second leader cannot seize an occupied command',()=>{
 const s=company();
 s.organisations.house.members.d={role:'leader',standing:0,joinedAt:0};
 blocked(s,'assume-command',{},'d');blocked(s,'post-watch',{},'d');
 s.organisations.house.members.b.role='member';
 const n=perform(s,'d',inputs('assume-command')).state;
 assert.equal(unit(n).commander,'d');assert.equal(unit(n).active,10);blocked(n,'post-watch');
 assert.equal(defenceCover(perform(n,'d',inputs('post-watch')).state,district),1);
});
test('Leadership and public windows separate confidential readiness from a visible district guard',()=>{
 let s=watch(company());
 const view=(id,scene='administration')=>compactScene(s,id,{scene}).status.windows.find(w=>w.kind==='defence');
 assert.ok(view('a'));assert.doesNotMatch(JSON.stringify(view('a')),/active|training|morale|Military funds|company-/i);
 assert.match(JSON.stringify(defenceView(s,'b')),/Readiness/);
 assert.equal(view('a','dialogue'),undefined);
 assert.equal(defenceView(s,'c'),undefined);
 for(const change of [n=>entry(n).watch.until++,n=>entry(n).unit='missing',n=>delete entry(n).raised,n=>town(n).allocated++,n=>entry(n).warrant.by='absent']){
  const fake=structuredClone(s);change(fake);assert.throws(()=>validate(fake));
 }
});
test('Peace and credible threats generate independent choices without enrolling the player',()=>{
 const s=defenceWorld();worldActor(s,'b',{caution:50,diligence:60});
 assert.deepEqual(defenceGoals(s,'b'),[]);assert.deepEqual(defenceGoals(s,'a'),[]);
 s.politics={rivalries:[{from:'house',to:'crown',revision:s.revision}],treaties:{},nominations:{}};
 assert.deepEqual(defenceGoals(s,'b'),[inputs('open-defence')]);
 const q={...scope(s),actorId:'c',targetId:'wait-period-10800',intent:'wait'};
 const out=lockedGameplayOperation(s,q,'c',{worldTurns:5,maxSeconds:10800});
 assert.equal(out.result.status,'committed');const n=out.state;validate(n);
 assert.ok(entry(n).warrant);assert.equal(unit(n).active,10);assert.ok(entry(n).watch);
 assert.equal(n.territorialDefence.service?.a,undefined);
 assert.equal(n.militaryCampaigns,undefined);
});
test('Diplomatic ratification closes the actual war and releases its peacetime restrictions',()=>{
 let n=defenceWorld();
 const p=n.politicalGeography.provinces.manor;p.sovereign='house';delete p.administration;
 n=register(n,{courtGovernment:{version:1,seats:{manor:{form:'crown'},court:{form:'crown'}}},
  diplomacy:{version:1,capitals:{house:'manor',crown:'court'}}});
 n=raised(warrant(n));
 n.militaryCampaigns={march:{name:'River dispute',sides:['crown','house'],status:'active',revision:n.revision}};
 n.politics={treaties:{},rivalries:[{from:'house',to:'crown',revision:n.revision}],nominations:{}};
 blocked(n,'stand-down');
 n=perform(n,'b',{kind:'draft-accord',other:'crown',term:'truce'}).state;
 const mission=Object.keys(n.diplomacy.missions)[0];
 n=perform(after(n,3600),'b',{kind:'send-accord',round:1,mission}).state;
 assert.equal(n.militaryCampaigns.march.status,'active');
 const out=perform(after(n,4800),'c',{kind:'accept-accord',round:1,mission});
 assert.equal(out.state.militaryCampaigns.march.status,'ended');
 assert.deepEqual(out.result.finance.endedWars,['march']);
 assert.equal(town(order(out.state,'stand-down')).resident,200);
});
test('Occupation blocks recruitment, command and supply while retaining the civil charter',()=>{
 const s=company();
 s.militaryCampaigns={march:{name:'River dispute',sides:['crown','house'],status:'active',revision:s.revision}};
 s.militaryFronts={portage:{campaign:'march',location:'yard',terrain:'plain',owner:'crown',revision:s.revision}};
 validate(s);assert.equal(defencePost(s,'b'),undefined);assert.deepEqual(defenceChoices(s,'a'),[]);
 blocked(s,'post-watch');blocked(s,'supply-company',{amount:1});
 assert.equal(town(s).founder,'house');
});
test('Different officers oversee budget and command without buying authority',()=>{
 const s=defenceWorld();
 s.organisations.house.roles.leader.permissions=['appoint','command'];
 s.organisations.house.roles.heir.permissions=['treasury'];
 s.organisations.house.members.d={role:'heir',standing:0,joinedAt:0};
 const n=order(s,'open-defence');blocked(n,'fund-defence',{amount:10});
 const paid=perform(n,'d',inputs('fund-defence',{amount:10})).state;
 blocked(paid,'raise-company',{count:10},'d');
 const m=raised(paid);assert.equal(unit(m).commander,'b');
 assert.equal(m.economy.balances.house,90);
});
