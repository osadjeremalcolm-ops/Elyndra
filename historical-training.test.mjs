import {spatialLifeFoundation} from './world-native-spatial-life.mjs';
import {soulFoundation} from './world-native-integration.mjs';
import {withArcaneRefinement} from './arcane-refinement.mjs';
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {fixture,currentFixture,resolve,validate,registeredOpeningTraining,openingTrainingReady,resolveScheduledNpcTurn} from './engine.mjs';
import {emptyWorld,gmContext} from './world-registry.mjs';
import {ordinaryHuman} from './living-actor.mjs';
import {candidateArcaneLaw} from './arcane.mjs';
import {martialProductionFoundation} from './world-martial-law.mjs';
import {mcRealm} from './martial-mc01.mjs';
const YEAR=31536000;
const setup=(current=false)=>{const s=current?currentFixture():fixture();s.world=emptyWorld('gm');s.actors.a.living=ordinaryHuman('Player');return s;};
const request=(s,inputs,id='historical-elder')=>({requestId:id,campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,intent:'gm-register',inputs});
const author=(s,inputs)=>resolve(s,request(s,inputs),'gm');
const person=()=>({actors:{elder:{controller:'world',location:'yard',mana:100,attribute:20,proficiency:0,knowledge:['fact-elder'],living:ordinaryHuman('Elder'),agency:{personality:{ambition:70,diligence:70,caution:40,compassion:40,sociability:40},relationships:{},goals:[],memory:[],consents:[],shareable:[],carePolicy:'trusted',routine:{interval:3600,nextAt:3600}}}},entities:{'person-elder':{kind:'person',name:'Elder',summary:'Prior private practice',links:[{kind:'actor',id:'elder'}]}},facts:{'fact-elder':{entityId:'person-elder',text:'Earlier private native practice',kind:'fact',discovery:'narrative'}},lifecycles:{elder:{ageSeconds:40*YEAR}}});
function arcane(){const targets={},spells={},steps=[];const add=(id,kind,extra={},attempts=1)=>{targets[id]??={location:'yard',progress:0,arcane:{law:'ac',kind,seconds:300,dc:8,...extra}};steps.push({targetId:id,attempts});};
 add('ignite','ignite',{},3);for(const k of ['flame','lance'])add('study-'+k,'study-principle',{subject:k,effort:10},6);
 const components=['flame','lance','focus','extend','shape','stabilize'];
 for(let i=1;i<=5;i++){
  if(i>1)add('study-'+components[i],'study-principle',{subject:components[i],effort:10},6);
  const id='spell-'+i;spells[id]={law:'ac',name:'Historical spell '+i,components:components.slice(0,i+1),seconds:2};
  add('fill','circulate',{effort:100},4);add('weave-'+i,'weave-spell',{subject:id},3);add('practice-'+i,'practice-spell',{subject:id,effort:10},6);add('prove-'+i,'prove-spell',{subject:id},3);
  for(const k of ['channel','node','junction','affinity','formation'])add(k+'-'+i,'open-structure',{subject:k+'-'+i},3);
  add('circle-'+i,'advance-circle',{subject:i},3);
 }
 return {...person(),targets,arcaneLaws:{ac:candidateArcaneLaw()},arcaneSpells:spells,arcaneEnroll:{elder:{law:'ac',talent:{group:'arcane',disciplines:['arcane'],profile:'C'}}},historicalTraining:{elder:{fact:'fact-elder',steps}}};
}
test('a historical arcanist earns five circles with normal costs, spell proofs and one registration receipt',()=>{
 const s=setup(),inputs=arcane(),q=request(s,inputs),o=resolve(s,q,'gm');assert.equal(o.result.status,'committed',o.result.detail);validate(o.state);assert.equal(o.state.arcane.elder.circle,5);const context=gmContext(o.state,'gm','a',{actorIds:['elder']}),elder=context.people.find(p=>p.id==='elder');assert.equal(elder.native.arcane.circle.number,5);assert.equal(elder.native.arcane.provenSpells.length,5);assert.deepEqual(elder.development,o.state.actors.elder.living.development);assert.throws(()=>gmContext(o.state,'player','a',{actorIds:['elder']}),/unauthorized/);assert.equal(Object.values(o.state.arcane.elder.spells).filter(x=>x.proven).length,5);assert.equal(o.state.time,s.time);assert.equal(o.state.revision,s.revision+1);assert.deepEqual(o.state.actors.a,s.actors.a);assert.deepEqual(o.state.targets.stone,s.targets.stone);assert.equal(o.state.actors.elder.agency.memory.length,0);assert.equal(o.state.actors.elder.agency.routine.nextAt,3600);assert.equal(Object.keys(o.state.history).length,Object.keys(s.history).length+1);const record=o.result.world.historicalTraining.elder;assert.equal(record.seconds,record.sessions.reduce((n,x)=>n+(x.seconds??0),0));assert.ok(record.sessions.some(x=>x.manaDelta<0));assert.ok(record.sessions.some(x=>x.reason==='arcane-capability'));assert.deepEqual(resolve(o.state,q,'gm'),{state:o.state,result:o.result});
});
test('historical Martial conditioning and proof earn Vital Awakening under the production law',()=>{
 const s=setup(),law=martialProductionFoundation().martialLaws['foundation-martial'],targets={},steps=[];const add=(id,kind,extra,attempts=1)=>{targets[id]={location:'yard',progress:0,martial:{law:'foundation-martial',kind,seconds:120,cost:0,dc:1,vitalCost:0,...extra}};steps.push({targetId:id,attempts});};
 for(const tissue of ['flesh','tendon','bone','marrow','organ']){add('condition-'+tissue,'condition',{subject:tissue,effort:12},30);add('prove-'+tissue,'prove',{subject:tissue,dc:8},3);}add('awaken','awaken-vital',{dc:8},3);add('circulate','circulate',{effort:24},8);
 const inputs={...person(),targets,martialLaws:{'foundation-martial':law},martialEnroll:{elder:{law:'foundation-martial',talent:{group:'martial',disciplines:['martial'],profile:'C'}}},historicalTraining:{elder:{fact:'fact-elder',steps}}};
 // The full production law references its ordinary inheritance catalogue.
 Object.assign(inputs,(({inheritanceCatalog,supremeInheritances,martialTechniques})=>({inheritanceCatalog,supremeInheritances,martialTechniques}))(martialProductionFoundation()));
 const o=author(s,inputs);assert.equal(o.result.status,'committed',o.result.detail);validate(o.state);assert.equal(mcRealm(o.state.martial.elder),6);assert.equal(o.state.martial.elder.proofs.length,5);assert.ok(o.state.actors.elder.living.health.maxHp>100);assert.equal(o.state.time,s.time);assert.deepEqual(o.state.actors.a,s.actors.a);
});
test('historical registration cannot train an existing actor, use external effects or create a proof without prerequisites',()=>{
 const s=setup(),b=arcane();assert.equal(resolve(s,request(s,b),'player').result.reason,'unauthorized');
 for(const edit of [x=>{x.historicalTraining.a=x.historicalTraining.elder;delete x.historicalTraining.elder;},x=>{x.historicalTraining.elder.steps=[{targetId:'stone',attempts:1}];},x=>{x.lifecycles.elder.ageSeconds=18*YEAR;},x=>{x.targets.ignite.secret='hidden';}]){const x=structuredClone(b);edit(x);const o=author(s,x);assert.equal(o.result.status,'rejected');assert.equal(o.state,s);}
 const bad=structuredClone(b);bad.historicalTraining.elder.steps=[{targetId:'circle-5',attempts:1}];const o=author(s,bad);assert.equal(o.result.status,'committed');assert.equal(o.state.arcane.elder.circle,-1);assert.equal(o.result.world.historicalTraining.elder.seconds,0);assert.equal(o.result.world.historicalTraining.elder.sessions[0].reason,'arcane-capability');const replay=author(o.state,{historicalTraining:{elder:b.historicalTraining.elder}});assert.equal(replay.result.status,'rejected');
});
test('historical practice pays failed rolls and ordinary recovery without altering an existing training site',()=>{
 let s=setup();const f=resolve(s,request(s,{arcaneLaws:{ac:candidateArcaneLaw()},targets:{ignite:{location:'yard',progress:0,arcane:{law:'ac',kind:'ignite',seconds:60,dc:1}},study:{location:'yard',progress:0,arcane:{law:'ac',kind:'study-principle',subject:'flame',effort:1,seconds:60,dc:20}},rest:{location:'yard',progress:0,healthCare:{kind:'rest',hp:0,cost:0,seconds:1800,uses:1,manaRecovery:{amount:25,ceiling:100}}}}},'historical-sites'),'gm');assert.equal(f.result.status,'committed',f.result.detail);s=f.state;s.rng=1;
 const b=person();b.actors.elder.attribute=10;b.arcaneEnroll={elder:{law:'ac',talent:{group:'arcane',disciplines:['arcane'],profile:'F'}}};b.historicalTraining={elder:{fact:'fact-elder',steps:['ignite','study','rest'].map(targetId=>({targetId,attempts:1}))}};
 const o=author(s,b);assert.equal(o.result.status,'committed',o.result.detail);validate(o.state);const r=o.result.world.historicalTraining.elder.sessions;assert.equal(r[1].success,false);assert.equal(r[1].manaDelta,-1);assert.equal(r[2].manaDelta,1);assert.notEqual(o.state.rng,s.rng);assert.deepEqual(o.state.targets,s.targets);assert.equal(o.state.time,s.time);assert.equal(o.state.actors.elder.mana,100);assert.equal(o.state.arcane.elder.study.flame,undefined);
});

// Each trajectory uses the ordinary native law with a small authored local
// practice history. Candidate fixture aptitude is not a production rarity draw.
function historyBuilder(key,law){
 const targets={},steps=[],rest='history-rest';
 targets[rest]={location:'yard',progress:0,healthCare:{kind:'rest',hp:0,cost:0,seconds:1800,uses:1,manaRecovery:{amount:25,ceiling:100}}};
 const add=(id,kind,extra={},attempts=1)=>{targets[id]??={location:'yard',progress:0,[key]:{law,kind,seconds:60,dc:8,...extra}};steps.push({targetId:id,attempts});};
 const recover=()=>steps.push({targetId:rest,attempts:4});
 const proof=(id,use)=>{targets[id]={location:'yard',progress:0,context:{actorId:'elder',description:'Demonstrate personal native competence.',dc:1,cost:0,seconds:4,uses:1,requiresKnowledge:[],successFacts:[]},...use};steps.push({targetId:id,attempts:1});};
 return {targets,steps,add,recover,proof};
}

test('historical Soul progression pays units and finite new essence to attain Soul Refinement',async()=>{
 const {candidateSoulLaw}=await import('./soul.mjs'),law=candidateSoulLaw(),s=setup(),h=historyBuilder('soul','sc'),{add,recover}=h;
 const stage=(kind,i)=>{recover();add('meditate','meditate',{su:0,cost:0,effort:100,dc:1},3);add(kind,kind,{su:law.stageCosts[i],cost:1,dc:1});};
 const opens=(group,n)=>{for(let i=1;i<=n;i++){recover();add('meditate','meditate',{su:0,cost:0,effort:100,dc:1},2);add(group+'-'+i,'open-structure',{su:law.structureCost,cost:1,subject:group+'-'+i,dc:1});}};
 const study=kind=>{recover();add('meditate','meditate',{su:0,cost:0,effort:100,dc:1},2);add(kind,kind,{su:1,cost:1,effort:100,dc:1});};
 stage('awaken',0);opens('facet',2);study('study-perception');stage('perceive',1);opens('facet',6);stage('fortify',2);opens('channel',6);study('study-resonance');stage('resonate',3);
 add('essence','gather-essence',{su:0,cost:1,effort:100,stock:40,dc:1},20);opens('node',3);stage('condense',4);opens('node',6);stage('core',5);opens('anchor',3);stage('palace',6);opens('anchor',6);study('study-refinement');stage('refine',7);
 const b={...person(),targets:h.targets,soulLaws:{sc:law},soulEnroll:{elder:{law:'sc',talent:{group:'soul',disciplines:['soul'],profile:'C'}}},historicalTraining:{elder:{fact:'fact-elder',steps:h.steps}}};
 const o=author(s,b);assert.equal(o.result.status,'committed',JSON.stringify(o.result));validate(o.state);assert.equal(o.state.souls.elder.proofs.length,8);assert.equal(o.state.souls.elder.essence,12);assert.equal(o.state.targets.essence.soul.stock,0);assert.equal(o.state.time,s.time);assert.deepEqual(o.state.actors.a,s.actors.a);assert.ok(o.result.world.historicalTraining.elder.sessions.some(x=>x.suDelta<0));
 // An existing live finite source must never be drained by a past biography.
 const f=resolve(s,request(s,{soulLaws:{sc:law},targets:{essence:h.targets.essence}},'public-essence'),'gm');assert.equal(f.result.status,'committed');const bad=structuredClone(b);delete bad.soulLaws;delete bad.targets.essence;const rejected=author(f.state,bad);assert.equal(rejected.result.status,'rejected');assert.equal(rejected.state,f.state);assert.equal(f.state.targets.essence.soul.stock,40);
});

test('historical Dimensional attainment uses personal demonstrations and actual anchor knowledge',async()=>{
 const {candidateDimensionalLaw}=await import('./dimensional.mjs'),law=candidateDimensionalLaw(),s=setup(),h=historyBuilder('dimensional','da'),{add,recover,proof}=h;
 const fill=()=>{recover();add('regulate','stabilize',{effort:10,dc:1},2);add('recover','recover',{effort:10,dc:1},2);recover();};
 const opens=(group,n)=>{for(let i=1;i<=n;i++){fill();add(group+'-'+i,'open-position',{subject:group+'-'+i,dc:1});}};
 const study=subject=>{fill();add('study-'+subject,'study',{subject,effort:10,dc:1});};
 const demonstrate=(application,anchor)=>{fill();proof('proof-'+application,{dimensionalUse:{law:'da',application,...(anchor?{anchor}:{})}});};
 add('awaken','awaken',{dc:1});opens('axis',6);opens('facet',6);study('orientation');demonstrate('orient');opens('pathway',6);opens('anchor',4);study('anchoring');fill();add('attune','attune-anchor',{subject:'private-anchor',dc:1});
 opens('facet',12);opens('pathway',12);opens('junction',6);study('fabric');demonstrate('weave','private-anchor');opens('junction',12);opens('boundary',6);study('folding');demonstrate('fold','private-anchor');
 const b=person();b.entities['private-anchor']={kind:'site',name:'Private anchor',summary:'Historical reference point',links:[]};b.facts['fact-anchor']={entityId:'private-anchor',text:'A known anchor at the practice site.',kind:'fact',discovery:'narrative'};b.actors.elder.knowledge.push('fact-anchor');Object.assign(b,{targets:h.targets,dimensionalLaws:{da:law},dimensionalAnchors:{'private-anchor':{law:'da',location:'yard',fact:'fact-anchor'}},dimensionalEnroll:{elder:{law:'da',talent:{group:'dimensional',disciplines:['dimensional'],profile:'C'}}},historicalTraining:{elder:{fact:'fact-elder',steps:h.steps}}});
 const o=author(s,b);assert.equal(o.result.status,'committed',JSON.stringify(o.result));validate(o.state);assert.deepEqual(o.state.dimensional.elder.proofs,['awaken','orient','anchor','weave','fold']);assert.equal(o.state.targets['proof-fold'].context.uses,0);assert.equal(o.state.targets['proof-fold'].progress,1);assert.equal(o.state.time,s.time);assert.deepEqual(o.state.targets.stone,s.targets.stone);
 // A demonstration for someone else cannot be executed as historical training.
 const bad=structuredClone(b);bad.targets['proof-orient'].context.actorId='a';assert.equal(author(s,bad).result.status,'rejected');
});

test('historical Runic orders require privately inscribed and tested artifacts and finite materials',async()=>{
 const {candidateRunicLaw}=await import('./runic.mjs'),law=candidateRunicLaw(),s=setup(),h=historyBuilder('runic','ra'),{add,recover,proof}=h;
 law.materials.slate={tolerance:40,durability:20,families:['thermal','light','structure']};law.cores.crystal={capacity:100,throughput:20};
 const b=person(),materials={slate:5,crystal:2},patterns={},sites={};b.items={slate:{name:'Slate',kind:'material'},crystal:{name:'Crystal',kind:'core'}};
 const configs=[['thermal-warm'],['thermal-warm','precision-1'],['thermal-warm','light-illuminate'],['thermal-warm','light-illuminate','precision-1'],['thermal-warm','light-illuminate','precision-1','efficiency-1']];
 for(let i=0;i<configs.length;i++){const n=i+1,key='pattern-'+n,site='site-'+n,gs=configs[i];patterns[key]={law:'ra',name:'Practice design '+n,glyphs:gs,material:'slate',...(n>=4?{core:'crystal'}:{})};sites[site]={location:'yard',pattern:key};b.entities[site]={kind:'site',name:'Private inscription '+n,summary:'An individual historical work.',links:[{kind:'actor',id:'elder'}]};
  for(const glyph of gs){recover();add('study-'+glyph,'study-glyph',{subject:glyph,dc:1},8);}recover();add('draft-'+n,'draft-pattern',{subject:key,dc:1});recover();add('practice-'+n,'practice-pattern',{subject:key,dc:1},8);recover();add('inscribe-'+n,'inscribe',{subject:site,dc:1});if(n>=4){recover();add('charge-'+n,'charge-core',{subject:site,amount:20,dc:1});}proof('proof-'+n,{runicUse:{site,application:'warm'}});recover();add('advance-'+n,'advance-order',{subject:n,dc:1});
 }
 // Runic applications must use the ordinary application duration.
 for(let i=1;i<=5;i++)h.targets['proof-'+i].context.seconds=2;
 Object.assign(b,{targets:h.targets,runicLaws:{ra:law},runicPatterns:patterns,runicSites:sites,runicEnroll:{elder:{law:'ra'}},historicalTraining:{elder:{fact:'fact-elder',steps:h.steps,materials}}});
 const o=author(s,b);assert.equal(o.result.status,'committed',JSON.stringify(o.result));validate(o.state);assert.equal(o.state.runic.elder.order,5);assert.equal(Object.values(o.state.runicArtifacts).filter(x=>x.owner==='elder'&&x.proven).length,5);assert.deepEqual(o.state.goods.stocks.elder,{});assert.equal(o.state.time,s.time);assert.deepEqual(o.state.actors.a,s.actors.a);assert.deepEqual(o.result.world.historicalTraining.elder.materials,materials);
 const short=structuredClone(b);short.historicalTraining.elder.materials={slate:1};const partial=author(s,short);assert.equal(partial.result.status,'committed',JSON.stringify(partial.result));assert.equal(partial.state.runic.elder.order,1);assert.equal(Object.keys(partial.state.runicArtifacts).length,1);
});

test('historical Martial embodiment reaches Intent Manifestation using the full production anatomy and technique proofs',async()=>{
 const {martialTrainingBatches}=await import('./world-martial-law.mjs'),{meridians,gates}=await import('./martial-mc01.mjs');
 const foundation=martialProductionFoundation(),law=foundation.martialLaws['foundation-martial'];let s=setup();
 const f=resolve(s,request(s,foundation,'martial-history-law'),'gm');assert.equal(f.result.status,'committed',JSON.stringify(f.result));s=f.state;
 const source=Object.assign({},...martialTrainingBatches(law,foundation.martialTechniques,{entity:()=>({}),link:()=>({}),fact:()=>({}),route:()=>({})}).slice(1).map(x=>x.targets));
 const steps=[],targets={},add=(targetId,attempts=1)=>{targets[targetId]??={...source[targetId],location:'yard'};steps.push({targetId,attempts});};
 const fill=()=>add('mc-circulate',8);
 for(const tissue of ['flesh','tendon','bone','marrow','organ']){add('mc-condition-'+tissue,30);add('mc-prove-'+tissue,3);}add('mc-awaken',3);
 for(const [i,k] of [...meridians,...gates.slice(0,300)].entries()){if(i%6===0)fill();add('mc-open-'+k);}
 const refinements=[...new Set([...meridians.slice(0,48),...Object.values(law.mc01.chambers).flatMap(c=>c.requires)])];
 for(const k of refinements){fill();add('mc-refine-'+k,3);}
 for(const k of ['opening','expansion','unification','chamber-lower','sea','condense','core','chamber-middle','chamber-upper']){fill();add('mc-'+(['opening','expansion','unification'].includes(k)?'prove-'+k:k),3);}
 for(const stage of ['physique','golden','external','intent','manifestation']){const t=law.mc01.embodiment[stage].technique;if(t){for(let i=0;i<6;i++){fill();add('mc-study-'+t,2);}fill();add('mc-prove-'+t,3);}fill();add('mc-advance-'+stage,3);}
 const entries=Object.entries(targets);for(let i=0;i<entries.length;i+=80){const r=resolve(s,request(s,{targets:Object.fromEntries(entries.slice(i,i+80))},'martial-history-targets-'+i),'gm');assert.equal(r.result.status,'committed',JSON.stringify(r.result));s=r.state;}
 const o=author(s,{...person(),martialEnroll:{elder:{law:'foundation-martial',talent:{group:'martial',disciplines:['martial'],profile:'C'}}},historicalTraining:{elder:{fact:'fact-elder',steps}}});
 assert.equal(o.result.status,'committed',JSON.stringify(o.result));validate(o.state);assert.equal(mcRealm(o.state.martial.elder),18);assert.equal(o.state.martial.elder.open.length,516);assert.equal(o.state.martial.elder.depth.techniques['mc-manifestation'].proven,true);assert.equal(o.state.time,s.time);assert.deepEqual(o.state.targets,s.targets);assert.deepEqual(o.state.actors.a,s.actors.a);
});

test('historical Genesis develops cellular control through funded personal preparation and demonstrations',async()=>{
 const {candidateTransmutationLaw}=await import('./transmutation.mjs'),s=setup(),b=person(),law=candidateTransmutationLaw('fruit','biomass'),h=historyBuilder('transmutation','ge'),{add,recover,proof}=h;
 const nourish=()=>add('nourish','nourish',{amount:4,dc:1},4);
 const fill=()=>{recover();nourish();add('regulate','regulate',{amount:4,dc:1},2);nourish();add('charge','generate-charge',{amount:4,dc:1},4);nourish();};
 const open=k=>{fill();add('open-'+k,'open-position',{subject:k,dc:1});};
 const study=k=>{fill();add('study-'+k,'study',{subject:k,effort:6,dc:1});};
 proof('perception',{transmutationUse:{law:'ge',application:'perceive'}});
 for(const axis of ['cellular','metabolic']){open(axis+'-axis');for(let j=1;j<=2;j++)open(axis+'-channel-'+j);}
 study('vital');fill();add('attune','attune',{dc:1});
 for(let j=3;j<=4;j++)open('cellular-channel-'+j);
 for(let j=1;j<=4;j++)open('cellular-node-'+j);
 study('cellular');fill();proof('cellular-proof',{transmutationUse:{law:'ge',application:'cellular'}});
 Object.assign(b,{items:{fruit:{name:'Nutrient fruit',kind:'food'},biomass:{name:'Living substrate',kind:'material'}},targets:h.targets,transmutationLaws:{ge:law},transmutationEnroll:{elder:{law:'ge',talent:{group:'genesis',disciplines:['transmutation'],profile:'C'}}},historicalTraining:{elder:{fact:'fact-elder',steps:h.steps,materials:{fruit:500}}}});
 const o=author(s,b);assert.equal(o.result.status,'committed',JSON.stringify(o.result));validate(o.state);
 assert.deepEqual(o.state.transmutation.elder.proofs,['perception','attunement','cellular']);assert.ok(o.state.goods.stocks.elder.fruit<500);assert.ok(o.result.world.historicalTraining.elder.sessions.some(x=>x.transmutation?.consumed?.item==='fruit'));assert.equal(o.state.time,s.time);assert.deepEqual(o.state.actors.a,s.actors.a);
 const noFood=structuredClone(b);delete noFood.historicalTraining.elder.materials;const partial=author(s,noFood);assert.equal(partial.result.status,'committed',JSON.stringify(partial.result));assert.deepEqual(partial.state.transmutation.elder.proofs,['perception']);
});
test('historical traditional divine actor earns Nascent God from a newly authored finite source, not a mortal promotion',async()=>{
 const {candidateGodhoodLaw}=await import('./godhood.mjs'),s=setup(),b=person(),h=historyBuilder('godhood','gd'),{add}=h;
 b.actors.elder.living.origin='divine';b.actors.elder.knowledge.push('fact-spring');
 b.entities.spring={kind:'site',name:'Private spring',summary:'Finite historical essence',links:[]};b.facts['fact-spring']={entityId:'spring',text:'A finite source used in earlier practice.',kind:'fact',discovery:'narrative'};
 add('draw','draw-essence',{subject:'spring',amount:10000,dc:1},2);add('spark','ignite-spark',{dc:1});
 for(const k of ['axis-identity','axis-essence','channel-1','channel-2','node-1','node-2','essence-1']){add('draw','draw-essence',{subject:'spring',amount:10000,dc:1});add('open-'+k,'open-position',{subject:k,dc:1});}
 add('stabilize','stabilize-circulation',{dc:1});add('draw','draw-essence',{subject:'spring',amount:10000,dc:1},5);
 Object.assign(b,{divinities:{elder:{origin:'traditional'}},divineFirmamentLaws:{gd:candidateGodhoodLaw()},divineFirmamentEnroll:{elder:{law:'gd',talent:{group:'divine',disciplines:['godhood'],profile:'C'}}},divineEssenceSources:{spring:{law:'gd',location:'yard',fact:'fact-spring',capacity:100000}},targets:h.targets,historicalTraining:{elder:{fact:'fact-elder',steps:h.steps}}});
 const o=author(s,b);assert.equal(o.result.status,'committed',JSON.stringify(o.result));validate(o.state);assert.equal(o.state.divineFirmaments.elder.proofs.length,2);assert.equal(o.state.divinities.elder.dp,0);assert.ok(o.state.divineEssenceSources.spring.remaining<100000);assert.equal(o.state.time,s.time);assert.deepEqual(o.state.actors.a,s.actors.a);
 const f=resolve(s,request(s,{entities:{spring:b.entities.spring},facts:{'fact-spring':b.facts['fact-spring']},divineFirmamentLaws:b.divineFirmamentLaws,divineEssenceSources:b.divineEssenceSources},'public-source'),'gm');assert.equal(f.result.status,'committed',JSON.stringify(f.result));
 const bad=structuredClone(b);delete bad.entities.spring;delete bad.facts['fact-spring'];delete bad.divineFirmamentLaws;delete bad.divineEssenceSources;const rejected=author(f.state,bad);assert.equal(rejected.result.status,'rejected');assert.equal(rejected.state,f.state);assert.equal(f.state.divineEssenceSources.spring.remaining,100000);
 const mortal=structuredClone(b);mortal.actors.elder.living.origin='mortal';assert.equal(author(s,mortal).result.status,'rejected');
});
test('historical Covenant perception and preparation preserve the independent spirit; Mysticism cannot invent patron consent',async()=>{
 const {candidateCovenantLaw}=await import('./covenant.mjs'),{candidateMysticismLaw}=await import('./mysticism.mjs'),s=setup(),b=person(),h=historyBuilder('covenant','cv'),{add,recover}=h;
 b.actors.spirit=structuredClone(b.actors.elder);b.actors.spirit.living.name='Wind Spirit';b.actors.spirit.knowledge=['fact-spirit'];b.entities.spirit={kind:'spirit',name:'Wind Spirit',summary:'Independent historical spirit',links:[{kind:'actor',id:'spirit'}]};b.facts['fact-spirit']={entityId:'spirit',text:'A wind spirit encountered in earlier practice.',kind:'fact',discovery:'narrative'};
 add('perceive','perceive-spirit',{subject:'spirit',dc:1});for(let i=1;i<=8;i++){recover();add('resonate','resonate',{amount:4,dc:1},2);add('regulate','regulate',{amount:4,dc:1},2);add('facet-'+i,'open-position',{subject:'facet-'+i,dc:1});}
 recover();add('study','study',{subject:'communication',effort:6,dc:1});h.targets.assess={location:'yard',progress:0,mysticism:{law:'my',kind:'assess',seconds:30,dc:1}};h.steps.push({targetId:'assess',attempts:1});
 Object.assign(b,{targets:h.targets,spirits:{spirit:{fact:'fact-spirit',axis:1,nature:'wind'}},covenantLaws:{cv:candidateCovenantLaw()},covenantEnroll:{elder:{law:'cv',talent:{group:'covenant',disciplines:['covenant'],profile:'C'}}},mysticismLaws:{my:candidateMysticismLaw()},mysticismEnroll:{elder:{law:'my',talent:{group:'mysticism',disciplines:['mysticism'],profile:'C'}}},historicalTraining:{elder:{fact:'fact-elder',steps:h.steps}}});
 const o=author(s,b);assert.equal(o.result.status,'committed',JSON.stringify(o.result));validate(o.state);assert.equal(o.state.covenant.elder.proofs.length,1);assert.ok(o.state.covenant.elder.open.includes('facet-8'));assert.equal(o.state.actors.spirit.mana,100);assert.equal(o.state.spiritMessages?.elder,undefined);assert.equal(o.state.mysticism.elder.proofs.length,0);assert.equal(o.state.mysticism.elder.assessed,true);assert.equal(o.state.time,s.time);
 const blocked=structuredClone(b);blocked.targets.receive={location:'yard',progress:0,covenant:{law:'cv',kind:'receive-communion',subject:'spirit',seconds:30,dc:1}};blocked.historicalTraining.elder.steps.push({targetId:'receive',attempts:1});assert.equal(author(s,blocked).result.status,'rejected');
});

