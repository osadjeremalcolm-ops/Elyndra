import test from 'node:test';
import assert from 'node:assert/strict';
import {currentFixture,resolve,resolveWithinTime,validate} from './engine.mjs';
import {spatialLifeFoundation} from './world-native-spatial-life.mjs';
import {emptyWorld} from './world-registry.mjs';
import {ordinaryHuman} from './living-actor.mjs';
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
 assert.equal(quality.purity,63);assert.equal(quality.recovery,101);
 let split=s;
 for(let i=0;i<out.result.sustained.sessions;i++){
  const turn=resolve(split,{...q(split,'fill'),inputs:{resourceFocus:'purification'}},'player');
  assert.equal(turn.result.success,true);
  split=turn.state;
 }
 assert.equal(split.time,n.time);
 assert.equal(split.actors.a.mana,n.actors.a.mana);
 assert.deepEqual(resourceProfile(split,'a','arcane'),resourceProfile(n,'a','arcane'));
 const utility={context:{successFacts:[]}};
 assert.equal(efficientCost(s,'a','arcane',s.arcaneLaws.ac,utility,100),100);
 // The open core contributes one point of control in addition to the
 // Initiate's three points of purity. Small uses still pay whole units.
 assert.equal(quality.density,110);
 assert.equal(efficientCost(n,'a','arcane',n.arcaneLaws.ac,utility,100),99);
 assert.equal(efficientCost(n,'a','arcane',n.arcaneLaws.ac,utility,400),396);
 for(const t of [{...utility,combat:{kind:'strike'}},{context:{successFacts:['fact-step-proven']}},{}])
  assert.equal(efficientCost(n,'a','arcane',n.arcaneLaws.ac,t,400),400);
 assert.equal(efficientCost(n,'a','arcane',n.arcaneLaws.ac,utility,1),1);
 assert.equal(recovered(n,'a','arcane',n.arcaneLaws.ac,100),102);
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

test('extraordinary early intake cannot fill an empty vessel in one application, even on a rich site',()=>{
 const s=site(200);
 const big=1_000_000;
 const quotes=[
  martialIntake(s,'a',law,s.martial.a,big,999,400),
  recovered(s,'a','arcane',law,big,400),
  recovered(s,'a','soul',law,big,400),
  spatialRecovery(s,'a',law,s.dimensional.a,big),
  genesisGain(s,'a',law,s.transmutation.a,'charge',big),
  resonanceRecovery(s,'a',law,s.covenant.a,big),
  ritePreparation(s,'a',law,s.mysticism.a,big,400)
 ];
 for(const gain of quotes)assert(gain>0&&gain<300);
 const player=step(liveArcaneSetup('S'),'ignite');
 player.actors.a.mana=0;
 const before=structuredClone(player);
 const quote=prepareArcane({...player,...terrain(200)},q(player,'fill'),player.targets.fill);
 assert(quote.gain>0&&quote.gain<200);
 assert.deepEqual(player,before);
 const advanced=site(100);
 assert.equal(recovered(advanced,'a','arcane',law,100,100_000,12_500),100);
 assert.equal(recovered(advanced,'a','arcane',law,big,100_000,12_500),12_500);
 advanced.arcane.a.stability=10;
 assert.equal(recovered(advanced,'a','arcane',law,big,100_000,12_500),7_500);
});

test('density, flow and purity improve controlled intake and utility handling. Turbulence can erode only savings',()=>{
 const s=site(100),a='a',path='arcane',utility={context:{successFacts:[]}};
 s.time=500;
 const intake=()=>recovered(s,a,path,law,1_000,10_000);
 const price=()=>efficientCost(s,a,path,law,utility,1_000);
 const fuel=()=>[intake(),price()];
 const normal=fuel();
 s.arcane.a.advanced={integrated:['one','two','three']};
 const dense=fuel();
 s.arcane.a.open=Array.from({length:26},(_,i)=>'circuit'+i);
 const flowing=fuel();
 s.arcane.a.middle={refined:['first','second','third']};
 const pure=fuel();
 for(const [before,after] of [[normal,dense],[dense,flowing],[flowing,pure]]){
  assert(after[0]>before[0]);assert(after[1]<before[1]);
 }
 assert(pure[1]>=800);
 s.history.release={result:{status:'committed',revision:1},energyUse:{system:path,actorId:a,at:500,load:100,rate:2}};
 assert.equal(intake(),pure[0]);
 assert.equal(price(),1000-Math.floor((1000-pure[1])/2));
 s.time+=40;
 assert.equal(price(),pure[1]);
 s.arcane.a.stability=35;
 assert(intake()<pure[0]);assert(price()>pure[1]&&price()<=1000);
 assert.equal(efficientCost(s,a,path,law,utility,4),4);
 assert(Number.isSafeInteger(efficientCost(s,a,path,law,utility,Number.MAX_SAFE_INTEGER)));
});

