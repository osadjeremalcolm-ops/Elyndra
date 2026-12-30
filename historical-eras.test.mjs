import {test} from 'node:test';
import assert from 'node:assert/strict';
import {chooseHistoricalEra,applyEraDefinitions,eraTalent,eraCulture,historicalWorldBatch,historicalOriginBatches,localHistoricalFacts,conventionalGuildCurriculum,historicalSpatialRoute,conventionalMartialPreparationHours,historicalPracticeHours,historicalGuildCurriculum,historicalGuildMartialRealm,specialistBiography} from './historical-eras.mjs';
import {prepareStartingWorld,finishStartingWorld} from './starting-world.mjs';
import {validate,resolve} from './engine.mjs';
import {personalManifestations} from './personal-manifestations.mjs';
import {nativeCapacity} from './personal-reserves.mjs';
import {resourceHistory,resourceProfile} from './resource-mastery.mjs';
import {frontierEra} from './historical-societies.mjs';
import {eraCivilisationPlans} from './historical-civilisations.mjs';
import {calendarDate,localCalendarDate} from './immersion.mjs';
import {racialProfile,YEAR} from './species.mjs';
import {mcRealm} from './martial-mc01.mjs';
import {nativeLesson,mentorshipGoals} from './professions.mjs';
import {priorSacredPractice} from './historical-devotions.mjs';
import {frontierPractice} from './frontier-customs.mjs';

test('regional expressions respect arrival, local knowledge, personal choices and sacred permission',()=>{
 const region='seeded-frontier-1',location=region+'-town',custom=frontierPractice(0,1,'river marsh'),bio='fact-study';
 const s={embodiedAscension:true,worldScopes:{[region]:{kind:'region',locations:[location]}},world:{entities:{},facts:{
  [custom.custom]:{kind:'fact',discovery:'narrative',entityId:region,text:custom.practice}
 }}};
 function develop(name,arrival,remaining=1){
  const actor={location,knowledge:[bio],living:{name},agency:{personality:{ambition:50,caution:70,diligence:80}}};
  const b={actors:{student:actor},facts:{[bio]:{text:'A year of study.'}},targets:{},backgrounds:{student:{events:[
   {fact:'fact-student-arrival',ageSeconds:arrival*YEAR},{fact:bio,ageSeconds:23*YEAR}
  ]}}};
  const plan=specialistBiography(s,b,'student',bio,'soul',{native:{stage:2},remaining});
  return {actor,b,plan};
 }
 const students=['Ria','Rin','Rio','Ril'].map(name=>develop(name,19));
 const local=students.find(x=>x.actor.knowledge.includes(custom.custom));
 assert.ok(local);assert.ok(students.some(x=>!x.actor.knowledge.includes(custom.custom)));
 const name=local.actor.living.name,newcomer=develop(name,24),novice=develop(name,19,0);
 assert.match(local.b.facts[bio].text,/Blue Seat/);
 assert.match(local.plan.personalArts[0].design.appearance,/empty ferry seat/);
 assert.equal(newcomer.actor.knowledge.includes(custom.custom),false);
 assert.equal(novice.plan.personalArts,undefined);assert.deepEqual(novice.actor.knowledge,[bio]);
 assert.deepEqual(local.plan.native,newcomer.plan.native);
 assert.deepEqual(local.b.targets,newcomer.b.targets);
 assert.deepEqual(local.b.targets['student-read-echo'].soulAccess,{law:'foundation-soul',minimum:2,su:1});
 const temple={actors:{keeper:{location:'temple',knowledge:['fact-choir'],agency:{personality:{caution:70}}}},
  organisations:{choir:{members:{keeper:{role:'member'}}}},entities:{choir:{name:'Ember Choir'}},targets:{},
  historicalAttainment:{keeper:{fact:bio,native:{mysticism:{consecration:6,site:'vigil'}}}},
  mysticismEnroll:{keeper:{law:'local'}}};
 priorSacredPractice(s,temple,'keeper','fact-vigil');
 assert.match(temple.historicalAttainment.keeper.personalArts[0].design.appearance,/Ember Choir/);
 assert.deepEqual(temple.targets['keeper-echo'].mysticismUse,{law:'local',site:'vigil',mode:'manifestation'});
 assert.ok(temple.targets['keeper-echo-petition']);
});

// Generated guild titles no longer guarantee a high supernatural rank.
// Verify each actual generated biography against its native preparation
// budget, and keep the previous era's population and institution checks.
function checkGuildAttainment(s,id,annualHours){
 const actor=s.actors[id],age=s.lifecycles[id].ageSeconds/YEAR;
 const biography=s.backgrounds[id].events.find(x=>x.fact==='fact-'+id+'-biography');
 const budget=Math.max(0,biography.ageSeconds/YEAR-racialProfile(actor.living.race??'human',s).adultYears)*annualHours*(50+actor.agency.personality.diligence/2)/100;
 assert.ok(biography.ageSeconds<=age*YEAR);
 const system=['martial','arcane','soul','runic','dimensional','transmutation'].find(k=>s[k==='soul'?'souls':k]?.[id]);
 assert.ok(system,id);
 const profile=actor.living.development.potential.find(p=>p.disciplines.includes(system))?.profile;
 assert.ok(profile,id);
 if(system==='martial'){
  const m=s.martial[id],rank=m.mc01?mcRealm(m):m.proofs.length+(m.awake?1:0);
  const hours=conventionalMartialPreparationHours(s.martialLaws[m.law],profile,'physical-architecture',s.martialTechniques);
  const advanced=actor.knowledge.some(k=>s.world.facts[k]?.text.includes('Their biography includes advanced study with established practitioners'));
  assert.ok(rank<=(advanced?22:13)&&hours[rank]<=budget,JSON.stringify({id,system,rank,profile,budget,advanced}));
  assert.equal(m.mc01?.apex?.adaptedRealm,undefined);
 }else{
  const m=s[system==='soul'?'souls':system][id],rank=['soul','dimensional','transmutation'].includes(system)?m.proofs.length:system==='arcane'?m.circle:m.order,key=system==='soul'||system==='transmutation'?'stage':system==='arcane'?'circle':system==='dimensional'?'attainment':'order';
  if(rank<1&&['soul','dimensional','transmutation'].includes(system)||rank<0&&system==='arcane')return;
  const focus={arcane:'comprehension',soul:'spiritual-perception',runic:'glyph-comprehension',dimensional:'perception',transmutation:'regulation'}[system];
  const entry=conventionalGuildCurriculum(s,system,profile,focus,system==='dimensional'?historicalSpatialRoute(s,actor.location):null).find(x=>x.native[key]===rank);
  assert.ok(entry&&entry.hours<=budget,JSON.stringify({id,system,rank,profile,budget,entry}));
  for(const name of system==='arcane'?Object.keys(m.spells):system==='runic'?Object.keys(m.patterns):[]){
   const manual=(system==='arcane'?s.arcaneSpells[name]:s.runicPatterns[name]).manual;
   if(manual)assert.ok(actor.knowledge.includes(manual));
  }
 }
}

