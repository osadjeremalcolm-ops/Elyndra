import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createStartingWorld} from './starting-world.mjs';
import {inspectNpcCombatPreparation,validate} from './engine.mjs';
import {activeBeastManifestation,utilityView} from './beast-utility.mjs';
import {beastMethods} from './beast-techniques.mjs';
import {beastBand,beastStages} from './beast-ranks.mjs';
import {combatPassages} from './combat-timing.mjs';
import {registerMartial} from './martial.mjs';
import {historicalMC01} from './martial-mc01.mjs';
import {growEmbodiedHealth,growEndurance} from './physical-health.mjs';
import {ordinaryHuman} from './living-actor.mjs';
import {accepted} from './tidevault-fixture.mjs';

// Nine independent histories. No individual is promoted between battles.
// Route, anatomy, learned form and personality belong to that one animal.
const lives=[
 ['wildlife-valedorn',null,null,null,24,68,
  'Rush steals apples from the ferry. She trots back at the sound of a split reed, puts her antlers between the ferryman and danger, then bolts for the sedge.'],
 ['wildlife-lythria','iron-tideclaw',null,null,31,87,
  'Lockjaw wedges his iron shell into the sea gate at low tide. He has just learnt to tell a dockhand asking for cover from a gull cracking oysters on his back.'],
 ['wildlife-asteria','aurora-glasswing','pursuit','aurora-radiance',81,39,
  'A quarry lantern raised Pearl among mirrors. She banks into her own radiance, cutting bright crescents off her wings and following the glint of a drawn bow.'],
 ['wildlife-dravaryn','winterheart-wolf','pursuit','winterheart-mantle',90,23,
  'Bittermilk stole the winter pack from her sire. Her howl freezes the breath in a fleeing hunter’s mouth. She keeps the ice on her jaws for the return run.'],
 ['wildlife-ashglass','monolith-basilisk','shelter','surge-eyes',46,82,
  'The basilisk keeps a gallery of stolen faces. Its glassfire gaze pins intruders in the reflected light of the cavern. Breaking sight around the basalt columns lets them escape.'],
 ['wildlife-redspire','dreadspine-manticore','pursuit','surge-tail',94,19,
  'The Redspire widow feeds on cliff crabs, not people. She coils venom into a single spine and folds her wings to catch poachers before they reach her stolen brood.'],
 ['treant-ithral','ancient-grovekeeper','shelter','surge-branches',27,93,
  'Ithral keeps the old flood channel open for a forest that walks once in a century. Every bough sings the same deep warning. The answering roots snap up under the axe line.'],
 ['dragon-veyrath',null,'pursuit','surge-breath-organ',80,54,
  'Veyrath follows the aurora home. Frost gathers inside the furnace behind the tongue until one precise curtain of ice cuts the saddle off from the roost.'],
 ['leviathan-nhalor','worldtide-leviathan','shelter','surge-fins',45,80,
  'Nhalor holds the returning tide in a chamber behind the heart. His fins beat the rhythm of the trench until the water surges through the only breach in the reef.']
];
const land=createStartingWorld({campaignId:'nine-ranges',region:'asteria',playerName:'Fen',progressionDifficulty:'high'});
function escort(band){
 const [id,form,branch,,ambition,caution,text]=lives[band],fact='fact-first-crossing';
 const inputs={facts:{[fact]:{entityId:'person-'+id,kind:'fact',discovery:'narrative',text}},
  ...(band?{beastHistory:{[id]:{band,fact,...(form?{form}:{}),...(branch?{branch}:{})}}}:{})};
 const coast=structuredClone(land);
 if(band>=1&&band<=3)coast.lifecycles[id].ageSeconds=(20+band*5)*31536000;
 const s=accepted(coast,{intent:'gm-register',inputs},'gm').state;
 const wild=s.actors[id],location=wild.location;
 Object.assign(wild.agency.personality,{ambition,caution,diligence:91,compassion:65+Math.floor(caution/4)});
 wild.agency.relationships.a={trust:92,respect:74,affection:68,fear:0,resentment:0,loyalty:70,dependence:0,compatibility:65};
 s.actors.a.location=location;
 s.actors.a.career={'beast-training':{cp:12,skills:['handling'],qualifications:[],reputation:1}};
 // Match the bowman's ordinary accuracy and defence to this local
 // animal. A veteran ferryman has one extra rank with the line.
 // Both sides are already trained to survive a crossing in this range.
 // Their existing bodies bear the strikes. The ferryman and the bowman
 // cannot spend the animal's reserves or select its returning blow.
 const [road,t]=Object.entries(s.targets).find(([,x])=>x.travel?.to===location&&x.travel.requires.includes('walk'));
 s.actors.poacher={controller:'visitor',living:ordinaryHuman('The Salt Bow'),mana:100,attribute:wild.attribute,proficiency:wild.proficiency,knowledge:t.travel.knowledge?[t.travel.knowledge]:[],location:t.location};
 const realm=[3,5,10,14,19,22,23,24,24][band];
 for(const a of ['a','poacher']){
  registerMartial(s,{martialEnroll:{[a]:{law:'foundation-martial',talent:{group:'martial',disciplines:['martial'],profile:'B'}}}});
  const before=structuredClone(s);
  Object.assign(s.martial[a],historicalMC01(s,a,{realm,...(realm>=23?{adaptedRealm:'glassreach-realm'}:{})}));
  growEndurance(before,s,a);growEmbodiedHealth(before,s,a);
  const h=s.actors[a].living.health;h.hp=h.maxHp;h.stamina=h.maxStamina;
 }
 const greet='greet-'+id;
 s.targets[greet]??={location,progress:0,social:{npc:id,kind:'greet',seconds:2}};
 const bow=(actorId,opponent,description,damage,seconds)=>({location,progress:0,
  context:{actorId,description,cost:2,seconds,uses:1,requiresKnowledge:[],successFacts:[],dc:1},
  combat:{kind:'strike',opponent,damageKind:'magical',damage,repeatable:true,reach:40}});
 const force=[5,12,32,250,1800,8400,44000,155000,420000][band];
 s.targets.line=bow('a','poacher','Cast the burning ferry line.',force,3);
 s.targets.shot=bow('poacher','a','Shoot through the ferry rail.',force,12);
 s.targets.net=bow('poacher',id,'Cast a barbed net across the trail.',force,15);
 s.actors.a.attribute=wild.attribute;s.actors.a.proficiency=wild.proficiency+1;
 validate(s);
 const joint=accepted(s,{intent:'interact',actorId:'a',targetId:greet,inputs:{purpose:band?'invite-party':'bond-beast',utterance:'Take the crossing with me?'}},'player');
 assert.equal(joint.result.social.party?.kind,'accepted');
 const arrival=accepted(joint.state,{actorId:'poacher',targetId:road,intent:'move'},'visitor');
 return accepted(arrival.state,{actorId:'poacher',targetId:'wait-300',intent:'wait'},'visitor').state;
}

