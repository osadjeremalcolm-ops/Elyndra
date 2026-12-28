import {test} from 'node:test';
import assert from 'node:assert/strict';
import {currentFixture,resolveCurrent,validate} from './engine.mjs';
import {ordinaryHuman} from './living-actor.mjs';
import {heritageFoundation} from './starting-world-heritage.mjs';
import {registerArcane} from './arcane.mjs';
import {mentorships} from './professions.mjs';

const plan='fact-order',source='fact-edge',lesson='fact-teacher',method='durable-edge';
function worker(name,knowledge){
 return {controller:'world',location:'yard',mana:100,attribute:50,proficiency:2,knowledge,living:ordinaryHuman(name),
  agency:{personality:{ambition:85,diligence:90,caution:15,compassion:70,sociability:60},relationships:{},goals:[],
   memory:[],consents:[],shareable:[],carePolicy:'open'}};
}
function smithy({mentor=false,policy=false}={}){
 const s=currentFixture('forge-learning');
 s.actors.a.living=ordinaryHuman('Observer');
 const b=s.actors.b=worker('Smith',[plan,mentor?lesson:source]);
 const fact=(text,discovery='narrative')=>({entityId:'guild',kind:'fact',text,discovery,revision:0});
 s.world={gm:'gm',entities:{guild:{kind:'guild',name:'Smiths Guild',summary:'Forges and workrooms',links:[],revision:0}},
  facts:{[plan]:fact('The plans call for a hard steel edge.'),[lesson]:fact('The guild smith takes pupils.'),
   [source]:fact('Test the hardness at the edge and compare it with the spine.','resolved')}};
 s.economy={balances:{a:0,b:10,guild:20},professions:{smithing:{
  skills:['forging',method],qualifications:['seal'],
  techniques:{[method]:{name:'Durable edge',source,foundations:{forging:13}}}
 }}};
 s.goods={items:{steel:{name:'Steel',kind:'material',material:{grade:3,rarity:'uncommon',purity:90,condition:100,
   origin:'Foundry',form:'refined',properties:{hardness:90},traits:[]}},
  hammer:{name:'Hammer',kind:'tool'},blade:{name:'Guild blade',kind:'weapon'},scrap:{name:'Scrap',kind:'material'}},
  stocks:{a:{},b:{steel:2,hammer:1}},recipes:{blade:{inputs:{steel:2},outputs:{blade:1},failure:{scrap:1},tools:{hammer:1},
   creation:{profession:'smithing',skills:['forging',method],properties:{hardness:['steel']},challenge:30,knowledge:[plan],
    methods:[{skill:method,property:'hardness',minimum:13}]}}}};
 const offer=(kind,extra)=>({location:'yard',progress:0,profession:{kind,profession:'smithing',cost:1,seconds:60,
  dc:1,uses:4,requiresSkills:[],requiresQualifications:[],wage:0,fee:1,employer:'guild',reputation:0,...extra}});
 s.targets.basics=offer('apprentice',{skill:'forging',development:{skills:['forging'],challenge:25}});
 s.targets.edge=offer('apprentice',{skill:method,development:{skills:[method],challenge:30}});
 s.targets.blade={location:'yard',progress:0,goods:{kind:'craft',recipe:'blade',cost:1,seconds:60,dc:1,uses:3}};
 if(mentor){
  const teacher=s.actors.m=worker('Tutor',[lesson,source]);
  teacher.agency.relationships.b={trust:60,respect:20,affection:0,fear:0,resentment:0,loyalty:0,dependence:0,compatibility:0};
  teacher.career={smithing:{skills:['forging',method],qualifications:[],mastery:{forging:65,[method]:52},reputation:5}};
  s.economy.balances.m=0;
  s.targets.teacher={location:'yard',progress:0,social:{npc:'m',kind:'greet',seconds:2}};
  Object.assign(s.targets.edge.profession,{employer:'m',mentor:{actor:'m',fact:lesson,mastery:{[method]:40}}});
 }
 if(policy)b.agency.livelihood={coinReserve:2,stock:{blade:1},opportunities:{basics:plan,edge:plan,blade:plan}};
 else b.agency.goals=[{id:'make',targetId:'blade',intent:'craft',motive:'duty',priority:100,repeat:false,done:false}];
 validate(s);
 return s;
}
const turn=s=>({requestId:'learn-'+s.revision,campaignId:s.campaignId,rulesVersion:s.rulesVersion,
 expectedRevision:s.revision,actorId:'b',intent:'npc-turn',targetId:'b'});