test('historical working-life preparation uses actual regional access and individual diligence',()=>{
 const conditions={masters:'abundant',education:'scarce',provisions:'scarce',conflict:'abundant'};
 const full=historicalPracticeHours(20,conditions),half=historicalPracticeHours(20,conditions,0),ordinary=historicalPracticeHours(20,conditions,50);
 assert.equal(half,full/2);assert.equal(ordinary,full*0.75);assert.equal(historicalPracticeHours(-1,conditions,90),0);
 assert.ok(full<historicalPracticeHours(20,{masters:'abundant'}));
});

test('historical era selection is seeded, open to coherent authored combinations and preserves legacy fixtures',()=>{
 assert.equal(chooseHistoricalEra(1),null);
 assert.deepEqual(chooseHistoricalEra(42,'random'),chooseHistoricalEra(42,'random'));
 assert.ok(new Set(Array.from({length:64},(_,i)=>chooseHistoricalEra(i,'random').name)).size>1);
 assert.throws(()=>chooseHistoricalEra(1,{name:'Bad',year:3,aether:'unlimited'}));
 const custom=chooseHistoricalEra(2,{name:'Age of the Broken Towers',year:13,technical:'abundant',aether:'scarce'});
 assert.equal(custom.technical,'abundant');assert.notEqual(eraCulture(chooseHistoricalEra(2,'war')).value,eraCulture(chooseHistoricalEra(2,'enlightenment')).value);assert.equal(custom.aether,'scarce');
 const ordinary={rng:4},rare={rng:4};
 const count=(rng,era)=>Array.from({length:1000},()=>eraTalent(rng,era)).filter(x=>['S','SS'].includes(x)).length;
 assert.ok(count(rare,chooseHistoricalEra(2,'geniuses'))>count(ordinary,chooseHistoricalEra(2,'concord')));
});
test('native instruction changes at authored opportunities without altering proof, cost, rank or unrelated attacks',()=>{
 const make=()=>({targets:{study:{arcane:{kind:'study-principle',seconds:300,effort:2,dc:8}},soul:{soul:{kind:'meditate',seconds:600,effort:2}},runic:{runic:{kind:'study-glyph',seconds:300}},attack:{arcaneUse:{seconds:3}}},entities:{market:{}},stocks:{market:{'genesis-nutrient-fruit':20}}});
 const golden=applyEraDefinitions(make(),chooseHistoricalEra(1,'cultivation')),scarce=applyEraDefinitions(make(),chooseHistoricalEra(1,'withering')),tech=applyEraDefinitions(make(),chooseHistoricalEra(1,'enlightenment'));
 assert.equal(golden.targets.study.arcane.seconds,60);assert.equal(scarce.targets.study.arcane.seconds,1500);
 assert.equal(golden.targets.study.arcane.effort,2);assert.equal(golden.targets.soul.soul.seconds,120);
 assert.equal(tech.targets.runic.runic.seconds,60);assert.equal(golden.targets.attack.arcaneUse.seconds,3);
 assert.equal(golden.stocks.market['genesis-nutrient-fruit'],100);assert.equal(scarce.stocks.market['genesis-nutrient-fruit'],4);
});
test('a real staged non-Concord world keeps its actual era, native curriculum and known annals after finalisation',()=>{
 const d=prepareStartingWorld({campaignId:'historical-era-test',seed:489137,worldRegion:'asteria',physicalEndurance:false,era:'cultivation'});
 assert.equal(calendarDate(d.state).era,'Golden Age of Cultivation');
 assert.equal(d.state.actors.a.living.name,'Reserved player slot');
 const masters=Object.keys(d.state.actors).filter(k=>k.startsWith('era-master-'));assert.ok(masters.length>=12);
 assert.ok(masters.some(k=>d.state.arcane[k]?.circle>=1));assert.ok(masters.some(k=>d.state.souls[k]?.proofs.length>=1));
 for(const id of masters){
  checkGuildAttainment(d.state,id,480);
  const s=d.state,actor=s.actors[id],duty=actor.agency.goals.find(g=>g.intent==='work'),peer=duty.targetId.slice(0,-'-livelihood'.length),contact='fact-'+id+'-guild-contact',peerContact='fact-'+peer+'-guild-contact';
  assert.ok(s.actors[peer].knowledge.includes(contact));assert.ok(actor.knowledge.includes(peerContact));
  assert.ok(actor.agency.shareable.includes(contact));assert.ok(s.actors[peer].agency.shareable.includes(contact));
  assert.equal(s.world.facts[contact].entityId,'person-'+id);
  assert.ok(!s.actors[peer].knowledge.includes('fact-'+id+'-biography'));assert.ok(!s.actors.a.knowledge.includes(contact));
  assert.equal(actor.location,s.actors[peer].location);
  // Each specialist forms a private opinion. A guild introduction
  // establishes neither dependence nor reciprocal friendship.
  assert.equal(actor.agency.relationships[peer].dependence,0);
  assert.equal(s.actors[peer].agency.relationships[id],undefined);
 }
 // Generated colleagues can use the same local native lesson owner.
 // Do not grant knowledge, change aptitude, or author a teacher proof.
 // Historical workers can already have completed their authored
 // introductory exercises. Test the actual current native studies, not
 // an assumption that at least one randomly generated pair is a novice.
 const s0=d.state;
 // These are generated biographies, including the local worker and the
 // school faculty. No demonstration, activation or free artifact at birth.
 const arts=masters.flatMap(id=>personalManifestations(s0,id));
 for(const [system,form] of [['martial','body'],['arcane','projection'],['soul','personal'],['dimensional','mark'],['transmutation','anatomy']])
  assert.ok(arts.some(x=>x.discipline===system&&x.foundation.form===form),system);
 for(const art of arts.filter(x=>x.discipline==='arcane'))assert.equal(art.uses,0);
 assert.ok(arts.some(x=>x.discipline==='martial'&&x.stage==='Emerging · Stabilised'));
 assert.ok(personalManifestations(s0,'seeded-frontier-1-school-faculty').length>0);
 const listener='seeded-native-soul',exercise=s0.targets[listener+'-read-echo'];
 // Earlier preparation establishes a personal reserve and handling
 // experience. It cannot spend the live exercise or reveal its result.
 const {caution,diligence}=s0.actors[listener].agency.personality;
 const margin=Math.min(100,65+Math.floor((caution+diligence)/5));
 assert.equal(s0.souls[listener].su,Math.floor(nativeCapacity(s0,listener,'soul')*margin/100));
 const past=resourceHistory(s0,listener,'soul'),skills=resourceProfile(s0,listener,'soul').skills;
 const entry=Object.values(s0.history).find(h=>h.result.world?.historicalAttainment?.[listener])?.result.world.historicalAttainment[listener];
 assert.equal(past.source,'authored');
 assert.equal(past.fact,entry.fact);
 assert.ok(s0.actors[listener].knowledge.includes(entry.fact));
 assert.ok(entry.resourcePractice.soul.pressure>0);
 for(const [key,hours] of Object.entries(entry.resourcePractice.soul)){
  assert.equal(skills[key].historical,120*hours);
  assert.equal(skills[key].practice,skills[key].historical);
  assert.equal(skills[key].successes,0);
 }
 assert.equal(exercise.context.uses,1);
 assert.ok(!s0.actors[listener].knowledge.includes(exercise.context.successFacts[0]));
 const [pattern]=Object.entries(s0.runicPatterns).find(([,p])=>p.personal==='seeded-native-runic');
 assert.ok(s0.runic['seeded-native-runic'].patterns[pattern]>0);assert.equal(s0.runicArtifacts?.[pattern+'-site'],undefined);
 assert.ok(!s0.actors.a.knowledge.includes('fact-'+pattern));
 for(const id of masters){
  const actor=s0.actors[id],peer=actor.agency.goals.find(g=>g.intent==='work').targetId.slice(0,-'-livelihood'.length);
  const student=s0.actors[peer],goals=student.agency.goals.filter(g=>g.motive==='growth'&&g.intent.startsWith('cultivate-'));
  const qualified=goals.filter(g=>nativeLesson(s0,peer,id,s0.targets[g.targetId]));
  const choices=mentorshipGoals(s0,peer);
  if(student.agency.personality.diligence>=60)for(const g of qualified)assert.ok(choices.some(x=>x.inputs?.target===g.targetId));
  for(const g of choices.filter(g=>g.inputs?.purpose==='request-mentorship'&&g.targetId==='greet-'+id))assert.ok(nativeLesson(s0,peer,id,s0.targets[g.inputs.target]));
 }
 // The generated introductions themselves are unconditional above;
 // actual availability depends on the two attained repertoires. The
 // dedicated all-discipline mentorship tests exercise unfinished
 // registered development choices and consent independently.
 // A generated commission names a real qualified practitioner and a
 // finite local payroll. The result is not discovered at world creation.
 const commissions=Object.entries(d.state.targets).filter(([id])=>id.startsWith('guild-native-commission-'));
 assert.ok(commissions.length>=1);
 for(const [id,target] of commissions){
  const s=d.state,a=s.actors[target.context.actorId],org=target.context.reward.payer;
  assert.equal(target.location,a.location);assert.ok(s.organisations[org].members[target.context.actorId]);
  assert.ok(a.knowledge.includes(target.opportunity.knowledge));assert.equal(target.opportunity.uses,1);
  assert.ok(!s.actors.a.knowledge.includes(target.opportunity.knowledge));
  if(target.runicUse){
   const site=target.runicUse.site,pattern=s.runicPatterns[s.runicSites[site].pattern],purchase=s.targets['guild-runic-prep-purchase'],inscription=s.targets['guild-runic-prep-inscribe'];
   assert.equal(s.runicArtifacts?.[site],undefined);assert.equal(s.goods.stocks[purchase.goods.vendor][pattern.material],2);
   assert.equal(purchase.goods.item,pattern.material);assert.equal(purchase.goods.dc,0);assert.equal(inscription.runic.subject,site);
   assert.equal(purchase.opportunity.knowledge,target.opportunity.knowledge);assert.equal(inscription.opportunity.knowledge,target.opportunity.knowledge);
  }
  if(target.martialUse)assert.equal(s.martial[target.context.actorId].depth.techniques[target.martialUse.technique].proven,true);
  if(target.mysticismUse){
   const site=s.mysticismSites[target.mysticismUse.site],answer=s.targets['guild-sacred-prep-answer'];
   assert.equal(answer.mysticism.subject,target.context.actorId);assert.equal(answer.location,s.actors[site.patron].location);
   const charge=s.targets['guild-sacred-prep-charge'].mysticism;assert.ok(charge.seconds>=charge.amount);
   assert.ok(s.actors[site.patron].knowledge.includes(answer.opportunity.knowledge));
   assert.ok(!a.knowledge.includes(answer.opportunity.knowledge));
   assert.notEqual(s.mysticismRequests?.[target.context.actorId]?.status,'approved');
   assert.notEqual(s.mysticismBlessings?.[target.context.actorId]?.status,'ready');
   assert.equal(s.targets['guild-sacred-prep-petition'].mysticism.purpose,'benediction');
  }
  assert.equal(target.context.uses,1);assert.equal(target.progress,0);
  assert.ok(s.economy.balances[org]>=target.context.reward.coins);
  assert.ok(target.context.successFacts.every(k=>s.world.facts[k].discovery==='resolved'&&!a.knowledge.includes(k)&&!s.actors.a.knowledge.includes(k)));
 }
 assert.ok(masters.some(id=>d.state.dimensional[id]));assert.ok(masters.some(id=>d.state.transmutation[id]));
 assert.ok(historicalPracticeHours(20,{masters:'abundant',education:'abundant'})>historicalPracticeHours(20,{masters:'scarce',education:'scarce',conflict:'abundant'}));
 for(const [system,focus,key] of [['arcane','comprehension','circle'],['soul','spiritual-perception','stage'],['runic','glyph-comprehension','order'],['dimensional','perception','attainment'],['transmutation','regulation','stage']]){
  const entries=conventionalGuildCurriculum(d.state,system,'B',focus);
  for(const entry of entries){
   const chosen=historicalGuildCurriculum(d.state,system,'B',entry.hours,Infinity,focus);
   assert.ok(chosen[key]>=entry.native[key]);assert.ok(entries.find(x=>x.native[key]===chosen[key]).hours<=entry.hours);
  }
 }
 // A specialist's affordable workload can now cross the former early
 // curriculum ceilings without inventing a current manifestation.
 const arc=conventionalGuildCurriculum(d.state,'arcane','B','comprehension'),soul=conventionalGuildCurriculum(d.state,'soul','B','spiritual-perception');
 assert.equal(arc.at(-1).native.circle,15);assert.equal(soul.at(-1).native.stage,12);
 const runic=conventionalGuildCurriculum(d.state,'runic','B','glyph-comprehension');assert.equal(runic.at(-1).native.order,10);
 assert.ok(runic.at(-1).native.learnedPatterns.includes('continental-runic-pattern-expanded'));
 for(let i=1;i<runic.length;i++)assert.ok(runic[i].hours>runic[i-1].hours);
 const surveyor=d.state.actors['seeded-native-dimensional'],route=historicalSpatialRoute(d.state,surveyor.location);
 assert.equal(route.anchors.length,2);assert.ok(route.journeySeconds>0);
 const spatial=conventionalGuildCurriculum(d.state,'dimensional','B','perception',route),genesis=conventionalGuildCurriculum(d.state,'transmutation','B','regulation');
 assert.equal(spatial.at(-1).native.attainment,7);assert.equal(genesis.at(-1).native.stage,9);
 assert.deepEqual(spatial.at(-1).native.anchors,route.anchors);assert.equal(genesis.at(-1).native.refinement,'regulation');
 for(const list of [spatial,genesis])for(let i=1;i<list.length;i++)assert.ok(list[i].hours>list[i-1].hours);
 for(const [entries,field,first] of [[arc,'circle',6],[soul,'stage',9]]){
  const advanced=entries.filter(x=>x.native[field]>=first);
  assert.ok(advanced.every(x=>x.hours>entries.find(y=>y.native[field]===x.native[field]-1).hours));
 }
 for(const [id,m] of Object.entries(d.state.arcane)){if(id.startsWith('era-master-')&&m.circle>=6)assert.ok(m.middle.field.until<=d.state.time);}
 for(const [id,m] of Object.entries(d.state.souls)){if(id.startsWith('era-master-')&&m.proofs.length>=9)assert.ok(m.manifestations.projection.until<=d.state.time);}
 const workloads=conventionalMartialPreparationHours(d.state.martialLaws['foundation-martial'],'B','physical-architecture');
 assert.equal(historicalGuildMartialRealm(d.state.martialLaws['foundation-martial'],'B',workloads.at(-1),Infinity,'physical-architecture'),workloads.length-1);
 assert.ok(masters.every(k=>d.state.actors[k].agency&&d.state.backgrounds[k]));
 // Current-law lessons start with a 120-second authored session;
 // the existing abundant-aether modifier applies one fifth, not the
 // former legacy 300-second drill's 60 seconds.
 assert.equal(d.state.targets['asteria-arcane-essence'].arcane.seconds,24);
 assert.ok(d.state.world.facts['fact-era-history-elyndra-world']);
 const key=Object.keys(d.state.calendars).find(k=>k.startsWith('era-history-'));assert.ok(key);
 const world=key.slice('era-history-'.length),region=Object.values(d.state.worldScopes).find(x=>x.kind==='region'&&x.parent===world);assert.ok(region);
 assert.deepEqual(localCalendarDate(d.state,region.locations[0]),calendarDate(d.state,key));
 const s=finishStartingWorld(d,{playerName:'Iria',playerAge:15,region:'asteria',creation:{origin:'commoner',race:'human',discipline:'none',family:'none'}});
 validate(s);assert.equal(calendarDate(s).era,'Golden Age of Cultivation');
 assert.ok(s.actors.a.knowledge.includes('fact-era-history-elyndra-world'));assert.ok(s.actors.a.knowledge.includes('fact-era-history-elyndra-world-culture'));
});

