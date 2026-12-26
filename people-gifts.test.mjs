import {test} from 'node:test';
import assert from 'node:assert/strict';
import {ancestralDevelopment,currentFixture,resolveCurrent,validate,view} from './engine.mjs';
import {exposedDefence} from './combat-timing.mjs';
import {beastified,feralRush} from './ancestral-gifts.mjs';
import {mortalBody} from './species.mjs';
import {emptyWorld} from './world-registry.mjs';
import {validPeople} from './people-origins.mjs';
import {inspectScene} from './gameplay.mjs';
import {actionWindows,statusWindows} from './system-windows.mjs';

function fresh(race='human'){
 const s=currentFixture('hearth'),a=s.actors.a;
 a.living=mortalBody('Walker',race);
 Object.assign(a.living.health,{stamina:40,maxStamina:40});
 s.world=emptyWorld('gm');
 s.world.entities.yard={kind:'site',name:'Landing',summary:'A lamp hangs on the landing.',links:[],revision:0};
 const f='fact-culture-ferry-lamp';
 s.world.facts[f]={entityId:'yard',kind:'fact',discovery:'narrative',text:'A low lamp calls the last boat home.',revision:0};
 a.knowledge.push(f);
 for(const seconds of [12,600])s.targets['watch-'+seconds]={location:'yard',progress:0,context:{
  actorId:'a',description:'Pick out the false light among reflections',seconds,cost:1,uses:1,
  requiresKnowledge:[],successFacts:[],dc:12,check:{skill:'observation'}}};
 validate(s);
 return s;
}
const choose=(s,kind)=>ancestralDevelopment(s,'a').options.find(x=>x.kind===kind);
const request=(s,targetId)=>({campaignId:s.campaignId,rulesVersion:s.rulesVersion,expectedRevision:s.revision,
 requestId:'gift-'+s.revision,actorId:'a',intent:'attempt',targetId});
function act(s,targetId){
 const q=request(s,targetId),out=resolveCurrent(s,q,'player');
 assert.equal(out.result.status,'committed',JSON.stringify(out.result));
 validate(out.state);
 const again=resolveCurrent(out.state,q,'player');
 assert.equal(again.state,out.state);
 assert.deepEqual(again.result,out.result);
 return out;
}
const scene=(s,scene)=>inspectScene({text:JSON.stringify(s)},s.campaignId,'player','a',{scene}).options;
test('a human can deliberately recall a known practice, paying once, with focus only through a completed observation',()=>{
 const s=fresh(),x=choose(s,'remember');
 assert.equal(choose(s,'invoke'),undefined);
 assert.ok(scene(s,'training').some(y=>y.targetId===x.targetId));
 assert.ok(!scene(s,'combat').some(y=>y.targetId===x.targetId));
 const {state:n,result:r}=act(s,x.targetId);
 assert.equal(r.roll,null);assert.equal(n.rng,s.rng);
 assert.equal(n.time-s.time,60);assert.equal(r.staminaDelta,-3);
 assert.equal(choose(n,'temper'),undefined);
 assert.equal(choose(n,'remember'),undefined);
 const v=view(n,'a','player');
 assert.equal(v.giftActive.remaining,600);
 for(const w of [statusWindows(v),actionWindows(r)])assert.match(JSON.stringify(w),/Practised recall/);
 assert.equal(act(n,'watch-12').result.check.parts.ancestry,1);
 const atEnd=act(n,'watch-600');
 assert.equal(atEnd.result.check.parts.ancestry,undefined);
 assert.equal(view(atEnd.state,'a','player').giftActive,undefined);
 assert.ok(choose(atEnd.state,'remember'));
 const forged=structuredClone(n);
 forged.ancestralGifts.a.control=3;
 assert.throws(()=>validate(forged),/ancestral/);
 s.actors.a.knowledge=[];
 assert.equal(choose(s,'remember'),undefined);
});
test('combat activation, training, poor stamina, controller checks and forged effects use the same body',()=>{
 const s=fresh('orc'),x=choose(s,'invoke'),q=request(s,x.targetId);
 assert.ok(scene(s,'combat').some(y=>y.targetId===x.targetId));
 assert.equal(resolveCurrent(s,q,'stranger').state,s);
 assert.equal(resolveCurrent(s,{...q,inputs:{effect:'resonance'}},'player').state,s);
 const tired=structuredClone(s);
 tired.actors.a.living.health.stamina=7;
 assert.equal(choose(tired,'invoke'),undefined);
 assert.equal(resolveCurrent(tired,q,'player').state,tired);
 const n=act(s,x.targetId).state;
 assert.equal(n.actors.a.living.health.stamina,32);
 assert.equal(n.ancestralGifts.a.effect,'might');
 const practiced=act(n,choose(n,'temper').targetId).state;
 assert.equal(view(practiced,'a','player').giftControl,1);
 assert.equal(choose(practiced,'temper'),undefined);
 assert.equal(choose(practiced,'invoke'),undefined);
 assert.equal(choose(practiced,'remember'),undefined);
 const tampered=structuredClone(practiced);
 tampered.ancestralGifts.a.until++;
 assert.throws(()=>validate(tampered),/ancestral/);
});
test('an authored people can choose a gift and an earned form without pricing its own powers',()=>{
 const p={origin:'A dockside lineage.'},gift={name:'Sounding',effect:'insight',evolution:'Deep Listener',route:'study'};
 assert.ok(validPeople({...p,gift}));
 for(const extra of [{effect:'divine'},{route:'instant'},{stamina:0},{evolution:''},{until:9000}]){
  assert.ok(!validPeople({...p,gift:{...gift,...extra}}));
 }
});

