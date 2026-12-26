import test from 'node:test';
import assert from 'node:assert/strict';
import {currentFixture,resolveCurrent,inspectCombatComposition,validate,view} from './engine.mjs';
import {ordinaryHuman} from './living-actor.mjs';
import {emptyWorld} from './world-registry.mjs';
import {actionWindows,contextualWindows} from './system-windows.mjs';
import {fightingStyleView,styleChoices} from './fighting-styles.mjs';

const move=(id,form,skill='unarmed',intensity=1)=>({id,name:'East '+id,skill,role:'student',form,intensity,seconds:10,win:[],loss:[]});
const base=[move('palm','attack'),move('return','counter'),move('shell','defence'),move('slip','evasion','footwork'),
 move('grip','control','wrestling'),move('cut','attack','swordsmanship',2),move('cross','defence','swordsmanship')];
const ref=(id,fact='fact-east')=>({fact,move:id});
const blow=(opponent='b',tempo='quick')=>({unarmed:{opponent,tempo}});
const use=(id,option=blow(),fact)=>({...option,style:ref(id,fact)});
const principal=(s,a)=>s.actors[a]?.controller??'gm';
const preview=(s,choice,a='a')=>inspectCombatComposition(s,a,principal(s,a),choice);
function request(s,data){
 const q={requestId:'session-'+s.revision,campaignId:s.campaignId,rulesVersion:s.rulesVersion,expectedRevision:s.revision,...data};
 const p=principal(s,data.actorId),o=resolveCurrent(s,q,p);
 assert.equal(o.result.status,'committed',JSON.stringify(o.result));
 validate(o.state);
 const replay=resolveCurrent(o.state,q,p);
 assert.deepEqual(replay.result,o.result);assert.equal(replay.state,o.state);
 return o;
}
function commit(s,choice,a='a'){
 const before=structuredClone(s),p=preview(s,choice,a);
 assert.deepEqual(s,before);assert.ok(p.ready,JSON.stringify(p));
 const {intent,targetId,inputs}=p,o=request(s,{intent,targetId,inputs,actorId:a});
 assert.deepEqual(o.result.combat.style,p.style);
 assert.equal(o.state.time-s.time,p.seconds);
 assert.equal(s.actors[a].living.health.stamina-o.state.actors[a].living.health.stamina,p.expenditure.find(x=>x.resource==='stamina')?.amount??0);
 return o;
}
const gm=(s,inputs)=>request(s,{intent:'gm-register',inputs}).state;
function register(s,fact,moves,parent){
 const method={kind:'fighting',author:'a',name:parent?'West Gate':'East Gate',limit:1,
  starts:moves.map(x=>x.id),moves,...(parent?{parent}:{})};
 return gm(s,{facts:{[fact]:{kind:'fact',discovery:'narrative',entityId:'school',text:method.name,method}}});
}
function reveal(s,actorId,fact='fact-east'){
 return request(s,{intent:'gm-reveal',inputs:{actorId,facts:[fact]}}).state;
}
function scene(){
 let s=currentFixture('style-lesson');s.world=emptyWorld('gm');
 s.actors.a.living=ordinaryHuman('East');
 s.actors.b={...structuredClone(s.actors.a),controller:'visitor',living:ordinaryHuman('West')};
 for(const [actorId,opponent] of [['a','b'],['b','a']]){
  s.actors[actorId].combatCoordinates={location:'yard',x:actorId==='a'?0:1,y:0};
  Object.assign(s.actors[actorId].living.health,{stamina:100,maxStamina:100});
  s.targets['bout-'+actorId]={location:'yard',progress:0,context:{actorId,description:'Open bout',uses:1,dc:1,cost:1,seconds:5,requiresKnowledge:[],successFacts:[]},
   combat:{kind:'strike',damage:1,damageKind:'kinetic',opponent}};
 }
 s=gm(s,{entities:{school:{kind:'manual',name:'Gate',summary:'Roadside fencing school',links:[]}}});
 return register(s,'fact-east',base);
}
function practice(s,id,a='a',fact='fact-east',seed=123456789){
 const x=s.world.facts[fact].method.moves.find(x=>x.id===id),targetId='drill-'+s.revision;
 s=gm(s,{targets:{[targetId]:{location:'yard',progress:0,context:{actorId:a,description:'Practise at the gate',
  seconds:x.seconds,cost:1,dc:10,uses:1,requiresKnowledge:[fact],successFacts:[],method:ref(id,fact),check:{skill:x.skill}}}}});
 s.rng=seed;
 return request(s,{actorId:a,intent:'attempt',targetId}).state;
}
const read=(s,a,id,f='fact-east')=>fightingStyleView(s,a).fightingStyles.find(m=>m.fact===f).moves.find(x=>x.move===id);
const ready=id=>practice(reveal(scene(),'a'),id);
const equip=s=>{s.goods={items:{iron:{kind:'weapon',name:'Longsword',functionalProperties:{'weapon-kinetic':3,'durability-max':50,'durability-wear':1}}},
  recipes:{},stocks:{a:{iron:1}},equipment:{a:{weapon:'iron'}}};validate(s);return s;};

