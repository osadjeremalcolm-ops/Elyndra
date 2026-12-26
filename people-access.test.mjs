import test from 'node:test';
import assert from 'node:assert/strict';
import {currentFixture,nativeProgressionOptions,resolveCurrent,validate} from './engine.mjs';
import {emptyWorld} from './world-registry.mjs';
import {mortalBody} from './species.mjs';
import {mortalDisciplines} from './world-inheritance.mjs';
import {createStartingWorld} from './starting-world.mjs';
import {resolveStartingIdentity,resolveEstablishedIdentity,validateCreation} from './starting-character.mjs';
import {regions} from './starting-world-data.mjs';
import {closeTraining} from './close-combat.mjs';

const request=(s,intent,fields)=>({requestId:'path-'+s.revision,campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,intent,...fields});
const gm=(s,intent,inputs)=>resolveCurrent(s,request(s,intent,{inputs}),'gm');
const act=(s,intent,targetId)=>resolveCurrent(s,request(s,intent,{actorId:'a',targetId}),'player');
const committed=out=>{
 assert.equal(out.result.status,'committed',JSON.stringify(out.result));
 validate(out.state);return out.state;
};
const refused=(s,out)=>{
 assert.equal(out.result.status,'rejected');assert.equal(out.state,s);
};
let studyWorld;
const opening=()=>studyWorld??=createStartingWorld({campaignId:'builder-study',playerName:'Tal',playerAge:30,region:'asteria',creation:{origin:'commoner',race:'builder',discipline:'runic'}});
const fresh=(race,discipline,seed=91)=>resolveStartingIdentity({seed,playerName:'Tal',playerAge:40,region:'asteria',creation:{origin:'commoner',race,discipline}},regions);

test('all eight paths remain open to existing peoples and delegated Builder starts draw only possible paths',()=>{
 for(const race of ['human','elf','orc','beastfolk','dwarf','dragonkin','halfling','goblin']){
  for(const system of mortalDisciplines){
   const {creation}=fresh(race,system);
   validateCreation(creation,'asteria',40,regions);
   assert.equal(creation.discipline,system);
  }
 }
 for(const system of mortalDisciplines.filter(x=>x!=='runic')){
  assert.throws(()=>fresh('builder',system),/discipline unavailable/);
 }
 const draws=Array.from({length:32},(_,i)=>fresh('builder','random',i*1009).creation.discipline);
 assert.deepEqual(new Set(draws),new Set(['none','runic']));
});

test('a Runic body can fight and learn without opening Martial cultivation or its guided proofs',()=>{
 const s=currentFixture('builder-fighting');s.world=emptyWorld('gm');
 s.actors.a.living=mortalBody('Tal','builder');
 Object.assign(s.actors.a.living.health,{stamina:100,maxStamina:100});
 s.targets.drill={location:'yard',progress:0,context:{actorId:'a',description:'Contested free hand drill',check:{skill:'unarmed'},dc:12,cost:1,seconds:5,uses:1,requiresKnowledge:[],successFacts:[]}};
 const lesson={law:'guided-practice-v1',discipline:'martial',capability:'open-reserve',minimumCP:0};
 s.targets.condition={location:'yard',progress:0,nativePractice:{...lesson,baseCP:1}};
 s.targets.prove={location:'yard',progress:0,nativeChallenge:{...lesson,kind:'demonstrate',cost:1,seconds:1,dc:1}};
 const n=committed(act(s,'attempt','drill'));
 assert.ok(closeTraining(n,'a','unarmed').practice>0);
 assert.equal(n.martial?.a,undefined);
 for(const [intent,key] of [['practice','condition'],['demonstrate','prove']]){
  const out=act(n,intent,key);refused(n,out);
  assert.equal(out.result.reason,'discipline-unavailable');
 }
 const forged=structuredClone(n);
 forged.actors.a.living.competence=[{discipline:'soul',capability:'channel',cp:2}];
 assert.throws(()=>validate(forged),/incompatible personal practice/);
});

