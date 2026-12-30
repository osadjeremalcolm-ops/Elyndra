// Resource handling belongs to the practitioner. Native owners still hold
// every reserve, vessel, substrate, proof, pact and permission.
import {nativeHistory} from './campaign-history.mjs';
import {progress,skillStage,timedAction} from './skill-practice.mjs';
import {architectureCondition} from './native-trauma.mjs';
import {meridianRefinementBenchmark} from './martial-mc01.mjs';
import {maxCoherence} from './soul-refinement.mjs';
import {patternPracticeRequired} from './runic-refinement.mjs';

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
teach('martial','control circulation reinforcement','study-technique','prove-technique','open-gate','prove-network');
teach('martial','purification control circulation compression','refine-pathway');
teach('martial','compression purification control','form-chamber','form-dantian','condense-vital','form-vital-core');
teach('martial','reinforcement control compression circulation','reinforce','advance-embodiment','raise-personal-blades');

teach('arcane','circulation weaving purification compression','circulate','open-structure','integrate-circuit');
teach('arcane','weaving purification parallel compression','study-principle','weave-spell','practice-spell','prove-spell');
teach('arcane','purification circulation weaving','stabilize','refine-spell','attune-field');
teach('arcane','compression weaving circulation','advance-circle','form-mana-barrier');
teach('arcane','parallel weaving circulation','sustain-spell','raise-release','raise-domain');

teach('soul','resonance cohesion condensation pressure','meditate','study-resonance','resonate');
teach('soul','pressure resonance division','study-perception','perceive','raise-soul-ward');
teach('soul','cohesion resonance pressure','stabilize','fortify','open-structure','mend-identity','integrate-identity');
teach('soul','condensation cohesion resonance','study-refinement','gather-essence','condense','core','palace','refine');
teach('soul','division cohesion pressure','projection','incarnation','multiplicity','project-soul','incarnate-soul','split-soul');

teach('runic','transfer concentration harmonisation','charge-core','link-core','transfer-charge','route-charge','enterprise-charge');
teach('runic','inscription harmonisation activation','study-glyph','draft-pattern','inscribe');
teach('runic','harmonisation inscription transfer','calibrate-artifact','repair-artifact','link-realm');
teach('runic','concentration inscription transfer harmonisation activation','practice-pattern');
teach('runic','activation transfer inscription','commission-construct','raise-personal-lattice','advance-order');

teach('dimensional','resonance alignment compression','recover','open-position');
teach('dimensional','coordinates alignment anchoring compression','study','navigate','traverse','cross-rift');
teach('dimensional','alignment resonance anchoring','stabilize','restore-lattice');
teach('dimensional','compression coordinates anchoring','raise-boundary','assert-spatial-authority');
teach('dimensional','anchoring alignment coordinates','attune-anchor','establish-sanctuary','manifest-spatial-mark');

teach('transmutation','metabolism compatibility concentration','generate-charge','regulate','open-position');
teach('transmutation','cellular compatibility adaptation','study','reconstruct-tissue','restore-organ','modify-organ');
teach('transmutation','compatibility metabolism cellular','attune','integrate-systems');
teach('transmutation','concentration compatibility metabolism','refine-constitution','imprint-heredity');
teach('transmutation','adaptation cellular metabolism','activate-adaptation','activate-metamorphosis','reconstruct-species');

teach('covenant','resonance harmony concentration','resonate','open-position');
teach('covenant','synchronisation harmony communion','study','attune-spirit','prove-spirit-form');
teach('covenant','harmony resonance synchronisation','regulate','seal-pact');
teach('covenant','concentration resonance synchronisation','contribute-resonance');
teach('covenant','communion synchronisation harmony','receive-communion','evolve-spirit');

teach('mysticism','channeling consecration concentration','prepare-rite','form-vessel');
teach('mysticism','invocation devotion consecration','study-liturgy','benediction','manifest');
teach('mysticism','consecration invocation channeling','consecrate','sanctify');
teach('mysticism','concentration invocation devotion','establish-domain','perform-miracle');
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
  case 'charge-core':case 'enterprise-charge':case 'prepare-rite':return x.chargeDelta>0;
  case 'recover':return x.sruDelta>0;
  case 'generate-charge':return x.gcuDelta>0;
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

// Practice is derived from the same attributed, closed journal that powers
// ordinary skills. Count completed work only, never the requested skip.
// Short drills pool before rounding. A protracted action remains one lesson.
function earnedLesson(s,a,q,r,t){
 if(q?.actorId!==a||r?.status!=='committed'||typeof r.success!=='boolean'||!timedAction(r)||
    r.nativeExchange?.interrupted||r.combat?.interrupted)return;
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
 if(!Number.isSafeInteger(gaps)||gaps<0||gaps>=r.elapsed)return;
 const paid=Math.min(r.elapsed-gaps,60*n)*(f?2:1);
 return {system,skill,key:system+'/'+skill,completed:r.success?paid*rate(r.aetherDensity):0,failed:r.success?0:paid};
}
function addLesson(e,x){
 return {completed:(e?.completed??0)+x.completed,failed:(e?.failed??0)+x.failed};
}
function collect(s,a,h,totals){
 const q=h.encounterAction;
 const x=earnedLesson(s,a,q,h.result,s.targets?.[q?.targetId]);
 if(x)totals.set(x.key,addLesson(totals.get(x.key),x));
}

