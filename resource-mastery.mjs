// Resource handling belongs to the practitioner. Native owners still hold
// every reserve, vessel, substrate, proof, pact and permission.
import {nativeHistory} from './campaign-history.mjs';
import {progress,skillStage,timedAction} from './skill-practice.mjs';
import {architectureCondition} from './native-trauma.mjs';
import {meridianRefinementBenchmark} from './martial-mc01.mjs';
import {maxCoherence} from './soul-refinement.mjs';
import {patternPracticeRequired} from './runic-refinement.mjs';
import {energyPayment} from './energy-behaviour.mjs';
import {pastPractice,releaseSkill} from './resource-biography.mjs';

// In each discipline the five practices cover flow, precision, refinement,
// concentration and coordination. Keys are scoped to their own discipline.
export const resourceSkills=Object.freeze({
 martial:Object.freeze({circulation:'Vital circulation',control:'Meridian control',purification:'Vital purification',compression:'Vital compression',reinforcement:'Body reinforcement'}),
 arcane:Object.freeze({circulation:'Mana circulation',weaving:'Spell weaving',purification:'Mana purification',compression:'Mana compression',parallel:'Parallel casting'}),
 soul:Object.freeze({resonance:'Soul resonance',pressure:'Soul pressure',cohesion:'Identity cohesion',condensation:'Essence condensation',division:'Divided awareness'}),
 runic:Object.freeze({transfer:'Charge transfer',inscription:'Inscription precision',harmonisation:'Lattice harmonisation',concentration:'Charge concentration',activation:'Coordinated activation'}),
 dimensional:Object.freeze({resonance:'Spatial resonance',coordinates:'Coordinate control',alignment:'Spatial alignment',compression:'Spatial compression',anchoring:'Spatial anchoring'}),
 transmutation:Object.freeze({metabolism:'Metabolic control',cellular:'Cellular precision',compatibility:'Tissue compatibility',concentration:'Genesis charge concentration',adaptation:'Adaptive integration'}),
 covenant:Object.freeze({resonance:'Covenant resonance',synchronisation:'Spirit synchronisation',harmony:'Pact harmony',concentration:'Resonance concentration',communion:'Spirit communion'}),
 mysticism:Object.freeze({channeling:'Sacred channeling',invocation:'Invocation precision',consecration:'Ritual consecration',concentration:'Sacred charge concentration',devotion:'Devotional practice'})
});

// One default lesson per action. Other listed techniques can be deliberately
// isolated during the same paid work. No credit for surveying a reserve,
// exchanging offers, declining consent, dismissals, idling or waiting.
const lessons=new Map();
function teach(system,options,...kinds){
 const keys=options.split(' ');
 if(!keys.every(k=>Object.hasOwn(resourceSkills[system],k)))throw Error('invalid resource skill');
 for(const kind of kinds)lessons.set(system+'/'+kind,Object.freeze(keys));
}
teach('martial','circulation control purification compression','circulate','open-pathway','open-linked-pathways');
teach('martial','control circulation reinforcement','study-technique','prove-technique','open-gate','prove-network','prove-aura','manifest-intent');
teach('martial','purification control circulation compression','refine-pathway','restore-meridian','restore-structure');
teach('martial','compression purification control','form-chamber','form-dantian','condense-vital','form-vital-core');
teach('martial','reinforcement control compression circulation','reinforce','advance-embodiment','integrate-physique','advance-apex','raise-aura','raise-domain','raise-personal-blades','refine-personal-blades','develop-personal-blades','mature-personal-blades');

teach('arcane','circulation weaving purification compression','circulate','open-structure','integrate-circuit');
teach('arcane','weaving purification parallel compression','study-principle','weave-spell','practice-spell','prove-spell');
teach('arcane','purification circulation weaving','stabilize','refine-spell','attune-field','restore-circuit');
teach('arcane','compression weaving circulation','advance-circle','form-mana-barrier','reweave-mana-barrier','bind-realm','forge-personal-law','unify-law');
teach('arcane','parallel weaving circulation','sustain-spell','raise-release','raise-domain','raise-world','coordinate-projection','divide-projection','develop-projection','evolve-release','evolve-domain','mature-manifestation');