test('an independent fighter weighs an invocation against immediate contact only after a real threat',()=>{
 function fight(ambition,stamina){
  const s=fresh(),a=s.actors.a;
  a.combatCoordinates={location:'yard',x:0,y:0};
  const b=s.actors.b={controller:'world',location:'yard',attribute:60,proficiency:0,mana:0,knowledge:[],
   living:mortalBody('Guard','orc'),combatCoordinates:{location:'yard',x:2,y:0},
   agency:{personality:{ambition,diligence:80,caution:0,compassion:10,sociability:10},relationships:{},
    goals:[],memory:[],consents:[],shareable:[],carePolicy:'never',routine:{interval:1,nextAt:0},combatTactics:true}};
  Object.assign(b.living.health,{stamina,maxStamina:100});
  s.targets.probe={location:'yard',progress:0,context:{actorId:'a',description:'Local probe',cost:1,seconds:1,dc:1,
   uses:1,requiresKnowledge:[],successFacts:[]},combat:{kind:'strike',opponent:'b',damage:1,damageKind:'kinetic',reach:2,repeatable:true}};
  validate(s);
  const npc=n=>resolveCurrent(n,{...request(n,'b'),actorId:'b',intent:'npc-turn'},'world');
  assert.ok(!npc(s).result.ancestry);
  const n=act(s,'probe').state;
  const out=npc(n); validate(out.state);
  assert.equal(out.result.status,'committed',JSON.stringify(out.result));
  return out;
 }
 const ready=fight(100,100);
 assert.equal(ready.result.ancestry?.kind,'invoke',JSON.stringify(ready.result).slice(0,485));
 assert.equal(ready.result.staminaDelta,-8);
 assert.equal(ready.result.elapsed,6);
 assert.equal(ready.state.ancestralGifts.b.effect,'might');
 assert.ok(!fight(20,100).result.ancestry);
 assert.ok(!fight(100,30).result.ancestry);
});

test('river Beastfolk can use an actual custom to shorten a rush, without inheriting an invented species or free control',()=>{
 const s=fresh('beastfolk');
 assert.equal(choose(s,'beastify'),undefined);
 s.actors.a.living.subtype='river-beastfolk';
 validate(s);
 const info=ancestralDevelopment(s,'a').beastification;
 assert.deepEqual(info.retained,['swim-current']);
 assert.equal(info.origin,undefined);
 const raw=act(s,choose(s,'beastify').targetId);
 assert.equal(feralRush(raw.state,'a'),90);
 assert.equal(exposedDefence(raw.state,'a',4),2);
 assert.equal(exposedDefence(raw.state,'a',90),0);
 assert.equal(beastified(raw.state,'a',300),false);
 assert.equal(raw.state.rng,s.rng);
 assert.equal(raw.result.roll,null);
 assert.equal(choose(raw.state,'invoke'),undefined);
 assert.equal(choose(raw.state,'remember'),undefined);
 const n=act(s,choose(s,'remember').targetId).state;
 assert.equal(ancestralDevelopment(n,'a').beastification.initialRush,45);
 const settled=act(n,choose(n,'beastify').targetId);
 assert.equal(settled.result.ancestry.grounded,true);
 assert.equal(settled.state.time-s.time,66);
 assert.equal(s.actors.a.living.health.stamina-settled.state.actors.a.living.health.stamina,15);
 assert.equal(settled.state.ancestralGifts.a.effect,'might');
 assert.equal(settled.state.ancestralGifts.a.learned,false);
 assert.equal(feralRush(settled.state,'a'),45);
 assert.match(JSON.stringify(actionWindows(settled.result)),/familiar rhythm/);
 assert.match(JSON.stringify(statusWindows(view(settled.state,'a','player'))),/Feral rush/);
 const ended=act(settled.state,choose(settled.state,'recede').targetId);
 assert.equal(beastified(ended.state,'a'),false);
 assert.equal(choose(ended.state,'temper'),undefined);
 assert.equal(ancestralDevelopment(ended.state,'a').control,0);
 const changed=structuredClone(settled.state);
 changed.ancestralGifts.a.feralUntil--;
 assert.throws(()=>validate(changed),/ancestral/);
});
