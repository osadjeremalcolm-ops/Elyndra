import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createStartingWorld} from './starting-world.mjs';
import {resolve,validate,view} from './engine.mjs';
import {prepareDimensional,applyDimensional} from './dimensional.mjs';
import {prepareTransmutation,applyTransmutation} from './transmutation.mjs';
import {prepareMysticism,applyMysticism} from './mysticism.mjs';
import {prepareGodhood,applyGodhood,historicalGodhood} from './godhood.mjs';
const make=(discipline,region)=>createStartingWorld({campaignId:'inherited-practice-'+discipline,playerName:'Mira',region,creation:{origin:'commoner',discipline},progressionDifficulty:'high'});
function gift(s,a,id){const c=s.inheritanceCatalog[id],d=s.actors[a].living.development;assert.equal(c.grade,'supreme');d.ancestry.lineages.push(c.lineage);d.constitutions.push({id,nativeLaw:c.nativeLaw,origin:'inherited',lineage:c.lineage,expression:'dormant'});}
function step(s,intent,targetId){s.actors.a.attribute=100;const r=resolve(s,{requestId:'inheritance-'+s.revision+'-'+targetId,campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,actorId:'a',intent,targetId},'player');assert.equal(r.result.status,'committed',JSON.stringify(r.result));assert.equal(r.result.success,true);return r.state;}
test('Infinite Lattice Body multiplies real eligible spatial study without opening positions',()=>{
 const s=step(make('dimensional','asteria'),'cultivate-dimensional','spatial-awaken'),a='a',q={actorId:a},t=s.targets['spatial-study-orientation'];
 const plain=prepareDimensional(s,q,t),x=structuredClone(s);gift(x,a,'infinite-lattice-body');
 const p=prepareDimensional(x,q,t);assert.equal(p.reason,undefined);assert.equal(p.gain,plain.gain*3);assert.equal(p.sru,plain.sru);assert.deepEqual(p.action,plain.action);
 const before=[...x.dimensional.a.open],reserve=x.dimensional.a.sru;
 x.actors.a.mana-=p.action.cost;x.time+=p.action.seconds;applyDimensional(x,q,p,true);
 assert.deepEqual(x.dimensional.a.open,before);assert.equal(x.dimensional.a.sru,reserve-p.sru);assert.equal(x.dimensional.a.study.orientation,p.gain);validate(x);
});
test('Origin Genesis Body multiplies funded vital study without earning attunement',()=>{
 let s=make('transmutation','elaris');s=step(s,'attempt','genesis-perceive');s=step(s,'buy','buy-genesis-nutrient-fruit');s=step(s,'cultivate-transmutation','genesis-nourish');s=step(s,'cultivate-transmutation','genesis-charge');
 const q={actorId:'a'},t=s.targets['genesis-study-vital'],plain=prepareTransmutation(s,q,t),x=structuredClone(s);gift(x,'a','origin-genesis-body');
 const p=prepareTransmutation(x,q,t);assert.equal(p.reason,undefined);assert.ok(p.studyGain>=3*plain.studyGain);assert.equal(p.gcu,plain.gcu);assert.deepEqual(p.action,plain.action);
 const reserve=x.transmutation.a.gcu;x.actors.a.mana-=p.action.cost;x.time+=p.action.seconds;applyTransmutation(x,q,p,true);
 assert.equal(x.transmutation.a.gcu,reserve-p.gcu);assert.equal(x.transmutation.a.study.vital,p.studyGain);assert.equal(x.transmutation.a.proofs.length,1);validate(x);
});
test('Sacred Eyes accelerate liturgy without gaining patron assent',()=>{
 const s=make('martial','valedorn'),a='power-hearth-worker',q={actorId:a},t=s.targets['hearth-study-liturgy'],plain=prepareMysticism(s,q,t),x=structuredClone(s);gift(x,a,'eyes-of-the-sacred-word');
 const p=prepareMysticism(x,q,t);assert.equal(p.reason,undefined);assert.equal(p.gain,4*plain.gain);assert.deepEqual(p.action,plain.action);
 x.actors[a].mana-=p.action.cost;x.time+=p.action.seconds;applyMysticism(x,q,p,true);
 assert.equal(x.mysticism[a].liturgy[0],p.gain);assert.equal(x.mysticism[a].proofs.length,0);assert.equal(x.mysticismRequests?.[a],undefined);validate(x);
});
test('First Firmament origin accelerates paid alignment only after ignition',()=>{
 const s=make('martial','valedorn'),a='deity-hearth',q={actorId:a},t=s.targets['hearth-align'],x=structuredClone(s);gift(x,a,'origin-of-first-firmament');
 s.divineFirmaments[a].deu=x.divineFirmaments[a].deu=1000;
 assert.equal(prepareGodhood(s,q,t).gain,prepareGodhood(x,q,t).gain);
 for(const z of [s,x])Object.assign(z.divineFirmaments[a],historicalGodhood(z,a,{rank:1,deu:1000}));
 const plain=prepareGodhood(s,q,t),p=prepareGodhood(x,q,t);assert.equal(p.reason,undefined);assert.equal(p.gain,plain.gain*3);assert.equal(p.deu,plain.deu);
 x.time+=p.action.seconds;applyGodhood(x,q,p,true);
 assert.equal(x.divineFirmaments[a].deu,1000-p.deu);assert.equal(x.divineFirmaments[a].alignment[1],p.gain);assert.equal(x.divineFirmaments[a].proofs.length,1);validate(x);
});

import {nativeProgressionOptions} from './engine.mjs';
import {prepareCovenant} from './covenant.mjs';
import {prepareArcane,applyArcane} from './arcane.mjs';
import {prepareRunic,applyRunic} from './runic.mjs';
import {arcanePracticeCost} from './arcane-identity.mjs';
import {runicPracticeCost} from './runic-refinement.mjs';
import {firmamentTrainingOptions} from './godhood.mjs';
import {divineConstructionLimit} from './godhood-identity.mjs';