test('knowing, failing, demonstrating and using a move are separate and replay-safe',()=>{
 let s=scene();const attack=use('palm');
 assert.equal(preview(s,attack).ready,false);
 s=reveal(s,'a');assert.equal(preview(s,attack).ready,false);
 s=practice(s,'palm','a','fact-east',0);
 assert.equal(read(s,'a','palm').proven,false);assert.equal(preview(s,attack).ready,false);
 s=practice(s,'palm');
 assert.equal(preview(s,attack).ready,true);
 assert.equal(preview(s,use('return')).ready,false);
 const plain=commit(s,blow()),o=commit(s,attack);
 assert.equal(o.result.roll,plain.result.roll);assert.equal(o.result.total,plain.result.total+1);
 assert.equal(o.result.staminaDelta,plain.result.staminaDelta-1);
 assert.equal(o.result.combat.fighting.practice,plain.result.combat.fighting.practice);
 assert.equal(read(o.state,'a','palm').contacts,1);
 assert.deepEqual(fightingStyleView(o.state,'b'),{});
 assert.match(JSON.stringify(actionWindows(o.result)),/East palm/);
 assert.match(JSON.stringify(contextualWindows(view(o.state,'a','player'),{records:['fighting-styles']})),/East palm/);
 const roundtrip=JSON.parse(JSON.stringify(o.state));roundtrip.history=Object.fromEntries(Object.entries(roundtrip.history).reverse());
 validate(roundtrip);
 for(const tweak of [v=>v.bonus++,v=>v.rank++,v=>v.effort=0,v=>v.move='return',v=>v.fact='missing']){
  const n=structuredClone(roundtrip);tweak(n.history['session-'+s.revision].result.combat.style);
  assert.throws(()=>validate(n),/fighting/);
 }
});
test('modification preserves the pupil’s own unchanged proof while changed forms and new pupils start fresh',()=>{
 let s=ready('palm');s=practice(s,'shell');
 const child='fact-west',changes=structuredClone(base);changes[2].intensity=2;
 s=register(s,child,changes,'fact-east');s=reveal(s,'a',child);s=reveal(s,'b',child);
 assert.ok(preview(s,use('palm',blow(),child)).ready);
 assert.equal(preview(s,use('shell',{stance:'brace'},child)).ready,false);
 assert.equal(preview(s,use('palm',blow('a'),child),'b').ready,false);
 assert.equal(read(s,'a','shell',child).practice,0);
 assert.equal(read(s,'a','palm',child).practice,read(s,'a','palm').practice);
 s=practice(s,'shell','a',child);
 assert.equal(commit(s,use('shell',{stance:'brace'},child)).result.combat.style.bonus,2);
 assert.equal(read(s,'b','shell',child).proven,false);
});
test('defensive execution spends one prepared stance, remains private and only a real contest advances it',()=>{
 for(const [id,stance] of [['shell','brace'],['slip','evade']]){
  const s=ready(id),plain=commit(s,{stance}),styled=commit(s,use(id,{stance}));
  assert.equal(read(styled.state,'a',id).contacts,0);
  for(const n of [plain.state,styled.state])n.rng=123456789;
  const baseline=commit(plain.state,blow('a'),'b'),o=commit(styled.state,blow('a'),'b');
  assert.equal(o.result.roll,baseline.result.roll);
  if(id==='shell')assert.equal(o.result.combat.damage,baseline.result.combat.damage-1);
  else assert.equal(o.result.dc,baseline.result.dc+1);
  assert.equal(o.state.actors.a.combatGuard,undefined);
  assert.equal(read(o.state,'a',id).contacts,1);
  assert.doesNotMatch(JSON.stringify(o.result),/East Gate|fact-east|styleDefence/);
  const fake=structuredClone(o.state);fake.history['session-'+styled.state.revision].styleDefence=1;
  assert.throws(()=>validate(fake),/style/);
 }
});
test('a counter is a separate choice against the actual missed attacker within recovery',()=>{
 let s=ready('return');const counter=use('return');
 assert.equal(preview(s,counter).ready,false);
 s.rng=123456789;
 const hit=commit(s,blow('a'),'b');assert.ok(hit.result.success);
 assert.equal(preview(hit.state,counter).ready,false);
 s.rng=1;
 const miss=commit(s,blow('a'),'b');assert.equal(miss.result.success,false);
 assert.equal(preview(miss.state,use('return',blow('b','heavy'))).ready,false);
 const reply=commit(miss.state,counter);
 assert.equal(reply.result.combat.style.bonus,3);
 assert.equal(reply.state.revision,s.revision+2);
 assert.equal(read(reply.state,'a','return').contacts,1);
});
test('sword forms use actual equipment and stamina, fail closed on mismatches, and leave output and wear with the weapon',()=>{
 const s=ready('cut'),weapon={weapon:{opponent:'b',tempo:'quick'}},cut=use('cut',weapon);
 assert.equal(preview(s,cut).ready,false);equip(s);
 assert.equal(preview(s,use('cut')).ready,false);
 const plain=commit(s,weapon),o=commit(s,cut);
 assert.equal(o.result.total,plain.result.total+2);
 assert.equal(o.result.staminaDelta,plain.result.staminaDelta-4);
 assert.deepEqual(o.result.combat.weapon,plain.result.combat.weapon);
 s.actors.a.living.health.stamina=4;
 assert.equal(preview(s,weapon).ready,true);assert.equal(preview(s,cut).ready,false);
 s.goods.items.iron.name='Pike';assert.equal(preview(s,cut).ready,false);
});
test('wrestling variants improve physical contests and never turn a surrender into practice',()=>{
 const s=ready('grip'),choice={control:{opponent:'b',mode:'grapple'}};
 const plain=commit(s,choice),grip=commit(s,use('grip',choice));
 assert.equal(grip.result.total,plain.result.total+1);
 assert.equal(preview(s,use('grip',{control:{mode:'surrender',opponent:'b'}})).ready,false);
 assert.equal(preview(s,use('grip',blow())).ready,false);
});
test('rehearsal cannot replace live pressure and NPC proposals stay inside their own options',()=>{
 let s=ready('palm');
 for(let i=0;i<5;i++)s=practice(s,'palm');
 assert.equal(read(s,'a','palm').rank,0);
 const hit=commit(s,use('palm'));
 assert.equal(read(hit.state,'a','palm').rank,1);
 s.actors.a.agency={personality:{caution:35}};
 assert.deepEqual(styleChoices(s,'a',[{stance:'brace'}]),[{stance:'brace'}]);
 assert.deepEqual(styleChoices(s,'a',[blow()]),[blow(),use('palm')]);
 s.actors.a.living.health.stamina=1;assert.deepEqual(styleChoices(s,'a',[blow()]),[blow()]);
});

