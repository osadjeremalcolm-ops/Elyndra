import {combatPassages} from './combat-timing.mjs';
import {test} from 'node:test';
import {ordinaryHuman} from './living-actor.mjs';
import assert from 'node:assert/strict';
import {view,inspectNativeManifestation,inspectNpcCombatPreparation,inspectCombatComposition,validate} from './engine.mjs';
import {beastBand} from './beast-ranks.mjs';

import {foe,spirit,pact,site,accepted,coast,local,builds,ready,forms,budget,recruit} from './tidevault-fixture.mjs';

const comparisons=[
 ...Object.keys(builds).map(key=>({key})),
 {key:'covenant',evade:true},{key:'dimensional',evade:true},
 {key:'soul',hold:true},{key:'soul',hold:true,partner:true},
 {key:'arcane',surge:3},{key:'soul',surge:4},{key:'soul',surge:4,hold:true},{key:'dimensional',surge:4}
];
for(const {key,evade=false,hold=false,partner=false,surge=0} of comparisons){
 // A fast Soul release meets the second contact of the leviathan's brace.
 // Holding our own guard buys a close exchange that draws it out first.
 const opposedSurge=key==='soul'&&surge>0;
 const variation=opposedSurge?(hold?' after drawing out its brace':' through its held brace'):partner?' with a Martial companion and a held brace':hold?' with a held brace':evade?' with a paid evasion':surge?' through stagger and recovery':'';
 test(key+' vs an Empyrean leviathan'+variation,ctx=>{
 let s=ready(key);
 if(partner)s=recruit(s);
 let covered=0,braced=0;
 const [name]=Object.keys(forms[key]);
 const methods=new Set(),releases=[],start=s.time;
 let recovered=false;
 // Open with ordinary then amplified applications. Risk a slower release
 // when badly wounded or after testing the creature at close quarters.
 for(let i=0;i<6&&s.actors.a.living.health.hp>0;i++){
  if((evade||hold)&&i===1){
   const prep=inspectCombatComposition(s,'a','player',{stance:hold?'hold':'evade'});
   assert.ok(prep.ready,prep.reason);
   const defend=accepted(s,{actorId:'a',intent:prep.intent,targetId:prep.targetId,inputs:prep.inputs},'player');
   assert.ok(defend.result.staminaDelta<0);
   s=defend.state;
  }
  const h0=s.actors.a.living.health;
  const finish=i===5||i>=2&&2*h0.hp<h0.maxHp;
  const native=i<2||finish;
  const choice=native?{[name]:{...forms[key][name],opponent:foe,tempo:finish?'heavy':'quick',investment:i===1?2:1}}:{unarmed:{opponent:foe,tempo:'committed'}};
  if(finish&&surge)choice[name].investment=surge;
  if(finish&&key==='martial')choice.martialStrike={opponent:foe,tempo:'heavy',investment:1,technique:'mc-primordial',application:'primordial'};
  if(finish&&key==='covenant')choice.covenantCombat={...choice.covenantCombat,mode:'embodiment',investment:2};
  if(key==='runic'&&finish){
   const mend=accepted(s,{actorId:'a',intent:'cultivate-runic',targetId:'mend'},'player').state;
   assert.ok(mend.runicArtifacts.plate.integrity>s.runicArtifacts.plate.integrity);
   s=mend;
   // Mending does not replace spent charge. The second inscription
   // comes with its own paid-for core, finite wear and no calibration.
   assert.equal(inspectCombatComposition(s,'a','player',choice).reason,'runic-charge');
   choice.runicCast.site='spare';
  }
  const plate=choice.runicCast?.site;
  const p=inspectCombatComposition(s,'a','player',choice);
  assert.ok(p.ready,key+' '+i+' '+JSON.stringify(p).slice(0,181));
  let q={actorId:'a',targetId:p.targetId,intent:p.intent,inputs:p.inputs};
  if(native&&key==='covenant'){
   assert.ok(p.requiresIndependentPermission);
   s=accepted(s,q,'player').state;
   assert.equal(s.covenantPacts[pact].state.permission,undefined);
   // The GM chooses a separate, target-specific action for the spirit.
   const grant=accepted(s,{actorId:spirit,targetId:p.authorizationId,intent:'cultivate-covenant'},'gm').state;
   assert.ok(grant.covenant[spirit].cru<s.covenant[spirit].cru);
   assert.equal(grant.covenantPacts[pact].state.permission.target,p.applicationId);
   s=grant;q={actorId:'a',targetId:p.applicationId,intent:'attempt'};
  }
  const hit=accepted(s,q,'player');
  assert.equal(hit.result.combat.opponent,foe);
  if(native){
   const paid=budget(s,key,plate)-budget(hit.state,key,plate);
   assert.ok(paid>0);
   releases.push({paid,hit:hit.result.combat.hit,damage:hit.result.combat.damage});
  }
  if(finish&&opposedSurge){
   const {guard,hit:landed,impact,staggered}=hit.result.combat;
   assert.ok(landed);
   assert.equal(guard,hold?null:'brace');
   assert.equal(impact.guardAndCover,hold?0:Math.floor(impact.output/3));
   assert.equal(!!staggered,hold);
   assert.equal(hit.state.actors[foe].combatGuard,undefined);
  }
  if(finish&&key==='martial'){
   // A single local release cannot count the circulating force twice.
   const {damage,hit:landed}=hit.result.combat;
   assert.ok(landed&&damage>0&&damage<=s.actors[foe].living.health.maxHp/2);
  }
  if(plate){
   assert.ok(hit.state.runicArtifacts[plate].integrity<s.runicArtifacts[plate].integrity);
   const idle=plate==='plate'?'spare':'plate';
   assert.deepEqual(hit.state.runicArtifacts[idle],s.runicArtifacts[idle]);
  }
  if(native&&key==='transmutation')assert.ok(hit.state.transmutation.a.metabolic<s.transmutation.a.metabolic);
  if(native&&key==='covenant')assert.equal(hit.state.covenantPacts[pact].state.permission,undefined);
  s=hit.state;
  if(!s.actors[foe].living.health.hp)break;
  if(finish){
   assert.equal(s.actors.a.combatRecovery.until-s.time,10);
   const repeat=inspectCombatComposition(s,'a','player',{unarmed:{opponent:foe,tempo:'quick'}});
   assert.equal(repeat.reason,'combat-recovering');
  }
  if(finish&&s.actors[foe].combatRecovery?.cause==='stagger'&&s.actors[foe].combatRecovery.until>s.time){
   assert.ok(hit.result.combat.staggered);
   assert.equal(s.actors[foe].combatRecovery.until-s.time,4);
   if(!surge)break;
   // Stagger buys a window, but the heavy attacker is still recovering.
   // Take a real breath and let the leviathan decide what follows.
   const breath=view(s,'a','player').combatOptions.find(x=>x.targetId.startsWith('combat-breath-'));
   assert.ok(breath);
   const clear=accepted(s,{actorId:'a',intent:'attempt',targetId:breath.targetId},'player');
   assert.equal(clear.result.combat.kind,'recover');
   assert.equal(clear.result.elapsed,10);
   s=clear.state;
   assert.ok(!(s.actors.a.combatRecovery?.until>s.time));
   assert.ok(!(s.actors[foe].combatRecovery?.until>s.time));
   recovered=true;
  }
  if(partner){
   const help=inspectNpcCombatPreparation(s,'warden','gm').tactics?.preferred;
   if(help?.mode==='cover'){
    const assist=accepted(s,{actorId:'warden',intent:'npc-turn',targetId:'warden'},'world');
    assert.equal(assist.result.combat.against,help.against);
    assert.equal(assist.result.combat.ally,'a');
    assert.equal(assist.result.elapsed,help.seconds);
    assert.equal(assist.result.staminaDelta,-help.expenditure.find(x=>x.resource==='stamina').amount);
    s=assist.state;
   }
  }
  const response=accepted(s,{actorId:foe,intent:'npc-turn',targetId:foe},'world');
  const r=response.result;
  if(s.evolvedAbilities?.[foe]?.readyAt>s.time)assert.equal(r.evolvedAbility,undefined);
  if(r.combat?.kind==='strike'){
   assert.equal(r.combat.opponent,'a');
   if(r.combat.guard==='brace')braced++;
   if(r.combat.coordination?.cover){
    assert.equal(r.combat.coordination.cover,'warden');
    const {absorbed,coverCapacity}=r.combat.coordination;
    assert.ok(absorbed>0&&absorbed<=coverCapacity);
    covered+=absorbed;
    assert.equal(response.state.actors.warden.combatTeam,undefined);
   }
  }
  if(r.combat?.kind==='recover')assert.ok(r.staminaDelta>0);
  else assert.ok(r.staminaDelta<0||r.manaDelta<0);
  methods.add(r.npcAction.targetId);
  s=response.state;
  if(finish)break;
 }
 assert.equal(beastBand(s,foe),8);
 assert.ok(methods.size>1);
 assert.equal(releases.length,3);
 if(hold)assert.equal(braced,2);
 if(partner)assert.ok(covered>0);
 if(surge){assert.equal(recovered,!opposedSurge||hold);assert.ok(releases[2].paid>releases[1].paid);}
 if(key==='runic')assert.ok(releases[0].hit&&releases[0].damage>0);
 if(key==='covenant')assert.ok(releases[2].hit&&releases[2].damage>0);
 assert.ok(releases[1].paid>releases[0].paid);
 assert.ok(releases.some(x=>x.hit&&x.damage>0));
 ctx.diagnostic(JSON.stringify({key,evade,surge,hold,partner,covered,elapsed:s.time-start,releases,beastHp:s.actors[foe].living.health.hp,practitionerHp:s.actors.a.living.health.hp}));
 validate(s);
});
}

