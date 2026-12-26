import {test} from 'node:test';
import assert from 'node:assert/strict';
import {estateWorld,register,step,perform} from './estate-charters.fixture.mjs';
import {estateLedger} from './estate-charters.mjs';
import {estateGoals,estateChoices,estateView} from './estate-actions.mjs';
import {courtGoals} from './court-actions.mjs';
import {courtAt,tally} from './court-government.mjs';
import {validate} from './engine.mjs';
import {academyPolicies} from './starting-world-academy-prestige.mjs';
import {houseCounsel,unusedDistinction} from './house-counsel.mjs';

const day=86400,province='manor',ledger=s=>estateLedger(s,province);
const file={kind:'petition-estate',province},remit={kind:'remit-estate',province};
const activate=s=>{s.diplomacy={version:1,capitals:{crown:'court'},missions:{}};return s;};
const govt={courtGovernment:{version:1,seats:{court:{form:'crown'},manor:{form:'house',delegations:['yard']}}}};
function world(){
 const s=estateWorld();
 s.world.entities.yard.kind='academy';
 s.organisations.yard={...structuredClone(s.organisations.house),academy:structuredClone(academyPolicies.lythria),
  members:{a:{role:'member',standing:2,joinedAt:0},d:{role:'leader',standing:0,joinedAt:0}}};
 s.economy.balances.yard=10;s.goods.stocks.yard={};
 const x={sponsor:'house',issuer:'b',student:'a',academy:'yard',initial:2,award:4,minimumStanding:2,
  milestoneGain:5,opensAt:0,offerUntil:day,endsAt:3*day,purpose:'Fund independent study.',actions:{},receipts:{}};
 for(const kind of ['issue','accept','decline','retract','claim','withdraw']){
  const key=x.actions[kind]='award-'+kind;
  s.targets[key]={location:'yard',progress:0,context:{actorId:['issue','retract'].includes(kind)?'b':'a',
   description:kind+' grant',dc:1,cost:0,seconds:60,uses:1,requiresKnowledge:[],successFacts:[]}};
 }
 s.academySponsorships={grant:x};validate(s);
 return register(s,govt);
}
function funded(){
 const grant=(s,actorId,k)=>step(s,{actorId,targetId:'award-'+k,intent:'attempt'}).state;
 const n=grant(grant(world(),'b','issue'),'a','accept');
 assert.equal(houseCounsel(activate(structuredClone(n)),'b','house').champion,false);
 n.organisations.yard.members.a.standing+=5;
 const s=activate(grant(n,'a','claim'));s.time+=10*day;return s;
}
function npc(s,id,values={}){
 const a=s.actors[id];a.controller='world';
 a.agency={personality:{ambition:60,diligence:70,caution:65,compassion:70,sociability:50,...values},
  goals:[],relationships:{},memory:[],consents:[],shareable:[],carePolicy:'open',routine:{interval:3600,nextAt:s.time}};
}
test('a house can present a verified award once, without granting itself a term or exposing the student',()=>{
 const s=funded();
 assert.equal(houseCounsel(s,'b','house').champion,true);
 assert.equal(houseCounsel(s,'c','house').champion,false);
 assert.equal(houseCounsel(s,'a','crown').champion,false);
 const auto=structuredClone(s);npc(auto,'b');assert.deepEqual(estateGoals(auto,'b'),[file]);
 const {state:n,result:r}=perform(s,'b',file);
 assert.equal(r.finance.grounds,'distinction');assert.equal(ledger(n).due,1);
 assert.equal(estateView(n,'c')[0].account.relief.reason,'distinction');
 assert.equal(estateView(n,'a')[0].account,undefined);
 assert.equal(unusedDistinction(n,'b','house'),undefined);
 assert.deepEqual(estateChoices(n,'c'),[remit,{kind:'decline-estate',province}]);
 const v=structuredClone(n);npc(v,'b');npc(v,'c');
 assert.deepEqual(estateGoals(v,'b'),[]);assert.deepEqual(estateGoals(v,'c'),[remit]);
 v.actors.c.agency.personality.compassion=1;
 assert.deepEqual(estateGoals(v,'c'),[{kind:'decline-estate',province}]);
 const m=perform(n,'c',remit).state;
 assert.equal(ledger(m).settled,1);assert.deepEqual(m.economy.balances,s.economy.balances);
 m.time+=90*day;assert.equal(estateChoices(m,'b').some(x=>x.kind===file.kind),false);
 const forged=structuredClone(n);ledger(forged).grant.petition.distinction++;
 assert.throws(()=>validate(forged),/invalid estate distinction/);
});
test('filing uses the distinction even on refusal or expiry and cannot move to a later term',()=>{
 const n=perform(funded(),'b',file).state;
 const declined=perform(n,'c',{kind:'decline-estate',province}).state;
 assert.equal(ledger(declined).due,1);assert.equal(unusedDistinction(declined,'b','house'),undefined);
 const paid=perform(n,'b',{kind:'pay-estate',province}).state;
 assert.equal(estateChoices(paid,'c').some(x=>x.kind===remit.kind),false);
 paid.time+=90*day;assert.equal(ledger(paid).due,1);assert.equal(estateChoices(paid,'c').some(x=>x.kind===remit.kind),false);
 n.time+=14*day;assert.deepEqual(estateChoices(n,'c'),[]);assert.equal(unusedDistinction(n,'b','house'),undefined);
});
test('a known honour, a verified award and a living recognised patron count once each',()=>{
 const s=funded(),a=s.actors.b,view=()=>houseCounsel(s,'b','house');
 s.politics={recognitions:{known:{applicant:'house',issuer:'crown',status:'granted',fact:'citation'}}};
 s.world.facts.citation={kind:'fact',entityId:'house'};
 s.patronages={c:{organisation:'house',status:'offered',fact:'fact-house'}};
 assert.deepEqual(view(),{champion:true,recognition:false,patron:false,standing:4});
 s.politics.prestigeEditions={edition:{issuer:'crown',fact:'edition',entries:[
  {institution:'house',awards:[{recognition:'known'}]}]}};
 s.world.facts.edition={kind:'fact',entityId:'crown'};a.knowledge.push('edition');
 assert.equal(view().standing,8);
 s.patronages.c.status='recognised';a.knowledge.push('citation');
 assert.equal(view().standing,12);
 s.actors.c.living.health.hp=0;s.politics.recognitions.known.status='revoked';
 assert.equal(view().standing,4);
 const receipt=s.academySponsorships.grant.receipts.claim;
 s.history[receipt].result.sponsorship.amount=0;
 assert.equal(view().standing,0);
 delete s.diplomacy;assert.equal(view().standing,0);
});
test('an academy envoy favours a public register in a close hearing but still has one voice',()=>{
 const p=perform(world(),'a',{kind:'file-petition',subject:'records',province}).state;
 const docket=s=>s.courtGovernment.seats.manor.docket['records@yard'];
 const topic={province,subject:'records',ref:docket(p).ref};
 const s=perform(p,'b',{kind:'hear-petition',...topic}).state;
 const n=structuredClone(s);npc(n,'d',{diligence:45,sociability:50,caution:65});
 const hearing=()=>courtGoals(n,'d').find(x=>x.ref===topic.ref);
 assert.equal(hearing().kind,'oppose-petition');
 activate(n);assert.equal(hearing().kind,'support-petition');
 assert.equal(docket(n).voices.length,0);
 const voted=perform(activate(s),'d',hearing()).state;
 assert.equal(tally(voted,courtAt(voted,'b'),docket(voted)).yes,1);
 assert.equal(docket(voted).voices.length,1);
});
