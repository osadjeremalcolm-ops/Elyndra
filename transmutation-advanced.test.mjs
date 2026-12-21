import {test} from 'node:test';
import assert from 'node:assert/strict';
import {withGenesisProgressionDifficulty,candidateTransmutationLaw,genesisStages,genesisAxes,registerTransmutation,validateTransmutation,validateTransmutationTarget,prepareTransmutation,applyTransmutation,transmutationView} from './transmutation.mjs';
import {validateGoods} from './goods.mjs';
import {withApexTransmutation} from './transmutation-apex.mjs';
import {withGenesisIdentity} from './transmutation-identity.mjs';
import {withGenesisRefinement} from './transmutation-refinement.mjs';
function setup(profile='F',current=false){
 const s={...(current?{embodiedAscension:true}:{}),time:0,rng:1234,actors:{a:{location:'garden',mana:100000,knowledge:[],living:{health:{hp:60,maxHp:100,injuries:[{id:'wound-heart',site:'heart',description:'Damaged heart',blocks:['exertion']},{id:'wound-arm',site:'arm',description:'Cut'}]}}}},targets:{},goods:{items:{fruit:{name:'Nutrient fruit',kind:'food'},biomass:{name:'Living substrate',kind:'material'}},recipes:{},stocks:{a:{fruit:10000,biomass:1000}}}};
 const law=withAdvancedTransmutation(withIntermediateTransmutation(candidateTransmutationLaw('fruit','biomass')));registerTransmutation(s,{transmutationLaws:{lt:current==='live'?withGenesisProgressionDifficulty(withGenesisRefinement(withGenesisIdentity(withApexTransmutation(law))),'high'):current?withGenesisRefinement(withGenesisIdentity(withApexTransmutation(law))):law},transmutationEnroll:{a:{law:'lt',talent:{group:'life',disciplines:['transmutation'],profile},...(current?{focus:'adaptation'}:{})}}});validateTransmutation(s);validateGoods(s);return s;
}
const t=(kind,extra={})=>({location:'garden',progress:0,transmutation:{law:'lt',kind,seconds:8,dc:1,...extra}});
const use=application=>({location:'garden',progress:0,context:{actorId:'a',seconds:2,cost:1,dc:1,uses:1,requiresKnowledge:[],successFacts:[]},transmutationUse:{law:'lt',application}});
const m=s=>s.transmutation.a,l=s=>s.transmutationLaws.lt,v=s=>transmutationView(s,'a').transmutation,q={actorId:'a'},plan=(s,t)=>prepareTransmutation(s,q,t);
function act(s,t,success=true){const before=s.embodiedAscension?structuredClone(s):null;validateTransmutationTarget(s,t);const p=plan(s,t);assert.equal(p.reason,undefined,JSON.stringify({target:t,p}));assert.ok(s.actors.a.mana>=p.action.cost);s.actors.a.mana-=p.action.cost;s.time+=p.action.seconds;const r=applyTransmutation(s,q,p,success);if(before){growEndurance(before,s,'a');growEmbodiedHealth(before,s,'a');}validateTransmutation(s);validateGoods(s);return r;}
function refill(s){
 while(m(s).strain){if(m(s).metabolic<4)act(s,t('nourish',{amount:4}));act(s,t('regulate',{amount:Math.min(4,Math.ceil(m(s).strain/3))}));}
 while(m(s).gcu<v(s).charge.capacity){if(m(s).metabolic<4)act(s,t('nourish',{amount:4}));act(s,t('generate-charge',{amount:4}));}
 while(m(s).metabolic<l(s).metabolic)act(s,t('nourish',{amount:4}));
 if(m(s).strain){act(s,t('regulate',{amount:1}));}
}
function open(s,k){if(!m(s).open.includes(k)){refill(s);act(s,t('open-position',{subject:k}));}}
function axis(s,a,n=4,deep=false){open(s,a+'-axis');for(let j=1;j<=n;j++)open(s,a+'-channel-'+j);if(deep){for(let j=1;j<=n;j++)open(s,a+'-node-'+j);for(let j=1;j<=n;j++)open(s,a+'-locus-'+j);}}
function learn(s,k){
 if(!l(s).studyRequirements){refill(s);act(s,t('study',{subject:k,effort:6}));return;}
 // Let the existing sustained-study owner spend a full available charge
 // before refilling. Topping off after every lesson wastes the whole yield
 // of an attained matrix on a three-unit deficit.
 const lesson=t('study',{subject:k,effort:10,seconds:10});
 refill(s);
 while((m(s).study[k]??0)<l(s).studyRequirements[k]){
  if(plan(s,lesson).reason==='genesis-charge')refill(s);
  const before=m(s).study[k]??0;
  const request={...combatReq(s,'a','lesson','cultivate-transmutation'),inputs:{sustainedSessions:100000}};
  const out=resolveWithinTime({...s,targets:{lesson}},request,'player',s.time+30*86400,true);
  assert.ok(out.result.success,JSON.stringify({k,result:out.result}));
  assert.ok(m(out.state).study[k]>before);
  Object.assign(s,out.state);
 }
}
function ready2(s){act(s,use('perceive'));axis(s,'cellular',l(s).foundationMatrix?.[0]??2);axis(s,'metabolic',l(s).foundationMatrix?.[0]??2);learn(s,'vital');refill(s);return s;}
function ready3(s){act(s,t('attune'));axis(s,'cellular',4);for(let j=1;j<=(l(s).foundationMatrix?.[1]??4);j++)open(s,'cellular-node-'+j);learn(s,'cellular');refill(s);return s;}
function ready4(s){act(s,use('cellular'));axis(s,'regenerative',4,true);if(l(s).foundationMatrix)deepen(s,'regenerative',l(s).foundationMatrix[2]);learn(s,'tissue');refill(s);return s;}
function ready5(s){act(s,t('reconstruct-tissue',{amount:2}));axis(s,'circulatory',4,true);if(l(s).foundationMatrix)deepen(s,'circulatory',l(s).foundationMatrix[3]);learn(s,'organ');refill(s);return s;}
function reach(s,n){if(n===1){act(s,use('perceive'));return s;}ready2(s);if(n===2){act(s,t('attune'));return s;}ready3(s);if(n===3){act(s,use('cellular'));return s;}ready4(s);if(n===4){act(s,t('reconstruct-tissue',{amount:2}));return s;}ready5(s);act(s,t('restore-organ',{subject:'wound-heart',organ:'heart'}));return s;}

import {withIntermediateTransmutation,prepareBiologicalProtection,applyBiologicalProtection} from './transmutation-middle.mjs';
import {preparePhysical,applyPhysical,growEndurance,growEmbodiedHealth} from './physical-health.mjs';
import {currentFixture,fixture,resolve,resolveEncounter,resolveWithinTime,validate,inspectCombatComposition} from './engine.mjs';
import {middleSetup as arcaneSetup,midReady as arcaneReady,midProof as arcaneProof,step as arcaneStep,fill as arcaneFill} from './arcane-test-fixture.mjs';
import {emptyWorld} from './world-registry.mjs';
import {ordinaryHuman} from './living-actor.mjs';
import {embodiedCapability} from './native-durability.mjs';
const mod=k=>t('modify-organ',{subject:k}),integration=(a,b)=>t('integrate-systems',{subject:a,other:b}),adapt=k=>t('activate-adaptation',{subject:k}),refine=k=>t('refine-constitution',{subject:k});
const axes={heart:'circulatory',lung:'respiratory',brain:'neural',immune:'immune',bone:'skeletal',muscle:'muscular'};
const pairs={environment:['heart','lung'],kinetic:['bone','muscle'],magical:['brain','immune']};
const forms={environment:'endurance',kinetic:'resilience',magical:'regulation'};
function deepen(s,a,n){axis(s,a,4);for(let j=1;j<=Math.min(n,12);j++)open(s,a+'-node-'+j);for(let j=1;j<=n;j++)open(s,a+'-locus-'+j);}
function prepareVI(s,mode='environment'){reach(s,5);for(const k of pairs[mode])deepen(s,axes[k],8);learn(s,'modification');refill(s);return s;}
function prepareVII(s,mode='environment'){prepareVI(s,mode);for(const k of pairs[mode]){refill(s);act(s,mod(k));}deepen(s,'cellular',12);deepen(s,'metabolic',12);learn(s,'integration');refill(s);return s;}
function prepareVIII(s,mode='environment'){prepareVII(s,mode);act(s,integration(...pairs[mode]));deepen(s,'regenerative',12);deepen(s,'immune',12);learn(s,'adaptation');refill(s);return s;}
function hazard(s,kind,damage=20,seconds=2){const before=s.embodiedAscension?structuredClone(s):null;const target={location:'garden',physical:{onSuccess:{damage,damageKind:kind}}};const p=prepareBiologicalProtection(s,'a',target,seconds);const physical=preparePhysical(s.actors.a,target,s.time,'hazard');s.time+=seconds;const result=applyBiologicalProtection(s,'a',p,physical,true);const health=applyPhysical(s.actors.a,result.plan,true);if(before){growEndurance(before,s,'a');growEmbodiedHealth(before,s,'a');}validateTransmutation(s);return {result,health};}
function prepareIX(s,mode='environment'){prepareVIII(s,mode);act(s,adapt(mode));hazard(s,mode);deepen(s,'endocrine',16);deepen(s,'integrative',16);learn(s,'refinement');refill(s);return s;}

