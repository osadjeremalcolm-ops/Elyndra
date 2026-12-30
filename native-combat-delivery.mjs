// Combat conversion for explicitly refined native laws. No additional resource
// owner, generic cultivation rank or unearned inheritance is introduced here.
import {resourceProfile} from './resource-mastery.mjs';
import {energyState} from './energy-behaviour.mjs';
import {personalRelease} from './combat-ancestry.mjs';
import {mcRealm} from './martial-mc01.mjs';
import {arcaneManifestationPresence} from './arcane-advanced.mjs';
import {soulManifestationPresence} from './soul-manifestation.mjs';
import {soulCombatCondition} from './soul-refinement.mjs';
import {bladeManifestationPresence} from './martial-depth.mjs';
import {architectureCondition} from './native-trauma.mjs';
import {bornSupreme} from './inheritance.mjs';
import {runicDesignMinimum,patternPracticeRequired} from './runic-refinement.mjs';
const grades={F:100,E:110,D:125,C:145,B:170,A:200,S:250,SS:300};
const apt=(s,a,discipline,family)=>{const p=s.actors[a]?.living?.development?.potential??[];return grades[p.find(x=>x.disciplines.includes(family))?.profile??p.find(x=>x.disciplines.includes(discipline))?.profile]??100;};
const expressed=(s,a,native)=> (s.actors[a]?.living?.development?.constitutions??[]).filter(x=>x.nativeLaw===native&&x.expression==='expressed');
const stage=x=>Array.isArray(x)?x.length:Number.isSafeInteger(x)&&x>0?x:0;
const max=(xs)=>Math.max(0,...xs);
function familyInheritance(s,a,l,m,native,family){
 return max(expressed(s,a,native).map(c=>{
  const t=l.identity?.traits[c.id];
  if(t?.family!==family)return 0;
  const earned=stage(m.evolutions?.[c.id]??m.architecture?.[c.id]);
  const catalog=s.inheritanceCatalog?.[c.id];
  // Supreme family gifts are authored without ordinary strength in several
  // native laws. Their unique expression is not a zero-strength lesser trait.
  const supreme=c.origin==='inherited'&&catalog?.grade==='supreme'&&catalog.nativeLaw===native;
  return supreme?Math.max(12,t.strength??0)+6*earned:(t.strength??0)+2*earned;
 }));
}
function specialty(s,a,l,m,native,family){
 return max(expressed(s,a,native).map(c=>{const t=(l.identity?.traits??l.traits??{})[c.id];return (t?.specialties?.[family]??0)+ (t?.specialties?.[family]?4*stage(m.architecture?.[c.id]):0);}));
}
// Congenital perception improves control of a prepared native action,
// not its raw output, cost, proof or ownership.
const innate=(s,a,l,native,id,g)=>s.embodiedAscension===true&&bornSupreme(s,a,native,id)&&!!(l.identity?.traits??l.traits)?.[id]&&g((l.identity?.traits??l.traits)[id]);
const sightFunctional=(s,a)=>!(s.actors[a]?.living?.health?.injuries??[]).some(i=>i.blocks?.some(k=>['sight','vision','perception'].includes(k)));
// The Martial Origin eyes read physical delivery through an attained
// working body. They improve matching evasion/tracking, not damage or
// another independent reaction roll.
const martialSight=(s,a,l,m)=>l.mc01?.refinementDepthPercent&&m.awake&&sightFunctional(s,a)&&!(s.actors[a]?.living?.health?.injuries??[]).some(i=>i.blocks?.some(k=>['movement','reflexes'].includes(k)))&&innate(s,a,l,'martial-v1','eyes-of-martial-origin',t=>t.gift?.kind==='origin-sight')?6+3*stage(m.architecture?.['eyes-of-martial-origin']):0;
export const arcaneSight=(s,a,l,m)=>m.circle>=0&&sightFunctional(s,a)&&innate(s,a,l,'arcane-v1','eyes-first-arcana',t=>t.gift==='eyes')?6+3*stage(m.architecture?.['eyes-first-arcana']):0;
// Spiritual sight is not physical eyesight; only a functional spiritual
// perception injury suppresses the congenital spiritual sense.
export const soulSight=(s,a,l,m)=>proofCount(m)>0&&!(s.actors[a]?.living?.health?.injuries??[]).some(i=>['soul-anchor','soul-core'].includes(i.site)&&i.blocks?.includes('perception'))&&innate(s,a,l,'soul-v1','eternal-eyes',t=>t.gift?.kind==='eyes')?10+4*stage(m.architecture?.['eternal-eyes']):0;
const spatialSight=(s,a,l,m)=>proofCount(m)>0&&sightFunctional(s,a)&&innate(s,a,l,'dimensional-v1','heavens-spatial-eye',t=>t.gift==='perception')?6+2*stage(m.architecture?.['heavens-spatial-eye']):0;
// Living Codex sight resolves biological movement; it cannot read spells.
// Primordial Spirit sight follows actual spiritual conduits. Sacred Word
// sight follows an invoked rite, not another patron's ungranted authority.
const genesisSight=(s,a,l,m)=>proofCount(m)>0&&sightFunctional(s,a)&&innate(s,a,l,'transmutation-v1','eyes-of-the-eternal-living-codex',t=>t.gift==='perception')?4+2*stage(m.evolutions?.['eyes-of-the-eternal-living-codex']):0;
const covenantSight=(s,a,l,m)=>proofCount(m)>0&&sightFunctional(s,a)&&innate(s,a,l,'covenant-v1','eyes-of-the-primordial-spirit',t=>t.gift==='perception')?6+2*stage(m.evolutions?.['eyes-of-the-primordial-spirit']):0;
const sacredSight=(s,a,l,m)=>proofCount(m)>0&&sightFunctional(s,a)&&innate(s,a,l,'mysticism-v1','eyes-of-the-sacred-word',t=>t.gift===true&&t.family==='liturgy')?4+2*stage(m.evolutions?.['eyes-of-the-sacred-word']):0;
const jurisdictionSight=(s,a,l,m)=>proofCount(m)>0&&sightFunctional(s,a)&&innate(s,a,l,'godhood-v1','eyes-of-eternal-jurisdiction',t=>t.family==='authority'&&!!t.anatomy)?6+2*stage(m.evolutions?.['eyes-of-eternal-jurisdiction']):0;
// Match the congenital structure to an already prepared native application.
// Its expressed family contribution remains an alternative, not a second bonus.
const congenitalOutput=(s,a,l,m,native,id,match,enabled,base=12,increment=6)=>
 enabled&&m.proofs?.length&&innate(s,a,l,native,id,match)?8*(base+increment*stage(m.evolutions?.[id]??m.architecture?.[id])):0;