test('inherited parallel formation is a paid discoverable native action from the first attainment',()=>{
 const cases=[
  {system:'dimensional',region:'asteria',intent:'cultivate-dimensional',awakening:'spatial-awaken',trait:'infinite-lattice-body',owner:'dimensional',registry:'dimensionalLaws',kind:'open-lattice-batch',positions:['axis-1','axis-2','axis-3','axis-4'],reserve:'sru',cost:'sru',prepare:prepareDimensional,cap:v=>v.dimensional.resonance.capacity},
  {system:'transmutation',region:'elaris',intent:'attempt',awakening:'genesis-perceive',trait:'origin-genesis-body',owner:'transmutation',registry:'transmutationLaws',kind:'open-genesis-batch',positions:['cellular-channel-1','cellular-channel-2','cellular-channel-3','cellular-channel-4'],reserve:'gcu',cost:'gcu',prepare:prepareTransmutation,cap:v=>v.transmutation.charge.capacity},
  {system:'covenant',region:'elaris',intent:'cultivate-covenant',awakening:'root-perceive',trait:'eyes-of-the-primordial-spirit',owner:'covenant',registry:'covenantLaws',kind:'open-nexus-batch',positions:['facet-1','facet-2','facet-3','facet-4'],reserve:'cru',cost:'cru',prepare:prepareCovenant,cap:v=>v.covenant.resonance.capacity}
 ];
 for(const x of cases){
  let s=step(make(x.system,x.region),x.intent,x.awakening),a='a',q={actorId:a},m=s[x.owner][a],l=s[x.registry][m.law];
  // Genesis channels depend on a formed axis. Earn it before the batch.
  m[x.reserve]=x.cap(view(s,a,'player'));
  if(x.system==='transmutation'){
   const id=Object.keys(s.targets).find(id=>s.targets[id].location===s.actors.a.location&&s.targets[id].transmutation?.kind==='open-position'&&s.targets[id].transmutation.subject==='cellular-axis');
   assert.ok(id);s=step(s,'cultivate-transmutation',id);m=s[x.owner][a];l=s[x.registry][m.law];m[x.reserve]=x.cap(view(s,a,'player'));
  }
  const t={location:s.actors.a.location,progress:0,[x.system]:{law:m.law,kind:x.kind,positions:x.positions,seconds:30,dc:8}};
  assert.equal(x.prepare(s,q,t).reason,x.system==='dimensional'?'dimensional-capability':x.system==='transmutation'?'genesis-capability':'covenant-capability');
  gift(s,a,x.trait);m[x.reserve]=x.cap(view(s,a,'player'));
  const p=x.prepare(s,q,t);assert.equal(p.reason,undefined,JSON.stringify({system:x.system,p}));assert.equal(p[x.cost],Math.ceil((x.system==='dimensional'?l.openCost:2)*4*3/4));assert.equal(p.strain,2);
  const invalid={...t,[x.system]:{...t[x.system],positions:[x.positions[0],x.positions[0]]}};
  assert.ok(x.prepare(s,q,invalid).reason);
  const option=nativeProgressionOptions(s,a,'player').find(o=>o.kind===x.kind&&o.source==='contextual');assert.ok(option,JSON.stringify({system:x.system}));
  const offered=x.prepare(s,q,{...t,[x.system]:{...t[x.system],positions:option.positions,seconds:option.seconds}});assert.equal(offered.reason,undefined);assert.ok(option.positions.length>=4);
  // The exact same contextual definition is resolved once by the engine.
  const before=m[x.reserve],opened=m.open.length,stress=m.strain;
  s=step(s,'cultivate-'+x.system,option.targetId);
  assert.equal(s[x.owner].a.open.length-opened,option.positions.length);assert.equal(before-s[x.owner].a[x.reserve],offered[x.cost]);assert.equal(s[x.owner].a.strain-stress,offered.strain);assert.equal(s[x.owner].a.proofs.length,1);validate(s);
 }
});
test('innate primordial eyes expose funded paired alignment before awakening',async()=>{
 const {personalGiftCandidates}=await import('./inheritance-training.mjs');
 let s=step(make('covenant','elaris'),'cultivate-covenant','root-perceive');
 const a='a',m=s.covenant[a];m.cru=view(s,a,'player').covenant.resonance.capacity;
 const offered=x=>personalGiftCandidates(x,a).filter(o=>o.target.covenant?.kind==='align-nexus-pair');
 assert.equal(offered(s).length,0);gift(s,a,'eyes-of-the-primordial-spirit');
 const candidates=offered(s);assert.ok(candidates.length>0);
 const p=prepareCovenant(s,{actorId:a},candidates[0].target);
 assert.equal(p.reason,undefined);assert.equal(p.cru,3);assert.equal(p.strain,2);
 assert.equal(s.actors[a].living.development.constitutions.find(c=>c.id==='eyes-of-the-primordial-spirit').expression,'dormant');
 const option=nativeProgressionOptions(s,a,'player').find(o=>o.kind==='align-nexus-pair'&&o.source==='contextual');
 assert.ok(option);const before=m.cru,opened=m.open.length;
 s=step(s,'cultivate-covenant',option.targetId);
 assert.equal(s.covenant[a].open.length,opened+2);assert.equal(s.covenant[a].cru,before-3);
 assert.equal(s.covenant[a].proofs.length,1);validate(s);
});
test('Perfect Circuit reduces actual study mana without replacing knowledge or proof',()=>{
 const s=make('arcane','asteria'),t=s.targets['asteria-arcane-essence'],a='a',q={actorId:a},m=s.arcane[a],l=s.arcaneLaws[m.law];
 const ign=prepareArcane(s,q,s.targets['asteria-arcane-ignite']);assert.equal(ign.reason,undefined);applyArcane(s,q,ign,true);
 const study={...t,arcane:{...t.arcane,effort:12,seconds:300}},plain=prepareArcane(s,q,study);
 gift(s,a,'heavens-perfect-circuit');const p=prepareArcane(s,q,study),base=l.studyCost*3;
 assert.equal(p.reason,undefined);assert.equal(p.action.cost,Math.ceil(base/2));assert.ok(p.action.cost<plain.action.cost);assert.equal(p.action.cost,arcanePracticeCost(s,a,l,m,'study-principle',base));
 const mana=s.actors[a].mana;s.actors[a].mana-=p.action.cost;s.time+=p.action.seconds;applyArcane(s,q,p,true);assert.equal(s.actors[a].mana,mana-p.action.cost);assert.equal(m.study[t.arcane.subject],p.gain);assert.equal(m.circle,0);validate(s);
});
test('Runic inscription hand reduces practice investment but not proof or artifact costs',()=>{
 const s=make('runic','asteria'),a='a',q={actorId:a},m=s.runic[a],l=s.runicLaws[m.law];
 const t=Object.values(s.targets).find(t=>t.runic?.kind==='practice-pattern'&&t.runic.law===m.law&&t.location===s.actors[a].location&&s.runicPatterns[t.runic.subject]?.glyphs.every(k=>l.glyphs[k].minimum<=m.order));
 assert.ok(t);const pattern=s.runicPatterns[t.runic.subject];
 // Isolated fully learned glyph fixture: actual draft and paid practice
 // follow the existing native owner, not a manufactured artifact.
 for(const k of pattern.glyphs)m.study[k]=l.glyphs[k].study;
 const draft={...t,runic:{law:m.law,kind:'draft-pattern',subject:t.runic.subject,seconds:30,dc:1}},d=prepareRunic(s,q,draft);assert.equal(d.reason,undefined);s.actors[a].mana-=d.action.cost;s.time+=d.action.seconds;applyRunic(s,q,d,true);
 const study={...t,runic:{...t.runic,effort:8,seconds:300}},plain=prepareRunic(s,q,study);
 assert.equal(plain.reason,undefined);
 gift(s,a,'heavens-inscription-hand');const p=prepareRunic(s,q,study);assert.equal(p.reason,undefined);assert.ok(p.action.cost<plain.action.cost);
 const mana=s.actors[a].mana;s.actors[a].mana-=p.action.cost;s.time+=p.action.seconds;applyRunic(s,q,p,true);
 assert.equal(s.actors[a].mana,mana-p.action.cost);assert.equal(m.order,0);assert.ok(m.patterns[t.runic.subject]>0);assert.equal(runicPracticeCost(s,a,l,'inscribe',12),12);validate(s);
});