import {withAdvancedTransmutation,validateGenesisSites} from './transmutation-advanced.mjs';
import {validateDevelopment} from './living-actor.mjs';
import {prepareGoods} from './goods.mjs';
function extended(current=false){
 const s=setup(current==='live'?'SS':'F',current);
 s.world=emptyWorld('gm');
 s.world.entities.grove={kind:'structure',name:'Grove',summary:'Cultivated grove',links:[],revision:0};
 s.world.facts['fact-grove']={entityId:'grove',kind:'fact',discovery:'narrative',text:'Known garden',revision:0};
 s.actors.a.knowledge.push('fact-grove');
 s.actors.b={location:'garden',mana:100,knowledge:[],living:{health:{hp:100,maxHp:100,injuries:[]}}};
 s.goods.stocks.b={};s.goods.stocks.grove={};registerTransmutation(s,{transmutationEnroll:{b:{law:'lt',talent:{group:'other',disciplines:['transmutation'],profile:'F'},...(current?{focus:'adaptation'}:{})}},genesisSites:{grove:{law:'lt',owner:'a',location:'garden',fact:'fact-grove',output:'fruit'}}});
 if(current==='live'){
  for(const [id,a] of Object.entries(s.actors)){
   a.controller=id==='a'?'player':'partner';a.attribute=50;a.proficiency=0;
   a.living={...ordinaryHuman(id==='a'?'Genesis practitioner':'Symbiotic partner'),...a.living};
  }
  Object.assign(s,{...currentFixture('genesis-live-training'),...s});
  validate(s);
 }
 const p=prepareTransmutation(s,{actorId:'b'},use('perceive'));assert.equal(p.reason,undefined);s.actors.b.mana-=p.action.cost;s.time+=p.action.seconds;applyTransmutation(s,{actorId:'b'},p,true);validateTransmutation(s);return s;
}
const im=t('imprint-heredity',{subject:'endurance'}),offer=t('offer-symbiosis',{subject:'b'}),accept=t('accept-symbiosis',{subject:'a'}),share=t('share-genesis',{subject:'b',amount:4}),form=t('activate-metamorphosis',{subject:'endurance'}),grow=t('grow-architecture',{subject:'grove'}),cultivate=t('cultivate-architecture',{subject:'grove'}),harvest=t('harvest-architecture',{subject:'grove',amount:5});
function other(s,x){validateTransmutationTarget(s,x);const q={actorId:'b'},p=prepareTransmutation(s,q,x);assert.equal(p.reason,undefined,JSON.stringify(p));s.actors.b.mana-=p.action.cost;s.time+=p.action.seconds;applyTransmutation(s,q,p,true);validateTransmutation(s);return p;}
function prepareX(s,mode='environment'){prepareIX(s,mode);act(s,refine(forms[mode]));deepen(s,'hereditary',20);deepen(s,'endocrine',20);learn(s,'heredity');refill(s);return s;}
function prepareXI(s,mode='environment'){prepareX(s,mode);act(s,t('imprint-heredity',{subject:forms[mode]}));deepen(s,'immune',24);deepen(s,'integrative',24);learn(s,'symbiosis');refill(s);return s;}
function prepareXII(s,mode='environment'){prepareXI(s,mode);act(s,offer);other(s,accept);act(s,share);deepen(s,'cellular',28);deepen(s,'regenerative',28);learn(s,'metamorphosis');refill(s);return s;}
function prepareXIII(s){prepareXII(s);act(s,form);act(s,use('metamorphic'));deepen(s,'hereditary',32);deepen(s,'integrative',32);deepen(s,'cellular',32);deepen(s,'regenerative',32);open(s,'cellular-integration');open(s,'regenerative-integration');learn(s,'architecture');refill(s);return s;}
test('advanced law opt-in; site must be registered empty with legitimate owner, fact and output',()=>{const s=extended();assert.equal(l(s).maxStage,13);assert.throws(()=>withAdvancedTransmutation(l(s)),/builder/);assert.throws(()=>registerTransmutation(s,{genesisSites:{other:{...s.genesisSites.grove,growth:{cycles:1}}}}),/site registration/);s.goods.stocks.grove.fruit=1;assert.throws(()=>validateGenesisSites(s),/unformed Genesis stock/);});
test('imprint needs earned hereditary anatomy and real substrate, no ancestry changes or inherited grant',()=>{const s=prepareX(extended()),dev=s.actors.a.living.development,before=s.goods.stocks.a.biomass;act(s,im,false);assert.equal(dev.constitutions.length,0);assert.equal(s.goods.stocks.a.biomass,before-10);refill(s);act(s,im);assert.equal(v(s).stage.number,10);assert.deepEqual(dev.constitutions,[{id:'genesis-imprint-endurance',nativeLaw:'transmutation-v1',origin:'acquired',expression:'expressed'}]);assert.deepEqual(dev.ancestry.lineages,[]);validateDevelopment(dev);assert.equal(v(s).hereditaryImprint.transmissible,false);m(s).gcu=0;assert.equal(plan(s,t('generate-charge',{amount:2})).chargeGain,18);});
test('symbiotic offer is not consent; independent partner acceptance is required, not automatic',()=>{const s=prepareXI(extended());assert.equal(plan(s,share).reason,'genesis-capability');assert.equal(prepareTransmutation(s,{actorId:'b'},accept).reason,'genesis-capability');act(s,offer);assert.equal(s.transmutation.b.bond,undefined);assert.equal(plan(s,share).reason,'genesis-capability');assert.equal(other(s,accept).action.dc,0);assert.equal(m(s).bond.status,'active');assert.equal(s.transmutation.b.bond.status,'active');assert.equal(v(s).stage.number,10);});
test('symbiotic transfer conserves actual energy and failure does not credit recipient or proof',()=>{const s=prepareXI(extended());act(s,offer);other(s,accept);const before=m(s).gcu;act(s,share,false);assert.equal(m(s).gcu,before-6);assert.equal(s.transmutation.b.gcu,0);assert.equal(v(s).stage.number,10);act(s,share);assert.equal(m(s).gcu,before-12);assert.equal(s.transmutation.b.gcu,4);assert.equal(v(s).stage.number,11);});
test('withdrawal is independently available, blocks further transfer; capacity and locality enforced',()=>{const s=prepareXI(extended());act(s,offer);other(s,accept);s.transmutation.b.gcu=27;assert.equal(plan(s,share).reason,'genesis-capability');s.transmutation.b.gcu=0;s.actors.b.location='elsewhere';assert.equal(plan(s,share).reason,'genesis-capability');const leave={...t('withdraw-symbiosis',{subject:'a'}),location:'elsewhere'};other(s,leave);assert.equal(m(s).bond,undefined);assert.equal(s.transmutation.b.bond,undefined);assert.equal(plan(s,share).reason,'genesis-capability');});
test('metamorphosis requires actual contextual proof; failed uses expend reserve and form capacity',()=>{const s=prepareXII(extended());assert.equal(plan(s,use('metamorphic')).reason,'genesis-capability');act(s,form);assert.equal(v(s).stage.number,11);const before=m(s).gcu;assert.equal(plan(s,use('metamorphic')).modifier,6);act(s,use('metamorphic'),false);assert.equal(m(s).form.remaining,2);assert.equal(m(s).gcu,before-6);assert.equal(v(s).stage.number,11);act(s,use('metamorphic'));assert.equal(v(s).stage.number,12);assert.equal(m(s).form.remaining,1);s.actors.a.living.health.injuries.push({id:'new',site:'heart',description:'injury'});assert.equal(plan(s,use('metamorphic')).reason,'genesis-capability');});
test('form expiry and native context exclusivity',()=>{const s=prepareXII(extended());act(s,form);s.time=m(s).form.until;assert.equal(plan(s,use('metamorphic')).reason,'genesis-capability');assert.throws(()=>validateTransmutationTarget(s,{...use('metamorphic'),arcaneUse:{}}),/transmutation use/);});
test('living architecture uses material-backed creation at registered local site, not automatic goods',()=>{const s=prepareXIII(extended()),before=s.goods.stocks.a.biomass;act(s,grow,false);assert.equal(s.genesisSites.grove.growth,undefined);assert.deepEqual(s.goods.stocks.grove,{});assert.equal(s.goods.stocks.a.biomass,before-12);refill(s);act(s,grow);assert.equal(v(s).stage.number,13);assert.equal(s.goods.stocks.grove.fruit,6);assert.equal(s.genesisSites.grove.growth.cycles,1);assert.equal(plan(s,grow).reason,'genesis-capability');});
test('cultivation and harvest use shared inventory, cap stock and bar ordinary trade access',()=>{const s=prepareXIII(extended());act(s,grow);refill(s);act(s,cultivate,false);assert.equal(s.goods.stocks.grove.fruit,6);refill(s);for(let j=0;j<3;j++){act(s,cultivate);refill(s);}assert.equal(s.goods.stocks.grove.fruit,24);assert.equal(plan(s,cultivate).reason,'genesis-capability');const prior=s.goods.stocks.a.fruit;act(s,harvest);assert.equal(s.goods.stocks.grove.fruit,19);assert.equal(s.goods.stocks.a.fruit,prior+5);const trade={location:'garden',progress:0,goods:{kind:'gather',item:'fruit',vendor:'grove',quantity:1,price:0,cost:0,seconds:1,dc:0,uses:1}};assert.ok(prepareGoods(s,s.actors.a,trade,{actorId:'a',intent:'gather'}).reason);s.targets.trade=trade;assert.throws(()=>validateGoods(s),/trade target/);});
test('all thirteen stages earned from enrollment; no fabricated proof, lineage or site',()=>{const s=prepareXIII(extended());act(s,grow);assert.deepEqual(m(s).proofs.slice(-4),['heredity','symbiosis','metamorphosis','architecture']);assert.equal(v(s).stage.next,'Species Reconstruction');s.actors.a.living.development.constitutions=[];assert.throws(()=>validateTransmutation(s),/invalid Genesis actor/);});

import {validateCombat,prepareCombat,incomingCombat,applyReposition} from './combat.mjs';
test('native metamorphic strike uses its own active form and reserves without rewriting the opponent',()=>{
 const s=prepareXII(extended());act(s,form);s.revision=0;s.actors.c={location:'garden',attribute:10,proficiency:0,living:{health:{hp:100,maxHp:100,injuries:[]}}};
 const strike={...use('metamorphic'),combat:{kind:'strike',opponent:'c',damage:10,damageKind:'kinetic',scaling:'native'}};s.targets.strike=strike;validateTransmutation(s);validateCombat(s);
 const native=plan(s,strike),request={actorId:'a',intent:'attempt',targetId:'strike'},combat=prepareCombat(s,request,strike,2,{transmutation:native});assert.equal(combat.reason,undefined);assert.equal(combat.offense.system,'transmutation');assert.ok(combat.offense.potentialDamage>10);
 const expired=structuredClone(s);expired.time=expired.transmutation.a.form.until;assert.equal(plan(expired,strike).reason,'genesis-capability');
 const prior={gcu:m(s).gcu,metabolic:m(s).metabolic,remaining:m(s).form.remaining,hp:s.actors.a.living.health.hp};act(s,strike);const damage=applyPhysical(s.actors.c,incomingCombat(s,combat,true),true);
 assert.equal(m(s).gcu,prior.gcu-6);assert.equal(m(s).metabolic,prior.metabolic-2);assert.equal(m(s).form.remaining,prior.remaining-1);assert.equal(s.actors.a.living.health.hp,prior.hp);assert.equal(damage.hpDelta,-combat.offense.potentialDamage);assert.equal(s.actors.c.living.health.hp,100-combat.offense.potentialDamage);assert.equal(s.transmutation.c,undefined);validateTransmutation(s);
});


test('earned Genesis endurance form funds local movement, expends actual form use and respects expiry',()=>{
 const s=prepareXIII(extended());s.embodiedAscension=true;s.revision=0;Object.assign(s.actors.a.living.health,{stamina:100,maxStamina:100});s.actors.a.combatCoordinates={location:'garden',x:0,y:0};
 // Existing form has already proved metamorphosis; renew only through
 // native activation if its duration was consumed by further training.
 if(m(s).form.until<=s.time||!m(s).form.remaining){refill(s);act(s,form);}
 const context={actorId:'a',description:'Known corridor',dc:1,cost:1,seconds:2,uses:1,requiresKnowledge:[],successFacts:[]},combat={kind:'reposition',from:{x:0,y:0},to:{x:60,y:0},requires:['movement'],repeatable:true};
 s.targets.walk={location:'garden',progress:0,context,combat};s.targets.dash={location:'garden',progress:0,context,combat:{...combat,reinforcement:true},transmutationUse:{law:'lt',application:'metamorphic'}};
 validateCombat(s);const request={actorId:'a',intent:'attempt',targetId:'dash'},native=plan(s,s.targets.dash),p=prepareCombat(s,request,s.targets.dash,2,{transmutation:native}),ordinary=prepareCombat(s,{...request,targetId:'walk'},s.targets.walk,2);
 assert.equal(p.reason,undefined);assert.equal(p.reinforcement.form,'endurance');assert.ok(p.seconds<ordinary.seconds);
 const expired=structuredClone(s);expired.transmutation.a.form.until=expired.time+2;const expiredNative=plan(expired,expired.targets.dash);assert.equal(prepareCombat(expired,request,expired.targets.dash,2,{transmutation:expiredNative}).reason,'combat-reinforcement-expiring');
 const before={gcu:m(s).gcu,metabolic:m(s).metabolic,remaining:m(s).form.remaining};
 s.time+=p.seconds;applyTransmutation(s,request,native,true);const moved=applyReposition(s,request,p,true);
 assert.equal(moved.moved,true);assert.equal(s.actors.a.combatCoordinates.x,60);assert.equal(m(s).gcu,before.gcu-6);assert.equal(m(s).metabolic,before.metabolic-2);assert.equal(m(s).form.remaining,before.remaining-1);assert.equal(m(s).proofs.length,12);validateTransmutation(s);
});


