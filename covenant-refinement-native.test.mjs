import {tryRain,rain} from './personal-manifestation-test-fixture.mjs';
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {growEmbodiedHealth,growEndurance} from './physical-health.mjs';
import {candidateCovenantLaw,covenantGrades,nexusCounts,registerCovenant,validateCovenant,validateCovenantTarget,prepareCovenant,applyCovenant,covenantView} from './covenant.mjs';
const a='a',b='spirit';
function setup(profile='F',refined=true,duration=240,current=false,clustered=false){
 const actor=(knowledge)=>({location:'grove',mana:100000,knowledge,living:{health:{hp:100,maxHp:100,injuries:[]}}});
 const s={...(current?{embodiedAscension:true}:{}),time:0,rng:1234,actors:{a:actor(['fact-pact','fact-pact2']),spirit:actor(['fact-spirit','fact-song','fact-private','fact-pact','fact-pact2'])},targets:{},world:{entities:{spirit:{kind:'spirit',links:[{kind:'actor',id:b}]},pact:{kind:'covenant'},pact2:{kind:'covenant'}},facts:{'fact-spirit':{entityId:'spirit',kind:'fact'},'fact-song':{entityId:'spirit',kind:'fact'},'fact-private':{entityId:'spirit',kind:'fact'},'fact-pact':{entityId:'pact',kind:'fact'},'fact-pact2':{entityId:'pact2',kind:'fact'}}}};
 s.actors.spirit.agency={shareable:['fact-song','fact-spirit']};
 const pact={law:'cv',initiator:a,spirit:b,fact:'fact-pact',duration,terms:{initiator:3,spirit:4}};
 registerCovenant(s,{covenantLaws:{cv:refined?(clustered?withCovenantProgressionDifficulty: l=>l)(withCovenantRefinement(withCovenantIdentity(withApexCovenant(withAdvancedCovenant(withIntermediateCovenant(candidateCovenantLaw()))))),'high'):candidateCovenantLaw()},covenantEnroll:{a:{law:'cv',talent:{group:'cv',disciplines:['covenant'],profile},...(refined?{focus:'architecture'}:{})},spirit:{law:'cv',talent:{group:'spiritual',disciplines:['covenant'],profile:'F'},...(refined?{focus:'communication'}:{})}},spirits:{spirit:{fact:'fact-spirit',axis:1,nature:'wind'}},covenantPacts:{pact,pact2:{...pact,fact:'fact-pact2'}}});validateCovenant(s);return s;
}
const t=(kind,extra={})=>({location:'grove',progress:0,covenant:{law:'cv',kind,seconds:8,dc:1,...extra}});
const p=(kind,subject='pact')=>t(kind,{subject});
const use={location:'grove',progress:0,context:{actorId:a,seconds:4,cost:2,dc:1,uses:1,requiresKnowledge:[],successFacts:[]},covenantUse:{law:'cv',pact:'pact'}};
const m=(s,x=a)=>s.covenant[x],v=(s,x=a)=>covenantView(s,x).covenant,plan=(s,x,who=a)=>prepareCovenant(s,{actorId:who},x);
function act(s,x,who=a,success=true){validateCovenantTarget(s,x);const q={actorId:who,targetId:Object.keys(s.targets).find(k=>s.targets[k]===x)},p=prepareCovenant(s,q,x);assert.equal(p.reason,undefined,JSON.stringify({target:x,who,p}));assert.ok(s.actors[who].mana>=p.action.cost);s.actors[who].mana-=p.action.cost;s.time+=p.action.seconds;const before=s.embodiedAscension?structuredClone(s):null;const r=applyCovenant(s,q,p,success);if(before){growEmbodiedHealth(before,s,who);growEndurance(before,s,who);}validateCovenant(s);return r;}
function refill(s,who=a){while(m(s,who).strain)act(s,t('regulate',{amount:Math.min(4,Math.ceil(m(s,who).strain/3))}),who);while(m(s,who).cru<v(s,who).resonance.capacity)act(s,t('resonate',{amount:4}),who);while(m(s,who).strain)act(s,t('regulate',{amount:Math.min(4,Math.ceil(m(s,who).strain/3))}),who);}
function open(s,k){if(s.covenantLaws.cv.groupedAptitude&&m(s).open.includes(k))return;refill(s);act(s,t('open-position',{subject:k}));}
function learn(s,k){const required=s.covenantLaws.cv.studyRequirements?.[k];if(!required){refill(s);act(s,t('study',{subject:k,effort:6}));return;}while((m(s).study[k]??0)<required){refill(s);act(s,t('study',{subject:k,effort:6}));}}
function perception(s){act(s,p('perceive-spirit',b));act(s,p('perceive-spirit',b),b);return s;}
function communionReady(s){perception(s);for(let j=1;j<=8;j++)open(s,'facet-'+j);learn(s,'communication');refill(s);return s;}
function commune(s){act(s,t('offer-communion',{subject:a,fact:'fact-song'}),b);act(s,p('receive-communion',b));return s;}
function attuneReady(s){commune(communionReady(s));for(let j=1;j<=8;j++)open(s,'axis-'+j);for(const j of (s.covenantLaws.cv.groupedAptitude?Array.from({length:13},(_,i)=>i+1):[1,2,3,4,5,6,7,8,13]))open(s,'channel-'+j);learn(s,'resonance');refill(s);return s;}
function bindingReady(s){attuneReady(s);act(s,p('attune-spirit',b));for(const j of (s.covenantLaws.cv.groupedAptitude?Array.from({length:13},(_,i)=>i+1):[1,2,3,4,5,6,7,8,13]))open(s,'node-'+j);open(s,'chamber-1');learn(s,'reciprocity');refill(s);refill(s,b);return s;}
function accepted(s){act(s,p('offer-pact'));act(s,p('accept-pact'),b);return s;}
function seal(s){accepted(s);act(s,p('seal-pact'));return s;}
function harmonyReady(s){seal(bindingReady(s));act(s,p('withdraw-pact'));if(s.covenantLaws.cv.groupedAptitude){for(let j=1;j<=24;j++)open(s,'channel-'+j);for(let j=1;j<=24;j++)open(s,'node-'+j);}for(let j=1;j<=(s.covenantLaws.cv.groupedAptitude?24:8);j++)open(s,'link-'+j);learn(s,'harmony');refill(s);refill(s,b);return s;}
// Prepare harmony anatomy while first pact is withdrawn; second independent pact proves shared practice.
function completed(s){harmonyReady(s);act(s,p('offer-pact','pact2'));act(s,p('accept-pact','pact2'),b);act(s,p('seal-pact','pact2'));act(s,p('contribute-resonance','pact2'),b);act(s,p('contribute-resonance','pact2'));return s;}
const use2={...use,covenantUse:{law:'cv',pact:'pact2'}};

