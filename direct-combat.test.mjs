import {actionWindows} from './system-windows.mjs';
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {currentFixture,resolve,resolveEncounter,resolveScheduledNpcTurn,validate,inspectCombatComposition,inspectNpcCombatPreparation} from './engine.mjs';
import {ordinaryHuman} from './living-actor.mjs';
import {emptyWorld} from './world-registry.mjs';
import {candidateArcaneLaw,arcaneView} from './arcane.mjs';
import {withArcaneRefinement} from './arcane-refinement.mjs';
import {withArcaneIdentity} from './arcane-identity.mjs';
import {martialProductionFoundation,martialWorldLaw} from './world-martial-law.mjs';
import {martialView} from './martial.mjs';
import {embodiedCapability} from './native-durability.mjs';
import {combatAwareness,personalStyleAdjustment} from './npc-combat.mjs';
import {isCombatFundingFailure} from './combat-endurance.mjs';

// Direct GM authoring: the characters already have their own attained
// histories. No training replay, copied progression or live campaign edits.
const request=(s,a,intent,targetId,inputs)=>({requestId:'scene-'+s.revision,campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,actorId:a,intent,targetId,...(inputs?{inputs}:{})});
const check=o=>{assert.equal(o.result.status,'committed',JSON.stringify(o.result));validate(o.state);return o;};
function scene(distance=8,prepared=false,circle=10,realm=11,current=false,personal=false){
 let s=currentFixture('stonebridge');s.world=emptyWorld('gm');s.actors.a.living=ordinaryHuman('Witness');
 const actor=(name,attribute,proficiency,personality,x,knowledge)=>({controller:'world',location:'yard',attribute,proficiency,mana:100,knowledge,living:ordinaryHuman(name),combatCoordinates:{location:'yard',x,y:0},agency:{personality,relationships:{},goals:[],memory:[],consents:[],shareable:[],carePolicy:'open',routine:{interval:1,nextAt:0},combatTactics:true}});
 let al=withArcaneRefinement(candidateArcaneLaw(3));const m=martialProductionFoundation({progressionDifficulty:current?'high':'standard'});
 if(current){al=withArcaneIdentity(al);al.groupedAptitude=true;al.mastery=720;for(const p of Object.values(al.principles))p.study=Math.round(720*1.38**p.minimum*Math.max(1,p.complexity/2));}
 const lineage=['flame','lance','focus','extend','shape','stabilize','align','light','persist','harmonize','converge','integrate','motion','unfold'];
 const arcaneSpells=Object.fromEntries(Array.from({length:Math.max(10,circle)},(_,i)=>['forge-'+(i+1),{law:'bridge-arcane',name:['Cinder Needle','Lantern Ray','Threaded Flame','Warding Cinder','Glassfire Weave','Lantern Furnace','Dawnfire Lattice','Furnace Sentinel','Sunlit Crucible','Crown of Coals','Tempered Sunfire','Threefold Forge','Crucible of the Dawn'][i],components:lineage.slice(0,i+2),seconds:2,...(i===7?{sustained:true}:{})}]));
 arcaneSpells['ember-net']={law:'bridge-arcane',name:'Ember Net',components:['flame','lance','shape','extend'],seconds:2};
 arcaneSpells['forge-body']={law:'bridge-arcane',name:'Forgeheart Mantle',components:['vigor','lance','persist'],seconds:2,sustained:true};
 const martialTechniques={...m.martialTechniques,'river-fist':{law:martialWorldLaw,name:'River-Reversing Fist',pathways:['meridian-primary-1','meridian-organ-1'],sea:true,benchmark:36,vitalCost:8,modifier:8,applications:['punch','strike']},'reed-step':{law:martialWorldLaw,name:'Wind Through Reeds',pathways:['meridian-primary-1','meridian-organ-1'],sea:true,benchmark:30,vitalCost:5,modifier:6,applications:['reinforcement']},'stone-kick':{law:martialWorldLaw,name:'Stonebreak Heel',pathways:['meridian-primary-1','meridian-organ-1'],sea:true,benchmark:60,vitalCost:14,modifier:12,applications:['kick']}};
 const entities={smith:{kind:'person',name:'Maera Flint',summary:'A veteran forge-magus disputing control of the crossing, expert in sustained fire and bodily enchantment.',links:[{kind:'actor',id:'smith'}]},warden:{kind:'person',name:'Joren Vale',summary:'A mountain escort and martial instructor who specialises in rapid closing, forceful kicks and bodily reinforcement.',links:[{kind:'actor',id:'warden'}]}};
 const facts=Object.fromEntries(Object.keys(entities).map(k=>['fact-'+k,{entityId:k,text:entities[k].summary,kind:'fact',discovery:'narrative'}]));
 const actors={smith:actor('Maera Flint',15,4,{ambition:83,diligence:85,caution:45,compassion:45,sociability:40},0,Object.keys(facts)),warden:actor('Joren Vale',16,4,{ambition:78,diligence:75,caution:43,compassion:60,sociability:48},distance,Object.keys(facts))};
 s=check(resolve(s,{requestId:'laws',campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,intent:'gm-register',inputs:{...m,martialTechniques,arcaneLaws:{'bridge-arcane':al},arcaneSpells}},'gm')).state;
 const targets=distance>1&&realm<16?{'close-bridge':{location:'yard',progress:0,context:{actorId:'warden',description:'Advance along the open bridge deck',dc:1,cost:1,seconds:1,uses:1,requiresKnowledge:[],successFacts:[]},combat:{kind:'reposition',from:{x:distance,y:0},to:{x:1,y:0},requires:['movement'],repeatable:true}}}:{};
 const inputs={actors,entities,facts,targets,lifecycles:{smith:{ageSeconds:46*31536000},warden:{ageSeconds:39*31536000}},martialEnroll:{warden:{law:martialWorldLaw,talent:{group:'body',disciplines:['martial'],profile:'B'}}},arcaneEnroll:{smith:{law:'bridge-arcane',talent:{group:'magic',disciplines:['arcane'],profile:'B'}}},historicalAttainment:{smith:{fact:'fact-smith',mana:circle>=10?12000:100,native:{arcane:circle>=10?{circle,learnedSpells:Object.keys(arcaneSpells),middle:{field:{location:'yard',until:30},sustainProofs:['forge-8'],refined:Array.from({length:circle-8},(_,i)=>'forge-'+(i+9)),fieldProofs:['forge-10'],...(prepared?{sustained:{spell:'forge-8',location:'yard',until:30}}:{})},...(circle===13?{advanced:{integrated:['forge-11','forge-12','forge-13'],release:{spell:'forge-13',location:'yard',until:1},releaseProofs:['forge-13']}}:{})}:{circle,learnedSpells:Array.from({length:circle},(_,i)=>'forge-'+(i+1))}}},warden:{fact:'fact-warden',native:{martial:{realm,learnedTechniques:['river-fist','reed-step','stone-kick'],vital:1000}}}}};
 if(current){inputs.accounts=['a','smith','warden'];inputs.professions={smithing:{skills:['fittings'],qualifications:['master'],levels:[{cp:0,title:'Apprentice'},{cp:30,title:'Master fittingsmith'}]}};inputs.historicalAttainment.smith.coins=12;inputs.historicalAttainment.smith.career={smithing:{cp:40,skills:['fittings'],qualifications:['master'],reputation:20,mastery:{fittings:65}}};inputs.historicalAttainment.warden.coins=10;}
 if(personal){
  inputs.historicalAttainment.smith.manifestations=[{system:'arcane',stage:'Mastered',design:{name:'Rivet Fire',components:['flame','lance','shape','persist'],sustained:true},projection:{mode:'projection',name:'The Red Span',appearance:'Iron rivets of light hang on a glowing arch over the forge.'}}];
  inputs.historicalAttainment.warden.manifestations=[{system:'martial',stage:'Stabilised',design:{name:'Mountain Road',manifestation:'body',application:'strike',pathways:[],bodyForm:{focus:'guard',appearance:'Layered shelves of stone move over the ribs.'}}}];
  for(const a of ['smith','warden'])for(const [dir,start,end] of [['east',-10,18],['west',18,-10]]){
   const route=structuredClone(targets['close-bridge']);
   route.context.actorId=a;route.context.description='Move '+dir+' along the open bridge deck';
   route.combat.from.x=start;route.combat.to.x=end;targets['road-'+a+'-'+dir]=route;
  }
 }
 s=check(resolve(s,{requestId:'create',campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,intent:'gm-register',inputs},'gm')).state;
 // Authored opening reserves, not recovery during play.
 s.actors.smith.mana=arcaneView(s,'smith').arcane.capacity;
 s.martial.warden.vital=martialView(s,'warden').martial.capacity;
 validate(s);return s;
}
function run(s,ctx,openingSpell='ember-net',captureState=false){
 const opening=Object.fromEntries(['smith','warden'].map(a=>[a,{hp:s.actors[a].living.health.hp,body:embodiedCapability(s,a),position:s.actors[a].combatCoordinates,mana:s.actors[a].mana,vital:s.martial?.[a]?.vital}]));
 const start=inspectCombatComposition(s,'smith','gm',{arcaneCast:{spell:openingSpell,application:'heat',opponent:'warden',tempo:'quick',investment:1}});assert.ok(start.ready,JSON.stringify(start));
 const first=check(resolveEncounter(s,request(s,'smith',start.intent,start.targetId,start.inputs),'gm'));s=first.state;
 const awareness=combatAwareness(s,'smith'),cue=awareness.threats.get('warden');assert.ok(cue?.initiated);assert.equal(cue.kind,undefined);
 const actions=[];const add=(r,a)=>actions.push({a,t:s.time,target:r.npcAction?.targetId,native:r.arcaneCultivation?.kind,kind:r.combat?.kind,damage:r.combat?.damage,hit:r.combat?.hit,mana:r.manaDelta,spell:r.spellUse?.spell,manifestation:r.spellUse?.manifestation,application:s.targets[r.npcAction?.targetId]?.martialUse?.application,investment:s.targets[r.npcAction?.targetId]?.combat?.investment??1,technique:r.techniqueUse?.technique,tempo:s.targets[r.npcAction?.targetId]?.combat?.tempo,hp:s.actors[a]?.living.health.hp});add(first.result,'smith');
 for(let i=0;i<18;i++){
  if(['smith','warden'].some(a=>!s.actors[a].living.health.hp||s.actors[a].location!=='yard'||s.actors[a].combatSurrender))break;
  const before=s,o=resolveScheduledNpcTurn(s,'world');if(!o){s=check(resolve(s,request(s,'a','wait','wait-1'),'player')).state;continue;}
  s=check(o).state;const a=s.targets[o.result.npcAction?.targetId]?.context?.actorId??Object.keys(s.actors).find(a=>a!=='a'&&s.actors[a].agency.routine.nextAt!==before.actors[a].agency.routine.nextAt);add(o.result,a);
 }
 ctx.diagnostic(JSON.stringify({opening,actions,ending:{time:s.time,smith:s.actors.smith.living.health.hp,warden:s.actors.warden.living.health.hp,mana:s.actors.smith.mana,vital:s.martial.warden.vital}}));
 return captureState?{actions,state:s}:actions;
}
test('independent open combat funds two personal releases, keeps the GM preview private and breaks repeated pursuit',async ctx=>{
 const {inspectNpcCombatPreparation}=await import('./engine.mjs');
 const {inspectGmContextState}=await import('./bridge.mjs');
 const base=scene(8,false,10,12,true,true);base.rng=2479103;
 const open=(s,cap)=>{
  const shot=inspectCombatComposition(s,'smith','gm',{arcaneCast:{spell:'ember-net',application:'heat',opponent:'warden',tempo:'quick',investment:1,...(cap?{outputCap:cap}:{})}});
  assert.ok(shot.ready);
  return check(resolveEncounter(s,request(s,'smith',shot.intent,shot.targetId,shot.inputs),'gm')).state;
 };
 // A controlled opening alone never licenses an autonomous full-power
 // follow-up. The party actually targeted still remembers the attack.
 const demonstration=open(base,12);
 assert.equal(combatAwareness(demonstration,'smith').threats.size,0);
 assert.equal(combatAwareness(demonstration,'warden').threats.has('smith'),true);
 const decisions={focusActor:'smith',encounterOnly:true};
 const next=s=>check(resolveScheduledNpcTurn(s,'world',decisions)).state;
 const before=next(open(base)),saved=structuredClone(before);
 const brief=s=>inspectGmContextState(s,'gm','a',{combat:true,actorIds:['smith']}).people.find(x=>x.id==='smith').combatPreparation;
 const report=brief(before),preferred=report.tactics.preferred;
 assert.deepEqual(before,saved);assert.deepEqual(brief(JSON.parse(JSON.stringify(before))),report);
 assert.equal(preferred.kind,'sustain-spell');assert.equal(report.deployments,undefined);
 assert.throws(()=>inspectNpcCombatPreparation(before,'smith','player'),/unauthorized/);
 assert.doesNotMatch(JSON.stringify(report.tactics),/"(dc|rng|roll|health|vital|mana|defence)":/);
 const raised=next(before),cost=before.actors.smith.mana-raised.actors.smith.mana;
 assert.equal(preferred.expenditure.find(x=>x.resource==='mana').amount,cost);
 assert.equal(brief(raised).deployments[0].name,'The Red Span');
 const warrior=next(raised),shot=brief(warrior).tactics.preferred;
 assert.match(shot.method,/Rivet Fire.*projected/);
 const fired=next(warrior),release=warrior.actors.smith.mana-fired.actors.smith.mana;
 assert.equal(shot.expenditure.find(x=>x.resource==='mana').amount,release);
 assert.ok(release>0&&cost>0);
 const pulse=next(fired);
 assert.equal(fired.martial.warden.personalBlades.remaining-pulse.martial.warden.personalBlades.remaining,1);
 assert.ok(pulse.martial.warden.vital<fired.martial.warden.vital);
 // One unit short of the shot: a GM may deliberately establish the
 // arch, but independent offensive planning rejects an empty opening.
 const short=structuredClone(before);short.actors.smith.mana=cost+release-1;
 const low=brief(short);assert.ok(low.options.some(x=>x.kind==='sustain-spell'&&x.subject===preferred.subject));
 assert.ok([low.tactics.preferred,...low.tactics.alternatives].every(x=>x.kind!=='sustain-spell'||x.subject!==preferred.subject));
 assert.equal(brief(next(short)).deployments,undefined);
 const exact=structuredClone(before);exact.actors.smith.mana=cost+release;
 const available=brief(exact).tactics;
 assert.ok([available.preferred,...available.alternatives].some(x=>x.kind==='sustain-spell'&&x.subject===preferred.subject));
 // Both directions on this bridge are legal. The nearest point and
 // withdrawal must be chosen by the actor, even during earlier reactions.
 let s=pulse;
 for(let i=0;i<49;i++){
  const out=resolveScheduledNpcTurn(s,'world',decisions);
  s=check(out??resolve(s,request(s,'a','wait','wait-1'),'player')).state;
  if(!s.actors.smith.living.health.hp||!s.actors.warden.living.health.hp)break;
 }
 const runs={smith:0,warden:0},attacks={smith:0,warden:0};let longest=0;
 for(const h of Object.values(s.history)){
  const r=h.result,id=h.encounterAction?.actorId,c=r.combat;
  if(!Object.hasOwn(runs,id))continue;
  if(c?.kind==='strike')attacks[id]++;
  runs[id]=c?.kind==='reposition'?runs[id]+1:0;longest=Math.max(longest,runs[id]);
 }
 ctx.diagnostic(JSON.stringify({cost,release,attacks,longest}));
 assert.ok(longest<5&&attacks.smith>2&&attacks.warden>2);
});

test('a disrupted recovery can give way to a cheaper response before trying again',ctx=>{
 const s=scene(8,false,10,12,true,true);
 s.rng=297853;s.actors.smith.mana=900;s.martial.warden.vital=10;
 const {state}=run(s,ctx,'ember-net',true);
 const own=Object.values(state.history).filter(h=>h.encounterAction?.actorId==='warden').map(h=>h.result);
 const first=own.findIndex(r=>r.cultivation?.kind==='circulate'&&!r.success);
 const restored=own.findIndex(r=>r.cultivation?.kind==='circulate'&&r.cultivation.vitalDelta>0);
 const trace=own.map(r=>[r.revision,r.cultivation?.kind??r.combat?.kind,r.success,r.cultivation?.vitalDelta??r.techniqueUse?.vitalDelta]);
 assert.ok(first>=0&&restored>first,JSON.stringify(trace));
 assert.equal(own[first].cultivation.vitalDelta,0);
 assert.equal(own[first+1].combat?.kind,'strike',JSON.stringify(trace));
 assert.ok(own.slice(first+1,restored).some(r=>r.techniqueUse?.vitalDelta<0));
 assert.ok(own.slice(restored+1).some(r=>r.techniqueUse?.vitalDelta< -10));
});

