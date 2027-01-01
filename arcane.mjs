import {validateWonder,prepareWonder,applyWonder} from './learned-wonders.mjs';
import {lineageControl,arcaneResponse,familiarWeave} from './learned-lineages.mjs';
import {efficientCost} from './resource-yield.mjs';
import {validationTargets,targetsAt} from './validation-targets.mjs';
import {nativePreparationSeconds,nativeStudyLimit} from './native-development.mjs';
import {nativeLearningWithCondition,protectedCultivationLoss} from './native-trauma.mjs';
import {academyCultivationEnvironment} from './academy-sponsorship.mjs';
import {nativeWound,restoreNativeWound} from './native-trauma.mjs';
import {arcaneAscension,arcaneDischargeFactor,validateArcaneRefinementLaw,refinedManaCapacity,refinedCirculation,refinedSpellCost,barrierKinds,validateBarrierTarget,validateBarrier,prepareBarrier,applyBarrier,validateArcaneExperiments,prepareExperiment,applyExperiment,arcaneRefinementView} from './arcane-refinement.mjs';
import {arcaneFamily,validateArcaneIdentityLaw,validateArcaneIdentity,enrollArcaneIdentity,identityGrade,identitySpecialty,identityCapacity,identityLearning,arcanePracticeCost,astralCirculationFactor,supremeManaCapacity,supremeArcaneLimits,supremeSpellMinimum,supremeSpellComplexity,identityKinds,validateIdentityTarget,prepareIdentity,applyIdentity,identityUse,identityView,circulationRecovery,originLaw,originCast} from './arcane-identity.mjs';
import {apexKinds,apexForms,worldApplicationTarget,apexConfig,developHistoricalWorld,validateApexLaw,validateApexTarget,validateApexAccess,validateApexState,prepareApex,applyApex,apexEvidence,apexUse,recordApexUse,apexView} from './arcane-apex.mjs';
import {advancedKinds,advancedConfig,evolveHistoricalAdvanced,validateAdvancedLaw,validateAdvancedTarget,validateAdvancedState,prepareAdvanced,applyAdvanced,advancedEvidence,advancedUse,recordAdvancedUse,advancedView} from './arcane-advanced.mjs';
import {middleKinds,seedFormula,middleConfig,validateMiddleLaw,circleLimit,validateMiddleState,validateMiddleTarget,prepareMiddle,applyMiddle,middleEvidence,middleUse,recordMiddleUse,middleView} from './arcane-middle.mjs';
// Arcane 0–20 recovered ladder; early anatomy and calibration are provisional.
const own=(o,k)=>!!o&&Object.hasOwn(o,k);
const rec=x=>x!==null&&typeof x==='object'&&!Array.isArray(x);
const only=(o,ks)=>rec(o)&&Object.keys(o).every(k=>ks.includes(k));
const id=x=>typeof x==='string'&&/^[a-zA-Z0-9_-]{1,80}$/.test(x)&&!['__proto__','constructor','prototype'].includes(x);
const int=(x,min=0,max=1000000)=>Number.isSafeInteger(x)&&x>=min&&x<=max;
// Trusted GM-authored tasks can specify a physical point for a projection.
// No arbitrary point supplied in a player request becomes a world effect.
const projectionPoint=p=>only(p,['x','y'])&&int(p.x,-1000000,1000000)&&int(p.y,-1000000,1000000);
const projectionTask=t=>!t.combat&&only(t,['location','progress','context','arcaneUse','secret'])&&projectionPoint(t.arcaneUse?.point)&&!!t.context?.requiresKnowledge?.length&&!!t.context?.successFacts?.length;

