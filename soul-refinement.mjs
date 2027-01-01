import {validationTargets} from './validation-targets.mjs';
import {architectureCondition} from './native-trauma.mjs';
import {realmIdentityAt} from './world-scope.mjs';
import {fundedInterception,applyIntrinsicDurability,wardFlowEfficiency,wardFundedCapacity,wardEnergyCost} from './native-durability.mjs';
// SC-01 optional endurance law. Soul units, coherence and identity remain different resources.
import {recordResonanceAbsorption} from './soul-expressions.mjs';
import {aptitudeGrade,soulHeritageCapacity,supremeSoulCoherence} from './soul-identity.mjs';
import {lesserCapacity} from './soul-architecture.mjs';
const own=(o,k)=>!!o&&Object.hasOwn(o,k),rec=o=>o!==null&&typeof o==='object'&&!Array.isArray(o),only=(o,ks)=>rec(o)&&Object.keys(o).every(k=>ks.includes(k)),int=(n,a,b)=>Number.isSafeInteger(n)&&n>=a&&n<=b;
const MAX=Number.MAX_SAFE_INTEGER,rank=m=>m.proofs.length;
const profiles=Object.freeze({F:[100,100,0],E:[110,105,2],D:[125,110,4],C:[145,120,6],B:[170,135,9],A:[200,150,12],S:[250,175,16],SS:[300,200,20]});
const profile=g=>profiles[g]??profiles.F;
const tiers=r=>r<3?1:r<6?2:r<9?3:r<12?4:r<15?6:r<18?8:12;
const coherenceTier=r=>r<3?1:r<6?2:r<9?3:r<12?4:r<15?5:r<18?6:8;
// SC-01 transformations strengthen embodied identity and soul-unit
// circulation on distinct curves. Coherence, integrity and consciousness
// remain their existing native state, not additional health pools.
// Awakened identity already changes the living body. Subsequent early
// transformations gain real capacity without granting manifestation early.
const soulBody=[2,4,8,16,32,64,96,160,512,896,1408,2048,2816,3712,4736,5888,7168,8576];
const soulFlow=[1,2,3,4,5,6,7,8,12,16,20,26,32,40,48,60,72,84];
export function soulBodyScale(s,l,m){return s?.embodiedAscension===true&&l?.refinementLaw&&(m?.proofs?.length??0)>=1?soulBody[m.proofs.length-1]??null:null;}
export function soulAscension(s,l,m){return soulBodyScale(s,l,m)!==null?soulFlow[m.proofs.length-1]??1:1;}
// Coherence and identity measure the condition of a formed soul, not raw
// bodily HP. Only delivered combat harm passes through this native scale.
// Training hazards and historical laws retain their authored unit costs.
export function soulContactPressure(s,l,m,hpLoss){
 const scale=soulBodyScale(s,l,m);
 if(scale===null)return hpLoss;
 // A realm-bound identity distributes spiritual pressure through its
 // attained existential structure, instead of concentrating the entire
 // bodily impact on a small coherence budget. Earlier souls retain their
 // original conversion; a damaged or exhausted identity can still fall.
 const divisor=rank(m)>=16&&m.apex?.world?Math.floor(scale/2):Math.floor(Math.sqrt(scale));
 return Math.ceil(hpLoss/Math.max(1,divisor));
}
export function withSoulRefinement(l){if(!l.apex||own(l,'refinementLaw'))throw Error('SC-01 refinement requires a fresh complete law');return {...structuredClone(l),refinementLaw:{version:1}};}
export function validateSoulRefinementLaw(l){if(own(l,'refinementLaw')&&(!l.apex||!only(l.refinementLaw,['version'])||l.refinementLaw.version!==1))throw Error('invalid soul refinement law');}
export const refinedSoulReserve=(l,m,n,g)=>l.refinementLaw?Math.floor(n*tiers(rank(m))*profile(g)[0]/100):n;
export const refinedCoherence=(l,m,n,g)=>l.refinementLaw&&rank(m)>=3?Math.floor(n*coherenceTier(rank(m))*profile(g)[1]/100):n;
export const maxCoherence=(s,a,l,m)=>supremeSoulCoherence(s,a,l,m,refinedCoherence(l,m,100+(rank(m)>=3?l.fortification:0)+soulHeritageCapacity(s,a,l,'coherence')+lesserCapacity(l,m,'coherence'),aptitudeGrade(s,a,l,{kind:'stabilize'})??grade(s,a)));
// Combat condition follows the same native capacity used by stabilization
// and breakthrough difficulty. More coherence still absorbs more actual
// pressure; it no longer hides depletion above a fixed 100-point floor.
export function soulCombatCondition(s,a){
 const m=s.souls?.[a],l=s.soulLaws?.[m?.law];
 if(!m||!l||!m.coherence||!m.integrity||!m.consciousness)return 0;
 const coherence=l.refinementRequirements?Math.max(1,Math.floor(100*m.coherence/maxCoherence(s,a,l,m))):m.coherence;
 return Math.min(100,coherence,m.integrity,m.consciousness);
}
// Sustaining an opposed connection is a question of current circulation.
// In hundredths of a flow unit, before any rounding. This quotes capacity,
// never a free attack, an expenditure or a share of the other's reserves.
export function availableSoulFlow(s,a){
 const m=s.souls?.[a],l=s.soulLaws?.[m?.law];
 if(!m?.proofs.length||!l?.refinementLaw||!s.actors[a]?.living?.health.hp||s.reincarnations?.[a])return 0;
 return Math.min(m.su,soulAscension(s,l,m))*soulCombatCondition(s,a);
}
export const recoveryScale=(l,m)=>l.refinementLaw?tiers(rank(m)):1;
// Advanced recovery is substantial but cannot refill an entire reserve in one ordinary action.
export const refinedRecoveryLimit=(l,m,cap)=>l.refinementLaw&&rank(m)>=6?Math.max(1,Math.floor(cap/6)):cap;
// Perception is ordinary expenditure; manifestations and origin/apex abilities retain native prices.
export function refinedAccessCost(l,r,cost,g){return l.refinementLaw&&!r.form?Math.max(1,Math.ceil(cost*(100-profile(g)[2])/100)):cost;}
export const wardKinds=['raise-soul-ward','lower-soul-ward'];
const wardCost=m=>4+2*rank(m);
export function validateSoulWardTarget(l,p){if(!l.refinementLaw||!only(p,['law','kind','seconds','cost','dc','su'])||!wardKinds.includes(p.kind)||p.su!==(p.kind==='raise-soul-ward'?10:0))throw Error('invalid soul ward target');}
export function validateSoulWard(l,m,time){if(!own(m,'ward'))return;if(!l.refinementLaw||rank(m)<3||!only(m.ward,['until'])||!int(m.ward.until,1,MAX)||m.ward.until-time>300)throw Error('invalid soul ward state');}
const wardActive=(m,time)=>!!m.ward&&m.ward.until>=time;
export function prepareSoulWard(l,m,p,time,s){if(!l.refinementLaw||rank(m)<3||!m.coherence||!m.integrity||!m.consciousness)return {reason:'soul-capability'};if(p.kind==='lower-soul-ward')return wardActive(m,time)?{su:0}:{reason:'soul-capability'};if(wardActive(m,time)||time>MAX-p.seconds-300)return {reason:'soul-capability'};const cost=wardCost(m)*Math.floor(Math.sqrt(soulAscension(s,l,m)));return m.su>=cost?{su:cost}:{reason:'soul-units'};}
export function applySoulWard(m,p,time,success){if(!success)return null;delete m.resonanceWard;if(p.kind==='raise-soul-ward'){m.ward={until:time+300};return {until:m.ward.until};}delete m.ward;return {lowered:true};}
const grade=(s,a)=>s.actors[a]?.living?.development?.potential?.find(g=>g.disciplines.includes('soul'))?.profile;
const adaptation=(s,a)=>s.actors[a]?.living?.development?.potential?.find(g=>g.disciplines.includes('soul-spiritual-adaptation'))?.profile??grade(s,a);
export function wardStrength(m,g){return Math.min(70,20+2*rank(m)+profile(g)[2]);}
// The tactical planner and actual contact use the same native channel law.
export function soulWardChannel(s,a,kind){
 const m=s.souls?.[a],l=s.soulLaws?.[m?.law],loc=s.actors[a]?.location,realm=loc?realmIdentityAt(s,loc):undefined;
 return !!(l?.refinementLaw&&rank(m)>=3&&m.coherence>0&&m.integrity>0&&m.consciousness>0&&(kind==='spiritual'||kind==='kinetic'&&s.embodiedAscension===true&&rank(m)>=16&&!!realm&&(realm===m.apex?.world||rank(m)>=18&&realm===m.apex?.astral?.origin)));
}
export function applySpiritualWard(s,a,t,plan,success,g,contactStructure){const m=s.souls?.[a],l=s.soulLaws?.[m?.law],e=success?plan?.onSuccess:plan?.onFailure;if(!l?.refinementLaw||t.soul||!m.coherence||!m.integrity||!m.consciousness||!wardActive(m,s.time)||s.lifecycles?.[a]?.death||!(s.actors[a]?.living?.health.hp>0)||!e?.damage)return {plan};
 // Realm-bound identity can hold its own embodied vessel together against
 // local kinetic contact. This is a paid, less efficient extension of the
 // existing ward, not spiritual immunity or a second health pool.
 const anchored=t.combatImpact===true&&e.damageKind==='kinetic'&&soulWardChannel(s,a,'kinetic');
 if(e.damageKind!=='spiritual'&&!anchored)return {plan};
 const residual=s.embodiedAscension===true&&t.combatImpact===true?applyIntrinsicDurability(s,a,t,plan,success,contactStructure?.(),false).plan[success?'onSuccess':'onFailure'].damage:e.damage;
 // An intact reserve cannot substitute for damaged spiritual control.
 // Only the portion actually intercepted is charged; recovery of coherence
 // or native identity restores capability without refilling the reserve.
 const flow=wardFlowEfficiency(soulAscension(s,l,m));
 const efficiency=anchored?Math.max(1,Math.floor(flow/4)):t.combatImpact===true?flow:1;
 const funded=wardFundedCapacity(m.su-(t.committedContactSU??0),efficiency);
 const control=s.embodiedAscension===true&&t.combatImpact===true?Number(BigInt(funded)*BigInt(soulCombatCondition(s,a))/100n):funded;
 const controllable=l.perception>=7200&&l.refinementRequirements&&s.embodiedAscension===true&&t.combatImpact===true?Number(BigInt(control)*BigInt(architectureCondition(s,a,'soul'))/100n):control;
 const percent=wardStrength(m,g??adaptation(s,a)),absorbed=anchored?Math.min(controllable,Math.floor(residual*(20+20*m.open.filter(k=>k.startsWith('veil-')).length)/100)):Math.min(residual,fundedInterception(e.damage,percent,controllable,t.combatImpact===true&&rank(m)>=9));if(absorbed<=0)return {plan};const spent=wardEnergyCost(absorbed,efficiency);m.su-=spent;const resonance=anchored?null:recordResonanceAbsorption(s,a,m,l,absorbed);return {plan:{...plan,[success?'onSuccess':'onFailure']:{...e,damage:e.damage-absorbed,...(absorbed===e.damage?{injury:undefined,fatal:false}:{})}},report:{absorbed,suSpent:spent,remaining:m.su,...(anchored?{channel:'kinetic'}:{}),...(resonance?{resonanceStored:resonance}:{})}};}