function historyPeer(b,id,origin='mortal'){
 const p=structuredClone(b.actors.elder);p.living.name=id;p.living.origin=origin;p.knowledge=['fact-'+id];b.actors[id]=p;
 b.entities['person-'+id]={kind:'person',name:id,summary:'Independent historical participant',links:[{kind:'actor',id}]};
 b.facts['fact-'+id]={entityId:'person-'+id,text:'Independent prior life of '+id,kind:'fact',discovery:'narrative'};b.lifecycles[id]={ageSeconds:40*YEAR};return p;
}
const responseGoal=(id,intent,priority=70,requiresKnowledge)=>({id,targetId:id,intent,motive:'duty',priority,repeat:false,done:false,...(requiresKnowledge?{requiresKnowledge}:{})});
const at=(targetId,phase,attempts=1)=>({targetId,phase,attempts});
const answerAt=phase=>({phase,respond:true,attempts:1});
function sacredHistory(refuse=false){
 const b=person(),patron=historyPeer(b,'patron','divine');
 b.entities.shrine={kind:'site',name:'Shrine',summary:'Historical religious site',links:[]};b.facts['fact-shrine']={entityId:'shrine',text:'A known shrine',kind:'fact',discovery:'narrative'};
 b.actors.elder.knowledge.push('fact-shrine');patron.knowledge.push('fact-shrine');
 const targets={},add=(id,kind,extra={})=>targets[id]={location:'yard',progress:0,mysticism:{law:'my',kind,seconds:6,dc:1,site:'shrine',...extra}};
 add('petition','petition',{purpose:'communion'});add('answer','answer',{subject:'elder'});add('decline','decline',{subject:'elder'});add('commune','commune');add('consecrate','consecrate');add('prepare','prepare-rite',{amount:3});add('blessing-petition','petition',{purpose:'benediction'});add('bless','benediction');
 patron.agency.goals=[responseGoal('answer','cultivate-mysticism',refuse?5:90),responseGoal('decline','cultivate-mysticism',refuse?90:5)];
 patron.agency.goals[0].repeat=true;
 Object.assign(b,{targets,divinities:{patron:{origin:'traditional'}},mysticismSites:{shrine:{law:'my',patron:'patron',location:'yard',fact:'fact-shrine'}},mysticismEnroll:{elder:{law:'my',talent:{group:'mysticism',disciplines:['mysticism'],profile:'C'}}},historicalTraining:{elder:{fact:'fact-elder',steps:[at('petition',1),at('commune',3),at('consecrate',4),at('prepare',5,3),at('blessing-petition',6),at('bless',8)]},patron:{fact:'fact-patron',steps:[answerAt(2),answerAt(7)]}}});return b;
}
test('shared historical sacred progress resolves independent approval or refusal; no free current blessing',async()=>{
 const {candidateMysticismLaw}=await import('./mysticism.mjs'),s=setup(),b=sacredHistory();b.mysticismLaws={my:candidateMysticismLaw()};
 const o=author(s,b);assert.equal(o.result.status,'committed',JSON.stringify(o.result));validate(o.state);assert.equal(o.state.mysticism.elder.proofs.length,3);assert.equal(o.state.mysticismBlessings?.elder,undefined);assert.equal(o.state.mysticismRequests?.elder,undefined);assert.equal(o.state.time,s.time);assert.equal(o.state.divinities.patron.dp,0);assert.equal(o.result.world.historicalTraining.patron.sessions[0].responseGoal,'answer');assert.deepEqual(o.state.actors.a,s.actors.a);
 const no=sacredHistory(true);no.mysticismLaws=b.mysticismLaws;const refused=author(s,no);assert.equal(refused.result.status,'committed',JSON.stringify(refused.result));assert.equal(refused.state.mysticism.elder.proofs.length,0);assert.equal(refused.result.world.historicalTraining.patron.sessions[0].responseGoal,'decline');
 const forced=structuredClone(b);forced.historicalTraining.patron.steps=[at('answer',2)];assert.equal(author(s,forced).result.status,'rejected');
 const late=structuredClone(b);late.targets.pause={location:'yard',progress:0,healthCare:{kind:'rest',hp:0,cost:0,seconds:1800,uses:1,manaRecovery:{amount:25,ceiling:100}}};late.historicalTraining.elder.steps.splice(1,0,at('pause',1));const expired=author(s,late);assert.equal(expired.result.status,'committed',JSON.stringify(expired.result));assert.equal(expired.state.mysticism.elder.proofs.length,0);assert.equal(expired.result.world.historicalTraining.patron.sessions[0].reason,'no-feasible-response');
 const hidden=structuredClone(b);hidden.actors.patron.agency.goals=hidden.actors.patron.agency.goals.map(g=>({...g,requiresKnowledge:'unknown-fact'}));const ignorant=author(s,hidden);assert.equal(ignorant.result.status,'committed',JSON.stringify(ignorant.result));assert.equal(ignorant.state.mysticism.elder.proofs.length,0);
});
test('historical communion requires a separately motivated spirit and actual known shareable information',async()=>{
 const {candidateCovenantLaw}=await import('./covenant.mjs'),s=setup(),b=person(),p=historyPeer(b,'spirit'),h=historyBuilder('covenant','cv'),{add,recover}=h;
 p.knowledge.push('fact-song');p.agency.shareable=['fact-song'];p.agency.goals=[responseGoal('offer','cultivate-covenant')];
 b.facts['fact-song']={entityId:'person-spirit',text:'An old resonance teaching.',kind:'fact',discovery:'narrative'};
 add('perceive','perceive-spirit',{subject:'spirit',dc:1});
 for(let i=1;i<=8;i++){recover();add('regulate','regulate',{amount:4,dc:1},2);add('resonate','resonate',{amount:4,dc:1},2);add('facet-'+i,'open-position',{subject:'facet-'+i,dc:1});}
 recover();add('study','study',{subject:'communication',effort:6,dc:1});add('regulate','regulate',{amount:4,dc:1},2);add('resonate','resonate',{amount:4,dc:1},2);
 h.targets.offer={location:'yard',progress:0,covenant:{law:'cv',kind:'offer-communion',subject:'elder',fact:'fact-song',seconds:8,dc:1}};
 h.targets.receive={location:'yard',progress:0,covenant:{law:'cv',kind:'receive-communion',subject:'spirit',seconds:8,dc:1}};
 Object.assign(b,{targets:h.targets,spirits:{spirit:{fact:'fact-spirit',axis:1,nature:'wind'}},covenantLaws:{cv:candidateCovenantLaw()},covenantEnroll:Object.fromEntries(['elder','spirit'].map(id=>[id,{law:'cv',talent:{group:'covenant',disciplines:['covenant'],profile:'C'}}])),historicalTraining:{elder:{fact:'fact-elder',steps:[...h.steps,at('receive',3)]},spirit:{fact:'fact-spirit',steps:[at('perceive',1),answerAt(2)]}}});
 const o=author(s,b);assert.equal(o.result.status,'committed',JSON.stringify(o.result));validate(o.state);assert.deepEqual(o.state.covenant.elder.proofs,['perception','communion'],JSON.stringify({native:o.state.covenant.elder,peer:o.result.world.historicalTraining.spirit.sessions,last:o.result.world.historicalTraining.elder.sessions.slice(-6)}));assert.ok(o.state.actors.elder.knowledge.includes('fact-song'));assert.equal(o.state.spiritMessages?.elder,undefined);assert.equal(o.state.time,s.time);
 const no=structuredClone(b);no.actors.spirit.agency.shareable=[];const denied=author(s,no);assert.equal(denied.result.status,'committed',JSON.stringify(denied.result));assert.deepEqual(denied.state.covenant.elder.proofs,['perception']);assert.ok(!denied.state.actors.elder.knowledge.includes('fact-song'));
});

test('historical divine domain recognition is a separately chosen custodian response and a paid native proof',async()=>{
 const {candidateGodhoodLaw}=await import('./godhood.mjs'),s=setup(),b=person(),custodian=historyPeer(b,'custodian','divine'),h=historyBuilder('godhood','gd'),{add,proof}=h;
 b.actors.elder.living.origin='divine';b.actors.elder.knowledge.push('fact-spring','fact-hearth');custodian.knowledge.push('fact-hearth');
 for(const id of ['spring','hearth']){b.entities[id]={kind:'site',name:id,summary:'Historical divine site',links:[]};b.facts['fact-'+id]={entityId:id,text:'A known divine site.',kind:'fact',discovery:'narrative'};}
 add('draw','draw-essence',{subject:'spring',amount:100000,dc:1},3);add('spark','ignite-spark',{dc:1});
 for(const k of ['axis-identity','axis-essence','channel-1','channel-2','node-1','node-2','essence-1']){add('draw','draw-essence',{subject:'spring',amount:100000,dc:1});add('open-'+k,'open-position',{subject:k,dc:1});}
 add('stabilize','stabilize-circulation',{dc:1});add('draw','draw-essence',{subject:'spring',amount:100000,dc:1},5);
 for(const k of ['axis-domain','facet-1','channel-3','node-3']){add('draw','draw-essence',{subject:'spring',amount:100000,dc:1});add('open-'+k,'open-position',{subject:k,dc:1});}
 add('draw','draw-essence',{subject:'spring',amount:100000,dc:1},5);
 h.targets.petition={location:'yard',progress:0,godhood:{law:'gd',kind:'petition-domain',subject:'hearth',seconds:6,dc:1}};
 for(const [id,kind] of [['ack','acknowledge-domain'],['refuse','decline-domain']])h.targets[id]={location:'yard',progress:0,godhood:{law:'gd',kind,subject:'hearth',claimant:'elder',seconds:6,dc:1}};
 proof('domain-proof',{godhoodUse:{law:'gd',domain:'hearth',mode:'domain'}});h.steps.pop();
 h.targets['domain-proof'].context.seconds=6;
 custodian.agency.goals=[responseGoal('ack','cultivate-godhood',90),responseGoal('refuse','cultivate-godhood',5)];
 const steps=[...h.steps,at('petition',1),at('domain-proof',3)];
 for(const k of ['axis-anchoring','channel-4','node-4','interface-1','anchor-1']){
  steps.push(at('draw',4,8));h.targets['open-'+k]={location:'yard',progress:0,godhood:{law:'gd',kind:'open-position',subject:k,seconds:30,dc:1}};steps.push(at('open-'+k,4));
 }
 h.targets.anchor={location:'yard',progress:0,godhood:{law:'gd',kind:'anchor-existence',subject:'hearth',seconds:30,dc:1}};steps.push(at('draw',4,8),at('anchor',4));
 Object.assign(b,{targets:h.targets,divinities:{elder:{origin:'traditional'},custodian:{origin:'traditional'}},divineFirmamentLaws:{gd:candidateGodhoodLaw()},divineFirmamentEnroll:{elder:{law:'gd',talent:{group:'divine',disciplines:['godhood'],profile:'C'}}},divineEssenceSources:{spring:{law:'gd',location:'yard',fact:'fact-spring',capacity:1000000}},divineDomains:{hearth:{law:'gd',location:'yard',fact:'fact-hearth',concept:'hearth',custodian:'custodian'}},historicalTraining:{elder:{fact:'fact-elder',steps},custodian:{fact:'fact-custodian',steps:[answerAt(2)]}}});
 const o=author(s,b);assert.equal(o.result.status,'committed',JSON.stringify(o.result));validate(o.state);assert.equal(o.state.divineFirmaments.elder.proofs.length,4,JSON.stringify({native:o.state.divineFirmaments.elder,peer:o.result.world.historicalTraining.custodian.sessions,last:o.result.world.historicalTraining.elder.sessions.slice(-10)}));assert.equal(o.state.divineFirmaments.elder.domain,'hearth');assert.equal(o.state.divineFirmaments.elder.claim.status,'spent');assert.equal(o.state.divinities.elder.dp,0);assert.equal(o.state.time,s.time);
 const refused=structuredClone(b);refused.actors.custodian.agency.goals[0].priority=1;refused.actors.custodian.agency.goals[1].priority=99;const no=author(s,refused);assert.equal(no.result.status,'committed',JSON.stringify(no.result));assert.equal(no.state.divineFirmaments.elder.proofs.length,2);assert.equal(no.state.divineFirmaments.elder.domain,undefined);assert.equal(no.result.world.historicalTraining.custodian.sessions[0].responseGoal,'refuse');
});

test('historical intercession earns the fourth sacred proof only when the independent recipient accepts',async()=>{
 const {candidateMysticismLaw}=await import('./mysticism.mjs'),s=setup(),b=sacredHistory(),recipient=historyPeer(b,'recipient');b.mysticismLaws={my:candidateMysticismLaw()};
 const add=(id,kind,extra={})=>b.targets[id]={location:'yard',progress:0,mysticism:{law:'my',kind,seconds:6,dc:1,site:'shrine',...extra}};
 add('intercession-petition','petition',{purpose:'intercession',beneficiary:'recipient'});add('intercession','offer-intercession');add('accept','accept-intercession');add('reject','decline-intercession');
 b.historicalTraining.elder.steps.push(at('prepare',9,3),at('intercession-petition',10),at('intercession',12));b.historicalTraining.patron.steps.push(answerAt(11));
 recipient.agency.goals=[responseGoal('accept','cultivate-mysticism',90),responseGoal('reject','cultivate-mysticism',5)];b.historicalTraining.recipient={fact:'fact-recipient',steps:[answerAt(13)]};
 const o=author(s,b);assert.equal(o.result.status,'committed',JSON.stringify(o.result));validate(o.state);assert.deepEqual(o.state.mysticism.elder.proofs,['Communion','Consecration','Benediction','Intercession']);assert.equal(o.state.mysticismBlessings?.recipient,undefined);assert.equal(o.state.time,s.time);
 const refusal=structuredClone(b);refusal.actors.recipient.agency.goals[0].priority=5;refusal.actors.recipient.agency.goals[1].priority=90;const no=author(s,refusal);assert.equal(no.result.status,'committed',JSON.stringify(no.result));assert.equal(no.state.mysticism.elder.proofs.length,3);assert.equal(no.result.world.historicalTraining.recipient.sessions[0].responseGoal,'reject');
});
function pactHistory(law){
 const b=person(),peer=historyPeer(b,'spirit'),targets={},steps=[],spiritSteps=[];
 const make=(id,kind,extra={},seconds=8)=>{targets[id]??={location:'yard',progress:0,covenant:{law:'cv',kind,seconds,dc:1,...extra}};return id;};
 targets.rest={location:'yard',progress:0,healthCare:{kind:'rest',hp:0,cost:0,seconds:1800,uses:1,manaRecovery:{amount:25,ceiling:100}}};
 const step=(q,id,phase,attempts=1)=>q.push(at(id,phase,attempts));
 const rest=(q,p)=>step(q,'rest',p,4);
 const regulate=make('regulate','regulate',{amount:4}),resonate=make('resonate','resonate',{amount:4});
 const refill=(q,p,restFirst=true,count=4)=>{if(restFirst)rest(q,p);step(q,regulate,p,3);step(q,resonate,p,count);step(q,regulate,p,3);};
 const open=(k,p)=>{refill(steps,p);step(steps,make('open-'+k,'open-position',{subject:k}),p);};
 const study=(k,p)=>{refill(steps,p);step(steps,make('study-'+k,'study',{subject:k,effort:6}),p);};
 peer.knowledge.push('fact-song','fact-pact1','fact-pact2');peer.agency.shareable=['fact-song'];b.actors.elder.knowledge.push('fact-pact1','fact-pact2');
 b.facts['fact-song']={entityId:'person-spirit',text:'A known spiritual teaching.',kind:'fact',discovery:'narrative'};
 for(const id of ['pact1','pact2']){b.entities[id]={kind:'covenant',name:id,summary:'Historical mutual agreement',links:[]};b.facts['fact-'+id]={entityId:id,text:'The actual known terms.',kind:'fact',discovery:'narrative'};}
 const perceive=make('perceive','perceive-spirit',{subject:'spirit'});step(steps,perceive,0);step(spiritSteps,perceive,0);
 for(let i=1;i<=8;i++)open('facet-'+i,0);study('communication',0);refill(steps,0);
 make('offer','offer-communion',{subject:'elder',fact:'fact-song'});peer.agency.goals.push(responseGoal('offer','cultivate-covenant',100));spiritSteps.push(answerAt(1));
 step(steps,make('receive','receive-communion',{subject:'spirit'}),2);
 for(let i=1;i<=8;i++)open('axis-'+i,3);for(const j of [1,2,3,4,5,6,7,8,13])open('channel-'+j,3);
 study('resonance',3);refill(steps,3);step(steps,make('attune','attune-spirit',{subject:'spirit'}),3);
 for(const j of [1,2,3,4,5,6,7,8,13])open('node-'+j,3);open('chamber-1',3);study('reciprocity',3);refill(steps,3);
 for(const id of ['pact1','pact2']){
  for(const kind of ['offer-pact','accept-pact','seal-pact','withdraw-pact','contribute-resonance','settle-pact'])make(kind+'-'+id,kind,{subject:id});
  peer.agency.goals.push(responseGoal('accept-pact-'+id,'cultivate-covenant',80),responseGoal('contribute-resonance-'+id,'cultivate-covenant',70));
 }
 step(steps,'offer-pact-pact1',4);spiritSteps.push(answerAt(5));step(steps,'seal-pact-pact1',6);step(steps,'withdraw-pact-pact1',6);
 for(let i=1;i<=8;i++)open('link-'+i,7);study('harmony',7);refill(steps,7);refill(spiritSteps,7);
 // Both reserves need room for incoming resonance. Pay the seal first,
 // transfer to the spirit only after it has made its own contribution.
 step(steps,'offer-pact-pact2',8);spiritSteps.push(answerAt(9));step(steps,'seal-pact-pact2',10);spiritSteps.push(answerAt(11));step(steps,'contribute-resonance-pact2',12);
 targets.harmony={location:'yard',progress:0,context:{actorId:'elder',description:'Demonstrate fulfilled mutual resonance.',seconds:4,cost:1,dc:1,uses:1,requiresKnowledge:[],successFacts:[]},covenantUse:{law:'cv',pact:'pact2'}};
 step(steps,'harmony',12);rest(steps,13);step(steps,'settle-pact-pact2',14);
 Object.assign(b,{targets,spirits:{spirit:{fact:'fact-spirit',axis:1,nature:'wind'}},covenantLaws:{cv:law},covenantEnroll:Object.fromEntries(['elder','spirit'].map(id=>[id,{law:'cv',talent:{group:'covenant',disciplines:['covenant'],profile:'C'}}])),covenantPacts:Object.fromEntries(['pact1','pact2'].map(id=>[id,{law:'cv',initiator:'elder',spirit:'spirit',fact:'fact-'+id,duration:240,terms:{initiator:3,spirit:4}}])),historicalTraining:{elder:{fact:'fact-elder',steps},spirit:{fact:'fact-spirit',steps:spiritSteps}}});
 return b;
}
test('historical Covenant reaches Harmonic Channeling through independent paid pacts and closes the expired agreement at epoch zero',async()=>{
 const {candidateCovenantLaw}=await import('./covenant.mjs'),s=setup(),b=pactHistory(candidateCovenantLaw());
 const o=author(s,b);assert.equal(o.result.status,'committed',JSON.stringify(o.result));validate(o.state);
 assert.deepEqual(o.state.covenant.elder.proofs,['perception','communion','attunement','binding','harmony'],JSON.stringify({native:o.state.covenant.elder,pacts:o.state.covenantPacts,peer:o.result.world.historicalTraining.spirit.sessions,last:o.result.world.historicalTraining.elder.sessions.slice(-14)}));
 assert.equal(o.state.covenantPacts.pact1.state.status,'withdrawn');assert.equal(o.state.covenantPacts.pact2.state.status,'closed');assert.equal(o.state.covenantPacts.pact2.state.until,s.time);assert.deepEqual(o.state.covenantPacts.pact2.state.paid,{initiator:3,spirit:4});assert.equal(o.state.time,s.time);assert.deepEqual(o.state.actors.a,s.actors.a);
 const no=structuredClone(b);no.actors.spirit.agency.goals=no.actors.spirit.agency.goals.filter(g=>g.targetId!=='accept-pact-pact2');const denied=author(s,no);assert.equal(denied.result.status,'committed',JSON.stringify(denied.result));assert.equal(denied.state.covenant.elder.proofs.length,4);assert.equal(denied.state.covenantPacts.pact2.state.status,'offered');
});

test('opening curriculum discovers only actual local personal training, with ordinary prerequisites',()=>{
 const initial=setup(),o=author(initial,arcane());assert.equal(o.result.status,'committed',JSON.stringify(o.result));const s=o.state;
 const options=registeredOpeningTraining(s,'yard','arcane','ac');assert.ok(options.some(t=>t.targetId==='ignite'));assert.ok(options.some(t=>t.targetId==='circle-5'));
 assert.equal(registeredOpeningTraining(s,'elsewhere','arcane','ac').length,0);
 assert.equal(openingTrainingReady(s,'a','ignite','arcane','ac','player'),false);
 assert.equal(openingTrainingReady(s,'elder','ignite','arcane','ac','world'),false);
 assert.deepEqual(registeredOpeningTraining({...s,targets:{...s.targets,secret:{...s.targets.ignite,secret:'private'}}},'yard','arcane','ac'),options);
 validate(s);
});

test('contextual highland exhibition: two newly registered working practitioners bring directly authored histories and native repertoires',async(ctx)=>{
 const {mortalBody}=await import('./species.mjs'),{meridians}=await import('./martial-mc01.mjs');
 let s=setup(true);
 const {withArcaneRefinement}=await import('./arcane-refinement.mjs');
 const foundation=martialProductionFoundation(),law='foundation-martial';
 const lawRegistration=resolve(s,request(s,foundation,'exhibition-law'),'gm');assert.equal(lawRegistration.result.status,'committed',JSON.stringify(lawRegistration.result));s=lawRegistration.state;
 const b=person(),mage=b.actors.elder;mage.living=mortalBody('Neris Copperlight','human');mage.attribute=32;mage.proficiency=3;
 const escort={...structuredClone(mage),attribute:31,proficiency:4,living:mortalBody('Dorran Flintbridge','dwarf')};
 mage.knowledge=['fact-elder','fact-escort','fact-apprentice','fact-forge','fact-rules'];escort.knowledge=['fact-escort','fact-elder','fact-hall','fact-road','fact-rules'];
 const disposition=(ambition,diligence,caution,compassion)=>({ambition,diligence,caution,compassion,sociability:45});
 mage.agency.personality=disposition(48,82,76,65);escort.agency.personality=disposition(72,70,35,55);
 for(const [actor,x] of [[mage,0],[escort,3]]){
  Object.assign(actor.living.health,{stamina:100,maxStamina:100});
  actor.combatCoordinates={location:'yard',x,y:0};actor.agency.combatTactics=true;actor.agency.routine={interval:1,nextAt:0};
 }
 b.actors.escort=escort;b.lifecycles.elder.ageSeconds=29*YEAR;b.lifecycles.escort={ageSeconds:52*YEAR};
 b.entities['elder']={kind:'person',name:mage.living.name,summary:'Copper Tarn workshop heat specialist trained by the local glassworkers.',links:[{kind:'actor',id:'elder'}]};
 b.entities['escort']={kind:'person',name:escort.living.name,summary:'Independent road escort and former hall student.',links:[{kind:'actor',id:'escort'}]};
 b.entities['practice-yard']={kind:'site',name:'Highland guild exhibition yard',summary:'Trade association exhibition; nonlethal controlled bouts, voluntary withdrawal.',links:[]};
 const fact=(entityId,text)=>({entityId,text,kind:'fact',discovery:'narrative'});
 b.facts['fact-elder']=fact('elder','A forge specialist seeks work maintaining alloy temperatures; accepts an exhibition to demonstrate precision.');
 b.facts['fact-apprentice']=fact('elder','At seventeen, apprenticed to a glassworker and learned the shared heat and light formulas.');
 b.facts['fact-forge']=fact('elder','At twenty-four, qualified for independent forge heating; adapted a focused heat formula for careful work.');
 b.facts['fact-escort']=fact('escort','A mineral-road escort accepts the exhibition to demonstrate restraint and defend his professional reputation.');
 b.facts['fact-hall']=fact('escort','At twenty-six, studied tissue tempering and a reinforcement method in a local martial hall.');
 b.facts['fact-road']=fact('escort','At thirty-five, earned a road escort qualification through caravan service.');
 b.facts['fact-rules']=fact('practice-yard','The two adults agree to a nonlethal exhibition, without weapons; either can withdraw. The attendant ends the exhibition after three minutes if neither has conceded or been incapacitated.');
 b.accounts=['elder','escort'];b.items={'heat-tongs':{name:'Forge tongs',kind:'tool'},'road-kit':{name:'Caravan repair kit',kind:'tool'}};b.stocks={elder:{},escort:{}};
 b.professions={'forge-heating':{skills:['thermal-control'],qualifications:['forge-license'],levels:[{cp:0,title:'Apprentice'},{cp:20,title:'Heat specialist'}]},'road-escort':{skills:['caravan-protection'],qualifications:['escort-license'],levels:[{cp:0,title:'Trainee'},{cp:20,title:'Escort'}]}};
 b.backgrounds={elder:{events:[{fact:'fact-apprentice',ageSeconds:17*YEAR},{fact:'fact-forge',ageSeconds:24*YEAR}],careers:{'forge-heating':{fact:'fact-forge',record:{cp:28,skills:['thermal-control'],qualifications:['forge-license'],reputation:12}}},proofs:[]},escort:{events:[{fact:'fact-hall',ageSeconds:26*YEAR},{fact:'fact-road',ageSeconds:35*YEAR}],careers:{'road-escort':{fact:'fact-road',record:{cp:37,skills:['caravan-protection'],qualifications:['escort-license'],reputation:18}}},proofs:[]}};
 // Author the two established personal histories directly. No historical
 // action simulation or reroll to obtain the desired character.
 const ac=withArcaneRefinement(candidateArcaneLaw(3)),ml=foundation.martialLaws[law];
 b.arcaneLaws={ac};b.arcaneEnroll={elder:{law:'ac',talent:{group:'arcane',disciplines:['arcane']}}};
 b.arcaneSpells={
  'spell-1':{law:'ac',name:'Foundry Lance',components:['flame','lance'],seconds:2,manual:'fact-apprentice'},
  'spell-2':{law:'ac',name:'Copper Thread',components:['flame','lance','focus'],seconds:2,manual:'fact-forge'},
  lamp:{law:'ac',name:'Glassworkers Light',components:['light','lance'],seconds:2,manual:'fact-apprentice'}
 };
 b.martialEnroll={escort:{law,talent:{group:'martial',disciplines:['martial']}}};
 b.martialTechniques={'hall-brace':{law,name:'Flintbridge Bracing Method',pathways:[meridians[0]],sea:false,benchmark:12,vitalCost:3,modifier:2,applications:['reinforcement'],knowledge:'fact-hall'}};
 b.historicalAttainment={
  elder:{fact:'fact-elder',mana:120,stock:{'heat-tongs':1},native:{arcane:{circle:1,learnedSpells:Object.keys(b.arcaneSpells)}}},
  escort:{fact:'fact-escort',stock:{'road-kit':1},native:{martial:{realm:6,meridians:1,vital:45,learnedTechniques:['hall-brace']}}}
 };
 const registered=author(s,b);assert.equal(registered.result.status,'committed',JSON.stringify(registered.result));let n=registered.state;
 assert.equal(n.time,s.time);assert.equal(n.revision,s.revision+1);assert.equal(registered.result.world.historicalTraining,undefined);
 assert.equal(n.arcane.elder.circle,1);assert.equal(mcRealm(n.martial.escort),6);
 assert.equal(n.martial.escort.depth.techniques['hall-brace'].proven,true);
 assert.ok(['spell-1','spell-2','lamp'].every(id=>n.arcane.elder.spells[id]?.proven));
 assert.equal(n.goods.stocks.elder['heat-tongs'],1);assert.equal(n.goods.stocks.escort['road-kit'],1);
 // Vital Awakening is now substantially supernatural. The exhibition
 // still limits applied force through the existing explicit force cap.
 assert.equal(n.actors.escort.living.health.maxStamina,880);assert.ok(n.actors.escort.living.health.maxHp>1100);
 const replay=author(n,{historicalAttainment:{escort:b.historicalAttainment.escort}});assert.equal(replay.result.status,'rejected');
 const impossible=structuredClone(b);impossible.historicalAttainment.elder.native.arcane.circle=3;
 const rejected=author(s,impossible);assert.equal(rejected.result.status,'rejected');assert.equal(rejected.state,s);
 const targets={},goals={elder:[],escort:[]};
 const add=(id,actorId,combat,seconds,cost,extra={},priority=45)=>{
  targets[id]={location:'yard',progress:0,context:{actorId,description:id,dc:1,cost,seconds,uses:1,requiresKnowledge:['fact-rules'],successFacts:[]},combat:{repeatable:true,...combat},...extra};
  goals[actorId].push({id,targetId:id,intent:'attempt',motive:'survival',priority,repeat:true,done:false});
 };
 for(const [id,seconds] of [['spell-1',3],['spell-2',5]])add('cast-'+id,'elder',{kind:'strike',opponent:'escort',damage:1,damageKind:'magical',scaling:'native',tempo:seconds===3?'quick':'committed'},seconds,0,{arcaneUse:{spell:id,application:'heat'}});
 add('controlled-strike','escort',{kind:'strike',opponent:'elder',damage:7,damageKind:'kinetic',forceCap:1,tempo:'committed'},5,1,{},55);
 add('body-reinforcement','escort',{kind:'reinforce',reinforcement:true,requires:['movement','reinforcement']},2,1,{martialUse:{law,technique:'hall-brace',application:'reinforcement'}},42);
 // The open exhibition yard is a known local corridor. Supply actual
 // feasible advance and withdrawal actions rather than expecting the GM
 // or an unrelated scheduler to invent movement through unknown terrain.
 for(const [id,actor,from,to] of [['escort-advance','escort',3,1],['escort-follow','escort',1,0],['mage-withdraw','elder',0,-2]]){
  add(id,actor,{kind:'reposition',from:{x:from,y:0},to:{x:to,y:0},requires:['movement']},1,1);
 }
 for(const [id,opponent] of [['elder','escort'],['escort','elder']]){
  add(id+'-brace',id,{kind:'guard',mode:'brace'},2,1,{},25);
  add(id+'-surrender',id,{kind:'control',mode:'surrender',opponent,requires:[]},1,0,{},0);
 }
 const scene=resolve(n,request(n,{targets},'exhibition-scene'),'gm');assert.equal(scene.result.status,'committed',JSON.stringify(scene.result));n=scene.state;
 // These are the two participants' pre-existing intentions, not choices
 // made between strikes. The scheduler chooses from them on each due turn.
 for(const id of ['elder','escort'])n.actors[id].agency.goals=goals[id].filter(g=>!g.id.endsWith('-surrender'));
 validate(n);
 const start=n.time,deadline=start+180,receipts=[];
 const status=()=>['elder','escort'].find(id=>!n.actors[id].living.health.hp||n.actors[id].combatSurrender||n.actors[id].location!=='yard');
 const record=id=>({health:n.actors[id].living.health,mana:n.actors[id].mana,coordinates:n.actors[id].combatCoordinates,surrender:n.actors[id].combatSurrender,vital:n.martial?.[id]?.vital});
 const initial=Object.fromEntries(['elder','escort'].map(id=>[id,record(id)]));
 for(let i=0;i<240&&n.time<deadline&&!status();i++){
  const out=resolveScheduledNpcTurn(n,'world',{focusActor:'a',completeBy:deadline});
  if(!out){const wait=resolve(n,{requestId:'observe-'+n.revision,campaignId:n.campaignId,expectedRevision:n.revision,rulesVersion:n.rulesVersion,actorId:'a',intent:'wait',targetId:'wait-1'},'player');assert.equal(wait.result.status,'committed');n=wait.state;continue;}
  assert.equal(out.result.status,'committed',JSON.stringify(out.result));receipts.push({time:out.state.time,action:out.result.npcAction,combat:out.result.combat,mana:out.result.manaDelta,stamina:out.result.staminaDelta});n=out.state;validate(n);
 }
 assert.ok(receipts.length>1);assert.ok(receipts.some(x=>x.combat?.kind==='strike'));
 assert.ok(receipts.some(x=>x.combat?.kind==='reposition'&&x.combat.moved),JSON.stringify(receipts.map(x=>x.action.targetId)));
 assert.ok(receipts.some(x=>x.action.targetId==='controlled-strike'),JSON.stringify(receipts.map(x=>x.action.targetId)));
 assert.ok(status()||n.time===deadline,'Exhibition stopped before agreed endpoint');
 assert.deepEqual(n.actors.a.living,s.actors.a.living);assert.equal(n.lifecycles.elder.death,undefined);assert.equal(n.lifecycles.escort.death,undefined);
 ctx.diagnostic(JSON.stringify({encounter:'highland-exhibition',attainment:{elder:n.arcane.elder.circle,escort:mcRealm(n.martial.escort)},potential:Object.fromEntries(['elder','escort'].map(id=>[id,n.actors[id].living.development.potential])),historicalAttainment:registered.result.world.historicalAttainment,elapsed:n.time-start,endpoint:status()??'time-limit',initial,receipts,final:Object.fromEntries(['elder','escort'].map(id=>[id,record(id)]))}));
});

test('direct established Martial Intent Manifestation expands native anatomy with no historical training',()=>{
 let s=setup();s.embodiedAscension=true;
 const f=resolve(s,request(s,martialProductionFoundation(),'direct-law'),'gm');assert.equal(f.result.status,'committed',f.result.detail);s=f.state;
 const b={...person(),martialEnroll:{elder:{law:'foundation-martial',talent:{group:'martial',disciplines:['martial'],profile:'F'}}},historicalAttainment:{elder:{fact:'fact-elder',native:{martial:{realm:18,vital:100}}}}};
 const q=request(s,b),out=resolve(s,q,'gm');assert.equal(out.result.status,'committed',out.result.detail);
 const n=out.state;validate(n);assert.equal(mcRealm(n.martial.elder),18);assert.ok(n.martial.elder.open.length>=492);assert.equal(n.martial.elder.depth.techniques['mc-manifestation'].proven,true);assert.ok(n.actors.elder.living.health.maxHp>200);assert.equal(n.time,s.time);assert.equal(n.revision,s.revision+1);assert.deepEqual(n.actors.a,s.actors.a);assert.deepEqual(resolve(n,q,'gm'),{state:n,result:out.result});
 const bad=structuredClone(b);bad.historicalAttainment.elder.native.martial.realm=24;assert.equal(author(s,bad).result.status,'rejected');
});
test('direct Fifth Circle arcanist derives anatomy and chosen repertoire without rolls',()=>{
 const s=setup(),b=arcane();delete b.historicalTraining;delete b.targets;
 b.historicalAttainment={elder:{fact:'fact-elder',mana:200,native:{arcane:{circle:5,learnedSpells:Object.keys(b.arcaneSpells)}}}};
 const out=author(s,b);assert.equal(out.result.status,'committed',out.result.detail);const n=out.state;
 assert.equal(n.arcane.elder.circle,5);assert.equal(n.arcane.elder.open.length,26);assert.equal(Object.keys(n.arcane.elder.spells).length,5);assert.equal(n.rng,s.rng);assert.equal(n.time,s.time);assert.equal(out.result.world.historicalTraining,undefined);
 const bad=structuredClone(b);bad.historicalAttainment.elder.native.arcane.learnedSpells=['spell-1'];assert.equal(author(s,bad).result.status,'rejected');
});
test('direct Soul Refinement derives personal structures and reserves without practice',async()=>{
 const {candidateSoulLaw}=await import('./soul.mjs'),s=setup(),b={...person(),soulLaws:{sc:candidateSoulLaw()},soulEnroll:{elder:{law:'sc',talent:{group:'soul',disciplines:['soul'],profile:'C'}}},historicalAttainment:{elder:{fact:'fact-elder',native:{soul:{stage:8,su:20,essence:12}}}}};
 const out=author(s,b);assert.equal(out.result.status,'committed',out.result.detail);validate(out.state);assert.equal(out.state.souls.elder.proofs.at(-1),'refine');assert.equal(out.state.souls.elder.su,20);assert.equal(out.state.time,0);assert.equal(out.state.rng,s.rng);
});
test('ordinary established person can begin with coherent personal possessions and money',()=>{
 const s=setup(),b={...person(),accounts:['elder'],items:{tool:{name:'Workshop tools',kind:'tool'}},stocks:{elder:{}},historicalAttainment:{elder:{fact:'fact-elder',stock:{tool:1},coins:30}}};
 const out=author(s,b);assert.equal(out.result.status,'committed',out.result.detail);assert.deepEqual(out.state.goods.stocks.elder,{tool:1});assert.equal(out.state.economy.balances.elder,30);assert.equal(out.state.time,s.time);assert.deepEqual(out.state.actors.a,s.actors.a);
 assert.equal(resolve(out.state,request(out.state,{historicalAttainment:b.historicalAttainment},'again'),'gm').result.status,'rejected');
});