test('First Firmament can discover paid ordinary construction without dispensing essence or advancement',()=>{
 const s=make('martial','valedorn'),a='deity-hearth',q={actorId:a},m=s.divineFirmaments[a],l=s.divineFirmamentLaws[m.law];
 gift(s,a,'origin-of-first-firmament');assert.equal(divineConstructionLimit(s,a,l,m),0);
 Object.assign(m,historicalGodhood(s,a,{rank:1,deu:1000}));assert.equal(divineConstructionLimit(s,a,l,m),4);
 const x=firmamentTrainingOptions(s,a).find(o=>o.target.godhood.kind==='open-firmament-batch');
 assert.ok(x);assert.deepEqual(x.target.godhood.positions,['axis-identity','axis-essence']);
 const p=prepareGodhood(s,q,x.target);assert.equal(p.reason,undefined);assert.equal(p.deu,300);
 const before=m.deu;s.time+=p.action.seconds;applyGodhood(s,q,p,true);
 assert.equal(m.deu,before-300);assert.equal(m.proofs.length,1);assert.ok(x.target.godhood.positions.every(k=>m.open.includes(k)));validate(s);
});

import {historicalDimensional} from './dimensional.mjs';
import {latticeBatchLimit} from './dimensional-refinement.mjs';
import {genesisBatchLimit} from './transmutation-refinement.mjs';
import {nexusBatchLimit} from './covenant-refinement.mjs';
test('learned native construction removes the permanent low-aptitude single-position bottleneck',()=>{
 // Pure limit arithmetic: attained rank, low talent and optional evolved
 // inheritance only. No artificial advancement or resolution here.
 const s={actors:{a:{living:{development:{potential:[],constitutions:[]}}}}},a='a',l={groupedAptitude:true};
 for(const limit of [latticeBatchLimit,genesisBatchLimit,nexusBatchLimit]){
  assert.equal(limit(s,a,l,{proofs:['awaken']}),1);
  assert.equal(limit(s,a,l,{proofs:Array(4).fill('proof')}),2);
  assert.ok(limit(s,a,l,{proofs:Array(13).fill('proof')})>=8);
  assert.equal(limit(s,a,{...l,groupedAptitude:false},{proofs:Array(13).fill('proof')}),1);
 }
});
test('earned Self-Aligning Lattice reduces actual construction expenditure and enlarges the eligible batch',()=>{
 let s=make('dimensional','asteria'),a='a';s.actors.a.attribute=100;
 const m=s.dimensional[a],l=s.dimensionalLaws[m.law],id='infinite-lattice-body';
 // Historical founder fixture uses the actual current native structural
 // owner. The gift awakening, evolution and subsequent batch are resolved.
 Object.assign(m,historicalDimensional(s,a,{attainment:3}));gift(s,a,id);
 m.sru=view(s,a,'player').dimensional.resonance.capacity;
 const target=(kind,extra={})=>({location:s.actors.a.location,progress:0,dimensional:{law:m.law,kind,seconds:60,dc:1,...extra}});
 s.targets['lattice-awakening']=target('awaken-dimensional-trait',{subject:id});
 s=step(s,'cultivate-dimensional','lattice-awakening');
 const current=s.dimensional[a];current.sru=view(s,a,'player').dimensional.resonance.capacity;current.strain=0;
 const eligible=Object.keys(l.positions).filter(k=>l.positions[k].group==='pathway'&&!current.open.includes(k)&&l.positions[k].requires.every(x=>current.open.includes(x))).slice(0,6);
 assert.equal(eligible.length,6);
 const base=target('open-lattice-batch',{positions:eligible.slice(0,4)}),plain=prepareDimensional(s,{actorId:a},base);
 assert.equal(plain.reason,undefined);
 const beforeLimit=latticeBatchLimit(s,a,l,current);
 // No local authored evolution target. The personal next stage must be
 // discovered from the expressed constitution and actual proof.
 const study=target('study',{subject:'fabric',effort:1}),beforeStudy=prepareDimensional(s,{actorId:a},study);
 assert.equal(beforeStudy.reason,undefined);
 const evolution=nativeProgressionOptions(s,a,'player').find(o=>o.kind==='evolve-dimensional-trait'&&o.subject===id&&o.source==='contextual');
 assert.ok(evolution);assert.equal(evolution.stage,1);
 const invalid=structuredClone(s);invalid.dimensional.a.sru=0;
 assert.ok(!nativeProgressionOptions(invalid,a,'player').some(o=>o.kind==='evolve-dimensional-trait'&&o.subject===id));
 const priorProofs=[...current.proofs],priorOpen=[...current.open],priorReserve=current.sru;
 s=step(s,'cultivate-dimensional',evolution.targetId);
 assert.deepEqual(s.dimensional.a.proofs,priorProofs);assert.deepEqual(s.dimensional.a.open,priorOpen);assert.ok(s.dimensional.a.sru<priorReserve);
 assert.equal(s.dimensional.a.architecture[id].length,1);
 assert.ok(!nativeProgressionOptions(s,a,'player').some(o=>o.kind==='evolve-dimensional-trait'&&o.subject===id));
 const evolved=s.dimensional[a];evolved.sru=view(s,a,'player').dimensional.resonance.capacity;evolved.strain=0;
 const improved=prepareDimensional(s,{actorId:a},base);assert.equal(improved.reason,undefined);
 const afterStudy=prepareDimensional(s,{actorId:a},study);assert.equal(afterStudy.reason,undefined);
 // Same eligible study, same expenditure, faster due to the earned stage.
 assert.ok(afterStudy.gain>beforeStudy.gain);assert.equal(afterStudy.sru,beforeStudy.sru);
 assert.ok(improved.sru<plain.sru);assert.ok(improved.strain<=plain.strain);
 assert.ok(latticeBatchLimit(s,a,l,evolved)>=Math.max(6,beforeLimit));
 const option=nativeProgressionOptions(s,a,'player').find(o=>o.kind==='open-lattice-batch'&&o.positions.length>=6);
 assert.ok(option);const t=target('open-lattice-batch',{positions:option.positions});const p=prepareDimensional(s,{actorId:a},t);assert.equal(p.reason,undefined);
 const reserve=evolved.sru,oldOpen=[...evolved.open],proofs=[...evolved.proofs];
 s=step(s,'cultivate-dimensional',option.targetId);
 assert.equal(s.dimensional[a].sru,reserve-p.sru);assert.deepEqual(s.dimensional[a].open,[...oldOpen,...option.positions]);assert.deepEqual(s.dimensional[a].proofs,proofs);validate(s);
});