import {withCovenantRefinement} from './covenant-refinement.mjs';
import {withCovenantIdentity} from './covenant-identity.mjs';
import {withIntermediateCovenant} from './covenant-middle.mjs';
import {withAdvancedCovenant} from './covenant-advanced.mjs';
import {withApexCovenant} from './covenant-apex.mjs';
test('native I–V trajectory preserves separate independent consent and actual reciprocity',()=>{
 const old=completed(setup('F',false)),low=completed(setup()),high=completed(setup('SS'));
 for(const s of [old,low,high]){act(s,use2);assert.equal(v(s).grade.number,5);assert.equal(s.covenantPacts.pact2.state.channeled,true);assert.deepEqual(s.covenantPacts.pact2.state.paid,{initiator:3,spirit:4});assert.equal(v(s).nexus.total,538);assert.equal(v(s,b).grade.number,1);}
 assert.deepEqual(m(high).proofs,m(old).proofs);assert.deepEqual(m(high).open,m(old).open);assert.equal(v(old).resonance.capacity,40);assert.equal(v(low).resonance.capacity,80);assert.equal(v(high).resonance.capacity,200);assert.ok(m(high).cru<v(high).resonance.capacity);validateCovenant(JSON.parse(JSON.stringify(high)));
});
test('high talent batch spends real CRU and strain on failure and opens only on success',()=>{
 const s=harmonyReady(setup('SS'));refill(s);const x=t('open-nexus-batch',{positions:['node-9','node-10'],seconds:4});
 // Prerequisites must be opened separately, including the necessary channels.
 assert.equal(plan(s,x).reason,'covenant-capability');open(s,'channel-9');open(s,'channel-10');refill(s);
 const before=m(s).cru;act(s,x,a,false);assert.equal(m(s).cru,before-4);assert.equal(m(s).open.includes('node-9'),false);refill(s);act(s,x);assert.ok(x.covenant.positions.every(k=>m(s).open.includes(k)));assert.equal(v(s).grade.number,4);assert.equal(plan(s,x).reason,'covenant-capability');
});
test('large reserves cannot bypass spirit consent or alter the native promised amount',()=>{
 const s=bindingReady(setup('SS'));assert.equal(plan(s,p('seal-pact')).reason,'covenant-capability');act(s,p('offer-pact'));assert.equal(plan(s,p('accept-pact')).reason,'covenant-capability');assert.equal(plan(s,p('seal-pact')).reason,'covenant-capability');act(s,p('accept-pact'),b);act(s,p('seal-pact'));act(s,t('open-position',{subject:'facet-1'}),b);act(s,t('open-position',{subject:'facet-2'}),b);const before=m(s).cru;const spiritBefore=m(s,b).cru;const z=act(s,p('contribute-resonance'),a,false);assert.equal(z.cruDelta,-4);assert.equal(m(s,b).cru,spiritBefore);assert.equal(s.covenantPacts.pact.state.paid.initiator,0);assert.equal(m(s).cru,before-4);act(s,p('contribute-resonance'));assert.equal(m(s,b).cru,spiritBefore+3);assert.equal(s.covenantPacts.pact.state.paid.initiator,3);
});

