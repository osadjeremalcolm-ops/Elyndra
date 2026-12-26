import test from 'node:test';
import assert from 'node:assert/strict';
import {dynasticHistory,dynasticIndex} from './dynastic-history.mjs';
import {estateWorld,grantInputs,register,step} from './estate-charters.fixture.mjs';
import {inspectCivicOrders} from './engine.mjs';

function house(){
 const s=estateWorld(false);
 s.families.house.succession.vacancy='seniority';
 for(const [order,id] of ['a','d'].entries()){
  s.organisations.house.members[id]={role:'heir',joinedAt:0,standing:0};
  s.actors[id].knowledge.push('fact-house');
  s.kinship[id]={...s.kinship.b,birthOrder:order+1,parents:['b']};
 }
 s.targets.accident={location:'yard',progress:0,physical:{onSuccess:{damage:100,fatal:true},onFailure:{damage:100,fatal:true}}};
 return register(s,grantInputs);
}
function act(s,actorId,intent,incoming){
 const orders=inspectCivicOrders(s,actorId,s.actors[actorId].controller).institutionalOptions;
 const o=orders.find(t=>t.organisation==='house'&&t.intent===intent&&t.incoming===incoming);
 assert.ok(o,intent);
 return step(s,{actorId,intent,targetId:o.targetId}).state;
}
const read=s=>dynasticHistory(s,'house');

test('A nomination changes neither the ruler nor the historical line. Acceptance alone changes both.',()=>{
 let s=house();
 const before=structuredClone(s),idx=dynasticIndex(s),h=dynasticHistory(s,'house',idx),court=dynasticHistory(s,'crown',idx);
 assert.deepEqual(h.heads,['b']);assert.deepEqual(h.candidates,['a','d']);
 assert.equal(h.houses[0].kin.find(x=>x.id==='d').standing,'noble');
 assert.equal(h.offices[0].title,'Baron');
 assert.deepEqual(h.seats.map(t=>t.province),['manor']);
 assert.deepEqual(court.seats.map(t=>t.province),['manor','court']);
 assert.equal(court.houses.length,0);assert.deepEqual(court.heads,['c']);
 assert.equal(dynasticHistory(s,'missing',idx),undefined);
 h.houses[0].succession.legitimacy.push('other');h.houses[0].kin[0].parents.push('other');
 assert.deepEqual(s,before);
 s=act(s,'b','nominate-successor','a');
 assert.equal(read(s).nomination.incoming,'a');assert.deepEqual(read(s).heads,['b']);
 s=act(s,'a','reject-succession');
 assert.equal(read(s).nomination,undefined);assert.deepEqual(read(s).transitions,[]);
 s=act(s,'b','nominate-successor','d');
 s=act(s,'d','accept-succession');
 const after=read(JSON.parse(JSON.stringify(s)));
 assert.deepEqual(after.heads,['d']);assert.equal(after.transitions.length,1);
 const [change]=after.transitions;
 assert.equal(change.cause,'nomination');assert.equal(change.successor,'d');assert.equal(change.revision,s.revision);
 assert.equal(change.predecessor,'b');assert.equal(change.role,'leader');assert.equal(change.at,s.time);
 assert.deepEqual(after.reigns[1],{holder:'d',role:'leader',current:true,accession:{revision:s.revision,at:s.time}});
 assert.equal(after.nomination,undefined);assert.deepEqual(after.houses,read(before).houses);
});

test('A real vacancy can be disputed, refused and filled without silently promoting anyone',()=>{
 const initial=house();
 let s=step(initial,{actorId:'b',targetId:'accident',intent:'practice'}).state;
 const first=read(s);
 assert.deepEqual(first.heads,[]);
 assert.equal(first.vacancies[0].firstByLaw,'a');
 assert.equal(first.vacancies[0].since.at,s.time);
 const tie=structuredClone(s);tie.kinship.d.birthOrder=1;
 assert.ok(read(tie).vacancies[0].disputed);assert.equal(read(tie).vacancies[0].firstByLaw,undefined);
 s=act(s,'a','reject-succession');
 const [vacancy]=read(s).vacancies;
 assert.deepEqual(vacancy.declined,['a']);assert.equal(vacancy.firstByLaw,'d');
 s=act(s,'d','accept-succession');
 const outcome=read(s);
 assert.deepEqual(outcome.vacancies,[]);assert.deepEqual(outcome.heads,['d']);
 assert.equal(outcome.transitions[0].predecessor,'b');assert.equal(outcome.transitions[0].cause,'vacancy');
 assert.equal(outcome.houses[0].kin.find(k=>k.id==='b').death.revision,first.vacancies[0].since.revision);
});