// These disposable combat openings are earned through the same native
// preparation and application owners as the existing advanced trajectory.
// No rank, form, proof or HP capacity is assigned by the combat test.
function earnedCombatOpening(mode,current=false){
 const seed=extended(current);seed.embodiedAscension=true;
 const s=prepareXII(seed,mode),activation=t('activate-metamorphosis',{subject:forms[mode]});
 act(s,activation);act(s,use('metamorphic'));refill(s);
 assert.equal(m(s).proofs.length,12);
 // A matched specimen deliberately branches the same attained training
 // opening; terminate its old symbiosis through the existing owner.
 const peer=structuredClone(s);act(peer,t('withdraw-symbiosis',{subject:'b'}));refill(peer);
 const state={...fixture('genesis-calibration-'+mode),...s,world:emptyWorld('gm'),targets:{},history:{},revision:0,time:Math.max(s.time,peer.time,m(s).form.until,m(peer).form.until)+1};
 delete state.genesisSites;delete state.goods.stocks.grove;
 for(const [id,actor] of Object.entries(state.actors)){
  actor.controller=id==='a'?'player':'partner';actor.attribute=50;actor.proficiency=0;actor.knowledge=[];
  actor.living={...ordinaryHuman(id==='a'?'Genesis practitioner':'Symbiotic partner'),...actor.living};
 }
 state.actors.c={...peer.actors.a,controller:'defender',attribute:50,proficiency:0,knowledge:[],living:{...ordinaryHuman('Matched practitioner'),...peer.actors.a.living}};
 state.transmutation.c=peer.transmutation.a;state.goods.stocks.c=peer.goods.stocks.a;
 state.actors.d={controller:'mortal',location:'garden',mana:0,attribute:10,proficiency:0,knowledge:[],living:ordinaryHuman('Ordinary opponent')};
 state.goods.stocks.d={};
 const ctx=(actorId,seconds=2,cost=1)=>({actorId,description:'Controlled local combat encounter',dc:1,cost,seconds,uses:1,requiresKnowledge:[],successFacts:[]});
 const strike=(actorId,opponent,extra={},paid=false)=>({location:'garden',progress:0,context:ctx(actorId),combat:{kind:'strike',opponent,damage:12,damageKind:'kinetic',repeatable:true,...extra},...(paid?{transmutationUse:{law:'lt',application:'metamorphic'}}:{})});
 for(const [id,other] of [['a','c'],['c','a']]){
  state.targets['activate-'+id]=structuredClone(activation);
  state.targets['adapt-'+id]=adapt(mode);
  state.targets['plain-'+id]=strike(id,other);
  state.targets['powered-'+id]=strike(id,other,{reinforcement:true},true);
  state.targets['breathe-'+id]={location:'garden',progress:0,context:ctx(id,10,0),combat:{kind:'recover',repeatable:true}};
 }
 state.targets.mortal=strike('a','d',{reinforcement:true},true);
 state.targets.wound=strike('c','a',{damage:18,injury:{site:pairs[mode][0],description:'Damaged integrated organ',blocks:['reinforcement']}});delete state.targets.wound.combat.repeatable;
 validate(state);return state;
}
const combatReq=(s,id,k,intent='attempt')=>({requestId:'enc-'+s.revision+'-'+k,campaignId:s.campaignId,rulesVersion:s.rulesVersion,expectedRevision:s.revision,actorId:id,targetId:k,intent});
const combatAct=(s,id,k,intent='attempt')=>resolve(s,combatReq(s,id,k,intent),s.actors[id].controller);
function committed(s,id,k,intent='attempt'){
 const req=combatReq(s,id,k,intent),out=resolve(s,req,s.actors[id].controller);assert.equal(out.result.status,'committed',JSON.stringify(out.result));validate(out.state);assert.deepEqual(resolve(out.state,req,s.actors[id].controller),out);return out;
}
test('earned Genesis endurance can enhance an ordinary known route through freeform composition',async()=>{
 const {inspectCombatComposition}=await import('./engine.mjs');
 let s=earnedCombatOpening('environment');
 s.actors.a.combatCoordinates={location:'garden',x:0,y:0};
 const context={actorId:'a',description:'Known corridor',dc:1,cost:1,seconds:2,uses:1,requiresKnowledge:[],successFacts:[]};
 s.targets.walk={location:'garden',progress:0,context,combat:{kind:'reposition',from:{x:0,y:0},to:{x:60,y:0},requires:['movement'],repeatable:true}};
 s.targets.formUse={location:'garden',progress:0,context:structuredClone(context),transmutationUse:{law:'lt',application:'metamorphic'}};
 const composition={movement:{template:'walk',to:{x:30,y:0},nativeApplication:'formUse'}};
 const inspect=(state,spec=composition)=>inspectCombatComposition(state,'a','player',spec);
 validate(s);assert.equal(inspect(s).ready,false);
 const activated=committed(s,'a','activate-a','cultivate-transmutation');assert.equal(activated.result.success,true);s=activated.state;
 const snapshot=JSON.stringify(s),preview=inspect(s);assert.equal(preview.ready,true,JSON.stringify(preview));assert.equal(JSON.stringify(s),snapshot);
 assert.equal(inspect(s,{movement:{...composition.movement,to:{x:30,y:1}}}).ready,false);
 const drained=structuredClone(s);drained.transmutation.a.gcu=0;assert.equal(inspect(drained).ready,false);
 const expired=structuredClone(s);expired.time=expired.transmutation.a.form.until;assert.equal(inspect(expired).ready,false);
 const req={...combatReq(s,'a',preview.targetId),inputs:preview.inputs},out=resolve(s,req,'player');
 assert.equal(out.result.status,'committed',JSON.stringify(out.result));assert.equal(out.result.success,true);
 assert.equal(out.result.combat.reinforcement.form,'endurance');assert.equal(out.result.transmutation.gcuDelta,-6);assert.equal(out.result.transmutation.metabolicDelta,-2);
 assert.equal(out.result.manaDelta,-1);assert.equal(out.state.actors.a.mana,s.actors.a.mana-1);
 // Partial travel along a costly ordinary route still pays its physical
 // effort floor even when the attached application has no mana cost.
 const free=structuredClone(s);free.actors.a.mana=0;free.targets.formUse.context.cost=0;
 free.targets.walk.context.cost=60;free.actors.a.living.health.stamina=free.actors.a.living.health.maxStamina;
 const zero=inspect(free);assert.ok(zero.ready,JSON.stringify(zero));
 const request={...combatReq(free,'a',zero.targetId),inputs:zero.inputs},moved=resolve(free,request,'player');
 assert.equal(moved.result.manaDelta,0);assert.equal(moved.state.actors.a.mana,0);
 assert.equal(moved.result.staminaDelta,-30);assert.equal(moved.result.transmutation.gcuDelta,-6);
 assert.equal(moved.state.actors.a.combatCoordinates.x,30);assert.deepEqual(resolve(moved.state,request,'player'),moved);
 assert.equal(out.state.transmutation.a.form.remaining,s.transmutation.a.form.remaining-1);
 assert.equal(out.state.actors.a.combatCoordinates.x,30);assert.equal(out.state.transmutation.a.proofs.length,12);
 assert.deepEqual(out.state.targets.walk,s.targets.walk);assert.deepEqual(out.state.targets.formUse,s.targets.formUse);
 validate(out.state);assert.deepEqual(resolve(out.state,req,'player'),out);
});

test('direct earned Genesis combat consumes the active form and native reserves without authored metamorphic combat',async()=>{
 const {inspectCombatComposition}=await import('./engine.mjs');let s=earnedCombatOpening('kinetic');delete s.targets['powered-a'];delete s.targets.mortal;s.actors.a.attribute=1000;
 const strike={genesisCombat:{opponent:'c',tempo:'quick',investment:1}},ward={genesisCombat:{investment:1}},inspect=(state,choice)=>inspectCombatComposition(state,'a','player',choice);
 assert.equal(inspect(s,strike).ready,false);assert.equal(inspect(s,ward).ready,false);
 s=committed(s,'a','activate-a','cultivate-transmutation').state;
 const cp=inspect(s,strike),wp=inspect(s,ward);assert.equal(cp.ready,true,JSON.stringify(cp));assert.equal(wp.ready,true,JSON.stringify(wp));assert.equal(inspect(s,{genesisCombat:{...strike.genesisCombat,opponent:'unknown'}}).ready,false);
 const breathless=structuredClone(s);breathless.actors.a.living.health.stamina=0;assert.equal(inspect(breathless,ward).reason,'stamina');assert.equal(inspect(breathless,strike).reason,'stamina');
 const depleted=structuredClone(s);depleted.transmutation.a.gcu=0;assert.equal(inspect(depleted,strike).reason,'genesis-charge');const exhausted=structuredClone(s);exhausted.transmutation.a.metabolic=0;assert.equal(inspect(exhausted,ward).reason,'metabolic-reserve');const expired=structuredClone(s);expired.time=expired.transmutation.a.form.until;assert.equal(inspect(expired,strike).ready,false);
 for(const [p,isGuard] of [[cp,false],[wp,true]]){const req={...combatReq(s,'a',p.targetId),inputs:p.inputs},out=resolve(s,req,'player');assert.equal(out.result.status,'committed',JSON.stringify(out.result));assert.equal(out.result.success,true,JSON.stringify(out.result));assert.equal(out.result.transmutation.gcuDelta,-6);assert.equal(out.result.transmutation.metabolicDelta,-2);assert.equal(out.state.transmutation.a.form.remaining,s.transmutation.a.form.remaining-1);assert.equal(out.state.transmutation.a.proofs.length,12);assert.equal(out.result.staminaDelta,-Math.ceil((isGuard?5:2)*(embodiedCapability(s,'a').force+9)/10));assert.equal(out.state.actors.a.living.health.stamina,s.actors.a.living.health.stamina+out.result.staminaDelta);if(isGuard){assert.equal(out.state.actors.a.combatGuard.counter.system,'transmutation');assert.equal(out.state.actors.a.combatGuard.counter.against,'kinetic');}else assert.equal(out.result.combat.opponent,'c');validate(out.state);assert.deepEqual(resolve(out.state,req,'player'),out);}
});

test('an attained Genesis practitioner renews adaptation and metamorphosis without a training venue',async()=>{
 const {nativeProgressionOptions}=await import('./engine.mjs');
 let s=earnedCombatOpening('kinetic');
 for(const id of Object.keys(s.targets))if(['activate-metamorphosis','activate-adaptation'].includes(s.targets[id].transmutation?.kind))delete s.targets[id];
 s.actors.a.attribute=1000;
 const before=structuredClone(s);
 for(const kind of ['activate-adaptation','activate-metamorphosis']){
  const snapshot=JSON.stringify(s),opt=nativeProgressionOptions(s,'a','player').find(x=>x.kind===kind);
  assert.ok(opt,kind);assert.equal(opt.seconds,6);assert.equal(JSON.stringify(s),snapshot);
  const r=committed(s,'a',opt.targetId,opt.intent);assert.equal(r.result.success,true,JSON.stringify(r.result));
  const old=s.transmutation.a,n=r.state.transmutation.a,adapt=kind==='activate-adaptation';
  assert.equal(r.state.time,s.time+6);assert.equal(r.state.actors.a.mana,s.actors.a.mana-opt.manaCost);
  assert.equal(old.gcu-n.gcu,adapt?12:24);assert.ok(n.metabolic<old.metabolic);assert.ok(n.strain>old.strain);
  assert.equal(adapt?n.adaptation.uses:n.form.remaining,3);assert.equal(adapt?n.adaptation.until:n.form.until,r.state.time+(adapt?90:120));
  assert.deepEqual(n.proofs,old.proofs);assert.deepEqual(n.integrated,old.integrated);assert.deepEqual(n.bond,old.bond);
  s=r.state;assert.ok(!nativeProgressionOptions(s,'a','player').some(x=>x.kind===kind));
 }
 const empty=structuredClone(before);empty.transmutation.a.gcu=0;
 assert.ok(!nativeProgressionOptions(empty,'a','player').some(x=>['activate-adaptation','activate-metamorphosis'].includes(x.kind)));
 const injured=structuredClone(before);injured.actors.a.living.health.injuries.push({id:'broken-bone',site:'bone',description:'Broken bone'});
 assert.ok(!nativeProgressionOptions(injured,'a','player').some(x=>['activate-adaptation','activate-metamorphosis'].includes(x.kind)));
});
test('one earned Genesis kinetic area application pays body effort and native reserves once across two opponents',()=>{
 let s=earnedCombatOpening('kinetic');s=committed(s,'a','activate-a','cultivate-transmutation').state;s.actors.a.attribute=1000;
 const source=s.targets['plain-a'];
 s.targets.sweep={location:source.location,progress:0,context:{...source.context,seconds:5},transmutationUse:{law:'lt',application:'metamorphic'},combat:{kind:'area',opponents:['c','d'],damage:2,damageKind:'kinetic',scaling:'native',tempo:'committed',repeatable:true}};
 validate(s);
 const empty=structuredClone(s);empty.actors.a.living.health.stamina=0;const blocked=combatAct(empty,'a','sweep');assert.equal(blocked.result.reason,'stamina');assert.equal(blocked.state,empty);
 const out=committed(s,'a','sweep');assert.equal(out.result.success,true,JSON.stringify(out.result));assert.equal(out.result.combat.impacts.length,2);
 const effort=Math.ceil(5*(embodiedCapability(s,'a').force+9)/10);assert.ok(effort>5);
 assert.equal(out.result.staminaDelta,-effort);assert.equal(out.result.transmutation.gcuDelta,-6);assert.equal(out.result.transmutation.metabolicDelta,-2);assert.equal(out.state.transmutation.a.form.remaining,s.transmutation.a.form.remaining-1);
 assert.equal(out.state.actors.a.living.health.stamina,s.actors.a.living.health.stamina-effort);assert.equal(out.state.time,s.time+5);
 for(const hit of out.result.combat.impacts)assert.equal(out.state.actors[hit.opponent].living.health.hp,s.actors[hit.opponent].living.health.hp-hit.damage);
 const choice={genesisCombat:{opponents:['c','d'],tempo:'committed',investment:1}},preview=inspectCombatComposition(s,'a','player',choice);
 assert.ok(preview.ready,JSON.stringify(preview));assert.equal(preview.preparedArea.contacts.length,2);
 assert.equal(s.targets[preview.targetId],undefined);
 assert.equal(inspectCombatComposition(s,'a','player',{genesisCombat:{...choice.genesisCombat,opponents:['c','unknown']}}).ready,false);
 assert.equal(inspectCombatComposition(s,'a','player',{genesisCombat:{...choice.genesisCombat,opponents:['c','c']}}).ready,false);
 const request={...combatReq(s,'a',preview.targetId),inputs:preview.inputs},composed=resolve(s,request,'player');
 assert.equal(composed.result.status,'committed',JSON.stringify(composed.result));assert.ok(composed.result.success);
 assert.equal(composed.result.transmutation.gcuDelta,-6);assert.equal(composed.result.transmutation.metabolicDelta,-2);
 assert.equal(composed.state.transmutation.a.form.remaining,s.transmutation.a.form.remaining-1);
 assert.equal(composed.result.combat.impacts.length,2);assert.equal(composed.result.staminaDelta,-effort);
 assert.deepEqual(resolve(composed.state,request,'player'),composed);validate(composed.state);
});

