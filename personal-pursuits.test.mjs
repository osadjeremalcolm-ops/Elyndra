import test from 'node:test';
import assert from 'node:assert/strict';
import {prepareStartingWorld} from './starting-world.mjs';
import {gmContext} from './world-registry.mjs';
import {resolveCurrent,validate} from './engine.mjs';
import {YEAR} from './species.mjs';
const seed=3454848347;
const make=()=>prepareStartingWorld({campaignId:'pursuits',seed,era:'cultivation'}).state;
const request=(s,id)=>({campaignId:s.campaignId,rulesVersion:s.rulesVersion,actorId:id,targetId:id,
 requestId:'try-'+id+'-'+s.revision,expectedRevision:s.revision,intent:'npc-turn'});

test('private aims, craft, an actual colleague and independent decisions survive generation and replay',()=>{
 const s=make(),ids=Object.keys(s.actors).filter(k=>k.startsWith('era-master-'));
 s.time=Math.max(...ids.map(id=>s.actors[id].agency.routine.nextAt));
 validate(s);
 const query={actorIds:ids,combat:true},before=JSON.stringify(s);
 assert.throws(()=>gmContext(s,'player','a',query),/unauthorized/);
 const c=gmContext(s,'gm','a',query),goals=new Set(),skills=new Set(),behaviours=new Set();
 for(const id of ids){
  const a=s.actors[id],p=c.people.find(x=>x.id===id);
  const goal=a.agency.goals.find(g=>g.id.startsWith('pursue-'));
  const t=s.targets[goal.targetId].context;
  assert.ok(a.agency.goals.some(g=>g.id==='daily-duty'));
  assert.ok(p.practiceContext?.some(x=>x.estimatedStage>=x.currentStage));
  assert.equal(p.direction.moves[0].action,t.description);
  assert.deepEqual(p.direction.moves[0].learnt,[]);
  assert.ok(a.knowledge.includes(goal.requiresKnowledge));
  assert.ok(!a.agency.shareable.includes(goal.requiresKnowledge));
  assert.ok(!s.actors.a.knowledge.includes(goal.requiresKnowledge));
  assert.ok(!a.knowledge.includes(t.successFacts[0]));
  const peer=Object.keys(a.agency.relationships).find(x=>x.startsWith('seeded-native-'));
  assert.ok(peer&&a.knowledge.includes('fact-'+peer+'-guild-contact'));
  goals.add(goal.id);skills.add(t.check.skill);
  for(const k of Object.keys(s.martial?.[id]?.depth?.techniques??{})){
   const m=s.martialTechniques[k];
   if(m.personalBlade===id)behaviours.add(m.bodyForm?.focus??'blade');
  }
 }
 assert.equal(goals.size,ids.length);assert.ok(skills.size>5);
 assert.deepEqual(behaviours,new Set(['blade','guard','stride']));
 assert.equal(JSON.stringify(s),before);
 // Resolve different people in one chronology. Each opportunity gets
 // one try. A miss exhausts that opening without resolving the aspiration.
 let v=s;
 const decisions=new Set();
 for(const id of ids){
  const q=request(v,id),{state:n,result:r}=resolveCurrent(v,q,'world');
  assert.equal(r.status,'committed',r.detail);assert.ok(r.elapsed>0);
  assert.deepEqual(resolveCurrent(n,q,'world').result,r);
  const g=v.actors[id].agency.goals.find(g=>g.id.startsWith('pursue-'));
  if(r.npcAction.intent==='work')decisions.add('work');
  if(r.npcAction.targetId===g.targetId){
   const t=v.targets[g.targetId].context,fact=t.successFacts[0];
   assert.ok(!n.actors.a.knowledge.includes(fact));
   assert.equal(n.actors[id].knowledge.includes(fact),r.success);
   assert.equal(n.targets[g.targetId].context.uses,0);
   assert.equal(r.elapsed,t.seconds);
   const move=gmContext(n,'gm','a',{actorIds:[id]}).people.find(p=>p.id===id).direction.moves[0];
   assert.deepEqual(move.learnt,r.success?[fact]:[]);
   assert.equal(move.outcome,r.success?'discovered':'missed');
   decisions.add(move.outcome);
  }
  v=n;
  if(decisions.size===3)break;
 }
 validate(v);
 assert.deepEqual(decisions,new Set(['work','missed','discovered']));
});

test('fresh stock roles can differ in age, private interests and temperament',()=>{
 const s=make();
 for(const pattern of [/^guild-.*-leader$/,/^[a-z]+-professor$/,/^power-.*-worker$/]){
  const ids=Object.keys(s.actors).filter(id=>pattern.test(id)&&s.world.facts['fact-'+id+'-outlook']);
  assert.ok(ids.length>=5);
  assert.ok(new Set(ids.map(id=>Math.floor(s.lifecycles[id].ageSeconds/YEAR))).size>=3);
  assert.equal(new Set(ids.map(id=>JSON.stringify(s.actors[id].agency.personality))).size,ids.length);
  assert.ok(ids.every(id=>!s.actors[id].agency.shareable.includes('fact-'+id+'-outlook')));
 }
});
