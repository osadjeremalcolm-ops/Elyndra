import {test} from 'node:test';
import assert from 'node:assert/strict';
import {currentFixture,validate} from './engine.mjs';
import {validationTargets,validationView} from './validation-targets.mjs';
import {validateProcurement} from './production-networks.mjs';
import {validateSoul} from './soul.mjs';

test('field selection preserves registry order, own terms, aliases and malformed values',()=>{
 const dual={soul:null,soulAccess:{}},first={soulAccess:undefined},hidden={};
 Object.defineProperty(hidden,'soul',{value:false});
 const targets={last:dual,12:hidden,2:first,other:{unrelated:true},alias:dual};
 const s={targets},view=validationView(s);
 const selected=validationTargets(view,'soul','soulAccess');
 assert.equal(selected.length,4);
 for(const [i,t] of [first,hidden,dual,dual].entries())assert.equal(selected[i],t);
 assert.deepEqual(validationTargets(view,'soul'),[hidden,dual,dual]);
 assert.deepEqual(validationTargets(view,'missing'),[]);
 delete dual.soul;
 assert.deepEqual(validationTargets(validationView(s),'soul'),[hidden]);
 assert.equal(Reflect.ownKeys(s).length,1);
});

test('all personal paths and Godhood still reject malformed terms after a clean validation',()=>{
 const s=currentFixture('checks'),target=s.targets.stone;
 for(const field of ['martial','martialUse','martialIntentUse','martialAccess','martialFeat',
   'arcane','arcaneUse','arcaneExperiment','soul','soulAccess','soulInsight',
   'runic','runicUse','utilityAccess','formationAccess','runicTrial','sanctuaryAccess','dimensionalGateAccess',
   ...['covenant','dimensional','transmutation','mysticism','godhood'].flatMap(k=>[k,k+'Use'])]){
  validate(s);
  Object.defineProperty(target,field,{value:null,configurable:true});
  assert.throws(()=>validate(s),undefined,field);
  delete target[field];
 }
 validateSoul(s);
 target.soul={};
 assert.throws(()=>validateSoul(s),/invalid soul target/i);
});

test('one procurement reservation scan, with live war orders and event exclusions on the next check',()=>{
 const procurement={},production={},targets={job:{profession:{employer:'forge'},location:'street'}};
 const goods={recipes:{plate:{inputs:{}}},items:{}};
 production.job={recipe:'plate'};
 for(const item of ['iron','copper','tin']){
  goods.items[item]={kind:'material'};
  goods.recipes.plate.inputs[item]=1;
  procurement[item]={job:'job',batches:1,item,price:2,quantity:1};
  targets[item]={location:'street',progress:0,goods:{kind:'sell',item,vendor:'forge',price:2,quantity:1,uses:1,cost:0,dc:0,seconds:60}};
 }
 const enterprises={production,routes:{},networks:{procurement}};
 let scans=0;
 const s={targets:new Proxy(targets,{ownKeys(o){scans++;return Reflect.ownKeys(o);}}),goods,economy:{circulation:{version:1,retail:{},enterprises}}};
 validateProcurement(s);
 assert.equal(scans,1);
 targets.muster={warfare:{purchase:'tin'}};
 assert.throws(()=>validateProcurement(validationView(s)),/changed procurement terms/);
 delete targets.muster;
 s.worldEventLaws={storm:{response:'copper'}};
 assert.throws(()=>validateProcurement(s),/changed procurement terms/);
 delete s.worldEventLaws;
 validateProcurement(s);
});
