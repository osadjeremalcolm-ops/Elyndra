import {teach} from './lineage-test-fixture.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import {resolve,validate} from './engine.mjs';
import {ordinaryHuman} from './living-actor.mjs';
import {liveArcaneSetup,ready,step,act,q} from './arcane-test-fixture.mjs';
import {arcaneHeritage} from './arcane-identity.mjs';
import {candidateArcaneLaw} from './arcane.mjs';
import {soulHeritage} from './soul-identity.mjs';
import {runicHeritage,withRunicIdentity} from './runic-identity.mjs';
import {registerSoul,candidateSoulLaw,prepareSoul,applySoul} from './soul.mjs';
import {registerRunic,candidateRunicLaw,prepareRunic,applyRunic} from './runic.mjs';
import {learnedLineageGuide,lineageControl,arcaneResponse,familiarDraft,runicFunction} from './learned-lineages.mjs';
import {arcaneRecoveryYield,circulationRecovery,deepenArcaneLaw} from './arcane-identity.mjs';
import {deepenSoulLaw} from './soul-architecture.mjs';
import {deepenRunicLaw} from './runic-evolution.mjs';

function subject(h,id){
 const {lineage,nativeLaw}=h.inheritanceCatalog[id],living=ordinaryHuman('Apprentice');
 living.development={ancestry:{lineages:[lineage]},constitutions:[{id,lineage,nativeLaw,origin:'inherited',expression:'dormant'}],potential:[]};
 return {time:0,actors:{a:{living,knowledge:[],location:'yard',mana:100}},inheritanceCatalog:h.inheritanceCatalog};
}
test('Every non-Supreme lineage reaches its own family and only that family before expression',()=>{
 const sets={arcane:arcaneHeritage(),soul:soulHeritage(),runic:runicHeritage()};
 let count=0;
 for(const [path,h] of Object.entries(sets)){
  for(const [id,d] of Object.entries(h.inheritanceCatalog)){
   if(d.grade==='supreme')continue;
   const s=subject(h,id),traits=h.traits;
   s[path==='soul'?'souls':path]={a:{law:'law'}};
   const l={groupedAptitude:true,...(path==='soul'?{traits}:{identity:{traits}})};
   s[path+'Laws']={law:l};
   const {family,expression}=learnedLineageGuide(s,'a',id);
   assert.ok(expression,id);
   assert.ok(lineageControl(s,'a',path,family)>0,id);
   assert.equal(lineageControl(s,'a',path,'unrelated'),0);
   const c=s.actors.a.living.development.constitutions[0];
   c.lineage='other';assert.equal(lineageControl(s,'a',path,family),0);
   c.lineage=d.lineage;c.origin='acquired';assert.equal(lineageControl(s,'a',path,family),0);
   count++;
  }
 }
 assert.equal(count,100);
});
test('Proven affinities transfer practice only on successful weaving, with ordinary payment and replay',()=>{
 const trait='arcane-heritage-affinity-exceptional';
 let s=ready(liveArcaneSetup('SS',{trait,focus:'affinity',evolution:2,steep:true}));
 assert.equal(s.actors.a.living.development.constitutions[0].expression,'dormant');
 s=teach(s,trait);
 for(const k of ['express','channel-1','node-1','junction-1','affinity-1','formation-1','circle-1'])s=step(s,k);
 assert.equal(act(s,'weave-2').result.status,'rejected');
 s=step(s,'study-focus');
 const request=q(s,'weave-2'),r=resolve(s,request,'player');
 assert.equal(r.result.status,'committed');
 assert.ok(r.result.success);
 const proof=r.state.arcane.a.spells['spell-2'];
 assert.ok(proof.practice>0&&!proof.proven);
 assert.ok(s.actors.a.mana>r.state.actors.a.mana&&s.time<r.state.time);
 assert.equal(act(r.state,'prove-2').result.status,'rejected');
 const replay=resolve(r.state,request,'player');
 assert.equal(replay.state.revision,r.state.revision);
 assert.equal(replay.state.arcane.a.spells['spell-2'].practice,proof.practice);
 validate(r.state);
});
test('An exhausted circuit is protected at a failed proof, never during intensive backlash',()=>{
 const id='arcane-heritage-resilience-rare',h=arcaneHeritage(),s=subject(h,id);
 const l={groupedAptitude:true,identity:{traits:h.traits}},m={law:'l',stability:0},p={kind:'prove-spell'};
 s.arcaneLaws={l};s.arcane={a:m};
 arcaneResponse(s,'a',l,m,p,0,false,false);assert.equal(m.stability,0);
 s.actors.a.living.development.constitutions[0].expression='expressed';
 arcaneResponse(s,'a',l,m,p,0,false,true);assert.equal(m.stability,0);
 arcaneResponse(s,'a',l,m,p,0,false,false);assert.equal(m.stability,1);
});
test('A facet deepens ongoing perception only after expression, consuming real structure costs',()=>{
 const trait='soul-heritage-perception-rare',h=soulHeritage(),s=subject(h,trait);
 const l={...candidateSoulLaw(2),traits:h.traits,aptitudes:true,groupedAptitude:true,perception:3600};
 registerSoul(s,{soulLaws:{l},soulEnroll:{a:{law:'l',focus:'spiritual-perception',talent:{group:'soul',disciplines:['soul'],profile:'A'}}}});
 const m=s.souls.a;
 function work(kind,su,fields={},success=true){
  const request={actorId:'a'},p={kind,law:'l',seconds:30,cost:0,dc:1,su,...fields};
  const plan=prepareSoul(s,request,{location:'yard',soul:p});
  assert.equal(plan.reason,undefined,kind);
  return applySoul(s,request,plan,success);
 }
 work('awaken',0);work('meditate',0,{effort:50});
 work('open-structure',1,{subject:'facet-1'});
 assert.equal(m.perception,0);
 work('awaken-trait',0,{subject:trait});
 work('study-perception',1,{effort:1});
 const initial=m.perception;
 assert.ok(initial>0);
 work('open-structure',1,{subject:'facet-2'},false);assert.equal(m.perception,initial);
 const result=work('open-structure',1,{subject:'facet-2'});
 assert.equal(result.suDelta,-1);assert.equal(result.parallelStudy.studyDelta,1);
 assert.equal(m.perception,initial+1);
 assert.deepEqual(m.proofs,['awaken']);
});
test('Runic draft transfer requires a real maker’s proof, the same glyph, access and native expression',()=>{
 const trait='runic-heritage-glyph-comprehension-rare',h=runicHeritage(),s=subject(h,trait);
 const l=withRunicIdentity(candidateRunicLaw(2));l.groupedAptitude=true;l.mastery=960;
 const root=Object.keys(l.glyphs).find(k=>l.glyphs[k].minimum===0);
 const design={law:'l',name:'Light',glyphs:[root],material:'stone'};
 registerRunic(s,{runicLaws:{l},runicEnroll:{a:{law:'l',talent:'A',focus:'glyph-comprehension'}},runicPatterns:{new:design,prior:design}});
 const m=s.runic.a,r={actorId:'a'};
 const target=(kind,subject)=>({location:'yard',runic:{law:'l',seconds:60,dc:1,kind,subject}});
 s.runicSites={lamp:{pattern:'prior'}};
 s.runicArtifacts={lamp:{owner:'a',creator:'a',proven:true}};
 assert.equal(familiarDraft(s,'a',l,m,design,960),0);
 const express=prepareRunic(s,r,target('awaken-runic-trait',trait));
 assert.equal(express.reason,undefined);applyRunic(s,r,express,true);
 assert.ok(runicFunction(s,'a','glyph-comprehension'));
 assert.equal(prepareRunic(s,r,target('draft-pattern','new')).reason,'runic-capability');
 s.runicArtifacts.lamp.creator='other';assert.equal(familiarDraft(s,'a',l,m,design,960),0);
 s.runicArtifacts.lamp.creator='a';s.runicArtifacts.lamp.proven=false;
 assert.equal(familiarDraft(s,'a',l,m,design,960),0);
 s.runicArtifacts.lamp.proven=true;
 while(!m.study[root]||m.study[root]<l.glyphs[root].study){
  const plan=prepareRunic(s,r,target('study-glyph',root));assert.ok(plan.gain>0);
  applyRunic(s,r,plan,true);
 }
 const plan=prepareRunic(s,r,target('draft-pattern','new'));assert.equal(plan.reason,undefined);
 const result=applyRunic(s,r,plan,true);
 assert.ok(result.transferredPractice>0&&result.transferredPractice<960);
 assert.equal(m.patterns.new,result.transferredPractice);
});

