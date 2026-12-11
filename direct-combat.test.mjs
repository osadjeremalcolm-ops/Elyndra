import {test} from 'node:test';
import assert from 'node:assert/strict';
import {currentFixture,resolve,resolveEncounter,resolveScheduledNpcTurn,validate,inspectCombatComposition} from './engine.mjs';
import {ordinaryHuman} from './living-actor.mjs';
import {emptyWorld} from './world-registry.mjs';
import {candidateArcaneLaw,arcaneView} from './arcane.mjs';
import {withArcaneRefinement} from './arcane-refinement.mjs';
import {martialProductionFoundation,martialWorldLaw} from './world-martial-law.mjs';
import {martialView} from './martial.mjs';
import {embodiedCapability} from './native-durability.mjs';
import {combatAwareness} from './npc-combat.mjs';
import {isCombatFundingFailure} from './combat-endurance.mjs';

// Direct GM authoring: the characters already have their own attained
// histories. No training replay, copied progression or live campaign edits.
const request=(s,a,intent,targetId,inputs)=>({requestId:'scene-'+s.revision,campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,actorId:a,intent,targetId,...(inputs?{inputs}:{})});
const check=o=>{assert.equal(o.result.status,'committed',JSON.stringify(o.result));validate(o.state);return o;};
function scene(distance=8,prepared=false){
 let s=currentFixture('stonebridge');s.world=emptyWorld('gm');s.actors.a.living=ordinaryHuman('Witness');
 const actor=(name,attribute,proficiency,personality,x,knowledge)=>({controller:'world',location:'yard',attribute,proficiency,mana:100,knowledge,living:ordinaryHuman(name),combatCoordinates:{location:'yard',x,y:0},agency:{personality,relationships:{},goals:[],memory:[],consents:[],shareable:[],carePolicy:'open',routine:{interval:1,nextAt:0},combatTactics:true}});
 const al=withArcaneRefinement(candidateArcaneLaw(3)),m=martialProductionFoundation();
 const lineage=['flame','lance','focus','extend','shape','stabilize','align','light','persist','harmonize','converge'];
 const arcaneSpells=Object.fromEntries(Array.from({length:10},(_,i)=>['forge-'+(i+1),{law:'bridge-arcane',name:['Cinder Needle','Lantern Ray','Threaded Flame','Warding Cinder','Glassfire Weave','Lantern Furnace','Dawnfire Lattice','Furnace Sentinel','Sunlit Crucible','Crown of Coals'][i],components:lineage.slice(0,i+2),seconds:2,...(i===7?{sustained:true}:{})}]));
 arcaneSpells['ember-net']={law:'bridge-arcane',name:'Ember Net',components:['flame','lance','shape','extend'],seconds:2};
 arcaneSpells['forge-body']={law:'bridge-arcane',name:'Forgeheart Mantle',components:['vigor','lance','persist'],seconds:2,sustained:true};
 const martialTechniques={...m.martialTechniques,'river-fist':{law:martialWorldLaw,name:'River-Reversing Fist',pathways:['meridian-primary-1','meridian-organ-1'],sea:true,benchmark:36,vitalCost:8,modifier:8,applications:['punch','strike']},'reed-step':{law:martialWorldLaw,name:'Wind Through Reeds',pathways:['meridian-primary-1','meridian-organ-1'],sea:true,benchmark:30,vitalCost:5,modifier:6,applications:['reinforce']},'stone-kick':{law:martialWorldLaw,name:'Stonebreak Heel',pathways:['meridian-primary-1','meridian-organ-1'],sea:true,benchmark:60,vitalCost:14,modifier:12,applications:['kick']}};
 const entities={smith:{kind:'person',name:'Maera Flint',summary:'A veteran forge-magus disputing control of the crossing, expert in sustained fire and bodily enchantment.',links:[{kind:'actor',id:'smith'}]},warden:{kind:'person',name:'Joren Vale',summary:'A mountain escort and martial instructor who specialises in rapid closing, forceful kicks and bodily reinforcement.',links:[{kind:'actor',id:'warden'}]}};
 const facts=Object.fromEntries(Object.keys(entities).map(k=>['fact-'+k,{entityId:k,text:entities[k].summary,kind:'fact',discovery:'narrative'}]));
 const actors={smith:actor('Maera Flint',15,4,{ambition:83,diligence:85,caution:45,compassion:45,sociability:40},0,Object.keys(facts)),warden:actor('Joren Vale',16,4,{ambition:78,diligence:75,caution:43,compassion:60,sociability:48},distance,Object.keys(facts))};
 s=check(resolve(s,{requestId:'laws',campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,intent:'gm-register',inputs:{...m,martialTechniques,arcaneLaws:{'bridge-arcane':al},arcaneSpells}},'gm')).state;
 const targets=distance>1?{'close-bridge':{location:'yard',progress:0,context:{actorId:'warden',description:'Advance along the open bridge deck',dc:1,cost:1,seconds:1,uses:1,requiresKnowledge:[],successFacts:[]},combat:{kind:'reposition',from:{x:distance,y:0},to:{x:1,y:0},requires:['movement'],repeatable:true}}}:{};
 const inputs={actors,entities,facts,targets,lifecycles:{smith:{ageSeconds:46*31536000},warden:{ageSeconds:39*31536000}},martialEnroll:{warden:{law:martialWorldLaw,talent:{group:'body',disciplines:['martial'],profile:'B'}}},arcaneEnroll:{smith:{law:'bridge-arcane',talent:{group:'magic',disciplines:['arcane'],profile:'B'}}},historicalAttainment:{smith:{fact:'fact-smith',mana:12000,native:{arcane:{circle:10,learnedSpells:Object.keys(arcaneSpells),middle:{field:{location:'yard',until:30},sustainProofs:['forge-8'],refined:['forge-9','forge-10'],fieldProofs:['forge-10'],...(prepared?{sustained:{spell:'forge-8',location:'yard',until:30}}:{})}}}},warden:{fact:'fact-warden',native:{martial:{realm:11,learnedTechniques:['river-fist','reed-step','stone-kick'],vital:1000}}}}};
 s=check(resolve(s,{requestId:'create',campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,intent:'gm-register',inputs},'gm')).state;
 // Authored opening reserves, not recovery during play.
 s.actors.smith.mana=arcaneView(s,'smith').arcane.capacity;
 s.martial.warden.vital=martialView(s,'warden').martial.capacity;
 validate(s);return s;
}
function run(s,ctx){
 const opening=Object.fromEntries(['smith','warden'].map(a=>[a,{hp:s.actors[a].living.health.hp,body:embodiedCapability(s,a),position:s.actors[a].combatCoordinates,mana:s.actors[a].mana,vital:s.martial?.[a]?.vital}]));
 const start=inspectCombatComposition(s,'smith','gm',{arcaneCast:{spell:'ember-net',application:'heat',opponent:'warden',tempo:'quick',investment:1}});assert.ok(start.ready,JSON.stringify(start));
 const first=check(resolveEncounter(s,request(s,'smith',start.intent,start.targetId,start.inputs),'gm'));s=first.state;
 const awareness=combatAwareness(s,'smith'),cue=awareness.threats.get('warden');assert.ok(cue?.initiated);assert.equal(cue.kind,undefined);
 const actions=[];const add=(r,a)=>actions.push({a,t:s.time,target:r.npcAction?.targetId,native:r.arcaneCultivation?.kind,kind:r.combat?.kind,damage:r.combat?.damage,hit:r.combat?.hit,mana:r.manaDelta,spell:r.spellUse?.spell,investment:s.targets[r.npcAction?.targetId]?.combat?.investment??1,technique:r.techniqueUse?.technique,tempo:s.targets[r.npcAction?.targetId]?.combat?.tempo,hp:s.actors[a]?.living.health.hp});add(first.result,'smith');
 for(let i=0;i<18;i++){
  if(['smith','warden'].some(a=>!s.actors[a].living.health.hp||s.actors[a].location!=='yard'||s.actors[a].combatSurrender))break;
  const before=s,o=resolveScheduledNpcTurn(s,'world');if(!o){s=check(resolve(s,request(s,'a','wait','wait-1'),'player')).state;continue;}
  s=check(o).state;const a=s.targets[o.result.npcAction?.targetId]?.context?.actorId??Object.keys(s.actors).find(a=>a!=='a'&&s.actors[a].agency.routine.nextAt!==before.actors[a].agency.routine.nextAt);add(o.result,a);
 }
 ctx.diagnostic(JSON.stringify({opening,actions,ending:{time:s.time,smith:s.actors.smith.living.health.hp,warden:s.actors.warden.living.health.hp,mana:s.actors.smith.mana,vital:s.martial.warden.vital}}));
 return actions;
}
test('directly authored wardwright and escort encounter',ctx=>{
 assert.equal(isCombatFundingFailure('resource'),true);assert.equal(isCombatFundingFailure('combat-recovery'),false);assert.equal(isCombatFundingFailure('combat-range'),false);
 const a=run(scene(),ctx);assert.ok(a.some(x=>x.a==='warden'&&x.kind==='reposition'));
 assert.ok(a.some(x=>x.a==='warden'&&x.kind==='strike'&&x.damage>0&&x.technique));assert.ok(a.slice(1).some(x=>x.a==='smith'&&x.kind==='strike'&&x.spell));assert.ok(a.slice(1).some(x=>x.a==='smith'&&x.kind==='strike'&&x.spell&&(x.spell!=='ember-net'||x.investment>1)&&x.damage>1969));
 assert.ok(!a.some(x=>x.native==='circulate'),'minor post-cast depletion is not a funding emergency');
});
test('prepared forge-magus and martial escort at contact distance',ctx=>{
 const a=run(scene(1,true),ctx);assert.ok(a.some(x=>x.a==='warden'&&x.kind==='strike'&&x.damage>0&&x.technique));assert.ok(a.slice(1).some(x=>x.a==='smith'&&x.kind==='strike'));
});
