import {controlKnown} from './lineage-awareness.mjs';
import {validateWonder,prepareWonder,applyWonder} from './learned-wonders.mjs';
import {lineageControl,soulResponse,soulStabilisation} from './learned-lineages.mjs';
import {recovered,efficientCost} from './resource-yield.mjs';
import {validationTargets,targetsAt} from './validation-targets.mjs';
import {nativePreparationSeconds,nativeStudyLimit} from './native-development.mjs';
import {academyCultivationEnvironment} from './academy-sponsorship.mjs';
import {nativeLearningWithCondition,protectedCultivationLoss} from './native-trauma.mjs';
import {nativeWound,restoreNativeWound} from './native-trauma.mjs';
import {expressionKinds,validateExpressionTarget,validateExpressionState,prepareExpression,applyExpression,soulExpressionView} from './soul-expressions.mjs';
import {soulAscension,soulContactPressure,validateSoulRefinementLaw,refinedSoulReserve,maxCoherence,recoveryScale,refinedRecoveryLimit,validateSoulInsights,prepareSoulInsight,applySoulInsight,refinedAccessCost,wardKinds,validateSoulWardTarget,validateSoulWard,prepareSoulWard,applySoulWard,soulRefinementView,soulRefinementRequired,soulStudyRequired,soulStudyStart,soulStudyAt,soulStudyForStage} from './soul-refinement.mjs';
import {validateSoulArchitectureLaw,validateSoulArchitectureState,validateSoulEvolution,prepareSoulEvolution,applySoulEvolution,evolved,lotusRecovery,crucibleProtection,originContinuity,soulArchitectureView,lesserCapacity,lesserAfter,lesserGuard,lesserAccessCost} from './soul-architecture.mjs';
import {fieldAuthority,validateCycleRenewal,prepareCycleRenewal,applyCycleRenewal,validateOriginTarget,prepareOrigin,applyOrigin,validateOrigins,validateOriginAccess,originAccess,rootRecovery} from './soul-origin.mjs';
import {extraSoulKinds,validateExtraSoulTarget,prepareExtraSoul,applyExtraSoul,validateSoulArchives,validateExtraSoulAccess,extraSoulAccess,heartProtection} from './soul-supreme.mjs';
import {soulFamily,identityKinds,validateSoulIdentityLaw,validateSoulAptitudes,enrollSoulAptitudes,aptitudeGrade,soulAptitudeView,soulSpecialty,soulInheritedStudy,inheritedSoulRecovery,soulReconstructionCost,soulHeritageCapacity,innateSoulGift,supremeSoulCapacity,supremeEssenceCapacity,supremeEssenceIntake,innateLotus,validateSoulGiftTarget,prepareSoulGift,applySoulGift,protectSoulIdentity} from './soul-identity.mjs';
import {apexStages,apexKinds,apexConfig,soulLimit,apexAuthority,validateApexLaw,validateApexState,apexEvidence,validateApexTarget,prepareApex,applyApex,validateApexAccess,apexAccess,resistSoulLoss,apexView,prepareWorldSoulRelease,soulRealmAt} from './soul-apex.mjs';
import {chorusKind,chorusKinds,chorusReleaseKind,chorusApplication,soulManifestationPresence,validateChorusTarget,prepareChorus,applyChorus,activeSoulChorus,severChorusLinks,planChorusContact,witnessChorusContact,manifestationStages,manifestationKinds,manifestationConfig,validateManifestationLaw,validateManifestationState,manifestationEvidence,validateManifestationTarget,prepareManifestation,applyManifestation,manifestationAccess,validateManifestationAccess,manifestationView} from './soul-manifestation.mjs';
// SC-01: recovered structure identities and ladder; provisional early capability requirements.
const own=(o,k)=>!!o&&Object.hasOwn(o,k);
const rec=x=>x!==null&&typeof x==='object'&&!Array.isArray(x);
const only=(o,ks)=>rec(o)&&Object.keys(o).every(k=>ks.includes(k));
const id=x=>typeof x==='string'&&/^[a-zA-Z0-9_-]{1,80}$/.test(x)&&!['__proto__','constructor','prototype'].includes(x);
const int=(x,min=0,max=1000000)=>Number.isSafeInteger(x)&&x>=min&&x<=max;
export const transformations=Object.freeze(['Soul Awakening','Soul Perception','Soul Fortification','Resonance Formation','Soul Condensation','Soul Core','Inner Soul Palace','Soul Refinement','Soul Projection','Soul Incarnation','Soul Multiplicity','Soul Dominion','True Soul','Undying Soul','Sovereign Soul','World Soul','Astral Soul','Primordial Soul']);
export const soulGroups=Object.freeze({seed:1,facet:12,channel:36,node:72,anchor:144,veil:3});
const groupNames=Object.keys(soulGroups),slots=g=>Array.from({length:soulGroups[g]},(_,i)=>g+'-'+(i+1));
export const soulStructures=Object.freeze(groupNames.flatMap(slots));
// Candidate dependencies: each channel relates to one facet, each node to one channel,
// each anchor to one node; veils are sequential. No claim of recovered exact topology.
const anatomy=Object.fromEntries(groupNames.flatMap((g,j)=>slots(g).map((k,i)=>[k,{group:g,minimum:[0,1,3,4,6,7][j],requires:j===0?[]:g==='veil'?[slots('anchor')[i*48],...(i?[slots('veil')[i-1]]:[])]:[slots(groupNames[j-1])[i%soulGroups[groupNames[j-1]]]]}])));
const stages=['awaken','perceive','fortify','resonate','condense','core','palace','refine',...manifestationStages,...apexStages];
export const soulTransformationKinds=Object.freeze([...stages]);
const profiles={F:[1,0,400],E:[2,0,250],D:[3,1,150],C:[5,2,100],B:[8,3,60],A:[12,5,30],S:[20,8,9],SS:[32,12,1]};
export const soulBaseLearning=grade=>(profiles[grade]??profiles.F)[0];
export function soulMethodProven(s,a,id){
 const actor=s.actors[a],proof='fact-'+id+'-proven';
 return !!actor?.knowledge.includes('fact-'+id)&&actor.knowledge.includes(proof)&&Object.entries(s.targets).some(([k,t])=>k.startsWith(id+'-')&&t.context?.actorId===a&&t.soulAccess?.focus&&t.progress>0&&t.context.successFacts.includes(proof));
}
const vesselKinds=['manifest-soul-vessel','restore-soul-vessel'];
const kinds=['invoke-soul-wonder',...vesselKinds,...chorusKinds,'restore-personal-identity',...expressionKinds,...wardKinds,...stages,...manifestationKinds,...apexKinds,...identityKinds,...extraSoulKinds,'evolve-soul-constitution','cycle-renewal','prepare-supreme-origin','open-structure','meditate','gather-essence','study-perception','study-resonance','study-refinement','assess','awaken-trait','stabilize','restore-soul-anchor'];
export const soulIntent='cultivate-soul';
export function candidateSoulLaw(advanced=false){return {name:'SC-01 candidate',reserve:20,essenceCapacity:100,perception:4,resonance:6,refinement:8,fortification:12,structureCost:1,stageCosts:[0,2,3,4,5,6,7,8],essenceCosts:[0,0,0,0,4,6,8,10],reserveGains:[0,0,5,5,10,15,20,25],traits:{},...(advanced?{manifestation:manifestationConfig(),stageCosts:[0,2,3,4,5,6,7,8,10,12,14,16],essenceCosts:[0,0,0,0,4,6,8,10,12,14,16,18],reserveGains:[0,0,5,5,10,15,20,25,30,35,40,45]}:{}),...(advanced===2?{apex:apexConfig(),essenceCapacity:200,stageCosts:[0,2,3,4,5,6,7,8,10,12,14,16,18,20,22,24,26,30],essenceCosts:[0,0,0,0,4,6,8,10,12,14,16,18,20,22,24,26,28,32],reserveGains:[0,0,5,5,10,15,20,25,30,35,40,45,50,55,60,70,80,100]}:{})};}
const grade=(s,a)=>s.actors[a].living.development?.potential.find(g=>g.disciplines.includes('soul'))?.profile;
const trait=(s,a,k)=>s.actors[a].living.development?.constitutions.find(c=>c.nativeLaw==='soul-v1'&&c.id===k);
const lawFor=(s,a)=>s.soulLaws[s.souls[a].law];
const rank=m=>m.proofs.length;
const count=(m,g)=>m.open.filter(k=>anatomy[k].group===g).length;
const bonuses=(s,a,l)=>Object.entries(l.traits).filter(([k])=>trait(s,a,k)?.expression==='expressed').reduce((n,[,t])=>({learning:n.learning+t.learning,reserve:n.reserve+t.reserve}),{learning:0,reserve:0});
const reserveGrade=(s,a,l)=>aptitudeGrade(s,a,l,{kind:'meditate'})??grade(s,a);
const adaptationGrade=(s,a,l)=>aptitudeGrade(s,a,l,{kind:'stabilize'})??grade(s,a);
const capacity=(s,a,l,m)=>rank(m)?supremeSoulCapacity(s,a,l,m,refinedSoulReserve(l,m,l.reserve+l.reserveGains.slice(0,rank(m)).reduce((a,b)=>a+b,0)+bonuses(s,a,l).reserve+lesserCapacity(l,m,'reserve'),reserveGrade(s,a,l)))*soulAscension(s,l,m):0;

