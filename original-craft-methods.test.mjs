import {test} from 'node:test';
import assert from 'node:assert/strict';
import {currentFixture,resolve,validate,inspectOriginalPhysical,inspectWorkshop} from './engine.mjs';
import {ordinaryHuman} from './living-actor.mjs';
import {liveArcaneSetup,fill,ready} from './arcane-test-fixture.mjs';
import {creationLearningApplication} from './material-creation.mjs';

const spec={workshop:'forge',name:'Folded steel',method:'folding',property:'hardness'};
const native={system:'arcane',subject:'spell-1',minimum:0,application:'heat'};
const inspect=(s,x=spec)=>inspectOriginalPhysical(s,'a','player',x);
function fixture(s=currentFixture()){
 const a=s.actors.a;
 a.living??=ordinaryHuman('Artisan');a.attribute=100;
 a.knowledge.push('fact-workshop-notes');
 s.world??={gm:'gm',entities:{},facts:{}};
 s.world.entities.smithy={name:'Smithy',kind:'site',summary:'A small forge.',links:[],revision:0};
 s.world.facts['fact-workshop-notes']={entityId:'smithy',kind:'fact',discovery:'resolved',revision:0,text:'Working notes on forging and casting.'};
 const technique=(name,foundations)=>({name,source:'fact-workshop-notes',foundations});
 const techniques={folding:technique('Fold',{forging:20}),peening:technique('Peen',{forging:20}),moulding:technique('Mould',{casting:20})};
 const skills=['forging','casting',...Object.keys(techniques)];
 s.economy={balances:{a:0},professions:{smith:{skills,techniques,qualifications:[]}}};
 a.career={smith:{skills:[...skills],qualifications:[],mastery:{forging:60,casting:40,folding:55,peening:45,moulding:35},reputation:0}};
 const material=(name,properties)=>({name,kind:'material',material:{grade:4,rarity:'uncommon',purity:90,condition:90,origin:'local',form:'ingot',traits:[],properties}});
 s.goods={items:{hammer:{name:'Hammer',kind:'tool'},billet:material('Steel',{hardness:125,toughness:100}),
  inlay:material('Copper',{resonance:80}),blade:{name:'Blade',kind:'weapon'}},
  stocks:{a:{hammer:1,billet:20,inlay:2}},recipes:{blade:{inputs:{billet:2},tools:{hammer:1},outputs:{blade:1},failure:{},
   creation:{profession:'smith',skills:['forging'],challenge:55,properties:{hardness:['billet'],toughness:['billet']}}}}};
 s.targets.forge={location:'yard',progress:0,goods:{kind:'craft',recipe:'blade',seconds:2,uses:20,cost:1,dc:7}};
 validate(s);return s;
}
function request(s,plan){
 return {requestId:'forge-'+s.revision,campaignId:s.campaignId,rulesVersion:s.rulesVersion,
  expectedRevision:s.revision,actorId:'a',intent:'craft',targetId:plan.targetId,...(plan.inputs?{inputs:plan.inputs}:{})};
}
function craft(s,plan={targetId:'forge'}){
 const q=request(s,plan),r=resolve(s,q,'player');
 assert.equal(r.result.success,true,JSON.stringify(r.result));validate(r.state);
 assert.deepEqual(resolve(r.state,q,'player').result,r.result);
 return r;
}
test('an original method requires workshop proof, practice, an applicable foundation and a real property',()=>{
 const fresh=fixture();assert.equal(inspect(fresh).ready,false);
 const s=craft(fresh).state;
 for(const change of [{method:'casting'},{method:'moulding'},{method:'invented'},{method:'toString'},
  {method:{skill:'folding',minimum:0}},{property:'resonance'},{property:'constructor'},
  {property:undefined},{quantity:2},{material:'inlay'},{method:undefined}]){
  assert.equal(inspect(s,{...spec,...change}).ready,false);
 }
 const c=s.actors.a.career.smith;
 c.skills=c.skills.filter(k=>k!=='folding');delete c.mastery.folding;
 assert.equal(inspect(s).ready,false);
});
test('method identity, manual, finite workshop terms, adaptation and reproduction survive a real craft',()=>{
 const s=craft(fixture()).state,before=structuredClone(s),p=inspect(s);
 assert.ok(p.ready,JSON.stringify(p));assert.equal(p.seconds,4);
 for(const change of [{method:'peening'},{property:'toughness'}]){
  const alt=inspect(s,{...spec,...change});assert.ok(alt.ready);assert.notEqual(alt.designId,p.designId);
  const altered=resolve(s,request(s,{...p,inputs:alt.inputs}),'player');
  assert.equal(altered.result.reason,'physical-design-capability');assert.equal(altered.state,s);
 }
 assert.deepEqual(s,before);
 const {state:n,result:r}=craft(s,p),record=r.inventory.creation;
 assert.equal(n.goods.stocks.a.billet,s.goods.stocks.a.billet-2);
 assert.equal(n.goods.stocks.a.hammer,1);assert.equal(n.targets.forge.goods.uses,s.targets.forge.goods.uses-1);
 assert.equal(r.elapsed,p.seconds);assert.equal(r.manaDelta,-p.manaCost);
 const d=n.goods.recipes[p.designId].creation;
 assert.deepEqual(d.methods,[{skill:'folding',property:'hardness'}]);
 assert.deepEqual(d.skills,['forging','folding']);
 assert.ok(n.actors.a.knowledge.includes('fact-'+p.designId));
 assert.equal(record.methods[0].skill,'folding');
 assert.equal(record.methods[0].mastery,55);
 assert.equal(record.methods[0].after,record.properties.hardness);
 assert.deepEqual(n.goods.items[record.item].creationRecord.methods,record.methods);
 const parent=p.designId;
 for(const change of [{method:'peening'},{property:'toughness'}]){
  assert.equal(inspect(n,{...spec,parent,...change}).ready,false);
 }
 const adapted=inspect(n,{workshop:'forge',name:'Inlaid blade',parent,material:'inlay',quantity:1,property:'resonance'});
 assert.ok(adapted.ready);assert.equal(adapted.seconds,2*p.seconds);
 const child=craft(n,adapted);
 assert.deepEqual(child.state.goods.recipes[adapted.designId].creation.methods,d.methods);
 assert.deepEqual(child.result.inventory.creation.components,{billet:2,inlay:1});
 const copy=inspectWorkshop(n,'a','player').options.find(x=>x.inputs?.reproduceDesign?.design===p.designId);
 assert.ok(copy);assert.equal(craft(n,copy).result.inventory.creation.design,p.designId);
 const outsider=structuredClone(n);
 outsider.actors.b={controller:'guest',location:'yard',living:ordinaryHuman('Reader'),mana:100,attribute:100,proficiency:2,
  knowledge:['fact-'+p.designId,'fact-workshop-notes'],
  career:{smith:{skills:['forging'],qualifications:[],reputation:0,mastery:{forging:60}}}};
 outsider.economy.balances.b=0;outsider.goods.stocks.b={hammer:1,billet:2};
 assert.equal(inspectWorkshop(outsider,'b','guest',copy.targetId).reason,'professional-capability');
});
test('a new property still needs its actual additional component',()=>{
 const s=craft(fixture()).state;
 const components=[{material:'inlay',property:'resonance',quantity:2}];
 const x={...spec,property:'resonance',components};
 const p=inspect(s,x);
 assert.ok(p.ready,JSON.stringify(p));assert.equal(inspect(s,{...x,property:'cooling'}).ready,false);
 const low=structuredClone(s);low.goods.stocks.a.inlay=1;
 assert.equal(inspect(low,x).reason,'materials-or-tools');
 const {state,result}=craft(s,p);
 assert.equal(state.goods.stocks.a.inlay,undefined);
 assert.equal(result.inventory.creation.methods[0].property,'resonance');
});
test('a new manual name alone cannot turn the same exercise into another demonstration',()=>{
 const s=craft(fixture()).state;
 const application=design=>{
  const p=inspect(s,design);
  assert.ok(p.ready,JSON.stringify(p));
  return {id:p.designId,method:creationLearningApplication(craft(s,p).state,p.designId)};
 };
 const first=application(spec),renamed=application({...spec,name:'The second workshop edition'});
 assert.notEqual(first.id,renamed.id);
 assert.equal(first.method,renamed.method);
 assert.notEqual(first.method,application({...spec,property:'toughness'}).method);
 assert.notEqual(first.method,application({...spec,method:'peening'}).method);
});
test('an Arcane method uses the exact proven application and pays the workshop and spell once',()=>{
 const untrained=craft(fixture(liveArcaneSetup())).state;
 assert.equal(inspect(untrained,{...spec,native}).ready,false);
 const s=craft(fixture(fill(ready(liveArcaneSetup())))).state;
 assert.equal(inspect(s,{...spec,native:{...native,application:'cool'}}).ready,false);
 const p=inspect(s,{...spec,native});
 assert.ok(p.ready,JSON.stringify(p));assert.ok(p.nativeWork.arcaneMana>0);
 assert.equal(p.manaCost,p.nativeWork.arcaneMana+s.targets.forge.goods.cost);
 const dry=structuredClone(s);dry.actors.a.mana=p.manaCost-1;
 assert.equal(inspect(dry,{...spec,native}).reason,'resource');
 const {state,result}=craft(s,p);
 assert.equal(state.actors.a.mana,s.actors.a.mana-p.manaCost);
 const expected={system:'arcane',subject:'spell-1',application:'heat'};
 assert.deepEqual(state.goods.recipes[p.designId].creation.methods[0].native,expected);
 assert.deepEqual(result.inventory.creation.methods[0].native,expected);
 assert.equal(result.spellUse.manaDelta,-p.nativeWork.arcaneMana);
 // A second technique may improve another property, but the parent's
 // heating application stays bound to the original one and is paid once.
 const next=fill(state);
 const child=inspect(next,{...spec,parent:p.designId,method:'peening',property:'toughness'});
 assert.ok(child.ready,JSON.stringify(child));
 const refined=craft(next,child);
 assert.deepEqual(refined.result.inventory.creation.methods.map(m=>m.native),[expected,undefined]);
 assert.equal(refined.result.manaDelta,-child.manaCost);
 assert.equal(refined.result.spellUse.manaDelta,-child.nativeWork.arcaneMana);
});