test('directly authored wardwright and escort encounter',ctx=>{
 assert.equal(isCombatFundingFailure('resource'),true);assert.equal(isCombatFundingFailure('combat-recovery'),false);assert.equal(isCombatFundingFailure('combat-range'),false);
 const a=run(scene(),ctx);assert.ok(a.some(x=>x.a==='warden'&&x.kind==='reposition'));
 assert.ok(a.some(x=>x.a==='warden'&&x.kind==='strike'&&x.damage>0&&x.technique));assert.ok(a.slice(1).some(x=>x.a==='smith'&&x.kind==='strike'&&x.spell));assert.ok(a.slice(1).some(x=>x.a==='smith'&&x.kind==='strike'&&x.spell&&(x.spell!=='ember-net'||x.investment>1)&&x.damage>1969));
 assert.ok(!a.some(x=>x.native==='circulate'),'minor post-cast depletion is not a funding emergency');
 assert.ok(a.some(x=>x.a==='smith'&&x.native==='sustain-spell'&&x.mana<0),'learned ordinary sustained preparation was not independently selected');
});
test('GM-directed Arcane reinforcement pays its actual sustained formula once',async()=>{
 const {combatView,manifestationResistance}=await import('./combat.mjs');
 const s=scene(1,true),a='smith',m=s.arcane[a];
 m.middle.sustained={spell:'forge-body',location:'yard',until:s.time+30};
 validate(s);
 const paid=(focus,seconds=12)=>{
  const composition={reinforce:{spell:'forge-body',focus,output:1,seconds}};
  const p=inspectCombatComposition(s,a,'gm',composition);assert.equal(p.ready,true,JSON.stringify(p));
  const q=request(s,a,p.intent,p.targetId,p.inputs),o=check(resolve(s,q,'gm'));
  assert.equal(o.result.success,true);
  const b=o.result.combat.reinforcement,e=combatView(o.state,a).combatReinforcement;
  assert.equal(b.system,'arcane');assert.equal(b.channel,'magical');
  assert.equal(s.actors[a].mana-o.state.actors[a].mana,b.manaCost);
  assert.equal(o.result.spellUse.manaDelta,-b.manaCost);
  assert.equal(e.until-o.state.time,seconds);assert.equal(e.manaCost,0);
  assert.equal(e.addedForce,undefined);
  assert.deepEqual(o.state.arcane[a].proofs,m.proofs);
  assert.deepEqual(resolve(o.state,q,'gm').result,o.result);
  assert.equal(manifestationResistance(o.state,a,'kinetic')?.reinforcement,undefined);
  assert.ok(manifestationResistance(o.state,a,'magical')?.reinforcement);
  assert.equal(manifestationResistance(o.state,a,'magical',seconds+1)?.reinforcement,undefined);
  assert.equal(inspectCombatComposition(o.state,a,'gm',composition).ready,false);
  return b;
 };
 const offense=paid('offense'),defense=paid('defense'),long=paid('balanced',24);
 assert.equal(offense.manaCost,defense.manaCost);assert.equal(long.manaCost,2*offense.manaCost);
 assert.ok(offense.addedReflexes>defense.addedReflexes);
 assert.ok(defense.addedResistance>offense.addedResistance);
 assert.equal(inspectCombatComposition(s,a,'gm',{reinforce:{spell:'ember-net',focus:'balanced',output:1,seconds:12}}).ready,false);
 assert.equal(inspectCombatComposition(s,a,'gm',{reinforce:{spell:'forge-body',focus:'balanced',output:1,seconds:36}}).ready,false);
});
test('prepared forge-magus and martial escort at contact distance',ctx=>{
 const a=run(scene(1,true),ctx);assert.ok(a.some(x=>x.a==='warden'&&x.kind==='strike'&&x.damage>0&&x.technique));assert.ok(a.slice(1).some(x=>x.a==='smith'&&x.kind==='strike'));
});

// A previously developed Soul adept arrives without any active presence.
// Directly author the attained native record; do not replay past trials.
test('an independent Soul adept restores an attained presence during a real encounter',async ctx=>{
 const {candidateSoulLaw,soulView}=await import('./soul.mjs');
 const {withSoulRefinement}=await import('./soul-refinement.mjs');
 const {growEndurance,growEmbodiedHealth}=await import('./physical-health.mjs');
 let s=scene(1,true);
 s.actors.warden.agency.routine.nextAt=10000;
 const law='watch-soul',biography='Oryn Fen is an experienced shrine investigator who can project and incarnate his spirit, and has come to challenge the mage over the ownership of a damaged funerary lantern.';
 const actor={controller:'world',location:'yard',attribute:16,proficiency:4,mana:100,knowledge:['fact-adept','fact-smith'],living:ordinaryHuman('Oryn Fen'),combatCoordinates:{location:'yard',x:3,y:0},agency:{personality:{ambition:90,diligence:83,caution:25,compassion:65,sociability:40},relationships:{},goals:[],memory:[],consents:[],shareable:[],carePolicy:'open',routine:{interval:1,nextAt:0},combatTactics:true}};
 const inputs={soulLaws:{[law]:withSoulRefinement(candidateSoulLaw(2))},actors:{adept:actor},entities:{adept:{kind:'person',name:'Oryn Fen',summary:biography,links:[{kind:'actor',id:'adept'}]}},facts:{'fact-adept':{entityId:'adept',text:biography,kind:'fact',discovery:'narrative'}},lifecycles:{adept:{ageSeconds:43*31536000}},soulEnroll:{adept:{law,talent:{group:'spirit',disciplines:['soul'],profile:'B'}}},historicalAttainment:{adept:{fact:'fact-adept',native:{soul:{stage:8}}}}};
 s=check(resolve(s,{requestId:'create-adept',campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,intent:'gm-register',inputs},'gm')).state;
 const before=structuredClone(s),m=s.souls.adept;
 m.open.push('veil-1');m.proofs.push('projection','incarnation');
 m.manifestations={trials:['projection','incarnation'],projection:{location:'yard',until:1,anchor:'anchor-1'},incarnation:{location:'yard',until:1,anchor:'anchor-2'}};
 m.su=soulView(s,'adept').soul.capacity;
 growEndurance(before,s,'adept');growEmbodiedHealth(before,s,'adept');s.actors.adept.living.health.stamina=s.actors.adept.living.health.maxStamina;
 s.actors.smith.knowledge.push('fact-adept');validate(s);
 // Independent test scene: a paid original method and a timed reinforcement.
 {
  let n=structuredClone(s);const a='adept';delete n.actors[a].agency;n.actors[a].controller='player';n.actors[a].attribute=100;
  n.souls[a].manifestations.incarnation.until=n.time+30;
  const {combatView,manifestationResistance}=await import('./combat.mjs');const {inspectSoulMethod}=await import('./engine.mjs');
  const obs='adept-observe',fact='fact-adept-observation';
  n=check(resolve(n,{requestId:'adept-observation-register',campaignId:n.campaignId,expectedRevision:n.revision,rulesVersion:n.rulesVersion,intent:'gm-register',inputs:{facts:{[fact]:{entityId:'adept',text:'The practitioner observed their own spiritual pattern.',kind:'fact',discovery:'resolved'}},targets:{[obs]:{location:'yard',progress:0,context:{actorId:a,description:'Observe a spiritual pattern',dc:1,cost:0,seconds:2,uses:1,requiresKnowledge:['fact-adept'],successFacts:[fact]},soulAccess:{law,minimum:2,su:1}}}}},'gm')).state;
  n=check(resolve(n,request(n,a,'attempt',obs),'player')).state;
  const method=inspectSoulMethod(n,a,'player',{name:'Stillwater Awareness',template:obs,facets:['facet-3'],personal:true,form:'incarnation'});
  assert.ok(method.ready,JSON.stringify(method));n=check(resolve(n,request(n,a,method.intent,method.targetId,method.inputs),'player')).state;
  // A known practical task may use the earned presence without inventing
  // a discovery or progression proof. An explicitly different form cannot.
  {
   const {inspectNativeApplications,inspectSoulMethodApplication}=await import('./engine.mjs');
   const task=(description,form)=>({location:'yard',progress:0,context:{actorId:a,description,dc:1,cost:0,seconds:2,uses:1,requiresKnowledge:['fact-adept'],successFacts:[]},soulAccess:{law,minimum:form==='incarnation'?10:form==='projection'?9:2,su:1,...(form?{form}:{})}});
   const state=check(resolve(n,{requestId:'adept-practical-register',campaignId:n.campaignId,expectedRevision:n.revision,rulesVersion:n.rulesVersion,intent:'gm-register',inputs:{targets:{'adept-practical':task('Examine a known lantern'), 'adept-embodied':task('Examine a known lantern in incarnation','incarnation'),'adept-projected':task('Examine a known lantern in projection','projection')}}},'gm')).state;
   const invalid=structuredClone(state);invalid.targets['adept-embodied'].soulAccess.minimum=2;assert.throws(()=>validate(invalid),/invalid soul manifestation access/);
   const undisclosed=structuredClone(state);undisclosed.targets['adept-practical'].context.requiresKnowledge=[];assert.throws(()=>validate(undisclosed),/invalid soul perception access/);
   const ready=inspectNativeApplications(state,a,'player');
   for(const id of ['adept-practical','adept-embodied']){
    const p=inspectSoulMethodApplication(state,a,'player',id,method.methodId);
    assert.ok(p.ready,JSON.stringify(p));assert.ok(ready.options.some(x=>x.targetId===id&&x.inputs.soulMethodApplication===method.methodId));
    const q=request(state,a,p.intent,p.targetId,p.inputs),out=check(resolve(state,q,'player'));
    assert.equal(out.result.success,true);assert.equal(state.souls[a].su-out.state.souls[a].su,p.suCost);
    assert.deepEqual(out.state.souls[a].proofs,state.souls[a].proofs);
    assert.deepEqual(resolve(out.state,q,'player'),out);
    assert.equal(out.state.targets[id].context.uses,0);
   }
   assert.equal(inspectSoulMethodApplication(state,a,'player','adept-projected',method.methodId).ready,false);
  }
  n.actors[a].mana=0;
  const composition={reinforce:{soul:'incarnation',method:method.methodId,focus:'defense',output:1,seconds:12}},plan=inspectCombatComposition(n,a,'player',composition);
  assert.ok(plan.ready,JSON.stringify(plan));const q=request(n,a,plan.intent,plan.targetId,plan.inputs),o=check(resolve(n,q,'player'));
  assert.equal(o.result.success,true);const effect=o.result.combat.reinforcement;
  assert.equal(o.result.manaDelta,0);assert.ok(effect.suCost>0);
  assert.equal(effect.system,'soul');assert.equal(effect.channel,'spiritual');assert.equal(n.souls[a].su-o.state.souls[a].su,effect.suCost);
  assert.deepEqual(o.result.personalExpression,{system:'soul',method:method.methodId,actorId:a,targetId:plan.targetId,practical:true});
  assert.ok(combatView(o.state,a).combatReinforcement?.prepaid);assert.ok(manifestationResistance(o.state,a,'spiritual')?.reinforcement);
  assert.deepEqual(resolve(o.state,q,'player').result,o.result);assert.deepEqual(o.state.souls[a].proofs,n.souls[a].proofs);
  // The same paid incarnation can direct a local spiritual attack without
  // replacing its SU expenditure or granting access to a different form.
  const cast={soulCast:{form:'incarnation',opponent:'smith',tempo:'quick',investment:1,method:method.methodId}};
  const deliver=(state,choice)=>{const p=inspectCombatComposition(state,a,'player',choice);assert.ok(p.ready,JSON.stringify(p));const q=request(state,a,p.intent,p.targetId,p.inputs),out=check(resolve(state,q,'player'));assert.deepEqual(resolve(out.state,q,'player').result,out.result);return out;};
  const plain=structuredClone(o.state);delete plain.actors[a].combatReinforcement;
  const ordinary=deliver(plain,cast),focused=deliver(o.state,cast);
  assert.ok(focused.result.combat.reinforcedControl>0);
  assert.equal(ordinary.result.combat.reinforcedControl,undefined);
  assert.equal(focused.result.combat.offense.potentialDamage,ordinary.result.combat.offense.potentialDamage);
  assert.equal(focused.result.soulUse.suDelta,ordinary.result.soulUse.suDelta);
  assert.equal(focused.state.souls[a].su-o.state.souls[a].su,focused.result.soulUse.suDelta);
  assert.deepEqual(focused.state.souls[a].proofs,o.state.souls[a].proofs);
  const limited=deliver(o.state,{soulCast:{...cast.soulCast,outputCap:1}});
  assert.equal(limited.result.combat.controlledOutput.prepared,focused.result.combat.offense.potentialDamage);
  assert.equal(limited.result.combat.controlledOutput.output,1);
  assert.ok(limited.result.combat.damage<=1);
  assert.equal(limited.result.soulUse.suDelta,focused.result.soulUse.suDelta);
  assert.equal(limited.result.soulUse.coherenceDelta,focused.result.soulUse.coherenceDelta);
  assert.deepEqual(limited.state.souls[a].proofs,focused.state.souls[a].proofs);
  // An earned personal focus can shape one divided spiritual release.
  // Neither the other contact nor controlled output duplicates its energy.
  const group=structuredClone(o.state);group.actors[a].knowledge.push('fact-warden');validate(group);
  const area={soulCast:{form:'incarnation',opponents:['smith','warden'],tempo:'committed',investment:1,method:method.methodId}};
  const ordinaryArea=inspectCombatComposition(group,a,'player',area);
  const controlledArea=inspectCombatComposition(group,a,'player',{soulCast:{...area.soulCast,outputCap:5}});
  assert.ok(ordinaryArea.ready&&controlledArea.ready,JSON.stringify({ordinaryArea,controlledArea}));
  assert.equal(controlledArea.preparedArea.output,5);
  assert.deepEqual(controlledArea.expenditure,ordinaryArea.expenditure);
  const release=deliver(group,{soulCast:{...area.soulCast,outputCap:5}});
  assert.equal(release.result.combat.kind,'area');assert.equal(release.result.combat.impacts.length,2);
  assert.equal(release.result.combat.controlledOutput.output,5);
  assert.ok(release.result.combat.impacts.reduce((total,x)=>total+x.damage,0)<=5);
  assert.equal(release.state.targets[controlledArea.targetId].soulAccess.personal,a);
  assert.equal(release.result.personalExpression?.method,method.methodId);
  assert.deepEqual(release.state.souls[a].proofs,group.souls[a].proofs);
  const unrestricted=deliver(group,area);
  const unfocusedGroup=structuredClone(group);delete unfocusedGroup.actors[a].combatReinforcement;
  const ordinaryRelease=deliver(unfocusedGroup,area);
  assert.ok(unrestricted.result.combat.reinforcedControl>0);
  assert.equal(ordinaryRelease.result.combat.reinforcedControl,undefined);
  assert.equal(unrestricted.result.combat.offense.potentialDamage,ordinaryRelease.result.combat.offense.potentialDamage);
  assert.equal(unrestricted.result.soulUse.suDelta,ordinaryRelease.result.soulUse.suDelta);
  assert.equal(release.result.soulUse.suDelta,unrestricted.result.soulUse.suDelta);
  assert.equal(release.result.soulUse.coherenceDelta,unrestricted.result.soulUse.coherenceDelta);
  assert.equal(inspectCombatComposition(group,a,'player',{soulCast:{...area.soulCast,method:'unknown-method'}}).ready,false);
  assert.equal(inspectCombatComposition(group,a,'player',{soulCast:{...area.soulCast,form:'projection'}}).ready,false);
  ctx.diagnostic('Personal Soul area '+JSON.stringify({method:method.methodId,output:release.result.combat.controlledOutput,damage:release.result.combat.impacts.map(x=>x.damage),su:release.result.soulUse.suDelta}));
  // Cross-discipline contact: the paid spiritual concentration is not
  // an additional magical evasion or a replacement for Arcane mana.
  const incoming=state=>{const p=inspectCombatComposition(state,'smith','gm',{arcaneCast:{spell:'ember-net',application:'heat',opponent:a,tempo:'quick',investment:1}});assert.ok(p.ready,JSON.stringify(p));return check(resolve(state,request(state,'smith',p.intent,p.targetId,p.inputs),'gm')).result;};
  const without=incoming(plain),withSoul=incoming(o.state);
  assert.equal(withSoul.dc,without.dc);
  assert.equal(withSoul.spellUse.manaDelta,without.spellUse.manaDelta);
  assert.equal(withSoul.combat.offense.potentialDamage,without.combat.offense.potentialDamage);

 }
 const opening=inspectCombatComposition(s,'smith','gm',{arcaneCast:{spell:'ember-net',application:'heat',opponent:'adept',tempo:'quick',investment:1}});assert.ok(opening.ready,JSON.stringify(opening));
 s=check(resolveEncounter(s,request(s,'smith',opening.intent,opening.targetId,opening.inputs),'gm')).state;
 const actions=[];
 for(let i=0;i<14;i++){
  if(!s.actors.adept.living.health.hp||!s.actors.smith.living.health.hp)break;
  const previous=s,o=resolveScheduledNpcTurn(s,'world');if(!o){s=check(resolve(s,request(s,'a','wait','wait-1'),'player')).state;continue;}
  s=check(o).state;const r=o.result,t=s.targets[r.npcAction?.targetId],id=t?.context?.actorId??['adept','smith'].find(id=>s.actors[id].agency.routine.nextAt!==previous.actors[id].agency.routine.nextAt);
  actions.push({id,kind:t?.soul?.kind??r.combat?.kind,form:t?.soulAccess?.form,damage:r.combat?.damage,su:s.souls.adept.su-previous.souls.adept.su,time:s.time});
  assert.equal(s.souls.adept.proofs.length,10);
 }
 ctx.diagnostic('Dormant Soul encounter '+JSON.stringify(actions));
 assert.ok(actions.some(x=>x.id==='adept'&&x.kind==='project-soul'&&x.su<0),'independent learned presence was never restored');
 assert.ok(actions.some(x=>x.id==='adept'&&x.kind==='strike'&&x.form&&x.su<0),'restored presence was never used');
});


