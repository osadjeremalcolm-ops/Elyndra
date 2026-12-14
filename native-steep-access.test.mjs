import {test} from 'node:test';
import assert from 'node:assert/strict';
import {prepareStartingWorld} from './starting-world.mjs';
import {validate,resolve,nativeProgressionOptions} from './engine.mjs';
import {registerMartial,prepareMartial} from './martial.mjs';
import {historicalMC01,meridians,meridianRefinementBenchmark} from './martial-mc01.mjs';
import {registerSoul,historicalSoul} from './soul.mjs';
const draft=prepareStartingWorld({campaignId:'steep-local',foundation:'authored'}).state;
const make=()=>structuredClone(draft);
const realm='trial-realm';
function place(s){s.world.entities[realm]={kind:'realm',name:'Trial Realm',summary:'A local circulation venue.',links:[],revision:s.revision};s.actors.a.location=realm;s.actors.a.attribute=100;}
function martial(s,profile,rank){registerMartial(s,{martialEnroll:{a:{law:'foundation-martial',talent:{group:'martial',disciplines:['martial'],profile},focus:'vital-regulation'}}});s.martial.a={...s.martial.a,...historicalMC01(s,'a',{realm:rank,meridians:216,gates:360,refined:rank===23?212:undefined,vital:1000,...(rank===23?{adaptedRealm:realm}:{})})};}
function action(s,id,intent){return resolve(s,{requestId:'training-'+s.revision,campaignId:s.campaignId,rulesVersion:s.rulesVersion,expectedRevision:s.revision,actorId:'a',targetId:id,intent},'player');}
const refTarget=subject=>({location:'training-hall',progress:0,martial:{law:'foundation-martial',kind:'refine-pathway',subject,seconds:30,dc:1,cost:0,effort:12,vitalCost:3}});
test('attained Martial circulation improves later paid practice without flattening effective marginal difficulty',()=>{
 for(const grade of ['F','B','S','SS']){
  const s=make();place(s);martial(s,grade,6);const l=s.martialLaws['foundation-martial'];
  const counts=[4,20,48,...l.mc01.foundationRefinementMinima,...l.mc01.refinementMinima];let previous=0,last=0;
  for(const [i,count] of counts.entries()){
   const rank=i+6;s.martial.a={...s.martial.a,...historicalMC01(s,'a',{realm:rank,meridians:216,gates:360,vital:1000,...(rank===23?{adaptedRealm:realm}:{})})};
   const subject=meridians.at(-1),p=prepareMartial(s,{actorId:'a'},refTarget(subject));assert.ok(p.gain>0,JSON.stringify({rank,p}));
   const total=meridians.map(k=>meridianRefinementBenchmark(l,k,rank+1)).sort((a,b)=>a-b).slice(0,count).reduce((a,b)=>a+b,0);
   const workload=(total-previous)/p.gain;assert.ok(workload>last,JSON.stringify({grade,rank,workload,last}));last=workload;previous=total;
  }
 }
});
test('remote Martial circulation venue supports the new depth and actual paid refinement',()=>{
 const s=make();place(s);martial(s,'B',23);const m=s.martial.a,l=s.martialLaws[m.law];
 s.targets.circulation={location:realm,progress:0,martial:{law:m.law,kind:'circulate',seconds:60,dc:1,cost:0,vitalCost:0,effort:24}};
 for(const k of meridians)s.targets['ref-'+k]=refTarget(k);
 validate(s);const options=nativeProgressionOptions(s,'a','player').filter(x=>x.kind==='refine-pathway');
 assert.ok(options.length>0);assert.ok(options.every(x=>x.source==='contextual'));
 const o=options[0],k=o.subject,before=m.depth.refined[k]??0;const result=action(s,o.targetId,'cultivate-martial');assert.equal(result.result.status,'committed',JSON.stringify(result.result));assert.equal(result.result.success,true);assert.ok(result.state.martial.a.depth.refined[k]>before);assert.equal(result.state.martial.a.vital,m.vital-3);assert.equal(result.state.martial.a.mc01.apex.completed.length,5);validate(result.state);
 // A local definition for the same exact pathway takes precedence.
 s.targets.local={...refTarget(k),location:realm};assert.ok(!nativeProgressionOptions(s,'a','player').some(x=>x.kind==='refine-pathway'&&x.subject===k&&x.source==='contextual'));
});
test('advanced Soul refinement can continue in an isolated realm, pays SU, and grants no transformation',()=>{
 const s=make();place(s);registerSoul(s,{soulEnroll:{a:{law:'foundation-soul',talent:{group:'soul',disciplines:['soul'],profile:'B'}}}});s.souls.a=historicalSoul(s,'a',{stage:8,su:20});validate(s);
 const m=s.souls.a,option=nativeProgressionOptions(s,'a','player').find(x=>x.kind==='study-refinement');assert.ok(option);assert.equal(option.source,'contextual');
 const o=action(s,option.targetId,'cultivate-soul');assert.equal(o.result.status,'committed',JSON.stringify(o.result));assert.equal(o.result.success,true);assert.ok(o.state.souls.a.refinement>m.refinement);assert.equal(o.state.souls.a.su,m.su-1);assert.equal(o.state.souls.a.proofs.length,8);validate(o.state);
});
