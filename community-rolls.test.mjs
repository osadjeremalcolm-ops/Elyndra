import {test} from 'node:test';
import assert from 'node:assert/strict';
import {registerCommunities,communityBreakdown,validateCommunities,communityTies} from './community-rolls.mjs';
import {civilBirth,localShift,transferCohorts} from './population-cohorts.mjs';
import {localMortalWeights,localMortalSubtypeWeights,mortalBody} from './species.mjs';
import {populationInputs} from './population.mjs';
import {civilisationAt} from './civilisation-atlas.mjs';
import {fixture} from './engine.mjs';
import {emptyWorld} from './world-registry.mjs';
const roll=resident=>({resident,displaced:{},allocated:{}});
const district=(location,n)=>({location,resident:n,allocated:0,displaced:0});
function sample(){
 const s=fixture('community');
 s.world=emptyWorld('gm');
 for(const id of ['quay','hut'])s.world.entities[id]={kind:'town',name:id,summary:id,links:[],revision:0};
 s.actors.a.location='quay';
 s.actors.a.living=mortalBody('Ren','human');
 s.civilianSettlements={a:district('quay',40),b:district('hut',70)};
 return s;
}
test('an opening roll accounts for each existing civilian once and a second account cannot overwrite it',()=>{
 const s=sample(),c=s.civilianSettlements.a;
 for(const items of [{human:39},{elf:41},{elf:37,human:-1},{'elf+elf':40},{'elf/cave-dragonkin':40},{'dragonkin+elf+orc':40},{bogus:40}]){
  assert.throws(()=>registerCommunities(s,{a:roll(items)}));
  assert.ok(!c.communities);
 }
 assert.throws(()=>registerCommunities(s,{a:roll({human:40}),missing:roll({elf:70})}));
 assert.ok(!c.communities);
 const r=roll({'human+elf':7,'dragonkin/cave-dragonkin':18,elf:15});
 registerCommunities(s,{a:r});
 r.resident.elf++;
 assert.throws(()=>registerCommunities(s,{a:r}));
 const report=communityBreakdown(s,c);
 assert.equal(report.total,40);
 assert.deepEqual(report.primary,{human:7,dragonkin:18,elf:15});
 assert.deepEqual(report.secondary,{elf:7});
 assert.deepEqual(report.subtypes,{'cave-dragonkin':18});
 assert.equal(communityBreakdown(s,s.civilianSettlements.b,true).unknown,70);
 assert.equal(civilisationAt(s,'quay').local.communities.length,3);
 c.communities.resident.elf--;
 assert.throws(()=>validateCommunities(s,c));
});
test('birth, displacement, relocation, founding and loss preserve one pool and carry unrecorded people honestly',()=>{
 const s=sample(),{a,b}=s.civilianSettlements;
 registerCommunities(s,{a:roll({elf:20,'human+elf':20})});
 civilBirth(a,1,4);a.resident+=4;
 localShift(a,1,20,'uprooted');a.resident-=20;a.displaced+=20;
 transferCohorts(s,'a','b','displaced',10);a.displaced-=10;b.displaced+=10;
 assert.deepEqual(b.communities.displaced,{elf:5,'human+elf':5});
 assert.deepEqual(b.communities.resident,{'?':70});
 localShift(b,1,10,'housed');b.displaced-=10;b.resident+=10;
 const c=s.civilianSettlements.c=district('spring',6);
 transferCohorts(s,'a','c','resident',6,true);a.resident-=6;
 assert.deepEqual(c.communities.resident,{elf:3,'human+elf':3});
 localShift(c,2,6,'lost');c.resident=0;
 for(const row of [a,b,c])validateCommunities(s,row);
 assert.equal(communityBreakdown(s,b).total,80);
 assert.equal(communityBreakdown(s,c).total,0);
});
test('new neighbours retain mixed ancestry and eligibility, without a visitor supplying the local distribution',()=>{
 const s=sample(),key='beastfolk/river-beastfolk+elf';
 registerCommunities(s,{a:roll({[key]:40}),b:roll({builder:70})});
 const before=structuredClone(s.actors);
 assert.deepEqual(localMortalWeights(s,'quay'),{beastfolk:40});
 assert.deepEqual(localMortalSubtypeWeights(s,'quay','beastfolk'),{'river-beastfolk':40});
 const result=populationInputs(s,{location:'quay',count:3,race:'random'});
 for(const a of Object.values(result.batch.actors)){
  assert.equal(a.living.subtype,'river-beastfolk');
  assert.deepEqual(a.living.mixedHeritage,{race:'elf'});
 }
 assert.throws(()=>populationInputs(s,{location:'hut',count:1,race:'random',discipline:'martial'}));
 assert.deepEqual(s.actors,before);
});
test('a family or visitor does not confer a relative’s physiology, social standing or allegiance',()=>{
 const s=sample();
 s.actors.b={living:mortalBody('First','elf')};
 s.kinship={a:{houses:['tree']},b:{houses:['tree']}};
 delete s.actors.a.living.race;
 const old=structuredClone(s);
 const view=communityTies(s,'a',{local:{homelands:[{id:'forest',peoples:['elf']}]}});
 assert.equal(view.body,'unrecorded');
 assert.deepEqual(view.households[0].recordedPeoples,['elf']);
 assert.deepEqual(view.related,[]);assert.deepEqual(view.local,['forest']);
 assert.deepEqual(old,s);
});

import {allocateRecruits,applyCivilian} from './civilian-economy.mjs';
test('enlistment and return move the counted group once and never double the secondary population',()=>{
 const s=sample(),c=s.civilianSettlements.a;
 c.founder='union';s.goods={stocks:{a:{},union:{}}};
 const u={sourceSettlement:'a',location:'quay',org:'union',capacity:12,reserve:12};
 s.militaryUnits={watch:u};
 registerCommunities(s,{a:roll({elf:20,'human+elf':20})});
 const prior=structuredClone(c.communities);
 allocateRecruits(s,u);
 assert.equal(c.resident,28);assert.equal(c.allocated,12);
 assert.deepEqual(c.communities.allocated,{elf:6,'human+elf':6});
 validateCommunities(s,c);
 applyCivilian(s,{p:{kind:'repatriate',org:'union',settlement:'a',unit:'watch',count:12}});
 validateCommunities(s,c);
 assert.deepEqual(c.communities,prior);
});
