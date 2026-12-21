import {test} from 'node:test';
import assert from 'node:assert/strict';
import {candidateCovenantLaw,covenantGrades,nexusCounts,registerCovenant,validateCovenant,validateCovenantTarget,prepareCovenant,applyCovenant,covenantView} from './covenant.mjs';
const a='a',b='spirit';
import {withCovenantIdentity as currentCovenantIdentity} from './covenant-identity.mjs';
import {withCovenantRefinement as currentCovenantRefinement} from './covenant-refinement.mjs';
import {growEmbodiedHealth,growEndurance} from './physical-health.mjs';
function setup(current=false){
 const actor=(knowledge)=>({location:'grove',mana:100000,knowledge,living:{health:{hp:100,maxHp:100,injuries:[]}}});
 const s={time:0,rng:1234,actors:{a:actor(['fact-pact','fact-pact2']),spirit:actor(['fact-spirit','fact-song','fact-private','fact-pact','fact-pact2'])},targets:{},world:{entities:{spirit:{kind:'spirit',links:[{kind:'actor',id:b}]},pact:{kind:'covenant'},pact2:{kind:'covenant'}},facts:{'fact-spirit':{entityId:'spirit',kind:'fact'},'fact-song':{entityId:'spirit',kind:'fact'},'fact-private':{entityId:'spirit',kind:'fact'},'fact-pact':{entityId:'pact',kind:'fact'},'fact-pact2':{entityId:'pact2',kind:'fact'}}}};
 s.actors.spirit.agency={shareable:['fact-song','fact-spirit']};
 const pact={law:'cv',initiator:a,spirit:b,fact:'fact-pact',duration:3600,terms:{initiator:3,spirit:4}};
 let law=withApexCovenant(withAdvancedCovenant(withIntermediateCovenant(candidateCovenantLaw())));
 if(current){s.embodiedAscension=true;law=currentCovenantRefinement(currentCovenantIdentity(law));for(const actor of Object.values(s.actors)){actor.mana=1000000;Object.assign(actor.living.health,{stamina:100,maxStamina:100});}}
 registerCovenant(s,{covenantLaws:{cv:law},covenantEnroll:{a:{law:'cv',talent:{group:'cv',disciplines:['covenant'],profile:'F'},...(current?{focus:'architecture'}:{})},spirit:{law:'cv',talent:{group:'spiritual',disciplines:['covenant'],profile:'F'},...(current?{focus:'communication'}:{})}},spirits:{spirit:{fact:'fact-spirit',axis:1,nature:'wind'}},covenantPacts:{pact,pact2:{...pact,fact:'fact-pact2'}}});validateCovenant(s);return s;
}
const t=(kind,extra={})=>({location:'grove',progress:0,covenant:{law:'cv',kind,seconds:8,dc:1,...extra}});
const p=(kind,subject='pact')=>t(kind,{subject});
const use={location:'grove',progress:0,context:{actorId:a,seconds:4,cost:2,dc:1,uses:1,requiresKnowledge:[],successFacts:[]},covenantUse:{law:'cv',pact:'pact'}};
const m=(s,x=a)=>s.covenant[x],v=(s,x=a)=>covenantView(s,x).covenant,plan=(s,x,who=a)=>prepareCovenant(s,{actorId:who},x);
function act(s,x,who=a,success=true){validateCovenantTarget(s,x);const q={actorId:who,targetId:Object.keys(s.targets).find(k=>s.targets[k]===x)},p=prepareCovenant(s,q,x);assert.equal(p.reason,undefined,JSON.stringify({target:x,who,p}));assert.ok(s.actors[who].mana>=p.action.cost);const before=s.embodiedAscension?structuredClone(s):null;s.actors[who].mana-=p.action.cost;s.time+=p.action.seconds;const r=applyCovenant(s,q,p,success);if(before){growEmbodiedHealth(before,s,who);growEndurance(before,s,who);}if(success&&p.travel)s.actors[who].location=p.travel.to;if(x.context&&q.targetId)s.targets[q.targetId]={...x,context:{...x.context,uses:x.context.uses-1}};validateCovenant(s);return r;}
function refill(s,who=a){while(m(s,who).strain)act(s,t('regulate',{amount:Math.min(4,Math.ceil(m(s,who).strain/3))}),who);while(m(s,who).cru<v(s,who).resonance.capacity){if(m(s,who).strain>=v(s,who).strain.maximum)act(s,t('regulate',{amount:4}),who);act(s,t('resonate',{amount:4}),who);}while(m(s,who).strain)act(s,t('regulate',{amount:Math.min(4,Math.ceil(m(s,who).strain/3))}),who);}
function open(s,k){refill(s);act(s,t('open-position',{subject:k}));}
function learn(s,k){refill(s);act(s,t('study',{subject:k,effort:6}));}
function perception(s){act(s,p('perceive-spirit',b));act(s,p('perceive-spirit',b),b);return s;}
function communionReady(s){perception(s);for(let j=1;j<=8;j++)open(s,'facet-'+j);learn(s,'communication');refill(s);return s;}
function commune(s){act(s,t('offer-communion',{subject:a,fact:'fact-song'}),b);act(s,p('receive-communion',b));return s;}
function attuneReady(s){commune(communionReady(s));for(let j=1;j<=8;j++)open(s,'axis-'+j);for(const j of [1,2,3,4,5,6,7,8,13])open(s,'channel-'+j);learn(s,'resonance');refill(s);return s;}
function bindingReady(s){attuneReady(s);act(s,p('attune-spirit',b));for(const j of [1,2,3,4,5,6,7,8,13])open(s,'node-'+j);open(s,'chamber-1');learn(s,'reciprocity');refill(s);refill(s,b);return s;}
function accepted(s){act(s,p('offer-pact'));act(s,p('accept-pact'),b);return s;}
function seal(s){accepted(s);act(s,p('seal-pact'));return s;}
function harmonyReady(s){seal(bindingReady(s));act(s,p('withdraw-pact'));for(let j=1;j<=8;j++)open(s,'link-'+j);learn(s,'harmony');refill(s);refill(s,b);return s;}
// Prepare harmony anatomy while first pact is withdrawn; second independent pact proves shared practice.
function completed(s){harmonyReady(s);act(s,p('offer-pact','pact2'));act(s,p('accept-pact','pact2'),b);act(s,p('seal-pact','pact2'));act(s,p('contribute-resonance','pact2'),b);act(s,p('contribute-resonance','pact2'));return s;}
const use2={...use,covenantUse:{law:'cv',pact:'pact2'}};

import {withIntermediateCovenant} from './covenant-middle.mjs';
const amend=k=>p(k,'pact2'),cooperative={...use2,covenantUse:{...use2.covenantUse,mode:'cooperative'}},projection={...use2,covenantUse:{...use2.covenantUse,mode:'projection'}},embodiment={...use2,covenantUse:{...use2.covenantUse,mode:'embodiment'}};
const auth=(target='cooperative',kind='authorize-technique',loc='grove')=>({...t(kind,{subject:'pact2',target}),location:loc});
const move={location:'hill',progress:0,travel:{to:'grove',cost:3,seconds:8,knowledge:'fact-route',requires:['walk']}};
function ext(current=false){const s=setup(current);s.targets={cooperative,projection,embodiment,route:move};return s;}
function openOnce(s,k){if(!m(s).open.includes(k))open(s,k);}
function readyVI(s){harmonyReady(s);for(let j=1;j<=96;j++)openOnce(s,'channel-'+j);for(let j=1;j<=144;j++)openOnce(s,'node-'+j);for(let j=1;j<=264;j++)openOnce(s,'link-'+j);for(let j=9;j<=12;j++)openOnce(s,'facet-'+j);
 refill(s);refill(s,b);act(s,p('offer-pact','pact2'));act(s,p('accept-pact','pact2'),b);act(s,p('seal-pact','pact2'));act(s,p('contribute-resonance','pact2'),b);act(s,p('contribute-resonance','pact2'));act(s,use2);for(let j=2;j<=12;j++)openOnce(s,'chamber-'+j);learn(s,'specificity');refill(s);refill(s,b);return s;}
function readyVII(s){readyVI(s);act(s,amend('propose-amendment'));act(s,amend('accept-amendment'),b);act(s,amend('seal-amendment'));learn(s,'coordination');refill(s);refill(s,b);return s;}
function readyVIII(s){readyVII(s);act(s,auth(),b);act(s,s.targets.cooperative);learn(s,'projection');refill(s);refill(s,b);s.actors.spirit.location='hill';return s;}
function readyIX(s){readyVIII(s);act(s,auth('projection','project-spirit','hill'),b);act(s,s.targets.projection);learn(s,'embodiment');refill(s);s.actors.spirit.location='grove';refill(s,b);s.actors.spirit.location='hill';s.actors.spirit.knowledge.push('fact-route');return s;}
function getPlan(s,target,who=a,key){return prepareCovenant(s,{actorId:who,targetId:key},target);}
const embody={...t('embody-spirit',{subject:'pact2',route:'route'}),location:'hill'};

import {withAdvancedCovenant} from './covenant-advanced.mjs';
const transform=p('transform-spirit','pact2'),integrate=p('integrate-spirit','pact2');
const network=k=>t(k,{subject:'chorus'}),permit=t('authorize-network',{subject:'chorus',target:'chorusUse'});
function cosmic(current=false){const s=ext(current);s.actors.fire={location:'grove',mana:100000,knowledge:['fact-fire','fact-pact3','fact-chorus'],living:{health:{hp:100,maxHp:100,injuries:[]}}};
 s.world.entities.fire={kind:'spirit',links:[{kind:'actor',id:'fire'}]};s.world.entities.pact3={kind:'covenant'};s.world.entities.chorus={kind:'covenant'};
 s.world.facts['fact-fire']={entityId:'fire',kind:'fact'};s.world.facts['fact-pact3']={entityId:'pact3',kind:'fact'};s.world.facts['fact-chorus']={entityId:'chorus',kind:'fact'};
 s.actors.a.knowledge.push('fact-fire','fact-pact3','fact-chorus');s.actors.spirit.knowledge.push('fact-chorus');
 registerCovenant(s,{covenantEnroll:{fire:{law:'cv',talent:{group:'fire',disciplines:['covenant'],profile:'F'},...(current?{focus:'communication'}:{})}},spirits:{fire:{fact:'fact-fire',axis:2,nature:'fire'}},covenantPacts:{pact3:{law:'cv',initiator:a,spirit:'fire',fact:'fact-pact3',duration:3600,terms:{initiator:2,spirit:2}}},covenantNetworks:{chorus:{law:'cv',owner:a,pacts:['pact2','pact3'],fact:'fact-chorus',location:'grove'}}});
 s.targets.chorusUse={...use2,context:{...use2.context},covenantUse:{law:'cv',network:'chorus',mode:'network'}};s.targets.fireUse={...use2,context:{...use2.context},covenantUse:{law:'cv',pact:'pact3'}};validateCovenant(s);return s;}
function readyX(s){readyIX(s);act(s,embody,b);refill(s,b);act(s,auth('embodiment'),b);act(s,embodiment);learn(s,'transformation');refill(s);refill(s,b);return s;}
function readyXI(s){readyX(s);act(s,transform,b);act(s,integrate);learn(s,'network');refill(s);refill(s,b);act(s,p('perceive-spirit','fire'),'fire');refill(s,'fire');act(s,p('offer-attunement',a),'fire');act(s,p('accept-attunement','fire'));act(s,p('offer-pact','pact3'));act(s,p('accept-pact','pact3'),'fire');act(s,p('seal-pact','pact3'));act(s,p('contribute-resonance','pact3'),'fire');act(s,p('contribute-resonance','pact3'));act(s,s.targets.fireUse);refill(s);refill(s,b);refill(s,'fire');return s;}
function readyXII(s){readyXI(s);act(s,network('join-network'),b);act(s,network('join-network'),'fire');act(s,network('form-network'));learn(s,'integration');refill(s);refill(s,b);refill(s,'fire');return s;}
const state=s=>s.covenantNetworks.chorus.state;

import {withApexCovenant,validateCovenantFields,covenantField,sovereignConsentRelevant} from './covenant-apex.mjs';
import {registerWorldScopes,scopeLeaves,validateWorldScopes} from './world-scope.mjs';
const fieldAction=(kind,subject)=>t(kind,{network:'chorus',subject,seconds:12});
const region=fieldAction('assert-spirit-domain','r1'),world=fieldAction('manifest-world-covenant','w1'),realm=fieldAction('manifest-realm-covenant','realm'),unmake=fieldAction('unmake-resonance','realm'),unmakeWorld=fieldAction('unmake-resonance','w1');
const permitA=target=>t('authorize-sovereignty',{network:'chorus',target});
function universe(current=false){const s=cosmic(current),worldScopes={},biospheres={};
 for(const [id,kind,parent,locations] of [['realm','realm'],['w1','world','realm'],['w2','world','realm'],['r1','region','w1',['grove']],['r2','region','w1',['hill']],['r3','region','w2',['far']]]){
 const fact='fact-'+id;s.world.entities[id]={kind};s.world.facts[fact]={entityId:id,kind:'fact'};worldScopes[id]={kind,fact,resistance:0,...(parent?{parent}:{}),...(locations?{locations}:{})};if(kind==='region')biospheres[id]={capacity:1000000000000,populations:{}};for(const actor of Object.values(s.actors))actor.knowledge.push(fact);}
 registerWorldScopes(s,{worldScopes,biospheres});Object.assign(s.targets,{region,world,realm,unmake,unmakeWorld});validateCovenant(s);return s;}