test('Origin Genesis Body generates more actual charge from the same paid metabolic conversion',ctx=>{
 let s=make('transmutation','elaris');s=step(s,'attempt','genesis-perceive');s=step(s,'buy','buy-genesis-nutrient-fruit');s=step(s,'cultivate-transmutation','genesis-nourish');
 const exceptional=structuredClone(s);gift(exceptional,'a','origin-genesis-body');
 const q={actorId:'a'},target=s.targets['genesis-charge'],plain=prepareTransmutation(s,q,target),advanced=prepareTransmutation(exceptional,q,target);
 assert.equal(plain.reason,undefined);assert.equal(advanced.reason,undefined);
 assert.ok(advanced.chargeGain>=plain.chargeGain*3);
 assert.equal(advanced.metabolic,plain.metabolic);assert.equal(advanced.strain,plain.strain);assert.deepEqual(advanced.action,plain.action);
 for(const [label,state,plan] of [['ordinary',s,plain],['inherited',exceptional,advanced]]){
  const before=state.transmutation.a,req={requestId:'paid-origin-charge-'+label,campaignId:state.campaignId,expectedRevision:state.revision,rulesVersion:state.rulesVersion,actorId:'a',intent:'cultivate-transmutation',targetId:'genesis-charge'};
  const out=resolve(state,req,'player');assert.equal(out.result.status,'committed',JSON.stringify(out.result));assert.equal(out.result.success,true);
  const after=out.state.transmutation.a;
  assert.equal(after.gcu-before.gcu,plan.chargeGain);assert.equal(before.metabolic-after.metabolic,plan.metabolic);assert.equal(after.strain-before.strain,plan.strain);
  assert.equal(state.actors.a.mana-out.state.actors.a.mana,plan.action.cost);
  assert.equal(out.state.time-state.time,plan.action.seconds);
  assert.deepEqual(after.proofs,before.proofs);assert.deepEqual(after.open,before.open);
  assert.deepEqual(out.state.goods.stocks,state.goods.stocks);assert.deepEqual(resolve(out.state,req,'player').result,out.result);validate(out.state);
 }
 ctx.diagnostic(JSON.stringify({discipline:'Genesis',gift:'origin-genesis-body',ordinaryCharge:plain.chargeGain,inheritedCharge:advanced.chargeGain,metabolic:plain.metabolic,mana:plain.action.cost,seconds:plain.action.seconds}));
});

test('Origin Resonance Vessel replenishes actual spatial resonance faster without opening a lattice',()=>{
 const s=step(make('dimensional','asteria'),'cultivate-dimensional','spatial-awaken'),a='a',q={actorId:a},m=s.dimensional[a];
 const x=structuredClone(s);gift(x,a,'origin-resonance-vessel');
 s.dimensional[a].sru=x.dimensional[a].sru=0;
 const entry=Object.entries(s.targets).find(([,t])=>t.location===s.actors[a].location&&t.dimensional?.kind==='recover'&&t.dimensional.law===m.law);
 assert.ok(entry);const [id,t]=entry;
 const plain=prepareDimensional(s,q,t),gifted=prepareDimensional(x,q,t);
 assert.equal(plain.reason,undefined);assert.equal(gifted.reason,undefined);
 assert.ok(gifted.gain>=plain.gain*2);assert.deepEqual(gifted.action,plain.action);
 const before=structuredClone(x.dimensional[a]),after=step(x,'cultivate-dimensional',id);
 assert.equal(after.dimensional[a].sru,gifted.gain);assert.deepEqual(after.dimensional[a].proofs,before.proofs);
 assert.deepEqual(after.dimensional[a].open,before.open);assert.equal(after.time-x.time,gifted.action.seconds);
 validate(after);
});

