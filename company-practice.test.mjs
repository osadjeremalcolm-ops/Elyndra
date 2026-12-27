import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createStartingWorld} from './starting-world.mjs';
import {inspectNpcCombatPreparation,resolveCurrent,validate,view} from './engine.mjs';
import {gmContext} from './world-registry.mjs';
import {companyProfile} from './company-practice.mjs';

const initial=createStartingWorld({campaignId:'dock-study',region:'dravaryn',playerName:'Visitor'});
const id='valedorn-ruler',other='valedorn-heir',targetId='field-'+id,discovery='fact-'+targetId;
const request=(s,action)=>({campaignId:s.campaignId,rulesVersion:s.rulesVersion,expectedRevision:s.revision,requestId:'harbour-'+s.revision,...action});
const role=actor=>({
 source:companyProfile(initial,actor).source,role:'Harbour watch coordinator',approach:'rescue',plans:[],
 field:{description:'Trace a stretcher route past the east bollard on the harbour chart.',skill:'observation',
  finding:'The ledge has a narrow gap under the mooring line.',seconds:42,dc:8,motive:'duty',priority:40}
});
const author=(s,rows,extra={})=>request(s,{intent:'gm-register',inputs:{companyPractice:rows,...extra}});
const registration=author(initial,{[id]:role(id)});
const {state:ready,result:receipt}=resolveCurrent(initial,registration,'gm');
assert.equal(receipt.status,'committed',receipt.reason);
const exercise=(s,actorId=id)=>request(s,{intent:'attempt',actorId,targetId});
function reject(s,q,principal='gm'){
 const out=resolveCurrent(s,q,principal);
 assert.equal(out.result.status,'rejected');
 assert.equal(out.state,s);
}
const quote=s=>inspectNpcCombatPreparation(s,id,'gm').company.plans.find(x=>x.targetId===targetId);

test('the GM can prepare an existing person without deciding an outcome or revealing their assignment',()=>{
 reject(initial,registration,'player');
 assert.equal(ready.time,initial.time);assert.equal(ready.rng,initial.rng);
 assert.deepEqual(ready.actors.a,initial.actors.a);
 assert.deepEqual(ready.actors[id].knowledge,initial.actors[id].knowledge);
 assert.deepEqual(ready.actors[id].agency.goals.slice(0,-1),initial.actors[id].agency.goals);
 assert.equal(ready.actors[id].agency.goals.at(-1).targetId,targetId);
 assert.equal(ready.targets[targetId].progress,0);assert.equal(ready.targets[targetId].context.uses,1);
 assert.equal(ready.world.facts[discovery].discovery,'resolved');
 assert.ok(!ready.actors[id].knowledge.includes(discovery));
 assert.equal(resolveCurrent(ready,registration,'gm').state,ready);
 reject(ready,author(ready,{[id]:role(id)}));
 const before=structuredClone(ready);
 const selection={actorIds:[id]};
 assert.throws(()=>gmContext(ready,'player','a',selection),/unauthorized/);
 assert.throws(()=>inspectNpcCombatPreparation(ready,id,'player'),/unauthorized/);
 const brief=gmContext(ready,'gm','a',selection).people.find(x=>x.id===id).company;
 assert.equal(brief.role,role(id).role);assert.equal(brief.approach,'rescue');
 assert.equal(brief.history,ready.world.facts[role(id).source].text);
 brief.plans.length=0;
 const plan=quote(ready);
 assert.ok(plan.ready);assert.equal(plan.seconds,42);assert.equal(plan.description,role(id).field.description);
 assert.deepEqual(ready,before);
 const player=JSON.stringify(view(ready,'a','player'));
 for(const text of [role(id).role,role(id).field.description,role(id).field.finding])assert.ok(!player.includes(text));
});
test('a real check spends time and the single use once, keeps discovery private and invalidates the quote',()=>{
 reject(ready,exercise(ready,other));reject(ready,exercise(ready),'player');
 const q=exercise(ready),{state:s,result:r}=resolveCurrent(ready,q,'gm');
 assert.equal(r.status,'committed');assert.equal(r.success,true);assert.ok(r.check);
 assert.equal(s.time,ready.time+42);assert.equal(r.elapsed,42);assert.equal(s.targets[targetId].context.uses,0);
 assert.ok(s.actors[id].knowledge.includes(discovery));
 assert.ok(!s.actors.a.knowledge.includes(discovery));assert.ok(!s.actors[other].knowledge.includes(discovery));
 assert.equal(quote(s).ready,false);
 assert.equal(resolveCurrent(s,q,'gm').state,s);
 reject(s,exercise(s));validate(s);
});
test('malformed, foreign and mixed company registrations fail atomically',()=>{
 const base=role(other);
 for(const p of [
  {...base,source:role(id).source},
  {...base,plans:[{intent:'attempt',targetId}]},
  {...base,approach:'coerce'}, {...base,field:{...base.field,skill:'instant-victory'}},
  {...base,field:{...base.field,seconds:0}}, {...base,field:{...base.field,success:true}},
  {...base,plans:[{intent:'attempt',targetId:'absent'}]}
 ])reject(ready,author(ready,{[other]:p}));
 reject(initial,author(initial,{a:role(id)}));
 reject(initial,author(initial,{[id]:role(id),[other]:{...base,source:role(id).source}}));
 reject(initial,author(initial,{[id]:role(id)},{facts:{}}));
 assert.ok(!initial.targets[targetId]);assert.ok(!initial.world.facts[discovery]);
 const bad=structuredClone(ready);
 bad.actors[id].agency.companyPractice.source=base.source;
 assert.throws(()=>validate(bad));
});