test('Covenant and Transmutation reprice at the first actual decline in stability, including near exhaustion',()=>{
 for(const [system,kind,gainField] of [['covenant','resonate','gain'],['transmutation','generate-charge','chargeGain']]){
  const s=site(100),actor=s[system].a;
  const q={actorId:'a',intent:'cultivate-'+system,inputs:{sustainedSessions:80}};
  const plan={t:{[system]:{kind,law:'l'}},[system]:{strain:1,sustainedGainField:gainField,[gainField]:10,sustainedRemaining:400}};
  const boundary=()=>new Map(recoveryBounds(s,q,plan,10,0)).get('resource-stability');
  for(const [strain,expected] of [[0,11],[10,1],[11,10],[20,1],[21,10],[30,1],[31,undefined]]){
   actor.strain=strain;
   assert.equal(boundary(),expected);
   assert.equal(actor.strain,strain);
  }
  actor.strain=9;plan[system].strain=0;
  assert.equal(boundary(),undefined);
  plan[system].strain=1;plan[system].sustainedRemaining=20;
  assert.equal(boundary(),undefined);
 }
});

test('an optional second top-up competes with a safely funded opening and can still win on caution or scarcity',()=>{
 const s=currentFixture('reserve-choice'),law='foundation-dimensional';
 s.world=emptyWorld('gm');s.actors.a.living=ordinaryHuman('Practitioner');s.actors.a.attribute=100;
 const {dimensionalLaws}=spatialLifeFoundation({progressionDifficulty:'high'});
 const lesson=(kind,extra)=>({location:'yard',progress:0,dimensional:{law,kind,seconds:8,dc:1,...extra}});
 const targets={start:lesson('awaken'),draw:lesson('recover',{effort:6}),axis:lesson('open-position',{subject:'axis-1'})};
 const inputs={dimensionalLaws,dimensionalEnroll:{a:{law,talent:{group:'dimensional',disciplines:['dimensional'],profile:'F'}}},targets};
 const run=(x,request,player)=>resolve(x,{requestId:'choice-'+x.revision,campaignId:x.campaignId,rulesVersion:x.rulesVersion,expectedRevision:x.revision,...request},player);
 const offered=run(s,{intent:'gm-register',inputs},'gm');
 assert.equal(offered.result.status,'committed');
 const n=run(offered.state,{actorId:'a',targetId:'start',intent:'cultivate-dimensional'},'player').state;
 n.dimensional.a.study.orientation=dimensionalLaws[law].studyRequirements.orientation;
 n.actors.a.controller='world';
 n.actors.a.agency={personality:{ambition:90,diligence:90,caution:20,compassion:20,sociability:20},
  relationships:{},goals:[],memory:[],consents:[],shareable:[],carePolicy:'open',routine:{interval:1,nextAt:0}};
 const choose=(caution,reserve)=>{
  const x=structuredClone(n);
  x.actors.a.agency.personality.caution=caution;
  x.dimensional.a.sru=reserve;
  const r=run(x,{intent:'npc-turn',actorId:'a',targetId:'a'},'world');
  assert.equal(r.result.success,true);
  if(r.result.npcAction.targetId==='draw')assert(r.state.actors.a.mana<x.actors.a.mana);
  else assert(r.state.dimensional.a.sru<reserve);
  return r.result.npcAction.targetId;
 };
 assert.equal(choose(20,9),'axis');
 assert.equal(choose(85,9),'draw');
 assert.equal(choose(20,2),'draw');
});