test('native practice and creature environments reflect distinct historical conditions without rewriting costs',()=>{
 const era=chooseHistoricalEra(9,'cultivation');
 const targets=Object.fromEntries([['martial','condition'],['dimensional','recover'],['transmutation','regulate'],['covenant','resonate'],['mysticism','prepare-rite'],['godhood','draw-essence']].map(([k,kind])=>[k,{[k]:{kind,seconds:300}}]));
 applyEraDefinitions({targets},era);
 for(const k of ['martial','dimensional','transmutation','covenant'])assert.equal(targets[k][k].seconds,60);
 assert.equal(targets.mysticism.mysticism.seconds,300);
 // Fast spirit recovery exercises must retain the Covenant minimum even
 // when abundant spiritual conditions shorten ordinary training.
 const fast={targets:{resonate:{covenant:{kind:'resonate',seconds:8,amount:4}},regulate:{covenant:{kind:'regulate',seconds:8,amount:4}},small:{covenant:{kind:'regulate',seconds:10,amount:1}}}};
 applyEraDefinitions(fast,era);
 assert.equal(fast.targets.resonate.covenant.seconds,8);
 assert.equal(fast.targets.regulate.covenant.seconds,8);
 assert.equal(fast.targets.small.covenant.seconds,2);
 assert.equal(fast.targets.resonate.covenant.amount,4);

 const divine=chooseHistoricalEra(9,'divine');applyEraDefinitions({targets},divine);
 const sacred={targets:{short:{mysticism:{kind:'prepare-rite',seconds:8,amount:6}},long:{mysticism:{kind:'prepare-rite',seconds:60,amount:6}}}};
 applyEraDefinitions(sacred,divine);
 assert.equal(sacred.targets.short.mysticism.seconds,6);assert.equal(sacred.targets.short.mysticism.amount,6);
 assert.equal(sacred.targets.long.mysticism.seconds,12);
 assert.equal(targets.godhood.godhood.seconds,60);
 const b={biospheres:{r:{capacity:100,populations:{plant:50,pred:4,grazer:10}}},wildSpecies:{plant:{family:'plant'},pred:{family:'canid'},grazer:{family:'stag'}},entities:{},organisations:{},targets:{road:{travel:{seconds:300}}}};
 frontierEra(b,chooseHistoricalEra(1,'beasts'));assert.equal(b.biospheres.r.populations.grazer,80);assert.equal(b.biospheres.r.capacity,800);assert.equal(b.targets.road.travel.seconds,900);
});
test('war society registers real conscription pools, rival political actions and funded career opportunities',()=>{
 const d=prepareStartingWorld({campaignId:'era-war-society',seed:489137,worldRegion:'asteria',physicalEndurance:false,era:'war'}),s=d.state;
 const ids=Object.keys(s.militaryUnits).filter(k=>k.endsWith('-era-formation'));assert.equal(ids.length,2);
 for(const id of ids){const u=s.militaryUnits[id],c=s.civilianSettlements[u.sourceSettlement];assert.ok(c.allocated>=u.capacity);assert.equal(u.active,0);assert.ok(s.actors[u.commander].agency.goals.some(g=>g.targetId===id+'-rivalry'));assert.ok(s.goods.stocks[u.org]['highmere-grain']>0);}
 assert.equal(s.militaryCampaigns['era-frontier-conflict'].status,'planned');
 assert.ok(Object.keys(s.organisations).some(k=>k.endsWith('-era-institution')));validate(s);
});
test('divine age creates distinct independently owned mortal traditions and divine identities',()=>{
 const d=prepareStartingWorld({campaignId:'era-divine-society',seed:489137,worldRegion:'asteria',physicalEndurance:false,era:'divine'}),s=d.state;
 for(const slug of ['seeded-tradition','seeded-tradition-2','seeded-tradition-3']){
  const god='deity-'+slug;assert.ok(s.divinities[god]);assert.equal(s.patronages[god].organisation,'power-'+slug);assert.ok(s.actors[god].agency);assert.ok(s.divineEssenceSources['essence-'+slug].capacity===5000000);
 }
 validate(s);
});

