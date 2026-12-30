import {test} from 'node:test';
import assert from 'node:assert/strict';
import {currentFixture} from './engine.mjs';
import {ordinaryHuman} from './living-actor.mjs';
import {emptyWorld} from './world-registry.mjs';
import {runGmBatch,reconcileGmBatch} from './gm-turn.mjs';
import {gameplayActionWindows} from './system-windows.mjs';
import {renderReceiptPanel,renderGameplay} from './gameplay-renderer.mjs';

function classroom(){
 const s=currentFixture('training');s.world=emptyWorld('gm');s.actors.a.living=ordinaryHuman('Apprentice');
 const scope={campaignId:s.campaignId,rulesVersion:s.rulesVersion},steps=[],targets={};
 for(const skill of ['balance','observation']){
  targets[skill]={location:'yard',progress:0,context:{actorId:'a',cost:0,uses:1,requiresKnowledge:[],successFacts:[],dc:5,seconds:10,
   check:{skill,effort:skill==='balance'?'moderate':'none'},description:'Alternate returns over a stone'}};
  steps.push({principal:'player',action:{...scope,actorId:'a',intent:'attempt',requestId:'try-'+skill,targetId:skill},options:{worldTurns:0}});
 }
 steps.unshift({principal:'gm',action:{...scope,intent:'gm-register',requestId:'start',inputs:{targets}}});
 const batch={campaignId:s.campaignId,expectedRevision:0,actorId:'a',steps};
 return {...runGmBatch(s,batch),batch};
}

test('LC-01 bundles earned practice using only player receipts after GM batch transport and reconciliation',()=>{
 const {state,result,batch}=classroom(),snapshot=JSON.stringify(state);
 const visible=JSON.parse(JSON.stringify(result));
 const html=renderReceiptPanel(visible);
 assert.equal(result.status,'committed');
 assert.equal(visible.steps.filter(s=>s.playerReceipt).length,2);
 assert.match(html,/balance/);assert.match(html,/observation/);
 assert.match(html,/\.elyndra-receipt \.record\s*\{[^}]*#141220/);
 assert.match(html,/\.elyndra-receipt \.frond\+\.frond/);
 assert.doesNotMatch(html,/(?:^|[{}])\s*(?:body|:root|main|summary|details)\s*\{/);
 assert.equal(html.match(/class="seal"/g)?.length,1);
 assert.equal(html.match(/class="frond"/g)?.length,2);
 assert.equal(html.match(/<details/g)?.length,2);
 assert.equal(html.match(/class="gain"/g)?.length,2);
 assert.match(html,/2 \/ 3/);
 assert.doesNotMatch(html,/Alternate returns|requestId|<script|<form/);
 assert.equal(renderReceiptPanel(JSON.parse(JSON.stringify(reconcileGmBatch(state,batch,'gm')))),html);
 const part=renderReceiptPanel(visible,{afterReceiptRevision:2});
 assert.match(part,/observation/);assert.doesNotMatch(part,/data-receipt-revision="2"/);
 assert.equal(renderReceiptPanel(visible,{afterReceiptRevision:3}),'');
 assert.equal(JSON.stringify(state),snapshot);
});

const player=(extras,revision=4)=>({status:'committed',current:{revision,location:'yard',status:{windows:[]}},receiptRevision:revision,
 action:gameplayActionWindows({status:'committed',revision,elapsed:15,success:true,...extras})});
test('LC-01 uses one frame and different engravings for the eight native receipts in chat and the local view',()=>{
 const seals=new Set();
 for(const key of ['cultivation','arcaneCultivation','runicCultivation','soulCultivation','dimensional','transmutation','covenant','mysticism']){
  const change=key==='cultivation'?{kind:'condition',trainingDelta:4}:key==='mysticism'?{kind:'study-liturgy',liturgyGain:4}:{kind:'study',studyDelta:4};
  const result=player({[key]:change,staminaDelta:-1});
  const html=renderReceiptPanel(result),frame=html.match(/<section class="record [\s\S]+?<\/section>/)?.[0];
  assert.ok(frame,key);assert.ok(renderGameplay(result).includes(frame),key);
  assert.equal(html.match(/class="seal"/g)?.length,1,key);
  seals.add(frame.match(/<svg class="seal".*?<\/svg>/)[0]);
  assert.match(frame,/\+4/);assert.match(frame,/Stamina/);assert.match(frame,/-1/);assert.match(frame,/<details/);
  assert.doesNotMatch(frame,/class="attainment"/);
 }
 assert.equal(seals.size,8);
});

test('LC-01 keeps professional gains, costs and setbacks while discarding private fields',()=>{
 const result=player({success:false,occupation:{skill:'hand-<script>',cpDelta:3,mastery:{forging:{before:1,after:1,experience:{earned:2}}}}});
 const html=renderReceiptPanel(result);
 assert.match(html,/Attempt unsuccessful/);assert.match(html,/Professional work/);assert.doesNotMatch(html,/Professional progress|\bCP\b/);assert.match(html,/learning from failure/);
 assert.match(html,/SXP/);assert.match(html,/hand &lt;script&gt;/);
 assert.doesNotMatch(html,/<script>/);
 const {current,...own}=result;
 const privateStep=player({occupation:{skill:'SECRET',cpDelta:7}},7);
 const batch={status:'committed',steps:[
  {...own,playerReceipt:true,practiceReview:[{name:'SECRET'}]},
  {...privateStep,npcAction:{}},privateStep,{...privateStep,playerReceipt:true,status:'rejected'},
  {...privateStep,world:{registered:'SECRET'}}],grounding:'SECRET'};
 assert.equal(renderReceiptPanel(batch),html);
 assert.equal(renderReceiptPanel({...batch,status:'unconfirmed'}),'');
 assert.equal(renderReceiptPanel(player({social:{dialogue:{reply:'SECRET'}}})),'');
 assert.equal(renderReceiptPanel(own),'');
});

test('a personal training receipt can include a native lesson with no implicit advancement',()=>{
 for(const change of [
  {martialConditioning:{tissue:'flesh',trainingDelta:2,benchmark:80,training:25}},
  {spiritualInsight:{study:'perception',gain:2,benchmark:80,value:25}}
 ]){
  const html=renderReceiptPanel(player(change));
  assert.match(html,/25 \/ 80/);assert.match(html,/\+2/);assert.doesNotMatch(html,/class="attainment"/);
 }
});

test('one activity overview retains per-action disclosures and skips earlier receipts after cursor',()=>{
 const first=player({occupation:{cpDelta:2,skill:'first'}},10);
 const later=player({occupation:{cpDelta:4,skill:'later'}},13);
 const result={...first,activity:{completed:2,requested:2,elapsed:30,stop:'step-limit',actions:[first,later],
  totals:{successful:2,failed:0,rows:[{label:'Work achieved',value:'+6'}]}}};
 const all=renderReceiptPanel(result);
 assert.match(all,/Work achieved/);assert.match(all,/Action records/);
 assert.equal(all.match(/data-receipt-revision="10"/g)?.length,1);
 const partial=renderReceiptPanel(result,{afterReceiptRevision:10});
 assert.doesNotMatch(partial,/Work achieved|data-receipt-revision="10"/);assert.match(partial,/later/);
 assert.equal(renderReceiptPanel(result,{afterReceiptRevision:13}),'');
});
