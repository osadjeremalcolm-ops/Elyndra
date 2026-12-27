import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createStartingWorld} from './starting-world.mjs';
import {inspectNpcCombatPreparation,resolve,resolveCurrent,resolveWithinTime,validate} from './engine.mjs';
import {ordinaryHuman} from './living-actor.mjs';
import {historicalMC01} from './martial-mc01.mjs';
import {registerMartial} from './martial.mjs';
import {historicalArcane} from './arcane.mjs';
import {historicalSoul} from './soul.mjs';
import {historicalGenesis} from './transmutation.mjs';
import {historicalRunic} from './runic.mjs';
import {historicalDimensional} from './dimensional.mjs';
import {historicalMysticism} from './mysticism.mjs';
import {historicalCovenant} from './covenant.mjs';
import {nativeCapacity} from './personal-reserves.mjs';
import {growEndurance,growEmbodiedHealth} from './physical-health.mjs';

const systems=['martial','arcane','soul','dimensional','transmutation','covenant','mysticism','runic'];
const who=k=>'prepared-'+k;
const scope=(s,id)=>({campaignId:s.campaignId,rulesVersion:s.rulesVersion,expectedRevision:s.revision,requestId:id});
let base;
function setup(){
 if(base)return base;
 const start=createStartingWorld({campaignId:'peaceful-reserve',playerName:'Mira',region:'elaris',creation:{origin:'commoner',discipline:'soul'},progressionDifficulty:'high'});
 const site='sacred-site-hearth',shrine=start.mysticismSites[site],location=shrine.location;
 const design='continental-runic-pattern-expanded',artisan=who('runic');
 const inputs={actors:{},entities:{stone:{kind:'object',name:'Heat stone',summary:'A hearth core.',links:[{kind:'actor',id:artisan}]}},
  facts:{'fact-stone':{entityId:'stone',text:'The hearth core and its maker',kind:'fact',discovery:'narrative'}},runicSites:{stone:{location,pattern:design}}};
 for(const key of systems){
  const id=who(key),knowledge=key==='mysticism'?[shrine.fact]:key==='runic'?['fact-stone']:key==='covenant'?[start.spirits['root-echo'].fact]:[];
  inputs.actors[id]={controller:'world',location,mana:100,attribute:100,proficiency:0,knowledge,living:ordinaryHuman(id),agency:{personality:{ambition:65,diligence:70,caution:82,compassion:20,sociability:15},relationships:{},goals:[],memory:[],consents:[],shareable:[],carePolicy:'open'}};
  inputs[key+'Enroll']={[id]:{law:'foundation-'+key,...(key==='runic'?{talent:'B',focus:'inscription-control'}:{talent:{group:key,disciplines:[key],profile:'B'}})}};
 }
 const o=resolve(start,{...scope(start,'enroll'),intent:'gm-register',inputs},'gm');
 assert.equal(o.result.status,'committed',JSON.stringify(o.result));const s=o.state;
 const before=structuredClone(s);
 for(const [key,make,params] of [
  ['martial',historicalMC01,{realm:20,vital:100}],['arcane',historicalArcane,{circle:0,learnedSpells:[],stability:s.arcaneLaws['foundation-arcane'].stability}],
  ['soul',historicalSoul,{stage:8,su:2}],['dimensional',historicalDimensional,{attainment:1,sru:2,strain:0}],
  ['transmutation',historicalGenesis,{stage:1,gcu:2,metabolic:10,strain:0}],['covenant',historicalCovenant,{grade:1,spirit:'root-echo',cru:2,strain:0}],
  ['mysticism',historicalMysticism,{consecration:2,site,charge:1}],
  ['runic',historicalRunic,{order:9,learnedPatterns:[design],inscriptions:{stone:{charge:1}}}]
 ]){
  const id=who(key);
  Object.assign(s[key==='soul'?'souls':key][id],make(s,id,params,{registered:{entities:['stone'],runicSites:['stone']}},'fact-stone'));
  growEmbodiedHealth(before,s,id);growEndurance(before,s,id);const h=s.actors[id].living.health;if(h.maxStamina)h.stamina=h.maxStamina;
 }
 s.actors[who('arcane')].mana=4;
 for(const a of Object.values(s.actors))if(a.agency?.routine)a.agency.routine.nextAt=s.time+86400;
 validate(s);return base=s;
}
function turn(s,key){
 const id=who(key),q={...scope(s,'reserve-'+key+'-'+s.revision),actorId:id,intent:'npc-turn',targetId:id};
 const o=resolveCurrent(s,q,'world');assert.equal(o.result.status,'committed',JSON.stringify(o.result));
 const action=o.state.targets[o.result.npcAction.targetId];
 assert.ok(o.state.time>s.time);
 return {...o,action};
}
const values={martial:s=>s.martial[who('martial')].vital,arcane:s=>s.actors[who('arcane')].mana,soul:s=>s.souls[who('soul')].su,dimensional:s=>s.dimensional[who('dimensional')].sru,transmutation:s=>s.transmutation[who('transmutation')].gcu,covenant:s=>s.covenant[who('covenant')].cru,mysticism:s=>s.mysticism[who('mysticism')].charge,runic:s=>s.runicArtifacts.stone.charge};
test('each practitioner can restore a partly spent reserve during a peaceful turn through their own paid action',()=>{
 const s=setup();
 for(const [i,kind] of ['circulate','circulate','meditate','recover','generate-charge','resonate','prepare-rite','charge-core'].entries()){
  const key=systems[i],id=who(key),before=values[key](s),o=turn(s,key);
  assert.equal(o.action[key]?.kind,kind,key+' chose '+JSON.stringify(o.result.npcAction));
  assert.ok(before>0&&values[key](o.state)>before,key);
  if(i>=3)assert.ok(o.state.actors[id].mana<s.actors[id].mana,key);
  if(key==='transmutation')assert.ok(o.state.transmutation[id].metabolic<s.transmutation[id].metabolic);
  if(key==='covenant')assert.ok(o.state.covenant[id].strain>s.covenant[id].strain);
  if(key==='mysticism')assert.deepEqual(o.state.mysticismRequests,s.mysticismRequests);
  if(key==='runic')assert.equal(o.state.runicArtifacts.stone.owner,id);
  assert.equal(values[key](s),before);
 }
});