test('local historical ages alter actual education, market stock and local cultural knowledge',()=>{
 const era={name:'Age of Diverging Shores',year:91,localEras:{'seeded-frontier-1':'cultivation','seeded-frontier-2':'withering','glassreach-world':'withering'}};
 const d=prepareStartingWorld({campaignId:'era-local-conditions',seed:489137,worldRegion:'asteria',physicalEndurance:false,era}),s=d.state;
 assert.equal(s.goods.stocks['market-glassreach']['highmere-grain'],2);
 assert.equal(calendarDate(s,'era-history-glassreach-world').era,'Age of Withering');
 assert.equal(calendarDate(s,'era-history-seeded-frontier-1').era,'Golden Age of Cultivation');
 assert.equal(calendarDate(s,'era-history-seeded-frontier-2').era,'Age of Withering');
 const a=s.organisations['seeded-frontier-1-school'].academy,b=s.organisations['seeded-frontier-2-school'].academy;assert.ok(a.capacity>b.capacity);assert.ok(a.tuition<b.tuition);
 assert.ok(s.world.facts['fact-era-history-glassreach-world-conditions']);
 const player=finishStartingWorld(d,{playerName:'Ira',playerAge:20,location:'seeded-frontier-2-town',creation:{race:'human',origin:'commoner',discipline:'none',family:'none'}});
 assert.ok(player.actors.a.knowledge.includes('fact-era-history-seeded-frontier-2-conditions'));validate(player);
});