test('even a master must pay for a three-root design stopped by the same hide',()=>{
 const s=ready('runic',3);
 const p=inspectCombatComposition(s,'a','player',{runicCast:{...forms.runic.runicCast,opponent:foe,tempo:'quick',investment:1}});
 assert.ok(p.ready,p.reason);
 const {state,result}=accepted(s,{actorId:'a',intent:p.intent,targetId:p.targetId,inputs:p.inputs},'player');
 assert.equal(s.runic.a.order,16);
 assert.ok(result.combat.hit);
 assert.equal(result.combat.damage,0);
 assert.ok(state.runicArtifacts.plate.charge<s.runicArtifacts.plate.charge);
 assert.ok(state.runicArtifacts.plate.integrity<s.runicArtifacts.plate.integrity);
});

test('a stopped Covenant discharge requires another independent proposal for a stronger release',()=>{
 let s=ready('covenant');
 const a=s.actors.a;
 s.actors[foe].combatCoordinates.x=6;
 s.targets.spray={location:a.location,progress:0,context:{actorId:foe,description:'Salt spray',dc:1,cost:2,seconds:5,uses:1,requiresKnowledge:[],successFacts:[]},combat:{kind:'strike',opponent:'a',damageKind:'magical',damage:10,reach:8}};
 // In this independent test the practitioner takes their own turns.
 delete s.personas.a;
 a.controller='world';
 a.agency={personality:{ambition:100,diligence:100,caution:5,compassion:40,sociability:50},relationships:{},
  goals:[],memory:[],consents:[],shareable:[],carePolicy:'open',combatTactics:true,routine:{interval:1,nextAt:0},
  combatStyle:{name:'Sound the depths',methods:{['covenant:'+pact+':cooperative']:40},actions:{'tactic:cooperative-request':40}}};
 validate(s);
 const x=inspectCombatComposition(s,'a','gm',{covenantCombat:{pact,mode:'cooperative',opponent:foe,investment:1,tempo:'quick'}});
 assert.ok(x.ready,x.reason);
 s=accepted(s,{actorId:'a',targetId:x.targetId,intent:x.intent,inputs:x.inputs},'gm').state;
 s=accepted(s,{actorId:spirit,targetId:x.authorizationId,intent:'cultivate-covenant'},'gm').state;
 const hit=accepted(s,{actorId:'a',targetId:x.applicationId,intent:'attempt'},'gm');
 s=hit.state;
 assert.ok(hit.result.combat.hit);
 assert.equal(hit.result.combat.damage,0);
 assert.equal(s.covenantPacts[pact].state.permission,undefined);
 s=accepted(s,{actorId:foe,targetId:'spray',intent:'attempt'},'gm').state;
 const plan=state=>inspectNpcCombatPreparation(state,'a','gm').tactics?.preferred;
 const snapshot=JSON.stringify(s);
 assert.deepEqual(plan(s).proposal,{mode:'cooperative',investment:2,opponent:foe,requiresIndependentPermission:true});
 assert.equal(JSON.stringify(s),snapshot);
 const depleted=structuredClone(s);
 depleted.covenant.a.cru=20;
 assert.notEqual(plan(depleted)?.proposal?.investment,2);
 const draft=accepted(s,{actorId:'a',intent:'npc-turn',targetId:'a'},'world');
 const id=draft.result.npcAction.targetId.slice(0,-8);
 assert.notEqual(id,x.applicationId);
 assert.equal(draft.state.targets[id].combat.investment,2);
 assert.equal(draft.state.covenantPacts[pact].state.permission,undefined);
 assert.deepEqual(draft.state.covenant[spirit],s.covenant[spirit]);
 assert.equal(draft.state.covenant.a.cru,s.covenant.a.cru);
 assert.equal(draft.result.manaDelta,-2);
 const grant=accepted(draft.state,{actorId:spirit,targetId:id+'-authorize',intent:'cultivate-covenant'},'gm').state;
 assert.equal(grant.covenantPacts[pact].state.permission.target,id);
 const second=accepted(grant,{actorId:'a',targetId:id,intent:'attempt'},'gm');
 assert.equal(second.result.combat.execution.investment,2);
 assert.ok(second.state.covenant.a.cru<grant.covenant.a.cru);
 assert.equal(second.state.covenantPacts[pact].state.permission,undefined);
 validate(second.state);
});