test('native VII cooperative proof retains price; repetition still requires separately paid one-use consent',()=>{
 const s=setup('SS',true,3600);harmonyReady(s);
 function openOnce(k){if(!m(s).open.includes(k))open(s,k);}
 for(let j=1;j<=36;j++){openOnce('channel-'+j);openOnce('node-'+j);openOnce('link-'+j);}for(let j=9;j<=12;j++)openOnce('facet-'+j);
 refill(s);refill(s,b);act(s,p('offer-pact','pact2'));act(s,p('accept-pact','pact2'),b);act(s,p('seal-pact','pact2'));act(s,p('contribute-resonance','pact2'),b);act(s,p('contribute-resonance','pact2'));act(s,use2);for(let j=2;j<=5;j++)openOnce('chamber-'+j);learn(s,'specificity');refill(s);refill(s,b);
 act(s,p('propose-amendment','pact2'));act(s,p('accept-amendment','pact2'),b);act(s,p('seal-amendment','pact2'));learn(s,'coordination');refill(s);refill(s,b);
 const first={...use2,covenantUse:{...use2.covenantUse,mode:'cooperative'}},retry={...first,context:{...first.context}};s.targets={first,retry};
 const auth=key=>t('authorize-technique',{subject:'pact2',target:key}),get=key=>prepareCovenant(s,{actorId:a,targetId:key},s.targets[key]),c=s.covenantPacts.pact2.state;
 assert.equal(get('first').reason,'covenant-capability');const before=m(s,b).cru;act(s,auth('first'),b);assert.equal(m(s,b).cru,before-6);assert.equal(get('first').cru,10);act(s,first);assert.equal(v(s).grade.number,7);assert.equal(c.permission,undefined);assert.equal(get('retry').reason,'covenant-capability');
 refill(s);refill(s,b);act(s,auth('retry'),b);assert.equal(get('retry').cru,8);const prior=m(s).cru;act(s,retry,a,false);assert.equal(m(s).cru,prior-8);assert.equal(c.permission,undefined);assert.equal(get('retry').reason,'covenant-capability');
});

test('embodied early Covenant grades retain independent consent and paid resonance through actual proof',async ctx=>{
 const {embodiedCapability}=await import('./native-durability.mjs');
 const curve=[];
 for(let n=1;n<=5;n++){
  const s=setup('F',true,240,true),h=s.actors.a.living.health;assert.equal(embodiedCapability(s,a).force,1);
  if(n===1)perception(s);if(n===2)commune(communionReady(s));if(n===3){attuneReady(s);act(s,p('attune-spirit',b));}
  if(n===4)seal(bindingReady(s));if(n===5){completed(s);act(s,use2);assert.deepEqual(s.covenantPacts.pact2.state.paid,{initiator:3,spirit:4});assert.equal(s.covenantPacts.pact2.state.channeled,true);}
  validateCovenant(s);
  const body=embodiedCapability(s,a);assert.equal(v(s).grade.number,n);assert.equal(v(s,b).grade.number,1);
  const depleted=structuredClone(s);m(depleted).cru=0;assert.deepEqual(embodiedCapability(depleted,a),body);
  curve.push({grade:n,force:body.force,hp:h.maxHp,stamina:h.maxStamina,resonance:v(s).resonance.capacity});
 }
 assert.deepEqual(curve.map(x=>x.force),[2,4,9,20,44]);for(const key of ['hp','stamina','resonance'])for(let i=1;i<curve.length;i++)assert.ok(curve[i][key]>curve[i-1][key],key+JSON.stringify(curve));
 ctx.diagnostic(JSON.stringify({covenantScaling:curve}));
});

import {withCovenantProgressionDifficulty} from './covenant.mjs';
test('fulfilled local pact is an actual study environment, not free spirit action or permanent advantage',()=>{
 const s=setup('F',true,240,true,true),l=s.covenantLaws.cv;
 // Completed comprehension fixtures isolate the genuinely earned anatomy,
 // independent offers, permissions and contributions from long practice.
 const study=k=>{m(s).study[k]=l.studyRequirements[k];refill(s);validateCovenant(s);};
 perception(s);for(let j=1;j<=8;j++)open(s,'facet-'+j);study('communication');commune(s);
 for(let j=1;j<=8;j++)open(s,'axis-'+j);for(let j=1;j<=13;j++)open(s,'channel-'+j);study('resonance');act(s,p('attune-spirit',b));
 for(let j=1;j<=13;j++)open(s,'node-'+j);open(s,'chamber-1');study('reciprocity');refill(s,b);seal(s);
 const x=t('study',{subject:'harmony',effort:1});const plain=plan(s,x);assert.equal(plain.reason,undefined);assert.equal(plain.trainingEnvironment,undefined);
 act(s,p('contribute-resonance'),b);act(s,p('contribute-resonance'));assert.equal(s.covenantPacts.pact.state.status,'fulfilled');
 const enhanced=plan(s,x);assert.equal(enhanced.studyGain,2*plain.studyGain);assert.equal(enhanced.cru,plain.cru);assert.deepEqual(enhanced.trainingEnvironment,{kind:'fulfilled-pact',factor:2});assert.equal(enhanced.sustainedRemaining,undefined);
 const peer=structuredClone(s.actors[b]),pact=structuredClone(s.covenantPacts.pact.state);act(s,x);assert.equal(m(s).study.harmony,enhanced.studyGain);assert.deepEqual(s.actors[b],peer);assert.deepEqual(s.covenantPacts.pact.state,pact);assert.equal(m(s).proofs.length,4);
 s.actors[b].location='hill';assert.equal(plan(s,x).studyGain,plain.studyGain);s.actors[b].location='grove';
 s.time=pact.until-1;assert.equal(plan(s,x).studyGain,plain.studyGain);
});