function readyXIII(s){readyXII(s);act(s,permit,b);act(s,permit,'fire');act(s,s.targets.chorusUse);learn(s,'sovereignty');refill(s);refill(s,b);refill(s,'fire');return s;}
function approve(s,key){refill(s,b);refill(s,'fire');act(s,permitA(key),b);act(s,permitA(key),'fire');}
function readyXIV(s){readyXIII(s);approve(s,'region');act(s,region);learn(s,'world-manifestation');refill(s);return s;}
function readyXV(s){readyXIV(s);approve(s,'world');act(s,world);open(s,'sovereignty');learn(s,'realm-manifestation');refill(s);return s;}
function full(s){readyXV(s);approve(s,'realm');act(s,realm);refill(s);return s;}
test('apex opt-in; shared hierarchy rather than duplicate scope map',()=>{const s=universe();assert.equal(v(s).grade.implementedThrough,15);assert.deepEqual(scopeLeaves(s,'realm'),['r1','r2','r3']);assert.throws(()=>withApexCovenant(s.covenantLaws.cv),/builder/);s.covenantLaws.cv.maxGrade=12;assert.throws(()=>validateCovenantTarget(s,region),/invalid apex Covenant target/);});
test('regional sovereignty requires independent exact scope permission and paid successful manifestation',()=>{const s=readyXIII(universe());assert.equal(plan(s,region).reason,'covenant-capability');assert.equal(plan(s,permitA('region')).reason,'covenant-capability');act(s,permitA('region'),b);assert.equal(getPlan(s,region,a,'region').reason,'covenant-capability');act(s,permitA('region'),'fire');assert.equal(getPlan(s,region,a,'world').reason,'covenant-capability');const before=m(s).cru;act(s,region,a,false);assert.equal(m(s).cru,before-36);assert.equal(s.covenantFields,undefined);assert.equal(s.covenantSovereignPermissions.chorus,undefined);assert.equal(v(s).grade.number,12);refill(s);approve(s,'region');act(s,region);assert.equal(v(s).grade.number,13);assert.equal(covenantField(s,'grove').mode,'resonant');assert.equal(covenantField(s,'hill'),undefined);});
test('resonant field changes actual charge generation including lower-grade spirits',()=>{const s=readyXIV(universe());m(s,b).cru=0;m(s,'fire').cru=0;assert.equal(plan(s,t('resonate',{amount:2}),b).gain,16);assert.equal(plan(s,t('resonate',{amount:2}),'fire').gain,12);act(s,t('resonate',{amount:2}),'fire');assert.equal(m(s,'fire').cru,12);});
test('world manifestation modifies exactly regional descendants and retains actors and ecology',()=>{const s=readyXIV(universe());approve(s,'world');const actors=JSON.stringify(s.actors),bio=JSON.stringify(s.biospheres);const result=act(s,world);assert.equal(v(s).grade.number,14);assert.deepEqual(result.fieldEffect.regions,['r1','r2']);assert.equal(covenantField(s,'hill').scope,'w1');assert.equal(covenantField(s,'far'),undefined);assert.equal(JSON.stringify(s.biospheres),bio);const after=JSON.parse(actors);after.a.mana-=28;assert.deepEqual(s.actors,after);});
test('realm manifestation requires all 538 positions, prior world and multiple nonempty scope branches',()=>{const s=readyXV(universe());assert.equal(m(s).open.length,538);approve(s,'realm');const before=m(s).cru;act(s,realm,a,false);assert.equal(v(s).grade.number,14);assert.equal(m(s).cru,before-58);assert.equal(covenantField(s,'far'),undefined);refill(s);approve(s,'realm');act(s,realm);assert.equal(v(s).grade.number,15);assert.equal(covenantField(s,'far').mode,'resonant');assert.equal(v(s).grade.next,null);});
test('world unmaking at XIV cannot reach realm, suppresses only selected world',()=>{const s=readyXV(universe());approve(s,'unmake');assert.equal(getPlan(s,unmake,a,'unmake').reason,'covenant-capability');act(s,t('revoke-sovereignty',{network:'chorus'}),b);act(s,t('revoke-sovereignty',{network:'chorus'}),'fire');approve(s,'unmakeWorld');act(s,unmakeWorld);assert.equal(covenantField(s,'grove').mode,'silent');assert.equal(covenantField(s,'hill').mode,'silent');assert.equal(covenantField(s,'far'),undefined);});
test('realm unmaking has persistent actual gameplay impact without killing spirits, contracts or ecology',()=>{const s=full(universe());approve(s,'unmake');const spirit=JSON.stringify(s.actors.spirit),pacts=JSON.stringify(s.covenantPacts),bio=JSON.stringify(s.biospheres);act(s,unmake);assert.equal(v(s).grade.number,15);for(const loc of ['grove','hill','far'])assert.equal(covenantField(s,loc).mode,'silent');m(s,'fire').cru=0;assert.equal(plan(s,t('resonate',{amount:4}),'fire').gain,4);assert.equal(getPlan(s,s.targets.chorusUse,a,'chorusUse').reason,'covenant-silence');assert.equal(JSON.stringify(s.actors.spirit),spirit);assert.equal(JSON.stringify(s.covenantPacts),pacts);assert.equal(JSON.stringify(s.biospheres),bio);act(s,network('leave-network'),b);assert.equal(covenantField(s,'far').mode,'silent');});
test('fresh independently authorised recovery can restore a single silent region without restoring entire realm',()=>{const s=full(universe());approve(s,'unmake');act(s,unmake);refill(s);approve(s,'region');act(s,region);assert.equal(covenantField(s,'grove').mode,'resonant');assert.equal(covenantField(s,'far').mode,'silent');assert.equal(v(s).grade.number,15);});
test('permissions expire, can be revoked or invalidated by membership departure',()=>{const s=readyXIII(universe());approve(s,'region');act(s,t('revoke-sovereignty',{network:'chorus'}),b);assert.equal(getPlan(s,region,a,'region').reason,'covenant-capability');refill(s,b);act(s,permitA('region'),b);const until=s.covenantSovereignPermissions.chorus.pact3.until;s.time=until;assert.equal(getPlan(s,region,a,'region').reason,'covenant-capability');act(s,network('leave-network'),'fire');assert.equal(s.covenantSovereignPermissions.chorus,undefined);});
test('all fifteen grades earned and historical proof cannot reference wrong scope kind',()=>{const s=full(universe());assert.deepEqual(m(s).proofs.slice(-3),['sovereignty','world-manifestation','realm-manifestation']);assert.equal(m(s).open.length,538);m(s).realmManifestation='w1';assert.throws(()=>validateCovenant(s),/invalid Covenant actor/);});

test('rival live sovereign authority increases contest difficulty; failure preserves all fields and consumes only initiating permissions',()=>{const s=readyXIV(universe()),o=readyXIV(universe());const ids=['a','spirit','fire','pact','pact2','pact3','chorus','fact-pact','fact-pact2','fact-pact3','fact-chorus','fact-fire','fact-spirit','fact-song','fact-private'],mapping=Object.fromEntries(ids.map(k=>[k,'other-'+k]));const rename=x=>typeof x==='string'?(mapping[x]??x):Array.isArray(x)?x.map(rename):x&&typeof x==='object'?Object.fromEntries(Object.entries(x).map(([k,v])=>[k,rename(v)])):x;const merge=(dst,src)=>{for(const [k,v] of Object.entries(src))dst[mapping[k]??k]=rename(v);};
 for(const k of ['actors','covenant','spirits','covenantPacts','covenantNetworks'])merge(s[k],o[k]);for(const [k,x] of Object.entries(o.world.entities))if(mapping[k])s.world.entities[mapping[k]]=rename(x);for(const [k,x] of Object.entries(o.world.facts))if(mapping[k])s.world.facts[mapping[k]]=rename(x);
 s.covenantNetworks['other-chorus'].state.joined={'other-pact2':true,'other-pact3':true};s.covenantFields.r1=rename(o.covenantFields.r1);validateCovenant(s);
 approve(s,'world');const pp=getPlan(s,world,a,'world');assert.equal(pp.action.dc,18);assert.deepEqual(pp.fieldEffect.rivals,['other-a']);const before=JSON.stringify(s.covenantFields),cru=m(s,'other-spirit').cru;act(s,world,a,false);assert.equal(JSON.stringify(s.covenantFields),before);assert.equal(m(s,'other-spirit').cru,cru);assert.equal(s.covenantSovereignPermissions.chorus,undefined);
 refill(s);approve(s,'world');s.actors['other-fire'].location='hill';assert.equal(getPlan(s,world,a,'world').action.dc,12);s.actors['other-fire'].location='grove';act(s,world);assert.equal(s.covenantFields.r1.owner,'a');assert.equal(v(s,'other-a').grade.number,13);});
test('invalid field, forged permission target and unregistered target are rejected',()=>{const s=readyXIV(universe());approve(s,'world');assert.equal(getPlan(s,{...world},a,'world').reason,'covenant-capability');s.covenantSovereignPermissions.chorus.pact2.target='chorusUse';assert.throws(()=>validateCovenantFields(s),/invalid sovereign permission/);delete s.covenantSovereignPermissions.chorus;s.covenantFields.r1.scope='w2';assert.throws(()=>validateCovenantFields(s),/invalid Covenant field/);});

test('autonomous scope consent considers upcoming proofs without repeatedly overwriting an established field',()=>{
 const s=readyXIII(universe());
 assert.equal(sovereignConsentRelevant(s,permitA('region')),true);
 assert.equal(sovereignConsentRelevant(s,permitA('world')),false);
 assert.equal(sovereignConsentRelevant(s,permitA('realm')),false);
 approve(s,'region');act(s,region);
 assert.equal(sovereignConsentRelevant(s,permitA('region')),false);
 assert.equal(sovereignConsentRelevant(s,permitA('world')),false);
 learn(s,'world-manifestation');
 assert.equal(sovereignConsentRelevant(s,permitA('world')),true);
 refill(s);approve(s,'world');act(s,world);
 assert.equal(sovereignConsentRelevant(s,permitA('region')),false);
 assert.equal(sovereignConsentRelevant(s,permitA('world')),false);
 assert.equal(sovereignConsentRelevant(s,permitA('realm')),false);
 open(s,'sovereignty');learn(s,'realm-manifestation');
 assert.equal(sovereignConsentRelevant(s,permitA('realm')),true);
});


test('earned Covenant sovereignty defends the owner through paid personal resonance without spending another spirit or committed action',async()=>{
 const {protectCovenantExposure,covenantProtectionCapacity}=await import('./covenant-apex.mjs');
 const {localAuthorities,domainContest}=await import('./combat-domains.mjs');
 const s=full(universe());s.embodiedAscension=true;const hit={onSuccess:{damage:100,damageKind:'spiritual'}},scene={location:'grove',combatImpact:true};
 const before=m(s).cru,stress=m(s).strain,peers=structuredClone([m(s,b),m(s,'fire'),s.covenantNetworks,s.covenantPacts,s.covenantSovereignPermissions]);
 const snapshot=JSON.stringify(s);assert.ok(covenantProtectionCapacity(s,a,'spiritual')>=6);assert.equal(covenantProtectionCapacity(s,a,'magical'),0);assert.equal(covenantProtectionCapacity(s,b,'spiritual'),0);assert.equal(JSON.stringify(s),snapshot);
 const fields=localAuthorities(s,a,'grove',1,'spiritual');
 const field=fields.find(x=>x.system==='covenant');assert.ok(field?.strength>0&&field.strength<=6);
 assert.equal(localAuthorities(s,a,'grove',1,'magical').some(x=>x.system==='covenant'),false);
 assert.equal(localAuthorities(s,b,'grove',1,'spiritual').some(x=>x.system==='covenant'),false);
 const attack={location:'grove',combat:{damageKind:'spiritual'}};
 assert.equal(domainContest(s,b,a,attack,1,null,false).adjustment,field.strength);
 const paid={...attack,covenantUse:{law:'cv',network:'chorus',mode:'network'}};
 assert.equal(domainContest(s,a,b,paid,1,{system:'covenant'},true).adjustment,-field.strength);
 assert.equal(domainContest(s,a,b,{...paid,covenantUse:{law:'cv',pact:'pact2'}},1,{system:'covenant'},true),null);
 assert.equal(domainContest(s,a,b,{...paid,covenantUse:{law:'cv',network:'other',mode:'network'}},1,{system:'covenant'},true),null);
 assert.equal(domainContest(s,a,b,paid,1,{system:'covenant'},false),null);
 assert.equal(domainContest(s,a,b,attack,1,{system:'soul'},true),null);
 const expiry=Math.min(...Object.values(s.covenantPacts).filter(p=>p.state?.channeled).map(p=>p.state.until));
 assert.equal(localAuthorities(s,a,'grove',expiry-s.time+1,'spiritual').some(x=>x.system==='covenant'),false);
 assert.equal(JSON.stringify(s),snapshot);
 assert.equal(protectCovenantExposure(s,b,scene,hit,true).report,undefined);
 const reserved={...scene,committedContactCRU:before-3,committedContactCovenantStrain:s.covenantLaws.cv.maxStrain-stress-1};
 const out=protectCovenantExposure(s,a,reserved,hit,true);assert.equal(out.report.absorbed,6);assert.equal(out.report.cruSpent,3);assert.equal(out.plan.onSuccess.damage,94);assert.equal(m(s).cru,before-3);assert.equal(m(s).strain,stress+1);
 assert.deepEqual([m(s,b),m(s,'fire'),s.covenantNetworks,s.covenantPacts,s.covenantSovereignPermissions],peers);
 const empty=structuredClone(s);empty.covenant.a.cru=0;assert.equal(covenantProtectionCapacity(empty,a,'spiritual'),0);assert.equal(localAuthorities(empty,a,'grove',1,'spiritual').some(x=>x.system==='covenant'),false);assert.equal(protectCovenantExposure(empty,a,scene,hit,true).report,undefined);
 const separated=structuredClone(s);separated.actors.fire.location='hill';assert.equal(covenantProtectionCapacity(separated,a,'spiritual'),0);assert.equal(localAuthorities(separated,a,'grove',1,'spiritual').some(x=>x.system==='covenant'),false);assert.equal(protectCovenantExposure(separated,a,scene,hit,true).report,undefined);
 const silent=structuredClone(s);silent.covenantFields.r1.mode='silent';assert.equal(localAuthorities(silent,a,'grove',1,'spiritual').some(x=>x.system==='covenant'),false);assert.equal(protectCovenantExposure(silent,a,scene,hit,true).report,undefined);
 assert.equal(protectCovenantExposure(s,a,scene,{onSuccess:{damage:100,damageKind:'magical'}},true).report,undefined);validateCovenant(s);
});

