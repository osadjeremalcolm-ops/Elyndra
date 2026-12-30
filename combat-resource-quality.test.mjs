import test from 'node:test';
import assert from 'node:assert/strict';
import {nativeOffense} from './combat-offense.mjs';
import {releaseQuality,reinforceDelivery} from './native-combat-delivery.mjs';
import {priceCombatDischarge} from './combat-discharge.mjs';
import {prepareCounter} from './combat-defense.mjs';
import {resourceSkills,resourceProfile,focusOptions} from './resource-mastery.mjs';
import {paidRelease,releasePressure,validateEnergyUse} from './energy-behaviour.mjs';
import {chargingSeconds,efficientCost,recovered} from './resource-yield.mjs';
import {meridians} from './martial-mc01.mjs';

// The native owners have already authorised and priced these releases.
// Exercise the delivery seam without granting the test actors a campaign.
const input={
 martial:['kinetic',{martialUse:{technique:'palm',application:'palm'}},{technique:{technique:'palm',cost:1000}},'cultivation',['circulate','study-technique']],
 arcane:['magical',{arcaneUse:{spell:'bolt',application:'heat'}},{arcaneUse:{spell:'bolt',cost:1000}},'arcaneCultivation',['circulate','practice-spell']],
 soul:['spiritual',{soulAccess:{form:'projection'}},{soulAccess:{su:1000}},'soulCultivation',['meditate','study-perception']],
 runic:['magical',{runicUse:{site:'ring'}},{runicUse:{site:'ring',cost:1000,charge:0}},'runicCultivation',['study-glyph','practice-pattern']],
 dimensional:['magical',{dimensionalUse:{application:'fold',anchor:'yard'}},{dimensional:{kind:'fold',sru:1000}},'dimensional',['recover','study']],
 transmutation:['kinetic',{transmutationUse:{application:'metamorphic'}},{transmutation:{metamorph:true,gcu:1000,metabolic:2}},'transmutation',['generate-charge','study']],
 covenant:['spiritual',{covenantUse:{mode:'cooperative',pact:'bond'}},{covenant:{kind:'channel-harmony',cru:1000,pactId:'bond',channel:true}},'covenant',['resonate','study']],
 mysticism:['spiritual',{mysticismUse:{mode:'manifestation'}},{mysticism:{kind:'use-manifestation',charge:1000}},'mysticism',['prepare-rite','study-liturgy']]
};
const thresholds=[0,60,240,960,3840,15360,61440,245760,983040,3932160,15728640];
const top=thresholds.at(-1);
function course(s,system,skill,points=top){
 const [, , ,field,offers]=input[system];
 const kind=offers.find(kind=>focusOptions({[system]:{kind}}).includes(skill));
 assert.ok(kind,skill);
 // Compress the journal for a delivery test. At ordinary density these
 // exercises contribute four focused points per productive minute. The
 // other fixtures use routine or theoretical work at the tapered rate.
 const practical=['practice-pattern','practice-spell','study-technique'].includes(kind);
 const sessions=practical?points/4:(points+3*Math.max(0,points-3840))/2;
 assert(Number.isSafeInteger(sessions)&&sessions>0);
 s.targets[skill]={[system]:{law:'law',kind,seconds:60}};
 const gain={circulate:{vitalDelta:1},'practice-spell':{practiceDelta:1},'study-technique':{practiceDelta:1},
  'practice-pattern':{practiceDelta:1},meditate:{suDelta:1},recover:{sruDelta:1},'generate-charge':{gcuDelta:1},
  resonate:{cruDelta:1},'prepare-rite':{chargeDelta:1},'study-liturgy':{liturgyGain:1}}[kind]??{studyDelta:1};
 s.history[skill]={encounterAction:{actorId:'a',intent:'cultivate-'+system,targetId:skill},result:{status:'committed',
  success:true,elapsed:60*sessions,manaDelta:1,resourceFocus:{system,skill},sustained:{sessions,requested:sessions},
  [field]:{kind,success:true,...gain}}};
}
function fixture(system){
 const [damageKind,use,plan]=input[system];
 const law={groupedAptitude:true,resonance:7200,refinement:7200,refinementLaw:{version:1},masteryGrowth:true,mc01:{refinementDepthPercent:[100]},
  depth:{refinement:Object.fromEntries(meridians.map(k=>[k,1]))},traits:{},refinementRequirements:{},perception:7200,control:[8],throughput:[1000],stability:100,
  principles:{heat:{kind:'essence',complexity:1,mu:1000}},glyphs:{heat:{kind:'root',mu:1000,minimum:1,load:1}},
  cores:{},materials:{iron:{tolerance:1,durability:10}},integrity:100,strain:100,maxStrain:100,
  study:1,studyRequirements:{orientation:43200,folding:1,vital:57600,modification:1,metamorphosis:1,communication:28800,harmony:1},
  liturgyRequirements:[3600]};
 const m={law:'law',proofs:['awaken'],open:[],study:{},refinement:0,resonance:0,awake:true,depth:{refined:{},techniques:{palm:{proven:true}}},
  circle:0,spells:{bolt:{proven:true}},order:1,stability:100,integrity:100,coherence:100,consciousness:100,strain:0,anchors:['yard'],
  form:{kind:'resilience'},vessel:{site:'yard'}};
 const s={embodiedAscension:true,time:1,actors:{a:{location:'yard',mana:100000,living:{health:{hp:100,maxHp:100,injuries:[]}}}},
  [system==='soul'?'souls':system]:{a:m},[system+'Laws']:{law},history:{},targets:{},
  arcaneSpells:{bolt:{components:['heat']}},martialTechniques:{palm:{vitalCost:1000}},
  runicSites:{ring:{pattern:'sign',portable:true}},runicPatterns:{sign:{law:'law',glyphs:['heat'],material:'iron'}},
  runicArtifacts:{ring:{owner:'a',proven:true,integrity:10}},covenantPacts:{bond:{spirit:'b'}}};
 if(system==='covenant')s.covenant.b={open:['core']};
 const t={...structuredClone(use),location:'yard',context:{seconds:1},combat:{kind:'strike',damage:1,damageKind,reach:10,scaling:'native'}};
 const p=structuredClone(plan);Object.values(p)[0].modifier=0;
 return {s,t,p,m,law};
}
function training(s,system,points=top){
 for(const skill of Object.keys(resourceSkills[system]))course(s,system,skill,points);
}