test('a weary practitioner rests, a charged one studies, and an urgent commitment wins over optional readiness',()=>{
 const s=structuredClone(setup()),id=who('soul'),a=s.actors[id],h=a.living.health,m=s.souls[id];
 a.agency.combatTactics=true;
 h.stamina=Math.floor(h.maxStamina/5);
 const rested=turn(s,'soul');
 assert.equal(rested.result.npcAction.intent,'rest');
 assert.ok(rested.state.actors[id].living.health.stamina>h.stamina);
 assert.equal(rested.state.souls[id].su,m.su);
 h.stamina=h.maxStamina;
 a.practiceLoad={at:s.time,load:57600};
 const breakTime=turn(s,'soul');
 assert.equal(breakTime.result.npcAction.intent,'rest');
 assert.ok(breakTime.state.actors[id].practiceLoad.load<a.practiceLoad.load);
 delete a.practiceLoad;
 m.su=nativeCapacity(s,id,'soul')-1;
 const study=turn(s,'soul');
 assert.equal(study.action.soul.kind,'study-refinement');
 assert.ok(study.state.souls[id].refinement>m.refinement);
 m.su=2;
 const recovered=turn(s,'soul');
 assert.equal(recovered.action.soul.kind,'meditate');
 const task='watch-crossing';
 s.targets[task]={location:a.location,progress:0,context:{actorId:id,description:'Check the road.',seconds:30,cost:0,dc:1,uses:1,requiresKnowledge:[],successFacts:[]}};
 a.agency.goals.push({id:task,targetId:task,intent:'attempt',motive:'duty',priority:95,done:false,repeat:false});
 validate(s);
 assert.equal(turn(s,'soul').result.npcAction.targetId,task);
});