const essenceCapacity=(s,a,l)=>supremeEssenceCapacity(s,a,l,l.essenceCapacity+soulHeritageCapacity(s,a,l,'essence')+lesserCapacity(l,s.souls[a],'essence'));
function validLaw(l){if(!only(l,['name','reserve','essenceCapacity','perception','resonance','refinement','fortification','structureCost','stageCosts','essenceCosts','reserveGains','traits','manifestation','apex','aptitudes','refinementLaw','foundationAnatomy','groupedAptitude','refinementRequirements','foundationStudy'])||l.groupedAptitude!==undefined&&(l.groupedAptitude!==true||!l.aptitudes)||typeof l.name!=='string'||!l.name.trim()||!['reserve','essenceCapacity','perception','resonance','refinement','fortification','structureCost'].every(k=>int(l[k],1))||!['stageCosts','essenceCosts','reserveGains'].every(k=>Array.isArray(l[k])&&l[k].length===soulLimit(l)&&l[k].every(x=>int(x)))||l.stageCosts[0]||l.essenceCosts[0]||l.stageCosts.slice(1).some(x=>!x)||l.essenceCosts.slice(4).some(x=>!x)||!rec(l.traits))throw Error('invalid soul law');validateFoundationAnatomy(l);
 if(own(l,'foundationStudy')){
  const partial=(k,count)=>{const v=l.foundationStudy[k];return Array.isArray(v)&&v.length===count&&v.every((n,i)=>int(n,1,l[k]-1)&&(!i||n>v[i-1]));};
  if(!l.refinementRequirements||!only(l.foundationStudy,['resonance','refinement'])||!partial('resonance',1)||!partial('refinement',3))throw Error('invalid Soul foundation study');
 }
 if(own(l,'refinementRequirements')){const v=l.refinementRequirements;if(!l.groupedAptitude||!Array.isArray(v)||v.length!==soulLimit(l)-7||v[0]!==l.refinement||!v.every((n,i)=>int(n,1,nativeStudyLimit)&&(i===0||n>v[i-1])))throw Error('invalid Soul cumulative refinement curve');}validateSoulRefinementLaw(l);validateManifestationLaw(l);validateApexLaw(l);validateSoulIdentityLaw(l);validateSoulArchitectureLaw(l,anatomy);for(const [k,t] of Object.entries(l.traits))if(!id(k)||!only(t,['learning','reserve','minimum','specialties','coherence','essence','gift','architecture'])||!int(t.learning,0,100)||!int(t.reserve)||!int(t.minimum,1,soulLimit(l)))throw Error('invalid soul trait');}
// Each foundational transformation requires its own actual spiritual anatomy.
// Store prospective high-difficulty thresholds in the law; older snapshots
// retain the original requirements, including previously authored characters.
const foundationGroups=['facet','facet','channel','node','node','anchor','anchor'];
const legacyFoundation=[2,4,3,3,6,3,6];
function validateFoundationAnatomy(l){
 if(!own(l,'foundationAnatomy'))return;
 const v=l.foundationAnatomy;
 if(!Array.isArray(v)||v.length!==foundationGroups.length||!v.every((n,i)=>int(n,legacyFoundation[i],soulGroups[foundationGroups[i]]))||v[1]<v[0]||v[4]<v[3]||v[6]<v[5])throw Error('invalid Soul foundation anatomy');
}
function foundationRequirement(l,i){
 if(i<1||i>foundationGroups.length)return null;
 return {group:foundationGroups[i-1],required:(l.foundationAnatomy??legacyFoundation)[i-1]};
}
function evidence(l,m,i){
 if(i===0)return m.open.includes('seed-1');
 const need=foundationRequirement(l,i);
 if(need){
  if(count(m,need.group)<need.required)return false;
  const study=soulStudyForStage(l,i+1);
  return !study||m[study]>=soulStudyAt(l,study,i+1);
 }
 return (!l.refinementRequirements||m.refinement>=soulRefinementRequired(l,i+1))&&(i<12?manifestationEvidence(m,i-8):apexEvidence(m,i-12));
}
function validateTarget(s,t){const p=t.soul,l=s.soulLaws?.[p?.law];if(!only(p,['law','kind','seconds','cost','dc','su','subject','effort','stock','fact','step','expression'])||own(p,'expression')&&!chorusKinds.includes(p.kind)&&p.kind!=='manifest-soul-vessel'||!l||!kinds.includes(p.kind)||!int(p.seconds,1)||!int(p.cost)||!int(p.dc,1,1000)||!int(p.su)||['martial','nativePractice','nativeChallenge','travel','healthCare','social','context','profession','goods','organisation','political','estate','ascension','soulAccess','martialUse','martialIntentUse'].some(k=>own(t,k)))throw Error('invalid soul target');
 if(p.kind==='invoke-soul-wonder')return validateWonder(l,'soul',p);
 if(chorusKinds.includes(p.kind)){validateChorusTarget(s,l,p);return;}
 if(vesselKinds.includes(p.kind)){const forming=p.kind===vesselKinds[0],method=s.targets[p.subject+'-prove']?.soulAccess,x=p.expression;if(!l.refinementLaw||!l.manifestation||!only(p,['law','kind','seconds','cost','dc','su','subject',...(forming?['expression']:[])])||!/^original-soul-[a-f0-9]{32}$/.test(p.subject)||method?.law!==p.law||!method.personal||!['projection','incarnation'].includes(method.form)||p.seconds<6||p.cost!==0||p.su!==(forming?(x?.mode==='embodied'?20:16):6)||forming&&!vesselDesign(x))throw Error('invalid personal Soul vessel');return;}
 if(p.kind==='restore-personal-identity'){if(!l.refinementLaw||!only(p,['law','kind','seconds','cost','dc','su','subject'])||typeof p.subject!=='string'||!/^original-soul-[a-f0-9]{32}$/.test(p.subject)||s.targets[p.subject+'-prove']?.soulAccess?.law!==p.law||p.seconds<6||p.cost!==0||p.su!==12)throw Error('invalid personal Soul restoration');return;}
 if(p.kind==='restore-soul-anchor'){if(!l.refinementLaw||!id(p.subject)||p.su!==12||p.cost!==4||p.seconds<10||Object.keys(p).some(k=>!['law','kind','seconds','cost','dc','su','subject'].includes(k)))throw Error('invalid soul reconstruction');return;}
 if(expressionKinds.includes(p.kind)){validateExpressionTarget(l,p,t);return;}
 if(wardKinds.includes(p.kind)){validateSoulWardTarget(l,p);return;}
 if(p.kind==='cycle-renewal'){validateCycleRenewal(l,p,t);return;}
 if(p.kind==='evolve-soul-constitution'){validateSoulEvolution(l,p);return;}if(own(p,'step'))throw Error('invalid soul evolution step');
 if(p.kind==='prepare-supreme-origin'){validateOriginTarget(s,l,p);return;}
 if(extraSoulKinds.includes(p.kind)){validateExtraSoulTarget(s,l,p);return;}if(own(p,'fact'))throw Error('invalid soul fact');
 if(identityKinds.includes(p.kind)){validateSoulGiftTarget(l,p);return;}
 if(apexKinds.includes(p.kind)){validateApexTarget(s,l,p);return;}
 if(manifestationKinds.includes(p.kind)){validateManifestationTarget(l,p);if(own(p,'effort')||own(p,'stock'))throw Error('invalid manifestation fields');return;}
 const i=stages.indexOf(p.kind),study=p.kind.startsWith('study-');if(i>=0?p.su!==l.stageCosts[i]:p.kind==='open-structure'?p.su!==l.structureCost:p.kind==='stabilize'?p.su<1:study?p.su<1:p.su!==0)throw Error('invalid soul cost');
 if(p.kind==='open-structure'?!own(anatomy,p.subject)||p.subject==='seed-1':p.kind==='awaken-trait'?!own(l.traits,p.subject):own(p,'subject'))throw Error('invalid soul subject');
 if(study||['meditate','gather-essence','stabilize'].includes(p.kind)?!int(p.effort,1,100):own(p,'effort'))throw Error('invalid soul effort');if(p.kind==='gather-essence'?!int(p.stock):own(p,'stock'))throw Error('invalid soul essence source');}
