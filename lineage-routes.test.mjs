import test from 'node:test';
import assert from 'node:assert/strict';
import {resolve,validate,view,nativeProgressionOptions} from './engine.mjs';
import {lineageGuide} from './lineage-guide.mjs';
import {runGmBatch} from './gm-turn.mjs';
import {q,step,ready,liveArcaneSetup} from './arcane-test-fixture.mjs';
import {gmLineage,context,teach} from './lineage-test-fixture.mjs';
import {drawD20} from './contextual-checks.mjs';
import {inheritedScale} from './inherited-might.mjs';

const id='arcane-heritage-affinity-rare',moon='arcane-heritage-mana-architecture-heavenly';
const setup=()=>liveArcaneSetup('SS',{trait:id,focus:'affinity'});
const read=s=>lineageGuide(s,'a').inheritances[0].awareness;
const trait=s=>s.actors.a.living.development.constitutions[0];
const cue={intent:'cultivate-arcane',kind:'stimulated',targetId:'study-flame',basis:'The lamp holds an ancestral spark responsive to the exercise.'};
const judgement=fields=>({lineageJudgement:{actorId:'a',trait:id,...fields}});
const hidden=(x,k=id)=>assert.equal(JSON.stringify(x).includes(k),false);
const initiation=s=>nativeProgressionOptions(s,'a','player').find(x=>x.kind==='awaken');

test('A contextual external stimulus is a single private consequence, never a second action or a free invocation',()=>{
 const origin=step(setup(),'ignite'),plain=step(origin,'study-flame');
 const s=context(origin,id,cue),before=JSON.stringify(s),request=q(s,cue.targetId);
 const r=resolve(s,request,'player'),n=r.state,info=read(n);
 assert.equal(JSON.stringify(s),before);
 assert.equal(info.state,'awakened');assert.equal(info.last.route,'stimulated');
 assert.equal(info.identified,false);assert.equal(info.controlled,false);assert.equal(info.method,false);
 assert.equal(info.last.roll,null);assert.equal(n.rng,plain.rng);
 assert.deepEqual(n.actors.a.knowledge,origin.actors.a.knowledge);
 assert.equal(n.time,plain.time);assert.deepEqual(n.arcane.a,plain.arcane.a);
 assert.equal(n.actors.a.mana,plain.actors.a.mana);assert.equal(n.lineageCues,undefined);
 assert.ok(inheritedScale(n,'a','arcane',trait(n)).releasePercent>0);
 hidden(r.result);hidden(view(n,'a','player'));hidden(nativeProgressionOptions(n,'a','player'));
 const stored=JSON.parse(JSON.stringify(n));validate(stored);
 const repeat=resolve(stored,request,'player');assert.deepEqual(repeat.state,n);
 const report=runGmBatch(s,{campaignId:s.campaignId,actorId:'a',expectedRevision:s.revision,
  steps:[{action:request,principal:'player',options:{worldTurns:0}}]}).result;
 assert.equal(report.steps[0].privateGM.lineage[0].trait,id);
 hidden(report.steps[0].action);assert.equal(report.stop,'interruption');
});

test('GM deferral preserves a real proof, then informed initiation, identification and control require independent evidence',()=>{
 let s=liveArcaneSetup('SS',{trait:moon,focus:'mana-architecture',evolution:2,steep:true});
 for(const k of ['ignite','channel-1','node-1'])s=step(s,k);
 const trial=context(s,moon,{...cue,targetId:'junction-1',kind:'defer',basis:'A sealed practice chamber dampens resonance.'});
 s=step(trial,'junction-1');
 assert.equal(read(s).state,'dormant');assert.equal(initiation(s),undefined);
 assert.equal(resolve(s,q(s,'express'),'player').result.status,'rejected');
 s=teach(s,moon);
 assert.equal(read(s).method,true);assert.equal(read(s).identified,false);
 const r=resolve(s,q(s,'express'),'player');s=r.state;hidden(r.result,moon);
 assert.equal(read(s).last.route,'deliberate');assert.equal(read(s).state,'awakened');
 const offer=s=>nativeProgressionOptions(s,'a','player').find(x=>x.kind==='invoke-arcane-wonder');
 const blind=s;
 s=teach(s,moon,'identify');
 assert.equal(read(s).identified,true);assert.equal(read(s).controlled,false);
 assert.equal(view(s,'a','player').inheritances[0].id,moon);assert.equal(offer(s),undefined);
 const reason={actorId:'a',kind:'control',trait:moon,basis:'A diagnostic name alone cannot show control.',fact:s.lineageAwareness.a[moon].identification};
 assert.equal(gmLineage(s,{lineageJudgement:reason}).result.status,'rejected');
 s=teach(s,moon,'control');assert.equal(read(s).controlled,true);
 const power=offer(s);assert.ok(power);
 assert.equal(resolve(blind,q(blind,power.targetId),'player').result.status,'rejected');validate(s);
});

