import test from 'node:test';
import assert from 'node:assert/strict';
import {resolve,resolveWithinTime,validate,view,nativeProgressionReport,fixture} from './engine.mjs';
import {setup,know,step,ready,q,gm,liveArcaneSetup} from './arcane-test-fixture.mjs';
import {resourceSkills,resourceProfile} from './resource-mastery.mjs';
import {validRequirements,evaluateRequirements} from './technique-requirements.mjs';
import {contextualWindows,actionWindows} from './system-windows.mjs';

const rules=phases=>({techniqueRequirements:{'practice-1':phases}});
const locked={mandatory:{resources:{weaving:2}}};
const request=(s,id,resourceFocus)=>({...q(s,id),inputs:{resourceFocus}});
const profile=s=>resourceProfile(s,'a','arcane');
const cast=s=>resolve(s,q(s,'cast','attempt'),'player');
function student(){
 const s=know(step(setup(),'ignite'));
 for(const key of ['study-flame','study-lance'])s.targets[key].arcane.seconds=60;
 return s;
}

test('learning, proof and active use follow the same named formula, with independent floors and no cost on rejection',()=>{
 for(const [phase,target] of [['learn','weave-1'],['prove','prove-1'],['use','cast']]){
  const start=student(),out=gm(start,rules({[phase]:locked}));
  assert.equal(out.result.status,'committed');
  assert.equal(start.techniqueRequirements,undefined);
  let s=JSON.parse(JSON.stringify(out.state));validate(s);
  for(const id of ['study-flame','study-lance','weave-1','practice-1','prove-1','cast']){
   const o=id==='cast'?cast(s):resolve(s,q(s,id),'player');
   if(id===target){
    assert.equal(o.result.reason,'technique-foundation');
    assert.equal(o.state,s);
    if(phase==='prove'){
     const report=nativeProgressionReport(s,'a','player');
     assert.equal(report.options.some(x=>x.targetId===id),false);
     assert.equal(report.unmet.find(x=>x.targetId===id).foundation.missing[0].key,'weaving');
    }
    if(phase==='use')assert.equal(s.arcane.a.spells['spell-1'].proven,true);
    break;
   }
   assert.equal(o.result.status,'committed');s=o.state;
  }
 }
});

test('deliberate study trades ordinary credit for one skill, raises purity and opens real study without free mana',()=>{
 const apprentice=student();
 apprentice.arcaneLaws.ac.principles.flame.study=290;
 const s=gm(apprentice,rules({learn:{mandatory:{quality:{purity:63},resources:{purification:'Initiate'}}}})).state;
 function completeFlame(state,focus){
  const inputs={sustainedSessions:28,...(focus?{resourceFocus:'purification'}:{})};
  const batch=resolveWithinTime(state,{...q(state,'study-flame'),inputs},'player',state.time+28*60,true);
  assert.equal(batch.result.elapsed,28*60);
  assert.equal(batch.result.manaDelta,-28);
  return batch.state;
 }
 const sheet=nativeProgressionReport(s,'a','player');
 assert(sheet.options.find(x=>x.targetId==='study-flame').resourceFocus.includes('purification'));
 assert.throws(()=>nativeProgressionReport(s,'a','outsider'));
 assert.equal(profile(s).quality.purity,60);
 const a=request(s,'study-flame','purification'),one=resolve(s,a,'player');
 assert.equal(one.result.manaDelta,-1);
 assert.equal(one.result.elapsed,60);
 assert.equal(one.result.resourcePromotion,undefined);
 assert.equal(resolve(one.state,a,'player').state,one.state);
 assert.equal(profile(one.state).skills.purification.practice,2);
 assert.equal(profile(one.state).skills.weaving.practice,0);
 const next=completeFlame(one.state,true);
 assert.equal(profile(next).skills.purification.practice,58);
 assert.equal(profile(next).skills.purification.stage,'Novice');
 const action=request(next,'study-lance','purification');
 const second=resolve(next,action,'player');
 assert.deepEqual(second.result.resourcePromotion,{system:'arcane',skill:'purification',bonus:1});
 assert.deepEqual(resolve(second.state,action,'player').result.resourcePromotion,second.result.resourcePromotion);
 const panels=actionWindows(second.result).windows.flatMap(p=>p.rows);
 assert.deepEqual(panels.filter(x=>x.label==='New proficiency'||x.label==='Practice focus'),
  [{label:'New proficiency',value:'Mana purification · Initiate'}]);
 const learned=JSON.parse(JSON.stringify(second.state));validate(learned);
 assert.equal(profile(learned).quality.purity,63);
 assert.equal(profile(learned).skills.purification.bonus,1);
 assert.equal(profile(learned).skills.purification.stage,'Initiate');
 assert.equal(resolve(learned,q(learned,'weave-1'),'player').result.status,'committed');
 const ordinary=step(completeFlame(step(s,'study-flame'),false),'study-lance');
 assert.equal(profile(ordinary).skills.weaving.practice,30);
 assert.equal(ordinary.actors.a.mana,learned.actors.a.mana);
 assert.equal(resolve(ordinary,q(ordinary,'weave-1'),'player').result.reason,'technique-foundation');
 const v=view(learned,'a','player');
 assert.match(JSON.stringify(contextualWindows(v,{records:['arcane']})),/Mana purification/);
 assert.doesNotMatch(JSON.stringify(contextualWindows(v,{scene:'dialogue'})),/Mana purification/);
 assert.match(JSON.stringify(actionWindows(second.result)),/Mana purification/);
});

