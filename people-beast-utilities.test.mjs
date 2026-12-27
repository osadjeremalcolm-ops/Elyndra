import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createStartingWorld} from './starting-world.mjs';
import {resolveCurrent,validate} from './engine.mjs';
import {utilityView,utilitySpec,prepareBeastUtility,beastUtilityChoices,activeBeastManifestation} from './beast-utility.mjs';
import {evolvedAttack,evolvedProtection} from './biological-evolution.mjs';
import {beastScale} from './native-durability.mjs';

const dragon='dragon-veyrath',whale='leviathan-nhalor',tree='treant-ithral';
function request(s,q){
 return {campaignId:s.campaignId,rulesVersion:s.rulesVersion,expectedRevision:s.revision,requestId:'test-'+s.revision,...q};
}
const world=createStartingWorld({campaignId:'beast-utilities',region:'dravaryn',playerName:'Visitor'});
const beastHistory={
 [dragon]:{band:3,branch:'pursuit',fact:'fact-old-flight'},
 [whale]:{band:8,branch:'shelter',form:'worldtide-leviathan',fact:'fact-old-tide'},
 [tree]:{band:1,form:'heartwood-warden',fact:'fact-old-root'}
};
const facts=Object.fromEntries(Object.entries(beastHistory).map(([id,p])=>[p.fact,{entityId:'person-'+id,kind:'fact',discovery:'narrative',text:'Witnesses recorded the native attainment of '+id+'.'}]));
const {state:base,result:recorded}=resolveCurrent(world,request(world,{intent:'gm-register',inputs:{beastHistory,facts}}),'gm');
assert.equal(recorded.status,'committed');
const use=(s,actorId,{intent,targetId})=>resolveCurrent(s,request(s,{actorId,intent,targetId}),'gm');
test('authored and mobile restoration share actual health, price, depletion and natural recovery',()=>{
 for(const id of [dragon,whale,tree]){
  const s=structuredClone(base),a=s.actors[id],h=a.living.health;
  h.hp=Math.floor(h.maxHp/4);
  const skill=utilityView(s,id).find(p=>p.kind==='rest'),spec=utilitySpec(skill.key,s);
  assert.equal(skill.hp,Math.floor(spec.hp*beastScale(s,id)*(id===whale?120:100)/100));
  const {state:n,result:r}=use(s,id,skill);
  assert.equal(r.status,'committed',JSON.stringify(r));
  assert.equal(r.health.hpDelta,skill.hp);
  assert.equal(n.actors[id].living.health.hp,h.hp+skill.hp);
  assert.equal(n.actors[id].mana,a.mana-skill.cost);
  assert.equal(n.time,s.time+skill.seconds);
  assert.equal(n.targets[skill.targetId].healthCare.hp,spec.hp);
  assert.equal(n.targets[skill.targetId].healthCare.uses,999);
  assert.equal(n.evolvedAbilities[id].readyAt,n.time+spec.recovery);
  assert.equal(use(n,id,skill).result.reason,'natural-recovery');
  validate(n);
 }
});
function attack(){
 const s=structuredClone(base),a=s.actors[dragon];
 s.actors.a.location=a.location;
 s.actors.a.knowledge.push('fact-species-auroral-dragon');
 a.combatCoordinates={location:a.location,x:2,y:0};
 s.actors.a.combatCoordinates={location:a.location,x:0,y:0};
 const {result:r,state:n}=resolveCurrent(s,request(s,{actorId:'a',intent:'attempt',targetId:'auroral-strike-dragon'}),'player');
 assert.equal(r.status,'committed',JSON.stringify(r));
 return n;
}
test('a real aggressor enables a timed release for a territorial breath through impact only',()=>{
 const skill=utilityView(base,dragon).find(p=>p.kind==='manifest');
 assert.equal(use(base,dragon,skill).result.reason,'beast-manifestation-unneeded');
 const s=attack(),{result:r,state:n}=use(s,dragon,skill);
 assert.equal(r.status,'committed',JSON.stringify(r));
 const breath=n.targets[n.creatureTerritories[dragon].breath];
 assert.equal(activeBeastManifestation(n,dragon).attackBonus,14*beastScale(s,dragon));
 assert.equal(evolvedAttack(n,dragon,breath,skill.duration),skill.attackBonus);
 assert.equal(evolvedAttack(n,dragon,breath,skill.duration+1),0);
 assert.equal(evolvedAttack(n,dragon,n.targets['auroral-claws-player'],1),0);
 assert.equal(n.actors[dragon].mana,s.actors[dragon].mana-skill.cost);
 validate(n);
});
test('a pursuit feint and an observed, paid physical retreat use combat defence and coordinates',()=>{
 const s=attack(),a=s.actors[dragon],options=utilityView(s,dragon);
 assert.equal(utilityView(base,whale).some(p=>p.mode==='evade'),false);
 const evade=options.find(p=>p.mode==='evade'),retreat=options.find(p=>p.kind==='reposition');
 const guard=use(s,dragon,evade);
 assert.equal(guard.result.status,'committed',JSON.stringify(guard.result));
 assert.equal(guard.state.actors[dragon].combatGuard.mode,'evade');
 const {result:r,state:n}=use(s,dragon,retreat);
 assert.equal(r.status,'committed',JSON.stringify(r));
 assert.equal(r.combat.moved,true);
 assert.equal(n.actors[dragon].combatCoordinates.x,a.combatCoordinates.x+retreat.distance);
 assert.ok(n.actors[dragon].living.health.stamina<a.living.health.stamina);
 assert.equal(n.actors[dragon].mana,a.mana);
 assert.equal(n.evolvedAbilities[dragon].readyAt,n.time+retreat.recovery);
 validate(n);
});
test('Empyrean care is bounded by real wounds, remaining reserves and working anatomy',()=>{
 const s=structuredClone(base),a=s.actors[whale],h=a.living.health;
 assert.equal(utilityView(world,dragon).length,0);
 const before=structuredClone(s.actors[whale]),count=Object.keys(s.targets).length;
 const skill=utilityView(s,whale).find(p=>p.kind==='rest');
 assert.ok(skill.hp>1000000);
 assert.equal(utilityView(s,whale).find(p=>p.kind==='manifest').part,'fins');
 assert.deepEqual(a,before);assert.equal(Object.keys(s.targets).length,count);
 h.hp-=3;
 assert.equal(beastUtilityChoices(s,whale).some(x=>x.intent==='rest'),false);
 const capped=use(s,whale,skill);
 assert.equal(capped.result.health.hpDelta,3);
 assert.equal(capped.state.actors[whale].living.health.hp,h.maxHp);
 assert.equal(s.targets[skill.targetId],undefined);
 h.hp=Math.floor(h.maxHp/3);
 const option=beastUtilityChoices(s,whale).find(x=>x.intent==='rest');
 assert.equal(option.targetId,skill.targetId);
 for(const block of [skill.part,'recovery']){
  h.injuries=[{blocks:[block]}];
  assert.equal(prepareBeastUtility(s,{actorId:whale,intent:'rest'},option.target).reason,'physical-capability');
 }
 h.injuries=[];a.mana=0;
 assert.equal(beastUtilityChoices(s,whale).some(x=>x.intent==='rest'),false);
 const failed=use(s,whale,skill);
 assert.equal(failed.result.status,'rejected');
 assert.equal(failed.state.time,s.time);assert.equal(failed.state.evolvedAbilities?.[whale],undefined);
 assert.equal(failed.state.targets[skill.targetId],undefined);
});

