import {test} from 'node:test';
import assert from 'node:assert/strict';
import {contextualWindows,gameplayActionWindows,withWorkshopRecord} from './system-windows.mjs';
import {renderGameplay,renderReceiptPanel} from './gameplay-renderer.mjs';
import {currentFixture,view} from './engine.mjs';
import {ordinaryHuman} from './living-actor.mjs';
import {inspectWorkshop,lockedGameplayOperation,reconcileGameplayState} from './gameplay.mjs';

const method={skill:'private-edge',name:'<Curl of the Reed>',property:'hardness',mastery:71,
 native:{system:'runic',subject:'private-matrix',application:'warm'},before:0,after:33};
const hidden=/private[- ]|<Curl of the Reed>/;
const publicName='&lt;Curl of the Reed&gt;';

test('a workshop quotation shows the selected method and actual cost without predicting the result',()=>{
 const quote={ready:true,intent:'craft',name:'Door hinge',methods:[method],seconds:300,mana:5,nativeWork:{runicMana:3,charge:1,wear:2}};
 const original=structuredClone(quote),response=withWorkshopRecord(quote),html=renderGameplay(response);
 assert.deepEqual(quote,original);
 assert.deepEqual(response.status.windows.map(w=>w.kind),['artifacts']);
 assert.equal(html.split(publicName).length,2);
 for(const s of ['Door hinge','Mastery 71','hardness','Runic warm','Runic charge','Runic wear','Total mana'])assert.ok(html.includes(s),s);
 assert.doesNotMatch(html,hidden);
 assert.doesNotMatch(html,/→/);
 const rows=response.status.windows[0].rows;
 assert.deepEqual(rows.filter(r=>/mana/i.test(r.label)),[{label:'Total mana',value:5,unit:'MU'}]);
 const physical=withWorkshopRecord({ready:true,intent:'craft',inputs:{physicalDesign:{name:'Gate hinge'}},methods:[method],manaCost:0});
 assert.ok(renderGameplay(physical).includes('Gate hinge'));
 assert.equal(physical.status.windows[0].rows.find(r=>r.label==='Total mana').value,0);
 for(const x of [{ready:false},{intent:'appraise'},{methods:[]},{methods:[{skill:'private-edge'}]}]){
  const ordinary={...quote,...x};
  assert.equal(withWorkshopRecord(ordinary),ordinary);
 }
});

test('item details show only disclosed measurements and the maker receipt remains replay-safe',()=>{
 const creation={item:'hinge',design:'gate',quality:72,methods:[method,{skill:'private-twist',name:'Roll and turn',property:'toughness',mastery:45,before:107}]};
 const v={revision:8,time:300,inventory:[{item:'hinge',name:'Gate hinge',quantity:1,creation}]};
 const receipt={revision:8,status:'committed',elapsed:300,success:true,inventory:{kind:'craft',creation,items:{hinge:1}}};
 const before=structuredClone(receipt);
 const result={status:'committed',current:{},receiptRevision:8,action:gameplayActionWindows(receipt)};
 const record=kind=>renderGameplay({status:contextualWindows(v,{records:[kind]})});
 for(const html of [record('inventory'),record('artifacts'),renderReceiptPanel(result)]){
  assert.equal(html.split(publicName).length,2);
  assert.match(html,/hardness 0 → 33/);
  assert.match(html,/Roll and turn/);
  assert.doesNotMatch(html,/107/);
  assert.doesNotMatch(html,hidden);
 }
 assert.equal(renderReceiptPanel(result,{afterReceiptRevision:8}),'');
 assert.doesNotMatch(JSON.stringify(gameplayActionWindows({...receipt,success:false})),/Curl of the Reed/);
 assert.deepEqual(receipt,before);
});