test('direct Runic artisan brings personally chosen designs and a historical inscription',async()=>{
 const {candidateRunicLaw}=await import('./runic.mjs'),s=setup(),b=person(),law=candidateRunicLaw();
 law.materials.slate={tolerance:40,durability:20,families:['thermal','light','structure']};
 b.items={slate:{name:'Slate',kind:'material'}};
 b.entities.heater={kind:'site',name:'Workshop heater',summary:'An established personal work.',links:[{kind:'actor',id:'elder'}]};
 Object.assign(b,{runicLaws:{ra:law},runicPatterns:{warm:{law:'ra',name:'Warm slate',glyphs:['thermal-warm'],material:'slate'}},runicSites:{heater:{location:'yard',pattern:'warm'}},runicEnroll:{elder:{law:'ra'}},historicalAttainment:{elder:{fact:'fact-elder',native:{runic:{order:5,learnedPatterns:['warm'],inscriptions:{heater:{integrity:12}}}}}}});
 const o=author(s,b);assert.equal(o.result.status,'committed',o.result.detail);validate(o.state);assert.equal(o.state.runic.elder.order,5);assert.equal(o.state.runicArtifacts.heater.owner,'elder');assert.equal(o.state.runicArtifacts.heater.integrity,12);assert.equal(o.state.time,0);
 const noArtifact=structuredClone(b);delete noArtifact.historicalAttainment.elder.native.runic.inscriptions;delete noArtifact.runicSites;delete noArtifact.entities.heater;const n=author(s,noArtifact);assert.equal(n.result.status,'committed',n.result.detail);assert.equal(n.state.runic.elder.order,5);assert.equal(n.state.runicArtifacts?.heater,undefined);const invalid=structuredClone(n.state);invalid.runic.elder.historicalOrder.order=6;assert.throws(()=>validate(invalid),/invalid historical Runic order/);
});

async function localRecoveryFromAttainment(state,system,field,kind){
 const {nativeProgressionOptions,view}=await import('./engine.mjs');
 let s=structuredClone(state);s.embodiedAscension=true;
 const a=s.actors.elder;delete a.agency;a.controller='player';s[system].elder[field]=0;
 const prior=structuredClone(s[system].elder),time=s.time,revision=s.revision;
 const before=JSON.stringify(s),opt=nativeProgressionOptions(s,'elder','player').find(x=>x.kind===kind);
 assert.ok(opt,kind+' must be available as a personal action');assert.equal(opt.seconds,30);
 assert.ok(view(s,'elder','player').combatRecoveryOptions.some(x=>x.targetId===opt.targetId&&x.ready));assert.equal(JSON.stringify(s),before);
 const q={requestId:'personal-recovery-'+system,campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,actorId:'elder',intent:opt.intent,targetId:opt.targetId};
 const result=resolve(s,q,'player');assert.equal(result.result.status,'committed',JSON.stringify(result.result));assert.equal(result.result.success,true);validate(result.state);
 const m=result.state[system].elder;assert.ok(m[field]>0);assert.equal(result.state.time,time+30);assert.deepEqual(m.proofs,prior.proofs);
 assert.equal(result.state.actors.elder.mana,a.mana-opt.manaCost);assert.deepEqual(resolve(result.state,q,'player'),result);
 return {before:s,after:result.state,option:opt};
}

test('direct Dimensional Fold derives lattice and keeps personally known anchors',async()=>{
 const {candidateDimensionalLaw}=await import('./dimensional.mjs'),s=setup(),b=person();
 b.entities.anchor={kind:'site',name:'Known reference',summary:'Historical anchor',links:[]};b.facts['fact-anchor']={entityId:'anchor',text:'Known landmark.',kind:'fact',discovery:'narrative'};b.actors.elder.knowledge.push('fact-anchor');
 Object.assign(b,{dimensionalLaws:{da:candidateDimensionalLaw()},dimensionalAnchors:{anchor:{law:'da',location:'yard',fact:'fact-anchor'}},dimensionalEnroll:{elder:{law:'da',talent:{group:'dimensional',disciplines:['dimensional'],profile:'C'}}},historicalAttainment:{elder:{fact:'fact-elder',native:{dimensional:{attainment:5,anchors:['anchor'],sru:12}}}}});
 const o=author(s,b);assert.equal(o.result.status,'committed',o.result.detail);validate(o.state);assert.equal(o.state.dimensional.elder.proofs.at(-1),'fold');assert.deepEqual(o.state.dimensional.elder.anchors,['anchor']);assert.equal(o.state.time,0);assert.equal(o.state.rng,s.rng);
 const recovered=await localRecoveryFromAttainment(o.state,'dimensional','sru','recover');assert.deepEqual(recovered.after.dimensional.elder.anchors,o.state.dimensional.elder.anchors);
 const bad=structuredClone(b);bad.actors.elder.knowledge.pop();assert.equal(author(s,bad).result.status,'rejected');
});
test('attained Dimensional Boundary renews paid local protection through the ordinary contextual planner',async()=>{
 const {candidateDimensionalLaw,withIntermediateDimensional,withAdvancedDimensional,withApexDimensional}=await import('./dimensional.mjs');
 const {withDimensionalIdentity}=await import('./dimensional-identity.mjs');
 const {withDimensionalRefinement}=await import('./dimensional-refinement.mjs');
 const {nativeProgressionOptions}=await import('./engine.mjs');
 const {prepareDimensionalWard}=await import('./dimensional-middle.mjs');
 const s=setup(),b=person(),law=withDimensionalRefinement(withDimensionalIdentity(withApexDimensional(withAdvancedDimensional(withIntermediateDimensional(candidateDimensionalLaw())))));
 b.entities.anchor={kind:'site',name:'Known boundary anchor',summary:'Historical reference',links:[]};b.facts['fact-anchor']={entityId:'anchor',text:'Known landmark.',kind:'fact',discovery:'narrative'};b.actors.elder.knowledge.push('fact-anchor');
 Object.assign(b,{dimensionalLaws:{da:law},dimensionalAnchors:{anchor:{law:'da',location:'yard',fact:'fact-anchor'}},dimensionalEnroll:{elder:{law:'da',talent:{group:'dimensional',disciplines:['dimensional'],profile:'C'},focus:'authority'}},historicalAttainment:{elder:{fact:'fact-elder',native:{dimensional:{attainment:7,anchors:['anchor'],sru:24}}}}});
 const o=author(s,b);assert.equal(o.result.status,'committed',o.result.detail);const n=o.state;n.embodiedAscension=true;delete n.actors.elder.agency;n.actors.elder.controller='player';n.actors.elder.attribute=100;
 const options=nativeProgressionOptions(n,'elder','player'),ward=options.find(x=>x.kind==='raise-boundary');assert.ok(ward);assert.equal(ward.subject,'anchor');assert.equal(ward.seconds,5);
 const q={requestId:'renew-boundary',campaignId:n.campaignId,expectedRevision:n.revision,rulesVersion:n.rulesVersion,actorId:'elder',intent:ward.intent,targetId:ward.targetId};
 const result=resolve(n,q,'player');assert.equal(result.result.status,'committed',JSON.stringify(result.result));assert.equal(result.result.success,true);validate(result.state);
 const before=n.dimensional.elder,after=result.state.dimensional.elder;
 assert.ok(after.sru<before.sru);assert.ok(after.strain>=before.strain);assert.deepEqual(after.proofs,before.proofs);assert.deepEqual(after.anchors,before.anchors);assert.equal(after.boundary.until,result.state.time+60);
 assert.ok(prepareDimensionalWard(result.state,'elder',{location:'yard'},2));assert.ok(!nativeProgressionOptions(result.state,'elder','player').some(x=>x.kind==='raise-boundary'));assert.deepEqual(resolve(result.state,q,'player'),result);
});
test('direct Genesis organ specialist and integrated practitioner retain personal organ choices',async()=>{
 const {candidateTransmutationLaw}=await import('./transmutation.mjs'),s=setup(),b=person(),law=candidateTransmutationLaw('fruit','biomass');law.maxStage=9;
 Object.assign(b,{items:{fruit:{name:'Fruit',kind:'food'},biomass:{name:'Substrate',kind:'material'}},transmutationLaws:{ge:law},transmutationEnroll:{elder:{law:'ge',talent:{group:'genesis',disciplines:['transmutation'],profile:'C'}}},historicalAttainment:{elder:{fact:'fact-elder',native:{transmutation:{stage:9,organ:'bone',modifications:['bone','muscle'],integrated:['bone','muscle'],adaptationProof:'kinetic',refinement:'resilience',gcu:12,metabolic:12}}}}});
 const o=author(s,b);assert.equal(o.result.status,'committed',o.result.detail);validate(o.state);assert.equal(o.state.transmutation.elder.proofs.at(-1),'refinement');assert.deepEqual(o.state.transmutation.elder.integrated,['bone','muscle']);assert.equal(o.state.transmutation.elder.adaptation,undefined);assert.equal(o.state.time,0);
 const recovered=await localRecoveryFromAttainment(o.state,'transmutation','gcu','generate-charge');assert.ok(recovered.after.transmutation.elder.metabolic<recovered.before.transmutation.elder.metabolic);assert.deepEqual(recovered.after.transmutation.elder.integrated,o.state.transmutation.elder.integrated);
});
test('direct Covenant harmony retains completed historical relationship without current permission',async()=>{
 const {candidateCovenantLaw}=await import('./covenant.mjs'),s=setup(),b=person(),peer=historyPeer(b,'spirit');
 peer.knowledge.push('fact-pact','fact-song');b.actors.elder.knowledge.push('fact-spirit','fact-song','fact-pact');
 b.facts['fact-song']={entityId:'person-spirit',text:'A shared historical teaching.',kind:'fact',discovery:'narrative'};b.entities.pact={kind:'site',name:'Old pact',summary:'Completed prior agreement',links:[]};b.facts['fact-pact']={entityId:'pact',text:'Both parties completed a historical agreement.',kind:'fact',discovery:'narrative'};
 Object.assign(b,{spirits:{spirit:{fact:'fact-spirit',axis:3,nature:'wind'}},covenantLaws:{cv:candidateCovenantLaw()},covenantEnroll:Object.fromEntries(['elder','spirit'].map(id=>[id,{law:'cv',talent:{group:'covenant',disciplines:['covenant'],profile:'C'}}])),covenantPacts:{pact:{law:'cv',initiator:'elder',spirit:'spirit',fact:'fact-pact',duration:120,terms:{initiator:2,spirit:2}}},historicalAttainment:{elder:{fact:'fact-elder',native:{covenant:{grade:5,spirit:'spirit',communionFact:'fact-song',completedPact:'pact',cru:10}}}}});
 const o=author(s,b);assert.equal(o.result.status,'committed',o.result.detail);validate(o.state);assert.equal(o.state.covenant.elder.proofs.at(-1),'harmony');assert.equal(o.state.covenantPacts.pact.state.status,'closed');assert.equal(o.state.covenantPacts.pact.state.permission,undefined);assert.equal(o.state.spiritMessages?.elder,undefined);assert.equal(o.state.actors.spirit.mana,100);
 const recovered=await localRecoveryFromAttainment(o.state,'covenant','cru','resonate');assert.deepEqual(recovered.after.covenantPacts,recovered.before.covenantPacts);assert.deepEqual(recovered.after.actors.spirit,recovered.before.actors.spirit);
 const bad=structuredClone(b);bad.actors.spirit.knowledge=bad.actors.spirit.knowledge.filter(k=>k!=='fact-pact');assert.equal(author(s,bad).result.status,'rejected');
});
test('direct sacred Intercession is established attainment, not a current blessing',async()=>{
 const {candidateMysticismLaw}=await import('./mysticism.mjs'),s=setup(),b=sacredHistory();delete b.historicalTraining;delete b.targets;b.actors.patron.agency.goals=[];b.mysticismLaws={my:candidateMysticismLaw()};
 b.historicalAttainment={elder:{fact:'fact-elder',native:{mysticism:{consecration:4,site:'shrine',charge:6}}}};
 const o=author(s,b);assert.equal(o.result.status,'committed',o.result.detail);validate(o.state);assert.equal(o.state.mysticism.elder.proofs.at(-1),'Intercession');assert.equal(o.state.mysticismRequests?.elder,undefined);assert.equal(o.state.mysticismBlessings?.elder,undefined);assert.equal(o.state.divinities.patron.dp,0);
});
test('direct Established Divinity retains historical recognition of a new domain without new live approval',async()=>{
 const {candidateGodhoodLaw}=await import('./godhood.mjs'),s=setup(),b=person(),peer=historyPeer(b,'custodian','divine');b.actors.elder.living.origin='divine';b.actors.elder.knowledge.push('fact-hearth');peer.knowledge.push('fact-hearth');
 b.entities.hearth={kind:'site',name:'Hearth',summary:'Previously acknowledged domain',links:[]};b.facts['fact-hearth']={entityId:'hearth',text:'Custodian acknowledged the historical domain.',kind:'fact',discovery:'narrative'};
 Object.assign(b,{divinities:{elder:{origin:'traditional'},custodian:{origin:'traditional'}},divineFirmamentLaws:{gd:candidateGodhoodLaw()},divineFirmamentEnroll:{elder:{law:'gd',talent:{group:'divine',disciplines:['godhood'],profile:'C'}}},divineDomains:{hearth:{law:'gd',location:'yard',fact:'fact-hearth',concept:'hearth',custodian:'custodian'}},historicalAttainment:{elder:{fact:'fact-elder',native:{godhood:{rank:4,domain:'hearth',deu:500}}}}});
 const o=author(s,b);assert.equal(o.result.status,'committed',o.result.detail);validate(o.state);assert.equal(o.state.divineFirmaments.elder.proofs.at(-1),'Established Divinity');assert.equal(o.state.divineFirmaments.elder.claim.status,'spent');assert.equal(o.state.divineFirmaments.elder.anchor.domain,'hearth');assert.equal(o.state.divinities.elder.dp,0);
 const bad=structuredClone(b);bad.actors.elder.living.origin='mortal';assert.equal(author(s,bad).result.status,'rejected');
});

test('contextual bridgeward exhibition: spatial surveyor and inherited Martial escort act independently',async(ctx)=>{
 const {mortalBody}=await import('./species.mjs'),{candidateDimensionalLaw}=await import('./dimensional.mjs'),{embodiedCapability}=await import('./native-durability.mjs');
 let s=setup(true);
 const {withIntermediateDimensional,withAdvancedDimensional,withApexDimensional}=await import('./dimensional.mjs');
 const {withDimensionalIdentity}=await import('./dimensional-identity.mjs');
 const {withDimensionalRefinement}=await import('./dimensional-refinement.mjs');
 const foundation=martialProductionFoundation(),law='foundation-martial';
 const reg=resolve(s,request(s,foundation,'bridgeward-law'),'gm');assert.equal(reg.result.status,'committed',reg.result.detail);s=reg.state;
 const b=person(),surveyor=b.actors.elder,escort=historyPeer(b,'escort');
 const fact=(entityId,text)=>({entityId,text,kind:'fact',discovery:'narrative'});
 surveyor.living=mortalBody('Ilyen Reedmark','human');escort.living=mortalBody('Berren Deepdelve','dwarf');
 surveyor.attribute=23;surveyor.proficiency=3;escort.attribute=28;escort.proficiency=4;
 const heritage='heritage-bone-common',definition=foundation.inheritanceCatalog[heritage];
 escort.living.development={ancestry:{lineages:[definition.lineage]},constitutions:[{id:heritage,nativeLaw:'martial-v1',origin:'inherited',lineage:definition.lineage,expression:'expressed'}],potential:[]};
 const dispositions=[{ambition:46,diligence:86,caution:73,compassion:67,sociability:55},{ambition:76,diligence:65,caution:32,compassion:62,sociability:45}];
 for(const [i,actor] of [surveyor,escort].entries()){
  actor.agency.personality=dispositions[i];actor.agency.combatTactics=true;actor.agency.routine={interval:1,nextAt:0};
  actor.combatCoordinates={location:'yard',x:i*3,y:0};
  Object.assign(actor.living.health,{stamina:100,maxStamina:100});
  actor.knowledge=['fact-elder','fact-escort','fact-bridge','fact-bout',i===0?'fact-survey':'fact-guard'];
 }
 b.lifecycles.elder.ageSeconds=34*YEAR;b.lifecycles.escort.ageSeconds=61*YEAR;
 b.entities['person-elder'].name=surveyor.living.name;b.entities['person-elder'].summary='Licensed bridge and passage surveyor, trained in local anchored spatial distortion.';
 b.entities['person-escort'].name=escort.living.name;b.entities['person-escort'].summary='Experienced dwarf bridge guard, descended from a Dense Bone lineage.';
 b.entities.bridge={kind:'site',name:'Bridgeward practice court',summary:'Open marked court used for controlled guild demonstrations',links:[]};
 b.facts['fact-elder']=fact('person-elder','Ilyen, a practical surveyor, learnt spatial orientation and weaving from a bridgewright; now demonstrates defensive folding to prospective clients.');
 b.facts['fact-escort']=fact('person-escort','Berren has a common Dense Bone constitution inherited from his family; decades of bridge duty taught him restraint and close control, not reckless duelling.');
 b.facts['fact-bridge']=fact('bridge','Both know the marked court and its fixed spatial reference.');
 b.facts['fact-bout']=fact('bridge','Both agree to a two-minute unarmed, nonlethal exhibition; either may concede.');
 b.facts['fact-survey']=fact('person-elder','Qualified bridge surveyor since age 25, specialising in anchor surveys and spatial stability.');
 b.facts['fact-guard']=fact('person-escort','Qualified bridge guard since age 36, trained to escort travellers and safely restrain violent offenders.');
 b.accounts=['elder','escort'];b.items={plumb:{name:'Surveyor plumb line',kind:'tool'},kit:{name:'Road maintenance kit',kind:'tool'}};b.stocks={elder:{},escort:{}};
 b.professions={survey:{skills:['anchor-survey'],qualifications:['survey-license'],levels:[{cp:0,title:'Apprentice'},{cp:20,title:'Surveyor'}]},guard:{skills:['escort'],qualifications:['road-license'],levels:[{cp:0,title:'Trainee'},{cp:20,title:'Guard'}]}};
 b.backgrounds={elder:{events:[{fact:'fact-survey',ageSeconds:25*YEAR}],careers:{survey:{fact:'fact-survey',record:{cp:28,skills:['anchor-survey'],qualifications:['survey-license'],reputation:10}}},proofs:[]},escort:{events:[{fact:'fact-guard',ageSeconds:36*YEAR}],careers:{guard:{fact:'fact-guard',record:{cp:40,skills:['escort'],qualifications:['road-license'],reputation:18}}},proofs:[]}};
 b.dimensionalLaws={da:withDimensionalRefinement(withDimensionalIdentity(withApexDimensional(withAdvancedDimensional(withIntermediateDimensional(candidateDimensionalLaw())))))};b.dimensionalAnchors={bridge:{law:'da',location:'yard',fact:'fact-bridge'}};
 b.dimensionalEnroll={elder:{law:'da',talent:{group:'spatial',disciplines:['dimensional'],profile:'C'}}};
 b.martialEnroll={escort:{law,talent:{group:'martial',disciplines:['martial'],profile:'D'}}};
 b.martialTechniques={'bridge-brace':{law,name:'Bridge Guard Rooting',pathways:['meridian-primary-1'],sea:false,benchmark:12,vitalCost:3,modifier:2,applications:['reinforcement'],knowledge:'fact-guard'}};
 b.historicalAttainment={elder:{fact:'fact-elder',stock:{plumb:1},coins:24,native:{dimensional:{attainment:5,anchors:['bridge'],sru:45}}},escort:{fact:'fact-escort',stock:{kit:1},coins:38,native:{martial:{realm:6,meridians:1,learnedTechniques:['bridge-brace'],vital:45}}}};
 const targets={},add=(id,a,combat,seconds,cost,extra={},priority=40)=>{
  targets[id]={location:'yard',progress:0,context:{actorId:a,description:id,dc:1,cost,seconds,uses:1,requiresKnowledge:['fact-bout'],successFacts:[]},combat:{repeatable:true,...combat},...extra};
  b.actors[a].agency.goals.push({id,targetId:id,intent:'attempt',motive:'survival',priority,repeat:true,done:false});
 };
 for(const [application,seconds] of [['weave',3],['fold',5]])add('spatial-'+application,'elder',{kind:'strike',opponent:'escort',damage:1,damageKind:'magical',scaling:'native',tempo:application==='weave'?'quick':'committed'},seconds,1,{dimensionalUse:{law:'da',application,anchor:'bridge'}},50);
 add('guard-strike','escort',{kind:'strike',opponent:'elder',damage:8,damageKind:'kinetic',forceCap:1,tempo:'quick'},2,0,{},52);
 // The guard can commit more of his own strength while remaining within
 // the agreed nonlethal terms, or attempt a trained restraint.
 add('guard-measured-blow','escort',{kind:'strike',opponent:'elder',damage:8,damageKind:'kinetic',forceCap:2,tempo:'committed'},5,0,{},42);
 add('guard-restraint','escort',{kind:'control',opponent:'elder',mode:'grapple',requires:['grip','movement']},5,1,{},43);
 // The surveyor's practical knowledge includes a protective spatial
 // weave; it must be paid for and intercept a matching contact.
 add('spatial-interception','elder',{kind:'guard',mode:'counter',against:'kinetic',scaling:'native'},3,1,{dimensionalUse:{law:'da',application:'weave',anchor:'bridge'}},35);
 add('surveyor-evade','elder',{kind:'guard',mode:'evade'},2,1,{},22);
 add('rooting','escort',{kind:'reinforce',reinforcement:true,requires:['movement','reinforcement']},2,1,{martialUse:{law,technique:'bridge-brace',application:'reinforcement'}},35);
 for(const [id,a,from,to] of [['guard-approach','escort',3,1],['guard-close','escort',1,0],['surveyor-withdraw','elder',0,-2],['guard-follow','escort',0,-1],['guard-follow-near','escort',1,-1]])add(id,a,{kind:'reposition',from:{x:from,y:0},to:{x:to,y:0},requires:['movement']},1,1);
 for(const id of ['elder','escort'])add(id+'-brace',id,{kind:'guard',mode:'brace'},2,1,{},22);
 b.targets=targets;
 const registered=author(s,b);assert.equal(registered.result.status,'committed',registered.result.detail);let n=registered.state;
 assert.equal(n.time,s.time);assert.equal(registered.result.world.historicalTraining,undefined);assert.equal(n.actors.escort.living.development.constitutions[0].id,heritage);
 const capture=id=>({health:n.actors[id].living.health,body:embodiedCapability(n,id),coordinates:n.actors[id].combatCoordinates,potential:n.actors[id].living.development.potential,heritage:n.actors[id].living.development.constitutions,mana:n.actors[id].mana,vital:n.martial?.[id]?.vital,spatial:n.dimensional?.[id]?.sru,strain:n.dimensional?.[id]?.strain,surrender:n.actors[id].combatSurrender});
 const initial=Object.fromEntries(['elder','escort'].map(id=>[id,capture(id)])),start=n.time,deadline=start+120,receipts=[];
 const ended=()=>['elder','escort'].find(id=>!n.actors[id].living.health.hp||n.actors[id].combatSurrender||n.actors[id].location!=='yard');
 for(let i=0;i<200&&n.time<deadline&&!ended();i++){
  const out=resolveScheduledNpcTurn(n,'world',{focusActor:'a',completeBy:deadline});
  if(!out){const wait=resolve(n,{requestId:'bridge-observe-'+n.revision,campaignId:n.campaignId,expectedRevision:n.revision,rulesVersion:n.rulesVersion,actorId:'a',intent:'wait',targetId:'wait-1'},'player');assert.equal(wait.result.status,'committed',wait.result.reason);n=wait.state;continue;}
  assert.equal(out.result.status,'committed',out.result.reason);n=out.state;validate(n);
  receipts.push({time:n.time,action:out.result.npcAction,combat:out.result.combat,spatial:out.result.dimensional,stamina:out.result.staminaDelta});
  // The existing exchange receipt includes the actual earlier action;
  // do not count that reaction as a second manually scheduled turn.
 
 }
 assert.ok(receipts.some(x=>x.action.targetId.startsWith('spatial-')));assert.ok(receipts.some(x=>x.combat?.kind==='reposition'&&x.combat.moved));assert.ok(receipts.some(x=>['guard-strike','guard-measured-blow','guard-restraint'].includes(x.action.targetId)||x.combat?.kind==='control'));assert.ok(ended()||n.time===deadline);
 assert.deepEqual(n.actors.a.living,s.actors.a.living);assert.equal(n.lifecycles.elder.death,undefined);assert.equal(n.lifecycles.escort.death,undefined);
 ctx.diagnostic(JSON.stringify({encounter:'bridgeward-exhibition',initial,elapsed:n.time-start,endpoint:ended()??'time-limit',receipts,final:Object.fromEntries(['elder','escort'].map(id=>[id,capture(id)]))}));
});


test('contextual high road confrontation: advanced native practitioners draw on their own histories and repertoire',async(ctx)=>{
 const {mortalBody}=await import('./species.mjs'),{embodiedCapability}=await import('./native-durability.mjs');
 const {withArcaneRefinement}=await import('./arcane-refinement.mjs');
 let s=setup();s.embodiedAscension=true;
 const foundation=martialProductionFoundation(),law='foundation-martial';
 const reg=resolve(s,request(s,foundation,'high-road-law'),'gm');assert.equal(reg.result.status,'committed',reg.result.detail);s=reg.state;
 const b=arcane();delete b.historicalTraining;delete b.targets;
 b.arcaneLaws.ac=withArcaneRefinement(candidateArcaneLaw(3));
 const mage=b.actors.elder,warrior=historyPeer(b,'warden');
 mage.living=mortalBody('Sera Ashveil','human');warrior.living=mortalBody('Korran Greyspine','dwarf');
 mage.attribute=55;mage.proficiency=7;warrior.attribute=58;warrior.proficiency=8;
 const heritage='heritage-bone-exceptional',d=foundation.inheritanceCatalog[heritage];
 warrior.living.development={ancestry:{lineages:[d.lineage]},constitutions:[{id:heritage,nativeLaw:'martial-v1',origin:'inherited',lineage:d.lineage,expression:'expressed'}],potential:[]};
 const fact=(entityId,text)=>({entityId,text,kind:'fact',discovery:'narrative'});
 b.entities['person-elder'].name=mage.living.name;b.entities['person-elder'].summary='A fifth-circle border arcanist with decades of work on heat formulae.';
 b.entities['person-warden'].name=warrior.living.name;b.entities['person-warden'].summary='An established Intent Manifestation practitioner and retired mountain warden.';
 b.entities['high-road']={kind:'site',name:'Greyspine high road',summary:'A stony open road with a known approach and withdrawal corridor',links:[]};
 b.facts['fact-elder']=fact('person-elder','Sera spent decades learning increasingly complex heat formulae. She is stopping a trespasser by her own authority.');
 b.facts['fact-warden']=fact('person-warden','Korran inherited a Jade Bone Constitution, learned external force and intent in a mountain hall, and refuses Sera’s demand.');
 b.facts['fact-road']=fact('high-road','Both recognise one another, the road and its open corridor. Neither has consented to an exhibition.');
 for(const [i,a] of [mage,warrior].entries()){
  a.knowledge=['fact-elder','fact-warden','fact-road'];
  a.agency.personality=i?{ambition:82,diligence:80,caution:35,compassion:48,sociability:40}:{ambition:76,diligence:88,caution:52,compassion:38,sociability:45};
  a.agency.combatTactics=true;a.agency.routine={interval:1,nextAt:0};
  a.combatCoordinates={location:'yard',x:i*4,y:0};
  Object.assign(a.living.health,{stamina:100,maxStamina:100});
 }
 b.lifecycles.elder.ageSeconds=57*YEAR;b.lifecycles.warden.ageSeconds=109*YEAR;
 b.arcaneEnroll.elder.talent.profile='B';
 b.arcaneSpells['utility-light']={law:'ac',name:'Wayfarer Light',components:['light','lance'],seconds:2};
 for(const [i,id] of Object.keys(b.arcaneSpells).entries())if(id!=='utility-light')b.arcaneSpells[id].name=['Ember Dart','Focused Lance','Extended Lance','Shaped Flame','Stable Flame'][i];
 b.martialEnroll={warden:{law,talent:{group:'martial',disciplines:['martial'],profile:'C'}}};
 b.martialTechniques={'warden-root':{law,name:'Greyspine Rooting',pathways:['meridian-primary-1'],sea:false,benchmark:12,vitalCost:3,modifier:2,applications:['reinforcement'],knowledge:'fact-warden'},'warden-palm':{law,name:'Mountain Palm',pathways:['meridian-primary-1'],sea:false,benchmark:12,vitalCost:3,modifier:2,applications:['strike'],knowledge:'fact-warden'}};
 b.historicalAttainment={elder:{fact:'fact-elder',mana:200,native:{arcane:{circle:5,learnedSpells:Object.keys(b.arcaneSpells)}}},warden:{fact:'fact-warden',native:{martial:{realm:18,vital:350,learnedTechniques:['warden-root','warden-palm']}}}};
 const targets={};
 const add=(id,a,combat,seconds,cost,extra={})=>targets[id]={location:'yard',progress:0,context:{actorId:a,description:id,dc:1,cost,seconds,uses:1,requiresKnowledge:['fact-road'],successFacts:[]},combat:{repeatable:true,...combat},...extra};
 // Only the initiator has an explicit opening attack. The warden has no
 // authored attack priorities; autonomous composition supplies his actual
 // learned projection and other feasible applications after observation.
 add('opening-lance','elder',{kind:'strike',opponent:'warden',damage:1,damageKind:'magical',scaling:'native',tempo:'committed'},5,0,{arcaneUse:{spell:'spell-3',application:'heat'}});
 mage.agency.goals=[{id:'opening-lance',targetId:'opening-lance',intent:'attempt',motive:'survival',priority:60,repeat:false,done:false}];
 // Local geography is supplied by the GM, not invented by the scheduler.
 for(const [id,a,from,to] of [['warden-approach','warden',4,0],['mage-withdraw','elder',0,-4]])add(id,a,{kind:'reposition',from:{x:from,y:0},to:{x:to,y:0},requires:['movement']},2,1);
 b.targets=targets;
 const out=author(s,b);assert.equal(out.result.status,'committed',JSON.stringify(out.result));let n=out.state;validate(n);
 assert.equal(n.arcane.elder.circle,5);assert.equal(mcRealm(n.martial.warden),18);
 assert.ok(n.martial.warden.depth.techniques['mc-external'].proven);
 assert.equal(n.actors.warden.living.development.constitutions[0].id,heritage);
 for(const id of ['elder','warden'])assert.equal(n.actors[id].living.health.stamina,n.actors[id].living.health.maxStamina);
 const fatigued=structuredClone(b);fatigued.actors.warden.living.health.stamina=70;
 const opening=author(s,fatigued);assert.equal(opening.result.status,'committed',JSON.stringify(opening.result));
 assert.equal(opening.state.actors.warden.living.health.stamina,opening.state.actors.warden.living.health.maxStamina-30);
 const snapshot=id=>({health:n.actors[id].living.health,body:embodiedCapability(n,id),position:n.actors[id].combatCoordinates,mana:n.actors[id].mana,vital:n.martial?.[id]?.vital,surrender:n.actors[id].combatSurrender,hold:n.actors[id].combatHold,spells:Object.keys(n.arcane?.[id]?.spells??{}),techniques:Object.keys(n.martial?.[id]?.depth?.techniques??{})});
 const initial=Object.fromEntries(['elder','warden'].map(id=>[id,snapshot(id)])),start=n.time,deadline=start+120,receipts=[];
 const ended=()=>['elder','warden'].find(id=>!n.actors[id].living.health.hp||n.actors[id].combatSurrender||n.actors[id].location!=='yard');
 for(let i=0;i<200&&n.time<deadline&&!ended();i++){
  const before=n,turn=resolveScheduledNpcTurn(n,'world',{focusActor:'a',completeBy:deadline});
  if(!turn){const wait=resolve(n,{requestId:'high-road-observe-'+n.revision,campaignId:n.campaignId,expectedRevision:n.revision,rulesVersion:n.rulesVersion,actorId:'a',intent:'wait',targetId:'wait-1'},'player');assert.equal(wait.result.status,'committed',JSON.stringify(wait.result));n=wait.state;continue;}
  assert.equal(turn.result.status,'committed',JSON.stringify(turn.result));n=turn.state;validate(n);
  assert.ok(n.time>before.time&&n.time<=deadline);
  const r=turn.result,t=n.targets[r.npcAction.targetId];
  receipts.push({from:before.time-start,to:n.time-start,actor:t.context?.actorId??(t.arcane?'elder':t.martial?'warden':null),action:r.npcAction,combat:r.combat,mana:r.manaDelta,stamina:r.staminaDelta,spell:r.spellUse,technique:r.techniqueUse,arcane:r.arcaneCultivation?.kind,martial:r.cultivation?.kind});
 }
 assert.ok(receipts.length);assert.ok(ended()||n.time===deadline);
 assert.deepEqual(n.actors.a.living,s.actors.a.living);
 ctx.diagnostic(JSON.stringify({encounter:'greyspine-high-road',elapsed:n.time-start,endpoint:ended()??'time-limit',initial,receipts,final:Object.fromEntries(['elder','warden'].map(id=>[id,snapshot(id)]))}));
});