test('a jointly authorized sanctuary field shelters others through actual owner-paid resonance',async()=>{
 const {protectCovenantExposure}=await import('./covenant-apex.mjs');const s=readyXIV(universe());s.embodiedAscension=true;refill(s);
 const x=s.targets.shelter={...region,covenant:{...region.covenant,shelter:true}};
 act(s,permitA('shelter'),b);assert.equal(getPlan(s,x,a,'shelter').reason,'covenant-capability');refill(s,'fire');act(s,permitA('shelter'),'fire');act(s,x);refill(s);
 assert.equal(s.covenantFields.r1.shelter,true);assert.equal(v(s).grade.number,13);const before=m(s).cru,spirit=m(s,b).cru;
 const physical={onSuccess:{damage:12,damageKind:'spiritual'}},t={location:'grove',combatImpact:true};
 const {domainContest,localAuthorities}=await import('./combat-domains.mjs');
 const attack={location:'grove',combat:{damageKind:'spiritual'}};
 const own=localAuthorities(s,a,'grove',1,'spiritual').find(x=>x.system==='covenant');
 assert.ok(own);
 const snapshot=structuredClone(s);
 const clash=domainContest(s,'fire',b,attack,1,{system:'soul'},true);
 assert.equal(clash.adjustment,own.strength);assert.equal(clash.report.defending,'covenant-resonance-shelter');
 assert.equal(domainContest(s,b,'fire',{...attack,combat:{damageKind:'magical'}},1,{system:'arcane'},true),null);
 assert.equal(localAuthorities(s,b,'grove',1,'spiritual').some(x=>x.system==='covenant'),false);
 assert.deepEqual(s,snapshot);
 const r=protectCovenantExposure(s,b,t,physical,true);assert.equal(r.report.protector,a);assert.ok(r.report.absorbed>0);assert.equal(m(s).cru,before-r.report.cruSpent);assert.equal(m(s,b).cru,spirit);
 const {protectRegionalResonance}=await import('./covenant-apex.mjs');
 const regional=structuredClone(snapshot),initialCRU=m(regional).cru,partnerCRU=m(regional,b).cru;
 const stopped=protectRegionalResonance(regional,'foreign-soul','r1',12);assert.ok(stopped.report?.absorbed>0);assert.equal(stopped.output+stopped.report.absorbed,12);assert.equal(m(regional).cru,initialCRU-stopped.report.cruSpent);assert.equal(m(regional,b).cru,partnerCRU);
 const other=structuredClone(snapshot);assert.equal(protectRegionalResonance(other,'foreign-soul','r2',12).output,12);assert.deepEqual(other,snapshot);assert.equal(protectRegionalResonance(other,a,'r1',12).output,12);
 const revoked=structuredClone(snapshot);revoked.actors.fire.location='hill';assert.equal(protectRegionalResonance(revoked,'foreign-soul','r1',12).output,12);
 const absent=structuredClone(snapshot);absent.worldScopes.w1.annihilated=true;assert.equal(covenantField(absent,'grove'),undefined);assert.equal(protectRegionalResonance(absent,'foreign-soul','r1',12).output,12);
 const ordinary=structuredClone(s);delete ordinary.covenantFields.r1.shelter;assert.equal(protectCovenantExposure(ordinary,b,t,physical,true).report,undefined);
 const departed=structuredClone(s);departed.actors.fire.location='hill';assert.equal(protectCovenantExposure(departed,b,t,physical,true).report,undefined);validateCovenant(s);
});

test('a jointly authorised personal spirit procession opens a finite temporary crossing without completing the physical obstruction',async()=>{
 const {withCovenantRefinement}=await import('./covenant-refinement.mjs');
 const {prepareCovenantPassage,consumeCovenantPassage,covenantManifestationPresence}=await import('./covenant-apex.mjs');
 const {prepareTravel}=await import('./travel-law.mjs');
 const {withCovenantIdentity,enrollCovenantIdentity}=await import('./covenant-identity.mjs');
 const s=readyXIV(universe());s.embodiedAscension=true;s.covenantLaws.cv=withCovenantRefinement(withCovenantIdentity(s.covenantLaws.cv));for(const who of Object.keys(s.covenant))enrollCovenantIdentity(s,who,s.covenantLaws.cv,{});
 // The existing route and obstruction remain real shared world state.
 s.worldScopes.r1.locations.push('ford');s.targets.rubble={location:'grove',progress:0,context:{actorId:a,description:'Clear the ruined crossing',dc:1,cost:1,seconds:4,uses:1,requiresKnowledge:[],successFacts:[]}};
 s.targets.ford={location:'grove',progress:0,travel:{to:'ford',seconds:8,cost:2,knowledge:'fact-r1',requires:['walk'],requiresCompletion:'rubble'}};
 s.worldScopes.r1.locations.push('bridge');s.targets.bridge={...structuredClone(s.targets.ford),travel:{...s.targets.ford.travel,to:'bridge'}};
 const expression={name:'Procession of the Firebird',appearance:'Fire-feathered palanquins borne by a wind spirit',route:'ford',applications:[{name:'Windborne Bridge',route:'bridge'}],ward:'magical'};
 s.targets.procession={...region,covenant:{...region.covenant,expression}};validateCovenant(s);
 assert.equal(prepareTravel(s.actors.a,s.targets.ford,s).reason,'route-obstructed');assert.equal(prepareCovenantPassage(s,a,'ford',s.targets.ford),null);
 refill(s);refill(s,b);refill(s,'fire');act(s,permitA('procession'),b);assert.equal(getPlan(s,s.targets.procession,a,'procession').reason,'covenant-capability');act(s,permitA('procession'),'fire');act(s,t('revoke-sovereignty',{network:'chorus'}),'fire');assert.equal(getPlan(s,s.targets.procession,a,'procession').reason,'covenant-capability');refill(s,'fire');act(s,permitA('procession'),'fire');
 // Hold the two approvals and the routes fixed while comparing the
 // same earned nexus under the current sovereign field law.
 {
  const {withCovenantProgressionDifficulty}=await import('./covenant.mjs');
  const active=structuredClone(s),law=active.covenantLaws.cv=withCovenantProgressionDifficulty(active.covenantLaws.cv,'high');
  for(const [id,owner] of Object.entries(active.covenant)){
   const d=active.actors[id].living.development;
   d.potential=d.potential.filter(x=>!x.group.startsWith('covenant-'));
   enrollCovenantIdentity(active,id,law,{focus:'architecture'});
   for(const key of Object.keys(owner.study))owner.study[key]=law.studyRequirements[key];
   owner.cru=Math.min(owner.cru,v(active,id).resonance.capacity);
  }
  validateCovenant(active);
  const quote=()=>getPlan(active,active.targets.procession,a,'procession');
  const cost=quote().cru;assert.ok(cost>getPlan(s,s.targets.procession,a,'procession').cru);
  const partners=[m(active,b).cru,m(active,'fire').cru],grants=structuredClone(active.covenantSovereignPermissions);
  m(active).cru=cost-1;assert.equal(quote().reason,'covenant-resonance');
  assert.deepEqual(active.covenantSovereignPermissions,grants);
  m(active).cru=cost;act(active,active.targets.procession);assert.equal(m(active).cru,0);
  assert.deepEqual([m(active,b).cru,m(active,'fire').cru],partners);assert.equal(active.covenantSovereignPermissions.chorus,undefined);
  assert.equal(covenantField(active,'grove').passage.remaining,2);
 }
 const before=m(s).cru,result=act(s,s.targets.procession);assert.ok(result.fieldEffect.passage);assert.ok(m(s).cru<before);assert.equal(covenantField(s,'grove').passage.remaining,2);assert.equal(covenantManifestationPresence(s,a).control,2);assert.equal(covenantManifestationPresence(s,a).ward,'magical');const {covenantProtectionCapacity,protectCovenantExposure}=await import('./covenant-apex.mjs');assert.ok(covenantProtectionCapacity(s,a,'magical')>0);assert.equal(covenantProtectionCapacity(s,a,'kinetic'),0);const defended=structuredClone(s),incoming={location:'grove',combatImpact:true},harm={onSuccess:{damage:1,damageKind:'magical'}};const reserve=m(defended).cru,shield=protectCovenantExposure(defended,a,incoming,harm,true);assert.equal(shield.report.absorbed,1);assert.ok(m(defended).cru<reserve);assert.equal(defended.covenantFields.r1.passage.remaining,2);assert.equal(s.covenantSovereignPermissions.chorus,undefined);
 const {localAuthorities,domainContest}=await import('./combat-domains.mjs');
 const pressure=x=>localAuthorities(x,a,'grove',1,'magical').find(y=>y.system==='covenant');
 const young=structuredClone(s);m(young).strain=0;
 const fresh=pressure(young);assert.equal(fresh.form,'covenant-procession');
 const attack={location:'grove',combat:{damageKind:'magical'}};
 assert.equal(domainContest(young,b,a,attack,1,null,false).adjustment,fresh.strength);
 assert.equal(localAuthorities(young,a,'grove',1,'kinetic').some(x=>x.system==='covenant'),false);
 const mature=structuredClone(young),cross=prepareCovenantPassage(mature,a,'ford',mature.targets.ford);
 consumeCovenantPassage(mature,cross.covenantPassage);
 const snapshot=JSON.stringify(mature);assert.equal(pressure(mature).strength,fresh.strength+1);
 assert.equal(domainContest(mature,b,a,attack,1,null,false).adjustment,fresh.strength+1);
 assert.equal(JSON.stringify(mature),snapshot);
 const depleted=structuredClone(mature);m(depleted).cru=0;assert.equal(pressure(depleted),undefined);
 const broken=structuredClone(mature);act(broken,network('leave-network'),b);assert.equal(pressure(broken),undefined);
 const elapsed=structuredClone(mature);elapsed.time=elapsed.covenantFields.r1.passage.until;assert.equal(pressure(elapsed),undefined);
 const ready=prepareCovenantPassage(s,a,'ford',s.targets.ford);assert.equal(ready.to,'ford');assert.equal(ready.action.seconds,8);assert.equal(ready.action.cost,2);
 const withdrawn=structuredClone(s);act(withdrawn,network('leave-network'),b);assert.equal(prepareCovenantPassage(withdrawn,a,'ford',withdrawn.targets.ford),null);assert.equal(covenantManifestationPresence(withdrawn,a),null);assert.equal(covenantProtectionCapacity(withdrawn,a,'magical'),0);
 const unknown=structuredClone(s);unknown.actors.a.knowledge=unknown.actors.a.knowledge.filter(x=>x!=='fact-r1');assert.equal(prepareCovenantPassage(unknown,a,'ford',unknown.targets.ford),null);
 const wounded=structuredClone(s);wounded.actors.a.living.health.injuries=[{blocks:['walk']}];assert.equal(prepareCovenantPassage(wounded,a,'ford',wounded.targets.ford),null);
 const expiry=structuredClone(s);expiry.time=expiry.covenantFields.r1.passage.until;assert.equal(prepareCovenantPassage(expiry,a,'ford',expiry.targets.ford),null);
 assert.equal(consumeCovenantPassage(s,ready.covenantPassage).remaining,1);assert.equal(covenantManifestationPresence(s,a).control,4);const next=prepareCovenantPassage(s,a,'bridge',s.targets.bridge);assert.equal(next.to,'bridge');assert.equal(next.covenantPassage.name,'Windborne Bridge');assert.equal(consumeCovenantPassage(s,next.covenantPassage).remaining,0);assert.equal(covenantManifestationPresence(s,a),null);assert.equal(prepareCovenantPassage(s,a,'ford',s.targets.ford),null);assert.equal(s.targets.rubble.progress,0);validateCovenant(s);
 assert.deepEqual(m(s).personalProcessions.procession,{crossings:2,routes:{ford:1,bridge:1}});
 assert.equal(v(s).personalProcessions.find(x=>x.mission==='procession').active,false);
 // A mature founding Procession can negotiate a genuinely new route.
 // Its specific revision must be approved by every independent spirit.
 {
  const branch=structuredClone(s);
  branch.worldScopes.r1.locations.push('cliff');
  branch.targets.cliff={...structuredClone(branch.targets.ford),travel:{...branch.targets.ford.travel,to:'cliff'}};
  const expanded={...expression,applications:[...expression.applications,{name:'Feather Stair',route:'cliff'}]};
  branch.targets.expanded={...region,covenant:{...region.covenant,foundation:'procession',expression:expanded}};
  validateCovenantTarget(branch,branch.targets.expanded);validateCovenant(branch);
  const malformed={...branch.targets.expanded,covenant:{...branch.targets.expanded.covenant,expression:{...expanded,appearance:'A different manifestation'}}};
  assert.throws(()=>validateCovenantTarget(branch,malformed),/invalid apex Covenant target/);
  assert.equal(prepareCovenantPassage(branch,a,'cliff',branch.targets.cliff),null);
  assert.equal(sovereignConsentRelevant(branch,permitA('expanded')),true);
  const unlearned=structuredClone(branch);delete unlearned.covenantFields.r1.passage;delete m(unlearned).personalProcessions;
  assert.equal(sovereignConsentRelevant(unlearned,permitA('expanded')),false);
  refill(branch);refill(branch,b);refill(branch,'fire');
  act(branch,permitA('expanded'),b);assert.equal(getPlan(branch,branch.targets.expanded,a,'expanded').reason,'covenant-capability');
  act(branch,permitA('expanded'),'fire');
  const readyExpansion=getPlan(branch,branch.targets.expanded,a,'expanded');assert.ok(!readyExpansion.reason,JSON.stringify(readyExpansion));
  const charge=m(branch).cru;act(branch,branch.targets.expanded);
  assert.equal(m(branch).cru,charge-readyExpansion.cru);
  assert.deepEqual(m(branch).personalProcessions.procession,{crossings:2,routes:{ford:1,bridge:1},designs:['expanded']});
  assert.equal(m(branch).personalProcessions.expanded,undefined);
  assert.equal(covenantField(branch,'grove').passage.remaining,2);assert.equal(covenantManifestationPresence(branch,a).control,4);
  const path=prepareCovenantPassage(branch,a,'cliff',branch.targets.cliff);assert.equal(path.to,'cliff');assert.equal(path.covenantPassage.name,'Feather Stair');
  const crossing=consumeCovenantPassage(branch,path.covenantPassage);assert.equal(crossing.manifestation,'procession');assert.equal(crossing.approvedDesign,'expanded');assert.equal(crossing.routeDemonstrations,1);
  assert.deepEqual(m(branch).personalProcessions.procession,{crossings:3,routes:{ford:1,bridge:1,cliff:1},designs:['expanded']});
  const known=v(branch).personalProcessions.find(x=>x.mission==='procession');assert.ok(known.active);assert.equal(known.approvedDesigns[0].applications[1].name,'Feather Stair');
  const corrupt=structuredClone(branch);delete m(corrupt).personalProcessions.procession.designs;assert.throws(()=>validateCovenant(corrupt),/invalid Covenant/);
  const second=prepareCovenantPassage(branch,a,'ford',branch.targets.ford);consumeCovenantPassage(branch,second.covenantPassage);
  refill(branch);approve(branch,'procession');act(branch,branch.targets.procession);
  assert.equal(prepareCovenantPassage(branch,a,'cliff',branch.targets.cliff),null);assert.equal(m(branch).personalProcessions.procession.routes.cliff,1);
  assert.equal(covenantField(branch,'grove').passage.crossings,4);validateCovenant(branch);
 }
 const alternative={...expression,name:'Procession of the Silver Heron',appearance:'Silver wings around a lantern'};
 s.targets.heron={...region,covenant:{...region.covenant,expression:alternative}};validateCovenant(s);
 refill(s);refill(s,b);refill(s,'fire');act(s,permitA('heron'),b);act(s,permitA('heron'),'fire');act(s,s.targets.heron);
 assert.equal(covenantField(s,'grove').passage.crossings,0);assert.equal(covenantManifestationPresence(s,a).control,2);
 assert.deepEqual(m(s).personalProcessions.procession,{crossings:2,routes:{ford:1,bridge:1}});
 assert.deepEqual(m(s).personalProcessions.heron,{crossings:0,routes:{}});
 const withoutConsent=getPlan(s,s.targets.procession,a,'procession');assert.equal(withoutConsent.reason,'covenant-capability');
 const alternateUse=prepareCovenantPassage(s,a,'ford',s.targets.ford);consumeCovenantPassage(s,alternateUse.covenantPassage);consumeCovenantPassage(s,prepareCovenantPassage(s,a,'bridge',s.targets.bridge).covenantPassage);
 refill(s);refill(s,b);refill(s,'fire');act(s,permitA('procession'),b);act(s,permitA('procession'),'fire');act(s,s.targets.procession);
 assert.equal(covenantField(s,'grove').passage.remaining,2);assert.equal(covenantField(s,'grove').passage.crossings,2);assert.equal(covenantManifestationPresence(s,a).control,4);
 assert.equal(v(s).personalProcessions.find(x=>x.mission==='heron').active,false);assert.equal(v(s).personalProcessions.find(x=>x.mission==='procession').active,true);
 const malformed=structuredClone(s);m(malformed).personalProcessions.procession.routes.fake=1;assert.throws(()=>validateCovenant(malformed),/invalid Covenant actor/);
 validateCovenant(s);
});