const count=(m,p)=>(m.open??[]).filter(p).length;
const proofCount=m=>m.proofs?.length??0;
export function soulPerceptionContribution(l,m){return l.groupedAptitude?Number(comprehensionContribution(m.perception,l.perception,400))/100:(m.perception??0);}
// High-law study counters measure preparation workload, not damage units.
// Keep the full comprehension contribution at its original native weight;
// attained anatomy, reserve expenditure, aptitude and heritage scale output
// independently. Integer arithmetic retains proportional partial study.
export function comprehensionContribution(value,required,weight){
 const v=BigInt(value??0),r=BigInt(required),w=BigInt(weight);
 return (v>r?r:v)*w/r;
}
function pair(s,system,a,t,plans){
 if(system==='martial')return [s.martial?.[a],s.martialLaws];
 if(system==='arcane')return [s.arcane?.[a],s.arcaneLaws];
 if(system==='soul')return [s.souls?.[a],s.soulLaws];
 if(system==='runic'){const site=s.runicSites[t.runicUse.site],pattern=s.runicPatterns[site.pattern];return [pattern,s.runicLaws];}
 if(system==='dimensional')return [s.dimensional?.[a],s.dimensionalLaws];
 if(system==='transmutation')return [s.transmutation?.[a],s.transmutationLaws];
 if(system==='covenant')return [s.covenant?.[a],s.covenantLaws];
 if(system==='mysticism'){const source=plans.mysticism?.source??((t.mysticismUse.mode??'blessing')==='blessing'?s.mysticismBlessings?.[a]?.source:a);return [s.mysticism?.[source],s.mysticismLaws,source];}
 if(system==='godhood'){const source=plans.godhood?.source??a;return [s.divineFirmaments?.[source],s.divineFirmamentLaws,source];}
 return [];
}
export function refinedNative(s,a,t,system,plans={}){
 const [m,laws,source=a]=pair(s,system,a,t,plans),l=laws?.[m?.law];
 if(!l?.refinementLaw)return null;
 let architecture=100,talent=100,heritage=0,precisionGift=0;
 if(system==='martial'){
  // Proven tissues, connected gates and actual reservoir construction.
  architecture+=12*proofCount(m)+6*(m.mc01?.chambers?.length??0)+(m.mc01?.core?60:0)+(m.depth?.sea?25:0);
  const realm=m.mc01?mcRealm(m):0,integrated=Math.max(0,realm-13);
  architecture+=integrated*(integrated+3)*5;
  heritage=max(expressed(s,a,'martial-v1').map(c=>{const x=l.traits?.[c.id];return 5*(x?.specialties?.reinforce?.control??0)+4*(x?.specialties?.['study-technique']?.control??0);}));
  // Origin sight reads the trajectory of a real Martial application as
  // well as incoming physical contact; neither use increases Vital output.
  precisionGift=martialSight(s,a,l,m);
 }else if(system==='arcane'){
  const circle=Math.max(0,m.circle);
  architecture+=8*circle+Math.floor(circle*circle/2)+2*count(m,k=>k.startsWith('formation-'));
  talent=apt(s,a,'arcane','arcane-magical-control');
  heritage=3*specialty(s,a,l,m,'arcane-v1','magical-control');
  const essence=s.arcaneSpells[t.arcaneUse.spell].components.filter(k=>l.principles[k].kind==='essence');
  // Only an actual completed constitution architecture aligned to this cast.
  if(essence.length===1&&m.attunedEssence===essence[0])heritage+=25;
  if(plans.arcaneUse?.origin)heritage+=50;
  // The inherited circuit and eyes improve handling, not raw mana output.
  // Element-origin architecture only amplifies its actually attuned essence.
  for(const c of expressed(s,a,'arcane-v1')){
   const trait=l.identity?.traits[c.id],catalog=s.inheritanceCatalog?.[c.id];
   if(c.origin!=='inherited'||catalog?.grade!=='supreme'||catalog.nativeLaw!=='arcane-v1')continue;
   const earned=stage(m.architecture?.[c.id]);
   if(trait?.gift==='circuit')precisionGift=Math.max(precisionGift,3+3*earned);
   if(trait?.gift==='eyes'&&sightFunctional(s,a))precisionGift=Math.max(precisionGift,2+2*earned);
   if(trait?.gift==='elements'&&essence.length===1&&m.attunedEssence===essence[0])heritage+=25+15*earned;
  }
  if(m.circle>=0&&innate(s,a,l,'arcane-v1','heavens-perfect-circuit',t=>t.gift==='circuit'))precisionGift=Math.max(precisionGift,6+3*stage(m.architecture?.['heavens-perfect-circuit']));
  precisionGift=Math.max(precisionGift,arcaneSight(s,a,l,m));
 }else if(system==='soul'){
  const form=t.soulAccess.form,depth={projection:20,incarnation:45,split:65,domain:100,world:180,primordial:300}[form]??0;
  architecture+=depth+7*proofCount(m)+Math.floor(count(m,k=>k.startsWith('anchor-'))/2);
  // Resonance grade already participates in the base formula.
  heritage=2*specialty(s,a,l,m,'soul-v1','authority-potential');
  if(['projection','incarnation','split','domain','world','primordial'].includes(form)&&!t.soulAccess.chorus&&!t.soulAccess.trait)
   heritage=Math.max(heritage,congenitalOutput(s,a,l,m,'soul-v1','sovereign-resonance-heart',x=>x.gift?.kind==='resonance-heart',l.perception>=7200&&!!l.refinementRequirements,8,4));
  precisionGift=Math.floor(soulSight(s,a,l,m)/2);
 }else if(system==='runic'){
  // Power belongs to the proven artifact, not a wielder's unrelated talent.
  const artifact=s.runicArtifacts[t.runicUse.site],u=t.runicUse;
  architecture+=15*(artifact.calibration?.level??0)+(u.array?45:0)+(u.construct?65:0)+(u.authority?100:0);
  heritage=0;
 }else if(system==='dimensional'){
  const family=t.dimensionalUse.authority?'authority':'lattice';
  architecture+=3*count(m,k=>l.positions[k].group==='junction')+2*count(m,k=>l.positions[k].group==='boundary')+(t.dimensionalUse.authority?80:0);
  talent=apt(s,a,'dimensional','dimensional-'+family);
  heritage=8*familyInheritance(s,a,l,m,'dimensional-v1',family);
  if(['fold','weave'].includes(t.dimensionalUse.application)&&!t.dimensionalUse.authority)heritage=Math.max(heritage,congenitalOutput(s,a,l,m,'dimensional-v1','infinite-lattice-body',x=>x.gift==='lattice',l.studyRequirements?.orientation>=43200));
  if(t.dimensionalUse.authority)heritage=Math.max(heritage,congenitalOutput(s,a,l,m,'dimensional-v1','first-space-sigil',x=>x.gift==='authority',l.studyRequirements?.orientation>=43200));
  precisionGift=spatialSight(s,a,l,m);
 }else if(system==='transmutation'){
  architecture+=3*count(m,k=>['skeletal','muscular','circulatory','respiratory'].includes(l.positions[k].axis))+10*proofCount(m);
  talent=apt(s,a,'transmutation','genesis-adaptation');
  heritage=8*familyInheritance(s,a,l,m,'transmutation-v1','adaptation');
  if(t.transmutationUse.application==='metamorphic'){
   precisionGift=genesisSight(s,a,l,m);
   if(m.form?.remaining>0)heritage=Math.max(heritage,congenitalOutput(s,a,l,m,'transmutation-v1','primordial-adaptive-bloodline',x=>x.gift==='adaptation',l.studyRequirements?.vital>=57600));
  }
 }else if(system==='covenant'){
  const mode=t.covenantUse.mode,family=mode==='network'?'network':mode==='cooperative'?'coordination':mode?'manifestation':'conduit';
  architecture+=8*proofCount(m)+Math.floor(m.open.length/3)+({cooperative:20,projection:45,embodiment:75,network:110}[mode]??0);
  talent=apt(s,a,'covenant','covenant-'+family);
  heritage=8*familyInheritance(s,a,l,m,'covenant-v1',family);
  const current=l.studyRequirements?.communication>=28800;
  if(mode==='network'&&plans.covenant?.networkUse)heritage=Math.max(heritage,congenitalOutput(s,a,l,m,'covenant-v1','throne-of-ten-thousand-spirits',x=>x.gift==='network',current));
  if(['projection','embodiment'].includes(mode)&&plans.covenant?.pactId)heritage=Math.max(heritage,congenitalOutput(s,a,l,m,'covenant-v1','primordial-elemental-covenant-bloodline',x=>x.gift==='environment',current,10,5));
  if(['cooperative','projection','embodiment','network'].includes(mode))precisionGift=covenantSight(s,a,l,m);
 }else if(system==='mysticism'){
  const mode=t.mysticismUse.mode??'blessing',family=['manifestation','legate','incarnation','sovereign'].includes(mode)?'manifestation':['domain','sanctified','sanctum','mandate'].includes(mode)?'sanctuary':['concord','theophany'].includes(mode)?'concord':'liturgy';
  architecture+=12*proofCount(m)+({incarnation:65,sovereign:100,concord:120,theophany:200}[mode]??0);
  talent=apt(s,source,'mysticism','mysticism-'+family);
  heritage=8*familyInheritance(s,source,l,m,'mysticism-v1',family);
  // A beneficiary cannot strengthen another practitioner's granted rite.
  if(m.vessel&&mode!=='blessing'){
   const id=family==='manifestation'?'seraphic-incarnation-bloodline':family==='sanctuary'?'crown-of-the-boundless-sanctuary':family==='concord'?'throne-of-sacred-concord':null;
   if(id)heritage=Math.max(heritage,congenitalOutput(s,source,l,m,'mysticism-v1',id,x=>x.gift===true&&x.family===family,l.liturgyRequirements?.[0]>=3600));
  }
  // The actual source interprets and conducts the rite. A recipient's eyes
  // cannot improve the precision of another practitioner's manifestation.
  if(mode!=='blessing')precisionGift=sacredSight(s,source,l,m);
 }else if(system==='godhood'){
  const mode=t.godhoodUse.mode,family=mode==='personal-law'?'sovereignty':mode==='manifestation'?'manifestation':mode==='delegated'||mode==='kingdom'?'legacy':mode==='anchor'?'construction':mode==='authority'?'authority':'affinity';
  const sovereign=Math.max(0,proofCount(m)-8);
  architecture+=15*proofCount(m)+Math.floor(m.open.length/4)+sovereign*sovereign*5+({jurisdiction:80,kingdom:110,'personal-law':250}[mode]??0);
  talent=apt(s,source,'godhood','godhood-'+family);
  heritage=8*familyInheritance(s,source,l,m,'godhood-v1',family);
  // Already authorised legacy delivery, not a new divine manifestation.
  if(['delegated','kingdom'].includes(mode)&&m.open.includes('spark'))
   heritage=Math.max(heritage,congenitalOutput(s,source,l,m,'godhood-v1','blood-of-celestial-dynasty',x=>x.family==='legacy'&&!!x.anatomy,l.alignmentRequirements?.[0]>=4800));
  // Jurisdictional sight follows an actual personal divine delivery, not
  // a borrowed grant. Read the source's formed authority and living sight.
  if(['anchor','authority','manifestation','jurisdiction','personal-law'].includes(mode)&&source===a&&m.open.includes('spark'))precisionGift=jurisdictionSight(s,source,l,m);
 }
 // Bounded calculation from validated native anatomy. No dormant trait,
 // unproven form or stored-but-unspent resource adds delivery.
 // Refined Arcane output and control previously remained at full strength
 // until stability reached zero, unlike its resistance and domain pressure.
 // A lawfully prepared origin cast is the distinct evolved exception.
 let condition=architectureCondition(s,source,system);
 if(system==='arcane'&&!plans.arcaneUse?.origin&&Number.isSafeInteger(m.stability)&&Number.isSafeInteger(l.stability)&&l.stability>0){
  condition=Number(BigInt(condition)*BigInt(Math.min(l.stability,Math.max(0,m.stability)))/BigInt(l.stability));
 }
 return {architecture:Math.min(2000,architecture),talent,heritage:Math.min(400,heritage),...(condition<100?{condition}:{}),...(precisionGift?{precisionGift}:{})};
}
export function scaleNativeBonus(bonus,profile){
 return profile?bonus*BigInt(profile.architecture+profile.heritage)*BigInt(profile.talent)*BigInt(profile.condition??100)/1000000n:bonus;
}
// Concentrated delivery already contains its attained structure and native
// expenditure. Preserve the relative matching heritage contribution, not
// a second architecture/talent multiplier or an extra reserve expenditure.
// This keeps an output gift meaningful when concentration dominates the
// ordinary flow term. No effect is applied to unmatched or control-only gifts.
export function scaleConcentratedRelease(release,profile,current){
 if(!profile)return release;
 const condition=BigInt(profile.condition??100);
 if(!current||!profile.heritage)return release*condition/100n;
 return release*BigInt(profile.architecture+profile.heritage)*condition/(100n*BigInt(profile.architecture));
}
export function currentDeliveryLaw(s,a,t,system,plans={}){
 if(s.embodiedAscension!==true)return false;
 const [m,laws]=pair(s,system,a,t,plans),l=laws?.[m?.law];
 return !!(system==='martial'?l?.mc01?.refinementDepthPercent:system==='arcane'||system==='runic'?l?.masteryGrowth:system==='soul'?l?.refinementRequirements&&l.perception>=7200:system==='dimensional'?l?.studyRequirements?.orientation>=43200:system==='transmutation'?l?.studyRequirements?.vital>=57600:system==='covenant'?l?.studyRequirements?.communication>=28800:system==='mysticism'?l?.liturgyRequirements?.[0]>=3600:system==='godhood'?l?.alignmentRequirements?.[0]>=4800:false);
}