// A personal identity vessel preserves an imprint of living spiritual identity.
// It is a finite anchored reserve, not a second soul, life or HP pool.
const vesselLabel=(x,n)=>typeof x==='string'&&x.trim().length>0&&x.length<=n;
const vesselDesign=x=>only(x,['name','appearance','mode'])&&vesselLabel(x.name,80)&&vesselLabel(x.appearance,240)&&(!own(x,'mode')||x.mode==='embodied');
const embodiedVesselAccess=(s,a,l,m)=>rank(m)>=10||innateSoulGift(s,a,l,'myriad-incarnation','myriad-incarnation');
function vesselMethod(s,a,key){const method=s.targets[key+'-prove']?.soulAccess,m=s.souls[a];return method?.personal===a&&method.law===m.law&&['projection','incarnation'].includes(method.form)&&soulMethodProven(s,a,key)&&method.focus.every(k=>m.open.includes(k))?method:null;}
export const vesselRestorationSU=method=>6+method.focus.length;
const vesselSlots=['vessel','parallelVessel'];
const liveVessel=(s,v)=>!!v?.remaining&&v.until>s.time;
const parallelVessels=(s,a,l,m)=>rank(m)>=10&&innateSoulGift(s,a,l,'myriad-incarnation','myriad-incarnation');
function recordVesselDesign(d,key,x){const records=d.personalVessels??={};records[key]??={name:x.name,appearance:x.appearance,restorations:0};if(x.mode==='embodied')records[key].embodied=true;}
export function developHistoricalSoulVessel(s,a,method,design){
 const m=s.souls?.[a],l=m&&lawFor(s,a),d=m?.manifestations,prior=d?.personalVessels?.[method];
 if(s.embodiedAscension!==true||!l?.refinementLaw||rank(m)<9||!s.actors[a]?.living?.health.hp||s.lifecycles?.[a]?.death||!m.coherence||!m.integrity||!m.consciousness||!vesselMethod(s,a,method)||!vesselDesign(design)||!d||vesselSlots.some(k=>liveVessel(s,d[k])))throw Error('invalid retrospective Soul vessel');
 if(design.mode==='embodied'){
  if(!prior?.restorations||prior.embodied||!embodiedVesselAccess(s,a,l,m)||prior.name!==design.name||prior.appearance!==design.appearance)throw Error('invalid retrospective embodied vessel');
 }else if(prior)throw Error('duplicate retrospective Soul vessel');
 recordVesselDesign(d,method,design);validateSoul(s);return method;
}
function validateVessels(s,a,l,m){const d=m.manifestations;if(!own(d,'personalVessels')){if(vesselSlots.some(k=>own(d,k)))throw Error('invalid personal Soul vessel');return;}
 if(s.embodiedAscension!==true||!l.refinementLaw||rank(m)<9||!rec(d.personalVessels)||!Object.keys(d.personalVessels).length)throw Error('invalid personal Soul vessel');
 for(const [key,v] of Object.entries(d.personalVessels))if(!vesselMethod(s,a,key)||!only(v,['name','appearance','restorations','embodied'])||own(v,'embodied')&&(v.embodied!==true||!v.restorations||!embodiedVesselAccess(s,a,l,m))||!vesselLabel(v.name,80)||!vesselLabel(v.appearance,240)||!int(v.restorations,0,Number.MAX_SAFE_INTEGER))throw Error('invalid personal Soul vessel');
 if(own(d,'parallelVessel')&&(!parallelVessels(s,a,l,m)||!d.vessel))throw Error('invalid personal Soul vessel');
 if(liveVessel(s,d.vessel)&&liveVessel(s,d.parallelVessel)&&(d.vessel.anchor===d.parallelVessel.anchor||d.vessel.method===d.parallelVessel.method))throw Error('invalid personal Soul vessel');
 for(const slot of vesselSlots)if(own(d,slot)){const v=d[slot];if(!only(v,['method','location','until','anchor','integrity','consciousness','remaining','embodied'])||own(v,'embodied')&&(v.embodied!==true||!d.personalVessels[v.method]?.embodied)||!own(d.personalVessels,v.method)||!id(v.location)||!int(v.until,1,Number.MAX_SAFE_INTEGER)||v.until-s.time>2*l.manifestation.duration||!m.open.includes(v.anchor)||!v.anchor.startsWith('anchor-')||!int(v.integrity,1,100)||!int(v.consciousness,1,v.integrity)||!int(v.remaining,0,1))throw Error('invalid personal Soul vessel');}
}
// Perception, resonance and parallel cognition are distinct native capabilities.
function personalFocusLimit(s,a,m){
 const l=lawFor(s,a),r=rank(m);
 if(innateSoulGift(s,a,l,'ten-thousand-minds','minds')||r>=11)return 4;
 if(innateSoulGift(s,a,l,'eternal-eyes','eyes')||r>=4)return 3;
 return 2;
}
export function validateSoul(s){if(s.soulLaws!==undefined&&!rec(s.soulLaws)||s.souls!==undefined&&!rec(s.souls))throw Error('invalid soul registry');for(const [k,l] of Object.entries(s.soulLaws??{})){if(!id(k))throw Error('invalid soul law identity');validLaw(l);}
 for(const [a,m] of Object.entries(s.souls??{})){const l=s.soulLaws?.[m?.law];if(!s.actors[a]?.living||!l||!own(profiles,grade(s,a))||!only(m,['law','proofs','open','su','essence','perception','resonance','refinement','coherence','integrity','consciousness','authority','assessed','manifestations','apex','archives','origins','architecture','ward','resonanceWard'])||!Array.isArray(m.proofs)||m.proofs.length>soulLimit(l)||!Array.isArray(m.open)||new Set(m.open).size!==m.open.length||!m.open.every(k=>own(anatomy,k))||!m.proofs.every((k,i)=>k===stages[i]&&evidence(l,m,i))||!int(m.su,0,capacity(s,a,l,m))||!int(m.essence,0,essenceCapacity(s,a,l))||!int(m.perception,0,l.perception)||!int(m.resonance,0,soulStudyRequired(l,m,'resonance'))||!int(m.refinement,0,soulStudyRequired(l,m,'refinement'))||!int(m.coherence,0,maxCoherence(s,a,l,m))||!int(m.integrity,0,100)||!int(m.consciousness,0,100)||typeof m.assessed!=='boolean'||!rank(m)&&(m.open.length||m.essence||m.perception||m.resonance||m.refinement))throw Error('invalid soul state');
 validateSoulAptitudes(s,a,l);validateSoulWard(l,m,s.time);validateExpressionState(l,m);validateSoulArchives(s,a,l,m);validateOrigins(s,a,l,m);validateSoulArchitectureState(s,a,l,m);validateManifestationState(s,a,l,m);validateVessels(s,a,l,m);validateApexState(s,a,l,m);
 const seen=new Set();for(const k of m.open){const d=anatomy[k];if(rank(m)<d.minimum||!d.requires.every(x=>seen.has(x)))throw Error('invalid soul architecture');seen.add(k);}if(rank(m)&&!seen.has('seed-1'))throw Error('missing Origin Seed');if(rank(m)<soulStudyStart(l,'resonance')&&m.resonance||rank(m)<soulStudyStart(l,'refinement')&&m.refinement)throw Error('unearned soul study');}
 validateSoulInsights(s);
 // Disclosed practical Soul access can complete work without revealing a new fact.
 // Knowledge is still required for perception/focused presence; invention proof
 // is independently enforced by the original-method planner.
 for(const t of validationTargets(s,'soul','soulAccess')){if(own(t,'soul'))validateTarget(s,t);if(own(t,'soulAccess')){const r=t.soulAccess;if(!only(r,['law','minimum','su','form','trait','focus','personal','chorus','chorusApplication'])||own(r,'chorusApplication')&&(!own(r,'chorus')||!id(r.chorusApplication))||own(r,'chorus')&&(!s.soulLaws[r.law]?.refinementLaw||!id(r.chorus)||!only(r,['law','minimum','su','form','chorus','chorusApplication'])||r.form!=='domain'||r.minimum!==12||t.combat?.kind!=='strike'||t.combat.damageKind!=='spiritual'||t.combat.scaling!=='native'||own(t.combat,'investment'))||own(r,'personal')&&(!r.focus||r.personal!==t.context?.actorId||!s.souls?.[r.personal])||!own(s.soulLaws,r.law)||!int(r.minimum,2,18)||!int(r.su,1)||!t.context||!r.form&&!t.context.requiresKnowledge?.length||t.martialUse||t.martialIntentUse||t.martialAccess?.supreme?.evolved)throw Error('invalid soul perception access');if(own(r,'focus')&&(!only(r,['law','minimum','su','focus','personal','form'])||own(r,'form')&&(!r.personal||!['projection','incarnation','split','domain','astral'].includes(r.form)||!t.context.requiresKnowledge?.length)||r.minimum<(r.personal?2:3)||!Array.isArray(r.focus)||(r.personal?r.focus.length<1||r.focus.length>personalFocusLimit(s,r.personal,s.souls[r.personal]):r.focus.length!==2)||new Set(r.focus).size!==r.focus.length||r.focus.some(k=>!(r.personal?/^facet-(?:[1-9]|1[012])$/:/^facet-(?:[3-9]|1[012])$/).test(k))||!only(t,['location','progress','context','soulAccess','physical',...(r.personal&&r.form?['combat']:[])])||t.combat&&(!r.personal||!r.form||!(['guard','strike','area'].includes(t.combat.kind)||t.combat.kind==='reinforce'&&t.combat.reinforcement===true&&r.form==='incarnation'))))throw Error('invalid Soul focus method');if(!validateOriginAccess(s.soulLaws[r.law],r,t)&&!validateExtraSoulAccess(s.soulLaws[r.law],r,t)&&!validateApexAccess(s.soulLaws[r.law],r,t))validateManifestationAccess(s.soulLaws[r.law],r);}}
}
function draw(s){let x;do{s.rng=(Math.imul(s.rng,1664525)+1013904223)>>>0;x=s.rng;}while(x>=4294967000);let n=x%1000;for(const [k,p] of Object.entries(profiles)){if(n<p[2])return k;n-=p[2];}throw Error('invalid soul potential');}
// Personal foundation through Soul Refinement. More unusual expressions
// and upper-stage manifestations can retain their explicit native records.
export function soulFoundationStructures(l,n){
 if(!int(n,1,Math.min(8,soulLimit(l))))throw Error('invalid Soul foundation stage');
 const open=['seed-1'];
 for(let i=1;i<n;i++){
  const {group,required}=foundationRequirement(l,i);
  for(const k of slots(group).slice(0,required))open.push(k);
 }
 // Close prerequisite links, rather than leaving isolated soul structures.
 const seen=new Set(),ordered=[],add=k=>{if(seen.has(k))return;for(const dep of anatomy[k].requires)add(dep);seen.add(k);ordered.push(k);};
 for(const k of open)add(k);
 return ordered;
}
export function historicalSoul(s,a,choice){
 const m=s.souls[a],l=lawFor(s,a),n=choice.stage;
 if(!only(choice,['stage','su','essence','coherence','integrity','consciousness'])||!int(n,1,Math.min(8,soulLimit(l))))throw Error('invalid historical Soul foundation');
 const state={...m,proofs:stages.slice(0,n),open:soulFoundationStructures(l,n),perception:soulStudyAt(l,'perception',n),resonance:soulStudyAt(l,'resonance',n),refinement:soulStudyAt(l,'refinement',n),su:choice.su??0,essence:choice.essence??0,integrity:choice.integrity??100,consciousness:choice.consciousness??100};
 state.authority=apexAuthority(l,state);state.coherence=choice.coherence??maxCoherence(s,a,l,state);
 return state;
}
// WG-03 authored personal spiritual attainment. The native foundation
// builder supplies lawful structures and the manifestation owner verifies
// the distinct anchor trials. Only spent presence records are authored.
export function developHistoricalSoul(s,a,choice){
 const m=s.souls[a],l=lawFor(s,a),old=rank(m),n=choice.stage;
 if(!only(choice,['stage','manifestationAnchors','world','astralFact','prepareNext'])||own(choice,'prepareNext')&&(choice.prepareNext!==true||n>=soulLimit(l)||![1,2,3,4,5,6,7,8,12,13,17].includes(n))||!l.refinementLaw||!int(n,Math.max(1,old),soulLimit(l))||own(choice,'world')&&!(old<16&&n>=16)||own(choice,'astralFact')&&!(old<17&&n>=17))throw Error('invalid retrospective Soul development');
 const anchors=choice.manifestationAnchors??{},forms=['projection','incarnation','split','domain'];
 if(!rec(anchors)||Object.keys(anchors).some(k=>!forms.slice(0,3).includes(k)||forms.indexOf(k)+9<=old||forms.indexOf(k)+9>n))throw Error('invalid retrospective Soul anchors');
 const v=historicalSoul(s,a,{stage:Math.min(n,8)});
 m.open=[...new Set([...m.open,...v.open])];
 for(const k of ['perception','resonance','refinement'])m[k]=Math.max(m[k],v[k]);
 if(l.refinementRequirements&&n>=8)m.refinement=Math.max(m.refinement,soulRefinementRequired(l,n));
 if(n>8){
  if(!m.open.includes('veil-1')){
   if(!anatomy['veil-1'].requires.every(k=>m.open.includes(k)))throw Error('missing retrospective Soul veil');
   m.open.push('veil-1');
  }
  const d=m.manifestations??={trials:[]};
  for(let i=Math.max(0,old-8);i<Math.min(4,n-8);i++){
   const form=forms[i],anchor=anchors[form],earlier=forms.slice(0,i).map(k=>d[k]?.anchor);
   // A paid trial may already exist before its separate breakthrough.
   // Keep its genuine witness, anchor and remaining lifetime unchanged.
   if(d.trials[i]===manifestationStages[i]){
    if(anchor!==undefined&&d[form]?.anchor!==anchor)throw Error('conflicting retrospective Soul manifestation anchor');
    continue;
   }
   if(i<3&&(!m.open.includes(anchor)||anatomy[anchor]?.group!=='anchor'||earlier.includes(anchor)))throw Error('invalid retrospective Soul manifestation anchor');
   d.trials.push(manifestationStages[i]);d[form]={location:s.actors[a].location,until:s.time,...(i<3?{anchor}:{})};
  }
 }
 // The upper Soul architecture belongs to the same apex owner.
 // An actual location is required for existence/world/astral anchoring;
 // historic personal trials never fabricate death or a current field.
 if(n>12){
  const location=s.actors[a].location,realm=soulRealmAt(s,location);
  const open=k=>{if(m.open.includes(k))return;for(const dep of anatomy[k].requires)open(dep);m.open.push(k);};
  for(let i=Math.max(0,old-12);i<n-12;i++){
   const d=m.apex,existing=d?.trials[i]===apexStages[i];
   if(existing&&(i===3&&choice.world!==undefined&&choice.world!==d.world||i===4&&choice.astralFact!==undefined&&choice.astralFact!==d.astral.fact))throw Error('conflicting retrospective Soul apex identity');
   if(existing)continue;
   if(!m.coherence||!m.integrity||!m.consciousness||(i===0||i===5)&&(m.integrity!==100||m.consciousness!==100))throw Error('retrospective Soul apex requires intact identity');
   if(i===0)open('veil-2');
   if(i===1){if(!own(s.lifecycles,a))throw Error('retrospective Soul existence anchor requires lifecycle');open('veil-3');}
   if(i===3&&(!realm||choice.world!==realm||s.worldScopes?.[realm]&&!s.actors[a].knowledge.includes(s.worldScopes[realm].fact)))throw Error('retrospective Soul world requires actual realm');
   if(i===4&&(!realm||realm===d.world||!id(choice.astralFact)||s.world.facts[choice.astralFact]?.entityId!==d.world||!s.actors[a].knowledge.includes(choice.astralFact)))throw Error('retrospective Soul astral origin requires known distinct realm');
   if(i===5){if(realm!==d.astral?.origin)throw Error('retrospective Soul unification requires actual astral origin');for(const k of soulStructures)open(k);}
   applyApex(s,a,l,m,{kind:apexKinds[i],...(i===4?{subject:choice.astralFact}:{})},true);
  }
 }
 m.proofs=stages.slice(0,n);m.authority=apexAuthority(l,m);
 if(choice.prepareNext){
  // Private preparation completes only anatomy and study already available
  // at the attained stage. Trials, live manifestations, essence and the
  // actual world/astral bindings remain separately owned by native actions.
  const open=k=>{if(m.open.includes(k))return;const d=anatomy[k];if(!d||d.minimum>n)throw Error('invalid retrospective Soul preparation');for(const dep of d.requires)open(dep);m.open.push(k);};
  const need=foundationRequirement(l,n);
  if(need){for(const k of slots(need.group).slice(0,need.required))open(k);const study=soulStudyForStage(l,n+1);if(study)m[study]=soulStudyRequired(l,m,study);}
  else if(n===8)open('veil-1');
  else if(n===12)open('veil-2');
  else if(n===13)open('veil-3');
  else if(n===17)for(const k of soulStructures)open(k);
  if(l.refinementRequirements&&n>=7)m.refinement=Math.max(m.refinement,soulStudyRequired(l,m,'refinement'));
 }
 validateSoul(s);
 return {before:old,after:n};
}
export function registerSoul(s,inputs){if(own(inputs,'soulLaws')){const ls=s.soulLaws??={};for(const [k,l] of Object.entries(inputs.soulLaws)){if(!id(k)||own(ls,k))throw Error('duplicate soul law');validLaw(l);ls[k]=structuredClone(l);}}
 if(own(inputs,'soulEnroll')){const ss=s.souls??={};for(const [a,p] of Object.entries(inputs.soulEnroll)){const l=s.actors[a]?.living;if(!l||own(ss,a)||!only(p,['law','talent','focus'])||!own(s.soulLaws,p.law))throw Error('invalid soul enrollment');const old=grade(s,a);if(old!==undefined){if(own(p,'talent')||!own(profiles,old))throw Error('existing soul potential');}else{const t=p.talent;if(!only(t,['group','disciplines','profile'])||!id(t.group)||!Array.isArray(t.disciplines)||!t.disciplines.includes('soul')||!t.disciplines.every(id)||new Set(t.disciplines).size!==t.disciplines.length||t.profile!==undefined&&!own(profiles,t.profile))throw Error('invalid soul potential');const d=l.development??={ancestry:{lineages:[]},constitutions:[],potential:[]};if(d.potential.some(g=>g.group===t.group||g.disciplines.some(x=>t.disciplines.includes(x))))throw Error('overlapping soul potential');d.potential.push({...t,profile:t.profile??draw(s)});}enrollSoulAptitudes(s,a,s.soulLaws[p.law],p.focus);ss[a]={law:p.law,proofs:[],open:[],su:0,essence:0,perception:0,resonance:0,refinement:0,coherence:100,integrity:100,consciousness:100,authority:0,assessed:false};}}
}
// Refinement is first practised at Stage VII. Measure subsequent circulation
// relative to that starting flow, not to an unawakened soul. The cumulative
// curve must increase marginal effort without a sudden Stage VIII discount.
export function soulStudyThroughput(s,l,m,subject){
 if(!l.refinementRequirements||subject!=='refinement'||rank(m)<7)return 1;
 const flow=soulAscension(s,l,m);
 // Preserve the first two cumulative preparation stages exactly. An
 // advanced integrated soul can conduct more concurrent refinement,
 // even without a rare constitution. Only the new steep curriculum
 // receives the additional late efficiency; gifts remain independent.
 const concurrent=Math.max(1,flow/8);
 return Math.max(1,flow/7)*concurrent**(l.perception>=7200?0.75:0.5);
}
export function soulPreparationLearning(l,base,inherited,stage=7,subject='refinement'){
 const learned=l.perception>=7200&&l.refinementRequirements&&subject==='refinement'?Math.max(0,stage-9)/8:0;
 return l.perception>=3600?(base+inherited)*Math.max(1,Math.floor(Math.sqrt(base)))+learned:(base+inherited);
}
// One native learning rate for ordinary study, applied insight and gifted contemplation.
function soulStudyLearning(s,a,l,m,subject){
 const p={kind:'study-'+subject},base=soulBaseLearning(aptitudeGrade(s,a,l,p)??grade(s,a));
 return soulPreparationLearning(l,base,bonuses(s,a,l).learning+soulSpecialty(s,a,l,p),rank(m),subject)*soulInheritedStudy(s,a,l,p)*nativeLearningWithCondition(s,a,'soul',1,soulStudyThroughput(s,l,m,subject),l.perception>=7200);
}
// Soul transformation requires a coherent identity, not merely adequate
// SU. Preserve the existing native proofs and use the actual coherence
// relative to this actor's reserve of structural integrity.
export function soulBreakthroughDifficulty(s,a,l,m,p){
 const i=stages.indexOf(p.kind);
 if(!l.refinementRequirements||i<0)return p.dc;
 const floor=i<3?8:i<7?11:i<12?15:19;
 const maximum=maxCoherence(s,a,l,m);
 const fragmentation=Math.min(3,Math.floor(4*(maximum-m.coherence)/maximum));
 return Math.max(p.dc,floor)+fragmentation;
}
// Pay once for the spiritual current held in a presence. An identity
// imprint lasts two native windows. A chorus borrows only what remains
// of its host after formation. No debit is triggered by observation,
// elapsed narration, an echo or the number of other souls in the scene.
function presenceSU(s,l,m,p){
 if(!l.refinementRequirements||l.perception<7200)return p.su;
 const span=l.manifestation.duration;
 const held=p.kind===chorusKind?m.manifestations.domain.until-s.time-p.seconds:
  p.kind===vesselKinds[0]?2*span:span;
 const flow=soulAscension(s,l,m);
 return p.su+Math.ceil(p.su*(flow-1)*held/span);
}
export function prepareSoul(s,q,t){const a=q.actorId,m=s.souls?.[a],p={...t.soul};if(!m||m.law!==p.law)return {reason:'soul-law'};const l=lawFor(s,a),r=rank(m),i=stages.indexOf(p.kind),b=bonuses(s,a,l),[learning,baseControl]=profiles[aptitudeGrade(s,a,l,p)??grade(s,a)],control=baseControl+lineageControl(s,a,'soul',soulFamily(p)),specialty=soulSpecialty(s,a,l,p),fail={reason:'soul-capability'};let gain=0;
 if((identityKinds.includes(p.kind)||extraSoulKinds.includes(p.kind)||expressionKinds.includes(p.kind)||
    ['evolve-soul-constitution','cycle-renewal','prepare-supreme-origin'].includes(p.kind))&&!controlKnown(s,a,p.subject))return fail;
 if(p.kind==='invoke-soul-wonder')return prepareWonder(s,a,'soul',p,m,l,control,{
  cap:capacity(s,a,l,m),max:maxCoherence(s,a,l,m),available:k=>r>=soulStudyStart(l,k),required:k=>soulStudyRequired(l,m,k)
 });
 if(p.kind!=='awaken'&&!r)return fail;if(!m.integrity||!m.consciousness)return fail;if(!m.coherence&&p.kind!=='stabilize'&&p.kind!=='meditate'&&!(p.kind==='lotus-renewal'&&(evolved(l,m,p.subject,'lotus-renewal')||innateLotus(s,a,l,m))))return fail;
 if(chorusKinds.includes(p.kind)){
  const unavailable=prepareChorus(s,a,l,m,p);if(unavailable)return unavailable;
  if(p.kind===chorusKind)p.su=presenceSU(s,l,m,p);
  return m.su<p.su?{reason:'soul-units'}:{p,gain:0,modifier:control+Math.ceil(specialty/3),action:{cost:p.cost,seconds:p.seconds,dc:p.kind===chorusReleaseKind?0:p.dc}};
 }
 if(vesselKinds.includes(p.kind)){
  const d=m.manifestations,method=vesselMethod(s,a,p.subject),prior=d?.personalVessels?.[p.subject],forming=p.kind===vesselKinds[0];
  if(s.embodiedAscension!==true||!l.refinementLaw||r<9||!s.actors[a]?.living?.health.hp||s.lifecycles?.[a]?.death||!method||!m.coherence)return fail;
  const action={cost:0,seconds:p.seconds,dc:p.dc},modifier=control+Math.ceil(specialty/3);
  if(forming){
   const embodied=p.expression.mode==='embodied',natural=innateSoulGift(s,a,l,'myriad-incarnation','myriad-incarnation');
   // A witnessed anchored imprint may be embodied using a currently
   // living incarnation, or the congenital architecture of Myriad Incarnation.
   if(embodied&&(!prior?.restorations||!embodiedVesselAccess(s,a,l,m)))return fail;
   const presence=d[embodied&&!natural?'incarnation':method.form],essence=embodied?7:5,slots=parallelVessels(s,a,l,m)?vesselSlots:['vessel'],active=slots.filter(k=>liveVessel(s,d[k])),slot=slots.find(k=>!liveVessel(s,d[k]));
   if(!slot||active.some(k=>d[k].anchor===presence?.anchor||d[k].method===p.subject)||presence?.location!==s.actors[a].location||presence.until-s.time<p.seconds||prior&&(prior.name!==p.expression.name||prior.appearance!==p.expression.appearance)||m.consciousness>m.integrity||s.time>Number.MAX_SAFE_INTEGER-p.seconds-2*l.manifestation.duration)return fail;
   p.su=presenceSU(s,l,m,p);
   if(m.essence<essence)return {reason:'soul-essence'};if(m.su<p.su)return {reason:'soul-units'};
   return {p,gain:0,modifier,action,vesselWork:{forming:true,slot,essence,anchor:presence.anchor,integrity:m.integrity,consciousness:m.consciousness,...(embodied?{embodied:true}:{})}};
  }
  const slot=vesselSlots.find(k=>liveVessel(s,d[k])&&d[k].method===p.subject),v=d[slot];
  if(!v?.remaining||!v.embodied&&v.location!==s.actors[a].location||v.until-s.time<p.seconds||prior.restorations===Number.MAX_SAFE_INTEGER||m.integrity>=v.integrity&&m.consciousness>=v.consciousness)return fail;
  const su=vesselRestorationSU(method);if(m.su<su)return {reason:'soul-units'};
  return {p:{...p,su},gain:0,modifier,action,vesselWork:{forming:false,slot},restoration:{method:p.subject,essence:0,amount:5*method.focus.length,integrityLimit:v.integrity,consciousnessLimit:v.consciousness}};
 }
 if(p.kind==='restore-personal-identity'){
  const method=s.targets[p.subject+'-prove']?.soulAccess,presence=m.manifestations?.[method?.form];
  if(s.embodiedAscension!==true||!l.refinementLaw||r<9||!s.actors[a]?.living?.health.hp||s.lifecycles?.[a]?.death||method?.personal!==a||method.law!==m.law||!['projection','incarnation','split','domain'].includes(method.form)||!soulMethodProven(s,a,p.subject)||method.focus.some(k=>!m.open.includes(k))||presence?.location!==s.actors[a].location||presence.until-s.time<p.seconds||!m.coherence||m.integrity===100&&m.consciousness===100)return fail;
  const essence=5,amount=5*method.focus.length,su=p.su+method.focus.length;
  if(m.essence<essence)return {reason:'soul-essence'};if(m.su<su)return {reason:'soul-units'};
  return {p:{...p,su},gain:0,restoration:{method:p.subject,essence,amount},modifier:control+Math.ceil(specialty/3),action:{cost:0,seconds:p.seconds,dc:p.dc}};
 }
 if(p.kind==='release-world-soul'){const release=prepareWorldSoulRelease(s,a,l,m,p);return release.reason?release:{p:{...p,su:release.su},gain:0,release,modifier:control+Math.ceil(specialty/3),action:{cost:p.cost,seconds:p.seconds,dc:p.dc}};}
 if(expressionKinds.includes(p.kind)){const expression=prepareExpression(s,q,t,l,m,capacity(s,a,l,m),maxCoherence(s,a,l,m));return expression.reason?expression:{p,gain:0,expression,modifier:control+Math.ceil(specialty/3),action:{cost:p.cost,seconds:p.seconds,dc:p.dc}};}
 if(wardKinds.includes(p.kind)){const w=prepareSoulWard(l,m,p,s.time,s);return w.reason?w:{p:{...p,su:w.su},gain:0,modifier:control+Math.ceil(specialty/3),action:{cost:p.cost,seconds:p.seconds,dc:p.dc}};}
 if(i>=0){if(r!==i||i>0&&!evidence(l,m,i))return fail;if(m.essence<l.essenceCosts[i])return {reason:'soul-essence'};}
 else if(p.kind==='cycle-renewal'){const result=prepareCycleRenewal(s,q,t,m,capacity(s,a,l,m));if(result)return result;}
 else if(p.kind==='evolve-soul-constitution'){const result=prepareSoulEvolution(s,a,l,m,p);if(result)return result;}
 else if(p.kind==='prepare-supreme-origin'){const result=prepareOrigin(s,a,l,m,p);if(result)return result;}
 else if(extraSoulKinds.includes(p.kind)){const result=prepareExtraSoul(s,a,l,m,p,maxCoherence(s,a,l,m));if(result)return result;}
 else if(identityKinds.includes(p.kind)){const result=prepareSoulGift(s,a,l,m,p,capacity(s,a,l,m),maxCoherence(s,a,l,m));if(result)return result;}
 else if(apexKinds.includes(p.kind)){const result=prepareApex(s,a,l,m,p);if(result)return result;}
 else if(manifestationKinds.includes(p.kind)){const result=prepareManifestation(s,a,l,m,p);if(result)return result;p.su=presenceSU(s,l,m,p);}
 else if(p.kind==='open-structure'){const d=anatomy[p.subject];if(r<d.minimum||m.open.includes(p.subject)||!d.requires.every(k=>m.open.includes(k)))return fail;}
 else if(p.kind==='assess'){if(m.assessed)return fail;}
 else if(p.kind==='awaken-trait'){if(trait(s,a,p.subject)?.expression!=='dormant'||r<l.traits[p.subject].minimum)return fail;}
 else if(p.kind==='meditate'){
  const cap=capacity(s,a,l,m);
  const raw=p.effort*(learning+b.learning+specialty)*recoveryScale(l,m)*inheritedSoulRecovery(s,a,l,m)*Math.floor(Math.sqrt(soulAscension(s,l,m)));
  gain=Math.min(cap-m.su,recovered(s,a,'soul',l,raw,cap,refinedRecoveryLimit(l,m,cap)));
 }
 else if(p.kind==='gather-essence')gain=Math.min(p.stock,essenceCapacity(s,a,l)-m.essence,supremeEssenceIntake(s,a,l,m,p.effort+(l.aptitudes?learning-1:0)+specialty));
 else if(p.kind==='restore-soul-anchor'){if(!l.refinementLaw||r<9||m.refinement<l.refinement||m.coherence<Math.ceil(maxCoherence(s,a,l,m)/2)||!nativeWound(s,a,'soul',p.subject))return fail;p.su=soulReconstructionCost(s,a,l,m,p.su);gain=1;}
 else if(p.kind==='stabilize'){
  const cap=maxCoherence(s,a,l,m);
  const raw=p.effort*(learning+b.learning+specialty)*recoveryScale(l,m);
  gain=Math.min(cap-m.coherence,refinedRecoveryLimit(l,m,cap),Math.ceil(raw*soulStabilisation(s,a,m)));
 }
 else if(p.kind.startsWith('study-')){const k=p.kind.slice(6),minimum=soulStudyStart(l,k);if(r<minimum)return fail;const instruction=academyCultivationEnvironment(s,a,t,l,nativePreparationSeconds('soul',l,p));gain=Math.min(soulStudyRequired(l,m,k)-m[k],Math.floor(p.effort*soulStudyLearning(s,a,l,m,k)*(instruction?.factor??1)));}
 if(i<0&&![...manifestationKinds,...apexKinds,...identityKinds,...extraSoulKinds,'evolve-soul-constitution','cycle-renewal','prepare-supreme-origin','open-structure','assess','awaken-trait'].includes(p.kind)&&!gain)return fail;if(l.perception>=7200&&l.refinementRequirements&&p.kind.startsWith('study-')){p.su*=Math.ceil(p.effort/6);if(!Number.isSafeInteger(p.su))return {reason:'overflow'};}if(m.su<p.su)return {reason:'soul-units'};const instruction=p.kind.startsWith('study-')?academyCultivationEnvironment(s,a,t,l,nativePreparationSeconds('soul',l,p)):null;return {p,gain,...(instruction?{trainingEnvironment:instruction}:{}),...(p.kind.startsWith('study-')?{sustainedRemaining:soulStudyRequired(l,m,p.kind.slice(6))-m[p.kind.slice(6)]}:p.kind==='meditate'&&l.perception>=3600?{sustainedRemaining:capacity(s,a,l,m)-m.su,sustainedStop:'reserve-full'}:p.kind==='stabilize'&&l.perception>=3600?{sustainedRemaining:maxCoherence(s,a,l,m)-m.coherence,sustainedStop:'coherence-restored'}:{}),modifier:control+Math.ceil(specialty/3),action:{cost:p.cost,seconds:nativePreparationSeconds('soul',l,p),dc:soulBreakthroughDifficulty(s,a,l,m,p)}};}