test('historical recognition appends a local era at the actual time without rewriting old dates, people or reserves',()=>{
 const d=prepareStartingWorld({campaignId:'era-succession',seed:489137,worldRegion:'asteria',physicalEndurance:false,era:'concord'});
 const s=finishStartingWorld(d,{playerName:'Ira',playerAge:20,region:'asteria',creation:{race:'human',origin:'commoner',discipline:'none',family:'none'}});
 const q={requestId:'era-notice',campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,actorId:'a',intent:'attempt',targetId:'survey-glassreach-atlas'};
 const action=resolve(s,q,'player');assert.equal(action.result.status,'committed');const n=action.state,old=calendarDate(n,'era-history-glassreach-world');
 const fact='fact-era-recognition-test',record={requestId:'record-era-cause',campaignId:n.campaignId,expectedRevision:n.revision,rulesVersion:n.rulesVersion,intent:'gm-register',inputs:{facts:{[fact]:{entityId:'era-history-glassreach-world',kind:'fact',discovery:'narrative',text:'The local annals recognise the newly completed survey of Glassreach as the beginning of a new civil reckoning.'}}}};
 const established=resolve(n,record,'gm');assert.equal(established.result.status,'committed');
 const before=established.state,request={requestId:'recognise-era',campaignId:before.campaignId,expectedRevision:before.revision,rulesVersion:before.rulesVersion,intent:'gm-register',inputs:{calendarSuccessions:{'era-history-glassreach-world':{era:'Age of New Surveys',year:1,fact}}}};
 const r=resolve(before,request,'gm');assert.equal(r.result.status,'committed',JSON.stringify(r.result));assert.equal(r.state.time,before.time);assert.deepEqual(r.state.actors,before.actors);assert.deepEqual(r.state.goods,before.goods);
 assert.equal(localCalendarDate(r.state,'glassreach-haven').era,'Age of New Surveys');assert.equal(calendarDate(r.state,'era-history-glassreach-world',before.time-1).era,old.era);
 assert.deepEqual(calendarDate(r.state),calendarDate(before));assert.equal(resolve(r.state,request,'gm').state,r.state);validate(r.state);
});

test('local historical conditions independently govern master populations and frontier military agendas',()=>{
 const era={name:'Age of Divided Horizons',year:71,localEras:{'seeded-frontier-1':'cultivation','seeded-frontier-2':'war'}};
 const d=prepareStartingWorld({campaignId:'local-era-population',seed:489137,worldRegion:'asteria',physicalEndurance:false,era}),s=d.state;
 const masters=Object.entries(s.actors).filter(([id])=>id.startsWith('era-master-'));
 assert.ok(masters.length>=3);
 assert.ok(masters.every(([,a])=>a.location==='seeded-frontier-1-town'));
 for(const [id] of masters)checkGuildAttainment(s,id,480);
 const stressed='seeded-frontier-2',quiet='seeded-frontier-1';
 assert.equal(s.militaryCampaigns['era-frontier-conflict'].status,'planned');
 assert.equal(s.militaryUnits[stressed+'-era-formation'].training,75);
 assert.equal(s.militaryUnits[quiet+'-era-formation'].training,45);
 assert.ok(s.actors[stressed+'-steward'].agency.goals.some(g=>g.intent==='declare-rivalry'));
 assert.ok(!s.actors[quiet+'-steward'].agency.goals.some(g=>g.targetId===quiet+'-era-formation-rivalry'));
 assert.ok(!s.actors[quiet+'-steward'].agency.goals.some(g=>g.targetId===quiet+'-era-formation-declare'));
 assert.ok(s.actors[quiet+'-steward'].agency.goals.some(g=>g.targetId===quiet+'-era-formation-muster'));
 assert.equal(s.politics?.rivalries.length??0,0);validate(s);
});

test('historical aptitude survives world-first finalisation and does not require choosing a native discipline',()=>{
 const era={name:'Age of Unequal Horizons',year:43,localEras:{'seeded-frontier-1':{name:'Age of Geniuses',year:12,talent:'abundant'},'seeded-frontier-2':{name:'Age of Rare Gifts',year:68,talent:'scarce'}}};
 const d=prepareStartingWorld({campaignId:'era-player-latent',seed:489137,worldRegion:'asteria',physicalEndurance:false,era});
 const options={playerName:'Nera',playerAge:22,location:'seeded-frontier-1-town',creation:{race:'human',origin:'commoner',discipline:'none',family:'none'}};
 const a=finishStartingWorld(d,options),base=a.actors.a.living.development.potential;
 assert.equal(base.length,8);assert.equal(a.souls.a,undefined);assert.equal(a.arcane.a,undefined);
 const trained=finishStartingWorld(d,{...options,creation:{...options.creation,discipline:'soul'}});
 assert.deepEqual(trained.actors.a.living.development.potential.filter(p=>base.some(x=>x.group===p.group)),base);
 assert.ok(trained.souls.a);assert.deepEqual(d.state.actors.a.living.name,'Reserved player slot');
 const migrant=finishStartingWorld(d,{...options,creation:{...options.creation,upbringing:'seeded-frontier-2-town'}});
 assert.notDeepEqual(migrant.actors.a.living.development.potential,base);
 validate(a);validate(trained);validate(migrant);
});
test('a locally divine age establishes independent competing traditions in its own region',()=>{
 const era={name:'Age of Independent Shores',year:101,localEras:{'seeded-frontier-1':'divine','seeded-frontier-2':'withering'}};
 const d=prepareStartingWorld({campaignId:'era-local-divine',seed:489137,worldRegion:'asteria',physicalEndurance:false,era}),s=d.state;
 for(const slug of ['seeded-tradition','seeded-tradition-2','seeded-tradition-3']){
  const org='power-'+slug,god='deity-'+slug;assert.equal(s.actors[org+'-worker'].location,'seeded-frontier-1-town');assert.equal(s.patronages[god].organisation,org);assert.ok(s.divinities[god]);assert.ok(s.actors[god].agency);
 }
 validate(s);
});