test('every stage improves paid personal handling without multiplying fuel, utility or delivery bonuses',()=>{
 for(const system of Object.keys(input)){
  const {s,t,p,law}=fixture(system);
  const utility={context:{successFacts:[]}};
  let previous;
  for(const [tier,points] of thresholds.entries()){
   if(points)training(s,system,points);
   const {skills,quality:q,foundation:f}=resourceProfile(s,'a',system);
   for(const skill of Object.values(skills)){
    assert.equal(skill.practice,points,system+' '+skill.skill);
    assert.equal(skill.bonus,tier,system+' '+skill.skill);
    assert.equal(skill.next,thresholds[tier+1]??null);
   }
   assert.equal(q.purity,60+f.purity+3*tier);
   assert.equal(q.density,100+f.density+10*tier);
   assert.equal(q.potency,100+2*tier);
   assert.equal(q.throughput,100+2*tier);
   assert.equal(q.recovery,100+2*tier);
   assert.equal(q.affinity,50+5*tier);
   const {output,saving}=releaseQuality(s,'a',t,system,p);
   const {load,rate}=releasePressure(q,4,5);
   const cost=efficientCost(s,'a',system,law,utility,10_000);
   const intake=system==='runic'?10_000/chargingSeconds(s,'a',law,10_000):
    recovered(s,'a',system,law,10_000,100_000)/10_000;
   assert(output>=0&&output<=120&&saving===20*tier,system);
   assert(load>=48&&load<=80&&rate>=2&&rate<=5,system);
   assert(cost>=8_000&&cost<=10_000&&intake>=1&&intake<=1.561,system);
   if(previous){
    assert(output>previous.output,system+' release '+tier);
    assert(intake>previous.intake,system+' intake '+tier);
    assert(cost<previous.cost,system+' utility '+tier);
    assert(load<previous.load&&rate>=previous.rate,system+' control '+tier);
   }
   previous={output,cost,intake,load,rate};
  }
 }
});

test('every paid personal channel gains bounded output without multiplying its carrier or adding another release',()=>{
 for(const system of Object.keys(input)){
  const {s,t,p}=fixture(system),before=nativeOffense(s,'a',t,p);
  assert.ok(before.bonus>0,system);
  assert.deepEqual(releaseQuality(s,'a',t,system,p),{output:0,saving:0});
  training(s,system);
  const saved=structuredClone(s),terms=structuredClone(p),meters=[];
  const after=nativeOffense(s,'a',t,{...p,measureRelease:(value,saving)=>meters.push([value,saving])});
  assert(after.bonus>before.bonus,system);
  assert(after.bonus<=Math.floor(before.bonus*112/100),system);
  assert.equal(after.potentialDamage-before.potentialDamage,after.bonus-before.bonus,system);
  assert.deepEqual(meters,[[BigInt(after.bonus),200]],system);
  assert.deepEqual(p,terms);assert.deepEqual(s,saved);
 }
});

