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
test('applied Martial mastery requires escalating demonstrated experience, not two successful trials',()=>{
 let s=make();place(s);martial(s,'SS',16);
 const use={law:'foundation-martial',technique:'mc-external',application:'external'};
 const drill=(intensity)=>({location:realm,progress:0,context:{actorId:'a',description:'Practise the attained external-force application.',dc:1,cost:0,seconds:120,uses:1,requiresKnowledge:[],successFacts:[]},martialUse:use,martialTrial:{intensity,training:true}});
 s.targets.simple=drill(1);s.targets.advanced=drill(10);validate(s);
 const current=()=>s.martial.a.appliedMastery?.['mc-external']?.external;
 const step=id=>{const o=action(s,id,'attempt');assert.equal(o.result.status,'committed',JSON.stringify(o.result));assert.equal(o.result.success,true,JSON.stringify(o.result));assert.ok(o.state.martial.a.vital<s.martial.a.vital);s=o.state;validate(s);return o.result;};
 for(let i=0;i<6;i++)step('simple');assert.equal(current().practice.points,6);assert.ok(current().practice.experience<4);
 let previous=current().practice.points,spent=0;
 for(let i=0;i<5;i++){
  const r=step('advanced'),x=current().practice;let price=0;
  for(let n=previous;n<x.points;n++)price+=n<10?4:n<30?24:144;
  spent+=price;assert.equal(r.martialMastery.experience.used,price);previous=x.points;
 }
 assert.ok(previous>6&&previous<60);assert.ok(spent>0);assert.equal(s.targets.advanced.context.uses,1);
});
test('risky application trials use the new marginal costs and retain old-law behaviour',()=>{
 const makeTrial=(s,intensity=10)=>({location:realm,progress:0,context:{actorId:'a',description:'Demonstrate external force against a demanding obstacle.',dc:1,cost:0,seconds:120,uses:1,requiresKnowledge:[],successFacts:[]},martialUse:{law:'foundation-martial',technique:'mc-external',application:'external'},martialTrial:{intensity},physical:{onFailure:{damage:5}}});
 for(const current of [true,false]){
  let s=make();place(s);if(!current)delete s.martialLaws['foundation-martial'].mc01.refinementDepthPercent;martial(s,'SS',16);
  s.targets.first=makeTrial(s);s.targets.second=makeTrial(s);validate(s);
  for(const id of ['first','second']){const o=action(s,id,'attempt');assert.equal(o.result.status,'committed',JSON.stringify(o.result));assert.equal(o.result.success,true);assert.equal(o.state.targets[id].context.uses,0);s=o.state;validate(s);}
  const v=s.martial.a.appliedMastery['mc-external'].external,points=Object.values(v.trials).reduce((n,x)=>n+x,0);
  assert.ok(current?points>0&&points<60:points===60,JSON.stringify({current,points}));
 }
});