test('independent primordial accounts distinguish belief, fact and earned evidence without imposing a universal origin',()=>{
 const era={name:'Age of Scattered Records',year:42,civilisations:[],originRecords:[
 {id:'stone-memory',scope:'elyndra-world',name:'Stone Memory',kind:'belief',account:'Some early communities believed the first peoples emerged from living stone.',location:'seeded-frontier-1-town',ancestralSpecies:{name:'Stone Wanderers',family:'lithic',history:'Fossil impressions establish a vanished stone-bodied species, but not the origin of other peoples.'},witness:{name:'Ilyr',race:'elf',age:310,location:'seeded-frontier-1-town',history:'Ilyr studied the old inscriptions over many generations.',personality:[30,90,60,65,30],native:{soul:{stage:8,su:20,essence:12}}},evidence:{location:'seeded-frontier-1-town',text:'The surviving inscription contains the symbol of a stone-bodied people; it does not establish their origin.',dc:1,seconds:60,relic:{name:'Ancient lithic fragment',quantity:2}}},
 {id:'glass-voyagers',scope:'glassreach-world',name:'Voyager Annals',kind:'fact',account:'The earliest surviving settlement records describe migration from another realm.',location:'glassreach-haven'},
 {id:'old-drake',scope:'elyndra-world',name:'The Long Watch',kind:'rumour',account:'Local accounts describe a solitary drake that remembers vanished roads.',witness:{name:'The Long Watcher',age:450,location:'asteria-ruin',history:'An independent ancient survivor of the local drake population.',personality:[20,80,70,40,20],wildlife:{species:'species-glasswing',anatomy:['head','torso','wings','tail','scales'],hp:150,mana:80,attribute:22}}}
 ]};
 const d=prepareStartingWorld({campaignId:'origin-independent-accounts',seed:489137,worldRegion:'asteria',era,physicalEndurance:false}),s=d.state;
 assert.equal(s.world.facts['fact-origin-stone-memory-account'].kind,'belief');
 assert.equal(s.world.facts['fact-origin-glass-voyagers-account'].kind,'fact');
 assert.equal(s.world.facts['fact-origin-stone-memory-finding'].discovery,'resolved');
 assert.equal(s.world.entities['origin-glass-voyagers'].links[0].id,'glassreach-world');
 assert.equal(s.actors.a.knowledge.includes('fact-origin-stone-memory-finding'),false);
 assert.equal(s.wildSpecies['origin-stone-memory-species'].family,'lithic');assert.ok(Object.values(s.biospheres).every(b=>!b.populations['origin-stone-memory-species']));
 assert.ok(s.souls['origin-stone-memory-witness'].proofs.includes('refine'));assert.equal(s.actors['origin-old-drake-witness'].wildlife.species,'species-glasswing');assert.equal(s.actors['origin-old-drake-witness'].living.origin,'wildlife');
 const p=finishStartingWorld(d,{playerName:'Iria',playerAge:20,location:'seeded-frontier-1-town',creation:{origin:'commoner',race:'human',discipline:'none',family:'none'}});
 const act=(state,id,intent='attempt')=>resolve(state,{requestId:'origin-'+id+'-'+state.revision,campaignId:state.campaignId,expectedRevision:state.revision,rulesVersion:state.rulesVersion,actorId:'a',intent,targetId:id},state.actors.a.controller);
 assert.ok(p.actors.a.knowledge.includes('fact-origin-stone-memory'));assert.ok(!p.actors.a.knowledge.includes('fact-origin-stone-memory-finding'));assert.equal(act(p,'origin-stone-memory-recover','gather').result.status,'rejected');
 const survey=act(p,'origin-stone-memory-survey');assert.equal(survey.result.status,'committed',JSON.stringify(survey.result));assert.equal(survey.result.success,true);assert.ok(survey.state.actors.a.knowledge.includes('fact-origin-stone-memory-finding'));assert.equal(survey.state.world.facts['fact-origin-stone-memory-account'].kind,'belief');const recovered=act(survey.state,'origin-stone-memory-recover','gather');assert.equal(recovered.result.success,true,JSON.stringify(recovered.result));assert.equal(recovered.state.goods.stocks.a['origin-stone-memory-relic'],1);assert.equal(recovered.state.goods.stocks['origin-stone-memory']['origin-stone-memory-relic'],1);validate(recovered.state);
 assert.throws(()=>historicalOriginBatches(s,chooseHistoricalEra(1,{...era,originRecords:[{...era.originRecords[0],location:'glassreach-haven'}]})),/outside its scope/);
 assert.throws(()=>chooseHistoricalEra(1,{...era,originRecords:[era.originRecords[0],era.originRecords[0]]}),/invalid historical origin record/);
 assert.deepEqual(historicalOriginBatches(s,chooseHistoricalEra(1,'concord')),[]);
});