for(const [band,[id,form,branch,call]] of lives.entries())test(beastStages[band]+' crossing with '+id,ctx=>{
 const crossing=escort(band);
 function repel(plan){
  let s=structuredClone(crossing);
  const afterRevision=s.revision,start=s.time,events=[];
  const location=s.actors[id].location;
  for(const [actor,x] of [['a',-1],[id,0],['poacher',2]])s.actors[actor].combatCoordinates={location,x,y:0};
  const act=(actorId,intent,targetId,principal=s.actors[actorId].controller)=>{
   const {state,result}=accepted(s,{actorId,intent,targetId},principal);
   s=state;return result;
  };
  const live=()=>[id,'a','poacher'].every(x=>s.actors[x].living.health.hp>0);
  const respond=()=>{
   const move=inspectNpcCombatPreparation(s,id,'gm').tactics?.preferred;
   if(!move)return;
   const r=act(id,'npc-turn',id,'world');
   events.push([r.evolvedAbility?.name??move.method??move.kind,r.combat?.damage??r.health?.hpDelta??0]);
   assert.equal(r.elapsed,move.seconds);
   if(move.following)assert.equal(r.npcAction.follow.revision,move.following);
  };
  assert.equal(beastBand(s,id),band);
  if(form)assert.equal(s.biologicalForms[id].form,form);
  if(branch)assert.equal(s.beastAscents[id].branch,branch);
  if(band)assert.ok(beastMethods(s,id).length);
  // First the loose line is threatened. Only the companion decides
  // whether to cover its carrier or follow the counterstroke.
  act('poacher','attempt','shot');
  const reply=act('a','attempt','line');
  if(live())respond();
  for(let i=0;i<8&&live();i++){
   // A trophy hunter aims most volleys at the animal. A robber
   // doubles back on the pilot to take the ferryman's purse.
   const attack=(plan==='hunt'?i>0&&i%3===0:i%4!==0)?'shot':'net';
   act('poacher','attempt',attack);
   if(!live())break;
   // The GM can choose a creature's signature after a direct attack.
   // If another motion still owns the recovery clock, reconsider later.
   const skill=call&&!activeBeastManifestation(s,id)&&utilityView(s,id).find(x=>x.key===call);
   if(skill&&skill.readyAt<=s.time&&s.actors[id].mana>=skill.cost&&(!s.actors[id].combatRecovery||s.actors[id].combatRecovery.until<=s.time)){
    const r=act(id,skill.intent,skill.targetId,'gm');
    assert.equal(r.manaDelta,-skill.cost);assert.equal(activeBeastManifestation(s,id).key,call);
    events.push([skill.name,0]);continue;
   }
   if(attack==='shot')act('a','attempt','line');
   if(live())respond();
  }
  const {beats:[b],mechanics}=combatPassages(s,['a','poacher',id],{afterRevision,beats:[{throughRevision:s.revision,duration:'The length of the crossing'}]});
  const blows=b.contacts.filter(x=>x.actor===id),damage=blows.reduce((n,x)=>n+x.damage,0);
  const forms=b.manifestations.filter(x=>x.actor===id&&x.discipline==='beast');
  const follow=blows.filter(x=>x.follow);
  const helped=b.contacts.filter(x=>x.cover?.actor===id);
  const covered=helped.reduce((sum,c)=>sum+c.cover.absorbed,0);
  const coverings=b.actions.filter(x=>x.actor===id&&x.kind==='team').reduce((n,x)=>n+x.attempts,0);
  const hits=blows.filter(x=>x.hit).length;
  ctx.diagnostic(JSON.stringify({band,id,plan,seconds:s.time-start,events,hits,damage,covered,coverings,reply:reply.combat.damage,follow:follow.length,casts:forms.length,hp:s.actors[id].living.health.hp}));
  assert.equal(s.time-start,mechanics.worldSeconds);
  assert.ok(events.length);
  assert.ok(blows.length||coverings);
  const attacks=b.contacts.filter(x=>x.actor==='a');
  const paid=attacks.reduce((v,x)=>v+x.damage,0)+damage;
  assert.equal(paid,s.actors.poacher.living.health.maxHp-s.actors.poacher.living.health.hp);
  assert.equal(b.actions.filter(x=>x.actor===id&&x.kind==='manifest').reduce((n,x)=>n+x.successes,0),forms.length);
  // Cover and attack are distinct voluntary choices. A miss or an
  // unspent guard cannot count as delivered damage or protection.
  for(const hit of follow){
   const lead=b.contacts.find(x=>x.revision===hit.follow.revision);
   assert.ok(lead?.actor==='a'&&lead.damage>0&&lead.opponent===hit.opponent);
  }
  assert.ok(blows.every(x=>x.opponent==='poacher'&&(x.hit||!x.damage)));
  assert.ok(forms.every(x=>x.success&&x.until>start));
  assert.ok(b.actions.filter(x=>x.actor===id&&x.kind==='manifest').every(x=>x.spent.some(p=>p.resource==='mana'&&p.spent>0)));
  if(call)assert.ok(forms.some(x=>x.subject===call));
  else assert.equal(forms.length,0);
  validate(s);
  return {covered,attempts:blows.length,coverings,follow:follow.length};
 }
 const hunt=repel('hunt'),raid=repel('raid');
 assert.ok(hunt.attempts+raid.attempts>0);
 assert.ok(raid.coverings+raid.follow>0);
});