test('operator quality cannot enhance borrowed supplies, spirit contributions, ungranted rites or older laws',()=>{
 for(const [system,alter] of Object.entries({
  martial:({t})=>t.martialUse.scope='district',arcane:({p})=>p.arcaneUse.relay=true,
  runic:({s})=>s.runicArtifacts.ring.owner='b',soul:({p})=>p.soulAccess.consume=true,
  dimensional:({p})=>p.dimensional.travel=true,transmutation:({p})=>p.transmutation.proof=true,
  covenant:({p})=>p.covenant.networkUse=true,mysticism:({p})=>p.mysticism.source='b'
 })){
  const x=fixture(system),{s,t,p}=x;training(s,system);
  assert.ok(releaseQuality(s,'a',t,system,p).output>0);
  s.embodiedAscension=false;
  assert.deepEqual(releaseQuality(s,'a',t,system,p),{output:0,saving:0});
  s.embodiedAscension=true;alter(x);
  assert.deepEqual(releaseQuality(s,'a',t,system,p),{output:0,saving:0});
 }
 const {s,t,p}=fixture('covenant');
 function gain(){
  const empty=nativeOffense(s,'a',t,p);training(s,'covenant');
  const boosted=nativeOffense(s,'a',t,p);s.history={};return boosted.bonus-empty.bonus;
 }
 const one=gain();s.covenant.b.open=Array(30).fill('link');
 assert.equal(gain(),one);
 delete p.covenant.pactId;assert.equal(nativeOffense(s,'a',t,p).reason,'combat-native-capability');
});

test('compression, flow and affinity improve paid control, and real apparatus damage suppresses the added margin',()=>{
 const {s,t,p}=fixture('martial');
 course(s,'martial','compression',60);
 assert.equal(releaseQuality(s,'a',t,'martial',p).output,8);
 course(s,'martial','compression');
 assert.equal(releaseQuality(s,'a',t,'martial',p).output,60);
 course(s,'martial','circulation');
 assert.equal(releaseQuality(s,'a',t,'martial',p).output,80);
 course(s,'martial','reinforcement');
 t.combat.reinforcement=true;
 const effect={system:'martial',addedForce:100,addedResistance:1000,addedReflexes:0,vitalCost:120};
 assert.deepEqual(reinforceDelivery(s,'a',t,p,effect),{...effect,addedForce:112,addedResistance:1120});
 const prepaid={...effect,prepaid:true};
 assert.equal(reinforceDelivery(s,'a',t,p,prepaid),prepaid);
 s.actors.a.living.health.injuries.push({site:'meridian'});
 assert.equal(releaseQuality(s,'a',t,'martial',p).output,96);
 assert.equal(reinforceDelivery(s,'a',t,p,effect).addedResistance,1096);
});

test('all eight practices conserve only discharge losses and still check the actual reserve',()=>{
 const charges={
  martial:['cost','vital','purification','vital-force'],arcane:['cost','mana','purification','resource'],
  soul:['su','su','cohesion','soul-units'],runic:['cost','mana','harmonisation','resource'],
  dimensional:['sru','sru','alignment','spatial-resonance'],transmutation:['gcu','gcu','compatibility','genesis-charge'],
  covenant:['cru','cru','harmony','covenant-resonance'],mysticism:['charge','charge','consecration','mysticism-charge']
 };
 for(const [system,[key,reserve,focus,refusal]] of Object.entries(charges)){
  const {s,t,p,m}=fixture(system),pool=reserve==='mana'?s.actors.a:m;
  pool[reserve]=100000;
  if(system==='transmutation')m.metabolic=10000;
  const field=Object.keys(p)[0],base=p[field][key];
  function quote(){
   const terms={...structuredClone(p),investment:2};let meter;
   const offense=nativeOffense(s,'a',t,{...terms,measureRelease:(...pair)=>meter=pair});
   const result=priceCombatDischarge(s,'a',t,{kind:'strike',offense},terms,...meter);
   return result.reason??terms[field][key];
  }
  const ordinary=quote();
  assert(ordinary>base,system);
  course(s,system,focus);
  const trained=quote();
  assert.equal(trained,ordinary-Math.floor((ordinary-base)*120/1000),system);
  assert(trained>=base&&trained<ordinary,system);
  pool[reserve]=trained-1;assert.equal(quote(),refusal,system);
  pool[reserve]=trained;assert.equal(quote(),trained,system);
  recent(s,system);
  // High pressure cannot be used to lower the required reserve by making
  // the final hit smaller. The same native owner checks the adjusted loss.
  pool[reserve]=100000;
  const loaded=quote();
  assert(loaded>=trained&&loaded<=ordinary,system);
  pool[reserve]=loaded-1;assert.equal(quote(),refusal,system);
  pool[reserve]=loaded;assert.equal(quote(),loaded,system);
 }
});

