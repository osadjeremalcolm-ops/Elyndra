import {test} from 'node:test';
import assert from 'node:assert/strict';
import {currentFixture,resolveCurrent,inspectNpcCombatPreparation,inspectCombatComposition,validate} from './engine.mjs';
import {ordinaryHuman} from './living-actor.mjs';
import {emptyWorld} from './world-registry.mjs';
import {martialProductionFoundation,martialWorldLaw} from './world-martial-law.mjs';
import {combatAwareness,tacticalAdjustment} from './npc-combat.mjs';
const scope=s=>({campaignId:s.campaignId,rulesVersion:s.rulesVersion,expectedRevision:s.revision,requestId:'dawn-'+s.revision});
function act(s,q,as='gm'){
 const request={...scope(s),...q},o=resolveCurrent(s,request,as);
 assert.equal(o.result.status,'committed',JSON.stringify(o.result).slice(0,220));validate(o.state);
 assert.deepEqual(resolveCurrent(o.state,request,as).result,o.result);
 return o;
}
function summit(){
 let s=currentFixture('summit');s.world=emptyWorld('gm');s.actors.a.living=ordinaryHuman('Observer');
 s=act(s,{intent:'gm-register',inputs:martialProductionFoundation({progressionDifficulty:'high'})}).state;
 const actors={},entities={plane:{kind:'realm',name:'Mirror Shore',summary:'A separate realm visited by both veterans.',links:[]}},facts={},martialEnroll={},historicalAttainment={},lifecycles={};
 const names=['cinder','sparrow'];
 for(const [x,id] of names.entries()){
  const fact='fact-'+id;
  entities[id]={kind:'person',name:id,summary:'A veteran travelling light.',links:[{kind:'actor',id}]};
  facts[fact]={entityId:id,kind:'fact',discovery:'narrative',text:'Trained from the age of six.'};
  actors[id]={controller:'world',location:'yard',mana:100,attribute:100,proficiency:4,knowledge:names.map(k=>'fact-'+k),living:ordinaryHuman(id),combatCoordinates:{location:'yard',x,y:0},agency:{personality:{ambition:97,diligence:84,caution:20,compassion:50,sociability:50},relationships:{},goals:[],memory:[],consents:[],shareable:[],carePolicy:'open',combatTactics:true}};
  martialEnroll[id]={law:martialWorldLaw,talent:{group:'body',disciplines:['martial'],profile:'B'}};
  historicalAttainment[id]={fact,native:{martial:{realm:24,adaptedRealm:'plane',vital:80}}};
  lifecycles[id]={ageSeconds:640*31536000};
 }
 return act(s,{intent:'gm-register',inputs:{actors,entities,facts,martialEnroll,historicalAttainment,lifecycles}}).state;
}
function strike(s,actorId,opponent,tempo){
 const plan=inspectCombatComposition(s,actorId,'gm',{unarmed:{opponent,tempo}});
 assert.ok(plan.ready,plan.reason);
 const {intent,targetId,inputs}=plan;
 return act(s,{actorId,intent,targetId,inputs});
}
test('two Primordial practitioners can press a stopped contact, recover and pay for native follow-ups',()=>{
 const first=strike(summit(),'cinder','sparrow','committed');
 let s=strike(first.state,'sparrow','cinder','committed').state;
 assert.equal(combatAwareness(s,'cinder').history[0].outcome,'combat-countered');
 const actors=['cinder','sparrow'],renewed=new Set(),discharged=new Set();
 let rested=false;
 for(let i=0;i<12&&actors.every(id=>s.actors[id].living.health.hp>0);i++){
  const actorId=actors[i%2],before=s.martial[actorId].vital;
  const view=inspectNpcCombatPreparation(s,actorId,'gm').tactics?.preferred;
  if(!view)break;
  const {state,result:r}=act(s,{actorId,intent:'npc-turn',targetId:actorId},'world');
  assert.equal(r.elapsed,view.seconds);
  if(!i){
   assert.equal(view.tempo,'heavy');
   assert.equal(r.combat.kind,'strike');
   assert.equal(r.combat.tempo,view.tempo);
   assert.ok(r.combat.impact.output>first.result.combat.impact.output);
   assert.ok(r.staminaDelta<first.result.staminaDelta);
   assert.ok(state.actors[actorId].combatRecovery.until>state.time);
  }
  if(r.combat?.kind==='recover'&&r.staminaDelta>0)rested=true;
  const delta=state.martial[actorId].vital-before;
  if(r.cultivation?.kind==='circulate'){
   assert.equal(delta,r.cultivation.vitalDelta);
   if(delta>0)renewed.add(actorId);
  }
  if(r.techniqueUse&&r.combat?.kind==='strike'){
   assert.ok(renewed.has(actorId));assert.ok(delta<0);
   assert.equal(r.techniqueUse.vitalDelta,delta);
   assert.equal(view.expenditure.find(x=>x.resource==='vital').amount,-delta);
   discharged.add(actorId);
  }
  s=state;
 }
 assert.ok(rested);
 assert.deepEqual(discharged,new Set(actors));
});