test('G01 earned remote Covenant projection drafts an exact separately funded spirit permission',async ctx=>{
 const {currentFixture,resolve,validate,inspectCombatComposition}=await import('./engine.mjs');
 const {ordinaryHuman}=await import('./living-actor.mjs');
 const {runGmBatch,reconcileGmBatch}=await import('./gm-turn.mjs');
 const native=setup('SS',true,3600,true,true);harmonyReady(native);
 const s0=native,openOnce=k=>{if(!m(s0).open.includes(k))open(s0,k);};
 for(let j=1;j<=36;j++){openOnce('channel-'+j);openOnce('node-'+j);openOnce('link-'+j);}for(let j=9;j<=12;j++)openOnce('facet-'+j);
 // An hour-long agreement cannot last through the whole curriculum.
 // Close each expired pact, then let both parties choose and fund the
 // next one. Prove the required cooperation again on that exact pact.
 const terms=structuredClone(s0.covenantPacts.pact2);
 for(const id of ['pact3','pact4','pact5']){
  const fact='fact-'+id;
  s0.world.entities[id]={kind:'covenant'};s0.world.facts[fact]={entityId:id,kind:'fact'};
  for(const who of [a,b])s0.actors[who].knowledge.push(fact);
  registerCovenant(s0,{covenantPacts:{[id]:{...terms,fact}}});
 }
 const source=(pact,mode)=>({...use2,context:{...use2.context,description:'Native proof'},covenantUse:{law:'cv',pact,...(mode?{mode}:{})}});
 const agree=id=>{
  refill(s0);refill(s0,b);
  for(const [kind,who] of [['offer-pact',a],['accept-pact',b],['seal-pact',a],['contribute-resonance',b],['contribute-resonance',a]])act(s0,p(kind,id),who);
  act(s0,source(id));
  if(id==='pact2')return;
  act(s0,p('propose-amendment',id));act(s0,p('accept-amendment',id),b);act(s0,p('seal-amendment',id));
  if(id==='pact3')return;
  const target=id+'-cooperation';s0.targets[target]=source(id,'cooperative');
  act(s0,t('authorize-technique',{subject:id,target}),b);act(s0,s0.targets[target]);
 };
 for(const [id,principle] of [['pact2','specificity'],['pact3','coordination'],['pact4','projection']]){
  agree(id);
  if(id==='pact2')for(let j=2;j<=5;j++)openOnce('chamber-'+j);
  learn(s0,principle);
  assert.ok(s0.time>=s0.covenantPacts[id].state.until);act(s0,p('settle-pact',id));
  assert.equal(s0.covenantPacts[id].state.status,'closed');
 }
 agree('pact5');s0.targets.projection=source('pact5','projection');
 refill(s0);refill(s0,b);s0.actors.spirit.location='hill';
 act(s0,{...t('project-spirit',{subject:'pact5',target:'projection'}),location:'hill'},b);act(s0,s0.targets.projection);refill(s0);
 // Replenish the independent spirit at its own location through its native actions.
 while(m(s0,b).strain)act(s0,{...t('regulate',{amount:Math.min(4,Math.ceil(m(s0,b).strain/3))}),location:'hill'},b);
 while(m(s0,b).cru<v(s0,b).resonance.capacity)act(s0,{...t('resonate',{amount:4}),location:'hill'},b);
 assert.equal(v(s0).grade.number,8);
 let s={...currentFixture('g01-covenant'),...s0,revision:0,history:{},targets:{}};s.world.gm='gm';
 for(const [id,x] of Object.entries(s.actors)){delete x.agency;x.controller=id==='a'?'player':'spirit-controller';x.attribute=100;x.proficiency=0;x.living={...ordinaryHuman(id),...x.living};}
 for(const [id,e] of Object.entries(s.world.entities))s.world.entities[id]={name:id,summary:'Known local participant',links:[],revision:0,...e};
 for(const [id,f] of Object.entries(s.world.facts))s.world.facts[id]={...f,text:id,discovery:'narrative',revision:0};
 s.actors.opponent={controller:'defender',location:'grove',mana:0,attribute:10,proficiency:0,knowledge:[],living:ordinaryHuman('Rival')};s.world.entities.rival={kind:'person',name:'Rival',summary:'Known opponent',links:[{kind:'actor',id:'opponent'}],revision:0};s.world.facts['fact-rival']={entityId:'rival',kind:'fact',text:'Known opponent',discovery:'narrative',revision:0};s.actors.a.knowledge.push('fact-rival');
 s.actors.a.combatCoordinates={location:'grove',x:0,y:0};s.actors.opponent.combatCoordinates={location:'grove',x:1,y:0};validate(s);
 const spec={covenantCombat:{pact:'pact5',mode:'projection',opponent:'opponent',tempo:'quick',investment:1}},preview=inspectCombatComposition(s,'a','player',spec);assert.ok(preview.ready,JSON.stringify(preview));assert.equal(preview.requiresIndependentPermission,true);
 const rq=(n,who,id,intent='attempt',inputs)=>({requestId:'g01-cv-'+n.revision+'-'+who,campaignId:n.campaignId,rulesVersion:n.rulesVersion,expectedRevision:n.revision,actorId:who,targetId:id,intent,...(inputs?{inputs}:{})});
 const host=(n,action)=>{const batch={campaignId:n.campaignId,actorId:action.actorId,expectedRevision:n.revision,steps:[{principal:n.actors[action.actorId].controller,action,options:{worldTurns:0}}]},out=runGmBatch(n,batch);assert.equal(out.result.status,'committed',JSON.stringify(out.result));assert.equal(out.result.steps[0].success,true);assert.deepEqual(reconcileGmBatch(out.state,batch,'gm').steps,out.result.steps);assert.equal(runGmBatch(out.state,batch).state,out.state);validate(out.state);return {state:out.state,r:out.state.history[action.requestId].result};};
 // A projected guardian and an attacking projection need separate
 // decisions. A grant from the hill funds only the design it names.
 const {inspectNativeManifestation}=await import('./engine.mjs');
 const requestGuardian=(subject,mode)=>inspectNativeManifestation(s,a,'player','covenant',{kind:'propose-guardian',subject,expression:{name:'Wind at the pass',appearance:'A veil of silver grass',channel:'kinetic',mode}});
 assert.equal(requestGuardian('pact4','projection').ready,false);
 assert.equal(requestGuardian('pact5','cooperative').ready,false);
 const guardian=requestGuardian('pact5','projection');assert.ok(guardian.ready,JSON.stringify(guardian));
 const sent=host(s,rq(s,a,guardian.targetId,guardian.intent,guardian.inputs)).state;
 assert.equal(sent.targets[guardian.authorizationId].location,'hill');
 assert.equal(sent.targets[guardian.authorizationId].covenant.kind,'project-spirit');
 const grant=host(sent,rq(sent,b,guardian.authorizationId,'cultivate-covenant')).state;
 assert.equal(m(sent,b).cru-m(grant,b).cru,12);
 const {nativeProgressionOptions}=await import('./engine.mjs');
 const guardianOption=n=>nativeProgressionOptions(n,a,'player').find(x=>x.targetId===guardian.applicationId);
 const quote=guardianOption(grant).expenditure.find(x=>x.resource==='CRU').amount;
 assert.ok(quote>24);
 const short=structuredClone(grant);m(short).cru=quote-1;
 assert.equal(guardianOption(short),undefined);
 const denied=resolve(short,rq(short,a,guardian.applicationId),'player');
 assert.equal(denied.result.reason,'covenant-resonance');assert.deepEqual(denied.state,short);
 assert.equal(denied.state.covenantPacts.pact5.state.permission.target,guardian.applicationId);
 const formation=host(grant,rq(grant,a,guardian.applicationId)),formed=formation.state;
 assert.equal(m(grant).cru-m(formed).cru,quote);assert.equal(formation.r.covenant.cruDelta,-quote);
 assert.equal(quote,Math.ceil(formed.covenantPacts.pact5.state.guardian.capacity/8)+6);
 assert.equal(formed.covenantPacts.pact5.state.guardian.source,'hill');
 assert.equal(formed.covenantPacts.pact5.state.guardian.target,guardian.applicationId);
 // The giver and the practitioner are different people. A shared target
 // and a later reload must not erase the original payer of either action.
 const {combatPassages}=await import('./combat-timing.mjs');
 const [passage]=combatPassages(JSON.parse(JSON.stringify(formed)),[a,b],{afterRevision:sent.revision,beats:[{throughRevision:formed.revision,duration:'A spirit answers'}]}).beats;
 const cru=id=>passage.resources.find(x=>x.actor===id&&x.resource==='CRU')?.spent;
 assert.equal(cru(a),quote);assert.equal(cru(b),12);
 assert.equal(passage.actions.find(x=>x.kind==='form-guardian').spent.find(x=>x.resource==='CRU').spent,quote);
 assert.equal(formed.covenantPacts.pact5.state.permission,undefined);
 assert.deepEqual(m(formed,b),m(grant,b));
 // An incoming attack makes the approved working a practical defensive
 // choice, even without any standing combat or formation goal.
 const {intrinsicDurability}=await import('./native-durability.mjs');
 const agency=goals=>({personality:{ambition:15,diligence:100,caution:95,compassion:80,sociability:30},relationships:{},goals,memory:[],consents:[],shareable:[],carePolicy:'open',combatTactics:true});
 const challenged=(initial,channel='kinetic')=>{
  const n=structuredClone(initial);n.actors.a.controller='world';n.actors.a.agency=agency([]);n.actors.a.living.health.stamina=n.actors.a.living.health.maxStamina;n.actors.opponent.attribute=1000;
  for(const id of ['pressure','impact'])n.targets[id]={location:'grove',progress:0,context:{actorId:'opponent',description:'Press the pact keeper',seconds:3,cost:0,dc:1,uses:1,requiresKnowledge:[],successFacts:[]},combat:{kind:'strike',opponent:a,damage:(intrinsicDurability(n,a)[channel]??0)+10,damageKind:channel}};
  validate(n);
  const hit=resolve(n,rq(n,'opponent','pressure'),'defender');assert.equal(hit.result.status,'committed',JSON.stringify(hit.result));assert.ok(hit.result.combat.damage>0);
  return hit.state;
 };
 const npc=(n,who=a)=>{
  const q=rq(n,who,who,'npc-turn'),out=resolve(n,q,'world');
  assert.equal(out.result.status,'committed',JSON.stringify(out.result));validate(out.state);
  assert.deepEqual(resolve(out.state,q,'world'),out);return out;
 };
 const wrong=npc(challenged(grant,'magical'));
 assert.equal(wrong.state.covenantPacts.pact5.state.permission.target,guardian.applicationId);
 assert.equal(wrong.state.covenantPacts.pact5.state.guardian,undefined);
 const threatened=challenged(grant),defence=npc(threatened);
 const exhausted=structuredClone(threatened);exhausted.actors.a.living.health.stamina=100;
 const breathing=npc(exhausted);
 assert.equal(breathing.result.combat?.kind,'recover');
 assert.equal(breathing.state.covenantPacts.pact5.state.permission.target,guardian.applicationId);
 assert.equal(defence.result.npcAction.targetId,guardian.applicationId,JSON.stringify(defence.result));
 assert.equal(m(threatened).cru-m(defence.state).cru,quote);
 assert.equal(defence.state.covenantPacts.pact5.state.permission,undefined);assert.deepEqual(m(threatened,b),m(defence.state,b));
 const impact=resolve(defence.state,rq(defence.state,'opponent','impact'),'defender');
 assert.equal(impact.result.combat.covenantProtection.absorbed,10);assert.equal(impact.state.covenantPacts.pact5.state.guardian.remaining,0);
 assert.equal(m(impact.state).cru,m(defence.state).cru);
 const renewal=npc(impact.state),requestId=renewal.result.npcAction.targetId;
 assert.match(requestId,/^covenant-combat-.*-prepare$/,JSON.stringify(renewal.result));
 const fresh=requestId.slice(0,-8);assert.notEqual(fresh,guardian.applicationId);
 assert.deepEqual(renewal.state.targets[fresh].covenantUse,grant.targets[guardian.applicationId].covenantUse);
 assert.equal(renewal.state.covenantPacts.pact5.state.permission,undefined);
 assert.equal(renewal.state.covenantPacts.pact5.state.guardian.remaining,0);
 const matching=structuredClone(renewal.state);
 matching.actors[b].controller='world';
 matching.actors[b].agency=agency([{id:'standing-protection',targetId:guardian.authorizationId,intent:'cultivate-covenant',motive:'aid',priority:100,repeat:true,done:false}]);
 // A standing policy remains narrowly scoped to the original design.
 // The spirit remains free to grant the original reusable working.
 const changed=structuredClone(matching);changed.targets[fresh].covenantUse.guardian.channel='magical';
 validate(changed);validate(matching);
 const other=resolve(changed,rq(changed,b,b,'npc-turn'),'world');
 assert.notEqual(other.state.covenantPacts.pact5.state.permission?.target,fresh);
 const aid=npc(matching,b);
 assert.equal(aid.result.npcAction.targetId,fresh+'-authorize',JSON.stringify(aid.result));
 assert.equal(aid.state.covenantPacts.pact5.state.permission.target,fresh);
 assert.equal(m(matching,b).cru-m(aid.state,b).cru,12);assert.deepEqual(m(aid.state),m(matching));
 const raised=npc(aid.state);
 assert.equal(raised.state.covenantPacts.pact5.state.guardian.target,fresh);
 assert.equal(m(aid.state).cru-m(raised.state).cru,quote);
 const deniedAgain=resolve(renewal.state,rq(renewal.state,b,fresh+'-decline','cultivate-covenant'),'spirit-controller');
 assert.equal(deniedAgain.result.success,true);assert.equal(deniedAgain.state.targets[fresh].context.uses,0);
 assert.doesNotMatch(npc(deniedAgain.state).result.npcAction.targetId,/^covenant-combat-.*-prepare$/);
 const depleted=challenged(short),recover=npc(depleted);
 assert.equal(recover.result.covenant?.kind,'resonate',JSON.stringify(recover.result));
 assert.equal(recover.state.covenantPacts.pact5.state.permission.target,guardian.applicationId);
 assert.equal(npc(recover.state).result.npcAction.targetId,guardian.applicationId);
 const late=structuredClone(depleted);
 late.covenantPacts.pact5.state.permission.until=late.time+late.targets[guardian.applicationId].context.seconds;
 validate(late);assert.notEqual(npc(late).result.covenant?.kind,'resonate');
 // A larger combat release requires its own matching external permission.
 const doubled=inspectCombatComposition(s,a,'player',{covenantCombat:{...spec.covenantCombat,investment:2}});
 assert.ok(doubled.ready,JSON.stringify(doubled));
 const drafted=host(s,rq(s,a,doubled.targetId,doubled.intent,doubled.inputs)).state;
 const authorized=host(drafted,rq(drafted,b,doubled.authorizationId,'cultivate-covenant')).state;
 const release=rq(authorized,a,doubled.applicationId),focused=host(authorized,release),spent=m(authorized).cru-m(focused.state).cru;
 assert.equal(focused.r.covenant.cruDelta,-spent);assert.equal(focused.state.covenantPacts.pact5.state.permission,undefined);
 assert.deepEqual(m(focused.state,b),m(authorized,b));
 const low=structuredClone(authorized);m(low).cru=spent-1;
 const deniedRelease=resolve(low,release,'player');assert.equal(deniedRelease.result.reason,'covenant-resonance');assert.deepEqual(deniedRelease.state,low);
 s=host(s,rq(s,'a',preview.targetId,'attempt',preview.inputs)).state;assert.equal(s.targets[preview.authorizationId].location,'hill');assert.equal(s.targets[preview.authorizationId].covenant.kind,'project-spirit');
 assert.equal(resolve(s,rq(s,'a',preview.applicationId),'player').result.reason,'covenant-capability');
 assert.equal(resolve(s,rq(s,'spirit',preview.authorizationId,'cultivate-covenant'),'player').result.reason,'unauthorized');
 const before=m(s,b).cru,granted=host(s,rq(s,b,preview.authorizationId,'cultivate-covenant'));s=granted.state;assert.equal(m(s,b).cru,before-8);assert.equal(s.covenantPacts.pact5.state.permission.target,preview.applicationId);
 const prior=m(s).cru,used=host(s,rq(s,'a',preview.applicationId));assert.ok(used.r.combat.damage>0);assert.equal(used.state.covenantPacts.pact5.state.permission,undefined);assert.deepEqual(used.state.covenant[b],s.covenant[b]);assert.deepEqual(used.state.covenant.a.proofs,s.covenant.a.proofs);
 assert.ok(spent>2*(prior-m(used.state).cru));assert.ok(focused.r.combat.offense.potentialDamage>used.r.combat.offense.potentialDamage);
 ctx.diagnostic(JSON.stringify({guardian:quote,protection:formed.covenantPacts.pact5.state.guardian.capacity,output:used.r.combat.offense.potentialDamage,damage:used.r.combat.damage,cru:prior-m(used.state).cru,spiritCRU:before-m(s,b).cru,doubled:{cru:spent,output:focused.r.combat.offense.potentialDamage}}));
});


