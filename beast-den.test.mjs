import assert from 'node:assert/strict';
import {test} from 'node:test';
import {gmPlayerStep} from './gameplay.mjs';
import {createStartingWorld} from './starting-world.mjs';
import {resolveCurrent,validate,beastDevelopment} from './engine.mjs';
import {denCareTarget,denManaCapacity,beastPlan,independentBeastAction} from './beast-advancement.mjs';
import {prepareCare,validateCare} from './physical-health.mjs';
const base=createStartingWorld({campaignId:'den',region:'dravaryn',playerName:'Visitor'});
const id='leviathan-nhalor';
const rest=(s,key=id)=>beastDevelopment(s,key)?.options.find(o=>o.kind==='den-rest');
const ask=(s,q)=>({campaignId:s.campaignId,rulesVersion:s.rulesVersion,expectedRevision:s.revision,requestId:'den-'+s.revision,...q});
const action=(s,{actorId,intent,targetId})=>ask(s,{actorId,intent,targetId});
function attained(band){
 if(!band)return structuredClone(base);
 const fact='fact-den';
 const r=resolveCurrent(base,ask(base,{intent:'gm-register',inputs:{
  facts:{[fact]:{kind:'fact',discovery:'narrative',entityId:'person-'+id,text:'An old trench hunter practised on each rising tide.'}},
  beastHistory:{[id]:{band,...(band>=2?{branch:'shelter'}:{}),form:'worldtide-leviathan',fact}}
 }}),'gm');
 assert.equal(r.result.status,'committed');return r.state;
}
test('Instinct through the last band can rest at home without an advancement, free refill or second payment',()=>{
 for(let band=0;band<=8;band++){
  const s=attained(band),a=s.actors[id];
  assert.equal(a.mana,220);assert.equal(rest(s),undefined);
  a.mana=band?217:180;
  const before=a.mana,q=action(s,rest(s)),r=resolveCurrent(s,q,'gm');
  assert.equal(r.result.status,'committed');
  assert.equal(r.result.beastRise.kind,'den-rest');assert.equal(r.result.elapsed,1800);
  assert.equal(r.state.time,s.time+1800);assert.equal(r.result.roll,null);
  assert.equal(r.state.actors[id].mana,Math.min(220,before+25));assert.equal(a.mana,before);
  assert.equal(r.result.health.manaDelta,Math.min(220-before,25));
  assert.deepEqual(r.state.beastAscents,s.beastAscents);
  assert.equal(!!rest(r.state),!band);
  const again=resolveCurrent(r.state,q,'gm');assert.equal(again.state,r.state);assert.deepEqual(again.result,r.result);
  validate(r.state);
 }
});
test('the den quote belongs to this beast and this turn, never an authored ordinary rest',()=>{
 const s=attained(0),a=s.actors[id];a.mana=217;
 const q=action(s,rest(s)),t=beastPlan(s,q).target;
 const ordinary=structuredClone(t);
 validateCare(ordinary,s);
 assert.equal(denCareTarget(s,q,ordinary),ordinary);
 assert.equal(denCareTarget(s,{...q,actorId:'wildlife-redspire'},t),t);
 assert.equal(denCareTarget({...s,revision:s.revision+1},q,t),t);
 assert.equal(prepareCare(s,a,ordinary,q,'gm').reason,'no-recovery-needed');
 const spoof=structuredClone(ordinary);spoof.healthCare.manaRecovery.ceiling=220;
 assert.throws(()=>validateCare(spoof,s),/ordinary mana rest/);
 s.targets[q.targetId]=ordinary;
 assert.equal(beastPlan(s,q),undefined);
 assert.equal(resolveCurrent(s,q,'gm').result.status,'rejected');
 assert.equal(a.mana,217);
});
test('idle world turn chooses rest with no court or trial, but respects commitments, active defence and habitat',()=>{
 const s=attained(0),a=s.actors[id];a.mana=218;a.agency.routine.nextAt=s.time;
 const q=ask(s,{actorId:id,targetId:id,intent:'npc-turn'});
 const committed=resolveCurrent(s,q,'world');
 assert.equal(committed.result.status,'committed');assert.notEqual(committed.result.npcAction.intent,'rest');
 a.agency.goals=[];
 const r=resolveCurrent(s,q,'world');
 assert.equal(r.result.status,'committed');assert.equal(r.result.beastRise.kind,'den-rest');
 assert.equal(r.state.actors[id].mana,220);assert.equal(r.result.elapsed,1800);validate(r.state);
 a.agency.routine.pending={until:s.time+500};assert.equal(independentBeastAction(s,id),undefined);
 delete a.agency.routine.pending;
 a.combatGuard={until:s.time+10};assert.equal(rest(s),undefined);delete a.combatGuard;
 a.combatRecovery={until:s.time+50};assert.equal(rest(s),undefined);delete a.combatRecovery;
 s.biospheres[a.wildlife.region].populations[a.wildlife.species]=0;
 assert.equal(rest(s),undefined);assert.equal(independentBeastAction(s,id),undefined);
});
test('the natural ceiling follows species and never reduces excess mana',()=>{
 const s=attained(0);
 for(const key of ['wildlife-ashglass','wildlife-redspire','treant-ithral','dragon-veyrath',id]){
  const a=s.actors[key],ceiling=a.mana;
  assert.equal(denManaCapacity(s,key),ceiling);
  a.mana=ceiling-1;assert.ok(rest(s,key),key);
  a.mana=ceiling+1;assert.equal(rest(s,key),undefined);
 }
 assert.equal(rest(s,'elemental-cinderwake'),undefined);
});
function remote(){
 const s=attained(0);
 for(const b of Object.values(s.actors))if(b.agency?.routine)b.agency.routine.nextAt=s.time+86400;
 const a=s.actors[id];a.mana=180;a.agency.goals=[];a.agency.routine.nextAt=s.time;
 return s;
}
const denReceipts=s=>Object.values(s.history).map(h=>h.result).filter(x=>x.beastRise?.actorId===id);
function pass(s,seconds){
 const q=ask(s,{actorId:'a',intent:'wait',targetId:(seconds>3600?'wait-period-':'wait-')+seconds});
 const out=gmPlayerStep(s,q,'player',{maxSeconds:seconds,worldTurns:1});
 assert.equal(out.result.status,'committed',out.result.reason);
 validate(out.state);
 return JSON.parse(JSON.stringify(out.state));
}
test('remote den time is paid once across a single wait or a saved split wait',()=>{
 const s=remote(),whole=pass(s,1800);
 assert.equal(whole.actors[id].mana,205);
 const cut=pass(s,1799);
 assert.equal(cut.actors[id].mana,180);assert.equal(denReceipts(cut).length,0);
 assert.ok(cut.actors[id].agency.routine.pending?.denRest);
 const split=pass(cut,1);
 const initial=pass(s,1);
 assert.equal(initial.actors[id].mana,180);
 for(const n of [whole,split,pass(initial,1799)]){
  assert.equal(n.time,s.time+1800);assert.equal(n.actors[id].mana,205);
  assert.equal(n.actors[id].agency.routine.nextAt,n.time+3600);
  assert.equal(n.actors[id].agency.routine.pending,undefined);
  assert.equal(denReceipts(n).length,1);
  const [r]=denReceipts(n);
  assert.equal(r.beastRise.kind,'den-rest');assert.equal(r.elapsed,1800);
  assert.equal(r.concurrent.startedAt,s.time);assert.equal(r.concurrent.completedAt,n.time);
 }
});
test('a changed quote discards earlier seconds and the routine interval still applies between rests',()=>{
 const s=remote(),cut=pass(s,900);
 cut.actors[id].mana=179;
 const changed=pass(cut,900);
 assert.equal(changed.actors[id].mana,179);
 assert.equal(changed.actors[id].agency.routine.pending.startedAt,cut.time);
 const n=pass(changed,900);
 assert.equal(n.actors[id].mana,204);
 const again=pass(n,5399);assert.equal(again.actors[id].mana,204);
 const ready=pass(again,1);
 assert.equal(ready.actors[id].mana,220);assert.equal(denReceipts(ready).length,2);
});
test('a wildlife goal is never converted into calendar work or skipped to seek a den',()=>{
 const s=remote(),a=s.actors[id];
 a.agency.goals=structuredClone(base.actors[id].agency.goals);
 const n=pass(s,1800);
 assert.equal(denReceipts(n).length,0);assert.equal(n.actors[id].mana,180);
 assert.deepEqual(n.actors[id].agency.goals,a.agency.goals);
 assert.equal(n.actors[id].agency.routine.pending,undefined);
 assert.equal(Object.values(n.history).some(h=>h.result.npcAction?.actorId===id),false);
});