const practisedCounters={
 martial:{martialCounter:{technique:'mc-external',investment:1,against:'kinetic'}},
 arcane:{arcaneCast:{spell:'academy-circuit-20',application:'heat',investment:1}},
 soul:{soulCast:{form:'primordial',investment:1}},
 runic:{runicCast:{site:'plate',application:'warm',against:'magical',investment:1}},
 dimensional:{spatialCast:{anchor:'coast',application:'weave',against:'kinetic',investment:1}},
 transmutation:{genesisCombat:{investment:1}},
 mysticism:{sacredCast:{site,mode:'incarnation',against:'magical',investment:1}},
 covenant:{covenantCombat:{pact,mode:'cooperative',investment:1}}
};
function defensivePractitioner(key){
 const s=ready(key),a=s.actors.a;
 // One defensive temperament across all eight independent histories.
 if(s.personas)delete s.personas.a;
 a.controller='world';
 a.agency={personality:{ambition:5,diligence:100,caution:100,compassion:40,sociability:50},relationships:{},
  combatStyle:{name:'Whitewater',methods:{},actions:{guard:40}},goals:[],memory:[],consents:[],shareable:[],
  carePolicy:'open',combatTactics:true,routine:{interval:1,nextAt:0}};
 return s;
}
// Follow a paid native counter with a local discovery, never another
// use of the partner, blessing or item spent in the preceding exchange.
const traces={
 martial:['Undertow','A dent runs down the wet sand from the heel.','Follow the recoil through the legs to find secure footing.'],
 arcane:['Salt glass','A curved pane of salt catches the light.','Read the spray by the band of colours through its thinnest edge.'],
 soul:['A second shore','Each breath returns as two softer breaths.','Isolate the echo that comes from the hollow under the pier.'],
 runic:['The empty stroke','Brine stops at one unmarked line of the plate.','Trace the gap in the wet imprint to find where the current splits.'],
 dimensional:['Short horizon','Two edges of the same wave meet at a right angle.','Compare their distances to the old mooring.'],
 transmutation:['Tide whiskers','Slender hairs rise on the backs of the hands.','Feel where the changing current draws water below the boards.'],
 mysticism:['The last votive','A flame shivers in a drop of water.','Read the drift of the offering that survived the impact.'],
 covenant:['The parting note','A ring of foam keeps the pitch of the last chorus.','Locate the breakwater from the fading echo of the finished exchange.']
};
function readSpray(state,key){
 const [name,appearance,principle]=traces[key];
 const {foundation:from}=inspectNpcCombatPreparation(state,'a','gm').manifestations.find(x=>x.name==='Ashore');
 const variation={appearance,principle},when={known:'fact-earlier',proven:['arm']};
 const develop={id:'drift',name,variation,when,invoke:'read-spray'};
 const target={location:state.actors.a.location,progress:0,context:{actorId:'a',description:principle,
  requiresKnowledge:[when.known],successFacts:['fact-shore'],dc:1,cost:0,seconds:3,uses:1,
  manifestation:{foundation:from.id,proven:['arm'],stamina:2}}};
 const s=accepted(state,{intent:'gm-register',inputs:{targets:{'read-spray':target},
  facts:{'fact-shore':{entityId:'figure',kind:'fact',discovery:'narrative',text:'The strong current bends around the western post.'}}}},'gm').state;
 const p=inspectNativeManifestation(s,'a','gm',key,{from,develop});
 assert.ok(p.ready,p.reason);assert.equal(p.personalExpression.appearance,appearance);
 const {state:n,result:r}=accepted(s,{actorId:'a',intent:p.intent,targetId:p.targetId,inputs:p.inputs},'gm');
 assert.equal(r.success,true);assert.equal(r.staminaDelta,-2);assert.deepEqual(r.personalExpression.variation,variation);
 assert.ok(n.actors.a.knowledge.includes('fact-shore'));assert.ok(!s.actors.a.knowledge.includes('fact-shore'));
 if(key==='covenant')assert.equal(n.covenantPacts[pact].state.permission,undefined);
 const known=inspectNpcCombatPreparation(n,'a','gm').manifestations.find(x=>x.name==='Ashore');
 assert.equal(known.responses[0].name,'Seafoam');assert.equal(known.demonstrations.drift,1);
 assert.equal(known.principle,'The tide lays down its burden.');validate(n);
}
for(const [key,composition] of Object.entries(practisedCounters))test(key+' can answer a witnessed assault with a practised personal expression',()=>{
 let s=defensivePractitioner(key);
 const a=s.actors.a,channel=Object.values(composition)[0].against??({soul:'spiritual',arcane:'magical',covenant:'spiritual'})[key]??'kinetic';
 delete a.combatCoordinates;
 s.targets.spray={location:a.location,progress:0,context:{actorId:foe,description:'Salt spray',dc:1,cost:2,seconds:5,
  uses:1,requiresKnowledge:[],successFacts:[]},combat:{kind:'strike',opponent:'a',damageKind:channel,damage:10,reach:8}};
 validate(s);
 const entityId='figure';
 s=accepted(s,{intent:'gm-register',inputs:{entities:{[entityId]:{kind:'person',name:'Ash',summary:'A survivor',links:[{kind:'actor',id:'a'}]}}}},'gm').state;
 const x=inspectCombatComposition(s,'a','gm',composition);
 assert.ok(x.ready,x.reason);
 if(key==='covenant'){
  s=accepted(s,{actorId:'a',targetId:x.targetId,intent:x.intent,inputs:x.inputs},'gm').state;
  assert.equal(s.covenantPacts[pact].state.permission,undefined);
  s=accepted(s,{actorId:spirit,targetId:x.authorizationId,intent:'cultivate-covenant'},'gm').state;
 }
 const response=key==='covenant'?{invoke:x.applicationId}:{composition};
 const art={discipline:key,maturity:'developing',mastered:['arm'],design:{name:'Ashore',principle:'The tide lays down its burden.',
  responses:[{id:'arm',name:'Seafoam',...response}]}};
 s=accepted(s,{intent:'gm-register',inputs:{facts:{'fact-earlier':{entityId,text:'Ash trained against the surf.',kind:'fact',discovery:'narrative'}},
  priorPractice:{a:{fact:'fact-earlier',personalArts:[art]}}}},'gm').state;
 s.actors.a.combatCoordinates={location:a.location,x:0,y:0};

 s=accepted(s,{actorId:foe,targetId:'spray',intent:'attempt'},'gm').state;
 const preferred=inspectNpcCombatPreparation(s,'a','gm').tactics.preferred;
 assert.equal(preferred.personalExpression?.application,'Seafoam');
 assert.ok(preferred.expenditure.some(x=>x.amount>0));
 const {state,result}=accepted(s,{actorId:'a',intent:'npc-turn',targetId:'a'},'world');
 assert.deepEqual(result.personalExpression,preferred.personalExpression);
 assert.equal(result.personalExpression.discipline,key);
 assert.equal(result.combat.mode,'counter');
 assert.ok(budget(s,key,'plate')>budget(state,key,'plate'));
 assert.equal(result.elapsed,preferred.seconds);
 if(key==='covenant')assert.equal(state.covenantPacts[pact].state.permission,undefined);
 validate(state);readSpray(state,key);
});

