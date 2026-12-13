import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createStartingWorld} from './starting-world.mjs';
import {resolve,validate,view,currentRulesReason} from './engine.mjs';
import {historicalSoul,prepareSoul} from './soul.mjs';
import {soulFoundation} from './world-native-integration.mjs';
const make=progressionDifficulty=>createStartingWorld({campaignId:'soul-anatomy-'+progressionDifficulty,playerName:'Mira',region:'elaris',creation:{origin:'commoner',discipline:'soul'},progressionDifficulty});
function step(s,name){
 const targetId='elaris-soul-'+name;
 const r=resolve(s,{requestId:'anatomy-'+s.revision+'-'+name,campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,actorId:'a',intent:'cultivate-soul',targetId},'player');
 assert.equal(r.result.status,'committed',JSON.stringify(r.result));assert.equal(r.result.success,true,JSON.stringify(r.result));return r.state;
}
test('high Soul proof demands real expanded architecture even after the study benchmark is complete',()=>{
 let s=make('high');s.actors.a.attribute=100;
 s=step(s,'awaken');s=step(s,'meditate');
 const law=s.soulLaws[s.souls.a.law],proof=s.targets['elaris-soul-perceive'];
 // Isolate the structural gate with a completed study benchmark. The
 // transformation and all four facet openings still use the real resolver.
 s.souls.a.perception=law.perception;validate(s);
 for(const i of [1,2])s=step(s,'facet-'+i);
 assert.equal(prepareSoul(s,{actorId:'a'},proof).reason,'soul-capability');
 assert.deepEqual(view(s,'a','player').soul.nextAnatomy,{group:'facet',required:4,formed:2});
 for(const i of [3,4]){s=step(s,'meditate');s=step(s,'facet-'+i);}
 assert.ok(!prepareSoul(s,{actorId:'a'},proof).reason);
 s=step(s,'perceive');assert.equal(s.souls.a.proofs.length,2);
 assert.deepEqual(view(s,'a','player').soul.nextAnatomy,{group:'facet',required:8,formed:4});validate(s);
});
test('historical authoring under current Soul law uses identical thresholds and prerequisite links; old anatomy is isolated',()=>{
 {
  let s=make('high');s.actors.a.attribute=100;s=step(s,'awaken');
  for(let stage=1;stage<=8;stage++){
   s.souls.a=historicalSoul(s,'a',{stage});validate(s);
   assert.equal(s.souls.a.proofs.length,stage);
   if(stage===2)assert.equal(s.souls.a.open.filter(k=>k.startsWith('facet-')).length,4);
   if(stage===8)assert.equal(s.souls.a.open.filter(k=>k.startsWith('anchor-')).length,48);
  }
  const oldLaw=soulFoundation({progressionDifficulty:'standard'})[1].soulLaws['foundation-soul'];
  const old={actors:{a:s.actors.a},souls:{a:{law:'historical'}},soulLaws:{historical:oldLaw},embodiedAscension:true};
  assert.equal(currentRulesReason(old),'legacy-native-law');
  assert.equal(historicalSoul(old,'a',{stage:2,coherence:100}).open.filter(k=>k.startsWith('facet-')).length,2);
  assert.equal(historicalSoul(old,'a',{stage:8,coherence:100}).open.filter(k=>k.startsWith('anchor-')).length,6);
 }
});
test('independent starting Soul student has ordinary opportunities for the expanded first proof',()=>{
 {
  const s=make('high'),goals=s.actors['elaris-student-1'].agency.goals;
  const facets=goals.filter(g=>/^soul-facet-\d+$/.test(g.id));
  assert.equal(facets.length,4);
  for(const g of facets){assert.equal(g.done,false);assert.equal(s.targets[g.targetId].soul.kind,'open-structure');}
  assert.equal(s.souls['elaris-student-1'].proofs.length,0);
 }
});
