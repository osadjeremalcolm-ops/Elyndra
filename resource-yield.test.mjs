import test from 'node:test';
import assert from 'node:assert/strict';
import {resolve,resolveWithinTime,validate} from './engine.mjs';
import {liveArcaneSetup,q,step} from './arcane-test-fixture.mjs';
import {prepareArcane} from './arcane.mjs';
import {spatialRecovery} from './dimensional-refinement.mjs';
import {genesisGain} from './transmutation-refinement.mjs';
import {resonanceRecovery} from './covenant-refinement.mjs';
import {ritePreparation} from './mysticism-refinement.mjs';
import {chargingSeconds,efficientCost,martialIntake,recovered,recoveryBounds} from './resource-yield.mjs';
import {resourceProfile} from './resource-mastery.mjs';

const law={groupedAptitude:true,refinementLaw:{version:1},reserve:400,reserveGain:20,charge:400,chargeGain:20,
 strain:40,maxStrain:40,stability:100,integrity:100};
function terrain(density){
 return {aether:{yard:{nature:{equilibrium:100,potential:200},density}}};
}
const initial={
 martial:{awake:true,mc01:{network:0}},arcane:{circle:0,stability:100},
 soul:{proofs:['awaken'],integrity:100,coherence:100},runic:{order:1},
 dimensional:{proofs:['awaken'],strain:0,integrity:100},transmutation:{proofs:['perception'],strain:0},
 covenant:{proofs:['perception'],strain:0},mysticism:{proofs:['Communion','Consecration']}
};
// These are local conversion previews, with a single identical native input
// at each of the three sites. No proofs or achievements are settled here.
function site(density){
 const s={...terrain(density),embodiedAscension:true,actors:{a:{location:'yard'}},history:{}};
 for(const [system,x] of Object.entries(initial)){
  s[system==='soul'?'souls':system]={a:{...x,open:[],law:'l'}};
  s[system+'Laws']={l:law};
 }
 return s;
}
test('the same work draws on the local source through each channel while preserving native limits and silence',()=>{
 const quotes=[20,100,200].map(density=>{
  const s=site(density),before=structuredClone(s);
  const quote={
   martial:martialIntake(s,'a',law,s.martial.a,400,10,400),
   arcane:recovered(s,'a','arcane',law,60),
   soul:recovered(s,'a','soul',law,60),
   dimensional:spatialRecovery(s,'a',law,s.dimensional.a,60),
   transmutation:genesisGain(s,'a',law,s.transmutation.a,'charge',60),
   covenant:resonanceRecovery(s,'a',law,s.covenant.a,60),
   mysticism:ritePreparation(s,'a',law,s.mysticism.a,60,400),
   runic:chargingSeconds(s,'a',law,60)
  };
  assert.equal(resonanceRecovery(s,'a',law,s.covenant.a,1,'silent'),1);
  assert.equal(genesisGain(s,'a',law,s.transmutation.a,'nutrition',10),10);
  assert.equal(recovered(s,'a','soul',law,0),0);
  assert.equal(eligibleLegacy(s),60);
  assert.deepEqual(s,before);
  return quote;
 });
 function eligibleLegacy(s){return recovered(s,'a','arcane',{...law,groupedAptitude:false},60);}
 const [poor,ordinary,rich]=quotes;
 for(const k of Object.keys(initial)){
  if(k==='runic')assert(poor[k]>ordinary[k]&&ordinary[k]>rich[k]);
  else assert(poor[k]<ordinary[k]&&ordinary[k]<rich[k],k);
 }
 assert.equal(ordinary.martial,44);
 assert(rich.martial<=75);
 assert.equal(ordinary.runic,60);
});

