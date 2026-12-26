import {test} from 'node:test';
import assert from 'node:assert/strict';
import {inspectCivicOrders,nextNpcTurn,resolveCurrent,validate} from './engine.mjs';
import {lockedGameplayOperation} from './gameplay.mjs';
import {estateWorld,grantInputs,register,scope,step,perform} from './estate-charters.fixture.mjs';
import {installEstateSuccession,houseSuccessionGoals,preparePolitics} from './politics.mjs';

function household(seniority=false,count=1){
 const s=estateWorld(false);
 if(seniority)s.families.house.succession.vacancy='seniority';
 for(const [index,id] of ['a','d'].slice(0,count).entries()){
  s.organisations.house.members[id]={role:'heir',joinedAt:0,standing:0};
  s.actors[id].knowledge.push('fact-house');
  s.kinship[id]={...s.kinship.b,birthOrder:index+1,parents:['b']};
 }
 s.targets.danger={location:'yard',progress:0,physical:{onSuccess:{damage:100,fatal:true},onFailure:{damage:100,fatal:true}}};
 validate(s);
 return s;
}
const options=(s,a)=>inspectCivicOrders(s,a,s.actors[a].controller).institutionalOptions.filter(x=>x.organisation==='house');
const acts=(s,a)=>options(s,a).map(x=>x.intent).sort();
const order=(s,actorId,intent,incoming)=>({actorId,intent,targetId:options(s,actorId).find(x=>x.intent===intent&&x.incoming===incoming)?.targetId});
const act=(s,...args)=>step(s,order(s,...args)).state;
const death=s=>step(s,{actorId:'b',intent:'practice',targetId:'danger'}).state;
const targets=s=>Object.values(s.targets).filter(t=>t.political?.estateProvince);

test('closed house chooses a successor at its own seat, preserving private choice and the registry',()=>{
 const before=household(false,2);installEstateSuccession(before);
 assert.equal(targets(before).length,0);
 let s=register(before,grantInputs);
 installEstateSuccession(s);
 assert.equal(targets(s).length,5);
 assert.ok(targets(s).every(t=>t.location==='yard'));
 assert.deepEqual(options(s,'b').map(x=>x.incoming).sort(),['a','d']);
 assert.deepEqual(acts(s,'a'),[]);
 assert.deepEqual(acts(s,'c'),[]);
 assert.deepEqual(s.organisations.house.members,before.organisations.house.members);
 s=act(s,'b','nominate-successor','d');
 assert.equal(s.organisations.house.members.b.role,'leader');
 assert.deepEqual(acts(s,'a'),[]);
 assert.deepEqual(acts(s,'d'),['accept-succession','reject-succession']);
 s=act(s,'d','reject-succession');
 assert.deepEqual(s.politics.nominations,{});
 s=act(s,'b','nominate-successor','a');
 s=act(s,'b','cancel-succession');
 assert.deepEqual(acts(s,'a'),[]);
 s=act(s,'b','nominate-successor','a');
 s=act(s,'a','accept-succession');
 assert.equal(s.organisations.house.members.a.role,'leader');
 assert.equal(s.organisations.house.members.b.role,'member');
 assert.deepEqual(s.kinship,before.kinship);
 assert.deepEqual(s.economy.balances,before.economy.balances);
});

test('estate actions recheck seat, disclosed house fact, entitled incumbent and candidate',()=>{
 const s=register(household(),grantInputs);
 const nominate=order(s,'b','nominate-successor','a');
 for(const change of [x=>x.actors.b.location='port',x=>x.actors.b.knowledge=[],
  x=>x.kinship.b.titles={house:'relinquished'},x=>x.kinship.a.titles={house:'untitled'}]){
  const bad=structuredClone(s);change(bad);
  assert.deepEqual(acts(bad,'b'),[]);
  assert.notEqual(resolveCurrent(bad,{...scope(bad),...nominate},'b').result.status,'committed');
 }
 const bad=structuredClone(s);bad.targets[nominate.targetId].location='port';
 assert.throws(()=>validate(bad),/invalid estate succession/);
 const war=structuredClone(s);war.militaryFronts={front:{location:'yard',owner:'invader'}};
 assert.equal(preparePolitics(war,war.actors.b,war.targets[nominate.targetId],nominate).reason,'succession-unavailable');
 const n=step(s,nominate).state;
 n.kinship.a.titles={house:'relinquished'};
 assert.deepEqual(acts(n,'a'),['reject-succession']);
 assert.deepEqual(act(n,'a','reject-succession').politics.nominations,{});
});

test('charters preserve authored nominations and never turn ordinary members into heirs',()=>{
 const authored=household();
 authored.targets.chosen={location:'yard',progress:0,political:{kind:'nominate-successor',org:'house',incoming:'a',fallback:'member',seconds:3,cost:0,uses:1}};
 const preserved=register(authored,grantInputs);
 assert.deepEqual(preserved.targets.chosen,authored.targets.chosen);
 assert.equal(targets(preserved).length,0);
 const mixed=household(false,2);
 mixed.kinship.d.titles={house:'untitled'};
 const s=register(mixed,grantInputs);
 assert.deepEqual(options(s,'b').map(x=>x.incoming),['a']);
 assert.equal(targets(s).length,4);
 const nominated=act(s,'b','nominate-successor','a');
 const accept=order(nominated,'a','accept-succession');
 const thief=resolveCurrent(nominated,{...scope(nominated),...accept,actorId:'d'},'d');
 assert.equal(thief.result.status,'rejected');
 assert.equal(thief.state,nominated);
 assert.deepEqual(acts(nominated,'d'),[]);
});