test('Unready bearers may stir. Rejected input, distant sites, mismatches and a private GM reading award nothing',()=>{
 const s=setup(),base=JSON.stringify(s);
 for(const bad of [{...cue,targetId:'missing'},{...cue,adjustment:4},{...cue,success:true},
  {...cue,kind:'force'},{...cue,intent:'wait'},{kind:'instruction',basis:cue.basis,fact:'fact-manual'}])
  assert.equal(gmLineage(s,judgement(bad)).result.status,'rejected');
 assert.equal(gmLineage(s,judgement(cue),'gm-register','player').result.status,'rejected');
 assert.equal(read(s).state,'dormant');assert.equal(JSON.stringify(s),base);
 const mismatch=step(context(s,id,cue),'ignite');assert.equal(read(mismatch).cue,undefined);
 assert.equal(read(step(mismatch,'study-flame')).state,'dormant');
 const sign=step(context(s,id,{...cue,targetId:'ignite'}),'ignite');
 assert.equal(read(sign).state,'stirring');assert.equal(trait(sign).expression,'dormant');
 assert.equal(read(sign).last.roll,undefined);assert.equal(initiation(sign),undefined);
 const second=step(context(sign,id,{...cue,kind:'stir'}),'study-flame');
 assert.equal(read(second).state,'stirring');assert.equal(read(second).method,false);validate(second);
});

test('An uncertain response draws once after normal payment. Failed and successful rolls survive replay',()=>{
 const initial=step(setup(),'ignite'),outcomes=new Set();
 for(let seed=1;seed<=50&&outcomes.size<2;seed++){
  const s=context(initial,id,{...cue,adjustment:2});
  s.actors.a.attribute=10;s.actors.a.proficiency=0;s.rng=seed;
  const control=structuredClone(s);delete control.lineageCues;
  const request=q(s,'study-flame'),base=resolve(control,request,'player').state;
  const r=resolve(s,request,'player');if(!r.result.success)continue;
  const last=read(r.state).last,expected=drawD20(base);
  assert.equal(last.dc,10);assert.equal(last.roll,expected);assert.equal(base.rng,r.state.rng);
  assert.equal(last.outcome,expected>=last.dc?'awakened':'stirring');
  assert.equal(resolve(r.state,request,'player').state.rng,r.state.rng);
  const corrupt=structuredClone(r.state);corrupt.lineageAwareness.a[id].last.roll=null;
  assert.throws(()=>validate(corrupt),/certain awakening/);
  outcomes.add(last.outcome);validate(r.state);
 }
 assert.deepEqual(outcomes,new Set(['stirring','awakened']));
});

test('Independent NPCs consider deliberate initiation only after learning how',()=>{
 const s=ready(setup());
 Object.assign(s.actors.a,{controller:'world',agency:{personality:{ambition:60,diligence:50,caution:80,compassion:40,sociability:50},
  relationships:{},goals:[],memory:[],consents:[],shareable:[],carePolicy:'never'}});
 const decide=s=>resolve(s,q(s,'a','npc-turn'),'world');
 const untrained=decide(s);assert.equal(untrained.result.status,'committed');assert.notEqual(untrained.result.npcAction.targetId,'express');
 const trained=teach(s,id),r=decide(trained);
 assert.equal(r.result.npcAction.targetId,'express');assert.equal(read(r.state).last.route,'deliberate');
 assert.equal(read(r.state).identified,false);assert.ok(r.state.actors.a.mana<trained.actors.a.mana);
 assert.deepEqual(s.actors.a.knowledge,untrained.state.actors.a.knowledge);validate(r.state);
});