test('Eternal Harmonic Heart replenishes its own resonance and does not grant another spirit permission',()=>{
 const s=step(make('covenant','elaris'),'cultivate-covenant','root-perceive'),a='a',q={actorId:a},x=structuredClone(s);
 gift(x,a,'eternal-harmonic-heart');
 for(const z of [s,x])z.covenant[a].cru=0;
 const target=s.targets['root-resonate'],plain=prepareCovenant(s,q,target),gifted=prepareCovenant(x,q,target);
 assert.equal(plain.reason,undefined);assert.equal(gifted.reason,undefined);
 assert.ok(gifted.gain>plain.gain);assert.deepEqual(gifted.action,plain.action);
 const after=step(x,'cultivate-covenant','root-resonate');
 assert.equal(after.covenant[a].cru,gifted.gain);
 assert.deepEqual(after.covenant[a].proofs,x.covenant[a].proofs);
 assert.deepEqual(after.covenantPacts,x.covenantPacts);validate(after);
});

test('Astral Heart improves actual paid circulation without free refill or advancement',()=>{
 let s=make('arcane','asteria'),a='a',q={actorId:a};s.actors.a.attribute=100;
 const ignite={location:s.actors.a.location,progress:0,arcane:{law:s.arcane.a.law,kind:'ignite',seconds:30,dc:1}};
 s.targets['heart-ignite']=ignite;s=step(s,'cultivate-arcane','heart-ignite');
 const x=structuredClone(s);gift(x,a,'infinite-astral-mana-heart');
 s.actors.a.mana=x.actors.a.mana=0;
 const target={location:s.actors.a.location,progress:0,arcane:{law:s.arcane.a.law,kind:'circulate',effort:1,seconds:60,dc:1}};
 s.targets['heart-circulation']=target;x.targets['heart-circulation']=target;
 const plain=prepareArcane(s,q,target),advanced=prepareArcane(x,q,target);
 assert.equal(plain.reason,undefined);assert.equal(advanced.reason,undefined);
 assert.ok(advanced.gain>=2*plain.gain);assert.deepEqual(advanced.action,plain.action);
 const before=structuredClone(x.arcane[a]),out=step(x,'cultivate-arcane','heart-circulation');
 assert.equal(out.actors[a].mana,advanced.gain);assert.deepEqual(out.arcane[a],before);assert.equal(out.time-x.time,advanced.action.seconds);validate(out);
});
import {prepareSoul} from './soul.mjs';
import {inheritedSoulRecovery} from './soul-identity.mjs';
test('Sovereign Resonance Heart replenishes actual Soul Units without manufacturing essence or transformation',()=>{
 const s=step(make('soul','elaris'),'cultivate-soul','elaris-soul-awaken'),a='a',x=structuredClone(s);
 gift(x,a,'sovereign-resonance-heart');s.souls.a.su=x.souls.a.su=0;
 const t={...s.targets['elaris-soul-meditate'],soul:{...s.targets['elaris-soul-meditate'].soul,effort:1}};
 s.targets['elaris-soul-meditate']=t;x.targets['elaris-soul-meditate']=t;
 const plain=prepareSoul(s,{actorId:a},t),enhanced=prepareSoul(x,{actorId:a},t);
 assert.equal(plain.reason,undefined);assert.equal(enhanced.reason,undefined);assert.equal(inheritedSoulRecovery(x,a,x.soulLaws[x.souls.a.law],x.souls.a),2);
 assert.equal(enhanced.gain,Math.min(view(x,a,'player').soul.capacity,2*plain.gain));assert.ok(enhanced.gain>plain.gain);assert.deepEqual(enhanced.action,plain.action);
 const out=step(x,'cultivate-soul','elaris-soul-meditate');
 assert.equal(out.souls.a.su,enhanced.gain);assert.equal(out.souls.a.essence,x.souls.a.essence);assert.deepEqual(out.souls.a.proofs,x.souls.a.proofs);validate(out);
});
import {nativePreparationYield} from './native-development.mjs';
test('all nine native preparation forecasts retain paid native gains and never predict proof',()=>{
 for(const [system,kind,field] of [['martial','condition','gain'],['soul','study-refinement','gain'],['arcane','practice-spell','gain'],['runic','practice-pattern','gain'],['dimensional','study','gain'],['transmutation','study','studyGain'],['covenant','study','studyGain'],['mysticism','study-liturgy','gain'],['godhood','refine-firmament','gain']]){
  const p={[field]:30,sustainedRemaining:100,action:{cost:2,seconds:120,dc:8},trainingEnvironment:{kind:'instruction',factor:3}};
  const before=structuredClone(p);
  assert.deepEqual(nativePreparationYield(system,kind,p),{gain:30,remaining:100,environment:{kind:'instruction',factor:3}});
  assert.deepEqual(nativePreparationYield(system,kind,{...p,sustainedRemaining:undefined}),{gain:30,environment:{kind:'instruction',factor:3}});
  assert.equal(nativePreparationYield(system,'advance',p),null);assert.equal(nativePreparationYield(system,kind,{reason:'resource'}),null);
  assert.deepEqual(p,before);
 }
});

import {recoveryCatalogue} from './combat-endurance.mjs';
test('Origin Genesis Body converts a paid finite meal more efficiently without creating food or advancement',()=>{
 let s=step(make('transmutation','elaris'),'attempt','genesis-perceive');
 s=step(s,'buy','buy-genesis-nutrient-fruit');
 const a='a',q={actorId:a},id='genesis-nourish',target=s.targets[id],x=structuredClone(s);
 gift(x,a,'origin-genesis-body');
 s.transmutation[a].metabolic=x.transmutation[a].metabolic=0;
 const plain=prepareTransmutation(s,q,target),enhanced=prepareTransmutation(x,q,target);
 assert.equal(plain.reason,undefined);assert.equal(enhanced.reason,undefined);
 assert.equal(enhanced.metabolicGain,plain.metabolicGain*3);
 assert.deepEqual(enhanced.consume,plain.consume);assert.deepEqual(enhanced.action,plain.action);
 const material=enhanced.consume,stock=x.goods.stocks[a][material.item],proofs=[...x.transmutation[a].proofs],charge=x.transmutation[a].gcu;
 const option=recoveryCatalogue(x,a,(targetId)=>targetId===id?{action:enhanced.action,transmutation:enhanced}:{reason:'not-selected'}).find(o=>o.targetId===id);
 assert.equal(option.possibleGain,enhanced.metabolicGain);assert.deepEqual(option.material,material);
 const out=step(x,'cultivate-transmutation',id);
 assert.equal(out.transmutation[a].metabolic,enhanced.metabolicGain);
 assert.equal(out.goods.stocks[a][material.item]??0,stock-material.amount);
 assert.deepEqual(out.transmutation[a].proofs,proofs);assert.equal(out.transmutation[a].gcu,charge);validate(out);
});