test('primordial families preserve real multigeneration inheritance and independently embodied spirits and gods',()=>{
 const trait='soul-heritage-essence-legendary',loc='seeded-frontier-1-town',remote='glassreach-haven';
 const era={name:'Age of Scattered Houses',year:72,civilisations:[],originRecords:[
  {id:'old-line',scope:'elyndra-world',name:'The Crossing Line',kind:'fact',account:'A family preserved its bloodline through migration after a former society disappeared.',location:loc,witness:{name:'Elar',race:'elf',age:390,location:loc,history:'Elar remembers the crossing and attained personal spiritual perception.',personality:[30,80,60,70,35],native:{soul:{stage:8,su:20,essence:12}}},lineage:{name:'House of the Crossing',history:'Three living generations record a family migration between worlds.',constitution:trait,descendants:[{name:'Teral',age:260,location:remote,history:'Teral established a new household in Glassreach.',personality:[60,80,50,60,45]},{name:'Liora',age:95,location:remote,history:'Liora grew up in Glassreach and has not yet entered a native discipline.',personality:[45,60,70,50,80]}]}},
  {id:'old-wind',scope:'glassreach-world',name:'First Winds',kind:'belief',account:'The local people describe independent winds before written history.',witness:{name:'Wind of the Hollow',spirit:{axis:3,nature:'wind'},age:1800,location:remote,history:'An independent spirit recalls several periods of habitation.',personality:[30,80,65,70,20]}},
  {id:'old-light',scope:'glassreach-world',name:'The Last Light',kind:'rumour',account:'Travellers remember an isolated deity without a temple.',witness:{name:'Neral',divine:true,age:2100,location:remote,history:'An independent divine inhabitant ignited a spark and developed the early Firmament.',personality:[35,90,75,55,25],native:{godhood:{rank:2,deu:0}}}}
 ]};
 const d=prepareStartingWorld({campaignId:'primordial-living-lines',seed:489137,worldRegion:'asteria',era,physicalEndurance:false}),s=d.state,house='origin-old-line-house',elder='origin-old-line-witness',parent='origin-old-line-descendant-1',child='origin-old-line-descendant-2';
 assert.deepEqual(s.kinship[parent].parents,[elder]);assert.deepEqual(s.kinship[child].parents,[parent]);assert.equal(s.actors[child].location,remote);
 for(const id of [parent,child]){assert.equal(s.actors[id].living.development.constitutions[0].id,trait);assert.equal(s.actors[id].living.development.constitutions[0].expression,'dormant');assert.equal(s.souls[id],undefined);}
 assert.equal(s.families[house].organisation,undefined);assert.ok(s.souls[elder].proofs.includes('refine'));
 const spirit='origin-old-wind-witness',god='origin-old-light-witness';
 assert.equal(s.actors[spirit].living.origin,'spirit');assert.equal(s.spirits[spirit].nature,'wind');assert.equal(s.covenant?.[spirit],undefined);
 assert.equal(s.divinities[god].origin,'traditional');assert.equal(s.divinities[god].dp,0);assert.equal(s.divineFirmaments[god].proofs.length,2);assert.equal(s.patronages[god],undefined);assert.equal(s.divineFirmaments[god].domain,undefined);validate(s);
 const n=finishStartingWorld(d,{playerName:'Ira',playerAge:35,location:remote,creation:{origin:'commoner',familyId:house,parents:[child],discipline:'soul'}});
 assert.deepEqual(n.kinship.a.parents,[child]);assert.equal(n.actors.a.living.development.constitutions[0].id,trait);assert.equal(n.actors.a.living.development.constitutions[0].expression,'dormant');assert.equal(n.souls.a.proofs.length,0);validate(n);
});

test('a primordial refuge supports an original living species, independent multi-native guardian and usable ancient spatial legacy',()=>{
 const id='origin-lithic-refuge',town='seeded-frontier-1-town',site=id+'-site',guardian=id+'-witness',region=id+'-region',species=id+'-species',anchor=id+'-anchor';
 const era={name:'Age of the Remaining Sanctuaries',year:82,civilisations:[],originRecords:[{id:'lithic-refuge',scope:'elyndra-world',name:'The Deep Refuge',kind:'fact',account:'A secluded lithic people survived beyond the settlements.',location:town,ancestralSpecies:{name:'Living Basalt Colossi',family:'lithic',history:'Stone-bodied beings survived the disappearance of the ancient plateau.'},habitat:{name:'Basalt Hollow',history:'A secluded remnant of the ancient plateau.',approach:town,travel:180,capacity:80,population:3},witness:{name:'Varel of the Hollow',age:2800,location:site,history:'Varel remembers the earlier plateau and independently developed soul and spatial capabilities.',personality:[30,80,25,80,60],wildlife:{species,anatomy:['shell','limbs','head','heart'],hp:800,mana:100,attribute:32,guarded:true},native:{soul:{stage:8,su:20,essence:12},dimensional:{attainment:5,sru:12}}},anchor:{name:'Old Meridian',history:'A surviving stable spatial reference from the early plateau.',location:site,attuned:true},evidence:{location:site,text:'The ancient reference and preserved inscriptions show the refuge was occupied before the nearby towns.',dc:1,seconds:60,relic:{name:'Plateau fragment',quantity:2}}}]};
 const d=prepareStartingWorld({campaignId:'primordial-refuge',seed:489137,worldRegion:'asteria',era,physicalEndurance:false}),s=d.state;
 assert.equal(s.biospheres[region].populations[species],3);assert.equal(s.actors[guardian].wildlife.region,region);assert.ok(s.actors[guardian].living.health.maxHp>800,'native embodiment must increase the authored base health');assert.ok(s.souls[guardian].proofs.includes('refine'));assert.equal(s.dimensional[guardian].proofs.length,5);assert.deepEqual(s.dimensional[guardian].anchors,[anchor]);assert.equal(s.dimensionalAnchors[anchor].location,site);assert.ok(s.creatureTerritories[guardian]);validate(s);
 let n=finishStartingWorld(d,{playerName:'Ira',playerAge:24,location:town,creation:{race:'human',origin:'commoner',discipline:'none',family:'none'}});
 const act=(intent,targetId)=>{const r=resolve(n,{requestId:'refuge-'+n.revision+'-'+targetId,campaignId:n.campaignId,expectedRevision:n.revision,rulesVersion:n.rulesVersion,actorId:'a',intent,targetId},'player');if(r.result.status==='committed')n=r.state;return r.result;};
 assert.equal(act('move',id+'-approach').status,'committed');assert.equal(act('attempt',id+'-survey').status,'rejected');assert.equal(act('interact','greet-'+guardian).social.outcome,'welcomed');assert.equal(act('interact',id+'-pass').creaturePassage.creature,guardian);assert.equal(act('attempt',id+'-survey').success,true);assert.ok(n.actors.a.knowledge.includes('fact-'+anchor));assert.equal(act('gather',id+'-recover').success,true);assert.equal(n.goods.stocks.a[id+'-relic'],1);assert.equal(n.biospheres[region].populations[species],3);assert.equal(n.dimensional.a,undefined);validate(n);
});