import {meeting} from './tidevault-fixture.mjs';
import {personalStyleAdjustment} from './npc-combat.mjs';
import {prepareStartingWorld} from './starting-world.mjs';

for(const [key,stage] of Object.entries({martial:24,arcane:20,soul:18,runic:16,dimensional:19,transmutation:17,covenant:15,mysticism:18})){
 test(key+' at its final attainment keeps its actual resources and independent role',()=>{
  const s=meeting(key),a=s.actors.a;
  // Use an unplayed fixture seat as the independent specialist.
  if(s.personas)delete s.personas.a;
  a.controller='world';
  a.agency={personality:structuredClone(initial.actors[id].agency.personality),relationships:{},goals:[],memory:[],consents:[],shareable:[],carePolicy:'open',
   combatTactics:true,routine:{interval:3600,nextAt:s.time+3600}};
  validate(s);
  const before=structuredClone(s),dossier=companyProfile(s,'a');
  const path=dossier.paths.find(x=>x.path===key);
  assert.equal(path.stage,stage);assert.ok(path.practice);assert.ok(path.forms.length||path.development);
  const store=s[key==='soul'?'souls':key].a;
  if(key==='martial')assert.equal(path.practice.available,store.vital);
  if(key==='arcane')assert.equal(path.practice.mana,a.mana);
  if(key==='soul')assert.equal(path.practice.units,store.su);
  if(key==='runic')assert.equal(path.practice.order,store.order);
  if(key==='dimensional')assert.equal(path.practice.resonance,store.sru);
  if(key==='transmutation')assert.equal(path.practice.charge,store.gcu);
  if(key==='covenant')assert.equal(path.practice.resonance,store.cru);
  if(key==='mysticism')assert.equal(path.practice.patron,store.patron);
  assert.deepEqual(s,before);
 });
}
test('a generated ambition informs a preference only when the actor recognises a threat',()=>{
 const s=prepareStartingWorld({campaignId:'private-aim',seed:3454848347,era:'cultivation'}).state;
 const ids=Object.keys(s.actors).filter(k=>k.startsWith('era-master-'));
 assert.ok(ids.length>1);
 const people=gmContext(s,'gm','a',{actorIds:ids}).people.filter(p=>ids.includes(p.id));
 assert.ok(people.every(p=>p.company.source==='fact-'+p.id+'-outlook'&&p.company.plans.some(x=>x.initiative==='npc-turn')));
 assert.ok(new Set(people.map(p=>p.company.role)).size>1);
 const x=people.find(p=>['protect','screen','direct','rescue','supply','contain'].includes(p.company.approach));
 const n=s.actors[x.id].agency,g={targetId:'test-cover'};
 s.targets[g.targetId]={combat:{kind:'team',mode:x.company.approach==='direct'?'opening':'cover'}};
 const awareness={threats:new Set(),history:[]};
 delete n.combatStyle;n.combatTactics=true;
 assert.equal(personalStyleAdjustment(s,x.id,g,awareness),0);
 awareness.threats.add('foe');assert.ok(personalStyleAdjustment(s,x.id,g,awareness)>0);
 n.combatTactics=false;assert.equal(personalStyleAdjustment(s,x.id,g,awareness),0);
});

