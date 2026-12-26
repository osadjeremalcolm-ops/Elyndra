import test from 'node:test';
import assert from 'node:assert/strict';
import {homelandFact,validateHomelands} from './homeland-registry.mjs';
import {homelandBelonging,settleBelonging,validateBelonging,belongsTo,canRepresent} from './homeland-belonging.mjs';
import {civicHomes,settleHome,validateHomes} from './civilisation-homes.mjs';

const key='reed-lanterns',site='harbour';
function district(){
 const seat=(role,anchor)=>({role,institution:'Boatwrights',custom:'Lift the last lamp aboard.',
  tension:'Who keeps the winter passage open?',anchor});
 const actor=(name,race)=>({location:site,knowledge:[homelandFact(site,key)],
  living:{name,race,origin:'mortal',health:{hp:100,stamina:100,injuries:[]}}});
 const s={time:50,revision:4,actors:{a:actor('Wayfarer','human'),b:actor('Sponsor','elf'),c:actor('Apprentice','elf')},
  culturalHomelands:{[key]:{name:'Reed Lanterns',peoples:['elf'],seats:{
   harbour:seat('heartland',site),inlet:seat('diaspora','inlet'),ruin:seat('lost-seat','ruin')}}},
  world:{facts:{},entities:{harbour:{name:'Lamp Port',kind:'port',links:[]},inlet:{name:'Inlet',kind:'village',links:[]},
   ruin:{name:'Old quay',kind:'city',links:[]},guild:{name:'Shipwrights',kind:'guild',links:[{kind:'entity',id:site}]}}},
  targets:{},geopolitics:{annals:{}},organisations:{guild:{members:{}}}};
 for(const [id,t] of Object.entries(s.culturalHomelands[key].seats)){
  s.world.facts[homelandFact(id,key)]={text:'Reed Lanterns · '+t.institution+' · '+t.custom,entityId:id,
   kind:'fact',discovery:'narrative',revision:1};
 }
 validateHomelands(s);
 return s;
}
const find=(s,id,kind)=>homelandBelonging(s,id).options.find(o=>o.kind==='belong-'+kind);
function act(s,list,id,kind){
 const home=kind.startsWith('hearth-');
 const o=home?civicHomes(s,id).options.find(o=>o.kind===kind):find(s,id,kind);
 assert.ok(o,kind+' for '+id);
 s.time+=o.seconds;
 s.actors[id].living.health.stamina-=o.stamina;
 const targetId='attempt-'+(++s.revision);
 s.targets[targetId]={location:s.actors[id].location};
 const {subject,path}=o;
 const extra=(home?settleHome:settleBelonging)(s,{...o,actorId:id,targetId});
 const civic={actorId:id,kind:o.kind,subject,...(path?{path}:{}),at:s.time,targetId,...extra};
 list.push({success:true,roll:null,revision:s.revision,civic,elapsed:o.seconds,manaDelta:0,staminaDelta:-o.stamina,
  discovery:{learned:extra.learned??[]}});
 validateHomes(s,list);validateBelonging(s,list);
 return civic;
}
function register(s,h){
 act(s,h,'b','hearth-read');act(s,h,'b','hearth-sign');
}
function recognise(s,h){
 register(s,h);
 act(s,h,'a','ask');act(s,h,'b','vouch');act(s,h,'a','accept');
}
test('A newcomer chooses admission independently. A recognised voice crosses sites, dissent suspends it and departure ends it',()=>{
 const s=district(),h=[];
 register(s,h);
 assert.equal(belongsTo(s,'b',key),false);
 act(s,h,'a','ask');
 assert.ok(!find(s,'c','vouch')&&!find(s,'a','vouch')&&!find(s,'a','accept'));
 act(s,h,'b','vouch');
 assert.equal(belongsTo(s,'a',key),false);
 assert.ok(!find(s,'b','accept'));
 act(s,h,'a','accept');
 assert.equal(belongsTo(s,'a',key),true);
 assert.equal(s.civilHomes.homes.a,undefined);
 assert.deepEqual(s.organisations.guild.members,{});
 act(s,h,'b','hearth-leave');
 for(const id of ['a','c'])s.actors[id].location='inlet';
 s.actors.c.knowledge.push(homelandFact('inlet',key));
 act(s,h,'c','ask');
 assert.ok(!find(s,'a','vouch'));
 s.actors.a.knowledge.push(homelandFact('inlet',key));
 act(s,h,'a','vouch');
 act(s,h,'a','dissent');
 assert.equal(belongsTo(s,'a',key),true);
 assert.equal(canRepresent(s,'a',key),false);
 assert.ok(!find(s,'c','accept'));
 act(s,h,'c','ask');assert.ok(!find(s,'a','vouch'));
 act(s,h,'a','return');assert.ok(find(s,'a','vouch'));
 act(s,h,'a','leave');assert.ok(!find(s,'a','vouch'));
 assert.equal(belongsTo(s,'a',key),false);
});
test('Civic standing, geography and NPC agency matter at offer and acceptance. Past decisions survive later changes',()=>{
 const s=district(),h=[];
 s.organisations.guild.members.b={role:'crew'};
 const n=s.actors.b.agency={personality:{caution:75,sociability:15},relationships:{a:{trust:5}},memory:[]};
 act(s,h,'a','ask');assert.ok(!find(s,'b','vouch'));
 n.relationships.a.trust=25;
 n.memory.push({actorId:'a',outcome:'attacked-miss'});assert.ok(!find(s,'b','vouch'));
 n.memory.push({actorId:'a',outcome:'accepted-apology'});
 act(s,h,'b','vouch');
 n.relationships.a.resentment=70;assert.ok(!find(s,'a','accept'));
 n.relationships.a.resentment=0;
 s.actors.b.location='inlet';assert.ok(!find(s,'a','accept'));
 s.actors.b.location=site;
 delete s.organisations.guild.members.b;assert.ok(!find(s,'a','accept'));
 s.organisations.guild.members.b={role:'crew'};
 act(s,h,'a','accept');
 delete s.organisations.guild.members.b;n.relationships.a.resentment=100;
 validateBelonging(s,h);assert.equal(canRepresent(s,'a',key),true);
});
test('Both participants can withdraw and an offer has to cover the entire reply',()=>{
 const s=district(),h=[];register(s,h);
 act(s,h,'a','ask');act(s,h,'a','cancel');assert.ok(!find(s,'b','vouch'));
 act(s,h,'a','ask');act(s,h,'b','vouch');act(s,h,'b','retract');assert.ok(!find(s,'a','accept'));
 act(s,h,'a','ask');act(s,h,'b','vouch');act(s,h,'a','decline');
 assert.ok(!find(s,'b','retract'));
 act(s,h,'a','ask');act(s,h,'b','vouch');
 s.time=s.homelandBelonging.requests.a.until-find(s,'a','accept').seconds;
 assert.ok(find(s,'a','accept'));s.time++;assert.ok(!find(s,'a','accept'));
 s.time+=300;act(s,h,'a','ask');act(s,h,'b','vouch');
 act(s,h,'b','hearth-leave');assert.ok(!find(s,'a','accept'));
 act(s,h,'a','decline');assert.ok(!belongsTo(s,'a',key));
});
test('Lost seats confer no authority, reads are pure, and receipts cannot forge an admission or erase its price',()=>{
 const s=district(),h=[];
 s.actors.a.location='ruin';s.actors.a.knowledge.push(homelandFact('ruin',key));
 const before=structuredClone(s);assert.ok(!find(s,'a','ask'));assert.deepEqual(s,before);
 s.actors.a.location=site;
 recognise(s,h);
 validateBelonging(JSON.parse(JSON.stringify(s)),h);
 const changed=structuredClone(s);changed.homelandBelonging.members.a[key].sponsor='c';
 assert.throws(()=>validateBelonging(changed,h));
 assert.throws(()=>validateBelonging(s,h.filter(r=>r.civic.kind!=='belong-vouch')));
 assert.throws(()=>validateBelonging(s,h.filter(r=>r.civic.kind!=='hearth-sign')));
 h.at(-1).staminaDelta=0;assert.throws(()=>validateBelonging(s,h));
});
test('A temporary table must be open for every second of the ceremony. Its loss cannot unwind prior admissions',()=>{
 const s=district(),h=[];
 const seat=s.culturalHomelands[key],tradition={...seat.seats[site],name:seat.name,peoples:seat.peoples};
 delete seat.seats[site];
 const entry={from:'inlet',tradition,until:s.time+180};
 s.culturalTerritories={seats:{[site]:{[key]:entry}}};
 assert.ok(!find(s,'a','ask'));
 entry.until=s.time+1200;
 register(s,h);act(s,h,'a','ask');act(s,h,'b','vouch');
 assert.ok(!find(s,'a','accept'));
 entry.until=s.time+301;act(s,h,'a','accept');s.time++;
 validateBelonging(s,h);
 assert.equal(belongsTo(s,'a',key),true);
 act(s,h,'a','dissent');assert.ok(!find(s,'a','return'));
 act(s,h,'a','leave');
});
test('A personal introduction can support an offer. The applicant still controls the answer',()=>{
 const s=district(),h=[];
 s.actors.b.agency={personality:{caution:80,sociability:20}};
 s.actors.a.agency={relationships:{b:{fear:60}}};
 register(s,h);act(s,h,'a','ask');
 assert.ok(!find(s,'b','vouch'));
 act(s,h,'b','hearth-host');act(s,h,'a','hearth-visit');
 act(s,h,'b','vouch');
 assert.ok(!find(s,'a','accept')&&find(s,'a','decline'));
 s.actors.a.agency.relationships.b.fear=0;
 s.actors.b.possession={};assert.ok(!find(s,'a','accept'));
 delete s.actors.b.possession;
 act(s,h,'a','accept');
 assert.equal(canRepresent(s,'a',key),true);
 s.actors.a.living.health.hp=0;
 assert.equal(canRepresent(s,'a',key),false);
 validateBelonging(s,h);
});