test('real calendar time funds sustained recovery and respects the subsequent routine interval',()=>{
 const s=structuredClone(setup()),id=who('martial'),a=s.actors[id];
 a.agency.routine={interval:3600,nextAt:s.time};
 validate(s);
 const wait=(state,duration)=>{
  const q={...scope(state,'passage-'+state.time),intent:'wait',actorId:'a',targetId:'wait-'+(duration>3600?'period-':'')+duration};
  const out=resolveWithinTime(state,q,'player',state.time+duration,true,true);
  assert.equal(out.result.status,'committed',JSON.stringify(out.result).slice(0,300));
  assert.equal(out.state.time-state.time,duration);
  return out.state;
 };
 const tactical=structuredClone(s);
 tactical.actors[id].agency.combatTactics=true;
 const first=turn(s,'martial'),next=wait(s,3601);
 assert.equal(wait(tactical,3601).martial[id].vital,next.martial[id].vital);
 assert.ok(next.martial[id].vital>first.state.martial[id].vital);
 const result=Object.values(next.history).map(h=>h.result).find(r=>r.npcAction?.targetId===first.result.npcAction.targetId);
 assert.ok(result.sustained.sessions>1);
 assert.equal(next.martial[id].vital-s.martial[id].vital,result.sustained.sessions*(first.state.martial[id].vital-s.martial[id].vital));
 assert.equal(next.actors[id].agency.routine.nextAt,result.concurrent.completedAt+3600);
 const split=wait(wait(s,1800),1801);
 assert.equal(split.martial[id].vital,next.martial[id].vital);
 assert.equal(split.actors[id].agency.routine.nextAt,next.actors[id].agency.routine.nextAt);
 validate(next);validate(split);
});

test('safety work respects native headroom and pays from the practitioner’s own food and mana',()=>{
 const s=structuredClone(setup());
 for(const key of ['dimensional','covenant','transmutation']){
  const id=who(key),m=s[key][id],l=s[key+'Laws'][m.law];
  m.strain=(l.maxStrain??l.strain)-1;
  const out=turn(s,key);
  assert.equal(out.action[key].kind,key==='dimensional'?'stabilize':'regulate');
  assert.ok(out.state[key][id].strain<m.strain);
  assert.ok(out.state.actors[id].mana<s.actors[id].mana);
 }
 const biologist=who('transmutation'),m=s.transmutation[biologist],food=s.transmutationLaws[m.law].nutrient;
 m.strain=0;m.metabolic=0;
 s.goods.stocks[biologist]={[food]:1};
 const nourished=turn(s,'transmutation');
 assert.equal(nourished.action.transmutation.kind,'nourish');
 assert.ok(nourished.state.transmutation[biologist].metabolic>0);
 assert.equal(nourished.state.goods.stocks[biologist][food]??0,0);
 const smith=who('runic');s.actors[smith].mana=0;
 const replenished=turn(s,'runic');
 assert.equal(replenished.result.npcAction.intent,'rest');
 assert.ok(replenished.state.actors[smith].mana>0);
 assert.equal(replenished.state.runicArtifacts.stone.charge,1);
 assert.equal(turn(replenished.state,'runic').action.runic.kind,'charge-core');
 validate(s);
});

// A background occupation can have a long routine interval. Only a
// witnessed assault creates a combat decision inside that interval.
function challenged(key,policy,controlled=false){
 const s=structuredClone(setup()),id=who(key),a=s.actors[id];
 if(key==='arcane'){
  const before=structuredClone(s);
  Object.assign(s.arcane[id],historicalArcane(s,id,{circle:1,learnedSpells:['academy-flame-lance']}));
  growEndurance(before,s,id);growEmbodiedHealth(before,s,id);a.mana=nativeCapacity(s,id,key);
 }
 a.agency.routine={interval:3600,nextAt:s.time+3600};
 if(policy!==undefined)a.agency.combatTactics=policy;
 s.actors.a.location=a.location;
 s.targets.challenge={location:a.location,progress:0,
  context:{actorId:'a',description:'A sudden lunge at the crossing',dc:1,cost:0,seconds:5,uses:1,requiresKnowledge:[],successFacts:[]},
  combat:{kind:'strike',opponent:id,damageKind:'kinetic',damage:5,...(controlled?{forceCap:1}:{})}};
 const attack={...scope(s,'challenge'),actorId:'a',intent:'attempt',targetId:'challenge'};
 const o=resolveCurrent(s,attack,'player');
 assert.equal(o.result.status,'committed',JSON.stringify(o.result).slice(0,250));
 assert.equal(o.state.actors[id].agency.memory.at(-1).actorId,'a');return o.state;
}
const respond=(s,id)=>({...scope(s,'answer-'+s.revision),actorId:id,intent:'npc-turn',targetId:id});
for(const key of systems)test(key+' can defend itself between shifts without a standing combat policy',()=>{
 const s=challenged(key),id=who(key),q=respond(s,id),snap=JSON.stringify(s);
 assert.equal(s.actors[id].agency.combatTactics,undefined);
 const preview=inspectNpcCombatPreparation(s,id,'gm').tactics;
 assert.ok(preview?.preferred);
 const {state:t,result:r}=resolveCurrent(s,q,'world');
 assert.equal(r.status,'committed',JSON.stringify(r).slice(0,240));
 assert.equal(t.time-s.time,preview.preferred.seconds);
 const target=t.targets[r.npcAction.targetId];
 assert.equal(preview.preferred.kind,target.combat?.kind??target[key]?.kind);
 assert.equal(t.actors[id].agency.combatTactics,undefined);
 assert.equal(JSON.stringify(s),snap);
 assert.deepEqual(resolveCurrent(t,q,'world').result,r);
 const next=resolveCurrent(t,respond(t,id),'world');
 if(key==='runic'){
  assert.equal(target.runic.kind,'charge-core');
  assert.equal(next.result.status,'committed');
  assert.ok(next.result.combat);
  const u=next.state;
  assert.equal(resolveCurrent(u,respond(u,id),'world').result.reason,'routine-not-due');
  validate(u);
 }else assert.equal(next.result.reason,'routine-not-due');
 validate(t);
});
test('a disabled combat policy and a stale assault do not interrupt the routine',()=>{
 const id=who('martial'),s=challenged('martial',false);
 assert.equal(inspectNpcCombatPreparation(s,id,'gm').tactics,undefined);
 assert.equal(resolveCurrent(s,respond(s,id),'world').result.reason,'routine-not-due');
 const old=challenged('martial');old.time+=91;
 assert.equal(inspectNpcCombatPreparation(old,id,'gm').tactics,undefined);
 assert.equal(resolveCurrent(old,respond(old,id),'world').result.reason,'routine-not-due');
});