// Two developing practitioners at a comparable scope, but distinct native
// economy and terrain needs. A site anchor is not a free combat activation.
test('Dimensional cartographer and Arcane surveyor contest a known bridge anchor',async ctx=>{
 const {spatialLifeFoundation}=await import('./world-native-spatial-life.mjs');
 const {spatialCapacity}=await import('./dimensional-refinement.mjs');
 let s=currentFixture('anchor-dispute');s.world=emptyWorld('gm');s.actors.a.living=ordinaryHuman('Bridge witness');
 const law='foundation-dimensional',al=withArcaneRefinement(candidateArcaneLaw(3));
 const components=['flame','lance','focus','extend','shape','stabilize','align'];
 const arcaneSpells=Object.fromEntries(Array.from({length:6},(_,i)=>['survey-'+(i+1),{law:'survey-arcane',name:['Beacon Dart','Survey Flame','Signal Lance','Kiln Line','Glassflare','Survey Furnace'][i],components:components.slice(0,i+2),seconds:2}]));
 const entities={surveyor:{kind:'person',name:'Neris Ash',summary:'A surveyor who maintains beacons and uses fire to clear blocked passes.',links:[{kind:'actor',id:'surveyor'}]},cartographer:{kind:'person',name:'Venn Holt',summary:'An anchor cartographer whose folding arts secure caravan routes and who refuses to abandon his local reference.',links:[{kind:'actor',id:'cartographer'}]},'bridge-anchor':{kind:'object',name:'Bridge survey stone',summary:'A surveyed fixed spatial landmark.',links:[]}};
 const facts=Object.fromEntries(Object.entries(entities).map(([id,e])=>['fact-'+id,{entityId:id,text:e.summary,kind:'fact',discovery:'narrative'}]));
 const person=(name,x,ambition,caution)=>({controller:'world',location:'yard',attribute:15,proficiency:3,mana:100,knowledge:Object.keys(facts),living:ordinaryHuman(name),combatCoordinates:{location:'yard',x,y:0},agency:{personality:{ambition,diligence:78,caution,compassion:50,sociability:45},relationships:{},goals:[],memory:[],consents:[],shareable:[],carePolicy:'open',routine:{interval:1,nextAt:0},combatTactics:true}});
 const register=inputs=>{s=check(resolve(s,{requestId:'create-'+s.revision,campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,intent:'gm-register',inputs},'gm')).state;};
 register({dimensionalLaws:spatialLifeFoundation().dimensionalLaws,arcaneLaws:{'survey-arcane':al},arcaneSpells});
 register({actors:{surveyor:person('Neris Ash',0,76,45),cartographer:person('Venn Holt',3,82,48)},entities,facts,dimensionalAnchors:{'bridge-anchor':{law,location:'yard',fact:'fact-bridge-anchor'}},lifecycles:{surveyor:{ageSeconds:31*31536000},cartographer:{ageSeconds:35*31536000}},arcaneEnroll:{surveyor:{law:'survey-arcane',talent:{group:'magic',disciplines:['arcane'],profile:'B'}}},dimensionalEnroll:{cartographer:{law,talent:{group:'space',disciplines:['dimensional'],profile:'B'}}},historicalAttainment:{surveyor:{fact:'fact-surveyor',native:{arcane:{circle:6,learnedSpells:Object.keys(arcaneSpells),middle:{field:{location:'yard',until:30}}}}},cartographer:{fact:'fact-cartographer',native:{dimensional:{attainment:7,anchors:['bridge-anchor'],sru:100}}}}});
 s.actors.surveyor.mana=arcaneView(s,'surveyor').arcane.capacity;s.dimensional.cartographer.sru=spatialCapacity(s,'cartographer',s.dimensionalLaws[law],s.dimensional.cartographer);validate(s);
 // An independent GM choice can now release a previously paid boundary
 // through the exact same contextual training and native planner.
 {
  const {inspectNpcCombatPreparation}=await import('./engine.mjs');let n=structuredClone(s);const id='cartographer';n.actors[id].attribute=100;
  const act=kind=>{const p=inspectNpcCombatPreparation(n,id,'gm').options.find(x=>x.kind===kind&&x.subject==='bridge-anchor');assert.ok(p,JSON.stringify({kind,options:inspectNpcCombatPreparation(n,id,'gm').options}));const q=request(n,id,p.intent,p.targetId);const out=check(resolve(n,q,'gm'));assert.deepEqual(resolve(out.state,q,'gm').result,out.result);n=out.state;return out.result;};
  const before=n.dimensional[id].sru;assert.equal(act('raise-boundary').success,true);assert.ok(n.dimensional[id].sru<before);assert.ok(n.dimensional[id].boundary.until>n.time);
  assert.equal(act('release-boundary').success,true);assert.equal(n.dimensional[id].boundary,undefined);
  const choice={spatialCast:{anchor:'bridge-anchor',application:'fold',opponent:'surveyor',tempo:'quick',investment:1}};
  const full=inspectCombatComposition(n,id,'gm',choice),limited=inspectCombatComposition(n,id,'gm',{spatialCast:{...choice.spatialCast,outputCap:1}});
  assert.ok(full.ready&&limited.ready,JSON.stringify({full,limited}));
  assert.ok(full.preparedDelivery.output>1);assert.deepEqual(limited.expenditure,full.expenditure);
  const q=request(n,id,limited.intent,limited.targetId,limited.inputs),out=check(resolve(n,q,'gm'));
  assert.deepEqual(resolve(out.state,q,'gm').result,out.result);
  assert.equal(out.result.combat.controlledOutput.output,1);
  assert.ok(out.result.combat.damage<=1);
  assert.deepEqual(out.result.combat.controlledOutput,limited.controlledOutput);
 }
 const opening={hp:[s.actors.surveyor.living.health.hp,s.actors.cartographer.living.health.hp],mana:s.actors.surveyor.mana,sru:s.dimensional.cartographer.sru};
 const start=inspectCombatComposition(s,'surveyor','gm',{arcaneCast:{spell:'survey-2',application:'heat',opponent:'cartographer',tempo:'quick',investment:1}});assert.ok(start.ready,JSON.stringify(start));
 s=check(resolveEncounter(s,request(s,'surveyor',start.intent,start.targetId,start.inputs),'gm')).state;
 const offers=['weave','fold'].flatMap(application=>['quick','committed','heavy'].map(tempo=>({application,tempo,plan:inspectCombatComposition(s,'cartographer','gm',{spatialCast:{anchor:'bridge-anchor',application,opponent:'surveyor',tempo,investment:1}})})));
 assert.ok(offers.every(x=>x.plan.ready),JSON.stringify(offers.map(x=>({application:x.application,tempo:x.tempo,reason:x.plan.reason}))));
 const actions=[];
 for(let i=0;i<16;i++){
  if(['surveyor','cartographer'].some(id=>!s.actors[id].living.health.hp||s.actors[id].combatSurrender))break;
  const before=s,o=resolveScheduledNpcTurn(s,'world');if(!o){s=check(resolve(s,request(s,'a','wait','wait-1'),'player')).state;continue;}
  s=check(o).state;const r=o.result,t=s.targets[r.npcAction?.targetId],id=t?.context?.actorId??['surveyor','cartographer'].find(id=>s.actors[id].agency.routine.nextAt!==before.actors[id].agency.routine.nextAt);
  actions.push({id,time:s.time,kind:r.combat?.kind,damage:r.combat?.damage,spell:r.spellUse?.spell,spatial:t?.dimensionalUse?.application,investment:t?.combat?.investment??1,mana:s.actors.surveyor.mana-before.actors.surveyor.mana,sru:s.dimensional.cartographer.sru-before.dimensional.cartographer.sru});
 }
 ctx.diagnostic(JSON.stringify({opening,actions,ending:{time:s.time,hp:[s.actors.surveyor.living.health.hp,s.actors.cartographer.living.health.hp],mana:s.actors.surveyor.mana,sru:s.dimensional.cartographer.sru}}));
 assert.ok(actions.some(x=>x.id==='cartographer'&&x.spatial&&x.sru<0),'The cartographer must independently select funded spatial combat');
 // A stronger interception must pay its actual higher native price;
 // the practitioner may instead seize an opening or withdraw.
 for(const x of actions.filter(x=>x.id==='cartographer'&&x.spatial&&x.investment>1))assert.ok(x.sru<0);
 assert.ok(actions.some(x=>x.id==='surveyor'&&x.spell&&x.mana<0)||!s.actors.surveyor.living.health.hp);
});

// The earlier historical-training crossing fixture is retired. Use the
// same direct authoring and encounter owners for an unequal matchup.
test('a directly authored junior magus cannot match a developed Martial escort merely by initiating combat',ctx=>{
 const s=scene(1,false,3),a=run(s,ctx,'forge-3');
 assert.ok(a.some(x=>x.a==='warden'&&x.kind==='strike'&&x.technique&&x.damage>0));
 assert.ok(a.filter(x=>x.a==='warden').every(x=>x.hp>0));
});

// Two established advanced practitioners, not a replay of their training.
// The bridge is separated by a gap: the external-force practitioner
// must use the actual attained ranged repertoire, not invented movement.
test('an advanced forge-magus faces an external-force Martial practitioner across a gap',ctx=>{
 const state=scene(8,false,13,16);
 assert.equal(state.arcane.smith.circle,13);
 assert.ok(state.martial.warden.mc01.embodiment.includes('external'));
 const actions=run(state,ctx,'forge-13');
 assert.ok(actions.some(x=>x.a==='warden'&&x.application==='projection'&&x.kind==='strike'),'The attained ranged Martial repertoire was not exercised');
 assert.ok(actions.some(x=>x.a==='smith'&&x.kind==='strike'&&x.spell));
});

// Same available Martial methods, native attainment, reserves and personality.
 // Two authored traditions make different personal choices in the same fight;
 // the actual encounter still resolves every hit, cost and reaction.
test('personal styles distinguish two developed escorts with the same capabilities',ctx=>{
 const fight=(favoured,disfavoured,name)=>{
  const s=scene(1,true);
  s.actors.warden.agency.combatStyle={name,methods:{[favoured]:40,[disfavoured]:-40},actions:{}};
  validate(s);
  const {actions,state}=run(s,ctx,'ember-net',true);
  // The actual committed encounters supply enduring personal experience.
  // A quiet time advance does not grant extra mastery, contacts or powers.
  const before=state.actors.warden.agency.memory.length;
  const later=check(resolve(state,request(state,'a','wait','wait-100'),'player')).state;
  const experience=combatAwareness(later,'warden').experience;
  assert.ok(experience?.size>0);
  assert.ok([...experience.values()].every(x=>x.successes+x.failures<=6));
  assert.equal(later.actors.warden.agency.memory.length,before);
  return actions.find(x=>x.a==='warden'&&x.kind==='strike'&&x.technique);
 };
 const kick=fight('martial:stone-kick:kick','martial:river-fist:punch','Cliff-breaking heel');
 const fist=fight('martial:river-fist:punch','martial:stone-kick:kick','River-turning hand');
 assert.equal(kick?.technique,'stone-kick');
 assert.equal(fist?.technique,'river-fist');
});
test('personal method preference yields to witnessed failure without adding capabilities',()=>{
 const s=scene(1,true),a='warden';
 s.actors[a].agency.combatStyle={name:'River-turning hand',methods:{'martial:river-fist:punch':40},actions:{}};
 const t={combat:{kind:'strike',opponent:'smith',damageKind:'kinetic'},martialUse:{technique:'river-fist',application:'punch'}};
 // Pure scoring preview; no fictitious outcomes are written to the world.
 const state={...s,targets:{...s.targets,preview:t}};
 const g={targetId:'preview',intent:'attempt'},awareness={threats:new Map([['smith',{}]]),history:[]};
 assert.equal(personalStyleAdjustment(state,a,g,awareness),40);
 const other={...s,actors:{...s.actors,[a]:{...s.actors[a],agency:{...s.actors[a].agency,combatStyle:{name:'Developing style',methods:{},actions:{}}}}},targets:state.targets};
 assert.equal(personalStyleAdjustment(other,a,g,{...awareness,experience:new Map([['martial:river-fist:punch',{successes:5,failures:1}]])}),8);
 assert.equal(personalStyleAdjustment(other,a,g,{...awareness,experience:new Map([['martial:river-fist:punch',{successes:1,failures:5}]])}),-8);
 const observed={opponent:'smith',method:'martial:river-fist:punch',outcome:'combat-countered'};
 assert.equal(personalStyleAdjustment(state,a,g,{...awareness,history:[observed]}),20);
 assert.equal(personalStyleAdjustment(state,a,g,{...awareness,history:[observed,observed]}),0);
 assert.equal(personalStyleAdjustment(state,a,g,{...awareness,threats:new Map()}),0);
 s.actors[a].agency.combatStyle.methods['martial:river-fist:punch']=41;
 assert.throws(()=>validate(s),/invalid NPC combat style/);
});


// Actual GM decisions, not an autonomous attack loop: separately design,
// prove and deploy a named expression, then spend it in a real contact.
test('GM-led Martial repertoire includes an original routing and an activated personal manifestation',async ctx=>{
 const {inspectOriginalTechnique,inspectNpcCombatPreparation}=await import('./engine.mjs');
 let s=scene(1,false,13,20),a='warden';s.actors[a].attribute=100;s.actors.smith.attribute=100;
 const doAction=(intent,targetId,inputs,who=a)=>{
  const q=request(s,who,intent,targetId,inputs),prior=s,o=check(resolve(s,q,'gm'));
  s=o.state;assert.deepEqual(resolve(s,q,'gm').result,o.result);
  assert.ok(s.time>prior.time);return o.result;
 };
 const learn=design=>{
  const p=inspectOriginalTechnique(s,a,'gm',design);assert.ok(p.ready,JSON.stringify(p));
  const before=s.martial[a].vital;
  doAction(p.intent,p.targetId,p.inputs);
  assert.ok(s.martial[a].vital<before);
  const def=s.martialTechniques[p.techniqueId];
  for(let i=0;i<12&&(s.martial[a].depth.techniques[p.techniqueId]?.practice??0)<def.benchmark;i++)doAction('cultivate-martial',p.targetId);
  assert.ok(s.martial[a].depth.techniques[p.techniqueId]?.practice>=def.benchmark);
  for(let i=0;i<4&&!s.martial[a].depth.techniques[p.techniqueId].proven;i++)doAction('cultivate-martial',p.techniqueId+'-prove');
  assert.equal(s.martial[a].depth.techniques[p.techniqueId].proven,true);
  return p.techniqueId;
 };
 const mantle=learn({name:'Turning River Mantle',application:'reinforcement',pathways:['meridian-primary-1']});
 const blade=learn({name:'Ninefold River Blade',application:'strike',manifestation:'blade',pathways:[]});
 s.actors[a].agency.combatStyle={name:'River-turning sword and body',methods:{['martial:'+blade+':strike']:40},actions:{}};
 const activation=inspectNpcCombatPreparation(s,a,'gm').options.find(x=>x.kind==='raise-personal-blades'&&x.subject===blade);
 assert.ok(activation,'portable manifestation activation must be visible to the GM');
 const activate=activation.targetId;
 assert.equal(s.targets[activate],undefined,'inspection cannot register an action');
 assert.throws(()=>inspectNpcCombatPreparation(s,a,'player'),/unauthorized/);
 const strike={martialStrike:{technique:blade,application:'strike',opponent:'smith',tempo:'quick',investment:1}};
 assert.equal(inspectCombatComposition(s,a,'gm',strike).ready,false);
 const raised=doAction('cultivate-martial',activate);
 assert.equal(raised.success,true);assert.equal(raised.cultivation.personalManifestation.name,'Ninefold River Blade');
 // A different native discipline raises its actual attained Release.
 // Both presences must remain active during the subsequent contacts.
 const release=inspectNpcCombatPreparation(s,'smith','gm').options.find(x=>x.kind==='raise-release'&&x.subject==='forge-13');
 assert.ok(release,JSON.stringify(inspectNpcCombatPreparation(s,'smith','gm')));
 const mana=s.actors.smith.mana,opened=doAction(release.intent,release.targetId,undefined,'smith');
 assert.equal(opened.success,true);assert.ok(s.actors.smith.mana<mana);
 assert.ok(s.arcane.smith.advanced.release.until>s.time);
 assert.ok(s.martial[a].personalBlades.until>s.time);
 const reinforcement=inspectCombatComposition(s,a,'gm',{reinforce:{technique:mantle,focus:'offense',output:1,seconds:12}});
 assert.ok(reinforcement.ready,JSON.stringify(reinforcement));const reinforced=doAction(reinforcement.intent,reinforcement.targetId,reinforcement.inputs);
 assert.ok(reinforced.combat.reinforcement);
 const cast=inspectCombatComposition(s,'smith','gm',{arcaneCast:{spell:'forge-13',application:'heat',manifestation:'release',opponent:a,tempo:'quick',investment:1}});
 assert.ok(cast.ready,JSON.stringify(cast));
 const spell=doAction(cast.intent,cast.targetId,cast.inputs,'smith');
 assert.equal(spell.spellUse.spell,'forge-13');assert.equal(spell.spellUse.manifestation,'release');assert.ok(spell.spellUse.manaDelta<0);
 assert.ok(s.arcane.smith.advanced.release.until>s.time);
 assert.ok(s.martial[a].personalBlades.until>s.time);
 const p=inspectCombatComposition(s,a,'gm',strike);assert.ok(p.ready,JSON.stringify(p));
 const before=s.martial[a].personalBlades.remaining,hit=doAction(p.intent,p.targetId,p.inputs);
 assert.equal(hit.techniqueUse.personalManifestation.name,'Ninefold River Blade');assert.equal(hit.techniqueUse.personalManifestation.remaining,before-1);
 assert.equal(hit.techniqueUse.technique,blade);assert.ok(hit.techniqueUse.vitalDelta<0);
 ctx.diagnostic(JSON.stringify({style:s.actors[a].agency.combatStyle.name,activation:raised.cultivation,release:opened.arcaneCultivation,reinforcement:reinforced.combat,arcaneContact:spell.combat,spell:spell.spellUse,contact:hit.combat,technique:hit.techniqueUse,time:s.time}));
});


