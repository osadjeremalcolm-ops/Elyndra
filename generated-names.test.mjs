import {test} from 'node:test';
import assert from 'node:assert/strict';
import {ordinaryHuman} from './living-actor.mjs';
import {populationInputs,populationNamer} from './population.mjs';
import {expandHistoricalHousehold} from './contextual-household.mjs';
import {variedNobleOpening} from './starting-household.mjs';
import {seededRiftSources} from './seeded-world.mjs';

function village(){
 return {rng:79,time:0,revision:25,actors:{a:{location:'yard',living:ordinaryHuman('Len')}},
  world:{entities:{yard:{kind:'settlement',name:'Yard',links:[]}},
   facts:{'fact-ship':{kind:'fact',discovery:'narrative',entityId:'yard',text:'A dock.'}}}};
}
const family=name=>name.split(' ').at(-1);
test('a resident draw respects a surname held only in local history, without consuming extra RNG',()=>{
 const draw=s=>populationInputs(s,{location:'yard',count:2}).batch;
 const baseline=village(),old=draw(baseline),first='resident-25-1',second='resident-25-2';
 const surname=family(old.actors[first].living.name);
 const s=village();
 s.world.entities.elder={kind:'person',name:'Len',links:[{kind:'actor',id:'a'}]};
 s.world.facts['fact-elder']={kind:'fact',discovery:'narrative',entityId:'elder',text:'Len '+surname+' established the pottery.'};
 const repeat=structuredClone(s),next=draw(s);
 assert.notEqual(family(next.actors[first].living.name),surname);
 assert.equal(next.entities['person-'+first].name,next.actors[first].living.name);
 assert.ok(next.facts['fact-'+first+'-biography'].text.startsWith(next.actors[first].living.name+' '));
 assert.deepEqual(next.actors[first].agency,old.actors[first].agency);
 assert.deepEqual(next.actors[second],old.actors[second]);
 assert.deepEqual(next,draw(repeat));
 assert.equal(s.rng,baseline.rng);
 assert.deepEqual(next.kinship,{});
});
test('same-batch authored names take precedence over automatic household draws',()=>{
 const inputs={characters:{location:'yard',context:['fact-ship'],members:[{id:'mate',age:28,race:'human',story:'A dock worker.'}]}};
 const first=expandHistoricalHousehold(village(),inputs).actors.mate.living.name;
 const fixed='Ira '+family(first);
 inputs.characters.members.push({id:'keeper',age:42,race:'human',story:'A ledger keeper.',name:fixed});
 const b=expandHistoricalHousehold(village(),inputs);
 assert.equal(b.actors.keeper.living.name,fixed);
 assert.notEqual(family(b.actors.mate.living.name),family(fixed));
 assert.deepEqual(b.kinship,{});
 inputs.characters.members.pop();
 inputs.entities={hall:{kind:'house',name:'House '+family(first),links:[]}};
 const branch=expandHistoricalHousehold(village(),inputs);
 assert.notEqual(family(branch.actors.mate.living.name),family(first));
});
test('recorded birth retains the family surname and avoids a parent’s complete name',()=>{
 const s=village();
 s.world.entities.house={kind:'family',name:'Ironwood, East Lane family',links:[{kind:'entity',id:'yard'}]};
 s.families={house:{law:[]}};
 s.lifecycles={a:{ageSeconds:35*31536000,registeredAt:0}};
 s.kinship={a:{houses:['house'],parents:[],birthOrder:1}};
 const child=()=>populationInputs(structuredClone(s),{location:'yard',count:1,birth:{house:'house',parents:['a']}}).batch;
 const id='resident-25-1',expected=child().actors[id].living.name;
 assert.equal(family(expected),'Ironwood');
 s.actors.a.living.name=expected;
 const b=child();
 assert.equal(family(b.actors[id].living.name),'Ironwood');
 assert.notEqual(b.actors[id].living.name,expected);
 assert.deepEqual(b.kinship[id].parents,['a']);
 assert.deepEqual(b.kinship[id].houses,['house']);
});
test('stock household and generated cast keep intended relatives and reserve siblings independently',()=>{
 const opt=[125,'kestrel','House Kestrel',26,{race:'human'}],base=variedNobleOpening(...opt);
 for(const player of [base.headName,base.heirName]){
  const {headName,heirName,...other}=variedNobleOpening(...opt,player);
  assert.equal(new Set([player,headName,heirName]).size,3);
  assert.deepEqual([family(headName),family(heirName)],['Kestrel','Kestrel']);
  assert.deepEqual({...other,headName:base.headName,heirName:base.heirName},base);
 }
 const cast=populationNamer(),same=()=>({rng:90});
 const first=cast.draw(same(),'yard'),second=cast.draw(same(),'yard'),kin=cast.draw(same(),'yard',family(first));
 assert.notEqual(family(first),family(second));
 assert.notEqual(first,kin);
 assert.equal(family(kin),family(first));
});
test('seeded community checks existing names without changing resources or schedules',()=>{
 const helpers={entity:(kind,name)=>({kind,name}),link:(kind,id)=>({kind,id}),fact:(entityId,text)=>({entityId,text})};
 const create=s=>seededRiftSources(123,['yard','port'],helpers,s);
 const first=create(village()),s=village(),community=b=>b.dimensionalAnchors['seeded-lattice-1'].emergence.community;
 const steward=community(first).steward;
 s.world.entities.home={kind:'family',name:'House '+family(steward),links:[]};
 const next=create(s);
 assert.notEqual(family(community(next).steward),family(steward));
 community(next).steward=steward;
 assert.deepEqual(next,first);
});
test('a random member takes the selected house name and respects an explicit player choice',async()=>{
 const {resolveStartingIdentity}=await import('./starting-character.mjs');
 const {regions}=await import('./starting-world-data.mjs');
 const input={seed:83,region:'dravaryn',generatedWorld:true,playerName:'random',playerAge:21,creation:{origin:'noble-descendant',house:'house-kestrel'}};
 const result=resolveStartingIdentity(input,regions);
 assert.match(result.playerName,/ Kestrel$/);
 assert.equal(resolveStartingIdentity({...input,playerName:'Mika Vale'},regions).playerName,'Mika Vale');
});