test('current earned Primordial Covenant Authority pays exact network grants and distributes realm interception through its complete nexus',async ctx=>{
 const {currentFixture,resolve,validate}=await import('./engine.mjs');
 const {ordinaryHuman}=await import('./living-actor.mjs');
 const {covenantProtectionCapacity}=await import('./covenant-apex.mjs');
 const {intrinsicDurability}=await import('./native-durability.mjs');
 const {liveApexSetup,apexReady,renewWorld,step:arcStep,fill:arcFill}=await import('./arcane-test-fixture.mjs');
 const trained=full(universe(true));assert.equal(v(trained).grade.number,15);assert.equal(m(trained).open.length,538);assert.equal(trained.actors.a.living.health.maxHp,3009543);
 let mage=renewWorld(arcFill(apexReady(20,liveApexSetup())));mage=arcFill(arcStep(arcStep(mage,'unity'),'circle-20'));
 const s={...currentFixture('covenant15-cross'),...trained,revision:0,history:{}};s.world.gm='gm';
 for(const [id,x] of Object.entries(s.actors)){delete x.agency;x.controller=id==='a'?'player':id+'-controller';x.attribute=1000;x.proficiency=0;x.living={...ordinaryHuman(id),...x.living};}
 for(const [id,e] of Object.entries(s.world.entities))s.world.entities[id]={name:id,summary:'Known local participant',links:[],revision:0,...e};
 for(const [id,f] of Object.entries(s.world.facts))s.world.facts[id]={...f,text:'Known '+id,discovery:'narrative',revision:0};
 for(const [id,e] of Object.entries(mage.world.entities))if(!s.world.entities[id])s.world.entities[id]={...e,revision:0};
 for(const [id,f] of Object.entries(mage.world.facts))if(!s.world.facts[id])s.world.facts[id]={...f,revision:0};
 s.actors.c={...structuredClone(mage.actors.a),controller:'defender',attribute:1000,location:'grove'};s.arcane={c:structuredClone(mage.arcane.a)};s.arcaneLaws=mage.arcaneLaws;s.arcaneSpells=mage.arcaneSpells;
 for(const id of ['a','c'])s.actors[id].living.health.stamina=s.actors[id].living.health.maxStamina;
 const strike=(actorId,opponent,damageKind,extra={},investment)=>({location:'grove',progress:0,context:{actorId,description:'Native apex contact',dc:1,cost:extra.covenantUse?2:0,seconds:5,uses:1,requiresKnowledge:[],successFacts:[]},combat:{kind:'strike',opponent,damage:1,damageKind,scaling:'native',...(investment?{investment}:{})},...extra});
 s.targets.hit=strike('a','c','spiritual',{covenantUse:{law:'cv',network:'chorus',mode:'network'}},3);
 s.targets.grant=t('authorize-network',{subject:'chorus',target:'hit'});
 s.targets.reply=strike('c','a','magical',{arcaneUse:{spell:'spell-20',application:'heat'}},3);
 s.targets.weak={...strike('c','a','spiritual'),combat:{kind:'strike',opponent:'a',damage:100,damageKind:'spiritual'}};
 s.targets.strong={...strike('c','a','spiritual'),combat:{kind:'strike',opponent:'a',damage:2000000,damageKind:'spiritual'}};
 s.targets.regulate=t('regulate',{amount:4});s.targets.depart=network('leave-network');
 // Native-owner training contexts omit prose; the shared resolver requires it.
 s.targets=Object.fromEntries(Object.entries(s.targets).map(([id,x])=>[id,x.context?{...x,context:{description:'Earned Covenant application',...x.context}}:x]));validate(s);
 const req=(n,who,k,intent='attempt')=>({requestId:'cv15-'+n.revision+'-'+k,campaignId:n.campaignId,expectedRevision:n.revision,rulesVersion:n.rulesVersion,actorId:who,targetId:k,intent});
 const go=(n,who,k,intent='attempt')=>{n=structuredClone(n);n.actors[who].attribute=3000;const q=req(n,who,k,intent),out=resolve(n,q,n.actors[who].controller);assert.equal(out.result.status,'committed',JSON.stringify(out.result));assert.equal(out.result.success,true,JSON.stringify(out.result));validate(out.state);assert.deepEqual(resolve(out.state,q,n.actors[who].controller),out);return out;};
 // Actual shared shelter encounter: both spirits independently approve
 // a named, channel-specific realm Procession. A controlled Arcane release
 // then tests the shelter through the ordinary combat and incoming owners.
 {
  let sheltered=structuredClone(s);
  sheltered.targets.roadObstruction={location:'grove',progress:0,context:{actorId:a,description:'Clear the broken road',dc:1,cost:1,seconds:4,uses:1,requiresKnowledge:[],successFacts:[]}};
  sheltered.targets.shelteredRoad={location:'grove',progress:0,travel:{to:'hill',seconds:8,cost:2,knowledge:'fact-r1',requires:['walk'],requiresCompletion:'roadObstruction'}};
  sheltered.targets.realmShelter={...structuredClone(realm),covenant:{...realm.covenant,shelter:true,expression:{name:'Veil of the Twin Spirits',appearance:'Wind-borne rings of flame enclose a luminous passage.',route:'shelteredRoad',ward:'magical'}}};
  sheltered.targets.shelterGrant=permitA('realmShelter');
  sheltered.targets.shelterRecovery=t('resonate',{amount:4});
  sheltered.targets.shelteredArcane={...structuredClone(s.targets.reply),combat:{...s.targets.reply.combat,opponent:'fire',outputCap:1000}};
  validate(sheltered);
  assert.equal(covenantProtectionCapacity(sheltered,'fire','magical'),0);
  for(const who of [b,'fire']){
   if(m(sheltered,who).strain)sheltered=go(sheltered,who,'regulate','cultivate-covenant').state;
   while(m(sheltered,who).cru<10)sheltered=go(sheltered,who,'shelterRecovery','cultivate-covenant').state;
   sheltered=go(sheltered,who,'shelterGrant','cultivate-covenant').state;
  }
  const deployment=go(sheltered,a,'realmShelter','cultivate-covenant');sheltered=deployment.state;
  assert.equal(deployment.result.covenant.fieldEffect.shelter,true);
  assert.equal(sheltered.covenantSovereignPermissions.chorus,undefined);
  sheltered=go(sheltered,a,'regulate','cultivate-covenant').state;
  assert.ok(covenantProtectionCapacity(sheltered,'fire','magical')>=1000);
  assert.equal(covenantProtectionCapacity(sheltered,'fire','kinetic'),0);
  // Keep the controlled sparring contact reliably aimed at the beneficiary.
  sheltered.actors.fire.attribute=10;
  const reserve=m(sheltered).cru,partners=structuredClone([m(sheltered,b),m(sheltered,'fire')]),hp=sheltered.actors.fire.living.health.hp;
  const contact=go(sheltered,'c','shelteredArcane');
  assert.equal(contact.result.combat.domainContest.defending,'covenant-procession-shelter');
  assert.equal(contact.result.combat.covenantProtection.protector,a);
  assert.ok(contact.result.combat.covenantProtection.absorbed>0);
  assert.equal(contact.result.combat.damage,0);
  assert.equal(contact.state.actors.fire.living.health.hp,hp);
  assert.equal(m(contact.state).cru,reserve-contact.result.combat.covenantProtection.cruSpent);
  assert.deepEqual([m(contact.state,b),m(contact.state,'fire')],partners);
  assert.equal(contact.state.covenantFields.r1.passage.remaining,sheltered.covenantFields.r1.passage.remaining);
  assert.equal(contact.state.targets.roadObstruction.progress,0);
  ctx.diagnostic('Actual Arcane contact on a Covenant shelter '+JSON.stringify({clash:contact.result.combat.domainContest,protection:contact.result.combat.covenantProtection,damage:contact.result.combat.damage}));
 }
 const first=go(s,b,'grant','cultivate-covenant');assert.equal(first.result.covenant.cruDelta,-6);
 assert.equal(resolve(first.state,req(first.state,a,'hit'),'player').result.reason,'covenant-capability');
 const second=go(first.state,'fire','grant','cultivate-covenant');assert.equal(second.result.covenant.cruDelta,-6);
 const cast=go(second.state,a,'hit');assert.equal(cast.result.covenant.cruDelta,-756);assert.equal(m(cast.state).strain,18);assert.ok(cast.result.combat.damage>1700000);
 assert.equal(cast.result.covenant.conductingGrade,15);
 assert.deepEqual(state(cast.state).permissions,{});assert.deepEqual(m(cast.state,b),m(second.state,b));assert.deepEqual(m(cast.state,'fire'),m(second.state,'fire'));assert.equal(cast.state.time-s.time,9);assert.equal(first.result.elapsed,2);assert.equal(second.result.elapsed,2);
 assert.equal(covenantProtectionCapacity(cast.state,a,'spiritual'),145800);
 // Compare actual engine contacts with identical independent permissions,
 // actor attainment and investment against the same earned Arcane peer.
 // A severed field removes only sovereign conduction; no proof, permanent
 // body, partner resource or ordinary agreement is silently rewritten.
 const comparison=structuredClone(s);comparison.targets.hit.combat.investment=2;
 const cut=structuredClone(comparison);delete cut.covenantFields.r1;validate(cut);
 // Unmaking is stronger than losing a field: an ordinary practitioner
 // cannot use even their integrated network in the silent region.
 const silenced=structuredClone(comparison);silenced.covenantFields.r1.mode='silent';validate(silenced);
 let silencedReady=go(silenced,b,'grant','cultivate-covenant').state;silencedReady=go(silencedReady,'fire','grant','cultivate-covenant').state;
 const blocked=resolve(silencedReady,req(silencedReady,a,'hit'),'player');assert.equal(blocked.result.reason,'covenant-silence');assert.equal(blocked.state,silencedReady);
 const conduct=n=>{let x=go(n,b,'grant','cultivate-covenant').state;x=go(x,'fire','grant','cultivate-covenant').state;const out=go(x,a,'hit');assert.deepEqual(state(out.state).permissions,{});assert.deepEqual([m(out.state,b),m(out.state,'fire')],[m(x,b),m(x,'fire')]);return out;};
 // Compose a fresh proposal during play rather than requiring an authored
 // combat target for every network attack. Both approvals are separate.
 const {inspectCombatComposition}=await import('./engine.mjs');
 const {availableTacticalApplication}=await import('./combat-routine.mjs');
 // The mature integrated network may sustain a finite spiritual circuit,
 // separately approved by every partner, and revoked after activation.
 {
  const {manifestationResistance}=await import('./combat.mjs');
  const choice={covenantCombat:{network:'chorus',mode:'network',investment:1,allocation:{focus:'defense',output:1,seconds:12}}};
  const preview=inspectCombatComposition(s,a,'player',choice);assert.ok(preview.ready,JSON.stringify(preview));
  assert.equal(preview.authorizations.length,2);
  const draft=resolve(s,{...req(s,a,preview.targetId),inputs:preview.inputs},'player');
  assert.equal(draft.result.status,'committed',JSON.stringify(draft.result));assert.ok(draft.result.success);
  let n=draft.state;
  assert.equal(resolve(n,req(n,a,preview.applicationId),'player').result.reason,'covenant-capability');
  for(const authorization of preview.authorizations){
   n=go(n,authorization.actorId,authorization.targetId,'cultivate-covenant').state;
  }
  const reserve=m(n).cru,partners=structuredClone([m(n,b),m(n,'fire')]);
  const reinforced=go(n,a,preview.applicationId);
  const effect=reinforced.result.combat.reinforcement;
  assert.equal(effect.network,'chorus');assert.equal(effect.conductingGrade,15);
  assert.equal(effect.channel,'spiritual');assert.ok(effect.addedResistance>0);assert.equal(effect.addedForce,undefined);
  assert.equal(m(reinforced.state).cru,reserve-effect.cruCost);
  assert.deepEqual([m(reinforced.state,b),m(reinforced.state,'fire')],partners);assert.deepEqual(state(reinforced.state).permissions,{});
  assert.equal(manifestationResistance(reinforced.state,a,'spiritual').reinforcement.network,'chorus');
  assert.equal(manifestationResistance(reinforced.state,a,'magical'),null);
  assert.equal(manifestationResistance(reinforced.state,a,'spiritual',13),null);
  const cut=structuredClone(reinforced.state);delete cut.covenantFields.r1;
  assert.equal(manifestationResistance(cut,a,'spiritual'),null);
  const moved=structuredClone(reinforced.state);moved.actors.fire.location='hill';assert.equal(manifestationResistance(moved,a,'spiritual'),null);
  n=structuredClone(reinforced.state);n.targets.revokeNetwork=network('revoke-network');validate(n);
  const revoked=go(n,b,'revokeNetwork','cultivate-covenant');
  assert.equal(revoked.state.actors.a.combatReinforcement,undefined);
  assert.equal(manifestationResistance(revoked.state,a,'spiritual'),null);
  assert.equal(m(revoked.state).cru,m(n).cru);
  ctx.diagnostic('Integrated Covenant reinforcement '+JSON.stringify(effect));
  // Repeat through a real drafting and consent sequence on comparable
  // branches. A severed field conducts only integration-grade control;
  // the congenital Throne alters the actor's own efficiency and reflexes.
  const deploy=base=>{
   const p=inspectCombatComposition(base,a,'player',choice);assert.ok(p.ready,JSON.stringify(p));
   const d=resolve(base,{...req(base,a,p.targetId),inputs:p.inputs},'player');assert.equal(d.result.status,'committed',JSON.stringify(d.result));assert.ok(d.result.success);
   let x=d.state;for(const authorization of p.authorizations)x=go(x,authorization.actorId,authorization.targetId,'cultivate-covenant').state;
   return go(x,a,p.applicationId);
  };
  const ordinary=structuredClone(s);delete ordinary.covenantFields.r1;validate(ordinary);
  const integrated=deploy(ordinary).result.combat.reinforcement;
  assert.equal(integrated.conductingGrade,12);assert.ok(integrated.addedResistance<effect.addedResistance);
  const {covenantHeritage}=await import('./covenant-identity.mjs');
  const born=structuredClone(s),heritage=covenantHeritage(),trait='throne-of-ten-thousand-spirits',dev=born.actors.a.living.development;
  born.inheritanceCatalog={...born.inheritanceCatalog,...heritage.inheritanceCatalog};born.supremeInheritances={...born.supremeInheritances,...heritage.supremeInheritances};
  dev.ancestry.lineages.push(trait);dev.constitutions.push({id:trait,nativeLaw:'covenant-v1',origin:'inherited',lineage:trait,expression:'dormant'});validate(born);
  const gifted=deploy(born).result.combat.reinforcement;
  assert.equal(gifted.conductingGrade,15);assert.ok(gifted.cruCost<effect.cruCost);assert.ok(gifted.addedResistance>effect.addedResistance);
  // An additional attack still needs its own exact grants. Control from
  // the paid circuit improves precision, never pays for that attack.
  const follow=structuredClone(s);
  follow.targets.followRecovery=t('resonate',{amount:4});
  delete follow.targets.hit.combat.investment;
  let funded=follow;
  for(const who of [b,'fire']){
   if(m(funded,who).strain)funded=go(funded,who,'regulate','cultivate-covenant').state;
   while(m(funded,who).cru<12)funded=go(funded,who,'followRecovery','cultivate-covenant').state;
  }
  const sustained=deploy(funded).state;
  assert.equal(resolve(sustained,req(sustained,a,'hit'),'player').result.reason,'covenant-capability');
  let armed=sustained;for(const who of [b,'fire'])armed=go(armed,who,'grant','cultivate-covenant').state;
  const unfocused=structuredClone(armed);delete unfocused.actors.a.combatReinforcement;
  const normalStrike=go(unfocused,a,'hit'),guided=go(armed,a,'hit');
  assert.ok(guided.result.combat.reinforcedControl>0,JSON.stringify(guided.result.combat));
  assert.equal(normalStrike.result.combat.reinforcedControl,undefined);
  assert.equal(guided.result.covenant.cruDelta,normalStrike.result.covenant.cruDelta);
  assert.deepEqual(state(guided.state).permissions,{});
  assert.deepEqual([m(guided.state,b),m(guided.state,'fire')],[m(armed,b),m(armed,'fire')]);
  ctx.diagnostic('Integration-grade, inherited and guided network reinforcement '+JSON.stringify({integration:integrated,throne:gifted,guidedControl:guided.result.combat.reinforcedControl,attackCRU:-guided.result.covenant.cruDelta}));
 }
 const choice={covenantCombat:{network:'chorus',mode:'network',opponent:'c',tempo:'quick',investment:2}};
 const preview=inspectCombatComposition(s,a,'player',choice);
 assert.ok(preview.ready,JSON.stringify(preview));assert.equal(preview.requiresIndependentPermission,true);
 assert.equal(preview.authorizations.length,2);assert.deepEqual(preview.authorizations.map(x=>x.actorId).sort(),['fire',b].sort());
 assert.equal(s.targets[preview.applicationId],undefined);
 const proposal={...req(s,a,preview.targetId),inputs:preview.inputs},draft=resolve(s,proposal,'player');
 assert.equal(draft.result.status,'committed',JSON.stringify(draft.result));assert.ok(draft.result.success);validate(draft.state);
 assert.deepEqual(resolve(draft.state,proposal,'player'),draft);
 let prepared=draft.state;assert.deepEqual(state(prepared).permissions,{});
 assert.equal(resolve(prepared,req(prepared,a,preview.applicationId),'player').result.reason,'covenant-capability');
 for(const [index,authorization] of preview.authorizations.entries()){
  const old=m(prepared,authorization.actorId).cru;
  const grant=go(prepared,authorization.actorId,authorization.targetId,'cultivate-covenant');
  prepared=grant.state;assert.equal(m(prepared,authorization.actorId).cru,old-6);
  assert.equal(availableTacticalApplication(prepared,a,prepared.targets[preview.applicationId]),index===1);
  if(index===0)assert.equal(resolve(prepared,req(prepared,a,preview.applicationId),'player').result.reason,'covenant-capability');
 }
 // The same fully authorized application must be executable by a GM-
 // portrayed independent practitioner, not only a player character.
 const {inspectNpcCombatPreparation}=await import('./engine.mjs');
 const npc=structuredClone(prepared);npc.actors[a].controller='world';npc.actors[a].agency={personality:{ambition:80,diligence:80,caution:30,compassion:50,sociability:20},relationships:{},goals:[],memory:[],consents:[],shareable:[],carePolicy:'open'};
 validate(npc);
 const repertoire=inspectNpcCombatPreparation(npc,a,'gm').combatOptions.find(x=>x.targetId===preview.applicationId);
 assert.ok(repertoire?.ready,JSON.stringify(repertoire));
 const npcRequest=req(npc,a,preview.applicationId),npcRelease=resolve(npc,npcRequest,'gm');
 assert.equal(npcRelease.result.status,'committed',JSON.stringify(npcRelease.result));assert.equal(npcRelease.result.success,true);
 assert.equal(npcRelease.result.covenant.cruDelta,-504);assert.equal(npcRelease.result.covenant.conductingGrade,15);
 assert.deepEqual(state(npcRelease.state).permissions,{});assert.deepEqual(resolve(npcRelease.state,npcRequest,'gm'),npcRelease);validate(npcRelease.state);
 const released=go(prepared,a,preview.applicationId);
 assert.equal(released.result.covenant.conductingGrade,15);assert.equal(released.result.covenant.cruDelta,-504);
 assert.ok(released.result.combat.damage>0);assert.deepEqual(state(released.state).permissions,{});
 assert.deepEqual([m(released.state,b),m(released.state,'fire')],[m(prepared,b),m(prepared,'fire')]);
 assert.equal(availableTacticalApplication(released.state,a,released.state.targets[preview.applicationId]),false);
 // The completed request is now a recurring preference of one independent
 // spirit. A fresh matching draft may be chosen, but a stronger or otherwise
 // changed request cannot inherit this preference, nor can a different spirit.
 {
  const base=structuredClone(released.state);
  for(const who of [b,'fire']){
   base.actors[who].controller='world';base.actors[who].attribute=3000;
   base.actors[who].agency={personality:{ambition:0,diligence:90,caution:20,compassion:90,sociability:0},relationships:{},goals:[],memory:[],consents:[],shareable:[],carePolicy:'open'};
  }
  base.actors[b].agency.goals.push({id:'repeat-network-aid',targetId:preview.authorizations.find(x=>x.actorId===b).targetId,intent:'cultivate-covenant',motive:'aid',priority:100,repeat:true,done:false});
  base.targets.networkPartnerRecovery=t('resonate',{amount:4});
  for(const who of [b,'fire']){
   // Restore readiness using the actual native owner before independent
   // selection, then test a depleted copy separately.
   refill(base,who);
  }
  validate(base);
  const propose=(state,selection)=>{
   const p=inspectCombatComposition(state,a,'player',selection);assert.ok(p.ready,JSON.stringify(p));
   const out=resolve(state,{...req(state,a,p.targetId),inputs:p.inputs},'player');assert.equal(out.result.status,'committed',JSON.stringify(out.result));assert.ok(out.result.success);
   return {state:out.state,proposal:p};
  };
  const turn=(state,who,tag)=>resolve(state,{...req(state,who,who,'npc-turn'),requestId:'network-npc-'+tag+'-'+state.revision},'world');
  const same=propose(base,choice),grantId=same.proposal.authorizations.find(x=>x.actorId===b).targetId;
  const before=structuredClone(same.state);
  const wrongId=same.proposal.authorizations.find(x=>x.actorId==='fire').targetId;
  const wrong=resolve(same.state,req(same.state,b,wrongId,'cultivate-covenant'),'gm');
  assert.equal(wrong.result.reason,'covenant-capability');assert.equal(wrong.state,same.state);
  const yes=turn(same.state,b,'match');assert.equal(yes.result.status,'committed',JSON.stringify(yes.result));assert.equal(yes.result.npcAction.targetId,grantId);assert.ok(yes.result.success);
  assert.equal(m(yes.state,b).cru,m(before,b).cru-6);assert.equal(state(yes.state).permissions.pact2.target,same.proposal.applicationId);assert.equal(state(yes.state).permissions.pact3,undefined);
  assert.equal(resolve(yes.state,req(yes.state,a,same.proposal.applicationId),'player').result.reason,'covenant-capability');
  const other=turn(yes.state,'fire','no-policy');assert.equal(state(other.state).permissions.pact3,undefined);
  const willing=structuredClone(yes.state);
  willing.actors.fire.agency.goals.push({id:'repeat-network-fire-aid',targetId:preview.authorizations.find(x=>x.actorId==='fire').targetId,intent:'cultivate-covenant',motive:'aid',priority:100,repeat:true,done:false});
  const second=turn(willing,'fire','second-match');
  assert.equal(second.result.status,'committed',JSON.stringify(second.result));assert.equal(second.result.npcAction.targetId,wrongId);assert.ok(second.result.success);
  assert.equal(state(second.state).permissions.pact3.target,same.proposal.applicationId);
  const combined=go(second.state,a,same.proposal.applicationId);
  assert.deepEqual(state(combined.state).permissions,{});assert.equal(combined.result.covenant.conductingGrade,15);
  const stronger=propose(base,{covenantCombat:{...choice.covenantCombat,investment:3}});
  const refusal=turn(stronger.state,b,'different-intensity');assert.equal(state(refusal.state).permissions.pact2,undefined);
  const depleted=structuredClone(same.state);m(depleted,b).cru=0;
  const recovery=turn(depleted,b,'recovery');assert.equal(recovery.result.status,'committed',JSON.stringify(recovery.result));assert.ok(m(recovery.state,b).cru>0);assert.equal(state(recovery.state).permissions.pact2,undefined);
  validate(yes.state);validate(recovery.state);
  ctx.diagnostic('Independent network policy selected '+yes.result.npcAction.targetId+'; funded recovery '+recovery.result.npcAction.targetId);
 }
 // The exact same proposal protocol supports one divided multi-target
 // contact. The independently consenting spirits do not fund it twice.
 // A genuinely disclosed second target is registered through normal knowledge.
 const groupState=structuredClone(s);
 groupState.world.entities['group-opponent']={kind:'person',name:'Second rival',summary:'Known local rival',links:[{kind:'actor',id:'second-rival'}],revision:0};
 groupState.world.facts['fact-group-opponent']={entityId:'group-opponent',kind:'fact',text:'Known second opponent',discovery:'narrative',revision:0};
 groupState.actors['second-rival']={controller:'second-controller',location:'grove',mana:0,attribute:10,proficiency:0,knowledge:[],living:ordinaryHuman('Second rival')};
 groupState.actors[a].knowledge.push('fact-group-opponent');validate(groupState);
 const areaChoice={covenantCombat:{network:'chorus',mode:'network',opponents:['c','second-rival'],tempo:'committed',investment:1}};
 const areaPreview=inspectCombatComposition(groupState,a,'player',areaChoice);
 assert.ok(areaPreview.ready,JSON.stringify(areaPreview));assert.equal(areaPreview.authorizations.length,2);
 const areaRequest={...req(groupState,a,areaPreview.targetId),inputs:areaPreview.inputs};
 const areaDraft=resolve(groupState,areaRequest,'player');assert.equal(areaDraft.result.status,'committed',JSON.stringify(areaDraft.result));assert.ok(areaDraft.result.success);
 let areaState=areaDraft.state;for(const authorization of areaPreview.authorizations)areaState=go(areaState,authorization.actorId,authorization.targetId,'cultivate-covenant').state;
 const areaHit=go(areaState,a,areaPreview.applicationId);
 // A controlled group request has its own exact grants and the same
 // native reserve cost; it cannot appropriate the previous permission.
 const controlledChoice={covenantCombat:{...areaChoice.covenantCombat,outputCap:5}};
 const cp=inspectCombatComposition(groupState,a,'player',controlledChoice);assert.ok(cp.ready,JSON.stringify(cp));
 const cd=resolve(groupState,{...req(groupState,a,cp.targetId),inputs:cp.inputs},'player');
 assert.equal(cd.result.status,'committed',JSON.stringify(cd.result));assert.ok(cd.result.success);
 let cs=cd.state;for(const authorization of cp.authorizations)cs=go(cs,authorization.actorId,authorization.targetId,'cultivate-covenant').state;
 const limited=go(cs,a,cp.applicationId);
 assert.equal(limited.result.combat.controlledOutput.output,5);
 assert.equal(limited.result.combat.controlledOutput.prepared,areaHit.result.combat.offense.potentialDamage);
 assert.equal(limited.result.covenant.cruDelta,areaHit.result.covenant.cruDelta);
 assert.ok(limited.result.combat.impacts.reduce((n,x)=>n+x.damage,0)<=5);
 assert.deepEqual(state(limited.state).permissions,{});
 ctx.diagnostic('Controlled Covenant group contact '+JSON.stringify({output:limited.result.combat.controlledOutput,cru:limited.result.covenant.cruDelta,damage:limited.result.combat.impacts.map(x=>x.damage)}));
 assert.equal(areaHit.result.covenant.cruDelta,-252);assert.equal(areaHit.result.combat.impacts.length,2);
 assert.deepEqual(state(areaHit.state).permissions,{});assert.deepEqual([m(areaHit.state,b),m(areaHit.state,'fire')],[m(areaState,b),m(areaState,'fire')]);
 const intact=conduct(comparison),severed=conduct(cut);
 assert.equal(intact.result.covenant.conductingGrade,15);assert.equal(severed.result.covenant.conductingGrade,12);
 assert.equal(intact.result.covenant.cruDelta,-504);assert.equal(severed.result.covenant.cruDelta,-56);
 assert.ok(intact.result.combat.damage>severed.result.combat.damage);
 assert.deepEqual(m(intact.state).proofs,m(severed.state).proofs);assert.equal(intact.state.actors.a.living.health.maxHp,severed.state.actors.a.living.health.maxHp);
 ctx.diagnostic('Actual sovereign versus severed network '+JSON.stringify({intact:intact.result.combat.damage,severed:severed.result.combat.damage}));
 const reply=go(s,'c','reply');assert.ok(reply.result.combat.damage>1800000);assert.equal(reply.state.actors.a.living.health.hp,Math.max(0,s.actors.a.living.health.hp-reply.result.combat.damage));
 // Witnessed attacks allow an independent integrated practitioner to
 // request network aid through the same actual proposal transaction.
 {
  const autonomous=structuredClone(s);
  autonomous.actors.a.controller='world';autonomous.actors.a.attribute=3000;
  autonomous.actors.a.agency={personality:{ambition:90,diligence:80,caution:20,compassion:50,sociability:20},relationships:{},goals:[],memory:[],consents:[],shareable:[],carePolicy:'open',combatTactics:true};
  validate(autonomous);
  const contact=go(autonomous,'c','weak');
  const response=resolve(contact.state,{...req(contact.state,a,a,'npc-turn'),requestId:'independent-network-draft'},'world');
  assert.equal(response.result.status,'committed',JSON.stringify(response.result));
  // An autonomous decision may prefer immediate contact to requesting aid.
  // Do not prescribe its choice through the test. Exercise the same
  // proposal directly through the authenticated GM role on a fresh branch.
  assert.deepEqual(state(response.state).permissions,{});
  validate(response.state);
  const p=inspectCombatComposition(contact.state,a,'gm',{covenantCombat:{network:'chorus',mode:'network',opponent:'c',tempo:'quick',investment:1}});
  assert.ok(p.ready,JSON.stringify(p));
  const q={...req(contact.state,a,p.targetId),inputs:p.inputs};
  const draft=resolve(contact.state,q,'gm');
  assert.equal(draft.result.status,'committed',JSON.stringify(draft.result));assert.ok(draft.result.success);
  const application=draft.state.targets[p.applicationId];
  assert.equal(application.covenantUse.network,'chorus');assert.equal(application.combat.opponent,'c');
  assert.deepEqual(state(draft.state).permissions,{});assert.equal(m(draft.state,a).cru,m(contact.state,a).cru);
  assert.deepEqual(resolve(draft.state,q,'gm'),draft);validate(draft.state);
  ctx.diagnostic('Independent decision '+response.result.npcAction.targetId+'; GM-directed network proposal '+p.targetId);
 }
 const weak=go(s,'c','weak');assert.equal(weak.result.combat.damage,0);assert.equal(weak.result.combat.covenantProtection,undefined);assert.equal(m(weak.state).cru,m(s).cru);assert.equal(m(weak.state).strain,0);
 const strong=go(weak.state,'c','strong');assert.equal(strong.result.combat.covenantProtection.absorbed,583200);assert.equal(strong.result.combat.covenantProtection.cruSpent,144);assert.equal(m(strong.state).strain,24);assert.equal(covenantProtectionCapacity(strong.state,a,'spiritual'),0);
 // The shared incoming owner settles active strain before intrinsic anatomy.
 assert.equal(strong.result.combat.damage,2000000-intrinsicDurability(strong.state,a).spiritual-583200);
 assert.deepEqual(m(strong.state,b),m(s,b));assert.deepEqual(m(strong.state,'fire'),m(s,'fire'));
 const regulated=go(strong.state,a,'regulate','cultivate-covenant');assert.equal(regulated.result.elapsed,2);assert.equal(m(regulated.state).strain,0);assert.equal(regulated.state.actors.a.living.health.hp,strong.state.actors.a.living.health.hp);assert.equal(covenantProtectionCapacity(regulated.state,a,'spiritual'),583200);
 const departed=go(s,b,'depart','cultivate-covenant');assert.equal(covenantProtectionCapacity(departed.state,a,'spiritual'),0);
 const {covenantNetworkTempo}=await import('./covenant-apex.mjs');
 assert.equal(covenantNetworkTempo(departed.state,a,8),8);assert.equal(covenantNetworkTempo(s,'c',8),8);
 const silent=structuredClone(s);silent.covenantFields.r1.mode='silent';assert.equal(covenantNetworkTempo(silent,a,8),8);
 const utility=structuredClone(s);delete utility.targets.hit.combat;
 const ordinaryGrant=go(utility,b,'grant','cultivate-covenant');assert.equal(ordinaryGrant.result.elapsed,8);
 // Three renewed attacks without resetting either combatant, spirit grants,
 // resource pools or strain. A willing partner still has to act each time.
 let chain=structuredClone(s);const records=[];
 for(let j=0;j<3;j++){
  const hit='chain-'+j,grant='grant-'+j;chain.targets[hit]=structuredClone(s.targets.hit);chain.targets[grant]=t('authorize-network',{subject:'chorus',target:hit});
  if(j)chain=go(chain,a,'regulate','cultivate-covenant').state;
  for(const who of [b,'fire']){
   if(m(chain,who).cru<6){chain.targets['replenish-'+who]=t('resonate',{amount:4});const replenish=go(chain,who,'replenish-'+who,'cultivate-covenant');assert.equal(replenish.result.elapsed,2);chain=replenish.state;}
   const permission=go(chain,who,grant,'cultivate-covenant');assert.equal(permission.result.elapsed,2);assert.equal(permission.result.covenant.cruDelta,-6);chain=permission.state;
  }
  const out=go(chain,a,hit);chain=out.state;assert.equal(out.result.covenant.cruDelta,-756);assert.deepEqual(state(chain).permissions,{});assert.equal(m(chain).strain,18);
  records.push({elapsed:chain.time-s.time,damage:out.result.combat.damage});
 }
 assert.deepEqual(records.map(x=>x.elapsed),[9,20,35]);assert.equal(m(chain).cru,m(s).cru-2268);
 assert.ok(chain.actors.c.living.health.hp<s.actors.c.living.health.hp);
 ctx.diagnostic('Sustained jointly authorised contacts '+JSON.stringify(records));
 ctx.diagnostic('Earned Covenant XV cross contact '+JSON.stringify({damage:cast.result.combat.damage,reverse:reply.result.combat.damage,field:strong.result.combat.covenantProtection,elapsed:cast.state.time-s.time}));
});

