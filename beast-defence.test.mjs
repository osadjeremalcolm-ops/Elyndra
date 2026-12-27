import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createStartingWorld} from './starting-world.mjs';
import {resolveCurrent,inspectNpcCombatPreparation,validate} from './engine.mjs';
import {beastStages,beastBand} from './beast-ranks.mjs';
import {activeBeastManifestation} from './beast-utility.mjs';
import {ordinaryHuman} from './living-actor.mjs';

const id='dragon-veyrath',fact='fact-winter-watch';
const world=createStartingWorld({campaignId:'winter',region:'asteria',playerName:'Finch',progressionDifficulty:'high'});
const request=(s,q)=>({campaignId:s.campaignId,rulesVersion:s.rulesVersion,requestId:'winter-'+s.revision,expectedRevision:s.revision,...q});
function ambush(band){
 const inputs={facts:{[fact]:{entityId:'person-'+id,kind:'fact',discovery:'narrative',text:'The winter hunt has passed the last watchtower.'}},
  beastHistory:{[id]:{band,...(band>=2?{branch:'pursuit'}:{}),fact}}};
 const r=band?resolveCurrent(world,request(world,{intent:'gm-register',inputs}),'gm'):{state:structuredClone(world)};
 if(band)assert.equal(r.result.status,'committed',r.result.detail);
 const s=r.state,a=s.actors[id],location=a.location;
 s.actors.a.location=location;
 a.combatCoordinates={location,x:0,y:0};
 // One manifestation or one breath. The hunters are well outside
 // claw reach and the dragon cannot pay for both magical actions.
 a.mana=12;
 const distance=20;
 s.actors.second={attribute:100,proficiency:99,location,controller:'visitor',mana:100,knowledge:[],living:ordinaryHuman('Briar')};
 const damage=Math.floor(a.living.health.maxHp/10);
 for(const [hunter,d] of [['a',-distance],['second',distance]]){
  const b=s.actors[hunter];b.attribute=100;b.proficiency=99;
  b.combatCoordinates={location,x:d,y:0};
  s.targets['bolt-'+hunter]={location,progress:0,context:{actorId:hunter,description:'Fire a winter bolt',dc:1,cost:1,seconds:2,uses:1,requiresKnowledge:[],successFacts:[]},
   combat:{kind:'strike',opponent:id,damageKind:'magical',damage,repeatable:true,reach:50}};
 }
 s.targets.echo=structuredClone(s.targets['bolt-second']);
 s.targets.echo.combat.damageKind='spiritual';
 validate(s);return s;
}
function act(s,actorId,intent,targetId){
 const q=request(s,{actorId,intent,targetId}),principal=s.actors[actorId].controller;
 const {state:t,result:r}=resolveCurrent(s,q,principal);
 assert.equal(r.status,'committed',r.reason);
 assert.equal(t.time,s.time+r.elapsed);
 assert.equal(t.actors[actorId].mana,s.actors[actorId].mana+r.manaDelta);
 if(intent==='npc-turn'){
  const replay=resolveCurrent(t,q,principal);
  assert.equal(replay.state,t);
  assert.deepEqual(replay.result,r);
 }
 return {t,r};
}
const bolt=(s,hunter='a')=>act(s,hunter,'attempt','bolt-'+hunter);
const reply=s=>act(s,id,'npc-turn',id);
const view=s=>inspectNpcCombatPreparation(s,id,'gm');