test('a local novice can look for a named sanctuary without gaining a patron or communion',()=>{
 const s=structuredClone(initial),actorId='power-hearth-worker',site=s.mysticismSites['sacred-site-hearth'];
 const a=s.actors[actorId],source='fact-power-hearth-worker-biography';
 a.knowledge=a.knowledge.filter(k=>k!==site.fact);
 const targetId='walk-to-a-sanctuary';
 const context={actorId,description:'Follow the sound of the iron ladle to the shrine.',cost:0,seconds:90,uses:1,
  dc:1,requiresKnowledge:[source],successFacts:[site.fact]};
 const add=resolveCurrent(s,request(s,{intent:'gm-register',inputs:{targets:{[targetId]:{location:a.location,progress:0,context}}}}),'gm');
 assert.equal(add.result.status,'committed',add.result.detail);
 const run=x=>request(x,{actorId,targetId,intent:'attempt'});
 reject(add.state,run(add.state));
 const next=resolveCurrent(add.state,author(add.state,{[actorId]:{source,approach:'observe',role:'Seeker of a kitchen shrine',plans:[{intent:'attempt',targetId}]}}),'gm');
 assert.equal(next.result.status,'committed',next.result.detail);
 const result=resolveCurrent(next.state,run(next.state),'gm');
 assert.equal(result.result.status,'committed');assert.equal(result.result.elapsed,90);
 assert.ok(result.state.actors[actorId].knowledge.includes(site.fact));
 assert.deepEqual(result.state.mysticism[actorId],s.mysticism[actorId]);
});

test('a lay recipient chooses whether to accept and when to use an offered blessing',()=>{
 const s=meeting('mysticism'),actorId='guild-scholars-leader',site='sacred-site-hearth',a=s.actors[actorId];
 assert.ok(!s.mysticism[actorId]);
 const targetId='hold-the-lamp';
 const context={actorId,description:'Steady the light at the crossing.',cost:0,seconds:5,uses:1,dc:4,requiresKnowledge:[],successFacts:[]};
 const t={location:a.location,progress:0,context,mysticismUse:{site,law:s.mysticismSites[site].law}};
 const add=resolveCurrent(s,request(s,{intent:'gm-register',inputs:{targets:{[targetId]:t}}}),'gm');
 assert.equal(add.result.status,'committed',add.result.detail);
 const offered=add.state;
 (offered.mysticismBlessings??={})[actorId]={status:'offered',source:'a',site,until:offered.time+60,modifier:3};
 validate(offered);
 const options=inspectNpcCombatPreparation(offered,actorId,'gm').company.plans.filter(x=>x.decision&&x.ready);
 assert.deepEqual(options.map(x=>x.decision).sort(),['accept-intercession','decline-intercession']);
 const act=state=>request(state,{actorId,intent:'attempt',targetId});
 reject(offered,act(offered));
 for(const x of options){
  const {state:v,result}=resolveCurrent(offered,request(offered,{actorId,targetId:x.targetId,intent:x.intent}),'gm');
  assert.equal(result.status,'committed');
  if(x.decision==='decline-intercession'){reject(v,act(v));continue;}
  assert.equal(v.mysticismBlessings[actorId].status,'ready');
  const expiring=structuredClone(v);
  expiring.mysticismBlessings[actorId].until=expiring.time+4;
  reject(expiring,act(expiring));
  const used=resolveCurrent(v,act(v),'gm');
  assert.equal(used.result.status,'committed');
  assert.equal(used.state.mysticismBlessings[actorId].status,'spent');
  assert.ok(!used.state.mysticism[actorId]);reject(used.state,act(used.state));
 }
});