export const circles=Object.freeze(['Spark','Initiate','Apprentice','Adept','Magister','High Magister','Grand Magister','Archmage','Grand Archmage','Sage','High Sage','Grand Sage','Mythic Magus','Ascendant Magus','Transcendent Magus','Dominion Magus','Sovereign Magus','Astral Magus','World Magus','Realm Magus','Absolute Magus']);
export const arcaneIntent='cultivate-arcane';
const profiles={F:[1,0,400],E:[2,0,250],D:[3,1,150],C:[5,2,100],B:[8,3,60],A:[12,5,30],S:[20,8,9],SS:[32,12,1]};
export const arcaneBaseLearning=grade=>(profiles[grade]??profiles.F)[0];
// Barrier definitions also import native durability. Read them when a target
// is checked so either side of the import cycle can initialise first.
const kinds=['invoke-arcane-wonder','ignite','open-structure','study-principle','weave-spell','practice-spell','prove-spell','advance-circle','circulate','stabilize','restore-circuit','assess',...middleKinds,...advancedKinds,...apexKinds,...identityKinds];
const families=['channel','node','junction','affinity','formation'];
const anatomy=Object.fromEntries(families.flatMap((g,j)=>Array.from({length:20},(_,i)=>[g+'-'+(i+1),{minimum:i,requires:j?[families[j-1]+'-'+(i+1)]:i?['channel-'+i]:['core']}])));
export function candidateArcaneLaw(intermediate=false){const l= {name:'Arcane early candidate',baseCapacity:100,capacityGains:[0,20,30,40,50,60],throughput:[12,18,24,32,40,50],control:[2,3,4,5,6,7],circleCosts:[0,4,6,8,10,12],structureCost:2,studyCost:1,weaveCost:2,mastery:6,stability:100,principles:{flame:{kind:'essence',minimum:0,complexity:1,mu:4,study:4,applications:['heat']},light:{kind:'essence',minimum:0,complexity:1,mu:3,study:4,applications:['illuminate']},lance:{kind:'form',minimum:0,complexity:1,mu:2,study:4},focus:{kind:'modifier',minimum:0,complexity:1,mu:2,study:4},extend:{kind:'modifier',minimum:1,complexity:1,mu:3,study:5},shape:{kind:'modifier',minimum:2,complexity:1,mu:4,study:6},stabilize:{kind:'modifier',minimum:3,complexity:1,mu:5,study:7}}};if(intermediate){l.middle=middleConfig();l.principles.vigor={kind:'essence',minimum:7,complexity:1,mu:6,study:8,applications:['bodily-enchantment']};l.capacityGains.push(70,80,90,100,110);l.throughput.push(60,70,80,90,100);l.control.push(8,9,10,11,12);l.circleCosts.push(14,16,18,20,22);for(const [k,minimum] of [['align',5],['persist',7],['harmonize',8],['converge',9]])l.principles[k]={kind:'modifier',minimum,complexity:1,mu:5,study:8};}if(intermediate===2||intermediate===3){l.advanced=advancedConfig();l.capacityGains.push(120,130,140,150,160);l.throughput.push(120,140,160,180,200);l.control.push(14,16,18,20,22);l.circleCosts.push(24,26,28,30,32);l.principles.motion={kind:'essence',minimum:11,complexity:1,mu:6,study:9,applications:['move']};for(const [k,minimum] of [['integrate',10],['unfold',12],['confluence',13],['dominion',14]])l.principles[k]={kind:'modifier',minimum,complexity:1,mu:6,study:9};}if(intermediate===3){l.apex=apexConfig();l.capacityGains.push(180,200,220,250,300);l.throughput.push(230,260,300,350,400);l.control.push(24,26,28,30,32);l.circleCosts.push(36,40,45,50,60);for(const [k,minimum] of [['sovereignty',15],['astral',16],['realm',17],['axiom',18],['unity',19]])l.principles[k]={kind:'modifier',minimum,complexity:1,mu:8,study:10};}return l;}
const grade=(s,a)=>s.actors[a].living.development?.potential.find(g=>g.disciplines.includes('arcane'))?.profile;
const law=(s,m)=>s.arcaneLaws[m.law];
const familyGrade=(s,a,l,kind)=>identityGrade(s,a,l,{kind})??grade(s,a);
const capacity=(s,a,l,m)=>supremeManaCapacity(s,a,l,m,refinedManaCapacity(l,m,identityCapacity(s,a,l)+l.baseCapacity+l.capacityGains.slice(0,m.circle+1).reduce((a,b)=>a+b,0),familyGrade(s,a,l,'ignite')))*arcaneAscension(s,l,m);
const throughput=(l,m)=>m.circle<0?0:l.throughput[m.circle];
const control=(l,m)=>m.circle<0?0:l.control[m.circle];
function validLaw(l){if(!only(l,['name','baseCapacity','capacityGains','throughput','control','circleCosts','structureCost','studyCost','weaveCost','mastery','stability','principles','middle','advanced','apex','identity','refinementLaw','groupedAptitude','masteryGrowth','linkPractice'])||l.linkPractice!==undefined&&(!l.masteryGrowth||l.mastery<720||!int(l.linkPractice,1))||l.masteryGrowth!==undefined&&(!l.groupedAptitude||!Number.isFinite(l.masteryGrowth)||l.masteryGrowth<1.28||l.masteryGrowth>2)||l.groupedAptitude!==undefined&&(l.groupedAptitude!==true||!l.identity)||typeof l.name!=='string'||!l.name.trim()||!['baseCapacity','structureCost','studyCost','weaveCost','mastery','stability'].every(k=>int(l[k],1))||!['capacityGains','throughput','control','circleCosts'].every(k=>Array.isArray(l[k])&&l[k].length===circleLimit(l)+1&&l[k].every((v,i)=>int(v,k==='capacityGains'||k==='circleCosts'?0:1)&&(i===0||v>=l[k][i-1])))||l.circleCosts[0]!==0||l.circleCosts.slice(1).some(x=>!x)||!rec(l.principles))throw Error('invalid arcane law');validateArcaneRefinementLaw(l);validateMiddleLaw(l);validateAdvancedLaw(l);validateApexLaw(l);validateArcaneIdentityLaw(l,circleLimit(l));for(const [k,p] of Object.entries(l.principles)){if(!id(k)||!only(p,['kind','minimum','complexity','mu','study','applications'])||!['essence','form','modifier'].includes(p.kind)||!int(p.minimum,0,circleLimit(l))||!int(p.complexity,1,100)||!int(p.mu,1)||!int(p.study,1,l.masteryGrowth===undefined?1000000:nativeStudyLimit)|| (p.kind==='essence'?(!Array.isArray(p.applications)||!p.applications.length||!p.applications.every(id)||new Set(p.applications).size!==p.applications.length):own(p,'applications')))throw Error('invalid arcane principle');}}
// Mastery follows the actual formula rather than the mage's attained circle.
export function spellPracticeRequired(l,p){
 if(l.mastery<720)return l.mastery;
 const d=metrics(l,p),growth=(l.masteryGrowth??1.28)**d.minimum;
 const base=l.mastery*growth*Math.max(1,d.complexity/2);
 // Knowing the individual principles does not rehearse how each pair
 // works together in this spell. Price each pair once. Depth already
 // scales the base exponentially. Prior laws retain their original cost.
 const n=p.components.length,pairs=n*(n-1)/2;
 return Math.round(base)+(l.linkPractice??0)*pairs;
}
function metrics(l,p){const cs=p.components.map(k=>l.principles[k]);return {complexity:cs.reduce((n,c)=>n+c.complexity,0),mu:cs.reduce((n,c)=>n+c.mu,0),minimum:Math.max(...cs.map(c=>c.minimum),cs.filter(c=>c.kind==='essence').length===3?11:cs.filter(c=>c.kind==='essence').length===2?6:0,p.sustained?7:0),applications:[...new Set(cs.filter(c=>c.kind==='essence').flatMap(c=>c.applications))]};}
function validSpell(s,p){const l=s.arcaneLaws?.[p?.law];if(!l||!only(p,['law','name','components','seconds','manual','sustained','evolves'])||typeof p.name!=='string'||!p.name.trim()||!Array.isArray(p.components)||p.components.length<2||p.components.length>(l.apex?24:l.advanced?18:12)||new Set(p.components).size!==p.components.length||!p.components.every(k=>own(l.principles,k))||!int(p.seconds,1,1000)||p.manual!==undefined&&!own(s.world?.facts,p.manual))throw Error('invalid arcane spell');const cs=p.components.map(k=>l.principles[k]);const n=cs.filter(c=>c.kind==='essence').length;if((n!==1&&(!l.middle||n!==2)&&(!l.advanced||n!==3))||cs.filter(c=>c.kind==='form').length!==1||own(p,'sustained')&&(!l.middle||p.sustained!==true||p.seconds>l.middle.sustainDuration))throw Error('invalid spell grammar');if(own(p,'evolves')){const parent=s.arcaneSpells?.[p.evolves];if(!id(p.evolves)||parent?.law!==p.law||!parent.components.every(k=>p.components.includes(k)))throw Error('invalid Arcane evolution');const old=metrics(l,parent).applications,next=metrics(l,p).applications;if(parent.sustained&&!p.sustained||!old.every(k=>next.includes(k))||next.length===old.length&&!(p.sustained&&!parent.sustained&&p.components.includes('persist')&&p.components.length>parent.components.length))throw Error('invalid Arcane evolution');}}
const eligible=(l,m,p)=>{const v=metrics(l,p);return m.circle>=v.minimum&&control(l,m)>=v.complexity&&throughput(l,m)*p.seconds>=v.mu;};
// Persistence eligibility uses permanent congenital anatomy, not transient
// buffs. Conventional Circle evidence deliberately uses the original limits.
const eligibleFor=(s,a,l,m,p)=>{const v=metrics(l,p),limits=supremeArcaneLimits(s,a,l,m);return m.circle>=supremeSpellMinimum(s,a,l,m,p,v.minimum)&&limits.control>=supremeSpellComplexity(s,a,l,m,p,v.complexity)&&limits.throughput*p.seconds>=v.mu;};
const learned=(s,a,l,m,p)=>p.components.every(k=>m.study[k]===l.principles[k].study)&&(!p.manual||s.actors[a].knowledge.includes(p.manual));
export function arcaneCirclePrinciple(l,c){
 const subject=['sovereignty','astral','realm','axiom','unity'][c-16];
 return subject&&l.masteryGrowth&&l.principles[subject]?.minimum===c-1?subject:null;
}
function evidence(s,a,l,m,c){return families.every(g=>m.open.includes(g+'-'+c))&&(c>=16?apexEvidence(s,l,m,c,metrics,eligible):c>=11?advancedEvidence(s,l,m,c,metrics,eligible):c>=6?middleEvidence(s,l,m,c,metrics,eligible):Object.entries(m.spells).some(([k,v])=>v.proven&&metrics(l,s.arcaneSpells[k]).complexity>=c+1&&eligible(l,{...m,circle:c-1},s.arcaneSpells[k])));}
function validTarget(s,t){const p=t.arcane,l=s.arcaneLaws?.[p?.law];if(!l||!only(p,['law','kind','seconds','dc','subject','effort','application','stock','step','source','scope','manifestation','condition','expression'])||own(p,'expression')&&!['raise-release','evolve-release','raise-domain','evolve-domain','raise-world','develop-application','sustain-spell','guide-projection','coordinate-projection','temper-projection','develop-projection','sever-projection','restore-projection-outlet','divide-projection','develop-domain-screen','sever-domain-screen','sever-release-outlet','restore-release-outlet','guide-release-outlet','resist-world-layer','inscribe-world-layer','overwrite-world-layer','evolve-world-horizon','mature-manifestation'].includes(p.kind)||own(p,'condition')&&p.kind!=='forge-personal-law'||own(p,'manifestation')&&!apexKinds.includes(p.kind)||(!kinds.includes(p.kind)&&!barrierKinds.includes(p.kind))||!int(p.seconds,1)||!int(p.dc,1,1000)||['martial','soul','soulAccess','arcaneUse','nativePractice','nativeChallenge','travel','healthCare','social','context','profession','goods','organisation','political','estate','ascension','martialUse','martialIntentUse','martialAccess','physical'].some(k=>own(t,k)))throw Error('invalid arcane target');const k=p.kind;if(k==='invoke-arcane-wonder')return validateWonder(l,'arcane',p);if(k==='restore-circuit'){if(!l.refinementLaw||!id(p.subject)||p.seconds<8||Object.keys(p).some(x=>!['law','kind','seconds','dc','subject'].includes(x)))throw Error('invalid circuit restoration');return;}if(barrierKinds.includes(k)){validateBarrierTarget(l,p);return;}if(identityKinds.includes(k)){validateIdentityTarget(s,l,p);return;}if(own(p,'scope')&&!apexKinds.includes(k)||own(p,'stock')||own(p,'step')||own(p,'source'))throw Error('invalid arcane stock');if(apexKinds.includes(k)||worldApplicationTarget(p)){validateApexTarget(s,l,p);return;}if(own(p,'application'))throw Error('invalid arcane application');if(advancedKinds.includes(k)){validateAdvancedTarget(s,l,p);return;}if(middleKinds.includes(k)){validateMiddleTarget(s,l,p);return;}if(k==='open-structure'?!own(anatomy,p.subject)||anatomy[p.subject].minimum>=circleLimit(l):k==='study-principle'?!own(l.principles,p.subject):['weave-spell','practice-spell','prove-spell'].includes(k)?s.arcaneSpells?.[p.subject]?.law!==p.law:k==='advance-circle'?!int(p.subject,1,circleLimit(l)):own(p,'subject'))throw Error('invalid arcane subject');if(['study-principle','practice-spell','circulate','stabilize'].includes(k)?!int(p.effort,1,100):own(p,'effort'))throw Error('invalid arcane effort');if(['practice-spell','prove-spell'].includes(k)&&p.seconds<s.arcaneSpells[p.subject].seconds)throw Error('invalid spell practice duration');}
export function validateArcane(s){for(const k of ['arcaneLaws','arcaneSpells','arcane'])if(s[k]!==undefined&&!rec(s[k]))throw Error('invalid arcane registry');for(const [k,l] of Object.entries(s.arcaneLaws??{})){if(!id(k))throw Error('invalid arcane law identity');validLaw(l);}for(const [k,p] of Object.entries(s.arcaneSpells??{})){if(!id(k))throw Error('invalid spell identity');validSpell(s,p);}
 for(const [a,m] of Object.entries(s.arcane??{})){const l=s.arcaneLaws?.[m?.law];if(!l||!s.actors[a]?.living||!own(profiles,grade(s,a))||!only(m,['law','circle','open','study','spells','stability','assessed','middle','advanced','apex','architecture','attunedEssence','barrier'])||!int(m.circle,-1,circleLimit(l))||!Array.isArray(m.open)||new Set(m.open).size!==m.open.length||!rec(m.study)||!rec(m.spells)||!int(m.stability,0,l.stability)||typeof m.assessed!=='boolean'||s.actors[a].mana>capacity(s,a,l,m))throw Error('invalid arcane state');const seen=new Set();for(const k of m.open){if(k==='core'?seen.size||m.circle<0:!own(anatomy,k)||anatomy[k].minimum>=circleLimit(l)||anatomy[k].minimum>m.circle||!anatomy[k].requires.every(x=>seen.has(x)))throw Error('invalid arcane anatomy');seen.add(k);}if(m.circle>=0!==seen.has('core'))throw Error('invalid mana core');for(const [k,v] of Object.entries(m.study))if(!own(l.principles,k)||l.principles[k].minimum>m.circle||!int(v,1,l.principles[k].study))throw Error('invalid principle study');for(const [k,v] of Object.entries(m.spells)){const p=s.arcaneSpells?.[k];if(!p||p.law!==m.law||!eligibleFor(s,a,l,m,p)||!learned(s,a,l,m,p)||!only(v,['practice','proven'])||!int(v.practice,0,spellPracticeRequired(l,p))||typeof v.proven!=='boolean'||v.proven&&v.practice!==spellPracticeRequired(l,p))throw Error('invalid arcane spell state');}validateArcaneIdentity(s,a,l,m);validateBarrier(l,m,s.time,s);validateMiddleState(s,a,l,m,metrics);validateAdvancedState(s,a,l,m,metrics);validateApexState(s,a,l,m,metrics);for(let c=1;c<=m.circle;c++)if(!evidence(s,a,l,m,c))throw Error('unearned arcane circle');}
 validateArcaneExperiments(s);
 for(const t of validationTargets(s,'arcane','arcaneUse')){if(own(t,'arcane'))validTarget(s,t);if(own(t,'arcaneUse')){const r=t.arcaneUse,p=s.arcaneSpells?.[r?.spell];if(!p||!only(r,['spell','application','field','manifestation','origin','relay','projection','outlet','point'])||own(r,'point')&&(!law(s,p).refinementLaw||!projectionTask(t)||own(r,'origin')||own(r,'field')||r.manifestation==='astral')||own(r,'outlet')&&(!own(r,'projection')||r.outlet!==1)||own(r,'projection')&&((r.projection===true?!p.sustained&&!seedFormula(r.spell,p):!id(r.projection)||s.arcaneSpells[r.projection]?.law!==p.law||!s.arcaneSpells[r.projection]?.sustained)||!law(s,p).refinementLaw||['origin','field','manifestation','relay'].some(k=>own(r,k))||!(projectionTask(t)||['strike','area'].includes(t.combat?.kind)&&t.combat.damageKind==='magical'&&t.combat.scaling==='native'))||own(r,'relay')&&(!int(r.relay,0,5)||r.manifestation!=='release'||own(r,'origin')||own(r,'field')||!(projectionTask(t)||['strike','area'].includes(t.combat?.kind)&&t.combat.damageKind==='magical'&&t.combat.scaling==='native'))||own(r,'origin')&&(r.origin!==true||!originLaw(law(s,p)))||own(r,'manifestation')&&(!law(s,p).advanced||!['release','domain',...(law(s,p).apex?apexForms:[])].includes(r.manifestation))||own(r,'field')&&(!law(s,p).middle||r.field!==true)||!metrics(law(s,p),p).applications.includes(r.application)||!t.context||t.context.cost!==0||t.context.seconds<p.seconds||['arcane','soulAccess','martialUse','martialIntentUse','martialAccess'].some(k=>own(t,k))||own(t,'physical')&&(!only(t,['location','progress','context','arcaneUse','physical'])||!only(r,['spell','application'])||p.sustained))throw Error('invalid arcane use');validateApexAccess(p,t);}}}
