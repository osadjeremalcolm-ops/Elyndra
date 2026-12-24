import test from 'node:test';
import assert from 'node:assert/strict';
import {courtView} from './court-actions.mjs';
import {estateWorld,register,perform,step,scope} from './estate-charters.fixture.mjs';
import {ensurePurse,localDesk} from './family-support.mjs';
import {validate,resolveCurrent,inspectLocalActions} from './engine.mjs';
import {recordsGround,prepareRecords,applyRecords,validConsult,prepareConsult,applyConsult,consultChoices,recordsView,validateRecords} from './court-records.mjs';

const day=86400,k='manor',inputs={kind:'consult-register',province:k};
const courtWorld=()=>register(estateWorld(),{courtGovernment:{version:1,seats:{manor:{form:'house'},court:{form:'crown'}}}});
function issue(s=courtWorld(),location='yard',back=0){
 const quote=prepareRecords(s,'b',k,location,back);
 assert.ok(quote);
 const result=applyRecords(s,'b',k,location,quote);
 assert.equal(result.expires,s.time+14*day);validateRecords(s,k);
 return s;
}
const request=(s,a='a')=>({...scope(s),actorId:a,targetId:localDesk(s,a),intent:'enterprise',inputs});
function denied(s,id='a',x=inputs){
 const out=resolveCurrent(s,{...request(s,id),inputs:x},s.actors[id].controller);
 assert.equal(out.result.status,'rejected');assert.equal(out.state,s);
}
test('only an appointing officer can issue at a usable seat for a local request',()=>{
 const s=courtWorld();
 assert.ok(recordsGround(s,k,'yard'));assert.equal(recordsGround(s,k,'port'),undefined);
 assert.equal(prepareRecords(s,'a',k,'yard'),undefined);assert.equal(prepareRecords(s,'c',k,'yard'),undefined);
 assert.equal(prepareRecords(s,'b','court','port'),undefined);
 const quote=prepareRecords(s,'b',k,'yard');
 s.actors.b.location='port';
 assert.throws(()=>applyRecords(s,'b',k,'yard',quote),/stale/);
 s.actors.b.location='yard';s.militaryFronts={war:{location:'yard',owner:'invader'}};
 assert.equal(recordsGround(s,k,'yard'),undefined);assert.throws(()=>applyRecords(s,'b',k,'yard',quote),/stale/);
 delete s.militaryFronts;issue(s);
 assert.equal(recordsGround(s,k,'yard'),undefined);
 assert.throws(()=>applyRecords(s,'b',k,'yard',quote),/stale/);
});
test('a five-minute local reading gives only that reader a civil directory and preserves every restriction',()=>{
 const s=issue();
 assert.deepEqual(consultChoices(s,'a',k),[inputs]);assert.deepEqual(consultChoices(s,'a',k,true),[]);
 assert.deepEqual(recordsView(s,'d',k),{open:true,expires:s.time+14*day});
 assert.equal(recordsView(s,'c',k),undefined);denied(s,'c');
 assert.ok(inspectLocalActions(s,'a',s.actors.a.controller).options.some(o=>o.inputs?.kind===inputs.kind));
 const {state:n,result}=perform(s,'a',inputs);
 assert.equal(n.time-s.time,300);assert.equal(n.rng,s.rng);assert.equal(result.roll,null);
 assert.deepEqual(n.actors.a.knowledge,s.actors.a.knowledge);
 assert.deepEqual(n.economy.balances,s.economy.balances);assert.deepEqual(n.organisations,s.organisations);
 const copy=result.finance.guide;
 assert.deepEqual(copy,{place:'Lime Manor',seat:'Lime Manor',government:'House Lime',sovereign:'Lake Crown',
  office:'Baron',neighbours:[{place:'Lake Court',government:'Lake Crown'}]});
 assert.deepEqual(recordsView(n,'a',k).guide,copy);assert.ok(!recordsView(n,'d',k).guide);
 assert.deepEqual(consultChoices(n,'a',k),[]);denied(n);
 assert.equal(recordsView(s,'a',k).guide,undefined);
 const publicCopy=recordsView(n,'a',k);publicCopy.guide.office='Changed';
 assert.equal(recordsView(n,'a',k).guide.office,'Baron');
 n.time=s.time+14*day;
 assert.equal(recordsView(n,'a',k).open,false);assert.deepEqual(recordsView(n,'a',k).guide,copy);
 assert.equal(recordsView(n,'d',k),undefined);assert.equal(recordsGround(n,k,'yard'),undefined);denied(n,'d');
 n.time=s.time+30*day;issue(n);
 assert.deepEqual(consultChoices(n,'a',k),[inputs]);
 const z=perform(n,'a',inputs).state;
 assert.equal(recordsView(z,'a',k).readAt,z.time);validate(z);
});
test('private, gated, foreign-occupied or inward-only links cannot disclose a neighbouring seat',()=>{
 for(const change of [s=>s.targets.road.secret=true,s=>s.targets.road.travel.knowledge='fact-house',
  s=>s.targets.road.travel.concealed=true,s=>s.targets.road.affiliation={org:'house'},s=>delete s.targets.road,
  s=>s.militaryFronts={front:{location:'port',owner:'foreign'}}]){
  const s=issue();change(s);
  // A route modifier is intentionally hypothetical. Resolve the directory
  // directly so unrelated validator rules cannot manufacture a rejection.
  const q=request(s),plan=prepareConsult(s,q);
  assert.ok(!plan.reason);
  s.time+=300;
  const result=applyConsult(s,q,plan);
  assert.deepEqual(result.guide.neighbours,[]);
  assert.doesNotMatch(JSON.stringify(result.guide),/The charter of House Lime|Lake Court|fact-house|foreign/);
 }
});
test('readers cannot forge a directory, use another desk, or cross the closing time',()=>{
 const s=issue();
 for(const fields of [{province:'__proto__'},{reader:'b'},{guide:{}},{province:'court'},{province:null}]){
  const x={...inputs,...fields};
  if(fields.province!=='court')assert.ok(!validConsult({...request(s),inputs:x}));
  denied(s,'a',x);
 }
 assert.ok(prepareConsult(s,{...request(s),targetId:localDesk(s,'c')}).reason);
 const base=s.time;
 s.time=base+14*day-300;
 assert.deepEqual(consultChoices(s,'a',k),[]);denied(s);
 s.time=base+14*day-301;
 assert.deepEqual(consultChoices(s,'a',k),[inputs]);perform(s,'a',inputs);
});
test('the guide follows the petition locality and real roads rather than revealing an entire kingdom',()=>{
 const s=courtWorld();
 s.world.entities.hamlet={kind:'village',name:'Low Ford',summary:'A hamlet',links:[],revision:0};
 s.politicalGeography.provinces[k].locations.push('hamlet');
 s.actors.d.location='hamlet';
 ensurePurse(s,'hamlet');issue(s,'hamlet',1200);
 assert.equal(recordsView(s,'d',k),undefined);assert.deepEqual(consultChoices(s,'d',k),[]);
 const atSeat=recordsView(s,'a',k);
 s.time+=1200;
 assert.equal(recordsView(s,'d',k).expires,atSeat.expires+1200);
 assert.deepEqual(consultChoices(s,'d',k),[inputs]);
 const q=request(s,'d'),plan=prepareConsult(s,q);s.time+=300;
 const result=applyConsult(s,q,plan);
 assert.equal(result.guide.seat,'Lime Manor');assert.deepEqual(result.guide.neighbours,[]);
 assert.deepEqual(consultChoices(s,'a',k),[inputs]);
});
test('an interested independent NPC consults once and never obtains the private charter fact',()=>{
 const s=issue(),d=s.actors.d;d.controller='world';
 d.agency={personality:{diligence:70,sociability:30,ambition:50,caution:45,compassion:60},
  goals:[],relationships:{},memory:[],consents:[],shareable:[],carePolicy:'open',routine:{interval:3600,nextAt:s.time}};
 assert.deepEqual(consultChoices(s,'d',k,true),[]);
 d.agency.personality.sociability=70;validate(s);
 assert.deepEqual(consultChoices(s,'d',k,true),[inputs]);
 const n=step(s,{actorId:'d',targetId:'d',intent:'npc-turn'}).state;
 assert.equal(recordsView(n,'d',k).guide.office,'Baron');
 assert.deepEqual(consultChoices(n,'d',k,true),[]);
 assert.deepEqual(n.actors.d.knowledge,d.knowledge);
 n.time+=30*day;issue(n);
 assert.deepEqual(consultChoices(n,'d',k,true),[]);
 assert.deepEqual(consultChoices(n,'d',k),[inputs]);
});
test('register validation rejects foreign counters, malformed clocks and invented readership',()=>{
 const s=issue();
 for(const patch of [{location:'port'},{opened:s.time+1},{readers:{nobody:'absent'}},{readers:{a:'unknown'}},{facts:['fact-house']}]){
  const n=structuredClone(s);Object.assign(n.courtGovernment.seats.manor.records,patch);
  assert.throws(()=>validate(n),/register/);
 }
 const m=perform(s,'a',inputs).state;
 const {readers}=m.courtGovernment.seats.manor.records;
 readers.d=readers.a;assert.throws(()=>validate(m),/reader/);
});

