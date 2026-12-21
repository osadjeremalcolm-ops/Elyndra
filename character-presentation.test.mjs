import {test} from 'node:test';
import assert from 'node:assert/strict';
import {currentFixture,resolve,validate,view} from './engine.mjs';
import {ordinaryHuman} from './living-actor.mjs';
import {emptyWorld,gmContext} from './world-registry.mjs';
import {bodyDescription} from './character-presentation.mjs';
import {createStartingWorld} from './starting-world.mjs';
import {inspectSceneState} from './gameplay.mjs';
import {historicalMC01} from './martial-mc01.mjs';
import {historicalArcane} from './arcane.mjs';
import {historicalRunic} from './runic.mjs';
import {historicalSoul} from './soul.mjs';
import {historicalDimensional} from './dimensional.mjs';
import {historicalGenesis} from './transmutation.mjs';
import {historicalCovenant} from './covenant.mjs';
import {historicalMysticism} from './mysticism.mjs';
import {contextualWindows} from './system-windows.mjs';
const profile={stature:'average',frame:'broad',muscularity:'muscular',bodyFat:'high',features:'Round face and dark hair',grooming:'Neat',dress:'Work clothes',voice:'Measured',beauty:'pleasant',presence:{confidence:'strong',eloquence:'ordinary',composure:'ordinary',refinement:'ordinary',expression:'ordinary'},basis:{lifestyle:'Years of manual work',nutrition:'Adequate diet'}};
const setup=()=>{const s=currentFixture();s.world=emptyWorld('gm');s.actors.a.living=ordinaryHuman('Player');return s;};
const request=(s,inputs)=>({requestId:'appearance-'+s.revision,campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,intent:'gm-register',inputs});
const data=(p=profile)=>({entities:{person:{kind:'person',name:'Player',summary:'Resident',links:[{kind:'actor',id:'a'}]}},facts:{'fact-look':{entityId:'person',text:'Established appearance',kind:'fact',discovery:'narrative'}},appearanceProfiles:{a:{profile:p,fact:'fact-look'}}});
test('independent physique dimensions combine without determining strength or beauty',()=>{assert.equal(bodyDescription(profile),'heavyset and muscular');assert.equal(bodyDescription({...profile,muscularity:'ordinary',bodyFat:'low'}),'lean');assert.equal(bodyDescription({...profile,muscularity:'defined',bodyFat:'low'}),'lean and defined');});
test('GM registration is persistent, replay safe and leaves mechanical stats alone',()=>{const s=setup(),q=request(s,data()),r=resolve(s,q,'gm');assert.equal(r.result.status,'committed',r.result.detail);validate(r.state);assert.equal(r.state.time,s.time);assert.deepEqual(r.state.actors.a.living.health,s.actors.a.living.health);assert.equal(r.state.actors.a.attribute,s.actors.a.attribute);assert.equal(view(r.state,'a','player').living.appearance.bodyType,'heavyset and muscular');assert.equal(view(r.state,'a','player').living.appearance.basis,undefined);assert.deepEqual(resolve(r.state,q,'gm').result,r.result);assert.equal(resolve(s,q,'player').result.reason,'unauthorized');});
test('existing profile can be updated only with a fresh actor-linked narrative fact; old saves remain valid',()=>{const s=setup();validate(s);assert.equal(view(s,'a','player').living.appearance,undefined);const r=resolve(s,request(s,data()),'gm');assert.equal(r.result.status,'committed');const n=r.state,p={...profile,dress:'Festival coat'};const bad=resolve(n,request(n,{appearanceProfiles:{a:{profile:p,fact:'fact-look'}}}),'gm');assert.equal(bad.result.reason,'world-definition');const o=resolve(n,request(n,{facts:{'fact-new-look':{entityId:'person',text:'Changed clothes',kind:'fact',discovery:'narrative'}},appearanceProfiles:{a:{profile:p,fact:'fact-new-look'}}}),'gm');assert.equal(o.result.status,'committed',o.result.detail);assert.equal(view(o.state,'a','player').living.appearance.dress,'Festival coat');assert.equal(o.state.actors.a.living.presentation.profile.beauty,'pleasant');});
test('invalid descriptors and unrelated facts are rejected atomically',()=>{const s=setup();for(const d of [data({...profile,bodyFat:'unknown'}),data()]){if(d.appearanceProfiles.a.profile.bodyFat==='high')d.entities.person.links=[];const r=resolve(s,request(s,d),'gm');assert.equal(r.result.reason,'world-definition');assert.equal(r.state,s);}});