test('an autonomous NPC drills its own move and can select it against an observed attacker',()=>{
 let s=reveal(scene(),'b');
 s.actors.b.controller='world';
 s.actors.b.agency={combatTactics:true,personality:{ambition:100,diligence:80,caution:5,compassion:5,sociability:30},
  relationships:{},goals:[],memory:[],consents:[],shareable:[],carePolicy:'never'};
 s=gm(s,{targets:{lesson:{location:'yard',progress:0,context:{actorId:'b',description:'Turn inside',seconds:10,cost:1,
  dc:10,uses:1,requiresKnowledge:['fact-east'],successFacts:[],check:{skill:'unarmed'},method:ref('palm')}}}});
 s.actors.b.agency.goals.push({id:'study',intent:'attempt',targetId:'lesson',motive:'growth',priority:80,repeat:false,done:false});
 const turn=n=>request(n,{intent:'npc-turn',actorId:'b',targetId:'b'});
 s.rng=123456789;
 const lesson=turn(s);assert.ok(lesson.result.success);
 assert.equal(read(lesson.state,'b','palm').proven,true);
 const opened=commit(lesson.state,blow());
 const answer=turn(opened.state);
 assert.equal(answer.result.combat?.style?.move,'palm',JSON.stringify(answer.result));
 assert.equal(answer.result.combat.opponent,'a');
 assert.deepEqual(fightingStyleView(answer.state,'a'),{});
});

