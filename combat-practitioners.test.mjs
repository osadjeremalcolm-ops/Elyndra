import {test} from 'node:test';
import assert from 'node:assert/strict';
import {currentFixture,resolve,resolveEncounter,resolveScheduledNpcTurn,validate,inspectCombatComposition,inspectOriginalFormula,inspectSoulMethod,inspectSoulMethodApplication} from './engine.mjs';
import {ordinaryHuman} from './living-actor.mjs';
import {emptyWorld} from './world-registry.mjs';
import {candidateArcaneLaw} from './arcane.mjs';
import {withArcaneRefinement} from './arcane-refinement.mjs';
import {candidateSoulLaw} from './soul.mjs';
import {withSoulRefinement} from './soul-refinement.mjs';
import {combatAwareness} from './npc-combat.mjs';

// Disposable local conflict. Personal training is resolved by historicalTraining,
// followed by ordinary live progression and preparation; no copied attainment.
const request=(s,a,intent,targetId,inputs)=>({requestId:'encounter-'+s.revision,campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,actorId:a,intent,targetId,...(inputs?{inputs}:{})});
const actor=(name,attribute,proficiency,personality,knowledge,x)=>({controller:'world',location:'yard',attribute,proficiency,mana:100,knowledge,living:ordinaryHuman(name),combatCoordinates:{location:'yard',x,y:0},agency:{personality,relationships:{},goals:[],memory:[],consents:[],shareable:[],carePolicy:'open',routine:{interval:1,nextAt:0},combatTactics:true}});
const check=(o,label)=>{assert.equal(o.result.status,'committed',label+': '+JSON.stringify(o.result));validate(o.state);return o;};
const register=(s,inputs)=>check(resolve(s,{requestId:'register-'+s.revision,campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,intent:'gm-register',inputs},'gm'),'register');
function practitioners(){
 let s=currentFixture('reed-crossing');s.world=emptyWorld('gm');s.actors.a.living=ordinaryHuman('Crossing witness');
 const al=withArcaneRefinement(candidateArcaneLaw(3)),sl=withSoulRefinement(candidateSoulLaw(2));
 const targets={},spells={},ast=[],sst=[];
 const add=(key,kind,fields,steps,attempts=1)=>{const system=steps===ast?'arcane':'soul';targets[key]={location:'yard',progress:0,[system]:{law:system==='arcane'?'reed-arcane':'reed-soul',kind,seconds:2,dc:3,...(system==='soul'?{cost:0,su:0}:{}),...fields}};steps.push({targetId:key,attempts});};
 const A=(key,kind,fields={},attempts=1)=>add(key,kind,fields,ast,attempts),S=(key,kind,fields={},attempts=1)=>add(key,kind,fields,sst,attempts);
 A('mage-ignite','ignite');A('mage-fill','circulate',{effort:100},12);const af=()=>ast.push({targetId:'mage-fill',attempts:12});
 const designs=[['reed-spark','Reed Spark',['flame','lance']],['watch-lantern','Watch Lantern',['light','lance','focus']],['glass-needle','Glass Needle',['flame','lance','focus','extend']],['kiln-web','Kiln Web',['flame','lance','focus','extend','shape']],['beacon-weave','Beacon Weave',['light','lance','focus','extend','shape','stabilize']]];
 const studied=new Set();
 for(const [i,[id,name,components]] of designs.entries()){
  af();for(const principle of components)if(!studied.has(principle)){A('learn-'+principle,'study-principle',{subject:principle,effort:10});studied.add(principle);}
  spells[id]={law:'reed-arcane',name,components,seconds:2};
  for(const kind of ['weave','practice','prove'])A(kind+'-'+id,kind+'-spell',{subject:id,...(kind==='practice'?{effort:6}:{})});
  for(const group of ['channel','node','junction','affinity','formation'])A('mage-'+group+'-'+(i+1),'open-structure',{subject:group+'-'+(i+1)});
  A('mage-circle-'+(i+1),'advance-circle',{subject:i+1});
 }
 af();
 S('soul-awaken','awaken',{su:sl.stageCosts[0]});S('soul-fill','meditate',{effort:100},12);const sf=()=>sst.push({targetId:'soul-fill',attempts:12});
 const structure=(g,n)=>S('soul-'+g+'-'+n,'open-structure',{subject:g+'-'+n,su:sl.structureCost});
 const advance=(stage,kind)=>S('soul-'+kind,kind,{su:sl.stageCosts[stage-1]});
 structure('facet',1);structure('facet',2);S('soul-perception','study-perception',{effort:4,su:1});advance(2,'perceive');
 structure('facet',3);structure('facet',4);advance(3,'fortify');sf();
 for(let i=1;i<=3;i++)structure('channel',i);S('soul-resonance','study-resonance',{effort:6,su:1});advance(4,'resonate');sf();
 S('soul-spring','gather-essence',{effort:28,stock:28});for(let i=1;i<=3;i++)structure('node',i);advance(5,'condense');sf();
 structure('channel',4);structure('facet',5);structure('channel',5);structure('facet',6);structure('channel',6);for(let i=4;i<=6;i++)structure('node',i);advance(6,'core');
 for(let i=1;i<=3;i++)structure('anchor',i);advance(7,'palace');sf();for(let i=4;i<=6;i++)structure('anchor',i);S('soul-refinement','study-refinement',{effort:8,su:1});advance(8,'refine');sf();
 const spring=targets['soul-spring'];delete targets['soul-spring'];
 const st=(kind,fields={})=>({location:'yard',progress:0,soul:{law:'reed-soul',kind,seconds:2,dc:3,cost:0,su:0,...fields}});
 targets['soul-veil']=st('open-structure',{subject:'veil-1',su:sl.structureCost});
 targets['soul-deep-spring']=st('gather-essence',{effort:60,stock:60});
 for(const [i,kind] of ['project-soul','incarnate-soul','split-soul','raise-soul-domain'].entries())targets[kind]=st(kind,{su:sl.manifestation.costs[i],...(i<3?{subject:'anchor-'+(i+1)}:{})});
 for(const [i,kind] of ['projection','incarnation','multiplicity','dominion'].entries())targets[kind]=st(kind,{su:sl.stageCosts[8+i]});
 targets['soul-ward']=st('raise-soul-ward',{su:10});
 targets['mage-barrier']={location:'yard',progress:0,arcane:{law:'reed-arcane',kind:'form-mana-barrier',seconds:2,dc:3}};
 targets['soul-stabilize']=st('stabilize',{effort:100,su:2});
 targets['crossing-rest']={location:'yard',progress:0,healthCare:{kind:'rest',hp:0,cost:0,seconds:1800,uses:1,manaRecovery:{amount:25,ceiling:100}}};
 ast.push({targetId:'crossing-rest',attempts:4});
 const training=['soul-deep-spring','soul-veil','project-soul','projection','incarnate-soul','incarnation','split-soul','multiplicity','raise-soul-domain','dominion'];
 s=register(s,{arcaneLaws:{'reed-arcane':al},soulLaws:{'reed-soul':sl},arcaneSpells:spells}).state;
 const entries=Object.entries(targets);for(let i=0;i<entries.length;i+=70)s=register(s,{targets:Object.fromEntries(entries.slice(i,i+70))}).state;
 const histories={selene:'A river funerary attendant who learned to read disturbed identities, stayed through flood rescues and studied spiritual stabilization in a secluded crossing shrine.',darian:'A ferry wardwright who learned lighting and heat formulas repairing river beacons, then trained in focused ranged delivery to protect the crossing from raiders.'};
 const entities=Object.fromEntries(Object.entries(histories).map(([id,summary])=>['person-'+id,{kind:'person',name:id==='selene'?'Selene Voss':'Darian Reed',summary,links:[{kind:'actor',id}]}]));
 const facts=Object.fromEntries(Object.entries(histories).map(([id,text])=>['fact-'+id,{entityId:'person-'+id,text,kind:'fact',discovery:'narrative'}]));
 facts['fact-crossing-threat']={entityId:'person-darian',text:'Darian intends to close the crossing to Selene.',kind:'fact',discovery:'narrative'};
 const selene=actor('Selene Voss',16,3,{ambition:68,diligence:86,caution:56,compassion:75,sociability:38},['fact-selene','fact-darian'],0);selene.agency.goals=[...training.map((targetId,i)=>({id:'learning-'+i,intent:'cultivate-soul',targetId,motive:'growth',priority:100-i,repeat:false,done:false})),...Array.from({length:4},(_,i)=>({id:'rest-'+i,intent:'rest',targetId:'crossing-rest',motive:'survival',priority:90,repeat:false,done:false})),...['project-soul','incarnate-soul','split-soul','raise-soul-domain'].map((targetId,i)=>({id:'prepare-'+i,intent:'cultivate-soul',targetId,motive:'survival',priority:100-i,repeat:false,done:false,requiresKnowledge:'fact-crossing-threat'}))];
 const o=register(s,{actors:{selene,darian:actor('Darian Reed',15,3,{ambition:80,diligence:72,caution:35,compassion:52,sociability:58},['fact-darian','fact-selene'],3)},entities,facts,lifecycles:{selene:{ageSeconds:37*31536000},darian:{ageSeconds:33*31536000}},arcaneEnroll:{darian:{law:'reed-arcane',talent:{group:'magic',disciplines:['arcane'],profile:'B'}}},soulEnroll:{selene:{law:'reed-soul',talent:{group:'spirit',disciplines:['soul'],profile:'C'}}},targets:{'soul-spring':spring},historicalTraining:{selene:{fact:'fact-selene',steps:sst},darian:{fact:'fact-darian',steps:ast}}});
 assert.ok(Object.values(o.result.world.historicalTraining).every(h=>h.sessions.some(x=>x.success)));
 assert.equal(Object.values(o.state.arcane.darian.spells).filter(x=>x.proven).length,5);
 assert.equal(o.state.time,s.time);assert.equal(o.state.souls.selene.proofs.length,8);assert.equal(o.state.arcane.darian.circle,5);return o.state;
}
const action=(s,a,intent,id,inputs,principal='gm')=>check(resolve(s,request(s,a,intent,id,inputs),principal),id);
const waitDue=(s,a)=>{while(s.actors[a].agency.routine.nextAt>s.time)s=action(s,'a','wait','wait-1',undefined,'player').state;return s;};
const cultivate=(s,a,id)=>{const o=action(s,a,'cultivate-'+(a==='selene'?'soul':'arcane'),id);assert.equal(o.result.success,true,id);return o.state;};
function develop(s){
 const formula=inspectOriginalFormula(s,'darian','gm',{name:'Reedglass Lance',components:['flame','lance','shape']});assert.ok(formula.ready,JSON.stringify(formula));
 const created=action(s,'darian',formula.intent,formula.targetId,formula.inputs);assert.ok(created.result.success);s=created.state;
 s=cultivate(s,'darian','mage-fill');
 s=cultivate(s,'darian',formula.spellId+'-practice');s=cultivate(s,'darian',formula.spellId+'-prove');assert.equal(s.arcane.darian.spells[formula.spellId].proven,true);
 s=cultivate(s,'darian','mage-fill');
 // The original Soul expression requires actual observations and applications.
 const observation=(name,fact)=>({location:'yard',progress:0,context:{actorId:'selene',description:name,dc:3,cost:0,seconds:2,uses:1,requiresKnowledge:['fact-selene'],successFacts:[fact]},soulAccess:{law:'reed-soul',minimum:2,su:3}});
 const observations={'read-echo':'Read the quiet echo','read-current':'Distinguish the river current','read-crossing':'Read the crossing threshold'};
 s=register(s,{facts:Object.fromEntries(Object.entries(observations).map(([id,text])=>['fact-'+id,{entityId:'person-selene',text,kind:'fact',discovery:'resolved'}])),targets:Object.fromEntries(Object.entries(observations).map(([id,text])=>[id,observation(text,'fact-'+id)]))}).state;
 s=action(s,'selene','attempt','read-echo').state;
 const design={name:'Thread of the Ferried Dead',template:'read-echo',facets:['facet-1','facet-2'],personal:true};
 const method=inspectSoulMethod(s,'selene','gm',design);assert.ok(method.ready,JSON.stringify(method));
 s=action(s,'selene',method.intent,method.targetId,method.inputs).state;
 const practice=inspectSoulMethodApplication(s,'selene','gm','read-current',method.methodId);assert.ok(practice.ready,JSON.stringify(practice));
 const practised=action(s,'selene',practice.intent,practice.targetId,practice.inputs);assert.equal(practised.result.personalExpression.practical,true);s=practised.state;
 // Native advancement is chosen by the independent scheduler.
 for(let i=0;i<30&&s.souls.selene.proofs.length<12;i++){
  s=waitDue(s,'selene');const o=action(s,'selene','npc-turn','selene',undefined,'world');s=o.state;
 }
 assert.equal(s.souls.selene.proofs.length,12);
 s=action(s,'selene','attempt','read-crossing').state;
 const evolution=inspectSoulMethod(s,'selene','gm',{...design,name:'Threshold of the Ferried Dead',template:'read-crossing',form:'domain',evolves:method.methodId});assert.ok(evolution.ready,JSON.stringify(evolution));
 const evolved=action(s,'selene',evolution.intent,evolution.targetId,evolution.inputs);assert.ok(evolved.result.success);s=evolved.state;
 for(let i=0;i<4&&s.actors.selene.living.health.stamina<s.actors.selene.living.health.maxStamina;i++){s=waitDue(s,'selene');const o=action(s,'selene','npc-turn','selene',undefined,'world');assert.equal(o.result.npcAction.targetId,'crossing-rest',JSON.stringify(o.result));s=o.state;}
 assert.equal(s.actors.selene.living.health.stamina,s.actors.selene.living.health.maxStamina);
 s=check(resolve(s,{requestId:'reveal-'+s.revision,campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,intent:'gm-reveal',inputs:{actorId:'selene',facts:['fact-crossing-threat']}},'gm'),'reveal').state;
 for(let i=0;i<4;i++){s=waitDue(s,'selene');const o=action(s,'selene','npc-turn','selene',undefined,'world');assert.equal(o.result.success,true);s=o.state;}
 return s;
}
test('separately developed crossing practitioners fight through their normal owners',ctx=>{
 let s=develop(practitioners());
 // One GM-authored opening intent; no prescribed subsequent exchanges.
 const personal=s.actors.selene.knowledge.filter(k=>k.startsWith('fact-original-soul-')&&k.endsWith('-proven')).map(k=>k.slice(5,-7));
 const personalDomain=personal.find(id=>s.targets[id+'-prove'].soulAccess.form==='domain');assert.ok(personalDomain);
 const methodOption=inspectCombatComposition(s,'selene','gm',{soulCast:{form:'domain',opponent:'darian',tempo:'quick',investment:1,method:personalDomain}});assert.ok(methodOption.ready,JSON.stringify(methodOption));
 const opening={time:s.time,hp:{selene:s.actors.selene.living.health.hp,darian:s.actors.darian.living.health.hp},mana:s.actors.darian.mana,su:s.souls.selene.su};
 const start=inspectCombatComposition(s,'darian','gm',{arcaneCast:{spell:'reed-spark',application:'heat',opponent:'selene',tempo:'committed',investment:1}});assert.ok(start.ready,JSON.stringify(start));
 const first=check(resolveEncounter(s,request(s,'darian',start.intent,start.targetId,start.inputs),'gm'),'opening');s=first.state;
 const actions=[{actor:'darian',target:start.targetId,kind:first.result.combat?.kind,hit:first.result.combat?.hit,damage:first.result.combat?.damage,spell:first.result.spellUse?.spell}];
 for(let i=0;i<12;i++){
  if(['selene','darian'].some(id=>!s.actors[id].living.health.hp||s.actors[id].combatSurrender||s.actors[id].location!=='yard'))break;
  const before=s;const out=resolveScheduledNpcTurn(s,'world');if(!out){s=action(s,'a','wait','wait-1',undefined,'player').state;continue;}
  check(out,'scheduled encounter');s=out.state;assert.ok(s.time>before.time);
  const r=out.result,actor=Object.entries(s.actors).find(([id,a])=>id!=='a'&&a.agency.routine.nextAt!==before.actors[id].agency.routine.nextAt)?.[0];
  actions.push({actor,target:r.npcAction?.targetId,kind:r.combat?.kind,hit:r.combat?.hit,damage:r.combat?.damage,spell:r.spellUse?.spell,soul:r.soulUse?.suDelta,ward:r.soulCultivation?.ward,action:r.soulCultivation?.kind??r.arcane?.kind});
 }
 ctx.diagnostic(JSON.stringify({opening,actions,hp:{selene:s.actors.selene.living.health.hp,darian:s.actors.darian.living.health.hp},mana:s.actors.darian.mana,su:s.souls.selene.su,time:s.time}));
 assert.ok(actions.some(x=>x.actor==='selene'&&x.kind==='strike'&&x.soul<0),'Soul native repertoire was never selected');
 assert.ok(s.actors.darian.living.health.hp===0||actions.some((x,i)=>i>0&&x.actor==='darian'&&x.kind==='strike'&&x.spell),'A surviving Arcane practitioner should have an opportunity to retaliate');
 assert.ok(s.time>opening.time);assert.ok(combatAwareness(s,'selene').history.length||combatAwareness(s,'selene').threats.size);
});