test('the tail and branch manifestations resist their stated channel and never substitute for magical protection',()=>{
 for(const [actorId,key,channel] of [['wildlife-redspire','surge-tail','kinetic'],[tree,'surge-branches','spiritual']]){
  const fact='fact-early-surge',inputs={beastHistory:{[actorId]:{band:2,branch:'shelter',form:actorId===tree?'ancient-grovekeeper':'dreadspine-manticore',fact}},
   facts:{[fact]:{entityId:'person-'+actorId,kind:'fact',discovery:'narrative',text:'An elder of its range tested the strength of its limbs.'}}};
  const history=resolveCurrent(world,request(world,{intent:'gm-register',inputs}),'gm');
  assert.equal(history.result.status,'committed',history.result.detail);
  const s=history.state,location=s.actors[actorId].location;
  s.actors.a.location=location;
  s.targets.surgeTest={location,progress:0,context:{actorId:'a',description:'A lunge on the bank',cost:1,seconds:2,dc:1,uses:1,requiresKnowledge:[],successFacts:[]},
   combat:{kind:'strike',damageKind:'kinetic',damage:3,opponent:actorId}};
  const start=resolveCurrent(s,request(s,{actorId:'a',intent:'attempt',targetId:'surgeTest'}),'player');
  assert.equal(start.result.status,'committed',start.result.reason);
  const ready=start.state,skill=utilityView(ready,actorId).find(x=>x.key===key);
  assert.ok(skill,key);
  const {state:t,result:r}=use(ready,actorId,skill);
  assert.equal(r.status,'committed',r.reason);assert.equal(r.manaDelta,-skill.cost);
  const defend=(state,damageKind)=>evolvedProtection(state,actorId,{onSuccess:{damage:1000,damageKind}},true);
  const matched=defend(t,channel);
  assert.equal(matched.report.manifestation,skill.name);
  assert.equal(matched.report.absorbed,10*skill.resistance);
  assert.deepEqual(defend(t,'magical'),defend(ready,'magical'));
  const ended=structuredClone(t);ended.time=r.evolvedAbility.until;
  assert.deepEqual(defend(ended,channel),defend(ready,channel));
  validate(t);
 }
});
