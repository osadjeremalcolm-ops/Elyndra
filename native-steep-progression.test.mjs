import {test} from 'node:test';
import assert from 'node:assert/strict';
import {prepareStartingWorld,createStartingWorld} from './starting-world.mjs';
import {validate,resolve,view,currentFixture} from './engine.mjs';
import {ordinaryHuman} from './living-actor.mjs';
import {historicalSoul,prepareSoul} from './soul.mjs';
import {soulStudyRequired} from './soul-refinement.mjs';
import {advanceMastery,professionalMasteryCost} from './professions.mjs';

test('new authored worlds persist distinct steep curves in all nine native laws and shared skills',()=>{
 const s=prepareStartingWorld({campaignId:'steep-native',foundation:'authored'}).state;
 validate(s);assert.equal(s.economy.masteryCurve,2);
 const m=s.martialLaws['foundation-martial'],a=s.arcaneLaws['foundation-arcane'],r=s.runicLaws['foundation-runic'],soul=s.soulLaws['foundation-soul'];
 assert.deepEqual(m.benchmarks,{flesh:28800,tendon:57600,bone:115200,marrow:230400,organ:460800});
 assert.deepEqual(m.mc01.foundationRefinementMinima,[56,64]);
 const values=Object.entries(m.depth.refinement).filter(([k])=>k.startsWith('meridian-')).map(([,v])=>v).sort((a,b)=>a-b);
 assert.ok(values.slice(0,192).reduce((n,x)=>n+x,0)>30000000);
 assert.equal(s.martialTechniques['mc-soul'].benchmark,281250);
 assert.equal(a.masteryGrowth,1.75);assert.equal(r.masteryGrowth,1.82);
 assert.equal(soul.refinementRequirements.length,11);assert.ok(soul.refinementRequirements.at(-1)>1000000000);
 for(const [registry,field,factor] of [['dimensionalLaws','studyRequirements',1.78],['transmutationLaws','studyRequirements',1.8],['covenantLaws','studyRequirements',1.85],['mysticismLaws','liturgyRequirements',1.85],['divineFirmamentLaws','alignmentRequirements',1.95]]){
  const v=Object.values(Object.values(s[registry])[0][field]);assert.ok(v.length>10);
  for(let i=1;i<v.length;i++)assert.ok(Math.abs(v[i]/v[i-1]-factor)<0.001);
 }
});
test('prospective professional mastery prices every actual point, including degree crossings, and legacy skills stay unchanged',()=>{
 const def={skills:['forging'],talent:{forging:'metalwork'},levels:[{cp:0,title:'Smith'}],qualifications:[]};
 const a={living:ordinaryHuman('Smith')};a.living.development={ancestry:{lineages:[]},constitutions:[],potential:[{group:'metalwork',disciplines:['metalwork'],profile:'SS'}]};
 const make=()=>({cp:0,skills:['forging'],qualifications:[],reputation:0,mastery:{forging:19}});
 const c=make(),old=make(),newState={economy:{masteryCurve:2}};
 assert.equal(professionalMasteryCost(19,true),40);assert.equal(professionalMasteryCost(20,true),120);assert.equal(professionalMasteryCost(99,true),87480);
 const result=advanceMastery(c,['forging'],40,a,def,newState,{seconds:3600,success:true}).forging;
 let used=0;for(let i=19;i<result.after;i++)used+=professionalMasteryCost(i,true);
 assert.equal(result.experience.used,used);assert.ok(result.after>20);
 const legacy=advanceMastery(old,['forging'],40,a,def,{}, {seconds:3600,success:true}).forging;
 assert.equal(legacy.experience.used,(legacy.after-19)*10);assert.ok(legacy.after>result.after);
 const plateau=advanceMastery(c,['forging'],10,a,def,newState,{seconds:3600,success:true}).forging;assert.ok(!plateau||plateau.after===plateau.before);
});
test('actual paid work uses the new curve and preserves exactly-once receipts',()=>{
 const s=currentFixture('steep-paid-work');s.actors.a.living=ordinaryHuman('Smith');s.actors.a.attribute=100;
 s.economy={masteryCurve:2,balances:{a:10,guild:100},professions:{smithing:{skills:['forging'],qualifications:[],levels:[{cp:0,title:'Smith'}]}}};
 s.actors.a.career={smithing:{cp:0,skills:['forging'],qualifications:[],reputation:0}};
 s.targets.trial={location:s.actors.a.location,progress:0,profession:{kind:'work',profession:'smithing',minimumCP:0,cost:0,seconds:3600,dc:1,cp:1,uses:1,requiresSkills:['forging'],requiresQualifications:[],wage:2,fee:0,employer:'guild',reputation:0,development:{skills:['forging'],challenge:20}}};
 validate(s);const q={requestId:'work-steep',campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,actorId:'a',intent:'work',targetId:'trial'},o=resolve(s,q,'player');
 assert.equal(o.result.status,'committed');assert.equal(o.result.success,true);assert.equal(o.state.economy.balances.a,12);
 const growth=o.result.occupation.mastery.forging;assert.equal(growth.experience.used,40*(growth.after-10));
 assert.equal(view(o.state,'a','player').career[0].skillDegrees.forging.experience.nextPointCost,40);
 assert.deepEqual(resolve(o.state,q,'player').result,o.result);validate(o.state);
});
test('Soul refinement continues beyond Stage VIII with the existing paid study action',()=>{
 const s=createStartingWorld({campaignId:'steep-soul',playerName:'Mira',region:'elaris',creation:{origin:'commoner',discipline:'soul'}});
 s.actors.a.attribute=100;s.souls.a=historicalSoul(s,'a',{stage:8,su:20});
 const m=s.souls.a,l=s.soulLaws[m.law];assert.equal(m.refinement,l.refinement);assert.ok(soulStudyRequired(l,m,'refinement')>l.refinement);validate(s);
 const study=s.targets['elaris-soul-study-refinement'],plan=prepareSoul(s,{actorId:'a'},study);
 assert.ok(plan.gain>0);assert.equal(plan.sustainedRemaining,l.refinementRequirements[1]-l.refinement);
 const q={requestId:'new-refinement',campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,actorId:'a',intent:'cultivate-soul',targetId:'elaris-soul-study-refinement'},o=resolve(s,q,'player');
 assert.equal(o.result.status,'committed');assert.equal(o.result.success,true);assert.ok(o.state.souls.a.refinement>l.refinement);validate(o.state);
});
