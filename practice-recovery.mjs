// Stamina, charge and native strain still belong to their own systems.
// Store the outstanding work on one practitioner. Changing teachers,
// exercises or disciplines does not make another fresh body or mind.
import {divineSeed} from './people-origins.mjs';
import {naturalAffinity} from './species.mjs';
import {isNativePreparation,nativePreparationSeconds} from './native-development.mjs';
import {consumePursuit,pursuitBonus} from './pursuit-learning.mjs';

// The load is measured in seconds of ordinary time away from hard study.
// A full-effort minute takes eight minutes away, or four of deliberate rest.
// The last band still allows learning. There is never a date of eligibility.
const cap=8*7200;
const bands=[[8*2700,100],[8*4500,80],[8*6300,55],[Infinity,30]];
const rate=load=>bands.find(([end])=>load<end)[1];
export function practiceLoad(actor,at){
 const d=actor?.practiceLoad;
 return d?Math.max(0,d.load-Math.max(0,at-d.at)):0;
}
// Reconsider a voluntary goal as soon as the actor would score it
// differently. No polling, and no mandatory rest or training decision.
export function nextPracticeRecovery(actor,at){
 const load=practiceLoad(actor,at);
 for(let i=bands.length-2;i>=0;i--){
  const threshold=bands[i][0];
  if(load>=threshold)return at+load-threshold+1;
 }
 return Infinity;
}
export function practiceCondition(actor,at){
 const load=practiceLoad(actor,at);
 if(load)return {retentionPercent:rate(load),state:load<8*2700?'fresh':load<8*4500?'tiring':load<8*6300?'tired':'spent'};
}
export function validatePracticeLoad(s){
 for(const a of Object.values(s.actors)){
  if(!Object.hasOwn(a,'practiceLoad'))continue;
  const d=a.practiceLoad;
  if(!a.living||!d||Object.keys(d).length!==2||!Number.isSafeInteger(d.load)||d.load<1||d.load>cap||
     !Number.isSafeInteger(d.at)||d.at<0||d.at>s.time)throw Error('invalid practice load');
 }
}

// Price one or many identical eligible units in at most one pass per
// fatigue band. Only the native planner can supply a gain or a ceiling.
// The last paid unit can finish the native remainder. The local proof
// boundary can be crossed with carry, but no subsequent unit can start.
function earned(load,step,unit,remaining,proof,bonus,count){
 let gain=0,sessions=0;
 const limit=proof>0?Math.min(remaining,proof):remaining;
 for(const [end,percent] of bands){
  if(load>=end)continue;
  const per=Math.max(1,Math.floor(unit*percent/100));
  if(!sessions&&bonus){
   gain=Math.min(remaining,per+bonus);sessions++;load+=step;
   if(gain>=limit||sessions===count)break;
   if(load>=end)continue;
  }
  // Near a cap the owner quotes the entire final remainder as a unit.
  if(remaining-gain<=unit){gain=remaining;sessions++;break;}
  const n=Math.min(count-sessions,Math.ceil((end-load)/step),
    Math.ceil((limit-gain)/per),Math.ceil((remaining-gain-unit)/per));
  gain+=per*n;sessions+=n;load+=n*step;
  if(gain>=limit||sessions===count)break;
  if(remaining-gain<=unit){gain=remaining;sessions++;break;}
 }
 return {gain,sessions,...(gain>=limit?{stop:proof>0?'proof-ready':'benchmark-ready'}:{})};
}
export function studyQuote(s,q,plan,at=s.time){
 if(!s.embodiedAscension||!q.intent.startsWith('cultivate-'))return;
 const key=q.intent.slice(10),t=plan.t,p=t?.[key],native=plan[key];
 if(key==='godhood'||!native||!p||!isNativePreparation(key,p.kind))return;
 const field=['transmutation','covenant'].includes(key)?'studyGain':'gain',unit=native[field];
 if(!Number.isSafeInteger(unit)||unit<1)return;
 const law=s[key+'Laws'][p.law];
 // Use the native work that was actually attempted. A slow instructional
 // sequence does not cost the same as a continuous full-intensity effort.
 const effort=nativePreparationSeconds(key,law,{...p,seconds:0});
 if(!effort)return;
 const load=practiceLoad(s.actors[q.actorId],at);
 // A natural affinity spreads fatigue over more work, without
 // discounting a single native cost, changing talent or skipping proof.
 const affinity=naturalAffinity(s.actors[q.actorId].living,key,s)||key==='mysticism'&&divineSeed(s,q.actorId);
 const step=(affinity?7:8)*effort*(native.intensiveCultivation?2:1);
 const room=native.sustainedRemaining??native.preparationRemaining;
 // Finite support and one-off insight have already reserved exact gains.
 const remaining=room??unit;
 const bonus=unit<remaining?pursuitBonus(s,q.actorId,key,t,unit,remaining):0;
 const proof=native.proofRemaining;
 const price=count=>{
  const result=earned(load,step,unit,remaining,proof,bonus,count);
  const extra=native.trainingResistance?.extraConditioning;
  const weighted=extra?Math.max(0,result.gain-earned(load,step,unit-extra,remaining,proof,bonus,result.sessions).gain):0;
  return {...result,key,field,bonus,weighted,load:Math.min(cap,load+step*result.sessions),start:rate(load)};
 };
 return price;
}
export function singleStudy(s,q,plan,at){
 const quote=studyQuote(s,q,plan,at);
 if(!quote)return plan;
 const practice=quote(1),{key,field,gain,weighted}=practice;
 const n=plan[key],r=n.trainingResistance;
 return {...plan,practice,[key]:{...n,[field]:gain,...(r?{trainingResistance:{...r,extraConditioning:weighted}}:{})}};
}
export function finishStudy(s,n,q,plan,result,start,end){
 const a=n.actors[q.actorId],d=plan.practice;
 if(d){
  a.practiceLoad={at:end,load:d.load};
  const after=practiceCondition(a,end);
  if(d.start<100||after.retentionPercent<100)result.practiceRecovery={before:d.start,after:after.retentionPercent};
  if(result.success&&d.bonus)consumePursuit(n,q.actorId,d.key,plan.t,d.bonus,result,q.requestId);
 }else if(q.intent==='rest'&&result.success&&a.practiceLoad){
  const before=practiceLoad(s.actors[q.actorId],start);
  const load=Math.max(0,before-2*(end-start));
  if(load)a.practiceLoad={at:end,load};
  else delete a.practiceLoad;
  if(rate(before)!==rate(load))result.practiceRecovery={before:rate(before),after:rate(load)};
 }
}
