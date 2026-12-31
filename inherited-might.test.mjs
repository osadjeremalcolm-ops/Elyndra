import test from 'node:test';
import assert from 'node:assert/strict';
import {resolve,validate} from './engine.mjs';
import {prepareArcane} from './arcane.mjs';
import {liveArcaneSetup,step,q} from './arcane-test-fixture.mjs';
import {inheritedScale,inheritedRelease,trainInherited} from './inherited-might.mjs';
import {createStartingWorld} from './starting-world.mjs';
import {lineageGuide} from './lineage-guide.mjs';
import {familiarWeave} from './learned-lineages.mjs';
import {settleLineage} from './native-lineage-effects.mjs';
import {expressedStrength} from './martial-lineage.mjs';

const base=createStartingWorld({campaignId:'born-growth',region:'asteria',playerName:'Ash',creation:{origin:'commoner',discipline:'arcane'}});
function sample(id,rank){
 const r=base.inheritanceCatalog[id],{nativeLaw,lineage}=r,key=nativeLaw.slice(0,-3);
 const c={id,lineage,nativeLaw,origin:'inherited',expression:'dormant'};
 const m={law:'foundation-'+key,open:[],study:{},training:{},patterns:{},spells:{},anchors:[],assessed:false};
 if(key==='arcane')m.circle=rank;
 else if(key==='runic')m.order=rank;
 else m.proofs=Array(rank).fill('proof');
 const actor={location:'yard',living:{health:{hp:20,maxHp:20,injuries:[]},development:{constitutions:[c]}}};
 const s={...base,[key==='soul'?'souls':key]:{x:m},actors:{x:actor},runicArtifacts:{mine:{creator:'x'}}};
 const t={combat:{scaling:'native'},runicUse:{site:'mine'},mysticismUse:{mode:'manifestation'}};
 const practice=()=>{const p={gain:1000};trainInherited(s,'x',key,p,5000,'gain');return p.gain-1000;};
 const output=()=>Number(inheritedRelease(s,'x',key,1000n,t,{}));
 return {s,m,c,key,practice,output,read:()=>inheritedScale(s,'x',key,c)};
}
test('457 personal inheritances across eight paths grow with native attainment and respect the upper power boundary',()=>{
 const counts={},paths=new Set();
 for(const [id,r] of Object.entries(base.inheritanceCatalog)){
  if(r.nativeLaw==='godhood-v1')continue;
  const early=sample(id,6),later=sample(id,12);
  counts[r.grade]=(counts[r.grade]??0)+1;paths.add(early.key);
  const entry=lineageGuide(early.s,'x').inheritances[0];
  assert.deepEqual(entry.scaling,early.read(),id);
  assert.equal(!!entry.wonder,['heavenly','divine','supreme'].includes(r.grade),id);
  assert.equal(early.output(),0);
  const dormant=early.practice();
  assert.ok(dormant>0&&later.practice()>dormant,id);
  early.c.expression=later.c.expression='expressed';
  assert.ok(early.practice()>dormant&&later.practice()>early.practice(),id);
  assert.ok(early.output()>0&&later.output()>early.output(),id);
  assert.equal(early.practice(),Math.round(early.read().practicePercent*10),id);
  assert.equal(later.output(),Math.round(later.read().releasePercent*10),id);
  if(r.grade==='legendary'){
   const prior=later.output(),p=later.practice();
   later.m.architecture={[id]:1};
   assert.equal(later.practice()-p,40,id);
   assert.equal(later.output()-prior,20,id);
  }
 }
 assert.equal(paths.size,8);
 assert.deepEqual(counts,{common:71,uncommon:68,rare:64,exceptional:58,legendary:51,heavenly:45,divine:43,supreme:57});
});
test('Common practice uses the real study action, still pays, caps at mastery, and cannot repeat on replay',()=>{
 const trait='arcane-heritage-affinity-common';
 const s=step(liveArcaneSetup('SS',{trait,focus:'affinity',evolution:2,steep:true}),'ignite');
 const t=s.targets['study-flame'],request=q(s,'study-flame');
 t.arcane.effort=1;
 const plan=prepareArcane(s,request,t),r=resolve(s,request,'player');
 assert.ok(r.result.success);
 assert.equal(r.state.arcane.a.study.flame,plan.gain+Math.ceil(plan.gain/100));
 assert.equal(r.state.actors.a.mana,s.actors.a.mana-plan.action.cost);
 assert.equal(r.state.time,s.time+plan.action.seconds);
 assert.equal(r.state.arcane.a.circle,s.arcane.a.circle);
 assert.equal(r.state.actors.a.living.development.constitutions[0].expression,'dormant');
 const retry=resolve(r.state,request,'player');
 assert.equal(retry.state.time,r.state.time);assert.deepEqual(retry.state.arcane.a,r.state.arcane.a);
 const capped=step(r.state,'study-flame');
 assert.equal(capped.arcane.a.study.flame,plan.sustainedRemaining);
 validate(capped);
});
test('Best eligible inheritance wins once. No growth for unrelated, imprinted, mismatched or legacy identities',()=>{
 const x=sample('arcane-heritage-affinity-common',7),other=sample('arcane-heritage-affinity-rare',7);
 x.c.expression=other.c.expression='expressed';
 const cs=x.s.actors.x.living.development.constitutions;
 cs.push(other.c);
 assert.equal(x.output(),other.output());assert.equal(x.practice(),other.practice());
 cs.pop();
 assert.equal(x.output(),17);assert.equal(x.practice(),48);
 assert.equal(inheritedScale(x.s,'x','runic',x.c),undefined);
 for(const bad of [{origin:'acquired'},{lineage:'unrelated'},{nativeLaw:'soul-v1'}]){
  assert.equal(inheritedScale(x.s,'x','arcane',{...x.c,...bad}),undefined);
 }
 x.s.arcaneLaws={[x.m.law]:{...x.s.arcaneLaws[x.m.law],groupedAptitude:false}};
 assert.equal(x.output(),0);assert.equal(x.practice(),0);
});
test('Unlocked family responses grow within the existing prerequisites and caps',()=>{
 for(const [rank,steps] of [[5,0],[6,1],[12,2]]){
  const b=sample('heritage-bone-rare',rank);
  b.c.expression='expressed';
  assert.equal(expressedStrength(b.s,'x',b.s.martialLaws[b.m.law],'bone'),3+steps);
  const x=sample('arcane-heritage-affinity-rare',rank);
  x.c.expression='expressed';
  const spell={law:x.m.law,components:['flame']},l={principles:{flame:{kind:'essence'}}};
  x.s.arcaneSpells={known:spell};
  assert.equal(familiarWeave(x.s,'x',l,x.m,spell,100),0);
  x.m.spells.known={proven:true};
  assert.equal(familiarWeave(x.s,'x',l,x.m,spell,100),9+3*steps);
  const d=sample('genesis-regulation-rare',rank);
  d.c.expression='expressed';d.m.strain=8;
  const plan={kind:'regulate',action:{dc:5,seconds:8},relief:8};
  settleLineage(d.s,'x',d.key,plan,true,[],()=>20);
  assert.equal(d.m.strain,7-steps);assert.equal(d.m.gcu,undefined);
 }
});