test('lessons, later enrollment, population and persisted hybrids use the same access rule',()=>{
 const s=opening();
 const options=nativeProgressionOptions(s,'a','player');
 const warm=options.find(x=>x.targetId==='continental-runic-warm');
 assert.ok(warm);assert.ok(!options.some(x=>x.intent==='cultivate-soul'));
 const studied=committed(act(s,warm.intent,warm.targetId));
 assert.equal(studied.time-s.time,warm.seconds);
 assert.ok(studied.runic.a.study['thermal-warm']>0);
 const denied=act(studied,'cultivate-soul','asteria-soul-awaken');
 refused(studied,denied);assert.equal(denied.result.reason,'discipline-unavailable');
 const base={location:'asteria-capital',count:1,race:'builder'};
 refused(s,gm(s,'gm-populate',{...base,discipline:'soul'}));
 const newResident=gm(s,'gm-populate',{...base,discipline:'runic'});
 const pop=committed(newResident),[id]=newResident.result.world.population;
 assert.equal(pop.runic[id].order,0);
 assert.equal(pop.actors[id].living.race,'builder');
 const enroll=actor=>({soulEnroll:{[actor]:{law:'foundation-soul',talent:{group:'soul',disciplines:['soul']}}}});
 for(const actor of ['a',id])refused(pop,gm(pop,'gm-register',enroll(actor)));
 const peer=gm(pop,'gm-populate',{...base,race:'elf',discipline:'runic'});
 const other=committed(peer),[elf]=peer.result.world.population;
 const hybrid=committed(gm(other,'gm-register',enroll(elf)));
 assert.ok(hybrid.runic[elf]&&hybrid.souls[elf]);
 hybrid.actors[elf].living.race='builder';
 assert.throws(()=>validate(hybrid),/incompatible personal discipline/);
});

test('custom bodies constrain delegated openings and local arrivals before the draw',()=>{
 const race='people-crystal',location='asteria-capital',fact='fact-'+race;
 const definition={name:'Crystal',adultYears:20,typicalLifespan:100,startingAgeLimit:150,
  baseHP:100,kinetic:0,environment:0,functions:[],settlements:{[location]:10000},nativeWorld:'elyndra-world',fact,
  people:{origin:'Grown from a shard of the First Mirror.',paths:['dimensional','soul']}};
 const s=committed(gm(opening(),'gm-register',{
  entities:{[race]:{kind:'species',name:definition.name,summary:definition.people.origin,links:[]}},
  facts:{[fact]:{entityId:race,text:'A community has settled in Asteria.',kind:'fact',discovery:'narrative'}},
  mortalSpecies:{[race]:definition}
 }));
 const arrivals={race:'random',location,count:3};
 const introduced=gm(s,'gm-populate',{...arrivals,discipline:'martial'}),n=committed(introduced);
 for(const actor of introduced.result.world.population){
  assert.ok(!['builder',race].includes(n.actors[actor].living.race));
  assert.ok(n.martial[actor]);
 }
 const welcomed=gm(s,'gm-populate',{...arrivals,discipline:'soul'}),residents=committed(welcomed);
 assert.ok(welcomed.result.world.population.some(actor=>residents.actors[actor].living.race===race));
 const start=(race,discipline,seed)=>resolveEstablishedIdentity(s,{location,playerName:'Tal',playerAge:30,
  creation:{race,discipline,origin:'commoner'}},seed,[],true).creation;
 assert.throws(()=>start(race,'martial',10),e=>e.originField==='discipline');
 assert.equal(start(race,'soul',10).discipline,'soul');
 for(let i=1;i<18;i++){
  assert.ok(!['builder',race].includes(start('random','martial',i).race));
  assert.ok(['soul','dimensional','none'].includes(start(race,'random',i).discipline));
 }
});

test('a generated Builder ancestor can complete the original family legacy through Runic proof',()=>{
 const s=createStartingWorld({campaignId:'builder-ancestry',playerName:'Tal',region:'valedorn',playerAge:23,
  creation:{race:'builder',house:'house-thornefield',origin:'noble-descendant',discipline:'none'},generatedWorld:true});
 const id='thornefield-ancestor';
 assert.equal(s.actors[id].living.race,'builder');
 assert.equal(s.targets['thornefield-prelude-proof'].nativeChallenge.discipline,'runic');
 assert.ok(s.lifecycles[id].death);
 assert.equal(s.divinities['thornefield-patron'].mortal,id);
 assert.equal(s.souls?.[id],undefined);
});