// A transformation is an internal completion of native evidence. Do
// not supply the manifestation, external trial or essence it requires.
export function contextualSoulTransformation(s,a){
 const actor=s.actors[a],m=s.souls?.[a];
 if(s.embodiedAscension!==true||!actor?.living?.health.hp||!m)return null;
 const l=lawFor(s,a),i=rank(m);
 if(i===0||i>=soulLimit(l))return null;
 const kind=stages[i];
 if(targetsAt(s,actor.location,'soul').some(([,t])=>t.soul.law===m.law&&t.soul.kind===kind))return null;
 const target={location:actor.location,progress:0,soul:{law:m.law,kind,seconds:30,cost:0,dc:8,su:l.stageCosts[i]}};
 validateTarget(s,target);
 const plan=prepareSoul(s,{actorId:a},target);
 // Missing reserves can motivate paid replenishment, but missing native
 // evidence cannot. Essence still comes from actual finite sources.
 if(actor.agency&&l.refinementRequirements&&actor.mana>=target.soul.cost&&target.soul.su<=capacity(s,a,l,m)&&l.essenceCosts[i]<=essenceCapacity(s,a,l)&&['soul-units','soul-essence'].includes(plan.reason))return target;
 return !plan.reason&&actor.mana>=plan.action.cost?target:null;
}
export function applySoul(s,q,{p,wonder,gain,expression,release,restoration,vesselWork,intensiveCultivation,cultivationProtection},success){const a=q.actorId,m=s.souls[a],l=lawFor(s,a),before=m.su,essence=m.essence,i=stages.indexOf(p.kind),studySubject=p.kind.startsWith('study-')?p.kind.slice(6):null,studyBefore=studySubject?m[studySubject]:0;
 if(wonder)return {...applyWonder(s,a,'soul',m,{p,wonder},success),...soulView(s,a).soul};
 m.su-=p.su;let restored,chorusRelease,vesselResult;if(vesselWork){const d=m.manifestations;if(vesselWork.forming){m.essence-=vesselWork.essence;if(success){recordVesselDesign(d,p.subject,p.expression);d[vesselWork.slot]={method:p.subject,location:s.actors[a].location,until:s.time+2*l.manifestation.duration,anchor:vesselWork.anchor,integrity:vesselWork.integrity,consciousness:vesselWork.consciousness,remaining:1,...(vesselWork.embodied?{embodied:true}:{})};vesselResult={...d[vesselWork.slot]};}}else{d[vesselWork.slot].remaining=0;if(success)d.personalVessels[p.subject].restorations++;vesselResult={...d[vesselWork.slot]};}}if(restoration){m.essence-=restoration.essence;if(success){const integrity=m.integrity,consciousness=m.consciousness;if(restoration.integrityLimit===undefined){m.integrity=Math.min(100,m.integrity+restoration.amount);m.consciousness=Math.min(m.integrity,m.consciousness+restoration.amount);}else{m.integrity=Math.max(m.integrity,Math.min(restoration.integrityLimit,m.integrity+restoration.amount));m.consciousness=Math.max(m.consciousness,Math.min(m.integrity,restoration.consciousnessLimit,m.consciousness+restoration.amount));}restored={method:restoration.method,integrityDelta:m.integrity-integrity,consciousnessDelta:m.consciousness-consciousness};}}const backlash=!success&&intensiveCultivation?protectedCultivationLoss(Math.min(m.coherence,Math.ceil(maxCoherence(s,a,l,m)/20)),cultivationProtection):0;m.coherence-=backlash;const expressionResult=expression?applyExpression(m,p,expression,success):null;const ward=wardKinds.includes(p.kind)?applySoulWard(m,p,s.time,success):null;if(ward&&p.kind==='raise-soul-ward'&&s.embodiedAscension===true){const severedLinks=severChorusLinks(s,a);if(severedLinks)ward.severedLinks=severedLinks;}if(i>=0)m.essence-=l.essenceCosts[i];const gift=p.kind==='cycle-renewal'?applyCycleRenewal(m,capacity(s,a,l,m),success):p.kind==='evolve-soul-constitution'?applySoulEvolution(l,m,p,success):p.kind==='prepare-supreme-origin'?applyOrigin(s,a,l,m,p,success):extraSoulKinds.includes(p.kind)?applyExtraSoul(l,m,p,success,maxCoherence(s,a,l,m),capacity(s,a,l,m),s,a,k=>soulStudyLearning(s,a,l,m,k)):null;if(identityKinds.includes(p.kind)){applySoulGift(l,m,p,capacity(s,a,l,m),success,s,a);if(success){const before=m.coherence;lotusRecovery(l,m,p,maxCoherence(s,a,l,m));if(p.kind==='lotus-renewal'&&innateLotus(s,a,l,m))m.coherence=Math.max(m.coherence,Math.min(maxCoherence(s,a,l,m),before+l.traits[p.subject].gift.amount));}}if(apexKinds.includes(p.kind))applyApex(s,a,l,m,p,success);if(success){if(i>=0){m.proofs.push(p.kind);if(i===0)m.open.push('seed-1');if(i===2)m.coherence+=l.fortification;m.authority=apexAuthority(l,m);}else if(chorusKinds.includes(p.kind))chorusRelease=applyChorus(s,a,m,p);else if(manifestationKinds.includes(p.kind))applyManifestation(s,a,l,m,p);else if(p.kind==='open-structure')m.open.push(p.subject);else if(p.kind==='meditate')m.su+=gain;else if(p.kind==='gather-essence'){m.essence+=gain;s.targets[q.targetId].soul.stock-=gain;rootRecovery(s,a,l,m,gain,maxCoherence(s,a,l,m));}else if(p.kind==='stabilize')m.coherence+=gain;else if(p.kind==='restore-soul-anchor')restoreNativeWound(s,a,'soul',p.subject);else if(p.kind==='assess')m.assessed=true;else if(p.kind==='awaken-trait')trait(s,a,p.subject).expression='expressed';else if(p.kind.startsWith('study-'))m[p.kind.slice(6)]+=gain;}const lesser=success?lesserAfter(l,m,p,gain,capacity(s,a,l,m),maxCoherence(s,a,l,m),Math.max(0,m.essence-essence)):null;
 const response=success?soulResponse(s,a,m,p,maxCoherence(s,a,l,m),subject=>soulStudyRequired(l,m,subject),i>=0?l.essenceCosts[i]:0):null;
 return {kind:p.kind,success,...response,...(backlash?{backlash:{coherence:backlash}}:{}),...(restored?{identityRestoration:restored}:{}),...(vesselResult?{identityVessel:vesselResult}:{}),...(success&&release?{spiritualEffect:{scope:release.scope,contacts:release.contacts}}:{}),...(success&&p.kind==='restore-soul-anchor'?{restoredInjury:p.subject}:{}),...(ward?{ward}:{}),...(chorusRelease?{chorusRelease}:{}),...(expressionResult?{expression:expressionResult}:{}),...(lesser?{lesser}:{}),...(gift?{gift}:{}),suDelta:m.su-before,essenceDelta:m.essence-essence,...(studySubject?{subject:studySubject,studyDelta:m[studySubject]-studyBefore}:{}),...soulView(s,a).soul};}
