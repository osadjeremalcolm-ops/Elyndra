import {test} from 'node:test';
import assert from 'node:assert/strict';
import {currentFixture,validate,decodeCurrent,resolveCurrent,inspectLocalActions,inspectWorkshop} from './engine.mjs';
import {ordinaryHuman} from './living-actor.mjs';
import {lockedGameplayOperation} from './gameplay.mjs';

function yard(){
 const s=currentFixture('specialist-agency');
 Object.assign(s.actors.a,{attribute:50,mana:100,living:ordinaryHuman('Smith'),
  career:{smith:{skills:['temper'],qualifications:[],mastery:{temper:20},reputation:0}}});
 s.actors.b={...structuredClone(s.actors.a),controller:'world',living:ordinaryHuman('Journeyman'),
  agency:{personality:{ambition:85,diligence:90,caution:15,compassion:70,sociability:60},relationships:{},
   goals:[{id:'shift',targetId:'job',intent:'work',motive:'duty',priority:100,repeat:false,done:false}],
   memory:[],consents:[],shareable:[],carePolicy:'open'}};
 s.world={gm:'gm',entities:{guild:{name:'Smiths Guild',kind:'guild',summary:'Trade guild',links:[],revision:0}},
  facts:{'fact-plans':{entityId:'guild',kind:'fact',text:'The customer supplied a design.',discovery:'narrative',revision:0}}};
 s.economy={balances:{a:0,b:1,guild:100},professions:{smith:{skills:['temper'],qualifications:['seal'],
  specialisations:{cutler:{mastery:{temper:40},precision:2,workmanship:3,generalist:{mastery:{temper:20},experiment:true}}}}}};
 const offer=(kind,extra)=>({location:'yard',progress:0,profession:{kind,profession:'smith',cost:1,seconds:600,dc:1,
  uses:4,requiresSkills:['temper'],requiresQualifications:[],wage:0,fee:0,employer:'guild',reputation:0,...extra}});
 s.targets.job=offer('work',{wage:5,specialisation:'cutler'});
 s.targets.exam=offer('qualify',{qualification:'seal',fee:1});
 s.targets.rest={location:'yard',progress:0,healthCare:{kind:'rest',hp:0,cost:0,seconds:360,uses:1,manaRecovery:{amount:5,ceiling:100}}};
 s.goods={items:{steel:{name:'Steel',kind:'material',material:{grade:3,rarity:'uncommon',purity:90,condition:100,
   origin:'Foundry',form:'refined',properties:{hardness:90},traits:[]}},
  hammer:{name:'Hammer',kind:'tool'},blade:{name:'Guild blade',kind:'weapon'},scrap:{name:'Scrap',kind:'material'}},
  stocks:{a:{steel:2,hammer:1},b:{steel:2,hammer:1}},recipes:{blade:{inputs:{steel:2},outputs:{blade:1},failure:{scrap:1},tools:{hammer:1},
   creation:{profession:'smith',skills:['temper'],properties:{hardness:['steel']},challenge:30,specialisation:'cutler'}}}};
 s.targets.blade={location:'yard',progress:0,goods:{kind:'craft',recipe:'blade',cost:1,seconds:60,dc:1,uses:3}};
 validate(s);return s;
}
function request(s,intent,targetId,actorId='a'){
 return {campaignId:s.campaignId,rulesVersion:s.rulesVersion,requestId:'act-'+s.revision,expectedRevision:s.revision,actorId,targetId,intent};
}
function turn(s,id){
 const q=request(s,'npc-turn','b','b'),{state:n,result:r}=resolveCurrent(s,q,'world');
 assert.equal(r.status,'committed',r.reason);assert.equal(r.npcAction.targetId,id);
 validate(n);assert.deepEqual(resolveCurrent(n,q,'world').result,r);
 return n;
}
test('local job and workshop quotes use the same approach, duration and expenditure as resolution',()=>{
 for(const [intent,targetId] of [['work','job'],['craft','blade']]){
  const s=yard(),before=structuredClone(s),q=request(s,intent,targetId);
  const preview=intent==='work'?inspectLocalActions(s,'a','player').options.find(x=>x.targetId===targetId):inspectWorkshop(s,'a','player',targetId);
  assert.deepEqual(s,before);assert.equal(preview.approach.route,'experiment');assert.equal(preview.mana,3);
  if(intent==='work'){
   const npc=inspectLocalActions(s,'b','gm').options.find(x=>x.targetId===targetId);
   assert.deepEqual(npc.approach,preview.approach);assert.equal(npc.mana,preview.mana);
  }
  const {state:n,result:r}=resolveCurrent(s,q,'player');
  assert.equal(r.status,'committed',r.reason);assert.equal(r.elapsed,preview.seconds);assert.equal(n.actors.a.mana,100-preview.mana);
  assert.deepEqual((r.occupation??r.inventory).approach,preview.approach);
  assert.deepEqual(resolveCurrent(n,q,'player').state,n);
 }
});
test('a worker recovers the full quoted cost without seeking an unrelated seal',()=>{
 const s=yard();s.actors.b.mana=1;
 const after=turn(turn(s,'rest'),'job');
 assert.equal(after.actors.b.mana,3);assert.equal(after.economy.balances.b,6);assert.equal(after.targets.exam.profession.uses,4);
});
test('the personal craft route cannot stand in for a required credential, named recognition or unknown plans',()=>{
 const s=yard();
 s.targets.job.profession.recognition={specialisations:['cutler']};
 assert.ok(!inspectLocalActions(s,'a','player').options.some(x=>x.targetId==='job'));
 s.goods.recipes.blade.creation.knowledge=['fact-plans'];
 assert.equal(inspectWorkshop(s,'a','player','blade').reason,'workshop-access');
 s.actors.b.knowledge.push('fact-plans');
 Object.assign(s.actors.b.agency.goals[0],{targetId:'blade',intent:'craft'});
 s.goods.recipes.blade.credential={profession:'smith',qualification:'seal'};
 const n=turn(turn(s,'exam'),'blade');
 assert.deepEqual(n.actors.b.career.smith.qualifications,['seal']);assert.equal(n.actors.b.mana,96);
});
function wait(s,seconds){
 const q=request(s,'wait','wait-'+seconds);
 const {state:n,result:r}=lockedGameplayOperation(s,q,'player',{worldTurns:1,maxSeconds:seconds});
 assert.equal(r.status,'committed',r.reason);validate(n);return n;
}
test('a change of method starts a fresh shift and charges only the completed work',()=>{
 const s=yard();s.actors.b.agency.routine={nextAt:0,interval:3600};
 const cut=decodeCurrent(JSON.stringify(wait(s,300)),s.campaignId);
 assert.equal(cut.actors.b.agency.routine.pending.startedAt,0);
 cut.actors.b.career.smith.mastery.temper=40;
 const resumed=wait(cut,300);
 assert.equal(resumed.actors.b.agency.routine.pending.startedAt,300);assert.equal(resumed.actors.b.mana,100);
 const n=wait(resumed,300);
 assert.equal(n.actors.b.mana,99);assert.equal(n.economy.balances.b,6);
});
test('a disclosed livelihood workshop can motivate recovery without an authored shift',()=>{
 const s=yard(),b=s.actors.b;
 b.agency.goals=[];b.mana=1;b.knowledge.push('fact-plans');
 b.agency.livelihood={coinReserve:0,stock:{blade:1},opportunities:{blade:'fact-plans'}};
 validate(s);
 const n=turn(turn(s,'rest'),'blade');assert.equal(n.actors.b.mana,3);
 assert.equal(n.actors.b.agency.goals.length,0);
});
test('an artisan prefers the more reliable of two known methods for the same stock shortage',()=>{
 for(const mastery of [20,40]){
  const s=yard(),b=s.actors.b;
  b.career.smith.mastery.temper=mastery;
  b.agency.goals=[];b.knowledge.push('fact-plans');
  s.goods.recipes.plain=structuredClone(s.goods.recipes.blade);delete s.goods.recipes.plain.creation.specialisation;
  s.targets.plain=structuredClone(s.targets.blade);s.targets.plain.goods.recipe='plain';
  b.agency.livelihood={coinReserve:0,stock:{blade:1},opportunities:{blade:'fact-plans',plain:'fact-plans'}};
  validate(s);turn(s,mastery===20?'plain':'blade');
 }
});