test('successor civilisations preserve distinct accounts of a shared origin and can reference earlier registered records without granting discoveries',()=>{
 const root='origin-first-shore',loc='era-polity-east-capital',west='era-polity-west-capital';
 const era={name:'Age of Divergent Shores',year:205,civilisations:[{id:'east',base:'withering',ancient:'none'},{id:'west',base:'enlightenment',ancient:'none'}],originRecords:[
 {id:'first-shore',scope:'elyndra-world',name:'First Shore Records',kind:'belief',account:'The earliest songs attribute the plateau to a vanished people.',ancestralSpecies:{name:'Shore Builders',history:'Old fossil beds preserve a vanished species.',family:'lithic'},location:loc,evidence:{location:loc,text:'The old fragment records a shore settlement, not a creation event.',dc:1,seconds:60},receptions:[{location:loc,subject:'era-polity-east',kind:'belief',account:'The eastern households honour the builders as ancestors.',sourceKnown:true},{location:west,subject:'era-polity-west',kind:'rumour',account:'Western surveyors dispute whether the builders inhabited the plateau.',sourceKnown:true}]},
 {id:'later-survey',scope:'elyndra-world',name:'Later Survey',kind:'fact',account:'Later historians compared their records with the First Shore archive.',subjects:[root,root+'-species'],location:west}
 ]};
 const d=prepareStartingWorld({campaignId:'primordial-successor-accounts',seed:489137,worldRegion:'asteria',era,physicalEndurance:false}),s=d.state;
 assert.equal(s.world.facts['fact-'+root+'-account'].kind,'belief');assert.equal(s.world.facts['fact-'+root+'-reception-1-account'].kind,'belief');assert.equal(s.world.facts['fact-'+root+'-reception-2-account'].kind,'rumour');
 assert.ok(s.world.entities['origin-later-survey'].links.some(l=>l.id===root));assert.ok(s.world.entities['era-history-elyndra-world'].links.some(l=>l.id===root));
 const n=finishStartingWorld(d,{playerName:'Ira',playerAge:24,location:west,creation:{race:'human',origin:'commoner',discipline:'none',family:'none'}});
 assert.ok(n.actors.a.knowledge.includes('fact-'+root+'-reception-2'));assert.ok(n.actors.a.knowledge.includes('fact-'+root));assert.ok(!n.actors.a.knowledge.includes('fact-'+root+'-reception-1'));assert.ok(!n.actors.a.knowledge.includes('fact-'+root+'-finding'));assert.equal(n.actors.a.knowledge.includes('fact-'+root+'-account'),false);validate(n);
});

test('cultural annals distinguish a world, regional custom and independent polity without granting beliefs',()=>{
 const shared={value:'hospitality',customs:['feed a stranger first'],pressures:['lean winters','cost of grain'],motives:['aid']};
 const shore={value:'rescue at sea',customs:['serve salt tea at launches','lend the first boat'],pressures:['loss of boats','winter crossings'],motives:['duty']};
 const guild={value:'the makers of sails',customs:['sew a teacher’s name inside the hem'],pressures:['loom rents','rights to stormcloth','unpaid apprenticeships'],motives:['growth']};
 const legacy={value:'dry land',pressures:['floods','new embankments'],motives:['survival']};
 const era=chooseHistoricalEra(2,{name:'Tide Year',year:17,customCulture:shared,localEras:{shore:{name:'Tide Year',year:17,customCulture:shore}},
  histories:{shore:{periods:['First Crossing'],traditions:['The tide remembers every drowned sailor.']}},
  civilisations:[{id:'sails',base:'enlightenment',culture:guild},{id:'banks',base:'withering',culture:legacy}]});
 const world='elyndra-world',s={world:{entities:{[world]:{name:'Elyndra'},shore:{name:'Salt Shore'}},facts:{}},
  worldScopes:{[world]:{kind:'world'},shore:{kind:'region',parent:world,locations:['quay']}}};
 for(const {prefix} of eraCivilisationPlans(era)){
  const region=prefix+'-region';
  s.worldScopes[region]={kind:'region',parent:world,locations:[prefix+'-capital']};
  s.world.entities[prefix]={kind:'kingdom'};s.world.entities[region]={name:prefix};
  s.world.facts['fact-'+prefix]={text:'A compact of navigators.'};
 }
 const b=historicalWorldBatch(s,2,era,{authoredOnly:true});
 Object.assign(s.world.facts,b.facts);
 const account=id=>b.facts['fact-era-history-'+id+'-culture'].text;
 assert.match(account(world),/feed a stranger first/);
 assert.match(account('shore'),/Salt Shore.*salt tea.*lend the first boat.*loss of boats.*winter crossings/);
 assert.doesNotMatch(account('shore'),/hospitality|drowned sailor/);
 assert.match(account('era-polity-sails-region'),/teacher’s name.*loom rents.*unpaid apprenticeships/);
 assert.match(account('era-polity-banks-region'),/dry land.*embankments/);
 assert.doesNotMatch(account('era-polity-banks-region'),/feed a stranger|teacher’s name/);
 const local=localHistoricalFacts(s,'quay');
 assert.ok(local.includes('fact-era-history-shore-culture')&&local.includes('fact-era-history-elyndra-world-culture'));
 assert.equal(b.facts['fact-era-history-shore-tradition'].kind,'belief');
 assert.ok(!local.includes('fact-era-history-shore-tradition')&&!local.includes('fact-era-history-era-polity-sails-region-culture'));
 for(const customs of [[],[' '],Array(13).fill('a'),['x'.repeat(401)]]){
  assert.throws(()=>eraCivilisationPlans({civilisations:[{id:'sails',base:'enlightenment',culture:{...guild,customs}}]}),/invalid authored civilisation profile/);
 }
});

test('independently authored annals use supplied history without a continental calendar or invented ancient traditions',()=>{
 const state={world:{entities:{'remote-world':{name:'The Distant World'},'other-world':{name:'The Unrecorded World'}},facts:{}},worldScopes:{'remote-world':{kind:'world'},'other-world':{kind:'world'}}};
 const era=chooseHistoricalEra(2,{name:'Age of Mists',year:51,histories:{'remote-world':{era:'Age of the Quiet Sea',year:12,periods:['The Silence'],traditions:['The inhabitants preserve accounts of independent migrations.']}}});
 const batch=historicalWorldBatch(state,2,era,{authoredOnly:true});
 assert.deepEqual(Object.keys(batch.entities),['era-history-remote-world']);assert.equal(batch.calendars,undefined);
 assert.match(batch.facts['fact-era-history-remote-world'].text,/Age of the Quiet Sea, year 12/);assert.match(batch.facts['fact-era-history-remote-world-tradition'].text,/independent migrations/);
});


test('abundant eras enrich aptitude without making supreme potential commonplace',ctx=>{
 const sample=talent=>{const rng={rng:23},counts={};for(let i=0;i<20000;i++){const p=eraTalent(rng,{talent});counts[p]=(counts[p]??0)+1;}return counts;};
 const ordinary=sample('ordinary'),abundant=sample('abundant'),scarce=sample('scarce');const rare=c=>(c.S??0)+(c.SS??0);
 assert.ok(rare(abundant)>rare(ordinary));assert.ok(rare(ordinary)>rare(scarce));assert.ok(rare(abundant)<1000);assert.ok((abundant.SS??0)<200);assert.ok(abundant.F+abundant.E>8000);
 ctx.diagnostic(JSON.stringify({ordinary,abundant,scarce}));
});