teach('soul','resonance cohesion condensation pressure division','meditate','study-resonance','resonate');
teach('soul','pressure resonance division','study-perception','perceive','raise-soul-ward');
teach('soul','cohesion resonance pressure','stabilize','fortify','open-structure','mend-identity','integrate-identity','restore-soul-anchor','true-soul','undying-soul','anchor-existence','unify-origin');
teach('soul','condensation cohesion resonance','study-refinement','gather-essence','condense','core','palace','refine');
teach('soul','division cohesion pressure','projection','incarnation','multiplicity','project-soul','incarnate-soul','split-soul','dominion','raise-soul-domain','prove-sovereignty','bind-world','trace-astral');

teach('runic','transfer concentration harmonisation activation','charge-core','link-core','transfer-charge','route-charge','enterprise-charge','bridge-charge');
teach('runic','inscription harmonisation activation','study-glyph','draft-pattern','inscribe','foundry-inscribe','inscribe-personal-threshold');
teach('runic','harmonisation inscription transfer','calibrate-artifact','repair-artifact','link-realm');
teach('runic','concentration inscription transfer harmonisation activation','practice-pattern');
teach('runic','activation transfer inscription','commission-construct','raise-personal-lattice','advance-order','activate-formation','establish-formation','arm-personal-formation','raise-authority','develop-personal-lattice','evolve-personal-lattice');

teach('dimensional','resonance alignment compression','recover','open-position','open-lattice-batch');
teach('dimensional','coordinates alignment anchoring compression','study','navigate','traverse','cross-rift','realmwalk','cross-world-corridor','weave-world-corridor');
teach('dimensional','alignment resonance anchoring','stabilize','restore-lattice');
teach('dimensional','compression coordinates anchoring','raise-boundary','assert-spatial-authority','form-pocket','form-inner-world','shape-pocket-aperture','raise-world-boundary');
teach('dimensional','anchoring alignment coordinates','attune-anchor','establish-sanctuary','manifest-spatial-mark','develop-spatial-mark','establish-dominion');

teach('transmutation','metabolism compatibility concentration','generate-charge','regulate','open-position','open-genesis-batch','convert-vital');
teach('transmutation','cellular compatibility adaptation','study','reconstruct-tissue','restore-organ','modify-organ','regrow-organ','replace-organ','treat-genesis-tissue','treat-genesis-organ');
teach('transmutation','compatibility metabolism cellular','attune','integrate-systems','restore-genesis-core','align-genesis-pair');
teach('transmutation','concentration compatibility metabolism','refine-constitution','imprint-heredity');
teach('transmutation','adaptation cellular metabolism','activate-adaptation','activate-metamorphosis','reconstruct-species','grow-renewal-form','develop-personal-form','use-personal-form','form-biosphere','unify-primordial');

teach('covenant','resonance harmony concentration','resonate','open-position','open-nexus-batch');
teach('covenant','synchronisation harmony communion','study','attune-spirit','prove-spirit-form');
teach('covenant','harmony resonance synchronisation','regulate','seal-pact','restore-nexus','align-nexus-pair','integrate-spirit');
teach('covenant','concentration resonance synchronisation','contribute-resonance');
teach('covenant','communion synchronisation harmony','receive-communion','evolve-spirit','project-spirit','embody-spirit','transform-spirit','perform-spirit-service');

teach('mysticism','channeling consecration concentration devotion invocation','prepare-rite','form-vessel','restore-sacred-vessel');
teach('mysticism','invocation devotion consecration','study-liturgy','benediction','manifest');
teach('mysticism','consecration invocation channeling','consecrate','sanctify','consecrate-votive','link-sanctum');
teach('mysticism','concentration invocation devotion','establish-domain','perform-miracle','restore-injury','incarnate','seal-theophany');
teach('mysticism','devotion channeling invocation','commune');

const systems=Object.keys(resourceSkills);
const options=(system,kind)=>typeof kind==='string'?lessons.get(system+'/'+kind):undefined;
export const resourceLesson=(system,kind)=>options(system,kind)?.[0];
export function focusOptions(t){
 const system=systems.find(k=>t?.[k]?.kind);
 return options(system,t?.[system]?.kind)??[];
}
export function validFocus(t){
 const f=t?.resourceFocus;
 return !!f&&Object.keys(f).length===2&&typeof f.system==='string'&&Object.hasOwn(resourceSkills,f.system)&&
  options(f.system,t[f.system]?.kind)?.includes(f.skill)===true;
}