// Isolate the scoring step after pricing. These are planner inputs,
// not grants of learned techniques, authority, permissions or power.
const paths=[
 ['martial','kinetic',{martialUse:{technique:'stone',application:'punch'}}],
 ['arcane','magical',{arcaneUse:{spell:'forge',application:'heat'}}],
 ['soul','spiritual',{soulAccess:{form:'projection'}}],
 ['runic','magical',{runicUse:{site:'plate',application:'heat'}}],
 ['dimensional','magical',{dimensionalUse:{anchor:'quay',application:'weave'}}],
 ['transmutation','kinetic',{transmutationUse:{application:'metamorphic'}}],
 ['covenant','spiritual',{covenantUse:{pact:'loam',mode:'projection'}}],
 ['mysticism','spiritual',{mysticismUse:{site:'hearth',mode:'manifestation'}}]
];
for(const [system,damageKind,use] of paths)test(system+' weighs the cost of pressing an opening against proven delivery',()=>{
 const s=summit(),n=s.actors.cinder.agency;
 s.time=20;
 const goal={source:'combat',targetId:'proposed',intent:'attempt'};
 const t={location:'yard',context:{actorId:'cinder'},combat:{kind:'strike',damageKind,opponent:'sparrow',tempo:'quick',scaling:'native'},...use};
 s.targets['composed-combat-previous']=t;
 const contact={actorId:'cinder',targetId:'composed-combat-previous',intent:'attempt',outcome:'combat-hit',time:7,strikeContact:{output:500000,delivered:450000}};
 n.memory.push(contact);
 const seen=()=>combatAwareness(s,'cinder');
 const normal=seen();
 assert.ok(normal.history[0].method);assert.ok(normal.threats.has('sparrow'));
 const score=(awareness,investment,output=500000*investment,seconds=2)=>{
  const proposed={...t,combat:{...t.combat,investment}};
  const plan={t:proposed,action:{seconds,cost:0},exertion:{cost:1000*investment},combat:{kind:'strike',offense:{system,potentialDamage:output}}};
  return tacticalAdjustment({...s,targets:{...s.targets,proposed}},'cinder',goal,plan,awareness);
 };
 // A successful hit is not an instruction to double all future costs.
 assert.ok(score(normal,1)>score(normal,2));
 // A witnessed heavy return leaves a finite opening for the same method.
 s.targets.reply={location:'yard',context:{actorId:'sparrow'},combat:{kind:'strike',opponent:'cinder',damageKind,tempo:'heavy'}};
 n.memory.push({actorId:'sparrow',targetId:'reply',intent:'attempt',outcome:'attacked-miss',time:12});
 const opening=seen();
 assert.ok(score(opening,2)>score(opening,1));
 assert.ok(score(opening,2,1000000,3)<score(opening,1,500000,3));
 const timely=score(opening,2);
 // The contact still costs stamina. A fighter at the limit sees less
 // value in using it than one with more efforts left in reserve.
 const h=s.actors.cinder.living.health,bank=h.stamina;
 h.stamina=2000;
 assert.ok(score(opening,2)<timely);
 h.stamina=bank;
 s.actors.sparrow.living.health.hp=1;s.actors.sparrow.mana=0;s.martial.sparrow.vital=0;
 assert.equal(score(seen(),2),timely);
 n.memory.pop();
 // Repeated personal losses justify pressing even without an opening.
 const injury=time=>({actorId:'sparrow',targetId:'reply',intent:'attempt',
  outcome:'attacked-hit',time,harmTaken:Math.ceil(h.hp/10)});
 s.targets.reply.combat.tempo='quick';
 n.memory.push(injury(10),injury(15));
 const pressure=seen();
 assert.ok(score(pressure,2)>score(pressure,1));
 n.memory.splice(-2);
 // A genuinely stronger release is worth considering after a block.
 // Paying more for identical output is not. Missing gives no information
 // about the force needed to penetrate a guard.
 contact.outcome='combat-countered';contact.strikeContact.delivered=0;
 const blocked=seen();
 assert.ok(score(blocked,2)>score(blocked,1));
 assert.ok(score(blocked,2,500000)<score(blocked,1));
 contact.outcome='combat-miss';delete contact.strikeContact;
 assert.ok(score(seen(),1)>score(seen(),2));
});
