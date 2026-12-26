import {installEstateSuccession} from './politics.mjs';
import {test} from 'node:test';
import {gameplayActionWindows} from './system-windows.mjs';
import assert from 'node:assert/strict';
import {resolveCurrent,validate,inspectLocalActions,inspectCivicOrders} from './engine.mjs';
import {localDesk} from './family-support.mjs';
import {perform,register,step,scope} from './estate-charters.fixture.mjs';
import {warWorld,war,company,warning,warOrder,crisis} from './war-world.fixture.mjs';
import {transferWorld} from './transfer-world.fixture.mjs';
import {annalsChoices,annalsView,politicalSignal} from './political-annals.mjs';

const day=86400;
const world=(s=warWorld())=>register(s,{geopolitics:{version:1}});
const entries=s=>Object.values(s.geopolitics.annals);
const kinds=s=>entries(s).map(x=>x.kind);
const order=(s,id,kind)=>{
 const w=s.conquest.wars[crisis(s)];
 const targetId=Object.keys(w.orders).find(k=>{
  const t=s.targets[k];return t.context.actorId===id&&t.location===s.actors[id].location&&t.warfare.kind===kind;
 });
 return step(s,{actorId:id,intent:'attempt',targetId}).state;
};
function refuse(s,actorId,inputs){
 const q={...scope(s),actorId,intent:'enterprise',targetId:localDesk(s,actorId),inputs};
 const out=resolveCurrent(s,q,s.actors[actorId].controller);
 assert.equal(out.result.status,'rejected');assert.equal(out.state,s);
}
test('A declaration reaches the public registers by road. Reading it spends time and creates individual durable knowledge',()=>{
 const base=warWorld(),s=war(world(base));
 assert.deepEqual(annalsChoices(base,'a'),[]);
 assert.deepEqual(kinds(s),['war']);
 assert.deepEqual(annalsChoices(s,'a',true),[]);
 const [x]=annalsChoices(s,'a'),[entry]=entries(s);
 assert.ok(inspectLocalActions(s,'a',s.actors.a.controller).options.some(o=>o.inputs?.entry===x.entry));
 assert.equal(entry.copies.port,s.time+1200);
 assert.deepEqual(annalsView(s,'c'),[]);refuse(s,'c',x);
 assert.match(annalsView(s,'a')[0].value,/Available/);
 assert.equal(politicalSignal(s,'a','house').score,0);
 refuse(s,'a',{...x,org:'house'});refuse(s,'a',{...x,entry:'fact-house'});
 const r=perform(s,'a',x),n=r.state;
 assert.equal(n.time,s.time+120);assert.equal(r.result.roll,null);
 assert.equal(n.actors.a.knowledge.filter(k=>k===x.entry).length,1);
 assert.ok(!n.actors.d.knowledge.includes(x.entry));
 assert.match(JSON.stringify(gameplayActionWindows(r.result)),/House Lime declared war on Lake Crown/);
 assert.match(annalsView(n,'a')[0].value,/House Lime declared war on Lake Crown/);
 assert.doesNotMatch(annalsView(n,'a')[0].value,/pledge|company|treasury|supplies|troops|frontier/);
 assert.ok(politicalSignal(n,'a','house').score<0);
 assert.equal(politicalSignal(n,'a','crown').score,0);
 assert.equal(politicalSignal(n,'d','house').score,0);refuse(n,'a',x);
 n.time=entry.copies.port;
 assert.deepEqual(annalsChoices(n,'c'),[x]);
 const y=perform(n,'c',x).state;
 assert.ok(politicalSignal(y,'c','house').score<0);
 validate(JSON.parse(JSON.stringify(y)));
 const later=structuredClone(y);
 later.time+=366*day;
 assert.equal(politicalSignal(later,'a','house').score,0);
 assert.match(annalsView(later,'a')[0].value,/declared war/);
 for(const edit of [{kind:'truce'},{at:s.time+day},{copies:{port:s.time}},{from:'crown'}]){
  const bad=structuredClone(y);Object.assign(entries(bad)[0],edit);assert.throws(()=>validate(bad));
 }
});
test('No draft, vote or warning is published. Capture, concession and restoration remain distinct in the occupied district',()=>{
 let s=warning(company(world(),'b','town'));
 assert.deepEqual(kinds(s),[]);
 s.time=s.conquest.wars[crisis(s)].arrives+day;
 s=warOrder(s,'b','commit-company');s=warOrder(s,'b','declare-war');
 s=order(s,'b','march');s=order(s,'b','capture');
 assert.deepEqual(kinds(s),['war','occupation']);
 const [capture]=annalsChoices(s,'c');
 refuse(s,'a',capture);
 s=perform(s,'c',capture).state;
 assert.match(annalsView(s,'c')[0].value,/took control of Lake Court/);
 assert.ok(politicalSignal(s,'c','house').score<0);
 s.time+=day;
 s=warOrder(s,'b','secure-hold');s=warOrder(s,'c','concede-front');
 s=order(s,'b','withdraw');s=warOrder(s,'b','restore-control');
 assert.deepEqual(kinds(s),['war','occupation','concession','return']);
 assert.equal(entries(s).at(-1).location,'port');
 s=perform(s,'c',annalsChoices(s,'c')[0]).state;
 assert.match(annalsView(s,'c')[0].value,/regained control/);
 assert.equal(politicalSignal(s,'c','house').peace,1);
});
test('A sealed truce grants no public memory until accepted. Termination does not erase the original peace',()=>{
 let s=war(world());
 const first=perform(s,'b',{kind:'draft-accord',other:'crown',term:'truce'}),m=first.result.finance.mission;
 const decision=kind=>({kind:kind+'-accord',mission:m,round:1});
 s=first.state;s.time+=3600;
 s=perform(s,'b',decision('send')).state;
 assert.deepEqual(kinds(s),['war']);s.time+=4800;
 s=perform(s,'c',decision('accept')).state;
 assert.deepEqual(kinds(s),['war','truce']);
 s=perform(s,'c',annalsChoices(s,'c')[0]).state;
 assert.match(annalsView(s,'c')[0].value,/ratified a truce/);
 assert.ok(politicalSignal(s,'c','house').score>0);
 s=perform(s,'c',decision('end')).state;
 assert.deepEqual(kinds(s),['war','truce','termination']);
});
test('Independent readers can consult the latest public notice once, with priority for their existing goals',()=>{
 const s=war(world()),d=s.actors.d;
 d.controller='world';d.agency={personality:{ambition:0,compassion:0,diligence:35,caution:65,sociability:0},
  goals:[],relationships:{},memory:[],consents:[],shareable:[],carePolicy:'open',routine:{interval:3600,nextAt:s.time}};
 const [x]=annalsChoices(s,'d',true);assert.ok(x);
 d.agency.goals.push({done:false});assert.deepEqual(annalsChoices(s,'d',true),[]);d.agency.goals=[];
 const n=step(s,{actorId:'d',targetId:'d',intent:'npc-turn'}).state;
 assert.ok(n.actors.d.knowledge.includes(x.entry));
 assert.deepEqual(annalsChoices(n,'d',true),[]);
 assert.ok(!n.actors.a.knowledge.includes(x.entry));
});
test('Only a completed change of leadership is posted and the new officeholder’s identity stays private',()=>{
 const initial=transferWorld();
 initial.organisations.house.members.a={role:'heir',joinedAt:0,standing:0};
 initial.actors.a.knowledge.push('fact-house');
 initial.kinship.a={...initial.kinship.b,birthOrder:1,parents:['b']};
 installEstateSuccession(initial);let s=world(initial);
 function act(actorId,intent){
  const t=inspectCivicOrders(s,actorId,s.actors[actorId].controller).institutionalOptions.find(x=>x.intent===intent);
  return step(s,{actorId,intent,targetId:t.targetId}).state;
 }
 s=act('b','nominate-successor');assert.deepEqual(kinds(s),[]);
 s=act('a','accept-succession');assert.deepEqual(kinds(s),['succession']);
 s=perform(s,'b',annalsChoices(s,'b')[0]).state;
 assert.match(annalsView(s,'b')[0].value,/new head took office in House Lime/);
 assert.doesNotMatch(annalsView(s,'b')[0].value,/Traveller|Baron|income|nominee/);
});
test('A long civil interval posts only the net change to each local register at the end of the interval',()=>{
 const initial=warWorld();
 Object.assign(initial.civilianSettlements.town,{population:49,resident:49,productivity:100});
 initial.civilianSettlements.east.productivity=1;delete initial.goods.stocks.east.grain;
 const s=register(initial,{geopolitics:{version:1},settlementDevelopment:{version:1}});
 s.targets.seasons={location:'yard',progress:0,context:{actorId:'a',description:'Stay for the season',
  dc:1,cost:0,seconds:180*day,uses:1,requiresKnowledge:[],successFacts:[]}};
 const n=step(s,{actorId:'a',intent:'attempt',targetId:'seasons'}).state;
 assert.deepEqual(kinds(n),['growth','decline']);
 assert.equal(n.civilianSettlements.town.resident,50);
 assert.ok(n.civilianSettlements.east.displaced>0);
 assert.ok(entries(n).every(e=>e.at===n.time));
 assert.deepEqual(annalsView(n,'a').map(e=>e.label),['District growth']);
 assert.deepEqual(annalsView(n,'c').map(e=>e.label),['District decline']);
 const a=perform(n,'a',annalsChoices(n,'a')[0]).state;
 assert.match(annalsView(a,'a')[0].value,/West Ward changed from hamlet to village/);
 assert.doesNotMatch(annalsView(a,'a')[0].value,/East Ward|shortage|granary/);
 assert.equal(politicalSignal(a,'a','house').score,0);
});
test('A compact is announced once, aid only after payment. Neither the appeal nor its amount is posted',()=>{
 const draft=perform(world(),'b',{kind:'draft-accord',other:'crown',term:'protection'});
 const mission=draft.result.finance.mission;
 let s=draft.state;
 const act=(id,kind)=>perform(s,id,{kind,mission,round:1}).state;
 s.time+=3600;s=act('b','send-accord');s.time+=4800;
 s=act('c','accept-accord');assert.deepEqual(kinds(s),['protection']);
 assert.deepEqual(annalsChoices(s,'a'),[]);
 s.civilianSettlements.town.stability=30;
 s=act('b','invoke-protection');s.time+=1200;
 assert.deepEqual(kinds(s),['protection']);
 s=act('c','honour-protection');assert.deepEqual(kinds(s),['protection','aid']);
 s.time+=1200;
 s=perform(s,'a',annalsChoices(s,'a')[0]).state;
 assert.ok(politicalSignal(s,'a','crown').score>0);
 assert.equal(politicalSignal(s,'a','house').score,0);
 assert.match(annalsView(s,'a')[0].value,/Lake Crown gave defence aid to House Lime/);
 assert.doesNotMatch(annalsView(s,'a')[0].value,/copper|appeal|stability/);
 s=act('b','end-accord');assert.deepEqual(kinds(s),['protection','aid','release']);
});
test('A ratified transfer reaches the affected court and the former sovereign separately, by the actual routes',()=>{
 const first=perform(world(transferWorld()),'b',{kind:'request-transfer',province:'manor',to:'crown'});
 let s=first.state;
 const settlement=first.result.finance.settlement;
 for(const [i,id] of ['b','d','c'].entries()){
  const w=s.geopolitics.settlements[settlement];
  assert.deepEqual(kinds(s),[]);
  s.time=w.hearings.at(-1).arrives+(i?3600:day);
  s=perform(s,id,{kind:'seal-transfer',settlement,round:i+1}).state;
 }
 assert.deepEqual(kinds(s),['transfer']);
 const [entry]=entries(s),[x]=annalsChoices(s,'c');
 assert.equal(entry.location,'port');
 assert.deepEqual(entry.copies,{yard:s.time+1200,hall:s.time+2400});
 refuse(s,'b',x);refuse(s,'d',x);
 s.time=entry.copies.yard;s=perform(s,'a',x).state;refuse(s,'d',x);
 assert.match(annalsView(s,'a')[0].value,/Authority over Lime Manor passed from Hill Crown to Lake Crown/);
 assert.doesNotMatch(annalsView(s,'a')[0].value,/hearing|vote|pledge|dues|copper/);
 s.time=entry.copies.hall;
 assert.deepEqual(annalsChoices(s,'d'),[x]);
});