for(const mode of ['kinetic','magical'])test('earned Genesis '+forms[mode]+' resolves matched and unequal combat, spends form capacity and retains exhausted anatomy',ctx=>{
 let s=earnedCombatOpening(mode);
 for(const id of ['a','c']){const o=committed(s,id,'activate-'+id,'cultivate-transmutation');assert.equal(o.result.success,true);s=o.state;}
 const opening=structuredClone(s),body=embodiedCapability(s,'a'),hp=s.actors.a.living.health.maxHp;
 assert.ok(hp>100);assert.equal(body.force,embodiedCapability(s,'c').force);
 // Compose the same personally established native reinforcement into
 // an ordinary strike without authoring a separate action per opponent.
 const composition={unarmed:{opponent:'c',tempo:'quick',nativeApplication:'powered-a'}};
 const inspect=(state,spec=composition)=>inspectCombatComposition(state,'a','player',spec);
 const snapshot=JSON.stringify(s),preview=inspect(s);assert.equal(preview.ready,true,JSON.stringify(preview));assert.equal(JSON.stringify(s),snapshot);
 assert.equal(inspect(s,{unarmed:{...composition.unarmed,nativeApplication:'powered-c'}}).ready,false);
 assert.equal(inspect(s,{unarmed:{...composition.unarmed,forceCap:1}}).ready,false);
 const drained=structuredClone(s);drained.transmutation.a.gcu=0;assert.equal(inspect(drained).ready,false);
 const composedRequest={...combatReq(s,'a',preview.targetId),inputs:preview.inputs},composed=resolve(s,composedRequest,'player');
 assert.equal(composed.result.status,'committed',JSON.stringify(composed.result));
 assert.equal(composed.result.combat.reinforcement.form,forms[mode]);
 assert.equal(composed.result.transmutation.gcuDelta,-6);assert.equal(composed.result.transmutation.metabolicDelta,-2);
 assert.equal(composed.state.transmutation.a.form.remaining,s.transmutation.a.form.remaining-1);
 assert.deepEqual(composed.state.targets['powered-a'],s.targets['powered-a']);validate(composed.state);assert.deepEqual(resolve(composed.state,composedRequest,'player'),composed);
 const ordinary=committed(s,'a','plain-a'),powered=committed(s,'a','powered-a'),effect=powered.result.combat.reinforcement;
 assert.equal(effect.form,forms[mode]);assert.equal(powered.result.transmutation.gcuDelta,-effect.gcuCost);assert.equal(powered.result.transmutation.metabolicDelta,-effect.metabolicCost);assert.equal(powered.state.transmutation.a.form.remaining,2);
 assert.equal(powered.result.combat.impact?.output??0,powered.result.combat.hit?12*(body.force+(effect.addedForce??0)):0);
 if(mode==='kinetic')assert.ok(effect.addedForce>0);else {assert.ok(effect.addedReflexes>0);assert.ok(powered.result.dc<ordinary.result.dc);}
 const weaker=structuredClone(s);weaker.actors.a.attribute=100;const unequal=committed(weaker,'a','mortal');assert.equal(unequal.result.success,true);assert.equal(unequal.state.actors.d.living.health.hp,0);
 const start=s.time,initialHp=s.actors.a.living.health.hp+s.actors.c.living.health.hp;let damage=0,hits=0,spent=0,stamina=0;
 // Equal attained specimens use their finite forms in alternation.
 // Short, controlled strikes avoid artificially large authored damage.
 for(let i=0;i<6;i++){
  const id=i%2?'c':'a',other=id==='a'?'c':'a',out=committed(s,id,'powered-'+id);
  assert.equal(out.state.transmutation[id].form.remaining,2-Math.floor(i/2));
  spent-=out.result.transmutation.gcuDelta;stamina-=out.result.staminaDelta;damage+=out.result.combat.damage;hits+=Number(out.result.combat.hit);
  assert.equal(out.state.actors[other].living.health.hp,s.actors[other].living.health.hp-out.result.combat.damage);s=out.state;
 }
 assert.ok(hits>0&&damage>0);assert.ok(s.actors.a.living.health.hp>0&&s.actors.c.living.health.hp>0);
 assert.equal(s.actors.a.living.health.hp+s.actors.c.living.health.hp,initialHp-damage);
 assert.equal(combatAct(s,'a','powered-a').result.reason,'genesis-capability');
 const exhausted=structuredClone(s);exhausted.transmutation.a.gcu=0;exhausted.transmutation.a.metabolic=0;assert.deepEqual(embodiedCapability(exhausted,'a'),body);
 const recovered=committed(exhausted,'a','breathe-a');assert.ok(recovered.result.staminaDelta>0);assert.equal(recovered.state.transmutation.a.gcu,0);assert.equal(recovered.state.transmutation.a.metabolic,0);
 // Actual delivered injury on an independently resolved branch interrupts
 // future activation/application without erasing attained development.
 const injury=structuredClone(opening);injury.actors.c.attribute=100;injury.actors.a.attribute=10;
 const hurt=committed(injury,'c','wound');assert.equal(hurt.result.success,true);assert.ok(hurt.result.combat.injury);assert.ok(hurt.state.actors.a.living.health.injuries.some(i=>i.site===pairs[mode][0]));assert.ok(['combat-capability','combat-reinforcement-capability','genesis-capability'].includes(combatAct(hurt.state,'a','powered-a').result.reason));
 // A delivered core-specific functional wound blocks the paid application,
 // but the same tag on an unrelated site cannot do so.
 const core=structuredClone(opening);core.actors.c.attribute=100;core.actors.a.attribute=10;
 core.targets.wound.combat.injury={site:'genesis-core',description:'Regulatory disruption',blocks:['genesis-regulation']};
 const damaged=committed(core,'c','wound');assert.equal(damaged.result.combat.injury,true);
 assert.equal(combatAct(damaged.state,'a','powered-a').result.reason,'combat-native-function-blocked');
 const unrelated=structuredClone(opening);
 unrelated.actors.a.living.health.injuries.push({id:'ordinary-wound',site:'arm',description:'Bruised arm',blocks:['genesis-regulation']});
 assert.equal(combatAct(unrelated,'a','powered-a').result.status,'committed');
 ctx.diagnostic('Genesis '+forms[mode]+' matched '+JSON.stringify({hp,force:body.force,hits,damage,spent,stamina,elapsed:s.time-start,remainingHp:{a:s.actors.a.living.health.hp,c:s.actors.c.living.health.hp},mortalDamage:unequal.result.combat.damage,injuryDamage:hurt.result.combat.damage,recovery:recovered.result.staminaDelta}));
});

test('prepared biological defence rechecks supporting organs and expiry before spending at impact',()=>{
 const s=prepareIX(extended(),'kinetic');refill(s);
 if(m(s).adaptation.until>s.time&&m(s).adaptation.uses)s.time=m(s).adaptation.until+1;
 act(s,adapt('kinetic'));const target={location:'garden',physical:{onSuccess:{damage:20,damageKind:'kinetic'}}},p=prepareBiologicalProtection(s,'a',target,2),physical=preparePhysical(s.actors.a,target,s.time,'impact');
 const healthy=structuredClone(s),before=m(healthy).gcu;healthy.time+=2;const paid=applyBiologicalProtection(healthy,'a',p,physical,true);assert.equal(paid.report.adaptation,'kinetic');assert.equal(m(healthy).gcu,before-2);
 const hurt=structuredClone(s);hurt.actors.a.living.health.injuries.push({id:'fracture',site:'bone',description:'Broken bone'});hurt.time+=2;
 const blocked=applyBiologicalProtection(hurt,'a',p,physical,true);assert.equal(blocked.report,undefined);assert.equal(m(hurt).gcu,m(s).gcu);assert.equal(m(hurt).adaptation.uses,m(s).adaptation.uses);
 const expired=structuredClone(s);expired.time=m(s).adaptation.until+1;const late=applyBiologicalProtection(expired,'a',p,physical,true);assert.equal(late.report.adaptation,undefined);assert.equal(m(expired).gcu,m(s).gcu);
});


test('independently earned High Sage and Genesis regulation exchange native attacks, exhaust biological adaptation and resolve an NPC interruption',ctx=>{
 let s=earnedCombatOpening('magical');
 const startMage=arcaneSetup();startMage.embodiedAscension=true;
 const mage=arcaneFill(arcaneStep(arcaneProof(arcaneReady(10,startMage),10),'circle-10'));
 assert.equal(mage.arcane.a.circle,10);
 s.world=structuredClone(mage.world);s.revision=mage.revision;s.arcaneLaws=mage.arcaneLaws;s.arcaneSpells=mage.arcaneSpells;s.arcane={d:mage.arcane.a};
 s.actors.d={...mage.actors.a,controller:'mage',location:'garden',attribute:50,proficiency:0};s.actors.d.living.name='High Sage';
 s.time=Math.max(s.time,mage.time)+120;
 s.actors.d.combatCoordinates={location:'garden',x:1,y:0};s.actors.a.combatCoordinates={location:'garden',x:0,y:0};
 const body=embodiedCapability(s,'a'),mageBody=embodiedCapability(s,'d');
 assert.equal(body.force,mageBody.force);assert.equal(s.actors.a.living.health.maxHp,s.actors.d.living.health.maxHp);
 const context=(actorId,seconds,cost)=>({actorId,description:'Local cross-discipline exchange',dc:1,cost,seconds,uses:1,requiresKnowledge:[],successFacts:[]});
 const cast=(damage,seconds)=>({location:'garden',progress:0,context:context('d',seconds,0),combat:{kind:'strike',opponent:'a',damage,damageKind:'magical',scaling:'native',repeatable:true},arcaneUse:{spell:'spell-5',application:'heat'}});
 s.targets.cast=cast(10,5);s.targets.probe={...cast(1,1),context:context('d',1,1),combat:{kind:'strike',opponent:'a',damage:1,damageKind:'magical',repeatable:true}};delete s.targets.probe.arcaneUse;
 s.targets.reply={location:'garden',progress:0,context:context('a',2,1),combat:{kind:'strike',opponent:'d',damage:12,damageKind:'kinetic',reinforcement:true,repeatable:true},transmutationUse:{law:'lt',application:'metamorphic'}};
 // Complete native activation before handing the practitioner to autonomous
 // control. A previous real contact, not hidden rank, establishes awareness.
 s=committed(s,'a','activate-a','cultivate-transmutation').state;
 s=committed(s,'a','adapt-a','cultivate-transmutation').state;
 s.actors.a.controller='world';s.actors.a.agency={personality:{ambition:90,diligence:60,caution:10,compassion:10,sociability:10},relationships:{},goals:[{id:'metamorphic-reply',intent:'attempt',targetId:'reply',motive:'survival',priority:60,repeat:true,done:false}],memory:[],consents:[],shareable:[],carePolicy:'open',routine:{interval:1,nextAt:0},combatTactics:true};
 s=committed(s,'d','probe').state;validate(s);
 const opening=structuredClone(s),start=s.time;let exchanges=0,adaptations=0,damage=0;
 // A direct native metamorphic strike is the same owned transaction as
 // reinforcement, not a privileged later contact. Put Genesis in the
 // initiating position so the independently selected Arcane reply must
 // protect its already committed metabolic and regulatory capacity.
 {
  // Regulation is not a direct physical amplification form. Use a
  // separately earned current-law resilience body and current-law mage;
  // the original magical-regulation trajectory below is left intact.
  let duel=earnedCombatOpening('kinetic',true);
  const nativeMage=arcaneFill(arcaneStep(arcaneProof(arcaneReady(10,arcaneSetup(3,undefined,true)),10),'circle-10'));
  duel.world=structuredClone(nativeMage.world);duel.revision=nativeMage.revision;duel.arcaneLaws=nativeMage.arcaneLaws;duel.arcaneSpells=nativeMage.arcaneSpells;duel.arcane={d:nativeMage.arcane.a};
  duel.actors.d={...nativeMage.actors.a,controller:'world',location:'garden',attribute:100,proficiency:0,combatCoordinates:{location:'garden',x:1,y:0}};
  duel.actors.a.controller='player';delete duel.actors.a.agency;duel.actors.a.combatCoordinates={location:'garden',x:0,y:0};
  duel.time=Math.max(duel.time,nativeMage.time)+120;
  duel.actors.d.agency={personality:{ambition:90,diligence:60,caution:10,compassion:20,sociability:10},relationships:{},goals:[],memory:[],consents:[],shareable:[],carePolicy:'never',routine:{interval:1,nextAt:0},combatTactics:true};
  duel.actors.a.attribute=100;duel.actors.d.attribute=100;
  // Disposable encounter opens with rested bodies, not training exhaustion.
  for(const id of ['a','d'])duel.actors[id].living.health.stamina=duel.actors[id].living.health.maxStamina;
  duel=committed(duel,'a','activate-a','cultivate-transmutation').state;
  duel=committed(duel,'a','adapt-a','cultivate-transmutation').state;
  duel.targets.cast=cast(10,5);
  duel.world.entities['genesis-mage']={kind:'person',name:'Known High Sage',summary:'Local opponent',links:[{kind:'actor',id:'d'}],revision:duel.revision};
  duel.world.facts['fact-genesis-mage']={entityId:'genesis-mage',kind:'fact',text:'Known High Sage',discovery:'narrative',revision:duel.revision};duel.actors.a.knowledge.push('fact-genesis-mage');
  duel.targets['genesis-observe']={location:'garden',progress:0,context:context('a',1,1),combat:{kind:'strike',opponent:'d',damage:1,damageKind:'kinetic',repeatable:true}};
  duel=committed(duel,'a','genesis-observe').state;
  for(const investment of [1,2]){
   const n=structuredClone(duel),native=n.transmutation.a;
   // Exactly enough for the selected release: passive biological
   // protection is still lawful, but cannot spend its committed charge.
   native.gcu=6*investment;native.metabolic=2*investment;
   const preview=inspectCombatComposition(n,'a','player',{genesisCombat:{opponent:'d',tempo:'committed',investment}});assert.ok(preview.ready,JSON.stringify(preview));
   n.targets.cast.context.seconds=preview.seconds;
   n.actors.d.agency.goals=[{id:'reciprocal-cast',intent:'attempt',targetId:'cast',motive:'survival',priority:100,repeat:true,done:false}];
   validate(n);
   const req={...combatReq(n,'a',preview.targetId),inputs:preview.inputs},out=resolveEncounter(n,req,'player'),after=out.state;
   assert.equal(out.result.status,'committed',JSON.stringify(out.result));assert.equal(out.result.combat.exchange?.simultaneous,true,JSON.stringify(out.result));
   assert.equal(out.result.combat.exchange.reaction.kind,'strike');assert.equal(after.time,n.time+preview.seconds);assert.equal(after.revision,n.revision+2);
   assert.equal(after.transmutation.a.gcu,0);assert.equal(after.transmutation.a.metabolic,0);assert.equal(after.transmutation.a.strain,native.strain+2*investment);
   assert.equal(after.transmutation.a.form.remaining,native.form.remaining-1);assert.equal(after.transmutation.a.adaptation.uses,native.adaptation.uses);
   assert.deepEqual(after.transmutation.a.proofs,native.proofs);assert.ok(after.actors.d.mana<n.actors.d.mana);
   assert.equal(after.actors.a.living.health.hp,n.actors.a.living.health.hp-out.result.combat.exchange.reaction.damage);
   const replay=resolveEncounter(after,req,'player');assert.deepEqual(replay.state,after);assert.deepEqual(replay.result,out.result);validate(after);
  }
 }
 // Normal resolver advances the actor-owned native adaptation. Encounter
 // resolver independently selects the earlier powered NPC contact.
 for(let i=0;i<3;i++){
  const req=combatReq(s,'d','cast'),out=resolveEncounter(s,req,'mage');
  assert.equal(out.result.status,'committed',JSON.stringify(out.result));validate(out.state);
  assert.equal(out.result.combat.exchange.reaction.kind,'strike');assert.equal(out.result.combat.exchange.reaction.at,s.time+2);
  assert.equal(out.state.transmutation.a.form.remaining,2-i);
  assert.equal(out.state.actors.d.mana,s.actors.d.mana+out.result.manaDelta);
  assert.ok(out.state.transmutation.a.gcu<=s.transmutation.a.gcu-6);
  if(out.result.combat.biologicalProtection?.adaptation){adaptations++;assert.equal(out.state.transmutation.a.adaptation.uses,s.transmutation.a.adaptation.uses-1);}
  damage+=out.result.combat.damage;exchanges++;
  const replay=resolveEncounter(out.state,req,'mage');assert.deepEqual(replay.state,out.state);assert.deepEqual(replay.result,out.result);assert.equal(replay.worldTurnsUsed??0,0);s=out.state;
 }
 assert.equal(exchanges,3);assert.ok(adaptations>0);assert.equal(s.transmutation.a.form.remaining,0);
 assert.ok(s.actors.a.living.health.hp>0&&s.actors.d.living.health.hp>0);
 const depleted=structuredClone(s);depleted.transmutation.a.gcu=0;depleted.transmutation.a.metabolic=0;
 assert.equal(embodiedCapability(depleted,'a').force,body.force);
 const interrupted=structuredClone(opening);interrupted.actors.d.living.health.hp=1;interrupted.actors.a.attribute=100;
 const req=combatReq(interrupted,'d','cast'),out=resolveEncounter(interrupted,req,'mage');
 assert.equal(out.result.status,'committed',JSON.stringify(out.result));assert.equal(out.result.combat.interrupted,'incapacitated');assert.equal(out.result.roll,null);assert.equal(out.result.combat.damage,0);assert.equal(out.state.actors.d.living.health.hp,0);assert.ok(out.result.manaDelta<0);const replay=resolveEncounter(out.state,req,'mage');assert.deepEqual(replay.state,out.state);assert.deepEqual(replay.result,out.result);assert.equal(replay.worldTurnsUsed??0,0);validate(out.state);
 ctx.diagnostic('High Sage vs Genesis regulation '+JSON.stringify({exchanges,adaptations,damage,elapsed:s.time-start,hp:{sage:s.actors.d.living.health.hp,genesis:s.actors.a.living.health.hp},remainingForm:s.transmutation.a.form.remaining,remainingAdaptation:s.transmutation.a.adaptation.uses,interruption:out.result.combat.interrupted}));
});

