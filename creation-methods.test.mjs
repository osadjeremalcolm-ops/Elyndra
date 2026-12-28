import {test} from 'node:test';
import assert from 'node:assert/strict';
import {currentFixture,currentRulesReason,resolveCurrent,validate,inspectWorkshop,decodeCurrent} from './engine.mjs';
import {ordinaryHuman} from './living-actor.mjs';
import {emptyWorld} from './world-registry.mjs';
import {spatialLifeFoundation} from './world-native-spatial-life.mjs';
import {registerTransmutation,historicalGenesis} from './transmutation.mjs';
import {registerDimensional,historicalDimensional} from './dimensional.mjs';

const source='fact-braid';
function workshop(){
 const s=currentFixture('craft');
 s.world=emptyWorld('gm');
 s.world.entities.weavers={name:'Weavers',kind:'guild',summary:'Workshop',links:[],revision:0};
 s.world.facts[source]={kind:'fact',entityId:'weavers',revision:0,discovery:'resolved',text:'A double braid holds both fibres under even tension.'};
 const a=s.actors.a;
 a.living=ordinaryHuman('Weaver');a.attribute=50;a.knowledge.push(source);
 const skills=['weaving','braiding','sizing'];
 const method=name=>({name,source,foundations:{weaving:20}});
 s.economy={balances:{a:20},professions:{weaver:{skills:[...skills],qualifications:[],techniques:{
  braiding:method('Double braid'),sizing:method('Silk sizing')}}}};
 a.career={weaver:{skills:[...skills],reputation:0,qualifications:[],mastery:{weaving:40,braiding:60,sizing:30}}};
 const material=(name,elasticity,purity,condition)=>({kind:'material',name,material:{
  origin:'Weavers',form:'fibre',unit:'piece',grade:4,rarity:'uncommon',purity,condition,properties:{elasticity,hardness:100},traits:[]}});
 const design={profession:'weaver',skills:['weaving','braiding'],challenge:75,properties:{elasticity:['silk','linen'],hardness:['silk']},
  methods:[{skill:'braiding',property:'elasticity',minimum:40}]};
 s.goods={items:{silk:material('Silk',200,90,90),linen:material('Linen',150,80,75),reed:material('Reed',110,50,100),cord:{name:'Cord',kind:'tool'}},
  stocks:{a:{silk:6,linen:4,reed:2}},recipes:{cord:{inputs:{silk:1,linen:1},outputs:{cord:1},failure:{},tools:{},creation:design}}};
 s.targets.twist={location:'yard',progress:0,goods:{kind:'craft',recipe:'cord',cost:2,dc:15,seconds:60,uses:3}};
 validate(s);return s;
}
function run(s,materials){
 const q={campaignId:s.campaignId,requestId:'finish-'+s.revision,expectedRevision:s.revision,rulesVersion:s.rulesVersion,actorId:'a',intent:'craft',
  targetId:'twist',...(materials?{inputs:{materials}}:{})};
 const r=resolveCurrent(s,q,'player');
 if(r.result.status==='committed'){
  validate(r.state);assert.deepEqual(resolveCurrent(r.state,q,'player'),r);
 }else assert.equal(r.state,s);
 return r;
}
const design=s=>s.goods.recipes.cord.creation;
test('the actual weakest input bounds the assigned property while quality, grade and other properties stay independent',()=>{
 const s=workshop(),plain=structuredClone(s);delete design(plain).methods;design(plain).skills=['weaving'];
 const quote=inspectWorkshop(s,'a','player','twist');
 assert.ok(quote.ready);assert.equal(quote.methods[0].mastery,60);
 assert.equal(quote.methods[0].after,undefined);
 const ordinary=run(plain).result.inventory.creation;
 const out=run(s),made=out.result.inventory.creation,x=made.methods[0];
 assert.equal(made.quality,ordinary.quality);assert.equal(made.grade,ordinary.grade);
 assert.equal(made.properties.hardness,ordinary.properties.hardness);
 assert.equal(x.before,ordinary.properties.elasticity);
 assert.equal(x.before,Math.floor(90*made.quality/100));
 assert.equal(x.after,x.before+Math.floor((90-x.before)*0.6));
 assert.equal(made.properties.elasticity,x.after);
 assert.ok(x.before<x.after&&x.after<=90);
 assert.equal(out.result.inventory.mastery.braiding.before,x.mastery);
 assert.equal(out.state.actors.a.mana,s.actors.a.mana-2);
 assert.equal(out.state.time,s.time+60);
 assert.deepEqual(out.state.goods.stocks.a,{silk:5,linen:3,reed:2,[made.item]:1});
 const loaded=decodeCurrent(JSON.stringify(out.state),s.campaignId);
 assert.deepEqual(loaded.goods.items[made.item].creationRecord.methods,made.methods);
 loaded.actors.a.career.weaver.mastery.braiding=95;
 const later=run(loaded);
 assert.equal(later.result.inventory.creation.methods[0].mastery,95);
 assert.equal(later.state.goods.items[made.item].creationRecord.methods[0].mastery,60);
 for(const alter of [r=>r.methods[0].mastery++,r=>r.methods[0].after++,r=>r.methods[0].before++,r=>r.properties.elasticity++,
   r=>r.methodReceipt='unknown',r=>delete r.methods]){
  const bad=structuredClone(out.state);alter(bad.goods.items[made.item].creationRecord);
  assert.throws(()=>validate(bad),/provenance|method/);
 }
});
test('a specialist uses the selected lot, including a weaker substitute, and cannot read an unappraised property',()=>{
 const s=workshop();
 design(s).alternatives={linen:{properties:{elasticity:1}}};
 const chosen=run(s,{linen:'reed'});
 assert.ok(chosen.result.success,chosen.result.reason);
 const item=chosen.result.inventory.creation;
 assert.equal(item.methods[0].before,Math.floor(55*item.quality/100));
 assert.ok(item.methods[0].after<=55);
 assert.deepEqual(item.components,{silk:1,reed:1});
 assert.equal(chosen.state.goods.stocks.a.linen,4);
 s.world.facts['fact-assay']={...s.world.facts[source],text:'The rated elasticity of this lot is 150.'};
 s.goods.items.linen.appraisal={'property-elasticity':'fact-assay'};
 assert.equal(inspectWorkshop(s,'a','player','twist').methods,undefined);
 assert.equal(run(s).result.reason,'material-unappraised');
 s.actors.a.knowledge.push('fact-assay');
 s.world.facts['fact-source']={...s.world.facts[source],text:'This lot came from another guild.'};
 s.goods.items.linen.appraisal.origin='fact-source';
 const paid=run(s);assert.equal(paid.result.success,true);
 assert.equal(paid.state.actors.a.knowledge.includes('fact-source'),false);
});
test('distinct properties can use distinct methods without stacking an application or repeating practice',()=>{
 const s=workshop(),d=design(s);
 d.skills.push('sizing');d.methods.push({skill:'sizing',property:'hardness'});
 const r=run(s),x=r.result.inventory.creation;
 assert.equal(x.methods.length,2);
 assert.equal(x.methods[1].after,x.methods[1].before+Math.floor((81-x.methods[1].before)*0.3));
 assert.deepEqual(Object.keys(r.result.inventory.mastery).sort(),[...d.skills].sort());
 assert.deepEqual(r.state.actors.a.career.weaver.qualifications,[]);
 const invalid=[
  d=>d.methods[1].property='elasticity',d=>d.methods[1].skill='braiding',d=>d.methods[0].property='imaginary',
  d=>d.methods[0].skill='weaving',d=>d.methods[0].minimum=101,d=>d.methods[0].bonus=20,
  d=>d.methods[0].native={system:'soul',subject:'sc',application:'resonance'},d=>d.skills.shift(),d=>d.methods=[]
 ];
 for(const edit of invalid){const b=structuredClone(s);edit(design(b));assert.throws(()=>validate(b));}
 const novice=structuredClone(s);novice.actors.a.career.weaver.mastery.braiding=39;
 assert.equal(run(novice).result.reason,'professional-capability');
});
function genesis(){
 const s=workshop(),d=design(s);
 const {items,transmutationLaws}=spatialLifeFoundation({progressionDifficulty:'high'});
 Object.assign(s.goods.items,items);
 const law='foundation-transmutation';
 registerTransmutation(s,{transmutationLaws,transmutationEnroll:{a:{law,talent:{group:'life',disciplines:['transmutation'],profile:'F'},focus:'architecture'}}});
 const native={system:'transmutation',subject:law,application:'cellular-control'};
 d.native=[{...native,minimum:3}];d.methods[0].native=native;
 validate(s);return s;
}
test('cellular control pays actual reserves once and requires independent Genesis attainment',()=>{
 const s=genesis();
 assert.equal(run(s).result.reason,'creation-native-capability');
 Object.assign(s.transmutation.a,historicalGenesis(s,'a',{stage:3,gcu:10,metabolic:8}));
 validate(s);assert.equal(currentRulesReason(s),null);
 const depleted=structuredClone(s);depleted.transmutation.a.gcu=0;
 assert.equal(run(depleted).result.reason,'genesis-charge');
 const falseBinding=structuredClone(s);delete design(falseBinding).native[0].application;
 assert.throws(()=>validate(falseBinding),/creation methods/);
 const quote=inspectWorkshop(s,'a','player','twist');
 assert.equal(quote.ready,true,quote.reason);
 const r=run(s),made=r.result.inventory.creation;
 assert.deepEqual(made.methods[0].native,design(s).methods[0].native);
 assert.equal(made.nativeWork.gcu,quote.nativeWork.gcu);
 assert.equal(r.state.transmutation.a.gcu,10-made.nativeWork.gcu);
 assert.equal(r.state.transmutation.a.metabolic,8-made.nativeWork.metabolic);
 assert.equal(r.state.transmutation.a.strain,made.nativeWork.strain);
 assert.deepEqual(r.state.transmutation.a.proofs,s.transmutation.a.proofs);
 assert.equal(made.nativeWork.receipt,made.methodReceipt);
});