test('the training scene shows each personal discipline’s own next requirements and paid study',()=>{
 let s=createStartingWorld({campaignId:'training-records',playerName:'Iren',playerAge:31,region:'valedorn',creation:{origin:'commoner',discipline:'martial'},progressionDifficulty:'high'});
 const disciplines=['martial','soul','arcane','runic','transmutation','covenant','dimensional','mysticism'];
 const inputs=Object.fromEntries(disciplines.slice(1).map(k=>[k+'Enroll',{a:{law:'foundation-'+k,...(k==='runic'?{}:{talent:{group:k,disciplines:[k]}})}}]));
 const lesson=(key,kind,subject)=>({location:s.actors.a.location,progress:0,[key]:{law:'foundation-'+key,kind,subject,effort:4,seconds:120,dc:1}});
 inputs.targets={flame:lesson('arcane','study-principle','flame'),restoration:lesson('runic','study-glyph','substrate-restoration')};
 const registered=resolve(s,request(s,inputs),'gm');
 assert.equal(registered.result.status,'committed',registered.result.detail);s=registered.state;
 // Each historical foundation is independent. No assessment, fresh spirit
 // consent or sacred petition is supplied by this presentation fixture.
 const spirit='root-echo',site='sacred-site-hearth';
 for(const k of [s.spirits[spirit].fact,s.mysticismSites[site].fact])if(!s.actors.a.knowledge.includes(k))s.actors.a.knowledge.push(k);
 Object.assign(s.martial.a,historicalMC01(s,'a',{realm:11,refined:71}));
 Object.assign(s.souls.a,historicalSoul(s,'a',{stage:1}));
 Object.assign(s.arcane.a,historicalArcane(s,'a',{circle:0,learnedSpells:[]}));
 Object.assign(s.runic.a,historicalRunic(s,'a',{order:5,learnedPatterns:[]},undefined,'fact-player-origin'));
 Object.assign(s.dimensional.a,historicalDimensional(s,'a',{attainment:1}));
 Object.assign(s.transmutation.a,historicalGenesis(s,'a',{stage:1}));
 Object.assign(s.covenant.a,historicalCovenant(s,'a',{grade:1,spirit}));
 Object.assign(s.mysticism.a,historicalMysticism(s,'a',{consecration:2,site}));
 validate(s);
 const training=()=>inspectSceneState(s,'player','a',{scene:'training'}).status.windows;
 const value=(records,kind,label)=>records.find(w=>w.kind===kind)?.rows.find(r=>r.label===label)?.value;
 const opening=training(),glyph='Next order · substrate restoration';
 const required=s.runicLaws[s.runic.a.law].glyphs['substrate-restoration'].study;
 assert.equal(value(opening,'runic',glyph),'0 / '+required);
 assert.ok(!opening.some(x=>x.kind==='arcane-principles'||x.kind==='runic-glyphs'));
 for(const [key,targetId] of [['arcane','flame'],['runic','restoration']]){
  const paid=resolve(s,{actorId:'a',campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,intent:'cultivate-'+key,requestId:targetId,targetId},'player');
  assert.equal(paid.result.status,'committed',paid.result.reason);assert.equal(paid.result.success,true);
  assert.ok(paid.state.time>s.time);s=paid.state;
 }
 const before=JSON.stringify(s),v=view(s,'a','player'),windows=training();
 for(const key of disciplines){
  assert.ok(windows.some(w=>w.kind===key),key);assert.equal(value(windows,key,'Assessed potential'),undefined);
 }
 assert.equal(v.martial.anatomy.refined,71);
 assert.equal(value(windows,'martial','Meridians at next realm depth'),'0 / 72');
 assert.equal(value(windows,'martial','Depth relative to foundation'),v.martial.nextRefinement.depthPercent);
 assert.equal(value(windows,'soul','Next transformation · facet'),'0 / 4');
 assert.equal(value(windows,'dimensional','Next lattice · axis'),'0 / 6');
 assert.equal(value(windows,'dimensional','Next lattice · facet'),'0 / 12');
 for(const axis of ['cellular','metabolic'])assert.equal(value(windows,'transmutation','Required · '+axis),'4 channels');
 assert.equal(value(windows,'covenant','Next nexus · facet'),'0 / 8');
 assert.equal(value(windows,'mysticism','Minimum charge for breakthrough'),v.mysticism.breakthroughCharge.minimum);
 const principle=v.arcane.principles.flame+' / '+v.arcane.principleRequirements.flame;
 const study=v.runic.study['substrate-restoration']+' / '+required;
 assert.equal(value(windows,'arcane-principles','flame'),principle);
 assert.equal(value(windows,'runic-glyphs','substrate restoration'),study);
 assert.equal(value(windows,'runic',glyph),study);
 assert.ok(!contextualWindows(v,{scene:'training',noble:true}).windows.some(x=>disciplines.includes(x.kind)||x.kind==='arcane-principles'||x.kind==='runic-glyphs'));
 assert.ok(JSON.stringify(s)===before);
});
