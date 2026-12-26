import test from 'node:test';
import assert from 'node:assert/strict';
import {stewardship,settleCare,validateCare} from './legacy-stewardship.mjs';
import {civicService,settleService,validateService} from './civilisation-service.mjs';
import {gameplayActionWindows} from './system-windows.mjs';

const day=86400,site='ford',source='fact-aqueduct',fact='fact-note';
function village(){
 const actor=()=>({location:site,living:{origin:'mortal',race:'human',
  health:{hp:100,stamina:100,injuries:[]}},mana:100,knowledge:[]});
 const actors={a:actor(),b:actor(),c:actor(),d:actor()};
 actors.a.knowledge=[fact,source];
 const c={name:'Provisions',location:site,resident:100,displaced:0,allocated:0,
  population:100,food:'grain',productivity:15,infrastructure:100,stability:83,founder:'council',
  governance:{confidence:{council:60},grievances:0,serviceDays:{}},shortageDays:0,revision:0};
 const note={fact,source,site:'aqueduct',kind:'ruin',path:'runic',author:'a',focus:'Inscription',
  at:10,revision:1,checkedAt:50,checkedRevision:2,checkedBy:'c',peerPath:'ordinary'};
 const s={time:14170,revision:3,actors,targets:{},world:{entities:{ford:{name:'Ford',kind:'village',links:[]}}},
  goods:{stocks:{bank:{grain:40}}},civilianSettlements:{bank:c},
  civilHomes:{homes:{a:{site},b:{site}}},legacyInquiry:{studies:{a:{[fact]:note}}}};
 return {s,h:['a','b'].map(actorId=>({civic:{actorId,kind:'hearth-sign',subject:site}}))};
}
function find({s},id,verb){
 const v=verb.startsWith('service')?civicService(s,id):stewardship(s,id);
 return v.options.find(x=>x.kind===verb);
}
function take(d,id,verb){
 const {s,h}=d,q=find(d,id,verb);
 assert.ok(q,id+' '+verb);
 const targetId='step-'+(++s.revision),a=s.actors[id];
 s.targets[targetId]={location:a.location};
 a.living.health.stamina-=q.stamina;
 s.time+=q.seconds;
 const o={...q,actorId:id,targetId},fn=verb.startsWith('service')?settleService:settleCare;
 const civic={kind:verb,subject:q.subject,actorId:id,targetId,at:s.time,...(q.path?{path:q.path}:{}),...fn(s,o)};
 const r={status:'committed',success:true,roll:null,revision:s.revision,elapsed:q.seconds,staminaDelta:-q.stamina,manaDelta:0,civic};
 h.push(r);
 validateCare(s,h);validateService(s,h);
 return r;
}
test('A checked study travels with its author. Only another resident can accept, refuse or let it lapse',()=>{
 const d=village(),{s}=d,f=s.legacyInquiry.studies.a[fact];
 delete f.checkedBy;
 assert.ok(!find(d,'a','steward-offer'));
 f.checkedBy='c';
 take(d,'a','steward-offer');
 assert.ok(!find(d,'a','steward-adopt')&&!find(d,'c','steward-adopt'));
 const late=structuredClone(d);
 late.s.time=late.s.legacyCare.offers.bank.until-30;
 assert.ok(!find(late,'b','steward-adopt'));
 take(d,'b','steward-decline');
 assert.deepEqual(s.legacyCare.used,{});
 take(d,'a','steward-offer');
 take(d,'a','steward-withdraw');
 take(d,'a','steward-offer');
 s.civilianSettlements.bank.infrastructure=45;
 assert.ok(!find(d,'b','steward-adopt'));
 s.civilianSettlements.bank.infrastructure=100;
 const r=take(d,'b','steward-adopt');
 assert.match(JSON.stringify(gameplayActionWindows(r)),/Three shifts/);
 assert.deepEqual(s.actors.b.knowledge,[]);
 assert.equal(s.civilianSettlements.bank.stability,83);
});
test('Three matching shifts in a fortnight, no stacking, extra wage or recertification of the same source',()=>{
 const d=village(),{s,h}=d;
 take(d,'a','steward-offer');take(d,'b','steward-adopt');
 const p=s.legacyCare.districts.bank,t=s.time,stock=structuredClone(s.goods);
 const late=structuredClone(d);
 late.s.time=p.until-3400;
 assert.equal(find(late,'d','service-aid').seconds,3600);
 s.civilianSettlements.bank.displaced=1;
 assert.equal(find(d,'d','service-aid').seconds,3600);
 s.civilianSettlements.bank.displaced=0;
 assert.equal(take(d,'c','service-prepare').elapsed,1500);
 assert.equal(take(d,'d','service-aid').elapsed,2400);
 assert.equal(p.remaining,1);
 assert.ok(!find(d,'b','service-aid'));
 s.time=t+day;
 assert.equal(take(d,'a','service-aid').elapsed,2400);
 assert.equal(p.remaining,0);
 s.time=t+2*day;
 assert.equal(find(d,'d','service-aid').seconds,3600);
 assert.equal(s.civilianSettlements.bank.stability,85);
 assert.deepEqual(s.goods,stock);
 assert.ok(!find(d,'a','steward-offer'));
 const bad=structuredClone(h);delete bad.at(-1).civic.legacy;
 assert.throws(()=>validateCare(s,bad));
 assert.throws(()=>validateCare(s,h.slice(2)));
 p.remaining++;
 assert.throws(()=>validateCare(s,h));
});