// Per thousand of the personal, paid part only. Existing anatomy already
// prices refined channels, vessels and cores. Count the practitioner's
// extra handling here, without multiplying that structure a second time.
// Use recent paid load only. Number of actions and reserve size are not
// penalties, and an injury alone does not weaken the base release again.
const ordinary=Object.freeze({output:0,saving:0});
export function releaseQuality(s,a,t,system,plans){
 if(!currentDeliveryLaw(s,a,t,system,plans)||!personalRelease(s,a,t,plans,system))return ordinary;
 if(system==='mysticism'&&!plans.mysticism.charge||system==='transmutation'&&plans.transmutation.consume)return ordinary;
 if(system==='runic'&&s.runic[a].law!==s.runicPatterns[s.runicSites[t.runicUse.site].pattern].law)return ordinary;
 const profile=resourceProfile(s,a,system);
 if(!profile)return ordinary;
 const {quality:q,foundation:f}=profile,flow=q.throughput-100;
 // Affinity matters when energy must fit a body, carrier or partner.
 const aligned=t.combat.reinforcement||t.combat.imbue||system==='covenant'||system==='mysticism';
 const limit=60+3*flow;
 const steady=Math.min(limit,3*(q.potency-100)+(aligned?q.affinity-50:0));
 const packed=Math.min(limit-steady,(q.density-f.density-100)/2);
 const output=Math.floor((steady+packed)*q.stability/100);
 const saving=Math.floor(4*(q.purity-f.purity-60+flow)*q.stability/100);
 const {load}=energyState(s,a,system,profile);
 if(load<=20+flow)return {output,saving};
 // Throughput buys room for the next burst. Once over that threshold
 // unstable channels lose more energy. Compressed output disperses first,
 // while the potency of the controlled part of the release persists.
 const pressure=Math.min(100,Math.floor((load-20-flow)*(200-q.stability)/100));
 const retained=200-pressure;
 const delivered=Math.floor((steady*200+packed*retained)*q.stability/20000);
 // At worst 10% of personal output is lost. The attempted pulse is still
 // paid in full, with no refund for the energy that failed to reach contact.
 return {output:delivered-pressure,attempted:output,saving:Math.floor(saving*retained/200)};
}
// Establish the quality of a paid enhancement once. Never rescale its
// prepaid contacts or increase a spatial step's reach or a grant's life.
// Runic braces already took this path through their paid counter.
export function reinforceDelivery(s,a,t,plans,effect){
 if(effect.system==='runic'||effect.prepaid)return effect;
 const {output}=releaseQuality(s,a,t,effect.system,plans);
 if(!output)return effect;
 const result={...effect};
 for(const key of ['addedResistance','addedForce','addedSpeed','addedAcceleration','addedReflexes']){
  if(!effect[key])continue;
  // Round only the change toward zero, preserving one-unit effects.
  const raw=BigInt(effect[key]),value=raw+raw*BigInt(output)/1000n;
  if(value>BigInt(Number.MAX_SAFE_INTEGER))return {reason:'overflow'};
  result[key]=Number(value);
 }
 return result;
}