import {currentAptitudeProfile as arcaneAptitudes} from './arcane-identity.mjs';
import {currentAptitudeProfile as runicAptitudes} from './runic-identity.mjs';
test('supreme Arcane and Runic learning remains exceptional at high aptitude without awarding native proof',ctx=>{
 const rows=[];
 for(const [system,subject,trait,focus] of [
  ['arcane','flame','myriad-element-origin','affinity'],
  ['arcane','lance','eyes-first-arcana','comprehension'],
  ['runic','thermal-warm','living-codex-of-creation','glyph-comprehension']
 ]){
  const s=make(system,'asteria'),a='a',actor=s.actors[a],m=s[system][a],l=s[system+'Laws'][m.law];
  const spec=system==='arcane'?arcaneAptitudes:runicAptitudes,groups=actor.living.development.potential;
  // SS is a coherent whole family vector, not a fabricated isolated peak.
  for(const g of groups)if(g.disciplines.includes(spec.discipline)||spec.families.includes(g.group))g.profile='SS';
  if(system==='arcane'){
   const p=prepareArcane(s,{actorId:a},s.targets['asteria-arcane-ignite']);
   assert.equal(p.reason,undefined);applyArcane(s,{actorId:a},p,true);
  }
  actor.attribute=100;actor.mana=20;
  const key='inherited-native-study',kind=system==='arcane'?'study-principle':'study-glyph',t={location:actor.location,progress:0,[system]:{law:m.law,kind,subject,effort:1,seconds:120,dc:1}};
  s.targets[key]=t;
  const enhanced=structuredClone(s);gift(enhanced,a,trait);
  const prepare=system==='arcane'?prepareArcane:prepareRunic;
  const plain=prepare(s,{actorId:a},t),gifted=prepare(enhanced,{actorId:a},t);
  assert.equal(plain.reason,undefined,JSON.stringify(plain));assert.equal(gifted.reason,undefined,JSON.stringify(gifted));
  assert.ok(plain.gain>0);assert.equal(gifted.gain,Math.min(plain.sustainedRemaining,gifted.gain));assert.ok(gifted.gain>=Math.min(plain.sustainedRemaining,plain.gain*2));
  assert.deepEqual(gifted.action,plain.action);
  validate(s);validate(enhanced);
  const request={requestId:key,campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,actorId:a,intent:'cultivate-'+system,targetId:key};
  const out=resolve(enhanced,request,'player');
  assert.equal(out.result.status,'committed',JSON.stringify(out.result));assert.equal(out.result.success,true);
  assert.equal(out.state[system][a].study[subject],gifted.gain);
  assert.equal(out.state.time-enhanced.time,gifted.action.seconds);
  assert.equal(enhanced.actors[a].mana-out.state.actors[a].mana,gifted.action.cost);
  const after=out.state[system][a];
  if(system==='arcane'){assert.equal(after.circle,m.circle);assert.deepEqual(after.spells,m.spells);}
  else{assert.equal(after.order,m.order);assert.deepEqual(after.patterns,m.patterns);assert.deepEqual(out.state.runicArtifacts,enhanced.runicArtifacts);}
  assert.deepEqual(resolve(out.state,request,'player').result,out.result);validate(out.state);
  rows.push({system,subject,trait,ordinary:plain.gain,inherited:gifted.gain,seconds:gifted.action.seconds,mana:gifted.action.cost});
 }
 ctx.diagnostic(JSON.stringify(rows));
});

test('congenital comprehension is a discoverable paid personal action before expression or evolution',ctx=>{
 const measurements=[];
 for(const [system,trait,kind,parts] of [
  ['arcane','eyes-first-arcana','read-formula',['flame','lance','focus']],
  ['arcane','myriad-element-origin','study-constellation',['flame','light','lance']],
  ['runic','living-codex-of-creation','study-codex',['thermal-warm','light-illuminate']]
 ]){
  let s=make(system,'asteria'),a='a',m=s[system][a],l=s[system+'Laws'][m.law];
  if(system==='arcane'){
   const ignite=prepareArcane(s,{actorId:a},s.targets['asteria-arcane-ignite']);assert.equal(ignite.reason,undefined);applyArcane(s,{actorId:a},ignite,true);
  }
  const subject='congenital-known-manual',unread='congenital-unread-manual',fact='fact-congenital-known',unknown='fact-congenital-unread';
  const inputs={entities:{[subject]:{kind:'manual',name:'Disclosed native grammar',summary:'A personally disclosed grammar manual.',links:[]},[unread]:{kind:'manual',name:'Undisclosed native grammar',summary:'An unread manual.',links:[]}},facts:{[fact]:{entityId:subject,text:'Known native grammar',kind:'fact',discovery:'narrative'},[unknown]:{entityId:unread,text:'Undisclosed native grammar',kind:'fact',discovery:'narrative'}}};
  const definition=system==='arcane'?{law:m.law,name:'Disclosed formula',components:parts,seconds:10}:{law:m.law,name:'Disclosed diagram',glyphs:parts,material:'continental-inscription-plate'};
  inputs[system==='arcane'?'arcaneSpells':'runicPatterns']={[subject]:{...definition,manual:fact},[unread]:{...definition,manual:unknown}};
  const r=resolve(s,{requestId:'register-congenital-manual',campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,intent:'gm-register',inputs},'gm');
  assert.equal(r.result.status,'committed',JSON.stringify(r.result));s=r.state;
  s.actors[a].knowledge.push(fact);s.actors[a].attribute=100;s.actors[a].mana=20;
  const selected=state=>nativeProgressionOptions(state,a,'player').find(o=>o.kind===kind&&o.subject===subject);
  assert.equal(selected(s),undefined);
  gift(s,a,trait);validate(s);
  const option=selected(s);assert.ok(option,JSON.stringify({system,trait}));
  assert.equal(option.source,'contextual');
  assert.ok(!nativeProgressionOptions(s,a,'player').some(o=>o.kind===kind&&o.subject===unread));
  const before=s[system][a],out=resolve(s,{requestId:'paid-congenital-comprehension',campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,actorId:a,intent:'cultivate-'+system,targetId:option.targetId},'player');
  assert.equal(out.result.status,'committed',JSON.stringify(out.result));assert.equal(out.result.success,true,JSON.stringify(out.result));
  const after=out.state[system][a],grammar=system==='arcane'?l.principles:l.glyphs,learned=parts.filter(k=>system==='runic'||(kind==='read-formula'?grammar[k].kind!=='essence':grammar[k].kind==='essence'));
  for(const k of learned)assert.equal(after.study[k],grammar[k].study);
  if(system==='arcane'){assert.equal(after.circle,before.circle);assert.deepEqual(after.spells,before.spells);}
  else{assert.equal(after.order,before.order);assert.deepEqual(after.patterns,before.patterns);assert.deepEqual(out.state.runicArtifacts,s.runicArtifacts);}
  assert.equal(out.state.actors[a].living.development.constitutions.find(c=>c.id===trait).expression,'dormant');
  assert.equal(out.state.time-s.time,option.seconds);assert.equal(s.actors[a].mana-out.state.actors[a].mana,system==='arcane'?5:3);
  assert.deepEqual(out.state.actors[a].knowledge,s.actors[a].knowledge);validate(out.state);
  assert.equal(selected(out.state),undefined);
  measurements.push({system,kind,completed:learned,elapsed:option.seconds});
 }
 ctx.diagnostic(JSON.stringify(measurements));
});