function draw(s){let x;do{s.rng=(Math.imul(s.rng,1664525)+1013904223)>>>0;x=s.rng;}while(x>=4294967000);let n=x%1000;for(const [k,v] of Object.entries(profiles)){if(n<v[2])return k;n-=v[2];}throw Error('invalid arcane potential');}
// The chosen learned repertoire establishes its own principle knowledge.
 // A circle establishes conventional anatomy. Existing circle evidence
 // still checks the repertoire; do not invent spells just to satisfy it.
export function historicalArcane(s,a,choice){
 const m=s.arcane[a],l=law(s,m);
 if(!only(choice,['circle','learnedSpells','stability','middle','advanced','apex','architecture','attunedEssence'])||!int(choice.circle,0,circleLimit(l))||!Array.isArray(choice.learnedSpells)||new Set(choice.learnedSpells).size!==choice.learnedSpells.length)throw Error('invalid historical Arcane repertoire');
 const {learnedSpells,...rest}=choice,study={},spells={},open=['core'];
 for(let i=1;i<=choice.circle;i++){
  for(const f of families)open.push(f+'-'+i);
  const subject=arcaneCirclePrinciple(l,i);
  if(subject)study[subject]=l.principles[subject].study;
 }
 for(const k of learnedSpells){
  const p=s.arcaneSpells?.[k];if(!p||p.law!==m.law||p.manual&&!s.actors[a].knowledge.includes(p.manual))throw Error('unknown historical spell');
  for(const c of p.components)study[c]=l.principles[c].study;
  spells[k]={practice:spellPracticeRequired(l,p),proven:true};
 }
 return {...rest,open,study,spells};
}
// WG-03: authored historical personal attainment, not a live spell cast.
 // The GM selects actual repertoire and the formula underlying each newly
 // achieved milestone. Existing validators check every lower circle,
 // eligibility, complexity and proof dependency. Expired fields retain
 // historical evidence without creating present effects or energy.