test('Wind Through Reeds funds a strike, a sustained stance and movement at zero mana',()=>{
 const a='warden',technique='reed-step',near=scene(1,false,10,12,true),road=scene(8,false,10,12,true,true);
 for(const s of [near,road])s.actors[a].mana=0;
 // A strenuous ordinary route retains its minimum physical effort.
 const climb=structuredClone(road);
 climb.targets['close-bridge'].context.cost=73;
 for(const [s,composition,vital,stamina] of [
  [near,{unarmed:{technique,opponent:'smith',tempo:'quick'}},5,413],
  [near,{reinforce:{technique,focus:'balanced',output:1,seconds:24}},30,5],
  [road,{movement:{template:'close-bridge',to:{x:1,y:0},technique}},5,48],
  [climb,{movement:{template:'close-bridge',to:{x:1,y:0},technique}},5,73]
 ]){
  const p=inspectCombatComposition(s,a,'gm',composition);
  assert.ok(p.ready,JSON.stringify({composition,p}));
  const costs=Object.fromEntries(p.expenditure.map(x=>[x.resource,x.amount]));
  assert.deepEqual(costs,{stamina,vital});
  const q=request(s,a,p.intent,p.targetId,p.inputs),o=check(resolve(s,q,'gm'));
  assert.equal(o.result.manaDelta,0);assert.equal(o.state.actors[a].mana,0);
  assert.equal(o.result.techniqueUse.technique,technique);
  assert.equal(o.result.techniqueUse.vitalDelta,-vital);
  assert.equal(s.martial[a].vital-o.state.martial[a].vital,vital);
  assert.equal(s.actors[a].living.health.stamina-o.state.actors[a].living.health.stamina,costs.stamina);
  if(composition.reinforce)assert.deepEqual(o.result.combat.reinforcement.allocation,{focus:'balanced',output:1,seconds:24});
  if(composition.movement)assert.equal(o.state.actors[a].combatCoordinates.x,1);
  const short=structuredClone(s);short.martial[a].vital=vital-1;
  assert.equal(inspectCombatComposition(short,a,'gm',composition).ready,false);
  const retry=resolve(o.state,q,'gm');
  assert.deepEqual(retry.result,o.result);assert.deepEqual(retry.state,o.state);
 }
});

test('paid Martial allocation changes the bodily delivery of a named technique without paying it again',async()=>{
 const {combatView}=await import('./combat.mjs');
 const s=scene(1,false,13,20),a='warden';s.actors[a].attribute=100;
 const strike={martialStrike:{technique:'river-fist',application:'punch',opponent:'smith',tempo:'quick',investment:1}};
 const act=(state,composition)=>{
  const p=inspectCombatComposition(state,a,'gm',composition);assert.ok(p.ready,JSON.stringify(p));
  const q=request(state,a,p.intent,p.targetId,p.inputs),out=check(resolve(state,q,'gm'));
  assert.deepEqual(resolve(out.state,q,'gm').result,out.result);return out;
 };
 const baseline=act(structuredClone(s),strike);
 for(const focus of ['offense','balanced','defense']){
  const funded=act(structuredClone(s),{reinforce:{technique:'reed-step',focus,output:2,seconds:24}});
  assert.ok(funded.result.success);const effect=funded.result.combat.reinforcement;
  const hit=act(funded.state,strike);
  assert.equal(hit.result.combat.reinforcement.prepaid,true);assert.equal(hit.result.combat.reinforcement.vitalCost,0);
  assert.equal(hit.result.techniqueUse.vitalDelta,baseline.result.techniqueUse.vitalDelta);
  assert.equal(hit.result.combat.offense.bonus,baseline.result.combat.offense.bonus);
  assert.ok(hit.result.combat.offense.potentialDamage>baseline.result.combat.offense.potentialDamage);
  assert.equal(hit.state.martial[a].vital-funded.state.martial[a].vital,hit.result.techniqueUse.vitalDelta);
  assert.equal(combatView(hit.state,a).combatReinforcement?.until,effect.until??funded.result.combat.until);
 }
});


// Two independently authored historical masters enter with dormant,
// mature personal arts. Only the present activation, interception,
// release, wound and expenditure are resolved live.
test('mature personal manifestations clash through actual paid opposing blade applications',async ctx=>{
 const {historicalMC01}=await import('./martial-mc01.mjs');
 const {inspectNpcCombatPreparation}=await import('./engine.mjs');
 const {actionWindows}=await import('./system-windows.mjs');
 let s=currentFixture('mature-manifestation-contact');s.world=emptyWorld('gm');s.actors.a.living=ordinaryHuman('Witness');
 const foundation=martialProductionFoundation(),people={river:{name:'Aren of the Returning River',blade:'original-technique-returning-river',art:'Returning River Crown',x:0,attribute:100},mountain:{name:'Sera of the Still Mountain',blade:'original-technique-still-mountain',art:'Still Mountain Array',x:1,attribute:80}};
 const inputs={...foundation,actors:{},entities:{},facts:{},lifecycles:{},martialEnroll:{},martialTechniques:{...foundation.martialTechniques}};
 for(const [id,p] of Object.entries(people)){
  const bio='fact-'+id,manual='fact-'+p.blade;
  inputs.actors[id]={controller:'world',location:'yard',mana:100,attribute:p.attribute,proficiency:4,knowledge:['fact-river','fact-mountain',manual],living:ordinaryHuman(p.name),combatCoordinates:{location:'yard',x:p.x,y:0},agency:{personality:{ambition:75,diligence:80,caution:65,compassion:40,sociability:50},relationships:{},goals:[],memory:[],consents:[],shareable:[],carePolicy:'open',combatTactics:true,combatStyle:{name:id==='river'?'Flowing intent':'Layered interception',methods:{['martial:'+p.blade+':intent']:40},actions:{}}}};
  inputs.entities[id]={kind:'person',name:p.name,summary:p.name+' developed an independent mature expression through earlier cultivation.',links:[{kind:'actor',id}]};
  inputs.entities[p.blade]={kind:'manual',name:p.art,summary:'The practitioner’s personal condensed-intent foundation.',links:[{kind:'actor',id}]};
  inputs.facts[bio]={entityId:id,text:inputs.entities[id].summary,kind:'fact',discovery:'narrative'};
  inputs.facts[manual]={entityId:p.blade,text:p.art+' is this practitioner’s own mature condensed-intent art.',kind:'fact',discovery:'narrative'};
  inputs.lifecycles[id]={ageSeconds:48*31536000};
  inputs.martialEnroll[id]={law:martialWorldLaw,talent:{group:'body',disciplines:['martial'],profile:'B'}};
  inputs.martialTechniques[p.blade]={law:martialWorldLaw,name:p.art,pathways:[],sea:false,benchmark:4,vitalCost:2,modifier:1,applications:['strike'],personalBlade:id,knowledge:manual};
 }
 const registration=(state,inputs)=>({requestId:'mature-history',campaignId:state.campaignId,expectedRevision:state.revision,rulesVersion:state.rulesVersion,intent:'gm-register',inputs});
 // Use a disposable preview of the registered participants to derive
 // their historical anatomy from the existing native historical owner.
 const draft=check(resolve(s,registration(s,inputs),'gm')).state,historicalAttainment={};
 for(const [id,p] of Object.entries(people)){
  const native=historicalMC01(draft,id,{realm:20,vital:1000,learnedTechniques:[p.blade]});
  Object.assign(native.depth.techniques[p.blade],{bladeRefined:true,bladeDevelopment:'mature'});
  historicalAttainment[id]={fact:'fact-'+id,native:{martial:native}};
 }
 s=check(resolve(s,registration(s,{...inputs,historicalAttainment}),'gm')).state;
 const act=(id,intent,targetId,inputs)=>{
  const q=request(s,id,intent,targetId,inputs),out=check(resolve(s,q,'gm'));s=out.state;
  assert.deepEqual(resolve(s,q,'gm').result,out.result);return out.result;
 };
 const compose=(id,choice)=>{const p=inspectCombatComposition(s,id,'gm',choice);assert.ok(p.ready,JSON.stringify({id,choice,p}));return act(id,p.intent,p.targetId,p.inputs);};
 const attack={martialStrike:{technique:people.river.blade,application:'intent',opponent:'mountain',tempo:'quick',investment:1}};
 const defence={martialCounter:{technique:people.mountain.blade,against:'kinetic'}};
 assert.equal(inspectCombatComposition(s,'river','gm',attack).ready,false);
 assert.equal(inspectCombatComposition(s,'mountain','gm',defence).ready,false);
 for(const [id,p] of Object.entries(people)){
  const activate=inspectNpcCombatPreparation(s,id,'gm').options.find(x=>x.kind==='raise-personal-blades'&&x.subject===p.blade);
  assert.ok(activate,JSON.stringify({id,options:inspectNpcCombatPreparation(s,id,'gm').options}));
  const before=s.martial[id].vital,r=act(id,activate.intent,activate.targetId);
  assert.equal(r.cultivation.personalManifestation.stage,'Mature');assert.equal(r.cultivation.personalManifestation.name,p.art);
  assert.equal(s.martial[id].vital-before,r.cultivation.vitalDelta);
 }
 const defenderBefore=s.martial.mountain.vital,guard=compose('mountain',defence);
 assert.ok(guard.combat.established);assert.equal(guard.techniqueUse.personalManifestation.remaining,994);
 assert.equal(s.martial.mountain.vital-defenderBefore,guard.techniqueUse.vitalDelta);
 const attackerBefore=s.martial.river.vital,defenderPaid=s.martial.mountain.vital,hit=compose('river',attack);
 assert.ok(hit.combat.hit,JSON.stringify(hit));assert.equal(hit.techniqueUse.personalManifestation.remaining,994);
 assert.equal(s.martial.river.vital-attackerBefore,hit.techniqueUse.vitalDelta);
 assert.equal(s.martial.mountain.vital,defenderPaid);assert.equal(s.actors.mountain.combatGuard,undefined);
 assert.ok(hit.combat.counter.absorbed>0);assert.equal(hit.combat.manifestationClash.intercepted,hit.combat.counter.absorbed);
 assert.equal(hit.combat.manifestationClash.attacking.name,people.river.art);assert.equal(hit.combat.manifestationClash.defending.name,people.mountain.art);
 assert.ok(actionWindows(hit).windows.some(x=>x.kind==='manifestation-clash'));
 ctx.diagnostic(JSON.stringify({clash:hit.combat.manifestationClash,output:hit.combat.offense,damage:hit.combat.damage,guard:guard.combat.counter,remaining:[s.martial.river.personalBlades.remaining,s.martial.mountain.personalBlades.remaining],elapsed:s.time}));
});


test('paid Arcane bodily enchantment allocation improves local formula control without increasing spell output',async()=>{
 const s=scene(1,true),a='smith';s.actors[a].attribute=100;
 s.arcane[a].middle.sustained={spell:'forge-body',location:'yard',until:s.time+30};validate(s);
 const cast={arcaneCast:{spell:'ember-net',application:'heat',opponent:'warden',tempo:'quick',investment:1}};
 const act=(state,choice)=>{
  const p=inspectCombatComposition(state,a,'gm',choice);assert.ok(p.ready,JSON.stringify(p));
  const q=request(state,a,p.intent,p.targetId,p.inputs),o=check(resolve(state,q,'gm'));
  assert.deepEqual(resolve(o.state,q,'gm').result,o.result);return o;
 };
 const plain=act(structuredClone(s),cast),results=[];
 for(const focus of ['offense','balanced','defense']){
  const paid=act(structuredClone(s),{reinforce:{spell:'forge-body',focus,output:1,seconds:12}});
  assert.ok(paid.result.combat.established);
  const o=act(paid.state,cast);
  assert.equal(o.result.combat.offense.potentialDamage,plain.result.combat.offense.potentialDamage);
  assert.equal(o.result.spellUse.manaDelta,plain.result.spellUse.manaDelta);
  assert.equal(o.state.actors[a].mana-paid.state.actors[a].mana,o.result.spellUse.manaDelta);
  assert.equal(o.result.combat.reinforcement?.prepaid,true);
  results.push(o.result.combat.reinforcedControl);
 }
 assert.ok(results[0]>results[2]&&results[2]>0,JSON.stringify(results));
});