const receipt={martial:'cultivation',arcane:'arcaneCultivation',soul:'soulCultivation',runic:'runicCultivation',
 dimensional:'dimensional',transmutation:'transmutation',covenant:'covenant',mysticism:'mysticism'};
const owner=(s,a,k)=>s[k==='soul'?'souls':k]?.[a];
const active=(k,m)=>m&&(k==='martial'?m.awake:k==='arcane'?m.circle>=0:k==='runic'?m.order>=0:m.proofs?.length);
function produced(system,r,x){
 switch(x.kind){
  case 'reinforce':return x.vitalDelta<0;
  case 'circulate':return (system==='martial'?x.vitalDelta:r.manaDelta)>0;
  case 'meditate':return x.suDelta>0;
  case 'charge-core':case 'enterprise-charge':case 'prepare-rite':case 'route-charge':case 'transfer-charge':return x.chargeDelta>0;
  case 'repair-artifact':return x.integrityDelta>0;
  case 'recover':return x.sruDelta>0;
  case 'generate-charge':case 'convert-vital':return x.gcuDelta>0;
  case 'resonate':return system==='soul'||x.cruDelta>0;
  case 'regulate':return x.strainDelta<0;
  case 'stabilize':return system==='soul'?x.suDelta<0:system==='arcane'||x.strainDelta<0||x.integrityDelta>0;
  case 'study-liturgy':return x.liturgyGain>0;
  case 'study-technique':case 'practice-spell':case 'practice-pattern':return x.practiceDelta>0;
  case 'refine-pathway':return x.refinementDelta>0;
  case 'gather-essence':return x.essenceDelta>0;
  default:return !x.kind.startsWith('study')||x.studyDelta>0;
 }
}

// Store successful handling in 1/200-second units until the final division.
// An old receipt without an ambient reading keeps its original neutral rate.
// Conditions at the current location never reprice earlier training.
const scale=200;
const rate=density=>Number.isSafeInteger(density)?Math.max(160,Math.min(250,100+density)):scale;

// Reserve top-ups and strain relief are repeatable. Study can involve
// several minutes of active work. A practical exercise integrates several
// skills, and a completed proof tests the whole method in a single act.
// A proof is an individual native action and can never be batched.
const routine=new Set(['circulate','meditate','charge-core','enterprise-charge','recover','generate-charge','prepare-rite','regulate','stabilize']);
const basic=(system,kind)=>routine.has(kind)||system==='covenant'&&kind==='resonate';
const theory=kind=>kind==='study'||kind.startsWith('study-')&&kind!=='study-technique';
const repeatable=(system,kind)=>basic(system,kind)||theory(kind);
const proofWork=new Set(['prove-technique','prove-network','prove-aura','form-dantian','condense-vital','form-vital-core','advance-embodiment','advance-apex',
 'prove-spell','advance-circle','integrate-circuit','forge-personal-law','unify-law','fortify','core','palace','refine','multiplicity','prove-sovereignty',
 'advance-order','link-realm','form-inner-world','establish-dominion','integrate-systems','imprint-heredity','reconstruct-species','unify-primordial',
 'seal-pact','prove-spirit-form','evolve-spirit','integrate-spirit','form-vessel','seal-theophany']);
function lessonSeconds(system,kind,seconds,n=1){
 if(basic(system,kind))return Math.min(seconds,60*n);
 if(proofWork.has(kind))return 3*Math.max(120,Math.min(seconds,300));
 return Math.min(seconds,300*n)*(theory(kind)?1:2);
}

// One practical application trains the practitioner's own handling skill,
// not all skills touched by the technique. The existing energy owner has
// already excluded borrowed payments, prepaid effects and mixed orders.
function practicalLesson(a,q,r,use){
 const {actorId,system,paid,available}=use;
 if(a!==actorId||q&&q.actorId!==a||!Object.hasOwn(releaseSkill,system)||!r.success||r.elapsed<=0||
    r.resourceFocus||r.sustained||!Number.isSafeInteger(paid)||paid<1||!Number.isSafeInteger(available)||
    paid>available||energyPayment(r,system)!==paid)return;
 // Releasing a large share in a short time can be a demanding exercise.
 // Cap the extra credit by the real payment as well as its share so an
 // almost empty vessel cannot promote a one-unit trick to a major feat.
 const seconds=Math.min(60,r.elapsed)+Math.min(4*paid,Number(120n*BigInt(paid)/BigInt(available)));
 const skill=releaseSkill[system];
 return {system,skill,key:system+'/'+skill,completed:seconds*scale,failed:0};
}

