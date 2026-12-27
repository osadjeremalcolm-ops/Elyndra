import {combatPassages} from './combat-timing.mjs';
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {validate,inspectNpcCombatPreparation,inspectCombatComposition} from './engine.mjs';
import {historicalRunic} from './runic.mjs';
import {common,ready,recruit,foe,accepted} from './tidevault-fixture.mjs';
import {captain,aim,release} from './tidevault-company.mjs';

const edge='barb';
const response=(id,name,site,application,fields)=>({id,name,composition:{runicCast:{site,application,investment:1,...fields}}});
const shot=(tempo,investment=1)=>({opponent:'$opponent',tempo,investment});
const smith={
 name:'Nera Redheel',
 history:'Nera stole the brass bells of a hanging yard to build her first travelling theatre. She collects tyrants as puppets. She wants to hear a leviathan laugh before she dies.',
 personality:{caution:68,ambition:96,diligence:94,compassion:49,sociability:77},
 design:{
  name:'Encore, Little Emperor!',
  appearance:'Brass strings climb from the footlights into the clouds. A squat emperor in a pointed crown steps out of the surf. His mouth hinges open when Nera crooks her hook.',
  principle:'The hook pulls the first string. Fire paired footlights to scald the audience. Freeze the scenery into a shield. Each blow punches a new hole in the painted sea.',
  responses:[
   response('hook','Curtain Call',edge,'warm',shot('quick')),
   response('arch','The Emperor Sneezes','plate','warm',{...shot('heavy'),array:true}),
   response('wheel','Painted Sea','wheel','brace',{against:'kinetic'}),
   response('halo','Falling Sky','canopy','warm',{against:'magical',replace:true}),
   response('fare','Kiss the Ring','toll','warm',shot('heavy',2)),
   response('ferry','The Emperor Bursts','coach','warm',{...shot('heavy'),array:true}),
   response('wake','Final Bow','wake','warm',shot('heavy',2))
  ]
 }
};
function stage(){
 let s=ready('runic');
 const shore=s.actors.a.location,position=s.actors.a.combatCoordinates;
 const location=common.actors.a.location,p=s.runicPatterns['long-wave'],law=p.law;
 // The vent plates are admitted as prior work, with finite stored
 // charges and no calibration or connections on the additional pieces.
 s.runicPatterns.rime={...p,name:'Painted sea',
  glyphs:['thermal-frost','thermal-warm','structure-brace','structure-reinforce','reinforcement-4','stability-4','duration-1']};
 const parts={canopy:'Skycloth',coach:'Right strings',axle:'Left strings',wheel:'Painted sea',toll:'The crown',wake:'The proscenium',chime:'Orra’s handbell'};
 const inscriptions={};
 for(const [id,name] of Object.entries(parts)){
  s.world.entities[id]={kind:'object',name,summary:'One of the stolen bells, cast anew.',links:[{kind:'actor',id:'a'}],revision:s.revision};
  s.runicSites[id]={location:shore,pattern:['canopy','wheel'].includes(id)?'rime':'long-wave',...(['wheel','chime'].includes(id)?{portable:true}:{})};
  inscriptions[id]={charge:s.runicLaws[law].cores[p.core].capacity};
 }
 const ids=Object.keys(parts);
 Object.assign(s.runic.a,historicalRunic(s,'a',{order:16,learnedPatterns:['long-wave','rime'],inscriptions},
  {registered:{entities:ids,runicSites:ids}},'fact-plate'));
 s.goods.items.steel={kind:'material',name:'Brass of the hanging yard',material:{grade:7,rarity:'rare',purity:100,condition:100,
  origin:'A stolen bell',form:'ingot',properties:{hardness:120,resonance:120},traits:[]}};
 s.goods.items.hook={name:'The Puppet Hook',kind:'weapon'};
 s.goods.recipes.barb={inputs:{steel:2},outputs:{hook:1},tools:{},failure:{},creation:{
  profession:'smithing',skills:['forging'],challenge:70,properties:{hardness:['steel'],resonance:['steel']},
  equipment:{slot:'weapon',channel:'magical',system:'runic',property:'hardness',divisor:20,
   durability:{property:'hardness',divisor:10,wear:1},inscription:{property:'resonance',divisor:6,maximumLayers:1}}}};
 s.actors.a.career={smithing:{cp:0,skills:['forging'],qualifications:[],reputation:0,mastery:{forging:95}}};
 Object.assign(s.goods.stocks.a,{steel:2,[p.material]:3,[p.core]:1});
 s.targets.hook={location:shore,progress:0,goods:{kind:'craft',recipe:'barb',cost:0,seconds:8,dc:1,uses:1}};
 validate(s);
 const made=accepted(s,{actorId:'a',intent:'craft',targetId:'hook'},'player');
 assert.equal(made.result.success,true);
 const weapon=made.result.inventory.creation.item;s=made.state;
 s.world.entities[edge]={kind:'object',name:'Last clapper',summary:'The iron tongue riveted to the hook.',links:[{kind:'actor',id:'a'}],revision:s.revision};
 s.runicSites[edge]={location,portable:true,pattern:'long-wave',host:{item:weapon,property:'resonance',minimum:54}};
 const work=(kind,subject,extra={})=>({location:subject===edge?location:shore,progress:0,runic:{law,kind,subject,seconds:8,dc:1,...extra}});
 Object.assign(s.targets,{
  'to-yard':{location:shore,progress:0,travel:{to:location,cost:6,seconds:30,requires:['walk']}},
  'to-shore':{location,progress:0,travel:{to:shore,cost:6,seconds:30,requires:['walk']}},
  engrave:work('inscribe',edge),fuel:work('charge-core',edge,{amount:65}),
  'warm-hook':{location,progress:0,context:{actorId:'a',description:'Steam crawls up the hook.',dc:1,seconds:2,cost:0,uses:1,requiresKnowledge:[],successFacts:[]},runicUse:{site:edge,application:'warm'}},
  'raise-hook':{location,progress:0,goods:{kind:'equip',item:weapon,cost:0,seconds:1,dc:0,uses:1}},
  'yard-rest':{location,progress:0,healthCare:{kind:'rest',hp:0,cost:0,seconds:1800,uses:1,manaRecovery:{amount:25,ceiling:100}}},
  'align-toll':work('calibrate-artifact','toll'),'align-wake':work('calibrate-artifact','wake'),
  'link-west':work('link-core','plate',{other:'spare'}),'link-east':work('link-core','coach',{other:'axle'})
 });
 validate(s);
 function act(targetId,intent='cultivate-runic'){
  const o=accepted(s,{actorId:'a',intent,targetId},'player');
  assert.notEqual(o.result.success,false,targetId);s=o.state;
 }
 for(const id of ['align-toll','align-wake','link-west','link-east'])act(id);
 s=recruit(recruit(s),'lancer',true);
 s.targets.loan=work('offer-artifact','chime',{other:'lancer'});
 s.targets.borrow=work('accept-artifact','chime');
 act('loan');
 const willing=s.actors.lancer.agency;
 // Orra takes the handbell before a twelve-hour break from work.
 // She can still react to an attack and choose her own technique.
 willing.routine.nextAt=s.time;willing.routine.interval=43200;
 willing.combatTactics=true;
 willing.combatStyle={name:'Echo the footlights',methods:{'runic:chime:warm':40},actions:{}};

 willing.goals.push({id:'take-the-bell',targetId:'borrow',intent:'cultivate-runic',motive:'growth',priority:100,repeat:false,done:false});
 s=accepted(s,{actorId:'lancer',intent:'npc-turn',targetId:'lancer'},'world').state;
 assert.equal(s.runicArtifacts.chime.owner,'lancer');
 assert.equal(s.runicArtifacts.chime.creator,'a');
 // The detachable clapper is finished in a quiet workshop. Each rest
 // and deposit has a real cost. Returning to the reef resumes exposure.
 act('to-yard','move');
 act('engrave');
 while(s.actors.a.mana<65)act('yard-rest','rest');
 act('fuel');act('raise-hook','equip');act('warm-hook','attempt');
 for(let i=0;i<4;i++){
  while(s.actors.a.mana<65)act('yard-rest','rest');
  act('fuel');
 }
 while(s.actors.a.mana<15)act('yard-rest','rest');
 act('to-shore','move');s.actors.a.combatCoordinates=position;
 return captain(s,'runic',smith);
}