test('advanced inherited comprehension and mature network conducting preserve earned prerequisites and independent consent',async()=>{
 const {withCovenantProgressionDifficulty}=await import('./covenant.mjs');
 const {withCovenantRefinement}=await import('./covenant-refinement.mjs');
 const {withCovenantIdentity,enrollCovenantIdentity,covenantHeritage}=await import('./covenant-identity.mjs');
 const {nativeOffense}=await import('./combat-offense.mjs');
 // Earn the intermediate and advanced proofs through the ordinary native actions.
 // Project the attained fixture onto the steep law to isolate the next study.
 const s=readyXIV(universe());
 s.embodiedAscension=true;
 const law=s.covenantLaws.cv=withCovenantProgressionDifficulty(withCovenantRefinement(withCovenantIdentity(s.covenantLaws.cv)),'high');
 for(const who of Object.keys(s.covenant)){
  enrollCovenantIdentity(s,who,law,{});
  for(const key of Object.keys(m(s,who).study))m(s,who).study[key]=law.studyRequirements[key];
 }
 delete m(s).study['world-manifestation'];
 const heritage=covenantHeritage();s.inheritanceCatalog=heritage.inheritanceCatalog;s.supremeInheritances=heritage.supremeInheritances;
 refill(s);
 const exercise=t('study',{subject:'world-manifestation',effort:6});
 const ordinary=plan(s,exercise);assert.equal(ordinary.reason,undefined);
 const gifted=structuredClone(s),worldId='worldbound-covenant-soul';
 gifted.actors[a].living.development.constitutions.push({id:worldId,nativeLaw:'covenant-v1',origin:'inherited',lineage:worldId,expression:'dormant'});
 const learned=plan(gifted,exercise);assert.equal(learned.reason,undefined);
 assert.ok(learned.studyGain>=3*ordinary.studyGain-2);assert.equal(learned.cru,ordinary.cru);
 assert.equal(learned.action.seconds,ordinary.action.seconds);
 assert.equal(plan(gifted,t('study',{subject:'realm-manifestation',effort:6})).reason,'covenant-capability');
 const eyes=structuredClone(s),eyeId='eyes-of-the-primordial-spirit';
 eyes.actors[a].living.development.constitutions.push({id:eyeId,nativeLaw:'covenant-v1',origin:'inherited',lineage:eyeId,expression:'dormant'});
 assert.equal(plan(eyes,exercise).studyGain,law.studyRequirements['world-manifestation']);
 const before=structuredClone(m(gifted).proofs),contracts=structuredClone(gifted.covenantPacts);
 act(gifted,exercise);assert.deepEqual(m(gifted).proofs,before);assert.deepEqual(gifted.covenantPacts,contracts);
 assert.equal(m(gifted).study['world-manifestation'],learned.studyGain);
 // A repeat network attack is an actual authorized action, not a new breakthrough.
 const throne='throne-of-ten-thousand-spirits',attack={...s.targets.chorusUse,context:{...s.targets.chorusUse.context,uses:1},combat:{kind:'strike',damageKind:'spiritual',scaling:'native',damage:1,targetId:b}};
 s.targets.chorusUse=attack;
 s.actors[a].living.development.constitutions.push({id:throne,nativeLaw:'covenant-v1',origin:'inherited',lineage:throne,expression:'dormant'});
 refill(s);refill(s,b);refill(s,'fire');
 assert.equal(getPlan(s,attack,a,'chorusUse').reason,'covenant-capability');
 act(s,permit,b);assert.equal(getPlan(s,attack,a,'chorusUse').reason,'covenant-capability');act(s,permit,'fire');
 const paid=getPlan(s,attack,a,'chorusUse');assert.equal(paid.reason,undefined);assert.ok(paid.resonanceOutput>paid.cru);
 const normal=structuredClone(s);normal.actors[a].living.development.constitutions=[];
 const fullCost=getPlan(normal,normal.targets.chorusUse,a,'chorusUse');assert.equal(fullCost.reason,undefined);
 assert.equal(paid.resonanceOutput,fullCost.cru);assert.equal(paid.modifier,fullCost.modifier);
 const cheap=nativeOffense(s,a,attack,{covenant:paid}),expensive=nativeOffense(normal,a,normal.targets.chorusUse,{covenant:fullCost});
 assert.equal(cheap.reason,undefined);assert.equal(expensive.reason,undefined);assert.ok(cheap.potentialDamage>=expensive.potentialDamage);
 const reserve=m(s).cru,other=[m(s,b).cru,m(s,'fire').cru];
 act(s,attack);assert.equal(m(s).cru,reserve-paid.cru);assert.deepEqual([m(s,b).cru,m(s,'fire').cru],other);assert.equal(getPlan(s,s.targets.chorusUse,a,'chorusUse').reason,'covenant-capability');
});


