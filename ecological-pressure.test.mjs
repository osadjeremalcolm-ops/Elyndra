import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createStartingWorld} from './starting-world.mjs';
import {advanceNaturalEcology,scopeTotals,untrackedPopulation} from './world-scope.mjs';
import {resolve,validate,view} from './engine.mjs';
import {advancePatronage} from './patronage.mjs';
const ridge='crownwind-ridge',low='crownwind-foothills',ibex='species-sunhorn-ibex',grass='species-goldgrass',griffin='species-crownwind-griffin';
const fresh=()=>createStartingWorld({campaignId:'pressure-test',playerName:'Mira',region:'asteria',detailedWildlife:true});
function day(s,n=1){const before=structuredClone(s);s.time+=n*86400;advancePatronage(before,s);advanceNaturalEcology(s,before.time);}
test('food shortage drives migration to an actual adjacent habitat, preserving the population transfer',()=>{
 const s=fresh(),a=s.biospheres[ridge],b=s.biospheres[low];
 // Isolate migration from births, hunting and other food consumers.
 a.reproduction={};b.reproduction={};delete a.diet[griffin];delete a.pressure.cohorts[griffin];
 // Griffin still requires its own diet, so keep its policy and leave the
 // real predator diet in place with the individual as the sole population.
 a.diet[griffin]={prey:ibex,daily:2};a.pressure.cohorts[griffin]=8;a.populations[griffin]=1;
 delete a.populations[grass];const before=a.populations[ibex]+b.populations[ibex];day(s);
 assert.equal(a.populations[ibex],32);assert.equal(b.populations[ibex],22);assert.equal(a.populations[ibex]+b.populations[ibex],before);
 assert.equal(a.shortages[ibex],1);assert.equal(a.populations[griffin],1);assert.equal(untrackedPopulation(s,ridge,griffin),0);
 validate(s);
});
test('continued shortage causes untracked starvation; a reserved animal cannot be removed by cohort losses',()=>{
 const s=fresh(),a=s.biospheres[ridge],b=s.biospheres[low];
 a.reproduction={};b.reproduction={};delete a.populations[grass];delete b.populations[grass];a.populations[ibex]=1;a.populations[griffin]=3;
 day(s,3);assert.equal(a.populations[griffin],1);assert.equal(s.actors['wildlife-crownwind'].living.health.hp,112);
 assert.equal(a.populations[ibex],undefined);validate(s);
});
test('pressure ecology is partition invariant across multi-day advancement',()=>{
 const a=fresh(),b=structuredClone(a);
 day(a,12);for(let i=0;i<12;i++)day(b);
 for(const k of [ridge,low])assert.deepEqual(a.biospheres[k],b.biospheres[k]);
 validate(a);validate(b);
});
test('ordinary grazing replenishes prey between meals, including in a single long skip',()=>{
 const start={time:86399,actors:{tracked:{wildlife:{species:'beast',region:'hill'}}},biospheres:{
  hill:{capacity:92,populations:{beast:13,plant:53,predator:2},
   diet:{beast:{prey:'plant',daily:1},predator:{prey:'beast',daily:1}},reproduction:{beast:1,plant:2}}
 }};
 for(const days of [12,30]){
  const bulk=structuredClone(start),daily=structuredClone(start);
  day(bulk,days);for(let i=0;i<days;i++)day(daily);
  assert.deepEqual(bulk.biospheres,daily.biospheres);
  assert.deepEqual(bulk.biospheres.hill.populations,{beast:13,plant:Math.min(53+days,77),predator:2});
  assert.equal(untrackedPopulation(bulk,'hill','beast'),12);
 }
});
test('ordinary growth shares capacity in daily species order and advances only selected regions',()=>{
 const habitat={capacity:13,populations:{oak:2,ash:1},reproduction:{oak:3,ash:1}};
 const s={time:30*86400,biospheres:{hill:structuredClone(habitat),plain:structuredClone(habitat)}};
 advanceNaturalEcology(s,0,new Set(['hill']));
 // Both species reproduce twice, then the last two places split one apiece.
 assert.deepEqual(s.biospheres.hill.populations,{ash:4,oak:9});
 assert.deepEqual(s.biospheres.plain,habitat);
});
test('ordinary feeding on damaged terrain stops at the last tracked survivor and never restarts extinct cohorts',()=>{
 const s={time:0,embodiedAscension:true,worldScopes:{hill:{kind:'region',terrainIntegrity:50}},
  actors:{tracked:{wildlife:{species:'prey',region:'hill'}}},biospheres:{
   hill:{capacity:40,populations:{prey:25,hunter:2},diet:{hunter:{prey:'prey',daily:3}},reproduction:{prey:1,hunter:1}}
  }};
 const daily=structuredClone(s);
 day(s,30);for(let i=0;i<30;i++)day(daily);
 assert.deepEqual(s.biospheres,daily.biospheres);
 assert.deepEqual(s.biospheres.hill.populations,{prey:1,hunter:10});
 assert.equal(untrackedPopulation(s,'hill','prey'),0);
});
test('a very long elapsed span preserves exact feeding and reproduction through depletion',()=>{
 const s={time:0,biospheres:{hill:{capacity:1e12,populations:{grazer:1,grass:100000001},
  diet:{grazer:{prey:'grass',daily:3}},reproduction:{grazer:1,grass:2}}}};
 day(s,1e9);
 // The last three blades supply a full meal. No grass survives to reproduce.
 assert.deepEqual(s.biospheres.hill.populations,{grazer:100000000});
});
test('migration policies reject invalid destination and out-of-range values',()=>{
 const s=fresh();s.biospheres[ridge].pressure.migration[0].to=ridge;
 assert.throws(()=>validate(s),/ecological migration/);
});
test('regional grazer and predator independently use distinct native feeding policies',()=>{
 let s=fresh();
 for(const [actor,prefix,food,interval] of [['wildlife-valedorn','wild-valedorn','species-fen-reed',43200],['wildlife-dravaryn','wild-dravaryn','species-snow-hare',64800]]){
  const w=s.actors[actor].wildlife,p=w.instinct;assert.equal(p.mealInterval,interval);
  s.time=Math.max(s.time,interval,s.actors[actor].agency.routine.nextAt);
  function turn(){const q={requestId:'survive-'+s.revision,campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,actorId:actor,intent:'npc-turn',targetId:actor};const r=resolve(s,q,'world');assert.equal(r.result.status,'committed',JSON.stringify(r.result));s=r.state;validate(s);s.time=s.actors[actor].agency.routine.nextAt;return r.result;}
  assert.equal(turn().npcAction.targetId,prefix+'-retreat');const n=s.biospheres[w.region].populations[food];const meal=turn();assert.equal(meal.npcAction.targetId,prefix+'-feed');assert.equal(meal.wildlifeMeal.prey,food);assert.equal(s.biospheres[w.region].populations[food],n-1);assert.equal(view(s,actor,'world').wildlifeSurvival.hungry,false);
 }
});


