import test from 'node:test';
import assert from 'node:assert/strict';
import {currentFixture,resolve,resolveEncounter,validate,inspectCombatComposition} from './engine.mjs';
import {emptyWorld} from './world-registry.mjs';
import {ordinaryHuman} from './living-actor.mjs';
import {candidateCovenantLaw,registerCovenant,prepareCovenant,applyCovenant,covenantView,validateCovenant} from './covenant.mjs';
import {withIntermediateCovenant} from './covenant-middle.mjs';
import {availableTacticalApplication} from './combat-routine.mjs';
import {withAdvancedCovenant} from './covenant-advanced.mjs';
import {withApexCovenant} from './covenant-apex.mjs';
import {withCovenantIdentity,enrollCovenantIdentity} from './covenant-identity.mjs';
import {withCovenantRefinement} from './covenant-refinement.mjs';
import {growEndurance,growEmbodiedHealth} from './physical-health.mjs';

// Earn Grade IX through the native owners, including a withdrawn first
// pact and the independent spirit's physical journey back to the court.
// No permission, combat application, technique proof or receipt is seeded.
function court(){
 const s=currentFixture('covenant-contact');
 s.world=emptyWorld('gm');
 function known(id,kind,links=[]){
  s.world.entities[id]={kind,name:id,summary:'Local '+id,links,revision:0};
  s.world.facts['fact-'+id]={entityId:id,kind:'fact',text:'Known '+id,discovery:'narrative',revision:0};
 }
 for(const [actorId,controller,x] of [['a','player',0],['spirit','spirit-player',0],['foe','guest',1]]){
  const living=ordinaryHuman(actorId);
  Object.assign(living.health,{stamina:100,maxStamina:100});
  s.actors[actorId]={controller,location:'yard',attribute:actorId==='foe'?10:100,proficiency:2,mana:10000,
   knowledge:[],living,...(actorId==='spirit'?{}:{combatCoordinates:{location:'yard',x,y:0}})};
 }
 known('foe','person',[{kind:'actor',id:'foe'}]);
 known('spirit','spirit',[{kind:'actor',id:'spirit'}]);
 known('song','manual');known('route','site');known('old','covenant');known('current','covenant');
 s.actors.a.knowledge.push('fact-foe','fact-old','fact-current');
 s.actors.spirit.knowledge.push('fact-spirit','fact-song','fact-route','fact-old','fact-current');
 const member=group=>({law:'cv',talent:{group,disciplines:['covenant'],profile:'F'}});
 const pact=fact=>({law:'cv',initiator:'a',spirit:'spirit',fact,duration:3600,terms:{initiator:3,spirit:4}});
 registerCovenant(s,{covenantLaws:{cv:withIntermediateCovenant(candidateCovenantLaw())},
  covenantEnroll:{a:member('cv'),spirit:member('spiritual')},spirits:{spirit:{fact:'fact-spirit',axis:1,nature:'wind'}},
  covenantPacts:{old:pact('fact-old'),current:pact('fact-current')}});
 s.targets.route={location:'hill',progress:0,travel:{to:'yard',cost:3,seconds:8,knowledge:'fact-route',requires:['walk']}};
 function use(actorId,target,targetId){
  const q={actorId,targetId},a=s.actors[actorId],p=prepareCovenant(s,q,target);
  assert.equal(p.reason,undefined,JSON.stringify({actorId,target,p}));
  a.mana-=p.action.cost;s.time+=p.action.seconds;
  applyCovenant(s,q,p,true);
  if(p.travel)a.location=p.travel.to;
 }
 function take(kind,subject,actorId='a',options={}){
  use(actorId,{location:s.actors[actorId].location,progress:0,covenant:{law:'cv',kind,seconds:8,dc:1,...(subject?{subject}:{}),...options}});
 }
 function rest(actorId='a'){
  const m=s.covenant[actorId];
  const regulate=()=>{while(m.strain)take('regulate',null,actorId,{amount:Math.min(4,Math.ceil(m.strain/3))});};
  regulate();
  while(m.cru<covenantView(s,actorId).covenant.resonance.capacity)take('resonate',null,actorId,{amount:4});
  regulate();
 }
 function study(subject){rest();take('study',subject,'a',{effort:6});rest();}
 function open(kinds,indices){
  for(const i of indices)for(const kind of kinds){
   const id=kind+'-'+i;
   if(!s.covenant.a.open.includes(id)){rest();take('open-position',id);}
  }
 }
 function sign(id){
  rest();rest('spirit');
  take('offer-pact',id);take('accept-pact',id,'spirit');take('seal-pact',id);
 }
 function channel(mode){
  const id=mode??'base',target={location:'yard',progress:0,context:{actorId:'a',seconds:4,cost:2,dc:1,uses:1,requiresKnowledge:[],successFacts:[]},
   covenantUse:{law:'cv',pact:'current',...(mode?{mode}:{})}};
  s.targets[id]=target;
  if(mode)take(mode==='projection'?'project-spirit':'authorize-technique','current','spirit',{target:id});
  use('a',target,id);
 }
 const eight=[1,2,3,4,5,6,7,8];
 take('perceive-spirit','spirit');take('perceive-spirit','spirit','spirit');
 open(['facet'],eight);study('communication');
 take('offer-communion','a','spirit',{fact:'fact-song'});take('receive-communion','spirit');
 open(['axis'],eight);open(['channel'],[...eight,13]);study('resonance');
 take('attune-spirit','spirit');open(['node'],[...eight,13]);open(['chamber'],[1]);study('reciprocity');
 sign('old');take('withdraw-pact','old');
 open(['link'],eight);study('harmony');
 open(['channel','node','link'],Array.from({length:36},(_,i)=>i+1));open(['facet'],[9,10,11,12]);
 sign('current');take('contribute-resonance','current','spirit');take('contribute-resonance','current');
 channel();open(['chamber'],[2,3,4,5]);study('specificity');rest('spirit');
 take('propose-amendment','current');take('accept-amendment','current','spirit');take('seal-amendment','current');
 study('coordination');rest('spirit');channel('cooperative');
 study('projection');rest('spirit');s.actors.spirit.location='hill';channel('projection');
 study('embodiment');rest('spirit');take('embody-spirit','current','spirit',{route:'route'});rest('spirit');channel('embodiment');
 rest();rest('spirit');
 assert.equal(covenantView(s,'a').covenant.grade.number,9);
 validateCovenant(s);
 s.targets={revoke:{location:'yard',progress:0,covenant:{kind:'revoke-technique',subject:'current',law:'cv',seconds:8,dc:1}}};
 const sword=name=>({kind:'weapon',name, functionalProperties:{'weapon-kinetic':4,'durability-max':80,'durability-wear':1}});
 s.goods={items:{one:sword('First sabre'),two:sword('Second sabre')},stocks:{a:{one:1,two:1}},recipes:{},equipment:{a:{weapon:'one'}}};
 s.checkProfiles={a:{specialties:['unarmed','swordsmanship']}};
 validate(s);
 return s;
}

