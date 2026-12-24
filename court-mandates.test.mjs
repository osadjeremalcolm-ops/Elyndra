import test from 'node:test';
import assert from 'node:assert/strict';
import {estateWorld,register,perform,scope,step} from './estate-charters.fixture.mjs';
import {resolveCurrent,validate} from './engine.mjs';
import {localDesk} from './family-support.mjs';
import {validMandate,prepareMandate,applyMandate,mandateChoices,mandateBoundary,commissioned,mandateView,validateMandate} from './court-mandates.mjs';

const day=86400,province='manor';
const offer={kind:'offer-mandate',province,recipient:'d'},accept={kind:'accept-mandate',province},
 decline={kind:'decline-mandate',province},recall={kind:'recall-mandate',province},resign={kind:'resign-mandate',province};
const options=(s,id,auto=false)=>mandateChoices(s,id,province,auto);
const question=(s,actorId,inputs)=>({...scope(s),actorId,inputs,targetId:localDesk(s,actorId),intent:'enterprise'});
const seat=s=>s.courtGovernment.seats.manor;
const law={courtGovernment:{version:1,seats:{manor:{form:'house'},court:{form:'crown'}}}};
function court(){
 const s=estateWorld();
 s.organisations.house.members.d={role:'member',joinedAt:0,standing:0};
 for(const id of ['b','d']){
  const person='public-'+id,name=id==='d'?'Candle':'The Baron';
  s.world.entities[person]={kind:'person',name,summary:name,revision:0,links:[{kind:'actor',id}]};
  s.world.facts['fact-'+person]={kind:'fact',text:name,discovery:'narrative',entityId:person,revision:0};
  s.actors[id].knowledge.push('fact-public-b','fact-public-d');
 }
 validate(s);
 return register(s,law);
}
function blocked(s,id,x){
 const q=question(s,id,x);
 const r=resolveCurrent(s,q,s.actors[id].controller);
 assert.equal(r.result.status,'rejected');assert.equal(r.state,s);
}
function assign(s,id){
 const a=s.actors[id];a.controller='world';
 a.agency={personality:{ambition:60,diligence:70,caution:40,compassion:70,sociability:60},
   goals:[],relationships:{},memory:[],consents:[],shareable:[],carePolicy:'open',routine:{interval:3600,nextAt:s.time}};
}
test('a private offer needs a distinct willing delegate and conveys no rank, purse or appointments',()=>{
 const s=court();
 assert.deepEqual(options(s,'b'),[offer]);
 blocked(s,'b',accept);blocked(s,'d',offer);
 const {state:n,result}=perform(s,'b',offer);
 assert.match(result.finance.name,/Candle/);assert.doesNotMatch(result.finance.name,/Carter/);
 assert.equal(n.time,s.time+300);assert.equal(commissioned(n,'d',province),false);
 assert.deepEqual(options(n,'d'),[accept,decline]);assert.deepEqual(options(n,'b'),[recall]);
 assert.equal(mandateView(n,'a',province),undefined);
 assert.equal(mandateView(n,'c',province),undefined);
 assert.deepEqual(mandateView(n,'d',province),{status:'offered',until:n.time+3*day,own:true});
 blocked(n,'a',accept);blocked(n,'b',accept);blocked(n,'d',recall);
 const a=perform(n,'d',accept).state;
 assert.equal(commissioned(a,'d',province),true);assert.equal(commissioned(a,'b',province),false);
 assert.deepEqual(mandateView(a,'a',province),{status:'accepted',until:a.time+30*day});
 assert.equal(mandateView(a,'c',province),undefined);
 assert.deepEqual(a.organisations,s.organisations);assert.deepEqual(a.economy.balances,s.economy.balances);
 assert.deepEqual(options(a,'d'),[resign]);assert.deepEqual(options(a,'b'),[recall]);
 blocked(a,'d',accept);blocked(a,'d',offer);blocked(a,'d',recall);
 assert.equal(a.rng,s.rng);
});
test('withdrawal, refusal, resignation and recall each shut the mandate without automatic renewal',()=>{
 const n=perform(court(),'b',offer).state;
 const a=perform(n,'d',accept).state;
 for(const [base,id,action] of [[n,'d',decline],[n,'b',recall],[a,'d',resign],[a,'b',recall]]){
  const end=perform(base,id,action).state;
  assert.equal(commissioned(end,'d',province),false);assert.equal(mandateView(end,'b',province),undefined);
  blocked(end,'d',accept);blocked(end,'b',offer);
  end.time+=3*day;assert.deepEqual(options(end,'b'),[offer]);
 }
});
test('expiry and changed authority invalidate stale decisions and preserve personal autonomy',()=>{
 const n=perform(court(),'b',offer).state;
 const q=question(n,'d',accept),p=prepareMandate(n,q);
 assert.equal(mandateBoundary(n,'d',province),n.time+3*day);
 assert.equal(mandateBoundary(n,'a',province),Infinity);
 const a=perform(n,'d',accept).state;
 assert.equal(mandateBoundary(a,'b',province),a.time+30*day);
 a.time+=30*day;assert.equal(commissioned(a,'d',province),false);
 n.time+=3*day-300;blocked(n,'d',accept);
 n.time+=300;assert.deepEqual(options(n,'b'),[offer]);
 const fresh=perform(n,'b',offer).state;
 assert.throws(()=>applyMandate(fresh,q,p),/stale/);
 for(const change of [x=>x.actors.d.location='port',x=>x.actors.d.living.health.hp=0,
   x=>x.organisations.house.members.b.role='member',x=>x.organisations.house.members.d.role='leader',
   x=>delete x.organisations.house.members.d,x=>x.militaryFronts={f:{location:'yard',owner:'foreign'}},
   x=>x.organisations.crown.members.d={role:'member',joinedAt:0,standing:0}]){
  const bad=structuredClone(fresh);change(bad);
  assert.ok(prepareMandate(bad,question(bad,'d',accept)).reason);
  const seated=perform(fresh,'d',accept).state;change(seated);
  assert.equal(commissioned(seated,'d',province),false);
 }
});
test('a seat, recorded acquaintance, adulthood and a real unprivileged membership are required',()=>{
 for(const change of [x=>x.actors.b.knowledge=[],x=>x.actors.d.knowledge=[],x=>x.actors.b.location='port',
   x=>x.actors.d.location='port',x=>x.lifecycles.d.ageSeconds=12*365*day,
   x=>delete x.organisations.house.members.d,x=>x.organisations.house.roles.member.permissions=['treasury']]){
  const s=court();change(s);
  assert.deepEqual(options(s,'b'),[]);
  assert.ok(prepareMandate(s,question(s,'b',offer)).reason);
 }
 for(const x of [{...offer,recipient:'b'},{...offer,recipient:'a'},{...offer,province:'court'}])blocked(court(),'b',x);
 for(const x of [{...accept,recipient:'d'},{...offer,by:'b'},{...offer,recipient:'constructor'},{...offer,province:'__proto__'}])
  assert.equal(validMandate({intent:'enterprise',inputs:x}),false);
});
test('NPCs use a real arrived matter to appoint and decide independently without leaking undisclosed names',()=>{
 const s=court();assign(s,'b');assign(s,'d');
 for(const id of ['b','d'])s.actors[id].knowledge=[];
 const b=s.actors.b.agency,d=s.actors.d.agency;
 b.relationships.d={trust:40,respect:60,resentment:0};d.relationships.b={trust:40,respect:60,resentment:0};
 assert.deepEqual(options(s,'b',true),[]);
 const r={by:'a',opened:s.time,arrives:s.time+60,expires:s.time+day};
 seat(s).docket={records:r};assert.deepEqual(options(s,'b',true),[]);s.time+=60;
 assert.deepEqual(options(s,'b',true),[offer]);r.by='d';assert.deepEqual(options(s,'b',true),[]);r.by='a';
 const q=question(s,'b',offer),p=prepareMandate(s,q);
 assert.doesNotMatch(p.summary,/Candle|Carter/);
 s.time+=300;s.revision++;applyMandate(s,q,p);validateMandate(s,province);
 assert.deepEqual(options(s,'d',true),[accept]);d.personality.caution=99;d.personality.ambition=0;
 assert.deepEqual(options(s,'d',true),[decline]);d.personality.caution=0;
 const response=question(s,'d',accept),a=prepareMandate(s,response);
 s.time+=300;s.revision++;applyMandate(s,response,a);
 d.relationships.b.resentment=150;assert.deepEqual(options(s,'d',true),[resign]);
 b.relationships.d.resentment=150;assert.deepEqual(options(s,'b',true),[recall]);
});
test('invalid mandate participants, dates, fields and future revisions are rejected',()=>{
 const n=perform(court(),'b',offer).state;
 for(const patch of [{by:'d'},{recipient:'unknown'},{accepted:n.time},{offered:n.time+1},{closed:n.time},
  {revision:n.revision+1},{permissions:['treasury']},{accepted:n.time+3*day}]){
  const x=structuredClone(n);Object.assign(seat(x).mandate,patch);
  assert.throws(()=>validateMandate(x,province));
 }
});
test('a world-controlled candidate can accept or refuse the same invitation on a real NPC turn',()=>{
 const s=court();assign(s,'d');validate(s);
 const n=perform(s,'b',offer).state;
 const act=x=>step(x,{actorId:'d',targetId:'d',intent:'npc-turn'}).state;
 const accepted=act(n);
 assert.equal(commissioned(accepted,'d',province),true);
 const hesitant=structuredClone(n);
 Object.assign(hesitant.actors.d.agency.personality,{diligence:20,ambition:20,caution:90});
 const declined=act(hesitant);
 assert.equal(seat(declined).mandate.closed,declined.time);assert.equal(commissioned(declined,'d',province),false);
 assert.equal(seat(n).mandate.closed,undefined);assert.equal(seat(n).mandate.accepted,undefined);
});