import {createHash} from 'node:crypto';
import {ordinaryHuman} from './living-actor.mjs';
import {contextualRoutineTarget} from './engine.mjs';
import {arcaneCirclePrinciple} from './arcane.mjs';
import {runicOrderStudy} from './runic-refinement.mjs';
test('advanced Arcane and Runic practitioners can fund their actual next native grammar away from an academy',ctx=>{
 let s=make('arcane','asteria');
 const al=s.arcaneLaws['foundation-arcane'],rl=s.runicLaws['foundation-runic'],arcSubject=arcaneCirclePrinciple(al,16),runicSubject=runicOrderStudy(rl,11);
 const targets=Object.values(s.targets),location=targets.find(t=>t.healthCare?.manaRecovery&&!t.secret&&!t.opportunity&&!targets.some(x=>x.location===t.location&&(x.arcane?.subject===arcSubject||x.runic?.subject===runicSubject)))?.location;
 assert.ok(location&&arcSubject&&runicSubject);
 const arc='remote-senior-mage',rune='remote-senior-runist',repertoire=['academy-flame-lance','academy-focused-lance','academy-extended-lance','academy-shaped-lance','academy-stable-lance',...Array.from({length:10},(_,i)=>'academy-circuit-'+(i+6))];
 const inputs={actors:{},entities:{},facts:{},lifecycles:{},arcaneEnroll:{},runicEnroll:{},historicalAttainment:{}};
 for(const [key,id] of [['arcane',arc],['runic',rune]]){
  const fact='fact-'+id,person='person-'+id;
  inputs.actors[id]={controller:'world',location,mana:100,attribute:100,proficiency:0,knowledge:[fact,...(key==='arcane'?repertoire.map(k=>s.arcaneSpells[k].manual).filter(Boolean):[])],living:ordinaryHuman(id),agency:{personality:{ambition:100,diligence:90,caution:30,compassion:30,sociability:30},relationships:{},goals:[],memory:[],consents:[],shareable:[],carePolicy:'open'}};
  inputs.entities[person]={kind:'person',name:id,summary:'An independently attained travelling practitioner.',links:[{kind:'actor',id}]};
  inputs.facts[fact]={entityId:person,text:'Previously established native study and qualitative proof.',kind:'fact',discovery:'narrative'};
  inputs.lifecycles[id]={ageSeconds:80*31536000};
  const law='foundation-'+key;
  inputs[key+'Enroll'][id]=key==='arcane'?{law,talent:{group:key,disciplines:[key],profile:'A'},focus:'comprehension'}:{law,talent:'A',focus:'glyph-comprehension'};
  inputs.historicalAttainment[id]={fact,native:{[key]:key==='arcane'?{circle:15,learnedSpells:repertoire,milestones:Object.fromEntries([6,8,9,10,11,13,14,15].map(i=>[i,'academy-circuit-'+i]))}:{order:10,learnedPatterns:[]}}};
 }
 const r=resolve(s,{requestId:'register-advanced-remote-students',campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,intent:'gm-register',inputs},'gm');
 assert.equal(r.result.status,'committed',JSON.stringify(r.result));s=r.state;validate(s);
 const rows=[];
 for(const [key,id,subject,kind,prepare,law,rank] of [['arcane',arc,arcSubject,'study-principle',prepareArcane,al,'circle'],['runic',rune,runicSubject,'study-glyph',prepareRunic,rl,'order']]){
  const actor=s.actors[id],m=s[key][id],before=m.study[subject]??0;
  assert.equal(before,0);
  const t={location,progress:0,[key]:{law:m.law,kind,subject,effort:4,seconds:120,dc:8}};
  const targetId='native-training-'+createHash('sha256').update(JSON.stringify([key,t])).digest('hex').slice(0,32);
  const q={requestId:'remote-advanced-study-'+key,campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,actorId:id,intent:'cultivate-'+key,targetId};
  assert.deepEqual(contextualRoutineTarget(s,q),t);
  const plan=prepare(s,{actorId:id},t);assert.equal(plan.reason,undefined);assert.ok(plan.gain>0);
  assert.equal(resolve(s,q,'player').result.reason,'unauthorized');
  const out=resolve(s,q,'gm');assert.equal(out.result.status,'committed',JSON.stringify(out.result));assert.equal(out.result.success,true,JSON.stringify(out.result));
  assert.equal(out.state[key][id].study[subject]-before,plan.gain);
  assert.equal(out.state[key][id][rank],m[rank]);
  assert.equal(actor.mana-out.state.actors[id].mana,plan.action.cost);
  assert.equal(out.state.time-s.time,120);assert.ok(out.state.actors[id].agency);
  assert.deepEqual(out.state[key][id][key==='arcane'?'spells':'patterns'],m[key==='arcane'?'spells':'patterns']);
  assert.deepEqual(out.state.runicArtifacts,s.runicArtifacts);
  assert.deepEqual(resolve(out.state,q,'gm').result,out.result);validate(out.state);
  const required=(key==='arcane'?law.principles:law.glyphs)[subject].study;
  rows.push({system:key,attainment:m[rank],subject,gain:plan.gain,required,seconds:120,mana:plan.action.cost,successfulStudyHours:Math.ceil(required/plan.gain)/30});
  s=out.state;
 }
 ctx.diagnostic(JSON.stringify(rows));
});