test('a trained defender can concentrate the same paid counter',()=>{
 const {s,t,p}=fixture('arcane');
 const counter={...t,combat:{kind:'guard',mode:'counter',against:'magical',scaling:'native'}};
 const guard=prepareCounter(s,'a',counter,p);
 course(s,'arcane','compression');
 assert(prepareCounter(s,'a',counter,p).capacity>guard.capacity);
});

function recent(s,system,load=80){
 s.time=30;s.revision=12;
 s.history.prev={energyUse:{actorId:'a',system,at:s.time,paid:Math.max(1,load),available:100,load,rate:2},
  result:{revision:s.revision,status:'committed',success:true,elapsed:3}};
}

test('past paid load weakens only the personal pulse in all eight disciplines, with no refund for dispersion',()=>{
 for(const [system,[field,delta,reserve]] of Object.entries({
  martial:['techniqueUse','vitalDelta','vital'],arcane:['spellUse','manaDelta','mana'],
  soul:['soulUse','suDelta','su'],runic:['runeUse','manaDelta','mana'],
  dimensional:['dimensional','sruDelta','sru'],transmutation:['transmutation','gcuDelta','gcu'],
  covenant:['covenant','cruDelta','cru'],mysticism:['mysticism','chargeDelta','charge']
 })){
  const {s,t,p,m}=fixture(system),pool=reserve==='mana'?s.actors.a:m;
  pool[reserve]=5000;
  const first=nativeOffense(s,'a',t,p);
  recent(s,system,4);
  assert.deepEqual(nativeOffense(s,'a',t,p),first,system);
  delete s.history.prev;
  const q={actorId:'a',intent:'attempt'};
  const previous=structuredClone(p);
  Object.values(previous)[0][['vital','mana'].includes(reserve)?'cost':reserve]=4000;
  const part=system==='runic'?{chargeDelta:0,site:'ring'}:{[delta]:-4000};
  const result={status:'committed',success:true,revision:13,elapsed:3,[field]:part,manaDelta:reserve==='mana'?-4000:0};
  const energyUse=paidRelease(s,q,t,previous,result,s.time+3,resourceProfile);
  // The already formed sacred vessel absorbs some of this disturbance.
  assert.equal(energyUse?.load,system==='mysticism'?76:80,system);
  pool[reserve]-=4000;s.time+=3;s.revision++;
  s.history.prev={encounterAction:q,result,energyUse};
  validateEnergyUse(s,s.history.prev);
  const snapshot=structuredClone(s),meter=[];
  const next=nativeOffense(s,'a',t,{...p,measureRelease:(...terms)=>meter.push(terms)});
  assert(next.bonus<first.bonus&&next.bonus*10>=first.bonus*9,system);
  assert.equal(next.potentialDamage-next.bonus,first.potentialDamage-first.bonus,system);
  assert.deepEqual(meter,[[BigInt(first.bonus),0]],system);
  assert.deepEqual(s,snapshot);
  s.time+=40;
  assert.deepEqual(nativeOffense(s,'a',t,p),first,system);
 }
});

test('flow holds a compressed burst together under pressure, and unstable circuits dissipate more',()=>{
 const {s,t,p,m}=fixture('arcane');
 const quality=()=>releaseQuality(s,'a',t,'arcane',p);
 course(s,'arcane','compression');
 recent(s,'arcane');
 const tight=quality();
 assert.equal(tight.attempted,60);assert(tight.output<0);
 course(s,'arcane','circulation');
 const flowing=quality();
 assert.equal(flowing.attempted,80);
 assert(flowing.output>0&&flowing.output<flowing.attempted);
 assert(flowing.attempted-flowing.output<tight.attempted-tight.output);
 course(s,'arcane','weaving');
 const precise=quality();
 assert(precise.output>flowing.output);
 assert.equal(precise.output-flowing.output,precise.attempted-flowing.attempted);
 m.stability=50;
 assert(quality().output<flowing.output);
 assert(quality().saving<flowing.saving);
});

test('a strained counter still defends, one-unit enhancements persist and prepaid defences are unchanged',()=>{
 const {s,t,p}=fixture('arcane');
 const counter={...t,combat:{kind:'guard',mode:'counter',against:'magical',scaling:'native'}};
 const guard=()=>prepareCounter(s,'a',counter,p).capacity;
 const rested=guard();
 recent(s,'arcane');
 assert(guard()<rested&&guard()>0);
 const ward={system:'arcane',addedResistance:1000,addedSpeed:1,addedReflexes:0,manaCost:30};
 const reduced=reinforceDelivery(s,'a',t,p,ward);
 assert(reduced.addedResistance>=900&&reduced.addedResistance<1000);
 assert.equal(reduced.addedSpeed,1);assert.equal(reduced.manaCost,ward.manaCost);
 const prepaid={...ward,prepaid:true};
 assert.equal(reinforceDelivery(s,'a',t,p,prepaid),prepaid);
});
