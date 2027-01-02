import {demonstrated} from './development-challenge.mjs';
// Upper bound for a single persisted study requirement. Even a basis-point
// calculation on the largest allowed value stays within safe integer range.
export const nativeStudyLimit=500_000_000_000;

// World authoring only. Compound the extra work at each milestone in
// the inclusive interval, then keep its full weight while the native
// base keeps growing. The saved law owns the resulting integer costs.
export function compoundedStudy(milestone,first,last,factor){
 return factor**Math.max(0,Math.min(milestone,last)-first+1);
}

// A new capability can raise the cost of every subsequent step. Apply its
// multiplier once, then resume the path's own gentler growth until the next
// transition. Persist only integer requirements, never ages or deadlines.
export function studySteps(subjects,base,surges){
 let scale=1;
 return Object.fromEntries(subjects.map((subject,i)=>{
  if(Object.hasOwn(surges,subject))scale*=surges[subject];
  const required=Math.round(base(i)*scale);
  if(!Number.isSafeInteger(required)||required<1||required>nativeStudyLimit)throw Error('invalid native study step');
  return [subject,required];
 }));
}

// Candidate native practice law. Numerical calibration is provisional, not canon.
// Only explicitly configured native targets activate this law; legacy practice is unchanged.
const grades=Object.freeze({F:1,E:1,D:2,C:2,B:3,A:3,S:4,SS:5});
const label=x=>typeof x==='string'&&x.trim().length>0;
const uint=x=>Number.isSafeInteger(x)&&x>=0;
export function validateNativeTarget(t){
 const p=t.nativePractice;
 if(!p||p.law!=='guided-practice-v1'||!label(p.discipline)||!label(p.capability)||!uint(p.minimumCP)||!uint(p.baseCP)||p.baseCP===0||p.baseCP>100|| (p.requiredConstitution!==undefined&&!label(p.requiredConstitution)))throw Error('invalid native practice');
 if(p.requiredCapability!==undefined&&!label(p.requiredCapability))throw Error('invalid practice prerequisite');
 if(p.rewardLimit!==undefined&&(!uint(p.rewardLimit)||p.rewardLimit===0))throw Error('invalid practice reward limit');
}
export function validateCompetence(l){
 if(!Array.isArray(l.competence))throw Error('invalid competence');
 const seen=new Set();for(const c of l.competence){if(!c||!label(c.discipline)||!label(c.capability)||!uint(c.cp))throw Error('invalid competence');const k=JSON.stringify([c.discipline,c.capability]);if(seen.has(k))throw Error('duplicate competence');seen.add(k);}
}
const rewardKey=r=>JSON.stringify([r.targetId,r.law,r.discipline,r.capability]);
export function validatePracticeRewards(l){
 if(!Array.isArray(l.practiceRewards))throw Error('invalid practice rewards');
 const seen=new Set();for(const r of l.practiceRewards){if(!r||!label(r.targetId)||r.law!=='guided-practice-v1'||!label(r.discipline)||!label(r.capability)||!uint(r.count)||r.count===0)throw Error('invalid practice reward');const k=rewardKey(r);if(seen.has(k))throw Error('duplicate practice reward');seen.add(k);}
}
export function prepareNative(a,t,targetId){
 const p=t.nativePractice;if(!p)return null;
 const l=a.living;if(!l||l.health.hp===0)return {reason:'incapacitated'};
 const d=l.development;
 const current=l.competence?.find(c=>c.discipline===p.discipline&&c.capability===p.capability)?.cp??0;
 if(current<p.minimumCP||p.requiredCapability&&!demonstrated(l,p,p.requiredCapability))return {reason:'capability'};
 const reward=p.rewardLimit===undefined?null:{targetId,law:p.law,discipline:p.discipline,capability:p.capability};
 const count=reward?(l.practiceRewards?.find(r=>rewardKey(r)===rewardKey(reward))?.count??0):0;
 if(reward&&count>=p.rewardLimit)return {reason:'practice-exhausted'};
 if(p.requiredConstitution&&!d?.constitutions.some(c=>c.id===p.requiredConstitution&&c.nativeLaw===p.law&&c.expression==='expressed'))return {reason:'capability'};
 const profile=d?.potential.find(g=>g.disciplines.includes(p.discipline))?.profile;
 const gain=p.baseCP*(Object.hasOwn(grades,profile)?grades[profile]:1);
 if(current>Number.MAX_SAFE_INTEGER-gain)return {reason:'overflow'};
 return {discipline:p.discipline,capability:p.capability,gain,reward};
}
export function applyNative(a,plan){
 const cs=a.living.competence??=[];
 let c=cs.find(c=>c.discipline===plan.discipline&&c.capability===plan.capability);
 if(!c){c={discipline:plan.discipline,capability:plan.capability,cp:0};cs.push(c);}
 c.cp+=plan.gain;
 if(plan.reward){const rs=a.living.practiceRewards??=[];let r=rs.find(r=>rewardKey(r)===rewardKey(plan.reward));if(!r){r={...plan.reward,count:0};rs.push(r);}r.count++;}
 return {kind:'practice',discipline:plan.discipline,capability:plan.capability,cpDelta:plan.gain};
}