// Disposable current-law geographical confrontation: no existing campaign
// terrain, artificial HP, or pre-established paid guard is edited.
test('GM-led primordial duel can intercept a regional release and commit actual world consequences',async ctx=>{
 const {terrainCondition,worldAnnihilated}=await import('./world-scope.mjs');
 const {actionWindows,statusWindows}=await import('./system-windows.mjs');
 const {combatView}=await import('./combat.mjs');
 const {inspectNpcCombatPreparation}=await import('./engine.mjs');
 const {localAuthorities}=await import('./combat-domains.mjs');
 let s=currentFixture('primordial-broken-world');s.world=emptyWorld('gm');s.actors.a.location='observer-refuge';
 const m=martialProductionFoundation({progressionDifficulty:'high'}),realm='trial-realm',world='trial-world',region='shattered-basin',remote='empty-ridge',loc='basin-floor';
 const entities={
  [realm]:{kind:'realm',name:'The Isolated Expanse',summary:'A separately charted realm.',links:[]},
  [world]:{kind:'world',name:'The Broken World',summary:'An uninhabited training world except for two independent visitors.',links:[]},
  [region]:{kind:'region',name:'Shattered Basin',summary:'A barren basin with its own terrain and habitat.',links:[]},
  [remote]:{kind:'region',name:'Empty Ridge',summary:'A separate uninhabited geographical leaf.',links:[]},
  [loc]:{kind:'location',name:'Basin Floor',summary:'Open ground within the basin.',links:[]},
  'ridge-floor':{kind:'location',name:'Ridge Floor',summary:'The distant ridge.',links:[]},
  aggressor:{kind:'person',name:'Varen Ashfall',summary:'A former battlefield sovereign who mastered the primordial art after years of solitary worldborne practice; seeks to break the abandoned trial world.',links:[{kind:'actor',id:'aggressor'}]},
  defender:{kind:'person',name:'Sera Dawnward',summary:'A primordial practitioner who developed her own regional interception through long practice and seeks to preserve the basin.',links:[{kind:'actor',id:'defender'}]}
 };
 const facts=Object.fromEntries(Object.entries(entities).map(([k,v])=>['fact-'+k,{entityId:k,text:v.summary,kind:'fact',discovery:'narrative'}]));
 const register=(state,requestId,inputs)=>check(resolve(state,{requestId,campaignId:state.campaignId,expectedRevision:state.revision,rulesVersion:state.rulesVersion,intent:'gm-register',inputs},'gm')).state;
 // Distinct personally learned conventional techniques share the same
 // current native law and are registered before the historical biographies.
 m.martialTechniques['ashfall-projection']={law:martialWorldLaw,name:'Ashfall Crescent',pathways:['meridian-primary-1','meridian-organ-1'],sea:true,benchmark:7200,vitalCost:16,modifier:6,applications:['projection']};
 m.martialTechniques['dawnward-palm']={law:martialWorldLaw,name:'Dawnward Returning Palm',pathways:['meridian-primary-1','meridian-organ-1'],sea:true,benchmark:7200,vitalCost:8,modifier:6,applications:['punch']};
 s=register(s,'current-martial-foundation',m);
 s=register(s,'chart-isolated-geography',{entities:Object.fromEntries(Object.entries(entities).filter(([k])=>!['aggressor','defender'].includes(k))),facts:Object.fromEntries(Object.entries(facts).filter(([k])=>!['fact-aggressor','fact-defender'].includes(k))),worldScopes:{[realm]:{kind:'realm',fact:'fact-'+realm,resistance:0},[world]:{kind:'world',parent:realm,fact:'fact-'+world,resistance:0},[region]:{kind:'region',parent:world,locations:[loc],fact:'fact-'+region,resistance:0},[remote]:{kind:'region',parent:world,locations:['ridge-floor'],fact:'fact-'+remote,resistance:0}},biospheres:{[region]:{capacity:1000,populations:{}},[remote]:{capacity:800,populations:{}}}});
 const actor=(name,x,ambition,caution)=>({controller:'world',location:loc,mana:100,attribute:100,proficiency:4,knowledge:Object.keys(facts),living:ordinaryHuman(name),combatCoordinates:{location:loc,x,y:0},agency:{personality:{ambition,diligence:85,caution,compassion:55,sociability:40},relationships:{},goals:[],memory:[],consents:[],shareable:[],carePolicy:'open',combatTactics:true}});
 const people=['aggressor','defender'];
 const corridor=(actorId,from,to)=>({location:loc,progress:0,context:{actorId,description:'Cross the charted open basin floor',dc:1,cost:1,seconds:2,uses:1,requiresKnowledge:['fact-'+region],successFacts:[]},combat:{kind:'reposition',from:{x:from,y:0},to:{x:to,y:0},requires:['movement'],repeatable:true}});
 const routes={'dawnward-approach':corridor('defender',6,1),'ashfall-retreat':corridor('aggressor',0,-8),'ashfall-return':corridor('aggressor',-8,0)};
 s=register(s,'historical-primordial-practitioners',{targets:routes,actors:{aggressor:actor('Varen Ashfall',0,90,20),defender:actor('Sera Dawnward',6,55,80)},entities:{aggressor:entities.aggressor,defender:entities.defender},facts:{'fact-aggressor':facts['fact-aggressor'],'fact-defender':facts['fact-defender']},lifecycles:Object.fromEntries(people.map(a=>[a,{ageSeconds:800*31536000}])),martialEnroll:Object.fromEntries(people.map(a=>[a,{law:martialWorldLaw,talent:{group:'body',disciplines:['martial'],profile:'B'},focus:'vital-regulation'}])),historicalAttainment:Object.fromEntries(people.map(a=>[a,{fact:'fact-'+a,native:{martial:{realm:24,adaptedRealm:realm,vital:1000,learnedTechniques:['mc-vital-mantle',a==='aggressor'?'ashfall-projection':'dawnward-palm']}}}]))});
 const start=s.time,initial=structuredClone(s);
 const choice=(scope,mode,application='primordial')=>({martialTerrain:{scope,application,mode}});
 const act=(state,a,composition,requireSuccess=true)=>{
  const p=inspectCombatComposition(state,a,'gm',composition);assert.equal(p.ready,true,JSON.stringify({composition,plan:p}));
  const q=request(state,a,p.intent,p.targetId,p.inputs),before=state.martial[a].vital,o=check(resolve(state,q,'gm'));
  if(requireSuccess)assert.equal(o.result.success,true,JSON.stringify(o.result));assert.ok(o.state.time>state.time);
  assert.equal(before-o.state.martial[a].vital,0-(o.result.techniqueUse?.vitalDelta??0));
  assert.deepEqual(resolve(o.state,q,'gm').result,o.result);
  return {state:o.state,result:o.result,plan:p};
 };
 assert.equal(inspectCombatComposition(s,'aggressor','gm',choice(world,'intercept')).ready,false);
 assert.equal(inspectCombatComposition(s,'aggressor','gm',choice(world,'release','worldborne')).ready,false);
 assert.equal(inspectCombatComposition(s,'aggressor','gm',choice(region,'annihilate')).ready,false);
 // A separately selected regional magical interception is not a personal
 // guard, nor can it intercept a kinetic release by changing its channel.
 const magical={martialTerrain:{...choice(region,'intercept').martialTerrain,against:'magical'}};
 assert.throws(()=>inspectCombatComposition(s,'defender','gm',{martialTerrain:{...magical.martialTerrain,against:'spiritual'}}),/unauthorized/);
 assert.throws(()=>inspectCombatComposition(s,'defender','gm',{martialTerrain:{...choice(region,'release').martialTerrain,against:'magical'}}),/unauthorized/);
 const magicalWard=act(s,'defender',magical);assert.equal(magicalWard.result.combat.counter.against,'magical');
 const {activeCombatGuard,interceptRegionalGuard,counterAbsorption}=await import('./combat-defense.mjs');
 assert.equal(activeCombatGuard(magicalWard.state,'defender'),null);
 const guardedRegion=activeCombatGuard(magicalWard.state,'defender',0,region);assert.ok(guardedRegion);
 const wrong=structuredClone(magicalWard.state),wrongBefore=structuredClone(wrong);
 assert.equal(interceptRegionalGuard(wrong,'aggressor',region,1000,'kinetic').output,1000);assert.deepEqual(wrong,wrongBefore);
 const foreign=structuredClone(magicalWard.state);assert.equal(interceptRegionalGuard(foreign,'aggressor',remote,1000,'magical').output,1000);assert.deepEqual(foreign,magicalWard.state);
 const correct=structuredClone(magicalWard.state),pressure=guardedRegion.counter.capacity,expected=counterAbsorption(guardedRegion.counter,pressure,'magical');
 assert.ok(expected>0&&expected<pressure);
 const contact=interceptRegionalGuard(correct,'aggressor',region,pressure,'magical');assert.equal(contact.output,pressure-expected);assert.equal(contact.defences[0].absorbed,expected);assert.equal(correct.actors.defender.combatGuard,undefined);
 assert.equal(interceptRegionalGuard(correct,'aggressor',region,pressure,'magical').output,pressure);
 assert.equal(correct.martial.defender.vital,magicalWard.state.martial.defender.vital);
 const ward=act(s,'defender',choice(region,'intercept'));
 assert.equal(ward.result.combat.kind,'guard');assert.equal(ward.result.combat.established,true);
 const protectedRelease=act(ward.state,'aggressor',choice(region,'release'));
 const nakedRelease=act(initial,'aggressor',choice(region,'release'));
 const worldborne=act(initial,'aggressor',choice(region,'release','worldborne'));
 assert.equal(worldborne.result.techniqueUse.terrainEffect.scope,region);assert.ok(worldborne.result.techniqueUse.terrainEffect.changes.length);
 const guarded=protectedRelease.result.techniqueUse.terrainEffect,unguarded=nakedRelease.result.techniqueUse.terrainEffect;
 assert.ok(guarded.defences.some(x=>x.owner==='defender'&&x.absorbed>0));
 assert.ok(terrainCondition(protectedRelease.state,region)>terrainCondition(nakedRelease.state,region));
 assert.ok(nakedRelease.state.biospheres[region].capacity<initial.biospheres[region].capacity);
 assert.equal(terrainCondition(protectedRelease.state,remote),100);
 assert.equal(protectedRelease.state.actors.defender.combatGuard,undefined);
 // A charted ruined battlefield is still a valid target. The actual
 // scoped interception remains separately paid and cannot repair the land.
 const ruin=structuredClone(initial);ruin.worldScopes[region].terrainIntegrity=0;validate(ruin);
 const ruinedWard=act(ruin,'defender',choice(region,'intercept')),ruinAttack=act(ruin,'aggressor',choice(region,'release')),ruinProtected=act(ruinedWard.state,'aggressor',choice(region,'release'));
 const ruins=ruinAttack.result.techniqueUse.terrainEffect,screened=ruinProtected.result.techniqueUse.terrainEffect;
 assert.deepEqual(ruins.changes,[{region,before:0,after:0,change:0}]);assert.ok(ruins.contacts[0].damage>0);
 assert.ok(screened.defences.some(x=>x.owner==='defender'&&x.absorbed>0));assert.equal(ruinProtected.state.actors.defender.combatGuard,undefined);
 assert.ok((screened.contacts[0]?.damage??0)<ruins.contacts[0].damage);
 assert.deepEqual(ruinAttack.state.biospheres,ruin.biospheres);assert.deepEqual(ruinProtected.state.biospheres,ruin.biospheres);
 assert.equal(terrainCondition(ruinProtected.state,region),0);assert.equal(terrainCondition(ruinProtected.state,remote),100);
 assert.equal(worldAnnihilated(ruinAttack.state,world),false);validate(ruinAttack.state);validate(ruinProtected.state);
 // GM-led tactical continuation on the same historically authored
 // current-law characters: pressure at range, interception, closure,
 // evasive preparation, a named bodily contact and deliberate withdrawal.
 let local=structuredClone(initial);const tactical=[];
 const turn=(a,name,composition,requireSuccess=true)=>{
  const out=act(local,a,composition,requireSuccess);local=out.state;
  const r=out.result,k=r.combat,terrain=r.techniqueUse?.terrainEffect;
  tactical.push({actor:a,name,time:local.time-start,seconds:r.elapsed,kind:k?.kind??terrain?.kind,success:r.success,hit:k?.hit,damage:k?.damage,absorbed:k?.counter?.absorbed,reinforcement:k?.reinforcement,scopeInterceptions:terrain?.defences,expenditure:out.plan.expenditure,positions:people.map(a=>local.actors[a].combatCoordinates.x),hp:people.map(a=>local.actors[a].living.health.hp),stamina:people.map(a=>local.actors[a].living.health.stamina),vital:people.map(a=>local.martial[a].vital)});
  return out;
 };
 const mantle=turn('aggressor','Circulating Vital Mantle',{reinforce:{technique:'mc-vital-mantle',focus:'offense',output:1,seconds:24}});
 const paidWindow=actionWindows(mantle.result).windows.find(x=>x.kind==='sustained-reinforcement');
 assert.equal(paidWindow.rows.find(x=>x.label==='Vital Force spent').value,mantle.result.combat.reinforcement.vitalCost);
 const liveWindow=statusWindows({time:local.time,...combatView(local,'aggressor')}).windows.find(x=>x.kind==='sustained-reinforcement');
 assert.equal(liveWindow.rows.find(x=>x.label==='Remaining').value,24);assert.ok(!liveWindow.rows.some(x=>x.label.endsWith('spent')));
 // A fully attained rank does not guarantee funding for an apex local
 // guard. Choose the established external-force interception instead of
 // refilling the actor or waiving the expensive application.
 const costly=inspectCombatComposition(local,'defender','gm',{martialCounter:{technique:'mc-primordial',against:'kinetic'}});
 assert.equal(costly.ready,false);assert.equal(costly.reason,'vital-force');
 turn('defender','External Art interception',{martialCounter:{technique:'mc-external',against:'kinetic'}});
 turn('aggressor','Ashfall Crescent',{martialStrike:{technique:'ashfall-projection',application:'projection',opponent:'defender',tempo:'quick',investment:1}},false);
 turn('defender','Close along the basin floor',{movement:{template:'dawnward-approach',to:{x:1,y:0}}});
 assert.equal(local.actors.defender.combatCoordinates.x,1);
 turn('aggressor','Evasive stance',{stance:'evade'});
 turn('defender','Dawnward Returning Palm',{martialStrike:{technique:'dawnward-palm',application:'punch',opponent:'aggressor',tempo:'quick',investment:1}},false);
 turn('aggressor','Withdraw along the open basin',{movement:{template:'ashfall-retreat',to:{x:-8,y:0}}});
 assert.equal(local.actors.aggressor.combatCoordinates.x,-8);
 turn('defender','Regional Primordial interception',choice(region,'intercept'));
 const last=turn('aggressor','Primordial basin release',choice(region,'release'));
 assert.ok(last.result.techniqueUse.terrainEffect.defences.some(x=>x.owner==='defender'));
 assert.equal(terrainCondition(local,region),100);
 assert.equal(terrainCondition(local,remote),100);
 const protectedWindow=actionWindows(last.result).windows.find(x=>x.kind==='terrain-consequence');
 assert.equal(protectedWindow.rows.find(x=>x.label==='Terrain change').value,'No recorded change');
 ctx.diagnostic(JSON.stringify({encounter:'Current-law named tactical primordial confrontation',elapsed:local.time-start,tactical}));
 // Resume the same confrontation after deliberately withdrawing to
 // circulate. Native actions, rather than a reserve reset, fund the
 // more expensive attained personal Sovereignty arts.
 const continuationStart=local.time,renewal=[],clashes=[];
 const prepareNative=(a,kind)=>{
  const p=inspectNpcCombatPreparation(local,a,'gm').options.find(x=>x.system==='martial'&&x.kind===kind);
  assert.ok(p,JSON.stringify({a,kind,vital:local.martial[a].vital}));
  const q=request(local,a,p.intent,p.targetId,p.inputs),before=local.martial[a].vital,o=check(resolve(local,q,'gm'));
  assert.equal(o.result.success,true,JSON.stringify(o.result));assert.equal(o.state.martial[a].vital-before,o.result.cultivation.vitalDelta);
  assert.deepEqual(resolve(o.state,q,'gm').result,o.result);local=o.state;
  return o.result;
 };
 for(const a of people){
  const before=local.martial[a].vital,at=local.time;let sessions=0;
  while(local.martial[a].vital<4200&&sessions<80){prepareNative(a,'circulate');sessions++;}
  assert.ok(local.martial[a].vital>=4200);
  renewal.push({actor:a,sessions,seconds:local.time-at,before,after:local.martial[a].vital});
 }
 turn('aggressor','Return along charted basin',{movement:{template:'ashfall-return',to:{x:0,y:0}}});
 const firstDomain=prepareNative('aggressor','raise-domain');
 assert.equal(firstDomain.cultivation.domain.location,loc);assert.equal(firstDomain.cultivation.vitalDelta,-30);
 assert.equal(localAuthorities(local,'aggressor',loc,2,'kinetic')[0].form,'martial-domain');
 assert.ok(!localAuthorities(local,'aggressor',loc,2,'magical').some(x=>x.system==='martial'));
 assert.equal(localAuthorities(local,'aggressor',loc,121,'kinetic').length,0);
 assert.equal(actionWindows(firstDomain).windows.find(x=>x.kind==='martial-domain').rows.find(x=>x.label==='Vital Force spent').value,30);
 const strike=(a,b)=>({martialStrike:{technique:'mc-sovereignty',application:'sovereignty',opponent:b,tempo:'quick',investment:1}});
 const recordClash=(a,r)=>{
  const x=r.result.combat;clashes.push({actor:a,time:local.time-start,hit:x.hit,damage:x.damage,output:x.impact?.output,absorbed:x.impact?.nativeAbsorbed,domain:x.domainContest,vital:-r.result.techniqueUse.vitalDelta,health:people.map(k=>local.actors[k].living.health.hp)});
 };
 // Compare two independent continuations from the same funded state.
 // Do not require a struck or incapacitated practitioner to retaliate.
 const beforeClash=structuredClone(local);
 const first=turn('aggressor','Sovereignty Art against unraised domain',strike('aggressor','defender'),false);
 assert.equal(first.result.combat.domainContest.outcome,'dominant');recordClash('aggressor',first);
 local=beforeClash;
 const secondDomain=prepareNative('defender','raise-domain');
 assert.equal(secondDomain.cultivation.vitalDelta,-30);
 const opposed=structuredClone(local);
 const second=turn('aggressor','Sovereignty Art amid opposed domains',strike('aggressor','defender'),false);
 assert.equal(second.result.combat.domainContest.outcome,'contested');recordClash('aggressor',second);
 assert.equal(actionWindows(second.result).windows.find(x=>x.kind==='domain-contest').rows.find(x=>x.label==='Outcome').value,'contested');
 assert.ok(clashes.some(x=>x.damage>0),JSON.stringify(clashes));
 assert.equal(terrainCondition(local,region),100,'local strikes do not silently damage regional terrain');
 // A third independent continuation uses a matching, fully funded
 // Sovereignty interception, not merely the presence of a domain.
 local=opposed;
 const defended=turn('defender','Sovereignty Art interception',{martialCounter:{technique:'mc-sovereignty',against:'kinetic'}});
 assert.ok(defended.result.combat.counter.capacity>0);assert.ok(defended.result.techniqueUse.vitalDelta<0);
 const interceptedRelease=turn('aggressor','Sovereignty release against paid interception',strike('aggressor','defender'),false);
 if(interceptedRelease.result.combat.hit){assert.ok(interceptedRelease.result.combat.counter.absorbed>0);assert.ok(local.actors.defender.living.health.hp>0);}
 assert.equal(local.actors.defender.combatGuard,undefined);recordClash('aggressor',interceptedRelease);
 assert.equal(terrainCondition(local,region),100);
 ctx.diagnostic(JSON.stringify({encounter:'Paid Sovereignty comparison (independent branches)',elapsed:local.time-continuationStart,totalElapsed:local.time-start,renewal,domains:[firstDomain.cultivation.domain,secondDomain.cultivation.domain],clashes,worldborne:worldborne.result.techniqueUse.terrainEffect,final:people.map(a=>({actor:a,vital:local.martial[a].vital,hp:local.actors[a].living.health.hp,maxHp:local.actors[a].living.health.maxHp}))}));
 // World destruction is a separate deliberate application, not a side
 // effect of a local release. Both leaves must meet the actual threshold.
 const annihilated=act(initial,'aggressor',choice(world,'annihilate'));
 const effect=annihilated.result.techniqueUse.terrainEffect;
 assert.equal(effect.annihilated,true);assert.equal(worldAnnihilated(annihilated.state,world),true);
 for(const k of [region,remote]){assert.equal(terrainCondition(annihilated.state,k),0);assert.equal(annihilated.state.biospheres[k].capacity,0);}
 const worldWindow=actionWindows(annihilated.result).windows.find(x=>x.kind==='terrain-consequence');
 assert.equal(worldWindow.rows.find(x=>x.label==='World destroyed').value,'Yes');assert.equal(worldWindow.meters.length,2);assert.ok(worldWindow.meters.every(x=>x.current===0));
 ctx.diagnostic(JSON.stringify({encounter:'Primordial geographical confrontation',elapsed:protectedRelease.state.time-start,ward:{capacity:ward.result.combat.counter.capacity,cost:-ward.result.techniqueUse.vitalDelta,expenditure:ward.plan.expenditure},protected:{terrain:terrainCondition(protectedRelease.state,region),habitat:protectedRelease.state.biospheres[region].capacity,effect:guarded,cost:-protectedRelease.result.techniqueUse.vitalDelta},unprotected:{terrain:terrainCondition(nakedRelease.state,region),habitat:nakedRelease.state.biospheres[region].capacity,effect:unguarded},world:{annihilated:effect.annihilated,changes:effect.changes,habitat:effect.habitat,cost:-annihilated.result.techniqueUse.vitalDelta,expenditure:annihilated.plan.expenditure}}));
});