test('earned Genesis peers settle simultaneous metamorphic strikes and reactive adaptation without spending committed reserve',()=>{
 let s=earnedCombatOpening('kinetic');
 for(const id of ['a','c']){
  s=committed(s,id,'activate-'+id,'cultivate-transmutation').state;
  s=committed(s,id,'adapt-'+id,'cultivate-transmutation').state;
  s.actors[id].attribute=100;s.actors[id].combatCoordinates={location:'garden',x:id==='a'?0:1,y:0};
 }
 s.actors.c.controller='world';s.actors.c.agency={personality:{ambition:40,diligence:60,caution:20,compassion:20,sociability:10},relationships:{},goals:[],memory:[],consents:[],shareable:[],carePolicy:'open',routine:{interval:1,nextAt:0},combatTactics:true};
 // Observe actual earlier contact before an equal-time response.
 s=committed(s,'a','plain-a').state;
 s.actors.c.agency.goals=[{id:'reply',intent:'attempt',targetId:'powered-c',motive:'survival',priority:100,repeat:true,done:false}];
 for(const mode of ['funded','charge-limited','metabolic-limited','strain-limited']){
  const n=structuredClone(s),plans={};
  for(const id of ['a','c']){
   const native=n.transmutation[id],law=n.transmutationLaws[native.law],p=prepareTransmutation(n,{actorId:id},n.targets['powered-'+id]);assert.equal(p.reason,undefined);
   plans[id]=p;native.gcu=p.gcu+(mode==='charge-limited'?0:2);native.metabolic=p.metabolic+(mode==='metabolic-limited'?0:1);
   if(mode==='strain-limited')native.strain=law.strain-p.strain;
   assert.ok(prepareBiologicalProtection(n,id,{location:'garden'},2)?.adapt);
  }
  validate(n);const req=combatReq(n,'a','powered-a'),out=resolveEncounter(n,req,'player');
  assert.equal(out.result.status,'committed',JSON.stringify(out.result));assert.equal(out.result.combat.exchange?.simultaneous,true,JSON.stringify(out.result));
  const after=out.state;validate(after);assert.equal(after.time,n.time+2);assert.equal(after.revision,n.revision+2);
  for(const id of ['a','c']){
   const p=plans[id],before=n.transmutation[id],next=after.transmutation[id],hit=id==='a'?out.result.combat.exchange.reaction.hit:out.result.combat.hit;
   const defensive=before.adaptation.uses-next.adaptation.uses;
   assert.ok(defensive===0||defensive===1);if(mode!=='funded'||!hit)assert.equal(defensive,0,mode+' '+id);
   assert.equal(next.gcu,before.gcu-p.gcu-2*defensive);assert.equal(next.metabolic,before.metabolic-p.metabolic-defensive);assert.equal(next.strain,before.strain+p.strain+defensive);
   assert.equal(next.form.remaining,before.form.remaining-1);assert.deepEqual(next.proofs,before.proofs);
  }
  if(mode==='funded')assert.ok(['a','c'].some(id=>after.transmutation[id].adaptation.uses<n.transmutation[id].adaptation.uses));
  assert.deepEqual(resolveEncounter(after,req,'player'),{state:after,result:out.result});
 }
});

