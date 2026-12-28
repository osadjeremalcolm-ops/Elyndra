import {equipmentCondition} from './crafted-equipment.mjs';
import {clinicalSupplyOptions,institutionalMedicineOptions} from './goods.mjs';
import {heritageFoundation} from './starting-world-heritage.mjs';
import {spellPracticeRequired} from './arcane.mjs';
import {patternPracticeRequired} from './runic-refinement.mjs';
import {moneyText} from './currency.mjs';
import {storageTargetId,carriedTravel,evacuationLoad} from './storage-items.mjs';
import {test} from 'node:test';
import {actionWindows,contextualWindows} from './system-windows.mjs';
import assert from 'node:assert/strict';
import {fixture,currentFixture,resolve,resolveEncounter,validate,view,nextNpcTurn,worldView,inspectOriginalPhysical,inspectCombatComposition as inspectDirectCombat} from './engine.mjs';
import {ordinaryHuman} from './living-actor.mjs';
import {emptyWorld} from './world-registry.mjs';
import {validateJustice} from './justice.mjs';
import {decode} from './cloud-adapter.mjs';
import {prepare,reconcile} from './bridge.mjs';
import {inspectWorkshop,executeGameplay,inspectManuscriptDesign,inspectPhysicalDesign,inspectLocalGameplay} from './gameplay.mjs';
const req=(s,intent,targetId,actorId='a')=>({requestId:`${actorId}-${s.revision}-${intent}`,campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,intent,targetId,actorId});
const act=(s,intent,target,actor='a',principal='player')=>resolve(s,req(s,intent,target,actor),principal);
const author=(s,inputs)=>resolve(s,{requestId:`gm-${s.revision}`,campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,intent:'gm-register',inputs},'gm');
const target=(kind,extra)=>({location:'yard',progress:0,goods:{kind,cost:0,seconds:5,dc:0,uses:5,...extra}});
function setup(current=false){const s=current?currentFixture():fixture();s.world=emptyWorld('gm');s.actors.a.living=ordinaryHuman('Worker');s.actors.a.attribute=50;
 const item=(name,kind)=>({name,kind});const entity={kind:'business',name:'Workshop',summary:'A local workshop.',links:[]};
 const o=author(s,{entities:{shop:entity},items:{ore:item('Ore','material'),hammer:item('Hammer','tool'),blade:item('Blade','weapon'),scrap:item('Scrap','material')},recipes:{forge:{inputs:{ore:2},tools:{hammer:1},outputs:{blade:1},failure:{scrap:1}}},stocks:{a:{},shop:{ore:8,hammer:2}},accounts:['a','shop'],targets:{ore:target('gather',{item:'ore',vendor:'shop',quantity:2,price:0}),hammer:target('buy',{item:'hammer',vendor:'shop',quantity:1,price:3}),forge:target('craft',{recipe:'forge',dc:10}),sell:target('sell',{item:'blade',vendor:'shop',quantity:1,price:8})}});assert.equal(o.result.status,'committed',o.result.detail);o.state.economy.balances={a:10,shop:20};return o.state;}
const step=(s,intent,target)=>{const o=act(s,intent,target);assert.equal(o.result.status,'committed',JSON.stringify(o.result));return o.state;};
const prepared=(current=false)=>step(step(setup(current),'gather','ore'),'buy','hammer');
const reject=(s,intent,target,reason)=>{const o=act(s,intent,target);assert.equal(o.result.reason,reason);assert.equal(o.state,s);};
test('runtime definitions support gathering, buying, crafting and sale with conserved funds',()=>{let s=setup();reject(s,'craft','forge','materials-or-tools');s=step(s,'gather','ore');reject(s,'craft','forge','materials-or-tools');s=step(s,'buy','hammer');s=step(s,'craft','forge');assert.deepEqual(s.goods.stocks.a,{hammer:1,blade:1});s=step(s,'sell','sell');assert.deepEqual(s.goods.stocks.a,{hammer:1});assert.deepEqual(s.goods.stocks.shop,{ore:6,hammer:1,blade:1});assert.deepEqual(s.economy.balances,{a:15,shop:15});assert.equal(s.time,20);});
test('failed crafting consumes inputs but retains tools and produces configured byproducts',()=>{const s=prepared();s.actors.a.attribute=10;s.actors.a.proficiency=0;s.targets.forge.goods.dc=20;const o=act(s,'craft','forge');assert.equal(o.result.success,false);assert.deepEqual(o.state.goods.stocks.a,{hammer:1,scrap:1});assert.equal(o.state.targets.forge.goods.uses,4);});
test('stock, funds, physical requirements and use limits reject without side effects',()=>{const s=setup();s.economy.balances.a=0;reject(s,'buy','hammer','funds');s.economy.balances.a=10;s.goods.stocks.shop.ore=1;reject(s,'gather','ore','stock');s.goods.stocks.shop.ore=8;s.targets.ore.goods.uses=0;reject(s,'gather','ore','goods-unavailable');s.targets.ore.goods.uses=1;s.targets.ore.physical={requires:['grip']};s.actors.a.living.health.injuries=[{id:'wound',site:'arm',description:'fracture',blocks:['grip']}];reject(s,'gather','ore','physical-capability');reject(s,'practice','ore','unsupported');});
test('crafting requires named professional credentials when specified',()=>{let s=prepared();s.economy.professions.smith={skills:[],qualifications:['license'],levels:[{cp:0,title:'Smith'}]};s.goods.recipes.forge.credential={profession:'smith',qualification:'license'};reject(s,'craft','forge','professional-capability');s.actors.a.career={smith:{cp:0,skills:[],qualifications:['license'],reputation:0}};assert.equal(act(s,'craft','forge').result.success,true);});
test('opening stock registration cannot overwrite or grant existing actors items',()=>{const s=setup();assert.equal(author(s,{stocks:{a:{ore:9}}}).result.reason,'world-definition');assert.equal(author(s,{entities:{a:{kind:'person',name:'Actor',summary:'x',links:[]}},stocks:{a:{ore:9}}}).result.reason,'world-definition');assert.equal(author(s,{items:{ore:{name:'Replacement',kind:'material'}}}).result.reason,'world-definition');});
test('NPC competition uses the same finite material stock and opportunity',()=>{let s=setup();s.actors.b={...structuredClone(s.actors.a),controller:'world',knowledge:['notice'],agency:{personality:{ambition:50,diligence:50,caution:50,compassion:50,sociability:50},relationships:{},goals:[],memory:[],consents:[],shareable:[],carePolicy:'open',routine:{interval:10,nextAt:0}}};s.goods.stocks.b={};s.targets.ore.opportunity={intent:'gather',motive:'duty',priority:50,knowledge:'notice',opensAt:0,closesAt:100,uses:1};const q=nextNpcTurn(s,'world'),o=resolve(s,q,'world');assert.equal(o.result.npcAction.intent,'gather');assert.deepEqual(o.state.goods.stocks.b,{ore:2});assert.equal(o.state.goods.stocks.shop.ore,6);assert.equal(nextNpcTurn(o.state,'world'),null);});
test('trade persists and replays through cloud bridge without duplicate payment',()=>{const s=prepared(true),q=req(s,'craft','forge'),p=prepare({revision:'p1',text:JSON.stringify(s)},q,'player');const n=decode(p.after,'disposable');assert.deepEqual(reconcile({text:p.after},q,'player'),resolve(s,q,'player').result);assert.deepEqual(resolve(n,q,'player').state,n);assert.equal(n.goods.stocks.a.blade,1);});
test('inventory view is owner-only and GM sees world stocks',()=>{const s=prepared(),v=view(s,'a','player');assert.equal(v.inventory.length,2);v.inventory[0].quantity=99;assert.equal(s.goods.stocks.a.ore,2);assert.throws(()=>view(s,'a','other'),/unauthorized/);assert.equal(worldView(s,'gm').goods.stocks.shop.ore,6);assert.equal(worldView(s,'player','a').goods,undefined);});
test('invalid recipes and targets fail validation; overlapping tools and ingredients require both',()=>{const s=prepared();s.goods.recipes.forge.tools.ore=1;reject(s,'craft','forge','materials-or-tools');s.goods.recipes.forge.outputs.fake=1;assert.throws(()=>validate(s),/invalid recipe/);delete s.goods.recipes.forge.outputs.fake;s.targets.hammer.goods.price=-1;assert.throws(()=>validate(s),/invalid trade target/);});
test('vendor cannot buy without funds and trade cannot overflow stock',()=>{const s=step(prepared(),'craft','forge');s.economy.balances.shop=0;reject(s,'sell','sell','funds');s.economy.balances.shop=20;s.goods.stocks.shop.blade=Number.MAX_SAFE_INTEGER;reject(s,'sell','sell','stock');});
test('fixed-price exchanges resolve without rolls even for low-attribute actors',()=>{const s=setup();s.actors.a.attribute=0;s.actors.a.proficiency=0;const o=act(s,'buy','hammer');assert.equal(o.result.success,true);assert.equal(o.result.roll,null);assert.equal(o.state.rng,s.rng);assert.equal(o.state.economy.balances.a,7);});

function creationFixture(mastery=70,current=false){
 let s=prepared(current);
 s.economy.professions.smith={skills:['forging','metallurgy'],qualifications:[],levels:[{cp:0,title:'Smith'}]};
 s.actors.a.career={smith:{cp:0,skills:['forging','metallurgy'],qualifications:[],reputation:0,mastery:{forging:mastery,metallurgy:mastery}}};
 const material=(name,grade,purity,properties)=>({name,kind:'material',material:{grade,rarity:'uncommon',purity,condition:100,origin:'Test rift deposit',form:'refined',properties,traits:[]}});
 const r=author(s,{entities:{deposit:{kind:'site',name:'Rift deposit',summary:'Finite recovered materials',links:[]}},items:{riftMetal:material('Rift metal',7,90,{hardness:160,spatial:140}),channel:material('Conductive alloy',4,100,{spatial:95}),sword:{name:'Spatial sword',kind:'weapon'}},stocks:{deposit:{riftMetal:4,channel:2}},recipes:{design:{inputs:{riftMetal:2,channel:1},outputs:{sword:1},tools:{hammer:1},failure:{scrap:1},creation:{profession:'smith',skills:['forging','metallurgy'],properties:{hardness:['riftMetal'],spatial:['riftMetal','channel']},challenge:80}}},targets:{metal:target('gather',{vendor:'deposit',item:'riftMetal',quantity:2,price:0}),channel:target('gather',{vendor:'deposit',item:'channel',quantity:1,price:0}),createSword:target('craft',{recipe:'design',dc:10})}});
 assert.equal(r.result.status,'committed',JSON.stringify(r.result));s=r.state;
 return step(step(s,'gather','metal'),'gather','channel');
}
test('component-based crafting derives unique properties and awards mastery from actual challenging success',()=>{
 let s=creationFixture(70);validate(s);
 const q=req(s,'craft','createSword'),r=resolve(s,q,'player');assert.equal(r.result.status,'committed',JSON.stringify(r.result));assert.equal(r.result.success,true);
 s=r.state;validate(s);const x=r.result.inventory.creation,k=x.item;
 assert.equal(k,'crafted-'+s.revision);assert.equal(s.goods.stocks.a[k],1);assert.equal(s.goods.stocks.a.sword,undefined);assert.equal(s.goods.stocks.a.riftMetal,undefined);assert.equal(s.goods.stocks.a.channel,undefined);assert.equal(s.goods.stocks.a.hammer,1);
 assert.equal(x.properties.hardness,Math.floor(144*x.quality/100));assert.equal(x.properties.spatial,Math.floor(95*x.quality/100));assert.equal(x.maker,'a');assert.equal(x.gradeName,'Common');assert.equal(s.actors.a.career.smith.mastery.forging,71);
 assert.deepEqual(resolve(s,q,'player').result,r.result);assert.equal(view(s,'a','player').inventory.find(i=>i.item===k).creation.quality,x.quality);
 const sale=author(s,{targets:{saleUnique:target('sell',{item:k,vendor:'shop',quantity:1,price:5})}});assert.equal(sale.result.status,'committed',JSON.stringify(sale.result));s=step(sale.state,'sell','saleUnique');validate(s);
 assert.equal(s.goods.stocks.a[k],undefined);assert.equal(s.goods.stocks.shop[k],1);assert.equal(s.goods.items[k].creationRecord.maker,'a');
});
test('same design and material inputs yield different performance with demonstrated skill, not rank titles',()=>{
 const low=creationFixture(10),high=creationFixture(95);
 low.actors.a.attribute=100;high.actors.a.attribute=100;
 const a=act(low,'craft','createSword'),b=act(high,'craft','createSword');
 assert.equal(a.result.success,true);assert.equal(b.result.success,true);
 assert.ok(b.result.inventory.creation.quality>a.result.inventory.creation.quality);
 assert.ok(b.result.inventory.creation.properties.hardness>100);
 assert.ok(b.result.inventory.creation.properties.spatial>a.result.inventory.creation.properties.spatial);
 assert.equal(b.state.actors.a.career.smith.mastery.forging,95);
 assert.equal(a.state.actors.a.career.smith.mastery.forging,13);
 validate(a.state);validate(b.state);
});
test('creation failure consumes actual components; only meaningful near misses teach, without a weapon or skill bypass',()=>{
 const s=creationFixture(10);s.actors.a.attribute=10;s.actors.a.proficiency=0;s.targets.createSword.goods.dc=12;
 // A fixed deterministic failure is not assumed from a random roll; use an
 // existing bounded seed fixture and inspect the real outcome.
 let failed;
 for(let seed=1;seed<=50&&!failed;seed++){
  const x=structuredClone(s);x.rng=seed;
  const r=act(x,'craft','createSword');if(r.result.status==='committed'&&!r.result.success&&r.result.dc-r.result.total>5)failed=r;
 }
 assert.ok(failed);validate(failed.state);assert.equal(failed.state.goods.stocks.a.riftMetal,undefined);assert.equal(failed.state.goods.stocks.a.scrap,1);assert.equal(failed.state.actors.a.career.smith.mastery.forging,10);assert.equal(failed.result.inventory.creation,undefined);
 let near;for(let seed=1;seed<=50&&!near;seed++){const x=structuredClone(s);x.rng=seed;const r=act(x,'craft','createSword');if(r.result.status==='committed'&&!r.result.success&&r.result.dc-r.result.total<=5)near={x,r};}
 assert.ok(near);const learned=near.r;validate(learned.state);
 assert.equal(learned.result.inventory.creation,undefined);assert.equal(learned.result.inventory.learningFromFailure,true);
 assert.equal(learned.state.actors.a.career.smith.mastery.forging,11);assert.equal(learned.state.goods.stocks.a.riftMetal,undefined);assert.equal(learned.state.goods.stocks.a.scrap,1);
 assert.deepEqual(resolve(learned.state,req(near.x,'craft','createSword'),'player'),learned);
 const untrained=creationFixture();delete untrained.actors.a.career.smith.mastery.metallurgy;untrained.actors.a.career.smith.skills=['forging'];reject(untrained,'craft','createSword','professional-capability');
 const invalid=creationFixture();invalid.goods.recipes.design.creation.properties.spatial=['hammer'];assert.throws(()=>validate(invalid),/invalid creation property sources/);
});

function processFixture(mastery=95,current=false){
 let s=creationFixture(mastery,current);
 const m=(name,purity,grade,properties,traits,origin)=>({name,kind:'material',material:{grade,rarity:'rare',purity,condition:100,origin,form:'ore',unit:'gram',properties,traits}});
 const r=author(s,{entities:{seam:{kind:'site',name:'Rift ore seam',summary:'Finite ore',links:[]}},facts:{'fact-refining-insight':{entityId:'seam',text:'Controlled refining retains intrinsic spatial resonance.',kind:'fact',discovery:'resolved'}},items:{raw:m('Raw void ore',73,7,{hardness:160,spatial:140},['spatial-resonance'],'Rift seam'),binder:m('Binder metal',100,3,{hardness:40,mana:80},[],'Native mine'),refined:{...m('Refined metal',99,7,{hardness:1},[],'Template'),material:{...m('Refined metal',99,7,{},[],'Template').material,form:'ingot'}},alloy:{...m('Mixed alloy',99,4,{},[],'Template'),material:{...m('Mixed alloy',99,4,{},[],'Template').material,form:'alloy'}}},stocks:{seam:{raw:200,binder:50}},recipes:{refine:{inputs:{raw:100},outputs:{refined:100},tools:{hammer:1},failure:{scrap:1},creation:{profession:'smith',skills:['metallurgy'],challenge:80,process:{purity:99,recovery:100},insight:'fact-refining-insight'}},blend:{inputs:{raw:100,binder:50},outputs:{alloy:150},tools:{hammer:1},failure:{scrap:1},creation:{profession:'smith',skills:['metallurgy'],challenge:80,process:{purity:82,recovery:100}}}},targets:{rawOre:target('gather',{vendor:'seam',item:'raw',quantity:100,price:0}),binderOre:target('gather',{vendor:'seam',item:'binder',quantity:50,price:0}),refineOre:target('craft',{recipe:'refine',dc:10}),blendOre:target('craft',{recipe:'blend',dc:10})}});
 assert.equal(r.result.status,'committed',JSON.stringify(r.result));s=r.state;s.actors.a.attribute=100;
 return step(s,'gather','rawOre');
}
test('refinement creates a finite measured lot, conserves recoverable content and enables knowledge-gated creation',()=>{
 let s=processFixture();validate(s);assert.ok(!s.actors.a.knowledge.includes('fact-refining-insight'));
 const q=req(s,'craft','refineOre'),r=resolve(s,q,'player');assert.equal(r.result.status,'committed',JSON.stringify(r.result));assert.equal(r.result.success,true);
 s=r.state;validate(s);assert.deepEqual(resolve(s,q,'player').result,r.result);
 const record=r.result.inventory.creation,k=record.item,m=s.goods.items[k].material;
 assert.equal(m.purity,73+Math.floor(26*record.quality/100));assert.ok(m.purity>90);
 assert.ok(record.quantity*m.purity<=7300);assert.equal(record.quantity,Math.floor(Math.floor(7300*(100+record.quality)/200)/m.purity));
 assert.equal(s.goods.stocks.a[k],record.quantity);assert.equal(s.goods.stocks.a.raw,undefined);assert.equal(s.goods.stocks.a.refined,undefined);
 assert.equal(m.properties.hardness,160);assert.equal(m.properties.spatial,140);assert.deepEqual(m.traits,['spatial-resonance']);assert.equal(m.origin,'Rift seam');assert.equal(m.unit,'gram');
 assert.deepEqual(r.result.inventory.learned,['fact-refining-insight']);assert.ok(s.actors.a.knowledge.includes('fact-refining-insight'));
 const o=author(s,{recipes:{refinedBlade:{inputs:{[k]:20},outputs:{sword:1},tools:{hammer:1},failure:{scrap:1},creation:{profession:'smith',skills:['forging'],challenge:80,knowledge:['fact-refining-insight'],properties:{hardness:[k],spatial:[k]}}}},targets:{makeRefinedBlade:target('craft',{recipe:'refinedBlade',dc:10}),sellRefined:target('sell',{item:k,vendor:'shop',quantity:10,price:2})}});
 assert.equal(o.result.status,'committed',JSON.stringify(o.result));s=o.state;
 const unknown=structuredClone(s);unknown.actors.a.knowledge=unknown.actors.a.knowledge.filter(x=>x!=='fact-refining-insight');reject(unknown,'craft','makeRefinedBlade','professional-capability');
 const blade=act(s,'craft','makeRefinedBlade');assert.equal(blade.result.success,true);s=blade.state;validate(s);
 assert.equal(blade.result.inventory.creation.properties.hardness,Math.floor(Math.floor(160*m.purity/100)*blade.result.inventory.creation.quality/100));
 s=step(s,'sell','sellRefined');validate(s);assert.equal(s.goods.stocks.a[k],record.quantity-30);assert.equal(s.goods.stocks.shop[k],10);
 const duplicate=author(s,{entities:{fake:{kind:'site',name:'Fake stock',summary:'Invalid duplicated batch',links:[]}},stocks:{fake:{[k]:20}}});assert.equal(duplicate.result.reason,'world-definition');
});
test('a reusable refined-material shop sells actual measured creation lots, never template stock',async()=>{
 const {marketPrice}=await import('./goods.mjs');
 let s=processFixture(95,true);const refined=act(s,'craft','refineOre');assert.equal(refined.result.success,true);s=refined.state;
 const item=refined.result.inventory.creation.item,record=structuredClone(s.goods.items[item]),quantity=s.goods.stocks.a[item];
 assert.ok(quantity>=30);
 const offer={item:'refined',vendor:'shop',quantity:10,price:4,creationSupply:{design:'refine',minimumQuality:record.creationRecord.quality},market:{stockTarget:20,minPercent:50,maxPercent:200}};
 const registered=author(s,{targets:{supplyShop:target('sell',{item,vendor:'shop',quantity:20,price:2}),purchaseRefined:target('buy',offer),oversizedRefined:target('buy',{...offer,quantity:30})}});
 assert.equal(registered.result.status,'committed',JSON.stringify(registered.result));s=registered.state;
 reject(s,'buy','purchaseRefined','stock');
 s=step(s,'sell','supplyShop');assert.equal(s.goods.stocks.shop[item],20);assert.equal(s.goods.stocks.shop.refined,undefined);
 assert.equal(marketPrice(s,s.targets.purchaseRefined.goods),4);
 reject(s,'buy','oversizedRefined','stock');
 // A live GM receives the same lot and total price that execution will use.
 s.economy.balances.a=20;
 const local=n=>inspectLocalGameplay({text:JSON.stringify(n)},n.campaignId,'player','a').options;
 const before=JSON.stringify(s),visible=local(s),quote=visible.find(x=>x.targetId==='purchaseRefined');
 assert.equal(quote.price,4);assert.equal(quote.quantity,10);assert.equal(quote.lot.item,item);
 assert.equal(quote.lot.quality,record.creationRecord.quality);assert.equal(quote.lot.grade,record.creationRecord.grade);
 assert.deepEqual(quote.lot.material,record.material);assert.equal(quote.lot.maker,undefined);
 assert.ok(!visible.some(x=>x.targetId==='oversizedRefined'));
 assert.equal(JSON.stringify(s),before);
 const q=req(s,'buy','purchaseRefined'),out=resolve(s,q,'player');
 assert.equal(out.result.status,'committed',JSON.stringify(out.result));assert.equal(out.result.success,true);assert.equal(out.result.inventory.price,4);assert.deepEqual(out.result.inventory.items,{[item]:10});
 assert.equal(out.state.goods.stocks.a[item],quantity-10);assert.equal(out.state.goods.stocks.shop[item],10);
 assert.equal(out.state.economy.balances.a,s.economy.balances.a-4);assert.equal(out.state.economy.balances.shop,s.economy.balances.shop+4);
 assert.deepEqual(out.state.goods.items[item],record);assert.equal(out.state.goods.stocks.a.refined,undefined);assert.equal(marketPrice(out.state,out.state.targets.purchaseRefined.goods),6);
 const second=local(out.state).find(x=>x.targetId==='purchaseRefined');assert.equal(second.price,6);assert.equal(second.lot.item,item);
 const poor=structuredClone(out.state);poor.economy.balances.a=5;assert.ok(!local(poor).some(x=>x.targetId==='purchaseRefined'));
 const remote=structuredClone(out.state);remote.targets.purchaseRefined.location='remote-market';assert.ok(!local(remote).some(x=>x.targetId==='purchaseRefined'));
 validate(out.state);assert.deepEqual(resolve(out.state,q,'player'),out);
 const impossible=author(s,{targets:{tooLarge:target('buy',{...offer,quantity:101})}});assert.equal(impossible.result.reason,'world-definition');
 // The purchased material remains the same measured, traceable ingredient.
 const made=author(out.state,{recipes:{worked:{inputs:{[item]:10},outputs:{sword:1},tools:{hammer:1},failure:{scrap:1},creation:{profession:'smith',skills:['forging'],challenge:40,properties:{hardness:[item]}}}},targets:{workPurchased:target('craft',{recipe:'worked',dc:10})}});
 assert.equal(made.result.status,'committed',JSON.stringify(made.result));const forged=act(made.state,'craft','workPurchased');assert.equal(forged.result.success,true);assert.deepEqual(forged.result.inventory.creation.components,{[item]:10});assert.equal(forged.state.goods.stocks.a[item],quantity-20);validate(forged.state);
});
test('an independent workshop purchases a compatible refined lot and uses it in a property-based design',()=>{
 let s=processFixture();const refined=act(s,'craft','refineOre');assert.equal(refined.result.success,true);s=refined.state;
 const item=refined.result.inventory.creation.item,quantity=s.goods.stocks.a[item];
 const reg=author(s,{recipes:{openForge:{inputs:{metal:10},outputs:{sword:1},tools:{hammer:1},failure:{scrap:1},creation:{profession:'smith',skills:['forging'],challenge:40,properties:{hardness:['metal']},alternatives:{metal:{unit:'gram',form:'ingot',minimumPurity:90,properties:{hardness:100}}}}}},targets:{stockShop:target('sell',{item,vendor:'shop',quantity:20,price:2}),buyRefined:target('buy',{item:'refined',vendor:'shop',quantity:10,price:4,creationSupply:{design:'refine',minimumQuality:70}}),openForge:target('craft',{recipe:'openForge',dc:10})}});
 assert.equal(reg.result.status,'committed',JSON.stringify(reg.result));s=step(reg.state,'sell','stockShop');
 s.actors.b={...structuredClone(s.actors.a),controller:'world',knowledge:['notice'],agency:{personality:{ambition:50,diligence:80,caution:20,compassion:50,sociability:20},relationships:{},goals:[],memory:[],consents:[],shareable:[],carePolicy:'open',routine:{interval:1,nextAt:0},livelihood:{coinReserve:1,stock:{sword:1},opportunities:{buyRefined:'notice',openForge:'notice'}}}};
 s.economy.balances.b=5;s.goods.stocks.b={hammer:1};validate(s);
 const turn=n=>{const q=nextNpcTurn(n,'world');assert.ok(q);const o=resolve(n,q,'world');assert.equal(o.result.status,'committed',JSON.stringify(o.result));assert.equal(o.result.success,true);validate(o.state);assert.deepEqual(resolve(o.state,q,'world'),o);return o;};
 const remote=structuredClone(s);remote.targets.buyRefined.location='remote-market';assert.equal(nextNpcTurn(remote,'world'),null);
 const bought=turn(s);assert.equal(bought.result.npcAction.targetId,'buyRefined');assert.deepEqual(bought.result.inventory.items,{[item]:10});assert.equal(bought.state.goods.stocks.shop[item],10);assert.equal(bought.state.economy.balances.b,1);assert.equal(bought.state.goods.stocks.a[item],quantity-20);
 bought.state.time=Math.max(bought.state.time,bought.state.actors.b.agency.routine.nextAt);
 const made=turn(bought.state);assert.equal(made.result.npcAction.targetId,'openForge');assert.deepEqual(made.result.inventory.creation.components,{[item]:10});assert.equal(made.state.goods.stocks.b[item],undefined);assert.equal(made.state.goods.stocks.b.hammer,1);assert.equal(made.state.goods.stocks.b[made.result.inventory.creation.item],1);assert.equal(made.state.economy.balances.b,1);
 made.state.time=Math.max(made.state.time,made.state.actors.b.agency.routine.nextAt);assert.equal(nextNpcTurn(made.state,'world'),null);
});
test('alloy composition reflects all actual inputs, including dilution of absent properties',()=>{
 let s=processFixture();s=step(s,'gather','binderOre');const r=act(s,'craft','blendOre');assert.equal(r.result.success,true);s=r.state;validate(s);
 const x=r.result.inventory.creation,m=s.goods.items[x.item].material;
 assert.equal(m.properties.hardness,Math.floor((7300*160+5000*40)/12300));assert.equal(m.properties.spatial,Math.floor(7300*140/12300));assert.equal(m.properties.mana,Math.floor(5000*80/12300));
 assert.equal(m.grade,Math.floor((7300*7+5000*3)/12300));assert.deepEqual(m.traits,[]);assert.equal(m.origin,'Rift seam + Native mine');
 assert.ok(x.quantity*m.purity<=12300);assert.ok(x.quantity<=150);assert.equal(s.goods.stocks.a.raw,undefined);assert.equal(s.goods.stocks.a.binder,undefined);
 const bad=processFixture();bad.goods.items.binder.material.unit='litre';assert.throws(()=>validate(bad),/invalid material process/);
});
test('unsuccessful processing does not create recovered stock or reveal experimental knowledge',()=>{
 const s=processFixture(10);s.actors.a.attribute=10;s.actors.a.proficiency=0;s.targets.refineOre.goods.dc=10;
 let r;for(let seed=1;seed<=50&&!r;seed++){const trial=structuredClone(s);trial.rng=seed;const outcome=act(trial,'craft','refineOre');if(outcome.result.status==='committed'&&!outcome.result.success&&outcome.result.dc-outcome.result.total>5)r=outcome;}
 assert.ok(r,'feasible uncertain refinement must permit failure');validate(r.state);
 assert.equal(r.state.goods.stocks.a.raw,undefined);assert.equal(r.state.goods.stocks.a.scrap,1);assert.ok(!r.state.actors.a.knowledge.includes('fact-refining-insight'));assert.equal(r.result.inventory.creation,undefined);assert.equal(r.state.actors.a.career.smith.mastery.metallurgy,10);
});

test('a measured workshop capability accepts alternative tools and rejects inadequate condition',()=>{
 let s=processFixture(70);
 const tool=(name,power,condition)=>({name,kind:'tool',material:{grade:4,rarity:'uncommon',purity:100,condition,origin:'Local workshop',form:'forge',properties:{'heat-output':power},traits:[]}});
 const r=author(s,{entities:{toolseller:{kind:'business',name:'Equipment merchant',summary:'Available workshop equipment',links:[]}},items:{forgeA:tool('Arcane forge',130,100),forgeB:tool('High-temperature crucible',200,100),damagedForge:tool('Damaged forge',200,40)},stocks:{toolseller:{forgeA:1,forgeB:1,damagedForge:1}},targets:{takeA:target('gather',{vendor:'toolseller',item:'forgeA',quantity:1,price:0}),takeB:target('gather',{vendor:'toolseller',item:'forgeB',quantity:1,price:0}),takeDamaged:target('gather',{vendor:'toolseller',item:'damagedForge',quantity:1,price:0})}});
 assert.equal(r.result.status,'committed',JSON.stringify(r.result));s=r.state;
 s.goods.recipes.refine.creation.capabilities={'heat-output':100};validate(s);
 reject(s,'craft','refineOre','workshop-capability');
 const damaged=step(structuredClone(s),'gather','takeDamaged');reject(damaged,'craft','refineOre','workshop-capability');
 for(const [action,key,value] of [['takeA','forgeA',130],['takeB','forgeB',200]]){
  const owned=step(structuredClone(s),'gather',action),x=act(owned,'craft','refineOre');assert.equal(x.result.success,true);validate(x.state);
  assert.deepEqual(x.result.inventory.workshop,{'heat-output':{item:key,value}});assert.equal(x.state.goods.stocks.a[key],1);
 }
});

test('individual manufacture and ordinary professional work share capability recognition',()=>{
 let s=creationFixture(70);
 s.economy.professions.smith.levels.push({cp:0,title:'Spatial metalworker',recognition:{mastery:{forging:71,metallurgy:71}}});
 validate(s);assert.equal(view(s,'a','player').career[0].title,'Expert smith');
 const r=act(s,'craft','createSword');assert.equal(r.result.success,true);validate(r.state);
 assert.equal(view(r.state,'a','player').career[0].recognitions[0],'Spatial metalworker');assert.equal(r.state.actors.a.career.smith.cp,0);
});

test('individual creation reuses grouped potential across related professional skills with no extra item or rank',()=>{
 const s=creationFixture(70);
 s.economy.professions.smith.talent={forging:'metalwork',metallurgy:'metalwork'};
 s.actors.a.living.development={ancestry:{lineages:[]},constitutions:[],potential:[{group:'artisanship',disciplines:['metalwork','runic'],profile:'SS'}]};
 validate(s);const r=act(s,'craft','createSword');assert.equal(r.result.success,true);validate(r.state);
 assert.equal(r.state.actors.a.career.smith.mastery.forging,79);assert.equal(r.state.actors.a.career.smith.mastery.metallurgy,79);
 assert.equal(r.state.goods.stocks.a[r.result.inventory.creation.item],1);
 assert.equal(r.state.actors.a.career.smith.cp,0);
});
test('professional potential improves earned practical precision without replacing skill gates or materials',()=>{
 const low=creationFixture(70);low.economy.professions.smith.talent={forging:'metalwork',metallurgy:'metalwork'};
 low.actors.a.living.development={ancestry:{lineages:[]},constitutions:[],potential:[{group:'artisanship',disciplines:['metalwork','runic'],profile:'F'}]};
 low.actors.a.attribute=20;low.targets.createSword.goods.dc=20;
 const high=structuredClone(low);high.actors.a.living.development.potential[0].profile='SS';
 const novice=structuredClone(high);novice.actors.a.career.smith.skills=['forging'];delete novice.actors.a.career.smith.mastery.metallurgy;
 reject(novice,'craft','createSword','professional-capability');
 validate(low);validate(high);
 const request=req(low,'craft','createSword'),a=resolve(low,request,'player'),b=resolve(high,request,'player');
 assert.equal(a.result.status,'committed',JSON.stringify(a.result));assert.equal(b.result.status,'committed',JSON.stringify(b.result));
 assert.equal(b.result.roll,a.result.roll);assert.equal(b.result.total,a.result.total+6);
 assert.equal(b.result.manaDelta,a.result.manaDelta);assert.equal(b.result.elapsed,a.result.elapsed);
 for(const out of [a,b]){validate(out.state);assert.equal(out.state.goods.stocks.a.riftMetal,undefined);assert.equal(out.state.goods.stocks.a.channel,undefined);assert.equal(out.state.goods.stocks.a.hammer,1);assert.equal(out.state.actors.a.living.development.potential.length,1);}
 assert.deepEqual(resolve(b.state,request,'player'),b);
});

test('specialised manufacture requires actual knowledge, skill mastery and expressed architecture, then improves only its own design',()=>{
 let s=creationFixture(70);
 const o=author(s,{entities:{archive:{kind:'site',name:'Artisan archive',summary:'Technical archive',links:[]}},facts:{'fact-phase-temper':{entityId:'archive',text:'Phase tempering principle',kind:'fact',discovery:'narrative'}}});
 assert.equal(o.result.status,'committed',JSON.stringify(o.result));s=o.state;
 const d=s.economy.professions.smith;d.specialisations={phaseTempering:{mastery:{forging:70,metallurgy:70},knowledge:['fact-phase-temper'],constitution:{id:'phase-eyes',nativeLaw:'artisan-v1'},precision:2,workmanship:12}};
 s.actors.a.living.development={ancestry:{lineages:['phase-line']},constitutions:[{id:'phase-eyes',nativeLaw:'artisan-v1',origin:'inherited',lineage:'phase-line',expression:'dormant'}],potential:[]};
 s.goods.recipes.design.creation.specialisation='phaseTempering';validate(s);
 reject(s,'craft','createSword','professional-capability');
 const revealed=resolve(s,{requestId:'reveal-phase',campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,intent:'gm-reveal',inputs:{actorId:'a',facts:['fact-phase-temper']}},'gm');
 assert.equal(revealed.result.status,'committed',JSON.stringify(revealed.result));s=revealed.state;
 reject(s,'craft','createSword','professional-capability');s.actors.a.living.development.constitutions[0].expression='expressed';
 assert.deepEqual(view(s,'a','player').career[0].specialisations,['phaseTempering']);validate(s);
 const ordinary=structuredClone(s);delete ordinary.goods.recipes.design.creation.specialisation;
 const novice=structuredClone(s);novice.actors.a.career.smith.mastery.forging=69;reject(novice,'craft','createSword','professional-capability');
 const a=act(ordinary,'craft','createSword'),b=act(s,'craft','createSword');assert.equal(a.result.success,true);assert.equal(b.result.success,true);validate(b.state);
 assert.ok(b.result.inventory.creation.quality>a.result.inventory.creation.quality);
 assert.equal(b.state.goods.stocks.a.riftMetal,undefined);assert.equal(b.state.goods.stocks.a.channel,undefined);assert.equal(b.state.goods.stocks.a.hammer,1);
 const invalid=structuredClone(s);invalid.goods.recipes.design.creation.skills=['forging'];assert.throws(()=>validate(invalid),/creation specialisation/);
});

test('a reusable design accepts an explicitly selected processed lot and consumes actual materials only once',()=>{
 let s=processFixture();
 const refined=act(s,'craft','refineOre');assert.equal(refined.result.success,true);s=refined.state;
 const key=refined.result.inventory.creation.item,material=s.goods.items[key].material;
 const exemplar={name:'Refined exemplar',kind:'material',material:{...material,origin:'Reference',properties:{hardness:110,spatial:100}}};
 const reg=author(s,{items:{example:exemplar},recipes:{flexible:{inputs:{example:20},outputs:{sword:1},tools:{hammer:1},failure:{scrap:1},creation:{profession:'smith',skills:['forging'],challenge:80,properties:{hardness:['example'],spatial:['example']},alternatives:{example:{form:'ingot',minimumGrade:5,minimumPurity:80,properties:{hardness:100,spatial:80}}}}}},targets:{flexibleBlade:target('craft',{recipe:'flexible',dc:10})}});
 assert.equal(reg.result.status,'committed',JSON.stringify(reg.result));s=reg.state;validate(s);
 reject(s,'craft','flexibleBlade','materials-or-tools');
 const invalid={...req(s,'craft','flexibleBlade'),inputs:{materials:{example:'riftMetal'}}};assert.equal(resolve(s,invalid,'player').result.reason,'material-selection');
 const q={...req(s,'craft','flexibleBlade'),inputs:{materials:{example:key}}};
 const r=resolve(s,q,'player');assert.equal(r.result.status,'committed',JSON.stringify(r.result));assert.equal(r.result.success,true);validate(r.state);
 const x=r.result.inventory.creation;
 assert.deepEqual(x.selection,{example:key});assert.deepEqual(x.components,{[key]:20});
 assert.equal(x.properties.hardness,Math.floor(Math.floor(material.properties.hardness*material.purity*material.condition/10000)*x.quality/100));
 assert.equal(r.state.goods.stocks.a[key],s.goods.stocks.a[key]-20);assert.equal(r.state.goods.stocks.a.example,undefined);
 assert.deepEqual(resolve(r.state,q,'player').result,r.result);
 assert.equal(resolve(r.state,{...q,inputs:{materials:{example:'example'}}},'player').result.reason,'conflict');
 const forged=structuredClone(r.state);forged.goods.items[x.item].creationRecord.properties.hardness++;assert.throws(()=>validate(forged),/crafted item provenance/);
});
test('a flexible design aggregates multiple slots from one actual lot and rejects insufficient aggregate stock',()=>{
 let s=creationFixture(70);const design=s.goods.recipes.design;
 design.creation.alternatives={channel:{minimumGrade:4,properties:{spatial:90}}};
 const q={...req(s,'craft','createSword'),inputs:{materials:{channel:'riftMetal'}}};
 assert.equal(resolve(s,q,'player').result.reason,'materials-or-tools');
 // Gather the remaining finite ore. No material is generated by the design.
 s=step(s,'gather','metal');const r=resolve(s,{...req(s,'craft','createSword'),inputs:q.inputs},'player');
 assert.equal(r.result.success,true);validate(r.state);assert.deepEqual(r.result.inventory.creation.components,{riftMetal:3});
 assert.equal(r.state.goods.stocks.a.riftMetal,1);assert.equal(r.state.goods.stocks.a.channel,1);
});
test('independent artisan chooses compatible stock for an authorised recipe without a player material decision',()=>{
 let s=creationFixture(70);const d=s.goods.recipes.design;
 d.creation.alternatives={channel:{minimumGrade:4,properties:{spatial:90}}};
 // The NPC owns four actual ore units and a retained tool; the player has none
 // of those transferred units. The opportunity is independently known.
 s=step(s,'gather','metal');
 s.actors.b={...structuredClone(s.actors.a),controller:'world',knowledge:['notice'],agency:{personality:{ambition:50,diligence:80,caution:20,compassion:50,sociability:20},relationships:{},goals:[],memory:[],consents:[],shareable:[],carePolicy:'open',routine:{interval:10,nextAt:0}}};
 s.economy.balances.b=0;s.goods.stocks.b={riftMetal:4,hammer:1};delete s.goods.stocks.a.riftMetal;delete s.goods.stocks.a.hammer;
 s.targets.createSword.opportunity={intent:'craft',motive:'duty',priority:50,knowledge:'notice',opensAt:0,closesAt:100,uses:1};validate(s);
 const q=nextNpcTurn(s,'world');assert.ok(q);const r=resolve(s,q,'world');assert.equal(r.result.status,'committed',JSON.stringify(r.result));assert.equal(r.result.success,true);validate(r.state);
 assert.deepEqual(r.result.inventory.creation.selection,{channel:'riftMetal'});assert.deepEqual(r.result.inventory.creation.components,{riftMetal:3});assert.equal(r.state.goods.stocks.b.riftMetal,1);assert.equal(r.state.goods.stocks.a.channel,1);
});

function appraisalFixture(current=false){
 let s=creationFixture(40,current);
 const facts={'fact-resonance':{entityId:'deposit',text:'This ore has spatial resonance 140.',kind:'fact',discovery:'resolved'},'fact-origin':{entityId:'deposit',text:'Ore came from a rift deposit.',kind:'fact',discovery:'resolved'},'fact-survey':{entityId:'deposit',text:'The northern seam is located.',kind:'fact',discovery:'narrative'}};
 const o=author(s,{facts,targets:{survey:target('gather',{vendor:'deposit',item:'riftMetal',quantity:2,price:0,requiresKnowledge:['fact-survey']})}});assert.equal(o.result.status,'committed',JSON.stringify(o.result));s=o.state;
 s.goods.items.riftMetal.appraisal={'property-spatial':'fact-resonance',origin:'fact-origin'};
 const t=author(s,{targets:{assay:target('appraise',{item:'riftMetal',cost:2,dc:12,appraisal:{profession:'smith',skill:'metallurgy',minimumMastery:30,challenge:60,fact:'fact-resonance',tool:'hammer'}}),traceOrigin:target('appraise',{item:'riftMetal',dc:10,appraisal:{profession:'smith',skill:'metallurgy',minimumMastery:30,challenge:60,fact:'fact-origin'}})}});
 assert.equal(t.result.status,'committed',JSON.stringify(t.result));validate(t.state);return t.state;
}
test('material appraisal reveals only earned intrinsic fields and develops the same professional skill without consuming samples',()=>{
 let s=appraisalFixture();const item=x=>view(x,'a','player').inventory.find(i=>i.item==='riftMetal').material;
 assert.equal(item(s).properties.spatial,undefined);assert.equal(item(s).origin,undefined);assert.equal(item(s).properties.hardness,160);
 const q=req(s,'appraise','assay'),r=resolve(s,q,'player');assert.equal(r.result.status,'committed',JSON.stringify(r.result));assert.equal(r.result.success,true);validate(r.state);
 assert.deepEqual(r.result.inventory.learned,['fact-resonance']);assert.equal(r.result.inventory.appraisal.material.properties.spatial,140);assert.equal(r.result.inventory.appraisal.material.origin,undefined);
 assert.equal(r.state.actors.a.mana,s.actors.a.mana-2);assert.equal(r.state.time,s.time+5);assert.deepEqual(r.state.goods.stocks.a,s.goods.stocks.a);assert.equal(r.state.actors.a.career.smith.mastery.metallurgy,43);
 assert.equal(item(r.state).properties.spatial,140);assert.equal(item(r.state).origin,undefined);assert.deepEqual(resolve(r.state,q,'player').result,r.result);reject(r.state,'appraise','assay','already-appraised');
 s=act(r.state,'appraise','traceOrigin').state;assert.equal(item(s).origin,'Test rift deposit');assert.equal(worldView(s,'gm').goods.items.riftMetal.material.properties.spatial,140);
});
test('a poor appraisal attempt grants no knowledge or mastery; no sample, tool or skill bypass',()=>{
 const s=appraisalFixture(),missing=structuredClone(s);delete missing.goods.stocks.a.riftMetal;reject(missing,'appraise','assay','materials-or-tools');
 const noTool=structuredClone(s);delete noTool.goods.stocks.a.hammer;reject(noTool,'appraise','assay','materials-or-tools');
 const novice=structuredClone(s);novice.actors.a.career.smith.mastery.metallurgy=29;reject(novice,'appraise','assay','professional-capability');
 s.actors.a.attribute=10;s.actors.a.proficiency=0;let failed;
 for(let seed=1;seed<=50&&!failed;seed++){const x=structuredClone(s);x.rng=seed;const r=act(x,'appraise','assay');if(r.result.status==='committed'&&!r.result.success&&r.result.dc-r.result.total>5)failed=r;}
 assert.ok(failed);validate(failed.state);assert.equal(failed.state.actors.a.mana,s.actors.a.mana-2);assert.equal(failed.state.actors.a.career.smith.mastery.metallurgy,40);assert.ok(!failed.state.actors.a.knowledge.includes('fact-resonance'));assert.deepEqual(failed.state.goods.stocks.a,s.goods.stocks.a);
});
test('a discovered seam yields finite actual stock only after local survey knowledge',()=>{
 let s=appraisalFixture();reject(s,'gather','survey','goods-knowledge');
 const r=resolve(s,{requestId:'survey-reveal',campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,intent:'gm-reveal',inputs:{actorId:'a',facts:['fact-survey']}},'gm');assert.equal(r.result.status,'committed');s=r.state;
 s=step(s,'gather','survey');assert.equal(s.goods.stocks.a.riftMetal,4);assert.equal(s.goods.stocks.deposit.riftMetal,undefined);reject(s,'gather','survey','stock');
 const invalid=structuredClone(s);invalid.goods.items.riftMetal.appraisal['property-unknown']='fact-resonance';assert.throws(()=>validate(invalid),/invalid appraisal seals/);
});
test('independent appraisers earn private knowledge from their own sample',()=>{
 let s=appraisalFixture();s.actors.b={...structuredClone(s.actors.a),controller:'world',knowledge:['notice'],agency:{personality:{ambition:50,diligence:80,caution:20,compassion:50,sociability:20},relationships:{},goals:[],memory:[],consents:[],shareable:[],carePolicy:'open',routine:{interval:10,nextAt:0}}};
 s.economy.balances.b=0;s.goods.stocks.b={riftMetal:1,hammer:1};s.targets.assay.opportunity={intent:'appraise',motive:'duty',priority:50,knowledge:'notice',opensAt:0,closesAt:100,uses:1};validate(s);
 const q=nextNpcTurn(s,'world');assert.ok(q);const r=resolve(s,q,'world');assert.equal(r.result.success,true);validate(r.state);assert.ok(r.state.actors.b.knowledge.includes('fact-resonance'));assert.ok(!r.state.actors.a.knowledge.includes('fact-resonance'));
 assert.equal(view(r.state,'a','player').inventory.find(i=>i.item==='riftMetal').material.properties.spatial,undefined);assert.equal(view(r.state,'b','world').inventory.find(i=>i.item==='riftMetal').material.properties.spatial,140);
});

function equipmentFixture(current=false){
 let s=creationFixture(95,current);
 s.goods.recipes.design.creation.equipment={slot:'weapon',channel:'kinetic',property:'hardness',divisor:10,precision:{property:'spatial',divisor:40,maximum:4}};
 let r=act(s,'craft','createSword');assert.equal(r.result.success,true);s=r.state;const blade=r.result.inventory.creation.item;
 s.actors.b={...structuredClone(s.actors.a),controller:'defender',attribute:14,knowledge:[],living:ordinaryHuman('Defender')};delete s.actors.b.career;
 s.goods.stocks.b={};s.economy.balances.b=0;
 const o=author(s,{targets:{readyBlade:target('equip',{item:blade}),stowBlade:target('unequip',{item:blade}),sellBlade:target('sell',{item:blade,vendor:'shop',quantity:1,price:5}),strike:{location:'yard',progress:0,context:{actorId:'a',description:'Sword strike',cost:3,seconds:5,dc:1,uses:1,requiresKnowledge:[],successFacts:[]},combat:{kind:'strike',opponent:'b',damage:20,damageKind:'kinetic',weapon:true}}}});
 assert.equal(o.result.status,'committed',JSON.stringify(o.result));return {s:o.state,blade};
}
test('crafted weapon is an owned readied item whose actual properties alter one shared combat impact',()=>{
 let {s,blade}=equipmentFixture();reject(s,'attempt','strike','equipment-capability');
 const r=act(s,'equip','readyBlade');assert.equal(r.result.status,'committed',JSON.stringify(r.result));s=r.state;validate(s);assert.equal(view(s,'a','player').equipment.weapon.item,blade);assert.equal(s.goods.stocks.a[blade],1);
 const x=s.goods.items[blade].creationRecord,bonus=Math.floor(x.properties.hardness/10),q=req(s,'attempt','strike'),hit=resolve(s,q,'player');assert.equal(hit.result.success,true);validate(hit.state);
 assert.equal(view(s,'a','player').inventory.find(i=>i.item===blade).creation.gradeName,'Uncommon');
 assert.equal(hit.result.combat.damage,20+bonus);assert.equal(hit.result.combat.weapon.bonus,bonus);assert.equal(hit.state.actors.b.living.health.hp,80-bonus);assert.equal(hit.state.actors.a.mana,s.actors.a.mana-3);
 assert.deepEqual(resolve(hit.state,q,'player').result,hit.result);assert.equal(hit.state.goods.stocks.a[blade],1);
});
test('equipped stock sale clears the reference; unowned equipment cannot be readied or used',()=>{
 let {s,blade}=equipmentFixture();s=step(s,'equip','readyBlade');s=step(s,'unequip','stowBlade');assert.equal(view(s,'a','player').equipment,undefined);
 s=step(s,'equip','readyBlade');s=step(s,'sell','sellBlade');validate(s);
 assert.equal(s.goods.stocks.shop[blade],1);assert.equal(view(s,'a','player').equipment,undefined);reject(s,'equip','readyBlade','equipment-unavailable');reject(s,'attempt','strike','equipment-capability');
});
test('crafted armor reduces matching direct impact without duplicating native health or guard ownership',()=>{
 let s=creationFixture(95);
 const o=author(s,{items:{plate:{name:'Forged plate',kind:'armor'}},recipes:{plateDesign:{inputs:{riftMetal:2},tools:{hammer:1},outputs:{plate:1},failure:{scrap:1},creation:{profession:'smith',skills:['forging'],challenge:80,properties:{hardness:['riftMetal']},equipment:{slot:'armor',channel:'kinetic',property:'hardness',divisor:10}}}},targets:{makePlate:target('craft',{recipe:'plateDesign',dc:10})}});
 assert.equal(o.result.status,'committed',JSON.stringify(o.result));s=o.state;const r=act(s,'craft','makePlate');assert.equal(r.result.success,true);s=r.state;const plate=r.result.inventory.creation.item,capacity=Math.floor(r.result.inventory.creation.properties.hardness/10);
 s.actors.b={...structuredClone(s.actors.a),controller:'attacker',attribute:100,knowledge:[],living:ordinaryHuman('Attacker')};delete s.actors.b.career;s.economy.balances.b=0;s.goods.stocks.b={};
 s.targets.wearPlate=target('equip',{item:plate});s=step(s,'equip','wearPlate');
 const strike=(kind)=>({location:'yard',progress:0,context:{actorId:'b',description:'Strike',cost:3,seconds:5,dc:1,uses:1,requiresKnowledge:[],successFacts:[]},combat:{kind:'strike',opponent:'a',damage:30,damageKind:kind}});
 s.targets.kinetic=strike('kinetic');s.targets.magical=strike('magical');validate(s);
 const hit=act(s,'attempt','kinetic','b','attacker');assert.equal(hit.result.success,true);assert.equal(hit.result.combat.damage,30-capacity);assert.deepEqual(hit.result.combat.armor,{item:plate,absorbed:capacity});validate(hit.state);
 const magic=act(hit.state,'attempt','magical','b','attacker');assert.equal(magic.result.success,true);assert.equal(magic.result.combat.damage,30);assert.equal(magic.result.combat.armor,undefined);validate(magic.state);
 // A unique crafted plate with a single remaining contact of integrity.
 // Both participants commit on the same instant; only the actual incoming
 // matching hit wears the plate, and the next attack sees degraded armor.
 s.goods.recipes.plateDesign.creation.equipment.durability={property:'hardness',divisor:100000,wear:1};
 s.actors.a.attribute=80;s.actors.b.attribute=80;s.actors.b.controller='world';
 s.actors.a.combatCoordinates={location:'yard',x:0,y:0};s.actors.b.combatCoordinates={location:'yard',x:1,y:0};
 s.targets.probe={location:'yard',progress:0,context:{actorId:'a',description:'Observed contact',cost:1,seconds:1,dc:1,uses:1,requiresKnowledge:[],successFacts:[]},combat:{kind:'strike',opponent:'b',damage:1,damageKind:'kinetic',repeatable:true}};
 s.targets.reply=strike('kinetic');s.targets.reply.combat.repeatable=true;
 s.targets.answer={...structuredClone(s.targets.reply),context:{...s.targets.reply.context,actorId:'a'},combat:{...s.targets.reply.combat,opponent:'b'}};
 s.actors.b.agency={personality:{ambition:80,diligence:60,caution:20,compassion:20,sociability:10},relationships:{},goals:[{id:'reply',intent:'attempt',targetId:'reply',motive:'survival',priority:100,repeat:true,done:false}],memory:[],consents:[],shareable:[],carePolicy:'never',routine:{interval:1,nextAt:0},combatTactics:true};
 s=step(s,'attempt','probe');
 let joint;
 for(let seed=1;seed<100&&!joint;seed++){
  const n=structuredClone(s);n.rng=seed;
  const request=req(n,'attempt','answer'),out=resolveEncounter(n,request,'player');
  assert.equal(out.result.status,'committed',JSON.stringify(out.result));validate(out.state);
  assert.equal(out.result.combat.exchange?.simultaneous,true);
  if(!out.result.combat.exchange.reaction.hit)continue;
  const armor=out.result.combat.exchange.reaction.ownArmor;
  assert.equal(armor.item,plate);assert.equal(armor.absorbed,capacity);assert.equal(armor.integrity.broken,true);assert.equal(out.state.goods.wear[plate],1);
  assert.equal(out.state.actors.a.living.health.hp,n.actors.a.living.health.hp-(30-capacity));
  assert.equal(out.state.time,n.time+5);assert.equal(out.state.goods.stocks.a[plate],1);
  assert.deepEqual(resolveEncounter(out.state,request,'player'),{state:out.state,result:out.result});
  assert.deepEqual(decode(JSON.stringify(out.state),out.state.campaignId),out.state);joint=out.state;
 }
 assert.ok(joint);assert.equal(view(joint,'a','player').equipment.armor.capacity,0);
 const next=structuredClone(joint);next.actors.a.attribute=10;next.actors.b.attribute=100;next.actors.b.controller='attacker';delete next.actors.b.agency;
 const broken=act(next,'attempt','kinetic','b','attacker');assert.equal(broken.result.status,'committed');assert.equal(broken.result.combat.damage,30);assert.equal(broken.result.combat.armor,undefined);assert.equal(broken.state.goods.wear[plate],1);
});

import {candidateArcaneLaw,registerArcane,arcaneView} from './arcane.mjs';
import {withArcaneRefinement} from './arcane-refinement.mjs';
function studyEquipmentFlame(s){
 s.actors.a.mana=Math.min(s.actors.a.mana,heritageFoundation({progressionDifficulty:'high'}).arcaneLaws['foundation-arcane'].baseCapacity);const spell={law:'ac',name:'Flame lance',components:['flame','lance'],seconds:2};
 registerArcane(s,{arcaneLaws:{ac:heritageFoundation({progressionDifficulty:'high'}).arcaneLaws['foundation-arcane']},arcaneSpells:{flame:spell},arcaneEnroll:{a:{law:'ac',talent:{group:'magic',disciplines:['arcane'],profile:'SS'}}}});
 const train=(kind,extra={})=>{s.targets.train={location:'yard',progress:0,arcane:{law:'ac',kind,seconds:2,dc:1,...extra}};const r=act(s,'cultivate-arcane','train');assert.equal(r.result.success,true,JSON.stringify(r.result));s=r.state;};
 train('ignite');const al=s.arcaneLaws.ac;
 const fund=()=>{while(s.actors.a.mana<20)train('circulate',{effort:100});};
 for(const subject of spell.components)while((s.arcane.a.study[subject]??0)<al.principles[subject].study){fund();train('study-principle',{subject,effort:8});}
 fund();train('weave-spell',{subject:'flame'});while(s.arcane.a.spells.flame.practice<spellPracticeRequired(al,spell)){fund();train('practice-spell',{subject:'flame',effort:8});}fund();train('prove-spell',{subject:'flame'});fund();
 delete s.targets.train;
 return s;
}
async function personalArmoryFixture(){
 const {inspectNativeManifestation}=await import('./engine.mjs');
 let {s,blade}=equipmentFixture(true);s.actors.a.attribute=220;
 const lesson=author(s,{facts:{'fact-edge':{entityId:'deposit',kind:'fact',discovery:'narrative',text:'Wake the blade by heating the mark.'}}});
 assert.equal(lesson.result.status,'committed');s=lesson.state;
 s.goods.recipes.design.creation.equipment.durability={property:'hardness',divisor:10,wear:1};
 s.goods.recipes.design.creation.equipment.activation={name:'Resonant Edge',fact:'fact-edge',mana:7,property:'spatial',divisor:10,maximum:20,cooldown:30};
 s.targets.strike.combat.weaponPower=true;s.targets.nextStrike=structuredClone(s.targets.strike);
 s=studyEquipmentFlame(s);
 const learn=resolve(s,{requestId:'learn-edge',campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,
  intent:'gm-reveal',inputs:{actorId:'a',facts:['fact-edge']}},'gm');
 assert.equal(learn.result.status,'committed');s=learn.state;
 const task=(description,extra)=>({location:'yard',progress:0,context:{actorId:'a',description,cost:0,seconds:2,dc:1,uses:1,
  requiresKnowledge:['fact-edge'],successFacts:[]},...extra});
 const light=author(s,{targets:{lightMark:task('Heat the mark',{arcaneUse:{spell:'flame',application:'heat'}})}});
 assert.equal(light.result.status,'committed',JSON.stringify(light.result));s=light.state;
 const plan=inspectNativeManifestation(s,'a','player','arcane',{name:'The Hidden Forge',principle:'Heated metal passes through my palm.',
  responses:[{id:'echo',name:'Light the forge',invoke:'lightMark'}]});
 assert.ok(plan.ready,JSON.stringify(plan));
 const cast=resolve(s,{...req(s,plan.intent,plan.targetId),inputs:plan.inputs},'player');
 assert.ok(cast.result.success,JSON.stringify(cast.result));s=cast.state;
 const foundation=cast.result.personalExpression.id;
 const working=(name,binding)=>{
  const t=task(name);t.context.manifestation={foundation,proven:['echo'],...binding};return t;
 };
 const draw=()=>working('Draw the stored sword',{sustain:{slot:'hand',seconds:20,forms:[{id:'edge',name:'Resonant sword',item:blade}]}});
 const registered=author(s,{targets:{bankBlade:working('Bank the sword',{store:blade}),takeBlade:working('Recover the sword',{reclaim:blade}),
  drawBlade:draw(),drawAgain:draw(),dropBlade:working('Release the weapon',{release:'hand'}),
  emptyHand:working('Trade steel for flame',{sustain:{slot:'hand',seconds:20,forms:[{id:'fire',name:'Burning palm'}]}})}});
 assert.equal(registered.result.status,'committed',JSON.stringify(registered.result));s=registered.state;
 const use=(n,k)=>{
  const q=req(n,'attempt',k),out=resolve(n,q,'player');
  assert.ok(out.result.success,k+' '+JSON.stringify(out.result));const saved=JSON.parse(JSON.stringify(out.state));validate(saved);
  const replay=resolve(saved,q,'player');assert.strictEqual(replay.state,saved);assert.deepEqual(replay.result,out.result);
  return saved;
 };
 const blocked=(n,k,intent='attempt')=>{
  const out=act(n,intent,k);assert.equal(out.result.status,'rejected',k);assert.strictEqual(out.state,n);
 };
 const inventory=n=>view(n,'a','player').personalArts.find(x=>x.foundation.id===foundation).reserve??[];
 return {s,blade,foundation,working,use,blocked,inventory};
}
test('a personal armory lends the same crafted weapon and returns it with its wear and cooldown',async()=>{
 const {s,blade,use,blocked,inventory}=await personalArmoryFixture();
 blocked(s,'drawBlade');blocked(s,'takeBlade');blocked(step(s,'equip','readyBlade'),'bankBlade');
 const bank=use(s,'bankBlade');
 const reserve=[{item:blade,name:bank.goods.items[blade].name,slot:'weapon'}];
 assert.deepEqual(inventory(bank),reserve);assert.equal(bank.goods.stocks.a[blade],undefined);
 blocked(bank,'readyBlade','equip');blocked(bank,'sellBlade','sell');blocked(bank,'strike');
 const ready=use(bank,'drawBlade'),weapon=view(ready,'a','player').equipment.weapon;
 assert.equal(weapon.item,blade);assert.equal(ready.goods.equipment.a.weapon,blade);assert.equal(ready.goods.stocks.a[blade],undefined);
 blocked(ready,'takeBlade');blocked(ready,'sellBlade','sell');
 const dry=structuredClone(ready);dry.actors.a.mana=9;reject(dry,'attempt','strike','resource');
 reject(step(ready,'wait','wait-16'),'attempt','strike','equipment-capability');
 const duel=structuredClone(ready);duel.actors.a.attribute=50;
 const disarmed=await disarmEquippedWeapon(duel,blade);
 assert.equal(disarmed.goods.stocks.a[blade],undefined);assert.deepEqual(inventory(disarmed),reserve);
 assert.equal(use(disarmed,'takeBlade').goods.stocks.a[blade],1);
 const hit=use(ready,'strike'),wear=hit.goods.wear[blade];
 assert.equal(ready.actors.a.mana-hit.actors.a.mana,10);assert.ok(wear>0);
 assert.equal(hit.goods.activationUntil[blade],hit.time+30);
 assert.equal(view(hit,'a','player').equipment.weapon.integrity.remaining,weapon.integrity.maximum-wear);
 assert.ok(hit.actors.b.living.health.hp<ready.actors.b.living.health.hp);
 const expired=step(hit,'wait','wait-15');assert.equal(expired.time,ready.time+20);
 for(const returned of [expired,use(hit,'dropBlade'),use(hit,'emptyHand')]){
  validate(returned);assert.equal(returned.goods.equipment?.a?.weapon,undefined);
  assert.equal(returned.goods.stocks.a[blade],undefined);assert.deepEqual(inventory(returned),reserve);
  const again=use(returned,'drawAgain');reject(again,'attempt','nextStrike','equipment-cooldown');
  const reclaimed=use(returned,'takeBlade');assert.equal(reclaimed.goods.stocks.a[blade],1);assert.deepEqual(inventory(reclaimed),[]);
  assert.equal(reclaimed.goods.wear[blade],wear);assert.equal(reclaimed.goods.activationUntil[blade],hit.time+30);
  blocked(reclaimed,'drawAgain');
 }
});

test('a personal armory can surrender three reserved weapons for one permanent weapon with both channels',async()=>{
 const {s,blade,foundation,working,use,blocked,inventory}=await personalArmoryFixture();
 const weapon=(name,channel,value)=>({name,kind:'weapon',functionalProperties:{
  ['weapon-'+channel]:value,'durability-max':20,'durability-wear':1}});
 const items={maul:weapon('Forge hammer','kinetic',5),rod:weapon('Winter rod','magical',8),
  plate:{name:'Spare plate',kind:'armor',functionalProperties:{'armor-kinetic':3,'durability-max':8,'durability-wear':1}}};
 const targets={},stock={};
 for(const item of Object.keys(items)){
  stock[item]=1;targets[item]=target('gather',{item,vendor:'cache',quantity:1,price:0});
  targets['store-'+item]=working('Bank the '+item,{store:item});
 }
 const cache=author(s,{entities:{cache:{kind:'site',name:'The abandoned forge',summary:'Lost implements.',links:[]}},
  items,stocks:{cache:stock},targets});
 assert.equal(cache.result.status,'committed',JSON.stringify(cache.result));
 let stockroom=cache.state;
 for(const item of Object.keys(items))stockroom=use(step(stockroom,'gather',item),'store-'+item);
 const components=[blade,'maul','rod'],name='Winter thunder';
 const forge=(ids=components,dc=1)=>{
  const t=working('Quench the three metals',{forge:{name,items:ids,surrender:true}});
  Object.assign(t.context,{cost:3,seconds:4,dc});return t;
 };
 const high=Math.floor((stockroom.actors.a.attribute-10)/2)+stockroom.actors.a.proficiency+20;
 const proposed=author(stockroom,{targets:{meld:forge(),misfire:forge(components,high)}});
 assert.equal(proposed.result.status,'committed',JSON.stringify(proposed.result));
 blocked(proposed.state,'meld');
 const bank=use(proposed.state,'bankBlade'),called=use(bank,'drawBlade');
 assert.equal(inventory(bank).length,4);blocked(called,'meld');
 const noSurrender=forge();delete noSurrender.context.manifestation.forge.surrender;
 for(const invalid of [noSurrender,forge([blade]),forge([blade,'maul','maul'])])
  assert.equal(author(bank,{targets:{invalid}}).result.status,'rejected');
 const mixed=author(bank,{targets:{mixed:forge([blade,'maul','plate'])}});
 assert.equal(mixed.result.status,'committed');blocked(mixed.state,'mixed');
 const failed=act(bank,'attempt','misfire');assert.equal(failed.result.success,false,JSON.stringify(failed.result));
 assert.equal(failed.result.status,'committed');assert.ok(failed.result.roll);
 assert.equal(failed.state.time-bank.time,4);assert.equal(bank.actors.a.mana-failed.state.actors.a.mana,3);
 assert.deepEqual(inventory(failed.state),inventory(bank));assert.deepEqual(failed.state.goods,bank.goods);
 assert.equal(use(failed.state,'drawBlade').goods.equipment.a.weapon,blade);
 const forged=use(bank,'meld'),result=forged.history[req(bank,'attempt','meld').requestId].result;
 const item='fused-'+result.revision;
 assert.deepEqual(result.manifestationForm.forged,{item,name,components:components.map(k=>bank.goods.items[k].name),surrendered:'The Hidden Forge'});
 assert.deepEqual(forged.goods.items[item].fusedFrom,components);
 assert.equal(forged.time-bank.time,4);assert.equal(bank.actors.a.mana-forged.actors.a.mana,3);
 assert.equal(forged.goods.stocks.a[item],1);assert.equal(forged.goods.stocks.a.plate,1);
 assert.deepEqual(inventory(forged),[]);
 assert.equal(view(forged,'a','player').personalArts.find(x=>x.foundation.id===foundation).sacrificedFor,name);
 for(const k of components){
  assert.ok(forged.goods.items[k]);assert.ok(!Object.values(forged.goods.stocks).some(m=>Object.hasOwn(m,k)));
 }
 blocked(forged,'drawBlade');blocked(forged,'takeBlade');blocked(forged,'misfire');blocked(forged,'readyBlade','equip');
 const duplicate=structuredClone(forged);duplicate.goods.stocks.a[blade]=1;assert.throws(()=>validate(duplicate));
 const falsified=structuredClone(forged);falsified.goods.items[item].fusedFrom.pop();assert.throws(()=>validate(falsified));
 const ready=n=>{
  const magic=structuredClone(n.targets.nextStrike);magic.combat.damageKind='magical';delete magic.combat.weaponPower;
  const reg=author(n,{targets:{equipFused:target('equip',{item:'fused-'+n.revision}),magic}});
  assert.equal(reg.result.status,'committed',JSON.stringify(reg.result));
  return step(reg.state,'equip','equipFused');
 };
 const equipped=ready(forged),profile=view(equipped,'a','player').equipment.weapon;
 const original=view(called,'a','player').equipment.weapon;
 assert.equal(profile.integrity.maximum,original.integrity.remaining+40);
 assert.equal(profile.routes.find(x=>x.channel==='kinetic').capacity,original.capacity+5);
 assert.equal(profile.routes.find(x=>x.channel==='magical').capacity,8);
 const magic=act(equipped,'attempt','magic');assert.equal(magic.result.combat?.weapon?.bonus,8);validate(magic.state);
 const dry=structuredClone(equipped);dry.actors.a.mana=9;reject(dry,'attempt','strike','resource');
 const hit=use(equipped,'strike'),weaponUsed=hit.history[req(equipped,'attempt','strike').requestId].result.combat.weapon;
 assert.equal(weaponUsed.item,item);assert.equal(weaponUsed.bonus,original.capacity+5+weaponUsed.activation.bonus);
 assert.equal(equipped.actors.a.mana-hit.actors.a.mana,10);assert.equal(hit.goods.wear[item],3*(weaponUsed.bodilyForce??1));
 assert.equal(hit.goods.activationUntil[item],hit.time+30);reject(hit,'attempt','nextStrike','equipment-cooldown');
 // Fusing a recently fired component must carry its missing integrity
 // and its remaining cooldown, even after the old call has ended.
 const fired=use(called,'strike'),stillHot=use(use(fired,'dropBlade'),'meld');
 const hot=ready(stillHot),out=view(hot,'a','player').equipment.weapon;
 assert.equal(out.integrity.maximum,profile.integrity.maximum-fired.goods.wear[blade]);
 assert.equal(hot.goods.activationUntil[out.item],fired.goods.activationUntil[blade]);
 reject(hot,'attempt','nextStrike','equipment-cooldown');
});
test('native compatible crafted focus augments an earned spell but cannot replace spell knowledge or mana',()=>{
 let {s,blade}=equipmentFixture();s.actors.a.attribute=220;
 s.goods.recipes.design.creation.equipment.channel='magical';s.goods.recipes.design.creation.equipment.system='arcane';
 s=step(s,'equip','readyBlade');reject(s,'attempt','strike','equipment-capability');
 const spell={law:'ac',name:'Flame lance',components:['flame','lance'],seconds:2};
 registerArcane(s,{arcaneLaws:{ac:withArcaneRefinement(candidateArcaneLaw(3))},arcaneSpells:{flame:spell},arcaneEnroll:{a:{law:'ac',talent:{group:'magic',disciplines:['arcane'],profile:'SS'}}}});
 const train=(kind,extra={})=>{s.targets.train={location:'yard',progress:0,arcane:{law:'ac',kind,seconds:2,dc:1,...extra}};s=step(s,'cultivate-arcane','train');};
 train('ignite');for(const subject of spell.components)train('study-principle',{subject,effort:100});
 for(const kind of ['weave-spell','practice-spell','prove-spell'])train(kind,{subject:'flame',...(kind==='practice-spell'?{effort:100}:{})});
 for(let i=0;s.actors.a.mana<arcaneView(s,'a').arcane.capacity&&i<100;i++)train('circulate',{effort:100});
 delete s.targets.train;
 Object.assign(s.targets.strike.combat,{damage:3,damageKind:'magical',scaling:'native'});s.targets.strike.context.cost=0;s.targets.strike.arcaneUse={spell:'flame',application:'heat'};validate(s);
 const dry=structuredClone(s);dry.actors.a.mana=0;const failed=act(dry,'attempt','strike');assert.equal(failed.result.status,'rejected');assert.equal(failed.state,dry);
 const plain=structuredClone(s);delete plain.targets.strike.combat.weapon;
 const a=act(plain,'attempt','strike'),b=act(s,'attempt','strike');assert.equal(a.result.success,true);assert.equal(b.result.success,true);validate(b.state);
 const base=a.result.combat.offense.potentialDamage;assert.equal(b.result.combat.offense.potentialDamage,base);assert.equal(b.result.combat.weapon.bonus,Math.min(base,Math.floor(s.goods.items[blade].creationRecord.properties.hardness/10)));assert.equal(b.result.manaDelta,a.result.manaDelta);assert.ok(b.result.combat.damage>=a.result.combat.damage);
 // Direct composition uses the same earned formula and crafted focus.
 const free=structuredClone(s);delete free.targets.strike;
 free.goods.recipes.design.creation.equipment.durability={property:'hardness',divisor:10,wear:1};
 free.world.entities['focus-peer']={kind:'person',name:'Known defender',summary:'Local opponent',links:[{kind:'actor',id:'b'}],revision:free.revision};
 free.world.facts['fact-focus-peer']={entityId:'focus-peer',kind:'fact',text:'Known local opponent',discovery:'narrative',revision:free.revision};free.actors.a.knowledge.push('fact-focus-peer');
 const composition={arcaneCast:{spell:'flame',application:'heat',opponent:'b',tempo:'committed',investment:1,weapon:true}};
 // Imported synchronously below; the existing host still prepares the action.
 const inspect=(n,x=composition)=>inspectDirectCombat(n,'a','player',x);
 const p=inspect(free);assert.equal(p.ready,true,JSON.stringify(p));assert.ok(p.expenditure.some(x=>x.resource==='equipment-integrity'&&x.owner===blade));
 const stowed=structuredClone(free);delete stowed.goods.equipment.a;assert.equal(inspect(stowed).reason,'equipment-capability');
 const empty=structuredClone(free);empty.actors.a.mana=0;assert.equal(inspect(empty).ready,false);
 assert.equal(inspect(free,{arcaneCast:{...composition.arcaneCast,powered:true}}).reason,'equipment-technique');
 const request={...req(free,'attempt',p.targetId),inputs:p.inputs},out=resolve(free,request,'player');
 assert.equal(out.result.status,'committed',JSON.stringify(out.result));assert.equal(out.result.success,true,JSON.stringify(out.result));assert.equal(out.state.goods.wear[blade],1);assert.equal(out.result.combat.weapon.item,blade);assert.ok(out.result.combat.weapon.bonus>0);assert.ok(out.result.manaDelta<0);assert.equal(out.state.goods.stocks.a[blade],1);validate(out.state);assert.deepEqual(resolve(out.state,request,'player'),out);
 // An independently acting mage chooses the useful focus rather than
 // automatically selecting an identical unfocused formula.
 {
  let npc=structuredClone(free);
  npc.actors.a.controller='world';npc.actors.a.agency={personality:{ambition:100,diligence:70,caution:0,compassion:10,sociability:10},relationships:{},goals:[],memory:[],consents:[],shareable:[],carePolicy:'open',routine:{interval:1,nextAt:0},combatTactics:true};
  npc.targets.assault={location:'yard',progress:0,context:{actorId:'b',description:'Observed assault',dc:1,cost:0,seconds:1,uses:1,requiresKnowledge:[],successFacts:[]},combat:{kind:'strike',opponent:'a',damage:1,damageKind:'kinetic',repeatable:true}};
  const opening=act(npc,'attempt','assault','b','defender');assert.equal(opening.result.status,'committed');npc=opening.state;
  const q=req(npc,'npc-turn','a'),reply=resolve(npc,q,'world');assert.equal(reply.result.status,'committed',JSON.stringify(reply.result));assert.equal(reply.result.combat.kind,'strike');assert.equal(reply.result.combat.weapon.item,blade);assert.ok(reply.result.manaDelta<0);assert.equal(reply.state.goods.wear[blade],1);validate(reply.state);assert.deepEqual(resolve(reply.state,q,'world'),reply);
  const broken=structuredClone(npc);broken.goods.wear={[blade]:view(npc,'a','world').equipment.weapon.integrity.maximum};
  const fallback=resolve(broken,req(broken,'npc-turn','a'),'world');assert.equal(fallback.result.status,'committed',JSON.stringify(fallback.result));assert.equal(fallback.result.combat.kind,'strike');assert.equal(fallback.result.combat.weapon,undefined);assert.deepEqual(fallback.state.goods.wear,broken.goods.wear);validate(fallback.state);
 }
 // A known formula can also serve a material experiment, with the
 // ordinary research owner consuming the real sample on either outcome.
 {
  let lab=step(structuredClone(free),'gather','ore');
  const registration=author(lab,{entities:{lab:{kind:'site',name:'Heat assay bench',summary:'Local experimental bench',links:[]}},facts:{'fact-assay-method':{entityId:'lab',kind:'fact',text:'Heat a sample under controlled conditions.',discovery:'narrative'},'fact-assay-result':{entityId:'lab',kind:'fact',text:'The ore responds to controlled magical heating.',discovery:'resolved'}},targets:{assayNative:{location:'yard',progress:0,context:{actorId:'a',description:'Heat an ore sample using a learned formula',dc:1,cost:0,seconds:5,uses:1,requiresKnowledge:['fact-assay-method'],successFacts:['fact-assay-result'],research:{tools:{hammer:1},samples:{ore:1}}},arcaneUse:{spell:'flame',application:'heat'}}}});
  assert.equal(registration.result.status,'committed',JSON.stringify(registration.result));lab=registration.state;
  const reveal=resolve(lab,{requestId:'assay-instructions',campaignId:lab.campaignId,expectedRevision:lab.revision,rulesVersion:lab.rulesVersion,intent:'gm-reveal',inputs:{actorId:'a',facts:['fact-assay-method']}},'gm');assert.equal(reveal.result.status,'committed');lab=reveal.state;validate(lab);
  const inspectResearch=n=>{const x=resolve(n,{...req(n,'attempt','assayNative'),inputs:{spellApplication:'flame'}},'player');return x;};
  const missing=structuredClone(lab);delete missing.goods.stocks.a.ore;const rejected=inspectResearch(missing);assert.equal(rejected.result.reason,'research-materials');assert.equal(rejected.state,missing);
  const tool=structuredClone(lab);delete tool.goods.stocks.a.hammer;assert.equal(inspectResearch(tool).result.reason,'research-materials');
  const empty=structuredClone(lab);empty.actors.a.mana=0;assert.equal(inspectResearch(empty).result.status,'rejected');assert.equal(empty.goods.stocks.a.ore,lab.goods.stocks.a.ore);
  const request={...req(lab,'attempt','assayNative'),inputs:{spellApplication:'flame'}},done=resolve(lab,request,'player');assert.equal(done.result.status,'committed',JSON.stringify(done.result));assert.equal(done.result.success,true);assert.equal(done.result.spellUse.spell,'flame');assert.ok(done.result.manaDelta<0);assert.equal(done.state.goods.stocks.a.ore,lab.goods.stocks.a.ore-1);assert.equal(done.state.goods.stocks.a.hammer,1);assert.ok(done.state.actors.a.knowledge.includes('fact-assay-result'));assert.deepEqual(resolve(done.state,request,'player'),done);assert.equal(inspectResearch(done.state).result.reason,'already-researched');validate(done.state);
  const difficult=structuredClone(lab);difficult.actors.a.attribute=10;difficult.actors.a.proficiency=0;
  let failure;for(let dc=100;dc>1&&!failure;dc--){difficult.targets.assayNative.context.dc=dc;const trial=inspectResearch(difficult);if(trial.result.status==='committed'&&!trial.result.success)failure=trial;}
  assert.ok(failure);assert.equal(failure.state.goods.stocks.a.ore,lab.goods.stocks.a.ore-1);assert.ok(failure.result.manaDelta<0);assert.ok(!failure.state.actors.a.knowledge.includes('fact-assay-result'));assert.equal(failure.state.targets.assayNative.context.uses,1);validate(failure.state);
 }
 const forged=structuredClone(s);forged.goods.items[blade].creationRecord.properties.hardness++;assert.throws(()=>validate(forged),/crafted item provenance/);
});

test('wear follows the crafted object, reduces delivery, survives transfer and can be restored only by paid skilled repair',()=>{
 let {s,blade}=equipmentFixture();
 s.goods.recipes.design.creation.equipment.durability={property:'hardness',divisor:20,wear:2};
 s=step(s,'equip','readyBlade');const initial=view(s,'a','player').equipment.weapon;
 const strike=structuredClone(s.targets.strike);s.targets.secondStrike=structuredClone(strike);
 const first=act(s,'attempt','strike');assert.equal(first.result.success,true);validate(first.state);s=first.state;
 assert.equal(first.result.combat.weapon.integrity.remaining,initial.integrity.maximum-2);assert.ok(view(s,'a','player').equipment.weapon.capacity<initial.capacity);
 const second=act(s,'attempt','secondStrike');assert.equal(second.result.success,true);s=second.state;validate(s);
 const remaining=view(s,'a','player').equipment.weapon.integrity.remaining;assert.equal(remaining,Math.max(0,initial.integrity.maximum-4));
 const o=author(s,{targets:{repairBlade:target('repair',{item:blade,dc:10,cost:2,repair:{profession:'smith',skill:'forging',minimumMastery:70,challenge:80,material:'riftMetal',quantity:1,restore:2,tool:'hammer'}})}});
 assert.equal(o.result.status,'committed',JSON.stringify(o.result));s=o.state;
 reject(s,'repair','repairBlade','materials-or-tools');s=step(s,'gather','metal');
 const novice=structuredClone(s);novice.actors.a.career.smith.mastery.forging=69;reject(novice,'repair','repairBlade','professional-capability');
 const q=req(s,'repair','repairBlade'),r=resolve(s,q,'player');assert.equal(r.result.success,true);validate(r.state);
 // The same repair law works away from the registration site with a
 // suitable carried tool, without a hardcoded toolkit or a workshop.
 const field=author(s,{targets:{fieldRepairBlade:{...structuredClone(s.targets.repairBlade),location:'deposit',portableItem:true}}});
 assert.equal(field.result.status,'committed',JSON.stringify(field.result));const f=field.state;
 assert.notEqual(f.actors.a.location,f.targets.fieldRepairBlade.location);
 assert.ok(view(f,'a','player').portableItems.some(x=>x.target==='fieldRepairBlade'));
 const noTool=structuredClone(f);delete noTool.goods.stocks.a.hammer;reject(noTool,'repair','fieldRepairBlade','materials-or-tools');
 const noSkill=structuredClone(f);noSkill.actors.a.career.smith.mastery.forging=69;reject(noSkill,'repair','fieldRepairBlade','professional-capability');
 const invalid=structuredClone(f);invalid.targets.fieldRepairBlade.goods.repair.tool='nonexistent-tool';assert.throws(()=>validate(invalid),/invalid portable equipment action/);
 const toolFree=structuredClone(f);delete toolFree.targets.fieldRepairBlade.goods.repair.tool;delete toolFree.goods.stocks.a.hammer;validate(toolFree);const bare=act(toolFree,'repair','fieldRepairBlade');assert.equal(bare.result.status,'committed',JSON.stringify(bare.result));assert.equal(bare.result.success,true);assert.deepEqual(bare.result.inventory.repair,r.result.inventory.repair);assert.equal(bare.state.goods.stocks.a.riftMetal,r.state.goods.stocks.a.riftMetal);assert.equal(bare.state.goods.stocks.a.hammer,undefined);validate(bare.state);
 const fq=req(f,'repair','fieldRepairBlade'),fr=resolve(f,fq,'player');assert.equal(fr.result.status,'committed',JSON.stringify(fr.result));assert.equal(fr.result.success,true);validate(fr.state);
 assert.deepEqual(fr.result.inventory.repair,r.result.inventory.repair);assert.deepEqual(fr.state.goods.stocks.a,r.state.goods.stocks.a);assert.equal(fr.state.actors.a.location,f.actors.a.location);assert.equal(fr.state.time,f.time+5);assert.deepEqual(resolve(fr.state,fq,'player'),fr);
 assert.equal(r.result.inventory.repair.remaining,Math.min(initial.integrity.maximum,remaining+2));assert.equal(r.state.goods.stocks.a.riftMetal,1);assert.equal(r.state.goods.stocks.a.hammer,1);assert.deepEqual(resolve(r.state,q,'player').result,r.result);
 s=step(r.state,'sell','sellBlade');assert.equal(s.goods.wear[blade],initial.integrity.maximum-r.result.inventory.repair.remaining);assert.equal(s.goods.stocks.shop[blade],1);validate(s);
});
test('repeatable weapon funding includes actual remaining integrity and a final partial wear payment',()=>{
 let {s,blade}=equipmentFixture();
 s.goods.recipes.design.creation.equipment.durability={property:'hardness',divisor:20,wear:2};
 s=step(s,'equip','readyBlade');const maximum=view(s,'a','player').equipment.weapon.integrity.maximum;
 assert.ok(maximum>3);s.goods.wear={[blade]:maximum-3};
 s.targets.strike.combat.repeatable=true;s.targets.strike.combat.damage=1;s.actors.a.mana=100;
 const option=()=>view(s,'a','player').combatOptions.find(x=>x.targetId==='strike');
 validate(s);assert.deepEqual(option().funding,{scope:'owned-reserves-only',uses:2,limitedBy:[{resource:'equipment-integrity',site:blade}]});
 const request=req(s,'attempt','strike'),first=resolve(s,request,'player');assert.equal(first.result.status,'committed',JSON.stringify(first.result));s=first.state;validate(s);
 assert.equal(first.result.combat.weapon.integrity.remaining,1);
 assert.deepEqual(resolve(s,request,'player'),first);
 assert.deepEqual(option().funding,{scope:'owned-reserves-only',uses:1,limitedBy:[{resource:'equipment-integrity',site:blade}]});
 const last=act(s,'attempt','strike');assert.equal(last.result.status,'committed',JSON.stringify(last.result));s=last.state;validate(s);
 assert.equal(last.result.combat.weapon.integrity.wear,1);assert.equal(last.result.combat.weapon.integrity.broken,true);
 assert.equal(option().ready,false);reject(s,'attempt','strike','equipment-capability');
});

test('a missed weapon attempt still wears the object; broken weapons cannot provide further delivery',()=>{
 let {s,blade}=equipmentFixture();s.goods.recipes.design.creation.equipment.durability={property:'hardness',divisor:1000,wear:1};
 s=step(s,'equip','readyBlade');s.actors.a.attribute=10;s.actors.a.proficiency=0;s.actors.b.attribute=100;
 s.targets.secondStrike=structuredClone(s.targets.strike);
 const r=act(s,'attempt','strike');assert.equal(r.result.status,'committed',JSON.stringify(r.result));assert.equal(r.result.success,false);validate(r.state);
 assert.equal(r.result.combat.weapon.integrity.broken,true);assert.equal(r.state.goods.stocks.a[blade],1);reject(r.state,'attempt','secondStrike','equipment-capability');
 const forged=structuredClone(r.state);forged.goods.wear[blade]=2;assert.throws(()=>validate(forged),/equipment wear/);
});

test('an individually forged active technique requires known instruction, shared mana and object-bound cooldown',()=>{
 let {s,blade}=equipmentFixture();
 const o=author(s,{facts:{'fact-resonant-edge':{entityId:'deposit',text:'The resonant edge can be activated by mana.',kind:'fact',discovery:'narrative'}}});assert.equal(o.result.status,'committed');s=o.state;
 s.goods.recipes.design.creation.equipment.activation={name:'Resonant Edge',fact:'fact-resonant-edge',mana:7,property:'spatial',divisor:10,maximum:20,cooldown:30};
 s.targets.strike.combat.weaponPower=true;s.targets.secondStrike=structuredClone(s.targets.strike);delete s.targets.secondStrike.combat.weaponPower;
 s.targets.powerAgain=structuredClone(s.targets.strike);
 s=step(s,'equip','readyBlade');reject(s,'attempt','strike','equipment-technique');assert.equal(view(s,'a','player').equipment.weapon.technique,undefined);
 const learned=resolve(s,{requestId:'learn-edge',campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,intent:'gm-reveal',inputs:{actorId:'a',facts:['fact-resonant-edge']}},'gm');assert.equal(learned.result.status,'committed');s=learned.state;
 const dry=structuredClone(s);dry.actors.a.mana=9;reject(dry,'attempt','strike','resource');
 const plain=act(s,'attempt','secondStrike'),q=req(s,'attempt','strike'),r=resolve(s,q,'player');assert.equal(r.result.success,true);validate(r.state);
 assert.equal(r.result.manaDelta,plain.result.manaDelta-7);assert.equal(r.result.combat.damage,plain.result.combat.damage+r.result.combat.weapon.activation.bonus);
 assert.equal(view(r.state,'a','player').equipment.weapon.technique.remainingCooldown,30);assert.equal(r.state.goods.activationUntil[blade],r.state.time+30);
 assert.deepEqual(resolve(r.state,q,'player').result,r.result);reject(r.state,'attempt','powerAgain','equipment-cooldown');
 const ordinary=act(r.state,'attempt','secondStrike');assert.equal(ordinary.result.status,'committed');s=ordinary.state;
 s=step(s,'sell','sellBlade');assert.equal(s.goods.activationUntil[blade],r.state.goods.activationUntil[blade]);validate(s);
});
test('a tactical owner replenishes the actual mana needed for a known powered weapon with zero authored mana cost',()=>{
 let {s,blade}=equipmentFixture(true);s.actors.a.attribute=220;
 const registration=author(s,{facts:{'fact-resonant-edge':{entityId:'deposit',text:'The resonant edge can be activated by mana.',kind:'fact',discovery:'narrative'}}});
 assert.equal(registration.result.status,'committed',JSON.stringify(registration.result));s=registration.state;
 s.goods.recipes.design.creation.equipment.activation={name:'Resonant Edge',fact:'fact-resonant-edge',mana:7,property:'spatial',divisor:10,maximum:20,cooldown:30};
 s=step(s,'equip','readyBlade');s.actors.a.knowledge.push('fact-resonant-edge');
 registerArcane(s,{arcaneLaws:{ac:withArcaneRefinement(candidateArcaneLaw(3))},arcaneEnroll:{a:{law:'ac',talent:{group:'magic',disciplines:['arcane'],profile:'SS'}}}});
 s.targets.ignite={location:'yard',progress:0,arcane:{law:'ac',kind:'ignite',seconds:2,dc:1}};
 s=step(s,'cultivate-arcane','ignite');delete s.targets.ignite;
 s.targets.circulate={location:'yard',progress:0,arcane:{law:'ac',kind:'circulate',effort:100,seconds:2,dc:1}};
 Object.assign(s.targets.strike.context,{cost:0});
 Object.assign(s.targets.strike.combat,{weaponPower:true,repeatable:true,damage:1});
 Object.assign(s.actors.a.living.health,{stamina:100,maxStamina:100});
 s.actors.a.controller='world';s.actors.a.mana=0;
 // The owner deliberately intends to answer the assault with the known powered blade.
 // Without an objective a cautious actor can reasonably choose a brace instead.
 s.actors.a.agency={personality:{ambition:20,diligence:20,caution:80,compassion:20,sociability:20},relationships:{},goals:[{id:'answer-assault',intent:'attempt',targetId:'strike',motive:'survival',priority:60,repeat:true,done:false}],memory:[],consents:[],shareable:[],carePolicy:'trusted',combatTactics:true,routine:{interval:1,nextAt:0}};
 s.targets.assault={location:'yard',progress:0,context:{actorId:'b',description:'Observed assault',dc:1,cost:0,seconds:1,uses:1,requiresKnowledge:[],successFacts:[]},combat:{kind:'strike',opponent:'a',damage:1,damageKind:'kinetic',repeatable:true}};
 validate(s);
 assert.equal(view(s,'a','world').combatOptions.find(x=>x.targetId==='strike').ready,false);
 const opening=act(s,'attempt','assault','b','defender');assert.equal(opening.result.status,'committed');s=opening.state;
 const before=structuredClone(s),request=req(s,'npc-turn','a'),out=resolve(s,request,'world');
 assert.equal(out.result.status,'committed',JSON.stringify(out.result));assert.equal(out.result.npcAction.targetId,'circulate');
 assert.ok(out.state.actors.a.mana>=7);assert.equal(out.state.time,before.time+2);assert.deepEqual(out.state.goods.wear,before.goods.wear);
 assert.deepEqual(resolve(out.state,request,'world'),out);validate(out.state);
 const waiting=act(out.state,'wait','wait-1','b','defender');assert.equal(waiting.result.status,'committed',JSON.stringify(waiting.result));
 const attack=act(waiting.state,'npc-turn','a','a','world');assert.equal(attack.result.status,'committed',JSON.stringify(attack.result));
 assert.equal(attack.result.manaDelta,-7);assert.equal(attack.result.combat.weapon.item,blade);assert.equal(attack.result.npcAction.targetId,'strike');assert.ok(attack.result.combat.weapon.activation);validate(attack.state);
});
test('poor restoration attempt consumes actual replacement material and never increases integrity or mastery',()=>{
 let {s,blade}=equipmentFixture();s.goods.recipes.design.creation.equipment.durability={property:'hardness',divisor:20,wear:2};
 s=step(s,'equip','readyBlade');s=act(s,'attempt','strike').state;s=step(s,'gather','metal');
 const o=author(s,{targets:{repairBlade:target('repair',{item:blade,dc:12,cost:2,repair:{profession:'smith',skill:'forging',minimumMastery:10,challenge:80,material:'riftMetal',quantity:1,restore:2,tool:'hammer'}})}});assert.equal(o.result.status,'committed');s=o.state;
 s.actors.a.attribute=10;s.actors.a.proficiency=0;s.actors.a.career.smith.mastery.forging=40;
 let failed;for(let seed=1;seed<=50&&!failed;seed++){const x=structuredClone(s);x.rng=seed;const r=act(x,'repair','repairBlade');if(r.result.status==='committed'&&!r.result.success&&r.result.dc-r.result.total>5)failed=r;}
 assert.ok(failed);validate(failed.state);assert.equal(failed.state.goods.wear[blade],s.goods.wear[blade]);assert.equal(failed.state.goods.stocks.a.riftMetal,1);assert.equal(failed.state.actors.a.mana,s.actors.a.mana-2);assert.equal(failed.state.actors.a.career.smith.mastery.forging,40);
});

import {candidateRunicLaw} from './runic.mjs';
import {withRunicIdentity} from './runic-identity.mjs';
import {withRunicRefinement} from './runic-refinement.mjs';
test('native inscription consumes a genuinely refined lot and retains native law, mastery, provenance and paid activation',()=>{
 let s=processFixture(95,true);s.actors.a.mana=10000;s.goods.items.raw.material.traits.push('runic-family-thermal');
 const refined=act(s,'craft','refineOre');assert.equal(refined.result.success,true);s=refined.state;const lot=refined.result.inventory.creation.item,n=s.goods.stocks.a[lot];
 const baseLaw=withRunicIdentity(candidateRunicLaw(2));baseLaw.materials={plate:{tolerance:20,durability:20,families:['thermal']}};const law=withRunicRefinement(baseLaw),currentLaw=heritageFoundation({progressionDifficulty:'high'}).runicLaws['foundation-runic'];law.groupedAptitude=true;law.mastery=currentLaw.mastery;law.masteryGrowth=currentLaw.masteryGrowth;for(const [id,g] of Object.entries(law.glyphs))g.study=currentLaw.glyphs[id].study;
 const rune=(kind,subject)=>({location:'yard',progress:0,runic:{law:'ra',kind,subject,seconds:['study-glyph','practice-pattern'].includes(kind)?240:2,dc:1,...(['study-glyph','practice-pattern'].includes(kind)?{effort:8}:{})}});
 const use={location:'yard',progress:0,context:{actorId:'a',description:'Prove the inscription',cost:0,dc:1,seconds:2,uses:1,requiresKnowledge:[],successFacts:[]},runicUse:{site:'refinedRune',application:'warm'}};
 const o=author(s,{entities:{refinedRune:{kind:'object',name:'Refined inscription',summary:'An inscription',links:[]}},items:{plate:{name:'Standard plate',kind:'material'}},runicLaws:{ra:law},runicPatterns:{warm:{law:'ra',name:'Warmth',glyphs:['thermal-warm'],material:'plate'}},runicSites:{refinedRune:{location:'yard',pattern:'warm',components:{substrate:{item:lot,unit:'gram',quantity:20,properties:{tolerance:'hardness',durability:'spatial'}}}}},runicEnroll:{a:{law:'ra',talent:'F',focus:'glyph-comprehension'}},targets:{studyWarm:rune('study-glyph','thermal-warm'),draftWarm:rune('draft-pattern','warm'),practiceWarm:rune('practice-pattern','warm'),inscribeWarm:rune('inscribe','refinedRune'),useWarm:use,orderWarm:rune('advance-order',1)}});
 assert.equal(o.result.status,'committed',JSON.stringify(o.result));s=o.state;
 reject(s,'cultivate-runic','inscribeWarm','runic-capability');while((s.runic.a.study['thermal-warm']??0)<law.glyphs['thermal-warm'].study)s=step(s,'cultivate-runic','studyWarm');s=step(s,'cultivate-runic','draftWarm');while(s.runic.a.patterns.warm<patternPracticeRequired(law,s.runicPatterns.warm))s=step(s,'cultivate-runic','practiceWarm');
 const empty=structuredClone(s);empty.goods.stocks.a[lot]=19;reject(empty,'cultivate-runic','inscribeWarm','materials-or-tools');
 const invalid=structuredClone(s);invalid.runicSites.refinedRune.components.substrate.properties.durability='missing';assert.throws(()=>validate(invalid),/invalid runic site/);
 const q=req(s,'cultivate-runic','inscribeWarm'),made=resolve(s,q,'player');assert.equal(made.result.success,true);s=made.state;validate(s);assert.equal(s.goods.stocks.a[lot],n-20);assert.deepEqual(s.runicArtifacts.refinedRune.components,{[lot]:20});assert.equal(s.runicArtifacts.refinedRune.integrity,law.materials.plate.durability);assert.equal(s.runicArtifacts.refinedRune.proven,false);
 assert.deepEqual(resolve(s,q,'player').result,made.result);
 const used=act(s,'attempt','useWarm');assert.equal(used.result.success,true);assert.equal(used.result.manaDelta,-3);assert.equal(used.state.runicArtifacts.refinedRune.integrity,law.materials.plate.durability-1);
 s=step(used.state,'cultivate-runic','orderWarm');validate(s);assert.equal(s.runic.a.order,1);
 const forged=structuredClone(s);forged.runicArtifacts.refinedRune.components[lot]++;assert.throws(()=>validate(forged),/invalid runic artifact/);
 const projected=view(s,'a','player');projected.runic.artifacts.refinedRune.components[lot]=999;assert.equal(s.runicArtifacts.refinedRune.components[lot],20);
 const workshop=author(s,{recipes:{warmed:{inputs:{[lot]:10},outputs:{sword:1},tools:{hammer:1},failure:{scrap:1},creation:{profession:'smith',skills:['forging'],challenge:40,properties:{hardness:[lot]},native:[{system:'runic',subject:'warm',minimum:1,application:'warm'}]}}},targets:{warmForge:target('craft',{recipe:'warmed',cost:2,dc:10,seconds:2})}});
 assert.equal(workshop.result.status,'committed',JSON.stringify(workshop.result));s=workshop.state;
 const exhausted=structuredClone(s);exhausted.runicArtifacts.refinedRune.integrity=0;reject(exhausted,'craft','warmForge','creation-runic-workshop');
 const drained=structuredClone(s);drained.actors.a.mana=0;reject(drained,'craft','warmForge','resource');
 const craft=req(s,'craft','warmForge'),done=resolve(s,craft,'player');assert.equal(done.result.success,true,JSON.stringify(done.result));
 assert.equal(done.result.manaDelta,-5);assert.equal(done.state.runicArtifacts.refinedRune.integrity,s.runicArtifacts.refinedRune.integrity-1);assert.equal(done.state.goods.stocks.a[lot],s.goods.stocks.a[lot]-10);
 const record=done.result.inventory.creation;assert.deepEqual(record.nativeWork,{receipt:craft.requestId,site:'refinedRune',application:'warm',mana:3,charge:0,wear:1});
 assert.deepEqual(resolve(done.state,craft,'player').result,done.result);validate(done.state);
 const fake=structuredClone(done.state);fake.goods.items[record.item].creationRecord.nativeWork.wear++;assert.throws(()=>validate(fake),/crafted item provenance/);
 // The same actual inscription and independently learned spell can now
 // converge in one manufacturing operation without duplicate resources.
 s=studyEquipmentFlame(done.state);
 const combined=author(s,{recipes:{combined:{inputs:{[lot]:5},outputs:{sword:1},tools:{hammer:1},failure:{scrap:1},creation:{profession:'smith',skills:['forging'],challenge:40,properties:{hardness:[lot]},native:[{system:'arcane',subject:'flame',minimum:0,application:'heat'},{system:'runic',subject:'warm',minimum:1,application:'warm'}]}}},targets:{bothForge:target('craft',{recipe:'combined',cost:2,seconds:2,dc:10})}});
 assert.equal(combined.result.status,'committed',JSON.stringify(combined.result));s=combined.state;
 const quote=inspectWorkshop({text:JSON.stringify(s)},s.campaignId,'player','a','bothForge');
 assert.equal(quote.ready,true,JSON.stringify(quote));assert.equal(quote.nativeWork.runicMana,3);assert.equal(quote.nativeWork.wear,1);assert.equal(quote.nativeWork.charge,0);
 const request=req(s,'craft','bothForge'),both=resolve(s,request,'player');assert.equal(both.result.success,true,JSON.stringify(both.result));
 const cost=-both.result.spellUse.manaDelta;assert.ok(cost>0);assert.equal(quote.nativeWork.arcaneMana,cost);assert.equal(quote.mana,-both.result.manaDelta);assert.equal(both.result.manaDelta,-(2+3+cost));assert.equal(both.state.runicArtifacts.refinedRune.integrity,s.runicArtifacts.refinedRune.integrity-1);
 const actual=actionWindows(both.result).windows.find(x=>x.kind==='action');
 assert.equal(actual.rows.find(x=>x.label==='Runic integrity').value,'-1');assert.equal(actual.rows.find(x=>x.label==='Mana').value,String(both.result.manaDelta));assert.ok(!actual.rows.some(x=>x.label==='Runic charge'));
 const madeBoth=both.result.inventory.creation;assert.equal(madeBoth.nativeWork.length,2);assert.equal(madeBoth.nativeWork[0].spell,'flame');assert.equal(madeBoth.nativeWork[1].site,'refinedRune');assert.equal(both.state.goods.stocks.a[lot],s.goods.stocks.a[lot]-5);
 const short=structuredClone(s);short.actors.a.mana=2+3+cost-1;reject(short,'craft','bothForge','resource');
 const failed=structuredClone(s);failed.rng=1;// SS Arcane aptitude adds 12; the simple warmth glyph has no modifier.
 const actor=failed.actors.a;failed.targets.bothForge.goods.dc=Math.floor((actor.attribute-10)/2)+actor.proficiency+12+Math.floor((actor.career.smith.mastery.forging-40)/10)+20;
 const miss=act(failed,'craft','bothForge');assert.equal(miss.result.status,'committed',JSON.stringify(miss.result));assert.equal(miss.result.success,false);assert.equal(miss.result.inventory.creation,undefined);assert.equal(miss.result.manaDelta,both.result.manaDelta);assert.equal(miss.state.runicArtifacts.refinedRune.integrity,failed.runicArtifacts.refinedRune.integrity-1);assert.equal(miss.state.goods.stocks.a[lot],failed.goods.stocks.a[lot]-5);
 assert.deepEqual(resolve(both.state,request,'player').result,both.result);validate(both.state);assert.deepEqual(decode(JSON.stringify(both.state),s.campaignId),both.state);
 const forgedBoth=structuredClone(both.state);forgedBoth.goods.items[madeBoth.item].creationRecord.nativeWork.pop();assert.throws(()=>validate(forgedBoth),/crafted item provenance/);
 // A character can now devise this kind of convergence themselves,
 // rather than needing the GM to register a separate combined recipe.
 let inventor=step(s,'craft','createSword');
 inventor=step(step(inventor,'gather','metal'),'gather','channel');
 const native=[{system:'arcane',subject:'flame',minimum:0,application:'heat'},{system:'runic',subject:'warm',minimum:1,application:'warm'}];
 const design={workshop:'createSword',name:'Hybrid forging process',native};
 const inspect=(state,spec)=>inspectPhysicalDesign({text:JSON.stringify(state)},state.campaignId,'player','a',spec);
 // A prototype takes three times the base duration with two native
 // processes. The elementary inscription cannot sustain it, even though
 // the same two disciplines already succeeded on a two-second workshop.
 assert.equal(inspect(inventor,design).reason,'creation-runic-workshop');
 const shortWorkshop=author(inventor,{targets:{quickForge:{...structuredClone(inventor.targets.createSword),progress:0,goods:{...inventor.targets.createSword.goods,seconds:1}}}});
 assert.equal(shortWorkshop.result.status,'committed',JSON.stringify(shortWorkshop.result));inventor=shortWorkshop.state;design.workshop='quickForge';
 const snapshot=JSON.stringify(inventor);
 assert.equal(inspect(inventor,design).reason,'creation-runic-workshop');
 assert.equal(inspect(inventor,{...design,native:[native[0],native[0]]}).ready,false);
 assert.equal(inspect(inventor,{...design,native:[native[0],{...native[1],application:'cool'}]}).ready,false);
 // Each independently feasible design is still a real prototype, with
 // its own actual native price and the same finite physical inputs.
 for(const process of native){
  const spec={...design,name:process.system+' forging process',native:[process]},preview=inspect(inventor,spec);
  assert.equal(preview.ready,true,JSON.stringify(preview));assert.equal(JSON.stringify(inventor),snapshot);
  assert.equal(preview.seconds,2);
  const price=preview.nativeWork.arcaneMana??preview.nativeWork.runicMana;
  assert.ok(price>0);assert.equal(preview.manaCost,price);
  const dry=structuredClone(inventor);dry.actors.a.mana=preview.manaCost-1;assert.equal(inspect(dry,spec).reason,'resource');
  const protoRequest={...req(inventor,'craft',preview.targetId),inputs:preview.inputs},proto=resolve(inventor,protoRequest,'player');
  assert.equal(proto.result.success,true,JSON.stringify(proto.result));validate(proto.state);
  const prototype=proto.result.inventory.creation;
  assert.deepEqual(prototype.components,{riftMetal:2,channel:1});
  assert.equal(proto.state.actors.a.mana,inventor.actors.a.mana-preview.manaCost);
  assert.equal(proto.state.runicArtifacts.refinedRune.integrity,inventor.runicArtifacts.refinedRune.integrity-(preview.nativeWork.wear??0));
  assert.equal(proto.state.goods.stocks.a.riftMetal,undefined);assert.equal(proto.state.goods.stocks.a.channel,undefined);
  assert.deepEqual(resolve(proto.state,protoRequest,'player'),proto);
  if(process.system==='runic'){
   // Repeat from the prepared stock with a practised smithing method.
   // Its native binding draws on the same proven inscription exactly once.
   const branch=structuredClone(inventor),smith=branch.economy.professions.smith,c=branch.actors.a.career.smith;
   const skill='heated-fold',source='fact-heated-fold';
   branch.world.facts[source]={entityId:'refinedRune',kind:'fact',discovery:'resolved',revision:branch.revision,text:'Keep the overlap at an even heat.'};
   branch.actors.a.knowledge.push(source);smith.skills.push(skill);c.skills.push(skill);c.mastery[skill]=45;
   (smith.techniques??={})[skill]={name:'Heated fold',source,foundations:{forging:20}};
   const quote=inspect(branch,{...spec,method:skill,property:'hardness'});
   assert.ok(quote.ready,JSON.stringify(quote));assert.notEqual(quote.designId,preview.designId);
   assert.deepEqual(quote.nativeWork,preview.nativeWork);
   const request={...req(branch,'craft',quote.targetId),inputs:quote.inputs},crafted=resolve(branch,request,'player');
   assert.equal(crafted.result.success,true,JSON.stringify(crafted.result));validate(crafted.state);
   const piece=crafted.result.inventory.creation;
   assert.deepEqual(piece.methods[0].native,{system:'runic',subject:'warm',application:'warm'});
   assert.equal(piece.nativeWork.receipt,request.requestId);
   assert.equal(crafted.state.actors.a.mana,branch.actors.a.mana-quote.manaCost);
   assert.equal(crafted.state.runicArtifacts.refinedRune.integrity,branch.runicArtifacts.refinedRune.integrity-quote.nativeWork.wear);
   assert.deepEqual(piece.components,prototype.components);
   assert.deepEqual(resolve(crafted.state,request,'player'),crafted);
  }
 }

});

test('proven cooling inscription can support manufacturing without a hardcoded thermal application list',()=>{
 let s=processFixture();s.goods.items.raw.material.traits.push('runic-family-thermal');
 const refined=act(s,'craft','refineOre');assert.equal(refined.result.success,true);s=refined.state;const lot=refined.result.inventory.creation.item,n=s.goods.stocks.a[lot];
 const law=candidateRunicLaw();law.materials={plate:{tolerance:20,durability:20,families:['thermal']}};
 const rune=(kind,subject)=>({location:'yard',progress:0,runic:{law:'ra',kind,subject,seconds:2,dc:1}});
 const use={location:'yard',progress:0,context:{actorId:'a',description:'Prove the inscription',cost:0,dc:1,seconds:2,uses:1,requiresKnowledge:[],successFacts:[]},runicUse:{site:'refinedRune',application:'cool'}};
 const o=author(s,{entities:{refinedRune:{kind:'object',name:'Refined inscription',summary:'An inscription',links:[]}},items:{plate:{name:'Standard plate',kind:'material'}},runicLaws:{ra:law},runicPatterns:{warm:{law:'ra',name:'Cooling',glyphs:['thermal-cool'],material:'plate'}},runicSites:{refinedRune:{location:'yard',pattern:'warm',components:{substrate:{item:lot,unit:'gram',quantity:20,properties:{tolerance:'hardness',durability:'spatial'}}}}},runicEnroll:{a:{law:'ra'}},targets:{studyWarm:rune('study-glyph','thermal-cool'),draftWarm:rune('draft-pattern','warm'),practiceWarm:rune('practice-pattern','warm'),inscribeWarm:rune('inscribe','refinedRune'),useWarm:use,orderWarm:rune('advance-order',1)}});
 assert.equal(o.result.status,'committed',JSON.stringify(o.result));s=o.state;
 reject(s,'cultivate-runic','inscribeWarm','runic-capability');for(let i=0;i<2;i++)s=step(s,'cultivate-runic','studyWarm');s=step(s,'cultivate-runic','draftWarm');for(let i=0;i<4;i++)s=step(s,'cultivate-runic','practiceWarm');
 const empty=structuredClone(s);empty.goods.stocks.a[lot]=19;reject(empty,'cultivate-runic','inscribeWarm','materials-or-tools');
 const invalid=structuredClone(s);invalid.runicSites.refinedRune.components.substrate.properties.durability='missing';assert.throws(()=>validate(invalid),/invalid runic site/);
 const q=req(s,'cultivate-runic','inscribeWarm'),made=resolve(s,q,'player');assert.equal(made.result.success,true);s=made.state;validate(s);assert.equal(s.goods.stocks.a[lot],n-20);assert.deepEqual(s.runicArtifacts.refinedRune.components,{[lot]:20});assert.equal(s.runicArtifacts.refinedRune.integrity,20);assert.equal(s.runicArtifacts.refinedRune.proven,false);
 assert.deepEqual(resolve(s,q,'player').result,made.result);
 const used=act(s,'attempt','useWarm');assert.equal(used.result.success,true);assert.equal(used.result.manaDelta,-4);assert.equal(used.state.runicArtifacts.refinedRune.integrity,19);
 s=step(used.state,'cultivate-runic','orderWarm');validate(s);assert.equal(s.runic.a.order,1);
 const forged=structuredClone(s);forged.runicArtifacts.refinedRune.components[lot]++;assert.throws(()=>validate(forged),/invalid runic artifact/);
 const projected=view(s,'a','player');projected.runic.artifacts.refinedRune.components[lot]=999;assert.equal(s.runicArtifacts.refinedRune.components[lot],20);
 const workshop=author(s,{recipes:{warmed:{inputs:{[lot]:10},outputs:{sword:1},tools:{hammer:1},failure:{scrap:1},creation:{profession:'smith',skills:['forging'],challenge:40,properties:{hardness:[lot]},native:[{system:'runic',subject:'warm',minimum:1,application:'cool'}]}}},targets:{warmForge:target('craft',{recipe:'warmed',cost:2,dc:10,seconds:2})}});
 assert.equal(workshop.result.status,'committed',JSON.stringify(workshop.result));s=workshop.state;
 const exhausted=structuredClone(s);exhausted.runicArtifacts.refinedRune.integrity=0;reject(exhausted,'craft','warmForge','creation-runic-workshop');
 const drained=structuredClone(s);drained.actors.a.mana=0;reject(drained,'craft','warmForge','resource');
 const craft=req(s,'craft','warmForge'),done=resolve(s,craft,'player');assert.equal(done.result.success,true,JSON.stringify(done.result));
 assert.equal(done.result.manaDelta,-6);assert.equal(done.state.runicArtifacts.refinedRune.integrity,s.runicArtifacts.refinedRune.integrity-1);assert.equal(done.state.goods.stocks.a[lot],s.goods.stocks.a[lot]-10);
 const record=done.result.inventory.creation;assert.deepEqual(record.nativeWork,{receipt:craft.requestId,site:'refinedRune',application:'cool',mana:4,charge:0,wear:1});
 assert.deepEqual(resolve(done.state,craft,'player').result,done.result);validate(done.state);
 const fake=structuredClone(done.state);fake.goods.items[record.item].creationRecord.nativeWork.wear++;assert.throws(()=>validate(fake),/crafted item provenance/);

 // Apply the same actually proven cooling inscription to an explicitly
 // authored metallurgical treatment, not merely a generic craft bonus.
 const treatment={system:'runic',subject:'warm',application:'cool',property:'hardness',target:200};
 const recipe={inputs:{[lot]:10},outputs:{refined:10},tools:{hammer:1},failure:{scrap:1},creation:{profession:'smith',skills:['metallurgy'],challenge:30,native:[{system:'runic',subject:'warm',minimum:1,application:'cool'}],process:{purity:99,recovery:100,treatment}}};
 const definition=author(s,{recipes:{tempered:recipe},targets:{temper:target('craft',{recipe:'tempered',cost:2,dc:1,seconds:2})}});
 assert.equal(definition.result.status,'committed',JSON.stringify(definition.result));const before=definition.state;
 const noNative=structuredClone(recipe);delete noNative.creation.native;
 assert.equal(author(before,{recipes:{freeTreatment:noNative}}).result.status,'rejected');
 const badProperty=structuredClone(recipe);badProperty.creation.process.treatment.property='unrealised-property';
 assert.equal(author(before,{recipes:{inventedProperty:badProperty}}).result.status,'rejected');
 const spent=structuredClone(before);spent.runicArtifacts.refinedRune.integrity=0;reject(spent,'craft','temper','creation-runic-workshop');
 const request=req(before,'craft','temper'),treated=resolve(before,request,'player');
 assert.equal(treated.result.status,'committed',JSON.stringify(treated.result));assert.equal(treated.result.success,true);
 const output=treated.result.inventory.creation,profile=treated.state.goods.items[output.item].material,original=before.goods.items[lot].material;
 assert.equal(profile.properties.hardness,original.properties.hardness+Math.floor((200-original.properties.hardness)*output.quality/100));
 assert.ok(profile.properties.hardness>original.properties.hardness&&profile.properties.hardness<=200);
 assert.equal(profile.properties.spatial,original.properties.spatial);
 assert.ok(output.quantity*profile.purity<=10*original.purity);
 assert.equal(treated.state.goods.stocks.a[lot],before.goods.stocks.a[lot]-10);
 assert.equal(treated.state.runicArtifacts.refinedRune.integrity,before.runicArtifacts.refinedRune.integrity-1);
 assert.equal(treated.result.manaDelta,-6);
 assert.deepEqual(output.nativeWork,{receipt:request.requestId,site:'refinedRune',application:'cool',mana:4,charge:0,wear:1});
 validate(treated.state);assert.deepEqual(resolve(treated.state,request,'player'),treated);
 const altered=structuredClone(treated.state);altered.goods.items[output.item].material.properties.hardness++;
 assert.throws(()=>validate(altered),/processed material provenance/);
 // The transformed lot enters ordinary commerce and a property-driven
 // equipment design without a second runic activation or bespoke handler.
 const retail=author(treated.state,{recipes:{temperedBlade:{inputs:{metal:2},outputs:{sword:1},tools:{hammer:1},failure:{scrap:1},creation:{profession:'smith',skills:['forging'],challenge:20,alternatives:{metal:{unit:'gram',properties:{hardness:161}}},properties:{hardness:['metal']},equipment:{slot:'weapon',channel:'kinetic',property:'hardness',divisor:10}}}},targets:{sellTreated:target('sell',{item:output.item,vendor:'shop',quantity:2,price:3}),buyTreated:target('buy',{item:'refined',vendor:'shop',quantity:2,price:3,creationSupply:{design:'tempered',minimumQuality:1}}),forgeTreated:target('craft',{recipe:'temperedBlade',dc:1})}});
 assert.equal(retail.result.status,'committed',JSON.stringify(retail.result));
 let traded=retail.state;const untreatedRequest={...req(traded,'craft','forgeTreated'),inputs:{materials:{metal:lot}}};
 assert.equal(resolve(traded,untreatedRequest,'player').result.reason,'material-selection');
 const coins=traded.economy.balances.a;
 traded=step(traded,'sell','sellTreated');assert.equal(traded.goods.stocks.shop[output.item],2);
 traded=step(traded,'buy','buyTreated');assert.equal(traded.economy.balances.a,coins);
 assert.equal(traded.goods.stocks.a[output.item],output.quantity);
 const weaponRequest={...req(traded,'craft','forgeTreated'),inputs:{materials:{metal:output.item}}},weapon=resolve(traded,weaponRequest,'player');
 assert.equal(weapon.result.status,'committed',JSON.stringify(weapon.result));assert.equal(weapon.result.success,true);validate(weapon.state);
 const blade=weapon.result.inventory.creation;
 assert.deepEqual(blade.components,{[output.item]:2});assert.equal(blade.properties.hardness,Math.floor(Math.floor(profile.properties.hardness*profile.purity*profile.condition/10000)*blade.quality/100));
 assert.equal(weapon.state.runicArtifacts.refinedRune.integrity,traded.runicArtifacts.refinedRune.integrity);assert.equal(blade.nativeWork,undefined);
 assert.equal(weapon.state.goods.stocks.a[output.item],output.quantity-2);assert.deepEqual(resolve(weapon.state,weaponRequest,'player'),weapon);
 assert.deepEqual(decode(JSON.stringify(weapon.state),weapon.state.campaignId),weapon.state);
});

test('cross-discipline manufacture consumes a real independently refined component and requires an earned native spell',()=>{
 let s=processFixture(95,true);s.actors.a.mana=10000;
 const self=act(s,'craft','refineOre');assert.equal(self.result.success,true);s=self.state;const ownLot=self.result.inventory.creation.item;
 s.actors.b={...structuredClone(s.actors.a),controller:'refiner',living:ordinaryHuman('Independent metallurgist'),knowledge:[],career:{}};
 s.goods.stocks.b={};s.economy.balances.b=10;s.economy.balances.a=20;
 const registered=author(s,{professions:{metallurgist:{skills:['refining'],qualifications:[],levels:[{cp:0,title:'Metallurgist'}]}},recipes:{independentRefine:{inputs:{raw:100},outputs:{refined:100},tools:{hammer:1},failure:{scrap:1},creation:{profession:'metallurgist',skills:['refining'],challenge:80,process:{purity:99,recovery:100}}}},targets:{specialRefine:target('craft',{recipe:'independentRefine',dc:10})}});
 assert.equal(registered.result.status,'committed',JSON.stringify(registered.result));s=registered.state;s.actors.b.career={metallurgist:{cp:0,skills:['refining'],qualifications:[],reputation:0,mastery:{refining:95}}};
 const other=(state,intent,targetId)=>{const r=act(state,intent,targetId,'b','refiner');assert.equal(r.result.status,'committed',JSON.stringify(r.result));assert.equal(r.result.success,true);validate(r.state);return r;};
 s=other(s,'gather','rawOre').state;s=other(s,'buy','hammer').state;const made=other(s,'craft','specialRefine');s=made.state;const lot=made.result.inventory.creation.item;
 s.actors.a.mana=Math.min(s.actors.a.mana,heritageFoundation({progressionDifficulty:'high'}).arcaneLaws['foundation-arcane'].baseCapacity);
 const spell={law:'ac',name:'Flame lance',components:['flame','lance'],seconds:2};
 registerArcane(s,{arcaneLaws:{ac:heritageFoundation({progressionDifficulty:'high'}).arcaneLaws['foundation-arcane']},arcaneSpells:{flame:spell},arcaneEnroll:{a:{law:'ac',talent:{group:'magic',disciplines:['arcane'],profile:'SS'}}}});
 const o=author(s,{recipes:{converged:{inputs:{[ownLot]:20},outputs:{sword:1},tools:{hammer:1},failure:{scrap:1},creation:{profession:'smith',skills:['forging'],challenge:80,properties:{hardness:[ownLot],spatial:[ownLot]},alternatives:{[ownLot]:{form:'ingot'}},contributors:{[ownLot]:{design:'independentRefine',minimumQuality:80}},native:[{system:'arcane',subject:'flame',minimum:0,application:'heat'}]}}},targets:{converge:target('craft',{recipe:'converged',dc:10,cost:2}),sellComponent:target('sell',{item:lot,vendor:'shop',quantity:40,price:2}),buyComponent:target('buy',{item:lot,vendor:'shop',quantity:40,price:3})}});
 assert.equal(o.result.status,'committed',JSON.stringify(o.result));s=o.state;
 reject(s,'craft','converge','creation-native-capability');
 const train=(kind,extra={})=>{s.targets.train={location:'yard',progress:0,arcane:{law:'ac',kind,seconds:2,dc:1,...extra}};const r=act(s,'cultivate-arcane','train');assert.equal(r.result.success,true,JSON.stringify(r.result));s=r.state;};
 train('ignite');const al=s.arcaneLaws.ac;
 const fund=()=>{while(s.actors.a.mana<20)train('circulate',{effort:100});};
 for(const subject of spell.components)while((s.arcane.a.study[subject]??0)<al.principles[subject].study){fund();train('study-principle',{subject,effort:8});}
 fund();train('weave-spell',{subject:'flame'});while(s.arcane.a.spells.flame.practice<spellPracticeRequired(al,spell)){fund();train('practice-spell',{subject:'flame',effort:8});}fund();train('prove-spell',{subject:'flame'});fund();
 delete s.targets.train;reject(s,'craft','converge','creation-contributor');
 s=other(s,'sell','sellComponent').state;s=step(s,'buy','buyComponent');
 const q={...req(s,'craft','converge'),inputs:{materials:{[ownLot]:lot}}};
 const drained=structuredClone(s);drained.actors.a.mana=0;const refused=resolve(drained,q,'player');assert.equal(refused.result.reason,'resource');assert.equal(refused.state,drained);
 const r=resolve(s,q,'player');assert.equal(r.result.success,true,JSON.stringify(r.result));
 const x=r.result.inventory.creation;assert.equal(r.result.spellUse?.spell,'flame',JSON.stringify(r.result));assert.ok(r.result.spellUse.manaDelta<0);assert.equal(r.state.actors.a.mana,s.actors.a.mana-2+r.result.spellUse.manaDelta);assert.deepEqual(x.nativeWork,{receipt:q.requestId,spell:'flame',application:'heat',mana:-r.result.spellUse.manaDelta});assert.deepEqual(r.state.history[q.requestId].result,r.result);assert.deepEqual(r.state.goods.items[x.item].creationRecord.nativeWork,x.nativeWork);validate(r.state);const forged=structuredClone(r.state);forged.goods.items[x.item].creationRecord.nativeWork.mana++;assert.throws(()=>validate(forged),/crafted item provenance/);assert.deepEqual(x.contributors,{[ownLot]:{item:lot,maker:'b'}});assert.equal(r.state.goods.stocks.a[lot],20);assert.equal(r.state.goods.stocks.a[ownLot],s.goods.stocks.a[ownLot]);assert.equal(r.state.actors.b.career.metallurgist.mastery.refining,s.actors.b.career.metallurgist.mastery.refining);
 assert.deepEqual(resolve(r.state,q,'player').result,r.result);const bad=structuredClone(r.state);bad.goods.items[x.item].creationRecord.contributors[ownLot].maker='a';assert.throws(()=>validate(bad),/crafted item provenance/);
 // Adapt a proven design with an independent refined component and real
 // native heat; the flexible input remains a selection, not a new identity.
 const supply=author(r.state,{entities:{lensSupply:{kind:'site',name:'Lens supply',summary:'Finite lens crystal.',links:[]}},items:{lens:{name:'Luminous crystal',kind:'material',material:{grade:4,rarity:'rare',purity:100,condition:100,origin:'Lens seam',form:'crystal',properties:{light:120},traits:[]}}},stocks:{lensSupply:{lens:1}},targets:{gatherLens:target('gather',{item:'lens',vendor:'lensSupply',quantity:1,price:0})}});
 assert.equal(supply.result.status,'committed',JSON.stringify(supply.result));s=step(supply.state,'gather','gatherLens');
 const design={workshop:'converge',name:'Luminous spatial blade',material:'lens',property:'light',quantity:1},selection={[ownLot]:lot};
 const inspect=(state,materials)=>inspectPhysicalDesign({text:JSON.stringify(state)},state.campaignId,'player','a',design,materials);
 assert.equal(inspect(s,{[ownLot]:ownLot}).reason,'creation-contributor');
 const exhausted=structuredClone(s);exhausted.actors.a.mana=0;assert.equal(inspect(exhausted,selection).reason,'resource');
 const plan=inspect(s,selection);assert.equal(plan.ready,true,JSON.stringify(plan));
 const designRequest={...req(s,'craft',plan.targetId),inputs:plan.inputs},adapted=resolve(s,designRequest,'player');
 assert.equal(adapted.result.success,true,JSON.stringify(adapted.result));const item=adapted.result.inventory.creation;
 assert.deepEqual(item.contributors,{[ownLot]:{item:lot,maker:'b'}});assert.deepEqual(item.selection,selection);assert.equal(item.nativeWork.spell,'flame');assert.equal(item.properties.light,Math.floor(120*item.quality/100));
 assert.equal(adapted.state.goods.stocks.a[lot],undefined);assert.equal(adapted.state.goods.stocks.a.lens,undefined);assert.deepEqual(adapted.state.goods.recipes[item.design].creation.native,s.goods.recipes.converged.creation.native);
 assert.deepEqual(resolve(adapted.state,designRequest,'player').result,adapted.result);validate(adapted.state);
});

function distinctionFixture(){
 let s=creationFixture(95);
 s.goods.recipes.design.creation.distinction={title:'Spatial Masterwork',minimumQuality:80,minimumGrade:5,reputation:25};
 s.economy.professions.smith.levels.push({cp:0,title:'Recognised master',recognition:{mastery:{forging:90},distinctions:1,reputation:25}});
 const r=act(s,'craft','createSword');assert.equal(r.result.success,true);s=r.state;const item=r.result.inventory.creation.item;
 s.actors.b={...structuredClone(s.actors.a),controller:'examiner',living:ordinaryHuman('Examiner'),knowledge:[],career:{smith:{cp:0,skills:['forging'],qualifications:[],reputation:0,mastery:{forging:70}}}};
 s.goods.stocks.b={};s.economy.balances.b=10;s.economy.balances.shop=20;
 const o=author(s,{targets:{certify:target('certify',{item,dc:10,cost:2,certification:{profession:'smith',skill:'forging',minimumMastery:60,challenge:80}}),sellMasterwork:target('sell',{item,vendor:'shop',quantity:1,price:5}),buyMasterwork:target('buy',{item,vendor:'shop',quantity:1,price:5})}});
 assert.equal(o.result.status,'committed',JSON.stringify(o.result));return {s:o.state,item};
}
test('independent examination of a real masterwork grants career reputation and recognition once without transferring the item',()=>{
 let {s,item}=distinctionFixture();assert.equal(view(s,'a','player').career[0].title,'Grandmaster smith');reject(s,'certify','certify','certification-access');
 const examiner=(state,intent,target)=>act(state,intent,target,'b','examiner');
 assert.equal(examiner(s,'certify','certify').result.reason,'certification-access');
 s=step(s,'sell','sellMasterwork');const bought=examiner(s,'buy','buyMasterwork');assert.equal(bought.result.success,true);s=bought.state;
 const unskilled=structuredClone(s);unskilled.actors.b.career.smith.mastery.forging=59;assert.equal(examiner(unskilled,'certify','certify').result.reason,'professional-capability');
 const q=req(s,'certify','certify','b'),r=resolve(s,q,'examiner');assert.equal(r.result.success,true,JSON.stringify(r.result));validate(r.state);
 assert.equal(r.state.goods.stocks.b[item],1);assert.equal(r.state.actors.a.career.smith.reputation,25);assert.equal(r.state.actors.b.career.smith.reputation,0);assert.equal(r.state.actors.b.career.smith.mastery.forging,71);assert.equal(r.state.actors.b.mana,s.actors.b.mana-2);
 assert.equal(view(r.state,'a','player').career[0].recognitions[0],'Recognised master');assert.equal(view(r.state,'a','player').career[0].distinctions[0].item,item);assert.equal(view(r.state,'b','examiner').inventory.find(i=>i.item===item).distinction.title,'Spatial Masterwork');
 assert.deepEqual(resolve(r.state,q,'examiner').result,r.result);assert.equal(examiner(r.state,'certify','certify').result.reason,'already-distinguished');
 const bad=structuredClone(r.state);bad.goods.distinctions[item].assessor='a';assert.throws(()=>validate(bad),/invalid artisan distinction/);
});
test('poor independent examination spends the examiner action but awards no reputation, mastery or distinction',()=>{
 let {s,item}=distinctionFixture();s=step(s,'sell','sellMasterwork');s=act(s,'buy','buyMasterwork','b','examiner').state;
 s.actors.b.attribute=10;s.actors.b.proficiency=0;s.targets.certify.goods.dc=15;
 let failed;for(let seed=1;seed<=50&&!failed;seed++){const x=structuredClone(s);x.rng=seed;const r=act(x,'certify','certify','b','examiner');if(r.result.status==='committed'&&!r.result.success&&r.result.dc-r.result.total>5)failed=r;}
 assert.ok(failed);validate(failed.state);assert.equal(failed.state.goods.distinctions,undefined);assert.equal(failed.state.actors.a.career.smith.reputation,0);assert.equal(failed.state.actors.b.career.smith.mastery.forging,70);assert.equal(failed.state.actors.b.mana,s.actors.b.mana-2);assert.equal(failed.state.goods.stocks.b[item],1);
});

test('prestigious designs and professional work require independent earned recognition, not just high mastery',()=>{
 let {s,item}=distinctionFixture();
 const recognition={distinctions:1,reputation:25,mastery:{forging:90}};
 const o=author(s,{recipes:{prestige:{inputs:{riftMetal:2,channel:1},outputs:{sword:1},tools:{hammer:1},failure:{scrap:1},creation:{profession:'smith',skills:['forging','metallurgy'],challenge:90,properties:{hardness:['riftMetal'],spatial:['riftMetal','channel']},recognition}}},targets:{prestige:target('craft',{recipe:'prestige',dc:10}),prestigeWork:{location:'yard',progress:0,profession:{kind:'work',profession:'smith',minimumCP:0,cost:1,seconds:5,dc:1,cp:1,uses:1,requiresSkills:['forging'],requiresQualifications:[],wage:1,fee:0,employer:'shop',reputation:1,recognition}}}});
 assert.equal(o.result.status,'committed',JSON.stringify(o.result));s=o.state;s=step(s,'gather','metal');s=step(s,'gather','channel');
 reject(s,'craft','prestige','professional-recognition');reject(s,'work','prestigeWork','professional-recognition');
 s=step(s,'sell','sellMasterwork');s=act(s,'buy','buyMasterwork','b','examiner').state;s=act(s,'certify','certify','b','examiner').state;validate(s);
 const r=act(s,'craft','prestige');assert.equal(r.result.success,true,JSON.stringify(r.result));validate(r.state);assert.equal(r.result.inventory.creation.design,'prestige');
 const w=act(r.state,'work','prestigeWork');assert.equal(w.result.success,true);validate(w.state);assert.equal(w.result.occupation.coinDelta,1);
 const bad=structuredClone(s);bad.goods.recipes.prestige.creation.recognition.distinctions=0;assert.throws(()=>validate(bad),/invalid creation recognition/);
});

test('local rift industry uses site knowledge, reusable tools, finite stock and real environmental protection without native traversal proof',async()=>{
 const {candidateDimensionalLaw,withIntermediateDimensional}=await import('./dimensional.mjs');
 const {mortalBody}=await import('./species.mjs');
 let s=setup();
 const entity=(kind,name)=>({kind,name,summary:'A surveyed resource site.',links:[]});
 const fact=id=>({entityId:id,text:'Surveyed '+id,kind:'fact',discovery:'narrative'});
 const material={name:'Pressure quartz',kind:'material',material:{grade:4,rarity:'uncommon',purity:80,condition:100,origin:'Test higher-realm deposit',form:'crystal',unit:'piece',properties:{hardness:35},traits:[]}};
 const local=target('gather',{item:'pressure-quartz',vendor:'deposit',quantity:2,price:0,rift:'passage',riftAccess:'local',requiresKnowledge:['fact-local-anchor'],tools:{hammer:1}});
 local.physical={requires:['grip'],onSuccess:{damage:20,damageKind:'environment'}};
 const expedition=target('gather',{item:'pressure-quartz',vendor:'deposit',quantity:2,price:0,rift:'passage',requiresKnowledge:['fact-local-anchor']});
 const inputs={entities:{deposit:entity('site','Pressure quartz deposit'),passage:entity('rift','Seasonal passage'),'local-anchor':entity('object','Local landmark'),'distant-anchor':entity('object','Distant landmark')},facts:{'fact-passage':fact('passage'),'fact-local-anchor':fact('local-anchor'),'fact-distant-anchor':fact('distant-anchor')},dimensionalLaws:{da:withIntermediateDimensional(candidateDimensionalLaw())},dimensionalAnchors:{'local-anchor':{law:'da',location:'yard',fact:'fact-local-anchor'},'distant-anchor':{law:'da',location:'elsewhere',fact:'fact-distant-anchor'}},dimensionalRifts:{passage:{law:'da',from:'distant-anchor',to:'local-anchor',fact:'fact-passage',opensAt:0,closesAt:1,requires:['walk'],mana:5}},items:{'pressure-quartz':material},stocks:{deposit:{'pressure-quartz':4}},targets:{localQuartz:local,expeditionQuartz:expedition,sellQuartz:target('sell',{item:'pressure-quartz',vendor:'shop',quantity:2,price:8})}};
 const invalid=structuredClone(inputs);invalid.targets.localQuartz.goods.requiresKnowledge=['fact-passage'];assert.equal(author(s,invalid).result.status,'rejected');
 const invalidTools=structuredClone(inputs);invalidTools.targets.localQuartz.goods.tools={ore:1};assert.equal(author(s,invalidTools).result.status,'rejected');
 const built=author(s,inputs);assert.equal(built.result.status,'committed',JSON.stringify(built.result));s=built.state;
 reject(s,'gather','localQuartz','goods-knowledge');
 const q={requestId:'learn-local-site',campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,intent:'gm-reveal',inputs:{actorId:'a',facts:['fact-local-anchor','fact-passage']}};
 const learned=resolve(s,q,'gm');assert.equal(learned.result.status,'committed',JSON.stringify(learned.result));s=learned.state;
 reject(s,'gather','localQuartz','materials-or-tools');reject(s,'gather','expeditionQuartz','rift-resource-access');
 s=step(s,'buy','hammer');assert.ok(s.time>=s.dimensionalRifts.passage.closesAt);
 const dwarf=structuredClone(s);dwarf.actors.a.living=mortalBody('Worker','dwarf');validate(dwarf);
 const gather=req(s,'gather','localQuartz'),out=resolve(s,gather,'player'),adapted=resolve(dwarf,gather,'player');
 assert.equal(out.result.status,'committed',JSON.stringify(out.result));assert.equal(out.result.success,true);
 assert.equal(adapted.result.status,'committed',JSON.stringify(adapted.result));assert.equal(adapted.result.success,true);
 assert.equal(s.actors.a.living.health.hp-out.state.actors.a.living.health.hp,20);
 assert.ok(dwarf.actors.a.living.health.hp-adapted.state.actors.a.living.health.hp<20);
 assert.equal(out.result.inventory.coinDelta,0);assert.equal(adapted.result.inventory.coinDelta,0);
 s=out.state;assert.equal(s.goods.stocks.deposit['pressure-quartz'],2);assert.equal(s.goods.stocks.a['pressure-quartz'],2);assert.equal(s.goods.stocks.a.hammer,1);assert.equal(s.dimensional?.a,undefined);
 assert.deepEqual(resolve(s,gather,'player').result,out.result);
 assert.deepEqual(decode(JSON.stringify(s),s.campaignId),s);
 s=step(s,'sell','sellQuartz');assert.equal(s.economy.balances.a,15);assert.equal(s.goods.stocks.shop['pressure-quartz'],2);assert.equal(s.goods.stocks.a['pressure-quartz'],undefined);
 s=step(s,'gather','localQuartz');assert.equal(s.goods.stocks.deposit['pressure-quartz'],undefined);reject(s,'gather','localQuartz','stock');validate(s);
});


async function disarmEquippedWeapon(s,blade){
 const {inspectComposition}=await import('./gameplay.mjs');
 s.actors.b.attribute=200;s.actors.b.combatCoordinates={location:'yard',x:1,y:0};s.actors.a.combatCoordinates={location:'yard',x:0,y:0};
 Object.assign(s.actors.b.living.health,{stamina:30,maxStamina:100});
 s.world.entities['known-fighter']={kind:'person',name:'Fighter',summary:'A recognised fighter',links:[{kind:'actor',id:'a'}],revision:s.revision};
 s.world.facts['fact-known-fighter']={entityId:'known-fighter',text:'Recognised fighter',kind:'fact',discovery:'narrative',revision:s.revision};s.actors.b.knowledge.push('fact-known-fighter');
 const p=inspectComposition({text:JSON.stringify(s)},s.campaignId,'defender','b',{control:{mode:'disarm',opponent:'a'}});assert.ok(p.ready,JSON.stringify(p));
 const q={...req(s,'attempt',p.targetId,'b'),inputs:p.inputs},out=resolve(s,q,'defender');assert.equal(out.result.status,'committed',JSON.stringify(out.result));assert.equal(out.result.success,true);s=out.state;validate(s);
 assert.equal(out.result.combat.disarmed,blade);assert.equal(s.goods.stocks.b[blade],undefined);assert.equal(s.goods.equipment.a,undefined);assert.equal(out.result.staminaDelta,-5);
 reject(s,'attempt','strike','equipment-capability');assert.deepEqual(resolve(s,q,'defender'),{state:s,result:out.result});
 return s;
}
test('contextual disarm removes actual equipped readiness without transferring the unique crafted weapon',async()=>{
 let {s,blade}=equipmentFixture(true);s=await disarmEquippedWeapon(step(s,'equip','readyBlade'),blade);
 assert.equal(s.goods.stocks.a[blade],1);
 s=step(s,'equip','readyBlade');assert.equal(s.goods.equipment.a.weapon,blade);
});


for(const powered of [false,true])test('earlier independent disarm interrupts a real forged '+(powered?'powered':'ordinary')+' weapon preparation without contact wear or transfer',()=>{
 let {s,blade}=equipmentFixture();s=step(s,'equip','readyBlade');
 s.goods.recipes.design.creation.equipment.durability={property:'hardness',divisor:10,wear:1};
 s.actors.a.attribute=50;s.actors.b.attribute=200;s.actors.b.controller='world';
 s.actors.a.combatCoordinates={location:'yard',x:0,y:0};s.actors.b.combatCoordinates={location:'yard',x:1,y:0};
 Object.assign(s.actors.b.living.health,{stamina:30,maxStamina:100});
 s.world.entities['known-fighter']={kind:'person',name:'Fighter',summary:'A recognised fighter',links:[{kind:'actor',id:'a'}],revision:s.revision};
 s.world.facts['fact-known-fighter']={entityId:'known-fighter',text:'Recognised fighter',kind:'fact',discovery:'narrative',revision:s.revision};s.actors.b.knowledge.push('fact-known-fighter');
 if(powered){
  const learned=author(s,{facts:{'fact-resonant-edge':{entityId:'deposit',text:'The resonant edge can be activated by mana.',kind:'fact',discovery:'narrative'}}});assert.equal(learned.result.status,'committed');s=learned.state;
  s.goods.recipes.design.creation.equipment.activation={name:'Resonant Edge',fact:'fact-resonant-edge',mana:7,property:'spatial',divisor:10,maximum:20,cooldown:30};
  s.actors.a.knowledge.push('fact-resonant-edge');s.targets.strike.combat.weaponPower=true;
 }
 s.targets.strike.combat.repeatable=true;s.targets.strike.context.seconds=8;
 s.targets.disarm={location:'yard',progress:0,context:{actorId:'b',description:'Disarm the attacker',cost:1,seconds:5,dc:1,uses:1,requiresKnowledge:[],successFacts:[]},combat:{kind:'control',mode:'disarm',opponent:'a',requires:['grip','movement'],repeatable:true}};
 s.actors.b.agency={personality:{ambition:80,diligence:60,caution:60,compassion:20,sociability:20},relationships:{},goals:[{id:'disarm',intent:'attempt',targetId:'disarm',motive:'survival',priority:100,repeat:true,done:false}],memory:[],consents:[],shareable:[],carePolicy:'never',routine:{interval:1,nextAt:0},combatTactics:true};
 validate(s);
 const request=req(s,'attempt','strike'),out=resolveEncounter(s,request,'player'),after=out.state;
 assert.equal(out.result.status,'committed',JSON.stringify(out.result));validate(after);
 assert.equal(out.result.combat.exchange?.reaction.disarmed,blade,JSON.stringify(out.result));
 assert.equal(out.result.combat.interrupted,'equipment-capability');assert.equal(out.result.combat.damage,0);
 assert.equal(after.time,s.time+5);assert.equal(after.actors.a.mana,s.actors.a.mana-(powered?10:3));
 assert.equal(after.actors.b.living.health.stamina,25);
 assert.equal(after.goods.stocks.a[blade],1);assert.equal(after.goods.stocks.b[blade],undefined);assert.equal(after.goods.equipment.a,undefined);
 assert.equal(after.goods.activationUntil?.[blade],s.goods.activationUntil?.[blade]);
 assert.ok(!out.result.combat.execution.expenditure.some(x=>x.resource==='equipment-integrity'));
 assert.equal(after.goods.wear?.[blade],s.goods.wear?.[blade]);assert.equal(after.actors.b.living.health.hp,s.actors.b.living.health.hp);
 assert.deepEqual(resolveEncounter(after,request,'player'),{state:after,result:out.result});
 assert.deepEqual(decode(JSON.stringify(after),after.campaignId),after);
 const tooFar=structuredClone(s);tooFar.actors.b.combatCoordinates.x=3;tooFar.targets.strike.combat.reach=4;
 const full=resolveEncounter(tooFar,req(tooFar,'attempt','strike'),'player');assert.equal(full.result.status,'committed');validate(full.state);
 assert.equal(full.result.combat.exchange,undefined);assert.equal(full.state.goods.wear[blade],1);assert.equal(full.state.goods.equipment.a.weapon,blade);
 if(powered)assert.equal(full.state.goods.activationUntil[blade],full.state.time+30);
 // Already observed ordinary reciprocal contact can finish at the same
 // instant; actual weapon contact pays wear/activation exactly once.
 let tie=structuredClone(s);tie.targets.probe={location:'yard',progress:0,context:{...tie.targets.strike.context,seconds:1},combat:{kind:'strike',opponent:'b',damage:1,damageKind:'kinetic',repeatable:true}};
 const observed=act(tie,'attempt','probe');assert.equal(observed.result.status,'committed');tie=observed.state;
 tie.targets.reply={location:'yard',progress:0,context:{...tie.targets.strike.context,actorId:'b',cost:1},combat:{kind:'strike',opponent:'a',damage:1,damageKind:'kinetic',repeatable:true}};
 tie.actors.b.agency.goals=[{id:'reply',intent:'attempt',targetId:'reply',motive:'survival',priority:100,repeat:true,done:false}];delete tie.targets.disarm;
 const joint=resolveEncounter(tie,req(tie,'attempt','strike'),'player');assert.equal(joint.result.status,'committed',JSON.stringify(joint.result));validate(joint.state);
 assert.equal(joint.result.combat.exchange?.simultaneous,true);assert.equal(joint.state.time,tie.time+8);assert.equal(joint.state.goods.wear[blade],1);
 assert.equal(joint.state.actors.a.mana,tie.actors.a.mana-(powered?10:3));
 if(powered)assert.equal(joint.state.goods.activationUntil[blade],joint.state.time+30);
});


test('natural equipped weapon intent uses real crafted properties through the persistent gameplay host without authored attacks',async()=>{
 const {inspectComposition,executeGameplay}=await import('./gameplay.mjs');
 let {s,blade}=equipmentFixture(true);s=step(s,'equip','readyBlade');
 s.goods.recipes.design.creation.equipment.durability={property:'hardness',divisor:10,wear:1};
 Object.assign(s.actors.a.living.health,{stamina:40,maxStamina:100});
 s.actors.a.attribute=100;s.actors.b.attribute=14;
 s.world.entities['local-opponent']={kind:'person',name:'Defender',summary:'A recognised opponent',links:[{kind:'actor',id:'b'}],revision:s.revision};
 s.world.facts['fact-local-opponent']={entityId:'local-opponent',text:'The opponent is recognised.',kind:'fact',discovery:'narrative',revision:s.revision};s.actors.a.knowledge.push('fact-local-opponent');
 delete s.targets.strike;
 let state=s,revision=0,writes=0;
 const provider={read:async()=>({revision:String(revision),text:JSON.stringify(state)}),replace:async(r,b,a)=>{assert.equal(r,String(revision));assert.equal(b,JSON.stringify(state));state=decode(a,state.campaignId);revision++;writes++;}};
 const composition={weapon:{opponent:'b',tempo:'committed'}},inspect=(n,x=composition)=>inspectComposition({text:JSON.stringify(n)},n.campaignId,'player','a',x);
 const plan=inspect(s);assert.ok(plan.ready,JSON.stringify(plan));assert.equal(plan.seconds,5);
 assert.ok(plan.expenditure.some(x=>x.resource==='equipment-integrity'&&x.owner===blade));
 const stowed=structuredClone(s);delete stowed.goods.equipment.a;assert.equal(inspect(stowed).reason,'equipment-capability');
 assert.equal(inspect(s,{weapon:{opponent:'b',tempo:'committed',powered:true}}).reason,'equipment-technique');
 assert.equal(inspect(s,{weapon:{opponent:'b',tempo:'committed',damage:999}}).ready,false);
 const request={...req(s,'attempt',plan.targetId),inputs:plan.inputs};
 const out=await executeGameplay(provider,request,'player',{worldTurns:0});
 assert.equal(out.status,'committed');assert.equal(out.success,true);
 assert.equal(state.goods.wear[blade],1);assert.equal(state.goods.stocks.a[blade],1);assert.equal(state.actors.a.living.health.stamina,35);
 assert.ok(state.actors.b.living.health.hp<s.actors.b.living.health.hp);
 assert.deepEqual(await executeGameplay(provider,request,'player',{worldTurns:0}),out);assert.equal(writes,1);
});


test('independent workshop demand acquires compatible frontier material and retains its protected reserve',()=>{
 let s=creationFixture(70);const r=s.goods.recipes.design;
 r.creation.alternatives={channel:{minimumGrade:4,properties:{spatial:90}}};
 s.actors.b={...structuredClone(s.actors.a),controller:'world',knowledge:['notice'],agency:{personality:{ambition:50,diligence:80,caution:20,compassion:50,sociability:20},relationships:{},goals:[],memory:[],consents:[],shareable:[],carePolicy:'open',routine:{interval:1,nextAt:0},livelihood:{coinReserve:0,stock:{riftMetal:1,sword:1},opportunities:{metal:'notice',createSword:'notice'}}}};
 s.economy.balances.b=0;s.goods.stocks.b={riftMetal:2,hammer:1};delete s.goods.stocks.a.riftMetal;delete s.goods.stocks.a.hammer;
 const initial=s.goods.stocks.deposit.riftMetal;validate(s);
 const take=n=>{n.time=Math.max(n.time,n.actors.b.agency.routine.nextAt);const request=nextNpcTurn(n,'world');assert.ok(request);const o=resolve(n,request,'world');assert.equal(o.result.status,'committed',JSON.stringify(o.result));assert.equal(o.result.success,true);validate(o.state);return o;};
 let acquired=take(s);assert.equal(acquired.result.npcAction.targetId,'metal');assert.equal(acquired.state.goods.stocks.b.riftMetal,4);assert.equal(acquired.state.goods.stocks.deposit.riftMetal??0,initial-2);
 const forged=take(acquired.state);assert.equal(forged.result.npcAction.targetId,'createSword');
 const c=forged.result.inventory.creation;assert.deepEqual(c.selection,{channel:'riftMetal'});assert.deepEqual(c.components,{riftMetal:3});assert.equal(forged.state.goods.stocks.b.riftMetal,1);assert.equal(forged.state.goods.stocks.b[c.item],1);assert.equal(forged.state.goods.stocks.b.hammer,1);
 assert.ok(forged.state.actors.b.career.smith.mastery.forging>s.actors.b.career.smith.mastery.forging);assert.equal(forged.state.goods.stocks.a.channel,1);
 forged.state.time=forged.state.actors.b.agency.routine.nextAt;assert.equal(nextNpcTurn(forged.state,'world'),null);validate(forged.state);
 assert.deepEqual(decode(JSON.stringify(forged.state),forged.state.campaignId),forged.state);
});


test('research and alchemical creation produce a portable medicine with actual material potency and conserved commercial ownership',()=>{
 let s=prepared(true);
 const material=(name,purity,medicine)=>({name,kind:'material',material:{grade:3,rarity:'uncommon',purity,condition:100,origin:'Frontier herb garden',form:'herb',unit:'piece',properties:{medicine},traits:[]}});
 const register=inputs=>{const out=author(s,inputs);assert.equal(out.result.status,'committed',JSON.stringify(out.result));s=out.state;validate(s);};
 register({entities:{garden:{kind:'site',name:'Frontier garden',summary:'A finite medicinal herb supply.',links:[]}},facts:{'fact-herb-potency':{entityId:'garden',text:'The herb contains restorative essence.',kind:'fact',discovery:'resolved'},'fact-draught-insight':{entityId:'garden',text:'The preparation preserves restorative essence.',kind:'fact',discovery:'resolved'}},professions:{alchemy:{skills:['preparation'],qualifications:[],levels:[{cp:0,title:'Alchemist'}]}},items:{herb:{...material('Frontier herb',80,100),appraisal:{'property-medicine':'fact-herb-potency'}},draught:{name:'Frontier restorative',kind:'medicine'}},stocks:{garden:{herb:4}},recipes:{draught:{inputs:{herb:2},outputs:{draught:1},tools:{hammer:1},failure:{scrap:1},creation:{profession:'alchemy',skills:['preparation'],challenge:50,knowledge:['fact-herb-potency'],insight:'fact-draught-insight',properties:{medicine:['herb']},medicine:{property:'medicine',divisor:2,maximum:40,seconds:30}}}},targets:{gatherHerb:target('gather',{item:'herb',vendor:'garden',quantity:2,price:0}),assayHerb:target('appraise',{item:'herb',dc:8,appraisal:{profession:'alchemy',skill:'preparation',minimumMastery:20,challenge:50,fact:'fact-herb-potency',tool:'hammer'}}),makeDraught:target('craft',{recipe:'draught',dc:10})}});
 s.actors.a.career={alchemy:{cp:0,skills:['preparation'],qualifications:[],reputation:0,mastery:{preparation:40}}};
 s=step(s,'gather','gatherHerb');assert.equal(view(s,'a','player').inventory.find(x=>x.item==='herb').material.properties.medicine,undefined);
 reject(s,'craft','makeDraught','professional-capability');
 s=step(s,'appraise','assayHerb');assert.ok(s.actors.a.knowledge.includes('fact-herb-potency'));
 assert.equal(s.goods.stocks.a.herb,2);const created=act(s,'craft','makeDraught');assert.equal(created.result.success,true,JSON.stringify(created.result));s=created.state;validate(s);
 const c=created.result.inventory.creation,item=c.item,use='use-'+item,hp=Math.floor(c.properties.medicine/2);
 assert.deepEqual(c.components,{herb:2});assert.equal(s.goods.stocks.a.herb,undefined);assert.equal(s.goods.stocks.a[item],1);assert.ok(s.actors.a.knowledge.includes('fact-draught-insight'));
 assert.equal(s.targets[use].healthCare.hp,hp);assert.ok(hp>0&&hp<=40);
 assert.equal(c.gradeName,'Uncommon');
 // Independent ownership of this actually manufactured dose is a separate
 // disposable scenario; its creation record and native potency stay intact.
 {
  const npc=structuredClone(s),b=npc.actors.b={...structuredClone(npc.actors.a),controller:'world',living:ordinaryHuman('Injured traveller'),agency:{personality:{ambition:0,diligence:0,caution:100,compassion:0,sociability:0},relationships:{},goals:[],memory:[],consents:[],shareable:[],carePolicy:'open'}};
  delete b.career;b.living.health.hp=20;delete npc.goods.stocks.a[item];npc.goods.stocks.b={[item]:1};validate(npc);
  const request=req(npc,'npc-turn','b','b'),healed=resolve(npc,request,'world');
  assert.equal(healed.result.status,'committed',JSON.stringify(healed.result));assert.equal(healed.result.npcAction.targetId,use);assert.equal(healed.result.health.hpDelta,hp);
  assert.equal(healed.result.health.medicineConsumed.item,item);assert.equal(healed.state.goods.stocks.b[item],undefined);assert.equal(healed.state.targets[use].healthCare.uses,0);
  assert.deepEqual(healed.state.goods.items[item],npc.goods.items[item]);assert.deepEqual(healed.state.goods.stocks.a,npc.goods.stocks.a);assert.deepEqual(resolve(healed.state,request,'world').result,healed.result);validate(healed.state);
 }

 // The earned formulation can be adapted to an independently available
 // botanical material, not an arbitrary healing amount or new effect.
 {
  let b=structuredClone(s);
  const source=author(b,{entities:{localGarden:{kind:'site',name:'Local medicinal garden',summary:'Finite alternative restorative plants',links:[]}},items:{localHerb:material('Local restorative herb',90,120)},stocks:{localGarden:{localHerb:2}},targets:{localHerb:target('gather',{item:'localHerb',vendor:'localGarden',quantity:2,price:0})}});
  assert.equal(source.result.status,'committed',JSON.stringify(source.result));b=step(source.state,'gather','localHerb');
  const design={workshop:'makeDraught',name:'Local restorative formulation',substitutions:[{slot:'herb',requirements:{unit:'piece',form:'herb',properties:{medicine:100}}}]};
  const inspect=(state,spec=design)=>inspectPhysicalDesign({text:JSON.stringify(state)},state.campaignId,'player','a',spec);
  const hidden=structuredClone(b);hidden.actors.a.knowledge=hidden.actors.a.knowledge.filter(k=>k!=='fact-draught-insight');assert.equal(inspect(hidden).ready,false);
  const before=JSON.stringify(b),plan=inspect(b);assert.equal(plan.ready,true,JSON.stringify(plan));assert.equal(JSON.stringify(b),before);
  assert.deepEqual(plan.inputs.materials,{herb:'localHerb'});
  const request={...req(b,'craft',plan.targetId),inputs:plan.inputs},made=resolve(b,request,'player');
  assert.equal(made.result.status,'committed',JSON.stringify(made.result));assert.equal(made.result.success,true,JSON.stringify(made.result));validate(made.state);
  const x=made.result.inventory.creation,formula=made.state.goods.recipes[plan.designId].creation;
  assert.deepEqual(x.components,{localHerb:2});assert.equal(made.state.goods.stocks.a.localHerb,undefined);
  assert.deepEqual(formula.medicine,b.goods.recipes.draught.creation.medicine);assert.ok(formula.knowledge.includes('fact-draught-insight'));assert.equal(formula.insight,undefined);
  assert.deepEqual(made.state.goods.recipes.draught,b.goods.recipes.draught);assert.deepEqual(resolve(made.state,request,'player'),made);
  const dose=made.state.targets['use-'+x.item].healthCare.hp;assert.equal(dose,Math.min(40,Math.floor(x.properties.medicine/2)));
  const patient=structuredClone(made.state);patient.actors.a.living.health.hp=20;patient.actors.a.location='field';
  const treatment=req(patient,'treat','use-'+x.item),healed=resolve(patient,treatment,'player');
  assert.equal(healed.result.status,'committed',JSON.stringify(healed.result));assert.equal(healed.result.health.hpDelta,dose);
  assert.equal(healed.state.goods.stocks.a[x.item],undefined);validate(healed.state);assert.deepEqual(resolve(healed.state,treatment,'player'),healed);
 }

 const forged=structuredClone(s);forged.goods.items[item].creationRecord.properties.medicine++;assert.throws(()=>validate(forged),/invalid crafted item provenance|invalid portable medicine action/);
 register({targets:{sellDraught:target('sell',{item:'draught',vendor:'shop',quantity:1,price:3,medicineSupply:{design:'draught',minimumPotency:hp}}),buyDraught:target('buy',{item:'draught',vendor:'shop',quantity:1,price:4,medicineSupply:{design:'draught',minimumPotency:hp}})}});
 const before=s.economy.balances.a;
 const sellOffer=inspectLocalGameplay({text:JSON.stringify(s)},s.campaignId,'player','a').options.find(x=>x.targetId==='sellDraught');
 assert.equal(sellOffer.lot.item,item);assert.equal(sellOffer.lot.medicine.hp,hp);
 s=step(s,'sell','sellDraught');assert.equal(s.goods.stocks.shop[item],1);assert.equal(s.goods.stocks.a[item],undefined);reject(s,'treat',use,'medicine-stock');
 const snapshot=JSON.stringify(s),offer=inspectLocalGameplay({text:snapshot},s.campaignId,'player','a').options.find(x=>x.targetId==='buyDraught');
 assert.equal(offer.lot.item,item);assert.deepEqual(offer.lot.medicine,{hp,seconds:30});assert.equal(offer.price,4);assert.equal(JSON.stringify(s),snapshot);
 // An independent buyer maintains a real reserve, paying the same offer.
 const npc=structuredClone(s);npc.actors.b={...structuredClone(npc.actors.a),controller:'world',knowledge:['notice'],agency:{personality:{ambition:50,diligence:80,caution:20,compassion:30,sociability:20},relationships:{},goals:[],memory:[],consents:[],shareable:[],carePolicy:'open',routine:{interval:1,nextAt:0},livelihood:{coinReserve:1,stock:{draught:1},opportunities:{buyDraught:'notice'}}}};
 npc.goods.stocks.b={};npc.economy.balances.b=5;validate(npc);
 const unaware=structuredClone(npc);unaware.actors.b.knowledge=[];assert.equal(nextNpcTurn(unaware,'world'),null);
 const poor=structuredClone(npc);poor.economy.balances.b=4;assert.equal(nextNpcTurn(poor,'world'),null);
 const turn=nextNpcTurn(npc,'world');assert.ok(turn);const purchased=resolve(npc,turn,'world');assert.equal(purchased.result.success,true,JSON.stringify(purchased.result));assert.equal(purchased.result.npcAction.targetId,'buyDraught');assert.deepEqual(purchased.result.inventory.items,{[item]:1});assert.equal(purchased.state.goods.stocks.shop[item],undefined);assert.equal(purchased.state.goods.stocks.b[item],1);assert.equal(purchased.state.economy.balances.b,1);
 assert.deepEqual(resolve(purchased.state,turn,'world'),purchased);purchased.state.time=purchased.state.actors.b.agency.routine.nextAt;assert.equal(nextNpcTurn(purchased.state,'world'),null);validate(purchased.state);
 s=step(s,'buy','buyDraught');assert.equal(s.goods.stocks.shop[item],undefined);assert.equal(s.economy.balances.a,before-1);
 s.actors.a.living.health.hp=20;s.actors.a.location='field';
 const request=req(s,'treat',use),out=resolve(s,request,'player');assert.equal(out.result.status,'committed',JSON.stringify(out.result));validate(out.state);
 assert.equal(out.result.health.hpDelta,hp);assert.equal(out.state.actors.a.living.health.hp,20+hp);assert.equal(out.state.goods.stocks.a[item],undefined);assert.equal(out.state.targets[use].healthCare.uses,0);
 assert.deepEqual(resolve(out.state,request,'player'),out);assert.deepEqual(decode(JSON.stringify(out.state),out.state.campaignId),out.state);
});

test('a property-only design refines and uses a newly discovered lot without an exemplar and preserves measured provenance',()=>{
 let s=processFixture();
 const r=author(s,{recipes:{openRefine:{inputs:{feedstock:100},outputs:{refined:100},tools:{hammer:1},failure:{scrap:1},creation:{profession:'smith',skills:['metallurgy'],challenge:80,process:{purity:99,recovery:100},alternatives:{feedstock:{unit:'gram',form:'ore',minimumGrade:5,minimumPurity:60,traits:['spatial-resonance']}}}},openBlade:{inputs:{core:20},outputs:{sword:1},tools:{hammer:1},failure:{scrap:1},creation:{profession:'smith',skills:['forging'],challenge:80,properties:{hardness:['core'],spatial:['core']},alternatives:{core:{unit:'gram',form:'ingot',minimumCondition:90,properties:{hardness:100,spatial:80}}}}}},targets:{openRefine:target('craft',{recipe:'openRefine',dc:10}),openBlade:target('craft',{recipe:'openBlade',dc:10})}});
 assert.equal(r.result.status,'committed',JSON.stringify(r.result));s=r.state;validate(s);
 assert.equal(s.goods.items.feedstock,undefined);assert.equal(s.goods.items.core,undefined);
 reject(s,'craft','openRefine','material-selection');
 const q1={...req(s,'craft','openRefine'),inputs:{materials:{feedstock:'raw'}}},made=resolve(s,q1,'player');
 assert.equal(made.result.success,true,JSON.stringify(made.result));s=made.state;validate(s);
 const x=made.result.inventory.creation,key=x.item,material=s.goods.items[key].material;
 assert.equal(s.goods.stocks.a.raw,undefined);assert.ok(x.quantity*material.purity<=7300);assert.equal(material.origin,'Rift seam');assert.deepEqual(x.components,{raw:100});assert.deepEqual(x.selection,{feedstock:'raw'});
 assert.deepEqual(resolve(s,q1,'player').result,made.result);
 const bad=resolve(s,{...req(s,'craft','openBlade'),inputs:{materials:{core:'riftMetal'}}},'player');assert.equal(bad.result.reason,'material-selection');
 const q2={...req(s,'craft','openBlade'),inputs:{materials:{core:key}}},forged=resolve(s,q2,'player');assert.equal(forged.result.success,true,JSON.stringify(forged.result));validate(forged.state);
 assert.equal(forged.state.goods.stocks.a[key],x.quantity-20);assert.deepEqual(forged.result.inventory.creation.components,{[key]:20});
 assert.deepEqual(resolve(forged.state,q2,'player').result,forged.result);
 const invalid=structuredClone(s);delete invalid.goods.recipes.openBlade.creation.alternatives.core.properties.spatial;assert.throws(()=>validate(invalid),/invalid creation property sources/);
});
test('independent artisan can select an actual compatible lot for an exemplar-free design',()=>{
 let s=creationFixture(70),design=s.goods.recipes.design;
 design.inputs={riftMetal:2,conductor:1};design.creation.properties.spatial=['riftMetal','conductor'];design.creation.alternatives={conductor:{unit:'gram',properties:{spatial:90}}};
 // Authored unit belongs to the actual materials, never to a dummy ingredient.
 s.goods.items.riftMetal.material.unit='gram';s.goods.items.channel.material.unit='gram';
 s=step(s,'gather','metal');
 s.actors.b={...structuredClone(s.actors.a),controller:'world',knowledge:['notice'],agency:{personality:{ambition:50,diligence:80,caution:20,compassion:50,sociability:20},relationships:{},goals:[],memory:[],consents:[],shareable:[],carePolicy:'open',routine:{interval:10,nextAt:0}}};
 s.economy.balances.b=0;s.goods.stocks.b={riftMetal:4,hammer:1};delete s.goods.stocks.a.riftMetal;delete s.goods.stocks.a.hammer;
 s.targets.createSword.opportunity={intent:'craft',motive:'duty',priority:50,knowledge:'notice',opensAt:0,closesAt:100,uses:1};validate(s);
 const q=nextNpcTurn(s,'world');assert.ok(q);const r=resolve(s,q,'world');assert.equal(r.result.success,true,JSON.stringify(r.result));validate(r.state);
 assert.deepEqual(r.result.inventory.creation.selection,{conductor:'riftMetal'});assert.deepEqual(r.result.inventory.creation.components,{riftMetal:3});assert.equal(r.state.goods.stocks.b.riftMetal,1);
});

test('independent artisan preserves specialised material for the restrictive slot',()=>{
 let s=creationFixture(70),design=s.goods.recipes.design;
 design.inputs={general:1,pure:1};
 design.creation.properties={spatial:['general','pure']};
 design.creation.alternatives={general:{unit:'gram',properties:{spatial:90}},pure:{unit:'gram',minimumPurity:100,properties:{spatial:90}}};
 s.goods.items.riftMetal.material.unit='gram';s.goods.items.channel.material.unit='gram';
 s.actors.b={...structuredClone(s.actors.a),controller:'world',knowledge:['notice'],agency:{personality:{ambition:50,diligence:80,caution:20,compassion:50,sociability:20},relationships:{},goals:[],memory:[],consents:[],shareable:[],carePolicy:'open',routine:{interval:10,nextAt:0}}};
 s.economy.balances.b=0;s.goods.stocks.b={riftMetal:1,channel:1,hammer:1};
 delete s.goods.stocks.a.riftMetal;delete s.goods.stocks.a.channel;delete s.goods.stocks.a.hammer;
 s.targets.createSword.opportunity={intent:'craft',motive:'duty',priority:50,knowledge:'notice',opensAt:0,closesAt:100,uses:1};
 validate(s);
 const q=nextNpcTurn(s,'world');assert.ok(q);
 const r=resolve(s,q,'world');assert.equal(r.result.success,true,JSON.stringify(r.result));validate(r.state);
 assert.deepEqual(r.result.inventory.creation.selection,{general:'riftMetal',pure:'channel'});
 assert.deepEqual(r.result.inventory.creation.components,{riftMetal:1,channel:1});
 assert.equal(r.state.goods.stocks.b.riftMetal,undefined);assert.equal(r.state.goods.stocks.b.channel,undefined);
 assert.equal(r.state.goods.stocks.b.hammer,1);
 assert.deepEqual(resolve(r.state,q,'world').result,r.result);
});

test('independent artisan backtracks overlapping whole-lot allocations without consuming retained tools or hidden materials',()=>{
 let s=creationFixture(70),design=s.goods.recipes.design;
 design.inputs={general:1,fineA:1,fineB:1};
 design.creation.properties={spatial:['general','fineA','fineB']};
 design.creation.alternatives={general:{unit:'gram',traits:['frame'],properties:{spatial:90}},fineA:{unit:'gram',traits:['precision'],properties:{spatial:90}},fineB:{unit:'gram',traits:['precision'],properties:{spatial:90}}};
 s.goods.items.riftMetal.material.unit='gram';s.goods.items.riftMetal.material.traits=['frame'];
 s.goods.items.channel.material.unit='gram';s.goods.items.channel.material.traits=['frame','precision'];
 s.goods.items.zPrecision={...structuredClone(s.goods.items.channel),name:'Precision alloy'};
 s.goods.items.zPrecision.material.traits=['precision'];
 s.actors.b={...structuredClone(s.actors.a),controller:'world',knowledge:['notice'],agency:{personality:{ambition:50,diligence:80,caution:20,compassion:50,sociability:20},relationships:{},goals:[],memory:[],consents:[],shareable:[],carePolicy:'open',routine:{interval:10,nextAt:0}}};
 s.economy.balances.b=0;s.goods.stocks.b={riftMetal:1,channel:1,zPrecision:1,hammer:1};
 delete s.goods.stocks.a.riftMetal;delete s.goods.stocks.a.channel;delete s.goods.stocks.a.hammer;
 s.targets.createSword.opportunity={intent:'craft',motive:'duty',priority:50,knowledge:'notice',opensAt:0,closesAt:100,uses:1};
 validate(s);
 const impossible=structuredClone(s);delete impossible.goods.stocks.b.riftMetal;
 assert.equal(nextNpcTurn(impossible,'world'),null);
 const before=JSON.stringify(s),q=nextNpcTurn(s,'world');assert.ok(q);assert.equal(JSON.stringify(s),before);
 const r=resolve(s,q,'world');assert.equal(r.result.success,true,JSON.stringify(r.result));validate(r.state);
 assert.deepEqual(r.result.inventory.creation.selection,{general:'riftMetal',fineA:'channel',fineB:'zPrecision'});
 assert.deepEqual(r.result.inventory.creation.components,{riftMetal:1,channel:1,zPrecision:1});
 for(const id of ['riftMetal','channel','zPrecision'])assert.equal(r.state.goods.stocks.b[id],undefined);
 assert.equal(r.state.goods.stocks.b.hammer,1);
 assert.deepEqual(resolve(r.state,q,'world'),r);
});

test('material classification and sealed appraisal govern an open design without disclosing compatibility prematurely',()=>{
 let s=appraisalFixture();
 const definitions=author(s,{facts:{'fact-metal-class':{entityId:'deposit',text:'The sample is a metallic mineral.',kind:'fact',discovery:'resolved'}},recipes:{classified:{inputs:{core:2},outputs:{sword:1},tools:{hammer:1},failure:{scrap:1},creation:{profession:'smith',skills:['forging'],challenge:50,properties:{spatial:['core']},alternatives:{core:{unit:'gram',category:'metallic-mineral',properties:{spatial:100}}}}}},targets:{classified:target('craft',{recipe:'classified',dc:10})}});
 assert.equal(definitions.result.status,'committed',JSON.stringify(definitions.result));s=definitions.state;
 s.goods.items.riftMetal.material.category='metallic-mineral';s.goods.items.riftMetal.material.unit='gram';
 s.goods.items.riftMetal.appraisal.category='fact-metal-class';
 const assay=author(s,{targets:{classify:target('appraise',{item:'riftMetal',dc:10,appraisal:{profession:'smith',skill:'metallurgy',minimumMastery:30,challenge:50,fact:'fact-metal-class'}})}});
 assert.equal(assay.result.status,'committed',JSON.stringify(assay.result));s=assay.state;validate(s);
 const sample=n=>view(n,'a','player').inventory.find(x=>x.item==='riftMetal').material;
 assert.equal(sample(s).category,undefined);
 const craft=n=>({...req(n,'craft','classified'),inputs:{materials:{core:'riftMetal'}}});
 assert.equal(resolve(s,craft(s),'player').result.reason,'material-unappraised');
 // Exemplar-based substitutions must not expose the same sealed fields
 // through a successful compatibility check or an incompatibility error.
 const exemplar={name:'Known metal exemplar',kind:'material',material:{...s.goods.items.riftMetal.material,origin:'Reference sample'}};
 const ref=author(s,{items:{example:exemplar},recipes:{referenceDesign:{inputs:{example:2},outputs:{sword:1},tools:{hammer:1},failure:{scrap:1},creation:{profession:'smith',skills:['forging'],challenge:50,properties:{spatial:['example']},alternatives:{example:{category:'metallic-mineral',properties:{spatial:100}}}}}},targets:{referenceForge:target('craft',{recipe:'referenceDesign',dc:10})}});
 assert.equal(ref.result.status,'committed',JSON.stringify(ref.result));s=ref.state;
 const substitute=n=>({...req(n,'craft','referenceForge'),inputs:{materials:{example:'riftMetal'}}});
 const blocked=resolve(s,substitute(s),'player');assert.equal(blocked.result.reason,'material-unappraised');assert.equal(blocked.state,s);
 const wrong=structuredClone(s);wrong.goods.items.riftMetal.material.category='organic';validate(wrong);
 assert.equal(resolve(wrong,substitute(wrong),'player').result.reason,'material-unappraised');
 assert.equal(resolve(wrong,craft(wrong),'player').result.reason,'material-unappraised');
 for(const targetId of ['assay','traceOrigin','classify']){const r=act(s,'appraise',targetId);assert.equal(r.result.success,true,JSON.stringify(r.result));s=r.state;validate(s);}
 assert.equal(sample(s).category,'metallic-mineral');
 const alternative=resolve(s,substitute(s),'player');assert.equal(alternative.result.status,'committed',JSON.stringify(alternative.result));assert.equal(alternative.result.success,true);assert.deepEqual(alternative.result.inventory.creation.components,{riftMetal:2});validate(alternative.state);assert.deepEqual(resolve(alternative.state,substitute(s),'player'),alternative);
 const incompatible=structuredClone(s);incompatible.goods.items.riftMetal.material.category='organic';assert.equal(resolve(incompatible,craft(incompatible),'player').result.reason,'material-selection');assert.equal(resolve(incompatible,substitute(incompatible),'player').result.reason,'material-selection');
 const q=craft(s),r=resolve(s,q,'player');assert.equal(r.result.success,true,JSON.stringify(r.result));validate(r.state);
 assert.deepEqual(r.result.inventory.creation.components,{riftMetal:2});assert.equal(r.state.goods.stocks.a.riftMetal,undefined);assert.deepEqual(resolve(r.state,q,'player').result,r.result);
 const bad=structuredClone(r.state);bad.goods.items[r.result.inventory.creation.item].creationRecord.grade++;assert.throws(()=>validate(bad),/crafted item provenance/);
});

test('workshop inspection exposes known local designs and appraised stock, then commits the chosen creation once through gameplay',async()=>{
 let s=creationFixture(70,true);
 const design=structuredClone(s.goods.recipes.design);
 s.goods.items.riftMetal.material.unit='gram';s.goods.items.channel.material.unit='gram';
 design.inputs={core:2,conductor:1};design.creation.properties={hardness:['core'],spatial:['core','conductor']};
 design.creation.alternatives={core:{unit:'gram',properties:{hardness:100,spatial:80}},conductor:{unit:'gram',properties:{spatial:80}}};
 const r=author(s,{recipes:{openDesign:design},targets:{openWorkshop:target('craft',{recipe:'openDesign',dc:10}),concealedWorkshop:{...target('craft',{recipe:'openDesign',dc:10}),secret:'undisclosed workshop'}}});
 assert.equal(r.result.status,'committed',JSON.stringify(r.result));s=r.state;validate(s);
 let state=s,revision=0,writes=0;
 const provider={read:async()=>({revision:String(revision),text:JSON.stringify(state)}),replace:async(v,b,n)=>{assert.equal(v,String(revision));assert.equal(b,JSON.stringify(state));state=JSON.parse(n);validate(state);revision++;writes++;}};
 const snap=await provider.read(),inspect=(targetId,materials)=>inspectWorkshop(snap,s.campaignId,'player','a',targetId,materials);
 const options=inspect().options;assert.ok(options.some(x=>x.targetId==='openWorkshop'));assert.ok(!options.some(x=>x.targetId==='concealedWorkshop'));assert.equal(inspect('concealedWorkshop').reason,'workshop-access');
 assert.throws(()=>inspectWorkshop(snap,s.campaignId,'other','a'),/unauthorized/);
 const suggested=inspect('openWorkshop');assert.equal(suggested.ready,true,JSON.stringify(suggested));assert.equal(suggested.design.slots[0].requirements.unit,'gram');assert.deepEqual(suggested.inputs.materials,{core:'riftMetal',conductor:'channel'});
 assert.equal(inspect('openWorkshop',{core:'nonexistent'}).reason,'material-selection');
 assert.equal(inspect('openWorkshop',{core:'channel'}).reason,'material-selection');
 const short=structuredClone(s);delete short.goods.stocks.a.channel;assert.equal(inspectWorkshop({text:JSON.stringify(short)},short.campaignId,'player','a','openWorkshop').ready,false);
 const plan=inspect('openWorkshop',{core:'riftMetal'});assert.equal(plan.ready,true,JSON.stringify(plan));assert.deepEqual(plan.inputs,suggested.inputs);assert.equal(plan.seconds,5);assert.ok(plan.materials.some(x=>x.item==='riftMetal'&&x.material.properties.hardness===160));
 assert.deepEqual(await provider.read(),snap);
 const request={...req(s,plan.intent,plan.targetId),inputs:plan.inputs},done=await executeGameplay(provider,request,'player',{worldTurns:0});
 assert.equal(done.status,'committed');assert.equal(done.success,true);assert.equal(writes,1);
 const made=state.history[request.requestId].result.inventory.creation;
 assert.deepEqual(made.components,{riftMetal:2,channel:1});assert.equal(state.goods.stocks.a[made.item],1);
 const panel=done.action.windows.find(x=>x.kind==='inventory-change');assert.equal(panel.title,'Creation completed');assert.ok(panel.rows.some(x=>x.label==='Workmanship'&&x.value===made.quality));assert.ok(panel.rows.some(x=>x.label==='hardness'&&x.value===made.properties.hardness));
 assert.deepEqual(await executeGameplay(provider,request,'player',{worldTurns:0}),done);assert.equal(writes,1);
});

for(const linguistic of [false,true])test('graded manuscripts transfer earned facts to a new owner through ordinary paid-time study without granting mastery'+(linguistic?' (script comprehension)':''),()=>{
 let s=prepared(true);
 const inputs={entities:{archive:{kind:'site',name:'Archive',summary:'Recovered agricultural records.',links:[]}},facts:{'fact-language':{entityId:'archive',kind:'fact',discovery:'narrative',text:'The archive language.'},'fact-irrigation':{entityId:'archive',kind:'fact',discovery:'resolved',text:'A demonstrated irrigation principle.'},'fact-drainage':{entityId:'archive',kind:'fact',discovery:'resolved',text:'A demonstrated drainage principle.'}},professions:{scribal:{skills:['writing'],qualifications:[],levels:[{cp:0,title:'Scribe'}]}},items:{paper:{name:'Paper',kind:'material',material:{grade:1,rarity:'common',purity:100,condition:100,origin:'Workshop',form:'sheet',properties:{},traits:[]}},manual:{name:'Irrigation manual',kind:'book'}},stocks:{archive:{paper:2}},recipes:{write:{inputs:{paper:1},outputs:{manual:1},tools:{hammer:1},failure:{scrap:1},creation:{profession:'scribal',skills:['writing'],challenge:10,properties:{},manuscript:{facts:['fact-irrigation'],requiresKnowledge:['fact-language'],subjectGrade:6,seconds:60}}}},targets:{paper:target('gather',{item:'paper',vendor:'archive',quantity:1,price:0}),write:target('craft',{recipe:'write',dc:1})}};
 if(linguistic){inputs.professions.linguistics={skills:['archive-script'],qualifications:[],levels:[{cp:0,title:'Linguist'}]};inputs.recipes.write.creation.manuscript.language={profession:'linguistics',mastery:{'archive-script':10}};}
 let o=author(s,inputs);assert.equal(o.result.status,'committed',JSON.stringify(o.result));s=o.state;
 s.actors.a.career={scribal:{cp:0,skills:['writing'],qualifications:[],reputation:0,mastery:{writing:90}}};
 s=step(s,'gather','paper');reject(s,'craft','write','manuscript-knowledge');
 // Earn the content through a real contextual investigation, not GM reveal.
 o=author(s,{targets:{study:{location:'yard',progress:0,context:{actorId:'a',description:'Interpret the irrigation evidence.',dc:1,cost:0,seconds:30,uses:1,requiresKnowledge:[],successFacts:['fact-language','fact-irrigation','fact-drainage']}}}});assert.equal(o.result.status,'committed',JSON.stringify(o.result));s=step(o.state,'attempt','study');
 if(linguistic){reject(s,'craft','write','manuscript-comprehension');s.actors.a.career.linguistics={cp:0,skills:['archive-script'],qualifications:[],reputation:0};}
 o=act(s,'craft','write');assert.equal(o.result.status,'committed',JSON.stringify(o.result));assert.equal(o.result.success,true);s=o.state;
 const book=o.result.inventory.creation.item,record=s.goods.items[book].creationRecord;
 assert.equal(record.grade,Math.max(1,Math.floor(6*record.quality/100)));assert.ok(record.grade>1);assert.equal(s.goods.stocks.a.paper,undefined);
 reject(s,'read','read-'+book,'already-read');
 // Compile newly earned content into an original physical written work.
 const design={workshop:'write',name:'Irrigation and Drainage',facts:['fact-irrigation','fact-drainage']},inspect=x=>inspectManuscriptDesign({text:JSON.stringify(s)},s.campaignId,'player','a',x);
 assert.equal(inspect(design).reason,'materials-or-tools');
 s=step(s,'gather','paper');
 assert.equal(inspect({...design,facts:['fact-irrigation']}).ready,false);
 assert.equal(inspect({...design,facts:['fact-irrigation','fact-unknown']}).ready,false);
 const plan=inspect(design);assert.equal(plan.ready,true,JSON.stringify(plan));assert.equal(plan.subjectGrade,6);
 const beforeDesign=structuredClone(s),prototype={...req(s,'craft',plan.targetId),inputs:plan.inputs};
 assert.equal(s.goods.recipes[plan.designId],undefined);
 const rejected=resolve(s,{...prototype,targetId:'write'},'player');assert.equal(rejected.result.status,'rejected');assert.equal(rejected.state,s);
 o=resolve(s,prototype,'player');assert.equal(o.result.status,'committed',JSON.stringify(o.result));assert.equal(o.result.success,true);s=o.state;
 const original=o.result.inventory.creation.item;assert.equal(s.goods.items[original].name,design.name);assert.equal(s.goods.items[original].creationRecord.design,plan.designId);
 assert.deepEqual(s.goods.recipes[plan.designId].creation.manuscript.facts,['fact-drainage','fact-irrigation']);assert.equal(s.targets.write.goods.uses,beforeDesign.targets.write.goods.uses-1);assert.equal(s.goods.stocks.a.paper,undefined);
 assert.equal(s.time,beforeDesign.time+plan.seconds);assert.deepEqual(resolve(s,prototype,'player').result,o.result);
 reject(s,'craft',plan.targetId,'manuscript-design-capability');
 assert.deepEqual(decode(JSON.stringify(s),s.campaignId),s);

 s.actors.b={...structuredClone(s.actors.a),controller:'reader',knowledge:[],location:'field'};delete s.actors.b.career;s.goods.stocks.b={};
 const request=()=>req(s,'read','read-'+book,'b');
 assert.equal(resolve(s,request(),'reader').result.reason,'manuscript-stock');
 o=author(s,{targets:{sellBook:target('sell',{item:book,vendor:'shop',quantity:1,price:3}),buyBook:target('buy',{item:book,vendor:'shop',quantity:1,price:4})}});assert.equal(o.result.status,'committed',JSON.stringify(o.result));s=step(o.state,'sell','sellBook');
 s.actors.b.location='yard';s.economy.balances.b=10;
 o=act(s,'buy','buyBook','b','reader');assert.equal(o.result.status,'committed',JSON.stringify(o.result));s=o.state;s.actors.b.location='field';
 assert.equal(resolve(s,request(),'reader').result.reason,'manuscript-comprehension');
 o=resolve(s,{requestId:'reader-language',campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,intent:'gm-reveal',inputs:{actorId:'b',facts:['fact-language']}},'gm');assert.equal(o.result.status,'committed');s=o.state;
 if(linguistic){assert.equal(resolve(s,request(),'reader').result.reason,'manuscript-comprehension');s.actors.b.career={linguistics:{cp:0,skills:['archive-script'],qualifications:[],reputation:0}};}
 const q=request(),before=s.time;assert.ok(view(s,'b','reader').portableItems.some(x=>x.intent==='read'&&x.item===book));
 o=resolve(s,q,'reader');assert.equal(o.result.status,'committed',JSON.stringify(o.result));assert.equal(o.result.success,true);assert.equal(o.state.time,before+60);assert.deepEqual(o.result.inventory.learned,['fact-irrigation']);assert.equal(o.state.goods.stocks.b[book],1);assert.deepEqual(o.state.actors.b.career,s.actors.b.career);assert.deepEqual(resolve(o.state,q,'reader').result,o.result);
 s=o.state;assert.equal(resolve(s,request(),'reader').result.reason,'already-read');assert.deepEqual(decode(JSON.stringify(s),s.campaignId),s);
 const forged=structuredClone(s);forged.goods.items[book].creationRecord.grade++;assert.throws(()=>validate(forged),/crafted item provenance/);
});

test('a demonstrated physical tool can be adapted into a functional original workshop instrument',()=>{
 let s=creationFixture(95,true);s.actors.a.attribute=100;
 const material=(name,properties)=>({name,kind:'material',material:{grade:4,rarity:'uncommon',purity:100,condition:100,origin:'Test seam',form:'refined',properties,traits:[]}});
 const o=author(s,{entities:{inventionStock:{kind:'site',name:'Workshop supply',summary:'Finite material lots.',links:[]}},items:{frame:material('Frame alloy',{hardness:100}),lensMaterial:material('Resonance crystal',{resonance:120}),instrument:{name:'Frame instrument',kind:'tool'},calibrated:{name:'Calibrated instrument',kind:'tool'}},stocks:{inventionStock:{frame:3,lensMaterial:1}},recipes:{frameDesign:{inputs:{frame:1},tools:{hammer:1},outputs:{instrument:1},failure:{scrap:1},creation:{profession:'smith',skills:['forging'],challenge:30,properties:{hardness:['frame']}}},calibratedDesign:{inputs:{frame:1},tools:{hammer:1},outputs:{calibrated:1},failure:{scrap:1},creation:{profession:'smith',skills:['forging'],challenge:30,properties:{hardness:['frame']},capabilities:{resonance:40}}}},targets:{getFrames:target('gather',{vendor:'inventionStock',item:'frame',quantity:3,price:0}),getCrystal:target('gather',{vendor:'inventionStock',item:'lensMaterial',quantity:1,price:0}),makeFrame:target('craft',{recipe:'frameDesign',dc:10}),calibrate:target('craft',{recipe:'calibratedDesign',dc:10})}});
 assert.equal(o.result.status,'committed',JSON.stringify(o.result));s=step(step(o.state,'gather','getFrames'),'gather','getCrystal');
 const autonomous=structuredClone(s);
 // The independent artisan's workshop uses an abstract slot rather than
 // an exemplar item. Its paid original design must retain the selection.
 autonomous.goods.items.frame.material.unit='piece';
 const base=autonomous.goods.recipes.frameDesign;
 base.inputs={blank:1};
 base.creation.properties={hardness:['blank']};
 base.creation.alternatives={blank:{unit:'piece',properties:{hardness:80}}};
 autonomous.actors.b={...structuredClone(autonomous.actors.a),controller:'world',agency:{personality:{ambition:90,diligence:90,caution:20,compassion:30,sociability:30},relationships:{},goals:[{id:'base',targetId:'makeFrame',intent:'craft',motive:'duty',priority:90,repeat:false,done:false},{id:'production',targetId:'calibrate',intent:'craft',motive:'duty',priority:80,repeat:false,done:false}],memory:[],consents:[],shareable:[],carePolicy:'open',routine:{interval:1,nextAt:0}}};
 // The independent artisan needs an ordinary economic account, just as
 // every other character with a career does. Transfer the opening balance
 // and supplies in the fixture; neither actor receives additional wealth.
 autonomous.economy.balances.b=autonomous.economy.balances.a;autonomous.economy.balances.a=0;
 autonomous.goods.stocks.b=autonomous.goods.stocks.a;autonomous.goods.stocks.a={};
 let independent=autonomous;
 for(let i=0;i<3;i++){independent.time=Math.max(independent.time,independent.actors.b.agency.routine.nextAt);const q=nextNpcTurn(independent,'world');assert.equal(q.actorId,'b');const o=resolve(independent,q,'world');assert.equal(o.result.status,'committed',JSON.stringify(o.result));assert.equal(o.result.success,true);if(i===0||i===1)assert.deepEqual(o.result.inventory.creation.selection,{blank:'frame'});if(i===1){assert.deepEqual(o.result.inventory.creation.components,{frame:1,lensMaterial:1});assert.ok(o.result.inventory.creation.design.startsWith('original-physical-'));assert.equal(o.result.inventory.creation.maker,'b');assert.deepEqual(resolve(o.state,q,'world').result,o.result);}if(i===2){assert.equal(o.result.npcAction.targetId,'calibrate');assert.ok(o.result.inventory.workshop.resonance.value>=40);}independent=o.state;}
 assert.equal(independent.goods.stocks.b.lensMaterial,undefined);assert.equal(independent.goods.stocks.b.frame,undefined);assert.deepEqual(decode(JSON.stringify(independent),independent.campaignId),independent);
 const design={workshop:'makeFrame',name:'Resonant measuring instrument',material:'lensMaterial',property:'resonance',quantity:1};
 const inspect=x=>inspectPhysicalDesign({text:JSON.stringify(s)},s.campaignId,'player','a',x);
 assert.equal(inspect(design).ready,false);reject(s,'craft','calibrate','workshop-capability');
 s=step(s,'craft','makeFrame');
 assert.equal(inspect({...design,property:'imaginary'}).ready,false);
 assert.equal(inspect({...design,quantity:2}).reason,'materials-or-tools');
 const plan=inspect(design);assert.equal(plan.ready,true,JSON.stringify(plan));const before=structuredClone(s),q={...req(s,'craft',plan.targetId),inputs:plan.inputs};
 const made=resolve(s,q,'player');assert.equal(made.result.status,'committed',JSON.stringify(made.result));assert.equal(made.result.success,true);s=made.state;
 const x=made.result.inventory.creation;assert.equal(x.properties.resonance,Math.floor(120*x.quality/100));assert.equal(x.properties.hardness,Math.floor(100*x.quality/100));assert.equal(s.goods.stocks.a.lensMaterial,undefined);assert.equal(s.goods.stocks.a.frame,1);assert.equal(s.targets.makeFrame.goods.uses,before.targets.makeFrame.goods.uses-1);
 assert.deepEqual(resolve(s,q,'player').result,made.result);reject(s,'craft',plan.targetId,'physical-design-capability');
 const use=act(s,'craft','calibrate');assert.equal(use.result.success,true);assert.equal(use.result.inventory.workshop.resonance.item,x.item);assert.equal(use.state.goods.stocks.a[x.item],1);
 assert.deepEqual(decode(JSON.stringify(use.state),use.state.campaignId),use.state);
});

test('constructed facilities are fixed, graded and provide actual local workshop capabilities',()=>{
 let s=creationFixture(95);s.actors.a.attribute=100;
 const material=(name,properties)=>({name,kind:'material',material:{grade:4,rarity:'uncommon',purity:100,condition:100,origin:'Local supply',form:'refined',properties,traits:[]}});
 const o=author(s,{entities:{buildingSupply:{kind:'site',name:'Construction supply',summary:'Finite materials',links:[]}},items:{stonework:material('Heat-resistant masonry',{heat:120}),building:{name:'Fixed kiln',kind:'building'},ceramic:{name:'Fired ceramic',kind:'goods'}},stocks:{buildingSupply:{stonework:5}},recipes:{buildKiln:{inputs:{stonework:2},tools:{hammer:1},outputs:{building:1},failure:{scrap:1},creation:{profession:'smith',skills:['forging'],challenge:30,properties:{heat:['stonework']},facility:{access:'private',durability:{property:'heat',divisor:1,wear:70}}}},fireCeramic:{inputs:{stonework:1},tools:{hammer:1},outputs:{ceramic:1},failure:{scrap:1},creation:{profession:'smith',skills:['forging'],challenge:30,properties:{heat:['stonework']},capabilities:{heat:60}}}},targets:{masonry:target('gather',{vendor:'buildingSupply',item:'stonework',quantity:5,price:0}),construct:target('craft',{recipe:'buildKiln',dc:10,seconds:600}),fire:target('craft',{recipe:'fireCeramic',dc:10}),remoteFire:{...target('craft',{recipe:'fireCeramic',dc:10}),location:'field'},leave:{location:'yard',progress:0,travel:{to:'field',cost:0,seconds:5}},return:{location:'field',progress:0,travel:{to:'yard',cost:0,seconds:5}}}});
 assert.equal(o.result.status,'committed',JSON.stringify(o.result));s=step(o.state,'gather','masonry');reject(s,'craft','fire','workshop-capability');
 const q=req(s,'craft','construct'),built=resolve(s,q,'player');assert.equal(built.result.status,'committed',JSON.stringify(built.result));assert.equal(built.result.success,true);assert.equal(built.state.time,s.time+600);s=built.state;
 const x=built.result.inventory.creation;assert.deepEqual(x.facility,{target:'construct',location:'yard'});assert.equal(x.grade,Math.max(1,Math.floor(4*x.quality/100)));assert.equal(s.goods.stocks.a.stonework,3);assert.equal(s.goods.stocks.a[x.item],undefined);assert.equal(built.result.inventory.items[x.item],undefined);assert.deepEqual(resolve(s,q,'player').result,built.result);
 const viewLocal=view(s,'a','player');assert.equal(viewLocal.facilities[0].item,x.item);assert.equal(viewLocal.facilities[0].gradeName,x.gradeName);assert.equal(x.gradeName,'Uncommon');assert.equal(viewLocal.facilities[0].properties.heat,x.properties.heat);
 const forged=structuredClone(s);forged.goods.stocks.a[x.item]=1;assert.throws(()=>validate(forged),/duplicate crafted item/);
 s=step(s,'move','leave');assert.equal(view(s,'a','player').facilities,undefined);reject(s,'craft','remoteFire','workshop-capability');
 s=step(s,'move','return');const fired=act(s,'craft','fire');assert.equal(fired.result.status,'committed',JSON.stringify(fired.result));assert.equal(fired.result.success,true);assert.equal(fired.result.inventory.workshop.heat.item,x.item);assert.equal(fired.state.goods.stocks.a.stonework,2);
 s=fired.state;assert.equal(fired.result.inventory.facilityWear[0].wear,70);
 assert.equal(view(s,'a','player').facilities[0].integrity.remaining,x.properties.heat-70);
 reject(s,'craft','fire','workshop-capability');
 const maintenance=author(s,{targets:{maintainKiln:target('repair',{item:x.item,dc:10,seconds:300,repair:{profession:'smith',skill:'forging',minimumMastery:10,challenge:30,material:'stonework',quantity:1,restore:70,tool:'hammer'}})}});
 assert.equal(maintenance.result.status,'committed',JSON.stringify(maintenance.result));s=maintenance.state;
 const repaired=act(s,'repair','maintainKiln');assert.equal(repaired.result.success,true);assert.equal(repaired.result.inventory.repair.restored,70);s=repaired.state;
 assert.equal(s.goods.stocks.a.stonework,1);assert.equal(s.goods.items[x.item].creationRecord.grade,x.grade);
 const again=act(s,'craft','fire');assert.equal(again.result.success,true);assert.equal(again.state.goods.stocks.a.stonework,undefined);
 assert.deepEqual(decode(JSON.stringify(again.state),again.state.campaignId),again.state);
});

test('a proven original design can be published, purchased, studied and independently reproduced at a compatible workshop',()=>{
 let s=creationFixture(95,true);s.actors.a.attribute=100;
 const mat=(name,properties)=>({name,kind:'material',material:{grade:4,rarity:'uncommon',purity:100,condition:100,origin:'Supply',form:'refined',unit:'piece',properties,traits:[]}});
 const setup=author(s,{entities:{supply:{kind:'site',name:'Materials',summary:'Finite supplies',links:[]}},facts:{'fact-script':{entityId:'supply',text:'Familiar technical script.',kind:'fact',discovery:'narrative'},'fact-method':{entityId:'supply',text:'An ordinary writing method.',kind:'fact',discovery:'narrative'}},professions:{scribe:{skills:['writing'],qualifications:[],levels:[{cp:0,title:'Scribe'}]}},items:{frame:mat('Frame',{hardness:100}),lens:mat('Lens',{resonance:120}),localCrystal:mat('Local crystal',{resonance:80}),paper:mat('Paper',{}),instrument:{name:'Instrument',kind:'tool'},book:{name:'Workshop manual',kind:'book'}},stocks:{supply:{frame:4,lens:2,localCrystal:1,paper:1}},recipes:{frameDesign:{inputs:{frame:1},outputs:{instrument:1},tools:{hammer:1},failure:{scrap:1},creation:{profession:'smith',skills:['forging'],challenge:30,properties:{hardness:['frame']}}},writing:{inputs:{paper:1},outputs:{book:1},tools:{hammer:1},failure:{scrap:1},creation:{profession:'scribe',skills:['writing'],challenge:10,properties:{},manuscript:{facts:['fact-method'],requiresKnowledge:['fact-script'],subjectGrade:2,seconds:30}}}},targets:{frames:target('gather',{vendor:'supply',item:'frame',quantity:2,price:0}),lens:target('gather',{vendor:'supply',item:'lens',quantity:1,price:0}),paper:target('gather',{vendor:'supply',item:'paper',quantity:1,price:0}),frameCraft:target('craft',{recipe:'frameDesign',dc:10}),writeManual:target('craft',{recipe:'writing',dc:1}),otherWorkshop:{...target('craft',{recipe:'frameDesign',dc:10}),location:'field'},otherFrames:{...target('gather',{vendor:'supply',item:'frame',quantity:2,price:0}),location:'field'},otherLens:{...target('gather',{vendor:'supply',item:'localCrystal',quantity:1,price:0}),location:'field'},road:{location:'yard',progress:0,travel:{to:'field',cost:0,seconds:5}}}});
 assert.equal(setup.result.status,'committed',JSON.stringify(setup.result));s=setup.state;s.actors.a.knowledge.push('fact-script','fact-method');s.actors.a.career.scribe={cp:0,skills:['writing'],qualifications:[],reputation:0,mastery:{writing:90}};
 s=step(step(step(s,'gather','frames'),'gather','lens'),'craft','frameCraft');
 const original=inspectPhysicalDesign({text:JSON.stringify(s)},s.campaignId,'player','a',{workshop:'frameCraft',name:'Resonant instrument',components:[{slot:'resonator',property:'resonance',quantity:1,requirements:{unit:'piece',form:'refined',properties:{resonance:60}}}]});
 assert.equal(original.ready,true,JSON.stringify(original));assert.deepEqual(original.inputs.materials,{resonator:'lens'});const prototype=resolve(s,{...req(s,'craft',original.targetId),inputs:original.inputs},'player');assert.equal(prototype.result.success,true,JSON.stringify(prototype.result));s=prototype.state;
 const manual='fact-'+original.designId;s=step(s,'gather','paper');
 const publication=inspectManuscriptDesign({text:JSON.stringify(s)},s.campaignId,'player','a',{workshop:'writeManual',name:'Resonant instrument instructions',facts:[manual]});
 assert.equal(publication.ready,true,JSON.stringify(publication));const written=resolve(s,{...req(s,'craft',publication.targetId),inputs:publication.inputs},'player');assert.equal(written.result.success,true,JSON.stringify(written.result));s=written.state;const book=written.result.inventory.creation.item;
 s.actors.b={...structuredClone(s.actors.a),controller:'reader',knowledge:['fact-script'],career:{},living:ordinaryHuman('Independent artisan')};s.goods.stocks.b={};s.economy.balances.b=20;
 const listed=author(s,{targets:{sellManual:target('sell',{item:book,vendor:'shop',quantity:1,price:2}),buyManual:target('buy',{item:book,vendor:'shop',quantity:1,price:3})}});assert.equal(listed.result.status,'committed',JSON.stringify(listed.result));s=step(listed.state,'sell','sellManual');
 const other=(state,intent,targetId)=>{const r=act(state,intent,targetId,'b','reader');assert.equal(r.result.status,'committed',JSON.stringify(r.result));return r.state;};
 const inspect=(state,id,materials)=>inspectWorkshop({text:JSON.stringify(state)},state.campaignId,'reader','b',id,materials);
 assert.ok(!inspect(s).options.some(x=>x.inputs?.reproduceDesign));
 s=other(s,'buy','buyManual');s=other(s,'buy','hammer');s=other(s,'read','read-'+book);
 assert.ok(s.actors.b.knowledge.includes(manual));assert.deepEqual(s.actors.b.career,{});s=other(s,'move','road');s=other(other(s,'gather','otherFrames'),'gather','otherLens');
 const option=inspect(s).options.find(x=>x.inputs?.reproduceDesign?.design===original.designId);assert.ok(option);assert.equal(option.inputs.reproduceDesign.workshop,'otherWorkshop');assert.equal(inspect(s,option.targetId).reason,'professional-capability');
 s.actors.b.career={smith:{cp:0,skills:['forging'],qualifications:[],reputation:0,mastery:{forging:80}}};
 const plan=inspect(s,option.targetId);assert.equal(plan.ready,true,JSON.stringify(plan));assert.deepEqual(plan.inputs.materials,{resonator:'localCrystal'});assert.deepEqual(inspect(s,option.targetId,{resonator:'localCrystal'}).inputs,plan.inputs);const request={...req(s,'craft',plan.targetId,'b'),inputs:plan.inputs};
 const hidden=structuredClone(s);hidden.actors.b.knowledge=hidden.actors.b.knowledge.filter(k=>k!==manual);assert.equal(resolve(hidden,request,'reader').result.reason,'design-reproduction');
 const concealed=structuredClone(s);concealed.targets.otherWorkshop.secret=true;assert.ok(!inspect(concealed).options.some(x=>x.targetId===plan.targetId));assert.equal(resolve(concealed,request,'reader').result.reason,'design-reproduction');
 const autonomous=structuredClone(s);autonomous.actors.b.controller='world';autonomous.actors.b.agency={personality:{ambition:90,diligence:90,caution:20,compassion:30,sociability:30},relationships:{},goals:[],memory:[],consents:[],shareable:[],carePolicy:'open',routine:{interval:1,nextAt:0}};
 const need=author(autonomous,{items:{calibrated:{name:'Calibrated tool',kind:'tool'}},recipes:{calibrated:{inputs:{frame:1},outputs:{calibrated:1},tools:{hammer:1},failure:{scrap:1},creation:{profession:'smith',skills:['forging'],challenge:30,properties:{hardness:['frame']},capabilities:{resonance:40}}}},targets:{calibrate:{...target('craft',{recipe:'calibrated',dc:10}),location:'field'}}});assert.equal(need.result.status,'committed',JSON.stringify(need.result));const npc=nextNpcTurn(need.state,'world');assert.equal(npc.actorId,'b');const copy=resolve(need.state,npc,'world');assert.equal(copy.result.success,true,JSON.stringify(copy.result));assert.equal(copy.result.inventory.creation.design,original.designId);assert.equal(copy.result.inventory.creation.maker,'b');validate(copy.state);
 const before=s.targets.otherWorkshop.goods.uses;const made=resolve(s,request,'reader');assert.equal(made.result.success,true,JSON.stringify(made.result));const item=made.result.inventory.creation;
 assert.equal(item.design,original.designId);assert.equal(item.maker,'b');assert.equal(item.properties.resonance,Math.floor(80*item.quality/100));assert.deepEqual(item.selection,{resonator:'localCrystal'});assert.equal(made.state.goods.stocks.b.localCrystal,undefined);assert.equal(made.state.targets.otherWorkshop.goods.uses,before-1);assert.deepEqual(resolve(made.state,request,'reader').result,made.result);
 assert.equal(resolve(made.state,req(made.state,'craft',plan.targetId,'b'),'reader').result.reason,'design-reproduction');assert.deepEqual(decode(JSON.stringify(made.state),s.campaignId),made.state);
});

test('iterative physical invention preserves the proven parent design and uses the original compatible workshop',()=>{
 let s=creationFixture(95,true);s.actors.a.attribute=100;
 // Supply finite additional components for the two new prototypes and a reproduction.
 const material=(name,properties)=>({name,kind:'material',material:{grade:4,rarity:'rare',purity:100,condition:100,origin:'Local seam',form:'crystal',properties,traits:[]}});
 const reg=author(s,{entities:{supply:{kind:'site',name:'Additional seam',summary:'Finite workshop supplies',links:[]}},items:{lens:material('Lens',{light:120}),grip:material('Grip',{flexibility:100})},stocks:{supply:{lens:3,grip:2,riftMetal:8,channel:4}},targets:{lens:target('gather',{vendor:'supply',item:'lens',quantity:1,price:0}),grip:target('gather',{vendor:'supply',item:'grip',quantity:1,price:0}),extraMetal:target('gather',{vendor:'supply',item:'riftMetal',quantity:2,price:0}),extraChannel:target('gather',{vendor:'supply',item:'channel',quantity:1,price:0})}});
 assert.equal(reg.result.status,'committed',JSON.stringify(reg.result));s=reg.state;
 const inspect=(design,state=s)=>inspectPhysicalDesign({text:JSON.stringify(state)},state.campaignId,'player','a',design);
 const first={workshop:'createSword',name:'Luminous blade',material:'lens',property:'light',quantity:1};
 assert.equal(inspect(first).ready,false);
 s=step(s,'craft','createSword');
 const gather=()=>{for(const k of ['extraMetal','extraChannel','lens'])s=step(s,'gather',k);};
 gather();
 // A disposable branch uses the same design with an alternative component.
 // Both materials are real finite lots with different measured properties.
 let flexible=structuredClone(s);
 flexible.goods.items.lens.material.unit='piece';
 flexible.goods.items.grip.material.unit='piece';
 flexible.goods.items.grip.material.properties.light=60;
 flexible=step(flexible,'gather','grip');
 const flexibleSpec={...first,interchangeable:true};
 const preview=inspectOriginalFlexible(flexible,flexibleSpec,{lens:'grip'});
 function inspectOriginalFlexible(state,design,materials){return inspectPhysicalDesign({text:JSON.stringify(state)},state.campaignId,'player','a',design,materials);}
 assert.equal(preview.ready,true,JSON.stringify(preview));
 assert.equal(inspectOriginalFlexible(flexible,flexibleSpec,{lens:'riftMetal'}).reason,'material-selection');
 const flexRequest={...req(flexible,'craft',preview.targetId),inputs:preview.inputs},flexResult=resolve(flexible,flexRequest,'player');
 assert.equal(flexResult.result.success,true,JSON.stringify(flexResult.result));validate(flexResult.state);
 const flexibleItem=flexResult.result.inventory.creation;
 assert.deepEqual(flexibleItem.selection,{lens:'grip'});
 assert.deepEqual(flexibleItem.components,{riftMetal:2,channel:1,grip:1});
 assert.equal(flexibleItem.properties.light,Math.floor(60*flexibleItem.quality/100));
 assert.equal(flexResult.state.goods.stocks.a.lens,1);
 assert.deepEqual(resolve(flexResult.state,flexRequest,'player'),flexResult);
 assert.equal(inspectOriginalFlexible(flexible,flexibleSpec).designId,preview.designId);
 // Describe two new components by their requirements rather than a named
 // material exemplar. Both slots are funded from existing appraised stock.
 const abstract={workshop:first.workshop,name:'Specification-built luminous blade',components:[
  {slot:'optical',property:'light',quantity:1,requirements:{unit:'piece',form:'crystal',properties:{light:50}}},
  {slot:'handle',property:'flexibility',quantity:1,requirements:{unit:'piece',form:'crystal',properties:{flexibility:80}}}
 ]};
 const beforeAbstract=JSON.stringify(flexible),auto=inspectOriginalFlexible(flexible,abstract);
 assert.equal(auto.ready,true,JSON.stringify(auto));assert.equal(JSON.stringify(flexible),beforeAbstract);
 assert.deepEqual(auto.inputs.materials,{handle:'grip',optical:'lens'});
 const constrained=inspectOriginalFlexible(flexible,abstract,{handle:'grip'});
 assert.equal(constrained.ready,true,JSON.stringify(constrained));assert.equal(constrained.designId,auto.designId);
 assert.deepEqual(constrained.inputs.materials,auto.inputs.materials);
 assert.equal(inspectOriginalFlexible(flexible,abstract,{optical:'grip'}).ready,false);
 assert.equal(inspectOriginalFlexible(flexible,{...abstract,components:[{...abstract.components[0],requirements:{unit:'piece',properties:{light:200}}},abstract.components[1]]}).ready,false);
 const unavailable=structuredClone(flexible);delete unavailable.goods.stocks.a.lens;
 assert.equal(inspectOriginalFlexible(unavailable,abstract).ready,false);
 const ar={...req(flexible,'craft',auto.targetId),inputs:auto.inputs},made=resolve(flexible,ar,'player');
 assert.equal(made.result.success,true,JSON.stringify(made.result));validate(made.state);
 const crafted=made.result.inventory.creation,design=made.state.goods.recipes[auto.designId];
 assert.deepEqual(crafted.selection,{optical:'lens',handle:'grip'});
 assert.deepEqual(crafted.components,{riftMetal:2,channel:1,lens:1,grip:1});
 assert.equal(crafted.properties.light,Math.floor(120*crafted.quality/100));
 assert.equal(crafted.properties.flexibility,Math.floor(100*crafted.quality/100));
 assert.deepEqual(design.creation.alternatives.optical,abstract.components[0].requirements);
 assert.equal(made.state.goods.stocks.a.hammer,1);
 assert.deepEqual(resolve(made.state,ar,'player'),made);

 // Adapt the existing structural component rather than adding a new
 // function. The proven base remains immutable, and the replacement
 // must satisfy every property that depended on the original material.
 let adapted=structuredClone(s);
 adapted.goods.items.riftMetal.material.unit='gram';
 const source=author(adapted,{entities:{localSeam:{kind:'site',name:'Local alloy seam',summary:'Finite local alloy',links:[]}},items:{localAlloy:{name:'Local structural alloy',kind:'material',material:{...structuredClone(adapted.goods.items.riftMetal.material),properties:{hardness:130,spatial:110}}}},stocks:{localSeam:{localAlloy:2}},targets:{localAlloy:target('gather',{vendor:'localSeam',item:'localAlloy',quantity:2,price:0})}});
 assert.equal(source.result.status,'committed',JSON.stringify(source.result));adapted=step(source.state,'gather','localAlloy');
 const substitution={workshop:'createSword',name:'Locally sourced blade',substitutions:[{slot:'riftMetal',requirements:{unit:'gram',form:'refined',properties:{hardness:100,spatial:100}}}]};
 const snapshotAdapt=JSON.stringify(adapted),sub=inspectOriginalFlexible(adapted,substitution,{riftMetal:'localAlloy'});
 assert.equal(sub.ready,true,JSON.stringify(sub));assert.equal(JSON.stringify(adapted),snapshotAdapt);
 assert.equal(inspectOriginalFlexible(adapted,{...substitution,substitutions:[{slot:'riftMetal',requirements:{unit:'gram',form:'refined',properties:{hardness:100}}}]}).ready,false);
 assert.equal(inspectOriginalFlexible(adapted,{...substitution,substitutions:[{slot:'riftMetal',requirements:{unit:'piece',form:'refined',properties:{hardness:100,spatial:100}}}]}).ready,false);
 const subReq={...req(adapted,'craft',sub.targetId),inputs:sub.inputs},subResult=resolve(adapted,subReq,'player');
 assert.equal(subResult.result.success,true,JSON.stringify(subResult.result));validate(subResult.state);
 const subItem=subResult.result.inventory.creation;
 assert.deepEqual(subItem.components,{localAlloy:2,channel:1});
 assert.deepEqual(subItem.selection,{riftMetal:'localAlloy'});
 assert.equal(subResult.state.goods.stocks.a.riftMetal,2);
 assert.equal(subResult.state.goods.stocks.a.localAlloy,undefined);
 assert.deepEqual(subResult.state.goods.recipes.design,adapted.goods.recipes.design);
 assert.deepEqual(resolve(subResult.state,subReq,'player'),subResult);
 // A separately branched experienced artisan exhausts the original lot
 // through ordinary production before independently adapting the design.
 let autonomous=structuredClone(adapted);
 autonomous.goods.items.localAlloy.material.properties={hardness:160,spatial:140};
 autonomous=step(autonomous,'craft','createSword');
 autonomous=step(autonomous,'gather','extraChannel');
 assert.equal(autonomous.goods.stocks.a.riftMetal,undefined);
 autonomous.actors.a.controller='world';autonomous.actors.a.agency={personality:{ambition:90,diligence:90,caution:20,compassion:30,sociability:30},relationships:{},goals:[],memory:[],consents:[],shareable:[],carePolicy:'open',routine:{interval:1,nextAt:0}};
 validate(autonomous);
 const npcBefore=JSON.stringify(autonomous),turn=nextNpcTurn(autonomous,'world');assert.equal(turn?.actorId,'a');assert.equal(JSON.stringify(autonomous),npcBefore);
 const independent=resolve(autonomous,turn,'world');assert.equal(independent.result.status,'committed',JSON.stringify(independent.result));assert.equal(independent.result.success,true);
 const item=independent.result.inventory.creation;
 assert.ok(item.design.startsWith('original-physical-'));assert.deepEqual(item.selection,{riftMetal:'localAlloy'});assert.deepEqual(item.components,{localAlloy:2,channel:1});
 assert.equal(independent.state.goods.stocks.a.localAlloy,undefined);assert.deepEqual(independent.state.goods.recipes.design,autonomous.goods.recipes.design);
 validate(independent.state);assert.deepEqual(resolve(independent.state,turn,'world'),independent);


 // Compose the two new functions in one paid prototype instead of
 // requiring a separate invention for each property.
 let composite=step(structuredClone(s),'gather','grip');
 const multi={workshop:first.workshop,name:'Flexible luminous blade',components:[{material:'lens',property:'light',quantity:1},{material:'grip',property:'flexibility',quantity:1}]};
 const snapshot=JSON.stringify(composite),multiPlan=inspect(multi,composite);
 assert.equal(multiPlan.ready,true,JSON.stringify(multiPlan));assert.equal(JSON.stringify(composite),snapshot);
 assert.equal(multiPlan.seconds,3*composite.targets.createSword.goods.seconds);
 assert.equal(inspect({...multi,components:[multi.components[0],multi.components[0]]},composite).ready,false);
 assert.equal(inspect({...multi,material:'lens',property:'light',quantity:1},composite).ready,false);
 const multiRequest={...req(composite,'craft',multiPlan.targetId),inputs:multiPlan.inputs},multiResult=resolve(composite,multiRequest,'player');
 assert.equal(multiResult.result.success,true,JSON.stringify(multiResult.result));validate(multiResult.state);
 const combined=multiResult.result.inventory.creation;
 assert.deepEqual(combined.components,{riftMetal:2,channel:1,lens:1,grip:1});
 assert.ok(combined.properties.hardness>0&&combined.properties.light>0&&combined.properties.flexibility>0);
 assert.equal(multiResult.state.goods.stocks.a.lens,undefined);assert.equal(multiResult.state.goods.stocks.a.grip,undefined);
 assert.deepEqual(resolve(multiResult.state,multiRequest,'player'),multiResult);
 const prototype=design=>{const before=structuredClone(s),p=inspect(design);assert.deepEqual(s,before);assert.equal(p.ready,true,JSON.stringify(p));const q={...req(s,'craft',p.targetId),inputs:p.inputs},r=resolve(s,q,'player');assert.equal(r.result.success,true,JSON.stringify(r.result));assert.deepEqual(resolve(r.state,q,'player'),r);s=r.state;validate(s);return {p,item:r.result.inventory.creation};};
 const a=prototype(first);
 gather();s=step(s,'gather','grip');
 const next={workshop:'createSword',parent:a.p.designId,name:'Flexible luminous blade',material:'grip',property:'flexibility',quantity:1};
 const hidden=structuredClone(s);hidden.actors.a.knowledge=hidden.actors.a.knowledge.filter(k=>k!=='fact-'+a.p.designId);assert.equal(inspect(next,hidden).ready,false);
 assert.equal(inspect({...next,property:'light',material:'lens'}).ready,false);
 const b=prototype(next);
 assert.equal(b.p.seconds,2*a.p.seconds);
 assert.ok(b.item.properties.light>0&&b.item.properties.flexibility>0&&b.item.properties.hardness>0);
 assert.deepEqual(b.item.components,{riftMetal:2,channel:1,lens:1,grip:1});
 const recipe=s.goods.recipes[b.p.designId];assert.ok(recipe.creation.knowledge.includes('fact-'+a.p.designId));assert.ok(s.world.entities[b.p.designId].links.some(x=>x.kind==='entity'&&x.id===a.p.designId));assert.equal(s.goods.recipes[a.p.designId].creation.properties.flexibility,undefined);
  assert.equal(s.world.entities[b.p.designId].links.find(x=>x.kind==='target').id,'createSword');
});


test('independent equipped defender selects its own crafted weapon without an authored reply',()=>{
 let {s,blade}=equipmentFixture();s.goods.recipes.design.creation.equipment.durability={property:'hardness',divisor:10,wear:1};s=step(s,'equip','readyBlade');delete s.targets.strike;
 Object.assign(s.actors.a.living.health,{stamina:40,maxStamina:100});s.actors.a.attribute=100;s.actors.a.controller='world';s.actors.a.agency={personality:{ambition:100,diligence:70,caution:0,compassion:10,sociability:10},relationships:{},goals:[],memory:[],consents:[],shareable:[],carePolicy:'open',routine:{interval:1,nextAt:0},combatTactics:true};
 s.targets.assault={location:'yard',progress:0,context:{actorId:'b',description:'Observed assault',dc:1,cost:0,seconds:1,uses:1,requiresKnowledge:[],successFacts:[]},combat:{kind:'strike',opponent:'a',damage:1,damageKind:'kinetic',repeatable:true}};
 const opening=act(s,'attempt','assault','b','defender');assert.equal(opening.result.status,'committed');s=opening.state;
 const request=req(s,'npc-turn','a'),reply=resolve(s,request,'world');assert.equal(reply.result.status,'committed',JSON.stringify(reply.result));assert.equal(reply.result.combat.kind,'strike');assert.equal(reply.result.combat.weapon.item,blade);assert.equal(reply.state.goods.wear[blade],1);assert.ok(reply.result.staminaDelta<0);assert.equal(reply.state.goods.stocks.a[blade],1);validate(reply.state);assert.deepEqual(resolve(reply.state,request,'world'),reply);
});


test('refinement can recover a separate measured residue without duplicating mass, pure content or primary shop supply',()=>{
 let s=processFixture();
 const template=structuredClone(s.goods.items.refined);template.name='Refining residue';template.material.form='slag';template.material.rarity='common';
 const recipe=structuredClone(s.goods.recipes.refine);recipe.creation.process.residue={item:'slag-template',maximum:100};
 const registered=author(s,{items:{'slag-template':template},recipes:{'refine-with-residue':recipe},targets:{'refine-residue':target('craft',{recipe:'refine-with-residue',dc:10})}});
 assert.equal(registered.result.status,'committed',JSON.stringify(registered.result));s=registered.state;
 const request=req(s,'craft','refine-residue'),out=resolve(s,request,'player');assert.equal(out.result.status,'committed',JSON.stringify(out.result));assert.equal(out.result.success,true);s=out.state;validate(s);
 const primary=out.result.inventory.creation.item,residue=out.result.inventory.residue.item,a=s.goods.items[primary],b=s.goods.items[residue];
 assert.equal(residue,primary+'-residue');assert.equal(b.creationRecord.residue,true);assert.equal(b.material.form,'slag');assert.equal(b.material.origin,a.material.origin);assert.equal(b.material.unit,a.material.unit);
 assert.ok(a.creationRecord.quantity+b.creationRecord.quantity<=100);assert.ok(a.creationRecord.quantity*a.material.purity+b.creationRecord.quantity*b.material.purity<=7300);
 assert.equal(s.goods.stocks.a[residue],b.creationRecord.quantity);assert.equal(s.goods.stocks.a['slag-template'],undefined);assert.equal(s.goods.stocks.a.raw,undefined);assert.deepEqual(resolve(s,request,'player').result,out.result);
 const forged=structuredClone(s);forged.goods.items[residue].material.purity++;assert.throws(()=>validate(forged),/processed material provenance/);
 const duplicate=structuredClone(s);duplicate.goods.stocks.shop[residue]=1;assert.throws(()=>validate(duplicate),/duplicate crafted item/);
 const offered=author(s,{targets:{sellResidue:target('sell',{item:residue,vendor:'shop',quantity:1,price:2}),buyPrimary:target('buy',{item:'refined',vendor:'shop',quantity:1,price:2,creationSupply:{design:'refine-with-residue',minimumQuality:1}})}});
 assert.equal(offered.result.status,'committed',JSON.stringify(offered.result));s=step(offered.state,'sell','sellResidue');assert.equal(s.goods.stocks.shop[residue],1);reject(s,'buy','buyPrimary','stock');validate(s);assert.deepEqual(decode(JSON.stringify(s),s.campaignId),s);
});

test('material markets value the actual appraised property and preserve bounded scarcity, knowledge and coin conservation',async()=>{
 const {marketPrice}=await import('./goods.mjs');let s=appraisalFixture();
 const market={stockTarget:4,minPercent:25,maxPercent:250,materialValue:{property:'spatial',reference:100}};
 const offer={item:'riftMetal',vendor:'shop',quantity:1,price:10,market};
 assert.equal(author(s,{targets:{unsealedQuote:target('sell',offer)}}).result.status,'rejected');
 const registered=author(s,{targets:{sale:target('sell',{...offer,requiresKnowledge:['fact-resonance']}),purchase:target('buy',{...offer,requiresKnowledge:['fact-resonance']})}});
 assert.equal(registered.result.status,'committed',JSON.stringify(registered.result));s=registered.state;validate(s);
 reject(s,'sell','sale','goods-knowledge');
 s=step(s,'appraise','assay');
 const p=s.targets.sale.goods,price=marketPrice(s,p);
 // Stock after delivery is one against target four: 175%, then 126%
 // intrinsic effective value, giving a bounded and rounded total price.
 assert.equal(price,22);
 assert.equal(marketPrice(s,p,'lower'),3);assert.equal(marketPrice(s,p,'upper'),25);
 const poor=structuredClone(s);poor.economy.balances.shop=price-1;reject(poor,'sell','sale','funds');
 s.economy.balances.shop=100;
 const q=req(s,'sell','sale'),r=resolve(s,q,'player');assert.equal(r.result.status,'committed',JSON.stringify(r.result));assert.equal(r.result.inventory.price,price);
 assert.equal(r.state.economy.balances.a,s.economy.balances.a+price);assert.equal(r.state.economy.balances.shop,s.economy.balances.shop-price);
 assert.equal(r.state.goods.stocks.shop.riftMetal,1);assert.equal(r.state.goods.stocks.a.riftMetal,1);
 assert.deepEqual(resolve(r.state,q,'player'),r);
 const purchase=act(r.state,'buy','purchase');assert.equal(purchase.result.status,'committed',JSON.stringify(purchase.result));assert.equal(purchase.result.inventory.price,price);
 assert.deepEqual(purchase.state.economy.balances,s.economy.balances);assert.deepEqual(purchase.state.goods.stocks,s.goods.stocks);validate(purchase.state);
 const bad=structuredClone(s);bad.targets.sale.goods.market.materialValue.reference=0;assert.throws(()=>validate(bad),/invalid market pricing/);
});
test('processed material offer values the actual lot rather than its template and agrees with gameplay inspection',async()=>{
 const {marketPrice}=await import('./goods.mjs');let s=processFixture(95,true);
 const r=act(s,'craft','refineOre');assert.equal(r.result.success,true);s=r.state;
 const item=r.result.inventory.creation.item,m=s.goods.items[item].material;
 const offer={item:'refined',vendor:'shop',quantity:10,price:20,creationSupply:{design:'refine',minimumQuality:1},market:{stockTarget:20,minPercent:25,maxPercent:250,materialValue:{property:'hardness',reference:100}}};
 const registered=author(s,{targets:{supplyValued:target('sell',{item,vendor:'shop',quantity:20,price:2}),valuedLot:target('buy',offer)}});
 assert.equal(registered.result.status,'committed',JSON.stringify(registered.result));s=registered.state;
 s=step(s,'sell','supplyValued');s.economy.balances.a=100;
 const expected=Math.ceil(20*Math.floor(m.properties.hardness*m.purity*m.condition/10000)/100);
 const p=s.targets.valuedLot.goods;assert.equal(marketPrice(s,p),expected);assert.ok(expected>20);
 const quote=inspectLocalGameplay({text:JSON.stringify(s)},s.campaignId,'player','a').options.find(x=>x.targetId==='valuedLot');
 assert.equal(quote.price,expected);assert.equal(quote.lot.item,item);
 const bought=act(s,'buy','valuedLot');assert.equal(bought.result.status,'committed',JSON.stringify(bought.result));assert.equal(bought.result.inventory.price,expected);assert.equal(bought.state.economy.balances.a,100-expected);assert.equal(bought.state.goods.stocks.shop[item],10);validate(bought.state);
});

test('measured flexible processing conserves physical mass and pure content across different stock units',()=>{
 let s=processFixture();
 const material=(name,unit,unitMass,purity,properties,form)=>({name,kind:'material',material:{grade:4,rarity:'uncommon',purity,condition:100,origin:'Measured source',form,unit,...(unitMass!==undefined?{unitMass}:{}),properties,traits:[]}});
 const items={chunk:material('Ore chunk','piece',40,80,{hardness:100},'ore'),powder:material('Metal powder','gram',1,100,{hardness:20},'powder'),bar:material('Metal ingot','ingot',25,100,{},'ingot'),tailings:material('Tailings','gram',1,100,{},'powder'),unknownMass:material('Unweighed chunk','piece',undefined,80,{hardness:100},'ore')};
 const recipe={inputs:{core:2,powder:20},outputs:{bar:4},tools:{hammer:1},failure:{scrap:1},creation:{profession:'smith',skills:['metallurgy'],challenge:30,alternatives:{core:{unit:'piece',form:'ore',properties:{hardness:10}}},process:{measured:true,purity:100,recovery:100,residue:{item:'tailings',maximum:100}}}};
 const registered=author(s,{entities:{measuredSeam:{kind:'site',name:'Measured seam',summary:'Finite measured stock',links:[]}},items,stocks:{measuredSeam:{chunk:2,powder:20,unknownMass:2}},recipes:{measuredBlend:recipe},targets:{chunks:target('gather',{item:'chunk',vendor:'measuredSeam',quantity:2,price:0}),powder:target('gather',{item:'powder',vendor:'measuredSeam',quantity:20,price:0}),unweighed:target('gather',{item:'unknownMass',vendor:'measuredSeam',quantity:2,price:0}),measuredBlend:target('craft',{recipe:'measuredBlend',dc:1})}});
 assert.equal(registered.result.status,'committed',JSON.stringify(registered.result));s=registered.state;validate(s);
 const invalid=structuredClone(s);delete invalid.goods.recipes.measuredBlend.creation.process.measured;assert.throws(()=>validate(invalid),/invalid material process/);
 for(const id of ['chunks','powder','unweighed'])s=step(s,'gather',id);
 const request=(item)=>({...req(s,'craft','measuredBlend'),inputs:{materials:{core:item}}});
 assert.equal(resolve(s,request('unknownMass'),'player').result.reason,'material-selection');
 const q=request('chunk'),r=resolve(s,q,'player');assert.equal(r.result.status,'committed',JSON.stringify(r.result));assert.equal(r.result.success,true);validate(r.state);
 const x=r.result.inventory.creation,y=r.result.inventory.residue,a=r.state.goods.items[x.item].material,b=r.state.goods.items[y.item].material;
 assert.equal(a.unit,'ingot');assert.equal(a.unitMass,25);assert.equal(b.unit,'gram');assert.equal(b.unitMass,1);
 assert.equal(a.properties.hardness,Math.floor((64*100+20*20)/84));assert.equal(a.purity,84+Math.floor(16*x.quality/100));
 assert.ok(x.quantity*25+y.quantity<=100);assert.ok(x.quantity*25*a.purity+y.quantity*b.purity<=8400);
 assert.equal(r.state.goods.stocks.a.chunk,undefined);assert.equal(r.state.goods.stocks.a.powder,undefined);assert.equal(r.state.goods.stocks.a.unknownMass,2);
 assert.deepEqual(x.components,{chunk:2,powder:20});assert.deepEqual(resolve(r.state,q,'player'),r);assert.deepEqual(decode(JSON.stringify(r.state),r.state.campaignId),r.state);
 const forged=structuredClone(r.state);forged.goods.items[x.item].material.unitMass=24;assert.throws(()=>validate(forged),/processed material provenance/);
});

test('advanced crafting rewards genuine design differences but repeated difficult training can establish mastery',()=>{
 let s=creationFixture(99);s.actors.a.attribute=100;s.actors.a.mana=100;
 s.goods.stocks.a.riftMetal=12;s.goods.stocks.a.channel=6;
 const base=structuredClone(s.goods.recipes.design);base.creation.challenge=100;
 const alternative=structuredClone(base);alternative.creation.properties.spatial=['channel'];
 const authored=author(s,{recipes:{advanced:base,alias:structuredClone(base),adapted:alternative},targets:{advanced:target('craft',{recipe:'advanced',dc:1}),alias:target('craft',{recipe:'alias',dc:1}),adapted:target('craft',{recipe:'adapted',dc:1})}});
 assert.equal(authored.result.status,'committed',JSON.stringify(authored.result));s=authored.state;
 const first=act(s,'craft','advanced');assert.equal(first.result.success,true);s=first.state;
 const alias=act(s,'craft','alias'),adapted=act(s,'craft','adapted');
 assert.equal(alias.result.success,true);assert.equal(adapted.result.success,true);
 assert.equal(alias.state.actors.a.career.smith.masteryApplications.forging.length,1);
 assert.equal(adapted.state.actors.a.career.smith.masteryApplications.forging.length,2);
 assert.ok(adapted.result.inventory.mastery.forging.experience.earned>alias.result.inventory.mastery.forging.experience.earned);
 s=alias.state;
 for(const name of ['advanced','alias','advanced','alias']){
  const r=act(s,'craft',name);assert.equal(r.result.status,'committed',JSON.stringify(r.result));assert.equal(r.result.success,true);s=r.state;validate(s);
 }
 assert.equal(s.actors.a.career.smith.mastery.forging,100);assert.equal(s.actors.a.career.smith.mastery.metallurgy,100);
 assert.equal(s.actors.a.career.smith.masteryApplications,undefined);assert.equal(s.actors.a.career.smith.masteryExperience,undefined);assert.deepEqual(decode(JSON.stringify(s),s.campaignId),s);
});

test('actual personal market exchanges reinforce learned commerce without creating skill, money, reputation or duplicate practice',()=>{
 const s=setup();s.economy.professions.commerce={skills:['accounting'],qualifications:[],levels:[{cp:0,title:'Commercial apprentice'}]};
 s.targets.hammer.goods.tradeStudy={profession:'commerce',skill:'accounting',challenge:30};
 validate(s);
 const ordinary=act(s,'buy','hammer');assert.equal(ordinary.result.success,true);assert.equal(ordinary.state.actors.a.career,undefined);assert.equal(ordinary.result.inventory.mastery,undefined);
 s.actors.a.career={commerce:{cp:0,skills:['accounting'],qualifications:[],reputation:0}};
 const request=req(s,'buy','hammer'),paid=resolve(s,request,'player');assert.equal(paid.result.success,true);assert.equal(paid.result.roll,null);
 assert.equal(paid.state.economy.balances.a,7);assert.equal(paid.state.economy.balances.shop,23);
 assert.equal(paid.state.goods.stocks.a.hammer,1);assert.equal(paid.state.actors.a.career.commerce.mastery.accounting,13);
 assert.equal(paid.state.actors.a.career.commerce.cp,0);assert.equal(paid.state.actors.a.career.commerce.reputation,0);
 assert.ok(actionWindows(paid.result).windows.some(x=>x.rows.some(y=>y.label==='accounting mastery'&&y.value===13&&y.change==='+3')));
 assert.deepEqual(resolve(paid.state,request,'player'),paid);validate(paid.state);
 const unaffordable=structuredClone(s);unaffordable.economy.balances.a=0;reject(unaffordable,'buy','hammer','funds');
 const familiar=structuredClone(s);familiar.actors.a.career.commerce.mastery={accounting:80};
 const routine=act(familiar,'buy','hammer');assert.equal(routine.state.actors.a.career.commerce.mastery.accounting,80);assert.ok(routine.state.actors.a.career.commerce.masteryExperience.accounting>0);
 const bad=structuredClone(s);bad.targets.hammer.goods.tradeStudy.skill='unknown';assert.throws(()=>validate(bad),/invalid trade study/);
 const free=structuredClone(s);free.targets.ore.goods.tradeStudy=structuredClone(s.targets.hammer.goods.tradeStudy);assert.throws(()=>validate(free),/invalid trade study/);
});


test('contextual road confrontation: established arcanist and armed Martial escort choose from owned capabilities',async(ctx)=>{
 const {resolveScheduledNpcTurn}=await import('./engine.mjs');
 const {martialProductionFoundation}=await import('./world-martial-law.mjs');
 const {meridians}=await import('./martial-mc01.mjs');
 const {mortalBody}=await import('./species.mjs');
 let {s,blade}=equipmentFixture(true);
 // Use a genuinely manufactured weapon and an ordinary sale, not a seeded
 // creation record or a free item granted during the confrontation.
 s.goods.recipes.design.creation.equipment.durability={property:'hardness',divisor:10,wear:1};
 s=step(s,'sell','sellBlade');
 const register=inputs=>{const r=author(s,inputs);assert.equal(r.result.status,'committed',JSON.stringify(r.result));s=r.state;validate(s);};
 const foundation=martialProductionFoundation(),law='foundation-martial';
 register(foundation);
 const YEAR=31536000;
 const fact=(entityId,text)=>({entityId,text,kind:'fact',discovery:'narrative'});
 const actor=(name,species,attribute,traits,x,knowledge)=>({controller:'world',location:'yard',mana:100,attribute,proficiency:4,knowledge,living:mortalBody(name,species),combatCoordinates:{location:'yard',x,y:0},agency:{personality:{...traits,sociability:45},relationships:{},goals:[],memory:[],consents:[],shareable:[],carePolicy:'trusted',combatTactics:true,routine:{interval:1,nextAt:0}}});
 const mage=actor('Maelin Voss','human',32,{ambition:67,diligence:82,caution:65,compassion:30},0,['fact-maelin','fact-orrik','fact-road']);
 const escort=actor('Orrik Stoneward','dwarf',35,{ambition:80,diligence:72,caution:35,compassion:55},2,['fact-maelin','fact-orrik','fact-road']);
 for(const a of [mage,escort])Object.assign(a.living.health,{stamina:100,maxStamina:100});
 register({actors:{mage,escort},entities:{maelin:{kind:'person',name:mage.living.name,summary:'An experienced licensed arcane practitioner',links:[{kind:'actor',id:'mage'}]},orrik:{kind:'person',name:escort.living.name,summary:'A veteran independent caravan escort',links:[{kind:'actor',id:'escort'}]},'road-bend':{kind:'site',name:'Stonecut road bend',summary:'Narrow road with a stone abutment on one side and a retreat corridor',links:[]}},
  facts:{'fact-maelin':fact('maelin','A former workshop heating specialist with two proven combat-capable heat formulas, now intent on intercepting the escort.'),'fact-orrik':fact('orrik','A veteran escort who learnt vital reinforcement in a martial hall and intends to protect his own passage.'),'fact-road':fact('road-bend','Both see the road bend, each other and the open retreat corridor; this is a hostile encounter, not a consensual exhibition.')},
  lifecycles:{mage:{ageSeconds:38*YEAR},escort:{ageSeconds:59*YEAR}},
  accounts:['mage','escort'],stocks:{mage:{},escort:{}},
  arcaneLaws:{ac:withArcaneRefinement(candidateArcaneLaw(3))},arcaneEnroll:{mage:{law:'ac',talent:{group:'arcane',disciplines:['arcane'],profile:'C'}}},
  arcaneSpells:{'road-lance':{law:'ac',name:'Road Lance',components:['flame','lance'],seconds:2,manual:'fact-maelin'},'road-thread':{law:'ac',name:'Focused Ember Thread',components:['flame','lance','focus'],seconds:2,manual:'fact-maelin'}},
  martialEnroll:{escort:{law,talent:{group:'martial',disciplines:['martial'],profile:'C'}}},
  martialTechniques:{'road-rooting':{law,name:'Road Guard Rooting',pathways:[meridians[0]],sea:false,benchmark:12,vitalCost:3,modifier:2,applications:['reinforcement'],knowledge:'fact-orrik'}},
  historicalAttainment:{mage:{fact:'fact-maelin',mana:120,coins:15,native:{arcane:{circle:1,learnedSpells:['road-lance','road-thread']}}},escort:{fact:'fact-orrik',coins:38,native:{martial:{realm:6,meridians:1,learnedTechniques:['road-rooting'],vital:45}}}},
  targets:{'buy-road-blade':target('buy',{item:blade,vendor:'shop',quantity:1,price:8}),'equip-road-blade':target('equip',{item:blade})}});
 const goal=(id,intent='attempt',priority=45,motive='survival',repeat=true)=>({id,targetId:id,intent,motive,priority,repeat,done:false});
 const buyOrEquip=id=>{s.actors.escort.agency.goals=[goal(id,id.startsWith('buy')?'buy':'equip',90,'duty',false)];for(let i=0;i<5;i++){const out=resolveScheduledNpcTurn(s,'world',{focusActor:'a'});if(out){assert.equal(out.result.status,'committed',JSON.stringify(out.result));s=out.state;validate(s);if(out.result.npcAction.targetId===id)return;}else s=step(s,'wait','wait-1');}assert.fail('escort did not acquire and ready his owned blade: '+id);};
 buyOrEquip('buy-road-blade');buyOrEquip('equip-road-blade');
 assert.equal(s.goods.stocks.escort[blade],1);assert.equal(s.goods.equipment.escort.weapon,blade);
 const targets={},goals={mage:[],escort:[]};
 const add=(id,a,combat,seconds,cost,extra={},priority=45,motive='survival')=>{
  targets[id]={location:'yard',progress:0,context:{actorId:a,description:id,dc:1,cost,seconds,uses:1,requiresKnowledge:['fact-road'],successFacts:[]},combat:{repeatable:true,...combat},...extra};
  goals[a].push(goal(id,'attempt',priority,motive));
 };
 for(const [spell,seconds] of [['road-lance',3],['road-thread',5]])add('cast-'+spell,'mage',{kind:'strike',opponent:'escort',damage:1,damageKind:'magical',scaling:'native',tempo:seconds===3?'quick':'committed'},seconds,0,{arcaneUse:{spell,application:'heat'}},46);
 add('sword-quick','escort',{kind:'strike',opponent:'mage',damage:12,damageKind:'kinetic',weapon:true,tempo:'quick',reach:2},2,0,{},48);
 add('sword-committed','escort',{kind:'strike',opponent:'mage',damage:18,damageKind:'kinetic',weapon:true,tempo:'committed',reach:2},5,0,{},45);
 add('rooting','escort',{kind:'reinforce',reinforcement:true,requires:['movement','reinforcement']},2,1,{martialUse:{law,technique:'road-rooting',application:'reinforcement'}},39);
 add('grapple-road','escort',{kind:'control',mode:'grapple',opponent:'mage',requires:['grip','movement']},5,1,{},37);
 for(const [id,who,from,to] of [['escort-close','escort',2,1],['escort-follow','escort',1,0],['mage-back','mage',0,-1],['mage-retreat','mage',-1,-2],['escort-pursue','escort',0,-1]])add(id,who,{kind:'reposition',from:{x:from,y:0},to:{x:to,y:0},requires:['movement']},1,1,{},40);
 for(const who of ['mage','escort']){
  const opponent=who==='mage'?'escort':'mage';
  add(who+'-evade',who,{kind:'guard',mode:'evade'},2,1,{},25);
  add(who+'-brace',who,{kind:'guard',mode:'brace'},2,1,{},25);
  add(who+'-unarmed',who,{kind:'strike',opponent,damage:8,damageKind:'kinetic',tempo:'quick'},2,0,{},31);
 }
 register({targets});for(const id of ['mage','escort'])s.actors[id].agency.goals=goals[id];validate(s);
 const initial=s,start=s.time,deadline=start+120,receipts=[];
 const record=(n,id)=>({hp:n.actors[id].living.health.hp,stamina:n.actors[id].living.health.stamina,mana:n.actors[id].mana,vital:n.martial?.[id]?.vital,position:n.actors[id].combatCoordinates,surrender:n.actors[id].combatSurrender,hold:n.actors[id].combatHold});
 const ended=()=>['mage','escort'].find(id=>!s.actors[id].living.health.hp||s.actors[id].combatSurrender||s.actors[id].location!=='yard');
 for(let i=0;i<200&&s.time<deadline&&!ended();i++){
  const before=s,out=resolveScheduledNpcTurn(s,'world',{focusActor:'a',completeBy:deadline});
  if(!out){s=step(s,'wait','wait-1');continue;}
  assert.equal(out.result.status,'committed',JSON.stringify(out.result));s=out.state;validate(s);
  assert.ok(s.time>before.time&&s.time<=deadline);
  receipts.push({from:before.time-start,to:s.time-start,action:out.result.npcAction,combat:out.result.combat,mana:out.result.manaDelta,stamina:out.result.staminaDelta,spell:out.result.spellUse});
 }
 assert.ok(receipts.length);assert.ok(ended()||s.time===deadline);
 assert.equal(s.goods.stocks.escort[blade],1);assert.deepEqual(s.actors.a.living,initial.actors.a.living);
 // No expected winner or chosen action sequence: retain the actual receipts,
 // including exchanges and any unexercised capabilities, for GM assessment.
 ctx.diagnostic(JSON.stringify({encounter:'stonecut-road',elapsed:s.time-start,endpoint:ended()??'time-limit',initial:Object.fromEntries(['mage','escort'].map(id=>[id,record(initial,id)])),receipts,final:Object.fromEntries(['mage','escort'].map(id=>[id,record(s,id)])),weapon:{item:blade,wear:s.goods.wear?.[blade]??0}}));
});

test('original cooperative invention can require a newly specified independently made material, with real selection, trade and provenance',()=>{
 let s=processFixture(95,true);const self=act(s,'craft','refineOre');assert.equal(self.result.success,true);s=self.state;const ownLot=self.result.inventory.creation.item;
 s.actors.b={...structuredClone(s.actors.a),controller:'refiner',living:ordinaryHuman('Independent refiner'),knowledge:[],career:{smith:{cp:0,skills:['forging','metallurgy'],qualifications:[],reputation:0,mastery:{metallurgy:95}}}};
 s.goods.stocks.b={};s.economy.balances.b=10;s.economy.balances.a=20;
 const o=author(s,{recipes:{plainFrame:{inputs:{riftMetal:1},outputs:{sword:1},tools:{hammer:1},failure:{scrap:1},creation:{profession:'smith',skills:['forging'],challenge:30,properties:{hardness:['riftMetal']}}}},targets:{plainFrame:target('craft',{recipe:'plainFrame',dc:1})}});assert.equal(o.result.status,'committed',JSON.stringify(o.result));s=step(o.state,'craft','plainFrame');
 const other=(state,intent,targetId)=>{const r=act(state,intent,targetId,'b','refiner');assert.equal(r.result.status,'committed',JSON.stringify(r.result));assert.equal(r.result.success,true);return r.state;};
 s=other(s,'gather','rawOre');s=other(s,'buy','hammer');const made=act(s,'craft','refineOre','b','refiner');assert.equal(made.result.success,true,JSON.stringify(made.result));s=made.state;const lot=made.result.inventory.creation.item;
 const trade=author(s,{targets:{sellIndependent:target('sell',{item:lot,vendor:'shop',quantity:20,price:2}),buyIndependent:target('buy',{item:lot,vendor:'shop',quantity:20,price:3})}});assert.equal(trade.result.status,'committed',JSON.stringify(trade.result));s=trade.state;
 const design={workshop:'plainFrame',name:'Cooperative spatial frame',components:[{slot:'spatial-insert',property:'spatial',quantity:10,requirements:{unit:'gram',form:'ingot',properties:{spatial:80}},contributor:{design:'refine',minimumQuality:50}}]};
 const inspect=(state,x=design,materials)=>inspectPhysicalDesign({text:JSON.stringify(state)},state.campaignId,'player','a',x,materials);
 assert.equal(inspect(s).ready,false);assert.equal(inspect(s,design,{'spatial-insert':ownLot}).reason,'creation-contributor');
 s=other(s,'sell','sellIndependent');s=step(s,'buy','buyIndependent');
 const invalid=structuredClone(design);invalid.components[0].contributor.design='plainFrame';assert.equal(inspect(s,invalid).ready,false);
 const plan=inspect(s);assert.equal(plan.ready,true,JSON.stringify(plan));assert.deepEqual(plan.inputs.materials,{'spatial-insert':lot});
 const independent=structuredClone(design);delete independent.components[0].contributor;const plain=inspect(s,independent);assert.equal(plain.ready,true,JSON.stringify(plain));assert.notEqual(plan.designId,plain.designId);
 const request={...req(s,'craft',plan.targetId),inputs:plan.inputs},built=resolve(s,request,'player');assert.equal(built.result.success,true,JSON.stringify(built.result));const x=built.result.inventory.creation;
 assert.deepEqual(x.contributors,{'spatial-insert':{item:lot,maker:'b'}});assert.equal(built.state.goods.stocks.a[lot],10);assert.equal(built.state.goods.stocks.a[ownLot],s.goods.stocks.a[ownLot]);assert.ok(x.properties.spatial>0);assert.deepEqual(resolve(built.state,request,'player').result,built.result);validate(built.state);
});

test('cooperative subassemblies preserve finished workmanship and nested maker provenance without borrowing native powers',()=>{
 let s=creationFixture(95,true);s.actors.a.attribute=100;
 const mat={name:'Core crystal',kind:'material',material:{grade:5,rarity:'rare',purity:100,condition:100,origin:'Finite supply',form:'crystal',unit:'piece',properties:{resonance:120},traits:[]}};
 const o=author(s,{entities:{coreSupply:{kind:'site',name:'Core supply',summary:'Finite crystals',links:[]}},items:{coreCrystal:mat,coreTemplate:{name:'Resonant core',kind:'component'},fakeCore:{name:'Unworked core',kind:'component'}},stocks:{coreSupply:{coreCrystal:2,fakeCore:1}},recipes:{makeCore:{inputs:{coreCrystal:1},outputs:{coreTemplate:1},tools:{hammer:1},failure:{scrap:1},creation:{profession:'smith',skills:['forging'],challenge:30,properties:{resonance:['coreCrystal']}}}},targets:{gatherCore:target('gather',{vendor:'coreSupply',item:'coreCrystal',quantity:1,price:0}),gatherFake:target('gather',{vendor:'coreSupply',item:'fakeCore',quantity:1,price:0}),makeCore:target('craft',{recipe:'makeCore',dc:1})}});assert.equal(o.result.status,'committed',JSON.stringify(o.result));s=o.state;
 s=step(s,'craft','createSword');s=step(step(s,'gather','metal'),'gather','channel');
 s=step(s,'gather','gatherCore');const self=act(s,'craft','makeCore');assert.equal(self.result.success,true);s=self.state;const ownCore=self.result.inventory.creation.item;
 s.actors.b={...structuredClone(s.actors.a),controller:'specialist',living:ordinaryHuman('Independent core maker'),knowledge:[],career:{smith:{cp:0,skills:['forging'],qualifications:[],reputation:0,mastery:{forging:95}}}};
 s.goods.stocks.b={};s.economy.balances.b=10;s.economy.balances.a=20;
 const other=(state,intent,targetId)=>{const result=act(state,intent,targetId,'b','specialist');assert.equal(result.result.status,'committed',JSON.stringify(result.result));assert.equal(result.result.success,true);return result.state;};
 s=other(s,'gather','gatherCore');s=other(s,'buy','hammer');const made=act(s,'craft','makeCore','b','specialist');assert.equal(made.result.success,true,JSON.stringify(made.result));s=made.state;const core=made.result.inventory.creation.item;
 const trade=author(s,{targets:{sellCore:target('sell',{item:core,vendor:'shop',quantity:1,price:2}),buyCore:target('buy',{item:core,vendor:'shop',quantity:1,price:3})}});assert.equal(trade.result.status,'committed',JSON.stringify(trade.result));s=step(trade.state,'gather','gatherFake');
 const design={workshop:'createSword',name:'Composite resonant blade',components:[{slot:'resonant-core',property:'resonance',quantity:1,requirements:{component:true,minimumGrade:1,properties:{resonance:60}},contributor:{design:'makeCore',minimumQuality:50}}]};
 const inspect=(state,materials)=>inspectPhysicalDesign({text:JSON.stringify(state)},state.campaignId,'player','a',design,materials);
 assert.equal(inspect(s).ready,false);assert.equal(inspect(s,{'resonant-core':ownCore}).reason,'creation-contributor');assert.equal(inspect(s,{'resonant-core':'fakeCore'}).reason,'material-selection');
 s=other(s,'sell','sellCore');s=step(s,'buy','buyCore');
 const plan=inspect(s);assert.equal(plan.ready,true,JSON.stringify(plan));assert.deepEqual(plan.inputs.materials,{'resonant-core':core});
 const q={...req(s,'craft',plan.targetId),inputs:plan.inputs},built=resolve(s,q,'player');assert.equal(built.result.success,true,JSON.stringify(built.result));const x=built.result.inventory.creation;
 assert.deepEqual(x.contributors,{'resonant-core':{item:core,maker:'b'}});assert.equal(x.properties.resonance,Math.floor(made.result.inventory.creation.properties.resonance*x.quality/100));assert.equal(built.state.goods.stocks.a[core],undefined);assert.equal(built.state.goods.stocks.a[ownCore],1);assert.equal(built.state.goods.items[core].creationRecord.maker,'b');assert.equal(x.nativeWork,undefined);
 assert.deepEqual(resolve(built.state,q,'player').result,built.result);validate(built.state);assert.deepEqual(decode(JSON.stringify(built.state),built.state.campaignId),built.state);
});

test('attained close weapon delivery pays material wear and bodily exertion without multiplying the crafted bonus',async()=>{
 const {martialProductionFoundation}=await import('./world-martial-law.mjs');
 const {historicalMC01}=await import('./martial-mc01.mjs');
 const {embodiedCapability}=await import('./native-durability.mjs');
 let {s,blade}=equipmentFixture(true);
 const foundation=martialProductionFoundation(),law='foundation-martial';
 const registration=author(s,{...foundation,martialEnroll:{a:{law,talent:{group:'martial',disciplines:['martial'],profile:'C'}}}});
 assert.equal(registration.result.status,'committed',JSON.stringify(registration.result));s=registration.state;
 s.embodiedAscension=true;
 Object.assign(s.martial.a,historicalMC01(s,'a',{realm:6,meridians:1,vital:0}));
 Object.assign(s.actors.a.living.health,{stamina:100,maxStamina:100});
 s.actors.a.attribute=100;s.actors.b.attribute=10;
 s.goods.recipes.design.creation.equipment.durability={property:'hardness',divisor:10,wear:1};
 s=step(s,'equip','readyBlade');
 s.targets.strike.combat.damage=2;s.targets.strike.combat.repeatable=true;
 const e=view(s,'a','player').equipment.weapon,force=Math.min(embodiedCapability(s,'a').force,e.capacity+1,e.integrity.remaining);
 assert.ok(force>1);validate(s);
 const q=req(s,'attempt','strike'),hit=resolve(s,q,'player');
 assert.equal(hit.result.status,'committed',JSON.stringify(hit.result));assert.equal(hit.result.success,true);
 assert.equal(hit.result.combat.weapon.bodilyForce,force);
 assert.equal(hit.result.combat.damage,Math.min(s.actors.b.living.health.hp,2*force+e.capacity));
 assert.equal(hit.result.combat.weapon.bonus,e.capacity);
 assert.equal(hit.result.combat.weapon.integrity.wear,force);
 assert.equal(hit.result.staminaDelta,-Math.ceil(5*(force+9)/10));
 assert.equal(hit.state.martial.a.vital,0);validate(hit.state);
 assert.deepEqual(resolve(hit.state,q,'player'),hit);
 const broken=structuredClone(s);broken.goods.wear={[blade]:e.integrity.maximum};reject(broken,'attempt','strike','equipment-capability');
 const exhausted=structuredClone(s);exhausted.actors.a.living.health.stamina=1;reject(exhausted,'attempt','strike','stamina');
});

test('visible native blade contact allows an independently chosen peer disarm before impact without spending weapon wear',async()=>{
 const {martialProductionFoundation}=await import('./world-martial-law.mjs');
 const {historicalMC01,meridians}=await import('./martial-mc01.mjs');
 let {s,blade}=equipmentFixture(true);
 const foundation=martialProductionFoundation(),law='foundation-martial',technique='peer-blade-art';
 const talent={group:'martial',disciplines:['martial'],profile:'C'};
 const registration=author(s,{...foundation,martialEnroll:{a:{law,talent},b:{law,talent}},martialTechniques:{...foundation.martialTechniques,[technique]:{law,name:'Peer blade art',pathways:[meridians[0]],sea:false,benchmark:12,vitalCost:3,modifier:2,applications:['cut']}}});
 assert.equal(registration.result.status,'committed',JSON.stringify(registration.result));s=registration.state;
 s.embodiedAscension=true;
 Object.assign(s.martial.a,historicalMC01(s,'a',{realm:6,meridians:1,learnedTechniques:[technique],vital:45}));
 Object.assign(s.martial.b,historicalMC01(s,'b',{realm:6,meridians:1,vital:0}));
 for(const id of ['a','b'])Object.assign(s.actors[id].living.health,{stamina:100,maxStamina:100});
 s.actors.a.attribute=30;s.actors.b.attribute=200;s.actors.b.controller='world';
 s.goods.recipes.design.creation.equipment.system='martial';
 s.goods.recipes.design.creation.equipment.durability={property:'hardness',divisor:10,wear:1};
 s=step(s,'equip','readyBlade');
 s.actors.a.combatCoordinates={location:'yard',x:0,y:0};s.actors.b.combatCoordinates={location:'yard',x:1,y:0};
 s.world.entities['known-native-blade']={kind:'person',name:'Known fighter',summary:'A recognised local opponent',links:[{kind:'actor',id:'a'}],revision:s.revision};
 s.world.facts['fact-known-native-blade']={entityId:'known-native-blade',text:'Recognised fighter',kind:'fact',discovery:'narrative',revision:s.revision};
 s.actors.b.knowledge.push('fact-known-native-blade');
 s.targets.strike.context.seconds=8;s.targets.strike.context.cost=0;
 Object.assign(s.targets.strike.combat,{scaling:'native',repeatable:true,tempo:'heavy',reach:2,damage:1});
 s.targets.strike.martialUse={law,technique,application:'cut'};
 s.targets.disarm={location:'yard',progress:0,context:{actorId:'b',description:'Disarm the attacker',cost:1,seconds:5,dc:1,uses:1,requiresKnowledge:[],successFacts:[]},combat:{kind:'control',mode:'disarm',opponent:'a',requires:['grip','movement'],repeatable:true}};
 s.actors.b.agency={personality:{ambition:80,diligence:60,caution:60,compassion:20,sociability:20},relationships:{},goals:[{id:'disarm',intent:'attempt',targetId:'disarm',motive:'survival',priority:100,repeat:true,done:false}],memory:[],consents:[],shareable:[],carePolicy:'never',routine:{interval:1,nextAt:0},combatTactics:true};
 validate(s);
 const request=req(s,'attempt','strike'),out=resolveEncounter(s,request,'player'),after=out.state;
 assert.equal(out.result.status,'committed',JSON.stringify(out.result));validate(after);
 assert.equal(out.result.combat.exchange?.reaction.disarmed,blade,JSON.stringify(out.result));
 assert.equal(out.result.combat.exchange.reaction.awareness,'visible-preparation');
 assert.equal(out.result.combat.interrupted,'equipment-capability');assert.equal(out.result.combat.damage,0);
 assert.equal(after.time,s.time+5);assert.equal(after.martial.a.vital,s.martial.a.vital-3);
 assert.equal(after.martial.b.vital,0);assert.equal(after.goods.stocks.a[blade],1);assert.equal(after.goods.equipment.a,undefined);
 assert.equal(after.goods.wear?.[blade],s.goods.wear?.[blade]);
 assert.ok(!out.result.combat.execution.expenditure.some(x=>x.resource==='equipment-integrity'));
 assert.deepEqual(resolveEncounter(after,request,'player'),{state:after,result:out.result});
 // Knowledge and ordinary visibility are still independent requirements.
 const unseen=structuredClone(s);unseen.actors.b.knowledge=[];
 const full=resolveEncounter(unseen,request,'player');assert.equal(full.result.status,'committed',JSON.stringify(full.result));validate(full.state);
 assert.equal(full.result.combat.exchange,undefined);assert.ok(full.state.goods.wear[blade]>0);assert.equal(full.state.martial.a.vital,s.martial.a.vital-3);
});

test('LC-01 held material record reveals appraised attributes only after the ordinary paid action',async()=>{
 const {inspectGameplay}=await import('./gameplay.mjs');
 const {renderGameplay}=await import('./gameplay-renderer.mjs');
 const opening=appraisalFixture(true),snapshot=JSON.stringify(opening),inspect=n=>inspectGameplay({text:JSON.stringify(n)},n.campaignId,'player','a',{records:['inventory','career']}),ore=n=>inspect(n).status.windows.find(x=>x.kind==='inventory').sections.find(x=>x.title==='Rift metal').rows;
 assert.ok(ore(opening).some(r=>r.label==='hardness'&&r.value===160));assert.ok(!ore(opening).some(r=>r.label==='spatial'||r.label==='Origin'));
 const html=renderGameplay(inspect(opening)),detail=html.split('<summary>Rift metal</summary>')[1].split('</details>')[0];assert.match(detail,/hardness/);assert.doesNotMatch(detail,/Test rift deposit|<dt>spatial<\/dt>/);assert.equal(JSON.stringify(opening),snapshot);
 const out=act(opening,'appraise','assay');assert.equal(out.result.success,true);assert.ok(ore(out.state).some(r=>r.label==='spatial'&&r.value===140));assert.ok(!ore(out.state).some(r=>r.label==='Origin'));
 const origin=act(out.state,'appraise','traceOrigin');assert.equal(origin.result.success,true);assert.ok(ore(origin.state).some(r=>r.label==='Origin'&&r.value==='Test rift deposit'));assert.deepEqual(origin.state.goods.stocks.a,opening.goods.stocks.a);
});

test('WG-03 independent NPC invention pays real workshop costs and consumes another maker’s actual component',()=>{
 let s=processFixture(95,true);
 const material=act(s,'craft','refineOre');assert.equal(material.result.success,true);s=material.state;
 const lot=material.result.inventory.creation.item;
 const b={...structuredClone(s.actors.a),controller:'world',living:ordinaryHuman('Independent artisan'),knowledge:[],agency:{personality:{ambition:80,diligence:80,caution:30,compassion:30,sociability:50},relationships:{},goals:[],memory:[],consents:[],shareable:[],carePolicy:'open',routine:{interval:10,nextAt:0}}};
 // Opening fixture stock is ordinary raw material and tools, never a
 // duplicated processed lot or a pre-completed design.
 s.actors.b=b;s.goods.stocks.b={riftMetal:2,hammer:1};s.economy.balances.b=100;s.economy.balances.a=20;
 const reg=author(s,{recipes:{frame:{inputs:{riftMetal:1},outputs:{sword:1},tools:{hammer:1},failure:{scrap:1},creation:{profession:'smith',skills:['forging'],challenge:30,properties:{hardness:['riftMetal']}}}},targets:{frame:target('craft',{recipe:'frame',dc:1}),sellLot:target('sell',{item:lot,vendor:'shop',quantity:20,price:2}),buyLot:target('buy',{item:lot,vendor:'shop',quantity:20,price:3})}});
 assert.equal(reg.result.status,'committed',JSON.stringify(reg.result));s=reg.state;
 const protoReq=req(s,'craft','frame','b');
 for(const principal of ['player','world']){const bad=resolve(s,protoReq,principal);assert.equal(bad.result.status,'rejected');assert.equal(bad.state,s);}
 const proto=resolve(s,protoReq,'gm');assert.equal(proto.result.success,true,JSON.stringify(proto.result));assert.equal(proto.result.inventory.creation.maker,'b');assert.equal(proto.state.goods.stocks.b.riftMetal,1);s=proto.state;
 const design={workshop:'frame',name:'Independent cooperative frame',components:[{slot:'insert',property:'spatial',quantity:10,requirements:{unit:'gram',form:'ingot',properties:{spatial:80}},contributor:{design:'refine',minimumQuality:50}}]};
 assert.throws(()=>inspectOriginalPhysical(s,'b','player',design),/unauthorized/);
 assert.equal(inspectOriginalPhysical(s,'b','gm',design).ready,false);
 s=step(s,'sell','sellLot');
 // The independent buyer chooses its own ordinary trade goal; the GM
 // cannot substitute a component in their stock by declaring cooperation.
 s.actors.b.agency.goals.push({id:'buy-component',targetId:'buyLot',intent:'buy',motive:'growth',priority:100,repeat:false,done:false});
 s.actors.b.agency.routine.nextAt=s.time;
 const purchase=resolve(s,nextNpcTurn(s,'world'),'world');assert.equal(purchase.result.success,true,JSON.stringify(purchase.result));assert.equal(purchase.result.npcAction.targetId,'buyLot');s=purchase.state;
 const plan=inspectOriginalPhysical(s,'b','gm',design);assert.equal(plan.ready,true,JSON.stringify(plan));assert.deepEqual(plan.inputs.materials,{insert:lot});
 const q={...req(s,'craft',plan.targetId,'b'),inputs:plan.inputs},before=structuredClone(s);
 const denied=resolve(s,q,'player');assert.equal(denied.result.status,'rejected');assert.equal(denied.state,s);
 const wrong=resolve(s,{...q,targetId:'frame'},'gm');assert.equal(wrong.result.status,'rejected');assert.equal(wrong.state,s);
 const built=resolve(s,q,'gm');assert.equal(built.result.success,true,JSON.stringify(built.result));assert.equal(built.result.npcAction.targetId,plan.targetId);
 const x=built.result.inventory.creation;assert.equal(x.maker,'b');assert.deepEqual(x.contributors,{insert:{item:lot,maker:'a'}});
 assert.equal(built.state.goods.stocks.b[lot],10);assert.equal(built.state.goods.stocks.b.riftMetal,undefined);
 assert.equal(built.state.goods.stocks.b.hammer,1);assert.deepEqual(built.state.goods.stocks.a,before.goods.stocks.a);
 assert.deepEqual(built.state.economy.balances,before.economy.balances);assert.equal(built.state.time,before.time+built.result.elapsed);
 assert.equal(built.state.targets.frame.goods.uses,before.targets.frame.goods.uses-1);
 assert.deepEqual(resolve(built.state,q,'gm'),built);validate(built.state);
});

test('DA-01 copper denominations preserve exact balances and render paid receipts without migration',()=>{
 const s=setup(true);const old=act(s,'buy','hammer');assert.equal(old.result.currencyUnit,undefined);assert.equal(old.state.economy.balances.a,7);
 s.economy.currencyUnit='copper';s.economy.balances.a=1010103;s.targets.hammer.goods.price=101;
 const q=req(s,'buy','hammer'),o=resolve(s,q,'player');assert.equal(o.result.status,'committed',JSON.stringify(o.result));assert.equal(o.result.currencyUnit,'copper');assert.equal(o.state.economy.balances.a,1010002);assert.equal(o.state.economy.balances.shop,121);
 assert.equal(moneyText(1010103,'copper'),'1 platinum · 1 gold · 1 silver · 3 copper');assert.equal(moneyText(7,undefined),7);
 assert.ok(JSON.stringify(actionWindows(o.result)).includes('−1 silver · 1 copper'));assert.deepEqual(resolve(o.state,q,'player').result,o.result);validate(o.state);
});

test('DA-02 local market pressure changes actual finite quote within remote bounds',async()=>{
 const {marketPrice}=await import('./goods.mjs');const s=setup(true),p=s.targets.hammer.goods;p.market={stockTarget:2,minPercent:50,maxPercent:200,location:'yard'};assert.equal(marketPrice(s,p),3);
 s.goods.stocks.shop.hammer=1;assert.equal(marketPrice(s,p),5);const r=act(s,'buy','hammer');assert.equal(r.result.status,'committed',JSON.stringify(r.result));assert.equal(r.state.economy.balances.a,5);assert.equal(r.state.economy.balances.shop,25);
});

 test('copper projection formats nested monetary rows without changing numeric action data',async()=>{
 const {monetaryRows}=await import('./currency.mjs');const raw=[{rows:[{label:'Coins',value:15000,unit:'coins'}],sections:[{title:'Quote',rows:[{label:'Price',value:15000,unit:'coins'},{label:'Quantity',value:2}]}]}];
 const shown=monetaryRows(raw,'copper');assert.equal(shown[0].rows[0].value,'1 gold · 50 silver');assert.equal(shown[0].sections[0].rows[0].value,'1 gold · 50 silver');assert.equal(shown[0].sections[0].rows[1].value,2);assert.equal(raw[0].sections[0].rows[0].value,15000);assert.deepEqual(monetaryRows(raw,undefined),raw);assert.deepEqual(monetaryRows(shown,'copper'),shown);
 });

 test('DA-02 seasonal market quotations use the actual local calendar and bounded ordinary trade settlement',async()=>{
 const {marketPrice}=await import('./goods.mjs');const s=setup(true),p=s.targets.hammer.goods;
 s.calendars={common:{name:'Local calendar',era:'Test Era',year:1,day:0,second:0,weekday:0,weekdays:['Firstday'],months:[{name:'Harvest',days:1,season:'autumn'},{name:'Frost',days:1,season:'winter'}]}};
 p.price=4;p.market={stockTarget:2,minPercent:50,maxPercent:150,location:'yard',seasonPercent:{autumn:75,winter:200}};validate(s);
 assert.equal(marketPrice(s,p),3);assert.equal(marketPrice(s,p,'upper'),6);assert.equal(marketPrice(s,p,'lower'),2);
 const harvest=act(s,'buy','hammer');assert.equal(harvest.result.success,true);assert.equal(harvest.state.economy.balances.a,7);assert.equal(harvest.state.economy.balances.shop,23);
 const winter=structuredClone(s);winter.time=86400;assert.equal(marketPrice(winter,winter.targets.hammer.goods),6);const purchased=act(winter,'buy','hammer');assert.equal(purchased.result.success,true);assert.equal(purchased.state.economy.balances.a,4);assert.equal(purchased.state.economy.balances.shop,26);assert.deepEqual(resolve(purchased.state,req(winter,'buy','hammer'),'player'),purchased);
 const fixed=structuredClone(winter);delete fixed.targets.hammer.goods.market;assert.equal(marketPrice(fixed,fixed.targets.hammer.goods),4);
 const invalid=structuredClone(s);invalid.targets.hammer.goods.market.seasonPercent.winter=201;assert.throws(()=>validate(invalid),/invalid market pricing/);
 });

test('Myriad Weapon Sovereign directs an actual owned weapon without adding damage, force, wear or native permission',async()=>{
 const {martialProductionFoundation}=await import('./world-martial-law.mjs'),{weaponDelivery}=await import('./crafted-equipment.mjs');
 let {s,blade}=equipmentFixture(true);s=step(s,'equip','readyBlade');
 const law='foundation-martial',f=martialProductionFoundation({progressionDifficulty:'high'}),gift='myriad-weapon-sovereign';
 // Isolated equipment-planner comparison using the actual crafted item and
 // current law definition. The historical combat/attainment trajectory is
 // covered separately; no manufactured progression is published here.
 s.martialLaws={[law]:f.martialLaws[law]};s.martial={a:{law,awake:true,architecture:{}}};
 s.inheritanceCatalog={...s.inheritanceCatalog,...f.inheritanceCatalog};s.supremeInheritances={...s.supremeInheritances,...f.supremeInheritances};
 const t=s.targets.strike,plain=weaponDelivery(s,'a',t,null,5);assert.equal(plain.reason,undefined);
 const d=s.actors.a.living.development??={potential:[],constitutions:[],ancestry:{lineages:[gift]}};d.constitutions=[{id:gift,nativeLaw:'martial-v1',origin:'inherited',lineage:gift,expression:'dormant'}];
 const enhanced=weaponDelivery(s,'a',t,null,5);assert.deepEqual(enhanced,{...plain,precision:plain.precision+6});
 const before=structuredClone(s);weaponDelivery(s,'a',t,null,5);assert.deepEqual(s,before);
 const distant={...t,combat:{...t.combat,reach:10}};assert.deepEqual(weaponDelivery(s,'a',distant,null,5),plain);
 assert.equal(weaponDelivery(s,'a',{...t,combat:{...t.combat,weapon:false}},null,5),null);
 s.actors.a.living.health.injuries=[{site:'hand',blocks:['grip']}];assert.deepEqual(weaponDelivery(s,'a',t,null,5),plain);
 s.actors.a.living.health.injuries=[];d.constitutions[0].lineage='forged';assert.deepEqual(weaponDelivery(s,'a',t,null,5),plain);
 d.constitutions[0].lineage=gift;s.goods.stocks.a[blade]=0;assert.equal(weaponDelivery(s,'a',t,null,5).reason,'equipment-capability');
});

test('a private field manuscript becomes a paid physical copy, revisable without rewriting its readers or earlier editions',()=>{
 let s=setup(true);
 const passages={
  'fact-opening':{entityId:'shop',kind:'fact',discovery:'narrative',text:'The witness measured the first crossing.'},
  'fact-idea':{entityId:'shop',kind:'belief',discovery:'narrative',text:'Attention may change the return.'},
  'fact-later':{entityId:'shop',kind:'fact',discovery:'narrative',text:'A second trial used the same distance.'},
  'fact-private':{entityId:'shop',kind:'fact',discovery:'narrative',text:'A private family observation. The final gate was closed.'},
  'fact-hidden':{entityId:'shop',kind:'fact',discovery:'resolved',text:'The unrevealed result.'}
 };
 const setupWork=author(s,{facts:passages,entities:{stall:{kind:'market',name:'Paper merchant',summary:'Selling blank books.',links:[]}},
  items:{folio:{kind:'material',name:'Paper and ink',functionalProperties:{'writing-capacity':2}}},
  stocks:{stall:{folio:5}},targets:{supply:target('gather',{item:'folio',vendor:'stall',quantity:1,price:0})}});
 assert.equal(setupWork.result.status,'committed',JSON.stringify(setupWork.result));s=setupWork.state;
 const revealed=resolve(s,{requestId:'known-notes',campaignId:s.campaignId,rulesVersion:s.rulesVersion,expectedRevision:s.revision,intent:'gm-reveal',
  inputs:{actorId:'a',facts:['fact-opening','fact-idea','fact-private','fact-later']}},'gm');
 assert.equal(revealed.result.status,'committed',JSON.stringify(revealed.result));s=revealed.state;
 const inspect=(x,who='a',principal='player')=>inspectManuscriptDesign({text:JSON.stringify(s)},s.campaignId,principal,who,x);
 const design={name:'Field Notes I',stationery:'folio',sections:[
  {kind:'observation',title:'Crossings',facts:[{source:'fact-private',excerpt:'The final gate was closed.'}]},
  {kind:'hypothesis',title:'An untested idea',facts:['fact-idea']}
 ]};
 const draft={name:design.name,sections:design.sections};
 const outline=inspect(draft);
 assert.equal(outline.ready,false);assert.equal(outline.reason,'stationery-required');
 assert.deepEqual(outline.outline,{title:design.name,sections:2,passages:2,leaves:2,seconds:600,readingSeconds:120});
 assert.deepEqual(outline.assessment.accuracy,{supported:0,open:2,refuted:0,disputed:0});
 assert.equal(inspect(design).ready,false);
 s=step(s,'gather','supply');
 const workshop=(who='a',principal='player')=>inspectWorkshop({text:JSON.stringify(s)},s.campaignId,principal,who);
 assert.deepEqual(workshop().writing,{supplies:[{item:'folio',name:'Paper and ink',quantity:1,leaves:2}],works:[]});
 const before=structuredClone(s),plan=inspect(design);
 assert.equal(plan.ready,true,JSON.stringify(plan));assert.deepEqual(s,before);
 assert.equal(plan.edition,1);assert.equal(plan.seconds,600);assert.deepEqual(plan.supplies,{folio:1});
 for(const change of [{stationery:'ore'},{grade:6},{sections:[{...design.sections[0],facts:['fact-hidden']}]},{sections:[...design.sections,design.sections[0]]},{sections:[{...design.sections[0],kind:'proof'}]}]){
  assert.equal(inspect({...design,...change}).ready,false);
 }
 for(const ref of [{source:'fact-hidden',excerpt:'The unrevealed result.'},{source:'fact-private',excerpt:'The final gate was open.'},{source:'fact-private',excerpt:' '}]){
  assert.equal(inspect({...design,sections:[{...design.sections[0],facts:[ref]}]}).ready,false);
 }
 const request={...req(s,'craft',plan.targetId),inputs:plan.inputs};
 const written=resolve(s,request,'player');assert.equal(written.result.success,true,JSON.stringify(written.result));s=written.state;
 const book=written.result.inventory.creation.item;
 const receipt=actionWindows(written.result).windows.find(x=>x.kind==='inventory-change');
 assert.ok(receipt.rows.some(row=>row.label===design.name&&row.value==='+1'));
 assert.ok(!JSON.stringify(receipt).includes('private family'));
 assert.equal(written.result.inventory.creation.work.passages,2);assert.equal(written.result.inventory.creation.grade,1);
 assert.equal(s.goods.stocks.a.folio,undefined);assert.equal(s.time,before.time+600);
 assert.deepEqual(s.actors.a.career,before.actors.a.career);assert.deepEqual(resolve(s,request,'player'),written);
 const first=inspect({item:book});assert.equal(first.sections[1].passages[0].kind,'belief');
 assert.equal(first.designId,plan.designId);assert.equal(JSON.stringify(first).includes('private family'),false);
 const quoteFact=first.sections[0].passages[0];
 assert.match(quoteFact.id,/^fact-excerpt-/);assert.equal(quoteFact.text,'“The final gate was closed.”');
 assert.equal(s.world.facts[quoteFact.id].discovery,'narrative');
 assert.equal(s.actors.a.knowledge.includes('fact-hidden'),false);
 const revised={...design,parent:plan.designId,sections:[...design.sections,{kind:'experiment',title:'Repeat',facts:['fact-later']}]};
 s=step(s,'gather','supply');assert.equal(inspect(revised).reason,'materials-or-tools');s=step(s,'gather','supply');
 assert.equal(inspect({...design,name:'Rename',parent:plan.designId}).ready,false);
 assert.equal(inspect({...revised,parent:'original-manuscript-'+'b'.repeat(32)}).ready,false);
 const quote=inspect(revised);assert.equal(quote.ready,true,JSON.stringify(quote));assert.equal(quote.edition,2);
 const second=resolve(s,{...req(s,'craft',quote.targetId),inputs:quote.inputs},'player');
 assert.equal(second.result.success,true,JSON.stringify(second.result));s=decode(JSON.stringify(second.state),s.campaignId);
 const copy=second.result.inventory.creation.item;
 assert.equal(inspect({item:copy}).parent,plan.designId);assert.equal(inspect({item:copy}).edition,2);
 assert.deepEqual(inspect({item:book}),first);assert.equal(s.goods.stocks.a.folio,undefined);
 s.actors.b={...structuredClone(s.actors.a),controller:'reader',knowledge:[]};s.goods.stocks.b={};s.economy.balances.b=7;
 const reader=x=>inspect(x,'b','reader');
 assert.equal(reader({item:book}).reason,'manuscript-unavailable');
 const shop=author(s,{targets:{sellBook:target('sell',{item:book,vendor:'shop',quantity:1,price:2}),buyBook:target('buy',{item:book,vendor:'shop',quantity:1,price:3})}});
 s=step(shop.state,'sell','sellBook');s=act(s,'buy','buyBook','b','reader').state;
 const unstudied=reader({item:book});assert.equal(unstudied.reason,'study-required');
 assert.ok(!JSON.stringify(unstudied).includes('untested'));assert.equal(inspect({item:book}).ready,false);
 const read=act(s,'read',unstudied.targetId,'b','reader');s=read.state;
 assert.equal(read.result.elapsed,plan.readingSeconds);assert.deepEqual(s.actors.b.knowledge,[quoteFact.id,'fact-idea']);
 assert.equal(JSON.stringify(worldView(s,'reader','b')).includes('private family'),false);
 assert.equal(JSON.stringify(reader({item:book})).includes('fact-private'),false);
 assert.deepEqual(reader({item:book}).sections,first.sections);assert.equal(reader({item:book}).designId,undefined);
 assert.equal(reader(revised).ready,false);assert.equal(s.goods.stocks.b[book],1);
 assert.equal(workshop('b','reader').writing,undefined);
 const catalogue=workshop().writing.works;assert.equal(catalogue.length,2);
 assert.deepEqual(catalogue.find(x=>x.designId===plan.designId).design.sections[0].facts,[quoteFact.id]);
 s=step(s,'gather','supply');
 const again=inspect(catalogue.find(x=>x.designId===plan.designId).design);
 assert.equal(again.designId,plan.designId);assert.equal(again.seconds,plan.seconds);
 const reprint=resolve(s,{...req(s,'craft',again.targetId),inputs:again.inputs},'player');
 assert.equal(reprint.result.success,true);s=reprint.state;
 assert.notEqual(reprint.result.inventory.creation.item,book);assert.equal(s.goods.stocks.b[book],1);
 assert.equal(s.goods.stocks.a.folio,undefined);assert.equal(workshop().writing.works.length,2);
 const corrupt=structuredClone(s);corrupt.goods.recipes[quote.designId].creation.manuscript.sections[1].facts=['fact-private'];
 assert.throws(()=>validate(corrupt),/manuscript/);validate(s);
});

test('a demonstrated wearable gains functional storage from the selected lining and still fits its original slot',()=>{
 let s=creationFixture(95,true);
 const lining={name:'Folding mesh',kind:'material',material:{grade:3,rarity:'uncommon',purity:100,condition:100,origin:'Workshop',form:'sheet',properties:{'storage-unit-capacity':5},traits:[]}};
 const band=structuredClone(lining);band.name='Waist band';band.material.properties={'wear-slot-waist':10};
 const registered=author(s,{
  items:{band,lining,belt:{kind:'accessory',name:'Field belt'}},
  entities:{tailor:{kind:'site',name:'Tailor',summary:'Workshop materials',links:[]}},
  stocks:{tailor:{band:2,lining:1}},
  recipes:{belt:{inputs:{band:1},outputs:{belt:1},tools:{hammer:1},failure:{},creation:{profession:'smith',skills:['forging'],challenge:20,properties:{'wear-slot-waist':['band']}}}},
  targets:{fitBelt:target('craft',{recipe:'belt',dc:2}),bands:target('gather',{vendor:'tailor',item:'band',quantity:2,price:0}),mesh:target('gather',{vendor:'tailor',item:'lining',quantity:1,price:0})}
 });
 assert.equal(registered.result.status,'committed',JSON.stringify(registered.result));
 s=step(step(registered.state,'gather','bands'),'gather','mesh');
 const method=()=>inspectWorkshop({text:JSON.stringify(s)},s.campaignId,'player','a').options.find(x=>x.targetId==='fitBelt').creation;
 const design={name:'Pocket belt',workshop:'fitBelt',material:'lining',property:'storage-unit-capacity',quantity:1};
 assert.deepEqual(method(),{kind:'accessory',method:'physical',demonstrated:false});
 assert.equal(inspectOriginalPhysical(s,'a','player',design).ready,false);
 s=step(s,'craft','fitBelt');assert.equal(method().demonstrated,true);
 const plan=inspectOriginalPhysical(s,'a','player',design);assert.equal(plan.ready,true,JSON.stringify(plan));
 const made=resolve(s,{...req(s,'craft',plan.targetId),inputs:plan.inputs},'player');
 assert.equal(made.result.success,true,JSON.stringify(made.result));s=made.state;
 const belt=made.result.inventory.creation.item;
 assert.equal(s.goods.stocks.a.lining,undefined);
 s=step(s,'equip','equip-'+belt);assert.equal(s.goods.equipment.a['wear-waist'],belt);
 const storage={container:belt,item:'channel',quantity:1};
 const stored=resolve(s,{...req(s,'store-item',storageTargetId('store-item',storage)),inputs:{storage}},'player');
 assert.equal(stored.result.success,true,JSON.stringify(stored.result));
 assert.equal(stored.state.goods.stocks[belt].channel,1);assert.equal(stored.state.goods.stocks.a.channel,undefined);
 validate(stored.state);
});

test('a workshop machine combines actual parallel components, is constrained in series, wears and accepts paid repairs',()=>{
 let s=creationFixture(95,true);
 const stock=(power)=>({name:'Conducting plate',kind:'material',material:{grade:4,rarity:'uncommon',purity:100,condition:100,
  origin:'Workshop',form:'sheet',properties:{'heat-output':power,'service-life':4},traits:[]}});
 const make=(input,output,properties,extra={})=>({inputs:{[input]:1},outputs:{[output]:1},tools:{hammer:1},failure:{},
  creation:{profession:'smith',skills:['forging'],challenge:20,properties:Object.fromEntries(properties.map(p=>[p,[input]])),...extra}});
 const part=k=>make(k,'element',['heat-output','service-life']);
 const recipes={coil:part('thin'),junction:part('thick'),frame:make('riftMetal','chassis',['hardness']),
  shape:make('channel','fitting',['spatial'],{capabilities:{'heat-output':80}})};
 const o=author(s,{entities:{supplier:{kind:'site',name:'Machine yard',summary:'Rolled metal',links:[]}},
  items:{thin:stock(60),thick:stock(100),chassis:{name:'Furnace frame',kind:'tool'},element:{name:'Heating element',kind:'component'},fitting:{name:'Fitting',kind:'component'}},
  stocks:{supplier:{thin:4,thick:2}},recipes,targets:{
   ...Object.fromEntries(Object.keys(recipes).map(recipe=>[recipe,target('craft',{recipe,dc:4})])),
   plates:target('gather',{vendor:'supplier',item:'thin',quantity:4,price:0}),blocks:target('gather',{vendor:'supplier',item:'thick',quantity:2,price:0})
  }});
 assert.equal(o.result.status,'committed',JSON.stringify(o.result));s=o.state;
 for(const task of ['plates','blocks','metal','channel'])s=step(s,'gather',task);
 s=step(s,'craft','frame');reject(s,'craft','shape','workshop-capability');
 const parts=()=>['coil','coil','junction'].map(k=>{
  const made=act(s,'craft',k);assert.equal(made.result.success,true,JSON.stringify(made.result));s=made.state;return made.result.inventory.creation.item;
 });
 const [left,right,duct]=parts();
 const design={workshop:'frame',name:'Twin furnace',mechanism:{property:'heat-output',stages:[['left','right'],['duct']]}};
 const inspect=(d=design,selection={left,right,duct})=>inspectOriginalPhysical(s,'a','player',d,selection);
 const before=structuredClone(s);
 for(const stages of [[['left','left'],['duct']], [[],['duct']], [['duct']]]){
  assert.equal(inspect({...design,mechanism:{...design.mechanism,stages}}).ready,false);
 }
 assert.equal(inspect(design,{left,right:left,duct}).ready,false);
 assert.equal(inspect({...design,mechanism:{...design.mechanism,property:'service-life'}}).ready,false);
 const plan=inspect();assert.equal(plan.ready,true,JSON.stringify(plan));assert.deepEqual(before,s);
 assert.deepEqual(plan.mechanism.stages.map(x=>[x.capacity,x.limiting]),[['120',false],['100',true]]);
 const q={...req(s,'craft',plan.targetId),inputs:plan.inputs},done=resolve(s,q,'player');
 assert.equal(done.result.success,true,JSON.stringify(done.result));s=done.state;
 const machine=done.result.inventory.creation.item;
 assert.equal(done.result.inventory.creation.properties['heat-output'],100);
 assert.deepEqual(resolve(s,q,'player'),done);
 for(const k of [left,right,duct])assert.equal(s.goods.stocks.a[k],undefined);
 const corrupt=structuredClone(s);corrupt.goods.items[machine].creationRecord.properties['heat-output']=120;
 assert.throws(()=>validate(corrupt),/provenance/);
 const shaped=act(s,'craft','shape');assert.equal(shaped.result.success,true,JSON.stringify(shaped.result));s=shaped.state;
 assert.deepEqual(shaped.result.inventory.workshop['heat-output'],{item:machine,value:100});
 assert.equal(s.goods.wear[machine],1);assert.deepEqual(resolve(s,req(done.state,'craft','shape'),'player'),shaped);
 reject(s,'craft','shape','workshop-capability');
 const repair=author(s,{targets:{fix:target('repair',{item:machine,dc:3,repair:{
  profession:'smith',skill:'forging',minimumMastery:10,challenge:20,material:'riftMetal',quantity:1,restore:1,tool:'hammer'}})}});
 assert.equal(repair.result.status,'committed',JSON.stringify(repair.result));s=step(repair.state,'repair','fix');
 assert.equal(s.goods.wear?.[machine],undefined);assert.equal(act(s,'craft','shape').result.success,true);
 const [l,r,d]=parts(),change={...design,parent:plan.designId,name:'Series version',mechanism:{property:'heat-output',stages:[['left'],['right'],['duct']]}};
 const revision=inspect(change,{left:l,right:r,duct:d});assert.equal(revision.ready,true,JSON.stringify(revision));
 assert.equal(revision.mechanism.capacity,'60');
 const rebuilt=resolve(s,{...req(s,'craft',revision.targetId),inputs:revision.inputs},'player');
 assert.equal(rebuilt.result.success,true,JSON.stringify(rebuilt.result));
 assert.equal(rebuilt.result.inventory.creation.properties['heat-output'],60);
 assert.equal(rebuilt.state.goods.items[machine].creationRecord.properties['heat-output'],100);
 validate(decode(JSON.stringify(rebuilt.state),s.campaignId));
});

test('a tested drill and resolved findings give an edition substance, teach the reader playable steps and preserve contrary evidence',()=>{
 let s=setup(true);s.actors.a.attribute=14;
 const claim='fact-prediction',drill='fact-step',support='fact-initial',counter='fact-counter';
 const method={name:'Returning step',author:'a',kind:'drill',starts:['return'],limit:1,
  moves:[{id:'return',name:'Find a foothold',skill:'balance',role:'trainee',seconds:10,win:[],loss:[]}]};
 const entry=(text,extra={})=>({entityId:'shop',text,kind:'fact',discovery:'narrative',...extra});
 const book=(design,who='a',principal='player')=>inspectManuscriptDesign({text:JSON.stringify(s)},s.campaignId,principal,who,design);
 const base=author(s,{facts:{[claim]:entry('A wider step should steady the return.',{kind:'belief'}),[drill]:entry('Place the foot and recover.',{method})},
  entities:{paperShop:{kind:'site',name:'Stationer',summary:'Local writing supplies.',links:[]}},
  items:{paper:{name:'Folio',kind:'material',functionalProperties:{'writing-capacity':8}}},stocks:{paperShop:{paper:3}},
  targets:{paper:target('gather',{item:'paper',vendor:'paperShop',quantity:1,price:0})}});
 assert.equal(base.result.status,'committed',JSON.stringify(base.result));s=base.state;
 const known=resolve(s,{campaignId:s.campaignId,rulesVersion:s.rulesVersion,expectedRevision:s.revision,intent:'gm-reveal',requestId:'show-rules',inputs:{actorId:'a',facts:[claim,drill]}},'gm');
 assert.equal(known.result.status,'committed',JSON.stringify(known.result));s=known.state;
 const stepCase=(id,skill,extra={})=>({location:'yard',progress:0,context:{actorId:id,description:'Test a return',cost:0,seconds:12,uses:1,
  requiresKnowledge:[drill],check:{skill},dc:4,successFacts:[],...extra}});
 const finding=(text,verdict)=>entry(text,{discovery:'resolved',finding:{claim,verdict}});
 const actions=author(s,{facts:{[support]:finding('A level surface supported it.','supports'),[counter]:finding('On a slope it failed.','refutes')},targets:{
  observe:stepCase('a','observation',{successFacts:[support]}),test:stepCase('a','balance',{method:{fact:drill,move:'return'}}),
  retest:stepCase('a','observation',{successFacts:[counter]})}});
 assert.equal(actions.result.status,'committed',JSON.stringify(actions.result));s=actions.state;
 const prediction={kind:'hypothesis',title:'Prediction',facts:[claim]},trial={kind:'experiment',title:'First trial',facts:[support]},
  lesson={kind:'instruction',title:'Try the footwork',facts:[drill],buildsOn:[2]};
 const outline={name:'Returning step',sections:[prediction,trial,lesson]};
 assert.equal(book(outline).ready,false);assert.equal(book(outline).outline,undefined);
 const early=book({name:'Trial',sections:[prediction,{...lesson,buildsOn:[1]}]});
 assert.equal(early.assessment.subjectGrade,1);assert.equal(early.assessment.accuracy.open,2);
 for(const id of ['observe','test']){
  const checked=act(s,'attempt',id);
  assert.equal(checked.result.success,true,JSON.stringify(checked.result));assert.ok(Number.isInteger(checked.result.roll));s=checked.state;
 }
 // A pre-check save retains the old timed discovery and completed
 // target but lacks an actor field on its historical result.
 const modern=s;
 s=structuredClone(modern);delete s.targets.observe.context.check;
 const old=Object.values(s.history).find(h=>h.result.check?.targetId==='observe');
 delete old.result.check;
 s=step(s,'gather','paper');
 const older=book({...outline,stationery:'paper'});assert.equal(older.assessment.originalContributions,2);
 const legacyCopy=resolve(s,{...req(s,'craft',older.targetId),inputs:older.inputs},'player');
 assert.equal(legacyCopy.result.success,true);
 s=decode(JSON.stringify(legacyCopy.state),s.campaignId);
 const attribution=s.goods.recipes[older.designId].creation.manuscript.review.sources;
 assert.deepEqual(attribution,{[support]:'observe'});
 const item=legacyCopy.result.inventory.creation.item;
 assert.equal(book({item}).assessment.originalContributions,2);
 assert.equal(JSON.stringify(book({item})).includes('sources'),false);
 attribution[support]='test';assert.throws(()=>validate(s),/manuscript attribution/);
 s=modern;
 const review=book(outline).assessment;
 assert.deepEqual(review,{accuracy:{supported:3,open:0,refuted:0,disputed:0},originalContributions:2,depth:2,teaching:{instructions:1,methods:1},subjectGrade:5});
 assert.equal(book({...outline,sections:[{...prediction,buildsOn:[1]}]}).outline,undefined);
 assert.equal(book({...outline,assessment:review}).outline,undefined);
 s=step(s,'gather','paper');
 const plan=book({...outline,stationery:'paper'});assert.equal(plan.ready,true,JSON.stringify(plan));assert.deepEqual(plan.assessment,review);
 const written=resolve(s,{...req(s,'craft',plan.targetId),inputs:plan.inputs},'player');
 assert.equal(written.result.success,true,JSON.stringify(written.result));s=written.state;
 const work=written.result.inventory.creation;assert.ok(work.grade>1&&work.grade<=5);
 assert.equal(work.gradeName,'Common');assert.equal(work.provisional,true);
 assert.ok(work.qualityGrade>=1&&work.qualityGrade<=5);
 assert.ok(!JSON.stringify(actionWindows(written.result)).includes('Evidence score'));
 assert.ok(JSON.stringify(actionWindows(written.result)).includes('3 supported'));
 const repeated=act(s,'attempt','retest');assert.equal(repeated.result.success,true,JSON.stringify(repeated.result));s=repeated.state;
 const review2=book({...outline,sections:[...outline.sections,{kind:'experiment',title:'Sloping ground',facts:[counter]}]}).assessment;
 assert.equal(review2.accuracy.disputed,1);assert.equal(review2.subjectGrade,2);
 assert.deepEqual(book({item:work.item}).assessment,review);
 const corrupt=structuredClone(s);corrupt.goods.recipes[plan.designId].creation.manuscript.subjectGrade=8;
 assert.throws(()=>validate(corrupt),/crafted item provenance/);
 corrupt.goods.items[work.item].creationRecord.grade=Math.floor(8*work.quality/100);
 assert.throws(()=>validate(corrupt),/subject grade/);
 s.actors.b={...structuredClone(s.actors.a),controller:'reader',knowledge:[]};s.goods.stocks.b={};s.economy.balances.b=7;
 const shop=author(s,{targets:{sellWork:target('sell',{item:work.item,vendor:'shop',quantity:1,price:2}),buyWork:target('buy',{item:work.item,vendor:'shop',quantity:1,price:3}),
  practise:stepCase('b','balance',{method:{fact:drill,move:'return'}})}});
 assert.equal(shop.result.status,'committed',JSON.stringify(shop.result));
 s=step(shop.state,'sell','sellWork');s=act(s,'buy','buyWork','b','reader').state;
 const reader=d=>book(d,'b','reader');
 assert.equal(reader({method:drill}).ready,false);assert.equal(reader({item:work.item}).assessment,undefined);
 assert.equal(act(s,'attempt','practise','b','reader').result.status,'rejected');
 s=act(s,'read','read-'+work.item,'b','reader').state;
 assert.equal(reader({method:drill}).choices[0].move,'return');
 assert.deepEqual(reader({item:work.item}).assessment,review);
 assert.equal(reader({method:drill}).practice.attempts,0);
 const performed=act(s,'attempt','practise','b','reader');
 assert.equal(performed.result.status,'committed',JSON.stringify(performed.result));
 assert.equal(performed.result.check.parts.insight,undefined);s=decode(JSON.stringify(performed.state),s.campaignId);
 assert.equal(reader({method:drill}).practice.attempts,1);
 assert.equal(reader(outline).assessment.originalContributions,0);assert.ok(!s.actors.b.knowledge.includes(counter));
});

test('a writer can originate an executable drill in ordinary notes without a catalogue, a gifted lesson or an invented modifier',()=>{
 let s=setup(true);
 const reg=author(s,{entities:{stationer:{kind:'shop',name:'Stationer',summary:'Paper and ink',links:[]}},
  items:{folio:{kind:'material',name:'Writing supplies',functionalProperties:{'writing-capacity':8}}},
  stocks:{stationer:{folio:3}},targets:{paper:target('gather',{item:'folio',vendor:'stationer',quantity:1,price:0})}});
 s=step(reg.state,'gather','paper');
 const inspect=design=>inspectManuscriptDesign({text:JSON.stringify(s)},s.campaignId,'player','a',design);
 const method={name:'Brace and recover',kind:'drill',limit:2,starts:['brace'],moves:[
  {name:'Brace',id:'brace',role:'pupil',skill:'balance',seconds:15,win:['recover'],loss:[]},
  {name:'Recover',id:'recover',role:'pupil',skill:'footwork',seconds:12,win:[],loss:[]}
 ]};
 const design=rules=>({name:'Yard lessons',stationery:'folio',sections:[{kind:'instruction',title:'Recovering balance',facts:[{method:rules}]}]});
 const before=structuredClone(s);
 for(const altered of [{author:'b'},{modifier:4},{starts:['missing']},{limit:1},{moves:[{...method.moves[0],dc:1},method.moves[1]]}]){
  assert.equal(inspect(design({...method,...altered})).ready,false);
 }
 const plan=inspect(design(method));
 assert.equal(plan.ready,true,JSON.stringify(plan));assert.deepEqual(s,before);assert.equal(plan.subjectGrade,1);
 const written=resolve(s,{...req(s,'craft',plan.targetId),inputs:plan.inputs},'player');
 assert.equal(written.result.success,true,JSON.stringify(written.result));s=written.state;
 const passage=inspect({item:written.result.inventory.creation.item}).sections[0].passages[0];
 assert.equal(passage.method.author,'a');assert.equal(inspect({method:passage.id}).choices[0].move,'brace');
 assert.equal(inspect({method:passage.id}).practice.attempts,0);
 // A transferable teaching method and the physical edition can differ.
 const item=written.result.inventory.creation.item;
 const original=inspect({item});
 assert.equal(plan.grading.pending,true);
 assert.equal(inspect({...design(method),qualityGrade:5,effectRank:'Supreme'}).ready,false);
 s=assess(s,'fact-drill-review',{work:passage.id,qualityGrade:2,effectRank:'Legendary'});
 s=assess(s,'fact-book-review',{design:plan.designId,qualityGrade:5,effectRank:'Rare'});
 s=disclose(s,'fact-drill-review','fact-book-review');
 assert.equal(inspect({method:passage.id}).gradeName,'Legendary');
 assert.equal(inspect({method:passage.id}).qualityGrade,2);
 assert.equal(inspect({item}).qualityGrade,original.qualityGrade);
 assert.equal(inspect({item}).gradeName,'Rare');
 assert.deepEqual(inspect({item}).assessment,original.assessment);
 assert.equal(inspect({method:passage.id}).practice.attempts,0);
 s=step(s,'gather','paper');
 assert.equal(inspect(design(method)).designId,plan.designId);
 assert.equal(inspect(design(method)).grading.gradeName,'Rare');
 assert.equal(inspect(design(method)).grading.qualityGrade,5);
 assert.equal(inspect(design({...method,name:'New name'})).ready,false);
 assert.equal(inspect(design({...method,parent:passage.id,limit:3})).ready,false);
 const revision=inspect(design({...method,parent:passage.id,limit:3,moves:[method.moves[0],{...method.moves[1],loss:['brace']}]}));
 assert.equal(revision.ready,true,JSON.stringify(revision));
 const altered=resolve(s,{...req(s,'craft',revision.targetId),inputs:revision.inputs},'player');
 assert.equal(altered.result.success,true);s=decode(JSON.stringify(altered.state),s.campaignId);
 assert.equal(inspect({item:altered.result.inventory.creation.item}).provisional,true);
 assert.equal(inspect({item:altered.result.inventory.creation.item}).sections[0].passages[0].method.parent,passage.id);
 assert.equal(inspect({item:written.result.inventory.creation.item}).sections[0].passages[0].method.limit,2);
});

test('breaking a physical manifestation anchor resets the art once, even after repairing the tower',async t=>{
 const {inspectNativeManifestation,inspectLocalActions}=await import('./engine.mjs');
 let {s}=equipmentFixture(true);
 s.actors.a.attribute=220;
 s=studyEquipmentFlame(s);
 const tower='Glassfire Tower',name='The Library of Cinders',fact='fact-glassfire';
 const register=inputs=>{
  const out=author(s,inputs);
  assert.equal(out.result.status,'committed',JSON.stringify(out.result));
  s=out.state;
 };
 const page=(description,actorId='a')=>({actorId,description,cost:0,seconds:2,dc:1,uses:1,
  requiresKnowledge:[fact],successFacts:[]});
 const heat=()=>({location:'yard',progress:0,context:page('Heat the first page'),arcaneUse:{spell:'flame',application:'heat'}});
 const design={profession:'smith',skills:['forging'],challenge:30};
 register({
  facts:{[fact]:{entityId:'deposit',kind:'fact',discovery:'narrative',text:'The writing appears over a hot flame.'}},
  items:{tower:{name:tower,kind:'building'},tablet:{name:'Fired tablet',kind:'goods'}},
  recipes:{
   buildTower:{inputs:{riftMetal:1},tools:{hammer:1},outputs:{tower:1},failure:{scrap:1},
    creation:{...design,properties:{hardness:['riftMetal']},facility:{access:'public',durability:{property:'hardness',divisor:1000,wear:1}}}},
   fireTablet:{inputs:{channel:1},tools:{hammer:1},outputs:{tablet:1},failure:{scrap:1},
    creation:{...design,properties:{spatial:['channel']},capabilities:{hardness:1}}}
  },
  targets:{construct:target('craft',{recipe:'buildTower',dc:10,seconds:600}),fire:target('craft',{recipe:'fireTablet',dc:10}),
   igniteArchive:heat(),rekindleArchive:heat()}
 });
 for(const actorId of ['a','b']){
  const reveal=resolve(s,{requestId:'teach-'+actorId,campaignId:s.campaignId,expectedRevision:s.revision,
   rulesVersion:s.rulesVersion,intent:'gm-reveal',inputs:{actorId,facts:[fact]}},'gm');
  assert.equal(reveal.result.status,'committed',JSON.stringify(reveal.result));s=reveal.state;
 }
 s=step(step(s,'gather','metal'),'gather','channel');
 const built=act(s,'craft','construct');
 assert.ok(built.result.success,JSON.stringify(built.result));s=built.state;
 const item=built.result.inventory.creation.item;
 assert.equal(view(s,'a','player').facilities.find(x=>x.item===item).integrity.remaining,1);
 const invoke=expression=>{
  const p=inspectNativeManifestation(s,'a','player','arcane',expression);
  assert.ok(p.ready,JSON.stringify(p));
  const out=resolve(s,{...req(s,p.intent,p.targetId),inputs:p.inputs},'player');
  assert.ok(out.result.success,JSON.stringify(out.result));s=out.state;
  return out.result.personalExpression.id;
 };
 const seed={id:'echo',name:'Reveal a line of fire',invoke:'igniteArchive'};
 const foundation=invoke({name,principle:'Each flame reveals a line of the lost library.',responses:[seed]});
 const art=()=>view(s,'a','player').personalArts.find(x=>x.foundation.id===foundation);
 const from=art().foundation;
 const working=(text,terms={},actor='a')=>({location:'yard',progress:0,
  context:{...page(text,actor),manifestation:{foundation,proven:['echo'],...terms}}});
 const choice=(actor,terms)=>({location:'yard',progress:0,context:{...page('Share the reading room',actor),manifestationLink:terms}});
 register({targets:{
  studyText:working('Learn the script',{growth:{master:'echo'}}),
  expand:working('Open the upper floor',{growth:{stage:'mature'}}),
  copy:working('Copy the inscription'),read:working('Read an inscription'),
  brighten:working('Light the reading room',{sustain:{slot:'lamp',forms:[{id:'fire',name:'Blue flame'}],uses:3}}),
  lend:choice('a',{kind:'share',to:'b',foundation,proven:['echo']}),enter:choice('b',{kind:'accept',offer:'lend'}),
  guest:working('Consult a volume',{grant:'lend'},'b'),
  mendTower:target('repair',{item,dc:10,seconds:300,repair:{profession:'smith',skill:'forging',minimumMastery:10,
   challenge:30,material:'riftMetal',quantity:1,restore:1,tool:'hammer'}})
 }});
 const use=(k,actor='a')=>{
  const out=act(s,'attempt',k,actor,actor==='a'?'player':'defender');
  assert.ok(out.result.success,k+' '+JSON.stringify(out.result));s=out.state;
  return out.result;
 };
 const guestReady=()=>inspectLocalActions(s,'b','defender').options.some(x=>x.targetId==='guest');
 use('studyText');use('expand');
 invoke({from,develop:{id:'duplicate',name:'Copy the burning page',invoke:'copy'}});
 use('brighten');use('lend');use('enter','b');
 assert.ok(guestReady());
 assert.deepEqual(art().demonstrations,{echo:1,duplicate:1});
 assert.deepEqual(art().mastered,['echo']);assert.equal(art().maturity,'mature');
 assert.equal(art().activeForms[0].remaining,3);
 const bind=()=>working('Raise the library inside the tower',{anchor:{item,backlash:5}});
 const illuminated=working('Read by the light of the tower',{supplyMana:true});
 illuminated.context.cost=500;
 const wrongSite={...bind(),location:'field'};
 const unbuilt=working('Bind the building design',{anchor:{item:'tower'}});
 for(const invalid of [wrongSite,unbuilt]){
  const denied=author(s,{targets:{invalid}});
  assert.equal(denied.result.status,'rejected');assert.strictEqual(denied.state,s);
 }
 register({targets:{bindTower:bind(),bindAgain:bind(),illuminated,remote:{...structuredClone(illuminated),location:'field'},
  leaveTower:{location:'yard',progress:0,travel:{to:'field',seconds:5,cost:0}},
  returnTower:{location:'field',progress:0,travel:{to:'yard',seconds:5,cost:0}}}});
 assert.deepEqual(use('bindTower').manifestationForm.anchored,{name:tower,backlash:5});
 assert.deepEqual(art().anchor,{item,name:tower,location:'yard',backlash:5});
 await t.test('the archive closes on fracture while learned facts and independent copies survive',()=>{
  checkGlassfireArchive(s,{working,choice,foundation,fact,inspectLocalActions});
 });
 const duplicate=act(s,'attempt','bindAgain');
 assert.equal(duplicate.result.status,'rejected');assert.strictEqual(duplicate.state,s);
 const light=use('illuminated');
 assert.equal(light.manaDelta,0);assert.equal(light.manifestationAccess.suppliedMana,500);
 s=step(s,'move','leaveTower');
 reject(s,'attempt','remote','manifestation-access');
 // The owner is away. An authorised visitor uses the last of the
 // public workshop's strength without learning the owner's private loss.
 const visitor=structuredClone(s);
 visitor.actors.b.career=structuredClone(visitor.actors.a.career);
 visitor.actors.b.attribute=100;visitor.goods.stocks.b={hammer:1,channel:1};
 const outside=act(visitor,'craft','fire','b','defender');
 assert.ok(outside.result.inventory?.facilityWear[0].broken,JSON.stringify(outside.result));
 assert.equal(outside.result.manifestationFractures,undefined);
 assert.equal(view(outside.state,'a','player').personalArts.find(x=>x.name===name).resets,1);
 assert.equal(outside.state.actors.a.living.health.hp,s.actors.a.living.health.hp-5);
 assert.equal(outside.state.actors.b.living.health.hp,s.actors.b.living.health.hp);
 validate(outside.state);
 s=step(s,'move','returnTower');
 const hp=s.actors.a.living.health.hp,q=req(s,'craft','fire'),fired=resolve(s,q,'player');
 assert.ok(fired.result.success,JSON.stringify(fired.result));
 assert.equal(fired.result.inventory.workshop.hardness.item,item);
 assert.equal(fired.result.inventory.facilityWear[0].broken,true);
 assert.deepEqual(fired.result.manifestationFractures,[{name,anchor:tower,damage:5,hpDelta:-5,hp:hp-5,incapacitated:false}]);
 s=decode(JSON.stringify(fired.state),s.campaignId);
 assert.equal(s.actors.a.living.health.hp,hp-5);
 const replay=resolve(s,q,'player');assert.strictEqual(replay.state,s);assert.deepEqual(replay.result,fired.result);
 const missing=structuredClone(s);delete missing.history[q.requestId].manifestationFractures;
 assert.throws(()=>validate(missing),/anchor destruction/);
 const forged=structuredClone(s);forged.history[q.requestId].manifestationFractures[0].damage++;
 assert.throws(()=>validate(forged),/anchor backlash/);
 const checkReset=()=>{
  const x=art();
  assert.equal(x.anchor,undefined);assert.equal(x.resets,1);assert.deepEqual(x.demonstrations,{});
  assert.equal(x.maturity,undefined);assert.deepEqual(x.mastered??[],[]);assert.deepEqual(x.activeForms??[],[]);
  assert.deepEqual(x.responses,[seed]);assert.equal(guestReady(),false);
  reject(s,'attempt','read','manifestation-access');
 };
 checkReset();
 const repaired=act(s,'repair','mendTower');
 assert.equal(repaired.result.inventory.repair.restored,1);s=repaired.state;
 assert.equal(s.actors.a.living.health.hp,hp-5);checkReset();
 assert.equal(invoke({from,response:'echo',targetId:'rekindleArchive'}),foundation);
 assert.deepEqual(art().demonstrations,{echo:1});assert.equal(guestReady(),false);
 const closed=act(s,'attempt','guest','b','defender');
 assert.equal(closed.result.status,'rejected');assert.strictEqual(closed.state,s);
 use('read');use('bindAgain');
 assert.equal(art().anchor.item,item);assert.equal(art().resets,1);
 validate(s);
});

function checkGlassfireArchive(s,{working,choice,foundation,fact,inspectLocalActions}){
 const register=inputs=>{
  const out=author(s,inputs);
  assert.equal(out.result.status,'committed',JSON.stringify(out.result));s=out.state;
 };
 const secret='fact-hidden-quench',script='fact-quench-script',title='Winter tempering';
 const passage='The second quench preserves the blue flame.';
 const discovery=text=>({entityId:'deposit',kind:'fact',discovery:'resolved',text});
 const learn=(actorId,successFacts)=>({location:'yard',progress:0,context:{actorId,description:'Decipher the inscription',
  seconds:30,cost:0,dc:1,uses:1,requiresKnowledge:[fact],successFacts}});
 register({
  facts:{[secret]:discovery(passage),[script]:discovery('The old forge alphabet.')},
  entities:{stationer:{kind:'site',name:'Writing desk',summary:'Blank leaves.',links:[]}},
  items:{paper:{name:'Paper and ink',kind:'material',functionalProperties:{'writing-capacity':1}},codex:{name:title,kind:'book'}},
  stocks:{stationer:{paper:2}},
  recipes:{etch:{inputs:{riftMetal:1},tools:{hammer:1},outputs:{codex:1},failure:{scrap:1},
   creation:{profession:'smith',skills:['forging'],challenge:20,properties:{},
    manuscript:{facts:[secret],requiresKnowledge:[script],subjectGrade:5,seconds:90}}}},
  targets:{decipher:learn('a',[script,secret]),alphabet:learn('b',[script]),engrave:target('craft',{recipe:'etch',dc:1}),
   getPaper:target('gather',{vendor:'stationer',item:'paper',quantity:2,price:0})}
 });
 s=step(s,'attempt','decipher');
 const written=act(s,'craft','engrave');
 assert.ok(written.result.success,JSON.stringify(written.result));s=written.state;
 const item=written.result.inventory.creation.item,grant='admitReader';
 const task=(kind,seconds,dc=1,actor='b')=>{
  const archive={kind,item,...(kind==='copy'?{stationery:'paper'}:{})};
  const action=working('Work at the reading desk',{archive,...(actor==='b'?{grant}:{})},actor);
  Object.assign(action.context,{seconds,dc});return action;
 };
 const modifier=Math.floor((s.actors.b.attribute-10)/2)+s.actors.b.proficiency;
 register({targets:{
  endVisit:choice('a',{kind:'withdraw',offer:'lend'}),
  [grant]:choice('a',{kind:'share',to:'b',foundation,proven:['echo'],archive:['study','copy']}),
  enterArchive:choice('b',{kind:'accept',offer:grant}),closeArchive:choice('a',{kind:'withdraw',offer:grant}),
  shelve:task('contribute',5,1,'a'),studyBook:task('study',90),skim:task('study',89),
  copyBook:task('copy',300),smudge:task('copy',300,modifier+20),rush:task('copy',299),
  takeBook:task('take',15),stealBook:task('steal',15,modifier+2),caught:task('steal',15,modifier+20)
 }});
 for(const invalid of [{...task('study',90),location:'field'},working('Borrow a spell',{grant},'b')])
  assert.equal(author(s,{targets:{invalid}}).result.status,'rejected');
 const art=n=>view(n,'a','player').personalArts.find(x=>x.foundation.id===foundation);
 const guest=(n,k,intent='attempt')=>act(n,intent,k,'b','defender');
 const blocked=(n,...keys)=>{
  for(const k of keys){
   const out=guest(n,k);assert.equal(out.result.status,'rejected',k);assert.strictEqual(out.state,n);
  }
 };
 const visit=(n,k,success=true)=>{
  const q=req(n,'attempt',k,'b'),out=resolve(n,q,'defender');
  assert.equal(out.result.success,success,k+' '+JSON.stringify(out.result));
  const saved=decode(JSON.stringify(out.state),n.campaignId);
  const replay=resolve(saved,q,'defender');assert.strictEqual(replay.state,saved);assert.deepEqual(replay.result,out.result);
  return {state:saved,result:out.result};
 };
 s=step(step(s,'attempt','endVisit'),'attempt','shelve');
 assert.deepEqual(art(s).archive,[{title,passages:1}]);assert.equal(s.goods.stocks.a[item],undefined);
 s=step(s,'attempt',grant);blocked(s,'stealBook','studyBook');
 s=visit(s,'enterArchive').state;
 blocked(s,'studyBook');
 s=guest(s,'getPaper','gather').state;
 assert.equal(s.goods.stocks.b.paper,2);
 // A visitor can transcribe unfamiliar signs without learning the script.
 const failed=visit(s,'smudge',false);
 assert.equal(failed.state.time,s.time+300);assert.equal(failed.state.goods.stocks.b.paper,1);
 assert.equal(failed.state.goods.items['transcript-'+failed.result.revision],undefined);
 const copied=visit(failed.state,'copyBook'),copy='transcript-'+copied.result.revision;
 assert.deepEqual(copied.result.manifestationForm.archive,{kind:'copy',title,passages:1,bundles:1,copy});
 assert.equal(copied.state.goods.stocks.b.paper,undefined);assert.equal(copied.state.goods.stocks.b[copy],1);
 assert.equal(guest(copied.state,'read-'+copy,'read').result.reason,'manuscript-comprehension');
 assert.ok(!copied.state.actors.b.knowledge.includes(secret));assert.deepEqual(art(copied.state).archive,art(s).archive);
 s=visit(s,'alphabet').state;
 blocked(s,'skim','rush','takeBook');
 blocked(step(s,'attempt','closeArchive'),'studyBook','copyBook','stealBook');
 const options=inspectLocalActions(s,'b','defender').options;
 for(const k of ['studyBook','copyBook','stealBook']){
  const entry=options.find(x=>x.targetId===k);assert.ok(entry,k);
  for(const privateValue of [secret,passage,item,foundation])assert.ok(!JSON.stringify(entry).includes(privateValue));
 }
 const caught=visit(s,'caught',false);assert.ok(caught.result.roll);assert.equal(caught.state.time,s.time+15);
 assert.deepEqual(art(caught.state).archive,art(s).archive);assert.equal(caught.state.goods.stocks.b[item],undefined);
 const stolen=visit(s,'stealBook');assert.ok(stolen.result.roll);assert.equal(stolen.state.goods.stocks.b[item],1);
 assert.deepEqual(stolen.result.manifestationForm.archive,{kind:'steal',title,passages:1});
 assert.deepEqual(art(stolen.state).archive??[],[]);blocked(stolen.state,'studyBook','copyBook');
 assert.ok(!stolen.state.actors.b.knowledge.includes(secret));
 assert.equal(stolen.result.justice,undefined);
 // The same physical theft in a jurisdiction that protects this collection.
 const lead='fact-missing-volume',offense={kind:'offense',law:'stacks',lead,witnesses:['a']};
 const notice=text=>({entityId:'court',kind:'fact',discovery:'narrative',text});
 const official=name=>({controller:'world',location:'yard',mana:100,attribute:15,proficiency:2,knowledge:['fact-stacks'],living:ordinaryHuman(name),
  agency:{personality:{ambition:40,diligence:90,caution:60,compassion:50,sociability:50},relationships:{},goals:[],memory:[],consents:[],
   shareable:[],carePolicy:'open',routine:{interval:1,nextAt:0}}});
 const procedure=description=>({location:'yard',progress:0,context:{sharedJustice:true,description,dc:1,cost:0,seconds:5,uses:1,
  requiresKnowledge:['fact-stacks'],successFacts:[]}});
 const court=author(s,{
  entities:{court:{kind:'guild',name:'Cinder Court',summary:'Local court.',links:[]}},accounts:['court'],
  actors:{judge:official('Magistrate'),marshal:official('Inspector')},
  organisations:{court:{entryRole:'clerk',open:false,roles:{clerk:{title:'Clerk',rank:0,permissions:[]},
   marshal:{title:'Inspector',rank:1,permissions:['command']},judge:{title:'Magistrate',rank:2,permissions:['appoint','treasury','command']}},
   members:{judge:{role:'judge'},marshal:{role:'marshal'}},objectives:{}}},
  facts:{'fact-stacks':notice('Removal without leave requires a fine and the return of the volume.'),[lead]:notice('A visitor left carrying a restricted volume.')},
  targets:{tellMarshal:procedure('Report the missing volume'),inspectShelves:procedure('Investigate a missing work'),
   tryTheft:procedure('Hear a theft case'),returnVolume:procedure('Return the stolen volume'),sellVolume:target('sell',{item,vendor:'shop',quantity:1,price:1})},
  justiceLaws:{stacks:{jurisdiction:'court',location:'yard',fact:'fact-stacks',fine:6,restitutionRequired:true}},
  justiceActions:{caught:offense,stealBook:offense,tellMarshal:{kind:'report-crime',law:'stacks',recipient:'marshal'},
   inspectShelves:{kind:'investigate',law:'stacks'},tryTheft:{kind:'adjudicate',law:'stacks'},returnVolume:{kind:'return-property',law:'stacks'}}
 });
 assert.equal(court.result.status,'committed',JSON.stringify(court.result));
 for(const k of ['takeBook','copyBook','studyBook'])
  assert.equal(author(court.state,{justiceActions:{[k]:offense}}).result.status,'rejected');
 const missed=visit(court.state,'caught',false);
 assert.equal(missed.result.justice,undefined);assert.equal(missed.state.justiceCases?.caught,undefined);
 assert.ok(!missed.state.actors.a.knowledge.includes(lead));
 const witnessed=visit(court.state,'stealBook'),record=witnessed.state.justiceCases.stealBook;
 assert.deepEqual(witnessed.result.justice,{kind:'offense',law:'stacks',caseId:'stealBook',suspect:'b',status:'uninvestigated'});
 assert.equal(record.receipt,req(court.state,'attempt','stealBook','b').requestId);
 assert.equal(witnessed.state.goods.stocks.b[item],1);assert.ok(witnessed.state.actors.a.knowledge.includes(lead));
 assert.ok(!witnessed.state.actors.b.knowledge.includes(lead));assert.ok(!JSON.stringify(witnessed.result).includes(lead));
 assert.equal(view(witnessed.state,'a','player').justiceCases,undefined);
 assert.equal(view(witnessed.state,'judge','world').justiceCases,undefined);
 assert.ok(!witnessed.state.actors.judge.knowledge.includes(lead));
 const unseen=visit(step(court.state,'move','leaveTower'),'stealBook');
 assert.equal(unseen.result.justice.status,'uninvestigated');assert.ok(!unseen.state.actors.a.knowledge.includes(lead));
 const substituted=structuredClone(witnessed.state);
 substituted.history[record.receipt].result.manifestationForm.targetId='caught';
 assert.throws(()=>validateJustice(substituted),/invalid offense receipt/);
 checkVolumeRestitution(court.state,{visit,item,lead,secret,art});
 // A prohibited copy leaves the original in place. The court needs
 // evidence of the copy, and cannot order a return of the original.
 const pirate=dc=>{
  const task=working('Trace a restricted volume',{grant:'limitedVisit',archive:{kind:'pirate',item,stationery:'paper'}},'b');
  Object.assign(task.context,{dc,seconds:300});return task;
 };
 const copyLead='fact-ink-stains',copyOffense={kind:'offense',law:'copyLaw',lead:copyLead,witnesses:['a']};
 const copies={targets:{
  limitedVisit:choice('a',{kind:'share',to:'b',foundation,proven:['echo'],archive:['study']}),
  enterLimited:choice('b',{kind:'accept',offer:'limitedVisit'}),traceBook:pirate(1),spoiledTrace:pirate(modifier+20)
 }};
 assert.equal(author(court.state,{...copies,justiceActions:{traceBook:offense}}).result.status,'rejected');
 const restricted=author(court.state,{...copies,
  facts:{'fact-restricted-copy':notice('Only licensed copying is permitted.'),[copyLead]:notice('The visitor traced a restricted volume.')},
  justiceLaws:{copyLaw:{jurisdiction:'court',location:'yard',fact:'fact-restricted-copy',fine:2}},
  justiceActions:{traceBook:copyOffense,spoiledTrace:copyOffense}
 });
 assert.equal(restricted.result.status,'committed',JSON.stringify(restricted.result));
 const entered=visit(step(restricted.state,'attempt','limitedVisit'),'enterLimited').state;
 blocked(entered,'traceBook');
 const spoiled=visit(step(entered,'attempt','closeArchive'),'spoiledTrace',false);
 assert.equal(spoiled.result.justice,undefined);assert.ok(!spoiled.state.actors.a.knowledge.includes(copyLead));
 assert.equal(spoiled.state.goods.stocks.b.paper,1);
 const illicit=visit(spoiled.state,'traceBook'),trace=illicit.result.manifestationForm.archive.copy;
 assert.equal(illicit.result.justice?.caseId,'traceBook');assert.equal(illicit.state.goods.stocks.b[trace],1);
 assert.equal(illicit.state.goods.stocks.b.paper,undefined);assert.deepEqual(art(illicit.state).archive,art(s).archive);
 assert.equal(illicit.state.goods.items[trace].transcriptOf,item);assert.ok(!illicit.state.actors.b.knowledge.includes(secret));
 assert.ok(illicit.state.actors.a.knowledge.includes(copyLead));assert.ok(!JSON.stringify(illicit.result).includes(copyLead));
 const wrongCopy=structuredClone(illicit.state);
 wrongCopy.history[wrongCopy.justiceCases.traceBook.receipt].result.manifestationForm.archive.copy='transcript-1';
 assert.throws(()=>validateJustice(wrongCopy),/invalid offense receipt/);
 s=visit(copied.state,'alphabet').state;
 const studied=visit(s,'studyBook');assert.equal(studied.state.time,s.time+90);
 assert.ok(studied.state.actors.b.knowledge.includes(secret));assert.equal(studied.state.actors.b.career,undefined);
 const breakTower=n=>{
  const visitor=structuredClone(n);
  visitor.actors.b.career=structuredClone(n.actors.a.career);visitor.actors.b.attribute=100;
  Object.assign(visitor.goods.stocks.b,{hammer:1,channel:1});
  const out=guest(visitor,'fire','craft');assert.ok(out.result.inventory?.facilityWear[0].broken);
  assert.equal(out.result.manifestationFractures,undefined);assert.equal(out.result.manifestationReturns,undefined);
  assert.ok(!JSON.stringify(out.result).includes(title));
  const broken=decode(JSON.stringify(out.state),n.campaignId);
  const lost=structuredClone(broken);
  delete lost.history[req(visitor,'craft','fire','b').requestId].manifestationReturns;
  assert.throws(()=>validate(lost),/unreturned archive/);
  assert.equal(art(broken).resets,1);assert.deepEqual(art(broken).archive??[],[]);
  assert.equal(broken.goods.stocks.a[item],1);assert.equal(broken.goods.stocks.b[item],undefined);
  assert.equal(broken.goods.stocks.b[copy],1);blocked(broken,'stealBook');
  return broken;
 };
 const learned=breakTower(studied.state);assert.ok(learned.actors.b.knowledge.includes(secret));
 const unread=breakTower(s);assert.ok(!unread.actors.b.knowledge.includes(secret));blocked(unread,'studyBook');
 const read=guest(unread,'read-'+copy,'read');assert.ok(read.result.success,JSON.stringify(read.result));
 assert.ok(read.state.actors.b.knowledge.includes(secret));validate(read.state);
 const missingReturn=structuredClone(read.state);
 const event=Object.values(missingReturn.history).find(h=>h.manifestationFractures);
 delete event.manifestationReturns;
 delete missingReturn.goods.stocks.a[item];
 assert.throws(()=>validate(missingReturn),/unreturned archive/);
 const falseDiscovery=structuredClone(studied.state);
 falseDiscovery.history[req(s,'attempt','studyBook','b').requestId].result.discovery.learned=[secret];
 assert.throws(()=>validate(falseDiscovery),/invalid archive study/);
 const recursive=structuredClone(s);recursive.goods.items[copy].transcriptOf=copy;
 assert.throws(()=>validate(recursive),/transcript/);
 const duplicate=structuredClone(s);duplicate.goods.stocks.b[item]=1;assert.throws(()=>validate(duplicate),/duplicate archived manuscript/);
 const counterfeit=structuredClone(s);counterfeit.goods.stocks.a[copy]=1;assert.throws(()=>validate(counterfeit),/duplicate manuscript/);
}

// The original bearer may report the crime but cannot try it. An order to
// return a particular stolen book cannot be satisfied with a transcript.
function checkVolumeRestitution(s,{visit,item,lead,secret,art}){
 const copied=visit(s,'copyBook'),copy=copied.result.manifestationForm.archive.copy;
 s=visit(copied.state,'stealBook').state;
 s=step(s,'attempt','closeArchive');
 for(const actorId of ['a','b']){
  const out=resolve(s,{requestId:'court-law-'+actorId,campaignId:s.campaignId,expectedRevision:s.revision,
   rulesVersion:s.rulesVersion,intent:'gm-reveal',inputs:{actorId,facts:['fact-stacks']}},'gm');
  assert.equal(out.result.status,'committed',JSON.stringify(out.result));s=out.state;
 }
 // Even a bearer holding both command and judicial office must stand aside.
 s.organisations.court.members.a={role:'judge',joinedAt:s.revision,standing:0};
 const ask=(n,target,actor='a')=>({...req(n,'attempt',target,actor),inputs:{justiceCase:'stealBook'}});
 const deny=(n,target,actor='a')=>{
  const out=resolve(n,ask(n,target,actor),n.actors[actor].controller);
  assert.equal(out.result.status,'rejected',target);assert.strictEqual(out.state,n);
 };
 deny(s,'inspectShelves');deny(s,'returnVolume','b');
 const told=resolve(s,ask(s,'tellMarshal'),'player');assert.ok(told.result.success,JSON.stringify(told.result));
 assert.ok(told.state.actors.marshal.knowledge.includes(lead));
 const inquiry=resolve(told.state,req(told.state,'npc-turn','marshal','marshal'),'world');
 assert.equal(inquiry.result.justice?.kind,'investigate',JSON.stringify(inquiry.result));s=inquiry.state;
 deny(s,'tryTheft');deny(s,'returnVolume','b');
 const verdict=resolve(s,ask(s,'tryTheft','judge'),'gm');
 assert.equal(verdict.result.justice?.restitutionRequired,true,JSON.stringify(verdict.result));s=verdict.state;
 assert.equal(s.justiceCases.stealBook.judge,'judge');
 assert.equal(view(s,'b','defender').justiceCases[0].victim,undefined);
 const away=step(s,'move','leaveTower');deny(away,'returnVolume','b');
 const sold=act(s,'sell','sellVolume','b','defender');assert.ok(sold.result.success,JSON.stringify(sold.result));
 assert.equal(sold.state.goods.stocks.b[copy],1);deny(sold.state,'returnVolume','b');
 const handover=ask(s,'returnVolume','b'),out=resolve(s,handover,'defender');
 assert.deepEqual(out.result.justice,{kind:'return-property',caseId:'stealBook',status:'assessed',item,quantity:1,recipient:'a'});
 assert.deepEqual(out.state.economy.balances,s.economy.balances);
 assert.equal(out.state.goods.stocks.a[item],1);assert.equal(out.state.goods.stocks.b[item],undefined);
 assert.equal(out.state.goods.stocks.b[copy],1);assert.deepEqual(art(out.state).archive??[],[]);
 assert.ok(!out.state.actors.b.knowledge.includes(secret));
 const saved=decode(JSON.stringify(step(out.state,'move','leaveTower')),s.campaignId);
 const replay=resolve(saved,handover,'defender');assert.deepEqual(replay.result,out.result);assert.strictEqual(replay.state,saved);
 deny(out.state,'returnVolume','b');
 for(const mutation of [{recipient:'marshal'},{item:copy},{quantity:2}]){
  const invalid=structuredClone(saved);Object.assign(invalid.history[handover.requestId].result.justice,mutation);
  assert.throws(()=>validateJustice(invalid),/invalid property restitution/);
 }
 for(const role of ['judge','investigator']){
  const invalid=structuredClone(saved);invalid.justiceCases.stealBook[role]='a';
  assert.throws(()=>validateJustice(invalid),/invalid investigation|invalid independent judgment/);
 }
}

function assess(s,key,creationAppraisal,text='The guild adopted this design after the river crossings reopened.'){
 const out=author(s,{facts:{[key]:{entityId:'shop',kind:'fact',discovery:'narrative',text,creationAppraisal}}});
 assert.equal(out.result.status,'committed',JSON.stringify(out.result));
 return out.state;
}
function disclose(s,...facts){
 const out=resolve(s,{requestId:'grade-'+s.revision,campaignId:s.campaignId,rulesVersion:s.rulesVersion,
  expectedRevision:s.revision,intent:'gm-reveal',inputs:{actorId:'a',facts}},'gm');
 assert.equal(out.result.status,'committed',JSON.stringify(out.result));
 return out.state;
}

test('quality and effect rank are independent across the scale and an explicit ceiling limits only effects',async()=>{
 const {inspectGmContextState}=await import('./bridge.mjs');
 const start=creationFixture(70,true),before=structuredClone(start);
 const preview=creation=>inspectGmContextState(start,'gm','a',{creation}).creation;
 assert.throws(()=>inspectGmContextState(start,'player','a',{creation:{}}),/unauthorized/);
 const scale=preview({});
 assert.equal(scale.qualityGrades.length,5);
 const names=Object.keys(scale.effectRanks);
 assert.deepEqual(names,['Common','Uncommon','Rare','Exceptional','Heroic','Epic','Legendary','Mythic','Ascendant','Transcendent','Sovereign','Divine','Primordial','Supreme']);
 for(const [q,rank] of [[5,'Common'],[1,'Supreme'],[3,'Heroic'],[3,'Primordial']])
  assert.deepEqual(preview({qualityGrade:q,effectRank:rank}),{qualityGrade:q,gradeName:rank});
 assert.deepEqual(start,before);
 start.goods.recipes.design.creation.gradeCeiling='Exceptional';
 assert.deepEqual(preview({design:'design',qualityGrade:5,effectRank:'Epic'}),
  {qualityGrade:5,gradeName:'Exceptional',limitedBy:'design ceiling'});
 assert.deepEqual(preview({design:'design',qualityGrade:1,effectRank:'Rare'}),{qualityGrade:1,gradeName:'Rare'});
});

test('the same design keeps its rank across workmanship bands, and its residue inherits no appraisal',async()=>{
 const {finishedGradeView}=await import('./creation-grades.mjs');
 const s=creationFixture(70);
 const known=new Map([['design:design',{creationAppraisal:{qualityGrade:5,effectRank:'Mythic'},text:'A space-cutting edge.'}]]);
 for(const [q,grade] of [[1,1],[49,1],[50,2],[64,2],[65,3],[79,3],[80,4],[94,4],[95,5],[100,5]]){
  const record={design:'design',revision:1,quality:q,grade:5};
  const x=finishedGradeView(s,record,known);
  assert.equal(x.qualityGrade,grade);assert.equal(x.gradeName,'Mythic');
  assert.equal(finishedGradeView(s,{...record,residue:true},known).gradeName,'Common');
 }
});

test('provisional ranks follow usable effects, never ingredient grade or the presence of a ceiling',async()=>{
 const {finishedGradeView}=await import('./creation-grades.mjs');
 const s=creationFixture(70,true);
 const rate=(kind,creation,properties,grade=1,known)=>{
  s.goods.items['crafted-1']={kind};
  s.goods.recipes.design.creation=creation;
  return finishedGradeView(s,{design:'design',revision:1,grade,quality:100,properties},known);
 };
 const medicine={gradeCeiling:'Epic',medicine:{property:'healing',divisor:2,maximum:40}};
 const judgement=(key,effectRank)=>[key,{creationAppraisal:{effectRank},text:'Reviewed by the guild.'}];
 const known=new Map([judgement('design:design','Heroic')]);
 const inert=rate('medicine',medicine,{healing:1},10,known);
 assert.equal(inert.qualityGrade,5);assert.equal(inert.gradeName,'Common');assert.equal(inert.provisional,true);
 assert.equal(rate('medicine',medicine,{healing:40},1,known).gradeName,'Heroic');
 known.set(...judgement('item:crafted-1','Uncommon'));
 assert.equal(rate('medicine',medicine,{healing:1},10,known).gradeName,'Uncommon');
 for(const [value,name] of [[1,'Common'],[39,'Common'],[40,'Uncommon'],[79,'Uncommon'],[80,'Rare']]){
  assert.equal(rate('medicine',medicine,{healing:value},10).gradeName,name);
  assert.equal(rate('medicine',{medicine:medicine.medicine},{healing:value}).gradeName,name);
 }
 assert.equal(rate('medicine',{medicine:{...medicine.medicine,maximum:8}},{healing:300}).gradeName,'Common');
 assert.equal(rate('medicine',{...medicine,gradeCeiling:'Exceptional'},{healing:80}).gradeName,'Rare');
 assert.equal(rate('medicine',{...medicine,gradeCeiling:'Uncommon'},{healing:80}).gradeName,'Uncommon');
 const serving={serving:{seconds:60}},food={'food-stamina':6};
 for(const path of ['martial','arcane','soul','runic','dimensional','transmutation','covenant','mysticism']){
  for(const [value,rank] of [[39,'Common'],[40,'Uncommon'],[119,'Uncommon'],[120,'Rare']])
   assert.equal(rate('food',serving,{...food,['cultivation-'+path]:value}).gradeName,rank);
 }
 assert.equal(rate('food',serving,{'food-stamina':20,'cultivation-soul':45}).gradeName,'Rare');
 assert.equal(rate('food',serving,{...food,'native-insight-test-soul':119}).gradeName,'Common');
 assert.equal(rate('tool',{}, {'training-apparatus-kg':500}).gradeName,'Common');
 const gear={equipment:{property:'edge',divisor:4,precision:{property:'aim',divisor:2,maximum:3}}};
 assert.equal(rate('weapon',gear,{edge:4,aim:200},9).gradeName,'Uncommon');
 assert.equal(rate('weapon',gear,{edge:96,aim:0}).gradeName,'Rare');
});

test('GM appraisal respects measured copy quality, knowledge, mechanical properties and historical receipts',async()=>{
 const {inspectGmContextState}=await import('./bridge.mjs');
 const start=creationFixture(70,true);
 const rating={design:'design',qualityGrade:1,effectRank:'Heroic'};
 const bad=creationAppraisal=>author(start,{facts:{'fact-invalid':{kind:'fact',discovery:'narrative',text:'Claim',entityId:'shop',creationAppraisal}}});
 for(const x of [{...rating,qualityGrade:0},{...rating,qualityGrade:6},{...rating,qualityGrade:2.5},{...rating,effectRank:'Fake'},
                 {...rating,grade:8},{...rating,design:'forge'},{...rating,work:'fact-none'},{item:'crafted-1',effectRank:'Rare'},
                 {qualityGrade:2,effectRank:'Rare'},{work:'fact-none',effectRank:'Epic'},{}]){
  const denied=bad(x);assert.equal(denied.result.reason,'world-definition');assert.equal(denied.state,start);
 }
 const hidden=assess(start,'fact-guild',rating);
 const quote=s=>inspectWorkshop({text:JSON.stringify(s)},s.campaignId,'player','a','createSword');
 assert.deepEqual(quote(hidden).grading,{pending:true});
 const visible=disclose(hidden,'fact-guild');
 assert.equal(quote(visible).grading.gradeName,'Heroic');assert.equal(quote(visible).grading.qualityGrade,1);
 const q=req(visible,'craft','createSword'),out=resolve(visible,q,'player');
 const c=out.result.inventory.creation;
 assert.equal(c.gradeName,'Heroic');assert.ok(c.qualityGrade>1);
 const rows=actionWindows(out.result).windows.find(x=>x.kind==='inventory-change').rows;
 assert.ok(rows.some(x=>x.label==='Quality'&&x.value===c.qualityGrade&&x.unit==='/ 5'));
 assert.ok(rows.some(x=>x.label==='Effect rank'&&x.value==='Heroic'));
 const itemRating={item:c.item,effectRank:'Uncommon'};
 const preview=creation=>inspectGmContextState(out.state,'gm','a',{creation}).creation;
 assert.throws(()=>preview({...itemRating,qualityGrade:5}),/invalid creation appraisal/);
 assert.equal(preview(itemRating).qualityGrade,c.qualityGrade);
 const plain=act(start,'craft','createSword').result.inventory.creation;
 assert.equal(c.qualityGrade,plain.qualityGrade);assert.equal(c.grade,plain.grade);assert.equal(c.quality,plain.quality);assert.deepEqual(c.properties,plain.properties);
 const show=s=>view(s,'a','player').inventory.find(i=>i.item===c.item).creation;
 let s=assess(out.state,'fact-piece',itemRating,'The local copy has a narrow use.');
 assert.equal(show(s).gradeName,c.gradeName);
 s=decode(JSON.stringify(disclose(s,'fact-piece')),s.campaignId);
 assert.equal(show(s).gradeName,'Uncommon');assert.equal(show(s).qualityGrade,c.qualityGrade);
 assert.deepEqual(resolve(s,q,'player').result,out.result);
 assert.deepEqual(s.goods.items[c.item],out.state.goods.items[c.item]);
 assert.equal(s.time,out.state.time);
});

test('new effects follow the known work, independent of the author, proof status, paper and order of disclosure',()=>{
 let s=setup(true);
 const work='fact-original-notes',entry={entityId:'shop',kind:'fact',discovery:'narrative',text:'A new route through a folded map.'};
 s=author(s,{facts:{[work]:entry}}).state;
 const judgement={work,title:'The folded pass',qualityGrade:3,effectRank:'Rare'};
 s=assess(s,'fact-early',judgement);
 s=assess(s,'fact-late',{...judgement,effectRank:'Mythic'},'The fold now crosses otherwise impassable boundaries.');
 s=disclose(s,'fact-late');
 assert.equal(view(s,'a','player').workGrades,undefined);
 s=disclose(s,work,'fact-early');
 const [x]=view(s,'a','player').workGrades;
 assert.equal(x.gradeName,'Mythic');assert.equal(x.name,'The folded pass');assert.equal(x.qualityGrade,3);
 const window=contextualWindows(view(s,'a','player'),{records:['artifacts']}).windows.find(w=>w.kind==='artifacts');
 assert.ok(window.rows.some(r=>r.label==='Effect rank'&&r.value==='Mythic'));
 assert.ok(window.rows.some(r=>r.label==='Quality'&&r.value===3));
 assert.equal(x.reason,'The fold now crosses otherwise impassable boundaries.');
 assert.deepEqual(s.world.facts[work],{...entry,revision:s.world.facts[work].revision});
 assert.equal(s.world.facts[work].method,undefined);
});

test('evacuation prices both travellers and their baggage once, preserving ownership and size after injury',()=>{
 const s=currentFixture();
 s.actors.a.living=ordinaryHuman('Carrier');
 const patient=ordinaryHuman('Traveller');
 patient.race='halfling';patient.health.hp=0;
 s.actors.b={...structuredClone(s.actors.a),living:patient};
 s.goods={items:{
  pack:{name:'Sling',kind:'container',massKg:1,functionalProperties:{'storage-unit-capacity':4,'storage-carried-content-percent':50}},
  brick:{name:'Brick',kind:'material',massKg:4},cord:{name:'Cord',kind:'tool'}
 },stocks:{a:{brick:2},b:{pack:1,cord:1},pack:{brick:3}}};
 const quote=()=>evacuationLoad(s,'a','b',20);
 const before=structuredClone(s);
 assert.equal(carriedTravel(s,'a',20),null);
 assert.deepEqual(quote(),{frame:'compact',bodyKg:35,knownKg:'50',unknownUnits:'1',capacityKg:50,
  percent:100,overloaded:false,extraSeconds:15,stamina:3});
 assert.deepEqual(s,before);
 assert.equal(evacuationLoad(s,'a','b',Number.MAX_SAFE_INTEGER).reason,'overflow');
 s.goods.stocks.b.brick=1;
 assert.equal(quote().reason,'evacuation-load');
 delete s.goods;
 assert.equal(quote().bodyKg,35);
 patient.health.hp=patient.health.maxHp;
 assert.equal(quote().bodyKg,35);
 patient.race='human';
 assert.equal(quote().reason,'evacuation-load');
 delete patient.race;patient.origin='spirit';
 assert.equal(quote().reason,'evacuation-body');
});

test('a returned beast form must last through the lift and inspection as well as the loaded road',()=>{
 const s=currentFixture(),a=s.actors.a;
 a.living=Object.assign(ordinaryHuman('Ebb'),{origin:'wildlife',race:'beastfolk',beastOrigin:'tideclaw'});
 a.wildlife={species:'tideclaw',anatomy:['claw']};
 s.beastAscents={a:{band:2,branch:'pursuit',form:'tideclaw'}};
 s.actors.b={living:ordinaryHuman('Guard')};
 s.ancestralGifts={a:{beastForm:true,effect:'might',until:s.time+24}};
 const quote=fixed=>evacuationLoad(s,'a','b',20,fixed);
 assert.ok(quote(3).capacityKg>quote(4).capacityKg);
 assert.equal(quote(4).capacityKg,quote(5).capacityKg);
 assert.equal(quote(Number.MAX_SAFE_INTEGER).reason,'overflow');
});

test('a local healer sources a complete medicine bill before spending and uses the actual resulting dose',()=>{
 let s=setup(true);
 const credential={profession:'alchemy',qualification:'field-alchemy'};
 s.economy.professions.alchemy={skills:['preparation'],qualifications:['field-alchemy'],levels:[{cp:0,title:'Alchemist'}]};
 s.actors.a.career={alchemy:{cp:0,skills:['preparation'],qualifications:['field-alchemy'],reputation:0}};
 s.actors.a.living.health.hp=40;
 Object.assign(s.goods.items,{
  leaf:{name:'Hill leaf',kind:'material',material:{grade:2,rarity:'common',purity:90,condition:90,origin:'Hill garden',form:'herb',properties:{medicine:80},traits:[]}},
  water:{name:'Spring water',kind:'material'},dose:{name:'Hill draught',kind:'medicine'}});
 Object.assign(s.goods.stocks.shop,{leaf:1,water:1});
 s.goods.recipes.brew={inputs:{leaf:1,water:1},tools:{hammer:1},outputs:{dose:1},failure:{scrap:1},credential};
 Object.assign(s.targets,{
  leaf:target('gather',{vendor:'shop',item:'leaf',price:0,quantity:1}),
  water:target('buy',{vendor:'shop',item:'water',price:2,quantity:1}),
  brew:target('craft',{recipe:'brew',dc:1,cost:2}),
  course:{location:'yard',progress:0,healthCare:{kind:'treat',patient:'a',hp:30,cost:1,seconds:60,uses:2,credential,medicine:{item:'dose',amount:1}}}});
 validate(s);
 const next=n=>clinicalSupplyOptions(n,'a','course');
 const urgent=structuredClone(s);
 urgent.goods.stocks.shop.dose=1;
 urgent.targets.slow=target('buy',{vendor:'shop',item:'dose',price:1,seconds:60,quantity:1});
 urgent.targets.fast=target('buy',{vendor:'shop',item:'dose',price:3,seconds:8,quantity:1});
 validate(urgent);
 assert.equal(next(urgent)[0]?.targetId,'fast');
 urgent.economy.balances.a=2;
 assert.equal(next(urgent)[0]?.targetId,'slow');
 for(const change of [
  n=>delete n.goods.stocks.shop.hammer,n=>n.targets.water.secret=true,n=>n.targets.water.goods.uses=0,
  n=>n.targets.water.goods.requiresKnowledge=['unread'],n=>n.targets.water.location='abroad',n=>n.economy.balances.a=4,
  n=>n.actors.a.career.alchemy.qualifications=[],n=>n.actors.a.mana=2,n=>n.targets.brew.goods.uses=0
 ]){
  const variant=structuredClone(s);change(variant);assert.deepEqual(next(variant),[]);
 }
 const measured=structuredClone(s);
 measured.goods.recipes.brew.creation={profession:'alchemy',skills:['preparation'],properties:{medicine:['leaf']},challenge:45,medicine:{property:'medicine',divisor:3,maximum:25,seconds:30}};
 Object.assign(measured.targets.course.healthCare.medicine,{design:'brew',minimumPotency:25});
 validate(measured);assert.deepEqual(next(measured),[]);
 measured.targets.course.healthCare.medicine.minimumPotency=1;
 for(const start of [s,measured]){
  let current=start;
  for(const [id,seconds] of [['leaf',20],['water',15],['hammer',10],['brew',5]]){
   const before=JSON.stringify(current),[action]=next(current);
   assert.equal(JSON.stringify(current)===before,true);
   assert.equal(action?.targetId,id);assert.equal(action.supplySeconds,seconds);
   current=step(current,action.intent,id);
  }
  assert.equal(current.economy.balances.a,5);assert.equal(current.goods.stocks.a.hammer,1);
  assert.deepEqual(next(current),[]);
  const done=act(current,'treat','course');
  assert.equal(done.result.status,'committed',done.result.reason);
  const dose=done.result.health.medicineConsumed.item;
  assert.equal(done.state.goods.stocks.a[dose],undefined);
  assert.ok(done.result.health.hpDelta>0);
  assert.deepEqual(next(done.state),[]);
  validate(done.state);
 }
});

function dispensaryFixture(){
 const s=setup(true);
 s.world.entities.hall={kind:'guild',name:'The dispensary',summary:'A local dispensary.',links:[],revision:s.revision};
 s.goods.stocks.hall={};s.goods.stocks.b={};s.economy.balances.hall=10;s.economy.balances.b=0;
 s.organisations={hall:{entryRole:'worker',open:false,roles:{
  worker:{title:'Brewer',rank:0,permissions:[]},manager:{title:'Steward',rank:1,permissions:['appoint','treasury']}},
  members:{a:{role:'manager',standing:0,joinedAt:s.revision},b:{role:'worker',standing:0,joinedAt:s.revision}},
  objectives:{},livelihood:{coinReserve:3,stock:{},opportunities:{}}}};
 s.economy.professions.alchemy={skills:['preparation'],qualifications:['field-alchemy'],levels:[{cp:0,title:'Alchemist'}]};
 s.actors.b={...structuredClone(s.actors.a),controller:'brewer',living:ordinaryHuman('Brewer'),
  career:{alchemy:{cp:0,skills:['preparation'],qualifications:['field-alchemy'],reputation:0}}};
 s.goods.items.leaf={name:'Hill leaf',kind:'material',material:{grade:2,rarity:'common',purity:90,condition:90,origin:'Hill garden',form:'herb',properties:{medicine:80},traits:[]}};
 s.goods.items.dose={name:'Hill draught',kind:'medicine'};
 s.goods.stocks.shop.leaf=2;
 s.goods.recipes.brew={inputs:{leaf:2},tools:{hammer:1},outputs:{dose:1},failure:{scrap:1},credential:{profession:'alchemy',qualification:'field-alchemy'}};
 const job=(kind,extra,role='manager',wage=0)=>({...target(kind,{institution:{id:'hall',wage},...extra}),affiliation:{id:'hall',roles:[role]}});
 s.targets.herbs=job('buy',{vendor:'shop',item:'leaf',price:2,quantity:2,cost:1});
 s.targets.tools=job('buy',{vendor:'shop',item:'hammer',price:3,quantity:1,cost:1});
 s.targets.brew=job('craft',{recipe:'brew',dc:1,cost:2},'worker',2);
 s.targets.doses=job('buy',{vendor:'shop',item:'dose',price:4,quantity:1});
 validate(s);return s;
}
test('institutional medicine budgets the complete bill, reserves and a real local brewer before buying',()=>{
 let s=dispensaryFixture();
 const next=(n,a='a',amount=1)=>institutionalMedicineOptions(n,a,'hall',{item:'dose',amount});
 assert.deepEqual(next(s,'a',0),[]);assert.deepEqual(next(s,'b'),[]);
 assert.deepEqual(institutionalMedicineOptions(s,'a','hall',{item:'dose',amount:1,courierWage:1}),[]);
 for(const change of [
  n=>n.organisations.hall.roles.manager.permissions=['appoint'],n=>n.targets.herbs.affiliation.minimumStanding=1,
  n=>n.targets.brew.affiliation.minimumStanding=1,n=>n.targets.brew.goods.requiresKnowledge=['unread'],
  n=>n.organisations.hall.livelihood.opportunities.tools='unread',n=>n.organisations.hall.livelihood.stock.leaf=1,
  n=>n.economy.balances.hall=9,n=>n.actors.a.mana=1,n=>n.actors.b.mana=1,n=>n.actors.b.location='abroad',
  n=>n.actors.b.living.health.hp=0,n=>n.actors.b.career.alchemy.qualifications=[],n=>n.goods.stocks.shop.leaf=1,
  n=>n.organisations.hall.logistics={offers:{cargo:{status:'offered',wage:1}}},
  n=>n.organisations.hall.logistics={shipments:{cargo:{status:'in-transit',wage:1}}},
  n=>{delete n.goods.stocks.shop.hammer;n.goods.stocks.a.hammer=1;}
 ]){
  const variant=structuredClone(s);change(variant);assert.deepEqual(next(variant),[],String(change));
 }
 s.actors.a.mana=2;s.actors.b.mana=2;
 for(const healer of ['a','b'])
  assert.deepEqual(institutionalMedicineOptions(s,'a','hall',{item:'dose',amount:1,healer,careCost:1}),[]);
 for(const [actor,id,seconds] of [['a','herbs',15],['a','tools',10],['b','brew',5]]){
  const before=JSON.stringify(s),[action]=next(s,actor,4);
  assert.equal(JSON.stringify(s)===before,true);
  assert.equal(action?.targetId,id);assert.equal(action.supplySeconds,seconds);
  if(actor==='b')assert.deepEqual(next(s),[]);
  const q=req(s,action.intent,id,actor),principal=s.actors[actor].controller;
  const result=resolve(s,q,principal);
  assert.equal(result.result.status,'committed',JSON.stringify(result.result));assert.equal(result.result.success,true);
  assert.deepEqual(resolve(result.state,q,principal),result);s=result.state;
 }
 assert.deepEqual(s.goods.stocks.hall,{hammer:1,dose:1});assert.deepEqual(s.goods.stocks.a,{});assert.deepEqual(s.goods.stocks.b,{});
 assert.deepEqual(s.economy.balances,{a:10,b:2,hall:3,shop:25});assert.deepEqual(next(s),[]);validate(s);
});
test('institutional medicine checks achievable potency and the exact offered lot',()=>{
 let s=dispensaryFixture();
 s.goods.recipes.brew.creation={profession:'alchemy',skills:['preparation'],properties:{medicine:['leaf']},challenge:45,medicine:{property:'medicine',divisor:3,maximum:25,seconds:30}};
 s.targets.doses.goods.medicineSupply={design:'brew',minimumPotency:1};
 const next=(n,minimumPotency,a='a')=>institutionalMedicineOptions(n,a,'hall',{item:'dose',design:'brew',minimumPotency,amount:1});
 validate(s);assert.deepEqual(next(s,25),[]);
 for(const a of ['a','a','b']){
  const [action]=next(s,1,a),result=act(s,action.intent,action.targetId,a,s.actors[a].controller);
  assert.equal(result.result.status,'committed',JSON.stringify(result.result));s=result.state;
 }
 const lot=Object.keys(s.goods.stocks.hall).find(k=>s.goods.items[k]?.creationRecord?.design==='brew');
 assert.ok(lot);
 // This separate market scenario offers the same real, measured batch.
 delete s.goods.stocks.hall[lot];s.goods.stocks.shop[lot]=1;s.economy.balances.hall=7;
 validate(s);assert.deepEqual(next(s,25),[]);
 const [action]=next(s,1);assert.equal(action.targetId,'doses');
 s=step(s,action.intent,action.targetId);
 assert.equal(s.goods.stocks.shop[lot],undefined);assert.equal(s.goods.stocks.hall[lot],1);assert.equal(s.economy.balances.hall,3);
 validate(s);assert.deepEqual(next(s,1),[]);
});
test('institutional medicine opens a new branch depot only on a successful local purchase',()=>{
 let s=dispensaryFixture();
 s.actors.a.career=structuredClone(s.actors.b.career);
 s.goods.items.timber={name:'Timber',kind:'material',material:{grade:2,rarity:'common',purity:90,condition:90,origin:'Saw mill',form:'timber',properties:{hardness:80},traits:[]}};
 s.goods.items.clinic={name:'Clinic',kind:'building'};
 s.goods.stocks.hall={timber:2,hammer:1,dose:1};s.goods.stocks.shop.dose=1;
 s.goods.recipes.clinic={inputs:{timber:1},tools:{hammer:1},outputs:{clinic:1},failure:{scrap:1},
  creation:{profession:'alchemy',skills:['preparation'],challenge:30,properties:{hardness:['timber']},facility:{access:'private',durability:{property:'hardness',divisor:1,wear:1}}}};
 for(const location of ['yard','annex']){
  s.targets['make-'+location]={...target('craft',{recipe:'clinic',institution:{id:'hall',wage:0},dc:1}),location,affiliation:{id:'hall',roles:['manager']}};
  s.targets['open-'+location]={location,progress:0,organisation:{id:'hall',kind:'establish-office',variable:true,seconds:3,cost:0,uses:1}};
 }
 s.targets.toAnnex={location:'yard',progress:0,travel:{to:'annex',cost:0,seconds:10}};
 s.targets.doses.location='annex';
 s.targets.unrelated={...structuredClone(s.targets.doses),goods:{...s.targets.doses.goods,item:'ore'}};
 const establish=(location,office)=>{
  const built=act(s,'craft','make-'+location);assert.equal(built.result.status,'committed',JSON.stringify(built.result));
  const facility=built.result.inventory.creation.item;
  const opened=resolve(built.state,{...req(built.state,'establish-office','open-'+location),inputs:{facility,name:location,office}},'player');
  assert.equal(opened.result.status,'committed',JSON.stringify(opened.result));s=opened.state;return facility;
 };
 establish('yard','headquarters');s=step(s,'move','toAnnex');
 const branch=establish('annex','branch');
 const next=n=>institutionalMedicineOptions(n,'a','hall',{item:'dose',amount:1});
 const before=JSON.stringify(s),[action]=next(s);
 assert.equal(action?.targetId,'doses');assert.equal(JSON.stringify(s)===before,true);
 assert.equal(s.organisations.hall.logistics,undefined);
 reject(s,'buy','unrelated','inventory-unavailable');
 const empty=structuredClone(s);delete empty.goods.stocks.shop.dose;
 assert.deepEqual(next(empty),[]);reject(empty,'buy','doses','stock');assert.equal(empty.organisations.hall.logistics,undefined);
 // A supplier can also open the depot with real ingredients. The tool
 // still at headquarters must be bought again for the branch.
 empty.actors.b.location='annex';
 for(const key of ['herbs','tools','brew'])empty.targets[key].location='annex';
 assert.equal(next(empty)[0]?.targetId,'herbs');
 const herbs=step(empty,'buy','herbs');
 assert.equal(next(herbs)[0]?.targetId,'tools');
 const stocked=step(herbs,'buy','tools'),local=stocked.organisations.hall.logistics.depots[branch];
 assert.deepEqual(stocked.goods.stocks[local],{leaf:2,hammer:1});
 const offered=structuredClone(stocked);
 offered.organisations.hall.logistics.offers={parcel:{status:'offered',from:branch,item:'leaf',quantity:1}};
 assert.deepEqual(institutionalMedicineOptions(offered,'b','hall',{item:'dose',amount:1}),[]);
 assert.equal(institutionalMedicineOptions(stocked,'b','hall',{item:'dose',amount:1})[0]?.targetId,'brew');
 const brewed=act(stocked,'craft','brew','b','brewer');
 assert.equal(brewed.result.status,'committed');assert.deepEqual(brewed.state.goods.stocks[local],{hammer:1,dose:1});
 assert.deepEqual(brewed.state.goods.stocks.hall,s.goods.stocks.hall);validate(brewed.state);
 const closed=structuredClone(s);closed.goods.wear={[branch]:equipmentCondition(s,branch).maximum};
 assert.deepEqual(next(closed),[]);reject(closed,'buy','doses','office-unavailable');
 const q=req(s,action.intent,action.targetId),done=resolve(s,q,'player');
 assert.equal(done.result.status,'committed',JSON.stringify(done.result));assert.deepEqual(resolve(done.state,q,'player'),done);
 const depot=done.state.organisations.hall.logistics.depots[branch];
 assert.equal(done.result.inventory.stockOwner,depot);assert.deepEqual(done.state.goods.stocks[depot],{dose:1});
 assert.equal(done.state.goods.stocks.shop.dose,undefined);assert.deepEqual(done.state.goods.stocks.hall,s.goods.stocks.hall);
 assert.equal(done.state.economy.balances.hall,6);validate(done.state);
 const collision=structuredClone(s);collision.world.entities[depot]=structuredClone(s.world.entities.shop);collision.goods.stocks[depot]={};
 assert.deepEqual(next(collision),[]);reject(collision,'buy','doses','inventory-unavailable');
});

test('a studied technique becomes usable in a real design only after successful practice',()=>{
 const s=creationFixture(70,true),d=s.economy.professions.smith;
 const source='fact-wire-setting';
 s.world.facts[source]={kind:'fact',entityId:'shop',text:'Set the channel against the grain.',discovery:'resolved',revision:0};
 s.actors.a.knowledge.push(source);
 d.skills.push('wires');d.techniques={wires:{name:'Channel inlay',source,foundations:{forging:20}}};
 s.targets.setting={location:'yard',progress:0,profession:{profession:'smith',kind:'apprentice',employer:'shop',skill:'wires',
  requiresSkills:[],requiresQualifications:[],wage:0,fee:0,seconds:60,cost:1,reputation:0,uses:2,dc:1,
  development:{skills:['wires'],challenge:35}}};
 const design=s.goods.recipes.design.creation;
 design.skills.push('wires');
 design.recognition={demonstrations:['setting']};
 validate(s);
 reject(s,'craft','createSword','professional-capability');
 const n=step(s,'apprentice','setting');
 const made=act(n,'craft','createSword');
 assert.equal(made.result.success,true,made.result.reason);
 assert.ok(made.result.inventory.mastery.wires);
 assert.equal(made.state.goods.stocks.a[made.result.inventory.creation.item],1);
 validate(made.state);
});