test('a local spatial weave pays for the actual worked fibre and requires an attuned workshop anchor',()=>{
 const s=workshop(),d=design(s),law='foundation-dimensional';
 const {dimensionalLaws}=spatialLifeFoundation({progressionDifficulty:'high'});
 for(const id of ['yardLoom','east','far','rift','vault']){
  s.world.entities[id]={name:id,kind:id==='rift'?'rift':'site',summary:'A mapped landmark.',revision:0,links:[]};
  s.world.facts['fact-'+id]={entityId:id,kind:'fact',discovery:'narrative',revision:0,text:'Known local route at '+id};
  s.actors.a.knowledge.push('fact-'+id);
 }
 s.goods.stocks.vault={};
 const anchor=(k,location)=>({location,law,fact:'fact-'+k});
 registerDimensional(s,{dimensionalLaws,dimensionalEnroll:{a:{law,talent:{group:'space',disciplines:['dimensional'],profile:'F'}}},
  dimensionalAnchors:{yardLoom:anchor('yardLoom','yard'),east:anchor('east','coast'),far:anchor('far','beyond')},
  dimensionalPockets:{vault:{law,owner:'a'}},dimensionalRifts:{rift:{law,from:'east',to:'far',fact:'fact-rift',
   opensAt:0,closesAt:1000000,requires:['walk'],mana:5}}});
 const native={system:'dimensional',subject:'rift',application:'weave'};
 d.native=[{...native,minimum:10}];d.methods[0].native=native;
 assert.equal(run(s).result.reason,'creation-native-capability');
 const experienced=anchors=>Object.assign(s.dimensional.a,historicalDimensional(s,'a',{attainment:10,anchors,pocket:'vault',riftHistory:['rift'],sru:30}));
 experienced(['east','far']);validate(s);
 assert.equal(run(s).result.reason,'creation-spatial-workshop');
 experienced(['east','far','yardLoom']);validate(s);
 assert.equal(currentRulesReason(s),null);
 const quote=inspectWorkshop(s,'a','player','twist');
 assert.ok(quote.ready,quote.reason);
 const result=run(s),c=result.result.inventory.creation;
 assert.deepEqual(c.methods[0].native,native);
 assert.equal(c.nativeWork.receipt,c.methodReceipt);
 assert.ok(c.nativeWork.sru>0);
 assert.equal(c.nativeWork.sru,quote.nativeWork.sru);
 assert.equal(result.state.dimensional.a.sru,30-c.nativeWork.sru);
 assert.equal(result.state.dimensional.a.strain,c.nativeWork.strain);
 assert.deepEqual(result.state.dimensional.a.proofs,s.dimensional.a.proofs);
 assert.equal(result.state.actors.a.location,'yard');
});