test('an outlying register, its answer and the private extract follow actual courier and reader decisions',()=>{
 let s=courtWorld();
 s.world.entities.hamlet={kind:'village',name:'Low Ford',summary:'A hamlet',links:[],revision:0};
 s.politicalGeography.provinces[k].locations.push('hamlet');
 s.actors.d.location='hamlet';ensurePurse(s,'hamlet');
 const path=(location,to,seconds)=>({location,travel:{to,seconds,cost:0,requires:['walk']},progress:0});
 s.targets.outward=path('hamlet','yard',600);s.targets.returning=path('yard','hamlet',1200);
 validate(s);
 const petition={kind:'file-petition',province:k,subject:'records'};
 const filed=perform(s,'d',petition);s=filed.state;
 const ref=filed.result.finance.ref;
 assert.equal(filed.result.finance.arrives,s.time+600);
 assert.equal(courtView(s,'b').petitions.length,0);
 s.time+=600;
 s=perform(s,'b',{...petition,kind:'hear-petition',ref}).state;
 s.time+=3600;
 s=perform(s,'b',{...petition,kind:'grant-petition',ref}).state;
 assert.ok(courtView(s,'a').records.open);assert.equal(courtView(s,'d').records,undefined);
 assert.equal(courtView(s,'d').petitions[0].status,'awaiting reply');
 s.time+=1199;denied(s,'d');s.time++;
 assert.equal(courtView(s,'d').petitions[0].status,'granted');
 const n=perform(s,'d',inputs).state;
 const mine=courtView(n,'d').records;
 assert.equal(mine.guide.seat,'Lime Manor');assert.deepEqual(mine.guide.neighbours,[]);
 for(const other of ['a','b']){
  assert.equal(courtView(n,other).records.guide,undefined);
  assert.doesNotMatch(JSON.stringify(courtView(n,other)),/readers|readAt|guide|fealty-/);
 }
 assert.equal(courtView(n,'c').records,undefined);
});