// Practice is derived from the same attributed, closed journal that powers
// ordinary skills. Count completed work only, never the requested skip.
// Short drills pool before rounding. A protracted action remains one lesson.
function earnedLesson(s,a,q,r,t,use){
 if(r?.status!=='committed'||typeof r.success!=='boolean'||!timedAction(r)||
    r.nativeExchange?.interrupted||r.combat?.interrupted)return;
 if(!q?.intent?.startsWith('cultivate-'))return use&&practicalLesson(a,q,r,use);
 if(q.actorId!==a||use)return;
 const system=q.intent.slice(10);
 if(!Object.hasOwn(receipt,system))return;
 const p=t?.[system],x=r[receipt[system]];
 if(!p||!x||!p.law||p.law!==owner(s,a,system)?.law||x.kind!==p.kind||x.success!==r.success||
    x.subject!==undefined&&p.subject!==undefined&&x.subject!==p.subject)return;
 const f=r.resourceFocus;
 if(f!==undefined&&(f?.system!==system||!validFocus({...t,resourceFocus:f})))return;
 const skill=f?.skill??resourceLesson(system,p.kind);
 if(!skill||!(r.success?produced(system,r,x):Number.isInteger(r.roll)&&r.roll>=1&&r.roll<=20))return;
 const n=r.sustained===undefined?1:r.sustained?.sessions;
 if(!Number.isSafeInteger(n)||n<1||r.sustained&&(!r.success||!Number.isSafeInteger(r.sustained.requested)||n>r.sustained.requested))return;
 const gaps=r.sustained?.intervals??0;
 if(!Number.isSafeInteger(gaps)||gaps<0||gaps>=r.elapsed||r.elapsed-gaps<n||n>1&&proofWork.has(p.kind))return;
 const paid=(r.success?lessonSeconds(system,p.kind,r.elapsed-gaps,n):Math.min(r.elapsed,60))*(f?2:1);
 const completed=r.success?paid*rate(r.aetherDensity):0;
 return {system,skill,key:system+'/'+skill,completed,drills:repeatable(system,p.kind)?completed:0,failed:r.success?0:paid};
}
function addLesson(e,x){
 return {completed:(e?.completed??0)+x.completed,drills:(e?.drills??0)+(x.drills??0),failed:(e?.failed??0)+x.failed};
}
function collect(s,a,h,totals){
 const q=h.encounterAction;
 const x=earnedLesson(s,a,q,h.result,s.targets?.[q?.targetId],h.energyUse);
 if(x)totals.set(x.key,addLesson(totals.get(x.key),x));
}