export function soulRefinementView(l,m,time,g,adaptationGrade=g){return l.refinementLaw?{enduranceRefinement:{reserveRankFactor:tiers(rank(m)),coherenceRankFactor:coherenceTier(rank(m)),...(m.assessed?{reservePotentialPercent:profile(g)[0],coherencePotentialPercent:profile(adaptationGrade)[1],wardPercent:wardStrength(m,adaptationGrade)}:{}),...(m.ward?{wardUntil:m.ward.until,wardActive:wardActive(m,time)}:{})}}:{};}

// Applied insight advances existing study benchmarks, never identity integrity or a transformation.
// Cumulative refinement is the existing native competency, never a second XP pool.
export function soulRefinementRequired(l,stage){const v=l.refinementRequirements;return v?v[Math.max(0,Math.min(v.length-1,stage-8))]:l.refinement;}
// Each study is one cumulative competency. A later transformation
// requires only the difference from what the practitioner already knows.
export function soulStudyStart(l,subject){
 if(subject==='perception')return 1;
 if(subject==='resonance')return l.foundationStudy?2:3;
 if(subject==='refinement')return l.foundationStudy?4:7;
}
export function soulStudyAt(l,subject,stage){
 const start=soulStudyStart(l,subject);
 if(stage<=start)return 0;
 const partial=l.foundationStudy?.[subject]?.[stage-start-1];
 return partial??(subject==='refinement'?soulRefinementRequired(l,stage):l[subject]);
}
export function soulStudyForStage(l,stage){
 if(stage===2)return 'perception';
 if(stage>soulStudyStart(l,'resonance')&&stage<=4)return 'resonance';
 if(stage>soulStudyStart(l,'refinement'))return 'refinement';
 return null;
}
export function soulStudyRequired(l,m,study){
 // Show the first reachable benchmark even before the study unlocks.
 return soulStudyAt(l,study,Math.max(m.proofs.length,soulStudyStart(l,study))+1);
}
const insightSubjects=['resonance','refinement'];
export function validateSoulInsights(s){for(const t of validationTargets(s,'soulInsight')){if(!own(t,'soulInsight'))continue;const f=t.soulInsight,c=t.context,r=t.soulAccess,m=s.souls?.[c?.actorId],l=s.soulLaws?.[m?.law];if(!only(f,['study','intensity'])||!insightSubjects.includes(f.study)||!int(f.intensity,1,10)||!l?.refinementLaw||!r||r.law!==m.law||r.minimum<soulStudyStart(l,f.study)||!int(c.uses,0,1)||t.physical?.onFailure?.damageKind!=='spiritual'||!int(t.physical.onFailure.damage,1,1000)||t.martialFeat||t.martialTrial||t.soul)throw Error('invalid Soul insight trial');}}
export function prepareSoulInsight(s,q,t,learning){const f=t.soulInsight;if(!f)return null;const m=s.souls?.[q.actorId],l=s.soulLaws?.[m?.law];if(q.intent!=='attempt'||t.context?.actorId!==q.actorId||t.context.uses!==1||!l?.refinementLaw||t.soulAccess?.law!==m.law||rank(m)<soulStudyStart(l,f.study)||m[f.study]>=soulStudyRequired(l,m,f.study)||!m.integrity||!m.consciousness||!m.coherence)return {reason:'soul-capability'};return {study:f.study,gain:Math.min(soulStudyRequired(l,m,f.study)-m[f.study],Math.floor(f.intensity*learning))};}
export function applySoulInsight(s,q,p,success){if(!p||!success||!(s.actors[q.actorId].living.health.hp>0)||s.lifecycles?.[q.actorId]?.death)return null;const m=s.souls[q.actorId],l=s.soulLaws[m.law],t=s.targets[q.targetId];if(!m.integrity||!m.consciousness||!m.coherence||t.context.uses!==0||t.progress!==1)return null;const gain=Math.min(p.gain,soulStudyRequired(l,m,p.study)-m[p.study]);if(gain<=0)return null;m[p.study]+=gain;return {study:p.study,gain,value:m[p.study],benchmark:soulStudyRequired(l,m,p.study)};}