test('comparable Fifth Circle adversaries independently sustain paid barriers and native exchanges on an open road',async(ctx)=>{
 const {withArcaneRefinement}=await import('./arcane-refinement.mjs');
 const {intrinsicDurability}=await import('./native-durability.mjs');
 let s=setup();s.embodiedAscension=true;
 const b=arcane();delete b.historicalTraining;delete b.targets;
 b.arcaneLaws.ac=withArcaneRefinement(candidateArcaneLaw(3));
 const first=b.actors.elder,second=historyPeer(b,'rival');
 for(const [i,actor] of [first,second].entries()){
  const id=i?'rival':'elder',name=i?'Tavian Emberward':'Isera Dawnweave';
  actor.living.name=name;actor.attribute=54+i*2;actor.proficiency=7;
  b.entities['person-'+id].name=name;
  b.entities['person-'+id].summary='Established Fifth Circle border practitioner';
  b.facts['fact-'+id].text='Decades of prior Arcane practice and five attained circles.';
  actor.knowledge=['fact-elder','fact-rival'];
  actor.agency.combatTactics=true;
  actor.agency.personality=i?{ambition:75,diligence:85,caution:65,compassion:25,sociability:35}:{ambition:88,diligence:70,caution:40,compassion:30,sociability:40};
  actor.agency.routine={interval:1,nextAt:0};
  actor.combatCoordinates={location:'yard',x:i*4,y:0};
 }
 b.arcaneEnroll.rival={law:'ac',talent:{group:'arcane',disciplines:['arcane'],profile:'C'}};
 b.historicalAttainment=Object.fromEntries(['elder','rival'].map(id=>[id,{fact:'fact-'+id,mana:700,native:{arcane:{circle:5,learnedSpells:Object.keys(b.arcaneSpells)}}}]));
 b.targets={opening:{location:'yard',progress:0,context:{actorId:'elder',description:'Opening heat lance',dc:1,cost:0,seconds:5,uses:1,requiresKnowledge:['fact-rival'],successFacts:[]},combat:{kind:'strike',opponent:'rival',damage:1,damageKind:'magical',scaling:'native',tempo:'committed',repeatable:true},arcaneUse:{spell:'spell-3',application:'heat'}}};
 first.agency.goals=[{id:'opening',targetId:'opening',intent:'attempt',motive:'survival',priority:60,repeat:false,done:false}];
 const made=author(s,b);assert.equal(made.result.status,'committed',JSON.stringify(made.result));let n=made.state;validate(n);
 const snapshot=id=>({hp:n.actors[id].living.health.hp,maxHp:n.actors[id].living.health.maxHp,stamina:n.actors[id].living.health.stamina,mana:n.actors[id].mana,passive:intrinsicDurability(n,id).magical,barrier:n.arcane[id].barrier,stability:n.arcane[id].stability,surrender:n.actors[id].combatSurrender});
 const opening=Object.fromEntries(['elder','rival'].map(id=>[id,snapshot(id)])),start=n.time,deadline=start+240;
 const ended=()=>['elder','rival'].find(id=>!n.actors[id].living.health.hp||n.actors[id].combatSurrender||n.actors[id].location!=='yard');
 const actions={};let turns=0,contacts=0,overlaps=0;
 for(let i=0;i<500&&n.time<deadline&&!ended();i++){
  const before=n,turn=resolveScheduledNpcTurn(n,'world',{focusActor:'a',completeBy:deadline});
  if(!turn){
   const wait=resolve(n,{requestId:'ember-observe-'+n.revision,campaignId:n.campaignId,expectedRevision:n.revision,rulesVersion:n.rulesVersion,actorId:'a',intent:'wait',targetId:'wait-1'},'player');
   assert.equal(wait.result.status,'committed',JSON.stringify(wait.result));n=wait.state;continue;
  }
  assert.equal(turn.result.status,'committed',JSON.stringify(turn.result));n=turn.state;validate(n);turns++;
  assert.ok(n.time>before.time&&n.time<=deadline);
  const r=turn.result,key=r.arcaneCultivation?.kind??r.combat?.kind??r.npcAction.intent;
  actions[key]=(actions[key]??0)+1;
  if(r.combat?.kind==='strike'&&r.combat.hit)contacts++;
  if(r.combat?.exchange||r.nativeExchange)overlaps++;
 }
 assert.ok(turns>0&&contacts>0);assert.ok(ended()||n.time===deadline);
 assert.ok(actions['form-mana-barrier']>0,'funded barrier never chosen');
 assert.deepEqual(n.actors.a.living,s.actors.a.living);
 ctx.diagnostic(JSON.stringify({encounter:'ember-road',elapsed:n.time-start,endpoint:ended()??'time-limit',turns,contacts,overlaps,actions,opening,final:Object.fromEntries(['elder','rival'].map(id=>[id,snapshot(id)]))}));
});


test('two attained Intent Manifestation practitioners use their native repertoire against enduring Golden Body resistance',async(ctx)=>{
 const {inspectCombatComposition}=await import('./engine.mjs');
 const {intrinsicDurability,embodiedCapability,embodiedVitality}=await import('./native-durability.mjs');
 const {martialCapacity}=await import('./martial.mjs');
 const {bodyProtection}=await import('./martial-embodiment.mjs');
 let s=setup();s.embodiedAscension=true;
 const foundation=martialProductionFoundation(),law='foundation-martial';
 const reg=resolve(s,request(s,foundation,'iron-pass-law'),'gm');assert.equal(reg.result.status,'committed',reg.result.detail);s=reg.state;
 const b=person(),first=b.actors.elder,second=historyPeer(b,'rival');
 for(const [i,actor] of [first,second].entries()){
  const id=i?'rival':'elder',name=i?'Darian Ironroot':'Selka Stoneveil';
  actor.living.name=name;actor.attribute=70+i*2;actor.proficiency=10;
  b.entities['person-'+id].name=name;b.entities['person-'+id].summary='Established Intent Manifestation practitioner';
  b.facts['fact-'+id].text='A veteran of mountain-hall Martial practice with fully attained Intent Manifestation.';
  actor.knowledge=['fact-elder','fact-rival'];
  actor.agency.combatTactics=true;
  actor.agency.personality=i?{ambition:85,diligence:75,caution:40,compassion:25,sociability:35}:{ambition:90,diligence:85,caution:45,compassion:30,sociability:40};
  actor.agency.routine={interval:1,nextAt:0};actor.combatCoordinates={location:'yard',x:i*6,y:0};
  Object.assign(actor.living.health,{stamina:100,maxStamina:100});
  b.lifecycles[id].ageSeconds=(90+i*20)*YEAR;
 }
 b.martialEnroll=Object.fromEntries(['elder','rival'].map(id=>[id,{law,talent:{group:'martial',disciplines:['martial'],profile:'C'}}]));
 b.historicalAttainment=Object.fromEntries(['elder','rival'].map(id=>[id,{fact:'fact-'+id,native:{martial:{realm:18,vital:1200}}}]));
 b.targets={opening:{location:'yard',progress:0,context:{actorId:'elder',description:'External force opening',dc:1,cost:0,seconds:5,uses:1,requiresKnowledge:['fact-rival'],successFacts:[]},combat:{kind:'strike',opponent:'rival',damage:1,damageKind:'kinetic',scaling:'native',reach:10,tempo:'committed',repeatable:true},martialUse:{law,technique:'mc-external',application:'projection'}}};
 first.agency.goals=[{id:'opening',targetId:'opening',intent:'attempt',motive:'survival',priority:60,repeat:false,done:false}];
 const curve=[];
 for(const realm of Array.from({length:24},(_,i)=>i+1)){
  const sample=person();sample.martialEnroll={elder:{law,talent:{group:'martial',disciplines:['martial'],profile:'C'}}};
  if(realm>=23)sample.entities.yard={kind:'realm',name:'Iron test realm',summary:'Established realm for Worldborne adaptation',links:[]};
  sample.historicalAttainment={elder:{fact:'fact-elder',native:{martial:{realm,vital:0,...(realm>=23?{adaptedRealm:'yard'}:{})}}}};
  const made=author(s,sample);assert.equal(made.result.status,'committed',JSON.stringify(made.result));validate(made.state);
  const x=made.state,body=embodiedCapability(x,'elder'),health=x.actors.elder.living.health;
  curve.push({realm,...body,hp:health.maxHp,stamina:health.maxStamina,vitalCapacity:martialCapacity(x,'elder'),recovery:embodiedVitality(x,'elder').recoveryPerHour});
  assert.equal(x.martial.elder.vital,0);
 }
 for(const key of ['force','resistance','speed','acceleration','reflexes','perception','loadKg','hp','stamina','vitalCapacity','recovery'])for(let i=1;i<curve.length;i++)assert.ok(curve[i][key]>=curve[i-1][key],key+' '+JSON.stringify(curve));
 for(const key of ['resistance','loadKg','hp','stamina'])for(let i=1;i<curve.length;i++)assert.ok(curve[i][key]>curve[i-1][key],key+' '+JSON.stringify(curve.slice(0,6)));
 for(let i=2;i<curve.length;i++)assert.ok(curve[i].force>curve[i-1].force,'attained force');
 const tendon=curve[1],organ=curve[4],awakening=curve[5];
 assert.equal(tendon.force,2);assert.equal(tendon.resistance,8);assert.equal(tendon.loadKg,125);assert.ok(tendon.stamina>=160);
 assert.equal(organ.force,20);assert.equal(organ.vitalCapacity,0);
 assert.equal(awakening.force,40);assert.ok(awakening.hp>1000);assert.ok(awakening.stamina>tendon.stamina*4);assert.ok(awakening.vitalCapacity>=288);
 for(const x of curve.slice(0,5))assert.equal(x.vitalCapacity,0,'physical attainment must not create Vital Force before awakening');
 const middle=curve.find(x=>x.realm===12),advanced=curve.find(x=>x.realm===18),apex=curve.find(x=>x.realm===24);
 assert.equal(middle.force,2048);assert.ok(middle.hp>50000);
 assert.equal(advanced.force,16384);assert.ok(advanced.stamina>1000000);assert.ok(advanced.hp>400000);
 assert.equal(apex.force,65536);assert.ok(apex.hp>=100+25*(65536-1)*32);assert.ok(apex.hp<5*advanced.hp);
 ctx.diagnostic(JSON.stringify({martialCurve:curve}));
 // These established veterans arrive with substantial, explicitly
 // authored reserves. Do not confuse a previously chosen small balance
 // with the newly attained reservoir capacity.
 for(const id of ['elder','rival'])b.historicalAttainment[id].native.martial.vital=Math.floor(advanced.vitalCapacity*3/4);
 const made=author(s,b);assert.equal(made.result.status,'committed',JSON.stringify(made.result));let n=made.state;validate(n);
 for(const id of ['elder','rival']){
  assert.equal(mcRealm(n.martial[id]),18);
  assert.equal(n.martial[id].vital,Math.floor(advanced.vitalCapacity*3/4));
 }
 // Test the same actual native application interface available to the
 // player without changing the autonomous encounter's initial state.
 const personal=structuredClone(n);delete personal.actors.elder.agency;personal.actors.elder.controller='player';
 // An actual attained veteran can regain HP through an elapsed recovery
 // action, without manufacturing Vital Force or erasing structural wounds.
 {
  const injured=structuredClone(personal),h=injured.actors.elder.living.health;
  h.hp-=10000;h.injuries=[{id:'old-scar',site:'arm',description:'Old arm wound',blocks:['grip']}];
  const {naturalRecovery}=await import('./physical-health.mjs');
  const gain=naturalRecovery(injured,'elder',10),vital=injured.martial.elder.vital;
  assert.ok(gain>0&&gain<=10000);
  injured.targets['veteran-recovery']={location:'yard',progress:0,context:{actorId:'elder',description:'Regain composure',dc:1,cost:0,seconds:10,uses:1,requiresKnowledge:[],successFacts:[]},combat:{kind:'recover',repeatable:true}};
  const q={requestId:'veteran-recuperates',campaignId:injured.campaignId,expectedRevision:injured.revision,rulesVersion:injured.rulesVersion,actorId:'elder',intent:'attempt',targetId:'veteran-recovery'};
  const out=resolve(injured,q,'player');assert.equal(out.result.status,'committed',JSON.stringify(out.result));validate(out.state);
  assert.equal(out.result.combat.hpGain,gain);assert.equal(out.state.actors.elder.living.health.hp,h.hp+gain);assert.deepEqual(out.state.actors.elder.living.health.injuries,h.injuries);assert.equal(out.state.martial.elder.vital,vital);assert.equal(out.state.time,injured.time+10);assert.deepEqual(resolve(out.state,q,'player'),out);
  ctx.diagnostic(JSON.stringify({veteranRecovery:{hp:gain,seconds:10,vitalSpent:0}}));
 }
 for(const [technique,application] of [['mc-intent','intent'],['mc-manifestation','manifestation']]){
  const composition={martialStrike:{technique,application,opponent:'rival',tempo:'committed',investment:1}};
  const opt=inspectCombatComposition(personal,'elder','player',composition);assert.ok(opt.ready,JSON.stringify(opt));
  const before=personal.martial.elder.vital;
  const out=resolve(personal,{requestId:'personal-'+application,campaignId:personal.campaignId,expectedRevision:personal.revision,rulesVersion:personal.rulesVersion,actorId:'elder',intent:opt.intent,targetId:opt.targetId,inputs:opt.inputs},'player');
  assert.equal(out.result.status,'committed',JSON.stringify(out.result));validate(out.state);
  assert.equal(out.result.techniqueUse.technique,technique);assert.ok(out.state.martial.elder.vital<before);
  assert.equal(out.state.targets[opt.targetId].combat.reach,10);
 }
 // Compare exact same release, same RNG and same victim, changing only
 // paid intensity. The projected application must not acquire contact
 // force merely because a target is nearby.
 const projection=structuredClone(personal);
 projection.actors.elder.combatCoordinates={location:'yard',x:5,y:0};
 const releases=[];
 // Peers must compare their own earned movement control, not give one
 // side an unopposed supernatural evasion bonus against a mastered release.
 const {nativeEvasion}=await import('./native-combat-delivery.mjs');
 const peerEvasion=nativeEvasion(projection,'rival','kinetic','martial');
 assert.ok(peerEvasion>0);
 assert.equal(nativeEvasion(projection,'elder','kinetic','martial'),peerEvasion);
 for(const investment of [1,2,4]){
  const composition={martialStrike:{technique:'mc-manifestation',application:'manifestation',opponent:'rival',tempo:'committed',investment}};
  const opt=inspectCombatComposition(projection,'elder','player',composition);assert.ok(opt.ready,JSON.stringify(opt));
  const q={requestId:'intensity-'+investment,campaignId:projection.campaignId,expectedRevision:projection.revision,rulesVersion:projection.rulesVersion,actorId:'elder',intent:opt.intent,targetId:opt.targetId,inputs:opt.inputs};
  const out=resolve(projection,q,'player');assert.equal(out.result.status,'committed',JSON.stringify(out.result));validate(out.state);
  const r=out.result;
  assert.equal(r.techniqueUse.vitalDelta,-foundation.martialTechniques['mc-manifestation'].vitalCost*investment);
  assert.equal(r.combat.execution.investment,investment);
  releases.push({investment,output:r.combat.offense.potentialDamage,damage:r.combat.damage,hit:r.combat.hit,dc:r.dc,total:r.total,vital:-r.techniqueUse.vitalDelta});
  assert.deepEqual(resolve(out.state,q,'player'),{state:out.state,result:r});
 }
 assert.ok(releases[0].output<releases[1].output&&releases[1].output<releases[2].output);
 assert.ok(releases[2].output>intrinsicDurability(projection,'rival').kinetic);
 ctx.diagnostic(JSON.stringify({projection:'manifestation-intensity',releases}));
 // The same earned arts can intercept kinetic force, but cannot become
 // magical wards or appear before their own attainment. An actual
 // concentrated incoming release exposes a separately paid response.
 {
  const guard={martialCounter:{technique:'mc-intent',against:'kinetic',investment:2}};
  const opt=inspectCombatComposition(personal,'elder','player',guard);assert.ok(opt.ready,JSON.stringify(opt));assert.equal(opt.seconds,1);
  const q={requestId:'native-interception',campaignId:personal.campaignId,expectedRevision:personal.revision,rulesVersion:personal.rulesVersion,actorId:'elder',intent:opt.intent,targetId:opt.targetId,inputs:opt.inputs};
  const prepared=resolve(personal,q,'player');assert.equal(prepared.result.status,'committed',JSON.stringify(prepared.result));validate(prepared.state);
  assert.equal(prepared.result.techniqueUse.vitalDelta,-24);assert.equal(prepared.result.combat.counter.system,'martial');assert.ok(prepared.result.combat.counter.capacity>1000);
  assert.equal(inspectCombatComposition(personal,'elder','player',{martialCounter:{technique:'mc-intent',against:'magical'}}).ready,false);
  const duel=structuredClone(personal);duel.actors.elder.attribute=140;
  duel.actors.rival.agency.personality={ambition:30,diligence:80,caution:95,compassion:20,sociability:30};
  const composition={martialStrike:{technique:'mc-manifestation',application:'manifestation',opponent:'rival',tempo:'committed',investment:4}};
  const attack=inspectCombatComposition(duel,'elder','player',composition);assert.ok(attack.ready);
  const request={...q,requestId:'contested-manifestation',targetId:attack.targetId,inputs:attack.inputs};
  const {resolveEncounter}=await import('./engine.mjs');
  const result=resolveEncounter(duel,request,'player');assert.equal(result.result.status,'committed',JSON.stringify(result.result));validate(result.state);
  assert.equal(result.result.combat.exchange.reaction.kind,'guard');assert.equal(result.result.combat.exchange.reaction.mode,'counter');
  assert.equal(result.result.combat.hit,true);assert.ok(result.result.combat.counter.absorbed>0);
  assert.ok(result.state.martial.rival.vital<duel.martial.rival.vital);assert.equal(result.state.martial.elder.vital,duel.martial.elder.vital-64);
  assert.equal(result.state.time,duel.time+attack.seconds);assert.equal(result.state.revision,duel.revision+2);
  assert.deepEqual(resolveEncounter(result.state,request,'player'),{state:result.state,result:result.result});
  const quiet=resolve(duel,request,'player');assert.equal(quiet.result.status,'committed');assert.ok(result.result.combat.damage<quiet.result.combat.damage);
  ctx.diagnostic(JSON.stringify({interception:'manifestation',unguarded:quiet.result.combat.damage,guarded:result.result.combat.damage,absorbed:result.result.combat.counter.absorbed,defenderVital:duel.martial.rival.vital-result.state.martial.rival.vital}));
  // A previously committed manifestation establishes genuine exertion
  // recovery. During it a limited interception is possible, but a fresh
  // offensive release or maximum-power counter cannot bypass recovery.
  const recovering=quiet.state,deadline=recovering.actors.elder.combatRecovery.until;
  assert.ok(deadline>recovering.time);
  assert.equal(inspectCombatComposition(recovering,'elder','player',composition).reason,'combat-recovering');
  assert.equal(inspectCombatComposition(recovering,'elder','player',{martialCounter:{technique:'mc-intent',against:'kinetic',investment:4}}).reason,'combat-recovering');
  const limited=inspectCombatComposition(recovering,'elder','player',guard);assert.ok(limited.ready,JSON.stringify(limited));
  const defensive=resolve(recovering,{...q,requestId:'exertion-interception',expectedRevision:recovering.revision,targetId:limited.targetId,inputs:limited.inputs},'player');
  assert.equal(defensive.result.status,'committed',JSON.stringify(defensive.result));validate(defensive.state);
  assert.equal(defensive.result.techniqueUse.vitalDelta,-24);
  assert.equal(defensive.state.actors.elder.combatRecovery.until,deadline);
  assert.equal(defensive.state.time,recovering.time+1);
  assert.equal(inspectCombatComposition(defensive.state,'elder','player',composition).reason,'combat-recovering');
  // Damage-induced stagger requires actual delivered harm relative to
  // attained bodily tolerance. A heavy release alone does not guarantee it.
  const heavy={martialStrike:{technique:'mc-manifestation',application:'manifestation',opponent:'rival',tempo:'heavy',investment:4}};
  const heavyOpt=inspectCombatComposition(duel,'elder','player',heavy);assert.ok(heavyOpt.ready);
  const struck=resolve(duel,{...q,requestId:'heavy-contact',targetId:heavyOpt.targetId,inputs:heavyOpt.inputs},'player');
  assert.equal(struck.result.status,'committed');validate(struck.state);
  const victim=structuredClone(struck.state);delete victim.actors.rival.agency;victim.actors.rival.controller='player';
  const health=victim.actors.rival.living.health,damage=struck.result.combat.damage,threshold=Math.ceil(health.maxHp/10);
  assert.ok(damage>0&&health.hp>0);
  assert.equal(health.hp,duel.actors.rival.living.health.hp-damage);
  assert.equal(struck.result.combat.staggered===true,damage>=threshold);
  if(damage>=threshold){
   assert.equal(victim.actors.rival.combatRecovery.cause,'stagger');
   assert.equal(inspectCombatComposition(victim,'rival','player',guard).reason,'combat-recovering');
  }else{
   assert.equal(victim.actors.rival.combatRecovery,undefined);
   assert.ok(inspectCombatComposition(victim,'rival','player',guard).ready);
  }
  ctx.diagnostic(JSON.stringify({heavyContact:{damage,threshold,staggered:struck.result.combat.staggered===true}}));
 }

 const impact={onSuccess:{damage:100000,damageKind:'kinetic'}};
 const golden=foundation.martialLaws[law].mc01.embodiment.golden.resistance;
 const reserve=n.martial.elder.vital;
 for(let i=0;i<3;i++){
  const effect=bodyProtection(n,'elder',{combatImpact:true},impact,true);
  assert.equal(effect.absorbed,golden*8*64);assert.equal(effect.plan.onSuccess.damage,100000-golden*8*64);
 }
 assert.equal(n.martial.elder.vital,reserve);
 assert.equal(bodyProtection(n,'elder',{},impact,true).absorbed,golden);
 const snapshot=id=>({hp:n.actors[id].living.health.hp,maxHp:n.actors[id].living.health.maxHp,stamina:n.actors[id].living.health.stamina,vital:n.martial[id].vital,vitalCapacity:martialCapacity(n,id),force:embodiedCapability(n,id).force,resistance:intrinsicDurability(n,id).kinetic,golden:bodyProtection(n,id,{combatImpact:true},impact,true).absorbed,surrender:n.actors[id].combatSurrender});
 const opening=Object.fromEntries(['elder','rival'].map(id=>[id,snapshot(id)])),start=n.time,deadline=start+300,actions={},applications={};
 let turns=0,contacts=0,overlaps=0,absorbed=0,delivered=0,peak=0;const intensities={};
 const ended=()=>['elder','rival'].find(id=>!n.actors[id].living.health.hp||n.actors[id].combatSurrender||n.actors[id].location!=='yard');
 for(let i=0;i<600&&n.time<deadline&&!ended();i++){
  const before=n,turn=resolveScheduledNpcTurn(n,'world',{focusActor:'a',completeBy:deadline});
  if(!turn){const wait=resolve(n,{requestId:'iron-observe-'+n.revision,campaignId:n.campaignId,expectedRevision:n.revision,rulesVersion:n.rulesVersion,actorId:'a',intent:'wait',targetId:'wait-1'},'player');assert.equal(wait.result.status,'committed',JSON.stringify(wait.result));n=wait.state;continue;}
  assert.equal(turn.result.status,'committed',JSON.stringify(turn.result));n=turn.state;validate(n);turns++;assert.ok(n.time>before.time&&n.time<=deadline);
  const r=turn.result,t=n.targets[r.npcAction.targetId],key=r.cultivation?.kind??r.combat?.kind??r.npcAction.intent;
  actions[key]=(actions[key]??0)+1;
  if(t.martialUse){const app=t.martialUse.application;applications[app]=(applications[app]??0)+1;}
  if(r.combat?.kind==='strike'){
   const f=r.combat.execution?.investment??1;intensities[f]=(intensities[f]??0)+1;
   peak=Math.max(peak,r.combat.offense?.potentialDamage??0);
   if(r.combat.hit){contacts++;absorbed+=r.combat.impact?.nativeAbsorbed??0;delivered+=r.combat.damage;}
  }
  if(r.combat?.exchange||r.nativeExchange)overlaps++;
 }
 assert.ok(turns>0&&contacts>0);assert.ok(ended()||n.time===deadline);assert.deepEqual(n.actors.a.living,s.actors.a.living);
 ctx.diagnostic(JSON.stringify({encounter:'iron-pass',elapsed:n.time-start,endpoint:ended()??'time-limit',turns,contacts,overlaps,absorbed,delivered,peak,intensities,actions,applications,opening,final:Object.fromEntries(['elder','rival'].map(id=>[id,snapshot(id)]))}));
});


test('a newly authored ancient Supreme Divinity has real historical native structures and independent evidence without current consent',async()=>{
 const {candidateGodhoodLaw,withMiddleGodhood,withAdvancedGodhood,withApexGodhood,withGodhoodIdentity,withGodhoodRefinement,divineRanks}=await import('./godhood.mjs');
 const s=setup(true),b=person(),rival=historyPeer(b,'rival','divine'),custodian=historyPeer(b,'custodian','divine');b.actors.elder.living.origin='divine';b.lifecycles.elder.ageSeconds=4000*YEAR;
 const law='ancient-firmament',d=(id,loc)=>{b.entities[id]={kind:'site',name:id,summary:'An independently recognised historical domain.',links:[]};b.facts['fact-'+id]={entityId:id,text:'Historical recognition of '+id,kind:'fact',discovery:'narrative'};custodian.knowledge.push('fact-'+id);return {law,location:loc,fact:'fact-'+id,concept:'memory',custodian:'custodian'};};
 b.divineDomains={primary:d('primary','yard'),satellite:d('satellite','old-archive'),rivalDomain:d('rivalDomain','quiet-isle')};b.actors.elder.knowledge.push('fact-primary','fact-satellite');rival.knowledge.push('fact-rivalDomain');
 b.divinities={elder:{origin:'traditional'},rival:{origin:'traditional'},custodian:{origin:'traditional'}};
 b.divineFirmamentLaws={[law]:withGodhoodRefinement(withGodhoodIdentity(withApexGodhood(withAdvancedGodhood(withMiddleGodhood(candidateGodhoodLaw())))))};
 b.divineFirmamentEnroll=Object.fromEntries(['elder','rival'].map(id=>[id,{law,talent:{group:'divine',disciplines:['godhood'],profile:'A'},focus:'legacy'}]));
 const source=(id,loc)=>{b.entities[id]={kind:'site',name:id,summary:'A finite historical essence well.',links:[]};b.facts['fact-'+id]={entityId:id,text:'An established finite source',kind:'fact',discovery:'narrative'};return {law,location:loc,fact:'fact-'+id,capacity:1000000000};};b.divineEssenceSources={first:source('first','yard'),second:source('second','old-archive')};
 const use=(actor,domain,mode,location)=>({location,progress:0,context:{actorId:actor,description:'Historical application recorded in the biography.',dc:1,cost:1,seconds:30,uses:1,requiresKnowledge:[],successFacts:[]},godhoodUse:{law,domain,mode}});
 const proof=(location,kind,extra)=>({location,progress:0,godhood:{law,kind,seconds:30,dc:1,...extra}});
 b.targets={elderAuthority:use('elder','primary','authority','yard'),rivalAuthority:use('rival','rivalDomain','authority','quiet-isle'),opposition:proof('yard','oppose-manifestation',{subject:'primary',rival:'rival'}),personalLaw:use('elder','satellite','personal-law','old-archive'),restore:proof('yard','restore-essence-source',{subject:'primary',source:'first',amount:100}),reciprocity:proof('yard','deliver-accord',{subject:'primary',recipient:'rival',destination:'rivalDomain',amount:100}),sovereignty:proof('yard','integrate-sovereignty',{subject:'primary',primary:'first',satellite:'second',amount:100})};
 const choice={rank:16,deu:500,domain:'primary',reservoir:20,authorityMission:'elderAuthority',oppositionMission:'opposition',satellite:'satellite',network:30,personalLawMission:'personalLaw',continuity:40,restorationMission:'restore',reciprocityMission:'reciprocity',sovereigntyMission:'sovereignty'};
 b.historicalAttainment={elder:{fact:'fact-elder',native:{godhood:choice}},rival:{fact:'fact-rival',native:{godhood:{rank:7,domain:'rivalDomain',authorityMission:'rivalAuthority'}}}};
 const o=author(s,b);assert.equal(o.result.status,'committed',JSON.stringify(o.result));const n=o.state,m=n.divineFirmaments.elder;validate(n);assert.deepEqual(m.proofs,divineRanks);assert.equal(m.open.length,1179);assert.equal(m.satellite,'satellite');assert.equal(m.reservoir.balance,20);assert.equal(m.network.balance,30);assert.equal(m.continuity.balance,40);assert.equal(m.manifestation.remaining,0);assert.equal(m.delegation,undefined);assert.equal(m.kingdom.grant,undefined);assert.equal(m.accord,undefined);assert.equal(n.divinities.elder.dp,0);assert.equal(n.divineEssenceSources.first.remaining,b.divineEssenceSources.first.capacity);assert.equal(n.time,s.time);assert.deepEqual(n.actors.a,s.actors.a);
 for(const edit of [x=>{delete x.historicalAttainment.elder.native.godhood.authorityMission;},x=>{x.historicalAttainment.elder.native.godhood.satellite='primary';},x=>{x.historicalAttainment.rival.native.godhood.rank=6;},x=>{x.targets.reciprocity.godhood.recipient='elder';},x=>{x.historicalAttainment.elder.native.godhood.continuity=Number.MAX_SAFE_INTEGER;},x=>{x.historicalAttainment.elder.native.godhood={proofs:divineRanks,domain:'primary'};}]){const bad=structuredClone(b);edit(bad);const r=author(s,bad);assert.equal(r.result.status,'rejected',JSON.stringify(r.result));assert.equal(r.state,s);}
});


