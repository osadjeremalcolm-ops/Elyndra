import {test} from 'node:test';
import assert from 'node:assert/strict';
import {spatialLifeFoundation} from './world-native-spatial-life.mjs';
import {faithFoundation} from './starting-world-faiths.mjs';
import {divineFoundation} from './starting-world-divine.mjs';
import {prepareTransmutation} from './transmutation.mjs';
import {prepareDimensional} from './dimensional.mjs';
import {prepareCovenant} from './covenant.mjs';
import {prepareMysticism} from './mysticism.mjs';
import {currentAptitudeProfile as genesis} from './transmutation-identity.mjs';
import {currentAptitudeProfile as dimensions} from './dimensional-identity.mjs';
import {currentAptitudeProfile as covenant} from './covenant-identity.mjs';
import {currentAptitudeProfile as mysticism} from './mysticism-identity.mjs';
import {nativePreparationYield} from './native-development.mjs';
const high={progressionDifficulty:'high'},defs={...spatialLifeFoundation(high),...faithFoundation(high),...divineFoundation({batch:()=>({entities:{},facts:{}}),entity:()=>({}),fact:()=>({})},high),embodiedAscension:true};

// Probe the actual study planner at each depth in isolation, as in the
// conventional guild estimate. Neutral conditions, equal-family aptitude,
// one funded lesson and the functioning core used for acquired throughput.
// No proofs, physical structures, partner decisions or elapsed time awarded.
function estimate(spec,prepare,origin,effort,profile,lawOverride,specialSite=false){
 const key=spec.discipline,law='foundation-'+key,l=lawOverride??defs[key+'Laws'][law];
 const potential=[{disciplines:[key,...spec.families],profile}];
 const actor={location:'yard',living:{development:{potential,constitutions:[]},health:{hp:100,injuries:[]}},knowledge:['altar']};
 const requirements=l.studyRequirements??l.liturgyRequirements;
 return Object.entries(requirements).map(([subject,amount],i)=>{
  const rank=i+(origin?1:0),m={law,proofs:Array(rank),open:[origin],study:{},sru:5,gcu:5,cru:5,integrity:30,strain:0,metabolic:5,patron:'deity'};
  const s={...defs,[key+'Laws']:{[law]:l},actors:{a:actor,deity:actor},[key]:{a:m},mysticismSites:{site:{patron:'deity',fact:'altar'}}};
  const p={law,dc:1,seconds:1,...(origin?{kind:'study',subject,effort}:{kind:'study-liturgy',site:'site',amount:effort})};
  if(specialSite&&origin){
   s.worldScopes={region:{kind:'region',locations:['yard']}};
   s.covenantFields={region:{mode:'resonant'}};
   m.study[subject]=amount-1;
  }else if(specialSite){
   s.mysticismTemples={site:{charter:{active:true},organisation:'temple'}};
   s.organisations={temple:{members:{a:{}}}};
   m.liturgy=l.liturgyRequirements.slice(0,i).concat(amount-1);
  }
  const plan=prepare(s,{actorId:'a'},{location:'yard',[key]:p});
  if(specialSite){
   assert.equal(plan.preparationRemaining,1);
   assert.equal(plan.sustainedRemaining,undefined);
   assert.equal(nativePreparationYield(key,p.kind,plan).gain,1);
   return;
  }
  const {remaining,gain}=nativePreparationYield(key,p.kind,plan);
  assert.equal(remaining,amount);
  assert.equal(plan.action.seconds,30*effort);
  assert.ok(gain>0);
  assert.equal(plan.proof,undefined);
  return Math.ceil(remaining/gain)*plan.action.seconds/3600;
 });
}

const courses=[
 [dimensions,prepareDimensional,'nucleus-1',4,43200,[10,12,15]],
 [genesis,prepareTransmutation,'genesis-core',4,57600,[10,12,14]],
 [covenant,prepareCovenant,'core',6,28800,[6,11,13]],
 [mysticism,prepareMysticism,null,6,3600,[7,12,14,16]]
];
for(const [spec,prepare,origin,effort,entry,turns] of courses){
 const key=spec.discipline,law=defs[key+'Laws']['foundation-'+key];
 const lessons=(grade,override)=>estimate(spec,prepare,origin,effort,grade,override);
 if(spec===covenant||spec===mysticism)test(key+' temporary benefits expose the last unit without permitting a batch',()=>{
  estimate(spec,prepare,origin,effort,'A',law,true);
 });
 test(key+' has distinct jumps and easier growth after earned throughput',()=>{
  assert.equal(Object.values(law.studyRequirements??law.liturgyRequirements)[0],entry);
  let last=Infinity;
  for(const grade of ['F','E','D','C','B','A','S','SS']){
   const work=lessons(grade);
   const total=work.reduce((sum,h)=>sum+h,0);
   assert.ok(total<=last);
   if(grade==='A')assert.ok(total>400_000&&total<2_000_000);
   if(['B','A','S','SS'].includes(grade))assert.ok(total<last);
   last=total;
   for(let i=1;i<work.length;i++)assert.ok(work[i]>work[i-1]);
   for(const stage of turns){
    const i=stage-(origin?2:1);
    assert.ok(work[i]>2.5*work[i-1],grade+' at '+stage);
    assert.ok(work[i+1]<2*work[i],grade+' after '+stage);
   }
  }
 });
 test(key+' study respects previously saved workloads',()=>{
  const saved=structuredClone(law),values=saved.studyRequirements??saved.liturgyRequirements;
  const subject=Object.keys(values).at(-1);
  values[subject]*=2;
  const before=lessons('A'),after=lessons('A',saved);
  assert.deepEqual(after.slice(0,-1),before.slice(0,-1));
  assert.ok(Math.abs(after.at(-1)-2*before.at(-1))<0.1);
 });
}