test('a deliberately measured blow remains a memory without authorising an unrestricted response',()=>{
 const id=who('martial'),s=challenged('martial',undefined,true);
 assert.ok(['attacked-hit','attacked-miss'].includes(s.actors[id].agency.memory.at(-1).outcome));
 assert.equal(inspectNpcCombatPreparation(s,id,'gm').tactics,undefined);
 assert.equal(resolveCurrent(s,respond(s,id),'world').result.reason,'routine-not-due');
 s.actors[id].agency.routine.nextAt=s.time;
 assert.equal(inspectNpcCombatPreparation(s,id,'gm').tactics,undefined);
 const {state,result}=resolveCurrent(s,respond(s,id),'world');
 assert.equal(result.status,'committed');
 assert.equal(result.combat,undefined);
 validate(state);
});

for(const key of systems)test(key+' can pay to shield an accepted party leader between shifts',()=>{
 const start=structuredClone(setup()),id=who(key),ally=start.actors[id],place=ally.location;
 const enemy=who(key==='arcane'?'soul':'arcane');
 start.actors.a.location=place;
 ally.agency.personality.compassion=72;
 ally.agency.relationships.a={trust:80,respect:50,affection:30,fear:0,resentment:0,loyalty:40,dependence:0,compatibility:40};
 ally.living.health.hp=ally.living.health.maxHp;
 start.targets.invitation={location:place,progress:0,social:{npc:id,kind:'greet',seconds:2}};
 start.targets.volley={location:place,progress:0,context:{actorId:enemy,description:'A hail of sparks',dc:1,cost:1,seconds:2,uses:1,requiresKnowledge:[],successFacts:[]},
  combat:{kind:'strike',opponent:'a',damageKind:'magical',damage:36,repeatable:true}};
 const invited=resolveCurrent(start,{...scope(start,'invite'),actorId:'a',intent:'interact',targetId:'invitation',
  inputs:{purpose:'invite-party',utterance:'Will you walk with me?'}},'player');
 assert.equal(invited.result.social?.party?.kind,'accepted',JSON.stringify(invited.result).slice(0,180));
 const shot=s=>resolveCurrent(s,{...scope(s,'attack-'+s.revision),actorId:enemy,intent:'attempt',targetId:'volley'},'gm');
 const first=shot(invited.state);
 assert.equal(first.result.status,'committed',first.result.reason);
 const s=first.state,preview=inspectNpcCombatPreparation(s,id,'gm').tactics?.preferred;
 assert.equal(preview?.mode,'cover');
 const q=respond(s,id),{state:t,result:r}=resolveCurrent(s,q,'world');
 assert.equal(r.status,'committed',r.reason);
 assert.equal(r.combat.ally,'a');assert.equal(r.combat.against,'magical');
 assert.ok(r.staminaDelta<0||r.manaDelta<0);
 assert.equal(t.actors.a.mana,s.actors.a.mana);
 assert.deepEqual(resolveCurrent(t,q,'world').result,r);
 const hit=shot(t);
 assert.equal(hit.result.combat.coordination.cover,id);
 assert.equal(hit.result.combat.coordination.absorbed,9);
 assert.equal(hit.state.actors[id].combatTeam,undefined);
 validate(hit.state);
});

