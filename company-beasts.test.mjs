import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createStartingWorld} from './starting-world.mjs';
import {validate,resolveCurrent} from './engine.mjs';
import {beastRole,beastExercise,beastExercises} from './company-beasts.mjs';
import {beastStages} from './beast-ranks.mjs';
import {beastMethods} from './beast-techniques.mjs';

const id='leviathan-nhalor',source='fact-old-reef';
const start=createStartingWorld({campaignId:'winter-reef',region:'asteria',playerName:'Yve',progressionDifficulty:'high'});
const act=(s,action)=>resolveCurrent(s,{campaignId:s.campaignId,requestId:'tide-'+s.revision,expectedRevision:s.revision,rulesVersion:s.rulesVersion,...action},'gm');
function placed(band){
 const inputs={facts:{[source]:{kind:'fact',discovery:'narrative',entityId:'person-'+id,
  text:'The fins turn the retreating tide into a shield over the shallows.'}},
  ...(band?{beastHistory:{[id]:{band,fact:source,form:'worldtide-leviathan',...(band>=2?{branch:'shelter'}:{})}}}:{})};
 const {state:s,result}=act(start,{intent:'gm-register',inputs});
 assert.equal(result.status,'committed',result.detail);
 return s;
}
for(const [band,stage] of beastStages.entries())test(stage+' uses the attained reef body and its own prices',()=>{
 const s=placed(band),before=structuredClone(s);
 const v=beastRole(s,id);
 assert.equal(v.stage,stage);assert.equal(v.signature.name,band?'Worldtide Rupture':'Tidevault Surge');
 assert.equal(v.signature.part,'fins');assert.equal(v.signature.mana,band?26:12);
 assert.equal(v.branch,band>=2?'shelter':undefined);
 if(band>=2){
  const u=v.manifestation;
  assert.equal(u.name,'Trench Resonance');assert.equal(u.followThrough.channel,u.channel);
  assert.ok(u.mana+u.followThrough.mana<=v.reserve.mana);
  assert.equal(u.followThrough.earliestContact,s.time+u.seconds+5+v.signature.seconds);
 }
 if(band)assert.ok(beastMethods(s,id).some(x=>x.key===v.alternative.method));
 assert.equal(beastRole(s,'a'),undefined);assert.deepEqual(s,before);
 if(band>=2){
  s.actors[id].mana=12;
  assert.equal(beastRole(s,id).manifestation.followThrough,undefined);
  s.actors[id].living.health.injuries.push({blocks:['fins']});
  const limited=beastRole(s,id);
  assert.equal(limited.manifestation.blocked,'injury');assert.notEqual(limited.alternative.part,'fins');
 }
});

test('field work requires owned anatomy, real discovery and the same actor’s effort',()=>{
 let s=placed(4);
 if(!s.actors[id].knowledge.includes(source))s=act(s,{intent:'gm-reveal',inputs:{actorId:id,facts:[source]}}).state;
 const first={part:'fins',skill:'swimming',effort:'moderate',seconds:240,dc:16,action:'Hold the narrow channel against the wash.',finding:'The tide pulls twice near the high rocks.'};
 const second={part:'tail',skill:'balance',effort:'heavy',seconds:120,dc:18,action:'Turn between the two pulls.',finding:'The second gap leaves a tail free to strike.'};
 assert.throws(()=>beastExercises(s,id,source,[first,{...second,part:'wings'}]));
 const inputs=beastExercises(s,id,source,[first,second]),before=structuredClone(s.actors);
 const add=act(s,{intent:'gm-register',inputs});assert.equal(add.result.status,'committed',add.result.detail);
 s=add.state;assert.deepEqual(s.actors,before);assert.equal(add.result.elapsed,0);
 const [one,two]=Object.keys(inputs.targets),go=targetId=>({actorId:id,intent:'attempt',targetId});
 assert.equal(beastExercise(s,id).targetId,one);
 assert.equal(act(s,go(two)).result.status,'rejected');
 const trial=act(s,go(one));assert.equal(trial.result.status,'committed',trial.result.reason);
 assert.equal(trial.result.success,true);assert.ok(trial.result.staminaDelta<0);
 const follow=beastExercise(trial.state,id);assert.equal(follow.targetId,two);
 const end=act(trial.state,go(two));assert.equal(end.result.status,'committed');
 assert.equal(end.result.check.parts.insight,1);assert.equal(beastExercise(end.state,id),undefined);
 assert.equal(end.state.time,s.time+360);assert.equal(end.state.beastAscents[id].band,4);validate(end.state);
});
