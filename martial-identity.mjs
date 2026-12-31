import {identityKnown,controlKnown} from './lineage-awareness.mjs';
import {expressedStrength,nativeTissue,martialGift,validLineageGift,prepareLineageGift,applyLineageGift} from './martial-lineage.mjs';
import {groupedAptitudeGrade,planAptitudeImprovement} from './aptitude-profiles.mjs';
import {bornSupreme} from './inheritance.mjs';
import {architectureLawActive} from './martial-architecture.mjs';
import {supremeKind,validSupremeGift,validSupremeState,prepareSupreme,applySupreme,supremeView} from './martial-supreme.mjs';
// MC-01 aptitude families, functional anatomy and distinct constitution gifts.
const own=(o,k)=>!!o&&Object.hasOwn(o,k);
const rec=x=>x!==null&&typeof x==='object'&&!Array.isArray(x);
const only=(o,ks)=>rec(o)&&Object.keys(o).every(k=>ks.includes(k));
const id=x=>typeof x==='string'&&/^[a-zA-Z0-9_-]{1,80}$/.test(x)&&!['__proto__','constructor','prototype'].includes(x);
const int=(x,min=1,max=1000000)=>Number.isSafeInteger(x)&&x>=min&&x<=max;
const ids=x=>Array.isArray(x)&&x.every(id)&&new Set(x).size===x.length;
const grades=['F','E','D','C','B','A','S','SS'];
export const aptitudeFamilies=Object.freeze(['physical-architecture','vital-architecture','vital-regulation','physiological-adaptation','motor-coordination']);
const key=k=>'martial-'+k;
const potential=(s,a)=>s.actors[a].living.development.potential;
const find=(s,a,k)=>potential(s,a).find(g=>g.disciplines.includes(key(k)));
const base=(s,a)=>grades.indexOf(potential(s,a).find(g=>g.disciplines.includes('martial'))?.profile);
const expressed=(s,a,k)=>s.actors[a].living.development?.constitutions.some(c=>c.id===k&&c.nativeLaw==='martial-v1'&&c.expression==='expressed');
// Inborn affinity applies to the actual tissue before its proof. The same
// specialty cannot be paid twice on an already expressed constitution.
export function martialTraitBonuses(s,a,law,p){
 const out={learning:0,control:0,reserve:0};
 for(const c of s.actors[a].living.development?.constitutions??[]){
  if(c.nativeLaw!=='martial-v1'||!own(law.traits,c.id))continue;
  const v=law.traits[c.id],active=c.expression==='expressed';
  const tissue=['condition','prove'].includes(p?.kind)&&nativeTissue(s,c,law);
  if(active){
   out.reserve+=v.reserve??0;
   out.learning+=v.learning??0;
   out.control+=v.control??0;
  }
  if(tissue&&tissue.tissue===p.subject){
   if(p.kind==='condition')out.learning+=tissue.learning;
   else out.control+=tissue.control;
  }else if(active&&!(tissue&&p.kind==='prove')){
   out.learning+=v.specialties?.[p?.kind]?.learning??0;
   out.control+=v.specialties?.[p?.kind]?.control??0;
  }
 }
 if(p?.kind==='circulate'){
  const h=s.actors[a].living.health;
  if(h.hp<h.maxHp/2)out.learning+=expressedStrength(s,a,law,'marrow');
 }
 return out;
}
// Congenital chambers and parallel meridians modify the existing native
// reserve/flow rather than create a second resource or count as rank proof.
export function innateMartialGift(s,a,l,id){
 return s.embodiedAscension===true&&!!l.mc01&&!!l.traits[id]&&bornSupreme(s,a,'martial-v1',id);
}
// Natural compatibility improves specific paid preparation, not anatomy,
// rank or technique evidence. Unrelated constitutions retain their own gifts.
export function martialInheritedPractice(s,a,l,m,p){
 if(!l.groupedAptitude)return 1;
 if(p.kind==='condition'&&innateMartialGift(s,a,l,'world-bearing-titan-body'))return 3+(m.architecture?.['world-bearing-titan-body']??0);
 if(p.kind==='refine-pathway')return supremeMartialFlow(s,a,l,m).factor;
 if(p.kind==='study-technique'&&innateMartialGift(s,a,l,'myriad-weapon-sovereign'))return 3+(m.architecture?.['myriad-weapon-sovereign']??0);
 return 1;
}
export function supremeMartialReserve(s,a,l,m,base){
 if(!innateMartialGift(s,a,l,'nine-heavenly-dantian'))return base;
 const formed=m.gifts?.['nine-heavenly-dantian']?.formed??0;
 return base*(3+formed);
}
export function supremeMartialFlow(s,a,l,m){
 if(!innateMartialGift(s,a,l,'thousandfold-heavenly-meridian')){
  const width=expressedStrength(s,a,l,'channels');
  return {batch:width?width+1:0,factor:1};
 }
 const stage=m.architecture?.['thousandfold-heavenly-meridian']??0;
 return {batch:16,factor:3+stage};
}
// Each congenital structure can reconstruct its own damaged anatomy with
// less personal Vital Force. The native planner owns attained rank, actual
// injury, duration and failure; a parallel meridian is not a second dantian.
export function martialReconstructionCost(s,a,l,m,site,base){
 if(!l.mc01?.refinementDepthPercent)return base;
 if(site==='meridian'&&innateMartialGift(s,a,l,'thousandfold-heavenly-meridian')){
  const stage=m.architecture?.['thousandfold-heavenly-meridian']??0;
  return Math.max(1,Math.ceil(base*Math.max(25,50-5*stage)/100));
 }
 if(site==='dantian'&&innateMartialGift(s,a,l,'nine-heavenly-dantian')){
  const formed=m.gifts?.['nine-heavenly-dantian']?.formed??0;
  return Math.max(1,Math.ceil(base*Math.max(25,75-5*formed)/100));
 }
 if(site==='dantian'&&expressedStrength(s,a,l,'core'))return Math.max(1,base-2);
 return base;
}
// A Weapon Sovereign's coordination applies to a real wielded weapon,
// not to an unarmed strike, projected spell or an item's stored power.
// The equipment owner supplies actual ownership, channel and integrity.
export function martialWeaponPrecision(s,a,integrity){
 const m=s.martial?.[a],l=s.martialLaws?.[m?.law],id='myriad-weapon-sovereign';
 if(!m?.awake||!l?.mc01?.refinementDepthPercent||!innateMartialGift(s,a,l,id))return 0;
 const h=s.actors[a]?.living?.health;
 if(!h?.hp||h.injuries?.some(i=>i.blocks?.some(k=>['grip','dexterity','manipulation'].includes(k))))return 0;
 const precision=6+3*(m.architecture?.[id]??0);
 return integrity?Math.floor(precision*integrity.remaining/integrity.maximum):precision;
}
export function validateIdentityLaw(l){
 if(l.aptitudes!==undefined&&(l.aptitudes!==true||!l.mc01))throw Error('invalid martial aptitude law');
 if(l.anatomyFunctions!==undefined&&(!l.mc01||!rec(l.anatomyFunctions)||Object.keys(l.anatomyFunctions).length>100))throw Error('invalid functional anatomy');
 for(const [k,f] of Object.entries(l.anatomyFunctions??{}))if(!id(k)||!only(f,['pathways','refined','circulation'])||!ids(f.pathways)||!f.pathways.length||!f.pathways.every(x=>own(l.pathways,x))||!ids(f.refined)||!f.refined.every(x=>f.pathways.includes(x)&&own(l.depth?.refinement,x))||!int(f.circulation,0,100))throw Error('invalid anatomical function');
 for(const t of Object.values(l.traits))if(t.gift!==undefined){const g=t.gift;if(!l.mc01||!rec(g)||!int(g.cost)||!int(g.realm,6,24)||!(supremeKind(g)?validSupremeGift(g):g.kind==='chambers'?only(g,['kind','cost','realm','count','reserve'])&&int(g.count,1,12)&&int(g.reserve):g.kind==='renewal'?only(g,['kind','cost','realm','hp','cooldown'])&&int(g.hp)&&int(g.cooldown):g.kind==='integrity'&&only(g,['kind','cost','realm','duration','limit'])&&int(g.duration)&&int(g.limit)))throw Error('invalid constitution gift');}
}
const aptitudeClusters=[[0,3,4],[1,2],[2,3],[0,4]];
const focusedGrade=(b,i,j,l)=>l.groupedAptitude?groupedAptitudeGrade(grades,b,i,j,aptitudeClusters):grades[Math.max(0,Math.min(7,b+(i===j?1:i===(j+1)%5?-1:0)))];
function validateAptitudes(s,a,l){const b=base(s,a),values=aptitudeFamilies.map(k=>find(s,a,k));if(b<0||values.some((g,i)=>!g||g.group!==key(aptitudeFamilies[i])||g.disciplines.length!==1)||!aptitudeFamilies.some((_,j)=>values.every((g,i)=>g.profile===focusedGrade(b,i,j,l))))throw Error('invalid correlated martial aptitude');}
export function enrollAptitudes(s,a,l,focus){if(!l.aptitudes){if(focus!==undefined)throw Error('aptitude law required');return;}
 if(aptitudeFamilies.some(k=>find(s,a,k))){if(focus!==undefined)throw Error('existing martial aptitude');validateAptitudes(s,a,l);return;}
 if(focus!==undefined&&!aptitudeFamilies.includes(focus))throw Error('invalid aptitude focus');
 if(focus===undefined){let x;do{s.rng=(Math.imul(s.rng,1664525)+1013904223)>>>0;x=s.rng;}while(x>=4294967295);focus=aptitudeFamilies[x%5];}
 const b=base(s,a),j=aptitudeFamilies.indexOf(focus);
 for(const [i,k] of aptitudeFamilies.entries())potential(s,a).push({group:key(k),disciplines:[key(k)],profile:focusedGrade(b,i,j,l)});
 validateAptitudes(s,a,l);
}
export function aptitudeGrade(s,a,p){const l=s.martialLaws[s.martial[a].law];if(!l.aptitudes)return undefined;const k=['condition','prove'].includes(p.kind)?'physical-architecture':['open-pathway','open-gate','open-linked-pathways','prove-network','form-chamber','form-dantian','form-vital-core','awaken-vital'].includes(p.kind)?'vital-architecture':['circulate','refine-pathway','condense-vital','raise-domain'].includes(p.kind)?'vital-regulation':['study-technique','prove-technique','transfer-weapon-memory','reinforce'].includes(p.kind)?'motor-coordination':'physiological-adaptation';return find(s,a,k).profile;}
export function activeFunctions(l,m){return Object.entries(l.anatomyFunctions??{}).filter(([,f])=>f.pathways.every(k=>m.open.includes(k))&&f.refined.every(k=>(m.depth?.refined[k]??0)>=l.depth.refinement[k])).map(([k])=>k);}
export const circulationBonus=(l,m)=>activeFunctions(l,m).reduce((n,k)=>n+l.anatomyFunctions[k].circulation,0);
export function validateIdentityActor(s,a,l,m,rank){if(l.aptitudes)validateAptitudes(s,a,l);if(m.gifts!==undefined&&!rec(m.gifts))throw Error('invalid constitution gift state');
 for(const [k,v] of Object.entries(m.gifts??{})){const g=martialGift(l,k);if(g?.requiresStage){if(!expressed(s,a,k)||rank<g.realm||!validLineageGift(m,k,g,v,s.time))throw Error('invalid constitution gift state');continue;}const natural=v?.natural===true&&k==='primordial-adaptive-war-body'&&g?.kind==='adaptive-body'&&innateMartialGift(s,a,l,k);if(!g||v?.natural===true&&!natural||!natural&&(!expressed(s,a,k)||rank<g.realm)||!(supremeKind(g)?validSupremeState(s,g,v):g.kind==='chambers'?only(v,['formed'])&&int(v.formed,1,g.count):g.kind==='renewal'?only(v,['readyAt'])&&int(v.readyAt,1,Number.MAX_SAFE_INTEGER)&&v.readyAt-s.time<=g.cooldown:only(v,['until','remaining'])&&int(v.until,1,Number.MAX_SAFE_INTEGER)&&v.until-s.time<=g.duration&&int(v.remaining,0,1)))throw Error('invalid constitution gift state');}
}
export function validateGiftTarget(l,p){const g=martialGift(l,p.subject);if(!g||p.vitalCost!==g.cost||own(p,'effort'))throw Error('invalid constitution gift target');}
export function prepareGift(s,a,l,m,p,rank){const g=martialGift(l,p.subject),v=m.gifts?.[p.subject];if(!expressed(s,a,p.subject)||rank<g.realm)return {reason:'martial-capability'};
 if(g.requiresStage)return prepareLineageGift(s,a,m,p.subject,g,p);
 if(supremeKind(g))return prepareSupreme(s,g,v,p);
 if(g.kind==='chambers'){if((v?.formed??0)>=g.count)return {reason:'gift-complete'};}else if(g.kind==='integrity'){if(v?.remaining&&v.until>s.time)return {reason:'gift-active'};if(s.time>Number.MAX_SAFE_INTEGER-p.seconds-g.duration)return {reason:'overflow'};}else{if(v?.readyAt>s.time)return {reason:'gift-recovering'};const h=s.actors[a].living.health;if(h.hp===0||h.hp===h.maxHp)return {reason:'no-recovery-needed'};if(s.time>Number.MAX_SAFE_INTEGER-p.seconds-g.cooldown)return {reason:'overflow'};}return null;}