// Native output already accounts for several kinds of wear and strain.
 // Accuracy must also reflect the actual delivery apparatus, without
 // applying that same energy penalty a second time or comparing ranks.
const fraction=(value,limit)=>Number.isSafeInteger(value)&&Number.isSafeInteger(limit)&&limit>0?Math.min(100,Math.max(0,Math.floor(100*value/limit))):100;
function deliveryControlCondition(s,a,t,system){
 const hp=s.actors[a]?.living?.health;
 if(system==='martial')return Math.max(50,fraction(hp?.hp,hp?.maxHp));
 if(system==='soul'){
  return soulCombatCondition(s,a);
 }
 if(system==='runic'){
  const site=s.runicSites[t.runicUse.site],p=s.runicPatterns[site.pattern],l=s.runicLaws[p.law];
  return fraction(s.runicArtifacts[t.runicUse.site].integrity,l.materials?.[p.material]?.durability);
 }
 if(system==='dimensional'){
  const m=s.dimensional[a],l=s.dimensionalLaws[m.law];
  return Math.floor(fraction(m.integrity,l.integrity)*((m.strain===undefined||!l.strain?100:100-fraction(m.strain,l.strain)))/100);
 }
 if(system==='transmutation'){
  const m=s.transmutation[a],l=s.transmutationLaws[m.law];
  return Math.floor(Math.max(50,fraction(hp?.hp,hp?.maxHp))*((m.strain===undefined||!l.strain?100:100-fraction(m.strain,l.strain)))/100);
 }
 if(system==='covenant'){
  const m=s.covenant[a],l=s.covenantLaws[m.law];
  return m.strain===undefined||!l.maxStrain?100:100-fraction(m.strain,l.maxStrain);
 }
 return 100;
}
export function deliveryPrecision(s,a,t,system,plans){
 const p=refinedNative(s,a,t,system,plans);
 if(!p)return 0;
 // Accuracy and energy are separate: additional investment does not grant
 // automatic accuracy. Control, manifested structure and lineage do.
 // Advanced Runic grammar contains its own proved targeting/conduction
 // structure. Previously a supreme fixed inscription with no calibration
 // aimed like a foundation glyph, irrespective of its actual design.
 // This is accuracy only: never magnify its damage, borrow operator Order,
 // or improve an unproved pattern. Artifact wear still degrades control.
 let designControl=0,congenitalControl=0;
 if(system==='runic'){
  const site=s.runicSites[t.runicUse.site],pattern=s.runicPatterns[site.pattern],law=s.runicLaws[pattern.law],artifact=s.runicArtifacts[t.runicUse.site];
  if(law.masteryGrowth&&artifact?.proven){
   const glyphs=pattern.glyphs.map(k=>law.glyphs[k]),roots=glyphs.filter(g=>g.kind==='root').length;
   // Round the design's discrete control contribution before wear is applied.
   // A proved Order III cored pattern retains a point at ordinary service wear,
   // but cannot retain it when its material is nearly destroyed.
   designControl=Math.ceil(runicDesignMinimum(glyphs,roots,glyphs.length-roots,pattern.core)/2);
   // Calibration is actual enduring physical alignment. At level one the
   // old architecture rounding often credited no targeting improvement.
   // This is control of the existing discharge, not extra artifact power.
   designControl+=2*(artifact.calibration?.level??0);
   const operator=s.runic?.[a],id='heavens-inscription-hand';
   // The congenital hand can direct its own understood inscription with
   // exceptional accuracy. It cannot make an unknown or borrowed design
   // stronger, create charge, or substitute for a damaged hand.
   const functional=!(s.actors[a]?.living?.health?.injuries??[]).some(i=>i.blocks?.some(k=>['grip','dexterity','manipulation'].includes(k)));
   if(s.embodiedAscension===true&&artifact.creator===a&&operator?.law===pattern.law&&operator.patterns[site.pattern]===patternPracticeRequired(law,pattern)&&functional&&innate(s,a,law,'runic-v1',id,t=>t.gift==='precision'))
    congenitalControl=4+2*stage(operator.architecture?.[id]);
  }
 }
 // An output-only inherited affinity is not also a targeting gift.
 // Preserve the explicit Martial control and Arcane magical-control
 // specialties, along with each system's own perception expression and
 // the proved Runic design. Historical laws retain their original coupling.
 let controlHeritage=p.heritage;
 if(currentDeliveryLaw(s,a,t,system,plans)&&system!=='martial'){
  controlHeritage=0;
  if(system==='arcane'){
   const m=s.arcane[a],l=s.arcaneLaws[m.law];
   controlHeritage=3*specialty(s,a,l,m,'arcane-v1','magical-control');
  }
 }
 const learned=Math.floor((p.architecture-100)/30)+Math.floor((p.talent-100)/40)+Math.floor(controlHeritage/40)+designControl;
 const inherited=(p.precisionGift??0)+congenitalControl;
 // A fully mastered conventional application does not erase exceptional
 // inherited control. Keep the ordinary ceiling and give actual innate
 // precision a separate bounded contribution. Older laws retain their cap.
 const control=s.embodiedAscension===true?Math.min(30,learned)+Math.min(18,inherited):Math.min(30,learned+inherited);
 return Math.floor(control*(p.condition??100)*deliveryControlCondition(s,a,t,system)/10000);
}
// A personal release can contest matching perception, not a different
// discipline's evasion. Delegated rites must not borrow recipient sight.
export function matchedNativeTracking(t,system,channel){
 if(system==='covenant')return channel==='spiritual'&&['cooperative','projection','embodiment','network'].includes(t.covenantUse?.mode);
 if(system==='mysticism')return ['magical','spiritual'].includes(channel)&&['manifestation','incarnation'].includes(t.mysticismUse?.mode);
 if(system==='godhood')return ['magical','spiritual'].includes(channel)&&['anchor','authority','manifestation','personal-law'].includes(t.godhoodUse?.mode)&&!t.godhoodUse.source;
 return false;
}
export function nativeEvasion(s,a,kind,incomingSystem,onlySystem,tracking=0,seconds=0,{passiveOnly=false,follow=0}={}){
 const hp=s.actors[a]?.living?.health;if(!hp?.hp)return 0;
 const candidates=[0],condition=Math.max(50,Math.floor(100*hp.hp/hp.maxHp));
 // Apply matched tracking only to the defence it actually follows. A
 // hybrid may still evade with another intact native apparatus; the two
 // are alternatives, not additive defences or a shared accuracy pool.
 // Exceptional sight remains useful when ordinary learned evasion reaches
 // its ceiling. Raise only that apparatus's ceiling by the actual intact
 // inherited perception; the sight is already present in value, not added twice.
 // A release can follow an opponent's natural movement. A paid
 // expression still protects the defender, and its own defensive bonus
 // cannot also serve as the attacker's aim. Resolve this per apparatus
 // before taking the best one, including on hybrid bodies.
 const add=(system,value,active=0,innateSight=0,form=false)=>{
  const trained=Math.min(30+Math.min(18,Math.floor(innateSight*condition/100)),Math.floor(value*condition/100));
  const passive=form?0:trained,paid=form?trained:Math.floor(active*condition/100);
  const followed=system===incomingSystem?tracking:follow;
  candidates.push(Math.max(0,passive-followed)+(passiveOnly?0:paid));
 };
 if(kind==='kinetic'){
  const m=s.martial?.[a],l=s.martialLaws?.[m?.law];
  if((!onlySystem||onlySystem==='martial')&&l?.refinementLaw&&m.awake){
   const anatomy=proofCount(m)*2+Math.floor((m.open?.length??0)/24)+3*(m.mc01?.chambers?.length??0)+(m.mc01?.core?6:0);
   const motor=apt(s,a,'martial','martial-motor-coordination');
   const condition=architectureCondition(s,a,'martial'),sight=martialSight(s,a,l,m);
   add('martial',Math.floor(condition*(anatomy*motor/200+sight)/100),Math.floor(condition*(bladeManifestationPresence(s,a,seconds)?.kineticEvasion??0)/100),Math.floor(condition*sight/100));
  }
  const g=s.transmutation?.[a],law=s.transmutationLaws?.[g?.law];
  if((!onlySystem||onlySystem==='transmutation')&&law?.refinementLaw&&g.form?.remaining>0&&g.form.kind==='resilience'&&g.form.until>s.time&&g.form.until>=s.time+seconds&&g.strain<law.strain){
   add('transmutation',Math.floor(architectureCondition(s,a,'transmutation')/100*((proofCount(g)+count(g,k=>['skeletal','muscular'].includes(law.positions[k].axis))/10)*apt(s,a,'transmutation','genesis-adaptation')/200)),0,0,true);
  }
 }else if(kind==='magical'){
  const m=s.arcane?.[a],l=s.arcaneLaws?.[m?.law];
  if((!onlySystem||onlySystem==='arcane')&&l?.refinementLaw&&m.circle>=0&&m.stability){
   const formed=count(m,k=>k.startsWith('affinity-')||k.startsWith('formation-'));
   const sight=sightFunctional(s,a)?Math.max(arcaneSight(s,a,l,m),max(expressed(s,a,'arcane-v1').map(c=>{
    const t=l.identity?.traits[c.id],catalog=s.inheritanceCatalog?.[c.id];
    return c.origin==='inherited'&&catalog?.nativeLaw==='arcane-v1'&&catalog.grade==='supreme'&&t?.gift==='eyes'?3+3*stage(m.architecture?.[c.id]):0;
   }))):0;
   // Seeing the opposing spell's weave aids evasion, not passive absorption.
   const stability=Math.min(100,Math.floor(100*m.stability/(l.stability??100)));
   const anatomy=architectureCondition(s,a,'arcane');
   const exceptional=l.masteryGrowth?Math.floor(arcaneSight(s,a,l,m)*anatomy*stability/10000):0;
   add('arcane',Math.floor(anatomy/100*((Math.floor((m.circle+formed/3)*apt(s,a,'arcane','arcane-magical-control')/200)+sight)*stability/100)),Math.floor(anatomy*stability*(arcaneManifestationPresence(s,a,m,seconds)?.magicalEvasion??0)/10000),exceptional);
  }
  // A spatial distortion and an ordinary spell share a damage channel,
  // but only actual dimensional delivery exposes a lattice to Spatial Eye.
  // Use the existing delivery condition, not a free teleport or ward.
  if(incomingSystem==='dimensional'&&(!onlySystem||onlySystem==='dimensional')){
   const space=s.dimensional?.[a],law=s.dimensionalLaws?.[space?.law];
   if(law?.refinementLaw&&space.integrity>0){
    const sight=spatialSight(s,a,law,space);
    add('dimensional',Math.floor(sight*architectureCondition(s,a,'dimensional')*deliveryControlCondition(s,a,{},'dimensional')/10000));
   }
  }
 }else if(kind==='spiritual'){
  const m=s.souls?.[a],l=s.soulLaws?.[m?.law];
  if((!onlySystem||onlySystem==='soul')&&l?.refinementLaw&&m.coherence&&m.integrity&&m.consciousness){
   const control=apt(s,a,'soul','soul-spiritual-perception');
   const perception=Math.max(soulSight(s,a,l,m),max(expressed(s,a,'soul-v1').map(c=>l.traits?.[c.id]?.specialties?.['spiritual-perception']??0)));
   // A high workload is not thousands of additional evasion points.
   // Preserve the ordinary four-unit perception coefficient at full
   // comprehension while keeping the actual attained transformations,
   // specialty, spiritual condition and independent tracking intact.
   const learned=soulPerceptionContribution(l,m)/2;
   const anatomy=architectureCondition(s,a,'soul'),spiritualCondition=soulCombatCondition(s,a);
   const exceptional=l.perception>=7200?Math.floor(anatomy*soulSight(s,a,l,m)*control*spiritualCondition/2000000):0;
   add('soul',Math.floor(anatomy/100*((proofCount(m)+learned+perception)*control*spiritualCondition/20000)),Math.floor(anatomy*(soulManifestationPresence(s,a,seconds)?.spiritualEvasion??0)/100),exceptional);
  }
 }
 // Reading an incoming biological or spiritual pattern is not automatic
 // absorption, a new counter, or generic cross-channel evasion.
 if(kind==='kinetic'&&incomingSystem==='transmutation'&&(!onlySystem||onlySystem==='transmutation')){
  const m=s.transmutation?.[a],l=s.transmutationLaws?.[m?.law];
  if(l?.refinementLaw&&m.strain<l.strain)add('transmutation',Math.floor(genesisSight(s,a,l,m)*architectureCondition(s,a,'transmutation')*(100-fraction(m.strain,l.strain))/10000));
 }
 if(kind==='spiritual'&&incomingSystem==='covenant'&&(!onlySystem||onlySystem==='covenant')){
  const m=s.covenant?.[a],l=s.covenantLaws?.[m?.law];
  if(l?.refinementLaw&&m.strain<l.maxStrain)add('covenant',Math.floor(covenantSight(s,a,l,m)*architectureCondition(s,a,'covenant')*(100-fraction(m.strain,l.maxStrain))/10000));
 }
 // These senses recognise their own incoming expressions only. They
 // never consume a patron's power, establish a claim, or confer a ward.
 if(['magical','spiritual'].includes(kind)&&incomingSystem==='mysticism'&&(!onlySystem||onlySystem==='mysticism')){
  const m=s.mysticism?.[a],l=s.mysticismLaws?.[m?.law];
  if(l?.refinementLaw&&m.vessel)add('mysticism',Math.floor(sacredSight(s,a,l,m)*architectureCondition(s,a,'mysticism')/100));
 }
 if(['magical','spiritual'].includes(kind)&&incomingSystem==='godhood'&&(!onlySystem||onlySystem==='godhood')){
  const m=s.divineFirmaments?.[a],l=s.divineFirmamentLaws?.[m?.law];
  if(l?.refinementLaw&&m.open?.includes('spark'))add('godhood',Math.floor(jurisdictionSight(s,a,l,m)*architectureCondition(s,a,'godhood')/100));
 }
 // Do not stack several disciplines into a synthetic universal defence rank.
 return Math.max(...candidates);
}