// The same guard must pay its native costs just once and cannot refresh
// its initial capacity between hits. These are real incoming actions.
function counterChoice(key,investment){
 if(key==='martial')return {martialCounter:{technique:'mc-primordial',against:'kinetic',investment}};
 const choice=structuredClone(forms[key]),fields=Object.values(choice)[0];
 fields.investment=investment;
 if(['runic','dimensional','mysticism'].includes(key))fields.against='magical';
 delete fields.damageKind;
 return choice;
}
function shoreVolley(s,channel,load=channel==='kinetic'?1:2000){
 // Deliberately use a precise assailant for the interception exercise.
 // A light kinetic wave already uses the leviathan's full bodily force.
 s.actors[foe].attribute=100;
 s.actors[foe].proficiency=10;
 const location=s.actors[foe].location;
 const attack=(damageKind,damage)=>({location,progress:0,context:{actorId:foe,description:'A wave breaks on the shore',
  dc:1,cost:1,seconds:2,uses:1,requiresKnowledge:[],successFacts:[]},
  combat:{kind:'strike',opponent:'a',damageKind,damage,repeatable:true}});
 const targets={wash:attack(channel,load),surge:attack(channel,4000000),crosswind:attack(channel==='magical'?'spiritual':'magical',20)};
 return accepted(s,{intent:'gm-register',inputs:{targets}},'gm').state;
}
function incomingWave(s,targetId='wash'){
 return accepted(s,{actorId:foe,intent:'attempt',targetId},'gm');
}
for(const key of Object.keys(builds))test(key+' sustains a funded counter across two matching contacts',()=>{
 let s=shoreVolley(ready(key),['martial','transmutation'].includes(key)?'kinetic':['soul','covenant'].includes(key)?'spiritual':'magical');
 const p=inspectCombatComposition(s,'a','player',counterChoice(key,2));
 assert.ok(p.ready,p.reason);
 let q={actorId:'a',targetId:p.targetId,intent:p.intent,inputs:p.inputs};
 if(key==='covenant'){
  assert.ok(p.requiresIndependentPermission);
  s=accepted(s,q,'player').state;
  s=accepted(s,{actorId:spirit,targetId:p.authorizationId,intent:'cultivate-covenant'},'gm').state;
  q={actorId:'a',targetId:p.applicationId,intent:'attempt'};
 }else assert.equal(p.interceptions,2);
 const armed=accepted(s,q,'player'),guard=armed.result.combat;
 assert.equal(guard.counter.system,key);
 assert.equal(guard.interceptions,2);
 assert.equal(guard.reserve,guard.counter.capacity);
 const left=budget(armed.state,key,'plate');
 assert.ok(left<budget(s,key,'plate'));
 if(key==='covenant')assert.equal(armed.state.covenantPacts[pact].state.permission,undefined);
 if(key==='arcane'){
  // A large first hit can break the whole guard. Its second stream
  // cannot conjure the original capacity again.
  const breach=incomingWave(armed.state,'surge');
  assert.equal(breach.result.combat.counter.absorbed,guard.reserve);
  assert.equal(breach.state.actors.a.combatGuard,undefined);
  const timeout=accepted(armed.state,{actorId:'a',intent:'wait',targetId:'wait-30'},'player');
  assert.equal(view(timeout.state,'a','player').combatGuard,undefined);
  assert.equal(incomingWave(timeout.state).result.combat.counter,undefined);
 }
 const other=incomingWave(armed.state,'crosswind');
 assert.equal(other.result.combat.counter,undefined);
 assert.deepEqual(other.state.actors.a.combatGuard,armed.state.actors.a.combatGuard);
 let hits=0;s=other.state;
 for(let i=0;i<10&&hits<2;i++){
  const impact=incomingWave(s),c=impact.result.combat;
  if(!c.hit){
   assert.deepEqual(impact.state.actors.a.combatGuard,s.actors.a.combatGuard);
   s=impact.state;continue;
  }
  assert.ok(c.counter.absorbed>0&&c.counter.absorbed<guard.reserve);
  hits++;s=impact.state;
  if(hits===1){
   s=JSON.parse(JSON.stringify(s));validate(s);
   const g=view(s,'a','player').combatGuard;
   assert.equal(g.reserve,guard.reserve-c.counter.absorbed);assert.equal(g.interceptions,1);assert.equal(g.until,guard.until);
   const forged=structuredClone(s);forged.actors.a.combatGuard.interceptions=2;
   assert.throws(()=>validate(forged),/counter streams/);
  }
 }
 assert.equal(hits,2);
 assert.equal(s.actors.a.combatGuard,undefined);assert.equal(guard.reserve,guard.counter.capacity);
 assert.equal(budget(s,key,'plate'),left);
 assert.equal(incomingWave(s).result.combat.counter,undefined);
});

