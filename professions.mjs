import {mentorInterest,seeksLesson,lessonRequest,lessonReply} from './npc-learning.mjs';
import {handleableBeast} from './beast-speech.mjs';
import {isPersonified,unpersonified} from './species.mjs';
import {careerEligible,recordPaidShift} from './career-mobility.mjs';
import {workshopReady} from './standing-production.mjs';
import {closedBusiness} from './business-resolution.mjs';
import {supportAvailable} from './subsistence-work.mjs';
import {mentorshipHistory,socialHistory,demonstrationHistory,professionalHistory} from './campaign-history.mjs';
import {targetsAt,targetValues} from './validation-targets.mjs';
import {nativePreparationSeconds} from './native-development.mjs';
import {spiritProofLesson} from './spirit-evolution.mjs';
import {meridianPracticeCap,mcRealm} from './martial-mc01.mjs';
import {soulStudyRequired,soulStudyStart} from './soul-refinement.mjs';
import {spellPracticeRequired} from './arcane.mjs';
import {patternPracticeRequired} from './runic-refinement.mjs';
import {validateFunding} from './economic-funding.mjs';
import {standardDefinition,standardWork,standardCreation,standardFormula} from './professional-fields.mjs';
import {huntEquipmentDesign,fieldAlchemyDesign,relyingOnMaterialKnowledge} from './hunt-crafting.mjs';
import {isDeepStrictEqual} from 'node:util';
import {prepareSponsoredTraining} from './academy-sponsorship.mjs';
import {validateAssessmentTarget,prepareAssessment,applyAssessment} from './academy-assessments.mjs';
import {contextualConversations} from './dialogue.mjs';
import {recordBeastTraining} from './npc-agency.mjs';
import {provisionSpecies,prepareBeastProvision} from './wildlife-instincts.mjs';
import {regionAt,annihilatedLocation} from './world-scope.mjs';
import {prepareOwnedMaterial,validPracticeGoods,preparePracticeBatch,applyPracticeBatch} from './goods.mjs';
import {professionalImpression} from './audience-reputation.mjs';
import {artisanAwards} from './artisan-distinction.mjs';
import {validLegacyHallTraining,legacyHallAccess} from './patronage.mjs';
// Trusted profession definitions and finite employer funds. No universal trade rank.
const rec=x=>x!==null&&typeof x==='object'&&!Array.isArray(x);
const id=x=>typeof x==='string'&&/^[a-zA-Z0-9_-]{1,80}$/.test(x)&&!['__proto__','constructor','prototype'].includes(x);
const uint=x=>Number.isSafeInteger(x)&&x>=0;
const list=x=>Array.isArray(x)&&x.every(id)&&new Set(x).size===x.length;
const own=(o,k)=>!!o&&Object.hasOwn(o,k);
const kinds=['work','qualify','apprentice'];
const empty=()=>({cp:0,skills:[],qualifications:[],reputation:0});
const only=(o,keys)=>rec(o)&&Object.keys(o).every(k=>keys.includes(k));
const masteryValue=(c,k)=>c.skills.includes(k)?c.mastery?.[k]??10:0;
// Named degrees describe actual earned competence, not another rank ledger.
export const skillDegrees=Object.freeze([['Beginner',10],['Apprentice',20],['Competent',30],['Proficient',40],['Advanced',50],['Expert',65],['Master',80],['Grandmaster',90],['Pinnacle',100]].map(([name,minimum])=>Object.freeze({name,minimum})));
export function skillDegree(value){
 const index=skillDegrees.findLastIndex(x=>value>=x.minimum);
 return index<0?null:{name:skillDegrees[index].name,degree:index+1,mastery:value,next:skillDegrees[index+1]?.name??null};
}
// Unapplied skill experience is earned learning, not competence. It can
// fund demonstrated mastery but cannot award capability on its own.
// Retain the existing bounded application record only for novelty bonuses.
const applicationLimit=value=>value>=100?0:value>=90?3:value>=65?2:value>=10?1:0;
const steepMastery=s=>s?.economy?.masteryCurve===2;
// Success at a difficult task earns learning but does not establish an
// entire craft in a handful of demonstrations. Greater mastery prices
// increasingly fine judgement, consistency and breadth of application.
export function professionalMasteryCost(value,steep=false){
 if(!steep)return value>=90?180:value>=80?90:value>=65?30:value>=50?20:10;
 const degree=Math.max(0,Math.min(7,skillDegrees.findLastIndex(d=>value>=d.minimum)));
 return 40*3**degree*[4,4,4,4,5,8,12,24][degree];
}
const experienceCost=professionalMasteryCost;
const nextMastery=value=>skillDegrees.find(d=>d.minimum>value)?.minimum??100;
const experienceCapacity=(value,steep=false)=>experienceCost(value,steep)*(nextMastery(value)-value);
const validApplication=x=>typeof x==='string'&&x.length<=250&&/^(work|qualify|apprentice|craft|appraise|repair|certify|research):[a-zA-Z0-9_:-]+$/.test(x);
function validApplications(s,c,skill,methods){
 const value=masteryValue(c,skill);
 return c.skills.includes(skill)&&Array.isArray(methods)&&methods.length>0&&methods.length<=applicationLimit(value)&&
  new Set(methods).size===methods.length&&methods.every(m=>validApplication(m)&&
   (value>=65||/^craft:[0-9a-f]{64}$/.test(m)||m.startsWith('work:')&&s.world?.facts[m.slice(5)]?.kind==='fact'));
}
function skillProgress(c,k,steep=false){
 const d=skillDegree(masteryValue(c,k));
 return {...d,...(d.next?{experience:{available:c.masteryExperience?.[k]??0,capacity:experienceCapacity(d.mastery,steep),...(steep?{nextPointCost:experienceCost(d.mastery,true)}:{})},demonstratedApplications:c.masteryApplications?.[k]?.length??0}:{})};
}
function professionalApplication(p){
 // A new target name, employer, duration or DC is not a new method.
 return p.kind+':'+(p.development?.method??p.mentor?.actor??p.specialisation??'ordinary');
}
// The first demanding use of a known method can matter from a learner's
// first degree. Previous work survives a promotion, a new employer and
// even a demonstration made before this rule existed.
function freshWork(s,actorId,p,skill){
 if(p.kind!=='work'||!p.development?.method||!s.actors[actorId].knowledge.includes(p.development.method))return false;
 for(const h of demonstrationHistory(s,actorId)){
  const r=h.result,old=r.occupation;
  if(!r.success||old?.actorId!==actorId||old.profession!==p.profession)continue;
  const former=s.targets[old.targetId]?.profession?.development;
  if(former?.method===p.development.method&&former.skills.includes(skill))return false;
 }
 return true;
}
const masteryMinimum=v=>uint(v)&&v>=10&&v<=100?v:skillDegrees.find(d=>d.name===v)?.minimum;
const masteryRequirements=(d,m)=>rec(m)&&Object.keys(m).length>0&&Object.entries(m).every(([k,v])=>d.skills.includes(k)&&masteryMinimum(v)!==undefined);
const meetsMastery=(c,m)=>Object.entries(m??{}).every(([k,v])=>masteryValue(c,k)>=masteryMinimum(v));
// Language is a contextual application of existing professional mastery.
export function validLanguageRequirement(s,r){
 const d=own(s.economy?.professions,r?.profession)?s.economy.professions[r.profession]:null;
 return !!d&&only(r,['profession','mastery'])&&masteryRequirements(d,r.mastery);
}
export function languageReady(a,r){
 if(r===undefined)return true;
 const c=own(a.career,r.profession)?a.career[r.profession]:null;
 return !!c&&meetsMastery(c,r.mastery);
}
// These stock introductory guild classes originally cost ten minutes.
// Finite seats now buy substantial blocks of practical instruction. Never
// reprice an authored tutorial, private agreement or workplace shift.
const practicalClasses=new Map([
 ['forging',['guild-artificers','smithing',45]],
 ['enchantment',['guild-artificers','smithing',55]],
 ['preparation',['guild-alchemists','alchemy',45]],
 ['fieldcraft',['guild-adventurers','adventuring',40]],
 ['monster-lore',['guild-adventurers','adventuring',45]]
]);
function practicalLesson(p){
 // Some earlier academies have only one hundred seats. Preserve the
 // remaining seats and per-hour resource price even in the shorter course.
 if(p.skill==='research'&&p.seconds===3600&&p.dc===1){
  const {uses,cp,minimumCP,employer,...terms}=p;
  if(['asteria','dravaryn','valedorn','elaris','lythria'].some(id=>employer===id+'-academy')&&
   isDeepStrictEqual(terms,{kind:'apprentice',profession:'scholarship',skill:'research',cost:1,seconds:3600,dc:1,
    fee:0,wage:0,reputation:0,requiresSkills:[],requiresQualifications:[],development:{skills:['research'],challenge:45}}))
    return {...p,seconds:10800,cost:3};
 }
 const entry=practicalClasses.get(p.skill);
 if(!entry||p.seconds!==600||p.dc!==1)return p;
 const [employer,profession,challenge]=entry;
 const {uses,cp,minimumCP,skill,...terms}=p;
 if(!isDeepStrictEqual(terms,{kind:'apprentice',profession,employer,cost:1,seconds:600,dc:1,fee:0,wage:0,reputation:0,
    requiresSkills:skill==='enchantment'?['forging']:[],requiresQualifications:[],development:{skills:[skill],challenge}}))return p;
 return {...p,seconds:skill==='preparation'?10800:7200,cost:3,dc:6};
}
// Only the original public examinations receive revised terms. A change of
// tutor, requirements, fee, development or other authored condition survives.
// Remaining seats and retired counters have no bearing on the standard.
export function professionalTerms(p){
 if(p?.kind==='apprentice')return practicalLesson(p);
 if(p?.kind!=='qualify'||(p.dc!==1&&p.dc!==10))return p;
 const {uses,cp,minimumCP,employer,profession,qualification,...terms}=p;
 const matches=(requiresSkills,fee,extra)=>isDeepStrictEqual(terms,{kind:'qualify',requiresSkills,requiresQualifications:[],
  fee,wage:0,cost:1,dc:1,seconds:600,reputation:0,...extra});
 if(employer==='guild-artificers'&&profession==='smithing'){
  if(qualification==='beast-forging'&&(matches(['forging'],1)||matches(['forging'],1,{
    cost:2,dc:10,seconds:1800,minimumMastery:{forging:20},development:{skills:['forging'],challenge:30}})))
   return {...p,dc:10,seconds:1800,cost:2,minimumMastery:{forging:30},development:{skills:['forging'],challenge:40}};
  if(qualification==='resonant-forging'&&matches(['forging','enchantment'],2,{
    requiresQualifications:['beast-forging'],minimumMastery:{enchantment:20}}))
   return {...p,dc:13,seconds:2700,cost:3,minimumMastery:{forging:30,enchantment:30},development:{skills:['forging','enchantment'],challenge:45}};
 }
 if(employer==='guild-alchemists'&&profession==='alchemy'){
  if(qualification==='field-alchemy'&&matches(['preparation'],1,{minimumMastery:{preparation:20}}))
   return {...p,dc:10,seconds:1200};
  if(qualification==='remedy-alchemy'&&matches(['preparation'],2,{minimumMastery:{preparation:35},requiresQualifications:['field-alchemy']}))
   return {...p,dc:12,seconds:1800,cost:2};
 }
 if(employer==='guild-adventurers'&&profession==='adventuring'){
  if(qualification==='field-license'&&matches(['fieldcraft','monster-lore'],1,{seconds:1200}))return {...p,dc:8};
  if(qualification==='hazard-license'&&matches(['fieldcraft','monster-lore'],2,{
    seconds:1800,minimumMastery:{'monster-lore':20},requiresQualifications:['field-license']}))
   return {...p,dc:11,minimumMastery:{fieldcraft:20,'monster-lore':20}};
 }
 // A regional competency exam should test the same difficulty as the
 // first paid assignment. The affiliation check still belongs to the order.
 if(employer?.startsWith('power-')&&qualification===profession+'-competency'){
  const skill=({commerce:'accounting',surveying:'survey','field-service':'patrol','workshop-service':'inspection',
   'civil-service':'relief','ritual-service':'ritual','archive-service':'interpretation'})[profession];
  if(skill&&matches([skill],0,{seconds:1800,reputation:2,minimumMastery:{[skill]:20}}))return {...p,dc:8};
 }
 return p;
}
// The NPC may study a missing skill or seek a credential required by a
// specialist method. The real planner still decides access and consent.
export function professionalPrerequisites(s,raw,actorId){
 let p=professionalTerms(raw);
 const d=s.economy.professions[p.profession];
 if(p.recognition?.recognitions)p={...p,recognition:combinedRecognition(d,p.recognition)};
 if(!p.specialisation&&!p.recognition?.specialisations&&!d.techniques)return p;
 const mastery={...p.minimumMastery};
 const credentials=new Set(p.requiresQualifications);
 const formal=new Set(p.recognition?.specialisations);
 for(const skill of [p.skill,...p.requiresSkills,...Object.keys(mastery),...Object.keys(p.recognition?.mastery??{}),...(p.development?.skills??[])]){
  const key=d.techniques?.[skill]?.specialisation;
  if(key)formal.add(key);
 }
 for(const key of new Set([p.specialisation,...formal].filter(Boolean))){
  const method=d.specialisations[key];
  if(!formal.has(key)&&actorId&&professionalApproach(s,actorId,p.profession,key))continue;
  const g=!formal.has(key)&&method.generalist;
  // A disclosed proof can be a practical way into the work. It is a
  // planning dependency only when the easier alternatives are unavailable.
  const actor=s.actors[actorId];
  const proof=g&&g.demonstrations&&!g.experiment&&!g.knowledge?.every(f=>actor?.knowledge.includes(f));
  if(proof)p={...p,recognition:combinedRecognition(d,p.recognition,{demonstrations:g.demonstrations})};
  const standard=!formal.has(key)&&standardDefinition(p.profession,key);
  const foundation=standard&&isDeepStrictEqual(standard,method)?{[Object.keys(standard.mastery)[0]]:10}:null;
  const need=(g&&g.mastery)||foundation||method.mastery;
  for(const [k,v] of Object.entries(need))mastery[k]=Math.max(masteryMinimum(mastery[k])??0,masteryMinimum(v));
  for(const name of method.qualifications??[])credentials.add(name);
 }
 // A contract may rely on a method the worker has yet to learn.
 for(const skill of new Set([p.skill,...p.requiresSkills,...Object.keys(mastery),...Object.keys(p.recognition?.mastery??{}),...(p.development?.skills??[])])){
  for(const [k,v] of Object.entries(d.techniques?.[skill]?.foundations??{}))
   mastery[k]=Math.max(masteryMinimum(mastery[k])??0,masteryMinimum(v));
 }
 return {...p,minimumMastery:mastery,requiresQualifications:[...credentials]};
}
// Exercise only the missing skill up to the lesson's actual challenge.
export function professionalStudyNeeded(career,lesson,requirements){
 lesson=professionalTerms(lesson);
 const c=career??empty();
 if(lesson.requiresSkills.some(k=>!c.skills.includes(k))||lesson.requiresQualifications.some(k=>!c.qualifications.includes(k))||!meetsMastery(c,lesson.minimumMastery))return false;
 if(lesson.kind==='qualify')return !c.qualifications.includes(lesson.qualification);
 if(lesson.kind!=='apprentice')return false;
 if(lesson.skill&&!c.skills.includes(lesson.skill))return true;
 return requirements.some(raw=>{
  const p=professionalTerms(raw);
  if(p.profession!==lesson.profession||p.kind==='qualify'&&c.qualifications.includes(p.qualification))return false;
  return (lesson.development?.skills??[]).some(k=>c.skills.includes(k)&&
   [p.minimumMastery?.[k],p.recognition?.mastery?.[k]].some(v=>v!==undefined&&masteryValue(c,k)<Math.min(masteryMinimum(v),lesson.development.challenge)));
 });
}
// An independently chosen profession goal may require an actual lesson or
// examination first. Select only a missing prerequisite of that goal;
// unrelated tuition, a title, or mastery beyond the target is not a need.
// This is an eligibility description, not a grant of career competence.
export function professionalQualificationNeeded(career,exam,goal){
 return !!exam&&!!goal&&exam.kind==='qualify'&&exam.profession===goal.profession&&exam.uses>0&&
  [...goal.requiresQualifications,...(goal.recognition?.qualifications??[])].includes(exam.qualification)&&!(career??empty()).qualifications.includes(exam.qualification);
}
export function professionalGoalDependency(career,lesson,goal,s,actorId){
 if(!lesson||!goal||lesson.profession!==goal.profession||!lesson.uses)return false;
 const c=career??empty();
 if(s){
  goal=professionalPrerequisites(s,goal,actorId);
  lesson=professionalPrerequisites(s,lesson,actorId);
  // A paid shift may teach an ordinary skill, exercise an existing
  // skill, or build the reputation needed for a particular contract.
  // Treat it as instruction only while selecting a prerequisite.
  if(lesson.kind==='work'&&lesson.wage>lesson.fee&&!lesson.supportFor){
   if(goal.kind==='qualify'&&c.qualifications.includes(goal.qualification))return false;
   if(lesson.reputation>0&&c.reputation<Math.max(goal.minimumReputation??-100,goal.recognition?.reputation??-100))return true;
   if(lesson.skill||lesson.development?.skills.length)lesson={...lesson,kind:'apprentice'};
  }
 }else goal=professionalTerms(goal);
 const requiredSkills=new Set([...goal.requiresSkills,...Object.keys(goal.minimumMastery??{}),...Object.keys(goal.recognition?.mastery??{}),...(goal.development?.skills??[]).filter(k=>k!==goal.skill)]);
 if(lesson.kind==='qualify')return professionalQualificationNeeded(c,lesson,goal)&&professionalStudyNeeded(c,lesson,[goal]);
 if(lesson.kind!=='apprentice')return false;
 if(lesson.skill&&!c.skills.includes(lesson.skill))return requiredSkills.has(lesson.skill)&&professionalStudyNeeded(c,lesson,[goal]);
 return professionalStudyNeeded(c,lesson,[goal]);
}
// A discipline belongs to exactly one shared actor potential group. Profession
// definitions opt in by mapping their relevant skills to those disciplines.
// F is the ordinary baseline where no potential has been recorded. Higher grades
// accelerate earned learning but cannot exceed the demonstrated challenge.
const learningRates=Object.freeze({F:3,E:4,D:6,C:9,B:13,A:18,S:25,SS:36});
// Established subjects missing a talent declaration in early worlds.
// A declaration on the profession takes precedence. Reading the definition
// never rolls a potential or adds a skill to an existing career.
const subjectTalents=new Map([
 ['patrol','fieldcraft'],['fieldcraft','fieldcraft'],['monster-lore','natural-history'],
 ['survey','surveying'],['accounting','accounting'],['inspection','workshop-inspection'],
 ['relief','civil-relief'],['ritual','ritual-service'],['interpretation','academic'],
 ['method-comparison','instruction'],...['old-imperial-script','old-imperial-speech','hydraulic-terminology',
 'trade-speech','dravaryn-script','elaris-speech','lythrian-nautical-terms'].map(k=>[k,'languages'])
]);
function talentFor(d,k){return d?.talent?.[k]??(d?.skills?.includes(k)?subjectTalents.get(k):undefined);}
function profileFor(a,discipline){return a?.living?.development?.potential.find(g=>g.disciplines.includes(discipline))?.profile;}
export function learningRate(a,d,k){const p=profileFor(a,talentFor(d,k));return own(learningRates,p)?learningRates[p]:learningRates.F;}
// Aptitude improves application only through demonstrated competence.
// A gifted novice does not gain a credential, skill, or expert precision.
// Average across required skills rather than adding bonuses per skill.
const precisionByProfile=Object.freeze({F:0,E:1,D:2,C:3,B:4,A:5,S:7,SS:9});
export function professionalPrecision(actor,definition,career,skills){
 if(!career||!skills.length)return 0;
 return Math.floor(skills.reduce((sum,k)=>{
  if(!career.skills.includes(k))return sum;
  const profile=profileFor(actor,talentFor(definition,k));
  return sum+Math.min(precisionByProfile[profile]??0,Math.max(0,Math.floor((masteryValue(career,k)-10)/10)));
 },0)/skills.length);
}
// Draw latent professional aptitude once, using the existing native
// eight-grade distribution, only on committed demonstrated learning.
const talentWeights=[400,250,150,100,60,30,9,1];
function establishProfessionalPotential(s,a,d,k){
 const discipline=steepMastery(s)?talentFor(d,k):d?.talent?.[k];
 if(!s||!discipline||!a?.living||profileFor(a,discipline)!==undefined)return;
 const dev=a.living.development??={ancestry:{lineages:[]},constitutions:[],potential:[]};
 let group=discipline,i=0;
 while(dev.potential.some(g=>g.group===group))group='professional-'+discipline+'-'+(++i);
 let x;do{s.rng=(Math.imul(s.rng,1664525)+1013904223)>>>0;x=s.rng;}while(x>=4294967000);
 let n=x%1000,profile;
 for(const [i,k] of Object.keys(learningRates).entries()){if(n<talentWeights[i]){profile=k;break;}n-=talentWeights[i];}
 dev.potential.push({group,disciplines:[discipline],profile});
}
function validTalent(d){
 return d.talent===undefined||rec(d.talent)&&Object.keys(d.talent).length>0&&Object.entries(d.talent).every(([k,v])=>d.skills.includes(k)&&id(v));
}
// Professional methods are named applications of ordinary skills. One
// resolved source can support different crafts, each with its own practice.
function validTechniques(s,d){
 if(d.techniques===undefined)return true;
 if(!rec(d.techniques))return false;
 return Object.entries(d.techniques).every(([skill,x])=>{
  if(!d.skills.includes(skill)||!only(x,['name','source','foundations','transfer','specialisation'])||
     !titleText(x.name)||x.name.length>120||!id(x.source)||!masteryRequirements(d,x.foundations)||
     Object.keys(x.foundations).some(k=>own(d.techniques,k)))return false;
  if(x.specialisation!==undefined){
   const spec=d.specialisations?.[x.specialisation];
   if(!id(x.specialisation)||!rec(spec?.mastery)||Object.keys(spec.mastery).some(k=>own(d.techniques,k)))return false;
  }
  const f=s.world?.facts[x.source];
  // A teacher may pass on the method, never somebody else's achievement,
  // sealed appraisal, or another owner's proof as a side effect of a lesson.
  if(f?.kind!=='fact'||f.discovery!=='resolved'||!only(f,['entityId','text','discovery','kind','revision','sceneAt']))return false;
  if(x.transfer===undefined)return true;
  const r=x.transfer;
  if(!only(r,['profession','skill'])||!id(r.profession)||!id(r.skill))return false;
  const prior=s.economy.professions[r.profession];
  return !!prior&&prior!==d&&prior.techniques?.[r.skill]?.source===x.source;
 });
}
export function professionalTechniques(s,actorId,profession){
 const a=s.actors[actorId],c=a?.career?.[profession],d=s.economy?.professions[profession];
 if(!a||!d?.techniques)return [];
 return Object.entries(d.techniques).flatMap(([skill,x])=>{
  if(!a.knowledge.includes(x.source))return [];
  return [{skill,name:x.name,...(c?.skills.includes(skill)?{stage:'Practised',mastery:masteryValue(c,skill)}:{stage:'Studied'})}];
 });
}
function methodReady(a,d,c,k){
 const method=d.techniques?.[k];
 return !method||a.knowledge.includes(method.source)&&meetsMastery(c,method.foundations)&&(!method.specialisation||!!eligibleSpecialisation(a,d,c,method.specialisation));
}
function validGeneralist(s,d,x){
 const g=x.generalist;
 return g===undefined||only(g,['mastery','knowledge','demonstrations','experiment'])&&
  masteryRequirements(d,g.mastery)&&Object.entries(g.mastery).every(([k,v])=>own(x.mastery,k)&&masteryMinimum(v)<=masteryMinimum(x.mastery[k]))&&
  (g.knowledge===undefined||list(g.knowledge)&&g.knowledge.length>0&&g.knowledge.every(k=>s.world?.facts[k]?.kind==='fact'))&&
  (g.demonstrations===undefined||validRecognition(d,{demonstrations:g.demonstrations},s))&&
  (g.experiment===undefined||g.experiment===true);
}
function validSpecialisations(s,d){
 return d.specialisations===undefined||rec(d.specialisations)&&Object.entries(d.specialisations).every(([k,v])=>id(k)&&only(v,['mastery','knowledge','qualifications','constitution','precision','workmanship','generalist'])&&masteryRequirements(d,v.mastery)&&validGeneralist(s,d,v)&&(v.knowledge===undefined||list(v.knowledge)&&v.knowledge.every(k=>own(s.world?.facts,k)&&s.world.facts[k].kind==='fact'))&&(v.qualifications===undefined||list(v.qualifications)&&v.qualifications.every(k=>d.qualifications.includes(k)))&&(v.constitution===undefined||only(v.constitution,['id','nativeLaw'])&&id(v.constitution.id)&&id(v.constitution.nativeLaw))&&uint(v.precision)&&v.precision<=6&&uint(v.workmanship)&&v.workmanship<=15);
}
function fieldAccess(a,c,x){
 if(!a||!c||!x||x.qualifications?.some(k=>!c.qualifications.includes(k)))return false;
 const need=x.constitution;
 return !need||a.living?.development?.constitutions.some(v=>v.id===need.id&&v.nativeLaw===need.nativeLaw&&v.expression==='expressed');
}
export function eligibleSpecialisation(a,d,c,key){
 const x=own(d?.specialisations,key)?d.specialisations[key]:null;
 if(!fieldAccess(a,c,x)||!meetsMastery(c,x.mastery)||x.knowledge?.some(k=>!a.knowledge.includes(k)))return null;
 return x;
}
export function validCreationSpecialisation(d,key,skills){const x=own(d?.specialisations,key)?d.specialisations[key]:null;return !!x&&Object.keys(x.generalist?.mastery??x.mastery).every(k=>skills.includes(k));}
// A published field only attaches to an unchanged standard definition.
// Explicit campaign requirements and altered patterns keep their own terms.
function standardField(s,profession,key){
 if(!key)return;
 const x=s.economy?.professions[profession]?.specialisations?.[key];
 if(x&&isDeepStrictEqual(x,standardDefinition(profession,key)))return key;
}
export function workSpecialisation(s,p){
 return p.specialisation??standardField(s,p.profession,standardWork(p));
}
export function creationSpecialisation(s,id){
 const r=s.goods?.recipes[id],d=r?.creation;
 if(!r||d?.specialisation)return d?.specialisation;
 const key=standardCreation(d,id);
 if(key==='beast-forging'&&!huntEquipmentDesign(s,id))return;
 if(key==='medicinal-preparation'&&standardFormula(id)&&!fieldAlchemyDesign(s,id))return;
 return standardField(s,d?.profession??'alchemy',key);
}
// A route describes this attempt, never a grant. Only formal mastery
// satisfies a recognition, mentor or specialist-only method.
export function professionalApproach(s,actorId,profession,key,recipe){
 const a=s.actors[actorId],d=s.economy?.professions[profession],c=a?.career?.[profession];
 const x=own(d?.specialisations,key)?d.specialisations[key]:null;
 if(!fieldAccess(a,c,x))return null;
 if(eligibleSpecialisation(a,d,c,key))
  return {key,route:'specialist',precision:x.precision,workmanship:x.workmanship,extraCost:0};
 const g=x.generalist;
 if(!g){
  if(!standardField(s,profession,key))return null;
  // Stock jobs already require the skill in use. A historic field
  // certificate may also cover a fixed dose without a mastery record.
  const subject=Object.keys(standardDefinition(profession,key).mastery)[0];
  const licensedDose=profession==='alchemy'&&recipe&&fieldAlchemyDesign(s,recipe)&&!s.goods.recipes[recipe].creation&&
   c.qualifications.includes(s.goods.recipes[recipe].credential.qualification);
  if(!c.skills.includes(subject)&&!licensedDose)return null;
  return fallbackApproach(key,recipe&&relyingOnMaterialKnowledge(s,actorId,recipe)?'knowledge':'experience');
 }
 if(!meetsMastery(c,g.mastery))return null;
 const applied=g.demonstrations?!missingDemonstrations(s,actorId,profession,g.demonstrations).size:!g.knowledge&&!g.experiment;
 if(applied)return fallbackApproach(key,'experience');
 if(g.knowledge?.every(k=>a.knowledge.includes(k)))return fallbackApproach(key,'knowledge');
 return g.experiment?fallbackApproach(key,'experiment'):null;
}
const generalistTerms={
 experience:{precision:-1,workmanship:-1,extraCost:0},
 knowledge:{precision:-2,workmanship:-2,extraCost:1},
 experiment:{precision:-4,workmanship:-3,extraCost:2}
};
function fallbackApproach(key,route){return {key,route,...generalistTerms[route]};}
// Earned acknowledgements are independent. A guild office, named method or
// certificate can matter to a commission without imposing a universal ladder.
// Reusable named standards are flat. A reference always means the full
// underlying evidence, independent of the title currently being displayed.
export function combinedRecognition(d,...rules){
 const merged={};
 for(const rule of rules){
  if(!rule)continue;
  for(const r of [rule,...(rule.recognitions??[]).map(k=>d.recognitions[k].recognition)]){
   for(const name of ['qualifications','specialisations','demonstrations'])if(r[name])
    merged[name]=[...new Set([...(merged[name]??[]),...r[name]])];
   for(const name of ['commissions','distinctions','reputation'])if(r[name]!==undefined)
    merged[name]=Math.max(merged[name]??-100,r[name]);
   for(const [k,v] of Object.entries(r.mastery??{})){
    const m=merged.mastery??={};m[k]=Math.max(m[k]??0,masteryMinimum(v));
   }
  }
 }
 return merged;
}
export function validProfessionalStandard(s,v){
 return only(v,['profession','recognition'])&&id(v.profession)&&own(s.economy?.professions,v.profession)&&validRecognition(s.economy.professions[v.profession],v.recognition,s);
}
export function meetsProfessionalStandard(s,a,v){
 return validProfessionalStandard(s,v)&&meetsRecognition(s,a,v.profession,v.recognition);
}
export function validRecognition(d,r,s){
 return only(r,['mastery','qualifications','specialisations','distinctions','reputation','demonstrations','commissions','recognitions'])&&
  (r.recognitions===undefined||list(r.recognitions)&&r.recognitions.length>0&&r.recognitions.every(k=>own(d.recognitions,k)))&&
  (r.commissions===undefined||uint(r.commissions)&&r.commissions>0)&&
  (r.demonstrations===undefined||list(r.demonstrations)&&r.demonstrations.length>0&&r.demonstrations.every(id=>{
   const t=s?.targets[id],p=t?.profession??t?.context?.research?.practice;
   return !!p&&!own(p,'supportFor')&&s.economy.professions[p.profession]===d;
  }))&&
  (r.distinctions===undefined||uint(r.distinctions)&&r.distinctions>0)&&
  (r.reputation===undefined||Number.isSafeInteger(r.reputation)&&Math.abs(r.reputation)<=100)&&
  (r.mastery===undefined||masteryRequirements(d,r.mastery))&&
  (r.qualifications===undefined||list(r.qualifications)&&r.qualifications.length>0&&r.qualifications.every(k=>d.qualifications.includes(k)))&&
  (r.specialisations===undefined||list(r.specialisations)&&r.specialisations.length>0&&r.specialisations.every(k=>own(d.specialisations,k)))&&
  Object.values(r).some(v=>v!==undefined);
}
// A named demonstration belongs to the practitioner who completed it.
// The current successful action is visible to its own change summary just
// before the ordinary journal append. Later reads use that journal alone.
export function missingDemonstrations(s,a,profession,targets,current){
 const missing=new Set(targets);
 if(current)missing.delete(current);
 if(!missing.size)return missing;
 for(const h of demonstrationHistory(s,a)){
  const r=h.result,x=r.occupation??r.discovery?.practice;
  if(r.status==='committed'&&r.success===true&&x?.actorId===a&&x.profession===profession){
   missing.delete(x.targetId);
   if(!missing.size)break;
  }
 }
 return missing;
}
export function meetsRecognition(s,a,profession,r){
 return recognized(s,a,profession,r);
}
// An accepted delivery stays with its actual maker. The order survives
// resale, use of the item and departure from an employing workshop.
export function completedCommissions(s,a,profession){
 let count=0;
 for(const x of Object.values(s.goods?.commissions??{})){
  if(x.status!=='complete'||x.maker!==a)continue;
  const design=s.goods.items[x.item]?.creationRecord?.design;
  if(s.goods.recipes[design]?.creation?.profession===profession)count++;
 }
 return count;
}
function recognized(s,a,profession,r,current){
 if(!r)return true;
 const actor=s.actors[a],c=actor?.career?.[profession],d=s.economy?.professions[profession];
 if(r.recognitions){
  if(!r.recognitions.every(k=>own(d?.recognitions,k)))return false;
  r=combinedRecognition(d,r);
 }
 return !!c&&meetsMastery(c,r.mastery)&&!r.qualifications?.some(k=>!c.qualifications.includes(k))&&
  c.reputation>=(r.reputation??-100)&&
  !r.specialisations?.some(k=>!eligibleSpecialisation(actor,s.economy.professions[profession],c,k))&&
  (!r.commissions||completedCommissions(s,a,profession)>=r.commissions)&&
  (!r.distinctions||artisanAwards(s,a,profession).length>=r.distinctions)&&
  (!r.demonstrations||!missingDemonstrations(s,a,profession,r.demonstrations,current).size);
}
const titleText=x=>typeof x==='string'&&!!x.trim();
function validLevels(s,d){
 if(d.roles!==undefined&&(!rec(d.roles)||Object.entries(d.roles).some(([k,v])=>!d.skills.includes(k)||!titleText(v))))return false;
 if(d.recognitions!==undefined&&(!rec(d.recognitions)||Object.entries(d.recognitions).some(([k,v])=>!id(k)||!only(v,['title','recognition'])||!titleText(v.title)||v.recognition?.recognitions!==undefined||!validRecognition(d,v.recognition,s))))return false;
 // Legacy numeric fields are checked for save integrity only. New professions
 // need neither points nor levels, and may name roles by area of practice.
 if(d.levels===undefined)return true;
 return Array.isArray(d.levels)&&d.levels.length>0&&d.levels.every((l,i)=>{
  if(!rec(l)||!titleText(l.title)||l.recognition!==undefined&&!validRecognition(d,l.recognition,s))return false;
  if(l.cp===undefined)return i===0?!l.recognition:!!l.recognition;
  if(!uint(l.cp))return false;
  const prev=d.levels[i-1]?.cp??0;
  return i===0?l.cp===0&&!l.recognition:l.cp>prev||l.cp===prev&&!!l.recognition;
 });
}
const occupations=new Map(Object.entries({
 smithing:'smith',linguistics:'linguist',alchemy:'alchemist',adventuring:'adventurer',
 'beast-training':'beast trainer',commerce:'merchant',surveying:'surveyor',
 'workshop-service':'inspector',scholarship:'scholar',governance:'administrator',
 'guild-service':'guild worker','field-service':'field worker','civil-service':'civil servant',
 'ritual-service':'ritualist','archive-service':'archivist','lineage-instruction':'instructor'
}));
function professionalStanding(s,a,k,c,current){
 const d=s.economy.professions[k],recognitions=[];
 // A second skill cannot dilute the first. Report which skill supports
 // the description. The title itself never authorises work or practice.
 let primary;
 for(const skill of c.skills)if(!primary||masteryValue(c,skill)>masteryValue(c,primary))primary=skill;
 const specialty=k==='smithing'&&primary==='enchantment'?'enchanter':k==='smithing'&&primary==='beast-forging'?'beast-material smith':undefined;
 const role=(primary&&own(d.roles,primary)?d.roles[primary]:undefined)??specialty??occupations.get(k)??k.replaceAll('-',' ');
 const title=primary?skillDegree(masteryValue(c,primary)).name+' '+role:d.skills.length?'Unrated '+role:d.levels?.[0]?.title??role;
 for(const entry of [...(d.levels??[]),...Object.values(d.recognitions??{})]){
  const r=entry.recognition;
  if(!r)continue;
  // Earlier language records used a single script as a stand-in for
  // the profession. Specific scripts remain binding on actual translations.
  const language=k==='linguistics'&&entry.title==='Linguist'&&Object.keys(r).length===1&&
   Object.keys(r.mastery??{}).length===1&&r.mastery['old-imperial-script']===65;
  if(language?primary&&masteryValue(c,primary)>=65:recognized(s,a,k,r,current))recognitions.push(entry.title);
 }
 return {title,...(primary?{primarySkill:primary}:{}),...(recognitions.length?{recognitions:[...new Set(recognitions)]}:{})};
}
// Employers may quote one explicit premium. Determine it before any
// learning or reputation change on this job. No payout on failed work.
export function professionalPay(s,actorId,p){
 const bonus=p.premium&&meetsRecognition(s,actorId,p.profession,p.premium.recognition)?p.premium.bonus:0;
 return {wage:p.wage+bonus,...(bonus?{bonus}:{})};
}
// A bounded preference among attainable, disclosed shifts. Urgent needs
// favour net earnings per hour. For a learning objective, the room to
// practise a skill matters more. This never modifies the work itself.
export function professionalPreference(s,actorId,p,earning=false){
 if(p?.kind!=='work'||p.supportFor)return 0;
 const pay=professionalPay(s,actorId,p).wage-p.fee;
 const rate=Math.min(10,Math.floor(Math.log2(1+3600*Math.max(0,pay)/p.seconds)));
 const c=s.actors[actorId].career?.[p.profession]??empty();
 let practice=0;
 for(const k of p.development?.skills??[]){
  const level=masteryValue(c,k);
  if(level>=p.development.challenge)continue;
  const method=professionalApplication(p);
  const tried=c.masteryApplications?.[k]??[];
  const variety=tried.length<applicationLimit(level)&&!tried.includes(method)&&
   (level>=65||p.development.challenge>=nextMastery(level)&&freshWork(s,actorId,p,k))?2:0;
  practice=Math.max(practice,Math.min(8,Math.ceil((p.development.challenge-level)/5))+variety);
 }
 const key=workSpecialisation(s,p),choice=key&&professionalApproach(s,actorId,p.profession,key);
 const fit=choice?.route==='specialist'?1:choice?.route==='experiment'?-1:0;
 return fit+(earning?rate+Math.floor(practice/4):practice+Math.floor(rate/4));
}
function professionalRequirementFailure(s,actorId,p){
 const key=workSpecialisation(s,p);
 const a=s.actors[actorId],c=a?.career?.[p.profession]??empty();
 if(!a||!own(s.economy?.professions,p.profession)||p.requiresSkills.some(x=>!c.skills.includes(x))||
    p.requiresQualifications.some(x=>!c.qualifications.includes(x))||!meetsMastery(c,p.minimumMastery)||
    key!==undefined&&!professionalApproach(s,actorId,p.profession,key)||
    p.development?.skills.some(k=>!c.skills.includes(k)&&k!==p.skill))return 'professional-capability';
 const technique=s.economy.professions[p.profession].techniques?.[p.skill];
 if(technique){
  if(!meetsMastery(c,technique.foundations)||technique.specialisation&&!eligibleSpecialisation(a,s.economy.professions[p.profession],c,technique.specialisation))return 'professional-capability';
  if(!a.knowledge.includes(technique.source)&&!p.mentor)return 'professional-knowledge';
 }
 if(p.requiresKnowledge?.some(k=>!a.knowledge.includes(k)))return 'professional-knowledge';
 if(!meetsRecognition(s,actorId,p.profession,p.recognition))return 'professional-recognition';
 if(p.minimumReputation!==undefined&&c.reputation<p.minimumReputation)return 'professional-reputation';
}
export function meetsProfessionalRequirements(s,actorId,p){
 return !professionalRequirementFailure(s,actorId,professionalTerms(p));
}
// Fractions of the existing skill XP unit. Carry the numerator so a minute
// divided into many short actions neither creates nor loses whole points.
const hourUnits=3600*100*3;
function saveFraction(c,k,x){
 if(x)(c.masteryRemainder??={})[k]=x;
 else if(own(c.masteryRemainder,k)){
  delete c.masteryRemainder[k];
  if(!Object.keys(c.masteryRemainder).length)delete c.masteryRemainder;
 }
}
// One demonstrated-competence record for practical work, teaching and manufacture.
// Authored challenge measures difficulty rather than time served; mastered tasks plateau.
export function advanceMastery(c,skills,challenge,actor,definition,state,outcome={}){
 const growth={},failed=outcome.success===false;
 if(outcome.interrupted||failed&&(!Number.isSafeInteger(outcome.total)||!Number.isSafeInteger(outcome.dc)||outcome.dc-outcome.total<1||outcome.dc-outcome.total>5))return growth;
 const steep=steepMastery(state);
 if(steep&&(!uint(outcome.seconds)||!outcome.seconds))return growth;
 const duration=steep?1:Number.isSafeInteger(outcome.seconds)&&outcome.seconds>0?Math.min(3,1+Math.floor(Math.log2(1+outcome.seconds/60))):1;
 for(const k of skills){
  if(!c?.skills.includes(k)){if(failed)continue;throw Error('unknown professional skill');}
  const before=masteryValue(c,k),next=nextMastery(before);
  if(before>=100)continue;
  establishProfessionalPotential(state,actor,definition,k);
  const aptitude=learningRate(actor,definition,k),cost=experienceCost(before,steep),previous=c.masteryExperience?.[k]??0;
  const related=definition?.techniques?.[k]?.transfer;
  const prior=related&&actor?.career?.[related.profession];
  const transfer=!failed&&!outcome.instructed&&prior&&masteryValue(prior,related.skill)>before;
  const limit=applicationLimit(before);
  let novel=false;
  // Use the same capped bonus as advanced practice. For an early skill,
  // require a real new application and never stack tuition or transfer.
  if(limit&&!failed&&challenge>=next&&validApplication(outcome.application)&&(c.masteryApplications?.[k]?.length??0)<limit&&
     (before>=65||!outcome.instructed&&!transfer&&uint(outcome.seconds)&&outcome.seconds>0&&outcome.firstUse?.(k))){
   const methods=(c.masteryApplications??={})[k]??=[];
   if(!methods.includes(outcome.application)){methods.push(outcome.application);novel=true;}
  }
  // Challenging work earns more learning than familiar exercises; even
  // routine practice has diminishing but positive returns. A longer real
  // lesson and a genuinely new method improve learning, not task rewards.
  // Credit the difficulty actually practised up to the next degree.
  // A course ending between degrees (e.g. research 45) must not drop
  // to beginner rates as soon as the learner crosses 40.
  const challengeDepth=steep&&challenge>before?Math.max(1,Math.floor((Math.min(challenge,next)/20)**2)):1;
  // In current worlds compute a rate per working hour, in hundredths
  // until all teaching and method modifiers have been applied.
  const base=aptitude*(steep?2000:10*duration)*challengeDepth;
  let earned=challenge>before?base:Math.max(1,Math.floor(base*challenge*challenge/(4*before*before)));
  if(!failed&&outcome.instructed){
   const teacher=outcome.mentorMastery?.[k];
   const quality=steep&&Number.isSafeInteger(teacher)?Math.min(50,Math.max(0,teacher-before)):0;
   // On the steep curriculum a named teacher must actually know this
   // skill better than the learner to confer an instructional advantage.
   // The student's ordinary practice still earns experience.
   if(!steep||Number.isSafeInteger(teacher)&&teacher>before)earned+=Math.floor(earned*(25+quality)/100);
  }
  // Familiarity transfers only between declared applications of the same
  // method, on a paid-for success. It never stacks with tuition.
  if(transfer)earned+=Math.floor(earned/4);
  if(novel)earned+=Math.floor(earned/4);
  let fraction=0;
  if(steep){
   // A very long commission may overflow the integer product. Once
   // saturated it already exceeds every possible skill cost and reserve.
   const units=Math.min(Number.MAX_SAFE_INTEGER,earned*outcome.seconds*(failed?1:3)+(c.masteryRemainder?.[k]??0));
   earned=Math.floor(units/hourUnits);
   fraction=units%hourUnits;
  }else if(failed)earned=Math.max(1,Math.floor(earned/3));
  const available=previous+earned;
  const divisor=before>=90?24:before>=80?12:before>=65?4:before>=50?2:1;
  const rate=Math.max(1,Math.floor(aptitude/divisor));
  const ceiling=failed?Math.min(challenge-1,next-1):Math.min(challenge,before<50?50:next);
  // Experience may accelerate a meaningful demonstration, but cannot
  // exceed its challenge or substitute for successful degree advancement.
  const gain=failed?Math.max(1,Math.floor(rate/4)):rate+Math.min(rate,Math.floor(previous/cost));
  let points=0,used=0;
  if(steep){const limit=Math.max(0,Math.min(gain,ceiling-before));while(points<limit){const price=experienceCost(before+points,true);if(available-used<price)break;used+=price;points++;}}
  else{points=Math.max(0,Math.min(gain,ceiling-before,Math.floor(available/cost)));used=points*cost;}
  const after=before+points,capacity=experienceCapacity(after,steep),remaining=Math.min(capacity,available-used);
  if(steep)saveFraction(c,k,remaining===capacity?0:fraction);
  if(points)(c.mastery??={})[k]=after;
  if(remaining)(c.masteryExperience??={})[k]=remaining;
  else if(own(c.masteryExperience,k)){delete c.masteryExperience[k];if(!Object.keys(c.masteryExperience).length)delete c.masteryExperience;}
  if(after>=next&&own(c.masteryApplications,k)){delete c.masteryApplications[k];if(!Object.keys(c.masteryApplications).length)delete c.masteryApplications;}
  // Report credited experience, including that immediately converted to
  // capability, rather than pretending discarded overflow was earned.
  const credited=Math.max(0,used+remaining-previous);
  if(points||remaining!==previous)growth[k]={before,after,...(novel&&before<65?{newApplication:true}:{}),...(transfer?{transfer:{...related}}:{}),experience:{earned:credited,used,available:remaining}};
 }
 return growth;
}
import {validateHuntReport,prepareHuntReport,validateSurveyReport,prepareSurveyReport,partyAgreements,partyCanSupport} from './adventurer-contracts.mjs';
export function validateProfessions(s){
 const e=s.economy;
 if(e!==undefined){
  if(!rec(e)||!rec(e.balances)||!rec(e.professions)||own(e,'currencyUnit')&&e.currencyUnit!=='copper'||own(e,'masteryCurve')&&e.masteryCurve!==2)throw Error('invalid economy');
  for(const [k,v] of Object.entries(e.balances))if(!id(k)||!uint(v))throw Error('invalid balance');
  validateFunding(s);
  for(const [k,d] of Object.entries(e.professions)){
   if(!id(k)||!rec(d)||!list(d.skills)||!list(d.qualifications)||!validLevels(s,d)||!validTechniques(s,d)||!validTalent(d)||!validSpecialisations(s,d))throw Error('invalid profession definition');
  }
 }
 // Several professions can use the same underlying potential discipline.
 // Validate that shared profile once per actor and discipline.
 const disciplines=new Set(Object.values(e?.professions??{}).flatMap(d=>d.skills.map(k=>talentFor(d,k)).filter(Boolean)));
 for(const a of Object.values(s.actors))for(const discipline of disciplines){const p=profileFor(a,discipline);if(p!==undefined&&!own(learningRates,p))throw Error('invalid professional potential profile');}
 for(const [actorId,a] of Object.entries(s.actors))if(own(a,'career')){
  if(!a.living||!rec(a.career)||!own(e?.balances,actorId))throw Error('invalid career');
  for(const [k,c] of Object.entries(a.career)){
   const d=e.professions[k];if(!own(e.professions,k)||!rec(c)||own(c,'cp')&&!uint(c.cp)||!list(c.skills)||!list(c.qualifications)||!Number.isSafeInteger(c.reputation)||Math.abs(c.reputation)>100||c.skills.some(x=>!d.skills.includes(x)||!methodReady(a,d,c,x))||c.qualifications.some(x=>!d.qualifications.includes(x))||c.mastery!==undefined&&(!rec(c.mastery)||Object.entries(c.mastery).some(([k,v])=>!c.skills.includes(k)||!uint(v)||v<10||v>100)))throw Error('invalid career record');
   if(c.masteryApplications!==undefined&&(!rec(c.masteryApplications)||!Object.keys(c.masteryApplications).length||Object.entries(c.masteryApplications).some(([skill,methods])=>!validApplications(s,c,skill,methods))))throw Error('invalid professional application evidence');
   if(c.masteryExperience!==undefined&&(!rec(c.masteryExperience)||!Object.keys(c.masteryExperience).length||Object.entries(c.masteryExperience).some(([skill,x])=>!c.skills.includes(skill)||!uint(x)||!x||x>(steepMastery(s)?experienceCapacity(masteryValue(c,skill),true):2400))))throw Error('invalid professional skill experience');
   if(c.masteryRemainder!==undefined&&(!steepMastery(s)||!rec(c.masteryRemainder)||!Object.keys(c.masteryRemainder).length||
     Object.entries(c.masteryRemainder).some(([skill,x])=>!c.skills.includes(skill)||!uint(x)||!x||x>=hourUnits||
     (c.masteryExperience?.[skill]??0)>=experienceCapacity(masteryValue(c,skill),true))))throw Error('invalid professional experience fraction');
  }
 }
 // Gather-source checks need the same local snapshot, not a fresh scan of
 // every world target for each beast training definition. No persistent cache.
 const targets=targetValues(s);
 let gathering;
 const gathers=()=>gathering??=targets.filter(t=>t.goods?.kind==='gather');
 for(const t of targets)if(own(t,'profession')){
  const p=t.profession,d=e?.professions?.[p?.profession];
  if(!rec(p)||!id(p.profession)||!own(e?.professions,p.profession)||!kinds.includes(p.kind)||own(p,'minimumCP')&&!uint(p.minimumCP)||!uint(p.cost)||!uint(p.seconds)||!p.seconds||!uint(p.dc)||own(p,'cp')&&!uint(p.cp)||!uint(p.uses)||!list(p.requiresSkills)||!list(p.requiresQualifications)||p.requiresSkills.some(x=>!d.skills.includes(x))||p.requiresQualifications.some(x=>!d.qualifications.includes(x))||p.skill!==undefined&&!d.skills.includes(p.skill)||p.kind==='qualify'&&(!d.qualifications.includes(p.qualification)||p.requiresQualifications.includes(p.qualification)||(p.cp??0)!==0||p.skill!==undefined)||p.kind!=='qualify'&&own(p,'qualification')||!uint(p.wage)||!uint(p.fee)||!id(p.employer)||!own(e.balances,p.employer)||own(s.actors,p.employer)&&!(p.kind==='apprentice'&&p.mentor?.actor===p.employer&&p.wage===0&&p.reputation===0&&!t.affiliation&&!p.legacyHall&&!p.beastTraining&&!p.surveyReport&&!p.huntReport)||!Number.isSafeInteger(p.reputation)||Math.abs(p.reputation)>100||['travel','social','healthCare','nativePractice','nativeChallenge'].some(k=>own(t,k)))throw Error('invalid professional target');
  if(own(p,'supportFor')&&e.circulation?.version!==1)throw Error('inactive local support work');
  if(p.requiresKnowledge!==undefined&&(!list(p.requiresKnowledge)||!p.requiresKnowledge.length||p.requiresKnowledge.some(k=>s.world?.facts[k]?.kind!=='fact')))throw Error('invalid professional knowledge');
  if(p.specialisation!==undefined&&(!id(p.specialisation)||!own(d.specialisations,p.specialisation)))throw Error('invalid professional specialisation');
  if(p.minimumMastery!==undefined&&!masteryRequirements(d,p.minimumMastery))throw Error('invalid professional mastery requirement');
  if(p.development!==undefined&&(!only(p.development,['skills','challenge','method'])||!list(p.development.skills)||!p.development.skills.length||p.development.skills.some(k=>!d.skills.includes(k))||!uint(p.development.challenge)||p.development.challenge<10||p.development.challenge>100||p.dc===0||p.development.method!==undefined&&(!id(p.development.method)||s.world?.facts[p.development.method]?.kind!=='fact'||!p.requiresKnowledge?.includes(p.development.method))))throw Error('invalid professional development');
  if(own(d.techniques,p.skill)&&(!['work','apprentice'].includes(p.kind)||!p.development?.skills.includes(p.skill)||
    p.mentor&&!own(p.mentor.mastery,p.skill)||own(p,'supportFor')))throw Error('invalid professional technique lesson');
  if(p.recognition!==undefined&&(!validRecognition(d,p.recognition,s)||combinedRecognition(d,p.recognition).demonstrations?.some(id=>s.targets[id]===t)))throw Error('invalid professional recognition requirement');
  if(own(p,'premium')){
   const x=p.premium;
   if(p.kind!=='work'||!p.wage||p.wage<=p.fee||own(p,'supportFor')||p.surveyReport||
     !only(x,['recognition','bonus'])||!uint(x.bonus)||!x.bonus||!uint(p.wage+x.bonus)||!validRecognition(d,x.recognition,s))
    throw Error('invalid professional premium');
  }
  if(p.minimumReputation!==undefined&&(!Number.isSafeInteger(p.minimumReputation)||Math.abs(p.minimumReputation)>100))throw Error('invalid reputation requirement');
  if(p.practice!==undefined&&(own(p,'supportFor')||!validPracticeGoods(s,p)))throw Error('invalid professional practice goods');
  validateAssessmentTarget(s,t);validateHuntReport(s,t);validateSurveyReport(s,t);
  if(p.beastTraining!==undefined){
   const x=p.beastTraining,b=s.actors[x?.actor],trial=s.targets[x?.trial];
   if(!only(x,['actor','trial','material','feeding'])||own(x,'feeding')&&x.feeding!==true||!b?.wildlife||!b.agency||p.profession!=='beast-training'||!['apprentice','work'].includes(p.kind)||p.wage!==0||p.dc===0||!p.development?.skills.includes('handling')||!p.requiresKnowledge?.includes(s.wildSpecies[b.wildlife.species].fact)||x.trial!==undefined&&(!id(x.trial)||trial?.biologicalTrial?.actor!==x.actor||trial.location!==t.location||p.kind!=='work'||!p.requiresSkills.includes('handling')))throw Error('invalid beast training');
   if(x.feeding===true){
    const prey=provisionSpecies(s,x.actor);
    if(!prey||x.trial!==undefined||p.kind!=='work'||(p.cp??0)!==0||p.reputation!==0||!p.requiresSkills.includes('handling')||!p.requiresKnowledge.includes(s.wildSpecies[prey].fact)||!id(x.material)||s.goods?.items[x.material]?.kind!=='material'||!gathers().some(t0=>t0.goods.item===x.material&&t0.goods.harvest?.species===prey))throw Error('invalid beast provision');
   }else if(x.material!==undefined){
    const approach=!x.trial;
    if(!id(x.material)||s.goods?.items[x.material]?.kind!=='material'||!p.specialisation||approach&&(!b.wildlife.aggressive||p.specialisation!=='dangerous-beast-handling'||p.kind!=='work'||!p.requiresSkills.includes('handling'))||!gathers().some(t0=>t0.location===t.location&&t0.goods.item===x.material&&(approach?!!t0.goods.harvest&&t0.goods.harvest.species===(s.biospheres?.[regionAt(s,t.location)]?.diet?.[b.wildlife.species]?.prey??s.wildSpecies[b.wildlife.species].provisionPrey)&&p.requiresKnowledge.includes(s.wildSpecies[t0.goods.harvest.species].fact):s.wildSpecies[t0.goods.harvest?.species]?.family==='plant')))throw Error('invalid beast conditioning material');
   }
  }
  if(p.legacyHall!==undefined&&(!id(p.legacyHall)||!validLegacyHallTraining(s,t)))throw Error('invalid legacy hall training');
  if(p.mentor!==undefined){const m=p.mentor;if(p.kind!=='apprentice'||!only(m,['actor','fact','mastery','qualification'])||!s.actors[m.actor]?.agency||s.world?.facts[m.fact]?.kind!=='fact'||!masteryRequirements(d,m.mastery)||m.qualification!==undefined&&!d.qualifications.includes(m.qualification))throw Error('invalid apprenticeship mentor');}
  if(own(s.actors,p.employer)){
   const taught=[...new Set([...(p.skill?[p.skill]:[]),...(p.development?.skills??[])])];
   if(!taught.length||taught.some(skill=>!own(p.mentor.mastery,skill)))throw Error('invalid private tutor expertise');
  }
  if(p.kind==='qualify'&&p.wage!==0)throw Error('invalid qualification wage');
 }
}
// A named mentor opens an existing apprenticeship opportunity through
// voluntary, finite consent. No skill or native proof is awarded by dialogue.
const mentorAlive=(s,a)=>!!s.actors[a]?.living?.health.hp&&!s.lifecycles?.[a]?.death&&!s.reincarnations?.[a];
export function mentorships(s,a,at=s.time){
 const rs=[],closed=new Set(),used=new Set();
 for(const {result:r} of mentorshipHistory(s)){
  const x=r.social?.mentorship;
  if(r.success===true&&x){
   rs.push(x);
   if(x.kind==='withdrawn')closed.add(x.id);
  }
  if(r.occupation?.mentorship)used.add(r.occupation.mentorship);
  if(r.trainingMentorship?.id)used.add(r.trainingMentorship.id);
 }
 return rs.filter(x=>x.kind==='accepted'&&(x.student===a||x.mentor===a)).map(x=>({...x,status:used.has(x.id)?'completed':closed.has(x.id)||!mentorAlive(s,x.mentor)||!mentorAlive(s,x.student)?'withdrawn':at>=x.until?'expired':'active'}));
}
// A native lesson is an existing registered practice action, not a new
// profession or a second progression owner. Qualification is earned native
// evidence for the exact subject; broad rank or social rank alone is not enough.
export function nativeTeachingQuality(s,a,b){
 const student=s.actors[a],teacher=s.actors[b];
 if(!student||!teacher)return {kind:'native-mentor',factor:3};
 const shared=Object.entries(s.organisations??{}).filter(([id,o])=>o.members[a]&&o.members[b]&&student.knowledge.includes(o.entryFact??'fact-'+id)&&teacher.knowledge.includes(o.entryFact??'fact-'+id)&&(o.roles[o.members[b].role]?.rank??0)>(o.roles[o.members[a].role]?.rank??0));
 const family=shared.some(([id])=>s.world?.entities[id]?.kind==='noble-house'),institution=shared.some(([id,o])=>o.academy||o.circle||['sect','cultivation-sect','guild','order'].includes(s.world?.entities[id]?.kind));
 return {factor:family?5:institution?4:3,kind:family?'family-mentor':institution?'institutional-mentor':'native-mentor'};
}
// Voluntary method transmission remains an ordinary NPC aid decision.
// Membership changes the disposition threshold, not knowledge or consent.
export function nativeTransmissionPriority(s,teacher,student,owner){
 const a=s.actors[teacher],b=s.actors[student],person=a?.agency?.personality,relation=a?.agency?.relationships?.[student];
 if(!person||!relation||!mentorAlive(s,teacher)||!mentorAlive(s,student)||a.location!==b.location||relation.resentment>20)return 0;
 const m=s[owner]?.[teacher],n=s[owner]?.[student];if(!m||m.law!==n?.law)return 0;
 if(person.compassion>=65&&relation.trust>=40)return 70;
 const registry={martial:'martialLaws',arcane:'arcaneLaws',runic:'runicLaws',souls:'soulLaws',dimensional:'dimensionalLaws',transmutation:'transmutationLaws',covenant:'covenantLaws',mysticism:'mysticismLaws',divineFirmaments:'divineFirmamentLaws'}[owner];
 if(!s[registry]?.[m.law]?.groupedAptitude||person.compassion<50||person.compassion+person.diligence<110||(relation.fear??0)>30)return 0;
 const {factor}=nativeTeachingQuality(s,student,teacher);
 return factor===5&&relation.trust>=10?78:factor===4&&relation.trust>=20?74:0;
}
export function nativeLesson(s,a,b,t){
 const student=s.actors[a],teacher=s.actors[b];
 if(!student||!teacher?.agency||a===b||!mentorAlive(s,a)||!mentorAlive(s,b)||student.location!==t?.location||teacher.location!==t.location||!Object.keys(t).every(k=>['location','progress','affiliation','sponsorshipAccess','martial','soul','arcane','runic','dimensional','transmutation','covenant','mysticism','godhood'].includes(k)))return null;
 if(spiritProofLesson(s,a,b,t)){const instruction=nativeTeachingQuality(s,a,b);return {key:'covenant',rank:s.covenant[b].proofs.length,seconds:t.covenant.seconds,spiritProof:true,...instruction};}
 const specs=[['martial','martial','martialLaws'],['soul','souls','soulLaws'],['arcane','arcane','arcaneLaws'],['runic','runic','runicLaws'],['dimensional','dimensional','dimensionalLaws'],['transmutation','transmutation','transmutationLaws'],['covenant','covenant','covenantLaws'],['mysticism','mysticism','mysticismLaws'],['godhood','divineFirmaments','divineFirmamentLaws']];
 for(const [key,owner,registry] of specs){
  const p=t[key],m=s[owner]?.[a],n=s[owner]?.[b],l=s[registry]?.[p?.law];if(!p||!l?.groupedAptitude||m?.law!==p.law||n?.law!==p.law)continue;
  let proven=false,rank=0,manual,remaining;
  if(key==='martial'){
   rank=n.mc01?mcRealm(n):n.proofs.length;
   if(p.kind==='condition'){
    // A local proof need not cover the rest of the awakening work.
    proven=n.proofs.includes(p.subject);
    const taught=l.mc01?.proofPercent?n.training[p.subject]:l.benchmarks?.[p.subject];
    remaining=taught-(m.training?.[p.subject]??0);
   }
   if(p.kind==='refine-pathway'&&l.depth?.refinement[p.subject]){
    const required=l.mc01?.refinementDepthPercent&&m.mc01?meridianPracticeCap(l,m,p.subject):l.depth.refinement[p.subject];
    proven=(n.depth?.refined?.[p.subject]??0)>=required;remaining=required-(m.depth?.refined?.[p.subject]??0);
   }
   if(p.kind==='study-technique'){const technique=s.martialTechniques?.[p.subject];proven=n.depth?.techniques?.[p.subject]?.proven===true;manual=technique?.knowledge;remaining=technique?.benchmark-(m.depth?.techniques?.[p.subject]?.practice??0);}
  }else if(key==='soul'){
   rank=n.proofs.length;const subject=p.kind.slice(6);proven=['perception','resonance','refinement'].includes(subject)&&p.kind.startsWith('study-')&&m.proofs.length>=soulStudyStart(l,subject)&&n[subject]>=soulStudyRequired(l,m,subject)&&rank>m.proofs.length;if(proven)remaining=soulStudyRequired(l,m,subject)-(m[subject]??0);
  }else if(key==='arcane'){
   rank=n.circle+1;if(p.kind==='study-principle'){const required=l.principles[p.subject]?.study;proven=n.circle>=0&&!!required&&n.study[p.subject]===required;remaining=required-(m.study[p.subject]??0);}
   if(p.kind==='practice-spell'){const spell=s.arcaneSpells?.[p.subject];proven=!!spell&&n.spells[p.subject]?.proven===true;manual=spell?.manual;if(proven)remaining=spellPracticeRequired(l,spell)-(m.spells[p.subject]?.practice??0);}
  }else if(key==='runic'){
   rank=n.order;if(p.kind==='study-glyph'){const required=l.glyphs[p.subject]?.study;proven=!!required&&n.study[p.subject]===required;remaining=required-(m.study[p.subject]??0);}
   if(p.kind==='practice-pattern'){const pattern=s.runicPatterns?.[p.subject];proven=!!pattern&&Object.entries(s.runicArtifacts??{}).some(([id,v])=>v.proven&&(v.creator??v.owner)===b&&s.runicSites[id]?.pattern===p.subject);manual=pattern?.manual;if(proven)remaining=patternPracticeRequired(l,pattern)-(m.patterns[p.subject]??0);}
  }else if(['dimensional','transmutation','covenant'].includes(key)){
   rank=n.proofs.length;proven=p.kind==='study'&&!!l.studyRequirements?.[p.subject]&&n.study[p.subject]===l.studyRequirements[p.subject]&&rank>m.proofs.length;if(proven)remaining=l.studyRequirements[p.subject]-(m.study[p.subject]??0);
  }else if(key==='mysticism'){
   rank=n.proofs.length;const i=m.proofs.length;proven=p.kind==='study-liturgy'&&rank>i&&n.liturgy?.[i]===l.liturgyRequirements?.[i]&&!!l.liturgyRequirements?.[i]&&teacher.knowledge.includes(s.mysticismSites?.[p.site]?.fact);if(proven)remaining=l.liturgyRequirements[i]-(m.liturgy?.[i]??0);
  }else if(key==='godhood'){
   rank=n.proofs.length;const i=m.proofs.length;proven=p.kind==='refine-firmament'&&rank>i&&n.alignment?.[i]===l.alignmentRequirements?.[i]&&!!l.alignmentRequirements?.[i];if(proven)remaining=l.alignmentRequirements[i]-(m.alignment?.[i]??0);
  }
  if(!proven||manual&&(!teacher.knowledge.includes(manual)||!student.knowledge.includes(manual)))continue;
  const seconds=nativePreparationSeconds(key,l,p);
  if(prepareSponsoredTraining(s,a,t,seconds)?.reason)continue;
  const f=t.affiliation,o=s.organisations?.[f?.id],member=o?.members[a];
  if(f&&(!member||!f.roles.includes(member.role)||member.standing<(f.minimumStanding??-100)||!student.knowledge.includes(o.entryFact??'fact-'+f.id)))continue;
  // A higher standing or a family title never substitutes for native proof.
  // Shared known institutional membership supports a better lesson only
  // when the teacher occupies an actual senior role.
  const instruction=nativeTeachingQuality(s,a,b);
  // Instruction quality is additional to the exact demonstrated subject,
  // not a substitute for it. Compare advancement ONLY within this law;
  // no cross-system rank equivalence, inherited gift transfer or automatic
  // proof. The steep curricula reward depth of attained experience.
  const current=key==='martial'?!!l.mc01?.refinementDepthPercent:key==='arcane'||key==='runic'?!!l.masteryGrowth:key==='soul'?l.perception>=7200&&!!l.refinementRequirements:key==='dimensional'?l.studyRequirements?.orientation>=43200:key==='transmutation'?l.studyRequirements?.vital>=57600:key==='covenant'?l.studyRequirements?.communication>=28800:key==='mysticism'?l.liturgyRequirements?.[0]>=3600:l.alignmentRequirements?.[0]>=4800;
  const studentRank=key==='martial'&&m.mc01?mcRealm(m):key==='arcane'?m.circle+1:key==='runic'?m.order:m.proofs.length;
  if(current)instruction.factor+=Math.min(2,Math.max(0,Math.floor((rank-studentRank)/3)));
  if(!Number.isSafeInteger(remaining)||remaining<=0)continue;
  return {key,rank,seconds,remaining,...instruction};
 }
 return null;
}
export function prepareNativeMentorship(s,q,t,plans){
 const combined=t.cultivationAid?.lesson;
 if(plans.covenant?.spiritStep?.proof){
  const record=mentorships(s,q.actorId).find(x=>x.student===q.actorId&&x.target===q.targetId&&x.status==='active'&&x.native===true);
  if(!record)return null;
  const lesson=nativeLesson(s,q.actorId,record.mentor,t);
  if(combined||!lesson?.spiritProof||s.time+lesson.seconds>record.until)return {reason:'mentorship-unavailable'};
  plans.covenant.modifier+=lesson.factor;
  return {id:record.id,mentor:record.mentor,student:record.student,target:record.target,system:'covenant',factor:lesson.factor,proof:t.covenant.proof};
 }
 if(!Object.values(plans).some(x=>x?.gain>0||x?.studyGain>0))return combined?{reason:'mentorship-capability'}:null;
 const record=mentorships(s,q.actorId).find(x=>x.student===q.actorId&&(combined?x.id===combined:x.target===q.targetId)&&x.status==='active'&&x.native===true);
 if(!record)return combined?{reason:'mentorship-unavailable'}:null;
 let original=t;
 if(combined){
  original=s.targets[record.target];
  if(!original||original.cultivationAid)return {reason:'mentorship-unavailable'};
  const {cultivationAid,progress,...assisted}=t,{progress:originalProgress,...agreed}=original;
  // Consent covers the exact agreed practice, at its original location,
  // difficulty, duration and access. Only the student's ordinary aid differs.
  if(!isDeepStrictEqual(assisted,agreed))return {reason:'mentorship-capability'};
 }
 const lesson=nativeLesson(s,q.actorId,record.mentor,original),plan=lesson&&plans[lesson.key];
 if(!lesson||!plan||s.time+Math.max(lesson.seconds,plan.action.seconds)>record.until)return {reason:'mentorship-unavailable'};
 // Do not batch teacher time or multiply already-completed evidence. The
 // native owner provides the exact remaining workload; retain its costs.
 const field=plan.sustainedGainField??(lesson.key==='transmutation'||lesson.key==='covenant'?'studyGain':'gain'),remaining=Math.min(lesson.remaining,plan.sustainedRemaining??lesson.remaining);
 if(!Number.isSafeInteger(remaining)||remaining<=0||!Number.isSafeInteger(plan[field])||plan[field]<=0)return {reason:'mentorship-capability'};
 const quality=plan.trainingEnvironment?.factor??1;
 const suppressed=quality<1;
 plan[field]=Math.min(remaining,Math.floor(plan[field]*(suppressed?lesson.factor:Math.max(quality,lesson.factor)/quality)));
 if(!suppressed&&lesson.factor>=quality)plan.trainingEnvironment={kind:lesson.kind,factor:lesson.factor};
 // Preserve the native workload for the following ordinary material planner.
 // That planner deletes it after the single combined action; no batching.
 if(combined)plan.sustainedRemaining=remaining;
 else{
  plan.preparationRemaining=remaining;
  delete plan.sustainedRemaining;
 }
 return {id:record.id,mentor:record.mentor,student:record.student,target:record.target,system:lesson.key,factor:Math.max(quality,lesson.factor)};
}

