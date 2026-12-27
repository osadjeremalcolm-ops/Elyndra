import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createStartingWorld} from './starting-world.mjs';
import {resolveCurrent,inspectNpcCombatPreparation,validate} from './engine.mjs';
import {beastBand,beastStages} from './beast-ranks.mjs';
import {registerMartial} from './martial.mjs';
import {historicalMC01} from './martial-mc01.mjs';
import {growEmbodiedHealth,growEndurance} from './physical-health.mjs';
import {ordinaryHuman} from './living-actor.mjs';
import {embodiedCapability} from './native-durability.mjs';
const dragon='dragon-veyrath',fact='fact-snowbound',world=createStartingWorld({campaignId:'ice',region:'asteria',playerName:'Finn',progressionDifficulty:'high'});
const request=(s,q)=>({campaignId:s.campaignId,rulesVersion:s.rulesVersion,expectedRevision:s.revision,requestId:'ice-'+s.revision,...q});
function meeting(band){
 const inputs={facts:{[fact]:{entityId:'person-'+dragon,kind:'fact',discovery:'narrative',text:'Watched the winter passes.'}},beastHistory:{[dragon]:{band,fact,...(band>=2?{branch:'pursuit'}:{})}}};
 const opening=band?resolveCurrent(world,request(world,{intent:'gm-register',inputs}),'gm'):{state:structuredClone(world)};
 if(band)assert.equal(opening.result.status,'committed',opening.result.reason);
 const s=opening.state;
 const a=s.actors[dragon],location=a.location,h=a.living.health;
 a.attribute=100;a.proficiency=10;
 a.combatCoordinates={location,x:0,y:0};
 s.actors.hunter={location,mana:100,knowledge:[],living:ordinaryHuman('Bo'),attribute:100,proficiency:99,controller:'visitor'};
 // A hard-to-catch archer and an exposed second hunter exchange
 // volleys from opposite sides. Their ranks support repeated contacts,
 // without dictating either the outcome or the dragon's response.
 for(const [id,d] of [['a',2],['hunter',-2]]){
  const b=s.actors[id];
  b.location=location;
  b.attribute=id==='a'?10:100;b.proficiency=id==='a'?5:99;
  b.combatCoordinates={location,x:d,y:0};
  registerMartial(s,{martialEnroll:{[id]:{law:'foundation-martial',talent:{group:'martial',disciplines:['martial'],profile:'B'}}}});
  const before=structuredClone(s);
  const realm=id==='hunter'?24:[2,4,8,13,19,21,22,23,24][band];
  Object.assign(s.martial[id],historicalMC01(s,id,{realm,adaptedRealm:realm>=23?'glassreach-realm':undefined}));
  growEndurance(before,s,id);growEmbodiedHealth(before,s,id);
  const H=b.living.health; H.hp=H.maxHp;H.stamina=H.maxStamina;
  s.targets['bolt-'+id]={location,progress:0,context:{actorId:id,description:'Release the next volley.',dc:1,cost:1,seconds:15,uses:1,requiresKnowledge:[],successFacts:[]},combat:{kind:'strike',opponent:dragon,damageKind:'magical',damage:Math.max(1,Math.floor(h.maxHp/(id==='a'?500:45))),repeatable:true,reach:28}};
 }
 // The dragon enters this exchange with no mana and just enough
 // stamina for a single full claw strike. Only paid breathing can
 // extend its effort, and the hunters continue pressing it throughout.
 a.mana=0;
 const force=embodiedCapability(s,dragon).force;
 h.stamina=Math.ceil((force+9)/2);
 validate(s);
 return s;
}
function act(s,actorId,intent,targetId){
 const q=request(s,{actorId,intent,targetId}),principal=s.actors[actorId].controller;
 const {state:t,result:r}=resolveCurrent(s,q,principal);
 assert.equal(r.status,'committed',r.reason);
 assert.equal(t.time,s.time+r.elapsed);
 assert.equal(t.actors[actorId].mana,s.actors[actorId].mana+r.manaDelta);
 if(intent==='npc-turn'){
  assert.equal(t.actors[dragon].mana,0);
  assert.equal(t.actors[dragon].living.health.stamina,s.actors[dragon].living.health.stamina+r.staminaDelta);
  if(r.combat.kind==='recover'){
   assert.equal(r.elapsed,10);
   assert.equal(r.staminaDelta,Math.floor(s.actors[dragon].living.health.maxStamina/20));
   assert.deepEqual(t.evolvedAbilities?.[dragon],s.evolvedAbilities?.[dragon]);
   const replay=resolveCurrent(t,q,principal);
   assert.equal(replay.state,t);assert.deepEqual(replay.result,r);
  }else assert.ok(r.staminaDelta<0);
 }
 return {t,r};
}
const volley=(s,b)=>act(s,b,'attempt','bolt-'+b).t;
const reply=s=>act(s,dragon,'npc-turn',dragon);
const preferred=s=>inspectNpcCombatPreparation(s,dragon,'gm').tactics?.preferred;

for(const [band,name] of beastStages.entries())test(name+' manages exertion and changes targets through seven alternating volleys',ctx=>{
 let s=meeting(band),start=s.time,breaths=0,damage=0;
 const strikes=[];
 for(let i=0;i<7;i++){
  const b=i%2?'hunter':'a';
  const ready=volley(s,b);
  if(i===1)assert.equal(preferred(ready)?.kind,'recover');
  const {t,r}=reply(ready);
  if(i===1)assert.equal(r.combat.kind,'recover');
  if(r.combat.kind==='recover')breaths++;
  if(r.combat.kind==='strike'){
   const {opponent,damage:dealt}=r.combat;
   assert.equal(ready.actors[opponent].living.health.hp-t.actors[opponent].living.health.hp,dealt);
   strikes.push(opponent);damage+=dealt;
  }
  s=t;
 }
 assert.equal(beastBand(s,dragon),band);
 assert.ok(s.time-start>=120);
 assert.ok(s.actors[dragon].living.health.hp>0&&damage>0);
 assert.deepEqual(new Set(strikes),new Set(['a','hunter']));
 if(band===2)assert.deepEqual(strikes,['hunter','hunter','a']);
 ctx.diagnostic(JSON.stringify({name,seconds:s.time-start,breaths,strikes,damage}));
 validate(s);
});

test('a recovery injury or expired contact cannot supply a second wind',()=>{
 const first=reply(volley(meeting(0),'a')).t;
 assert.equal(first.actors[dragon].living.health.stamina,0);
 const pressed=volley(first,'hunter');
 assert.equal(preferred(pressed)?.kind,'recover');
 pressed.actors[dragon].living.health.injuries=[{id:'wound',site:'lung',description:'Pierced lung.',blocks:['recovery']}];
 assert.notEqual(preferred(pressed)?.kind,'recover');
 const quiet=act(first,'a','wait','wait-91').t;
 assert.notEqual(preferred(quiet)?.kind,'recover');
 const fresh=volley(quiet,'hunter');
 assert.equal(preferred(fresh)?.kind,'recover');
 const restored=reply(fresh);
 assert.equal(restored.r.staminaDelta,5);
 assert.equal(restored.t.actors[dragon].living.health.stamina,5);
});