export function developHistoricalArcane(s,a,choice){
 const m=s.arcane[a],l=law(s,m),old=m.circle,c=choice.circle;
 if(!only(choice,['circle','learnedSpells','milestones','realm','astralFact','personalApplication','prepareNext','studiedPrinciples','preparedSpells'])||!l.refinementLaw||!int(c,Math.max(0,old),circleLimit(l))||own(choice,'realm')&&!(old<16&&c>=16)||own(choice,'astralFact')&&!(old<17&&c>=17)||own(choice,'personalApplication')&&!(old<19&&c>=19))throw Error('invalid retrospective Arcane development');
 const {milestones={},realm,astralFact,personalApplication,prepareNext,studiedPrinciples=[],preparedSpells=[],...base}=choice;
 if(own(choice,'prepareNext')&&(prepareNext!==true||c>=circleLimit(l))||![studiedPrinciples,preparedSpells].every(xs=>Array.isArray(xs)&&xs.every(id)&&new Set(xs).size===xs.length))throw Error('invalid retrospective Arcane preparation');
 if(!rec(milestones)||Object.keys(milestones).some(k=>!['6','8','9','10','11','13','14','15','16','17','18','19','20'].includes(k)||Number(k)<=old||Number(k)>c)||Object.values(milestones).some(k=>!id(k)))throw Error('invalid retrospective Arcane milestones');
 // A higher already-attained mage may still develop a new repertoire
 // without replacing their existing advanced architecture.
 const v=historicalArcane(s,a,base);
 m.circle=c;m.open=[...new Set([...m.open,...v.open])];
 for(const [k,n] of Object.entries(v.study))m.study[k]=Math.max(m.study[k]??0,n);
 for(const [k,z] of Object.entries(v.spells))m.spells[k]={...z,...m.spells[k],practice:Math.max(m.spells[k]?.practice??0,z.practice),proven:true};
 const add=(o,k,spell)=>{if(!(o[k]??=[]).includes(spell))o[k].push(spell);};
 const spent=()=>({location:s.actors[a].location,until:s.time});
 for(const n of [6,8,9,10,11,13,14,15]){
  if(n<=old||n>c)continue;
  const k=milestones[n],p=s.arcaneSpells[k];
  if(!p||!m.spells[k]?.proven||metrics(l,p).complexity<n+1||!eligible(l,{...m,circle:n-1},p)||n===8&&!p.sustained)throw Error('missing eligible retrospective Arcane milestone');
  const d=m.middle??={};
  if(n===6){if(!d.field)d.field=spent();}
  if(n===8)add(d,'sustainProofs',k);
  if(n>=9)add(d,'refined',k);
  if(n===10)add(d,'fieldProofs',k);
  if(n>=11){
   const h=m.advanced??={};add(h,'integrated',k);
   if(n===13||n===14){if(!h.release)h.release={...spent(),spell:k};add(h,'releaseProofs',k);if(n===14)add(h,'convergenceProofs',k);}
   if(n===15){if(!h.domain)h.domain={...spent(),spell:k};add(h,'domainProofs',k);}
  }
 }
 // A World is personal circuit architecture anchored to a real realm,
 // not ownership of that realm. No astral discovery, geography change,
 // personal-signature contact or active World is manufactured here.
 for(let n=Math.max(old+1,16);n<=c;n++){
  const k=milestones[n],p=s.arcaneSpells[k],loc=s.actors[a].location,h=m.advanced,d=m.apex??={};
  if(!l.apex||s.world.entities[loc]?.kind!=='realm'||d.world&&d.world.location!==loc||!p||!m.spells[k]?.proven||metrics(l,p).complexity<n+1||!eligible(l,{...m,circle:n-1},p))throw Error('invalid retrospective Arcane apex milestone');
  add(m.middle,'refined',k);add(h,'integrated',k);
  if(n===16){
   if(realm!==undefined&&realm!==loc||!d.world&&realm!==loc||!h.domain||!h.domainProofs?.length)throw Error('retrospective Arcane World requires actual realm and domain');
   if(!d.world)d.world={...spent(),spell:k};
   if(d.world.signature&&!d.worldProofs?.includes(k))throw Error('personal World requires actual witness');
   if(!metrics(l,s.arcaneSpells[d.world.spell]).applications.some(x=>metrics(l,p).applications.includes(x)))throw Error('incompatible retrospective World formula');
   add(d,'worldProofs',k);
  }else if(n===17){
   const fact=astralFact??d.link?.fact,destination=s.world.facts[fact]?.entityId;
   if(!id(fact)||!s.actors[a].knowledge.includes(fact)||s.world.entities[destination]?.kind!=='realm'||destination===loc||d.link&&d.link.fact!==fact||p.sustained||d.world.signature&&!d.astralProofs?.includes(k)||!metrics(l,s.arcaneSpells[d.world.spell]).applications.some(x=>metrics(l,p).applications.includes(x)))throw Error('invalid retrospective Arcane astral link');
   if(!d.link)applyApex(s,a,l,m,{kind:'trace-astral',subject:fact});
   add(d,'astralProofs',k);
  }else if(n===18){
   if(!d.astralProofs?.length||d.bond&&d.bond!==k)throw Error('invalid retrospective Arcane realm binding');
   if(!d.bond)applyApex(s,a,l,m,{kind:'bind-realm',subject:k});
  }else if(n===19){
   const application=personalApplication??d.personal?.application;
   if(!d.bond||!metrics(l,p).applications.includes(application)||!metrics(l,s.arcaneSpells[d.world.spell]).applications.includes(application)||d.personal&&(d.personal.spell!==k||d.personal.application!==application))throw Error('invalid retrospective Arcane personal law');
   if(!d.personal)applyApex(s,a,l,m,{kind:'forge-personal-law',subject:k,application});
   add(d,'personalProofs',k);
  }else{
   if(!d.personalProofs?.length||!metrics(l,p).applications.includes(d.personal.application)||d.unified&&d.unified!==k)throw Error('invalid retrospective Arcane unified law');
   if(!d.unified)applyApex(s,a,l,m,{kind:'unify-law',subject:k});
  }
 }
 // Consolidation leaves the next circle and the final proof of any
 // newly prepared formula to the ordinary native action.
 if(prepareNext){
  for(const family of families){const k=family+'-'+(c+1),d=anatomy[k];if(!d||d.minimum>c||!d.requires.every(x=>m.open.includes(x)))throw Error('invalid retrospective Arcane circuit preparation');if(!m.open.includes(k))m.open.push(k);}
 }
 const study=k=>{const d=l.principles[k];if(!d||d.minimum>c)throw Error('unavailable retrospective Arcane principle');m.study[k]=d.study;};
 for(const k of studiedPrinciples)study(k);
 for(const k of preparedSpells){
  const p=s.arcaneSpells[k];
  if(!p||p.law!==m.law||p.manual&&!s.actors[a].knowledge.includes(p.manual)||!eligibleFor(s,a,l,m,p)||base.learnedSpells.includes(k))throw Error('unavailable retrospective Arcane formula preparation');
  for(const component of p.components)study(component);
  if(!m.spells[k]?.proven)m.spells[k]={practice:spellPracticeRequired(l,p),proven:false};
 }
 validateArcane(s);
 return {before:old,after:c};
}
// Retrospective refinement of an already demonstrated personal
// manifestation reuses the ordinary native preparation and mutation.
// No new use witness, activation, mana credit or roll is manufactured.
export function matureHistoricalArcane(s,a,subject,expression){
 const m=s.arcane?.[a],l=m&&law(s,m);
 if(!m||!l.refinementLaw||!only(expression,['form','focus']))throw Error('invalid retrospective Arcane maturation');
 const p={law:m.law,kind:'mature-manifestation',subject,expression,seconds:8,dc:8},plan=prepareAdvanced(s,a,l,m,p,metrics);
 if(!plan||plan.reason)throw Error('unavailable retrospective Arcane maturation');
 applyAdvanced(s,a,l,m,p);validateArcane(s);
}
// Durable applications use the ordinary compatibility and ownership
// tests. A dormant World can also consolidate a witnessed horizon/layer
// design without becoming active.
export function developHistoricalArcaneExpression(s,a,subject,kind,expression){
 const m=s.arcane?.[a],l=m&&law(s,m);
 if(!m||!l.refinementLaw||!rec(expression)||!['develop-application','evolve-world-horizon','inscribe-world-layer','evolve-release','evolve-domain'].includes(kind))throw Error('invalid retrospective Arcane expression');
 const p={law:m.law,kind,subject,expression,seconds:8,dc:8};
 if(kind==='develop-application'){
  const world=expression.form==='world',prepare=world?prepareApex:prepareAdvanced,apply=world?applyApex:applyAdvanced;
  if(world)validateApexTarget(s,l,p);else validateAdvancedTarget(s,l,p);
  const plan=prepare(s,a,l,m,p,metrics);
  if(!plan||plan.reason)throw Error('invalid retrospective Arcane application');
  apply(s,a,l,m,p);
 }else if(['evolve-release','evolve-domain'].includes(kind)){validateAdvancedTarget(s,l,p);evolveHistoricalAdvanced(s,a,l,m,p,metrics);}else{validateApexTarget(s,l,p);developHistoricalWorld(s,a,l,m,p,metrics);}
 validateArcane(s);
}
export function registerArcane(s,inputs){for(const [input,key,validate] of [['arcaneLaws','arcaneLaws',(_,p)=>validLaw(p)],['arcaneSpells','arcaneSpells',validSpell]])if(own(inputs,input)){const dest=s[key]??={};for(const [k,p] of Object.entries(inputs[input])){if(!id(k)||own(dest,k))throw Error('duplicate arcane identity');validate(s,p);dest[k]=structuredClone(p);}}if(own(inputs,'arcaneEnroll')){const dest=s.arcane??={};for(const [a,p] of Object.entries(inputs.arcaneEnroll)){const actor=s.actors[a],l=s.arcaneLaws?.[p?.law];if(!actor?.living||!l||own(dest,a)||!only(p,['law','talent','focus'])||actor.mana>l.baseCapacity)throw Error('invalid arcane enrollment');const old=grade(s,a);if(old!==undefined){if(own(p,'talent')||!own(profiles,old))throw Error('existing arcane potential');}else{const t=p.talent;if(!only(t,['group','disciplines','profile'])||!id(t.group)||!Array.isArray(t.disciplines)||!t.disciplines.includes('arcane')||!t.disciplines.every(id)||new Set(t.disciplines).size!==t.disciplines.length||t.profile!==undefined&&!own(profiles,t.profile))throw Error('invalid arcane potential');const d=actor.living.development??={ancestry:{lineages:[]},constitutions:[],potential:[]};if(d.potential.some(g=>g.group===t.group||g.disciplines.some(k=>t.disciplines.includes(k))))throw Error('overlapping arcane potential');d.potential.push({...t,profile:t.profile??draw(s)});}dest[a]={law:p.law,circle:-1,open:[],study:{},spells:{},stability:l.stability,assessed:false};enrollArcaneIdentity(s,a,l,dest[a],p.focus);}}}
export function arcaneStudyThroughput(s,l,m){return l.masteryGrowth?Math.max(1,Math.sqrt(arcaneAscension(s,l,m))):1;}
export function arcanePreparationLearning(l,base,learning,circle=0){
 // Earned circuit familiarity improves comprehension, not spell proof.
 return l.mastery>=720?learning*Math.max(1,Math.ceil(base/2))+(l.masteryGrowth?Math.max(0,circle)/8:0):learning;
}
// Native essence study rate, without external academy or mentor bonuses.
function principleLearning(s,a,l,m,subject){
 const p={kind:'study-principle',subject},base=arcaneBaseLearning(identityGrade(s,a,l,p)??grade(s,a));
 return arcanePreparationLearning(l,base,identityLearning(s,a,l,p,base),m.circle)*nativeLearningWithCondition(s,a,'arcane',1,arcaneStudyThroughput(s,l,m));
}
// Circle transitions test control of the newly integrated circuit after
// all formula and anatomy evidence is earned. Damage to stability matters
// only for a breakthrough; ordinary study and recovery keep their laws.
export function arcaneBreakthroughDifficulty(l,m,p){
 if(!l.masteryGrowth||p.kind!=='advance-circle')return p.dc;
 const circle=p.subject;
 const floor=8+Math.floor((circle-1)*11/19);
 const instability=Math.min(3,Math.floor(4*(l.stability-m.stability)/l.stability));
 return Math.max(p.dc,floor)+instability;
}
// On steep laws every ordinary effort unit must actually be performed.
// A demonstrated experiment or inherited revelation still has its own
// native action. This only closes compressed repeatable formula drills.
export function arcanePreparationSeconds(l,p){
 return nativePreparationSeconds('arcane',l,p);
}
export function prepareArcane(s,q,t){const a=q.actorId,m=s.arcane?.[a],raw=t.arcane;if(!m||raw.law!==m.law)return {reason:'arcane-law'};const l=law(s,m),p={...raw,seconds:arcanePreparationSeconds(l,raw)},[baseLearning,modifier]=profiles[identityGrade(s,a,l,p)??grade(s,a)],learning=identityLearning(s,a,l,p,baseLearning),bad={reason:'arcane-capability'},k=p.kind;
 if(k==='invoke-arcane-wonder')return prepareWonder(s,a,'arcane',p,m,l,modifier,{
  cap:capacity(s,a,l,m),practice:sp=>spellPracticeRequired(l,sp),
  usable:sp=>eligibleFor(s,a,l,m,sp)&&learned(s,a,l,m,sp)
 });
 let cost=0,gain=0,geography,middleSlot,opposition=0;const trainingEnvironment=['study-principle','practice-spell'].includes(k)?academyCultivationEnvironment(s,a,t,l,p.seconds):null,quality=trainingEnvironment?.factor??1;if(k==='ignite'){if(m.circle!==-1)return bad;}else if(m.circle<0||!m.stability&&!['stabilize','circulate','recenter-origin'].includes(k))return bad;else if(k==='restore-circuit'){if(!l.refinementLaw||m.circle<8||m.stability<Math.ceil(l.stability/2)||!nativeWound(s,a,'arcane',p.subject))return bad;cost=12;}else if(barrierKinds.includes(k)){const result=prepareBarrier(l,m,p,s.time,s,a);if(result.reason)return result;cost=result.cost;gain=result.gain??0;}else if(identityKinds.includes(k)){const result=prepareIdentity(s,a,l,m,p,capacity(s,a,l,m));if(result.reason)return result;cost=result.cost;gain=result.gain;}else if(apexKinds.includes(k)||worldApplicationTarget(p)){const result=prepareApex(s,a,l,m,p,metrics);if(result.reason)return result;cost=result.cost;geography=result.geography;opposition=result.opposition??0;}else if(advancedKinds.includes(k)){const result=prepareAdvanced(s,a,l,m,p,metrics);if(result.reason)return result;cost=result.cost;opposition=result.opposition??0;}else if(middleKinds.includes(k)){const result=prepareMiddle(s,a,l,m,p,metrics);if(result.reason)return result;cost=result.cost;middleSlot=result.slot;opposition=result.opposition??0;}else if(k==='open-structure'){const d=anatomy[p.subject];if(m.circle<d.minimum||m.open.includes(p.subject)||!d.requires.every(x=>m.open.includes(x)))return bad;cost=l.structureCost;}else if(k==='study-principle'){const d=l.principles[p.subject];if(m.circle<d.minimum)return bad;gain=Math.min(d.study-(m.study[p.subject]??0),Math.floor(p.effort*arcanePreparationLearning(l,baseLearning,learning,m.circle)*quality*nativeLearningWithCondition(s,a,'arcane',1,arcaneStudyThroughput(s,l,m))));cost=l.studyCost*(l.mastery>=720?Math.ceil(p.effort/4):1);}else if(['weave-spell','practice-spell','prove-spell'].includes(k)){const d=s.arcaneSpells[p.subject],v=m.spells[p.subject];if(!eligibleFor(s,a,l,m,d)||!learned(s,a,l,m,d))return bad;if(k==='weave-spell'){if(v)return bad;cost=l.weaveCost;}else{if(!v||v.proven)return bad;cost=metrics(l,d).mu*(l.mastery>=720&&k==='practice-spell'?Math.ceil(p.effort/4):1);if(k==='practice-spell')gain=Math.min(spellPracticeRequired(l,d)-v.practice,Math.floor(p.effort*arcanePreparationLearning(l,baseLearning,learning,m.circle)*quality*nativeLearningWithCondition(s,a,'arcane',1,arcaneStudyThroughput(s,l,m))));else if(v.practice!==spellPracticeRequired(l,d))return bad;}}else if(k==='advance-circle'){const subject=arcaneCirclePrinciple(l,p.subject);if(p.subject!==m.circle+1||subject&&m.study[subject]!==l.principles[subject].study||!evidence(s,a,l,m,p.subject))return bad;cost=l.circleCosts[p.subject];}else if(k==='circulate')gain=Math.min(capacity(s,a,l,m)-s.actors[a].mana,refinedCirculation(l,m,p.effort*learning*astralCirculationFactor(s,a,l,m)*Math.floor(Math.sqrt(arcaneAscension(s,l,m))),capacity(s,a,l,m),s,a));else if(k==='stabilize')gain=Math.min(l.stability-m.stability,p.effort*learning);else if(k==='assess'&&m.assessed)return bad;if(['study-principle','practice-spell','circulate','stabilize'].includes(k)&&!gain)return bad;return {p,gain,...(trainingEnvironment?{trainingEnvironment}:{}),...(k==='study-principle'?{sustainedRemaining:l.principles[p.subject].study-(m.study[p.subject]??0)}:k==='practice-spell'?{sustainedRemaining:spellPracticeRequired(l,s.arcaneSpells[p.subject])-m.spells[p.subject].practice}:l.mastery>=720&&k==='circulate'&&m.stability===l.stability?{sustainedRemaining:capacity(s,a,l,m)-s.actors[a].mana,sustainedStop:'reserve-full'}:l.mastery>=720&&k==='stabilize'?{sustainedRemaining:l.stability-m.stability,sustainedStop:'stability-restored'}:{}),...(geography?{geography}:{}),...(middleSlot?{middleSlot}:{}),modifier:modifier+lineageControl(s,a,'arcane',arcaneFamily(l,p))+Math.ceil(identitySpecialty(s,a,l,p)/3),action:{cost:arcanePracticeCost(s,a,l,m,k,cost),seconds:p.seconds,dc:['dismiss-world','dismiss-release','dismiss-domain','dismiss-sustained'].includes(k)?0:arcaneBreakthroughDifficulty(l,m,p)+opposition}};}