test('Nera stages a royal execution with a charged hook and paired footlights',ctx=>{
 let s=stage();
 const afterRevision=s.revision,start=s.time,points=id=>s.actors[id].living.health.hp;
 const living=()=>points('a')&&points(foe)&&!(s.actors[foe].combatSurrender?.until>s.time);
 const order=['hook','wheel','arch','fare','ferry','wake'];
 let charge=0,shield=0,borrowed=0,arrays=0;
 function take({state,result:r}){
  shield+=r.combat?.counter?.absorbed??0;
  if(r.runeUse?.site===edge){
   assert.equal(r.combat.weapon.item,s.runicSites[edge].host.item);
   assert.equal(r.combat.weapon.integrity.wear,1);
  }
  if(r.runeUse?.site==='chime'){
   assert.ok(r.npcAction.follow);
   borrowed+=r.combat.damage;
   assert.equal(r.manaDelta,0);
  }
  if(r.runeUse?.apex){
   assert.equal(r.runeUse.charges.length,2);
   assert.equal(new Set(r.runeUse.charges.map(x=>x.site)).size,2);
   arrays++;
  }
  if(r.runeUse){
   for(const u of r.runeUse.charges??[r.runeUse]){
    const b=s.runicArtifacts[u.site],a=state.runicArtifacts[u.site];
    assert.equal(a.charge,b.charge+u.chargeDelta);
    assert.equal(a.integrity,b.integrity+u.integrityDelta);
    assert.ok(u.chargeDelta<0&&u.integrityDelta<0);charge-=u.chargeDelta;
   }
  }
  s=state;
 }
 const recovering=id=>s.actors[id].combatRecovery?.until>s.time;
 function breathe(){
  const b=inspectNpcCombatPreparation(s,'a','gm').options.find(x=>x.kind==='recover');
  take(accepted(s,{actorId:'a',intent:b.intent,targetId:b.targetId},'gm'));
 }
 for(const id of order){
  if(!living())break;
  if(recovering('a'))breathe();
  if(!['hook','wheel','arch'].includes(id)&&!(s.actors.a.combatGuard?.until>s.time)){
   const p=inspectCombatComposition(s,'a','gm',{stance:'evade'});
   assert.ok(p.ready,p.reason);
   take(accepted(s,{actorId:'a',intent:p.intent,targetId:p.targetId,inputs:p.inputs},'gm'));
  }
  take(release(s,'runic',id));
  for(const actorId of ['warden','lancer',foe]){
   if(!living()||!points(actorId))continue;
   if(actorId!==foe){
    if(!inspectNpcCombatPreparation(s,actorId,'gm').tactics?.preferred)continue;
   }else{
    if(recovering(foe)&&recovering('a'))breathe();
    if(recovering(foe))continue;
    if(s.actors[foe].agency.routine.nextAt>s.time&&!inspectNpcCombatPreparation(s,foe,'gm').tactics?.preferred)continue;
    // If neither blow staggered the leviathan long enough, replace the
    // backdrop with its magical counterpart before the next surge.
    if(id==='arch'&&aim(s,'runic','halo').ready)take(release(s,'runic','halo'));
   }
   take(accepted(s,{actorId,intent:'npc-turn',targetId:actorId},'world'));
  }
 }
 const {beats:[beat],mechanics}=combatPassages(s,['a','warden','lancer',foe],{afterRevision,beats:[{throughRevision:s.revision,duration:'Until the curtain falls'}]});
 const hits=beat.contacts.filter(x=>x.opponent===foe);
 const damage=rows=>rows.reduce((n,x)=>n+x.damage,0);
 const own=hits.filter(x=>x.actor==='a'),dealt=damage(own),allies=damage(hits)-dealt;
 const recovery=beat.turningPoints.filter(x=>x.event==='recovered'&&x.actor===foe).reduce((n,x)=>n+x.hpDelta,0);
 const follow=hits.filter(x=>x.follow).length;
 ctx.diagnostic(JSON.stringify({key:'runic',seconds:s.time-start,arrays,charge,shield,dealt,allies,borrowed,follow,recovery,remaining:points(foe),captain:points('a')}));
 assert.equal(mechanics.worldSeconds,s.time-start);
 assert.equal(dealt+allies-recovery,s.actors[foe].living.health.maxHp-points(foe));
 assert.equal(beat.contacts.reduce((n,x)=>n+(x.counterAbsorbed??0),0),shield);
 assert.ok(shield>0&&borrowed>0&&follow>0&&arrays>0);
 assert.ok(own.length>=3&&own.every(x=>x.method===smith.design.name&&x.application));
 assert.ok(!aim(s,'runic','hook').ready);
 validate(s);
});