test('G01 current Genesis form investment and tissue recovery use actual paid GM actions',async ctx=>{
 const {runGmBatch,reconcileGmBatch}=await import('./gm-turn.mjs');
 const {currentRulesReason,nativeProgressionOptions}=await import('./engine.mjs');
 let s=earnedCombatOpening('kinetic','live');assert.equal(currentRulesReason(s),null);
 s.world.entities.peer={kind:'person',name:'Matched practitioner',summary:'Known local rival',links:[{kind:'actor',id:'c'}],revision:s.revision};s.world.facts['fact-peer']={entityId:'peer',kind:'fact',text:'Known opponent',discovery:'narrative',revision:s.revision};s.actors.a.knowledge.push('fact-peer');
 s.actors.a.attribute=100;s.actors.a.combatCoordinates={location:'garden',x:0,y:0};s.actors.c.combatCoordinates={location:'garden',x:1,y:0};
 const host=(n,action,worldTurns=0)=>{const batch={campaignId:n.campaignId,actorId:action.actorId,expectedRevision:n.revision,steps:[{principal:n.actors[action.actorId].controller,action,options:{worldTurns}}]},out=runGmBatch(n,batch);assert.equal(out.result.status,'committed',JSON.stringify(out.result));assert.deepEqual(reconcileGmBatch(out.state,batch,'gm').steps,out.result.steps);validate(out.state);return {state:out.state,result:out.state.history[action.requestId].result};};
 // Capacity is earned, not refilled on advancement. Recover bodily stamina
 // with the established breathing action before attempting large exertion.
 while(s.actors.a.living.health.stamina<10000){const old=s.actors.a.living.health.stamina;s=host(s,combatReq(s,'a','breathe-a')).state;assert.ok(s.actors.a.living.health.stamina>old);}
 const personalOpening=structuredClone(s);
 s=host(s,combatReq(s,'a','activate-a','cultivate-transmutation')).state;
 {
  const contact=structuredClone(personalOpening),a=contact.actors.a;
  a.controller='world';a.agency={personality:{ambition:100,diligence:100,caution:0,compassion:20,sociability:10},relationships:{},goals:[],memory:[],consents:[],shareable:[],carePolicy:'never',routine:{interval:1,nextAt:0},combatTactics:true};
  a.agency.combatStyle={name:'Living bulwark',methods:{},actions:{'prepare:transmutation:activate-metamorphosis':40}};
  a.living.health.stamina=a.living.health.maxStamina;contact.actors.c.attribute=1000;contact.actors.c.living.health.stamina=contact.actors.c.living.health.maxStamina;
  const threat=committed(contact,'c','plain-c').state;
  const cost=m(personalOpening).gcu-m(s).gcu;
  const decide=extra=>{
   const n=structuredClone(threat);m(n).gcu=cost+extra;
   return committed(n,'a','a','npc-turn');
  };
  // Even a practitioner who strongly prefers the form will keep that
  // charge if growth leaves one unit too little for an ordinary contact.
  const short=decide(63),funded=decide(64);
  assert.equal(short.result.combat?.kind,'strike');assert.equal(m(short.state).gcu,cost+63);
  assert.equal(funded.result.transmutation?.kind,'activate-metamorphosis');
  assert.equal(m(funded.state).gcu,64);assert.equal(m(funded.state).form.remaining,3);
 }
 const spec={genesisCombat:{opponent:'c',tempo:'quick',investment:1}},cast=(n,f)=>{
  const proposed={genesisCombat:{...spec.genesisCombat,investment:f}};
  const p=inspectCombatComposition(n,'a','player',proposed);assert.ok(p.ready,JSON.stringify(p));
  const out=host(n,{...combatReq(n,'a',p.targetId),inputs:p.inputs});assert.equal(out.result.success,true,JSON.stringify(out.result));
  assert.ok(!p.expenditure.some(x=>x.resource==='mana'));
  assert.equal(out.result.manaDelta,0);assert.equal(out.state.actors.a.mana,n.actors.a.mana);
  for(const [field,name,base] of [['gcu','GCU',6],['metabolic','metabolic',2]]){
   const amount=p.expenditure.find(x=>x.resource===name).amount;
   assert.ok(amount>base*f);assert.equal(out.result.transmutation[field+'Delta'],-amount);
   assert.equal(n.transmutation.a[field]-out.state.transmutation.a[field],amount);
   const poor=structuredClone(n);poor.transmutation.a[field]=amount-1;
   assert.equal(inspectCombatComposition(poor,'a','player',proposed).ready,false);
  }
  assert.equal(out.state.transmutation.a.form.remaining,n.transmutation.a.form.remaining-1);
  assert.equal(out.state.actors.c.living.health.hp,n.actors.c.living.health.hp-out.result.combat.damage);
  assert.equal(out.state.actors.a.living.health.stamina,n.actors.a.living.health.stamina+out.result.staminaDelta);return out;
 };
 // Once paid for, the body can still strike, intercept and reinforce at
 // zero mana. Each use pays the native quote and spends finite contacts.
 {
  const empty=structuredClone(s);empty.actors.a.mana=0;
  cast(empty,1);
  const allocation={focus:'defense',output:1,seconds:24};
  for(const choice of [{genesisCombat:{investment:1}},{reinforce:{genesis:true,...allocation}}]){
   const p=inspectCombatComposition(empty,'a','player',choice);assert.ok(p.ready,JSON.stringify({choice,p}));
   assert.ok(!p.expenditure.some(x=>x.resource==='mana'));
   const out=host(empty,{...combatReq(empty,'a',p.targetId),inputs:p.inputs});
   assert.ok(out.result.success,JSON.stringify(out.result));
   assert.equal(out.result.manaDelta,0);assert.equal(out.state.actors.a.mana,0);
   assert.ok(m(out.state).gcu<m(empty).gcu&&m(out.state).metabolic<m(empty).metabolic);
   assert.equal(m(empty).gcu-m(out.state).gcu,p.expenditure.find(x=>x.resource==='GCU').amount);
   assert.equal(m(empty).form.remaining-m(out.state).form.remaining,choice.reinforce?2:1);
  }
  // A deliberately priced registered application retains its actual price.
  const template={reinforce:{nativeApplication:'powered-a',...allocation}};
  assert.equal(inspectCombatComposition(empty,'a','player',template).ready,false);
  for(const cost of [0,1]){
   const n=structuredClone(empty);n.actors.a.mana=cost;n.targets['powered-a'].context.cost=cost;
   const p=inspectCombatComposition(n,'a','player',template);assert.ok(p.ready,JSON.stringify(p));
   const out=host(n,{...combatReq(n,'a',p.targetId),inputs:p.inputs});
   assert.equal(out.result.manaDelta,0-cost);assert.equal(out.state.actors.a.mana,0);
   assert.equal(n.actors.a.mana,cost);
  }
 }
 const ordinaryPlan=inspectCombatComposition(s,'a','player',{unarmed:{opponent:'c',tempo:'quick'}});assert.ok(ordinaryPlan.ready);const ordinary=host(s,{...combatReq(s,'a',ordinaryPlan.targetId),inputs:ordinaryPlan.inputs});
 const plain=cast(s,1),doubled=cast(s,2),invested=cast(s,3);assert.ok(plain.result.combat.offense.potentialDamage>ordinary.result.combat.impact.output,JSON.stringify({ordinary:ordinary.result.combat.impact.output,metamorphic:plain.result.combat.offense.potentialDamage}));assert.ok(invested.result.combat.offense.potentialDamage>doubled.result.combat.offense.potentialDamage&&doubled.result.combat.offense.potentialDamage>plain.result.combat.offense.potentialDamage);assert.ok(doubled.result.combat.damage>0&&invested.result.combat.damage>doubled.result.combat.damage);
 for(const key of ['gcuDelta','metabolicDelta']){
  const cost=action=>-action.result.transmutation[key];
  assert.ok(cost(doubled)>2*cost(plain));
  assert.ok(cost(invested)-cost(doubled)>cost(doubled)-cost(plain));
 }
 assert.ok(invested.result.combat.intrinsicProtection.absorbed>0);assert.ok(invested.result.combat.biologicalProtection.absorbed>0);
 // An authored structural form is established and used through the same
 // authenticated gameplay action owner. No pre-existing form is replaced.
 const design={id:'ivory-titan',owner:'a',name:'Ivory Titan',appearance:'Reinforced living bone',organs:['bone']};
 {
  const {dispatchGateway}=await import('./gateway.mjs');
  const {mkdtempSync,writeFileSync,readFileSync,rmSync}=await import('node:fs');
  const {tmpdir}=await import('node:os'),{join}=await import('node:path');
  const dir=mkdtempSync(join(tmpdir(),'elyndra-genesis-'));
  try{
   const scope={campaignId:personalOpening.campaignId,actorId:'a'},path=join(dir,scope.campaignId+'.json');
   const initial=JSON.stringify(personalOpening);writeFileSync(path,initial);
   const inspect=(x,principal='player')=>dispatchGateway(dir,principal,{...scope,intent:'gameplay-native-design',discipline:'transmutation',design:x});
   const {owner,...expression}=design,body={kind:'activate-metamorphosis',subject:'resilience',expression};
   const method={kind:'develop-personal-form',subject:expression.id,expression:{id:'ivory-flow',name:'Ivory Flow',organ:'bone',mode:'circulation'}};
   await assert.rejects(inspect(body,'outsider'),/unauthorized/);
   for(const other of [method,{...body,cost:0},{...body,expression:{...design,owner:'c'}},{...body,expression:{...design,organs:['brain']}}])assert.equal((await inspect(other)).ready,false);
   const seed=await inspect({kind:'grow-renewal-form',subject:'renewal-seed',expression});
   assert.ok(seed.ready,JSON.stringify(seed));assert.equal(seed.expenditure.find(x=>x.resource==='material').amount,4);
   const personal={name:'Ivory Titan',appearance:'Overlapping plates of living bone lock into a white mantle.',
    principle:'The mantle takes an impact before it reaches the body.',
    responses:[{id:'brace',name:'Close the ribs',shape:body}]};
   const brief=async(design,actorId='a')=>{
    const selection={scene:'combat',...(design?{manifestation:{discipline:'transmutation',design}}:{})};
    return (await dispatchGateway(dir,'gm',{...scope,actorId,intent:'gm-scene',selection})).manifestationGuide;
   };
   const plan=await inspect(personal);assert.ok(plan.ready,JSON.stringify(plan));
   assert.deepEqual((await brief(personal)).preview,plan);
   assert.equal((await brief({...personal,damage:999})).preview.ready,false);
   assert.equal(await brief(),undefined);
   assert.deepEqual(plan.expenditure,(await inspect(body)).expenditure);
   assert.equal(readFileSync(path,'utf8'),initial);
   const action={...combatReq(personalOpening,'a',plan.targetId,plan.intent),inputs:plan.inputs};
   const envelope={...scope,intent:'gameplay-turn',action,worldTurns:0};
   const turn=await dispatchGateway(dir,'player',envelope);assert.equal(turn.status,'committed',JSON.stringify(turn));
   const saved=readFileSync(path,'utf8'),after=JSON.parse(saved);validate(after);
   assert.deepEqual(await dispatchGateway(dir,'player',envelope),turn);assert.equal(readFileSync(path,'utf8'),saved);
   assert.equal(after.transmutation.a.form.signature,expression.id);assert.equal(after.transmutation.a.personalForms[expression.id].owner,'a');
   assert.equal(after.goods.stocks.a.biomass,personalOpening.goods.stocks.a.biomass-plan.expenditure.find(x=>x.resource==='material').amount);
   assert.equal(after.transmutation.a.gcu,personalOpening.transmutation.a.gcu-plan.expenditure.find(x=>x.resource==='GCU').amount);
   assert.equal(after.time,personalOpening.time+plan.seconds);
   assert.deepEqual(after.transmutation.a.proofs,personalOpening.transmutation.a.proofs);
   assert.equal((await inspect(body)).ready,false);assert.equal((await inspect(method)).ready,false);
   const offered=await dispatchGateway(dir,'player',{...scope,intent:'gameplay-progression'});
   assert.ok(offered.options.some(x=>x.kind==='dismiss-personal-form'&&x.subject===expression.id));
   const memory=offered.manifestations.find(x=>x.foundation.form==='personal');
   assert.equal(memory.name,personal.name);assert.deepEqual(memory.demonstrations,{brace:1});
   const known=await brief();
   assert.deepEqual(known.repertoire,[{name:personal.name,appearance:personal.appearance,principle:personal.principle,
    discipline:'transmutation',from:memory.foundation,techniques:[{response:'brace',name:'Close the ribs',demonstrations:1}]}]);
   const use={from:known.repertoire[0].from,response:known.repertoire[0].techniques[0].response};
   assert.equal((await brief(use)).preview.ready,false);
   assert.equal(await brief(undefined,'c'),undefined);
   assert.equal((await brief(use,'c')).preview.ready,false);
   assert.equal(readFileSync(path,'utf8'),saved);
   assert.equal((await inspect({from:memory.foundation})).ready,false);
   const anatomy=offered.manifestations.find(x=>x.foundation.id===expression.id);
   assert.deepEqual(anatomy.organs,expression.organs);assert.deepEqual(anatomy.witnessed,[]);
   assert.equal((await inspect({kind:method.kind,from:anatomy.foundation,expression:method.expression})).ready,false);
   await assert.rejects(dispatchGateway(dir,'outsider',{...scope,intent:'gameplay-progression'}),/unauthorized/);
   const dormant=structuredClone(after);dormant.time=dormant.transmutation.a.form.until;
   writeFileSync(path,JSON.stringify(dormant));
   const again=await inspect({from:memory.foundation});
   const dormantBytes=readFileSync(path,'utf8');
   const restored=await brief(use);
   assert.ok(restored.preview.ready);assert.deepEqual(restored.preview,await inspect(use));
   assert.equal(readFileSync(path,'utf8'),dormantBytes);
   assert.ok(again.ready,JSON.stringify(again));assert.deepEqual(again.expenditure,plan.expenditure);
   const renewed=await inspect({kind:body.kind,from:anatomy.foundation,expression:{}});
   assert.ok(renewed.ready,JSON.stringify(renewed));assert.deepEqual(renewed.expenditure,plan.expenditure);
   assert.deepEqual(renewed.inputs.genesisExpression.expression.organs,expression.organs);
  }finally{rmSync(dir,{recursive:true,force:true});}
 }
 personalOpening.targets['activate-personal']={...structuredClone(personalOpening.targets['activate-a']),progress:0,transmutation:{...personalOpening.targets['activate-a'].transmutation,expression:design}};
 validate(personalOpening);
 const active=host(personalOpening,combatReq(personalOpening,'a','activate-personal','cultivate-transmutation')),personal=active.state;
 // A living pair with one spare uses three sets of the 28 paired loci.
 assert.equal(personal.transmutation.a.form.until,personal.time+120);
 assert.equal(active.result.transmutation.gcuDelta,-(32+3*196));
 assert.equal(active.result.transmutation.metabolicDelta,-(8+3*14));
 // At another encounter the earlier expression remains registered.
 // Its missing stock must not conceal the ordinary earned body.
 {
  const lean=structuredClone(personal);lean.time=lean.transmutation.a.form.until;delete lean.goods.stocks.a.biomass;
  delete lean.targets['activate-a'];delete lean.targets['activate-c'];
  const openings=nativeProgressionOptions(lean,'a','player').filter(x=>x.kind==='activate-metamorphosis');
  assert.equal(openings.length,1);assert.equal(openings[0].expression,undefined);
  const plainBody=host(lean,combatReq(lean,'a',openings[0].targetId,openings[0].intent));
  assert.equal(plainBody.result.transmutation.gcuDelta,-(24+2*196));
  assert.equal(plainBody.state.transmutation.a.form.remaining,3);
  assert.equal(plainBody.state.transmutation.a.form.signature,undefined);
  assert.deepEqual(plainBody.state.transmutation.a.personalForms,personal.transmutation.a.personalForms);
 }
 for(const [resource,reason] of [['gcu','genesis-charge'],['metabolic','metabolic-reserve']]){
  const poor=structuredClone(personalOpening);
  poor.transmutation.a[resource]=-active.result.transmutation[resource+'Delta']-1;
  const bytes=JSON.stringify(poor),attempt=combatAct(poor,'a','activate-personal','cultivate-transmutation');
  assert.equal(attempt.result.reason,reason);assert.equal(attempt.state,poor);assert.equal(JSON.stringify(poor),bytes);
 }
 ctx.diagnostic(JSON.stringify({personalGrowth:active.result.transmutation,startingGCU:personalOpening.transmutation.a.gcu,startingMetabolism:personalOpening.transmutation.a.metabolic}));
 const conducted=cast(personal,1);
 assert.equal(conducted.result.transmutation.manifestationPresence.foundation,design.id);
 assert.equal(conducted.result.combat.domainContest?.attacking,'personal-genesis-form');
 assert.ok(conducted.result.combat.offense.potentialDamage>plain.result.combat.offense.potentialDamage);
 assert.deepEqual(conducted.state.transmutation.a.form.spares,['bone']);
 assert.deepEqual(conducted.state.transmutation.a.proofs,personal.transmutation.a.proofs);
 // Recovery is for the actually wounded peer, not a free reset of a duel.
 const hurt=invested.state,old=structuredClone(hurt.actors.c.living.health),before=structuredClone(hurt.transmutation.c),stock=hurt.goods.stocks.c.biomass;
 assert.ok(old.hp<s.actors.c.living.health.hp);const repair=nativeProgressionOptions(hurt,'c','defender').find(x=>x.kind==='reconstruct-tissue'&&x.amount===1);assert.ok(repair,JSON.stringify({old,before}));
 const healed=host(hurt,combatReq(hurt,'c',repair.targetId,repair.intent));assert.equal(healed.result.success,true);assert.ok(healed.result.transmutation.hpDelta>0);assert.equal(healed.state.actors.c.living.health.hp,old.hp+healed.result.transmutation.hpDelta);assert.equal(healed.state.goods.stocks.c.biomass,stock-healed.result.transmutation.consumed.amount);assert.deepEqual(healed.state.transmutation.c.proofs,before.proofs);
 ctx.diagnostic(JSON.stringify({unarmed:ordinary.result.combat.impact.output,ordinary:{output:plain.result.combat.offense.potentialDamage,damage:plain.result.combat.damage,gcu:-plain.result.transmutation.gcuDelta,metabolic:-plain.result.transmutation.metabolicDelta,stamina:-plain.result.staminaDelta},doubled:{output:doubled.result.combat.offense.potentialDamage,damage:doubled.result.combat.damage,gcu:-doubled.result.transmutation.gcuDelta},invested:{output:invested.result.combat.offense.potentialDamage,damage:invested.result.combat.damage,gcu:-invested.result.transmutation.gcuDelta,metabolic:-invested.result.transmutation.metabolicDelta,stamina:-invested.result.staminaDelta},repair:healed.result.transmutation}));
});