test('historical primordial Genesis proof preserves independent scopes without claiming or changing them, then restores a sanctuary through paid live actions',async()=>{
 const {candidateTransmutationLaw}=await import('./transmutation.mjs'),{damageHabitatCapacity}=await import('./world-scope.mjs'),s=setup(),b=person(),peer=historyPeer(b,'peer');
 const law=candidateTransmutationLaw('fruit','biomass');Object.assign(law,{maxStage:17,infrastructure:true,charge:200,metabolic:100,strain:100});
 const define=(id,kind,extra={})=>{b.entities[id]={kind,name:id,summary:'A registered historical place or species.',links:[]};b.facts['fact-'+id]={entityId:id,text:'Earlier history of '+id,kind:'fact',discovery:'narrative'};b.actors.elder.knowledge.push('fact-'+id);return {fact:'fact-'+id,...extra};};
 b.worldScopes={realm:{kind:'realm',...define('realm','realm',{resistance:1})},world:{kind:'world',...define('world','world',{parent:'realm',resistance:1})},other:{kind:'world',...define('other','world',{parent:'realm',resistance:1})},region:{kind:'region',...define('region','region',{parent:'world',locations:['yard'],resistance:1})},annex:{kind:'region',...define('annex','region',{parent:'other',locations:['old-archive'],resistance:1})}};
 b.wildSpecies={oldplant:define('oldplant','species',{family:'plant'}),newplant:define('newplant','species',{family:'plant'})};b.biospheres={region:{capacity:100,populations:{oldplant:20}},annex:{capacity:100,populations:{oldplant:10}}};
 const grove=define('grove','site');b.entities.grove.links=[{kind:'actor',id:'elder'}];peer.knowledge.push(grove.fact);
 b.items={fruit:{name:'Fruit',kind:'food'},biomass:{name:'Substrate',kind:'material'}};b.stocks={grove:{},elder:{}};
 b.transmutationLaws={ge:law};b.transmutationEnroll=Object.fromEntries(['elder','peer'].map(id=>[id,{law:'ge',talent:{group:'genesis',disciplines:['transmutation'],profile:'C'}}]));
 b.genesisSites={grove:{owner:'elder',law:'ge',location:'yard',fact:grove.fact,output:'fruit'}};
 const target=(kind,subject,extra={})=>({location:'yard',progress:0,transmutation:{law:'ge',kind,subject,seconds:12,dc:1,...extra}});
 b.targets={species:target('reconstruct-species','region',{from:'oldplant',to:'newplant'}),dominion:target('assert-life-dominion','region'),formation:target('form-biosphere','world',{species:'newplant'}),primordial:target('unify-primordial','realm',{species:'newplant'}),sanctuary:target('form-genesis-sanctuary','grove'),restore:target('restore-sanctuary-life','grove',{species:'newplant'})};
 const choice={stage:17,organ:'bone',modifications:['bone','muscle'],integrated:['bone','muscle'],adaptationProof:'kinetic',refinement:'resilience',gcu:100,metabolic:100,legacy:{fact:grove.fact,partner:'peer',site:'grove',cycles:1,stock:0,apex:{speciesMission:'species',dominionMission:'dominion',genesisMission:'formation',primordialMission:'primordial'}}};
 b.historicalAttainment={elder:{fact:'fact-elder',native:{transmutation:choice},stock:{biomass:32}},peer:{fact:'fact-peer',native:{transmutation:{stage:1}}}};
 const o=author(s,b);assert.equal(o.result.status,'committed',JSON.stringify(o.result));let n=o.state;const m=n.transmutation.elder;assert.equal(m.proofs.length,17);assert.equal(m.open.length,602);assert.equal(m.primordialProof,'realm');assert.equal(m.genesisProof,'world');assert.equal(m.dominionProof,'region');assert.equal(m.speciesProof,'region');assert.deepEqual(n.biospheres,b.biospheres);assert.equal(Object.keys(n.lifeDominions??{}).length,0);assert.equal(Object.keys(n.genesisSanctuaries??{}).length,0);assert.equal(m.bond,undefined);validate(n);
 for(const edit of [x=>{x.historicalAttainment.elder.native.transmutation.legacy.apex.genesisMission='dominion';},x=>{x.actors.elder.knowledge=x.actors.elder.knowledge.filter(f=>f!=='fact-newplant');},x=>{x.historicalAttainment.elder.native.transmutation.legacy.apex.primordialMission='formation';}]){const bad=structuredClone(b);edit(bad);const r=author(s,bad);assert.equal(r.result.status,'rejected',JSON.stringify(r.result));assert.equal(r.state,s);}
 damageHabitatCapacity(n,'region',60);assert.equal(n.biospheres.region.capacity,40);
 const turn=(targetId,requestId)=>{const a=n.actors.elder;a.agency.goals=[{id:'restoration',targetId,intent:'cultivate-transmutation',motive:'duty',priority:100,repeat:false,done:false}];a.agency.routine.nextAt=n.time;const r=resolve(n,{requestId,campaignId:n.campaignId,expectedRevision:n.revision,rulesVersion:n.rulesVersion,actorId:'elder',intent:'npc-turn',targetId:'elder'},'world');assert.equal(r.result.status,'committed',JSON.stringify(r.result));assert.equal(r.result.success,true,JSON.stringify(r.result));n=r.state;};
 turn('sanctuary','historical-form-sanctuary');assert.equal(n.genesisSanctuaries.grove.region,'region');assert.equal(n.goods.stocks.elder.biomass,12);
 turn('restore','historical-restore-ecology');assert.equal(n.biospheres.region.capacity,50);assert.equal(n.biospheres.region.populations.newplant,10);assert.equal(n.goods.stocks.elder.biomass,undefined);assert.equal(n.biospheres.annex.capacity,100);assert.equal(n.lifeDominions?.realm,undefined);validate(n);
});


test('WG-03 established off-screen NPC can attain a lawful new Martial realm without historical session replay',()=>{
 const s=setup(true),b=person(),law='foundation-martial';b.actors.elder.location='distant-hall';
 Object.assign(b,martialProductionFoundation());b.martialEnroll={elder:{law,talent:{group:'martial',disciplines:['martial'],profile:'B'}}};
 b.historicalAttainment={elder:{fact:'fact-elder',native:{martial:{realm:6,vital:7}}}};
 let o=author(s,b);assert.equal(o.result.status,'committed',o.result.detail);let n=o.state;
 const definition=(id,from,native)=>({facts:{[id]:{entityId:'person-elder',text:'Independent training in the distant hall.',kind:'fact',discovery:'narrative'}},npcDevelopment:{elder:{fact:id,...(from?{from,native}:{})}}});
 const mark=resolve(n,request(n,definition('fact-departure'),'departure'),'gm');assert.equal(mark.result.status,'committed',mark.result.detail);n=mark.state;
 const early=resolve(n,request(n,definition('fact-too-early','departure',{martial:{realm:7}}),'early'),'gm');assert.equal(early.result.status,'rejected');assert.equal(early.state,n);
 const wait=resolve(n,{requestId:'time-away',campaignId:n.campaignId,expectedRevision:n.revision,rulesVersion:n.rulesVersion,actorId:'a',intent:'wait',targetId:'wait-3600'},'player');assert.equal(wait.result.status,'committed',wait.result.detail);n=wait.state;
 const before=structuredClone(n),q=request(n,definition('fact-new-realm','departure',{martial:{realm:7}}),'return-growth');
 const unauthorized=resolve(n,q,'player');assert.equal(unauthorized.result.status,'rejected');
 const grown=resolve(n,q,'gm');assert.equal(grown.result.status,'committed',grown.result.detail);n=grown.state;validate(n);
 assert.equal(mcRealm(n.martial.elder),7);assert.equal(n.time,before.time);assert.equal(n.rng,before.rng);assert.equal(n.revision,before.revision+1);
 assert.equal(n.martial.elder.vital,before.martial.elder.vital);assert.equal(n.actors.elder.mana,before.actors.elder.mana);
 assert.deepEqual(n.actors.elder.living.development,before.actors.elder.living.development);assert.deepEqual(n.actors.a,before.actors.a);
 assert.deepEqual(n.actors.elder.agency,before.actors.elder.agency);assert.deepEqual(n.actors.elder.living.health.injuries,before.actors.elder.living.health.injuries);
 assert.equal(n.actors.elder.living.health.maxHp-n.actors.elder.living.health.hp,before.actors.elder.living.health.maxHp-before.actors.elder.living.health.hp);
 assert.equal(n.actors.elder.living.health.stamina,before.actors.elder.living.health.stamina);
 assert.equal(grown.result.world.npcDevelopment.elder.seconds,3600);assert.equal(grown.result.roll,undefined);assert.equal(grown.result.world.historicalTraining,undefined);
 assert.deepEqual(resolve(n,q,'gm'),grown);
 const overlap=resolve(n,request(n,definition('fact-overlap','departure',{martial:{realm:8}}),'overlap'),'gm');assert.equal(overlap.result.status,'rejected');assert.equal(overlap.state,n);
 assert.ok(!n.actors.a.knowledge.includes('fact-new-realm'));
});
test('WG-03 Arcane authoring retains existing repertoire and rejects unsupported or unearned development atomically',()=>{
 const s=setup(true),b=person();b.actors.elder.location='distant-hall';b.arcaneLaws={ac:candidateArcaneLaw(3)};
 // Use a complete refined law, as required by the current retrospective route.
 b.arcaneLaws.ac=withArcaneRefinement(b.arcaneLaws.ac);
 b.arcaneEnroll={elder:{law:'ac',talent:{group:'arcane',disciplines:['arcane'],profile:'B'}}};
 b.arcaneSpells={lance:{law:'ac',name:'Lance',components:['flame','lance'],seconds:2},thread:{law:'ac',name:'Thread',components:['flame','lance','focus'],seconds:2}};
 b.historicalAttainment={elder:{fact:'fact-elder',native:{arcane:{circle:1,learnedSpells:['lance']}}}};
 let o=author(s,b);assert.equal(o.result.status,'committed',o.result.detail);let n=o.state;
 const def=(fact,from,native)=>({facts:{[fact]:{entityId:'person-elder',text:'Private arcane studies.',kind:'fact',discovery:'narrative'}},npcDevelopment:{elder:{fact,...(from?{from,native}:{})}}});
 o=resolve(n,request(n,def('fact-arcane-away'),'arcane-away'),'gm');assert.equal(o.result.status,'committed',o.result.detail);n=o.state;
 o=resolve(n,{requestId:'arcane-time',campaignId:n.campaignId,expectedRevision:n.revision,rulesVersion:n.rulesVersion,actorId:'a',intent:'wait',targetId:'wait-3600'},'player');assert.equal(o.result.status,'committed',o.result.detail);n=o.state;
 for(const [k,native] of Object.entries({impossible:{arcane:{circle:3,learnedSpells:[]}},unsupported:{godhood:{rank:2}},refill:{arcane:{circle:2,learnedSpells:['thread'],mana:999}}})){
  const bad=resolve(n,request(n,def('fact-'+k,'arcane-away',native),k),'gm');assert.equal(bad.result.status,'rejected',k);assert.equal(bad.state,n);
 }
 const old=n,o2=resolve(n,request(n,def('fact-arcane-growth','arcane-away',{arcane:{circle:2,learnedSpells:['thread']}}),'arcane-growth'),'gm');
 assert.equal(o2.result.status,'committed',o2.result.detail);n=o2.state;validate(n);assert.equal(n.arcane.elder.circle,2);assert.ok(n.arcane.elder.spells.lance.proven&&n.arcane.elder.spells.thread.proven);assert.equal(n.actors.elder.mana,old.actors.elder.mana);assert.equal(n.time,old.time);
});


test('WG-03 Soul and Dimensional growth retains personal conditions, resources and pre-existing study in one authored interval',()=>{
 const s=setup(true),b=person();b.actors.elder.location='distant-hall';
 for(const part of soulFoundation())Object.assign(b,part);
 b.dimensionalLaws=spatialLifeFoundation().dimensionalLaws;
 b.soulEnroll={elder:{law:'foundation-soul',talent:{group:'soul',disciplines:['soul'],profile:'B'}}};
 b.dimensionalEnroll={elder:{law:'foundation-dimensional',talent:{group:'dimensional',disciplines:['dimensional'],profile:'B'}}};
 b.historicalAttainment={elder:{fact:'fact-elder',native:{soul:{stage:1,su:4,essence:0,coherence:55,integrity:80,consciousness:80},dimensional:{attainment:1,sru:3,strain:5,integrity:25}}}};
 let o=author(s,b);assert.equal(o.result.status,'committed',o.result.detail);let n=o.state;
 const def=(fact,from,native)=>({facts:{[fact]:{entityId:'person-elder',text:'Private cultivation and spatial studies during absence.',kind:'fact',discovery:'narrative'}},npcDevelopment:{elder:{fact,...(from?{from,native}:{})}}});
 o=resolve(n,request(n,def('fact-away'),'soul-away'),'gm');assert.equal(o.result.status,'committed',o.result.detail);n=o.state;
 o=resolve(n,{requestId:'soul-time',campaignId:n.campaignId,expectedRevision:n.revision,rulesVersion:n.rulesVersion,actorId:'a',intent:'wait',targetId:'wait-3600'},'player');assert.equal(o.result.status,'committed',o.result.detail);n=o.state;
 const old=n,q=request(n,def('fact-soul-growth','soul-away',{soul:{stage:2},dimensional:{attainment:2}}),'soul-growth');
 o=resolve(n,q,'gm');assert.equal(o.result.status,'committed',o.result.detail);n=o.state;validate(n);
 assert.equal(n.souls.elder.proofs.length,2);assert.equal(n.dimensional.elder.proofs.length,2);
 for(const k of ['su','essence','coherence','integrity','consciousness'])assert.equal(n.souls.elder[k],old.souls.elder[k],k);
 for(const k of ['sru','strain','integrity'])assert.equal(n.dimensional.elder[k],old.dimensional.elder[k],k);
 assert.equal(n.time,old.time);assert.equal(n.rng,old.rng);assert.equal(o.result.world.npcDevelopment.elder.seconds,3600);
 assert.deepEqual(o.result.world.npcDevelopment.elder.systems,{soul:{before:1,after:2},dimensional:{before:1,after:2}});
});


test('WG-03 private career, disposition and original Martial manifestation develop without current activation or fabricated rolls',()=>{
 const s=setup(true),b=person(),law='foundation-martial';b.actors.elder.location='distant-hall';
 const peer=historyPeer(b,'peer');peer.location='distant-hall';
 Object.assign(b,martialProductionFoundation());
 b.accounts=['elder'];b.professions={carving:{skills:['shaping','finish'],qualifications:['master-license'],levels:[{cp:0,title:'Learner'},{cp:20,title:'Artisan'}]}};
 b.backgrounds={elder:{events:[{fact:'fact-elder',ageSeconds:30*YEAR}],careers:{carving:{fact:'fact-elder',record:{cp:8,skills:['shaping'],qualifications:[],reputation:0}}},proofs:[]}};
 b.martialEnroll={elder:{law,talent:{group:'martial',disciplines:['martial'],profile:'B'}}};
 b.historicalAttainment={elder:{fact:'fact-elder',native:{martial:{realm:6,vital:7}}}};
 let o=author(s,b);assert.equal(o.result.status,'committed',o.result.detail);let n=o.state;
 const def=(fact,extra={})=>({facts:{[fact]:{entityId:'person-elder',text:'Independent craft and personal practice in the distant hall.',kind:'fact',discovery:'narrative'}},npcDevelopment:{elder:{fact,...extra}}});
 o=resolve(n,request(n,def('fact-craft-away'),'craft-away'),'gm');assert.equal(o.result.status,'committed',o.result.detail);n=o.state;
 o=resolve(n,{requestId:'craft-time',campaignId:n.campaignId,expectedRevision:n.revision,rulesVersion:n.rulesVersion,actorId:'a',intent:'wait',targetId:'wait-3600'},'player');assert.equal(o.result.status,'committed',o.result.detail);n=o.state;
 const before=n,plan={from:'craft-away',career:{carving:{cp:28,skills:['finish'],mastery:{shaping:25,finish:10},reputation:5}},disposition:{personality:{ambition:86},relationships:{peer:{respect:32}}},manifestations:[{design:{name:'Reed-force',manifestation:'blade',application:'strike',pathways:[]},stage:'Emerging'}]};
 for(const [key,bad] of Object.entries({license:{...plan,career:{carving:{qualifications:['master-license']}}},mature:{...plan,manifestations:[{...plan.manifestations[0],stage:'Mature'}]},playerRelation:{...plan,disposition:{relationships:{a:{trust:100}}}}})){
  const r=resolve(n,request(n,def('fact-'+key,bad),key),'gm');assert.equal(r.result.status,'rejected');assert.equal(r.state,n);
 }
 const q=request(n,def('fact-developed-life',plan),'developed-life');o=resolve(n,q,'gm');assert.equal(o.result.status,'committed',o.result.detail);n=o.state;validate(n);
 const receipt=o.result.world.npcDevelopment.elder,id=receipt.manifestations[0].id;
 assert.equal(n.martial.elder.depth.techniques[id].proven,true);assert.equal(n.martial.elder.vital,before.martial.elder.vital);assert.equal(n.martial.elder.personalBlades,undefined);
 assert.equal(n.actors.elder.career.carving.cp,28);assert.deepEqual(n.actors.elder.career.carving.qualifications,[]);assert.equal(n.actors.elder.career.carving.mastery.shaping,25);
 assert.equal(n.actors.elder.agency.personality.ambition,86);assert.equal(n.actors.elder.agency.relationships.peer.respect,32);assert.deepEqual(n.actors.peer,before.actors.peer);
 assert.deepEqual(n.actors.elder.agency.memory,before.actors.elder.agency.memory);assert.deepEqual(n.actors.elder.agency.consents,before.actors.elder.agency.consents);
 assert.equal(n.backgrounds.elder.events.at(-1).fact,'fact-developed-life');assert.deepEqual(n.economy.balances,before.economy.balances);assert.equal(n.time,before.time);assert.equal(n.rng,before.rng);assert.deepEqual(resolve(n,q,'gm'),o);
});


