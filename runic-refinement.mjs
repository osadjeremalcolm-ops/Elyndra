import {validationTargets} from './validation-targets.mjs';
import {constructServicePermission} from './dialogue.mjs';
import {covenantCalibrationTarget} from './creation-convergence.mjs';
import {bornSupreme} from './inheritance.mjs';
import {hostSound} from './runic-host.mjs';
import {inheritedStudyBonus,innateRunicGift} from './runic-identity.mjs';
import {validRepairMaterial,prepareRunicRepairMaterial} from './runic-materials.mjs';
// Optional RA-01 endurance and calibration. Existing materials, cores and shared mana remain authoritative.
const own=(o,k)=>!!o&&Object.hasOwn(o,k),only=(o,ks)=>o&&typeof o==='object'&&!Array.isArray(o)&&Object.keys(o).every(k=>ks.includes(k)),int=(n,a,b)=>Number.isSafeInteger(n)&&n>=a&&n<=b;
const profiles={F:[1,0,0],E:[2,3,0],D:[3,5,5],C:[4,8,8],B:[6,12,12],A:[8,16,16],S:[12,20,20],SS:[16,25,25]};
export const runicBaseLearning=grade=>(profiles[grade]??profiles.F)[0];
const grade=(s,a,k)=>s.actors[a]?.living?.development?.potential?.find(p=>p.disciplines.includes('runic-'+k))?.profile??'F';
const profile=(s,a,k)=>profiles[grade(s,a,k)]??profiles.F;
export function withRunicRefinement(l){if(l.maxOrder!==16||!l.identity||own(l,'refinementLaw'))throw Error('Runic refinement requires a fresh full identity law');const n=structuredClone(l);n.refinementLaw={version:1};for(const m of Object.values(n.materials))m.durability=Math.min(1000,m.durability*Math.min(5,1+Math.floor(m.tolerance/20)));for(const c of Object.values(n.cores))c.capacity=Math.min(10000,c.capacity*Math.min(10,1+Math.floor(c.throughput/5)));return n;}
export function validateRefinementLaw(l){if(own(l,'refinementLaw')&&(l.maxOrder!==16||!l.identity||!only(l.refinementLaw,['version'])||l.refinementLaw.version!==1))throw Error('invalid Runic refinement law');}
// Inscription Orders develop precision and resilience, not an internal
// reservoir of artifact power. The body curve is intentionally distinct.
const artisanBody=[2,3,5,8,12,18,28,44,72,112,180,280,640,1280,2560,5120];
export function runicBodyScale(s,l,m){return s?.embodiedAscension===true&&l?.refinementLaw&&m?.order>0?artisanBody[m.order-1]??null:null;}
// These are advanced inscription principles, expressed through the same
// studied glyph grammar and physical inscriptions as every other design.
// Their increasing minimum Orders express new architectural capabilities;
// the separate routed, array, construct, relay and authority proofs still
// require actual working artifacts. They are not a second advancement pool.
const apexGrammar=[
 ['substrate-restoration','stability',5,4,0,0,3],
 ['portable-containment','capacity',6,4,0,0,0],
 ['linked-circuit-balance','balance',7,4,3,0,0],
 ['extended-conduction','duration',8,4,0,0,0],
 ['expanded-reservoir','capacity',9,4,0,0,0],
 ['routing-synchrony','efficiency',10,4,0,4,0],
 ['array-concord','balance',11,4,4,0,0],
 ['construct-continuity','duration',12,5,0,0,0],
 ['realm-reference','range',13,5,0,0,0],
 ['authority-coherence','stability',14,6,0,0,4],
 ['unified-grammar','precision',15,6,6,0,0]
];
export function runicApexGlyphs(){
 return Object.fromEntries(apexGrammar.map(([id,family,minimum,load,bonus,discount,guard])=>[id,{kind:'modifier',family,minimum,load,mu:load,study:1,bonus,discount,guard}]));
}
export function runicOrderStudy(l,order){
 const id=apexGrammar.find(g=>g[2]===order-1)?.[0];
 return id&&l.masteryGrowth&&l.glyphs[id]?id:null;
}
// The constructed grammar and material determine output, even if a
// qualified recipient rather than its creator operates the inscription.
const designFlow=[2,3,5,8,12,18,26,38,54,76,104,140,184,240,320,400];
// Glyph burden and actual topology govern mastery, including adaptations.
export function patternPracticeRequired(l,p){
 if(l.mastery<960)return l.mastery;
 const glyphs=p.glyphs.map(k=>l.glyphs[k]),roots=glyphs.filter(g=>g.kind==='root').length,modifiers=glyphs.length-roots;
 const minimum=runicDesignMinimum(glyphs,roots,modifiers,p.core);
 const load=glyphs.reduce((n,g)=>n+g.load,0)+(p.adapted===2?4:p.adapted?2:0);
 return Math.round(l.mastery*(l.masteryGrowth??1.32)**minimum*Math.max(1,load/2));
}
export function runicDesignMinimum(glyphs,roots,modifiers,core){return Math.max(...glyphs.map(g=>g.minimum),roots===4?15:roots===3?9:roots===2?2:0,modifiers?1:0,modifiers>=2?4:0,core?3:0);}
export function runicArtifactAscension(s,l,p,v){
 if(s?.embodiedAscension!==true||!l?.refinementLaw||!v?.proven||!p)return 1;
 const glyphs=p.glyphs.map(k=>l.glyphs[k]),roots=glyphs.filter(g=>g.kind==='root').length,modifiers=glyphs.filter(g=>g.kind==='modifier').length;
 const flow=designFlow[runicDesignMinimum(glyphs,roots,modifiers,p.core)]??1;
 // Advanced glyph architecture amplifies the paid discharge of the proven
 // inscription itself. Leave early and intermediate designs unchanged.
 // Neither the operator's Order nor routed charge grants a stronger design.
 return flow*(1+Math.floor(Math.max(0,flow-140)**2/1600));
}
// The inherited hand can refine a proven construction earlier and more
// deeply; calibration remains an enduring property of the artifact itself.
const perfectHand=(s,a,l)=>s.embodiedAscension===true&&l.identity?.traits['heavens-inscription-hand']?.gift==='precision'&&bornSupreme(s,a,'runic-v1','heavens-inscription-hand');
export function runicPracticeCost(s,a,l,k,cost){
 if(!l.groupedAptitude||!['study-glyph','practice-pattern'].includes(k))return cost;
 const discount=Math.max(profile(s,a,'energy-circulation')[1],k==='practice-pattern'&&perfectHand(s,a,l)?50:0);
 // Pattern rehearsal traces the formula rather than fully discharging an
 // artifact at every practice attempt. Earned Order improves the efficiency
 // of that dry work; actual construction, proof, repair and combat still
 // pay their own full native prices. Foundation and legacy work unchanged.
 const rehearsal=k==='practice-pattern'&&l.masteryGrowth?1+Math.floor((s.runic?.[a]?.order??0)/3):1;
 return Math.max(1,Math.ceil(cost*(100-discount)/(100*rehearsal)));
}
const quality=(s,a,l,m)=>Math.min(3,1+Math.floor(m.order/5)+(perfectHand(s,a,l)&&m.order>=1?1:0));
export function validateCalibration(s,l,v,m){if(!own(v,'calibration'))return true;const c=v.calibration;return !!l.refinementLaw&&v.proven&&only(c,['level','energy','wear'])&&int(c.level,1,quality(s,v.creator,l,m))&&int(c.energy,0,profile(s,v.creator,'energy-circulation')[1])&&int(c.wear,0,profile(s,v.creator,'inscription-control')[2]);}
export function validateCalibrationTarget(s,l,t){const p=t.runic,z=s.runicSites?.[p.subject],sp=z&&s.runicPatterns[z.pattern];if(!l.refinementLaw||!only(p,['law','kind','seconds','dc','subject','pact','calibrationMaterial'])||own(p,'pact')&&!covenantCalibrationTarget(s,t)||!z||!z.portable&&z.location!==t.location||sp?.law!==p.law||own(p,'calibrationMaterial')&&!validRepairMaterial(s,l,sp,p.calibrationMaterial))throw Error('invalid Runic calibration target');}
export function prepareCalibration(s,q,t,l,m){const a=q.actorId,p=t.runic,z=s.runicSites[p.subject],v=s.runicArtifacts?.[p.subject],sp=z&&s.runicPatterns[z.pattern],bad={reason:'runic-capability'},service=constructServicePermission(s,q,t);if(sp?.personal&&(sp.personal!==a||!sp.glyphs.filter(k=>l.glyphs[k].kind==='root').every(k=>v?.personalApplications?.includes(l.glyphs[k].application))))return bad;if(!l.refinementLaw||m?.law!==p.law||m.order<(perfectHand(s,a,l)?1:2)||!v?.proven||!v.integrity||v.creator!==a||v.owner!==a&&!service||s.actors[a].location!==t.location||!z.portable&&z.location!==t.location||!hostSound(s,a,z)||m.patterns[z.pattern]!==patternPracticeRequired(l,sp))return bad;const level=(v.calibration?.level??0)+1;if(level>quality(s,a,l,m))return bad;const consume=prepareRunicRepairMaterial(s,a,sp,p.calibrationMaterial);if(!consume)return {reason:'materials-or-tools'};return {p,consume,...(service?{patient:service.beneficiary}:{}),calibration:{level,energy:profile(s,a,'energy-circulation')[1],wear:profile(s,a,'inscription-control')[2]},action:{cost:4*level,seconds:p.seconds,dc:p.dc},modifier:0};}
export function applyCalibration(s,q,plan,success){const a=q.actorId,v=s.runicArtifacts[plan.p.subject],stock=s.goods.stocks[a];for(const k of plan.consume)if(--stock[k]===0)delete stock[k];if(success)v.calibration=plan.calibration;return {kind:plan.p.kind,success,order:s.runic[a].order,consumed:plan.consume,site:plan.p.subject,creator:a,...(plan.patient?{patient:plan.patient}:{}),...(success?{calibration:{...v.calibration}}:{})};}
export function calibratedMetrics(l,v,d){if(!l.refinementLaw||!v?.calibration)return d;const c=v.calibration;return {...d,mu:Math.max(1,Math.ceil(d.mu*(100-Math.min(45,c.energy+5*c.level))/100)),wear:Math.max(1,Math.ceil(d.wear*(100-Math.min(45,c.wear+5*c.level))/100))};}
// Inherited practice advantages are additional to the aptitude curve, not
// competing minimums. The native mastery ceiling remains at the caller.
export function runicPreparationLearning(l,aptitude,base,inherited=0,order=0){
 const n=Math.max(base,aptitude)+inherited;
 // Learned inscription grammar contributes even at modest natural aptitude.
 return l.mastery>=960?n*Math.max(1,Math.ceil(aptitude/2))+(l.masteryGrowth?Math.max(0,order)/8:0):n;
}
export function runicStudyThroughput(s,a,l){const m=s.runic?.[a];return l.masteryGrowth&&m?1+m.order/3:1;}
export function refinedStudyGain(s,a,l,kind,base,inherited=0){
 const glyphStudy=['study-glyph','study-codex','study-manual-glyph'].includes(kind);
 // The Living Codex understands eligible glyphs even without a complete
 // manual. Known-manual comprehension retains its distinct existing action.
 // No pattern, material proof or inscription is created by this advantage.
 const factor=l.masteryGrowth&&glyphStudy&&innateRunicGift(s,a,l,'codex')?3+(s.runic[a].architecture?.['living-codex-of-creation']?.length??0):1;
 return runicPreparationLearning(l,l.refinementLaw?profile(s,a,glyphStudy?'glyph-comprehension':'inscription-control')[0]:base,base,inherited,s.runic?.[a]?.order??0)*runicStudyThroughput(s,a,l)*factor;
}
// Trials extend learned glyph knowledge from a demonstrated ordinary artifact, not from generic XP.
export function validateRunicTrials(s){for(const t of validationTargets(s,'runicTrial')){if(!own(t,'runicTrial'))continue;const f=t.runicTrial,u=t.runicUse,z=s.runicSites?.[u?.site],sp=z&&s.runicPatterns[z.pattern],l=s.runicLaws?.[sp?.law],m=s.runic?.[t.context?.actorId],g=l?.glyphs[f?.glyph];if(!only(f,['glyph','intensity'])||!l?.refinementLaw||!g||g.kind!=='modifier'||sp.glyphs.includes(f.glyph)||!m||m.law!==sp.law||!int(f.intensity,1,4)||!int(t.context?.uses,0,1)||u.network||u.array||u.construct||u.relay||u.authority||t.martialFeat||t.martialTrial||t.soulInsight||t.arcaneExperiment)throw Error('invalid Runic applied trial');}}
export function prepareRunicTrial(s,q,t){if(!t.runicTrial)return null;const a=q.actorId,f=t.runicTrial,z=s.runicSites[t.runicUse.site],v=s.runicArtifacts?.[t.runicUse.site],m=s.runic?.[a],l=s.runicLaws?.[m?.law],g=l?.glyphs[f.glyph];if(q.intent!=='attempt'||t.context?.actorId!==a||t.context.uses!==1||!l?.refinementLaw||!v?.proven||v.creator!==a||v.owner!==a||!g||g.minimum>m.order||(m.study[f.glyph]??0)>=g.study||!z)return {reason:'runic-capability'};// An actual worn inscription can still be studied, including on a near
 // failure. Only the observable integrity of this particular instrument
 // limits the added benefit of its applied trial; desk study and the
 // operator's own acquired grammar are not damaged.
 const rate=l.masteryGrowth?refinedStudyGain(s,a,l,'study-glyph',1,inheritedStudyBonus(s,a,l,'study-glyph')):runicPreparationLearning(l,profile(s,a,'glyph-comprehension')[0],1);
 const pattern=s.runicPatterns[z.pattern];
 const condition=l.masteryGrowth?Math.min(1,v.integrity/l.materials[pattern.material].durability):1;
 return {glyph:f.glyph,gain:Math.min(g.study-(m.study[f.glyph]??0),Math.floor(condition===1?f.intensity*rate:rate+rate*(f.intensity-1)*condition))};}
export function applyRunicTrial(s,q,p,success,resolution={}){
 if(!p||s.lifecycles?.[q.actorId]?.death||!(s.actors[q.actorId]?.living?.health.hp>0))return null;
 const near=!success&&!resolution.interrupted&&Number.isSafeInteger(resolution.total)&&Number.isSafeInteger(resolution.dc)&&resolution.dc-resolution.total>=1&&resolution.dc-resolution.total<=5;
 if(!success&&!near)return null;
 const m=s.runic[q.actorId],l=s.runicLaws[m.law],t=s.targets[q.targetId];if(t.context.uses!==0||t.progress!==(success?1:0))return null;
 const gain=Math.min(success?p.gain:Math.max(1,Math.floor(p.gain/3)),l.glyphs[p.glyph].study-(m.study[p.glyph]??0)-(success?0:1));
 if(gain<=0)return null;m.study[p.glyph]=(m.study[p.glyph]??0)+gain;
 return {glyph:p.glyph,gain,study:m.study[p.glyph],...(!success?{learnedFromFailure:true}:{})};
}