test('GM limits actually prepared contact output across distinct native disciplines without a discount or hidden injury guarantee',async ctx=>{
 const {actionWindows}=await import('./system-windows.mjs');
 const s=scene(1,true),cases=[
  ['smith','warden',{arcaneCast:{spell:'ember-net',application:'heat',opponent:'warden',tempo:'quick',investment:1}}],
  ['warden','smith',{martialStrike:{technique:'river-fist',application:'punch',opponent:'smith',tempo:'quick',investment:1}}]
 ];
 const measured=[];
 for(const [a,b,cast] of cases){
  const normal=inspectCombatComposition(s,a,'gm',cast);assert.ok(normal.ready,JSON.stringify(normal));assert.ok(normal.preparedDelivery.output>1);
  const key=Object.keys(cast)[0],cap=1,choice={[key]:{...cast[key],outputCap:cap}},before=structuredClone(s);
  const preview=inspectCombatComposition(s,a,'gm',choice);
  assert.ok(preview.ready,JSON.stringify(preview));assert.deepEqual(preview.controlledOutput,{cap,prepared:normal.preparedDelivery.output,output:cap});
  assert.equal(preview.preparedDelivery.output,cap);assert.deepEqual(preview.expenditure,normal.expenditure);
  assert.equal(preview.seconds,normal.seconds);assert.deepEqual(s,before);
  const execute=p=>{const q=request(s,a,p.intent,p.targetId,p.inputs),out=check(resolve(s,q,'gm'));assert.deepEqual(resolve(out.state,q,'gm').result,out.result);return out;};
  const full=execute(normal),limited=execute(preview);
  assert.deepEqual(limited.result.combat.controlledOutput,preview.controlledOutput);
  assert.ok(limited.result.combat.damage<=cap);
  assert.equal(limited.result.manaDelta,full.result.manaDelta);
  assert.equal(limited.result.techniqueUse?.vitalDelta,full.result.techniqueUse?.vitalDelta);
  assert.equal(limited.result.elapsed,full.result.elapsed);
  assert.ok(actionWindows(limited.result).windows.some(w=>w.kind==='controlled-native-output'));
  assert.throws(()=>inspectCombatComposition(s,a,'gm',{[key]:{...cast[key],outputCap:0}}),/unauthorized/);
  assert.throws(()=>inspectCombatComposition(s,a,'gm',{[key]:{...cast[key],outputCap:1.5}}),/unauthorized/);
  measured.push({system:normal.preparedDelivery.system,prepared:normal.preparedDelivery.output,released:cap,damage:limited.result.combat.damage,paid:preview.expenditure});
 }
 ctx.diagnostic(JSON.stringify({comparison:'Fully paid controlled native contacts',measured}));
});

test('GM-controlled native area releases conserve total output, native funding and target-specific harm',async ctx=>{
 const {actionWindows}=await import('./system-windows.mjs');
 const s=scene(1,true),attacker='smith',first='warden',second='observer';
 const witness=structuredClone(s.actors.warden);witness.living=ordinaryHuman('Ari, consenting sparring partner');witness.combatCoordinates={location:'yard',x:2,y:0};witness.agency.memory=[];witness.knowledge=[];
 s.actors[second]=witness;
 s.world.entities[second]={kind:'person',name:'Ari',summary:'Known sparring partner',links:[{kind:'actor',id:second}],revision:0};
 s.world.facts['fact-'+second]={entityId:second,kind:'fact',text:'Known sparring partner',discovery:'narrative',revision:0};
 s.actors[attacker].knowledge.push('fact-'+second);validate(s);
 const choice={arcaneCast:{spell:'ember-net',application:'heat',opponents:[first,second],tempo:'committed',investment:1}};
 const full=inspectCombatComposition(s,attacker,'gm',choice);
 const limited=inspectCombatComposition(s,attacker,'gm',{arcaneCast:{...choice.arcaneCast,outputCap:5}});
 assert.ok(full.ready,JSON.stringify(full));assert.ok(limited.ready,JSON.stringify(limited));
 assert.deepEqual(limited.controlledOutput,{cap:5,prepared:full.preparedArea.output,output:5});
 assert.equal(limited.preparedArea.output,5);
 assert.equal(limited.preparedArea.contacts.reduce((sum,x)=>sum+x.output,0),5);
 assert.deepEqual(limited.expenditure,full.expenditure);assert.equal(limited.seconds,full.seconds);
 const act=p=>{const q=request(s,attacker,p.intent,p.targetId,p.inputs),x=check(resolve(s,q,'gm'));assert.deepEqual(resolve(x.state,q,'gm'),x);return x;};
 const ordinary=act(full),controlled=act(limited);
 assert.equal(controlled.result.manaDelta,ordinary.result.manaDelta);assert.equal(controlled.result.elapsed,ordinary.result.elapsed);
 assert.deepEqual(controlled.result.combat.controlledOutput,limited.controlledOutput);
 assert.ok(controlled.result.combat.impacts.reduce((sum,x)=>sum+x.damage,0)<=5);
 assert.ok(actionWindows(controlled.result).windows.some(x=>x.kind==='controlled-native-output'));
 const bad={arcaneCast:{...choice.arcaneCast,outputCap:1}};
 assert.throws(()=>inspectCombatComposition(s,attacker,'gm',bad),/unauthorized/);
 // A registered target keeps its original footprint when a participant
 // leaves. The survivor cannot receive their absent partner's allocation.
 const registered=controlled.state.targets[limited.targetId];assert.equal(registered.combat.outputCap,5);
 // A separately registered ordinary drill preserves the same footprint.
 // Composed action identifiers must instead be executed with their inputs.
 const open=structuredClone(s);open.targets['registered-area-drill']={...structuredClone(registered),progress:0};open.actors[second].location='hill';delete open.actors[second].combatCoordinates;
 const preview=inspectCombatComposition(open,attacker,'gm',{arcaneCast:{...choice.arcaneCast,outputCap:5}});
 assert.equal(preview.ready,false,'a new draft cannot target an undisclosed absent participant');
 // Existing registered application still uses the ordinary shared planner.
 validate(open);
 const registeredRequest=request(open,attacker,'attempt','registered-area-drill');
 const later=check(resolve(open,registeredRequest,'gm'));
 assert.equal(later.result.combat.impacts.length,1);assert.ok(later.result.combat.impacts[0].damage<=3);
 assert.equal(later.result.manaDelta,controlled.result.manaDelta);
 ctx.diagnostic('Controlled Arcane footprint '+JSON.stringify({output:controlled.result.combat.controlledOutput,damage:controlled.result.combat.impacts.map(x=>x.damage),absent:later.result.combat.impacts[0].damage,mana:controlled.result.manaDelta}));
});

test('GM can deliberately replace paid reinforcement allocation without refund, stacking or waived native requirements',async ctx=>{
 const {combatView,manifestationResistance}=await import('./combat.mjs');
 const {actionWindows}=await import('./system-windows.mjs');
 const base=scene(1,true);
 base.arcane.smith.middle.sustained={spell:'forge-body',location:'yard',until:base.time+30};validate(base);
 const cases=[['smith',{spell:'forge-body'},'magical'],['warden',{technique:'reed-step'},'kinetic']];
 const results=[];
 for(const [actor,source,channel] of cases){
  const act=(s,choice)=>{
   const p=inspectCombatComposition(s,actor,'gm',choice);assert.ok(p.ready,JSON.stringify(p));
   const q=request(s,actor,p.intent,p.targetId,p.inputs),o=check(resolve(s,q,'gm'));assert.equal(o.result.success,true);assert.deepEqual(resolve(o.state,q,'gm'),o);return o;
  };
  const first=act(base,{reinforce:{...source,focus:'defense',output:1,seconds:12}});
  const original=first.result.combat.reinforcement;
  assert.equal(inspectCombatComposition(first.state,actor,'gm',{reinforce:{...source,focus:'offense',output:1,seconds:12}}).ready,false);
  const revised=act(first.state,{reinforce:{...source,focus:'offense',output:1,seconds:12,replace:true}});
  const second=revised.result.combat.reinforcement,prior=revised.result.combat.replaced;
  assert.equal(prior.system,original.system);assert.equal(prior.until,first.result.combat.until);
  assert.equal(second.allocation.focus,'offense');assert.ok(second.addedReflexes>original.addedReflexes);
  assert.equal(combatView(revised.state,actor).combatReinforcement.allocation.focus,'offense');
  assert.equal(manifestationResistance(revised.state,actor,channel).reinforcement.allocation.focus,'offense');
  assert.equal(revised.state.actors[actor].combatReinforcement.receipt,'scene-'+first.state.revision);
  assert.ok(actionWindows(revised.result).windows.some(w=>w.kind==='sustained-reinforcement'));
  if(actor==='smith'){
   assert.equal(base.actors[actor].mana-revised.state.actors[actor].mana,original.manaCost+second.manaCost);
   const empty=structuredClone(first.state);empty.actors[actor].mana=0;
   const blocked=inspectCombatComposition(empty,actor,'gm',{reinforce:{...source,focus:'offense',output:1,seconds:12,replace:true}});assert.equal(blocked.ready,false);
   assert.deepEqual(empty.actors[actor].combatReinforcement,first.state.actors[actor].combatReinforcement);
  }else{
   assert.equal(base.martial[actor].vital-revised.state.martial[actor].vital,original.vitalCost+second.vitalCost);
  }
  results.push({system:second.system,old:original.allocation.focus,current:second.allocation.focus,cost:second.manaCost??second.vitalCost,expires:revised.result.combat.until});
 }
 ctx.diagnostic('Paid reinforcement changes '+JSON.stringify(results));
});

test('GM discovers and executes independent NPC practical native applications with their own proof, knowledge and resources',async()=>{
 const {inspectNativeApplications,inspectSpellApplications}=await import('./engine.mjs');
 let s=scene(1,false,10,11,true);
 const task=(actorId,description,requiresKnowledge,native)=>({location:'yard',progress:0,context:{actorId,description,dc:1,cost:0,seconds:2,uses:1,requiresKnowledge,successFacts:[]},...native});
 const targets={
  'forge-practical':task('smith','Heat a damaged fitting',['fact-smith'],{arcaneUse:{spell:'forge-1',application:'heat'}}),
  'warden-practical':task('warden','Drive a stubborn wedge',['fact-warden'],{martialUse:{law:martialWorldLaw,technique:'river-fist',application:'punch'}}),
  'unseen-practical':task('smith','Heat an undisclosed fitting',['fact-warden'],{arcaneUse:{spell:'forge-1',application:'heat'}})
 };
 s=check(resolve(s,{requestId:'practical-work',campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,intent:'gm-register',inputs:{targets}},'gm')).state;
 s.actors.smith.knowledge=s.actors.smith.knowledge.filter(k=>k!=='fact-warden');validate(s);
 const before=structuredClone(s),arcane=inspectNativeApplications(s,'smith','gm'),martial=inspectNativeApplications(s,'warden','gm');
 assert.deepEqual(s,before,'inspection must not act or spend');
 assert.throws(()=>inspectNativeApplications(s,'smith','player'),/unauthorized/);
 assert.throws(()=>inspectSpellApplications(s,'smith','player'),/unauthorized/);
 assert.ok(!arcane.options.some(x=>['unseen-practical','warden-practical'].includes(x.targetId)));
 assert.ok(!martial.options.some(x=>x.targetId==='forge-practical'));
 const spell=arcane.options.find(x=>x.targetId==='forge-practical'&&x.inputs.spellApplication==='ember-net');
 const technique=martial.options.find(x=>x.targetId==='warden-practical'&&x.inputs.techniqueApplication==='river-fist');
 assert.ok(spell,JSON.stringify(arcane));assert.ok(technique,JSON.stringify(martial));
 const {createGameplayHost}=await import('./gameplay-host.mjs'),{dispatchGateway}=await import('./gateway.mjs');
 const {mkdtempSync,writeFileSync,readFileSync,rmSync}=await import('node:fs'),{join}=await import('node:path'),{tmpdir}=await import('node:os');
 const root=mkdtempSync(join(tmpdir(),'elyndra-repertoire-')),campaignId=s.campaignId,path=join(root,campaignId+'.json');
 const playerToken='local-player-test-credential-00001',gmToken='local-gm-test-credential-00000001';
 const host=createGameplayHost({root,playerToken,gmToken,campaignId,actorId:'a'});
 try{
  const original=JSON.stringify(s);writeFileSync(path,original);
  await new Promise((ok,fail)=>{host.once('error',fail);host.listen(0,'127.0.0.1',ok);});
  const command={campaignId,intent:'gameplay-native-applications',actorId:'smith'};
  const preview=token=>fetch('http://127.0.0.1:'+host.address().port+'/command',{method:'POST',headers:{Authorization:'Bearer '+token,'Content-Type':'application/json'},body:JSON.stringify(command)});
  const reply=await preview(gmToken);assert.equal(reply.status,200);
  const options=await reply.json();assert.deepEqual(options,JSON.parse(JSON.stringify(arcane)));
  assert.deepEqual(options,JSON.parse(JSON.stringify(await dispatchGateway(root,'gm',command))));
  assert.equal((await preview(playerToken)).status,403);assert.equal(readFileSync(path,'utf8'),original);
 }finally{host.close();rmSync(root,{recursive:true,force:true});}
 assert.ok(inspectSpellApplications(s,'smith','gm').options.some(x=>x.targetId===spell.targetId&&x.inputs.spellApplication==='ember-net'));
 const blocked=structuredClone(s);blocked.actors.smith.mana=0;
 assert.ok(!inspectNativeApplications(blocked,'smith','gm').options.some(x=>x.targetId===spell.targetId&&x.inputs.spellApplication==='ember-net'));
 for(const [actor,p] of [['smith',spell],['warden',technique]]){
  const q=request(s,actor,p.intent,p.targetId,p.inputs),o=check(resolve(s,q,'gm'));
  assert.equal(o.result.success,true);assert.equal(o.result.elapsed,p.seconds);
  assert.equal(s.actors[actor].mana-o.state.actors[actor].mana,p.manaCost);
  if(actor==='smith')assert.equal(o.result.spellUse.spell,'ember-net');
  else {assert.equal(o.result.techniqueUse.technique,'river-fist');assert.equal(s.martial.warden.vital-o.state.martial.warden.vital,p.vitalCost);}
  assert.deepEqual(resolve(o.state,q,'gm'),o);
  assert.ok(!inspectNativeApplications(o.state,actor,'gm').options.some(x=>x.targetId===p.targetId));
  s=o.state;
 }
});