test('congenital sovereign architecture changes actual local grants and interception without borrowing spirit reserves',async()=>{
 const {covenantHeritage}=await import('./covenant-identity.mjs');
 const {covenantNetworkTempo,protectCovenantExposure}=await import('./covenant-apex.mjs');
 const born=universe(true),heritage=covenantHeritage();
 born.inheritanceCatalog=heritage.inheritanceCatalog;born.supremeInheritances=heritage.supremeInheritances;
 for(const id of ['throne-of-ten-thousand-spirits','worldbound-covenant-soul'])born.actors[a].living.development.constitutions.push({id,nativeLaw:'covenant-v1',origin:'inherited',lineage:id,expression:'dormant'});
 validateCovenant(born);
 const gifted=readyXIV(born),ordinary=readyXIV(universe(true));
 for(const s of [gifted,ordinary]){
  refill(s);refill(s,b);refill(s,'fire');
  s.targets.nativeHit={...structuredClone(s.targets.chorusUse),context:{...s.targets.chorusUse.context,uses:1},combat:{kind:'strike',opponent:b,damageKind:'spiritual',scaling:'native',damage:1}};
 }
 const grant=t('authorize-network',{subject:'chorus',target:'nativeHit'});
 assert.equal(covenantNetworkTempo(ordinary,b,8,'chorus'),8);
 assert.equal(covenantNetworkTempo(gifted,b,8,'chorus'),4);
 assert.equal(covenantNetworkTempo(gifted,b,8,'other'),8);
 assert.equal(getPlan(gifted,gifted.targets.nativeHit,a,'nativeHit').reason,'covenant-capability');
 const spiritCRU=m(gifted,b).cru,time=gifted.time;
 act(gifted,grant,b);assert.equal(gifted.time-time,4);assert.equal(spiritCRU-m(gifted,b).cru,6);
 assert.equal(getPlan(gifted,gifted.targets.nativeHit,a,'nativeHit').reason,'covenant-capability');
 act(gifted,grant,'fire');assert.equal(getPlan(gifted,gifted.targets.nativeHit,a,'nativeHit').reason,undefined);
 const contacts={location:'grove',combatImpact:true},hit={onSuccess:{damage:500,damageKind:'spiritual'}};
 // At the same attained grade and opened architecture, the congenital
 // owner spends less personal resonance on the same actual interception.
 const before=structuredClone([m(gifted,b),m(gifted,'fire')]);
 const normal=protectCovenantExposure(ordinary,a,contacts,hit,true),special=protectCovenantExposure(gifted,a,contacts,hit,true);
 assert.equal(normal.report.absorbed,500);assert.equal(special.report.absorbed,500);
 assert.ok(special.report.cruSpent<normal.report.cruSpent);
 assert.ok(special.report.strain<=normal.report.strain);
 assert.deepEqual([m(gifted,b),m(gifted,'fire')],before);
 // The Throne's regional advantage survives the transition to a world:
 // each spirit still pays its own grant, but the world nexus conducts it
 // faster than the ordinary twelve-chamber topology.
 refill(gifted);approve(gifted,'world');act(gifted,world);refill(gifted);
 assert.equal(v(gifted).grade.number,14);
 assert.equal(covenantNetworkTempo(gifted,b,8,'chorus'),3);
 act(gifted,network('leave-network'),b);
 assert.equal(covenantNetworkTempo(gifted,a,8,'chorus'),8);
 assert.equal(getPlan(gifted,gifted.targets.nativeHit,a,'nativeHit').reason,'covenant-capability');
 assert.equal(protectCovenantExposure(gifted,a,contacts,hit,true).report,undefined);
 validateCovenant(gifted);
});