export function prepareSoulAccess(s,q,t){const r=t.soulAccess;if(!r)return null;if(r.trait&&!controlKnown(s,q.actorId,r.trait))return {reason:'soul-capability'};const m=s.souls?.[q.actorId];if(!m||m.law!==r.law||rank(m)<r.minimum||!m.coherence||!m.integrity||!m.consciousness)return {reason:'soul-capability'};if(r.personal&&(r.personal!==q.actorId||r.focus.length>personalFocusLimit(s,q.actorId,m))||r.focus?.some(k=>!m.open.includes(k)))return {reason:'soul-capability'};const access=originAccess(s,q.actorId,lawFor(s,q.actorId),m,r,t)??extraSoulAccess(s,q.actorId,lawFor(s,q.actorId),m,r,t)??apexAccess(s,q.actorId,m,r,t)??manifestationAccess(s,q.actorId,m,r,t.context.seconds);if(access.reason)return access;if(r.chorus&&!activeSoulChorus(s,q.actorId,r.chorus,t.context.seconds))return {reason:'soul-presence-inactive'};if(r.chorusApplication&&!chorusApplication(s,q.actorId,r.chorus,r.chorusApplication))return {reason:'soul-capability'};const l=lawFor(s,q.actorId),baseSU=(r.chorus?4:0)+(r.chorusApplication?2:0)+refinedAccessCost(l,r,lesserAccessCost(l,m,t,(access.su??r.su)+(r.focus?.length??0)+(r.focus&&r.form?2:0)),aptitudeGrade(s,q.actorId,l,{kind:'study-resonance'})??grade(s,q.actorId));
 // A direct spiritual contact conducts actual SU through its attained native
 // manifestation. Mature Soul anatomy previously outscaled this fixed dose:
 // even concentrated peer attacks failed to penetrate permanent protection.
 // Unlike Arcane conduction overhead, these extra units ARE delivered energy.
 // Noncombat perception, inherited origin uses and early laws retain prices.
 // Forming the chorus and using its delivery are separate operations.
 // Later integrated identities can conduct a greater paid contact through
 // the same deployed domain. Echoes still divide that single pressure.
 const native=t.combat?.scaling==='native'&&['strike','area','guard'].includes(t.combat.kind),direct=native&&!r.trait&&(!r.chorus||rank(m)>12)&&!access.consume&&['projection','incarnation','split','domain','world','primordial'].includes(r.form);
 const flow=soulAscension(s,l,m),factor=direct?1+Math.floor(Math.max(0,flow-16)**2/(['world','primordial'].includes(r.form)?80:20)):1,su=r.chorus||r.trait||access.consume?baseSU*factor:
  efficientCost(s,q.actorId,'soul',l,t,baseSU*factor);
 if(!Number.isSafeInteger(su))return {reason:'overflow'};const perception={kind:'study-perception'},precision=!r.form&&l.aptitudes?profiles[aptitudeGrade(s,q.actorId,l,perception)][1]+lineageControl(s,q.actorId,'soul','spiritual-perception')+Math.ceil(soulSpecialty(s,q.actorId,l,perception)/3):0;const presence=(!native||r.chorus)?soulManifestationPresence(s,q.actorId,t.context.seconds,r.chorus?r.chorusApplication:undefined):null;return m.su<su?{reason:'soul-units'}:{su,...(factor>1?{baseSU}:{}),...(presence?{presence}:{}),modifier:Math.max(access.modifier,fieldAuthority(s,q.actorId,lawFor(s,q.actorId),m,t),presence?.control??0)+(r.focus?2*r.focus.length:0)+precision,consume:access.consume,coherence:access.coherence??0};}
