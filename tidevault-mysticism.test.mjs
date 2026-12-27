import {captain,aim,release} from './tidevault-company.mjs';
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {inspectNpcCombatPreparation,inspectCombatComposition,validate} from './engine.mjs';
import {historicalMysticism} from './mysticism.mjs';
import {meeting,recruit,accepted,foe,site} from './tidevault-fixture.mjs';

const house='supper-house',chapel=site+'-chapel',cantor='power-hearth-worker';
function sanctuary(){
 let s=meeting('mysticism');
 const location=s.actors[foe].location,{law,patron}=s.mysticismSites[site],fact='fact-'+house;
 // A defended shrine at Nhalor's own surf line. An existing vessel lives
 // here. Historical consecrations supply no field, assent or live blessing.
 s.world.entities[house]={kind:'sacred-site',name:'Last Supper House',summary:'Aureth keeps a spare place at every table on the reef.',links:[{kind:'actor',id:patron}],revision:s.revision};
 s.world.facts[fact]={entityId:house,kind:'fact',discovery:'narrative',text:'At the black rock the whole inn rings like a dinner bell under the waves.',revision:s.revision};
 s.mysticismSites[house]={law,patron,location,fact};
 for(const id of ['a',patron])s.actors[id].knowledge.push(fact);
 s.mysticism.a.vessel={site:house};
 s.actors.a.location=location;
 s.actors.a.combatCoordinates={location,x:0,y:0};s.actors[foe].combatCoordinates={location,x:1,y:0};
 // The singer grew up in another town. Their own consecration, position
 // at the far end of the link and actual expenditure are all required.
 const remote=s.mysticismSites[chapel].location;
 Object.assign(s.mysticism[cantor],historicalMysticism(s,cantor,{consecration:4,site:chapel,charge:12}));
 s.actors[cantor].location=remote;
 validate(s);
 s=recruit(recruit(s),'lancer',true);
 const targets={};
 function rite(id,kind,options={},where=location,seconds=8){
  targets[id]={location:where,progress:0,mysticism:{law,site:house,kind,seconds,dc:1,...options}};
 }
 for(const [purpose,kind,extra] of [['manifestation','manifest'],['sanctification','sanctify'],['domain','establish-domain'],
  ['sanctum','link-sanctum',{destination:chapel}],['incarnation','incarnate'],['intercession','offer-intercession']]){
  rite('ask-'+purpose,'petition',{purpose,...(purpose==='sanctum'?{mission:'make-sanctum'}:purpose==='intercession'?{beneficiary:'lancer'}:{})});
  rite('make-'+purpose,kind,extra);
 }
 rite('hearth-reply','answer',{subject:'a'},s.actors[patron].location);
 rite('keep-watch','prepare-rite',{amount:3},location,10);
 rite('take-coal','accept-intercession');
 const pair={mission:'call-home',partner:cantor};
 rite('ask-theophany','petition',{purpose:'theophany',mission:pair.mission});
 rite('invite-voice','offer-concord',pair);
 rite('sing-back','accept-concord',pair,remote);
 rite('ring-bell','seal-theophany',pair,s.actors[patron].location,30);
 function strike(actorId,description,tempo,seconds,mode){
  return {location,progress:0,context:{actorId,description,dc:1,cost:2,seconds,uses:1,requiresKnowledge:[],successFacts:[]},
   mysticismUse:{law,site:house,...(mode?{mode}:{})},combat:{kind:'strike',scaling:'native',opponent:foe,damageKind:'spiritual',damage:1,tempo}};
 }
 targets['call-home']=strike('a','Let every hearth in the drowned town answer the bell at once.','heavy',12,'theophany');
 targets['throw-coal']=strike('lancer','Crack the coal between two fingers and flick the spark into the gills.','quick',5);
 Object.assign(s.targets,targets);
 function office(id,ids){
  s.actors[id].agency.routine={interval:8,nextAt:s.time};
  s.actors[id].agency.goals=ids.map((targetId,i)=>({id:'watch-'+targetId,targetId,intent:targetId==='throw-coal'?'attempt':'cultivate-mysticism',
   motive:'growth',priority:100-i,repeat:targetId==='hearth-reply',done:false,...(targetId==='hearth-reply'?{cooldown:8}:{})}));
 }
 office(patron,['hearth-reply','ring-bell']);office(cantor,['sing-back']);office('lancer',['take-coal','throw-coal']);
 validate(s);
 return s;
}