for(const key of ['arcane','runic'])test(key+' commits a second stream after two damaging waves',()=>{
 let s=shoreVolley(defensivePractitioner(key),'magical',500000);
 const decision=x=>inspectNpcCombatPreparation(x,'a','gm').tactics.preferred;
 const first=incomingWave(s);assert.ok(first.result.combat.damage>0);
 const ordinary=decision(first.state);
 assert.equal(ordinary.mode,'counter');assert.equal(ordinary.investment,1);
 const second=incomingWave(first.state);assert.ok(second.result.combat.damage>0);
 s=second.state;
 const stronger=decision(s);
 assert.equal(stronger.against,'magical');assert.equal(stronger.interceptions,2);
 const action=accepted(s,{actorId:'a',targetId:'a',intent:'npc-turn'},'world');
 assert.equal(action.result.combat.counter.system,key);
 assert.equal(action.result.combat.interceptions,2);
 assert.equal(action.result.elapsed,stronger.seconds);
 assert.ok(budget(action.state,key,'plate')<budget(s,key,'plate'));
 assert.ok(incomingWave(action.state).result.combat.counter.absorbed>0);
});

// A protective Warden and an aggressive hunter each make their own decision.
// Attack for up to six exchanges, or stop on incapacitation. The two sides
// keep every wound, cooling technique, lost use and payment between contacts.
for(const key of Object.keys(builds))test(key+' leads a sustained party attack at the Tidevault',ctx=>{
 let s=recruit(recruit(ready(key)),'lancer');
 const regulated=['transmutation','covenant','dimensional'].includes(key);
 if(regulated)s.targets.regulate={location:s.actors.a.location,progress:0,
  [key]:{law:s[key].a.law,...(key==='dimensional'?{kind:'stabilize',effort:8}:{kind:'regulate',amount:4}),seconds:8,dc:1}};
 validate(s);
 const [name]=Object.keys(forms[key]),start=s.time,afterRevision=s.revision;
 const hp=id=>s.actors[id].living.health.hp;
 const canContinue=()=>hp('a')&&hp(foe)&&!(s.actors[foe].combatSurrender?.until>s.time);
 const act=(q,principal='player')=>{
  const out=accepted(s,q,principal);
  s=out.state;
  return out.result;
 };
 const breathe=()=>{
  const breath=view(s,'a','player').combatOptions.find(x=>x.targetId.startsWith('combat-breath-'));
  const r=act({actorId:'a',intent:'attempt',targetId:breath.targetId});
  assert.equal(r.combat.kind,'recover');
  assert.ok(!(s.actors.a.combatRecovery?.until>s.time));
 };
 let releases=0,paid=0,covered=0,followed=0;
 for(let i=0;i<6&&canContinue();i++){
  if(s.actors.a.combatRecovery?.until>s.time)breathe();
  if(regulated){
   const m=s[key].a,law=s[key+'Laws'][m.law];
   if(m.strain>=(law.maxStrain??law.strain)/2){
    const r=act({actorId:'a',intent:'cultivate-'+key,targetId:'regulate'});
    assert.ok(r[key].strainDelta<0);
    if(key==='transmutation')assert.ok(r.transmutation.metabolicDelta<0);
   }
  }
  if(key==='transmutation'&&!s.transmutation.a.form?.remaining){
   const before=s.transmutation.a;
   act({actorId:'a',intent:'cultivate-transmutation',targetId:'form'});
   const active=s.transmutation.a;
   assert.ok(active.form.remaining&&active.gcu<before.gcu&&active.metabolic<before.metabolic);
  }
  if(i&&!(s.actors.a.combatGuard?.until>s.time)){
   const p=inspectCombatComposition(s,'a','player',{stance:'hold'});
   assert.ok(p.ready,p.reason);
   const guard=act({actorId:'a',targetId:p.targetId,intent:p.intent,inputs:p.inputs});
   assert.ok(guard.staminaDelta<0&&guard.combat.interceptions===2);
  }
  // Escalate where the native budget allows. Pace the finite seals
  // and the incarnation charges so they can last beyond three attempts.
  // Fit a fast weave and the hunter’s response under a fading brace.
  const weave=key==='dimensional'&&s.actors.a.combatGuard?.until-s.time<=20;
  const tempo=!i||key==='runic'||weave?'quick':i===1?'committed':'heavy';
  const surge={martial:2,transmutation:2,covenant:2,arcane:3,soul:4,dimensional:4}[key]??1;
  const investment=i<2?(surge>2?2:1):surge;
  const use={...forms[key][name],opponent:foe,tempo,investment};
  if(key==='martial'&&i)Object.assign(use,{technique:'mc-primordial',application:'primordial'});
  if(key==='covenant'&&i>=2)use.mode='embodiment';
  const inspect=()=>inspectCombatComposition(s,'a','player',{[name]:use});
  let p=inspect();
  if(key==='runic'&&!p.ready){
   assert.equal(p.reason,'runic-charge');
   use.site='spare';p=inspect();
  }
  assert.ok(p.ready,p.reason);
  let q={actorId:'a',targetId:p.targetId,intent:p.intent,inputs:p.inputs};
  if(key==='covenant'){
   assert.ok(p.requiresIndependentPermission);
   act(q);
   assert.equal(s.covenantPacts[pact].state.permission,undefined);
   const before=s.covenant[spirit].cru;
   act({actorId:spirit,targetId:p.authorizationId,intent:'cultivate-covenant'},'gm');
   assert.ok(s.covenant[spirit].cru<before);
   assert.equal(s.covenantPacts[pact].state.permission.target,p.applicationId);
   q={actorId:'a',targetId:p.applicationId,intent:'attempt'};
  }
  const before=budget(s,key,use.site);
  const hit=act(q);
  assert.equal(hit.combat.opponent,foe);
  if(key==='covenant')assert.equal(s.covenantPacts[pact].state.permission,undefined);
  const cost=before-budget(s,key,use.site);
  assert.ok(cost>0);paid+=cost;releases++;
  for(const actorId of ['warden','lancer']){
   if(!canContinue())break;
   if(!hp(actorId))continue;
   const help=inspectNpcCombatPreparation(s,actorId,'gm').tactics?.preferred;
   if(!help)continue;
   const r=act({actorId,intent:'npc-turn',targetId:actorId},'world');
   assert.equal(r.elapsed,help.seconds);
   if(help.following){
    assert.equal(help.ally,'a');
    assert.equal(help.following,hit.revision);
    assert.deepEqual(r.npcAction.follow,{ally:'a',revision:hit.revision});
    assert.equal(r.combat.opponent,foe);
    assert.ok(r.staminaDelta<0||r.techniqueUse?.vitalDelta<0);
    followed++;
   }
  }
  if(!canContinue())break;
  if(s.actors[foe].combatRecovery?.until>s.time){
   // A later ally's hit can create an opening after our recovery.
   // Take the next action then, instead of forcing a staggered foe to act.
   if(s.actors.a.combatRecovery?.until>s.time)breathe();
   else if(s.actors[foe].combatRecovery.cause==='stagger')continue;
  }
  const r=act({actorId:foe,intent:'npc-turn',targetId:foe},'world');
  covered+=r.combat?.coordination?.absorbed??0;
 }
 const {beats:[beat],mechanics}=combatPassages(s,['a','warden','lancer',foe],{afterRevision,beats:[{throughRevision:s.revision,duration:'The tide turns'}]});
 const attacks=id=>beat.contacts.filter(x=>x.actor===id);
 const dealt=id=>attacks(id).reduce((sum,x)=>sum+x.damage,0);
 const damage=dealt('a'),alliedDamage=dealt('lancer')+dealt('warden');
 ctx.diagnostic(JSON.stringify({key,releases,paid,damage,alliedDamage,covered,followed,elapsed:mechanics.worldSeconds,beastHp:hp(foe),practitionerHp:hp('a')}));
 assert.equal(mechanics.worldSeconds,s.time-start);
 assert.equal(attacks('a').length,releases);
 const joint=beat.contacts.filter(x=>x.follow);
 assert.equal(joint.length,followed);
 for(const x of joint)assert.ok(attacks('a').some(y=>y.revision===x.follow.revision&&y.damage>0&&y.opponent===x.opponent));
 assert.equal(attacks(foe).reduce((sum,x)=>sum+(x.cover?.absorbed??0),0),covered);
 assert.ok(releases>=4&&damage>0);
 assert.ok(followed>0&&alliedDamage>0);
 assert.ok(beat.actions.some(x=>x.actor==='warden'&&x.kind==='team'&&x.spent?.some(p=>p.resource==='stamina')));
 assert.ok(attacks(foe).length>0);
 validate(s);
});