test('an actually applied cellular signature evolves into a regulated personal metamorphic form without granting or extending the form',async()=>{
 const {inspectGenesisMethod,inspectGenesisMethodApplication,view}=await import('./engine.mjs');
 let s=earnedCombatOpening('environment',true);s.actors.a.attribute=100;
 // Open the disposable encounter with the actually earned stamina capacity rested.
 // The preceding cultivation intentionally grows capacity without refilling it.
 s.actors.a.living.health.stamina=s.actors.a.living.health.maxStamina;
 const local=application=>({...use(application),context:{...use(application).context,description:'Controlled personal Genesis study'}});
 for(const [id,app] of [['cellular-study','cellular'],['cellular-work','cellular'],['metamorphic-study','metamorphic'],['metamorphic-work','metamorphic']])s.targets[id]=local(app);
 validate(s);s=committed(s,'a','cellular-study').state;
 const root={name:'Living loom',template:'cellular-study',node:'cellular-node-1',channel:'metabolic-channel-1',personal:true};
 const design=inspectGenesisMethod(s,'a','player',root);assert.ok(design.ready,JSON.stringify(design));
 const attempt=(preview)=>{const req={...combatReq(s,'a',preview.targetId),inputs:preview.inputs},out=resolve(s,req,'player');assert.equal(out.result.status,'committed',JSON.stringify(out.result));assert.equal(out.result.success,true,JSON.stringify(out.result));assert.deepEqual(resolve(out.state,req,'player'),out);s=out.state;validate(s);return out.result;};
 attempt(design);
 const child={...root,name:'Living loom incarnate',template:'metamorphic-study',evolves:design.methodId};
 assert.equal(inspectGenesisMethod(s,'a','player',child).ready,false);
 const practical=inspectGenesisMethodApplication(s,'a','player','cellular-work',design.methodId);assert.ok(practical.ready,JSON.stringify(practical));attempt(practical);
 s=committed(s,'a','activate-a','cultivate-transmutation').state;s=committed(s,'a','metamorphic-study').state;
 {const npc=structuredClone(s);npc.actors.a.controller='world';npc.actors.a.agency={personality:{ambition:90,diligence:80,caution:20,compassion:40,sociability:20},relationships:{},goals:[],memory:[],consents:[],shareable:[],carePolicy:'open'};
  const p=inspectGenesisMethod(npc,'a','gm',child);assert.ok(p.ready,JSON.stringify(p));const req={...combatReq(npc,'a',p.targetId),inputs:p.inputs},r=resolve(npc,req,'gm');assert.equal(r.result.success,true,JSON.stringify(r.result));assert.equal(r.result.transmutation.gcuDelta,-p.gcuCost);assert.deepEqual(resolve(r.state,req,'gm'),r);
  const use=inspectGenesisMethodApplication(r.state,'a','gm','metamorphic-work',p.methodId);assert.ok(use.ready,JSON.stringify(use));const a=resolve(r.state,{...combatReq(r.state,'a',use.targetId),inputs:use.inputs},'gm');assert.equal(a.result.success,true,JSON.stringify(a.result));assert.equal(a.result.personalExpression.practical,true);assert.equal(m(a.state).form.remaining,0);validate(a.state);}
 const next=inspectGenesisMethod(s,'a','player',child);assert.ok(next.ready,JSON.stringify(next));
 assert.equal(inspectGenesisMethod(s,'a','player',{...child,evolves:'original-genesis-unknown'}).ready,false);
 const {evolves,...unrelated}=child;assert.equal(inspectGenesisMethod(s,'a','player',unrelated).ready,false);
 assert.equal(inspectGenesisMethod(s,'a','player',{...child,node:'cellular-node-2'}).ready,false);
 const before={...m(s).form},cost=attempt(next);assert.equal(cost.transmutation.gcuDelta,-next.gcuCost);assert.equal(cost.transmutation.metabolicDelta,-next.metabolicCost);assert.equal(m(s).form.remaining,before.remaining-1);assert.equal(m(s).form.until,before.until);
 const rec=view(s,'a','player').personalGenesisExpressions.find(x=>x.id===next.methodId);assert.equal(rec.stage,'Evolved');assert.equal(rec.evolvesFrom,design.methodId);assert.equal(rec.application,'metamorphic');
 const expired=structuredClone(s);expired.time=m(expired).form.until;assert.equal(inspectGenesisMethodApplication(expired,'a','player','metamorphic-work',next.methodId).ready,false);
 const ordinary=plan(s,s.targets['metamorphic-work']),enhanced=inspectGenesisMethodApplication(s,'a','player','metamorphic-work',next.methodId);assert.ok(enhanced.ready,JSON.stringify(enhanced));assert.equal(enhanced.gcuCost,ordinary.gcu+3);assert.equal(enhanced.metabolicCost,ordinary.metabolic+1);assert.equal(enhanced.strain,Math.max(0,ordinary.strain-1));
 // Named metamorphic movement retains the endurance form, its finite
 // uses, and the corridor's authored geometry. No extra form is created.
 {
  const state=structuredClone(s);state.actors.a.combatCoordinates={location:'garden',x:0,y:0};
  state.targets['personal-route']={location:'garden',progress:0,context:{actorId:'a',description:'Known local passage',dc:1,cost:1,seconds:2,uses:1,requiresKnowledge:[],successFacts:[]},combat:{kind:'reposition',from:{x:0,y:0},to:{x:60,y:0},requires:['movement'],repeatable:true}};
  validate(state);
  const move={template:'personal-route',to:{x:30,y:0},nativeApplication:'metamorphic-work'},normal=inspectCombatComposition(state,'a','player',{movement:move}),named=inspectCombatComposition(state,'a','player',{movement:{...move,method:next.methodId}});
  assert.ok(normal.ready&&named.ready,JSON.stringify({normal,named}));
  assert.equal(inspectCombatComposition(state,'a','player',{movement:{...move,method:design.methodId}}).ready,false);
  const late=structuredClone(state);late.time=m(late).form.until;assert.equal(inspectCombatComposition(late,'a','player',{movement:{...move,method:next.methodId}}).ready,false);
  const run=p=>{const req={...combatReq(state,'a',p.targetId),inputs:p.inputs},out=resolve(state,req,'player');assert.equal(out.result.success,true,JSON.stringify(out.result));assert.deepEqual(resolve(out.state,req,'player'),out);validate(out.state);return out;};
  const base=run(normal),used=run(named);
  assert.equal(used.result.transmutation.gcuDelta,base.result.transmutation.gcuDelta-3);assert.equal(used.result.transmutation.metabolicDelta,base.result.transmutation.metabolicDelta-1);
  assert.equal(used.result.transmutation.strainDelta,base.result.transmutation.strainDelta-1);
  assert.equal(used.state.actors.a.combatCoordinates.x,30);assert.equal(m(used.state).form.remaining,m(state).form.remaining-1);assert.equal(m(used.state).form.until,m(state).form.until);
  assert.equal(used.result.personalExpression.method,next.methodId);assert.equal(used.result.personalExpression.practical,true);
  assert.deepEqual(m(used.state).proofs,m(state).proofs);assert.deepEqual(used.state.targets['personal-route'],state.targets['personal-route']);
 }
 // Branch from the same earned form: one personal release, two contacts.
 {
  const state=structuredClone(s),choice={genesisCombat:{opponents:['c','d'],tempo:'committed',investment:1,method:next.methodId}};
  state.actors.a.mana=0;
  const full=inspectCombatComposition(state,'a','player',choice);
  const limitedChoice={genesisCombat:{...choice.genesisCombat,outputCap:5}};
  const limited=inspectCombatComposition(state,'a','player',limitedChoice);
  assert.ok(full.ready&&limited.ready,JSON.stringify({full,limited}));
  assert.deepEqual(limited.expenditure,full.expenditure);
  assert.equal(limited.preparedArea.output,5);
  assert.equal(limited.preparedArea.contacts.reduce((sum,x)=>sum+x.output,0),5);
  const cast=p=>{const q={...combatReq(state,'a',p.targetId),inputs:p.inputs},out=resolve(state,q,'player');assert.equal(out.result.status,'committed',JSON.stringify(out.result));assert.equal(out.result.success,true);validate(out.state);assert.deepEqual(resolve(out.state,q,'player'),out);return out;};
  const ordinary=cast(full),controlled=cast(limited);
  for(const out of [ordinary,controlled]){
   assert.equal(out.result.manaDelta,0);assert.equal(out.state.actors.a.mana,0);
  }
  assert.equal(controlled.result.combat.impacts.length,2);
  assert.ok(controlled.result.combat.impacts.reduce((sum,x)=>sum+x.damage,0)<=5);
  assert.equal(controlled.result.transmutation.gcuDelta,ordinary.result.transmutation.gcuDelta);
  assert.equal(controlled.result.transmutation.metabolicDelta,ordinary.result.transmutation.metabolicDelta);
  assert.equal(controlled.result.staminaDelta,ordinary.result.staminaDelta);
  assert.equal(m(controlled.state).form.remaining,m(state).form.remaining-1);
  assert.equal(m(controlled.state).form.until,m(state).form.until);
  assert.deepEqual(m(controlled.state).proofs,m(state).proofs);
  assert.equal(controlled.result.personalExpression?.method,next.methodId);
  assert.equal(inspectCombatComposition(state,'a','player',{genesisCombat:{...choice.genesisCombat,method:'unknown-method'}}).ready,false);
  assert.equal(inspectCombatComposition(expired,'a','player',limitedChoice).ready,false);
 }
 const deployed=attempt(enhanced);assert.equal(deployed.transmutation.gcuDelta,-enhanced.gcuCost);assert.equal(m(s).form.remaining,0);assert.equal(m(s).form.until,before.until);assert.equal(m(s).proofs.length,12);assert.equal(view(s,'a','player').personalGenesisExpressions.find(x=>x.id===next.methodId).practicalUses,1);
});

test('independent GM-portrayed Genesis teacher and pupil develop, exchange, learn and apply a nonpersonal method',async()=>{
 const {inspectGenesisMethod,inspectGenesisStudy,inspectGenesisMethodApplication,inspectFormulaShare,inspectFormulaOffers}=await import('./engine.mjs');
 const {genesisMethodProven}=await import('./transmutation-apex.mjs');
 let s=earnedCombatOpening('environment');
 const local=(actorId,description)=>({...use('cellular'),context:{...use('cellular').context,actorId,description}});
 s.actors.a.attribute=100;s.actors.c.attribute=100;
 s.targets['teacher-cellular']=local('a','Demonstrate a known cellular application');
 s.targets['learner-cellular']=local('c','Demonstrate independent cellular control');
 s.targets['learner-practical']=local('c','Apply cellular control to a separate local task');
 validate(s);
 s=committed(s,'a','teacher-cellular').state;s=committed(s,'c','learner-cellular').state;
 const perform=(actor,principal,p)=>{
  assert.ok(p.ready,JSON.stringify(p));
  const q={...combatReq(s,actor,p.targetId),requestId:'study-'+s.revision+'-'+actor,...(p.inputs?{inputs:p.inputs}:{})},out=resolve(s,q,principal);
  assert.equal(out.result.status,'committed',JSON.stringify(out.result));assert.equal(out.result.success,true,JSON.stringify(out.result));
  assert.deepEqual(resolve(out.state,q,principal),out);s=out.state;validate(s);return out.result;
 };
 const spec={name:'Patient cellular weave',template:'teacher-cellular',node:'cellular-node-1',channel:'metabolic-channel-1'};
 const agency=()=>({personality:{ambition:90,diligence:80,caution:20,compassion:40,sociability:20},relationships:{},goals:[],memory:[],consents:[],shareable:[],carePolicy:'open'});
 s.actors.a.controller='world';s.actors.a.agency=agency();validate(s);
 assert.throws(()=>inspectGenesisMethod(s,'a','player',spec),/unauthorized/);
 const design=inspectGenesisMethod(s,'a','gm',spec);
 const invalid=resolve(s,{...combatReq(s,'a',design.targetId),requestId:'unauthorized-teacher',inputs:design.inputs},'player');assert.equal(invalid.result.reason,'unauthorized');
 const taught=perform('a','gm',design);assert.equal(taught.transmutation.gcuDelta,-design.gcuCost);
 const method=design.methodId,manual='fact-'+method,proof=manual+'-proven',study={method,template:'learner-cellular'};
 s.actors.c.controller='world';s.actors.c.agency=agency();
 validate(s);
 assert.equal(inspectGenesisStudy(s,'c','gm',study).ready,false);
 perform('a','gm',inspectFormulaShare(s,'a','gm',{method,recipient:'c'}));
 assert.ok(!s.actors.c.knowledge.includes(manual));
 const [offer]=inspectFormulaOffers(s,'c','gm');assert.ok(offer);
 perform('c','gm',{...offer,ready:true});
 assert.ok(s.actors.c.knowledge.includes(manual));assert.ok(!s.actors.c.knowledge.includes(proof));
 assert.equal(genesisMethodProven(s,'c',method),false);
 assert.throws(()=>inspectGenesisStudy(s,'c','player',study),/unauthorized/);
 const before=structuredClone(s),p=inspectGenesisStudy(s,'c','gm',study);
 assert.ok(p.ready,JSON.stringify(p));assert.deepEqual(s,before);
 const unfunded=structuredClone(s);unfunded.transmutation.c.gcu=0;
 assert.equal(inspectGenesisStudy(unfunded,'c','gm',study).ready,false);
 const denied=resolve(s,{...combatReq(s,'c',p.targetId),requestId:'unauthorized-study',inputs:p.inputs},'player');
 assert.equal(denied.result.reason,'unauthorized');
 const result=perform('c','gm',p);
 assert.equal(result.transmutation.gcuDelta,-p.gcuCost);assert.equal(result.transmutation.metabolicDelta,-p.metabolicCost);
 assert.equal(s.transmutation.c.gcu,before.transmutation.c.gcu-p.gcuCost);
 assert.deepEqual(s.transmutation.a,before.transmutation.a);
 assert.deepEqual(s.transmutation.c.proofs,before.transmutation.c.proofs);
 assert.ok(genesisMethodProven(s,'c',method));
 assert.equal(inspectGenesisStudy(s,'c','gm',study).ready,false);
 const application=inspectGenesisMethodApplication(s,'c','gm','learner-practical',method);
 const applied=perform('c','gm',application);
 assert.equal(applied.transmutation.gcuDelta,-application.gcuCost);
 assert.equal(s.targets['learner-practical'].context.uses,0);
});