// Circle breakthrough is an internal operation. The established native
// evidence functions still require every anatomical and demonstrated proof,
// including the distinct middle, advanced and apex requirements.
export function contextualCircleTransition(s,a){
 const actor=s.actors[a],m=s.arcane?.[a],l=m&&law(s,m);
 if(s.embodiedAscension!==true||!actor?.living?.health.hp||!m||m.circle<0||m.circle>=circleLimit(l))return null;
 const subject=m.circle+1;
 if(targetsAt(s,actor.location,'arcane').some(([,t])=>t.arcane.law===m.law&&t.arcane.kind==='advance-circle'&&t.arcane.subject===subject))return null;
 const target={location:actor.location,progress:0,arcane:{law:m.law,kind:'advance-circle',subject,seconds:30,dc:8}};
 const plan=prepareArcane(s,{actorId:a},target);
 // Independent cultivators may consider an otherwise eligible but
 // temporarily unfunded breakthrough. The actual action still pays mana.
 return !plan.reason&&(actor.mana>=plan.action.cost||actor.agency&&l.masteryGrowth&&plan.action.cost<=capacity(s,a,l,m))?target:null;
}
export function applyArcane(s,q,{p,wonder,gain,geography,middleSlot,intensiveCultivation,cultivationProtection},success){const a=q.actorId,m=s.arcane[a],l=law(s,m),k=p.kind;
 if(wonder)return {...applyWonder(s,a,'arcane',m,{p,wonder},success),...arcaneView(s,a).arcane};
 let terrainEffect;const stabilityBefore=m.stability,studyBefore=k==='flow-study'?(m.study[p.source]??0):0;if(success){if(k==='ignite'){m.circle=0;m.open.push('core');}else if(barrierKinds.includes(k))applyBarrier(m,p,s.time,gain,s,l);else if(identityKinds.includes(k))applyIdentity(s,q,p,gain,k==='flow-study'&&l.masteryGrowth?Math.floor(principleLearning(s,a,l,m,p.source)):1);else if(apexKinds.includes(k)||worldApplicationTarget(p))terrainEffect=applyApex(s,a,l,m,p,geography);else if(advancedKinds.includes(k))applyAdvanced(s,a,l,m,p);else if(middleKinds.includes(k))applyMiddle(s,a,l,m,p,middleSlot);else if(k==='open-structure')m.open.push(p.subject);else if(k==='study-principle')m.study[p.subject]=(m.study[p.subject]??0)+gain;else if(k==='weave-spell'){
  const spell=s.arcaneSpells[p.subject],practice=familiarWeave(s,a,l,m,spell,spellPracticeRequired(l,spell));
  m.spells[p.subject]={practice,proven:false};
 }else if(k==='practice-spell')m.spells[p.subject].practice+=gain;else if(k==='prove-spell')m.spells[p.subject].proven=true;else if(k==='advance-circle')m.circle=p.subject;else if(k==='circulate')s.actors[a].mana+=circulationRecovery(s,a,l,m,gain);else if(k==='stabilize')m.stability+=gain;else if(k==='restore-circuit')restoreNativeWound(s,a,'arcane',p.subject);else if(k==='assess')m.assessed=true;}else if(intensiveCultivation||['practice-spell','prove-spell',...middleKinds,...advancedKinds,...apexKinds].includes(k))m.stability=Math.max(0,m.stability-(intensiveCultivation?protectedCultivationLoss(1,cultivationProtection):1));
 const response=arcaneResponse(s,a,l,m,p,gain,success,intensiveCultivation);
 const transferred=success&&k==='weave-spell'?m.spells[p.subject].practice:0;
 return {kind:k,success,...response,...(transferred?{transferredPractice:transferred}:{}),...(!success&&intensiveCultivation&&stabilityBefore>m.stability?{backlash:{stability:stabilityBefore-m.stability}}:{}),...(success&&k==='study-principle'?{subject:p.subject,studyDelta:gain}:success&&k==='flow-study'?{subject:p.source,studyDelta:m.study[p.source]-studyBefore}:{}),...(success&&k==='practice-spell'?{subject:p.subject,practiceDelta:gain}:{}),...(terrainEffect?{terrainEffect}:{}),...(success&&k==='restore-circuit'?{restoredInjury:p.subject}:{}),...(success&&k==='overwrite-world-layer'?{overwrittenLayer:structuredClone(m.apex.world.overwritten)}:{}),...(success&&k==='inscribe-world-layer'?{inscribedLayer:{foundation:p.subject,name:p.expression.name}}:{}),...(success&&k==='evolve-world-horizon'?{evolvedWorldHorizon:{foundation:p.subject,...structuredClone(p.expression)}}:{}),...(success&&['dismiss-release','dismiss-domain','dismiss-sustained'].includes(k)?{dismissedManifestation:{form:k.slice(8),spell:p.subject}}:{}),...(success&&k==='sever-release-outlet'?{severedReleaseOutlet:structuredClone(p.expression)}:{}),...(success&&k==='restore-release-outlet'?{restoredReleaseOutlet:{foundation:p.subject,index:p.expression.index}}:{}),...(success&&k==='guide-release-outlet'?p.expression.turn?{rotatedRelease:{foundation:p.subject,turn:p.expression.turn,anchors:structuredClone(m.advanced.release.outletPositions)}}:{guidedReleaseOutlet:{foundation:p.subject,index:p.expression.index,point:structuredClone(p.expression.point)}}:{}),...(success&&k==='resist-world-layer'?{releasedWorldLayer:{...structuredClone(p.expression)}}:{}),...(success&&k==='lower-domain-screen'?{loweredDomainScreen:{foundation:p.subject}}:{}),...(success&&k==='release-world-layer'?{releasedOwnWorldLayer:{foundation:p.subject}}:{}),...(success&&k==='sever-domain-screen'?{severedDomainScreen:{owner:p.expression.owner,foundation:p.expression.foundation,point:p.expression.point}}:{}),...(success&&k==='develop-domain-screen'?{domainScreen:{foundation:p.subject,name:p.expression.name}}:{}),...(success&&k==='divide-projection'?{dividedProjection:{spell:p.subject,name:p.expression.name}}:{}),...(success&&k==='coordinate-projection'?{coordinatedProjection:{spell:p.subject,...structuredClone(p.expression)}}:{}),...(success&&k==='temper-projection'?{temperedProjection:{spell:p.subject,focus:p.expression.focus}}:{}),...(success&&k==='sever-projection'?{severedProjection:{owner:p.expression.owner,spell:p.subject,point:p.expression.point}}:{}),...(success&&k==='restore-projection-outlet'?{restoredProjectionOutlet:{spell:p.subject,index:p.expression.outlet,point:structuredClone([m.middle.sustained,m.middle.parallelSustained].find(v=>v?.spell===p.subject)?.echo)}}:{}),...(success&&k==='develop-projection'?{developedApplication:{spell:p.subject,parent:p.expression.parent,form:'projection',name:s.arcaneSpells[p.subject].name}}:{}),...(success&&k==='develop-application'?{developedApplication:{spell:p.subject,parent:p.expression.parent,form:p.expression.form,name:s.arcaneSpells[p.subject].name}}:{}),...(success&&k==='raise-release'&&p.expression?.precursor?{projectionLineage:{foundation:p.subject,precursor:p.expression.precursor}}:{}),...(success&&k==='evolve-release'?{evolvedRelease:{foundation:p.subject,mode:p.expression.mode}}:{}),...(success&&k==='evolve-domain'?{evolvedDomain:{foundation:p.subject,secondary:p.expression.secondary}}:{}),...(success&&k==='mature-manifestation'?{maturedManifestation:{foundation:p.subject,name:s.arcaneSpells[p.subject].name,form:p.expression.form,focus:p.expression.focus}}:{}),...arcaneView(s,a).arcane};}