// Sustained contact against an opponent whose trained body resists the
// ordinary fallback. Every new assault closes an unexploited feint. The
// practitioner still chooses and pays for every response independently.
function prolonged(key){
 const s=structuredClone(setup()),before=structuredClone(s),id=who(key),npc=s.actors[id],a=s.actors.a;
 registerMartial(s,{martialEnroll:{a:{law:'foundation-martial',talent:{group:'martial',disciplines:['martial'],profile:'B'}}}});
 Object.assign(s.martial.a,historicalMC01(s,'a',{realm:24,adaptedRealm:'glassreach-realm',vital:100}));
 if(key==='arcane'){
  Object.assign(s.arcane[id],historicalArcane(s,id,{circle:1,learnedSpells:['academy-flame-lance']}));
  npc.mana=nativeCapacity(s,id,key);
 }
 for(const actor of ['a',id]){
  growEmbodiedHealth(before,s,actor);growEndurance(before,s,actor);
  const h=s.actors[actor].living.health;h.hp=h.maxHp;h.stamina=h.maxStamina;
 }
 Object.assign(npc.agency,{routine:{interval:1,nextAt:0},combatTactics:true});
 Object.assign(npc.agency.personality,{ambition:96,diligence:90,caution:20});
 const location=a.location=npc.location;
 a.combatCoordinates={location,x:0,y:0};npc.combatCoordinates={location,x:2,y:0};
 a.attribute=100;a.proficiency=5;
 s.targets.sparks={location,progress:0,
  context:{actorId:'a',description:'Cast sparks across the ford.',dc:1,cost:1,seconds:20,uses:1,requiresKnowledge:[],successFacts:[]},
  combat:{kind:'strike',opponent:id,damageKind:'magical',damage:Math.ceil(npc.living.health.hp/80),repeatable:true}};
 return s;
}
for(const key of systems)test(key+' reconsiders a broken opening during a prolonged exchange',ctx=>{
 let s=prolonged(key);
 const id=who(key),start=s.time,choices=[];
 for(let i=0;i<5;i++){
  const out=resolveCurrent(s,{...scope(s,'spark-'+s.revision),actorId:'a',intent:'attempt',targetId:'sparks'},'player');
  assert.equal(out.result.status,'committed',out.result.reason);
  assert.equal(out.state.actors.a.mana,s.actors.a.mana-1);
  s=out.state;
  if(key==='soul'&&i===1){
   // A feint costs two. A quick strike through this body costs 34
   // before combination effort. A late shift also loses the opening.
   const spent=structuredClone(s);spent.actors[id].living.health.stamina=36;
   const late=structuredClone(s);late.actors[id].agency.routine.interval=3;
   for(const blocked of [spent,late])assert.notEqual(turn(blocked,key).result.combat?.mode,'feint');
  }
  const {state:t,result:r,action}=turn(s,key);
  if(key==='soul'&&i===1)assert.equal(r.combat.mode,'feint');
  const name=r.combat?.mode??r.combat?.kind??action[key]?.kind;
  assert.ok(name);
  if(choices.at(-1)==='feint'){
   assert.notEqual(name,'feint');
   assert.equal(r.combat?.combination,undefined);
  }
  assert.equal(s.actors[id].living.health.stamina+(r.staminaDelta??0),t.actors[id].living.health.stamina);
  assert.equal(s.actors[id].mana+r.manaDelta,t.actors[id].mana);
  choices.push(name);
  s=t;
 }
 assert.ok(s.time-start>90);
 assert.ok(choices.includes('strike'));
 assert.ok(choices.filter(x=>x==='feint').length<=1);
 if(key==='runic')assert.ok(choices.includes('charge-core'));
 if(key==='martial')assert.ok(choices.includes('circulate'));
 ctx.diagnostic(JSON.stringify({key,elapsed:s.time-start,choices}));
 validate(s);
});