// Phase IV: one contiguous disposable story rather than a second simulator.
// The GM selects what independent characters attempt; the witness's sample
// decisions are explicit commands. Current rules are required at the gateway.
test('Stonebridge: GM-led bargaining, native intervention, local confrontation and a consequential crossing',async ctx=>{
 const {runGmBatch,reconcileGmBatch,compactScene}=await import('./gm-turn.mjs');
 const {currentRulesReason,inspectNativeApplications}=await import('./engine.mjs');
 const {decode}=await import('./cloud-adapter.mjs');
 let s=scene(1,false,10,11,true);assert.equal(currentRulesReason(s),null);
 const fact='fact-crossing',privateFact='fact-private-fitting',record='fact-bridge-record';
 const entity=(kind,name,summary)=>({kind,name,summary,links:[]});
 const f=(entityId,text,discovery)=>({entityId,text,kind:'fact',discovery});
 const task=(actorId,description,requiresKnowledge,successFacts,extra={})=>({location:'yard',progress:0,context:{actorId,description,dc:1,cost:0,seconds:2,uses:1,requiresKnowledge,successFacts},...extra});
 const inputs={entities:{'bridge-guild':entity('guild','Bridgewrights','An independent guild pays for completed fittings.'),'bridge-vault':entity('site','Underbridge vault','The vault holds the crossing records.'),'bridge-cache':entity('relic-cache','Bridge record cache','One recoverable engraved seal.')},facts:{[fact]:f('bridge-vault','The crossing opens after the seized fitting is heated and freed.','narrative'),[privateFact]:f('bridge-vault','The hidden maker mark identifies a separate commission.','resolved'),[record]:f('bridge-vault','The vault contains the original crossing seal.','resolved'),'fact-guild-capital':f('bridge-guild','The guild has saved funds for the repair.','narrative')},accounts:['bridge-guild'],accountEndowments:{'bridge-guild':{fact:'fact-guild-capital',coins:20}},items:{seal:{kind:'relic',name:'Engraved crossing seal'}},stocks:{a:{},'bridge-cache':{seal:1}},targets:{
  'speak-smith':{location:'yard',progress:0,social:{kind:'greet',npc:'smith',seconds:5}},
  'speak-warden':{location:'yard',progress:0,social:{kind:'greet',npc:'warden',seconds:5}},
  'free-fitting':task('smith','Heat the seized bridge fitting',['fact-smith'],[privateFact],{arcaneUse:{spell:'forge-1',application:'heat'}}),
  'wedge-fitting':{...task('warden','Drive the freed wedge into its socket',['fact-warden'],[],{martialUse:{law:martialWorldLaw,technique:'river-fist',application:'punch'}}),opportunity:{intent:'attempt',motive:'duty',priority:50,knowledge:'fact-warden',opensAt:0,closesAt:86400,uses:1}},
  'repair-pay':{location:'yard',progress:0,profession:{kind:'work',profession:'smithing',minimumCP:30,cost:1,seconds:5,dc:1,cp:2,uses:1,requiresSkills:['fittings'],requiresQualifications:['master'],requiresKnowledge:['fact-smith'],wage:6,fee:0,employer:'bridge-guild',reputation:1}},
  'cross-vault':{location:'yard',progress:0,travel:{to:'bridge-vault',seconds:5,cost:1,requires:['walk'],knowledge:fact,requiresCompletion:'wedge-fitting'}},
  'read-vault':{...task('a','Read the crossing inscription',[fact],[record]),location:'bridge-vault'},
  'recover-seal':{location:'bridge-vault',progress:0,goods:{kind:'gather',cost:1,seconds:5,dc:0,uses:1,item:'seal',quantity:1,vendor:'bridge-cache',price:0,requiresKnowledge:[record]}},
  'leave-vault':{location:'bridge-vault',progress:0,travel:{to:'yard',seconds:5,cost:1,requires:['walk']}}
 }};
 inputs.targets['wedge-fitting'].context.reward={payer:'bridge-guild',coins:2};
 const trace=[];
 function act(who,intent,targetId,inputs,principal=who==='a'?'player':'gm',suffix=false){
  const before=s,q={...request(s,who,intent,targetId,inputs),requestId:'stonebridge-'+s.revision};
  const step={principal,action:q,...(who==='a'&&!intent.startsWith('gm-')?{options:{worldTurns:0}}:{})};
  const later={principal:'player',action:{...request(s,'a','wait','wait-60'),requestId:'unselected-'+s.revision},options:{worldTurns:0}};
  const batch={campaignId:s.campaignId,actorId:'a',expectedRevision:s.revision,steps:suffix?[step,later]:[step]};
  const out=runGmBatch(s,batch);assert.equal(out.result.status,'committed',JSON.stringify({intent,targetId,result:out.result}));s=out.state;validate(s);
  const receipt=s.history[q.requestId].result;assert.ok(receipt);assert.equal(reconcileGmBatch(s,batch,'gm').committed,1);assert.equal(runGmBatch(s,batch).state,s);
  if(suffix){assert.equal(out.result.stop,'interruption');assert.equal(s.history[later.action.requestId],undefined);}
  trace.push({actor:who,intent,target:targetId,elapsed:s.time-before.time,success:receipt.success,social:receipt.social?.outcome,mana:receipt.manaDelta,technique:receipt.techniqueUse,spell:receipt.spellUse,combat:receipt.combat,occupation:receipt.occupation,movement:receipt.movement,revision:s.revision});
  return receipt;
 }
 // Trusted authoring sets the local circumstances, not an outcome.
 function author(intent,inputs){const q={requestId:'stonebridge-author-'+s.revision,campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,intent,inputs};const batch={campaignId:s.campaignId,actorId:'a',expectedRevision:s.revision,steps:[{principal:'gm',action:q}]};const o=runGmBatch(s,batch);assert.equal(o.result.status,'committed',JSON.stringify(o.result));s=o.state;validate(s);}
 author('gm-register',inputs);author('gm-reveal',{actorId:'a',facts:[fact]});
 const opening=compactScene(s,'a',{allFacts:true});assert.ok(!opening.options.some(x=>x.targetId==='cross-vault'));assert.ok(!opening.facts.some(x=>x.id===privateFact));
 // Maera is preserving her repair money. Joren is independently willing to
 // help a witness. Neither decision is fabricated into a completed transfer.
 const refusal=act('a','interact','speak-smith',{purpose:'request-loan',utterance:'Could you spare four coins for the crossing?',amount:4,days:1,npcDecision:false},'gm',true);
 assert.equal(refusal.social.outcome,'declined');assert.equal(s.economy.balances.smith,12);assert.equal(s.economy.balances.a,0);
 const agreement=act('a','interact','speak-warden',{purpose:'request-loan',utterance:'Four coins until tomorrow, if you can spare them.',amount:4,days:1,npcDecision:true},'gm');
 assert.equal(agreement.social.outcome,'accepted');assert.equal(s.economy.balances.a,4);assert.equal(s.economy.balances.warden,6);
 // Maera responds to the stuck fitting with a learned spell, not a new
 // invented capability. Joren acts after the actual result is available.
 const native=(who,target,field,value)=>{const p=inspectNativeApplications(s,who,'gm').options.find(x=>x.targetId===target&&x.inputs[field]===value);assert.ok(p,JSON.stringify(inspectNativeApplications(s,who,'gm')));const result=act(who,p.intent,p.targetId,p.inputs);assert.equal(result.success,true);return result;};
 const heat=native('smith','free-fitting','spellApplication','ember-net');assert.equal(heat.spellUse.spell,'ember-net');assert.ok(heat.spellUse.manaDelta<0);assert.ok(s.actors.smith.knowledge.includes(privateFact));assert.ok(!s.actors.a.knowledge.includes(privateFact));
 // A dispute over the work's ownership prompts a deliberately restrained
 // demonstration. This is not evidence of full-output balance.
 const cast=inspectCombatComposition(s,'smith','gm',{arcaneCast:{spell:'ember-net',application:'heat',opponent:'warden',tempo:'quick',investment:1,outputCap:1}});assert.ok(cast.ready,JSON.stringify(cast));
 const clash=act('smith',cast.intent,cast.targetId,cast.inputs,'gm',true);assert.equal(clash.combat.controlledOutput.output,1);assert.ok(clash.spellUse.manaDelta<0);assert.ok(s.actors.warden.living.health.hp>0);
 // The GM elects not to escalate the disagreement into a fight to the death.
 // No action is assigned to the player to force that narrative decision.
 const wedge=native('warden','wedge-fitting','techniqueApplication','river-fist');assert.equal(wedge.techniqueUse.technique,'river-fist');assert.ok(wedge.techniqueUse.vitalDelta<0);
 const work=act('smith','work','repair-pay');assert.equal(work.success,true);assert.equal(work.occupation.coinDelta,6);assert.equal(s.economy.balances.smith,18);assert.equal(s.economy.balances['bridge-guild'],12);
 assert.ok(compactScene(s,'a',{allFacts:true}).options.some(x=>x.targetId==='cross-vault'));
 assert.equal(act('a','move','cross-vault').success,true);assert.equal(s.actors.a.location,'bridge-vault');
 assert.equal(act('a','attempt','read-vault').success,true);assert.ok(s.actors.a.knowledge.includes(record));assert.ok(!s.actors.a.knowledge.includes(privateFact));
 assert.equal(act('a','gather','recover-seal').success,true);assert.equal(s.goods.stocks.a.seal,1);assert.equal(s.goods.stocks['bridge-cache'].seal,undefined);
 assert.equal(act('a','move','leave-vault').success,true);assert.equal(s.actors.a.location,'yard');
 assert.equal(act('a','interact','speak-warden',{purpose:'repay-loan',utterance:'Here are the four coins I promised.',loan:s.history[Object.keys(s.history).find(k=>s.history[k].result.social?.loan?.kind==='issued')].result.social.loan.id}).social.outcome,'repaid');
 assert.equal(s.economy.balances.a,0);assert.equal(s.economy.balances.warden,12);assert.equal(s.goods.stocks.a.seal,1);assert.ok(!s.actors.a.knowledge.includes(privateFact));
 const roundtrip=decode(JSON.stringify(s),s.campaignId);assert.deepEqual(roundtrip,s);validate(roundtrip);
 ctx.diagnostic(JSON.stringify({scene:'Stonebridge crossing',trace,ending:{time:s.time,revision:s.revision,balances:s.economy.balances,seal:s.goods.stocks.a.seal,playerKnowledge:s.actors.a.knowledge,smithMana:s.actors.smith.mana,wardenVital:s.martial.warden.vital}}));
});


test('Stonebridge aftermath: a Soul examiner and dimensional cartographer independently survey a dangerous repair',async ctx=>{
 const {runGmBatch,reconcileGmBatch,compactScene}=await import('./gm-turn.mjs');
 const {currentRulesReason,inspectNpcCombatPreparation}=await import('./engine.mjs');
 const {soulFoundation}=await import('./world-native-integration.mjs');
 const {spatialLifeFoundation}=await import('./world-native-spatial-life.mjs');
 const {decodeCurrent}=await import('./cloud-adapter.mjs');
 let s=currentFixture('stonebridge-aftermath');s.world=emptyWorld('gm');s.actors.a.living=ordinaryHuman('Crossing witness');
 const entity=(kind,name,summary,links=[])=>({kind,name,summary,links});
 const f=(entityId,text,discovery='narrative')=>({entityId,text,kind:'fact',discovery});
 const actor=(name,knowledge,ambition,caution)=>({controller:'world',location:'yard',attribute:50,proficiency:4,mana:100,knowledge,living:ordinaryHuman(name),agency:{personality:{ambition,diligence:80,caution,compassion:55,sociability:45},relationships:{},goals:[],memory:[],consents:[],shareable:[],carePolicy:'open'}});
 const laws=soulFoundation({progressionDifficulty:'high'}),spatial=spatialLifeFoundation({progressionDifficulty:'high'});
 const souls='foundation-soul',space='foundation-dimensional',anchor='crossing-stone',notice='fact-repair-notice',soulFact='fact-echo-reading',foldFact='fact-space-reading',publicFact='fact-crossing-record';
 const entities={examiner:entity('person','Oryn Fen','An independent examiner who traces lingering spiritual impressions.',[{kind:'actor',id:'examiner'}]),cartographer:entity('person','Venn Holt','A spatial artisan who will not risk a passage without checking its boundary.',[{kind:'actor',id:'cartographer'}]),[anchor]:entity('object','Crossing survey stone','A fixed measured spatial landmark.'),archive:entity('site','Crossing archive','A repository for the publicly verified repair record.'),guild:entity('guild','Bridgewrights','Funds for two independent diagnostic commissions.')};
 const facts={'fact-examiner':f('examiner',entities.examiner.summary),'fact-cartographer':f('cartographer',entities.cartographer.summary),'fact-crossing-stone':f(anchor,entities[anchor].summary),[notice]:f('archive','Spiritual residue requires investigation; passage depends on the verified spatial alignment.'),[soulFact]:f('archive','Oryn traces a residual spiritual imprint.','resolved'),[foldFact]:f('archive','Venn establishes the exact alignment of the repaired seam.','resolved'),[publicFact]:f('archive','A witness records the completed alignment.','resolved'),'fact-guild':f('guild','The bridgewrights hold a fund of twenty coins.')};
 const task=(actorId,description,knowledge,successFacts,extra={})=>({location:'yard',progress:0,context:{actorId,description,dc:1,cost:0,seconds:extra.dimensionalUse?.application==='fold'?4:2,uses:1,requiresKnowledge:knowledge,successFacts},...extra});
 const commission=(actorId,description,knowledge,successFacts,extra)=>{const t=task(actorId,description,knowledge,successFacts,extra);t.context.reward={payer:'guild',coins:4};t.opportunity={intent:'attempt',motive:'duty',priority:50,knowledge:knowledge[0],opensAt:0,closesAt:10000,uses:1};return t;};
 function author(inputs){const q={requestId:'author-'+s.revision,campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,intent:'gm-register',inputs};const r=resolve(s,q,'gm');assert.equal(r.result.status,'committed',JSON.stringify(r.result));s=r.state;validate(s);}
 // New characters have their own validated historical attainments and known
 // anchor. Their current paid diagnostic work is not retrospective history.
 author({...laws[0],...laws[1],...spatial});
 author({entities,facts,actors:{examiner:actor('Oryn Fen',['fact-examiner',notice],50,75),cartographer:actor('Venn Holt',['fact-cartographer','fact-crossing-stone',notice],75,80)},accounts:['a','examiner','cartographer','guild'],accountEndowments:{guild:{fact:'fact-guild',coins:20}},lifecycles:{examiner:{ageSeconds:43*31536000},cartographer:{ageSeconds:35*31536000}},soulEnroll:{examiner:{law:souls,talent:{group:'spirit',disciplines:['soul'],profile:'B'}}},dimensionalEnroll:{cartographer:{law:space,talent:{group:'space',disciplines:['dimensional'],profile:'B'}}},dimensionalAnchors:{[anchor]:{law:space,location:'yard',fact:'fact-crossing-stone'}},historicalAttainment:{examiner:{fact:'fact-examiner',native:{soul:{stage:4,su:10}}},cartographer:{fact:'fact-cartographer',native:{dimensional:{attainment:7,anchors:[anchor],sru:100}}}},targets:{
  'echo-examination':commission('examiner','Examine the spiritual residue on the repaired crossing',[notice],[soulFact],{soulAccess:{law:souls,minimum:2,su:3}}),
  'spatial-examination':commission('cartographer','Check the geometry of the repaired seam',[notice,'fact-crossing-stone'],[foldFact],{dimensionalUse:{law:space,application:'fold',anchor}}),
  'witness-record':{...task('a','Record the verified crossing alignment',[notice],[publicFact]),context:{...task('a','Record the verified crossing alignment',[notice],[publicFact]).context,requiresCompletion:'spatial-examination'}},
  'enter-archive':{location:'yard',progress:0,travel:{to:'archive',seconds:5,cost:1,knowledge:notice,requires:['walk'],requiresCompletion:'witness-record'}}
 }});
 assert.equal(currentRulesReason(s),null);
 const reveal=resolve(s,{requestId:'disclose-repair',campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,intent:'gm-reveal',inputs:{actorId:'a',facts:[notice]}},'gm');assert.equal(reveal.result.status,'committed',JSON.stringify(reveal.result));s=reveal.state;
 const trace=[];
 function act(actorId,intent,targetId,inputs){
  const before=s,q=request(s,actorId,intent,targetId,inputs),step={principal:actorId==='a'?'player':'gm',action:q,...(actorId==='a'?{options:{worldTurns:0}}:{})},batch={campaignId:s.campaignId,actorId:'a',expectedRevision:s.revision,steps:[step]};
  const out=runGmBatch(s,batch);assert.equal(out.result.status,'committed',JSON.stringify({actorId,targetId,result:out.result}));s=out.state;validate(s);const receipt=s.history[q.requestId].result;
  assert.equal(receipt.success,true,JSON.stringify(receipt));assert.equal(reconcileGmBatch(s,batch,'gm').committed,1);assert.equal(runGmBatch(s,batch).state,s);
  trace.push({actorId,targetId,elapsed:s.time-before.time,receipt,su:s.souls.examiner.su-before.souls.examiner.su,sru:s.dimensional.cartographer.sru-before.dimensional.cartographer.sru});
  return receipt;
 }
 assert.ok(!compactScene(s,'a',{allFacts:true}).options.some(x=>x.targetId==='enter-archive'||x.targetId==='witness-record'));
 const su=s.souls.examiner.su;act('examiner','attempt','echo-examination');assert.ok(s.souls.examiner.su<su);assert.equal(s.economy.balances.examiner,4);assert.ok(s.actors.examiner.knowledge.includes(soulFact));assert.ok(!s.actors.cartographer.knowledge.includes(soulFact));assert.ok(!s.actors.a.knowledge.includes(soulFact));
 // Venn chooses to raise a genuine attained spatial boundary before his
 // inspection, with its own paid activation and duration.
 const options=inspectNpcCombatPreparation(s,'cartographer','gm').options;
 // Registered local activation is intentionally authored below if no
 // contextual training site exists; it is still the ordinary native law.
 if(!options.some(x=>x.kind==='raise-boundary'&&x.subject===anchor))author({targets:{'raise-crossing-boundary':{location:'yard',progress:0,dimensional:{law:space,kind:'raise-boundary',subject:anchor,seconds:2,dc:1}}}});
 const boundary=inspectNpcCombatPreparation(s,'cartographer','gm').options.find(x=>x.kind==='raise-boundary'&&x.subject===anchor);assert.ok(boundary,JSON.stringify(inspectNpcCombatPreparation(s,'cartographer','gm')));
 const sru=s.dimensional.cartographer.sru;act('cartographer',boundary.intent,boundary.targetId);assert.ok(s.dimensional.cartographer.sru<sru);assert.ok(s.dimensional.cartographer.boundary.until>s.time);
 const before=s.dimensional.cartographer.sru;act('cartographer','attempt','spatial-examination');assert.ok(s.dimensional.cartographer.sru<before);assert.equal(s.economy.balances.cartographer,4);assert.equal(s.economy.balances.guild,12);assert.ok(s.actors.cartographer.knowledge.includes(foldFact));assert.ok(!s.actors.a.knowledge.includes(foldFact));
 assert.ok(compactScene(s,'a').options.some(x=>x.targetId==='witness-record'));
 act('a','attempt','witness-record');act('a','move','enter-archive');assert.equal(s.actors.a.location,'archive');assert.ok(s.actors.a.knowledge.includes(publicFact));assert.ok(!s.actors.a.knowledge.includes(soulFact));assert.ok(!s.actors.a.knowledge.includes(foldFact));
 assert.deepEqual(decodeCurrent(JSON.stringify(s),s.campaignId),s);
 ctx.diagnostic(JSON.stringify({scene:'Stonebridge aftermath',trace,ending:{time:s.time,location:s.actors.a.location,balances:s.economy.balances,knowledge:s.actors.a.knowledge}}));
});