function forge(){
 const s=currentFixture('forge');
 s.world={gm:'gm',entities:{guild:{name:'Foundry',kind:'site',summary:'A smithy.',links:[],revision:0}},
  facts:{'fact-pattern':{entityId:'guild',kind:'fact',text:'A gradual turn.',discovery:'resolved',revision:0}}};
 const skills=['forging','private-edge'];
 const techniques={'private-edge':{name:'Curl of the Reed',source:'fact-pattern',foundations:{forging:20}}};
 s.economy={balances:{a:10},masteryCurve:2,professions:{smithing:{skills,qualifications:[],techniques,levels:[{cp:0,title:'Smith'}]}}};
 const actor=s.actors.a;
 actor.living=ordinaryHuman('Worker');
 actor.attribute=50;
 s.actors.buyer={...structuredClone(actor),controller:'customer'};
 s.economy.balances.buyer=1;
 actor.knowledge.push('fact-pattern');
 actor.career={smithing:{skills:[...skills],mastery:{forging:55,'private-edge':46},cp:0,reputation:1,qualifications:[]}};
 const material={grade:4,rarity:'uncommon',purity:90,condition:100,origin:'Ironworks',form:'refined',properties:{hardness:110},traits:[]};
 const creation={profession:'smithing',skills:[...skills],properties:{hardness:['iron']},challenge:80,methods:[{skill:'private-edge',property:'hardness'}]};
 s.goods={items:{iron:{name:'Iron strip',kind:'material',material},hinge:{name:'Gate hinge',kind:'tool'}},
  stocks:{a:{iron:3},buyer:{iron:1}},recipes:{hinge:{inputs:{iron:1},outputs:{hinge:1},tools:{},failure:{},creation}}};
 s.targets.forge={location:'yard',progress:0,goods:{kind:'craft',recipe:'hinge',seconds:60,cost:0,uses:3,dc:1}};
 const q={requestId:'hinge',campaignId:s.campaignId,expectedRevision:s.revision,actorId:'a',intent:'craft',targetId:'forge',rulesVersion:s.rulesVersion};
 return {s,q};
}

test('workshop reads and committed craft history agree on the name and preserve measured properties',()=>{
 const {s,q}=forge();
 const before=JSON.stringify(s),quote=inspectWorkshop({text:before},s.campaignId,'player','a','forge');
 const novice=inspectWorkshop({text:before},s.campaignId,'customer','buyer','forge');
 assert.equal(novice.ready,false);
 assert.doesNotMatch(JSON.stringify(novice),/private[- ]edge|fact-pattern|Curl of the Reed/);
 assert.equal(quote.ready,true,quote.reason);
 const preview=renderGameplay(quote);
 assert.match(preview,/Curl of the Reed/);
 assert.doesNotMatch(preview,/→|private[- ]edge|fact-pattern/);
 assert.equal(JSON.stringify(s),before);
 const options={worldTurns:0};
 const {state,result}=lockedGameplayOperation(s,q,'player',options);
 assert.equal(result.status,'committed',result.reason);
 const made=state.history.hinge.result.inventory.creation;
 const {before:initial,after:final}=made.methods[0];
 assert.ok(final>initial);
 assert.equal(final,made.properties.hardness);
 const log=reconcileGameplayState(state,q,'player',options);
 const item=contextualWindows(view(state,'a','player'),{records:['inventory']});
 for(const html of [renderReceiptPanel(log),renderGameplay({status:item})]){
  assert.match(html,/Curl of the Reed/);
  assert.ok(html.includes('hardness '+initial+' → '+final));
  assert.doesNotMatch(html,/private[- ]edge|fact-pattern/);
 }
 // Place the finished item in another holder's inventory in this fixture.
 state.goods.stocks.buyer[made.item]=state.goods.stocks.a[made.item];
 delete state.goods.stocks.a[made.item];
 const buyer=view(state,'buyer','customer');
 assert.ok(buyer.inventory.some(x=>x.item===made.item));
 assert.doesNotMatch(JSON.stringify(buyer.inventory),/private[- ]edge|fact-pattern|methodReceipt|Curl of the Reed/);
 assert.doesNotMatch(renderGameplay({status:contextualWindows(buyer,{records:['inventory']})}),/Curl of the Reed/);
});

test('learning from a failed craft uses the technique name and reports no item or property improvement',()=>{
 const {s,q}=forge();
 s.targets.forge.goods.dc=9;
 s.actors.a.attribute=0;
 s.actors.a.proficiency=0;
 const {state,result}=lockedGameplayOperation(s,q,'player',{worldTurns:0});
 assert.equal(result.status,'committed',result.reason);
 const receipt=state.history.hinge.result;
 assert.equal(receipt.success,false);
 assert.equal(receipt.inventory.creation,undefined);
 assert.equal(receipt.inventory.methods[0].name,'Curl of the Reed');
 assert.equal(receipt.inventory.methods[0].after,undefined);
 const html=renderReceiptPanel(result);
 assert.match(html,/Curl of the Reed · learning from failure/);
 assert.doesNotMatch(html,/private[- ]edge|fact-pattern|Creation completed|hardness [0-9]+ →/);
});