for(const key of Object.keys(builds))test(key+' joins a witnessed counterattack with a funded technique',ctx=>{
 let s=ready(key);
 const a=s.actors.a,location=a.location;
 if(s.personas)delete s.personas.a;
 a.controller='world';
 a.agency={personality:{ambition:95,diligence:95,caution:25,compassion:70,sociability:50},
  relationships:{captain:{trust:80,respect:60,affection:50,fear:0,resentment:0,loyalty:65,dependence:0,compatibility:60}},
  goals:[],memory:[],consents:[],shareable:[],carePolicy:'open',routine:{interval:3600,nextAt:s.time+3600}};
 const captain=s.actors.captain={controller:'player',attribute:100,proficiency:10,mana:100,living:ordinaryHuman('Sable'),
  knowledge:[],location,combatCoordinates:{location,x:1,y:1}};
 Object.assign(captain.living.health,{stamina:100,maxStamina:100});
 s.targets.rally={location,progress:0,social:{npc:'a',kind:'greet',seconds:2}};
 const shot=(actorId,opponent,damage,damageKind)=>({location,progress:0,context:{actorId,description:'A bolt from the surf',dc:1,cost:2,seconds:2,
  uses:1,requiresKnowledge:[],successFacts:[]},combat:{kind:'strike',opponent,damageKind,damage,reach:8}});
 s.targets.ripple=shot(foe,'captain',5,'magical');
 s.targets.lance=shot('captain',foe,2500000,['soul','covenant'].includes(key)?'spiritual':'magical');
 validate(s);
 const join=accepted(s,{actorId:'captain',intent:'interact',targetId:'rally',inputs:{purpose:'invite-party',utterance:'Will you help us hold the bay?'}},'player');
 assert.equal(join.result.social.party.kind,'accepted');s=join.state;
 if(key==='covenant'){
  const x=inspectCombatComposition(s,'a','gm',{covenantCombat:{pact,opponent:foe,tempo:'quick',mode:'cooperative',investment:1}});
  assert.ok(x.ready,x.reason);
  s=accepted(s,{actorId:'a',targetId:x.targetId,intent:x.intent,inputs:x.inputs},'gm').state;
  assert.equal(s.covenantPacts[pact].state.permission,undefined);
  s=accepted(s,{actorId:spirit,targetId:x.authorizationId,intent:'cultivate-covenant'},'gm').state;
 }
 s=accepted(s,{actorId:foe,targetId:'ripple',intent:'attempt'},'gm').state;
 const answer=accepted(s,{actorId:'captain',targetId:'lance',intent:'attempt'},'player');
 assert.ok(answer.result.combat.damage>0);
 s=answer.state;
 const plan=inspectNpcCombatPreparation(s,'a','gm').tactics;
 assert.equal(plan.preferred.kind,'strike');
 assert.equal(plan.preferred.opponent,foe);
 assert.equal(plan.preferred.ally,'captain');
 assert.equal(plan.preferred.following,s.revision);
 assert.ok(plan.evidence.includes('ally-broke-through'));
 const {state,result}=accepted(s,{actorId:'a',intent:'npc-turn',targetId:'a'},'world');
 const cost=budget(s,key,'plate')-budget(state,key,'plate');
 assert.ok(cost>0,JSON.stringify(result.combat).slice(0,380));
 assert.deepEqual(result.npcAction.follow,{ally:'captain',revision:s.revision});
 assert.equal(result.combat.opponent,foe);
 assert.equal(result.elapsed,plan.preferred.seconds);
 assert.deepEqual(state.actors.captain.living.health,s.actors.captain.living.health);
 if(key==='covenant')assert.equal(state.covenantPacts[pact].state.permission,undefined);
 ctx.diagnostic(JSON.stringify({key,cost,damage:result.combat.damage,elapsed:result.elapsed}));
 validate(state);
});