// Only calendar/read-local arrays retain their cursor. A standalone read,
// replacement journal or draft supplies a fresh list, as in skill-practice.
const cursors=new WeakMap();
function experience(s,a){
 const events=nativeHistory(s,a);
 const cursor=cursors.get(events)??{through:0,totals:new Map(),accounts:[]};
 while(cursor.through<events.length){
  const h=events[cursor.through++];
  if(h.result.world)cursor.accounts.push(h);
  else collect(s,a,h,cursor.totals);
 }
 if(events.length)cursors.set(events,cursor);
 return cursor;
}
export const activeResource=(s,id,k)=>!!(Object.hasOwn(resourceSkills,k)&&active(k,owner(s,id,k))&&s[k+'Laws']?.[owner(s,id,k).law]);
export function resourceHistory(s,id,system){
 if(activeResource(s,id,system))return pastPractice(s,id,system,experience(s,id).accounts);
}
// A proven foundation can demonstrate competence without any remembered
// lessons. Match each skill to specific retained work. No level/rank,
// age, current reserve, temporary boon or mere enrollment earns a floor.
// Expert and Master always need direct experience of this particular skill.
const countStage=(n,first,second,third)=>n>=third?3:n>=second?2:n>=first?1:0;
// A single local projection feeds both competence and structural quality.
// Do not retain these counts across wear, learning, or a different draft.
function retainedWork(s,system,m,l){
 if(system==='martial'){
  // Use the first native benchmark. Merely touching a meridian does not
  // qualify, and a deeper target acquired later cannot undo completed work.
  let refined=0;
  for(const [id,n] of Object.entries(m.depth?.refined??{})){
   if(l.depth?.refinement?.[id]&&n>=meridianRefinementBenchmark(l,id,7))refined++;
  }
  return {refined};
 }
 if(system==='runic'){
  let practised=0,mastered=0,cores=0,compound=0,linked=0;
  for(const [id,n] of Object.entries(m.patterns??{})){
   if(!(n>0))continue;
   practised++;
   const p=s.runicPatterns?.[id];
   if(!p||!(n>=patternPracticeRequired(l,p)))continue;
   mastered++;
   if(p.core)cores++;
   if(p.glyphs?.length>=3)compound++;
   if(p.glyphs?.filter(k=>l.glyphs?.[k]?.kind==='root').length>=2)linked++;
  }
  return {practised,mastered,cores,compound,linked};
 }
}
function demonstrated(system,m,work){
 const proof=(...ids)=>ids.filter(id=>m.proofs?.includes(id)).length;
 const proven=entries=>Object.values(entries??{}).filter(v=>v.proven&&v.practice>0).length;
 switch(system){
  case 'martial':{
   const chambers=m.mc01?.chambers?.length??0;
   return {circulation:countStage(m.open?.length,8,72,216),
    control:countStage(proven(m.depth?.techniques),1,4,8),
    purification:countStage(work.refined,4,36,144),
    compression:chambers?m.mc01?.core?3:m.mc01?.condensed?2:1:0,
    reinforcement:countStage(m.mc01?.embodiment?.length,1,3,5)};
  }
  case 'arcane':
   return {circulation:countStage(m.open?.length,6,26,51),weaving:countStage(proven(m.spells),1,4,8),
    purification:countStage(m.middle?.refined?.length,1,3,6),
    compression:countStage(m.advanced?.integrated?.length,1,3,5),
    parallel:countStage(m.middle?.sustainProofs?.length,1,3,6)};
  case 'soul':
   return {resonance:proof('resonate','dominion','world-soul'),pressure:proof('perceive','palace','sovereign-soul'),
    cohesion:proof('fortify','refine','true-soul'),condensation:proof('condense','core','palace'),
    division:proof('projection','incarnation','multiplicity')};
  case 'runic':{
   const {mastered,cores,compound,linked}=work;
   return {inscription:countStage(mastered,1,4,8),transfer:countStage(cores,1,3,6),
    concentration:countStage(cores,2,4,7),
    harmonisation:countStage(compound,1,3,6),activation:countStage(linked,1,3,6)};
  }
  case 'dimensional':
   return {resonance:proof('weave','passage','worldweaver'),coordinates:proof('orient','navigation','realmwalk'),
    alignment:proof('weave','rift','world-boundary'),compression:proof('fold','pocket','inner-world'),
    anchoring:proof('anchor','sanctuary','dominion')};
  case 'transmutation':
   return {metabolism:proof('attunement','integration','genesis'),cellular:proof('cellular','tissue','organ'),
    compatibility:proof('modification','integration','symbiosis'),concentration:proof('refinement','heredity','genesis'),
    adaptation:proof('adaptation','metamorphosis','species')};
  case 'covenant':
   return {resonance:proof('attunement','harmony','network'),synchronisation:proof('attunement','coordination','embodiment'),
    harmony:proof('harmony','refinement','integration'),concentration:proof('binding','projection','sovereignty'),
    communion:proof('communion','embodiment','transformation')};
  case 'mysticism':
   return {channeling:proof('Benediction','Sacred Vessel','Sacred Incarnation'),
    invocation:proof('Benediction','Divine Manifestation','Miracle Working'),
    consecration:proof('Sanctification','Sacred Domain','World Sanctum'),
    concentration:proof('Sacred Vessel','Sacred Domain','Divine Theophany'),
    devotion:proof('Intercession','Sacred Ministry','Transcendent Communion')};
 }
}