export function prepareArcaneUse(s,q,t){if(!t.arcaneUse)return null;const m=s.arcane?.[q.actorId],p=s.arcaneSpells[t.arcaneUse.spell];if(!m||m.law!==p.law||!m.stability&&!originCast(s,q.actorId,law(s,m),p,t)||!m.spells[t.arcaneUse.spell]?.proven||!eligibleFor(s,q.actorId,law(s,m),m,p))return {reason:'arcane-capability'};const l=law(s,m),base=metrics(l,p).mu,use=l.middle?middleUse(s,q.actorId,l,m,p,t.arcaneUse,t.context.seconds,base,metrics):{cost:base,modifier:0};if(use.reason)return use;const advanced=advancedUse(s,q.actorId,l,m,p,apexForms.includes(t.arcaneUse.manifestation)?{...t.arcaneUse,manifestation:undefined}:t.arcaneUse,t.context.seconds,use,metrics);if(advanced.reason)return advanced;if(own(t.arcaneUse,'point')){const actor=s.actors[q.actorId],pos=advanced.relay?.origin??actor.combatCoordinates,point=t.arcaneUse.point;if(!projectionTask(t)||!pos||actor.location!==t.location||!advanced.relay&&pos.location!==t.location||Math.hypot(point.x-pos.x,point.y-pos.y)>30)return {reason:'arcane-capability'};}const apex=apexUse(s,q.actorId,l,m,p,t,advanced,metrics);if(apex.reason)return apex;const useIdentity=identityUse(s,q.actorId,l,p,t,apex);if(useIdentity.reason)return useIdentity;const formulaCost=refinedSpellCost(l,p,t.arcaneUse,useIdentity.cost,familyGrade(s,q.actorId,l,'cast'));
 const direct=t.combat?.scaling==='native'&&['strike','area','guard'].includes(t.combat.kind)&&!p.sustained&&!t.arcaneUse.field&&!t.arcaneUse.manifestation&&!t.arcaneUse.origin;
 const factor=direct?arcaneDischargeFactor(arcaneAscension(s,l,m)):1,cost=p.sustained||t.arcaneUse.manifestation||t.arcaneUse.field||t.arcaneUse.origin?formulaCost*factor:
  efficientCost(s,q.actorId,'arcane',l,t,formulaCost*factor);
 if(!Number.isSafeInteger(cost))return {reason:'overflow'};
 return {...useIdentity,cost,...(t.arcaneUse.field?{fieldUntil:m.middle.field.until}:{}),...(factor>1?{formulaCost}:{}),spell:t.arcaneUse.spell,modifier:profiles[identityGrade(s,q.actorId,l,{kind:'cast'})??grade(s,q.actorId)][1]+useIdentity.modifier+lineageControl(s,q.actorId,'arcane','magical-control')+Math.ceil(identitySpecialty(s,q.actorId,l,{kind:'cast'})/3)};}