export function applyGift(s,a,l,m,p){const g=martialGift(l,p.subject),vs=m.gifts??={};if(g.requiresStage)return applyLineageGift(s,a,m,p.subject,g);if(supremeKind(g)){const prior=vs[p.subject],adapted=prior?.adapted;vs[p.subject]=applySupreme(s,g);if(g.kind==='adaptive-body'&&adapted&&(architectureLawActive(l,m,p.subject)||prior.natural===true&&prior.until>=s.time))vs[p.subject].adapted=adapted;return {constitution:p.subject,...vs[p.subject]};}if(g.kind==='chambers'){const v=vs[p.subject]??={formed:0};v.formed++;return {constitution:p.subject,formed:v.formed,total:g.count};}if(g.kind==='integrity'){vs[p.subject]={until:s.time+g.duration,remaining:1};return {constitution:p.subject,...vs[p.subject]};}const h=s.actors[a].living.health,hpDelta=Math.min(g.hp,h.maxHp-h.hp);h.hp+=hpDelta;vs[p.subject]={readyAt:s.time+g.cooldown};return {constitution:p.subject,hpDelta,hp:h.hp,readyAt:vs[p.subject].readyAt};}
export const giftReserve=(l,m)=>Object.entries(m.gifts??{}).reduce((n,[k,v])=>n+(l.traits[k]?.gift?.kind==='chambers'?v.formed*l.traits[k].gift.reserve:0),0);
export function identityView(s,a,l,m){return {...(l.aptitudes&&m.assessed?{aptitudes:Object.fromEntries(aptitudeFamilies.map(k=>[k,find(s,a,k).profile]))}:{}),...(l.anatomyFunctions?{functions:activeFunctions(l,m)}:{}),...(Object.values(l.traits).some(t=>t.gift)?{constitutionGifts:Object.keys(l.traits).filter(k=>expressed(s,a,k)&&controlKnown(s,a,k)).map(k=>[k,{gift:martialGift(l,k)}]).filter(([k,t])=>t.gift&&(!t.gift.requiresStage||m.architecture?.[k]>=t.gift.requiresStage)).map(([k,t])=>({id:k,kind:t.gift.kind,...(t.gift.requiresStage?{name:t.gift.name,cost:t.gift.cost,...m.gifts?.[k],...(m.gifts?.[k]?.until<=s.time?{remaining:0}:{})}:supremeKind(t.gift)?supremeView(s,t.gift,m.gifts?.[k]):t.gift.kind==='chambers'?{formed:m.gifts?.[k]?.formed??0,total:t.gift.count}:t.gift.kind==='integrity'?{until:m.gifts?.[k]?.until??0,remaining:m.gifts?.[k]?.until>s.time?m.gifts[k].remaining:0}:{readyAt:m.gifts?.[k]?.readyAt??0})}))}:{})};}