test('a prepared blade defence needs the same usable weapon at impact',()=>{
 const s=ready('cross'),choice=use('cross',{stance:'brace'});
 assert.equal(preview(s,choice).ready,false);
 equip(s);
 const guarded=commit(s,choice).state;
 assert.equal(guarded.actors.a.combatGuard.mode,'brace');
 const unarmed=structuredClone(guarded);delete unarmed.goods.equipment;
 validate(unarmed);
 for(const n of [guarded,unarmed])n.rng=123456789;
 const a=commit(guarded,blow('a'),'b'),b=commit(unarmed,blow('a'),'b');
 assert.equal(a.result.combat.damage+1,b.result.combat.damage);
 assert.equal(read(a.state,'a','cross').contacts,1);assert.equal(read(b.state,'a','cross').contacts,0);
 assert.equal(b.state.actors.a.combatGuard,undefined);
});
test('a missed heavy attack gives its intended defender a single counter opportunity',()=>{
 let s=ready('return');s.rng=1;
 const missed=commit(s,blow('a','heavy'),'b');
 const first=commit(missed.state,use('return'));
 assert.equal(first.result.combat.style.response,missed.result.revision);
 // A two-second recovery action outlasts the counterer's recovery,
 // while the original attacker is still recovering from the heavy miss.
 const n=gm(first.state,{targets:{step:{location:'yard',progress:0,context:{actorId:'a',description:'Regain footing',
  seconds:2,uses:1,dc:1,cost:0,requiresKnowledge:[],successFacts:[]},combat:{kind:'recover'}}}});
 const after=request(n,{actorId:'a',targetId:'step',intent:'attempt'}).state;
 assert.ok(after.actors.b.combatRecovery.until>after.time+2);
 assert.ok(preview(after,blow()).ready);
 assert.equal(preview(after,use('return')).ready,false);
});

test('using a riposte spends the same miss as a counter form',()=>{
 const s=ready('return');s.rng=1;
 const miss=commit(s,blow('a','heavy'),'b');
 const first=commit(miss.state,{...blow(),combination:{from:miss.result.revision,mode:'riposte'}});
 const n=gm(first.state,{targets:{reset:{location:'yard',progress:0,context:{actorId:'a',description:'Regain footing',
  seconds:4,uses:1,dc:1,cost:0,requiresKnowledge:[],successFacts:[]},combat:{kind:'recover'}}}});
 const after=request(n,{actorId:'a',targetId:'reset',intent:'attempt'}).state;
 assert.ok(after.actors.b.combatRecovery.until>=after.time+2);
 assert.ok(preview(after,blow()).ready);
 assert.equal(preview(after,use('return')).ready,false);
});

test('a missed blow is answered at once or the next exchange closes both forms of reply',()=>{
 const s=ready('return');s.rng=1;
 const miss=commit(s,blow('a','heavy'),'b');
 assert.equal(miss.result.success,false);
 const riposte={...blow(),combination:{mode:'riposte',from:miss.state.revision}};
 assert.equal(preview(miss.state,riposte).ready,true);
 assert.equal(preview(miss.state,use('return')).ready,true);
 // Choose a plain hit. The other fighter's long recovery alone cannot
 // convert that already answered miss into another opportunity.
 const ordinary=commit(miss.state,blow());
 const n=gm(ordinary.state,{targets:{step:{location:'yard',progress:0,context:{actorId:'a',description:'Regain footing',
  seconds:2,uses:1,dc:1,cost:0,requiresKnowledge:[],successFacts:[]},combat:{kind:'recover'}}}});
 const reset=request(n,{actorId:'a',targetId:'step',intent:'attempt'}).state;
 assert.ok(reset.actors.b.combatRecovery.until>=reset.time+2);
 assert.equal(preview(reset,blow()).ready,true);
 assert.equal(preview(reset,riposte).ready,false);
 assert.equal(preview(reset,use('return')).ready,false);
});

test('an NPC retains an affordable alternative when its strongest attack cannot be funded',()=>{
 let s=scene();
 const fact='fact-harbour',moves=[move('wave','attack','unarmed',3),move('wake','attack'),move('foam','attack')];
 s=register(s,fact,moves);
 s=reveal(s,'b',fact);
 for(const {id} of moves)s=practice(s,id,'b',fact);
 const npc=s.actors.b;
 npc.controller='world';
 npc.agency={combatTactics:true,personality:{ambition:100,diligence:80,caution:5,compassion:5,sociability:30},
  relationships:{},goals:[],memory:[],consents:[],shareable:[],carePolicy:'never'};
 const response=blow('a'),wave=use('wave',response,fact),wake=use('wake',response,fact);
 // Equivalent forms with identical benefits and effort do not multiply
 // the number of candidates. A cheaper form still reaches the planner.
 assert.deepEqual(styleChoices(s,'b',[response]),[response,wave,wake]);
 assert.equal(inspectCombatComposition(s,'b','gm',wave).ready,true);
 Object.assign(npc.living.health,{maxStamina:30,stamina:10});
 assert.equal(inspectCombatComposition(s,'b','gm',wave).ready,false);
 assert.equal(inspectCombatComposition(s,'b','gm',wake).ready,true);
 assert.deepEqual(styleChoices(s,'b',[response]),[response,wake]);
 // Low reserves change willingness, even if both attacks are feasible.
 Object.assign(npc.living.health,{maxStamina:100,stamina:20});
 assert.equal(inspectCombatComposition(s,'b','gm',wave).ready,true);
 assert.deepEqual(styleChoices(s,'b',[response]),[response,wake]);
});