export function applyArcaneUse(s,q,p,success){const m=s.arcane[q.actorId];if(!success)m.stability=Math.max(0,m.stability-1);else {if(p.origin)m.stability=Math.min(1,law(s,m).stability);recordMiddleUse(s,q.actorId,law(s,m),m,p,metrics);recordAdvancedUse(s,law(s,m),m,p,metrics);recordApexUse(s,law(s,m),m,p,metrics);}return {spell:p.spell,manaDelta:p.cost?-p.cost:0,stability:m.stability,...(p.spell.startsWith('original-spell-')?{actorId:q.actorId}:{}),...(p.origin?{origin:true}:{}),...(p.manifestation?{manifestation:p.manifestation}:{}),...(p.personalRelease?{personalRelease:p.personalRelease}:{}),...(p.presence?{manifestationPresence:p.presence}:{}),...(p.relay?{relay:p.relay}:{}),...(p.personalProjection?{personalProjection:p.personalProjection}:{}),...(p.personalDomain?{personalDomain:p.personalDomain}:{}),...(p.personalWorld?{personalWorld:p.personalWorld}:{}),...(p.field?{field:true}:{}),...(p.sustained?{sustained:true}:{})};}
export function arcaneView(s,a){const m=s.arcane?.[a];if(!m)return {};const l=law(s,m);return {arcane:{circle:{number:m.circle,name:circles[m.circle]??null,next:circles[m.circle+1]??null},mana:s.actors[a].mana,capacity:capacity(s,a,l,m),...supremeArcaneLimits(s,a,l,m),stability:m.stability,maxStability:l.stability,structures:[...m.open],...arcaneRefinementView(l,m,s.time,familyGrade(s,a,l,'ignite'),familyGrade(s,a,l,'cast'),familyGrade(s,a,l,'stabilize')),...middleView(s,a,m),...advancedView(s,a,m),...apexView(s,a,m),...identityView(s,a,l,m),principles:{...m.study},principleRequirements:Object.fromEntries(Object.keys(m.study).map(k=>[k,l.principles[k].study])),spells:Object.fromEntries(Object.entries(m.spells).map(([k,v])=>[k,{...v,requiredPractice:spellPracticeRequired(l,s.arcaneSpells[k]),name:s.arcaneSpells[k].name,components:[...s.arcaneSpells[k].components],...metrics(l,s.arcaneSpells[k]),effectiveComplexity:supremeSpellComplexity(s,a,l,m,s.arcaneSpells[k],metrics(l,s.arcaneSpells[k]).complexity),effectiveMinimum:supremeSpellMinimum(s,a,l,m,s.arcaneSpells[k],metrics(l,s.arcaneSpells[k]).minimum),seconds:s.arcaneSpells[k].seconds,...(s.arcaneSpells[k].evolves?{evolvesFrom:s.arcaneSpells[k].evolves}:{}),...(s.arcaneSpells[k].sustained?{sustained:true}:{})}])),...(m.assessed?{potential:grade(s,a)}:{})}};}

