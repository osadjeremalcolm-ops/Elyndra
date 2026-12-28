import {test} from 'node:test';
import assert from 'node:assert/strict';
import {currentFixture,currentRulesReason,resolve,validate,inspectWorkshop} from './engine.mjs';
import {ordinaryHuman} from './living-actor.mjs';
import {emptyWorld} from './world-registry.mjs';
import {historicalSoul} from './soul.mjs';
import {soulFoundation} from './world-native-integration.mjs';

const skill='soul-finishing',source='fact-'+skill;
const command=(s,intent,targetId)=>({campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,
 requestId:'test-'+s.revision,actorId:'a',intent,targetId});
function workshop(){
 const s=currentFixture('soul-craft');
 s.world=emptyWorld('gm');s.actors.a.living=ordinaryHuman('Lapidary');s.actors.a.attribute=50;
 const law=soulFoundation({progressionDifficulty:'high'})[1].soulLaws['foundation-soul'];
 const goods=p=>({location:'yard',progress:0,goods:{uses:1,...p}});
 const stone={name:'Echo stone',kind:'material',material:{grade:3,rarity:'uncommon',purity:90,condition:100,
  origin:'Echo',form:'stone',unit:'piece',properties:{resonance:80},traits:[]}};
 const focus={inputs:{stone:1},outputs:{focus:1},tools:{},failure:{},creation:{
  profession:'lapidary',skills:['cutting'],challenge:30,properties:{resonance:['stone']},
  native:[{system:'soul',subject:'sc',minimum:4,application:'resonance'}]}};
 const setup=resolve(s,{requestId:'set-up',campaignId:s.campaignId,expectedRevision:s.revision,
  rulesVersion:s.rulesVersion,intent:'gm-register',inputs:{
   soulLaws:{sc:law},soulEnroll:{a:{law:'sc',talent:{group:'spirit',disciplines:['soul'],profile:'F'}}},
   entities:{'echo-quarry':{kind:'site',name:'Echo Quarry',summary:'A finite seam.',links:[]}},
   facts:{[source]:{entityId:'echo-quarry',kind:'fact',discovery:'resolved',text:'Notes on precision finishing.'}},
   professions:{lapidary:{skills:['cutting',skill],qualifications:[],
    techniques:{[skill]:{name:'Precision finishing',source,foundations:{cutting:20}}}}},
   accounts:['a'],items:{stone,focus:{name:'Resonance instrument',kind:'tool'}},
   stocks:{a:{},'echo-quarry':{stone:1}},recipes:{focus},
   targets:{sample:goods({kind:'gather',item:'stone',vendor:'echo-quarry',quantity:1,price:0,cost:0,seconds:2,dc:0}),
    make:goods({kind:'craft',recipe:'focus',cost:1,seconds:30,dc:1})}
  }},'gm');
 assert.equal(setup.result.status,'committed',JSON.stringify(setup.result));
 const n=setup.state;
 // Historical training supplies prior attainment, never the paid activation.
 n.actors.a.knowledge.push(source);
 n.actors.a.career={lapidary:{skills:['cutting',skill],qualifications:[],reputation:0,mastery:{cutting:70,[skill]:60}}};
 n.souls.a=historicalSoul(n,'a',{stage:4,su:15});
 validate(n);assert.equal(currentRulesReason(n),null);
 const gathered=resolve(n,command(n,'gather','sample'),'player');
 assert.equal(gathered.result.success,true);return gathered.state;
}
test('Soul finishing uses the established Resonance Formation proof and charges its own workshop once',()=>{
 const s=workshop(),trial=structuredClone(s),design=trial.goods.recipes.focus.creation;
 const {system,subject,application}=design.native[0];
 design.skills.push(skill);design.methods=[{skill,property:'resonance',native:{system,subject,application}}];
 validate(trial);
 const q=command(s,'craft','make');
 for(const [state,why] of [
  [{...historicalSoul(trial,'a',{stage:3,su:15})},'creation-native-capability'],
  [{...trial.souls.a,coherence:0},'creation-native-capability'],
  [{...trial.souls.a,su:0},'soul-units']
 ]){
  const blocked=structuredClone(trial);blocked.souls.a=state;
  const denied=resolve(blocked,q,'player');
  assert.equal(denied.result.reason,why);assert.equal(denied.state,blocked);
 }
 const ordinary=resolve(s,q,'player');assert.equal(ordinary.result.success,true);
 const preview=inspectWorkshop(trial,'a','player','make');
 assert.ok(preview.ready,JSON.stringify(preview));
 const work=resolve(trial,q,'player');assert.equal(work.result.success,true,JSON.stringify(work.result));
 const crafted=work.result.inventory.creation,m=crafted.methods[0],cost=-work.result.soulUse.suDelta;
 assert.ok(cost>0);assert.equal(cost,preview.nativeWork.su);assert.equal(work.result.manaDelta,-1);
 assert.deepEqual(m.native,{system:'soul',subject:'sc',application:'resonance'});assert.equal(m.mastery,60);
 assert.equal(crafted.properties.resonance,m.after);assert.ok(m.after>=m.before);
 assert.deepEqual(crafted.nativeWork,{receipt:q.requestId,application:'resonance',su:cost});
 assert.deepEqual(crafted.nativeWork,ordinary.result.inventory.creation.nativeWork);
 assert.equal(work.state.souls.a.su,trial.souls.a.su-cost);
 assert.deepEqual(work.state.souls.a,ordinary.state.souls.a);
 assert.deepEqual(work.state.souls.a.proofs,trial.souls.a.proofs);
 assert.equal(work.state.goods.stocks.a.stone,undefined);
 assert.deepEqual(resolve(work.state,q,'player').result,work.result);validate(work.state);
});