test('authored affinities use each native law and sustained fatigue without duplicating aptitude or path ownership',async()=>{
 const {studyQuote}=await import('./practice-recovery.mjs');
 const before=opening(),race='people-sky',fact='fact-sky',location='asteria-capital';
 const definition={name:'Skywrights',adultYears:18,typicalLifespan:180,startingAgeLimit:200,
  baseHP:98,kinetic:0,environment:0,functions:[],settlements:{[location]:12},nativeWorld:'elyndra-world',fact,
  people:{origin:'Sailmakers of a floating city.',affinities:mortalDisciplines,ways:{arts:'Knots that cast the shadows of birds.'}}};
 const data={entities:{[race]:{kind:'species',name:definition.name,summary:'People of the high sky',links:[]}},
  facts:{[fact]:{entityId:race,text:'A sail crossed the moon.',kind:'fact',discovery:'narrative'}},mortalSpecies:{[race]:definition}};
 for(const invalid of [{paths:[]},{affinities:['godhood']},{paths:['soul']},{paths:['arcane','arcane']},
   {paths:['runic'],affinities:['runic'],expressions:{martial:'No.'}},{aptitude:'SS'},{sustenance:'energy'}]){
  const inputs=structuredClone(data);Object.assign(inputs.mortalSpecies[race].people,invalid);
  refused(before,gm(before,'gm-register',inputs));
 }
 const s=committed(gm(before,'gm-register',data));
 const lessons={martial:'condition',arcane:'study-principle',runic:'study-glyph',soul:'study-perception',dimensional:'study',transmutation:'study',covenant:'study',mysticism:'study-liturgy'};
 for(const key of mortalDisciplines){
  const q={actorId:'a',intent:'cultivate-'+key},field=['transmutation','covenant'].includes(key)?'studyGain':'gain';
  const plan={t:{[key]:{law:'foundation-'+key,kind:lessons[key],effort:1,amount:1}},[key]:{[field]:10,sustainedRemaining:3000}};
  const quote=(body,load=0)=>{
   const learner={...s.actors.a,living:mortalBody('Student',body,undefined,undefined,s),practiceLoad:{at:s.time,load}};
   return studyQuote({...s,actors:{...s.actors,a:learner}},q,plan);
  };
  const ordinary=quote('human')(1),fluent=quote(race)(1);
  assert.ok(ordinary.load>0,key);
  assert.equal(fluent.load*8,ordinary.load*7,key);
  assert.equal(fluent.gain,ordinary.gain,key);
  const start=21600-fluent.load;
  assert.equal(quote(race,start)(2).gain,fluent.gain+quote(race,start+fluent.load)(1).gain,key);
  assert.equal(quote(race,start)(2).load,21600+fluent.load,key);
  for(const [ancestry,paths] of [['orc',['martial','transmutation']],['elf',['arcane','covenant']]])
   assert.equal(quote(ancestry)(1).load,(paths.includes(key)?fluent:ordinary).load,key);
 }
});

test('personified lineages keep a real species reference without a second body or automatic bond',async()=>{
 const {gmContext}=await import('./world-registry.mjs');
 const s=opening(),beastOrigin=Object.keys(s.wildSpecies)[0];
 const def={race:'beastfolk',name:'Reed walkers',functions:['swim-current'],beastOrigin};
 const register=x=>gm(s,'gm-register',{mortalSubtypes:{'reed-walker':x}});
 refused(s,register({...def,race:'human'}));
 refused(s,register({...def,beastOrigin:'unknown'}));
 const registered=committed(register(def));
 const result=gm(registered,'gm-populate',{location:'asteria-capital',count:1,race:def.race,subtype:'reed-walker'});
 const n=committed(result),[id]=result.result.world.population;
 const x=gmContext(n,'gm',id,{peoples:{}}).peoples.people[0];
 assert.equal(x.beastAncestry.species,beastOrigin);
 assert.deepEqual(x.race.naturalCapabilities,['swim-current']);
 assert.equal(n.actors[id].wildlife,undefined);
 assert.equal(n.covenant?.[id],undefined);
});

test('ordinary food is not a stamina potion for self-sustaining bodies',async()=>{
 const {contextualConsumption}=await import('./field-items.mjs');
 const {prepareCare}=await import('./physical-health.mjs');
 const s=currentFixture(),a=s.actors.a;
 a.living=mortalBody('Tal','human');
 const item='trail-rations';s.goods={items:{[item]:{kind:'food',name:'Rations',functionalProperties:{'food-stamina':6,'consume-seconds':60}}},stocks:{a:{[item]:1}}};
 const q={actorId:'a',intent:'eat'},meal=contextualConsumption(s,'a',item,'eat');
 assert.ok(meal);
 a.living=mortalBody('Tal','builder');
 assert.equal(contextualConsumption(s,'a',item,'eat'),null);
 assert.equal(prepareCare(s,a,meal.target,q,'player').reason,'incompatible-sustenance');
 assert.equal(s.goods.stocks.a[item],1);
});