const base=court();
const style={fact:'fact-blade',move:'river'};
const choice=(imbue='weapon',mode='cooperative',extra={})=>({covenantCombat:{
 pact:'current',mode,opponent:'foe',tempo:'quick',investment:1,imbue,...extra}});
const inspect=(s,x)=>inspectCombatComposition(s,'a','player',x);
const permit=s=>s.covenantPacts.current.state.permission;
function order(s,actorId,targetId,inputs,intent='attempt'){
 return {requestId:'court-'+s.revision,campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,
  ...(actorId?{actorId}:{}),...(targetId?{targetId}:{}),...(inputs?{inputs}:{}),intent};
}
function accepted(s,q){
 const principal=s.actors[q.actorId]?.controller??'gm',o=resolve(s,q,principal);
 assert.equal(o.result.status,'committed',JSON.stringify(o.result));
 validate(o.state);
 const replay=resolve(o.state,q,principal);
 assert.equal(replay.state,o.state);
 assert.deepEqual(replay.result,o.result);
 return o;
}
function rejected(s,q,principal=s.actors[q.actorId].controller){
 const before=structuredClone(s),o=resolve(s,q,principal);
 assert.equal(o.result.status,'rejected',JSON.stringify(o.result));
 assert.equal(o.state,s);
 assert.deepEqual(s,before);
 return o.result;
}
function practise(s){
 const move={id:style.move,name:'River Cut',skill:'swordsmanship',role:'student',form:'attack',intensity:1,
  system:'covenant',seconds:10,win:[],loss:[]};
 const book={kind:'fighting',author:'a',name:'River School',limit:1,starts:[style.move],moves:[move]};
 const inputs={entities:{school:{kind:'manual',name:'River School',summary:'Private fencing practice',links:[]}},
  facts:{[style.fact]:{kind:'fact',discovery:'narrative',entityId:'school',text:book.name,method:book}},
  targets:{lesson:{location:'yard',progress:0,context:{actorId:'a',description:'Practise the blade',
   seconds:move.seconds,cost:1,dc:10,uses:1,requiresKnowledge:[style.fact],successFacts:[],method:style,check:{skill:move.skill}}}}};
 s=accepted(s,order(s,null,null,inputs,'gm-register')).state;
 s=accepted(s,order(s,null,null,{actorId:'a',facts:[style.fact]},'gm-reveal')).state;
 const lesson=accepted(s,order(s,'a','lesson'));
 assert.equal(lesson.result.success,true);
 return lesson.state;
}
function proposal(s,x){
 const p=inspect(s,x);
 assert.ok(p.ready,JSON.stringify(p));
 assert.equal(p.requiresIndependentPermission,true);
 assert.equal(s.targets[p.applicationId],undefined);
 const draft=accepted(s,order(s,'a',p.targetId,p.inputs));
 assert.equal(draft.result.success,true);
 assert.deepEqual(draft.state.covenant,s.covenant);
 assert.equal(permit(draft.state),undefined);
 assert.equal(draft.state.targets[p.applicationId].context.uses,1);
 assert.equal(availableTacticalApplication(draft.state,'a',draft.state.targets[p.applicationId]),false);
 return {s:draft.state,p};
}
const authorization=(s,p)=>order(s,'spirit',p.authorizationId,null,'cultivate-covenant');
function grant(s,p){
 const o=accepted(s,authorization(s,p));
 assert.equal(o.result.success,true);
 assert.equal(permit(o.state).target,p.applicationId);
 assert.equal(o.state.covenant.spirit.cru,s.covenant.spirit.cru-6);
 assert.deepEqual(o.state.covenant.a,s.covenant.a);
 assert.equal(availableTacticalApplication(o.state,'a',o.state.targets[p.applicationId]),true);
 return o.state;
}
const release=(s,p)=>order(s,'a',p.applicationId);
const trained=practise(base);
test('a close Covenant proposal excludes projection, networks, excess investment and unrelated imbuements',()=>{
 assert.equal(inspect(base,choice('weapon','cooperative',{style})).ready,false);
 for(const x of [
  choice('weapon','projection'),choice('unarmed','network'),choice('arrow'),choice('weapon','cooperative',{investment:5}),
  choice('weapon','embodiment',{bodily:true}),choice('weapon','cooperative',{outputCap:1}),
  choice('unarmed','cooperative',{style}),choice('weapon','cooperative',{style:{...style,move:'unknown'}}),
  choice('weapon','cooperative',{style:{...style,bonus:100}}),{...choice(),style},
  {covenantCombat:{mode:'network',network:'wind',investment:1,opponent:'foe',tempo:'quick',imbue:'unarmed'}}
 ])assert.equal(inspect(trained,x).ready,false,JSON.stringify(x));
});
for(const mode of ['cooperative','embodiment'])for(const carrier of ['weapon','unarmed']){
 test(mode+' spirit authorizes a single paid '+carrier+' delivery',()=>{
  const sword=carrier==='weapon';
  const {s,p}=proposal(trained,choice(carrier,mode,sword?{style}:{}));
  rejected(s,release(s,p));
  const n=grant(s,p);
  const {state,result}=accepted(n,release(n,p)),c=result.combat,i=c.imbuement;
  assert.equal(result.success,true,JSON.stringify(result));
  assert.equal(i.carrier,carrier);
  assert.equal(i.channel,'spiritual');
  assert.equal(i.system,'covenant');
  assert.equal(i.application,mode);
  assert.ok(i.physical>0&&i.native>0);
  assert.equal(c.impact.output,i.physical+i.native);
  assert.equal(c.contact.distance,1);
  assert.equal(c.contact.reach,2);
  assert.equal(c.fighting.skill,sword?'swordsmanship':'unarmed');
  assert.equal(c.opponent,'foe');
  assert.equal(n.actors.foe.living.health.hp-state.actors.foe.living.health.hp,c.damage);
  assert.equal(state.covenant.a.cru,n.covenant.a.cru-(mode==='cooperative'?10:18));
  assert.equal(permit(state),undefined);
  assert.deepEqual(state.covenant.spirit,n.covenant.spirit);
  assert.deepEqual(state.covenant.a.proofs,n.covenant.a.proofs);
  assert.equal(availableTacticalApplication(state,'a',state.targets[p.applicationId]),false);
  assert.equal(state.targets[p.applicationId].context.uses,0);
  assert.ok(result.staminaDelta<0);
  if(sword){
   assert.equal(c.weapon.item,'one');
   assert.equal(state.goods.wear.one,c.weapon.integrity.wear);
   assert.equal(c.style.move,style.move);
   assert.equal(c.style.system,'covenant');
   assert.equal(c.style.weapon,'one');
   assert.equal(state.actors.spirit.knowledge.includes(style.fact),false);
  }else{
   assert.equal(c.weapon,undefined);
   assert.equal(state.goods.wear?.one,undefined);
  }
  rejected(state,release(state,p));
 });
}
test('a grant cannot migrate between applications, moves, weapons or carriers',()=>{
 const x=choice('weapon','cooperative',{style}),alternate=structuredClone(trained);
 alternate.goods.equipment.a.weapon='two';
 const ids=[inspect(trained,x),inspect(trained,choice()),inspect(trained,choice('unarmed')),inspect(alternate,x)];
 assert.ok(ids.every(p=>p.ready));
 assert.equal(new Set(ids.map(p=>p.applicationId)).size,ids.length);
 const styled=proposal(trained,x),plain=proposal(styled.s,choice()),n=grant(plain.s,styled.p);
 const conflict=order(trained,'a',styled.p.targetId,{composition:choice('unarmed')});
 assert.equal(rejected(styled.s,conflict).reason,'conflict');
 rejected(n,{...release(n,styled.p),inputs:{composition:choice('unarmed')}});
 rejected(n,{...release(n,styled.p),inputs:{weapon:'two'}});
 rejected(n,release(n,plain.p));
 const swapped=structuredClone(n);swapped.goods.equipment.a.weapon='two';
 rejected(swapped,release(swapped,styled.p));
 const lost=structuredClone(n);delete lost.goods.equipment.a;
 rejected(lost,release(lost,styled.p));
 const far=structuredClone(n);far.actors.foe.combatCoordinates.x=3;
 rejected(far,release(far,styled.p));
 const empty=structuredClone(n);empty.covenant.a.cru=0;
 rejected(empty,release(empty,styled.p));
 assert.equal(accepted(n,release(n,styled.p)).result.combat.weapon.item,'one');
});
test('a spirit can withhold or revoke permission and a lapse or departure prevents contact',()=>{
 const {s,p}=proposal(base,choice('unarmed'));
 rejected(s,authorization(s,p),'player');
 const depleted=structuredClone(s);depleted.covenant.spirit.cru=0;
 rejected(depleted,authorization(depleted,p));
 const n=grant(s,p);
 const revoked=accepted(n,order(n,'spirit','revoke',null,'cultivate-covenant'));
 assert.equal(permit(revoked.state),undefined);
 rejected(revoked.state,release(revoked.state,p));
 const expired=structuredClone(n);expired.time=permit(n).until;
 rejected(expired,release(expired,p));
 const absent=structuredClone(n);absent.actors.spirit.location='hill';
 rejected(absent,release(absent,p));
});
test('a missed contact exhausts the single permission and pays resonance without a hit or new proof',()=>{
 const scene=structuredClone(base);scene.actors.foe.attribute=1000;
 const {s,p}=proposal(scene,choice('unarmed')),n=grant(s,p),{state,result}=accepted(n,release(n,p));
 assert.equal(result.success,false);
 assert.equal(result.combat.hit,false);
 assert.equal(result.combat.damage,0);
 assert.equal(state.covenant.a.cru,n.covenant.a.cru-10);
 assert.equal(permit(state),undefined);
 assert.equal(state.targets[p.applicationId].context.uses,0);
 assert.deepEqual(state.covenant.a.proofs,n.covenant.a.proofs);
 rejected(state,release(state,p));
});
test('an explicit recurring spirit preference is scoped to the same carrier, item and style',()=>{
 const example=choice('weapon','cooperative',{style});
 const first=proposal(trained,example),n=grant(first.s,first.p);
 const shot=accepted(n,release(n,first.p));
 for(const variant of ['unarmed','plain','different sword','same']){
  const scene=structuredClone(shot.state);
  if(variant==='different sword')scene.goods.equipment.a.weapon='two';
  const {s,p}=proposal(scene,variant==='unarmed'?choice('unarmed'):variant==='plain'?choice():example);
  s.actors.spirit.controller='world';
  s.actors.spirit.agency={
   personality:{ambition:50,diligence:100,caution:30,compassion:60,sociability:20},relationships:{},
   goals:[{id:'consent',targetId:first.p.authorizationId,intent:'cultivate-covenant',motive:'duty',priority:100,repeat:true,done:false}],
   memory:[],consents:[],shareable:[],carePolicy:'open'};
  validate(s);
  const q=order(s,'spirit','spirit',null,'npc-turn'),o=resolve(s,q,'world');
  if(variant==='same'){
   assert.equal(o.result.npcAction?.targetId,p.authorizationId);
   assert.equal(permit(o.state)?.target,p.applicationId);
   assert.equal(o.state.covenant.spirit.cru,s.covenant.spirit.cru-6);
   assert.deepEqual(resolve(o.state,q,'world'),o);
  }else assert.equal(permit(o.state),undefined,variant);
  assert.equal(o.state.actors.spirit.knowledge.includes(style.fact),false);
  validate(o.state);
 }
});
test('a refined Grade IX practitioner pays the chosen intensity once, without multiplying the physical strike',()=>{
 const scene=structuredClone(base);
 scene.covenantLaws.cv=withCovenantRefinement(withCovenantIdentity(withApexCovenant(withAdvancedCovenant(scene.covenantLaws.cv))));
 for(const id of ['a','spirit']){
  enrollCovenantIdentity(scene,id,scene.covenantLaws.cv,{});
  scene.covenant[id].cru=covenantView(scene,id).covenant.resonance.capacity;
  growEndurance(base,scene,id);growEmbodiedHealth(base,scene,id);
  scene.actors[id].living.health.stamina=scene.actors[id].living.health.maxStamina;
 }
 validate(scene);
 assert.equal(inspect(scene,choice("unarmed","cooperative",{investment:4})).ready,false);
 let previous;
 for(const investment of [1,2,3]){
  const {s,p}=proposal(scene,choice('unarmed','cooperative',{investment})),n=grant(s,p);
  const {result,state}=accepted(n,release(n,p)),current=result.combat.imbuement;
  assert.equal(n.covenant.a.cru-state.covenant.a.cru,10*investment);
  assert.equal(state.covenant.a.strain-n.covenant.a.strain,4*investment);
  assert.deepEqual(n.covenant.spirit,state.covenant.spirit);
  if(previous){
   assert.equal(current.physical,previous.physical);
   assert.ok(current.native>previous.native);
  }
  previous=current;
 }
});
test('a visibly prepared strike allows the opponent to leave reach, consuming the grant without a release',()=>{
 const scene=structuredClone(trained),foe=scene.actors.foe;
 scene.world.entities.visitor={kind:'person',name:'Visitor',summary:'Known visitor',links:[{kind:'actor',id:'a'}],revision:0};
 scene.world.facts['fact-visitor']={kind:'fact',entityId:'visitor',discovery:'narrative',text:'Known visitor',revision:0};
 foe.knowledge.push('fact-visitor');foe.living.health.hp=60;
 foe.controller='world';
 foe.agency={personality:{ambition:20,diligence:60,caution:90,compassion:20,sociability:10},
  relationships:{},goals:[],memory:[],consents:[],shareable:[],carePolicy:'open',routine:{interval:1,nextAt:0},combatTactics:true};
 scene.targets.retreat={location:'yard',progress:0,context:{actorId:'foe',description:'Retreat along the court',cost:1,
  seconds:1,dc:1,uses:1,requiresKnowledge:[],successFacts:[]},
  combat:{kind:'reposition',from:{x:1,y:0},to:{x:6,y:0},repeatable:true}};
 const {s,p}=proposal(scene,choice('weapon','cooperative',{style,tempo:'heavy'})),n=grant(s,p),q=release(n,p);
 const out=resolveEncounter(n,q,'player'),{state,result}=out,c=result.combat;
 assert.equal(result.status,'committed',JSON.stringify(result));
 assert.equal(c.interrupted,'combat-out-of-reach');
 assert.equal(c.exchange.reaction.kind,'reposition');
 assert.ok(state.time>n.time&&state.time<c.exchange.scheduledAt);
 assert.equal(result.roll,null);
 assert.equal(c.damage,0);
 assert.equal(c.imbuement,undefined);
 assert.equal(c.style,undefined);
 assert.equal(state.goods.wear?.one,undefined);
 assert.equal(state.actors.foe.living.health.hp,foe.living.health.hp);
 assert.equal(n.covenant.a.cru-state.covenant.a.cru,10);
 assert.equal(permit(state),undefined);
 assert.equal(state.targets[p.applicationId].context.uses,0);
 assert.equal(out.worldTurnsUsed,1);
 assert.deepEqual(resolveEncounter(state,q,'player'),{state,result});
 validate(state);
});
test('a granted contact remains bound to the registered blade, movement and intensity on reload',()=>{
 const {s,p}=proposal(trained,choice('weapon','cooperative',{style})),n=grant(s,p);
 for(const edit of [c=>c.boundWeapon='two',c=>delete c.style,c=>c.investment=2]){
  const fake=structuredClone(n);
  edit(fake.targets[p.applicationId].combat);
  assert.throws(()=>validate(fake),/covenant contact binding/);
 }
});