export function prepareArcaneExperiment(s,q,t){if(!t.arcaneExperiment)return null;const a=q.actorId,m=s.arcane?.[a];if(!m)return {reason:'arcane-capability'};const l=law(s,m);return prepareExperiment(s,q,t,principleLearning(s,a,l,m,t.arcaneExperiment.principle));}
export {applyExperiment};

// Original formulae use the same grammar, study, capacity and native
// throughput rules as learned formulae. Names cannot specify a new effect.
export function originalFormula(s,a,name,components,sustained=false){
 const m=s.arcane?.[a],l=s.arcaneLaws?.[m?.law];
 if(!l||m.circle<0||!m.stability||typeof name!=='string'||!name.trim()||name.length>80||!Array.isArray(components)||components.length<2||components.length>24||components.some(k=>typeof k!=='string'||!own(l.principles,k)))return null;
 const p={law:m.law,name:name.trim(),components:[...components].sort(),seconds:2,...(sustained?{sustained:true}:{})};
 if(sustained&&(m.circle<7||!components.includes('persist')))return null;
 try{validSpell(s,p);}catch{return null;}
 p.seconds=Math.max(2,Math.ceil(metrics(l,p).mu/supremeArcaneLimits(s,a,l,m).throughput));
 // Invention and subsequent weaving must use the same personal native law.
 // Conventional advancement evidence still deliberately uses eligible().
 if(!int(p.seconds,1,1000)||p.sustained&&p.seconds>l.middle.sustainDuration||!eligibleFor(s,a,l,m,p)||!learned(s,a,l,m,p))return null;
 return p;
}

export {capacity as arcaneReserveCapacity};