export function applySoulAccess(s,q,p){const m=s.souls[q.actorId];m.su-=p.su;if(p.coherence)m.coherence-=p.coherence;if(p.consume){const v=m.origins[p.consume];if(v.remaining>1)v.remaining--;else delete m.origins[p.consume];}return {suDelta:p.su?-p.su:0,...(p.presence?{manifestationPresence:p.presence}:{}),...(p.coherence?{coherenceDelta:-p.coherence}:{})};}
export function soulAfter(s,a,t,plan,success,health){const m=s.souls?.[a],e=success?plan?.onSuccess:plan?.onFailure;if(!m||!rank(m)||e?.damageKind!=='spiritual'||!health||health.hpDelta>=0)return null;
 const l=lawFor(s,a),pressure=t.combatImpact===true?soulContactPressure(s,l,m,-health.hpDelta):-health.hpDelta;
 const chorus=t.chorusContact&&planChorusContact(s,t.chorusContact.owner,a,t.chorusContact.id,pressure,t.chorusContact.application),report=resolveSoulPressure(s,a,t,chorus?chorus.primary:pressure);if(!chorus)return report;
 witnessChorusContact(chorus,a,report);
 const echoes=chorus.others.map(x=>({...x,...resolveSoulPressure(s,x.actorId,{},x.pressure)}));if(echoes.length)chorus.x.transmissions++;
 return {...report,chorus:{id:chorus.c.id,...(chorus.application?{application:chorus.application,name:chorus.method.name,...(chorus.method.direction?{direction:chorus.method.direction}:{})}:{}),pressure,primary:chorus.primary,linked:chorus.c.links.includes(a),echoes}};}