test('personal Genesis metamorphosis restores habitat capacity without creating populations or rebuilding terrain',async()=>{
 const {inspectGenesisMethod,inspectGenesisMethodApplication,nativeProgressionOptions}=await import('./engine.mjs');
 let s=earnedCombatOpening('environment',true);s.actors.a.attribute=100;
 const local=application=>({...use(application),context:{...use(application).context,description:'Controlled personal Genesis study'}});
 for(const [id,app] of [['cellular-study','cellular'],['cellular-work','cellular'],['metamorphic-study','metamorphic']])s.targets[id]=local(app);
 const attempt=p=>{assert.ok(p.ready,JSON.stringify(p));const req={...combatReq(s,'a',p.targetId),inputs:p.inputs},out=resolve(s,req,'player');assert.equal(out.result.success,true,JSON.stringify(out.result));s=out.state;validate(s);};
 s=committed(s,'a','cellular-study').state;
 const design={name:'Living loom',template:'cellular-study',node:'cellular-node-1',channel:'metabolic-channel-1',personal:true},root=inspectGenesisMethod(s,'a','player',design);attempt(root);attempt(inspectGenesisMethodApplication(s,'a','player','cellular-work',root.methodId));
 s=committed(s,'a','activate-a','cultivate-transmutation').state;s=committed(s,'a','metamorphic-study').state;
 const child=inspectGenesisMethod(s,'a','player',{...design,name:'Living loom incarnate',template:'metamorphic-study',evolves:root.methodId});attempt(child);
 const entity=(kind,name)=>({kind,name,summary:name,links:[],revision:s.revision}),fact=id=>({entityId:id,text:'Surveyed local geography',kind:'fact',discovery:'narrative',revision:s.revision});
 for(const [id,kind] of [['realm','realm'],['world1','world'],['region1','region']]){s.world.entities[id]=entity(kind,id);s.world.facts['fact-'+id]=fact(id);s.actors.a.knowledge.push('fact-'+id);}
 s.worldScopes={realm:{kind:'realm',fact:'fact-realm',resistance:0},world1:{kind:'world',parent:'realm',fact:'fact-world1',resistance:0},region1:{kind:'region',parent:'world1',fact:'fact-region1',resistance:0,locations:['garden'],terrainIntegrity:60}};
 s.biospheres={region1:{capacity:20,habitatMaximum:100,populations:{}}};
 validate(s);
 const before=structuredClone(s),choices=nativeProgressionOptions(s,'a','player').filter(x=>x.kind==='restore-habitat');
 const repair=choices.find(x=>x.subject==='region1'&&x.method===child.methodId&&x.amount===4);
 assert.ok(repair,JSON.stringify(choices));assert.equal(repair.source,'contextual');assert.deepEqual(s,before);
 const req=combatReq(s,'a',repair.targetId,'cultivate-transmutation');
 const expired=structuredClone(s);expired.time=m(expired).form.until;
 assert.equal(nativeProgressionOptions(expired,'a','player').some(x=>x.kind==='restore-habitat'),false);
 assert.equal(resolve(expired,combatReq(expired,'a',repair.targetId,'cultivate-transmutation'),'player').result.status,'rejected');
 const ignorant=structuredClone(s);ignorant.actors.a.knowledge=ignorant.actors.a.knowledge.filter(x=>x!=='fact-region1');
 assert.equal(nativeProgressionOptions(ignorant,'a','player').some(x=>x.kind==='restore-habitat'),false);
 const out=resolve(s,req,'player');assert.equal(out.result.success,true,JSON.stringify(out.result));assert.equal(out.state.biospheres.region1.capacity,40);assert.deepEqual(out.state.biospheres.region1.populations,{});assert.equal(out.state.worldScopes.region1.terrainIntegrity,60);assert.equal(out.state.transmutation.a.form.remaining,before.transmutation.a.form.remaining-1);assert.equal(out.state.transmutation.a.proofs.length,12);assert.equal(out.result.transmutation.scopeEffect.restored,20);assert.deepEqual(resolve(out.state,req,'player'),out);validate(out.state);
});

test('earned adaptive bloodline and cultivated structural manifestations oppose distinct native pressure without borrowing resources',async()=>{
 const {genesisHeritage}=await import('./transmutation-identity.mjs');
 const {adaptiveAuthority}=await import('./transmutation-middle.mjs');
 const {genesisManifestationPresence,replaceInjuredOrgan,genesisFormAuthority}=await import('./transmutation-advanced.mjs');
 const {localAuthorities,domainContest}=await import('./combat-domains.mjs');
 const seed=extended(true),heritage=genesisHeritage(),gift='primordial-adaptive-bloodline';
 seed.inheritanceCatalog=heritage.inheritanceCatalog;seed.supremeInheritances=heritage.supremeInheritances;
 seed.actors.a.living.development.constitutions.push({id:gift,nativeLaw:'transmutation-v1',origin:'inherited',lineage:gift,expression:'dormant'});
 validateTransmutation(seed);
 const s=prepareXII(seed,'kinetic'),base=t('activate-metamorphosis',{subject:'resilience'});
 act(s,base);act(s,use('metamorphic'));refill(s);
 const evolve=stage=>t('evolve-genesis-trait',{subject:gift,stage});
 act(s,t('awaken-genesis-trait',{subject:gift}));act(s,evolve(1));act(s,evolve(2));refill(s);
 assert.equal(m(s).proofs.length,12);assert.equal(adaptiveAuthority(s,'a','kinetic',2),0);
 const plain=structuredClone(s);delete m(plain).evolutions;plain.actors.a.living.development.constitutions=plain.actors.a.living.development.constitutions.filter(x=>x.id!==gift);
 act(plain,adapt('kinetic'));act(s,adapt('kinetic'));
 assert.equal(adaptiveAuthority(plain,'a','kinetic',2),3);
 assert.equal(adaptiveAuthority(s,'a','kinetic',2),5);
 assert.equal(adaptiveAuthority(s,'a','magical',2),0);
 assert.equal(adaptiveAuthority(s,'a','spiritual',2),0);
 const contact={location:'garden',combat:{damageKind:'kinetic'}},snap=JSON.stringify(s);
 assert.equal(domainContest(s,'b','a',contact,2,{system:'martial'},true).adjustment,5);
 assert.equal(domainContest(s,'a','b',contact,2,{system:'transmutation'},true),null);
 assert.equal(JSON.stringify(s),snap);
 for(const edit of [n=>{m(n).gcu=0;},n=>{m(n).metabolic=0;},n=>{m(n).adaptation.uses=0;},n=>{m(n).strain=l(n).strain;},n=>{n.actors.a.living.health.injuries.push({id:'bone-wound',site:'bone'});},n=>{n.time=m(n).adaptation.until;}]){
  const n=structuredClone(s);edit(n);assert.equal(adaptiveAuthority(n,'a','kinetic',2),0);
 }
 const before={gcu:m(s).gcu,metabolic:m(s).metabolic,uses:m(s).adaptation.uses};
 const incoming=hazard(s,'kinetic',100);
 assert.ok(incoming.result.report?.absorbed>0);
 assert.ok(m(s).gcu<before.gcu&&m(s).metabolic<before.metabolic);assert.equal(m(s).adaptation.uses,before.uses-1);
 s.time=Math.max(m(s).form.until,m(s).adaptation.until);refill(s);
 const expression={id:'iron-bloom',owner:'a',name:'Iron Bloom',appearance:'A lattice of living ivory and muscle',organs:['bone','bone']};
 const activate=t('activate-metamorphosis',{subject:'resilience',expression});act(s,activate);
 const formAuthority=state=>localAuthorities(state,'a','garden',2,'kinetic').find(x=>x.form==='personal-genesis-form');
 assert.ok(formAuthority(s)?.strength>0);const fresh=formAuthority(s).strength;
 const paid={...use('metamorphic'),combat:{damageKind:'kinetic'}};
 assert.equal(domainContest(s,'a','b',paid,2,{system:'transmutation'},true).adjustment,-fresh);
 const debit=plan(s,paid);assert.equal(debit.reason,undefined);
 assert.equal(domainContest(s,'a','b',paid,2,{system:'transmutation'},true,{transmutation:debit}).adjustment,-fresh);
 for(const changed of [{...debit,gcu:0},{...debit,metabolic:0},{...debit,presence:{...debit.presence,foundation:'wrong'}},{...debit,strain:l(s).strain+1}]){
  assert.equal(genesisFormAuthority(s,'a',2,paid,changed),0);
  assert.equal(domainContest(s,'a','b',paid,2,{system:'transmutation'},true,{transmutation:changed}),null);
 }
 assert.equal(domainContest(s,'a','b',{...paid,transmutationUse:{law:'lt',application:'cellular'}},2,{system:'transmutation'},true),null);
 assert.equal(localAuthorities(s,'a','garden',2,'magical').some(x=>x.form==='personal-genesis-form'),false);
 const health=s.actors.a.living.health;health.hp=health.maxHp;
 const wound={onSuccess:{damage:1,damageKind:'kinetic',injury:{site:'bone',description:'Fracture'}}};
 assert.equal(replaceInjuredOrgan(s,'a',wound,true).report.organ,'bone');
 assert.equal(genesisManifestationPresence(s,'a').control,3);
 assert.ok(formAuthority(s).strength>fresh);
 const witnessed=formAuthority(s).strength;
 const renewal=t('develop-personal-form',{subject:expression.id,expression:{id:'bone-renewal',name:'Ivory renewal',mode:'renewal',organ:'bone'}});
 const circulation=t('develop-personal-form',{subject:expression.id,expression:{id:'bone-circulation',name:'Ivory circulation',mode:'circulation',organ:'bone'}});
 act(s,renewal);act(s,circulation);
 s.actors.a.living.health.hp=s.actors.a.living.health.maxHp-1;
 act(s,t('use-personal-form',{subject:expression.id,method:'bone-renewal'}));
 assert.equal(genesisManifestationPresence(s,'a').control,4);
 assert.equal(formAuthority(s).strength,witnessed);
 assert.equal(genesisManifestationPresence(s,'a').tissuePercent,20);
 act(s,t('use-personal-form',{subject:expression.id,method:'bone-circulation'}));
 assert.ok(formAuthority(s).strength>witnessed);
 assert.equal(genesisManifestationPresence(s,'a').outputPercent,35);
 const uses=m(s).form.remaining,native=plan(s,use('metamorphic'));assert.equal(native.reason,undefined);
 act(s,use('metamorphic'),false);assert.equal(m(s).form.remaining,uses-1);
 assert.equal(m(s).personalForms[expression.id].applications['bone-circulation'].uses,1);
 const discarded=structuredClone(s);
 for(let i=0;i<uses-1;i++)act(discarded,use('metamorphic'));
 assert.equal(formAuthority(discarded),undefined);
 // All three contacts can be gone while the second bone is still real.
 const {npcDeployments}=await import('./personal-manifestations.mjs');
 const anatomy=state=>npcDeployments(state,'a').find(x=>x.discipline==='transmutation');
 assert.equal(anatomy(discarded).remaining,0);assert.deepEqual(anatomy(discarded).spares,['bone']);
 assert.equal(replaceInjuredOrgan(discarded,'a',wound,true).report.organ,'bone');
 assert.equal(anatomy(discarded),undefined);
 const spent=structuredClone(s);m(spent).form.spares=[];assert.equal(formAuthority(spent),undefined);
 validateTransmutation(s);
});