test('restricted regional instruction does not prevent paid personal study by unaffiliated native practitioners',ctx=>{
 const rows=[];
 for(const [key,region,awakening,intent,subject,reserve,prepare] of [
  ['dimensional','asteria','spatial-awaken','cultivate-dimensional','orientation','sru',prepareDimensional],
  ['transmutation','elaris','genesis-perceive','attempt','vital','gcu',prepareTransmutation],
  ['covenant','elaris','root-perceive','cultivate-covenant','communication','cru',prepareCovenant]
 ]){
  let s=step(make(key,region),intent,awakening),a='a',actor=s.actors[a],m=s[key][a];
  const academy=region+'-academy',prefix=region+'-curriculum-'+key+'-'+subject;
  const restricted=s.targets[prefix];assert.ok(restricted,prefix);
  actor.location=academy;actor.attribute=100;actor.mana=100;
  const v=view(s,a,'player');
  m[reserve]=key==='transmutation'?v.transmutation.charge.capacity:v[key].resonance.capacity;
  assert.ok(!s.organisations[academy].members[a]);
  const before=structuredClone(m),options=nativeProgressionOptions(s,a,'player');
  assert.ok(!options.some(x=>x.targetId===prefix||x.targetId.startsWith(prefix+'-')));
  const option=options.find(o=>o.kind==='study'&&o.subject===subject&&o.source==='contextual');assert.ok(option,key);
  const q={requestId:'personal-study-'+key,campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,actorId:a,intent:'cultivate-'+key,targetId:option.targetId};
  const target=contextualRoutineTarget(s,q),plan=prepare(s,q,target);assert.equal(plan.reason,undefined);
  assert.equal(target.affiliation,undefined);assert.equal(target.sponsorshipAccess,undefined);
  assert.equal(plan.action.seconds,120);assert.equal(plan[reserve],1);
  const out=resolve(s,q,'player');assert.equal(out.result.status,'committed',JSON.stringify(out.result));assert.equal(out.result.success,true);
  const after=out.state[key][a];
  assert.equal(after.study[subject],plan.studyGain??plan.gain);assert.equal(after[reserve],before[reserve]-1);
  assert.deepEqual(after.open,before.open);assert.deepEqual(after.proofs,before.proofs);
  assert.equal(out.state.time-s.time,120);assert.deepEqual(out.state.organisations[academy],s.organisations[academy]);assert.deepEqual(out.state.covenantPacts,s.covenantPacts);validate(out.state);
  rows.push({system:key,gain:after.study[subject],seconds:120,personalReserveSpent:1});
 }
 ctx.diagnostic(JSON.stringify(rows));
});

import {prepareMartial} from './martial.mjs';
import {historicalMC01,meridians,meridianPracticeCap} from './martial-mc01.mjs';
test('Martial foundation and opened-meridian refinement remain paid personal preparations outside a training hall',ctx=>{
 let s=make('martial','dravaryn'),a='a',location='dravaryn-academy',m=s.martial[a],l=s.martialLaws[m.law];
 s.actors[a].location=location;s.actors[a].attribute=100;s.actors[a].mana=100;
 assert.ok(s.targets['dravaryn-curriculum-martial-flesh']);assert.ok(!s.organisations[location].members[a]);
 const run=(kind,subject)=>{
  const option=nativeProgressionOptions(s,a,'player').find(o=>o.kind===kind&&o.subject===subject&&o.source==='contextual');
  assert.ok(option,JSON.stringify({kind,subject}));
  const q={requestId:'remote-martial-'+s.revision,campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,actorId:a,intent:'cultivate-martial',targetId:option.targetId};
  const t=contextualRoutineTarget(s,q),plan=prepareMartial(s,q,t);
  assert.equal(plan.reason,undefined);assert.equal(t.affiliation,undefined);
  const out=resolve(s,q,'player');assert.equal(out.result.status,'committed',JSON.stringify(out.result));assert.equal(out.result.success,true);
  assert.equal(out.state.time-s.time,plan.action.seconds);
  assert.equal(s.actors[a].mana-out.state.actors[a].mana,plan.action.cost);
  assert.deepEqual(resolve(out.state,q,'player').result,out.result);
  s=out.state;validate(s);return plan;
 };
 const initial=m.training.flesh,condition=run('condition','flesh');
 assert.equal(s.martial[a].training.flesh,initial+condition.gain);assert.equal(s.martial[a].proofs.length,0);assert.equal(condition.action.seconds,120);
 // Start an independently established Martial history, retaining the
 // actual next refinement depth rather than granting it as a proof.
 Object.assign(s.martial[a],historicalMC01(s,a,{realm:9,vital:100}));
 validate(s);m=s.martial[a];
 const subject=meridians.find(k=>m.open.includes(k)&&(m.depth.refined[k]??0)<meridianPracticeCap(l,m,k));
 assert.ok(subject);
 const before=structuredClone(m),plan=run('refine-pathway',subject);
 assert.equal(s.martial[a].depth.refined[subject],(before.depth.refined[subject]??0)+plan.gain);
 assert.equal(s.martial[a].vital,before.vital-plan.p.vitalCost);assert.deepEqual(s.martial[a].open,before.open);assert.deepEqual(s.martial[a].mc01,before.mc01);
 assert.equal(plan.action.seconds,120);assert.equal(plan.p.vitalCost,3);
 ctx.diagnostic(JSON.stringify({conditioning:condition.gain,refinement:plan.gain,subject,required:meridianPracticeCap(l,m,subject)}));
});