test('current earned harmonic coordination guardian preserves prepaid protection against intrinsic-only contacts',async ctx=>{
 const {currentFixture,resolve,validate}=await import('./engine.mjs');
 const {ordinaryHuman}=await import('./living-actor.mjs');
 const {intrinsicDurability}=await import('./native-durability.mjs');
 const native=setup('F',true,3600,true);harmonyReady(native);
 const openOnce=k=>{if(!m(native).open.includes(k))open(native,k);};
 for(let j=1;j<=36;j++){openOnce('channel-'+j);openOnce('node-'+j);openOnce('link-'+j);}
 for(let j=9;j<=12;j++)openOnce('facet-'+j);
 refill(native);refill(native,b);
 for(const [kind,who] of [['offer-pact',a],['accept-pact',b],['seal-pact',a],['contribute-resonance',b],['contribute-resonance',a]])act(native,p(kind,'pact2'),who);
 act(native,use2);for(let j=2;j<=5;j++)openOnce('chamber-'+j);learn(native,'specificity');refill(native);refill(native,b);
 act(native,p('propose-amendment','pact2'));act(native,p('accept-amendment','pact2'),b);act(native,p('seal-amendment','pact2'));learn(native,'coordination');refill(native);refill(native,b);
 native.targets.first={...structuredClone(use2),covenantUse:{...use2.covenantUse,mode:'cooperative'}};
 act(native,t('authorize-technique',{subject:'pact2',target:'first'}),b);act(native,native.targets.first);refill(native);refill(native,b);
 assert.equal(v(native).grade.number,7);
 let s={...currentFixture('covenant-calibration'),...native,revision:0,history:{},targets:{}};s.world.gm='gm';
 for(const [id,x] of Object.entries(s.actors)){delete x.agency;x.controller=id===a?'player':'spirit-controller';x.attribute=1000;x.proficiency=0;x.living={...ordinaryHuman(id),...x.living};}
 for(const [id,e] of Object.entries(s.world.entities))s.world.entities[id]={name:id,summary:'Known local participant',links:[],revision:0,...e};
 for(const [id,f] of Object.entries(s.world.facts))s.world.facts[id]={...f,text:id,discovery:'narrative',revision:0};
 s.actors.challenger={controller:'challenger',location:'grove',mana:1000,attribute:2000,proficiency:0,knowledge:[],living:ordinaryHuman('Challenger')};
 s.targets.guard={...structuredClone(use2),context:{...use2.context,description:'Form a guardian'},covenantUse:{...use2.covenantUse,mode:'cooperative',guardian:{name:'Wind shield',appearance:'A spiral of air',channel:'spiritual'}}};
 s.targets.authGuard=t('authorize-technique',{subject:'pact2',target:'guard'});
 validate(s);
 const run=(state,who,targetId,intent='attempt',inputs)=>{
  const req={requestId:'cv-cal-'+state.revision+'-'+targetId,campaignId:state.campaignId,rulesVersion:state.rulesVersion,expectedRevision:state.revision,actorId:who,targetId,intent,...(inputs?{inputs}:{})};
  const r=resolve(state,req,state.actors[who].controller);assert.equal(r.result.status,'committed',JSON.stringify(r.result));assert.equal(r.result.success,true,JSON.stringify(r.result));validate(r.state);assert.deepEqual(resolve(r.state,req,state.actors[who].controller),r);return r;
 };
 const {inspectNativeManifestation}=await import('./engine.mjs');
 const propose=extra=>inspectNativeManifestation(s,a,'player','covenant',{kind:'propose-guardian',subject:'pact2',expression:{name:'Reed sentinel',appearance:'A ring of windblown reeds',channel:'magical',mode:'cooperative',...extra}});
 assert.equal(propose({enduring:true}).ready,false);assert.equal(propose({capacity:900}).ready,false);
 const draft=propose({});assert.ok(draft.ready,JSON.stringify(draft));
 const sent=run(s,a,draft.targetId,draft.intent,draft.inputs).state;
 assert.equal(sent.covenantPacts.pact2.state.permission,undefined);
 assert.equal(sent.covenantPacts.pact2.state.guardian,undefined);
 const {nativeProgressionReport}=await import('./engine.mjs');
 const offer=nativeProgressionReport(sent,b,'spirit-controller').options.find(x=>x.targetId===draft.authorizationId);
 assert.equal(offer.guardian.name,'Reed sentinel');assert.equal(offer.applicationId,draft.applicationId);
 assert.ok(!nativeProgressionReport(sent,a,'player').manifestations);
 const declined=run(sent,b,draft.declineId,'cultivate-covenant');
 assert.equal(declined.result.covenant.declinedGuardian.name,'Reed sentinel');
 assert.equal(m(declined.state,b).cru,m(sent,b).cru);
 assert.equal(declined.state.targets[draft.applicationId].context.uses,0);
 assert.ok(!nativeProgressionReport(declined.state,b,'spirit-controller').options.some(x=>x.applicationId===draft.applicationId));
 assert.equal(declined.state.covenantPacts.pact2.state.status,'fulfilled');
 const approved=run(sent,b,draft.authorizationId,'cultivate-covenant').state;
 assert.equal(inspectNativeManifestation(sent,a,'player','covenant',rain({invoke:draft.applicationId})).ready,false);
 tryRain(approved,'covenant',{invoke:draft.applicationId},{targetId:draft.applicationId});
 assert.ok(nativeProgressionReport(approved,a,'player').options.some(x=>x.targetId===draft.applicationId));
 assert.equal(approved.covenantPacts.pact2.state.permission.target,draft.applicationId);
 const voiced=run(approved,a,draft.applicationId).state;
 assert.equal(voiced.covenantPacts.pact2.state.guardian.target,draft.applicationId);
 assert.equal(voiced.covenantPacts.pact2.state.permission,undefined);
 assert.equal(voiced.targets[draft.applicationId].covenantUse.guardian.channel,'magical');
 const learned=nativeProgressionReport(voiced,a,'player').manifestations.find(x=>x.foundation.id===draft.applicationId);
 assert.equal(learned.channel,'magical');
 const another=inspectNativeManifestation(voiced,a,'player','covenant',{kind:'propose-guardian',from:learned.foundation,expression:{}});
 assert.ok(another.ready);assert.notEqual(another.applicationId,draft.applicationId);
 assert.equal(another.requires,'spirit');
 const changed=inspectNativeManifestation(voiced,a,'player','covenant',{kind:'propose-guardian',from:learned.foundation,expression:{protect:'spirit'}});
 assert.ok(changed.ready);assert.equal(changed.requires,'spirit');assert.notEqual(changed.applicationId,another.applicationId);
 const pending=run(voiced,a,changed.targetId,changed.intent,changed.inputs).state;
 assert.equal(pending.covenantPacts.pact2.state.guardian.target,draft.applicationId);
 assert.equal(pending.covenantPacts.pact2.state.permission,undefined);
 assert.ok(!nativeProgressionReport(pending,b,'spirit-controller').options.some(x=>x.targetId===changed.authorizationId));
 pending.time=pending.covenantPacts.pact2.state.guardian.until;
 const choice=nativeProgressionReport(pending,b,'spirit-controller').options.find(x=>x.targetId===changed.authorizationId);
 assert.equal(choice.guardian.protect,'spirit');
 assert.equal(inspectNativeManifestation(voiced,a,'player','covenant',{kind:'propose-guardian',from:learned.foundation,expression:{protect:'spirit',mode:'projection'}}).ready,false);
 // The same two partners can instead dedicate a local guardian to
 // the spirit. It can intercept only the chosen bearer's contact.
 const forSpirit=propose({protect:'spirit',channel:'spiritual'});
 assert.ok(forSpirit.ready);assert.equal(propose({protect:'challenger'}).ready,false);
 const protective=run(s,a,forSpirit.targetId,forSpirit.intent,forSpirit.inputs).state;
 const allowed=run(protective,b,forSpirit.authorizationId,'cultivate-covenant').state;
 const protectedSpirit=run(allowed,a,forSpirit.applicationId).state;
 const {personalGuardian}=await import('./covenant-middle.mjs');
 assert.equal(personalGuardian(protectedSpirit,a,'spiritual'),null);
 assert.equal(personalGuardian(protectedSpirit,b,'spiritual').target,forSpirit.applicationId);
 const grant=run(s,b,'authGuard','cultivate-covenant');assert.equal(m(s,b).cru-m(grant.state,b).cru,10);
 const paid=run(grant.state,a,'guard');assert.equal(m(grant.state).cru-m(paid.state).cru,18);
 s=paid.state;const g=s.covenantPacts.pact2.state.guardian,resistance=intrinsicDurability(s,a).spiritual;assert.equal(g.capacity,576);assert.equal(g.remaining,1);assert.equal(resistance,429);
 const strike=damage=>({location:'grove',progress:0,context:{actorId:'challenger',description:'Test contact',seconds:4,cost:0,dc:1,uses:1,requiresKnowledge:[],successFacts:[]},combat:{kind:'strike',opponent:a,damage,damageKind:'spiritual'}});
 const danger=strike(intrinsicDurability(protectedSpirit,b).spiritual+12);danger.combat.opponent=b;
 protectedSpirit.targets.spiritStrike=danger;validate(protectedSpirit);
 const rescued=run(protectedSpirit,'challenger','spiritStrike');
 assert.equal(rescued.result.combat.covenantProtection.absorbed,12);
 assert.equal(rescued.state.covenantPacts.pact2.state.guardian.remaining,0);
 assert.equal(rescued.state.actors[b].living.health.hp,protectedSpirit.actors[b].living.health.hp);
 s.targets.weak=strike(Math.floor(resistance/2));s.targets.strong=strike(resistance+1200);validate(s);
 const weak=run(s,'challenger','weak');assert.equal(weak.result.combat.damage,0);assert.equal(weak.result.combat.covenantProtection,undefined);assert.equal(weak.state.covenantPacts.pact2.state.guardian.remaining,1);
 const strong=run(weak.state,'challenger','strong');assert.equal(strong.result.combat.damage,624);assert.equal(strong.result.combat.covenantProtection.absorbed,576);assert.equal(strong.state.covenantPacts.pact2.state.guardian.remaining,0);
 assert.equal(m(strong.state).cru,m(s).cru);assert.deepEqual(m(strong.state,b),m(s,b));
 ctx.diagnostic(JSON.stringify({guardian:g.capacity,resistance,damage:strong.result.combat.damage,spiritCost:10,practitionerCost:18}));
});