function resolveSoulPressure(s,a,t,pressure){const m=s.souls[a],l=lawFor(s,a),resisted=resistSoulLoss(l,m,pressure,t.committedContactSU??0),heart=heartProtection(s,a,l,m,pressure-resisted,maxCoherence(s,a,l,m),t.committedContactSU??0),crucible=crucibleProtection(l,m,pressure-resisted-heart.resisted),damage=pressure-resisted-heart.resisted-crucible,n=Math.min(m.coherence,damage),overflow=damage-n;m.coherence-=n;const protection=protectSoulIdentity(s,a,lawFor(s,a),m,overflow,t.committedContactSU??0),guard=lesserGuard(lawFor(s,a),m,overflow-protection.resisted,t.committedContactSU??0),rawLoss=Math.min(m.integrity,overflow-protection.resisted-guard),continuity=originContinuity(lawFor(s,a),m,rawLoss),loss=continuity?.loss??rawLoss;m.integrity-=loss;m.consciousness=Math.max(0,m.consciousness-loss);return {...(guard?{lesserGuard:guard,lesserGuardCost:guard*2}:{}),...(crucible?{crucibleResisted:crucible,crucibleEssenceDelta:-crucible}:{}),...(continuity?{originContinuity:true,continuityEssenceDelta:-continuity.cost}:{}),...(resisted?{resisted,suDelta:-resisted}:{}),...(heart.resisted?{heartResisted:heart.resisted,heartCost:heart.cost,...(heart.recovered?{heartRecovered:heart.recovered}:{})}:{}),...(protection.resisted?{identityResisted:protection.resisted,identityProtectionCost:protection.cost}:{}),coherenceDelta:-n,integrityDelta:-loss,consciousness:m.consciousness};}
function knownSoulRecords(s,a,m){
 const visible={};
 for(const field of ['archives','origins']){
  const entries=Object.entries(m[field]??{}).filter(([id])=>controlKnown(s,a,id));
  if(entries.length)visible[field]=structuredClone(Object.fromEntries(entries));
 }
 return visible;
}
export function soulView(s,a){const m=s.souls?.[a];if(!m)return {};const l=lawFor(s,a);return {soul:{transformation:{number:rank(m),name:transformations[rank(m)-1]??null,next:transformations[rank(m)]??null},su:m.su,capacity:capacity(s,a,l,m),essence:m.essence,essenceCapacity:essenceCapacity(s,a,l),perception:m.perception,resonance:m.resonance,refinement:m.refinement,studyRequirements:{perception:l.perception,resonance:soulStudyRequired(l,m,'resonance'),refinement:soulStudyRequired(l,m,'refinement')},coherence:m.coherence,maxCoherence:maxCoherence(s,a,l,m),integrity:m.integrity,consciousness:m.consciousness,authority:m.authority,...soulExpressionView(s,a,l,m),...soulRefinementView(l,m,s.time,reserveGrade(s,a,l),adaptationGrade(s,a,l)),...manifestationView(s,a,m),...apexView(s,a,m),...soulAptitudeView(s,a,l,m),...soulArchitectureView(s,a,l,m),...knownSoulRecords(s,a,m),anatomy:Object.fromEntries(groupNames.map(g=>[g,{formed:count(m,g),total:soulGroups[g]}])),...(l.foundationAnatomy&&foundationRequirement(l,rank(m))?{nextAnatomy:{...foundationRequirement(l,rank(m)),formed:count(m,foundationRequirement(l,rank(m)).group)}}:{}),...(m.assessed?{potential:grade(s,a)}:{})}};}

export function prepareAppliedSoulInsight(s,q,t){if(!t.soulInsight)return null;const a=q.actorId,m=s.souls?.[a];if(!m)return {reason:'soul-capability'};const l=lawFor(s,a);return prepareSoulInsight(s,q,t,soulStudyLearning(s,a,l,m,t.soulInsight.study));}
export {applySoulInsight};

export {capacity as soulReserveCapacity};
