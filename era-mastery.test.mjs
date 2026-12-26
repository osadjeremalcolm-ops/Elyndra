import {test} from 'node:test';
import assert from 'node:assert/strict';
import {prepareStartingWorld} from './starting-world.mjs';
import {mcRealm} from './martial-mc01.mjs';
import {martialProductionFoundation} from './world-martial-law.mjs';
import {heritageFoundation} from './starting-world-heritage.mjs';
import {soulFoundation} from './world-native-integration.mjs';
import {YEAR,racialProfile} from './species.mjs';
import {chooseHistoricalEra,conventionalMartialPreparationHours,conventionalGuildCurriculum,
 eraMasterStudy,eraSpecialistRoster,historicalPracticeHours,historicalSpatialRoute} from './historical-eras.mjs';

const seed=3454848347,conditions=chooseHistoricalEra(seed,'cultivation');
const reference=martialProductionFoundation({progressionDifficulty:'high'});
const legacy={...martialProductionFoundation(),...heritageFoundation(),...soulFoundation()[1]};
const roster=eraSpecialistRoster(legacy,seed,conditions);
const older={seed,...roster.find(x=>x.id==='era-master-10')};

test('a four-school draw can preserve the person without awarding a random high Martial realm',()=>{
 assert.equal(older.age,73);
 assert.equal(older.system,'martial');assert.equal(older.profile,'E');
 assert.deepEqual(older.traits,[84,60,41,62,53]);
 assert.deepEqual(eraSpecialistRoster(legacy,seed,conditions),roster);
 const before=structuredClone(legacy),old=eraMasterStudy(legacy,older),now=eraMasterStudy(reference,older);
 assert.deepEqual(old,now);assert.deepEqual(legacy,before);
 const {startAge,years,studyHours,practice}=old;
 assert.equal(startAge+years,older.age-2);assert.ok(startAge>=18);
 assert.equal(studyHours,historicalPracticeHours(years,conditions,60));
 const hours=conventionalMartialPreparationHours(reference.martialLaws['foundation-martial'],'E','physical-architecture',reference.martialTechniques);
 const rank=practice.native.realm;
 assert.equal(rank,12);
 assert.ok(hours[rank]<=studyHours&&hours[rank+1]>studyHours);
 assert.ok(hours[20]>73*365*24);
 assert.equal(practice.native.vital,0);
 assert.equal(eraMasterStudy(legacy,{...older,age:20}).practice,undefined);
});

test('years, access and talent can change the outcome without a live age or grade restriction',()=>{
 const rare={...older,id:'era-master-5',age:177,race:'elf',profile:'SS',traits:[98,97,60,60,60]};
 const exceptional=eraMasterStudy(reference,rare);
 assert.ok(exceptional.special&&exceptional.practice.native.realm>13);
 assert.equal(exceptional.practice.native.adaptedRealm,undefined);
 assert.ok(eraMasterStudy(reference,{...rare,age:80}).practice.native.realm<exceptional.practice.native.realm);
 assert.ok(eraMasterStudy(reference,{...rare,profile:'F'}).practice.native.realm<exceptional.practice.native.realm);
 const constrained=eraMasterStudy(reference,{...older,conditions:{...conditions,education:'scarce',vitality:'scarce'}});
 assert.ok(constrained.practice.native.realm<eraMasterStudy(reference,older).practice.native.realm);
});

test('all six real generated schools respect apprenticeship, native preparation, access and the seeded roster',()=>{
 const s=prepareStartingWorld({campaignId:'era-mastery',seed,worldRegion:'dravaryn',era:'cultivation'}).state;
 const earlier={...s,...heritageFoundation(),...soulFoundation()[1]},initial=eraSpecialistRoster(s,seed,conditions);
 const seen=new Set(),focus={martial:'physical-architecture',arcane:'comprehension',runic:'glyph-comprehension',
  soul:'spiritual-perception',dimensional:'perception',transmutation:'regulation'};
 assert.equal(s.actors['era-master-10'].living.name,initial[9].name);
 for(const [id,a] of Object.entries(s.actors)){
  if(!id.startsWith('era-master-'))continue;
  const system=Object.keys(focus).find(k=>s[k==='soul'?'souls':k]?.[id]);
  const m=s[system==='soul'?'souls':system][id];
  const profile=a.living.development.potential.find(p=>p.disciplines.includes(system)).profile;
  const age=Math.floor(s.lifecycles[id].ageSeconds/YEAR),race=a.living.race,location=a.location;
  // The worker's present ambitions may differ from those of the apprentice.
  const {traits}=initial.find(x=>x.id===id);
  assert.equal(a.agency.personality.diligence,traits[1]);
  const params={id,seed,age,race,profile,traits,system,location,conditions};
  const {startAge,studyHours,practice}=eraMasterStudy(s,params);
  assert.ok(startAge>=racialProfile(race,s).adultYears&&startAge<age-2);
  assert.ok(s.world.facts['fact-'+id+'-biography'].text.includes('study at '+startAge+'.'));
  assert.ok(a.agency.goals.some(g=>g.id.startsWith('pursue-')&&s.targets[g.targetId]));
  const actual=system==='martial'?mcRealm(m):m.circle??m.order??m.proofs.length;
  const key={martial:'realm',arcane:'circle',runic:'order',dimensional:'attainment'}[system]??'stage';
  assert.equal(actual,practice.native[key],id);
  if(system!=='martial'){
   const route=system==='dimensional'?historicalSpatialRoute(s,location):null;
   const costs=conventionalGuildCurriculum(s,system,profile,focus[system],route);
   assert.ok(costs.find(x=>x.native[key]===actual)?.hours<=studyHours,id);
   if(['arcane','runic','soul'].includes(system))assert.ok(eraMasterStudy(earlier,params).practice.native[key]<=actual,id);
  }
  seen.add(system);
 }
 assert.deepEqual(seen,new Set(Object.keys(focus)));
});