test('seniority requires a real vacancy and an undisputed, willing heir',()=>{
 const before=household(true,2);
 before.organisations.house.entryFact='fact-house';
 const s=death(register(before,grantInputs));
 assert.equal(s.organisations.house.members.b.role,'leader');
 assert.deepEqual(acts(s,'d'),[]);
 assert.deepEqual(acts(s,'a'),['accept-succession','reject-succession']);
 const tie=structuredClone(s);tie.kinship.d.birthOrder=1;
 assert.deepEqual(acts(tie,'a'),[]);
 assert.deepEqual(acts(tie,'d'),[]);
 const refused=act(s,'a','reject-succession');
 assert.deepEqual(acts(refused,'a'),[]);
 const accepted=act(refused,'d','accept-succession');
 assert.equal(accepted.organisations.house.members.d.role,'leader');
 assert.deepEqual(acts(accepted,'a'),[]);
 for(const x of [household(false),household(true)]){
  if(x.families.house.succession.vacancy)x.kinship.b.titles={house:'relinquished'};
  const n=death(register(x,grantInputs));
  assert.deepEqual(acts(n,'a'),[]);
  assert.ok(!targets(n).some(t=>t.political.vacancy));
 }
});

function npcHeir(){
 const before=household(false,2);
 before.actors.d.controller='world';
 before.actors.d.agency={personality:{ambition:80,diligence:50,caution:20,compassion:50,sociability:20},
  relationships:{},goals:[],memory:[],consents:[],shareable:[],carePolicy:'open',routine:{interval:1,nextAt:0}};
 return act(register(before,grantInputs),'b','nominate-successor','d');
}

test('distant heirs respond within an elapsed wait without leaking private choices',()=>{
 const s=npcHeir();
 s.actors.a.location='port';
 const wait={...scope(s),actorId:'a',intent:'wait',targetId:'wait-120'};
 const options={worldTurns:1,maxSeconds:120};
 const out=lockedGameplayOperation(s,wait,'player',options);
 assert.equal(out.result.status,'committed');
 assert.equal(out.state.time,s.time+120);
 assert.equal(out.state.organisations.house.members.d.role,'leader');
 assert.doesNotMatch(JSON.stringify(out.result.action.windows),/estate-succession|accept-succession/);
 assert.equal(lockedGameplayOperation(out.state,wait,'player',options).state,out.state);
});

test('a nominated NPC can decide locally and retains any explicitly authored response',()=>{
 const s=npcHeir();
 assert.equal(houseSuccessionGoals(s,'d')[0].intent,'accept-succession');
 s.actors.d.agency.routine.nextAt=s.time;
 const due=nextNpcTurn(s,'world');
 assert.equal(due.actorId,'d');
 const agreed=step(s,due).state;
 assert.equal(agreed.organisations.house.members.d.role,'leader');
 const hesitant=structuredClone(s);
 hesitant.actors.d.agency.personality.ambition=0;
 assert.equal(houseSuccessionGoals(hesitant,'d')[0].intent,'reject-succession');
 const refused=step(hesitant,nextNpcTurn(hesitant,'world'));
 assert.equal(refused.result.political.declined,'d');
 hesitant.actors.d.location='port';
 assert.deepEqual(houseSuccessionGoals(hesitant,'d'),[]);
 const refusal=order(s,'d','reject-succession');
 s.actors.d.agency.goals=[{id:'refuse',intent:refusal.intent,targetId:refusal.targetId,motive:'duty',priority:80,repeat:false,done:false}];
 assert.deepEqual(houseSuccessionGoals(s,'d'),[]);
 const result=step(s,{intent:'npc-turn',actorId:'d',targetId:'d'}).state;
 assert.deepEqual(result.politics.nominations,{});
 assert.equal(result.organisations.house.members.b.role,'leader');
});

test('coming of age opens an offer and transfer leaves the original house debt payable by the new officer',()=>{
 const before=household();before.lifecycles.a.ageSeconds=17*365*86400;
 const s=register(before,grantInputs);
 assert.deepEqual(acts(s,'b'),[]);
 s.time+=365*86400;validate(s);
 const n=act(act(s,'b','nominate-successor','a'),'a','accept-succession');
 assert.deepEqual(n.estateCharters,s.estateCharters);
 assert.equal(n.organisations.house.members.a.role,'leader');
 const end=perform(n,'a',{kind:'pay-estate',province:'manor'}).state;
 assert.equal(end.estateCharters.grants.manor.paid,4);
 assert.equal(end.economy.balances.house,80);
 assert.equal(end.economy.balances.crown,120);
 assert.equal(end.economy.balances.a,s.economy.balances.a);
});