// Each fixture begins as an already registered independent NPC. All growth
// passes through ordinary authenticated registration after actual elapsed time.
function retrospectiveFixture(b,tag){
 const s=setup(true);b.actors.elder.location='distant-hall';
 let o=author(s,b);assert.equal(o.result.status,'committed',o.result.detail);let n=o.state;
 const def=(fact,extra={})=>({facts:{[fact]:{entityId:'person-elder',text:'Independent study during a period of absence.',kind:'fact',discovery:'narrative'}},npcDevelopment:{elder:{fact,...extra}}});
 const from=tag+'-away';o=resolve(n,request(n,def('fact-'+from),from),'gm');assert.equal(o.result.status,'committed',o.result.detail);n=o.state;
 o=resolve(n,{requestId:tag+'-time',campaignId:n.campaignId,expectedRevision:n.revision,rulesVersion:n.rulesVersion,actorId:'a',intent:'wait',targetId:'wait-3600'},'player');assert.equal(o.result.status,'committed',o.result.detail);n=o.state;
 return {n,apply(extra,suffix='growth'){const name=tag+'-'+suffix;return resolve(n,request(n,def('fact-'+name,{from,...extra}),name),'gm');}};
}
function assertRetrospective(n,o,system,old,next){
 assert.equal(o.result.status,'committed',o.result.detail);validate(o.state);
 assert.deepEqual(o.result.world.npcDevelopment.elder.systems[system],{before:old,after:next});
 assert.equal(o.state.time,n.time);assert.equal(o.state.rng,n.rng);assert.equal(o.result.roll,undefined);
 assert.deepEqual(o.state.actors.a,n.actors.a);assert.equal(o.state.actors.elder.mana,n.actors.elder.mana);
 return o.state;
}
test('WG-03 Martial worldborne and primordial attainment use an actual realm and retain the adapted identity',()=>{
 const b=person(),law='foundation-martial';Object.assign(b,martialProductionFoundation());
 b.entities['distant-hall']={kind:'realm',name:'Distant Realm',summary:'The actual place of private cultivation.',links:[]};
 b.entities['other-realm']={kind:'realm',name:'Other Realm',summary:'A separate realm.',links:[]};
 b.martialEnroll={elder:{law,talent:{group:'martial',disciplines:['martial'],profile:'B'}}};
 b.historicalAttainment={elder:{fact:'fact-elder',native:{martial:{realm:22,vital:7}}}};
 const {n,apply}=retrospectiveFixture(b,'martial-primordial');
 for(const [label,plan] of Object.entries({absent:{realm:23},remote:{realm:24,adaptedRealm:'other-realm'},unknown:{realm:23,adaptedRealm:'not-a-realm'}})){
  const bad=apply({native:{martial:plan}},label);assert.equal(bad.result.status,'rejected');assert.equal(bad.state,n);
 }
 const after=assertRetrospective(n,apply({native:{martial:{realm:24,adaptedRealm:'distant-hall'}}}),'martial',22,24),m=after.martial.elder;
 assert.equal(mcRealm(m),24);assert.equal(m.mc01.apex.adaptedRealm,'distant-hall');assert.deepEqual(m.mc01.apex.completed,['domain','soul','heavenly','sovereignty','worldborne','primordial']);
 assert.equal(m.mc01.apex.field,undefined);assert.equal(m.vital,n.martial.elder.vital);assert.equal(after.actors.elder.location,n.actors.elder.location);
 assert.ok(after.actors.elder.living.health.maxHp>n.actors.elder.living.health.maxHp);
});
test('WG-03 Dimensional pocket and navigation use owned storage and real known travel without moving goods or actors',()=>{
 const b=person(),law='foundation-dimensional';b.dimensionalLaws=spatialLifeFoundation().dimensionalLaws;
 b.dimensionalEnroll={elder:{law,talent:{group:'spatial',disciplines:['dimensional'],profile:'B'}}};
 b.dimensionalAnchors={};
 for(const [id,loc] of [['west','distant-hall'],['east','far-hall'],['west2','distant-hall']]){
  b.entities[id]={kind:'site',name:id,summary:'Known spatial landmark',links:[]};
  b.facts['fact-'+id]={entityId:id,text:'Known anchor.',kind:'fact',discovery:'narrative'};b.actors.elder.knowledge.push('fact-'+id);
  b.dimensionalAnchors[id]={law,location:loc,fact:'fact-'+id};
 }
 b.entities.rift={kind:'site',name:'Known rift',summary:'A periodic known connection',links:[]};
 b.facts['fact-rift']={entityId:'rift',text:'Rift between the attuned landmarks',kind:'fact',discovery:'narrative'};b.actors.elder.knowledge.push('fact-rift');
 b.dimensionalRifts={rift:{law,from:'west',to:'east',fact:'fact-rift',opensAt:10,closesAt:300,requires:[],mana:2}};
 b.entities.pocket={kind:'site',name:'Personal pocket',summary:'Empty personal storage',links:[]};
 b.dimensionalPockets={pocket:{owner:'elder',law}};b.stocks={pocket:{}};
 b.targets={road1:{location:'distant-hall',progress:0,travel:{to:'middle-hall',cost:0,seconds:10,requires:[],knowledge:'fact-west'}},road2:{location:'middle-hall',progress:0,travel:{to:'far-hall',cost:0,seconds:10,requires:[],knowledge:'fact-east'}}};
 b.historicalAttainment={elder:{fact:'fact-elder',native:{dimensional:{attainment:7,anchors:['west','east','west2'],sru:12,strain:5,integrity:25}}}};
 const {n,apply}=retrospectiveFixture(b,'spatial-pocket');
 const pocket={id:'pocket',anchor:'west'},navigation={subject:'west',other:'east',routes:['road1','road2']};
 const after=assertRetrospective(n,apply({native:{dimensional:{attainment:9,pocket,navigation}}}),'dimensional',7,9),m=after.dimensional.elder;
 assert.equal(m.pocket,'pocket');assert.equal(m.proofs.at(-1),'navigation');assert.equal(m.boundary,undefined);assert.equal(m.pocketAperture,undefined);
 for(const k of ['sru','strain','integrity','anchors'])assert.deepEqual(m[k],n.dimensional.elder[k]);
 for(const k of ['goods','targets','dimensionalPockets'])assert.deepEqual(after[k],n[k]);
 assert.equal(after.actors.elder.location,n.actors.elder.location);
 for(const [label,plan] of Object.entries({wrongOwner:{attainment:8,pocket:{id:'unknown',anchor:'west'}},remote:{attainment:8,pocket:{id:'pocket',anchor:'east'}},noRoute:{attainment:9,pocket},broken:{attainment:9,pocket,navigation:{...navigation,routes:['road2','road1']}},rift:{attainment:10,pocket,navigation}})){
  const bad=apply({native:{dimensional:plan}},label);assert.equal(bad.result.status,'rejected',label);assert.equal(bad.state,n);
 }
 const rift={id:'rift',at:20},authority={anchor:'west',other:'west2',rift:'rift'};
 const upper=assertRetrospective(n,apply({native:{dimensional:{attainment:14,pocket,navigation,rift,authority}}},'dominion'),'dimensional',7,14),d=upper.dimensional.elder;
 assert.deepEqual(d.riftHistory,['rift']);assert.equal(d.authorityUsed,'west');assert.equal(d.authority.until,upper.time);
 assert.deepEqual(d.sanctuary,{anchor:'west',other:'west2',mode:'dominion',until:upper.time,remaining:0});
 for(const k of ['sru','strain','integrity','anchors'])assert.deepEqual(d[k],n.dimensional.elder[k]);
 for(const k of ['goods','dimensionalRifts','targets','dimensionalPockets'])assert.deepEqual(upper[k],n[k]);
 assert.equal(upper.actors.elder.location,n.actors.elder.location);
 for(const [label,patch] of Object.entries({closed:{rift:{...rift,at:400}},future:{rift:{...rift,at:n.time}},remote:{authority:{...authority,other:'east'}},missing:{authority:{anchor:'west',other:'west2'}},inner:{attainment:15}})){
  const bad=apply({native:{dimensional:{attainment:14,pocket,navigation,rift,authority,...patch}}},label);assert.equal(bad.result.status,'rejected',label);assert.equal(bad.state,n);
 }
 const bad=apply({native:{dimensional:{attainment:8,pocket}},manifestations:[{system:'dimensional',stage:'Developed',design:{name:'Fold',appearance:'A silver line',method:'original-spatial-00000000000000000000000000000000',mode:'mobile'}}]},'unproved');assert.equal(bad.result.status,'rejected');assert.equal(bad.state,n);
});
test('WG-03 Martial sovereignty retains personal apex anatomy and finite reserve without raising a domain',()=>{
 const b=person(),law='foundation-martial';Object.assign(b,martialProductionFoundation());
 b.martialEnroll={elder:{law,talent:{group:'martial',disciplines:['martial'],profile:'B'}}};
 b.historicalAttainment={elder:{fact:'fact-elder',native:{martial:{realm:18,vital:7}}}};
 const {n,apply}=retrospectiveFixture(b,'martial-sovereignty');
 const o=apply({native:{martial:{realm:22}}}),after=assertRetrospective(n,o,'martial',18,22);
 assert.equal(mcRealm(after.martial.elder),22);
 assert.deepEqual(after.martial.elder.mc01.apex.completed,['domain','soul','heavenly','sovereignty']);
 assert.equal(after.martial.elder.mc01.apex.field,undefined);assert.equal(after.martial.elder.vital,n.martial.elder.vital);
 assert.ok(after.actors.elder.living.health.maxHp>n.actors.elder.living.health.maxHp);
 const bad=apply({native:{martial:{realm:23}}},'worldborne');assert.equal(bad.result.status,'rejected');assert.equal(bad.state,n);
});
test('WG-03 Martial manifestation foundation is private and can mature in a subsequent elapsed interval',()=>{
 const b=person(),law='foundation-martial';Object.assign(b,martialProductionFoundation());
 b.martialEnroll={elder:{law,talent:{group:'martial',disciplines:['martial'],profile:'B'}}};
 b.historicalAttainment={elder:{fact:'fact-elder',native:{martial:{realm:6,vital:7}}}};
 const {n,apply}=retrospectiveFixture(b,'martial-foundation');
 const o=apply({manifestations:[{system:'martial',stage:'Foundation',design:{name:'Reed-force',manifestation:'blade',application:'strike',pathways:[]}}]});
 assert.equal(o.result.status,'committed',o.result.detail);validate(o.state);
 const id=o.result.world.npcDevelopment.elder.manifestations[0].id;
 assert.equal(o.state.martialTechniques[id].personalBlade,'elder');assert.notEqual(o.state.martial.elder.depth.techniques[id]?.proven,true);
 assert.equal(o.state.targets[id+'-prove'].progress,0);assert.equal(o.state.martial.elder.vital,n.martial.elder.vital);assert.equal(o.state.time,n.time);
 const waited=resolve(o.state,{requestId:'martial-foundation-next-time',campaignId:n.campaignId,expectedRevision:o.state.revision,rulesVersion:n.rulesVersion,actorId:'a',intent:'wait',targetId:'wait-3600'},'player');
 assert.equal(waited.result.status,'committed',waited.result.detail);
 const next=waited.state,reg=(key,entry)=>resolve(next,request(next,{facts:{['fact-'+key]:{entityId:'person-elder',text:'Further private practice.',kind:'fact',discovery:'narrative'}},npcDevelopment:{elder:{fact:'fact-'+key,from:'martial-foundation-growth',manifestations:[entry]}}},key),'gm');
 const invalid=reg('martial-foundation-no-witness',{system:'martial',stage:'Foundation',design:{name:'Unsupported concept',manifestation:'concept',template:id,application:'intent'}});assert.equal(invalid.result.status,'rejected');assert.equal(invalid.state,next);
 const matured=reg('martial-foundation-emerging',{system:'martial',stage:'Emerging',technique:id});assert.equal(matured.result.status,'committed',matured.result.detail);validate(matured.state);
 assert.equal(matured.state.martial.elder.depth.techniques[id].proven,true);assert.equal(matured.state.martial.elder.vital,next.martial.elder.vital);assert.equal(matured.state.targets[id+'-prove'].progress,0);
});
test('WG-03 Runic order and original personal pattern mastery retain actual inscription ownership',async()=>{
 const {heritageFoundation}=await import('./starting-world-heritage.mjs'),b=person(),foundation=heritageFoundation(),law='foundation-runic',material='continental-inscription-plate';
 Object.assign(b,foundation);b.runicEnroll={elder:{law,talent:'B',focus:'glyph-comprehension'}};
 b.runicPatterns={warm:{law,name:'Warm plate',glyphs:['thermal-warm'],material}};
 b.historicalAttainment={elder:{fact:'fact-elder',native:{runic:{order:1,learnedPatterns:['warm']}}}};
 const {n,apply}=retrospectiveFixture(b,'runic-life');
 const plan={native:{runic:{order:2,learnedPatterns:['warm'],learnedGlyphs:['light-illuminate']}},manifestations:[{system:'runic',stage:'Mastered',design:{name:'Lantern seal',glyphs:['light-illuminate'],material,personal:true}}]};
 const o=apply(plan),after=assertRetrospective(n,o,'runic',1,2),id=o.result.world.npcDevelopment.elder.manifestations[0].id;
 assert.equal(after.runicPatterns[id].personal,'elder');assert.ok(after.runic.elder.patterns[id]>0);assert.deepEqual(after.runicArtifacts,n.runicArtifacts);
 const {inspectNpcCombatPreparation}=await import('./engine.mjs');
 const brief=inspectNpcCombatPreparation(after,'elder','gm');
 assert.equal(brief.manifestationReview,undefined);assert.equal(brief.manifestations,undefined);
 assert.deepEqual(brief.dormantManifestations,[{discipline:'runic',pattern:id,name:'Lantern seal',requires:'proven inscription'}]);
 assert.equal(after.runic.elder.historicalOrder.fact,'fact-runic-life-growth');assert.equal(after.runic.elder.patterns.warm,n.runic.elder.patterns.warm);
 const bad=apply({native:{runic:{order:3,learnedPatterns:[],inscriptions:{fake:{charge:100}}}}},'fabrication');assert.equal(bad.result.status,'rejected');assert.equal(bad.state,n);
});
test('WG-03 Genesis foundational cellular growth preserves biological reserves',()=>{
 const b=person(),foundation=spatialLifeFoundation(),law='foundation-transmutation';Object.assign(b,foundation);
 b.transmutationEnroll={elder:{law,talent:{group:'genesis',disciplines:['transmutation'],profile:'B'}}};
 b.historicalAttainment={elder:{fact:'fact-elder',native:{transmutation:{stage:1,gcu:3,metabolic:5,strain:2}}}};
 const {n,apply}=retrospectiveFixture(b,'genesis-life');
 const after=assertRetrospective(n,apply({native:{transmutation:{stage:3}}}),'transmutation',1,3);
 for(const k of ['gcu','metabolic','strain'])assert.equal(after.transmutation.elder[k],n.transmutation.elder[k]);
 assert.deepEqual(after.actors.elder.living.development,n.actors.elder.living.development);
 const bad=apply({native:{transmutation:{stage:10,refinement:'resilience'}}},'legacy');assert.equal(bad.result.status,'rejected');assert.equal(bad.state,n);
});
test('WG-03 Genesis personal hereditary breakthrough derives its acquired constitution without a partner or a refill',()=>{
 const b=person(),foundation=spatialLifeFoundation(),law='foundation-transmutation';Object.assign(b,foundation);
 b.transmutationEnroll={elder:{law,talent:{group:'genesis',disciplines:['transmutation'],profile:'B'}}};
 b.historicalAttainment={elder:{fact:'fact-elder',native:{transmutation:{stage:9,organ:'bone',modifications:['bone','muscle'],integrated:['bone','muscle'],adaptationProof:'kinetic',refinement:'resilience',gcu:3,metabolic:5,strain:2}}}};
 const {n,apply}=retrospectiveFixture(b,'genesis-hereditary');
 const o=apply({native:{transmutation:{stage:10,organ:'bone'}}}),after=assertRetrospective(n,o,'transmutation',9,10);
 assert.equal(after.transmutation.elder.hereditary,'resilience');
 assert.deepEqual(after.actors.elder.living.development.constitutions,[...n.actors.elder.living.development.constitutions,{id:'genesis-imprint-resilience',nativeLaw:'transmutation-v1',origin:'acquired',expression:'expressed'}]);
 for(const k of ['gcu','metabolic','strain','bond','symbioticProof','form'])assert.deepEqual(after.transmutation.elder[k],n.transmutation.elder[k]);
 assert.deepEqual(after.genesisSites,n.genesisSites);
 const bad=apply({native:{transmutation:{stage:11,organ:'bone'}}},'external');assert.equal(bad.result.status,'rejected');assert.equal(bad.state,n);
 const forged=apply({native:{transmutation:{stage:10,organ:'bone',legacy:{fact:'fact-elder'}}}},'forged');assert.equal(forged.result.status,'rejected');assert.equal(forged.state,n);
});
test('WG-03 established Genesis prepares symbiosis without granting consent and develops metamorphosis after earned symbiosis',()=>{
 const fixture=stage=>{
  const b=person(),peer=historyPeer(b,'peer'),law='foundation-transmutation';Object.assign(b,spatialLifeFoundation());
  peer.knowledge.push('fact-elder');
  b.transmutationEnroll={elder:{law,talent:{group:'genesis',disciplines:['transmutation'],profile:'B'}},peer:{law,talent:{group:'genesis',disciplines:['transmutation'],profile:'B'}}};
  b.historicalAttainment={elder:{fact:'fact-elder',native:{transmutation:{stage,organ:'bone',modifications:['bone','muscle'],integrated:['bone','muscle'],adaptationProof:'kinetic',refinement:'resilience',gcu:3,metabolic:5,strain:2,legacy:{fact:'fact-elder',...(stage>=11?{partner:'peer'}:{})}}}},peer:{fact:'fact-peer',native:{transmutation:{stage:1}}}};
  return retrospectiveFixture(b,'genesis-established-'+stage);
 };
 const first=fixture(10),prepared=assertRetrospective(first.n,first.apply({native:{transmutation:{stage:10,prepareNext:true}}}),'transmutation',10,10);
 assert.ok(prepared.transmutation.elder.open.includes('immune-locus-24'));assert.ok(prepared.transmutation.elder.study.symbiosis);
 assert.equal(prepared.transmutation.elder.bond,undefined);assert.equal(prepared.transmutation.elder.symbioticProof,undefined);
 assert.deepEqual(prepared.transmutation.peer,first.n.transmutation.peer);
 assert.deepEqual(prepared.actors.elder.living.development,first.n.actors.elder.living.development);
 const rejected=first.apply({native:{transmutation:{stage:11}}},'unearned');assert.equal(rejected.result.status,'rejected');assert.equal(rejected.state,first.n);
 const {n,apply}=fixture(11),design={id:'living-armor',name:'Living Armor',appearance:'A pale bone lattice',organs:['bone','muscle']};
 const after=assertRetrospective(n,apply({native:{transmutation:{stage:12,prepareNext:true}},manifestations:[{system:'transmutation',stage:'Developed',design}]}),'transmutation',11,12),m=after.transmutation.elder;
 assert.equal(m.metamorphicProof,'resilience');assert.equal(m.symbioticProof,'peer');assert.ok(m.open.includes('cellular-integration'));assert.equal(m.architectureProof,undefined);
 assert.deepEqual(m.personalForms['living-armor'],{...design,owner:'elder',witnessed:[]});assert.equal(m.form,undefined);
 for(const k of ['gcu','metabolic','strain','hereditary','bond'])assert.deepEqual(m[k],n.transmutation.elder[k]);
 for(const k of ['goods','genesisSites','targets'])assert.deepEqual(after[k],n[k]);
 assert.deepEqual(after.actors.elder.living.development,n.actors.elder.living.development);assert.deepEqual(after.transmutation.peer,n.transmutation.peer);
 for(const [label,plan] of Object.entries({site:{native:{transmutation:{stage:13}}},foreign:{native:{transmutation:{stage:12}},manifestations:[{system:'transmutation',stage:'Developed',design:{...design,organs:['heart']}}]},graft:{native:{transmutation:{stage:12}},manifestations:[{system:'transmutation',stage:'Evolved',design:{...design,evolves:'unwitnessed'}}]}})){
  const bad=apply(plan,label);assert.equal(bad.result.status,'rejected',label);assert.equal(bad.state,n);
 }
});
test('WG-03 Covenant personal attunement follows existing communion without a fabricated pact',async()=>{
 const {faithFoundation}=await import('./starting-world-faiths.mjs'),b=person(),peer=historyPeer(b,'spirit'),law='foundation-covenant';
 Object.assign(b,faithFoundation());b.actors.elder.knowledge.push('fact-spirit','fact-song');peer.knowledge.push('fact-song');
 b.facts['fact-song']={entityId:'person-spirit',text:'A completed shared communion.',kind:'fact',discovery:'narrative'};
 b.spirits={spirit:{fact:'fact-spirit',axis:3,nature:'wind'}};
 b.covenantEnroll={elder:{law,talent:{group:'covenant',disciplines:['covenant'],profile:'B'}}};
 b.historicalAttainment={elder:{fact:'fact-elder',native:{covenant:{grade:2,spirit:'spirit',communionFact:'fact-song',cru:3}}}};
 const {n,apply}=retrospectiveFixture(b,'covenant-life');
 const after=assertRetrospective(n,apply({native:{covenant:{grade:3}}}),'covenant',2,3);
 assert.equal(after.covenant.elder.attuned,'spirit');assert.equal(after.covenant.elder.cru,n.covenant.elder.cru);assert.deepEqual(after.covenantPacts,n.covenantPacts);assert.deepEqual(after.actors.spirit,n.actors.spirit);
 const bad=apply({native:{covenant:{grade:4}}},'pact');assert.equal(bad.result.status,'rejected');assert.equal(bad.state,n);
});
async function sacredAndDivineLaws(){
 const {divineFoundation}=await import('./starting-world-divine.mjs');
 return divineFoundation({batch:()=>({entities:{},facts:{}}),entity:()=>({}),fact:()=>({})},{progressionDifficulty:'high'});
}
test('WG-03 sacred consecration and liturgy preparation retain established patron and no live blessing',async()=>{
 const b=sacredHistory(),laws=await sacredAndDivineLaws(),law='foundation-mysticism';delete b.historicalTraining;delete b.targets;b.actors.patron.agency.goals=[];
 b.mysticismLaws=laws.mysticismLaws;b.mysticismSites.shrine.law=law;b.mysticismEnroll.elder.law=law;
 b.historicalAttainment={elder:{fact:'fact-elder',native:{mysticism:{consecration:1,site:'shrine',charge:0}}}};
 const {n,apply}=retrospectiveFixture(b,'sacred-life');
 const after=assertRetrospective(n,apply({native:{mysticism:{consecration:2,prepareLiturgy:true}}}),'mysticism',1,2);
 assert.equal(after.mysticism.elder.liturgy[2],after.mysticismLaws[law].liturgyRequirements[2]);assert.equal(after.mysticism.elder.charge,n.mysticism.elder.charge);assert.deepEqual(after.mysticismRequests,n.mysticismRequests);assert.deepEqual(after.mysticismBlessings,n.mysticismBlessings);assert.deepEqual(after.divinities,n.divinities);
 const bad=apply({native:{mysticism:{consecration:3}}},'permission');assert.equal(bad.result.status,'rejected');assert.equal(bad.state,n);
});
test('WG-03 personal sacred attainment consumes an actual independent approval without activating a blessing or field',async()=>{
 const laws=await sacredAndDivineLaws(),law='foundation-mysticism';
 const fixture=(stage,purpose,refuse=false)=>{
  const b=sacredHistory(),patron=b.actors.patron;delete b.historicalTraining;
  b.mysticismLaws=laws.mysticismLaws;b.mysticismSites.shrine={...b.mysticismSites.shrine,law,location:'distant-hall'};b.mysticismEnroll.elder.law=law;
  b.actors.elder.attribute=1000;patron.attribute=1000;
  b.actors.elder.agency.goals=[responseGoal('petition','cultivate-mysticism',100)];patron.agency.goals=[responseGoal(refuse?'decline':'answer','cultivate-mysticism',100)];
  b.targets={petition:{location:'distant-hall',progress:0,mysticism:{law,kind:'petition',site:'shrine',purpose,seconds:6,dc:1}},answer:{location:'yard',progress:0,mysticism:{law,kind:'answer',site:'shrine',subject:'elder',seconds:6,dc:1}},decline:{location:'yard',progress:0,mysticism:{law,kind:'decline',site:'shrine',subject:'elder',seconds:6,dc:1}}};
  b.historicalAttainment={elder:{fact:'fact-elder',native:{mysticism:{consecration:stage,site:'shrine',charge:0}}}};
  const base=retrospectiveFixture(b,'sacred-approved-'+stage+'-'+refuse);
  const prep=base.apply({native:{mysticism:{consecration:stage,prepareLiturgy:true}}},'preparation');
  assert.equal(prep.result.status,'committed',prep.result.detail);return {n:prep.state,from:'sacred-approved-'+stage+'-'+refuse+'-preparation'};
 };
 const develop=(n,stage,from,suffix='growth')=>{const fact='fact-sacred-approved-'+stage+'-'+suffix;return resolve(n,request(n,{facts:{[fact]:{entityId:'person-elder',text:'The approved rite was personally cultivated during the absence.',kind:'fact',discovery:'narrative'}},npcDevelopment:{elder:{fact,from,native:{mysticism:{consecration:stage,approvedRite:true,prepareLiturgy:true}}}}},fact),'gm');};
 const turn=(n,a,id)=>{const out=resolve(n,{requestId:id,campaignId:n.campaignId,expectedRevision:n.revision,rulesVersion:n.rulesVersion,actorId:a,intent:'npc-turn',targetId:a},'world');assert.equal(out.result.status,'committed',JSON.stringify(out.result));assert.ok(out.result.success);return out.state;};
 for(const [stage,purpose] of [[2,'benediction'],[4,'vessel'],[5,'manifestation']]){
  const {n,from}=fixture(stage,purpose);
  const missing=develop(n,stage+1,from,'missing');assert.equal(missing.result.status,'rejected');assert.equal(missing.state,n);
  const p=turn(n,'elder','petition-'+stage);assert.equal(p.mysticismRequests?.elder?.status,'pending');
  const pending=develop(p,stage+1,from,'pending');assert.equal(pending.result.status,'rejected');assert.equal(pending.state,p);
  const approved=turn(p,'patron','approve-'+stage);assert.equal(approved.mysticismRequests.elder.status,'approved');
  const after=assertRetrospective(approved,develop(approved,stage+1,from),'mysticism',stage,stage+1);
  const m=after.mysticism.elder;
  assert.equal(after.mysticismRequests.elder.status,'spent');assert.equal(m.charge,approved.mysticism.elder.charge);
  assert.deepEqual(after.mysticismBlessings,approved.mysticismBlessings);assert.deepEqual(after.actors.patron,approved.actors.patron);
  assert.deepEqual(after.divinities,approved.divinities);assert.deepEqual(after.targets,approved.targets);
  if(stage===4)assert.deepEqual(m.vessel,{site:'shrine'});
  if(stage===5)assert.deepEqual(m.manifestation,{site:'shrine',until:after.time,remaining:0});
  const again=develop(after,stage+1,from,'again');assert.equal(again.result.status,'rejected');assert.equal(again.state,after);
 }
 const {n,from}=fixture(2,'benediction',true),denied=turn(turn(n,'elder','petition-denied'),'patron','deny');
 assert.equal(denied.mysticismRequests.elder.status,'declined');
 const bad=develop(denied,3,from,'declined');assert.equal(bad.result.status,'rejected');assert.equal(bad.state,denied);
});
test('WG-03 divine firmament circulation and alignment leave domain recognition and finite essence intact',async()=>{
 const b=person(),laws=await sacredAndDivineLaws(),law='foundation-godhood';b.actors.elder.living.origin='divine';b.divinities={elder:{origin:'traditional'}};
 b.divineFirmamentLaws=laws.divineFirmamentLaws;b.divineFirmamentEnroll={elder:{law,talent:{group:'divine',disciplines:['godhood'],profile:'B'}}};
 b.historicalAttainment={elder:{fact:'fact-elder',native:{godhood:{rank:1,deu:3}}}};
 const {n,apply}=retrospectiveFixture(b,'divine-life');
 const after=assertRetrospective(n,apply({native:{godhood:{rank:2,prepareAlignment:true}}}),'godhood',1,2);
 assert.equal(after.divineFirmaments.elder.alignment[2],after.divineFirmamentLaws[law].alignmentRequirements[2]);assert.equal(after.divineFirmaments.elder.deu,n.divineFirmaments.elder.deu);assert.deepEqual(after.divineDomains,n.divineDomains);assert.deepEqual(after.divineEssenceSources,n.divineEssenceSources);assert.deepEqual(after.divinities,n.divinities);
 const bad=apply({native:{godhood:{rank:3}}},'claim');assert.equal(bad.result.status,'rejected');assert.equal(bad.state,n);
});
test('WG-03 established Covenant can prepare native Nexus study at high grade without a new pact',async()=>{
 const {faithFoundation}=await import('./starting-world-faiths.mjs'),b=person(),peer=historyPeer(b,'spirit'),law='foundation-covenant';Object.assign(b,faithFoundation());
 b.actors.elder.knowledge.push('fact-spirit','fact-song','fact-pact');peer.knowledge.push('fact-song','fact-pact');
 b.facts['fact-song']={entityId:'person-spirit',text:'Completed shared communion',kind:'fact',discovery:'narrative'};
 b.entities.pact={kind:'object',name:'Earlier agreement',summary:'A closed pact',links:[]};
 b.facts['fact-pact']={entityId:'pact',text:'An earlier completed pact',kind:'fact',discovery:'narrative'};
 b.spirits={spirit:{fact:'fact-spirit',axis:3,nature:'wind'}};
 b.covenantEnroll={elder:{law,talent:{group:'covenant',disciplines:['covenant'],profile:'B'}},spirit:{law,talent:{group:'covenant',disciplines:['covenant'],profile:'B'}}};
 b.covenantPacts={pact:{law,initiator:'elder',spirit:'spirit',fact:'fact-pact',terms:{initiator:2,spirit:2},duration:120}};
 b.historicalAttainment={elder:{fact:'fact-elder',native:{covenant:{grade:5,spirit:'spirit',communionFact:'fact-song',completedPact:'pact',cru:3}}}};
 const {n,apply}=retrospectiveFixture(b,'covenant-prep'),after=assertRetrospective(n,apply({native:{covenant:{grade:5,prepareNext:true,positions:['chamber-2','node-12','link-16']}}}),'covenant',5,5);
 assert.ok(after.covenant.elder.open.includes('chamber-2'));assert.ok(after.covenant.elder.open.includes('link-16'));
 assert.notDeepEqual(after.covenant.elder.study,n.covenant.elder.study);
 assert.equal(after.covenant.elder.cru,n.covenant.elder.cru);assert.deepEqual(after.covenantPacts,n.covenantPacts);assert.deepEqual(after.actors.spirit,n.actors.spirit);assert.deepEqual(after.covenant.spirit,n.covenant.spirit);
 const bad=apply({native:{covenant:{grade:5,positions:['sovereignty']}}},'apex');assert.equal(bad.result.status,'rejected');assert.equal(bad.state,n);
 const advance=apply({native:{covenant:{grade:6}}},'unearned');assert.equal(advance.result.status,'rejected');assert.equal(advance.state,n);
});
test('WG-03 Covenant Harmony follows an actual mutually fulfilled settled pact during the NPC interval',async()=>{
 const {faithFoundation}=await import('./starting-world-faiths.mjs'),b=person(),peer=historyPeer(b,'spirit'),law='foundation-covenant';Object.assign(b,faithFoundation());
 peer.location='distant-hall';b.actors.elder.attribute=1000;peer.attribute=1000;
 b.actors.elder.knowledge.push('fact-spirit','fact-song','fact-oldpact','fact-newpact');peer.knowledge.push('fact-song','fact-oldpact','fact-newpact');
 b.facts['fact-song']={entityId:'person-spirit',text:'Earlier shared communion',kind:'fact',discovery:'narrative'};
 b.spirits={spirit:{fact:'fact-spirit',axis:3,nature:'wind'}};
 b.covenantEnroll={elder:{law,talent:{group:'covenant',disciplines:['covenant'],profile:'B'}},spirit:{law,talent:{group:'covenant',disciplines:['covenant'],profile:'B'}}};
 b.covenantPacts={};
 for(const id of ['oldpact','newpact']){
  b.entities[id]={kind:'site',name:id,summary:'Independent spirit agreement',links:[]};
  b.facts['fact-'+id]={entityId:id,text:'Known terms of the agreement',kind:'fact',discovery:'narrative'};
  b.covenantPacts[id]={law,initiator:'elder',spirit:'spirit',fact:'fact-'+id,terms:{initiator:2,spirit:2},duration:120};
 }
 b.historicalAttainment={elder:{fact:'fact-elder',native:{covenant:{grade:4,spirit:'spirit',communionFact:'fact-song',completedPact:'oldpact',cru:20}}},spirit:{fact:'fact-spirit',native:{covenant:{grade:1,spirit:'spirit',cru:10}}}};
 b.targets=Object.fromEntries(['offer-pact','accept-pact','seal-pact','contribute-resonance','settle-pact'].map(kind=>[kind,{location:'distant-hall',progress:0,covenant:{law,kind,subject:'newpact',seconds:8,dc:1}}]));
 const {n}=retrospectiveFixture(b,'covenant-harmony');
 const advance=(s,pact,suffix)=>{const fact='fact-harmony-'+suffix;return resolve(s,request(s,{facts:{[fact]:{entityId:'person-elder',text:'Practice of a previously settled reciprocal agreement.',kind:'fact',discovery:'narrative'}},npcDevelopment:{elder:{fact,from:'covenant-harmony-away',native:{covenant:{grade:5,completedPact:pact}}}}},fact),'gm');};
 const old=advance(n,'oldpact','old');assert.equal(old.result.status,'rejected');assert.equal(old.state,n);
 let s=structuredClone(n);
 const nativeRequest=(a,target,tag)=>({requestId:'harmony-'+tag,campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,actorId:a,intent:'cultivate-covenant',targetId:target});
 const turn=(a,target,tag)=>{const req=nativeRequest(a,target,tag),prior=s,out=resolve(s,req,'gm');assert.equal(out.result.status,'committed',JSON.stringify(out.result));assert.equal(out.result.npcAction.targetId,target);assert.equal(out.result.success,true);assert.equal(out.state.time,prior.time+out.result.elapsed);assert.deepEqual(resolve(out.state,req,'gm'),out);s=out.state;};
 const denied=resolve(s,nativeRequest('elder','offer-pact','player'),'player');assert.equal(denied.result.status,'rejected');assert.equal(denied.state,s);
 const unauthorized=resolve(s,nativeRequest('elder','offer-pact','world'),'world');assert.equal(unauthorized.result.status,'rejected');assert.equal(unauthorized.state,s);
 turn('elder','offer-pact','offer');
 const premature=resolve(s,nativeRequest('elder','seal-pact','premature'),'gm');assert.equal(premature.result.status,'rejected');assert.equal(premature.state,s);
 const impersonated=resolve(s,nativeRequest('elder','accept-pact','wrong-actor'),'gm');assert.equal(impersonated.result.status,'rejected');assert.equal(impersonated.state,s);
 turn('spirit','accept-pact','accept');turn('elder','seal-pact','seal');turn('elder','contribute-resonance','pay-elder');turn('spirit','contribute-resonance','pay-spirit');
 assert.equal(s.covenantPacts.newpact.state.status,'fulfilled');
 const live=advance(s,'newpact','live');assert.equal(live.result.status,'rejected');assert.equal(live.state,s);
 s=resolve(s,{requestId:'harmony-time',campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,actorId:'a',intent:'wait',targetId:'wait-3600'},'player').state;
 turn('elder','settle-pact','settled');assert.equal(s.covenantPacts.newpact.state.status,'closed');
 const after=assertRetrospective(s,advance(s,'newpact','completed'),'covenant',4,5);
 assert.equal(after.covenant.elder.harmony,'newpact');assert.deepEqual(after.covenantPacts.newpact.state,{...s.covenantPacts.newpact.state,channeled:true});
 for(const k of ['cru','strain','binding'])assert.equal(after.covenant.elder[k],s.covenant.elder[k]);
 assert.deepEqual(after.actors.spirit,s.actors.spirit);assert.deepEqual(after.covenant.spirit,s.covenant.spirit);assert.deepEqual(after.covenantPacts.oldpact,s.covenantPacts.oldpact);
});
test('WG-03 divine existence and manifestation consolidate only previously held authority',async()=>{
 const laws=await sacredAndDivineLaws(),law='foundation-godhood';
 const fixture=(rank,location)=>{
  const b=person(),custodian=historyPeer(b,'custodian','divine');b.actors.elder.living.origin='divine';b.divinities={elder:{origin:'traditional'},custodian:{origin:'traditional'}};
  b.divineFirmamentLaws=laws.divineFirmamentLaws;b.divineFirmamentEnroll={elder:{law,talent:{group:'divine',disciplines:['godhood'],profile:'B'}}};
  b.entities.domain={kind:'site',name:'Established domain',summary:'Previously acknowledged domain',links:[]};b.facts['fact-domain']={entityId:'domain',text:'Established jurisdiction',kind:'fact',discovery:'narrative'};
  b.actors.elder.knowledge.push('fact-domain');custodian.knowledge.push('fact-domain');
  b.divineDomains={domain:{law,location,fact:'fact-domain',custodian:'custodian',concept:'growth'}};
  if(rank===6)b.targets={authority:{location,progress:0,context:{actorId:'elder',description:'Established personal authority',dc:1,cost:0,seconds:6,uses:1,requiresKnowledge:[],successFacts:[]},godhoodUse:{law,domain:'domain',mode:'authority'}}};
  b.historicalAttainment={elder:{fact:'fact-elder',native:{godhood:{rank,deu:3,domain:'domain',...(rank===6?{authorityMission:'authority',reservoir:0}:{})}}}};
  return retrospectiveFixture(b,'godhood-established-'+rank+'-'+location);
 };
 for(const [rank,next] of [[3,4],[6,7]]){
  const {n,apply}=fixture(rank,'distant-hall'),o=apply({native:{godhood:{rank:next,preparePositions:true,prepareAlignment:true}}}),after=assertRetrospective(n,o,'godhood',rank,next),m=after.divineFirmaments.elder;
  assert.equal(m.domain,'domain');assert.deepEqual(m.claim,n.divineFirmaments.elder.claim);
  assert.equal(m.anchor.location,'distant-hall');assert.equal(m.deu,n.divineFirmaments.elder.deu);
  if(next===7)assert.deepEqual(m.manifestation,{until:after.time,remaining:0,guard:false});
  else assert.equal(m.reservoir,undefined);
  for(const k of ['divineDomains','divineEssenceSources','divinities','targets'])assert.deepEqual(after[k],n[k]);
  assert.deepEqual(after.actors.custodian,n.actors.custodian);
  const remote=fixture(rank,'far-hall'),bad=remote.apply({native:{godhood:{rank:next}}},'remote');assert.equal(bad.result.status,'rejected');assert.equal(bad.state,remote.n);
 }
});
test('WG-03 Soul realm apex is authored through an elapsed NPC interval with actual lifecycle and location',()=>{
 const b=person();for(const part of soulFoundation())Object.assign(b,part);
 b.entities['distant-hall']={kind:'realm',name:'Distant realm',summary:'The actual realm of cultivation',links:[]};
 b.soulEnroll={elder:{law:'foundation-soul',talent:{group:'soul',disciplines:['soul'],profile:'B'}}};
 b.historicalAttainment={elder:{fact:'fact-elder',native:{soul:{stage:8,su:4,essence:3,coherence:55,integrity:100,consciousness:100}}}};
 const {n,apply}=retrospectiveFixture(b,'soul-world');
 const plan={stage:16,manifestationAnchors:{projection:'anchor-1',incarnation:'anchor-2',split:'anchor-3'},world:'distant-hall'};
 const after=assertRetrospective(n,apply({native:{soul:plan}}),'soul',8,16),m=after.souls.elder;
 assert.deepEqual(m.apex.trials,['true-soul','undying-soul','sovereign-soul','world-soul']);assert.equal(m.apex.world,'distant-hall');assert.equal(m.apex.anchor,'distant-hall');
 assert.equal(m.apex.survival,undefined);assert.equal(after.lifecycles.elder.death,undefined);assert.ok(m.open.includes('veil-2')&&m.open.includes('veil-3'));
 for(const k of ['su','essence','coherence','integrity','consciousness'])assert.equal(m[k],n.souls.elder[k]);
 for(const p of ['projection','incarnation','split','domain'])assert.ok(m.manifestations[p].until<=after.time);
 assert.deepEqual(after.targets,n.targets);assert.equal(after.actors.elder.location,n.actors.elder.location);
});
test('WG-03 advanced Soul progression preserves spiritual wounds and opens no live presence',()=>{
 const b=person();for(const part of soulFoundation())Object.assign(b,part);
 b.soulEnroll={elder:{law:'foundation-soul',talent:{group:'soul',disciplines:['soul'],profile:'B'}}};
 b.historicalAttainment={elder:{fact:'fact-elder',native:{soul:{stage:8,su:4,essence:3,coherence:55,integrity:80,consciousness:75}}}};
 const {n,apply}=retrospectiveFixture(b,'soul-dominion');
 const manifestationAnchors={projection:'anchor-1',incarnation:'anchor-2',split:'anchor-3'};
 const o=apply({native:{soul:{stage:12,manifestationAnchors}}}),after=assertRetrospective(n,o,'soul',8,12),m=after.souls.elder;
 assert.equal(m.proofs.at(-1),'dominion');assert.ok(m.open.includes('veil-1'));assert.equal(m.authority,after.soulLaws[m.law].manifestation.authority);
 assert.deepEqual(m.manifestations.trials,['projection','incarnation','multiplicity','dominion']);
 for(const form of ['projection','incarnation','split','domain'])assert.ok(m.manifestations[form].until<=after.time);
 for(const k of ['su','essence','coherence','integrity','consciousness'])assert.equal(m[k],n.souls.elder[k]);
 assert.deepEqual(after.targets,n.targets);
 for(const [label,plan] of Object.entries({same:{stage:12,manifestationAnchors:{...manifestationAnchors,split:'anchor-1'}},closed:{stage:12,manifestationAnchors:{...manifestationAnchors,split:'anchor-999'}},apex:{stage:13,manifestationAnchors},active:{stage:12,manifestationAnchors,manifestations:{domain:{until:999999}}}})){
  const bad=apply({native:{soul:plan}},label);assert.equal(bad.result.status,'rejected');assert.equal(bad.state,n);
 }
});
test('WG-03 advanced Arcane milestones preserve personal mastery and expire historical manifestations',()=>{
 const b=arcane();delete b.historicalTraining;delete b.targets;b.arcaneLaws.ac=withArcaneRefinement(candidateArcaneLaw(3));
 const components=['flame','lance','focus','extend','shape','stabilize','align','light','persist','harmonize','converge','integrate','motion','unfold','confluence','dominion'];
 for(let i=6;i<=15;i++)b.arcaneSpells['spell-'+i]={law:'ac',name:'Formation '+i,components:components.slice(0,i+1),seconds:2,...(i===8?{sustained:true}:{})};
 b.historicalAttainment={elder:{fact:'fact-elder',native:{arcane:{circle:5,learnedSpells:Object.keys(b.arcaneSpells).slice(0,5)}}}};
 const {n,apply}=retrospectiveFixture(b,'arcane-advanced');
 const learnedSpells=Object.keys(b.arcaneSpells).slice(5),milestones=Object.fromEntries([6,8,9,10,11,13,14,15].map(i=>[i,'spell-'+i]));
 const plan={native:{arcane:{circle:15,learnedSpells,milestones}}},o=apply(plan),after=assertRetrospective(n,o,'arcane',5,15),m=after.arcane.elder;
 assert.deepEqual(m.middle.sustainProofs,['spell-8']);assert.deepEqual(m.middle.fieldProofs,['spell-10']);assert.equal(m.middle.sustained,undefined);
 assert.deepEqual(m.advanced.releaseProofs,['spell-13','spell-14']);assert.deepEqual(m.advanced.convergenceProofs,['spell-14']);assert.deepEqual(m.advanced.domainProofs,['spell-15']);
 for(const v of [m.middle.field,m.advanced.release,m.advanced.domain])assert.ok(v.until<=after.time);
 assert.equal(m.apex,undefined);assert.equal(m.stability,n.arcane.elder.stability);assert.deepEqual(after.targets,n.targets);
 for(const [label,native] of Object.entries({missing:{circle:15,learnedSpells,milestones:{...milestones,13:'spell-1'}},unpaid:{circle:15,learnedSpells,milestones,advanced:{release:{until:999999}}},realm:{circle:16,learnedSpells,milestones}})){
  const bad=apply({native:{arcane:native}},label);assert.equal(bad.result.status,'rejected');assert.equal(bad.state,n);
 }
 const falseMaturity=apply({...plan,manifestations:[{system:'arcane',stage:'Mature',spell:'spell-13',expression:{form:'release',focus:'efficiency'}}]},'false-maturity');assert.equal(falseMaturity.result.status,'rejected');assert.equal(falseMaturity.state,n);
});
test('WG-03 Absolute Magus advancement retains real realm identities and compatible native formula applications',()=>{
 const b=arcane();delete b.historicalTraining;delete b.targets;b.arcaneLaws.ac=withArcaneRefinement(candidateArcaneLaw(3));
 const components=['flame','lance','focus','extend','shape','stabilize','align','light','persist','harmonize','converge','integrate','motion','unfold','confluence','dominion','sovereignty','astral','realm','axiom','unity'];
 for(let i=6;i<=20;i++)b.arcaneSpells['spell-'+i]={law:'ac',name:'Formation '+i,components:components.slice(0,i+1),seconds:2,...(i===8?{sustained:true}:{})};
 for(const id of ['distant-hall','astral-realm'])b.entities[id]={kind:'realm',name:id,summary:'Known realm',links:[]};
 b.facts['fact-astral']={entityId:'astral-realm',text:'Known distinct realm',kind:'fact',discovery:'narrative'};b.actors.elder.knowledge.push('fact-astral');
 b.historicalAttainment={elder:{fact:'fact-elder',native:{arcane:{circle:5,learnedSpells:Object.keys(b.arcaneSpells).slice(0,5)}}}};
 const {n,apply}=retrospectiveFixture(b,'arcane-absolute');
 const learnedSpells=Object.keys(b.arcaneSpells).slice(5),milestones=Object.fromEntries([6,8,9,10,11,13,14,15,16,17,18,19,20].map(i=>[i,'spell-'+i]));
 const plan={circle:20,learnedSpells,milestones,realm:'distant-hall',astralFact:'fact-astral',personalApplication:'heat'};
 const after=assertRetrospective(n,apply({native:{arcane:plan}}),'arcane',5,20),m=after.arcane.elder;
 assert.equal(m.apex.world.spell,'spell-16');assert.equal(m.apex.world.location,'distant-hall');assert.ok(m.apex.world.until<=after.time);
 assert.deepEqual(m.apex.link,{fact:'fact-astral',location:'astral-realm'});assert.equal(m.apex.bond,'spell-18');assert.deepEqual(m.apex.personal,{spell:'spell-19',application:'heat'});assert.equal(m.apex.unified,'spell-20');
 assert.deepEqual(m.apex.worldProofs,['spell-16']);assert.deepEqual(m.apex.astralProofs,['spell-17']);assert.deepEqual(m.apex.personalProofs,['spell-19']);
 assert.equal(m.apex.personalWorlds,undefined);assert.deepEqual(after.targets,n.targets);assert.equal(after.actors.elder.location,n.actors.elder.location);
 for(const [label,patch] of Object.entries({remote:{realm:'astral-realm'},unknown:{astralFact:'fact-unknown'},law:{personalApplication:'impossible'},spell:{milestones:{...milestones,20:'spell-16'}}})){
  const bad=apply({native:{arcane:{...plan,...patch}}},label);assert.equal(bad.result.status,'rejected');assert.equal(bad.state,n);
 }
});
test('WG-03 Arcane original formula is personally mastered, not a current release or fabricated contact',()=>{
 const b=arcane();delete b.historicalTraining;delete b.targets;b.arcaneLaws.ac=withArcaneRefinement(candidateArcaneLaw(3));
 b.historicalAttainment={elder:{fact:'fact-elder',native:{arcane:{circle:5,learnedSpells:Object.keys(b.arcaneSpells)}}}};
 const {n,apply}=retrospectiveFixture(b,'arcane-expression');
 const o=apply({manifestations:[{system:'arcane',stage:'Mastered',design:{name:'Ember Needle',components:['flame','lance','shape']}}]});
 assert.equal(o.result.status,'committed',o.result.detail);validate(o.state);
 const id=o.result.world.npcDevelopment.elder.manifestations[0].id;
 assert.equal(o.state.arcane.elder.spells[id].proven,true);assert.equal(o.state.actors.elder.mana,n.actors.elder.mana);assert.equal(o.state.time,n.time);assert.equal(o.state.rng,n.rng);
 assert.equal(o.state.targets[id+'-prove'].progress,0);assert.equal(o.result.spellUse,undefined);
 const bad=apply({manifestations:[{system:'arcane',stage:'Mastered',design:{name:'Renamed lance',components:['flame','lance']}}]},'duplicate');assert.equal(bad.result.status,'rejected');assert.equal(bad.state,n);
});