function mentorQualified(s,t){
 const p=t.profession,m=p.mentor,a=s.actors[m.actor],c=a?.career?.[p.profession];
 return mentorAlive(s,m.actor)&&a.location===t.location&&a.knowledge.includes(m.fact)&&!!c&&methodReady(a,s.economy.professions[p.profession],c,p.skill)&&meetsMastery(c,m.mastery)&&(!m.qualification||c.qualifications.includes(m.qualification));
}
// A faculty member may consider a student's earned academic record as
// evidence of reliability, without changing their personal relationship.
// First-hand professional experience can also inform a private tutor.
function facultyConfidence(s,t,a,b){
 const f=t.affiliation,o=s.organisations?.[f?.id],student=o?.members[a],mentor=o?.members[b];
 if(!o?.academy||!student||student.role!==o.entryRole||!mentor||mentor.role===o.entryRole||student.standing<Math.max(3,f.minimumStanding??0))return 0;
 const c=s.actors[a].career?.[t.profession.profession];
 return c&&masteryValue(c,'research')>=20?Math.min(40,student.standing*10):0;
}
function localMentorshipOptions(s,a){
 const actor=s.actors[a];if(!actor.living?.health.hp)return [];
 const contextual=new Map(contextualConversations(s,a).map(x=>[x.npcId,x]));
 const active=new Set(mentorships(s,a).filter(x=>x.status==='active').map(x=>x.target));
 const nativeOptions=[],teachers=new Map(contextual);
 if(!actor.agency)for(const [targetId,t] of Object.entries(s.targets))if(t.social?.kind==='greet'&&!t.secret&&!t.opportunity&&t.location===actor.location&&s.actors[t.social.npc]?.location===actor.location&&s.actors[t.social.npc]?.agency)teachers.set(t.social.npc,{targetId,name:s.actors[t.social.npc].living.name});
 const nativeTargets=Object.entries(s.targets).filter(([id,t])=>!active.has(id)&&t.location===actor.location&&['martial','soul','arcane','runic','dimensional','transmutation','covenant','mysticism','godhood'].some(key=>t[key]));
 for(const [b,conversation] of teachers)for(const [targetId,t] of nativeTargets){
  if(active.has(targetId)||t.location!==actor.location)continue;
  const lesson=nativeLesson(s,a,b,t);if(lesson)nativeOptions.push({targetId,conversationTarget:conversation.targetId,mentor:b,name:conversation.name??s.actors[b].living.name,discipline:lesson.key,subject:t[lesson.key].subject??t[lesson.key].kind,seconds:lesson.seconds,fee:0,factor:lesson.factor});
 }
 return [...nativeOptions,...Object.entries(s.targets).flatMap(([targetId,t])=>{
  const m=t.profession?.mentor,f=t.affiliation,member=f&&s.organisations?.[f.id]?.members[a];
  if(!m||m.actor===a||t.secret||t.location!==actor.location||!actor.knowledge.includes(m.fact)||!t.profession.uses||!mentorQualified(s,t)||f&&(!member||!f.roles.includes(member.role)||member.standing<(f.minimumStanding??-100))||active.has(targetId))return [];
  const greeting=Object.entries(s.targets).find(([id,x])=>!id.startsWith('contextual-greet-')&&x.social?.kind==='greet'&&x.social.npc===m.actor&&!x.secret&&!x.opportunity);
  const conversation=contextual.get(m.actor),conversationTarget=greeting?.[0]??conversation?.targetId;
  const p=t.profession,method=s.economy.professions[p.profession].techniques?.[p.skill];
  const subject=method&&!actor.knowledge.includes(method.source)?{}:{skill:p.skill};
  return conversationTarget?[{targetId,conversationTarget,mentor:m.actor,name:conversation?.name??s.actors[m.actor].living.name,profession:p.profession,...subject,seconds:p.seconds,fee:p.fee}]:[];
 })];
}
export function prepareMentorshipDialogue(s,q,b,disposition,seconds){
 const p=q.inputs,a=q.actorId,other=s.actors[b],person=other.agency.personality;
 if(!['request-mentorship','withdraw-mentorship'].includes(p.purpose))return null;
 const reply=(outcome,text,mentorship)=>({outcome,dialogue:{speaker:a,npc:b,utterance:p.utterance,purpose:p.purpose,reply:text,...(p.purpose==='request-mentorship'?{lessonTarget:p.target}:{})},...(mentorship?{mentorship}:{})});
 if(p.purpose==='withdraw-mentorship'){
  const x=mentorships(s,a).find(x=>x.id===p.agreement&&x.status==='active'&&(x.student===b||x.mentor===b));
  if(!x)return {reason:'mentorship-unavailable'};
  const {status,...record}=x;return reply('withdrawn','I understand. We will not proceed with the lesson.',{...record,kind:'withdrawn'});
 }
 const t=s.targets[p.target],m=t?.profession?.mentor,native=nativeLesson(s,a,b,t);
 if(!native&&(!m||m.actor!==b||t.secret||t.location!==s.actors[a].location||!s.actors[a].knowledge.includes(m.fact)||!mentorQualified(s,t)||!t.profession.uses))return {reason:'mentorship-capability'};
 if(mentorships(s,a).some(x=>x.target===p.target&&x.status==='active'))return {reason:'mentorship-unavailable'};
 const f=t.affiliation,member=f&&s.organisations?.[f.id]?.members[a];
 if(f&&(!member||!f.roles.includes(member.role)||member.standing<(f.minimumStanding??-100)))return {reason:'organisation-access'};
 if(!(p.npcDecision??(disposition>=0&&disposition+(native?(nativeTeachingQuality(s,a,b).factor-3)*10:facultyConfidence(s,t,a,b)+professionalImpression(s,b,a,t.profession.profession))>=15+Math.floor(person.caution/4)&&person.compassion+person.diligence>=80)))return reply('declined',lessonReply(other.agency,a,false));
 const until=s.time+seconds+86400;if(!uint(until))return {reason:'overflow'};
 return reply('accepted',lessonReply(other.agency,a,true),{kind:'accepted',id:q.requestId,student:a,mentor:b,target:p.target,until,...(native?{native:true,system:native.key}:{})});
}
export function mentorshipGoals(s,a,development=[],developmentTargets={}){
 const actor=s.actors[a],n=actor.agency;if(!n)return [];
 const records=mentorships(s,a),out=records.flatMap(x=>{
  if(x.status!=='active'||x.student!==a||s.targets[x.target]?.location!==actor.location)return [];
  return [{id:'lesson-'+x.id,source:'social-obligation',intent:x.native?'cultivate-'+x.system:'apprentice',targetId:x.target,motive:'growth',priority:85,repeat:false,done:false}];
 });
 // Every independent practitioner can pursue an explicit learning goal
 // through a disclosed local teacher. The pupil chooses whom to approach
 // by inclination and history. Only the conversation can secure
 // finite consent. No new lesson, teacher or resource is fabricated.
 const spirit=s.spirits?.[a],freeSpirit=!!spirit?.lineage&&!spirit.artifact;
 if(spirit?.artifact)return out;
 const studyKinds={martial:['condition','refine-pathway','study-technique'],arcane:['study-principle','practice-spell'],runic:['study-glyph','practice-pattern'],soul:['study-perception','study-resonance','study-refinement'],dimensional:['study'],transmutation:['study'],covenant:['study'],mysticism:['study-liturgy'],godhood:['refine-firmament']};
 const explicit=new Set(n.goals.filter(g=>!g.done).map(g=>g.targetId));
 // Native progression already identifies useful, funded local exercises.
 // Its ordinary contextual targets can support a request before the first
 // session; the scheduler registers only the selected lesson with dialogue.
 const available=g=>s.targets[g.targetId]??(g.targetId.startsWith('native-training-')?developmentTargets[g.targetId]:undefined);
 const goals=[...n.goals,...development.filter(g=>(g.source==='native-development'||g.source==='livelihood'&&g.intent==='apprentice')&&available(g)&&!explicit.has(g.targetId))].flatMap(g=>{
  const t=available(g),m=t?.profession?.mentor;
  if(g.done||(g.nextAt??0)>s.time||g.requiresKnowledge&&!actor.knowledge.includes(g.requiresKnowledge)||t?.secret||t?.opportunity||t?.location!==actor.location||records.some(x=>x.student===a&&x.target===g.targetId&&x.status==='active'))return [];
  const proof=freeSpirit&&g.intent==='cultivate-covenant'&&t.covenant?.kind==='prove-spirit-form',trade=g.intent==='apprentice'&&m&&t.profession.uses&&actor.knowledge.includes(m.fact)&&meetsProfessionalRequirements(s,a,t.profession)&&(!t.profession.practice||n.livelihood||!preparePracticeBatch(s,a,t.profession.practice)?.reason)&&s.economy?.balances[a]-t.profession.fee>=(n.livelihood?.coinReserve??0);
  const key=g.intent.startsWith('cultivate-')?g.intent.slice(10):'',study=g.motive==='growth'&&studyKinds[key]?.includes(t[key]?.kind);
  return proof||trade||study?[{g,t,m,proof,trade,study}]:[];
 });
 if(!goals.length)return out;
 // Approach only present teachers with an available greeting. Prefer a
 // trusted or respected contact, retaining registry order among ties.
 const local=targetsAt(s,actor.location,'social').filter(([,v])=>{
  const b=v.social.npc;
  return v.social.kind==='greet'&&!v.secret&&!v.opportunity&&b!==a&&s.actors[b]?.agency&&s.actors[b].location===actor.location;
 });
 if(!local.length)return out;
 local.sort(([,x],[,y])=>mentorInterest(n,y.social.npc)-mentorInterest(n,x.social.npc));
 // A completed session is not a permanent ban on a further
 // request. Each new lesson still needs a fresh independent agreement.
 // A refusal, withdrawal or expired unused offer is not a completed
 // lesson and continues to block repeated autonomous solicitation.
 const lastRequest=new Map(),recordById=new Map(records.map(x=>[x.id,x]));
 for(const h of socialHistory(s)){
  const d=h.result?.social?.dialogue;
  if(d?.speaker!==a||d.purpose!=='request-mentorship'||!d.lessonTarget)continue;
  const key=JSON.stringify([d.npc,d.lessonTarget]),previous=lastRequest.get(key),revision=h.result.revision??0;
  if(previous&&previous.revision>revision)continue;
  const agreement=recordById.get(h.result.social.mentorship?.id);
  lastRequest.set(key,{revision,completed:agreement?.status==='completed'});
 }
 const known=new Set(Object.keys(n.relationships??{}));
 for(const factId of actor.knowledge){
  const fact=s.world?.facts[factId],e=s.world?.entities[fact?.entityId];
  if(fact?.kind==='fact'&&['person','spirit'].includes(e?.kind)){
   const links=e.links.filter(x=>x.kind==='actor'&&(e.kind==='person'||s.spirits?.[x.id]?.fact===factId));if(links.length===1)known.add(links[0].id);
  }
 }
 for(const {g,t,m,proof,trade,study} of goals){
  for(const [targetId,v] of local){
   const b=v.social.npc;
   const previous=lastRequest.get(JSON.stringify([b,g.targetId]));
   if(previous&&!((study||trade)&&previous.completed)||study&&(!known.has(b)||!seeksLesson(n,mentorInterest(n,b))))continue;
   if(proof||study?!nativeLesson(s,a,b,t):m.actor!==b||!mentorQualified(s,t))continue;
   const utterance=lessonRequest(n,b,previous?.completed,proof,trade);
   out.push({id:'seek-lesson-'+g.targetId,targetId,intent:'interact',inputs:{purpose:'request-mentorship',utterance,target:g.targetId},source:'social-obligation',motive:'growth',priority:Math.min(100,g.priority+10),repeat:false,done:false});
   break;
  }
 }
 return out;
}
export function prepareProfession(s,a,t,q,startedAt=s.time){
 const p=professionalTerms(t.profession);if(!p||p.kind!==q.intent)return {reason:'unsupported'};
 if(closedBusiness(s,p.employer))return {reason:'business-closed'};
 if(annihilatedLocation(s,t.location))return {reason:'world-annihilated'};
 if(!a.living||!own(s.economy.balances,q.actorId))return {reason:'career-unavailable'};
 const c=own(a.career,p.profession)?a.career[p.profession]:empty();
 if(!p.uses||!careerEligible(s,q.actorId,q.targetId)||!workshopReady(s,q)||own(p,'supportFor')&&!supportAvailable(s,q.actorId,p))return {reason:'job-unavailable'};
 let mentorship;
 if(p.mentor){
  const m=p.mentor;
  if(q.actorId===m.actor||!a.knowledge.includes(m.fact)||!mentorQualified(s,t))return {reason:'mentorship-capability'};
  // A calendar re-quote checks the same paid interval once. Withdrawal,
  // death, qualification and prior use are still checked at settlement.
  mentorship=mentorships(s,q.actorId,startedAt).find(x=>x.student===q.actorId&&x.mentor===m.actor&&x.target===q.targetId&&x.status==='active'&&startedAt+p.seconds<=x.until&&s.time<=x.until);
  if(!mentorship)return {reason:'mentorship-consent'};
 }
 if(p.legacyHall!==undefined&&!legacyHallAccess(s,q.actorId,t))return {reason:'legacy-hall-access'};
 const reason=professionalRequirementFailure(s,q.actorId,p);
 if(reason)return {reason};
 const hunt=prepareHuntReport(s,q,t);if(hunt?.reason)return hunt;
 const survey=prepareSurveyReport(s,q,t);if(survey?.reason)return survey;
 const assessment=prepareAssessment(s,q.actorId,t);if(assessment?.reason)return assessment;
 let conditioning;
 if(p.beastTraining){
  const x=p.beastTraining,b=s.actors[x.actor],r=b.agency.relationships[q.actorId],h=b.living.health;
  const bond=partyAgreements(s,q.actorId).find(v=>v.leader===q.actorId&&v.companion===x.actor&&partyCanSupport(s,v.id));
  if(a.living.origin!=='mortal'&&!isPersonified(a)||unpersonified(a)||!handleableBeast(s,x.actor)||b.location!==a.location||!h.hp||h.hp*2<h.maxHp||s.lifecycles?.[x.actor]?.death)return {reason:'beast-training-access'};
  const approach=!!x.material&&!x.trial&&!x.feeding;
  if((r?.fear??0)>(approach?40:20)||(r?.trust??0)-(r?.resentment??0)<0||!approach&&(b.wildlife.aggressive||x.trial)&&!bond)return {reason:'beast-training-willingness'};
  if(approach&&partyAgreements(s,x.actor).some(v=>v.companion===x.actor&&v.leader!==q.actorId))return {reason:'beast-training-willingness'};
  if(x.trial&&b.living.evidence?.some(e=>e.kind==='demonstrate'&&e.targetId===x.trial))return {reason:'beast-training-proved'};
  if(x.material){if(!approach&&!bond?.beastBond)return {reason:'beast-bond-required'};const feed=x.feeding?prepareBeastProvision(s,x.actor):null;if(feed?.reason)return feed;conditioning=prepareOwnedMaterial(s,q.actorId,x.material,feed?.amount??1);if(conditioning.reason)return conditioning;}
 }
 if(p.kind==='qualify'&&c.qualifications.includes(p.qualification))return {reason:'already-qualified'};
 if(p.practice){
  conditioning=preparePracticeBatch(s,q.actorId,p.practice,conditioning);
  if(conditioning.reason)return conditioning;
 }
 const b=s.economy.balances,worker=b[q.actorId],employer=b[p.employer];
 const pay=professionalPay(s,q.actorId,p);
 const fee=p.fee-(survey?.feeShare??0),wage=pay.wage-(survey?.wageShare??0);
 if(worker<fee||employer<pay.wage)return {reason:'funds'};
 if(worker-fee>Number.MAX_SAFE_INTEGER-wage||employer>Number.MAX_SAFE_INTEGER-p.fee)return {reason:'overflow'};
 // Only skills actually exercised by this task contribute; newly learned
 // skills cannot grant precision before they are acquired and mastered.
 const relevantSkills=[...new Set([...p.requiresSkills,...Object.keys(p.minimumMastery??{}),...(p.development?.skills??[]),...(p.skill?[p.skill]:[])])];
 const key=workSpecialisation(s,p),approach=key&&professionalApproach(s,q.actorId,p.profession,key);
 const modifier=professionalPrecision(a,s.economy.professions[p.profession],c,relevantSkills)+(approach?.precision??0);
 const cost=p.cost+(approach?.extraCost??0);
 if(!uint(cost))return {reason:'overflow'};
 return {p,pay,assessment,modifier,...(approach?{approach}:{}),...(conditioning?{conditioning}:{}),...(mentorship?{mentorship:mentorship.id}:{}),...(hunt?{hunt}:{}),...(survey?{survey}:{}),action:{cost,seconds:p.seconds,dc:p.dc}};
}
export function applyProfession(s,q,plan,success,resolution={}){
 const {p}=plan,a=s.actors[q.actorId],balances=s.economy.balances;
 const totalWage=success?plan.pay.wage:0,share=plan.survey?.companion?plan.survey:null,partnerWage=success?(share?.wageShare??0):0,partnerFee=share?.feeShare??0;
 const wage=totalWage-partnerWage,fee=p.fee-partnerFee;
 balances[q.actorId]+=wage-fee;balances[p.employer]+=p.fee-totalWage;
 if(share)balances[share.companion]+=partnerWage-partnerFee;
 s.targets[q.targetId].profession.uses--;
 recordPaidShift(s,q,p,success);
 // An incidental shift does not give the helper a new profession or training.
 if(own(p,'supportFor'))return {profession:p.profession,coinDelta:wage-fee,reputation:0};
 const career=a.career??={},c=career[p.profession]??=empty();
 const before=practiceSnapshot(s,q.actorId,p.profession);
 const technique=s.economy.professions[p.profession].techniques?.[p.skill];
 const learnedTechnique=!!technique&&success&&!c.skills.includes(p.skill);
 // Only a completed, successful and consented lesson transmits a new source.
 if(learnedTechnique&&plan.mentorship&&!a.knowledge.includes(technique.source))a.knowledge.push(technique.source);
 if(success){if(p.skill&&!c.skills.includes(p.skill))c.skills.push(p.skill);if(p.qualification)c.qualifications.push(p.qualification);c.reputation=Math.max(-100,Math.min(100,c.reputation+p.reputation));}
 const teacher=plan.mentorship?s.actors[p.mentor.actor].career?.[p.profession]:null;
 const mentorMastery=teacher&&p.development?Object.fromEntries(p.development.skills.filter(k=>teacher.skills.includes(k)).map(k=>[k,masteryValue(teacher,k)])):undefined;
 const growth=p.development?advanceMastery(c,p.development.skills,p.development.challenge,a,s.economy.professions?.[p.profession],s,{...resolution,success,application:professionalApplication(p),seconds:p.seconds,instructed:!!plan.mentorship,mentorMastery,firstUse:k=>freshWork(s,q.actorId,p,k)}):null;
 if(plan.mentorship){
  const mentor=s.actors[p.mentor.actor].agency;
  mentor.memory.push({revision:s.revision,time:s.time,actorId:q.actorId,targetId:q.targetId,intent:q.intent,outcome:success?'lesson-taught':'lesson-attempted'});
 }
 const assessment=applyAssessment(s,q,plan.assessment,success);
 const supplies=plan.conditioning?applyPracticeBatch(s,q.actorId,plan.conditioning,success):{};
 const beastTraining=success&&p.beastTraining?recordBeastTraining(s,q,p.beastTraining):null;
 return {...(success&&technique?{technique:{skill:p.skill,name:technique.name,learned:learnedTechnique}}:{}),...practiceChanges(s,q.actorId,p.profession,before,growth,success?q.targetId:null),...(plan.mentorship?{mentorship:plan.mentorship}:{}),...(p.legacyHall?{legacyHall:p.legacyHall}:{}),...(success&&plan.hunt?{huntReport:plan.hunt.target}:{}),...(success&&plan.survey?{surveyReport:plan.survey}:{}),...(assessment?{assessment}:{}),...(beastTraining?{beastTraining}:{}),...supplies,...(growth?{mastery:growth}:{}),...(!success&&Object.keys(growth??{}).length?{learningFromFailure:true}:{}),actorId:q.actorId,targetId:q.targetId,profession:p.profession,...(plan.approach?{approach:plan.approach}:{}),coinDelta:wage-fee,...(success&&plan.pay.bonus?{bonus:plan.pay.bonus}:{}),...(share?{companionCoinDelta:partnerWage-partnerFee}:{}),...(success&&p.qualification?{qualification:p.qualification}:{}),...(success&&p.skill?{skill:p.skill}:{}),reputation:c.reputation};
}
// Capture eligibility before a demonstration reveals facts or a new skill.
export function practiceSnapshot(s,actorId,profession){
 const a=s.actors[actorId],c=a.career?.[profession]??empty(),d=s.economy.professions[profession];
 return {standing:professionalStanding(s,actorId,profession,c),
  locked:Object.keys(d.specialisations??{}).filter(key=>!eligibleSpecialisation(a,d,c,key))};
}
export function practiceChanges(s,actorId,profession,{standing:before,locked},growth,current){
 const a=s.actors[actorId],c=a.career?.[profession]??empty(),d=s.economy.professions[profession];
 const degrees=Object.fromEntries(Object.entries(growth??{}).flatMap(([k,v])=>{const before=skillDegree(v.before),after=skillDegree(v.after);return before?.degree===after?.degree?[]:[[k,{before:before?.name??null,after:after.name}]];}));
 const after=professionalStanding(s,actorId,profession,c,current);
 const unlocked=locked.filter(key=>eligibleSpecialisation(a,d,c,key));
 const gained=after.recognitions?.filter(x=>!before.recognitions?.includes(x));
 return {...(unlocked.length?{newSpecialisations:unlocked}:{}),...(gained?.length?{newRecognitions:gained}:{}),...(before.title!==after.title?{title:after.title}:{}),...(Object.keys(degrees).length?{skillDegrees:degrees}:{})};
}
// An experiment exercises existing skills. Its result can disclose a source,
// never the new technique itself, a qualification, wages or an extra turn.
export function validResearchPractice(s,p){
 const d=own(s.economy?.professions,p?.profession)?s.economy.professions[p.profession]:null;
 return !!d&&only(p,['profession','skills','challenge','minimumMastery'])&&id(p.profession)&&list(p.skills)&&p.skills.length>0&&
  p.skills.every(k=>d.skills.includes(k))&&uint(p.challenge)&&p.challenge>=10&&p.challenge<=100&&
  (p.minimumMastery===undefined||masteryRequirements(d,p.minimumMastery)&&Object.keys(p.minimumMastery).every(k=>p.skills.includes(k)));
}
export function prepareResearchPractice(s,actorId,p){
 const a=s.actors[actorId],c=a.career?.[p.profession],d=s.economy.professions[p.profession];
 if(!c||p.skills.some(k=>!c.skills.includes(k))||!meetsMastery(c,p.minimumMastery))return {reason:'professional-capability'};
 return {modifier:professionalPrecision(a,d,c,p.skills),before:practiceSnapshot(s,actorId,p.profession)};
}
export function applyResearchPractice(s,q,plan,success,resolution){
 const context=s.targets[q.targetId].context,{profession,skills,challenge}=context.research.practice;
 const actorId=q.actorId,a=s.actors[actorId],c=a.career[profession],d=s.economy.professions[profession];
 const mastery=advanceMastery(c,skills,challenge,a,d,s,{...resolution,success,seconds:context.seconds,application:'research:'+context.successFacts[0]});
 return {actorId,targetId:q.targetId,profession,mastery,...practiceChanges(s,actorId,profession,plan.before,mastery,success?q.targetId:null),
  ...(!success&&Object.keys(mastery).length?{learningFromFailure:true}:{})};
}
// Other systems may require a named credential without owning professional advancement.
export function validateCredential(s,r){
 if(!rec(r)||!id(r.profession)||!id(r.qualification)||!own(s.economy?.professions,r.profession)||!s.economy.professions[r.profession].qualifications.includes(r.qualification))throw Error('invalid credential requirement');
}
export function hasCredential(a,r){return own(a.career,r.profession)&&a.career[r.profession].qualifications.includes(r.qualification);}
export function careerView(s,actorId,withHistory=true){
 if(!own(s.economy?.balances,actorId))return {};
 const history=withHistory?professionalHistory(s,actorId):{};
 const career=Object.entries(s.actors[actorId].career??{}).map(([profession,c])=>{
  const d=s.economy.professions[profession],a=s.actors[actorId],awards=artisanAwards(s,actorId,profession);
  const techniques=professionalTechniques(s,actorId,profession),completed=completedCommissions(s,actorId,profession);
  return {profession,...(own(history,profession)?{history:history[profession]}:{}),...(completed?{completedCommissions:completed}:{}),...professionalStanding(s,actorId,profession,c),...(techniques.length?{techniques}:{}),skills:[...c.skills],qualifications:[...c.qualifications],reputation:c.reputation,
   ...(awards.length?{distinctions:awards}:{}),...(c.mastery?{mastery:{...c.mastery}}:{}),
   skillDegrees:Object.fromEntries(c.skills.map(k=>[k,skillProgress(c,k,steepMastery(s))])),
   ...(d.specialisations?{specialisations:Object.keys(d.specialisations).filter(k=>eligibleSpecialisation(a,d,c,k))}:{})};
 });
 const agreements=mentorships(s,actorId),lessons=localMentorshipOptions(s,actorId);
 return {coins:s.economy.balances[actorId],...(s.economy.currencyUnit?{currencyUnit:s.economy.currencyUnit}:{}),career,...(agreements.length?{mentorships:agreements}:{}),...(lessons.length?{mentorshipOptions:lessons}:{})};
}