function act(s,id){
 const q=turn(s),{state:n,result:r}=resolveCurrent(s,q,'world');
 assert.equal(r.npcAction?.targetId,id,JSON.stringify({status:r.status,reason:r.reason,action:r.npcAction}));
 assert.equal(r.status,'committed');validate(n);
 assert.deepEqual(n.actors.a,s.actors.a);
 assert.deepEqual(resolveCurrent(n,q,'world').result,r);
 return n;
}
function blocked(s){
 validate(s);
 const {state,result}=resolveCurrent(s,turn(s),'world');
 assert.equal(result.reason,'no-feasible-goal',JSON.stringify(result.npcAction));
 assert.equal(state,s);
}

test('a real local design motivates foundation, supervised method and the original manufacture',()=>{
 const s=smithy({mentor:true});
 const trained=act(s,'basics');
 assert.ok(trained.actors.b.career.smithing.mastery.forging>=13);
 const offer=act(trained,'teacher');
 assert.equal(mentorships(offer,'b')[0].status,'active');
 assert.ok(!offer.actors.b.knowledge.includes(source));
 const learned=act(offer,'edge');
 assert.equal(mentorships(learned,'b')[0].status,'completed');
 assert.equal(learned.economy.balances.m,1);assert.equal(learned.economy.balances.b,8);
 assert.ok(learned.actors.b.career.smithing.mastery[method]>=13);
 assert.deepEqual(learned.goods.stocks.b,s.goods.stocks.b);
 assert.equal(learned.actors.b.agency.goals[0].done,false);
 const made=act(learned,'blade');
 assert.equal(made.actors.b.agency.goals[0].done,true);
 assert.equal(made.goods.stocks.b.steel,undefined);
 assert.equal(made.goods.stocks.b.hammer,1);
 assert.equal(made.goods.items['crafted-'+made.revision].creationRecord.maker,'b');
 assert.equal(made.time,182);
});

test('ordinary workshop designs seek their actual trade skill without unrelated tuition',()=>{
 const s=smithy(),d=s.goods.recipes.blade.creation;
 delete d.methods;d.skills=['forging'];
 const trained=act(s,'basics');
 assert.deepEqual(trained.actors.b.career.smithing.skills,['forging']);
 const made=act(trained,'blade');
 assert.equal(made.targets.edge.profession.uses,4);
 assert.equal(made.actors.b.agency.goals[0].done,true);
});

test('a method requirement above the initial exercise draws further lessons only to the design threshold',()=>{
 const s=smithy({policy:true});
 s.goods.recipes.blade.creation.methods[0].minimum=19;
 const trained=act(s,'basics'),first=act(trained,'edge');
 assert.equal(first.actors.b.career.smithing.mastery[method],13);
 const further=act(first,'edge');
 assert.equal(further.actors.b.career.smithing.mastery[method],19);
 const made=act(further,'blade');
 assert.equal(made.economy.balances.b,7);assert.equal(made.targets.edge.profession.uses,2);
 blocked(made);
});

test('craft goals do not authorise secret, distant, depleted or unavailable plans or a missing native art',()=>{
 for(const modify of [s=>s.actors.b.knowledge=[source],s=>s.targets.blade.location='away',
   s=>s.targets.blade.goods.uses=0,s=>delete s.goods.stocks.b.steel,s=>delete s.goods.stocks.b.hammer,
   s=>{
    const law=heritageFoundation({progressionDifficulty:'high'}).arcaneLaws['foundation-arcane'];
    registerArcane(s,{arcaneLaws:{ac:law},arcaneSpells:{flame:{law:'ac',name:'Flame lance',components:['flame','lance'],seconds:2}}});
    s.goods.recipes.blade.creation.native=[{system:'arcane',subject:'flame',minimum:0}];
   }]){
  const s=smithy();modify(s);blocked(s);
 }
 const s=smithy({mentor:true});s.actors.m.agency.relationships.b.trust=-90;
 const refused=act(act(s,'basics'),'teacher');
 assert.deepEqual(mentorships(refused,'b'),[]);assert.equal(refused.economy.balances.m,0);
 assert.deepEqual(refused.goods.stocks.b,s.goods.stocks.b);
 blocked(refused);
});

test('required guild credentials use their own assessment and leave the ordered stock untouched',()=>{
 const s=smithy();
 s.goods.recipes.blade.credential={profession:'smithing',qualification:'seal'};
 s.targets.exam=structuredClone(s.targets.basics);
 const p=s.targets.exam.profession;
 delete p.skill;delete p.development;
 Object.assign(p,{kind:'qualify',requiresSkills:[method],qualification:'seal'});
 const taught=act(act(s,'basics'),'edge');
 const qualified=act(taught,'exam');
 assert.deepEqual(qualified.actors.b.career.smithing.qualifications,['seal']);
 assert.deepEqual(qualified.goods.stocks.b,s.goods.stocks.b);
 const made=act(qualified,'blade');
 assert.equal(made.targets.blade.goods.uses,2);
 assert.equal(made.actors.b.agency.goals[0].done,true);
});