test('a proven spell still respects a named upper proficiency gate through save and replay',()=>{
 const pupil=ready();
 for(const [name,tier] of [['Virtuoso',5],['Master',6],['Grandmaster',7],['Sage',8],['Transcendent',9],['Pinnacle',10]]){
  const rule=weaving=>rules({use:{mandatory:{resources:{weaving}}}});
  const written=gm(pupil,rule(name)),numbered=gm(pupil,rule(tier));
  assert.equal(written.result.status,'committed');
  assert.equal(numbered.result.status,'committed');
  const s=JSON.parse(JSON.stringify(written.state));validate(s);
  const attempt=cast(s);
  assert.equal(attempt.result.reason,'technique-foundation');
  assert.equal(attempt.state,s);
  assert.deepEqual(attempt.result,cast(numbered.state).result);
  const levels=evaluateRequirements(s,'a',{mandatory:{resources:{weaving:name}}},'arcane');
  assert.equal(levels.missing[0].minimum,tier);
  assert.equal(levels.missing[0].minimumStage,name);
  assert.equal(s.actors.a.mana,pupil.actors.a.mana);
 }
});

test('a sustained lesson stops at the real budget and gives identical practice to two individual payments',()=>{
 const s=know(step(liveArcaneSetup('F'),'ignite'));
 const id='study-flame';s.targets[id].arcane.seconds=60;
 let split=s;
 for(let i=0;i<2;i++)split=resolve(split,request(split,id,'purification'),'player').state;
 for(const inputs of [{resourceFocus:'purification',sustainedSessions:6},{sustainedSessions:6,resourceFocus:'purification'}]){
  const r=resolveWithinTime(s,{...q(s,id),inputs},'player',s.time+125,true);
  assert.equal(r.result.elapsed,120);assert.equal(r.result.sustained.sessions,2);
  assert.deepEqual(profile(r.state),profile(split));
  assert.equal(profile(split).skills.purification.practice,4);
  assert.equal(r.state.actors.a.mana,split.actors.a.mana);
  validate(JSON.parse(JSON.stringify(r.state)));
 }
});

test('actual rolls stay bounded across soft requirements and never duplicate spell costs or erase a native gate',()=>{
 const s=ready();s.targets.cast.context.dc=18;s.actors.a.attribute=14;
 const base=cast(s);
 assert.equal(base.result.success,false);
 for(const [amount,use] of [
  [2,{supporting:{quality:{purity:60,density:105,stability:90,affinity:50}}}],
  [-3,{recommended:{resources:{weaving:2,parallel:1},quality:{throughput:110,stability:100,potency:112,recovery:110}}}]
 ]){
  const n=gm(s,rules({use})).state,r=cast(n);
  assert.equal(r.result.roll,base.result.roll);
  assert.equal(r.result.total,base.result.total+amount);
  assert.equal(r.result.foundation.modifier,amount);
  assert.equal(r.result.success,amount>0);
  assert.equal(r.result.manaDelta,base.result.manaDelta);
  assert.equal(r.result.elapsed,base.result.elapsed);
  validate(r.state);
  n.actors.a.mana=0;
  assert.equal(cast(n).result.status,'rejected');
 }
});

test('cross-discipline, forged, malformed, unrelated and duplicate requests fail closed',()=>{
 const s=student();
 for(const definition of [{},null,{learn:{}},{prove:{mandatory:{quality:{purity:101}}}},{grant:locked},
    {use:{mandatory:{resources:{anchoring:1}}}},{use:{supporting:{skills:{balance:0}}}}]){
  const r=gm(s,rules(definition));assert.equal(r.result.status,'rejected');assert.equal(r.state,s);
 }
 assert.equal(gm(s,{techniqueRequirements:{ignite:{prove:locked}}}).result.status,'rejected');
 const added=gm(s,rules({prove:locked})).state;
 assert.equal(gm(added,{techniqueRequirements:{'weave-1':{learn:locked}}}).result.status,'rejected');
 const forged=structuredClone(added);forged.techniqueRequirements['arcane:spell-1'].phases.prove.mandatory.resources.weaving=99;
 assert.throws(()=>validate(forged));
 for(const inputs of [{resourceFocus:'activation'},{resourceFocus:'weaving',grant:1},{resourceFocus:'weaving',sustainedSessions:1}]){
  const o=resolve(s,{...q(s,'study-flame'),inputs},'player');
  assert.equal(o.result.status,'rejected');assert.equal(o.state,s);
 }
 const a=request(s,'study-flame','purification'),copy=resolve(s,a,'player').state;
 copy.history[a.requestId].result.resourceFocus.skill='weaving';
 assert.throws(()=>validate(copy),/resource focus/);
 const unawakened=setup();
 assert.equal(profile(unawakened),undefined);
 assert.equal(resolve(unawakened,request(unawakened,'ignite','weaving'),'player').result.status,'rejected');
});

test('40 specialities remain local and bounded, without double-counting the rolled skill',()=>{
 const s=fixture();s.checkProfiles={a:{specialties:['footwork','balance']}};
 for(const [system,skills] of Object.entries(resourceSkills)){
  assert.equal(Object.keys(skills).length,5);
  for(const key of Object.keys(skills)){
   const r={mandatory:{resources:{[key]:1}}};
   assert(validRequirements(r,system));
   assert(!evaluateRequirements(s,'a',r,system).ready);
   assert(!validRequirements(r,'godhood'));
   const top={mandatory:{resources:{[key]:'Pinnacle'}}};
   assert(validRequirements(top,system));
   assert.deepEqual(evaluateRequirements(s,'a',top,system),
    evaluateRequirements(s,'a',{mandatory:{resources:{[key]:10}}},system));
   assert(!validRequirements({mandatory:{resources:{[key]:11}}},system));
  }
 }
 const r={supporting:{skills:{footwork:1,balance:1}}};
 assert.equal(evaluateRequirements(s,'a',r,undefined,'footwork').modifier,1);
 assert(!validRequirements({...r,mandatory:{skills:{balance:2}}}));
});