for(const [band,name] of beastStages.entries())test(name+' independently responds to a crossfire on its last reserve',()=>{
 const first=bolt(ambush(band)),second=bolt(first.t,'second'),s=second.t;
 assert.ok(first.r.combat.damage>0&&second.r.combat.damage>0);
 const before=JSON.stringify(s),decision=view(s).tactics.preferred;
 assert.equal(JSON.stringify(s),before);
 const {t,r}=reply(s);
 assert.equal(beastBand(t,id),band);
 assert.equal(decision.seconds,r.elapsed);
 assert.ok(r.manaDelta<0||r.staminaDelta<0);
 if(band<2){
  assert.equal(activeBeastManifestation(t,id),null);
  assert.ok(['guard','strike'].includes(r.combat.kind));
  if(r.combat.kind==='guard')assert.ok(r.combat.established&&r.staminaDelta<0);
  if(r.combat.kind==='strike')assert.ok(['a','second'].includes(r.combat.opponent));
  if(band===1){
   assert.equal(r.combat.mode,'brace');
   assert.equal(r.combat.interceptions,2);
   const one=bolt(t),two=bolt(one.t,'second'),third=bolt(two.t);
   assert.equal(one.t.actors[id].combatGuard.interceptions,1);
   for(const hit of [one,two]){
    assert.equal(hit.r.combat.guard,'brace');
    assert.equal(hit.r.combat.impact.guardAndCover,Math.floor(hit.r.combat.impact.output/3));
    assert.equal(hit.t.actors[id].living.health.stamina,t.actors[id].living.health.stamina);
    assert.deepEqual(hit.t.evolvedAbilities[id],t.evolvedAbilities[id]);
    validate(hit.t);
   }
   assert.equal(two.t.actors[id].combatGuard,undefined);
   assert.equal(third.r.combat.guard,null);
   assert.equal(third.r.combat.damage,first.r.combat.damage);
   const hurt=structuredClone(one.t);
   const [part]=hurt.targets[r.npcAction.targetId].combat.requires;
   hurt.actors[id].living.health.injuries=[{id:'torn',site:part,description:'Torn by a harpoon',blocks:[part]}];
   assert.equal(bolt(hurt,'second').r.combat.guard,null);
  }
 }else{
  assert.equal(r.evolvedAbility.name,'Furnace Heart');
  assert.equal(decision.method,r.evolvedAbility.name);
  assert.equal(r.manaDelta,-12);assert.equal(t.actors[id].mana,0);
  const routine=t.actors[id].agency.routine;
  assert.equal(routine.nextAt,t.time+routine.interval);
  const ward=activeBeastManifestation(t,id);
  const one=bolt(t),two=bolt(one.t,'second');
  for(const [prior,hit] of [[first,one],[second,two]]){
   const {combat}=hit.r;
   assert.ok(combat.hit);
   assert.equal(combat.evolvedProtection.manifestation,ward.name);
   assert.equal(combat.evolvedProtection.absorbed,Math.floor(combat.impact.output*ward.resistance/100));
   assert.ok(combat.damage<prior.r.combat.damage);
   assert.deepEqual(hit.t.evolvedAbilities[id],t.evolvedAbilities[id]);
  }
  if(band===8){
   const other=act(t,'second','attempt','echo');
   assert.equal(other.r.combat.evolvedProtection?.manifestation,undefined);
   const late=act(t,'a','wait','wait-'+(ward.until-t.time));
   assert.equal(activeBeastManifestation(late.t,id),null);
   assert.equal(bolt(late.t).r.combat.damage,first.r.combat.damage);
  }
  validate(two.t);
 }
 validate(t);
});

test('an unfunded counterattack requires a real sustained threat before spending the last reserve on defence',()=>{
 const fresh=bolt(ambush(4)).t;
 const cast=s=>view(s).tactics?.preferred?.method==='Furnace Heart';
 assert.ok(!cast(fresh));
 const mixed=act(fresh,'second','attempt','echo');
 assert.ok(!cast(mixed.t));
 const repeated=bolt(fresh).t;
 assert.ok(cast(repeated));
 const unable=structuredClone(repeated);
 unable.actors[id].living.health.injuries=[{id:'burn',site:'throat',description:'Burned throat',blocks:['breath-organ']}];
 assert.ok(!cast(unable));
 const poor=structuredClone(repeated);
 poor.actors[id].mana=11;
 assert.ok(!cast(poor));
 const stale=act(fresh,'a','wait','wait-91');
 assert.ok(!cast(bolt(stale.t,'second').t));
});

test('a fresh release must still reach the assailant within the observed encounter',()=>{
 const s=ambush(4);
 s.actors[id].mana=100;
 const hurt=bolt(s).t;
 // Five seconds to raise it, five to recover, four for Thunderhead Shear.
 const now=act(hurt,'a','wait','wait-76').t;
 const late=act(hurt,'a','wait','wait-77').t;
 assert.equal(view(now).tactics.preferred.method,'Furnace Heart');
 assert.notEqual(view(late).tactics.preferred.method,'Furnace Heart');
 const decision=reply(late);
 assert.notEqual(decision.r.evolvedAbility?.utility,'manifest');
});