test('a top-up never overfills, the real native planner honours site density and no shared charge is added',()=>{
 const s=step(liveArcaneSetup('F'),'ignite');
 s.targets.fill.arcane.effort=10;s.actors.a.mana=0;
 const request=q(s,'fill');
 const quotes=[20,100,200].map(d=>prepareArcane({...s,...terrain(d)},request,s.targets.fill));
 assert.deepEqual(quotes.map(p=>p.gain),[12,20,30]);
 assert.deepEqual(quotes.map(p=>p.action.cost),[0,0,0]);
 assert.equal(s.actors.a.mana,0);
 const out=resolveWithinTime(s,{...request,inputs:{sustainedSessions:100}},'player',s.time+86400,true);
 assert.equal(out.result.sustained.stop,'reserve-full');
 assert.equal(resolve(out.state,q(out.state,'fill'),'player').result.status,'rejected');
 validate(JSON.parse(JSON.stringify(out.state)));
});

test('real focused circulation stops on a new stage and reprices the next exercise without mutating the old price',()=>{
 const s=step(liveArcaneSetup('F'),'ignite');
 s.targets.fill.arcane.effort=1;s.targets.fill.arcane.seconds=60;s.actors.a.mana=0;
 const request={...q(s,'fill'),inputs:{sustainedSessions:500,resourceFocus:'purification'}};
 const out=resolveWithinTime(s,request,'player',s.time+86400,true);
 assert.equal(out.result.sustained.stop,'resource-stage');
 assert.equal(out.result.sustained.sessions,30);
 const n=out.state,quality=resourceProfile(n,'a','arcane').quality;
 assert.equal(quality.purity,66);assert.equal(quality.recovery,102);
 const utility={context:{successFacts:[]}};
 assert.equal(efficientCost(s,'a','arcane',s.arcaneLaws.ac,utility,100),100);
 assert.equal(efficientCost(n,'a','arcane',n.arcaneLaws.ac,utility,100),99);
 for(const t of [{...utility,combat:{kind:'strike'}},{context:{successFacts:['fact-step-proven']}},{}])
  assert.equal(efficientCost(n,'a','arcane',n.arcaneLaws.ac,t,100),100);
 assert.equal(efficientCost(n,'a','arcane',n.arcaneLaws.ac,utility,1),1);
 assert.equal(recovered(n,'a','arcane',n.arcaneLaws.ac,100),104);
 const again=resolveWithinTime(n,request,'player',s.time+86400,true);
 assert.deepEqual(again.result,out.result);
 assert.equal(again.state,n);
 const limits=left=>new Map(recoveryBounds({...n,...terrain(100)},request,{t:n.targets.fill},60,86400-left));
 assert.equal(limits(90).get('local-source'),1);
 assert.equal(limits(120).get('local-source'),1);
 assert.equal(limits(121).get('local-source'),2);
 const old={...n,...terrain(100),embodiedAscension:false};
 assert.deepEqual(recoveryBounds(old,request,{t:n.targets.fill},60,86400-120),[['local-source',1]]);
 validate(JSON.parse(JSON.stringify(n)));
});

test('successive and sustained recovery settle identical fuel, practice and local draw at the day boundary',()=>{
 const s=step(liveArcaneSetup('F'),'ignite');
 s.targets.fill.arcane.effort=1;s.targets.fill.arcane.seconds=60;s.actors.a.mana=0;
 s.aether=terrain(130).aether;s.aether.yard.draw=14;s.time=86400-180;
 validate(s);
 const run=(n,inputs={})=>resolveWithinTime(n,{...q(n,'fill'),inputs:{resourceFocus:'purification',...inputs}},'player',n.time+86400,true);
 let single=s;
 for(let i=0;i<3;i++)single=run(single).state;
 const before=run(s,{sustainedSessions:50});
 assert.deepEqual(before.result.sustained,{requested:50,sessions:2,stop:'local-source'});
 assert.equal(before.state.aether.yard.draw,16);
 const crossing=run(before.state,{sustainedSessions:5});
 assert.equal(crossing.result.sustained.sessions,1);
 const n=crossing.state;
 assert.equal(n.time,86400);
 assert.equal(n.time,single.time);
 assert.equal(n.actors.a.mana,single.actors.a.mana);
 assert.deepEqual(n.aether,single.aether);
 assert.equal(n.aether.yard.draw,1);
 assert.deepEqual(resourceProfile(n,'a','arcane'),resourceProfile(single,'a','arcane'));
 validate(JSON.parse(JSON.stringify(n)));
});