test('WG-03 Soul preparation builds next lawful anatomy without a breakthrough, reserve credit or presence',()=>{
 for(const stage of [1,7,8]){
  const b=person();for(const part of soulFoundation())Object.assign(b,part);
  b.soulEnroll={elder:{law:'foundation-soul',talent:{group:'soul',disciplines:['soul'],profile:'B'}}};
  b.historicalAttainment={elder:{fact:'fact-elder',native:{soul:{stage,su:4,essence:3,coherence:55,integrity:80,consciousness:75}}}};
  const {n,apply}=retrospectiveFixture(b,'soul-preparation-'+stage);
  const after=assertRetrospective(n,apply({native:{soul:{stage,prepareNext:true}}}),'soul',stage,stage),m=after.souls.elder,l=after.soulLaws[m.law];
  assert.deepEqual(m.proofs,n.souls.elder.proofs);
  assert.ok(m.open.length>n.souls.elder.open.length);
  if(stage===1)assert.equal(m.perception,l.perception);
  if(stage===7)assert.equal(m.refinement,l.refinement);
  if(stage===8)assert.ok(m.open.includes('veil-1'));
  for(const k of ['su','essence','coherence','integrity','consciousness','manifestations','apex'])assert.deepEqual(m[k],n.souls.elder[k]);
  assert.deepEqual(after.targets,n.targets);assert.equal(after.actors.elder.location,n.actors.elder.location);
  const bad=apply({native:{soul:{stage,prepareNext:false}}},'invalid');assert.equal(bad.result.status,'rejected');assert.equal(bad.state,n);
 }
});
test('WG-03 Soul Dominion may prepare True Soul anatomy but cannot manufacture intact identity',()=>{
 const b=person();for(const part of soulFoundation())Object.assign(b,part);
 b.soulEnroll={elder:{law:'foundation-soul',talent:{group:'soul',disciplines:['soul'],profile:'B'}}};
 b.historicalAttainment={elder:{fact:'fact-elder',native:{soul:{stage:8,su:4,essence:3,coherence:55,integrity:80,consciousness:75}}}};
 const {n,apply}=retrospectiveFixture(b,'soul-true-preparation');
 const manifestationAnchors={projection:'anchor-1',incarnation:'anchor-2',split:'anchor-3'};
 const after=assertRetrospective(n,apply({native:{soul:{stage:12,manifestationAnchors,prepareNext:true}}}),'soul',8,12),m=after.souls.elder;
 assert.ok(m.open.includes('veil-2'));assert.equal(m.apex,undefined);
 for(const k of ['su','essence','coherence','integrity','consciousness'])assert.equal(m[k],n.souls.elder[k]);
 for(const k of ['projection','incarnation','split','domain'])assert.ok(m.manifestations[k].until<=after.time);
 const bad=apply({native:{soul:{stage:13,manifestationAnchors}}},'unearned');assert.equal(bad.result.status,'rejected');assert.equal(bad.state,n);
});

test('WG-03 Arcane circuit and formula preparation remains below a new spell proof or circle',async()=>{
 const {prepareArcane,spellPracticeRequired}=await import('./arcane.mjs');
 const b=arcane();delete b.historicalTraining;delete b.targets;b.arcaneLaws.ac=withArcaneRefinement(candidateArcaneLaw(3));
 b.historicalAttainment={elder:{fact:'fact-elder',native:{arcane:{circle:1,learnedSpells:['spell-1']}}}};
 const {n,apply}=retrospectiveFixture(b,'arcane-preparation');
 const plan={circle:1,learnedSpells:[],prepareNext:true,studiedPrinciples:['light'],preparedSpells:['spell-2']};
 const after=assertRetrospective(n,apply({native:{arcane:plan}}),'arcane',1,1),m=after.arcane.elder,l=after.arcaneLaws.ac;
 assert.equal(m.study.light,l.principles.light.study);assert.equal(m.study.focus,l.principles.focus.study);
 for(const g of ['channel','node','junction','affinity','formation'])assert.ok(m.open.includes(g+'-2'));
 assert.deepEqual(m.spells['spell-2'],{practice:spellPracticeRequired(l,after.arcaneSpells['spell-2']),proven:false});
 assert.deepEqual(m.spells['spell-1'],n.arcane.elder.spells['spell-1']);assert.equal(m.stability,n.arcane.elder.stability);
 for(const k of ['middle','advanced','apex'])assert.deepEqual(m[k],n.arcane.elder[k]);
 assert.deepEqual(after.targets,n.targets);
 const proof={location:'distant-hall',progress:0,arcane:{law:'ac',kind:'prove-spell',subject:'spell-2',seconds:300,dc:8}};
 assert.equal(prepareArcane(after,{actorId:'elder'},proof).reason,undefined);
 for(const [label,patch] of Object.entries({premature:{circle:2},unknown:{preparedSpells:['unknown']},advanced:{studiedPrinciples:['unity']},overlap:{learnedSpells:['spell-2']},falseFlag:{prepareNext:false}})){
  const bad=apply({native:{arcane:{...plan,...patch}}},label);assert.equal(bad.result.status,'rejected',label);assert.equal(bad.state,n);
 }
});
test('WG-03 lower spatial lattice preparation supplies no anchor attunement, passage or boundary',()=>{
 const b=person(),law='foundation-dimensional';b.dimensionalLaws=spatialLifeFoundation().dimensionalLaws;
 b.dimensionalEnroll={elder:{law,talent:{group:'spatial',disciplines:['dimensional'],profile:'B'}}};
 b.historicalAttainment={elder:{fact:'fact-elder',native:{dimensional:{attainment:1,sru:3,strain:5,integrity:25}}}};
 const {n,apply}=retrospectiveFixture(b,'spatial-preparation');
 const after=assertRetrospective(n,apply({native:{dimensional:{attainment:1,prepareNext:true}}}),'dimensional',1,1),m=after.dimensional.elder,l=after.dimensionalLaws[law];
 assert.ok(m.open.length>n.dimensional.elder.open.length);assert.equal(m.study.orientation,l.studyRequirements?.orientation??l.study);
 for(const k of ['proofs','sru','strain','integrity','anchors','boundary','pocket','inner'])assert.deepEqual(m[k],n.dimensional.elder[k]);
 for(const k of ['targets','goods','dimensionalAnchors','dimensionalRifts'])assert.deepEqual(after[k],n[k]);
 const bad=apply({native:{dimensional:{attainment:1,prepareNext:false}}},'invalid');assert.equal(bad.result.status,'rejected');assert.equal(bad.state,n);
 const combined=assertRetrospective(n,apply({native:{dimensional:{attainment:2,prepareNext:true}}},'combined'),'dimensional',1,2);
 assert.equal(combined.dimensional.elder.study.anchoring,l.studyRequirements?.anchoring??l.study);
 assert.deepEqual(combined.dimensional.elder.anchors,n.dimensional.elder.anchors);
});

test('WG-03 changing ambitions and a new vocation become real independent goals, without invented accomplishment',()=>{
 const b=person();
 b.actors.elder.attribute=1000;
 b.accounts=['elder'];
 b.professions={carving:{skills:['shaping','finish'],qualifications:['master-license'],levels:[{cp:0,title:'Learner'},{cp:20,title:'Artisan'}]}};
 const task=(description)=>({location:'distant-hall',progress:0,context:{actorId:'elder',description,seconds:8,dc:1,cost:1,uses:1,requiresKnowledge:['fact-elder'],successFacts:[]}});
 b.targets={oldstudy:task('Former private study'),newstudy:task('New craft research'),hiddenstudy:{...task('Unknown study'),secret:'hidden'}};
 b.actors.elder.agency.goals=[{id:'old-ambition',targetId:'oldstudy',intent:'attempt',motive:'growth',priority:60,repeat:true,done:false}];
 const {n,apply}=retrospectiveFixture(b,'changing-ambition');
 const newGoal={id:'new-ambition',targetId:'newstudy',intent:'attempt',motive:'growth',priority:100,repeat:false,requiresKnowledge:'fact-elder'};
 const change={career:{carving:{begin:true,cp:8,skills:['shaping'],mastery:{shaping:20}}},disposition:{personality:{ambition:90},abandonGoals:['old-ambition'],newGoals:[newGoal]}};
 for(const [label,patch] of Object.entries({
  hidden:{disposition:{newGoals:[{...newGoal,targetId:'hiddenstudy'}]}},
  unknown:{disposition:{newGoals:[{...newGoal,requiresKnowledge:'unknown-fact'}]}},
  completed:{disposition:{newGoals:[{...newGoal,done:true}]}},
  duplicate:{disposition:{newGoals:[{...newGoal,id:'old-ambition'}]}},
  missing:{disposition:{abandonGoals:['nonexistent']}},
  licence:{career:{carving:{begin:true,qualifications:['master-license']}}},
  publicReputation:{career:{carving:{begin:true,reputation:100}}},
  noBegin:{career:{carving:{cp:8}}}
 })){
  const rejected=apply({...change,...patch},label);assert.equal(rejected.result.status,'rejected',label);assert.equal(rejected.state,n);
 }
 const out=apply(change);assert.equal(out.result.status,'committed',out.result.detail);const after=out.state;validate(after);
 assert.deepEqual(after.actors.elder.career.carving,{cp:8,skills:['shaping'],qualifications:[],reputation:0,mastery:{shaping:20}});
 assert.deepEqual(out.result.world.npcDevelopment.elder.careers.carving,{before:0,after:8,began:true});
 assert.deepEqual(after.actors.elder.agency.goals,[{...newGoal,done:false}]);
 for(const k of ['memory','consents','routine'])assert.deepEqual(after.actors.elder.agency[k],n.actors.elder.agency[k]);
 for(const k of ['time','rng','targets'])assert.deepEqual(after[k],n[k]);
 assert.deepEqual(after.economy,n.economy);assert.deepEqual(after.actors.a,n.actors.a);
 assert.equal(after.actors.elder.mana,n.actors.elder.mana);
 const turn=resolveScheduledNpcTurn(after,'world',{completeBy:after.time+3600});assert.ok(turn);
 assert.equal(turn.result.status,'committed',JSON.stringify(turn.result));assert.equal(turn.result.npcAction.targetId,'newstudy');assert.equal(turn.result.success,true);
 assert.equal(turn.state.targets.oldstudy.progress,n.targets.oldstudy.progress);
 assert.equal(turn.state.targets.newstudy.progress,n.targets.newstudy.progress+1);
 assert.equal(turn.state.actors.elder.agency.goals[0].done,true);assert.equal(turn.state.actors.elder.mana,after.actors.elder.mana-1);
 validate(turn.state);
});

// Native reinforcement spends actual local expressions once. The same
// historical attainment remains after the action and on a replay.
function reinforcementAction(s,plan,id){
 assert.ok(plan?.ready!==false&&plan?.targetId,JSON.stringify(plan));
 const q={requestId:id,campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,actorId:'elder',intent:plan.intent,targetId:plan.targetId,...(plan.inputs?{inputs:plan.inputs}:{})},o=resolve(s,q,'player');
 assert.equal(o.result.status,'committed',JSON.stringify(o.result));assert.equal(o.result.success,true);validate(o.state);return {o,q};
}
function reinforcementPlayer(b){
 const made=author(setup(true),b);assert.equal(made.result.status,'committed',JSON.stringify(made.result));const n=made.state,a=n.actors.elder;
 delete a.agency;a.controller='player';a.attribute=100;return n;
}
test('direct Spatial reinforcement requires the actual paid local boundary and retains its own resource law',async()=>{
 const {inspectCombatComposition,nativeProgressionOptions}=await import('./engine.mjs');const {spatialCapacity}=await import('./dimensional-refinement.mjs');const {combatView}=await import('./combat.mjs');
 const b=person(),law='foundation-dimensional';Object.assign(b,spatialLifeFoundation());
 b.entities.anchor={kind:'site',name:'Reinforcement anchor',summary:'Known local landmark',links:[]};b.facts['fact-anchor']={entityId:'anchor',text:'Known landmark.',kind:'fact',discovery:'narrative'};b.actors.elder.knowledge.push('fact-anchor');
 b.dimensionalAnchors={anchor:{law,location:'yard',fact:'fact-anchor'}};b.dimensionalEnroll={elder:{law,talent:{group:'space',disciplines:['dimensional'],profile:'B'}}};b.historicalAttainment={elder:{fact:'fact-elder',native:{dimensional:{attainment:7,anchors:['anchor'],sru:0}}}};
 let n=reinforcementPlayer(b),m=n.dimensional.elder;m.sru=spatialCapacity(n,'elder',n.dimensionalLaws[law],m);
 const composition={reinforce:{spatial:{anchor:'anchor',application:'weave'},focus:'balanced',output:1,seconds:12}};
 assert.equal(inspectCombatComposition(n,'elder','player',composition).ready,false);
 n=reinforcementAction(n,nativeProgressionOptions(n,'elder','player').find(x=>x.kind==='raise-boundary'),'boundary-for-reinforcement').o.state;
 const plan=inspectCombatComposition(n,'elder','player',composition),{o,q}=reinforcementAction(n,plan,'spatial-reinforcement'),e=o.result.combat.reinforcement;
 assert.equal(e.system,'dimensional');assert.equal(e.channel,'magical');assert.equal(n.dimensional.elder.sru-o.state.dimensional.elder.sru,e.sruCost);assert.equal(o.state.dimensional.elder.strain-n.dimensional.elder.strain,e.strainCost);
 assert.equal(combatView(o.state,'elder').combatReinforcement?.compression,e.compression);assert.deepEqual(o.state.dimensional.elder.proofs,n.dimensional.elder.proofs);assert.deepEqual(resolve(o.state,q,'player').result,o.result);
});
test('direct Genesis reinforcement consumes all prepaid form uses and biological reserves',async()=>{
 const {inspectCombatComposition,nativeProgressionOptions}=await import('./engine.mjs');const {genesisCapacity,metabolicCapacity}=await import('./transmutation-refinement.mjs');const {combatView}=await import('./combat.mjs');
 const b=person(),peer=historyPeer(b,'peer'),law='foundation-transmutation';Object.assign(b,spatialLifeFoundation());peer.knowledge.push('fact-elder');
 b.transmutationEnroll={elder:{law,talent:{group:'genesis',disciplines:['transmutation'],profile:'B'}},peer:{law,talent:{group:'genesis',disciplines:['transmutation'],profile:'B'}}};
 b.historicalAttainment={elder:{fact:'fact-elder',native:{transmutation:{stage:12,organ:'bone',modifications:['bone','muscle'],integrated:['bone','muscle'],adaptationProof:'kinetic',refinement:'resilience',gcu:0,metabolic:0,legacy:{fact:'fact-elder',partner:'peer'}}}},peer:{fact:'fact-peer',native:{transmutation:{stage:1}}}};
 let n=reinforcementPlayer(b),m=n.transmutation.elder,l=n.transmutationLaws[law];m.gcu=genesisCapacity(n,'elder',l,m);m.metabolic=metabolicCapacity(n,'elder',l,m);
 const composition={reinforce:{genesis:true,focus:'defense',output:1,seconds:24}};
 assert.equal(inspectCombatComposition(n,'elder','player',composition).ready,false);
 n=reinforcementAction(n,nativeProgressionOptions(n,'elder','player').find(x=>x.kind==='activate-metamorphosis'),'form-for-reinforcement').o.state;
 const plan=inspectCombatComposition(n,'elder','player',composition),{o,q}=reinforcementAction(n,plan,'genesis-reinforcement'),e=o.result.combat.reinforcement;
 assert.equal(e.system,'transmutation');assert.equal(e.channel,'kinetic');assert.equal(e.formUses,2);assert.equal(n.transmutation.elder.form.remaining-o.state.transmutation.elder.form.remaining,2);assert.equal(n.transmutation.elder.gcu-o.state.transmutation.elder.gcu,e.gcuCost);assert.equal(n.transmutation.elder.metabolic-o.state.transmutation.elder.metabolic,e.metabolicCost);assert.equal(o.state.transmutation.elder.strain-n.transmutation.elder.strain,e.strainCost);
 assert.equal(combatView(o.state,'elder').combatReinforcement?.formUses,0);assert.deepEqual(o.state.transmutation.elder.proofs,n.transmutation.elder.proofs);assert.deepEqual(o.state.transmutation.peer,n.transmutation.peer);assert.deepEqual(resolve(o.state,q,'player').result,o.result);
});

test('direct portable Runic reinforcement pays actual charge and wear and ends on artifact loss',async()=>{
 const {candidateRunicLaw}=await import('./runic.mjs'),{withRunicIdentity}=await import('./runic-identity.mjs'),{withRunicRefinement}=await import('./runic-refinement.mjs'),{inspectCombatComposition}=await import('./engine.mjs'),{manifestationResistance,combatView}=await import('./combat.mjs');
 const b=person(),law=withRunicRefinement(withRunicIdentity(candidateRunicLaw(2)));
 law.groupedAptitude=true;law.masteryGrowth=1.4;
 law.materials.slate={tolerance:40,durability:100,families:['structure']};law.cores.crystal={capacity:100,throughput:40};
 b.items={slate:{name:'Slate',kind:'material'},crystal:{name:'Crystal',kind:'core'}};
 b.entities.brace={kind:'site',name:'Portable brace',summary:'A proven portable reinforcement circuit.',links:[{kind:'actor',id:'elder'}]};
 Object.assign(b,{runicLaws:{ra:law},runicPatterns:{brace:{law:'ra',name:'Stone Mantle',glyphs:['structure-brace'],material:'slate',core:'crystal'}},runicSites:{brace:{location:'yard',pattern:'brace',portable:true}},runicEnroll:{elder:{law:'ra',talent:'B',focus:'glyph-comprehension'}},historicalAttainment:{elder:{fact:'fact-elder',native:{runic:{order:6,learnedPatterns:['brace'],inscriptions:{brace:{integrity:100,charge:100}}}}}}});
 const n=reinforcementPlayer(b),a='elder',composition={reinforce:{runic:'brace',focus:'defense',output:1,seconds:24}},plan=inspectCombatComposition(n,a,'player',composition);
 const {o,q}=reinforcementAction(n,plan,'paid-brace'),e=o.result.combat.reinforcement,v=o.state.runicArtifacts.brace;
 assert.equal(e.system,'runic');assert.equal(v.charge,n.runicArtifacts.brace.charge-e.chargeCost);assert.equal(v.integrity,n.runicArtifacts.brace.integrity-e.integrityCost);
 assert.ok(combatView(o.state,a).combatReinforcement.prepaid);assert.ok(manifestationResistance(o.state,a,'kinetic')?.reinforcement);assert.equal(manifestationResistance(o.state,a,'magical')?.reinforcement,undefined);assert.deepEqual(resolve(o.state,q,'player').result,o.result);
 assert.equal(inspectCombatComposition(o.state,a,'player',composition).ready,false);const broken=structuredClone(o.state);broken.runicArtifacts.brace.integrity=0;assert.equal(combatView(broken,a).combatReinforcement,undefined);
});

test('historical Martial NPC deepens next-breakthrough preparation during an authorised absence without acquiring a realm',async()=>{
 const {martialView}=await import('./martial.mjs');
 const s=setup(true),b=person(),law='foundation-martial';b.actors.elder.location='distant-hall';
 Object.assign(b,martialProductionFoundation({progressionDifficulty:'high'}));b.martialEnroll={elder:{law,talent:{group:'martial',disciplines:['martial'],profile:'B'},focus:'physical-architecture'}};
 const history={realm:9,meridians:108,gates:192,refined:56,preparedRefined:55};
 b.historicalAttainment={elder:{fact:'fact-elder',native:{martial:{...history,vital:7}}}};
 const born=author(s,b);assert.equal(born.result.status,'committed',born.result.detail);let n=born.state;
 const progress=state=>martialView(state,'elder').martial.nextRefinement;
 assert.deepEqual([mcRealm(n.martial.elder),progress(n).current,progress(n).required],[9,55,56]);
 const definition=(fact,from,native)=>({facts:{[fact]:{entityId:'person-elder',text:'Private conventional meridian refinement in the distant hall.',kind:'fact',discovery:'narrative'}},npcDevelopment:{elder:{fact,...(from?{from,native}:{})}}});
 const mark=resolve(n,request(n,definition('fact-preparation-anchor'),'preparation-anchor'),'gm');assert.equal(mark.result.status,'committed',mark.result.detail);n=mark.state;
 const update=preparedRefined=>definition('fact-prepared','preparation-anchor',{martial:{...history,preparedRefined}});
 assert.equal(resolve(n,request(n,update(56),'early-prep'),'gm').result.status,'rejected');
 const wait=resolve(n,{requestId:'preparation-time',campaignId:n.campaignId,expectedRevision:n.revision,rulesVersion:n.rulesVersion,actorId:'a',intent:'wait',targetId:'wait-3600'},'player');assert.equal(wait.result.status,'committed',wait.result.detail);n=wait.state;
 const bad=resolve(n,request(n,update(57),'invalid-prep'),'gm');assert.equal(bad.result.status,'rejected');assert.equal(bad.state,n);
 const q=request(n,update(56),'finish-prep'),out=resolve(n,q,'gm');assert.equal(out.result.status,'committed',out.result.detail);
 assert.equal(mcRealm(out.state.martial.elder),9);assert.equal(progress(out.state).current,56);
 assert.equal(out.state.martial.elder.vital,n.martial.elder.vital);assert.deepEqual(out.state.actors.elder.living.health,n.actors.elder.living.health);
 assert.deepEqual(out.result.world.npcDevelopment.elder.systems.martial,{before:9,after:9,preparedRefined:56});
 assert.equal(out.state.time,n.time);assert.equal(out.state.rng,n.rng);assert.ok(!out.state.actors.a.knowledge.includes('fact-prepared'));assert.deepEqual(resolve(out.state,q,'gm'),out);validate(out.state);
});

function personalTrainingPair(){
 const b=arcane();delete b.historicalTraining;delete b.targets;
 b.arcaneLaws.ac=withArcaneRefinement(candidateArcaneLaw(3));
 const components=['flame','lance','focus','extend','shape','stabilize','align','light','persist','harmonize','converge'];
 for(let i=6;i<=10;i++)b.arcaneSpells['spell-'+i]={law:'ac',name:'Formation '+i,components:components.slice(0,i+1),seconds:2,...(i===8?{sustained:true}:{})};
 const escort=historyPeer(b,'escort');escort.combatCoordinates={location:'yard',x:1,y:0};
 b.actors.elder.combatCoordinates={location:'yard',x:0,y:0};b.actors.elder.knowledge.push('fact-escort');
 Object.assign(b,martialProductionFoundation());
 b.martialEnroll={escort:{law:'foundation-martial',talent:{group:'martial',disciplines:['martial'],profile:'B'}}};
 const projection={mode:'projection',name:'West Wind',appearance:'A bird of fire with four wings'};
 b.historicalAttainment={
  elder:{fact:'fact-elder',mana:600,native:{arcane:{circle:10,learnedSpells:Object.keys(b.arcaneSpells),milestones:Object.fromEntries([6,8,9,10].map(i=>[i,'spell-'+i]))}},
   manifestations:[{system:'arcane',stage:'Mastered',design:{name:'Firebird',components:['flame','lance','shape','persist'],sustained:true},projection}]},
  escort:{fact:'fact-escort',native:{martial:{realm:12,vital:120}},manifestations:[{system:'martial',stage:'Stabilised',design:{name:'Grey Current',manifestation:'body',application:'strike',pathways:[],bodyForm:{focus:'guard',appearance:'Grey ripples cover the bearer'}}}]}
 };
 return b;
}
test('A new High Sage and Vital Condensation escort know their individual manifestations before combat and must fund activation',async()=>{
 const {nativeProgressionReport,inspectCombatComposition}=await import('./engine.mjs');
 const {bladeManifestationPresence}=await import('./martial-depth.mjs');
 const s=setup(true),b=personalTrainingPair(),projection=b.historicalAttainment.elder.manifestations[0].projection;
 const o=author(s,b);assert.equal(o.result.status,'committed',JSON.stringify(o.result).slice(0,450));
 const initial=JSON.parse(JSON.stringify(o.state));validate(initial);assert.equal(initial.time,s.time);const plain=structuredClone(b);for(const p of Object.values(plain.historicalAttainment))delete p.manifestations;assert.equal(initial.rng,author(s,plain).state.rng);
 assert.deepEqual(resolve(initial,request(s,b),'gm'),{state:initial,result:o.result});
 const aid=o.result.world.historicalAttainment.elder.manifestations[0].id,mid=o.result.world.historicalAttainment.escort.manifestations[0].id;
 assert.equal(initial.arcane.elder.middle.sustained,undefined);assert.equal(initial.martial.escort.personalBlades,undefined);
 assert.equal(initial.actors.elder.mana,600);assert.equal(initial.martial.escort.vital,120);
 assert.deepEqual(initial.arcane.elder.middle.personalProjections[aid],{...projection,uses:0});
 assert.equal(initial.targets[aid+'-prove'].progress,0);assert.equal(initial.targets[mid+'-prove'].progress,0);
 assert.equal(initial.actors.a.knowledge.includes('fact-'+aid),false);
 const cast=(s,actorId,targetId,intent,inputs)=>resolve(s,{requestId:'practitioner-'+s.revision,actorId,campaignId:s.campaignId,rulesVersion:s.rulesVersion,expectedRevision:s.revision,targetId,intent,...(inputs?{inputs}:{})},'gm');
 const activate=(s,actorId,subject,kind)=>{
  const report=nativeProgressionReport(s,actorId,'gm');
  assert.ok(report.manifestations.some(x=>x.foundation.id===subject));
  const p=report.options.find(x=>x.subject===subject&&x.kind===kind);
  assert.ok(p,kind);
  const done=cast(s,actorId,p.targetId,p.intent,p.inputs);assert.ok(done.result.success,JSON.stringify(done.result).slice(0,500));validate(done.state);return done.state;
 };
 const raised=activate(initial,'escort',mid,'raise-personal-blades');assert.ok(raised.martial.escort.vital<120);
 assert.ok(bladeManifestationPresence(raised,'escort',0,'defense',mid).structuralPercent>0);
 const live=activate(raised,'elder',aid,'sustain-spell');assert.ok(live.actors.elder.mana<600);
 const p=inspectCombatComposition(live,'elder','gm',{arcaneCast:{spell:aid,application:'heat',opponent:'escort',projection:true,tempo:'quick',investment:1}});
 assert.ok(p.ready,JSON.stringify(p));
 const hit=cast(live,'elder',p.targetId,p.intent,p.inputs);assert.equal(hit.result.status,'committed',JSON.stringify(hit.result));validate(hit.state);
 assert.ok(hit.state.actors.elder.mana<live.actors.elder.mana);
 assert.equal(hit.state.arcane.elder.middle.personalProjections[aid].uses,hit.result.success?1:0);
 // One private read includes the two independent preparations and the paid release.
 const history=JSON.parse(JSON.stringify(hit.state));
 const frame=gmContext(history,'gm','a',{combat:true,actorIds:['escort','elder'],pacing:{afterRevision:initial.revision,
  beats:[{throughRevision:raised.revision,duration:'The guard rises'},{throughRevision:history.revision,duration:'A firebird strikes'}]}}).combatGuide;
 const [guard,flight]=frame.beats;
 assert.deepEqual(guard.resources.find(x=>x.resource==='vital'),{actor:'escort',resource:'vital',spent:120-raised.martial.escort.vital,recovered:0,net:raised.martial.escort.vital-120});
 assert.equal(guard.manifestations[0].name,'Grey Current');
 assert.equal(guard.manifestations[0].subject,mid);
 assert.deepEqual(flight.manifestations.filter(x=>x.actor==='elder'&&x.kind!=='presence').map(x=>[x.kind,x.subject,x.success]),[['sustain-spell',aid,true],['projection',aid,hit.result.success]]);
 assert.equal(flight.manifestations[0].name,projection.name);
 assert.equal(flight.contacts.length,1);
 const [contact]=flight.contacts,shot=flight.manifestations.find(x=>x.kind==='projection');
 assert.equal(shot.spell,aid);
 assert.equal(shot.outlet,hit.result.spellUse.relay.index);
 assert.deepEqual(shot.origin,hit.result.spellUse.relay.origin);
 assert.equal(contact.actor,'elder');assert.equal(contact.opponent,'escort');
 assert.equal(contact.revision,shot.revision);assert.equal(contact.damage,hit.result.combat.damage);
 assert.equal(contact.distance,hit.result.combat.contact.distance);
 assert.equal(contact.hit,hit.result.combat.hit);
 assert.equal(flight.resources.find(x=>x.actor==='elder'&&x.resource==='mana').spent,initial.actors.elder.mana-history.actors.elder.mana);
 assert.deepEqual(history,JSON.parse(JSON.stringify(hit.state)));
 for(const change of [
  p=>p.elder.manifestations[0].projection.uses=2,
  p=>p.elder.manifestations[0]={system:'arcane',stage:'Emerging',spell:'spell-8',projection},
  p=>p.elder.manifestations[0].design.components=['flame','lance','persist'],
  p=>p.escort.manifestations[0].stage='Mature',
  p=>p.escort.manifestations[0].system='godhood',
  p=>p.escort.native.martial.realm=5
 ]){
  const bad=structuredClone(b);change(bad.historicalAttainment);
  const rejected=author(s,bad);assert.equal(rejected.result.status,'rejected',change.toString());assert.equal(rejected.state,s);
 }
});