// A deliberately activated structural ward prevents one bounded kinetic injury, not HP loss.
export function integrityProtection(s,a,t,plan,success){const m=s.martial?.[a],e=success?plan.onSuccess:plan.onFailure;if(t.martial||!e?.injury||e.damageKind!=='kinetic')return {plan};const l=s.martialLaws?.[m?.law];const unbroken='heavens-unbroken-body';if(s.embodiedAscension===true&&bornSupreme(s,a,'martial-v1',unbroken)&&!e.fatal&&e.damage< s.actors[a].living.health.hp&&e.damage<=25)return {plan:{...plan,[success?'onSuccess':'onFailure']:{...e,injury:undefined}},constitution:unbroken};for(const [k,t] of Object.entries(l?.traits??{})){const g=t.gift;if(g?.kind==='integrity'&&architectureLawActive(l,m,k)&&e.damage<=g.limit&&m.vital>=g.cost){m.vital-=g.cost;return {plan:{...plan,[success?'onSuccess':'onFailure']:{...e,injury:undefined}},constitution:k,vitalDelta:-g.cost};}}for(const [k,v] of Object.entries(m?.gifts??{}).sort(([a],[b])=>a<b?-1:a>b?1:0)){const g=l.traits[k]?.gift;if(g?.kind!=='integrity'||!v.remaining||v.until<s.time||e.damage>g.limit)continue;v.remaining=0;return {plan:{...plan,[success?'onSuccess':'onFailure']:{...e,injury:undefined}},constitution:k};}return {plan};}

export function potentialImprovement(s,a,l){return l.groupedAptitude?planAptitudeImprovement(s,a,'martial',aptitudeFamilies,(b,i,j)=>focusedGrade(b,i,j,l)):null;}

// The current publication boundary reuses this native family's own correlation law even before enrollment.
export const currentAptitudeProfile={discipline:'martial',families:aptitudeFamilies.map(key),grade:(b,i,j)=>focusedGrade(b,i,j,{groupedAptitude:true})};

// The native damage owner needs the real source for follow-up reactions.
// Remove attribution only after all contact, resource and injury effects settle.
export function maskInheritanceHealth(s,a,health){
 if(!health||!s.lineageAwareness?.[a])return;
 if(health.injuryPreventedBy&&!identityKnown(s,a,health.injuryPreventedBy))delete health.injuryPreventedBy;
 for(const key of ['supremeProtection','supremeReactions']){
  if(health[key])health[key]=health[key].map(entry=>{
   if(!entry.constitution||identityKnown(s,a,entry.constitution))return entry;
   const {constitution,...effect}=entry;
   return effect;
  });
 }
}