// A focused introductory lesson stays accessible. Each successive step
// needs four times the accumulated practice. Neither age nor realm can
// promote a practitioner. The demonstrated floor stops at Adept.
export const resourceSteps=Object.freeze([60,240,960,3840,15360,61440,245760,983040,3932160,15728640]);
const drillLimit=resourceSteps[3]*60*scale;
// The first Expert threshold of theory and routine work earns full
// credit. Thereafter four drill units equal one applied unit. Sum before
// rounding so order, grouping and pauses cannot change the award.
function credited({completed=0,drills=0}={}){
 return completed-3*Math.max(0,drills-drillLimit)/4;
}
function practice(key,label,e,floor=0,history){
 const completed=credited(e),{failed=0,drills=0}=e??{};
 // One minute of incidental handling is half a deliberate lesson. Preserve
 // odd practice points without admitting a fractional setback or bonus.
 const successes=Math.floor(completed/(60*scale))/2,setbacks=Math.floor(failed/120);
 // A failed drill is evidence of a difficulty. Until the practitioner
 // demonstrates a successful correction, setbacks alone yield no points.
 const credit=successes?Math.min(setbacks,Math.floor(successes)+1):0;
 // Earlier applications cannot convert live failures into extra lessons
 // or consume the drill allowance. No extra success is added to the log.
 const historical=history?.points[key]??0;
 const {practice,bonus:practiceBonus}=progress({successes:successes+historical/2,setbacks:credit},resourceSteps);
 const bonus=Math.max(floor,practiceBonus),next=resourceSteps[bonus]??null;
 return {skill:key,label,practice,bonus,next,stage:skillStage(bonus),nextStage:skillStage(bonus+1)??null,
  routineRate:drills>=drillLimit?25:100,
  ...(historical?{historical,...(history.estimated?.[key]?{estimated:true}:{})}:{}),
  ...(floor?{demonstrated:floor,demonstratedStage:skillStage(floor),practiceBonus,practiceStage:skillStage(practiceBonus)}:{}),
  successes,setbacks,towardPractice:(completed%(60*scale))/scale,practiceUnit:60};
}

// Project a single settled lesson against the actor's indexed journal.
// Only append the nameable milestone to their receipt. The receipt never
// supplies a bonus, and the journal cursor does not advance until commit.
export function recordResourcePromotion(s,q,t,r,use){
 const a=q.actorId;
 if(r.npcAction||!s.actors[a]||s.actors[a].controller==='world')return;
 const x=earnedLesson(s,a,q,r,t,use);
 if(!x||!active(x.system,owner(s,a,x.system)))return;
 const {system,skill}=x,label=resourceSkills[system][skill];
 const m=owner(s,a,system),l=s[system+'Laws']?.[m.law];
 if(!l)return;
 const {totals,accounts}=experience(s,a),e=totals.get(x.key),history=pastPractice(s,a,system,accounts);
 const {bonus}=practice(skill,label,addLesson(e,x),0,history);
 if(bonus>practice(skill,label,e,0,history).bonus&&bonus>(demonstrated(system,m,retainedWork(s,system,m,l))[skill]??0))
  r.resourcePromotion={system,skill,bonus};
}

// A sustained quote must stop before pricing any session at a stale stage.
// Each further success can also release previously capped setback credit.
export function resourcePracticeBoundary(s,actorId,system,kind,skill,seconds,density=100){
 const key=skill??resourceLesson(system,kind);
 if(!key||!Number.isSafeInteger(seconds)||seconds<1||!options(system,kind)?.includes(key))return Infinity;
 const m=owner(s,actorId,system),l=s[system+'Laws']?.[m?.law];
 if(!l||!active(system,m)||!s.actors?.[actorId])return Infinity;
 const {totals,accounts}=experience(s,actorId),evidence=totals.get(system+'/'+key);
 const floor=demonstrated(system,m,retainedWork(s,system,m,l))[key];
 const e=practice(key,resourceSkills[system][key],evidence,floor,pastPractice(s,actorId,system,accounts));
 if(!e.next)return Infinity;
 // For C completed points and F available setbacks the total is
 // C + min(F, floor(C/2) + 1). Both limits must reach the next threshold.
 const remaining=e.next-(e.historical??0);
 const required=Math.max(remaining-e.setbacks,Math.ceil((remaining-1)*2/3),1);
 const credit=required*60*scale-credited(evidence);
 // Invert the taper exactly, even when a single exercise straddles it.
 const left=Math.max(0,drillLimit-(evidence?.drills??0));
 const units=repeatable(system,kind)?credit+3*Math.max(0,credit-left):credit;
 return Math.ceil(units/(lessonSeconds(system,kind,seconds)*(skill?2:1)*rate(density)));
}