test('earned World Covenant conducts intermediate local grants and owner-funded defence before Primordial Authority',async()=>{
 const {covenantNetworkTempo,protectCovenantExposure,covenantProtectionCapacity}=await import('./covenant-apex.mjs');
 const s=readyXIV(universe(true));
 assert.equal(v(s).grade.number,13);
 assert.equal(covenantNetworkTempo(s,b,8,'chorus'),8);
 const incoming={location:'grove',combatImpact:true},hit={onSuccess:{damage:2000000,damageKind:'spiritual'}};
 const regionalCapacity=covenantProtectionCapacity(s,a,'spiritual');
 const regional=protectCovenantExposure(structuredClone(s),a,incoming,hit,true);
 assert.equal(regional.report.absorbed,regionalCapacity);
 approve(s,'world');act(s,world);refill(s);
 assert.equal(v(s).grade.number,14);
 assert.equal(covenantField(s,'hill').scope,'w1');
 assert.equal(covenantField(s,'far'),undefined);
 assert.equal(covenantNetworkTempo(s,b,8,'chorus'),4);
 assert.equal(covenantNetworkTempo(s,b,8,'other'),8);
 s.targets.worldHit={...structuredClone(s.targets.chorusUse),context:{...s.targets.chorusUse.context,uses:1},combat:{kind:'strike',opponent:b,damageKind:'spiritual',scaling:'native',damage:1}};
 assert.equal(getPlan(s,s.targets.worldHit,a,'worldHit').reason,'covenant-capability');
 refill(s,b);refill(s,'fire');
 const grant=t('authorize-network',{subject:'chorus',target:'worldHit'});
 const time=s.time,cru=m(s,b).cru;
 act(s,grant,b);assert.equal(s.time-time,4);assert.equal(cru-m(s,b).cru,6);
 assert.equal(getPlan(s,s.targets.worldHit,a,'worldHit').reason,'covenant-capability');
 act(s,grant,'fire');assert.equal(getPlan(s,s.targets.worldHit,a,'worldHit').reason,undefined);
 const peers=structuredClone([m(s,b),m(s,'fire'),s.covenantNetworks,s.covenantPacts]);
 const worldCapacity=covenantProtectionCapacity(s,a,'spiritual');
 // Re-establish an actual regional field at XIV: personal attainment
 // and reserve survive but regional interception cannot borrow World flow.
 const regionalAgain=structuredClone(s);refill(regionalAgain);approve(regionalAgain,'region');act(regionalAgain,regionalAgain.targets.region);refill(regionalAgain);
 assert.equal(v(regionalAgain).grade.number,14);assert.equal(covenantField(regionalAgain,'grove').scope,'r1');
 const smaller=covenantProtectionCapacity(regionalAgain,a,'spiritual');assert.ok(smaller<worldCapacity);
 const regionalHit=protectCovenantExposure(regionalAgain,a,incoming,hit,true);assert.equal(regionalHit.report.absorbed,smaller);assert.equal(regionalHit.report.scope,'r1');validateCovenant(regionalAgain);
 const defended=protectCovenantExposure(s,a,incoming,hit,true);
 assert.equal(defended.report.absorbed,worldCapacity);
 assert.ok(worldCapacity>regionalCapacity);
 assert.ok(defended.report.cruSpent>0);
 assert.ok(m(s).strain<=s.covenantLaws.cv.maxStrain);
 assert.deepEqual([m(s,b),m(s,'fire'),s.covenantNetworks,s.covenantPacts],peers);
 act(s,network('leave-network'),b);
 assert.equal(covenantNetworkTempo(s,a,8,'chorus'),8);
 assert.equal(protectCovenantExposure(s,a,incoming,hit,true).report,undefined);
 validateCovenant(s);
});