test('collapsed habitat cannot receive natural migrants and protected regions retain embodied wildlife',async()=>{
 const {collapseHabitat,restoreHabitat,reconcileWildScope}=await import('./world-scope.mjs');
 const s=fresh(),a=s.biospheres[ridge],b=s.biospheres[low],capacity=b.capacity;
 assert.equal(Object.values(s.actors).some(x=>x.wildlife?.region===low),false);
 a.reproduction={};delete a.populations[grass];collapseHabitat(b);
 const protectedBefore=structuredClone(s.actors['wildlife-crownwind'].living.health);
 reconcileWildScope(s,{kind:'unmake-biosphere',scope:s.worldScopes[ridge].parent,regions:[low],protectedRegions:[ridge]},'scope-test');
 assert.deepEqual(s.actors['wildlife-crownwind'].living.health,protectedBefore);assert.equal(s.lifecycles['wildlife-crownwind'].death,undefined);
 day(s,3);assert.equal(b.capacity,0);assert.deepEqual(b.populations,{});assert.equal(b.habitatMaximum,capacity);validate(s);
 assert.equal(restoreHabitat(b,capacity),capacity);assert.equal(b.habitatMaximum,undefined);assert.equal(b.capacity,capacity);assert.deepEqual(b.populations,{});validate(s);
});


test('natural cohorts cannot spend an embodied animal meal or create births from an independently tracked sole survivor',()=>{
 const s=fresh(),a=s.biospheres[ridge];a.reproduction={[griffin]:3};a.populations[griffin]=1;const prey=a.populations[ibex];delete a.pressure;delete a.shortages;
 // The existing named griffin has its own feeding and breeding owners.
 day(s);assert.equal(a.populations[griffin],1);assert.equal(a.populations[ibex],prey);assert.equal(untrackedPopulation(s,ridge,griffin),0);validate(s);
});

test('cohort recovery and migration respect actual supported habitat after regional damage',()=>{
 const s=fresh(),a=s.biospheres[ridge],b=s.biospheres[low];a.reproduction={};b.reproduction={[grass]:100};delete a.populations[grass];s.worldScopes[low].terrainIntegrity=0;
 const before=structuredClone(b.populations);day(s);assert.equal(b.populations[ibex]??0,before[ibex]??0);assert.ok((b.populations[grass]??0)<=(before[grass]??0));validate(s);
});