test('attuned Arcane field supports ordinary GM-led attacks and typed counters while actually active',()=>{
 let s=scene(1,true,10,11,true),a='smith',opponent='warden';
 const attack={arcaneCast:{spell:'ember-net',application:'heat',opponent,tempo:'quick',investment:1,field:true}};
 const guard={arcaneCast:{spell:'ember-net',application:'heat',investment:1,field:true}};
 const end=s.arcane[a].middle.field.until;
 for(const choice of [attack,guard]){
  const before=structuredClone(s),p=inspectCombatComposition(s,a,'gm',choice);
  assert.ok(p.ready,JSON.stringify(p));assert.deepEqual(s,before);
  const q=request(s,a,p.intent,p.targetId,p.inputs),out=check(resolve(s,q,'gm'));
  assert.equal(out.result.spellUse.field,true);assert.ok(out.result.spellUse.manaDelta<0);
  assert.equal(out.state.actors[a].mana,before.actors[a].mana+out.result.manaDelta);
  assert.equal(out.state.arcane[a].middle.field.until,end);
  assert.deepEqual(resolve(out.state,q,'gm'),out);
  if(choice===attack)assert.equal(inspectCombatComposition(out.state,a,'gm',guard).reason,'combat-recovering');
 }
 const expired=structuredClone(s);expired.time=end;assert.equal(inspectCombatComposition(expired,a,'gm',attack).ready,false);
 assert.throws(()=>inspectCombatComposition(s,a,'gm',{arcaneCast:{...attack.arcaneCast,investment:2}}),/unauthorized/);
});

test('concentrated releases and fast movement pay the quoted load once, without buying extra attack output',()=>{
 const close=scene(1,false,10,12,true),road=scene(8,false,10,12,true);
 const cast=(spell,investment)=>({arcaneCast:{spell,investment,application:'heat',opponent:'warden',tempo:'quick'}});
 const step=x=>({movement:{template:'close-bridge',to:{x,y:0}}});
 for(const [s,a,input,amounts,output] of [
  [close,'smith',cast('forge-1',1),{mana:5},2593],
  [close,'smith',cast('forge-10',2),{mana:2894},20097],
  [close,'warden',{martialStrike:{technique:'stone-kick',application:'kick',opponent:'smith',tempo:'quick',investment:3}},{vital:498,stamina:412},23040],
  [road,'warden',step(1),{stamina:48}],
  [road,'warden',step(7),{stamina:1}]
 ]){
  const p=inspectCombatComposition(s,a,'gm',input);
  assert.ok(p.ready,JSON.stringify(p));
  assert.deepEqual(Object.fromEntries(p.expenditure.map(x=>[x.resource,x.amount])),amounts);
  assert.equal(p.preparedDelivery?.output,output);
  const q=request(s,a,p.intent,p.targetId,p.inputs),o=check(resolve(s,q,'gm'));
  const pools=(state,k)=>k==='mana'?state.actors[a]:k==='stamina'?state.actors[a].living.health:state.martial[a];
  for(const [key,amount] of Object.entries(amounts)){
   assert.equal(pools(s,key)[key]-pools(o.state,key)[key],amount);
   const short=structuredClone(s);
   pools(short,key)[key]=amount-1;
   const before=structuredClone(short);
   assert.equal(inspectCombatComposition(short,a,'gm',input).ready,false);
   const refusal=resolve(short,q,'gm');
   assert.equal(refusal.result.status,'rejected');
   assert.deepEqual(refusal.state,before);
  }
 }
});

test('concentrated casts exhaust the quoted budget without a timer, and lighter formulae remain available',async()=>{
 const {combatPassages}=await import('./combat-timing.mjs');
 let s=scene(1,false,10,12,true);
 const choice=(investment,more={})=>({arcaneCast:{spell:'forge-10',application:'heat',opponent:'warden',tempo:'quick',investment,...more}});
 const inspect=(x,art)=>inspectCombatComposition(x,'smith','gm',art);
 const mana=q=>q.expenditure.find(e=>e.resource==='mana').amount;
 const light=inspect(s,choice(1)),heavy=inspect(s,choice(2)),unit=mana(heavy);
 assert.ok(unit>2*mana(light));
 assert.equal(mana(inspect(s,choice(2,{outputCap:5}))),unit);
 assert.equal(mana(inspect(s,choice(2,{tempo:'heavy'}))),unit);
 const before=s.revision;
 s.actors.smith.mana=unit*2+mana(light);
 for(const remaining of [2,1]){
  const start=s.actors.smith.mana,p=inspect(s,choice(2));
  assert.equal(p.funding.uses,remaining);assert.equal(mana(p),unit);
  const q=request(s,'smith',p.intent,p.targetId,p.inputs),out=check(resolve(s,q,'gm'));
  assert.equal(out.state.actors.smith.mana,start-unit);
  assert.deepEqual(resolve(out.state,q,'gm'),out);
  s=check(resolve(out.state,request(out.state,'a','wait','wait-2'),'player')).state;
 }
 assert.equal(inspect(s,choice(2)).ready,false);
 const reduced=inspect(s,choice(1));assert.ok(reduced.ready);assert.equal(reduced.funding.uses,1);
 s=check(resolve(s,request(s,'smith',reduced.intent,reduced.targetId,reduced.inputs),'gm')).state;
 assert.equal(s.actors.smith.mana,0);
 const snapshot=JSON.stringify(s);
 const read=duration=>combatPassages(s,['smith'],{afterRevision:before,beats:[{throughRevision:s.revision,duration}]}).beats[0];
 const short=read('A sudden flare'),long=read('Fire across a running battle');
 assert.deepEqual(short.actions,long.actions);
 assert.deepEqual(short.resources,long.resources);
 assert.equal(short.resources.find(x=>x.resource==='mana').spent,2*unit+mana(light));
 const first=short.actions.find(x=>x.investment===2);
 assert.equal(first.attempts,2);assert.equal(first.spent.find(x=>x.resource==='mana').spent,unit*2);
 assert.equal(short.actions.find(x=>x.kind==='strike'&&!x.investment).spent.find(x=>x.resource==='mana').spent,mana(light));
 assert.equal(JSON.stringify(s),snapshot);
});

test('an Arcane-only swordswoman pays once for the chosen enchantment, then casts with her own formula',()=>{
 const s=scene(1,true),a='smith',opponent='warden';
 s.arcane[a].middle.sustained={spell:'forge-body',location:'yard',until:s.time+30};
 s.goods={items:{blade:{kind:'weapon',name:'Riveted sabre',functionalProperties:{
  'weapon-kinetic':4,'durability-max':80,'durability-wear':1}}},stocks:{smith:{blade:1}},recipes:{},equipment:{smith:{weapon:'blade'}}};
 s.checkProfiles={smith:{specialties:['swordsmanship']}};
 validate(s);
 const weapon={opponent,tempo:'quick'},spell='forge-body';
 function use(state,input){
  const p=inspectCombatComposition(state,a,'gm',input);
  assert.ok(p.ready,JSON.stringify(p));
  const q=request(state,a,p.intent,p.targetId,p.inputs),o=check(resolve(state,q,'gm'));
  assert.deepEqual(resolve(o.state,q,'gm').result,o.result);
  assert.equal(o.state.time,state.time+p.seconds);
  return o;
 }
 const plain=use(s,{weapon}),inline=use(s,{weapon:{...weapon,spell}});
 assert.equal(inline.result.combat.fighting.bonus,s.actors.smith.proficiency);
 assert.equal(inline.result.combat.fighting.skill,'swordsmanship');
 assert.equal(inline.result.combat.reinforcement.system,'arcane');
 assert.equal(inline.result.combat.weapon.item,'blade');
 assert.ok(inline.result.dc<=plain.result.dc);
 assert.ok(inline.result.spellUse.manaDelta<0);
 assert.equal(s.actors.smith.mana-inline.state.actors.smith.mana,-inline.result.spellUse.manaDelta);
 assert.equal(inline.state.martial.smith,undefined);
 for(const extra of [{powered:true,spell},{spell,technique:'reed-step'}])
  assert.throws(()=>inspectCombatComposition(s,a,'gm',{weapon:{...weapon,...extra}}),/unauthorized/);
 assert.equal(inspectCombatComposition(s,a,'gm',{weapon:{...weapon,spell:'ember-net'}}).ready,false);
 const bow=structuredClone(s);bow.goods.items.blade.name='Longbow';
 assert.equal(inspectCombatComposition(bow,a,'gm',{weapon:{...weapon,spell}}).ready,false);
 const paid=use(s,{reinforce:{spell,focus:'offense',output:1,seconds:12}});
 const next=use(paid.state,{weapon});
 assert.equal(next.result.combat.reinforcement.prepaid,true);
 assert.equal(next.result.combat.reinforcement.manaCost,0);
 assert.equal(paid.state.actors.smith.mana,next.state.actors.smith.mana);
 const breath=inspectNpcCombatPreparation(next.state,a,'gm').options.find(x=>x.kind==='recover');
 assert.ok(breath);
 const recovered=check(resolve(next.state,request(next.state,a,breath.intent,breath.targetId),'gm'));
 const cast=use(recovered.state,{arcaneCast:{spell:'ember-net',application:'heat',opponent,tempo:'quick',investment:1}});
 assert.equal(cast.result.combat.fighting,undefined);
 assert.ok(cast.result.spellUse.manaDelta<0);
 assert.equal(cast.state.martial.smith,undefined);
});

test('a learned Arcane sword form needs a real enchantment on each use and pays each source once',()=>{
 let s=scene(1,true);
 const a='smith',opponent='warden',fact='fact-forge-sabre',spell='forge-body',weapon={opponent,tempo:'quick'};
 delete s.actors[a].agency.routine; // Explicit lessons outside the combat fixture's one-second tactical rota.
 const cut={fact,move:'cut'},guard={fact,move:'guard'};
 const moves=[['cut','attack'],['guard','defence']].map(([id,form])=>({id,name:'Forge '+id,form,
  skill:'swordsmanship',system:'arcane',role:'student',seconds:10,intensity:1,win:[],loss:[]}));
 const method={name:'Tempered glass',kind:'fighting',author:a,starts:['cut','guard'],limit:1,moves};
 const step=(state,intent,inputs)=>check(resolve(state,{intent,inputs,requestId:'lessons-'+state.revision,
  campaignId:state.campaignId,rulesVersion:state.rulesVersion,expectedRevision:state.revision},'gm')).state;
 const drill=style=>({location:'yard',progress:0,context:{actorId:a,seconds:10,description:'Drill the sabre',
  uses:1,requiresKnowledge:[fact],successFacts:[],dc:10,cost:1,check:{skill:'swordsmanship'},method:style}});
 s.goods={items:{blade:{kind:'weapon',name:'Iron sabre',functionalProperties:{'weapon-kinetic':4,'durability-max':80,'durability-wear':1}}},
  stocks:{smith:{blade:1}},recipes:{},equipment:{smith:{weapon:'blade'}}};
 s=step(s,'gm-register',{entities:{glass:{kind:'manual',name:method.name,summary:'The guild fencing manual',links:[]}},
  facts:{[fact]:{entityId:'glass',kind:'fact',discovery:'narrative',text:method.name,method}},
  targets:{lesson:drill(cut),stance:drill(guard)}});
 s=step(s,'gm-reveal',{actorId:a,facts:[fact]});
 for(const targetId of ['lesson','stance']){
  s.actors[a].agency.goals.push({id:targetId,intent:'attempt',targetId,motive:'growth',priority:100,repeat:false,done:false});
  s.rng=123456789;
  const o=check(resolve(s,request(s,a,'npc-turn',a),'world'));
  assert.equal(o.result.check.method.fact,fact);assert.ok(o.result.success);s=o.state;
 }
 s.arcane[a].middle.sustained={spell,location:'yard',until:s.time+30};
 const preview=(state,input)=>inspectCombatComposition(state,a,'gm',input);
 function use(state,input){
  const p=preview(state,input);assert.ok(p.ready,JSON.stringify(p));
  const q=request(state,a,p.intent,p.targetId,p.inputs);
  const o=check(resolve(state,q,'gm'));
  assert.deepEqual(o.result.combat.style,p.style);
  assert.deepEqual(resolve(o.state,q,'gm').result,o.result);return o;
 }
 assert.equal(preview(s,{weapon,style:cut}).ready,false);
 const inline=use(s,{weapon:{...weapon,spell},style:cut});
 assert.ok(inline.result.spellUse.manaDelta<0);
 assert.equal(inline.result.combat.style.system,'arcane');
 assert.equal(inline.result.combat.style.window,undefined);
 const paid=use(s,{reinforce:{spell,focus:'offense',output:1,seconds:12}});
 assert.ok(paid.result.combat.established);
 for(const input of [{style:cut,weapon},{stance:'brace',style:guard}]){
  const o=use(paid.state,input);
  assert.equal(o.result.combat.style.window,paid.result.revision);
  assert.equal(o.state.actors.smith.mana,paid.state.actors.smith.mana);
  assert.equal(o.state.martial.smith,undefined);
  const fake=structuredClone(o.state);
  fake.history['scene-'+paid.state.revision].result.combat.style.window=2;
  assert.throws(()=>validate(fake),/fighting style/);
 }
 // One demonstrated cut carrying a new, separately funded heat formula.
 // The existing enchantment supplies control without a second activation.
 const imbued={imbue:'weapon',style:cut,arcaneCast:{spell:'ember-net',application:'heat',opponent,tempo:'quick',investment:1}};
 const single=use(s,imbued),both=use(paid.state,imbued),c=both.result.combat;
 assert.equal(c.style.move,'cut');
 assert.equal(c.reinforcement.prepaid,true);
 assert.ok(c.reinforcedControl>0);
 assert.deepEqual(c.imbuement,single.result.combat.imbuement);
 assert.equal(c.imbuement.native,c.offense.bonus);
 assert.equal(c.imbuement.application,'heat');
 assert.equal(c.weapon.item,'blade');
 assert.equal(both.result.spellUse.manaDelta,single.result.spellUse.manaDelta);
 assert.equal(both.state.actors.smith.mana-paid.state.actors.smith.mana,both.result.spellUse.manaDelta);
 assert.equal(both.state.martial.smith,undefined);
 assert.equal(preview(s,{...imbued,imbue:'unarmed'}).ready,false);
 const rows=actionWindows(both.result).windows.find(x=>x.kind==='combat-strike').rows;
 assert.ok(rows.some(x=>/heat/i.test(x.label)&&/physical.*magical/i.test(x.value)));
});
