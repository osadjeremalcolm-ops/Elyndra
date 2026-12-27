import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createStartingWorld} from './starting-world.mjs';
import {validate,resolveCurrent,inspectNpcCombatPreparation} from './engine.mjs';
import {evolutionView} from './biological-evolution.mjs';
import {beastRole,beastExercise,beastExercises} from './company-beasts.mjs';
import {beastStages} from './beast-ranks.mjs';
import {beastMethods} from './beast-techniques.mjs';

const id='leviathan-nhalor',source='fact-old-reef';
const start=createStartingWorld({campaignId:'winter-reef',region:'asteria',playerName:'Yve',progressionDifficulty:'high'});
const act=(s,action,principal='gm')=>resolveCurrent(s,{campaignId:s.campaignId,requestId:'tide-'+s.revision,expectedRevision:s.revision,rulesVersion:s.rulesVersion,...action},principal);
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
 const v=beastRole(s,id),p=evolutionView(s,id).beastPower;
 assert.equal(v.stage,stage);assert.equal(v.signature.name,band?'Worldtide Rupture':'Tidevault Surge');
 assert.equal(v.signature.part,'fins');assert.equal(v.signature.mana,band?26:12);
 assert.equal(v.branch,band>=2?'shelter':undefined);
 assert.equal(p.manifestation,undefined);
 if(band>=2){
  const u=v.manifestation;
  assert.deepEqual(p.manifestationGroup,{name:'Trench Resonance',forms:p.utilities.filter(x=>x.kind==='manifest')});
  assert.deepEqual(u.forms.map(x=>x.key),['surge-fins']);
  assert.equal(u.mana,p.manifestationGroup.forms[0].cost);
  assert.equal(u.name,'Trench Resonance');assert.equal(u.followThrough.channel,u.channel);
  assert.ok(u.mana+u.followThrough.mana<=v.reserve.mana);
  assert.equal(u.followThrough.earliestContact,s.time+u.seconds+5+v.signature.seconds);
 }else{
  assert.equal(v.manifestation,undefined);
  assert.equal(p.manifestationGroup,undefined);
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

const wing='wildlife-asteria';
function glasswing(band){
 const s=structuredClone(start),fact='fact-quarry-lantern';
 s.lifecycles[wing].ageSeconds=30*31536000;
 const inputs={facts:{[fact]:{kind:'fact',discovery:'narrative',entityId:'person-'+wing,
  text:'She learnt to scatter quarry lanterns into a screen of glinting scales.'}},
  beastHistory:{[wing]:{band,fact,form:band===1?'prismatic-glasswing':'aurora-glasswing',...(band>=2?{branch:'pursuit'}:{})}}};
 const r=act(s,{intent:'gm-register',inputs});
 assert.equal(r.result.status,'committed',r.result.detail);
 return r.state;
}
test('an earned lineage release keeps its name across later forms, costs, activation and expiry',()=>{
 const read=s=>evolutionView(s,wing).beastPower;
 const first=read(glasswing(1)).manifestationGroup;
 assert.equal(first.name,'Prismatic Radiance');
 assert.deepEqual(first.forms.map(x=>x.key),['prismatic-radiance']);
 const s=glasswing(2),location=s.actors[wing].location;
 const group=read(s).manifestationGroup;
 assert.equal(group.name,first.name);
 assert.deepEqual(group.forms.map(x=>[x.key,x.cost]),[['prismatic-radiance',10],['aurora-radiance',8],['surge-scales',12]]);
 const reordered={...s,targets:Object.fromEntries(Object.entries(s.targets).reverse())};
 assert.deepEqual(read(reordered).manifestationGroup,group);
 s.actors[wing].mana=8;
 s.actors.a.location=location;
 s.targets.stone={location,progress:0,context:{actorId:'a',description:'Cast a stone',cost:1,seconds:2,dc:1,uses:1,requiresKnowledge:[],successFacts:[]},
  combat:{kind:'strike',damageKind:'kinetic',damage:4,opponent:wing}};
 const brief=t=>inspectNpcCombatPreparation(t,wing,'gm').company.beast.manifestation;
 assert.ok(brief(s).forms.every(x=>!x.available));
 const attack=act(s,{actorId:'a',intent:'attempt',targetId:'stone'},'player');
 assert.equal(attack.result.status,'committed',attack.result.reason);
 const ready=brief(attack.state);
 assert.equal(ready.name,first.name);assert.equal(ready.formName,'Aurora Radiance');
 assert.deepEqual(ready.forms.filter(x=>x.available).map(x=>x.key),['aurora-radiance']);
 const paid=act(attack.state,{actorId:wing,intent:ready.intent,targetId:ready.targetId});
 assert.equal(paid.result.status,'committed',paid.result.reason);
 assert.equal(paid.result.manaDelta,-ready.mana);assert.equal(paid.state.actors[wing].mana,0);
 const p=read(paid.state),active=p.manifestationGroup.forms.filter(x=>x.active);
 assert.equal(active.length,1);assert.equal(active[0].key,ready.key);
 assert.equal(active[0].receipt,p.manifestation.receipt);
 assert.equal(active[0].until,paid.result.evolvedAbility.until);
 assert.equal(active[0].attackBonus,p.manifestation.attackBonus);
 const live=brief(paid.state);
 assert.equal(live.name,first.name);assert.equal(live.active,true);assert.equal(live.key,ready.key);
 assert.ok(live.forms.every(x=>!x.available&&(x.active||x.blocked==='beast-manifestation-active')));
 const expired=act(paid.state,{actorId:'a',intent:'wait',targetId:'wait-'+ready.duration},'player');
 assert.equal(expired.result.status,'committed',expired.result.reason);
 assert.equal(expired.state.time,active[0].until);
 const end=read(expired.state);
 assert.equal(end.manifestation,undefined);assert.equal(end.manifestationGroup.name,first.name);
 assert.ok(end.manifestationGroup.forms.every(x=>!x.active));
 assert.deepEqual(expired.state.history[active[0].receipt].result,paid.result);
 validate(expired.state);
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