test('an earned Worldbound Procession extends its witnessed regional design through world and realm routes with one finite ledger',async()=>{
 const {covenantHeritage}=await import('./covenant-identity.mjs');
 const {prepareCovenantPassage,consumeCovenantPassage,covenantManifestationPresence,covenantFieldPressure}=await import('./covenant-apex.mjs');
 const {domainContest}=await import('./combat-domains.mjs');
 const born=universe(true),heritage=covenantHeritage(),gift='worldbound-covenant-soul';
 born.inheritanceCatalog=heritage.inheritanceCatalog;born.supremeInheritances=heritage.supremeInheritances;
 born.actors[a].living.development.constitutions.push({id:gift,nativeLaw:'covenant-v1',origin:'inherited',lineage:gift,expression:'dormant'});
 validateCovenant(born);const s=readyXIV(born);
 s.worldScopes.r1.locations.push('ford');
 const route=(from,to,knowledge)=>({location:from,progress:0,travel:{to,seconds:8,cost:2,knowledge,requires:['walk'],requiresCompletion:'blocked-'+from}});
 for(const [from,to,fact,key] of [['grove','ford','fact-r1','ford'],['hill','grove','fact-r1','hill-pass'],['far','grove','fact-r1','realm-pass']]){
  s.targets['blocked-'+from]={location:from,progress:0,context:{actorId:a,description:'Clear the obstruction',dc:1,cost:1,seconds:4,uses:1,requiresKnowledge:[],successFacts:[]}};
  s.targets[key]=route(from,to,fact);
 }
 const expression={name:'Procession of the Horizon',appearance:'A ribbon of starlit spirits',route:'ford',ward:'magical'};
 s.targets.localProcession={...region,covenant:{...region.covenant,expression}};
 s.targets.worldProcession={...world,covenant:{...world.covenant,foundation:'localProcession',expression:{...expression,applications:[{name:'World Road',route:'hill-pass'}]}}};
 s.targets.realmProcession={...realm,covenant:{...realm.covenant,foundation:'localProcession',expression:{...expression,applications:[{name:'World Road',route:'hill-pass'},{name:'Realm Road',route:'realm-pass'}]}}};
 for(const k of ['localProcession','worldProcession','realmProcession'])validateCovenantTarget(s,s.targets[k]);
 assert.equal(sovereignConsentRelevant(s,permitA('worldProcession')),false);
 refill(s);approve(s,'localProcession');act(s,s.targets.localProcession);
 const crossing=prepareCovenantPassage(s,a,'ford',s.targets.ford);assert.ok(crossing);
 assert.equal(consumeCovenantPassage(s,crossing.covenantPassage).remaining,1);
 refill(s);approve(s,'world');act(s,world);refill(s);
 assert.equal(v(s).grade.number,14);assert.equal(sovereignConsentRelevant(s,permitA('worldProcession')),true);
 refill(s,b);refill(s,'fire');act(s,permitA('worldProcession'),b);
 assert.equal(getPlan(s,s.targets.worldProcession,a,'worldProcession').reason,'covenant-capability');
 act(s,permitA('worldProcession'),'fire');act(s,s.targets.worldProcession);refill(s);
 assert.equal(s.covenantFields.r1.passage.remaining,4);assert.equal(s.covenantFields.r2.passage,undefined);
 assert.equal(s.covenantFields.r2.scope,'w1');assert.equal(covenantManifestationPresence(s,a).control,4);
 assert.equal(covenantFieldPressure(s,a,1,'magical'),5);
 const strike={location:'grove',combat:{damageKind:'magical'}};
 assert.ok(domainContest(s,b,a,strike,1,{system:'arcane'},true).adjustment>0);
 // Actual separately consented network and bilateral applications share
 // neither a permission nor the Procession's enhanced native control.
 {
  const branch=structuredClone(s);
  branch.targets.processionUse={...structuredClone(use2),covenantUse:{law:'cv',network:'chorus',mode:'network'}};
  branch.targets.bilateralUse=structuredClone(cooperative);
  const permitUse=t('authorize-network',{subject:'chorus',target:'processionUse'});
  refill(branch,b);refill(branch,'fire');act(branch,permitUse,b);act(branch,permitUse,'fire');
  act(branch,auth('bilateralUse'),b);
  const q=(state,key)=>getPlan(state,state.targets[key],a,key);
  const bare=structuredClone(branch);delete bare.covenantFields.r1.passage;
  const enhanced=q(branch,'processionUse'),ordinary=q(bare,'processionUse');
  assert.equal(enhanced.reason,undefined,JSON.stringify(enhanced));assert.equal(ordinary.reason,undefined,JSON.stringify(ordinary));
  assert.equal(enhanced.presence.control,4);assert.equal(enhanced.modifier,ordinary.modifier+4);
  assert.equal(enhanced.strain,Math.max(0,ordinary.strain-2));assert.equal(enhanced.cru,ordinary.cru);
  const bilateral=q(branch,'bilateralUse'),unmanifested=q(bare,'bilateralUse');
  assert.equal(bilateral.reason,undefined,JSON.stringify(bilateral));assert.equal(bilateral.presence,undefined);
  assert.equal(bilateral.modifier,unmanifested.modifier);assert.equal(bilateral.strain,unmanifested.strain);
  const wrongChannel=structuredClone(branch);wrongChannel.targets.processionUse.combat={kind:'strike',damageKind:'kinetic'};
  assert.equal(q(wrongChannel,'processionUse').presence,undefined);
  const before=m(branch).cru;act(branch,branch.targets.processionUse);
  assert.equal(m(branch).cru,before-enhanced.cru);assert.deepEqual(state(branch).permissions,{});
  assert.equal(branch.covenantFields.r1.passage.remaining,s.covenantFields.r1.passage.remaining);
  assert.ok(!q(branch,'bilateralUse').reason);act(branch,branch.targets.bilateralUse);
  validateCovenant(branch);
 }

 s.actors.visitor={location:'hill',mana:100,knowledge:['fact-r1'],living:{health:{hp:100,injuries:[]}}};
 const other=prepareCovenantPassage(s,'visitor','hill-pass',s.targets['hill-pass']);
 assert.ok(other);assert.equal(other.covenantPassage.region,'r1');
 assert.equal(consumeCovenantPassage(s,other.covenantPassage).remaining,3);
 assert.equal(s.targets['blocked-hill'].progress,0);
 const replaced=structuredClone(s);replaced.covenantFields.r2.mode='silent';
 assert.equal(prepareCovenantPassage(replaced,'visitor','hill-pass',replaced.targets['hill-pass']),null);
 const forged=structuredClone(s);forged.covenantFields.r2.passage=structuredClone(forged.covenantFields.r1.passage);
 assert.throws(()=>validateCovenant(forged),/invalid Covenant field/);
 validateCovenant(s);
 open(s,'sovereignty');learn(s,'realm-manifestation');refill(s);approve(s,'realm');act(s,realm);refill(s);
 assert.equal(v(s).grade.number,15);assert.equal(s.covenantFields.r1.passage,undefined);
 approve(s,'realmProcession');act(s,s.targets.realmProcession);refill(s);
 assert.equal(s.covenantFields.r1.passage.remaining,5);assert.equal(s.covenantFields.r3.passage,undefined);
 s.actors.visitor.location='far';
 const distant=prepareCovenantPassage(s,'visitor','realm-pass',s.targets['realm-pass']);assert.ok(distant);
 assert.equal(consumeCovenantPassage(s,distant.covenantPassage).remaining,4);
 assert.deepEqual(m(s).personalProcessions.localProcession,{crossings:3,routes:{ford:1,'hill-pass':1,'realm-pass':1},designs:['worldProcession','realmProcession']});
 assert.equal(covenantFieldPressure(s,a,1,'magical'),6);
 // The inherited soul's earned evolutions retain more control under
 // strain while preserving the same maximum and finite personal reserve.
 const stabilized=structuredClone(s);act(stabilized,t('awaken-covenant-trait',{subject:gift}));act(stabilized,t('evolve-covenant-trait',{subject:gift,stage:1}));refill(stabilized);act(stabilized,t('evolve-covenant-trait',{subject:gift,stage:2}));refill(stabilized);
 const stableField=stabilized.covenantFields.r1;assert.ok(stableField.passage.until>stabilized.time);
 assert.equal(covenantFieldPressure(stabilized,a,1,'magical'),6);
 const ordinary=structuredClone(stabilized);delete m(ordinary).evolutions;
 const limit=stabilized.covenantLaws.cv.maxStrain;for(const x of [ordinary,stabilized])m(x).strain=Math.floor(limit/2);
 assert.ok(covenantFieldPressure(stabilized,a,1,'magical')>covenantFieldPressure(ordinary,a,1,'magical'));
 const attack={location:'grove',combat:{damageKind:'magical'}};
 assert.ok(domainContest(stabilized,b,a,attack,1,{system:'arcane'},true).adjustment>domainContest(ordinary,b,a,attack,1,{system:'arcane'},true).adjustment);
 m(stabilized).strain=limit;assert.equal(covenantFieldPressure(stabilized,a,1,'magical'),0);validateCovenant(stabilized);
 act(s,network('leave-network'),b);
 assert.equal(covenantManifestationPresence(s,a),null);
 assert.equal(prepareCovenantPassage(s,'visitor','realm-pass',s.targets['realm-pass']),null);
 validateCovenant(s);
});

test('evolved Throne conducts a sovereign network across its established world while each spirit retains independent location-bound consent',async()=>{
 const {covenantHeritage}=await import('./covenant-identity.mjs');
 const {covenantFieldPressure,covenantNetworkTempo,covenantProtectionCapacity,protectCovenantExposure,covenantSovereignConduction}=await import('./covenant-apex.mjs');
 const {domainContest}=await import('./combat-domains.mjs');
 const initial=universe(true),heritage=covenantHeritage(),gift='throne-of-ten-thousand-spirits';
 initial.inheritanceCatalog=heritage.inheritanceCatalog;initial.supremeInheritances=heritage.supremeInheritances;
 initial.actors[a].living.development.constitutions.push({id:gift,nativeLaw:'covenant-v1',origin:'inherited',lineage:gift,expression:'dormant'});
 validateCovenant(initial);const s=readyXIV(initial);
 refill(s);approve(s,'world');act(s,world);refill(s);
 s.targets.worldShelter={...world,covenant:{...world.covenant,shelter:true}};
 const remote={...permitA('worldShelter'),location:'hill'},home=permitA('worldShelter');
 const separated=structuredClone(s);separated.actors[b].location='hill';
 assert.equal(covenantProtectionCapacity(separated,a,'spiritual'),0);
 assert.equal(plan(separated,remote,b).reason,'covenant-capability');
 act(s,t('awaken-covenant-trait',{subject:gift}));
 act(s,t('evolve-covenant-trait',{subject:gift,stage:1}));refill(s);
 const partial=structuredClone(s);partial.actors[b].location='hill';
 assert.equal(covenantProtectionCapacity(partial,a,'spiritual'),0);
 act(s,t('evolve-covenant-trait',{subject:gift,stage:2}));refill(s);refill(s,b);refill(s,'fire');
 s.actors[b].location='hill';validateCovenant(s);
 assert.ok(covenantProtectionCapacity(s,a,'spiritual')>0);
 assert.ok(covenantFieldPressure(s,a,1,'spiritual')>0);
 assert.ok(covenantNetworkTempo(s,b,8,'chorus')<8);
 // The evolved Throne can authorize a remote ordinary network contact,
 // but sovereign amplification requires an unbroken, attained field.
 {
  const branch=structuredClone(s);
  branch.targets.nativeHit={...structuredClone(branch.targets.chorusUse),context:{...branch.targets.chorusUse.context,uses:1},combat:{kind:'strike',opponent:'fire',damageKind:'spiritual',scaling:'native',damage:1}};
  const grant=t('authorize-network',{subject:'chorus',target:'nativeHit'});
  act(branch,{...grant,location:'hill'},b);act(branch,grant,'fire');
  const hit=branch.targets.nativeHit,paid=getPlan(branch,hit,a,'nativeHit');
  assert.equal(paid.reason,undefined,JSON.stringify(paid));assert.equal(covenantSovereignConduction(branch,a,'chorus',4),14);
  const clash=domainContest(branch,a,'fire',hit,4,{system:'covenant'},true,{covenant:paid});
  assert.ok(clash.adjustment<0);assert.equal(clash.report.attacking,'covenant-resonance');
  assert.equal(domainContest(branch,a,'fire',hit,4,{system:'covenant'},true,{covenant:{...paid,networkUse:false}}),null);
  const cut=structuredClone(branch);cut.covenantFields.r2.mode='silent';
  const ordinary=getPlan(cut,cut.targets.nativeHit,a,'nativeHit');
  assert.equal(ordinary.reason,undefined,JSON.stringify(ordinary));assert.equal(covenantSovereignConduction(cut,a,'chorus',4),0);
  assert.ok(paid.cru>ordinary.cru);assert.ok(paid.strain<ordinary.strain);assert.equal(paid.conductingGrade,14);assert.equal(ordinary.conductingGrade,12);
  const {nativeOffense}=await import('./combat-offense.mjs');
  const output=nativeOffense(branch,a,hit,{covenant:paid}),disrupted=nativeOffense(cut,a,cut.targets.nativeHit,{covenant:ordinary});
  assert.equal(output.reason,undefined);assert.equal(disrupted.reason,undefined);assert.ok(output.potentialDamage>disrupted.potentialDamage);
  assert.equal(domainContest(cut,a,'fire',cut.targets.nativeHit,4,{system:'covenant'},true,{covenant:ordinary}),null);
  const kin={...hit,combat:{...hit.combat,damageKind:'kinetic'}};
  assert.equal(domainContest(branch,a,'fire',kin,4,{system:'covenant'},true,{covenant:paid}),null);
  const local=structuredClone(branch);local.actors[b].location='grove';
  local.covenantFields.r1.scope='r1';assert.equal(covenantSovereignConduction(local,a,'chorus',4),13);
  const partners=structuredClone([m(branch,b),m(branch,'fire')]);const reserve=m(branch).cru;
  act(branch,hit);assert.equal(m(branch).cru,reserve-paid.cru);assert.deepEqual([m(branch,b),m(branch,'fire')],partners);assert.deepEqual(state(branch).permissions,{});
 }
 const before=m(s,b).cru;
 act(s,remote,b);assert.equal(m(s,b).cru,before-10);
 assert.equal(s.covenantSovereignPermissions.chorus.pact2.source,'hill');
 assert.equal(getPlan(s,s.targets.worldShelter,a,'worldShelter').reason,'covenant-capability');
 act(s,home,'fire');
 const stale=structuredClone(s);stale.actors[b].location='grove';
 assert.equal(getPlan(stale,stale.targets.worldShelter,a,'worldShelter').reason,'covenant-capability');
 const silent=structuredClone(s);silent.covenantFields.r2.mode='silent';
 assert.equal(covenantProtectionCapacity(silent,a,'spiritual'),0);
 assert.equal(getPlan(silent,silent.targets.worldShelter,a,'worldShelter').reason,'covenant-capability');
 const outside=structuredClone(s);outside.actors[b].location='far';
 assert.equal(covenantProtectionCapacity(outside,a,'spiritual'),0);
 const unknown=structuredClone(s);unknown.actors[b].knowledge=unknown.actors[b].knowledge.filter(k=>k!=='fact-w1');
 assert.equal(covenantProtectionCapacity(unknown,a,'spiritual'),0);
 const partners=structuredClone([m(s,b),m(s,'fire')]);
 act(s,s.targets.worldShelter);refill(s);
 assert.equal(s.covenantFields.r2.shelter,true);
 assert.equal(s.covenantSovereignPermissions.chorus,undefined);
 assert.deepEqual([m(s,b),m(s,'fire')],partners);
 const incoming={location:'hill',combatImpact:true},hit={onSuccess:{damage:10000,damageKind:'spiritual'}};
 // The evolved Throne sustains the actual shelter across its attained
 // world, not a local manifestation granted to a remote beneficiary.
 const {covenantShelterAuthority}=await import('./covenant-apex.mjs');
 const remoteField=covenantShelterAuthority(s,b,'hill',4,'spiritual');
 assert.equal(remoteField.owner,a);assert.ok(remoteField.pressure>0);
 assert.equal(covenantShelterAuthority(s,b,'hill',4,'magical'),null);
 const remoteCut=structuredClone(s);remoteCut.covenantFields.r2.mode='silent';
 assert.equal(covenantShelterAuthority(remoteCut,b,'hill',4,'spiritual'),null);
 const remoteEmpty=structuredClone(s);m(remoteEmpty).cru=0;
 assert.equal(covenantShelterAuthority(remoteEmpty,b,'hill',4,'spiritual'),null);
 const defended=protectCovenantExposure(s,b,incoming,hit,true);
 assert.equal(defended.report.protector,a);assert.ok(defended.report.absorbed>0);
 assert.deepEqual([m(s,b),m(s,'fire')],partners);
 act(s,{...network('leave-network'),location:'hill'},b);
 assert.equal(covenantProtectionCapacity(s,a,'spiritual'),0);
 validateCovenant(s);
});