test('steep personal forms prepay the actual circuit or body, including the remaining window of a new outlet',async()=>{
 const {nativeProgressionOptions,inspectArcaneManifestation,inspectCombatComposition,inspectNpcCombatPreparation}=await import('./engine.mjs');
 const {martialView}=await import('./martial.mjs');
 const {withArcaneIdentity}=await import('./arcane-identity.mjs');
 const b=personalTrainingPair();
 Object.assign(b,martialProductionFoundation({progressionDifficulty:'high'}));
 b.arcaneLaws.ac={...withArcaneIdentity(b.arcaneLaws.ac),groupedAptitude:true,mastery:720};
 b.historicalAttainment.escort.native.martial.vital=1000;
 b.actors.escort.knowledge.push('fact-elder');
 b.historicalAttainment.elder.mana=10000;
 const registered=author(setup(true),b);
 assert.equal(registered.result.status,'committed',JSON.stringify(registered.result).slice(0,500));
 let s=registered.state;
 const forms=registered.result.world.historicalAttainment;
 const body=forms.escort.manifestations[0].id,root=forms.elder.manifestations[0].id;
 const quote=(state,actor,id)=>nativeProgressionOptions(state,actor,'gm').find(x=>x.subject===id&&x.kind===(actor==='elder'?'sustain-spell':'raise-personal-blades'));
 const spend=(actor,plan,amount)=>{
  assert.ok(plan&&plan.ready!==false,JSON.stringify(plan));
  const resource=actor==='elder'?'mana':'vital';
  const balance=n=>actor==='elder'?n.actors.elder.mana:n.martial.escort.vital;
  const cost=plan.expenditure.find(x=>x.resource===resource).amount;
  if(amount!==undefined)assert.equal(cost,amount);
  const q={requestId:'call-'+s.revision,campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,actorId:actor,intent:plan.intent,targetId:plan.targetId,...(plan.inputs?{inputs:plan.inputs}:{})};
  const poor=structuredClone(s);
  if(actor==='elder')poor.actors.elder.mana=cost-1;else poor.martial.escort.vital=cost-1;
  const denied=resolve(poor,q,'gm');
  assert.equal(denied.result.status,'rejected');
  assert.equal(denied.state,poor);
  const paid=resolve(s,q,'gm');
  assert.equal(paid.result.success,true,JSON.stringify(paid.result).slice(0,460));
  assert.equal(balance(s)-balance(paid.state),cost);
  assert.deepEqual(resolve(paid.state,q,'gm'),paid);
  s=paid.state;validate(s);
 };
 const brief=(actor,state=s)=>inspectNpcCombatPreparation(state,actor,'gm');
 assert.equal(brief('elder').deployments,undefined);
 assert.equal(brief('escort').deployments,undefined);
 const first=quote(s,'escort',body);
 assert.equal(martialView(s,'escort').martial.personalManifestations[0].activationCost,190);
 spend('escort',first,190);
 const vital=s.martial.escort.vital,paidUntil=s.martial.escort.personalBlades.until;
 spend('elder',quote(s,'elder',root),709);
 const until=s.arcane.elder.middle.sustained.until;
 const opening=brief('elder');
 assert.equal(opening.manifestations.find(x=>x.foundation.id===root).uses,0);
 assert.deepEqual(opening.deployments.map(x=>[x.foundation,x.until,x.point]),[[{form:'projection',id:root},until,{x:0,y:0}]]);
 assert.equal(opening.deployments[0].remaining,undefined);
 opening.deployments[0].point.x=111;
 assert.equal(s.arcane.elder.middle.sustained.projection.x,0);
 const lapse=resolve(s,{requestId:'let-the-forms-lapse',campaignId:s.campaignId,rulesVersion:s.rulesVersion,expectedRevision:s.revision,actorId:'a',intent:'wait',targetId:'wait-3600'},'player');
 assert.equal(lapse.result.status,'committed',lapse.result.reason);
 for(const actor of ['elder','escort']){
  const after=brief(actor,lapse.state);
  assert.equal(after.deployments,undefined);
  assert.equal(after.manifestations.length,1);
 }
 const project=(kind,expression,subject=root)=>inspectArcaneManifestation(s,'elder','gm',{kind,subject,expression});
 const guide=x=>project('guide-projection',{x,y:0});
 assert.ok(guide(1).manaCost<guide(8).manaCost);
 spend('elder',guide(2),11);
 const fire=spell=>inspectCombatComposition(s,'elder','gm',{arcaneCast:{spell,application:'heat',opponent:'escort',projection:spell===root?true:root,tempo:'quick',investment:1}});
 spend('elder',fire(root));
 spend('elder',project('develop-projection',{parent:root},'spell-1'));
 spend('elder',fire('spell-1'));
 const division=project('divide-projection',{name:'The little wing',appearance:'A second bird of flame',offset:{x:-3,y:0}});
 assert.ok(division.ready,JSON.stringify(division));
 const remaining=until-s.time-division.seconds;
 assert.ok(remaining>0);
 spend('elder',division,40+Math.ceil(15*12*remaining/8));
 const divided=brief('elder',JSON.parse(JSON.stringify(s))).deployments[0];
 assert.deepEqual(divided.point,{x:2,y:0});
 assert.deepEqual(divided.echo,{x:-3,y:0});
 assert.equal(s.arcane.elder.middle.sustained.until,until);
 assert.equal(s.martial.escort.vital,vital);
 assert.equal(s.martial.escort.personalBlades.until,paidUntil);
 spend('elder',nativeProgressionOptions(s,'elder','gm').find(x=>x.kind==='dismiss-sustained'&&x.subject===root),2);
 assert.equal(brief('elder').deployments,undefined);
 assert.equal(brief('elder').manifestations.find(x=>x.foundation.id===root).uses,1);
 spend('elder',quote(s,'elder',root),1399);
 assert.deepEqual(s.arcane.elder.middle.sustained.echo,{x:-3,y:0});
 const strike=inspectCombatComposition(s,'escort','gm',{martialStrike:{technique:body,application:'strike',opponent:'elder',tempo:'quick',investment:1}});
 assert.ok(strike.ready,JSON.stringify(strike));
 const pulse=strike.expenditure.find(x=>x.resource==='vital').amount;
 assert.ok(pulse>s.martialTechniques[body].vitalCost&&pulse<190);
 const remainingPulses=s.martial.escort.personalBlades.remaining;
 spend('escort',strike,pulse);
 assert.equal(s.martial.escort.personalBlades.remaining,remainingPulses-1);
 assert.equal(s.martial.escort.personalBlades.until,paidUntil);
 assert.deepEqual(brief('escort').deployments.map(x=>[x.foundation,x.remaining,x.until]),[[{form:'body',id:body},remainingPulses-1,paidUntil]]);
});

async function bearer(discipline){
 const b=discipline==='mysticism'?sacredHistory():discipline==='arcane'?arcane():person();
 delete b.historicalTraining;delete b.targets;
 const law='foundation-'+discipline,attained={fact:'fact-elder'};
 const enroll=(system,key=law)=>({law:key,talent:{group:system,disciplines:[system],profile:'B'}});
 let use;
 switch(discipline){
  case 'martial':
   Object.assign(b,martialProductionFoundation());
   b.martialEnroll={elder:enroll('martial')};
   attained.native={martial:{realm:12,learnedTechniques:['mc-vital-mantle'],vital:120}};
   use={composition:{reinforce:{technique:'mc-vital-mantle',focus:'defense',output:1,seconds:12}}};break;
  case 'arcane':
   b.arcaneLaws.ac=withArcaneRefinement(candidateArcaneLaw(3));
   attained.native={arcane:{circle:5,learnedSpells:Object.keys(b.arcaneSpells)}};
   use={arcaneUse:{spell:'spell-5',application:'heat'}};break;
  case 'soul':
   Object.assign(b,...soulFoundation());b.soulEnroll={elder:enroll('soul')};
   attained.native={soul:{stage:8,su:20,essence:8}};
   use={soulAccess:{law,minimum:2,su:3}};break;
  case 'runic':{
   const {candidateRunicLaw}=await import('./runic.mjs'),{withRunicIdentity}=await import('./runic-identity.mjs'),{withRunicRefinement}=await import('./runic-refinement.mjs');
   const l=withRunicRefinement(withRunicIdentity(candidateRunicLaw(2)));
   l.materials.slate={tolerance:40,durability:100,families:['thermal']};l.cores.crystal={capacity:100,throughput:40};
   b.items={slate:{name:'Slate',kind:'material'},crystal:{name:'Crystal',kind:'core'}};
   b.entities.hearth={kind:'site',name:'Hearth',summary:'A portable hearth',links:[{kind:'actor',id:'elder'}]};
   Object.assign(b,{runicLaws:{[law]:l},runicPatterns:{warm:{law,name:'Hearth',glyphs:['thermal-warm'],material:'slate',core:'crystal'}},runicSites:{hearth:{location:'yard',pattern:'warm',portable:true}},runicEnroll:{elder:{law,talent:'B'}}});
   attained.native={runic:{order:6,learnedPatterns:['warm'],inscriptions:{hearth:{integrity:100,charge:100}}}};
   use={runicUse:{site:'hearth',application:'warm'}};break;
  }
  case 'dimensional':
   Object.assign(b,spatialLifeFoundation());b.dimensionalEnroll={elder:enroll('dimensional')};
   b.entities.anchor={kind:'site',name:'Pier',summary:'Surveyed pier',links:[]};b.facts['fact-anchor']={entityId:'anchor',text:'Known pier.',kind:'fact',discovery:'narrative'};b.actors.elder.knowledge.push('fact-anchor');
   b.dimensionalAnchors={anchor:{law,location:'yard',fact:'fact-anchor'}};
   attained.native={dimensional:{attainment:5,anchors:['anchor'],sru:12}};
   use={dimensionalUse:{law,application:'fold',anchor:'anchor'}};break;
  case 'transmutation':
   Object.assign(b,spatialLifeFoundation());b.transmutationEnroll={elder:enroll('transmutation')};
   attained.native={transmutation:{stage:9,organ:'bone',modifications:['bone','muscle'],integrated:['bone','muscle'],adaptationProof:'kinetic',refinement:'resilience',gcu:12,metabolic:12}};
   use={transmutationUse:{law,application:'perceive'}};break;
  case 'mysticism':
   b.actors.patron.agency.goals=[];b.mysticismLaws=(await sacredAndDivineLaws()).mysticismLaws;b.mysticismSites.shrine.law=law;b.mysticismEnroll.elder.law=law;
   attained.native={mysticism:{consecration:6,site:'shrine',charge:0}};
   use={mysticismUse:{law,site:'shrine',mode:'manifestation'}};break;
  case 'covenant':{
   const {faithFoundation}=await import('./starting-world-faiths.mjs'),peer=historyPeer(b,'spirit');
   peer.knowledge.push('fact-pact','fact-song');b.actors.elder.knowledge.push('fact-spirit','fact-song','fact-pact');
   b.facts['fact-song']={entityId:'person-spirit',text:'A shared historical teaching.',kind:'fact',discovery:'narrative'};
   b.entities.pact={kind:'site',name:'Old pact',summary:'Completed prior agreement',links:[]};b.facts['fact-pact']={entityId:'pact',text:'Both fulfilled their pact.',kind:'fact',discovery:'narrative'};
   Object.assign(b,{spirits:{spirit:{fact:'fact-spirit',axis:3,nature:'wind'}},covenantLaws:faithFoundation().covenantLaws,covenantEnroll:{elder:enroll('covenant'),spirit:enroll('covenant')},covenantPacts:{pact:{law,initiator:'elder',spirit:'spirit',fact:'fact-pact',duration:120,terms:{initiator:2,spirit:2}}}});
   attained.native={covenant:{grade:5,spirit:'spirit',communionFact:'fact-song',completedPact:'pact',cru:10}};
   use={covenantUse:{law,pact:'pact'}};break;
  }
 }
 if(!use.composition)b.targets={lesson:{location:'yard',progress:0,context:{actorId:'elder',description:'Repeat the personal exercise.',dc:1,cost:0,seconds:discipline==='runic'?2:4,uses:1,requiresKnowledge:['fact-elder'],successFacts:[]},...use}};
 const response={id:'thread',name:'Reel in the thread',...(use.composition?use:{invoke:'lesson'})};
 attained.personalArts=[{discipline,design:{name:'Myriad Threads',principle:'A thread of silver follows a single chosen motion.',responses:[response]},maturity:'developing',mastered:['thread']}];
 b.historicalAttainment={elder:attained};
 return b;
}

for(const key of ['martial','arcane','soul','runic','dimensional','transmutation','covenant','mysticism']){
 test('Opening personal art and live release requirements · '+key,async()=>{
  const {inspectNpcCombatPreparation,inspectNativeManifestation}=await import('./engine.mjs');
  const b=await bearer(key),s=setup(true),without=structuredClone(b);delete without.historicalAttainment.elder.personalArts;
  const plain=author(s,without);assert.equal(plain.result.status,'committed',plain.result.detail);
  const brief=x=>inspectNpcCombatPreparation(x,'elder','gm');
  assert.ok(brief(plain.state).manifestationReview.some(x=>x.discipline===key));
  const o=author(s,b);assert.equal(o.result.status,'committed',o.result.detail);
  const n=JSON.parse(JSON.stringify(o.state));validate(n);
  assert.equal(n.time,s.time);assert.equal(n.rng,plain.state.rng);assert.deepEqual(n.actors,plain.state.actors);
  const art=brief(n).manifestations.find(x=>x.discipline===key&&x.foundation.form==='personal');
  assert.equal(art.maturity,'developing');assert.deepEqual(art.mastered,['thread']);assert.deepEqual(art.demonstrations,{});
  assert.equal(brief(n).manifestationReview,undefined);assert.throws(()=>inspectNpcCombatPreparation(n,'elder','player'),/unauthorized/);
  const v=inspectNativeManifestation(n,'elder','gm',key,{from:art.foundation,response:'thread'});
  const option=brief(n).manifestationOptions[0];assert.equal(option.ready,v.ready);
  assert.equal(option.targetId,v.targetId);assert.deepEqual(option.inputs,v.inputs);
  if(key==='covenant'||key==='mysticism'){assert.equal(v.ready,false);return;}
  assert.ok(v.ready,JSON.stringify(v));
  const q={actorId:'elder',campaignId:n.campaignId,rulesVersion:n.rulesVersion,expectedRevision:n.revision,requestId:'lesson',targetId:v.targetId,intent:v.intent,inputs:v.inputs};
  const out=resolve(n,q,'gm');assert.ok(out.result.success,JSON.stringify(out.result).slice(0,250));validate(out.state);
  assert.deepEqual(resolve(out.state,q,'gm'),out);
  assert.deepEqual(brief(out.state).manifestations.find(x=>x.name===art.name).demonstrations,{thread:1});
  const [beat]=gmContext(out.state,'gm','a',{combat:true,actorIds:['elder'],pacing:{afterRevision:n.revision,
   beats:[{throughRevision:out.state.revision,duration:'The thread tightens'}]}}).combatGuide.beats;
  assert.ok(beat.manifestations.some(x=>x.actor==='elder'&&x.name===art.name&&x.discipline===key&&x.response==='thread'&&x.success));
  const [resource,read]={
   martial:['vital',x=>x.martial.elder.vital],arcane:['mana',x=>x.actors.elder.mana],soul:['SU',x=>x.souls.elder.su],
   runic:['runic-charge',x=>x.runicArtifacts.hearth.charge],dimensional:['SRU',x=>x.dimensional.elder.sru],
   transmutation:['mana',x=>x.actors.elder.mana]
  }[key];
  const line=beat.resources.find(x=>x.actor==='elder'&&x.resource===resource);
  assert.equal(line.spent,read(n)-read(out.state));
  if(key==='runic')assert.equal(line.owner,'hearth');
  if(key==='transmutation')assert.ok(!beat.resources.some(x=>x.resource==='GCU'));
 });
}

test('Prior practice fills an existing NPC’s missing art once without playing a turn or issuing a grant',async()=>{
 const {inspectNpcCombatPreparation}=await import('./engine.mjs');
 for(const key of ['martial','arcane','soul','runic','dimensional','transmutation','covenant','mysticism']){
  const b=await bearer(key),p=b.historicalAttainment.elder,{personalArts}=p;
  delete p.personalArts;
  if(key==='martial')p.native.martial.vital=0;
  if(key==='dimensional')p.native.dimensional.sru=0;
  const s=author(setup(true),b).state;
  const plan=(state,tag,edit={})=>request(state,{facts:{['fact-'+tag]:{entityId:'person-elder',text:'A privately practised motion.',kind:'fact',discovery:'narrative'}},
   priorPractice:{elder:{fact:'fact-'+tag,personalArts,...edit}}},tag);
  const q=plan(s,'earlier'),deny=(r,who='gm')=>{
   const bad=resolve(s,r,who);assert.equal(bad.result.status,'rejected');assert.equal(bad.state,s);
  };
  deny(q,'player');deny(plan(s,'grant',{native:p.native}));deny(plan(s,'old',{fact:'fact-elder'}));
  const out=resolve(s,q,'gm');assert.equal(out.result.status,'committed',key+' '+out.result.detail);
  const n=JSON.parse(JSON.stringify(out.state));validate(n);
  assert.equal(n.time,s.time);assert.equal(n.rng,s.rng);assert.deepEqual(n.actors.a,s.actors.a);
  assert.deepEqual(n.actors.elder.agency,s.actors.elder.agency);
  assert.deepEqual(n[key==='soul'?'souls':key],s[key==='soul'?'souls':key]);
  const view=inspectNpcCombatPreparation(n,'elder','gm');
  assert.equal(view.manifestationReview,undefined);assert.deepEqual(view.manifestations[0].demonstrations,{});
  assert.equal(view.manifestations[0].biography[0].fact,'fact-earlier');
  if(['martial','dimensional','covenant','mysticism'].includes(key))assert.equal(view.manifestationOptions[0].ready,false);
  assert.deepEqual(resolve(n,q,'gm').result,out.result);
  assert.equal(resolve(n,plan(n,'twice'),'gm').result.status,'rejected');
  n.history.earlier.result.world.priorPractice.elder.systems=[];
  assert.throws(()=>validate(n),/biography/);
 }
});

test('Absent NPCs can develop personal responses, never insert demonstrations or spend an anchor twice',async()=>{
 const {inspectNpcCombatPreparation}=await import('./engine.mjs');
 const b=await bearer('soul');
 b.targets.lesson.location='distant-hall';
 delete b.historicalAttainment.elder.personalArts[0].mastered;
 const {n,apply}=retrospectiveFixture(b,'thread');
 const art=s=>inspectNpcCombatPreparation(s,'elder','gm').manifestations.find(x=>x.name==='Myriad Threads');
 const from=art(n).foundation.id;
 const valid={discipline:'soul',from,maturity:'mature',mastered:['thread']};
 for(const edit of [{discipline:'arcane'},{from:'missing'},{maturity:'developing'},{mastered:['unknown']},{demonstrations:{thread:10}}]){
  const bad=apply({personalArts:[{...valid,...edit}]});assert.equal(bad.result.status,'rejected',JSON.stringify(edit));assert.equal(bad.state,n);
 }
 const out=apply({personalArts:[valid]});assert.equal(out.result.status,'committed',out.result.detail);validate(out.state);
 const next=art(out.state);
 assert.equal(next.maturity,'mature');assert.deepEqual(next.mastered,['thread']);assert.deepEqual(next.demonstrations,{});
 assert.equal(next.biography.length,2);assert.equal(out.state.time,n.time);assert.equal(out.state.rng,n.rng);
 assert.deepEqual(out.state.souls,n.souls);assert.deepEqual(out.state.actors.elder.living,n.actors.elder.living);
 const forged=structuredClone(out.state);forged.history['thread-growth'].result.world.personalArts[0].discipline='martial';
 assert.throws(()=>validate(forged),/biography/);
 const repeat=resolve(out.state,request(out.state,{facts:{again:{entityId:'person-elder',text:'Study.',kind:'fact',discovery:'narrative'}},npcDevelopment:{elder:{fact:'again',from:'thread-away',personalArts:[{...valid,maturity:'true'}]}}},'duplicate'),'gm');
 assert.equal(repeat.result.status,'rejected');assert.equal(repeat.state,out.state);
});

test('Historical practice checks the real Soul ceiling and exact sacred and Covenant owner',async()=>{
 const {inspectNpcCombatPreparation,inspectNativeManifestation}=await import('./engine.mjs');
 const s=setup(true),b=await bearer('soul');
 b.historicalAttainment.elder.native.soul.su=0;
 const out=author(s,b);assert.equal(out.result.status,'committed',out.result.detail);validate(out.state);assert.equal(out.state.souls.elder.su,0);
 const art=inspectNpcCombatPreparation(out.state,'elder','gm').manifestations[0];
 assert.equal(inspectNativeManifestation(out.state,'elder','gm','soul',{from:art.foundation,response:'thread'}).ready,false);
 b.targets.lesson.soulAccess.minimum=9;
 assert.equal(author(s,b).result.status,'rejected');
 for(const key of ['covenant','mysticism']){
  const c=await bearer(key);
  delete c.targets.lesson[key+'Use'];
  const rejected=author(s,c);assert.equal(rejected.result.status,'rejected');assert.equal(rejected.state,s);
  assert.match(rejected.result.detail,/unavailable historical manifestation/);
 }
});

test('A real personal demonstration unlocks an independent paid growth decision',async()=>{
 const {inspectNpcCombatPreparation,inspectNativeManifestation}=await import('./engine.mjs');
 const b=await bearer('soul');b.actors.elder.agency.routine={interval:60,nextAt:0};
 const {state:n}=author(setup(true),b);
 const art=s=>inspectNpcCombatPreparation(s,'elder','gm').manifestations.find(x=>x.name==='Myriad Threads');
 const from=art(n).foundation;
 const v=inspectNativeManifestation(n,'elder','gm','soul',{from,response:'thread'});
 const live=resolve(n,{actorId:'elder',campaignId:n.campaignId,rulesVersion:n.rulesVersion,expectedRevision:n.revision,requestId:'lesson',targetId:v.targetId,intent:v.intent,inputs:v.inputs},'gm');
 assert.ok(live.result.success,JSON.stringify(live.result));
 const trial={location:'yard',progress:0,context:{actorId:'elder',description:'Keep the silver thread steady.',dc:1,cost:1,seconds:2,uses:1,requiresKnowledge:['fact-elder'],successFacts:[],manifestation:{foundation:from.id,proven:['thread'],stage:'developing',growth:{stage:'mature'}}}};
 const o=resolve(live.state,request(live.state,{targets:{trial}},'thread-trial'),'gm');assert.equal(o.result.status,'committed',o.result.detail);
 let s=o.state;
 if(s.actors.elder.agency.routine.nextAt>s.time){
  const wait=resolve(s,{actorId:'a',campaignId:s.campaignId,rulesVersion:s.rulesVersion,expectedRevision:s.revision,requestId:'patient',targetId:'wait-60',intent:'wait'},'player');
  assert.equal(wait.result.status,'committed',JSON.stringify(wait.result));s=wait.state;
 }
 const turn=resolveScheduledNpcTurn(s,'world',{completeBy:s.time+60});assert.ok(turn);
 assert.equal(turn.result.manifestationGrowth?.stage,'mature',JSON.stringify(turn.result).slice(0,300));validate(turn.state);
 assert.equal(art(turn.state).maturity,'mature');assert.equal(turn.state.actors.elder.mana,s.actors.elder.mana-1);
 assert.deepEqual(art(turn.state).demonstrations,{thread:1});
});

test('an elder of Elaris must practise, teach and choose before Rootsong can restore a living landscape',async()=>{
 const {mortalBody}=await import('./species.mjs'),{ancestralDevelopment}=await import('./engine.mjs');
 const {damageHabitatCapacity}=await import('./world-scope.mjs');
 const s=setup(),b=arcane(),actor=b.actors.elder;
 actor.living=mortalBody('Lethiel','elf');
 Object.assign(actor.living.health,{stamina:120,maxStamina:120});
 Object.assign(s.actors.a.living.health,{stamina:100,maxStamina:100});
 actor.agency.personality.compassion=85;
 const define=(key,kind,extra={})=>{
  const fact='fact-culture-'+key;
  b.entities[key]={kind,name:key,summary:'Grove stewardship and the yearly cutting.',links:[]};
  b.facts[fact]={entityId:key,text:'Customs of '+key,kind:'fact',discovery:'narrative'};
  actor.knowledge.push(fact);
  return {kind,fact,resistance:1,...extra};
 };
 b.worldScopes={realm:define('realm','realm'),earth:define('earth','world',{parent:'realm'}),
  grove:define('grove','region',{parent:'earth',locations:['yard']})};
 define('yard','city');define('willow','species');
 b.wildSpecies={willow:{fact:'fact-culture-willow',family:'plant'}};
 b.biospheres={grove:{capacity:100,populations:{willow:20}}};
 actor.agency.shareable=['fact-culture-yard','fact-culture-grove'];
 const a=author(s,b);assert.equal(a.result.status,'committed',a.result.detail);
 let n=a.state;
 const action=(fields,principal='gm')=>{
  const q={requestId:'elder-'+n.revision,campaignId:n.campaignId,expectedRevision:n.revision,rulesVersion:n.rulesVersion,...fields};
  const o=resolve(n,q,principal);assert.equal(o.result.status,'committed',JSON.stringify(o.result));
  validate(o.state);n=o.state;assert.equal(resolve(n,q,principal).state,n);
  return o.result;
 };
 const view=()=>ancestralDevelopment(n,'elder');
 const choose=kind=>{
  const option=view().options.find(x=>x.kind===kind);
  assert.ok(option,kind+JSON.stringify(view()));
  const r=action({actorId:'elder',targetId:option.targetId,intent:'attempt'});
  assert.equal(r.roll,null);assert.equal(r.staminaDelta,-option.stamina);return r.ancestry;
 };
 assert.equal(view().evidence.wisdom,1);
 assert.equal(view().evolution.checks.experience,false);
 for(const fact of actor.agency.shareable){
  const lesson={teacher:'elder',student:'a',discipline:'arcane',fact};
  const {intent,inputs,attempt}=gmContext(n,'gm','a',{peoples:{lesson}}).peoples.proposal;
  action({intent,inputs});action(attempt,'player');
 }
 assert.equal(view().evidence.wisdom,3);
 assert.equal(view().evolution.checks.control,false);
 for(let i=1;i<=3;i++){
  assert.equal(choose('invoke').effect,'resonance');
  assert.equal(choose('temper').control,i);
  assert.ok(!view().options.some(x=>['temper','invoke'].includes(x.kind)));
  action({actorId:'a',targetId:'wait-480',intent:'wait'},'player');
 }
 assert.equal(view().form,undefined);
 const extinct=structuredClone(n);extinct.biospheres.grove.populations={};
 assert.equal(ancestralDevelopment(extinct,'elder').evolution.checks.livingHabitat,false);
 assert.equal(choose('evolve').form,'High Elf');
 assert.equal(n.actors.elder.living.race,'elf');
 assert.equal(n.arcane.elder.circle,5);
 assert.ok(!view().options.some(x=>['evolve','restore'].includes(x.kind)));
 damageHabitatCapacity(n,'grove',2);validate(n);
 assert.equal(choose('restore').restored,1);assert.equal(n.biospheres.grove.capacity,99);
 assert.equal(choose('restore').restored,1);assert.equal(n.biospheres.grove.capacity,100);
 assert.ok(!view().options.some(x=>x.kind==='restore'));
 assert.deepEqual(n.biospheres.grove.populations,{willow:20});
 validate(JSON.parse(JSON.stringify(n)));
});

test('the private company brief identifies identical arts on different tasks and a paid variation separates them',async()=>{
 const {inspectNativeManifestation,inspectNpcCombatPreparation}=await import('./engine.mjs');
 const {actionWindows}=await import('./system-windows.mjs');
 const b=await bearer('soul');
 historyPeer(b,'rival');b.soulEnroll.rival=structuredClone(b.soulEnroll.elder);
 b.historicalAttainment.rival=structuredClone(b.historicalAttainment.elder);
 b.historicalAttainment.rival.fact='fact-rival';
 b.historicalAttainment.rival.personalArts[0].design.responses[0].invoke='elsewhere';
 b.targets.elsewhere=structuredClone(b.targets.lesson);
 Object.assign(b.targets.elsewhere.context,{actorId:'rival',requiresKnowledge:['fact-rival'],description:'Watch a bobbin spin.'});
 b.actors.elder.knowledge.push('fact-rival');
 const open=author(setup(true),b);assert.equal(open.result.status,'committed',open.result.detail);
 const current=s=>inspectNpcCombatPreparation(s,'elder','gm');
 const form=brief=>brief.paths.find(x=>x.path==='soul').forms.find(f=>f.name==='Myriad Threads');
 const before=current(open.state),old=form(before.company);
 assert.deepEqual(old.development.shared,['name','principle','applications']);assert.ok(old.development.repeated);
 assert.ok(!JSON.stringify(before.company).includes('elsewhere'));
 const source='fact-elder',targetId='threaded-needle';
 const target=structuredClone(b.targets.lesson);
 Object.assign(target.context,{description:'Catch a second pulse through the needle.',seconds:6,successFacts:[]});
 target.soulAccess={...target.soulAccess,personal:'elder',focus:['facet-1'],minimum:3};
 const task=resolve(open.state,request(open.state,{targets:{[targetId]:target}},'needle'),'gm');
 assert.equal(task.result.status,'committed',JSON.stringify(task.result).slice(0,250));
 const job={source,role:'Listener at the loom',approach:'observe',plans:[{targetId,intent:'attempt'}]};
 const add=resolve(task.state,request(task.state,{companyPractice:{elder:job}},'loom'),'gm');
 assert.equal(add.result.status,'committed',add.result.detail);
 const n=add.state,brief=current(n).company,record=form(brief),dev=record.development,plan=brief.plans[0];
 assert.deepEqual(dev.leads,[targetId]);assert.ok(plan.ready,plan.reason);
 const variation={appearance:'A silver needle slips across the nearest taut thread.',principle:'Listen for a second pulse in the thread held against the ear.'};
 const when={known:brief.source,mastered:dev.mastered};
 const draft={id:'needle',name:'Thread the needle',when,invoke:dev.leads[0],variation};
 const quote=(s,change={})=>inspectNativeManifestation(s,'elder','gm','soul',{from:record.foundation,develop:{...draft,...change}});
 for(const edit of [{invoke:'lesson'},{invoke:'elsewhere'},{when:{...when,known:'fact-rival'}},
  {when:{known:source,proven:['thread']}},{when:{known:source}},{variation:{...variation,bonus:1}},{variation:{...variation,appearance:''}}])
  assert.equal(quote(n,edit).ready,false,JSON.stringify(edit));
 const harder=structuredClone(n);harder.targets[targetId].context.dc=28;
 const retry=quote(harder);assert.ok(retry.ready,retry.reason);
 const failed=resolve(harder,{requestId:'lost-thread',actorId:'elder',campaignId:n.campaignId,rulesVersion:n.rulesVersion,
  expectedRevision:n.revision,intent:retry.intent,targetId:retry.targetId,inputs:retry.inputs},'gm');
 assert.equal(failed.result.status,'committed');assert.equal(failed.result.success,false);
 assert.ok(failed.state.souls.elder.su<n.souls.elder.su);
 assert.deepEqual(form(current(failed.state).company).applications,old.applications);
 validate(failed.state);
 const v=quote(n);
 assert.ok(v.ready,v.reason);assert.deepEqual(v.expenditure,plan.expenditure);
 assert.equal(v.personalExpression.appearance,variation.appearance);assert.equal(v.personalExpression.principle,variation.principle);
 const q={requestId:'use-needle',actorId:'elder',campaignId:n.campaignId,rulesVersion:n.rulesVersion,expectedRevision:n.revision,
  intent:v.intent,targetId:v.targetId,inputs:v.inputs};
 for(const who of ['player','world'])assert.equal(resolve(n,q,who).result.status,'rejected');
 const out=resolve(n,q,'gm'),s=out.state;
 assert.ok(out.result.success,JSON.stringify(out.result).slice(0,250));
 assert.equal(s.time-n.time,6);assert.equal(n.souls.elder.su-s.souls.elder.su,v.expenditure[0].amount);
 assert.deepEqual(out.result.personalExpression.variation,variation);
 assert.match(JSON.stringify(actionWindows(out.result)),/silver needle/);
 assert.equal(resolve(s,q,'gm').state,s);assert.equal(quote(s).ready,false);
 const after=current(JSON.parse(JSON.stringify(s))),updated=form(after.company);
 assert.deepEqual(updated.development.shared,['name','principle']);assert.ok(!updated.development.repeated);
 assert.deepEqual(updated.development.leads,[]);assert.deepEqual(updated.development.proven,['needle']);
 assert.deepEqual(updated.applications.at(-1).variation,variation);assert.deepEqual(updated.applications[0],old.applications[0]);
 assert.deepEqual(s.actors.a,n.actors.a);assert.deepEqual(s.souls.rival,n.souls.rival);
 const forged=structuredClone(s);forged.history[q.requestId].personalArt.develop.variation.principle='Change the past.';
 assert.throws(()=>validate(forged));validate(s);
});
