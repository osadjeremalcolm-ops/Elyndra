import test from 'node:test';
import assert from 'node:assert/strict';
import {resolveCurrent,resolveGenesisDefinition,validate} from './engine.mjs';
import {estateWorld,scope,step} from './estate-charters.fixture.mjs';
import {archaeologyBatches} from './starting-world-archaeology.mjs';
import {fieldChoices} from './legacy-expeditions.mjs';

// Supply the actual Valedorn field work to a small world. Its regular
// archaeologist and the buyer play no role in the third traveller's visit.
function expedition(){
 const entity=(kind,name,summary=name,links=[])=>({kind,name,summary,links});
 const [b]=archaeologyBatches({
  batch:()=>({actors:{},facts:{},entities:{},targets:{},stocks:{}}),
  entity,link:(kind,id)=>({kind,id}),fact:(entityId,text)=>({kind:'fact',entityId,text}),
  career:()=>({}),person:(b,{id})=>{b.actors[id]={agency:{goals:[]}}},
  route:(location,to,seconds)=>({location,progress:0,travel:{to,cost:0,seconds,requires:['walk']}})
 });
 b.entities['valedorn-ruin']=entity('ruin','Old Sluice');
 for(const [id,t] of Object.entries(b.targets))
  if(t.location==='valedorn-capital'||id.includes('archaeologist-'))delete b.targets[id];
 delete b.actors;
 const s=estateWorld();
 Object.assign(s.actors.d,{location:'valedorn-ruin',attribute:100,mana:100});
 const n=resolveGenesisDefinition(s,{...scope(s),intent:'gm-register',inputs:b},'gm').state;
 validate(n);return n;
}
test('A third explorer can document the real chamber once and competes for the same single relic',()=>{
 let s=expedition();
 const take=(intent,targetId)=>{
  const r=step(s,{actorId:'d',intent,targetId});s=r.state;return r.result;
 };
 const refuse=(intent,targetId)=>{
  const r=resolveCurrent(s,{...scope(s),actorId:'d',intent,targetId},'d');
  assert.equal(r.result.status,'rejected');assert.equal(r.state,s);
 };
 const choose=task=>fieldChoices(s,'d').find(o=>o.task===task);
 const careful=choose('careful');
 assert.equal(careful.seconds,7200);
 assert.ok(choose('survey').hazard);
 assert.equal(choose('record'),undefined);
 refuse('move','valedorn-ruin-enter');
 const survey=take('attempt',careful.targetId);
 assert.equal(survey.elapsed,7200);assert.equal(survey.manaDelta,-2);
 assert.equal(s.targets['valedorn-ruin-a-careful'].context.uses,1);
 assert.equal(s.targets[careful.targetId].context.uses,0);
 assert.ok(!s.actors.a.knowledge.includes('fact-valedorn-ruin-chamber-access'));
 refuse('attempt',careful.targetId);
 take('move','valedorn-ruin-enter');
 refuse('gather','valedorn-ruin-recover');
 const record=choose('record');
 take('attempt',record.targetId);
 refuse('attempt',record.targetId);
 take('gather','valedorn-ruin-recover');
 refuse('gather','valedorn-ruin-recover');
 assert.equal(s.goods.stocks.d['crownfall-seal'],1);
 assert.equal(s.goods.stocks['valedorn-ruin-cache']['crownfall-seal'],undefined);
 validate(JSON.parse(JSON.stringify(s)));
});