// Structural contributions come from the established native architecture,
// never from a broad level or the amount of fuel left in a reserve.
const percent=(n,d)=>Math.max(0,Math.min(100,Math.floor(100*n/d)));
const intact=(current,limit)=>limit>0&&Number.isFinite(current)?percent(current,limit):100;
function structure(s,a,k,m,l,work){
 const proof=name=>m.proofs?.includes(name);
 switch(k){
  case 'martial':{
   return {source:'Meridians and vital core',purity:Math.min(10,work.refined*2),
    density:(m.depth?.sea?10:0)+(m.mc01?.condensed?15:0)+(m.mc01?.core?15:0)};
  }
  case 'arcane':
   return {source:'Mana circuits and spell integration',purity:Math.min(10,(m.middle?.refined?.length??0)*2),
    density:(m.open?.includes('core')?10:0)+Math.min(30,(m.advanced?.integrated?.length??0)*10),
    condition:intact(m.stability,l.stability)};
  case 'soul':
   return {source:'Soul coherence and condensed essence',purity:(proof('fortify')?5:0)+(proof('refine')?5:0),
    density:(proof('condense')?20:0)+(proof('core')?20:0),
    condition:Math.min(intact(m.integrity,100),intact(m.coherence,l.traits?maxCoherence(s,a,l,m):100))};
  case 'runic':{
   // This rates handling of external charge, not the charge, durability,
   // permission or output of any particular artifact.
   return {source:'Practised patterns on external substrates',purity:Math.min(10,work.practised*2),
    density:Math.min(40,work.mastered*5)};
  }
  case 'dimensional':
   return {source:'Spatial lattice and anchors',purity:Math.min(10,(m.anchors?.length??0)*5),
    density:(proof('weave')?20:0)+(proof('fold')?20:0),
    condition:Math.min(intact(m.integrity,l.integrity),intact(l.strain-m.strain,l.strain))};
  case 'transmutation':
   return {source:'Integrated organs and genesis core',purity:Math.min(10,(m.integrated?.length??0)*5),
    density:(m.open?.includes('genesis-core')?10:0)+Math.min(30,(m.modifications?.length??0)*10),
    condition:intact(l.strain-m.strain,l.strain)};
  case 'covenant':
   return {source:'Nexus attunement and resonance strain',purity:(m.attuned?5:0)+(m.harmony?5:0),
    density:(m.open?.includes('core')?10:0)+(proof('communion')?10:0)+(proof('binding')?20:0),
    condition:intact(l.maxStrain-m.strain,l.maxStrain)};
  case 'mysticism':
   return {source:'Sacred vessel and practised liturgy',purity:Math.min(10,(m.liturgy??[]).filter(n=>n>0).length*2),
    density:(proof('Consecration')?10:0)+(m.vessel?30:0)};
 }
}

export function resourceProfile(s,actorId,system){
 if(!Object.hasOwn(resourceSkills,system)||!s.actors?.[actorId])return;
 const m=owner(s,actorId,system),l=s[system+'Laws']?.[m?.law];
 if(!l||!active(system,m))return;
 const {totals,accounts}=experience(s,actorId),work=retainedWork(s,system,m,l),floors=demonstrated(system,m,work);
 const history=pastPractice(s,actorId,system,accounts);
 const skills=Object.fromEntries(Object.entries(resourceSkills[system]).map(([key,label])=>
  [key,practice(key,label,totals.get(system+'/'+key),floors[key],history)]));
 const [flow,precision,refinement,concentration,coordination]=Object.values(skills).map(x=>x.bonus);
 const foundation=structure(s,actorId,system,m,l,work);
 const condition=Math.min(foundation.condition??100,architectureCondition(s,actorId,system));
 // Spread the previous quality ranges across all ten earned steps.
 // Extending the ladder never multiplies discharge, storage or savings.
 const quality={
  purity:60+foundation.purity+3*refinement,
  density:100+foundation.density+10*concentration,
  potency:100+precision+concentration,
  // Precision can contain up to half of a disturbance. It cannot repair
  // a damaged structure or turn a compromised channel into a perfect one.
  stability:condition+Math.min(Math.floor(condition*precision/100),Math.floor((100-condition)*precision/20)),
  throughput:100+2*flow,
  recovery:100+flow+refinement,
  affinity:50+4*coordination+precision
 };
 return {system,skills,quality,foundation:{...foundation,condition}};
}