// Only calendar/read-local arrays retain their cursor. A standalone read,
// replacement journal or draft supplies a fresh list, as in skill-practice.
const cursors=new WeakMap();
function experience(s,a){
 const events=nativeHistory(s,a);
 const cursor=cursors.get(events)??{through:0,totals:new Map()};
 while(cursor.through<events.length)collect(s,a,events[cursor.through++],cursor.totals);
 if(events.length)cursors.set(events,cursor);
 return cursor.totals;
}
// Native work can repeat many times in a quiet window. Keep every credited
// point but use a deeper practice curve than a contested everyday check.
const resourceSteps=Object.freeze([60,240,960,3840,15360]);
function practice(key,label,e){
 const {completed=0,failed=0}=e??{};
 // One minute of incidental handling is half a deliberate lesson. Preserve
 // odd practice points without admitting a fractional setback or bonus.
 const successes=Math.floor(completed/(60*scale))/2,setbacks=Math.floor(failed/120);
 const {practice,bonus,next}=progress({successes,setbacks:Math.min(setbacks,Math.floor(successes)+1)},resourceSteps);
 return {skill:key,label,practice,bonus,next,stage:skillStage(bonus),nextStage:skillStage(bonus+1)??null,
  successes,setbacks,towardPractice:(completed%(60*scale))/scale,practiceUnit:60};
}

// Project a single settled lesson against the actor's indexed journal.
// Only append the nameable milestone to their receipt. The receipt never
// supplies a bonus, and the journal cursor does not advance until commit.
export function recordResourcePromotion(s,q,t,r){
 const a=q.actorId;
 if(r.npcAction||!s.actors[a]||s.actors[a].controller==='world')return;
 const x=earnedLesson(s,a,q,r,t);
 if(!x||!active(x.system,owner(s,a,x.system)))return;
 const {system,skill}=x,label=resourceSkills[system][skill];
 const e=experience(s,a).get(x.key);
 const {bonus}=practice(skill,label,addLesson(e,x));
 if(bonus>practice(skill,label,e).bonus)r.resourcePromotion={system,skill,bonus};
}

// A sustained quote must stop before pricing any session at a stale stage.
// Each further success can also release previously capped setback credit.
export function resourcePracticeBoundary(s,actorId,system,kind,skill,seconds,density=100){
 const key=skill??resourceLesson(system,kind);
 if(!key||!Number.isSafeInteger(seconds)||seconds<1||!options(system,kind)?.includes(key))return Infinity;
 const e=resourceProfile(s,actorId,system)?.skills[key];
 if(!e?.next)return Infinity;
 // For C completed points and F available setbacks the total is
 // C + min(F, floor(C/2) + 1). Both limits must reach the next threshold.
 const required=Math.max(e.next-e.setbacks,Math.ceil((e.next-1)*2/3));
 const credit=(required*60-e.successes*120)*scale-Math.round(e.towardPractice*scale);
 return Math.ceil(credit/(Math.min(seconds,60)*(skill?2:1)*rate(density)));
}

// Structural contributions come from the established native architecture,
// never from a broad level or the amount of fuel left in a reserve.
const percent=(n,d)=>Math.max(0,Math.min(100,Math.floor(100*n/d)));
const intact=(current,limit)=>limit>0&&Number.isFinite(current)?percent(current,limit):100;
function structure(s,a,k,m,l){
 const proof=name=>m.proofs?.includes(name);
 switch(k){
  case 'martial':{
   // Use the first native refinement benchmark, so just touching a
   // meridian does not qualify and a later, deeper target cannot undo it.
   const refined=Object.entries(m.depth?.refined??{}).filter(([id,n])=>
    l.depth?.refinement?.[id]&&n>=meridianRefinementBenchmark(l,id,7)).length;
   return {source:'Meridians and vital core',purity:Math.min(10,refined*2),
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
   const patterns=Object.entries(m.patterns??{}).filter(([,n])=>n>0);
   const mastered=patterns.filter(([id,n])=>s.runicPatterns?.[id]&&n>=patternPracticeRequired(l,s.runicPatterns[id]));
   return {source:'Practised patterns on external substrates',purity:Math.min(10,patterns.length*2),
    density:Math.min(40,mastered.length*5)};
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
 const evidence=experience(s,actorId);
 const skills=Object.fromEntries(Object.entries(resourceSkills[system]).map(([key,label])=>
  [key,practice(key,label,evidence.get(system+'/'+key))]));
 const [flow,precision,refinement,concentration,coordination]=Object.values(skills).map(x=>x.bonus);
 const foundation=structure(s,actorId,system,m,l);
 const condition=Math.min(foundation.condition??100,architectureCondition(s,actorId,system));
 // Native owners price the effect of each index on a paid action.
 // Handling never creates a reserve or erases structural collapse.
 const quality={
  purity:60+foundation.purity+6*refinement,
  density:100+foundation.density+20*concentration,
  potency:100+2*(precision+concentration),
  stability:Math.min(100,Math.floor(condition*(100+2*precision)/100)),
  throughput:100+4*flow,
  recovery:100+2*(flow+refinement),
  affinity:50+8*coordination+2*precision
 };
 return {system,skills,quality,foundation:{...foundation,condition}};
}