// The native owners retain their own effort cadence. Use the exact same
// duration in eligibility, lesson offers and the action that spends time.
// Ordinary replenishment also performs its declared effort; a large
// reserve refill cannot be compressed into a one-second target. Native
// aptitude, anatomy, gifts and recovery gains remain distinct.
// Earlier law snapshots keep their original authored duration.
export function nativePreparationSeconds(system,l,p){
 let minimum=0;
 switch(system){
  case 'martial':
   if(l.mc01?.refinementDepthPercent){
    if(['condition','refine-pathway','study-technique'].includes(p.kind))minimum=10*(p.effort??1);
    else if(p.kind==='circulate')minimum=2*(p.effort??1);
   }
   break;
  case 'soul':
   if(l.perception>=7200&&l.refinementRequirements){
    if(p.kind.startsWith('study-'))minimum=30*(p.effort??1);
    else if(p.kind==='parallel-contemplation')minimum=30*l.traits[p.subject].gift.amount;
    else if(['meditate','stabilize','gather-essence'].includes(p.kind))minimum=2*(p.effort??1);
   }
   break;
  case 'arcane':
   if(l.masteryGrowth){
    if(['study-principle','practice-spell'].includes(p.kind))minimum=20*(p.effort??1);
    else if(['circulate','stabilize'].includes(p.kind))minimum=2*(p.effort??1);
   }
   break;
  case 'runic':
   if(l.masteryGrowth&&['study-glyph','practice-pattern'].includes(p.kind))minimum=30*(p.effort??1);
   break;
  case 'dimensional':
   if(l.studyRequirements?.orientation>=43200){
    if(p.kind==='study')minimum=30*(p.effort??1);
    else if(['recover','stabilize'].includes(p.kind))minimum=2*(p.effort??1);
   }
   break;
  case 'transmutation':
   if(l.studyRequirements?.vital>=57600){
    if(p.kind==='study')minimum=30*(p.effort??1);
    else if(['nourish','generate-charge','convert-vital','regulate'].includes(p.kind))minimum=2*(p.amount??1);
   }
   break;
  case 'covenant':
   if(l.studyRequirements?.communication>=28800){
    if(p.kind==='study')minimum=30*(p.effort??1);
    else if(['resonate','regulate'].includes(p.kind))minimum=2*(p.amount??1);
   }
   break;
  case 'mysticism':
   if(l.liturgyRequirements?.[0]>=3600){
    if(p.kind==='study-liturgy')minimum=30*(p.amount??1);
    else if(p.kind==='prepare-rite')minimum=2*(p.amount??1);
   }
   break;
  case 'godhood':
   if(l.alignmentRequirements?.[0]>=4800&&p.kind==='refine-firmament')minimum=30*(p.amount??1);
   break;
 }
 return Math.max(p.seconds,minimum);
}

// The nine native planners own actual preparation. Present the prepared
// gain (including talent, instruction and paid aids) without predicting
// success or treating progress as a transferable experience currency.
const preparation={
  martial:['condition','refine-pathway','study-technique'],
  soul:['study-perception','study-resonance','study-refinement'],
  arcane:['study-principle','practice-spell'],
  runic:['study-glyph','practice-pattern'],
  dimensional:['study'],transmutation:['study'],covenant:['study'],
  mysticism:['study-liturgy'],godhood:['refine-firmament']
 };
export const isNativePreparation=(system,kind)=>Object.hasOwn(preparation,system)&&preparation[system].includes(kind);
export function nativePreparationYield(system,kind,plan){
 if(!isNativePreparation(system,kind)||!plan||plan.reason)return null;
 const gain=plan[['transmutation','covenant'].includes(system)?'studyGain':'gain'];
 if(!Number.isSafeInteger(gain)||gain<=0)return null;
 const remaining=plan.sustainedRemaining??plan.preparationRemaining;
 return {gain,...(Number.isSafeInteger(remaining)&&remaining>=gain?{remaining}:{}),...(plan.trainingEnvironment?{environment:{...plan.trainingEnvironment}}:{})};
}

// A brief encounter may have room for part of a familiar exercise. Take
// only *whole* units at the slower of the quoted and native rates. Leave
// fixed costs alone, including full opening expenditure. Native preparation
// must price the surviving effort, eligibility and actual benefit again.
// Never trim a proof, initiation, pact, rite of passage or transformation.
export function fitNativePractice(system,terms,quotedSeconds,available){
 if(!isNativePreparation(system,terms.kind)||!uint(quotedSeconds)||quotedSeconds<terms.seconds||
    !uint(available)||available>=quotedSeconds)return;
 const unit=system==='mysticism'||system==='godhood'?'amount':'effort',full=terms[unit];
 if(!uint(full)||full<2||!Number.isSafeInteger(quotedSeconds*full))return;
 const count=Math.floor(available*full/quotedSeconds);
 if(count<1)return;
 return {...terms,[unit]:count,seconds:Math.ceil(quotedSeconds*count/full)};
}