const art={
 name:'Dessa Copperpot',
 history:'Dessa overturned the royal soup cart when her apprentices were turned away from the victory feast. She wants every shipwrecked sailor to be able to demand a place at the high table. She still charges royal guests triple.',
 personality:{caution:44,ambition:78,diligence:95,compassion:86,sociability:99},
 design:{name:'Room for One More',principle:'Set a place for anyone driven inside. Drive out anything that tries to take their seat.',
  appearance:'A line of red doors marches on brass chicken feet. Their chimneys cough up hot irons. At the bell each door flies open onto a different kitchen.',
  responses:[
   {id:'iron',name:'The House Special',composition:{sacredCast:{site:house,mode:'incarnation',damageKind:'magical',tempo:'heavy',investment:4,opponent:'$opponent'}}},
   {id:'sweep',name:'Ashes Under the Door',composition:{sacredCast:{site:house,mode:'domain',damageKind:'spiritual',tempo:'heavy',investment:4,opponent:'$opponent'}}},
   {id:'ladle',name:'Second Helpings',composition:{sacredCast:{site:house,mode:'domain',damageKind:'magical',tempo:'quick',investment:2,opponent:'$opponent'}}},
   {id:'lid',name:'Drop the Iron Shutter',composition:{sacredCast:{site:house,mode:'domain',against:'magical',investment:2}}}
  ]}
};
test('Aureth answers both shores before the tide reaches the supper house',ctx=>{
 let s=sanctuary();
 const patron=s.mysticism.a.patron,initial=s.mysticism.a.charge;
 const act=(actorId,intent,targetId,principal)=>{
  const step=accepted(s,{actorId,intent,targetId},principal);
  s=step.state;
  return step.result;
 };
 const turn=id=>act(id,'npc-turn',id,'world');
 const rite=id=>act('a','cultivate-mysticism',id,'player');
 const ask=purpose=>{
  rite('ask-'+purpose);
  assert.equal(s.mysticismRequests.a.status,'pending');
  turn(patron);
  assert.equal(s.mysticismRequests.a.status,'approved');
 };
 for(const purpose of ['manifestation','sanctification','domain','sanctum','incarnation','intercession']){
  ask(purpose);
  const before=s.mysticism.a.charge;
  rite('make-'+purpose);
  assert.equal(s.mysticismRequests.a.status,'spent');
  assert.ok(s.mysticism.a.charge<before);
 }
 assert.equal(s.mysticismBlessings.lancer.status,'offered');
 turn('lancer');
 assert.equal(s.mysticismBlessings.lancer.status,'ready');
 ask('theophany');
 rite('invite-voice');
 const laws=s.mysticismLaws[s.mysticism.a.law].transcendent;
 const before=s.mysticism[cantor].charge;
 turn(cantor);
 assert.equal(s.mysticism[cantor].charge,before-laws.partnerCharge);
 assert.equal(s.mysticism.a.concordOffer.status,'accepted');
 const mana=s.actors[patron].mana;
 turn(patron);
 assert.ok(s.mysticism.a.concordOffer.sealed);
 assert.equal(s.actors[patron].mana,mana-laws.patronMana);
 s=captain(s,'mysticism',art);
 const hp=id=>s.actors[id].living.health.hp,active=()=>hp('a')&&hp(foe)&&!(s.actors[foe].combatSurrender?.until>s.time);
 const start=s.time,max=hp(foe),charge=s.mysticism.a.charge,field=s.mysticism.a.domain.remaining;
 const open=act('a','attempt','call-home','gm');
 assert.equal(s.mysticism.a.domain.remaining,field-2);
 assert.equal(s.mysticismRequests.a.status,'spent');
 assert.equal(s.mysticism.a.concordOffer.status,'spent');
 assert.ok(s.mysticism.a.charge<charge);
 assert.ok(open.combat.damage>0);
 // Orra decides when to throw the coal. A paid blessing does not
 // guarantee penetration and does not consume her own Martial reserve.
 const blessed=turn('lancer');
 assert.equal(blessed.combat.opponent,foe);
 assert.equal(s.mysticismBlessings.lancer.status,'spent');
 const baseline=s;
 const fight=pace=>{
  s=structuredClone(baseline);
  let direct=open.combat.damage,allies=blessed.combat.damage,absorbed=0,followed=0,cover=0,replies=0,scald=false,intercepted=0;
  const moves=[];
  // The bell can sound only once. Use the hot irons while the portable
  // incarnation lasts, then fall back on the remaining sanctuary.
  for(let i=0;i<9&&active();i++){
   if(i){
    if(s.actors.a.combatRecovery?.until>s.time){
     act('a','cultivate-mysticism','keep-watch','gm');
    }
    if(pace&&scald&&s.mysticism.a.domain.remaining>=4&&aim(s,'mysticism','lid').ready){
     const before=s.mysticism.a;
     s=release(s,'mysticism','lid').state;
     assert.equal(s.mysticism.a.domain.remaining,before.domain.remaining-2);
     assert.ok(s.mysticism.a.charge<before.charge);
     moves.push('lid');
    }else if(!(s.actors.a.combatGuard?.until>s.time)){
     const g=inspectCombatComposition(s,'a','gm',{stance:'hold'});
     assert.ok(g.ready,g.reason);
     const guard=accepted(s,{actorId:'a',targetId:g.targetId,intent:g.intent,inputs:g.inputs},'gm');
     assert.ok(guard.result.staminaDelta<0);
     s=guard.state;
    }
    const m=s.mysticism.a;
    // In the first line she calls the sweep between short signals.
    // In the second she keeps the same lamps burning as long as she can
    // stand. Quicker releases also leave longer for Orra to follow.
    const quick=pace?hp('a')*2>s.actors.a.living.health.maxHp:i%3===2;
    const id=m.incarnation.remaining>=4&&aim(s,'mysticism','iron').ready?'iron':
     m.domain.remaining<4||quick?'ladle':'sweep';
    if(m.domain.remaining<2)break;
    const move=release(s,'mysticism',id);
    s=move.state;
    assert.ok(s.mysticism.a.charge<m.charge);
    assert.equal(s.mysticism.a.domain.remaining,m.domain.remaining-(id==='ladle'?2:4));
    if(id==='iron')assert.equal(s.mysticism.a.incarnation.remaining,m.incarnation.remaining-4);
    moves.push(id);
    direct+=move.result.combat.damage;
   }
   for(const id of ['warden','lancer']){
    if(!active()||!hp(id)||!i&&id==='lancer')continue;
    const option=inspectNpcCombatPreparation(s,id,'gm').tactics?.preferred;
    if(!option)continue;
    const help=turn(id);
    if(help.npcAction?.follow){
     assert.equal(help.npcAction.follow.ally,'a');
     assert.equal(help.combat.opponent,foe);
     followed++;
    }
    if(help.combat?.opponent===foe)allies+=help.combat.damage??0;
   }
   if(!active())break;
   if(s.actors[foe].combatRecovery?.until>s.time)continue;
   const incoming=turn(foe).combat;
   replies++;
   if(incoming?.kind==='strike'){
    const attack=s.targets[s.actors.a.agency.memory.at(-1)?.targetId];
    scald=attack?.combat?.damageKind==='magical';
    intercepted+=incoming.counter?.absorbed??0;
   }
   if(incoming?.sacredProtection){
    assert.equal(incoming.sacredProtection.site,house);
    absorbed+=incoming.sacredProtection.absorbed;
   }
   cover+=incoming?.coordination?.absorbed??0;
  }
  ctx.diagnostic(JSON.stringify({name:art.name,pace:pace?'hold':'break',patron,partner:before-s.mysticism[cantor].charge,seal:mana-s.actors[patron].mana,
   prep:initial-charge,ritual:open.combat.damage,coal:blessed.combat.damage,moves,direct,allies,absorbed,cover,followed,
   replies,intercepted,seconds:s.time-start,beastHp:hp(foe),leaderHp:hp('a'),charges:s.mysticism.a.charge,domain:s.mysticism.a.domain.remaining}));
  assert.equal(direct+allies,max-hp(foe));
  assert.ok(moves.includes('iron')&&moves.includes('sweep')&&moves.includes('ladle'));
  assert.ok(followed>0&&allies>0);
  validate(s);
  return {absorbed,cover,moves,replies};
 };
 const surge=fight(false),watch=fight(true);
 assert.ok(surge.absorbed>0);
 assert.ok(watch.cover>0&&watch.moves.includes('lid')&&watch.replies>=6);
});