test('Circulation forecasts and actual payment split one intake, with separate first-stage eligibility',()=>{
 const trait='arcane-heritage-circulation-legendary';
 const s=liveArcaneSetup('SS',{trait,focus:'circulation',evolution:2,steep:true});
 const l=s.arcaneLaws.ac,m=s.arcane.a;
 m.stability=0;
 assert.deepEqual(arcaneRecoveryYield(s,'a',l,m,'circulate',8),{stability:0,mana:8});
 s.actors.a.living.development.constitutions[0].expression='expressed';
 const view=arcaneRecoveryYield(s,'a',l,m,'circulate',8);
 assert.equal(view.mana+4*view.stability,8);
 assert.equal(circulationRecovery(s,'a',l,m,8),view.mana);
 assert.equal(m.stability,view.stability);assert.ok(m.stability>0);
 m.stability=Math.ceil(l.stability*0.6);
 assert.equal(arcaneRecoveryYield(s,'a',l,m,'circulate',9).stability,0);
 m.architecture={[trait]:1};
 assert.ok(arcaneRecoveryYield(s,'a',l,m,'circulate',9).stability>0);
 assert.equal(arcaneRecoveryYield(s,'a',l,m,'circulate',4).stability,0);
 assert.equal(arcaneRecoveryYield(s,'a',l,m,'absorb-mana',9).stability,0);
});
test('Native architecture descriptions follow the three builders and leave unearned stages at zero',()=>{
 const sets={arcane:arcaneHeritage(),soul:soulHeritage(2),runic:runicHeritage()};
 const laws={
  arcane:deepenArcaneLaw({...candidateArcaneLaw(3),identity:{traits:sets.arcane.traits}},true),
  soul:deepenSoulLaw({traits:sets.soul.traits},3),
  runic:deepenRunicLaw({identity:{traits:sets.runic.traits}},true)
 };
 let count=0;
 for(const [path,h] of Object.entries(sets))for(const [id,d] of Object.entries(h.inheritanceCatalog)){
  if(!['legendary','heavenly','divine'].includes(d.grade))continue;
  const s=subject(h,id);
  s[path==='soul'?'souls':path]={a:{law:'law'}};
  s[path+'Laws']={law:{...laws[path],groupedAptitude:true}};
  const g=learnedLineageGuide(s,'a',id);
  assert.ok(g.first&&g.second,id);assert.equal(g.stage,0);
  count++;
 }
 assert.equal(count,19);
});