test('A known parent, a noble title, a political marriage and a hereditary office are independently recorded',()=>{
 const s=house();
 s.kinship.d.titles={house:'relinquished'};
 s.lifecycles.a.ageSeconds=5*31536000;
 const view=read(s);
 assert.equal(view.houses[0].kin.find(k=>k.id==='d').standing,'relinquished');
 assert.deepEqual(view.houses[0].kin.find(k=>k.id==='a').parents,['b']);
 assert.deepEqual(view.candidates,[]);assert.deepEqual(view.marriageTreaties,[]);
 const treaty={from:'house',to:'crown',kind:'alliance',status:'offered',proposedBy:'b',dynasticPartner:'c',
  revision:1,changed:1,household:'river'};
 s.politics={nominations:{},treaties:{wedding:treaty,merchant:{from:'house',to:'crown',kind:'trade',status:'active'}}};
 assert.deepEqual(read(s).marriageTreaties,[{id:'wedding',...treaty}]);
 s.politics.treaties.wedding.status='rejected';
 assert.equal(dynasticHistory(s,'crown').marriageTreaties[0].status,'rejected');
 assert.deepEqual(read(s).heads,['b']);
});

test('Old handovers keep unknown dates and holders unknown. Only a matching public annal dates an old accession.',()=>{
 const s=house();
 const change=(revision,y)=>({result:{status:'committed',success:true,revision,political:{
  kind:'accept-succession',org:'house',successor:'d',...y}}});
 s.history={later:change(7,{predecessor:'d',successor:'b',at:900,role:'leader'}),
  first:change(2),second:change(4,{successor:'a'}),failed:{result:{...change(5).result,success:false}}};
 s.geopolitics={annals:{foreign:{from:'crown',kind:'succession',at:80,revision:2},notice:{from:'house',kind:'succession',at:130,revision:4}}};
 const {transitions:t,offices}=read(s);
 assert.deepEqual(t.map(x=>x.revision),[2,4,7]);
 assert.ok(!('at' in t[0])&&!('predecessor' in t[0]));
 assert.equal(t[1].at,130);assert.equal(t[1].annal,'notice');
 assert.deepEqual(offices[0].accession,{revision:7,at:900});
});

test('All eight personal paths can be recorded in the same office without altering title or succession',()=>{
 const s=house(),paths=['martial','soul','arcane','runic','dimensional','transmutation','covenant','mysticism'];
 for(const path of paths)s[path==='soul'?'souls':path]={b:{circle:2,order:2,proofs:['first','second']}};
 const h=read(s);
 assert.deepEqual(new Set(h.offices[0].attainments.map(x=>x.path)),new Set(paths));
 assert.deepEqual(h.heads,['b']);assert.deepEqual(h.candidates,['a','d']);assert.deepEqual(h.transitions,[]);
});

test('The time between a death and the next acceptance belongs to neither ruler',()=>{
 const s=house();
 const entry=(revision,at,predecessor,successor,vacancy=false)=>({result:{status:'committed',success:true,revision,
  political:{kind:'accept-succession',org:'house',role:'leader',successor,predecessor,at,...(vacancy?{vacancy}:{})}}});
 s.history={one:entry(3,140,'a','d'),two:entry(7,400,'d','b',true)};
 s.lifecycles.d.death={revision:5,time:310};
 assert.deepEqual(read(s).reigns,[
  {holder:'a',role:'leader',end:{revision:3,at:140,reason:'handover'}},
  {holder:'d',role:'leader',accession:{revision:3,at:140},end:{revision:5,at:310,reason:'death'},seconds:170},
  {holder:'b',role:'leader',accession:{revision:7,at:400},current:true}
 ]);
});
