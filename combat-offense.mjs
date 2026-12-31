import {inheritedRelease} from './inherited-might.mjs';
// Native offensive output is a pre-action calculation, not a second attack or resource owner.
import {mightForce,resonantRelease} from './combat-ancestry.mjs';
import {aptitudeGrade as martialGrade} from './martial-identity.mjs';
import {aptitudeGrade as soulGrade,soulSpecialty} from './soul-identity.mjs';
import {refinedNative,scaleNativeBonus,scaleConcentratedRelease,currentDeliveryLaw,releaseQuality,comprehensionContribution} from './native-combat-delivery.mjs';
import {embodiedCapability,embodiedDevelopment} from './native-durability.mjs';
import {martialAscensionMultiplier,martialBodyScale,meridians} from './martial-mc01.mjs';
import {arcaneAscension,arcaneFocusPercent} from './arcane-refinement.mjs';
import {soulAscension,soulBodyScale,soulCombatCondition} from './soul-refinement.mjs';
import {dimensionalAscension,dimensionalBodyScale} from './dimensional-refinement.mjs';
import {genesisAscension} from './transmutation-refinement.mjs';
import {runicArtifactAscension} from './runic-refinement.mjs';
import {covenantAscension,covenantBodyScale} from './covenant-refinement.mjs';
import {mysticismAscension} from './mysticism-refinement.mjs';
import {godhoodAscension} from './godhood-refinement.mjs';
const own=(o,k)=>!!o&&Object.hasOwn(o,k);
const baseGrade=(s,a,discipline)=>s.actors[a].living.development?.potential.find(g=>g.disciplines.includes(discipline))?.profile??'F';
const motor={F:100,E:108,D:118,C:132,B:150,A:175,S:210,SS:260};
const resonance={F:100,E:105,D:112,C:125,B:145,A:170,S:205,SS:250};
const forms=['projection','incarnation','split','domain','world','primordial'];
const max=BigInt(Number.MAX_SAFE_INTEGER),n=BigInt,positive=x=>Number.isSafeInteger(x)&&x>0;
export {comprehensionContribution} from './native-combat-delivery.mjs';
// Exact integer square root: divine energy has a distinct scale from mortal MU/SU.
function root(x){if(x<2n)return x;let a=x,b=(a+x/a)/2n;while(b<a){a=b;b=(a+x/a)/2n;}return a;}
// A registered application explicitly authorizes its offensive use; mere perception
// or remote/knowledge-only access is not a local spiritual attack.
export function offensiveSystem(t){
 if(t.combat?.scaling==='patronage')return 'patronage';
 if(t.combat?.scaling!=='native')return null;
 if((own(t,'martialUse')||own(t,'martialIntentUse'))&&t.combat.damageKind==='kinetic')return 'martial';
 if(own(t,'arcaneUse')&&t.combat.damageKind==='magical')return 'arcane';
 if(own(t,'soulAccess')&&t.combat.damageKind==='spiritual'&&forms.includes(t.soulAccess?.form))return 'soul';
 if(own(t,'runicUse')&&t.combat.damageKind==='magical'&&!t.runicUse?.relay)return 'runic';
 if(own(t,'dimensionalUse')&&t.combat.damageKind==='magical'&&['weave','fold'].includes(t.dimensionalUse?.application))return 'dimensional';
 if(own(t,'transmutationUse')&&t.combat.damageKind==='kinetic'&&t.transmutationUse?.application==='metamorphic')return 'transmutation';
 if(own(t,'covenantUse')&&t.combat.damageKind==='spiritual'&&[undefined,'cooperative','projection','embodiment','network'].includes(t.covenantUse?.mode))return 'covenant';
 if(own(t,'mysticismUse')&&['spiritual','magical'].includes(t.combat.damageKind)&&[undefined,'manifestation','legate','sanctified','domain','mandate','incarnation','sovereign','sanctum','concord','theophany'].includes(t.mysticismUse?.mode))return 'mysticism';
 if(own(t,'godhoodUse')&&['spiritual','magical'].includes(t.combat.damageKind)&&['domain','anchor','authority','manifestation','delegated','jurisdiction','kingdom','personal-law'].includes(t.godhoodUse?.mode))return 'godhood';
 return null;
}
// A direct bodily technique still delivers through the actual attained
// body. A projected/area/weapon attack has its own delivery apparatus.
// Actual mastered apex bodily techniques can deliver a direct structural
// application through the same carrier. Intent and projected attacks do not.
export function martialStructureForce(s,a,t){
 const c=t.combat,u=t.martialUse,m=s.martial?.[a],completed=m?.mc01?.apex?.completed;
 if(s.embodiedAscension!==true||c.kind!=='battlefield'||!(['breach','protect'].includes(c.mode)||c.mode==='disrupt'&&c.fatal===true)||c.damageKind!=='kinetic'||!['worldborne','primordial'].includes(u?.application)||!completed?.includes(u.application)||!m.depth?.techniques[u.technique]?.proven)return 1;
 return embodiedCapability(s,a,'martial').force;
}
export function nativeBodilyForce(s,a,t,system,reinforcement=null,gift){
 if(system==='martial'&&t.combat.kind==='battlefield')return martialStructureForce(s,a,t);
 const c=t.combat;
 if(!(s.embodiedAscension===true&&['strike','area'].includes(c.kind)&&c.damageKind==='kinetic'&&(c.reach??2)<=2&&(system==='martial'&&!!t.martialUse&&!['projection','intent','manifestation'].includes(t.martialUse.application)||system==='transmutation')&&!c.weapon&&!c.naturalForm&&!c.hunterKit))return 1;
 const body=embodiedCapability(s,a,system).force;
 const force=c.kind==='strike'&&!c.imbue&&!t.martialUse?.scope?mightForce(gift,body):body;
 // This is an actual local bodily carrier, not a second multiplication
 // of native output. Only the already paid, matching native allocation
 // can supply additional force. Remote, area and weapon owners retain
 // their own delivery rules; no hybrid borrowing or scope amplification.
 const added=c.kind==='strike'&&reinforcement?.prepaid&&reinforcement.system===system&&positive(reinforcement.addedForce)?reinforcement.addedForce:0;
 return Math.min(Number.MAX_SAFE_INTEGER,force+added);
}
export function nativeOffense(s,a,t,plans={},reinforcement=null,gift){
 const system=offensiveSystem(t),bad={reason:'combat-native-capability'};
 if(!system)return bad;
 let bonus,personalHarmony,release=0n;const investment=BigInt(plans.investment??1);
 if(system==='martial'){
  const m=s.martial?.[a],p=plans.technique,l=s.martialLaws?.[m?.law],u=t.martialUse;
  if(!m?.awake||!l||!positive(p?.cost)||(u?p.technique!==u.technique||!m.depth?.techniques[u.technique]?.proven:p.intent!==t.martialIntentUse.domain||!m.high?.intent))return bad;
  const nominal=u?s.martialTechniques[u.technique].vitalCost:s.martialHigh[m.law].intent.cost;
  const refined=Object.entries(m.depth?.refined??{}).filter(([k,v])=>v>=l.depth?.refinement[k]).length;
  // Open conduits, completed tempering and actual formed reservoirs improve delivery.
  // On steep MC-01 laws deepening a meridian must not erase its original
  // contribution. Additional earned conventional depth improves conduction
  // modestly even once the original anatomical count bonus is saturated.
  // Normalize each pathway against its own foundation, not the absolute
  // preparation workload; inherited extra pathways do not duplicate it.
  const depthBonus=l.mc01?.refinementDepthPercent?Math.min(100,Math.floor(meridians.reduce((sum,k)=>{
   const base=l.depth.refinement[k],earned=m.depth?.refined[k]??0;
   return sum+Math.max(0,Math.floor((earned-base)*100/base));
  },0)/(10*meridians.length))):0;
  const structure=100+Math.min(400,m.open.length*2+refined*5+(m.depth?.sea?25:0)+(m.mc01?.chambers.length??0)*10+(m.mc01?.core?40:0))+depthBonus;
  const grade=martialGrade(s,a,{kind:'study-technique'})??baseGrade(s,a,'martial');
  // Apex circulation increases the amount paid to deliver an art.
  // Feeding that overhead into both the ordinary and concentrated
  // terms gave a realm 24 contact a second 33-fold multiplier.
  const conducted=n(p.cost)/n(p.circulationFactor??1);
  const energy=n(nominal)*investment>conducted?n(nominal)*investment:conducted;
  bonus=energy*n(structure)*n(motor[grade]??100)/10000n+2n*n(Math.max(0,p.modifier));
  // External force, Intent and Manifestation conduct paid energy through
  // the attained Martial anatomy. The old capped conduit bonus alone
  // could not keep pace with the same anatomy's permanent resistance.
  // Keep projected output separate from the physical contact carrier;
  // use only Martial depth, never a hybrid's stronger foreign body.
  // Any proven compatible release uses that attained architecture, including
  // original techniques; the native planner has already checked eligibility.
  const stage=u?.application==='projection'?'external':u?.application;
  const earlier={external:12,intent:10,manifestation:8}[stage];
  const mature=l.mc01?.refinementDepthPercent&&l.mc01.apex?.[stage]&&m.mc01?.apex?.completed.includes(stage);
  const divisor=earlier??(mature?8:0);
  // A proven mature art must conduct through its attained architecture as
  // well. Previously only External Force, Intent and Manifestation used
  // this term, even when an independently paid later art was available.
  // Preserve scope-wide effects with their own geography owner.
  if(s.embodiedAscension===true&&l.refinementLaw&&['strike','area'].includes(t.combat.kind)&&!t.combat.weapon&&!u?.scope&&divisor&&
     (mature||l.mc01?.embodiment?.[stage]&&m.mc01?.embodiment?.includes(stage))){
   const depth=embodiedDevelopment(s,a).find(([key])=>key==='martial')?.[1]??0;
   const scale=martialBodyScale(s,m);
   // The concentrated release follows the actual attained bodily curve,
   // separately from the ordinary reserve/throughput contribution.
   release=energy*n(scale===null?2**depth-1:scale-martialAscensionMultiplier(s,m))/n(divisor);
  }
 }else if(system==='arcane'){
  const m=s.arcane?.[a],p=plans.arcaneUse,l=s.arcaneLaws?.[m?.law],spell=s.arcaneSpells?.[t.arcaneUse.spell];
  if(!m||!l||!spell||p?.spell!==t.arcaneUse.spell||!m.spells[p.spell]?.proven||!positive(p.cost))return bad;
  const components=spell.components.map(k=>l.principles[k]),nominal=components.reduce((v,k)=>v+n(k.mu),0n),complexity=components.reduce((v,k)=>v+k.complexity,0);
  const efficiency=100n+3n*n(l.control[m.circle])+n(l.throughput[m.circle])/4n+5n*n(complexity);
  // Economy/identity discounts preserve the woven spell's output; a stronger paid
  // manifestation can exceed nominal formula energy. Precision contributes separately.
  const formulaCost=n(p.formulaCost??p.cost);
  const energy=nominal*investment>formulaCost?nominal*investment:formulaCost;
  bonus=energy*efficiency/100n+2n*n(Math.max(0,p.modifier));
 }else if(system==='soul'){
  const m=s.souls?.[a],p=plans.soulAccess,l=s.soulLaws?.[m?.law];
  if(!m||!l||!positive(p?.su)||!m.coherence||!m.integrity||!m.consciousness)return bad;
  const nodes=m.open.filter(k=>k.startsWith('node-')).length,anchors=m.open.filter(k=>k.startsWith('anchor-')).length;
  const grade=soulGrade(s,a,l,{kind:'study-resonance'})??baseGrade(s,a,'soul');
  const specialty=soulSpecialty(s,a,l,{kind:'study-resonance'});
  const structure=100n+(l.groupedAptitude?comprehensionContribution(m.resonance,l.resonance,30)+comprehensionContribution(m.refinement,l.refinement,32):5n*n(m.resonance)+4n*n(m.refinement))+n(nodes)+n(anchors)/2n+5n*n(Math.max(0,p.modifier))+2n*n(specialty);
  const condition=n(soulCombatCondition(s,a));
  bonus=n(p.su)*structure*n(resonance[grade]??100)*condition/1000000n;
  // A paid direct Soul release can concentrate the attained identity's
  // actual integrated scale. The old capped study contribution and small
  // circulation bonus left an early projection unable to threaten a
  // comparably embodied opponent. Later forms already purchase much more
  // native output, so their additional concentration is more moderate.
  // Never borrow a hybrid's Martial force or a remote application's
  // separately owned delivery. A mature, expressly funded Chorus conducts
  // through its own domain, not a second spiritual attack. The expenditure,
  // coherence and architecture condition still govern the release.
  if(s.embodiedAscension===true&&l.refinementRequirements&&l.perception>=7200&&
     ['strike','area'].includes(t.combat.kind)&&!t.soulAccess.trait&&(!t.soulAccess.chorus||m.proofs.length>12&&p.presence?.foundation===t.soulAccess.chorus)){
   const scale=soulBodyScale(s,l,m),flow=soulAscension(s,l,m);
   const divisor={projection:2,incarnation:3,split:4,domain:6,world:8,primordial:10}[t.soulAccess.form];
   if(scale!==null&&divisor)release=n(p.su)*n(Math.max(0,scale-flow))*condition/(100n*n(divisor));
  }
 }else if(system==='runic'){
  const u=t.runicUse,p=plans.runicUse,site=s.runicSites?.[u.site],artifact=s.runicArtifacts?.[u.site],pattern=s.runicPatterns?.[site?.pattern],l=s.runicLaws?.[pattern?.law];
  if(!p||p.site!==u.site||!artifact?.proven||!l||!site||(!site.portable&&site.location!==t.location))return bad;
  // A physical inscription delivers power, rather than the operator's cultivation rank.
  // Charge already routed by the native plan is counted once, never again as mana.
  const glyphs=pattern.glyphs.map(k=>l.glyphs[k]),roots=glyphs.filter(k=>k.kind==='root').length;
  const base=glyphs.reduce((v,g)=>v+g.mu-(g.discount??0),0),scale=l.maxOrder>=10?Math.ceil(t.context.seconds/2):1;
  const nominal=n(Math.max(1,base))*n(scale);
  const paid=p.apex?p.costs.reduce((v,x)=>v+n(x.charge),0n):n(p.cost)+n(p.charge)+n(p.donorCharge??0)+n(p.latticeSupply?.charge??0);
  if(paid<=0n)return bad;
  // A coordinated array activates each inscription, unlike a network that
  // merely routes stored energy into the receiving inscription. Secondary
  // glyphs must conduct their own paid charge at their own material and
  // design strength; the primary cannot amplify every donor as its own.
  const array=s.embodiedAscension===true&&l.refinementLaw&&p.apex&&u.array;
  const primaryPaid=array?n(p.costs.find(x=>x.site===u.site)?.charge??0):paid;
  const energy=nominal*investment>primaryPaid?nominal*investment:primaryPaid;
  const material=l.materials[pattern.material],core=l.cores[pattern.core];
  // Reinforcement and stability spend a share of a direct circuit's
  // discharge protecting its structure, not delivering offensive energy.
  // A counter deliberately routes the whole circuit into interception.
  const split=s.embodiedAscension===true&&l.masteryGrowth&&pattern.core&&!plans.runicGuard&&!p.apex&&!u.network&&!u.array&&!u.construct&&!u.authority;
  const defensive=split?glyphs.filter(g=>g.kind==='modifier'&&g.guard>0):[];
  const allocated=defensive.reduce((v,g)=>v+Math.max(0,g.mu-(g.discount??0)),0);
  const attackEnergy=allocated?energy*n(Math.max(1,base-allocated))/n(Math.max(1,base)):energy;
  const load=glyphs.reduce((v,g)=>v+g.load,0)-defensive.reduce((v,g)=>v+g.load,0);
  const modifier=Math.max(0,p.modifier-defensive.reduce((v,g)=>v+g.bonus,0));
  const delivery=100n+2n*n(load)+12n*n(roots-1)+n(material.tolerance)+n(core?.throughput??0)/2n;
  // Wear reduces delivery, but remains paid and validated by the existing artifact owner.
  const condition=50n+50n*n(artifact.integrity)/n(material.durability);
  bonus=(attackEnergy*delivery*condition/10000n+2n*n(modifier))*BigInt(runicArtifactAscension(s,l,pattern,artifact));
  if(array)for(const debit of p.costs){
   if(debit.site===u.site)continue;
   const member=s.runicArtifacts[debit.site],design=s.runicPatterns[s.runicSites[debit.site].pattern],law=s.runicLaws[design.law];
   const glyphs=design.glyphs.map(k=>law.glyphs[k]),roots=glyphs.filter(k=>k.kind==='root').length;
   const material=law.materials[design.material],core=law.cores[design.core];
   const conduction=100n+2n*n(glyphs.reduce((v,g)=>v+g.load,0))+12n*n(roots-1)+n(material.tolerance)+n(core?.throughput??0)/2n;
   const integrity=50n+50n*n(member.integrity)/n(material.durability);
   bonus+=n(debit.charge)*conduction*integrity/10000n*BigInt(runicArtifactAscension(s,law,design,member));
  }
 }else if(system==='dimensional'){
  const u=t.dimensionalUse,p=plans.dimensional,m=s.dimensional?.[a],l=s.dimensionalLaws?.[m?.law];
  if(!m||!l||!p||p.kind!==u.application||!positive(p.sru)||!m.anchors.includes(u.anchor)||!m.integrity)return bad;
  const fold=u.application==='fold',count=g=>m.open.filter(k=>l.positions[k].group===g).length;
  const nominal=fold?7:5,energy=n(p.sru)>n(nominal+(u.authority?2:0))*investment?n(p.sru):n(nominal+(u.authority?2:0))*investment;
  const geometry=100n+(l.studyRequirements?comprehensionContribution(m.study[fold?'folding':'fabric'],l.studyRequirements[fold?'folding':'fabric'],8*l.study):8n*n(m.study[fold?'folding':'fabric']??0))+2n*n(count('pathway'))+n(count('junction'))/2n+n(count('boundary'))/2n+(fold?20n:0n);
  const integrity=50n+50n*n(m.integrity)/n(l.integrity),stability=100n-50n*n(m.strain)/n(l.strain);
  bonus=energy*geometry*integrity*stability/1000000n+2n*n(Math.max(0,p.modifier));
  // A completed local fold focuses the paid resonance through the attained
  // lattice. The flow-only contribution fell behind the same native
  // body's resistance even at Attainment V. Weave disperses the effect;
  // fold concentrates it, but both keep their actual load, wear and cost.
  // No borrowed hybrid physique, authority field, remote displacement,
  // geography effect or unearned fold is included in this release.
  if(s.embodiedAscension===true&&l.studyRequirements?.orientation>=43200&&
     ['strike','area'].includes(t.combat.kind)&&m.proofs.includes(u.application)){
   const scale=dimensionalBodyScale(s,l,m),flow=dimensionalAscension(s,l,m);
   if(scale!==null)release=n(p.sru)*n(Math.max(0,scale-flow))*integrity*stability/(10000n*(fold?1n:3n));
  }
 }else if(system==='transmutation'){
  const p=plans.transmutation,m=s.transmutation?.[a],l=s.transmutationLaws?.[m?.law],h=s.actors[a].living.health;
  // This is self-directed physical amplification. It never rewrites the victim's
  // biology, claims treatment consent or activates a form without its native action.
  if(!m||!l||!p?.metamorph||!positive(p.gcu)||!positive(p.metabolic)||!['resilience','endurance'].includes(m.form?.kind))return bad;
  const resilience=m.form.kind==='resilience',axes=resilience?['skeletal','muscular']:['circulatory','respiratory'];
  const formed=m.open.filter(k=>axes.includes(l.positions[k].axis)).length;
  const reinforcement=100n+3n*n(formed)+(l.studyRequirements?comprehensionContribution(m.study.modification,l.studyRequirements.modification,8*l.study)+comprehensionContribution(m.study.metamorphosis,l.studyRequirements.metamorphosis,6*l.study):8n*n(m.study.modification??0)+6n*n(m.study.metamorphosis??0))+(resilience?40n:10n);
  const condition=50n+50n*n(h.hp)/n(h.maxHp),regulation=100n-50n*n(m.strain)/n(l.strain);
  const energy=(6n*investment>n(p.gcu)?6n*investment:n(p.gcu))+2n*n(p.metabolic);
  bonus=energy*reinforcement*condition*regulation/1000000n+2n*n(Math.max(0,p.modifier));
 }else if(system==='covenant'){
  const u=t.covenantUse,p=plans.covenant,m=s.covenant?.[a],l=s.covenantLaws?.[m?.law];
  if(!m||!l||p?.kind!=='channel-harmony'||!positive(p.cru))return bad;
  // Only a successfully prepared pact or per-mission consented network may deliver power.
  const ids=u.mode==='network'?s.covenantNetworks?.[u.network]?.pacts:[u.pact];
  if(!ids?.length||(u.mode==='network'?!p.networkUse:!p.pactId))return bad;
  const peers=ids.map(k=>s.covenantPacts[k]?.spirit);
  if(peers.some(k=>!s.covenant?.[k]))return bad;
  const links=m.open.filter(k=>k.startsWith('link-')).length,nodes=m.open.filter(k=>k.startsWith('node-')).length;
  const nominal=({cooperative:10,projection:14,embodiment:18,network:28})[u.mode]??8;
  // A prepared efficiency discount conserves reserve, not conducted output.
  // Investment scales both channels once; only actual CRU is debited.
  const paid=n(p.cru),output=Number.isSafeInteger(p.resonanceOutput)&&p.resonanceOutput>0?n(p.resonanceOutput)*investment:paid,conducted=paid>output?paid:output;
  const energy=conducted>n(nominal)*investment?conducted:n(nominal)*investment;
  const harmony=100n+(l.studyRequirements?comprehensionContribution(m.study.harmony,l.studyRequirements.harmony,8*l.study):8n*n(m.study.harmony??0))+n(links)+n(nodes)/2n+12n*n(peers.length);
  // Actual formed peer nexuses contribute, not an assumed consent or second drain.
  const peerStrength=peers.reduce((v,k)=>v+n(Math.min(30,s.covenant[k].open.length)),0n);
  const regulation=100n-50n*n(m.strain)/n(l.maxStrain);
  bonus=energy*(harmony+peerStrength)*regulation/10000n+2n*n(Math.max(0,p.modifier));
  // A partner can make the pact stronger. The wielder’s own communion
  // does not multiply that partner’s contribution or the size of a network.
  personalHarmony=energy*(harmony-12n*n(peers.length))*regulation/10000n;
  // A fulfilled, finite harmony routes paid personal CRU through the
  // attained nexus rather than merely the early reserve-flow curve.
  // The measured Grade V one-shot (553) previously failed to penetrate
  // even the 760 spiritual resistance of the local Rank IV firmament.
  // Concentrate only real personal resonance, not a partner's body,
  // reserve, hypothetical permission or new area-wide authority.
  if(s.embodiedAscension===true&&l.studyRequirements?.communication>=28800&&
     ['strike','area'].includes(t.combat.kind)&&!p.proof&&m.proofs.includes('harmony')&&
     (u.mode==='network'?p.networkUse:p.channel||p.consumePermission)){
   const grade=u.mode==='network'?p.conductingGrade:undefined;
   const scale=covenantBodyScale(s,l,m,grade),flow=covenantAscension(s,l,m,grade);
   const divisor={cooperative:2,projection:2,embodiment:3,network:4}[u.mode]??1;
   if(scale!==null)release=conducted*n(Math.max(0,scale-flow))*regulation/(100n*n(divisor));
  }
 }else if(system==='mysticism'){
  const p=plans.mysticism,u=t.mysticismUse,kind='use-'+(u.mode??'blessing');
  if(!p||p.kind!==kind)return bad;
  const source=p.source??(kind==='use-blessing'?s.mysticismBlessings?.[a]?.source:a),m=s.mysticism?.[source];
  if(!m)return bad;
  // Charges were either prepaid in finite sacred permissions or paid now.
  // Domain/manifestation/permission use is consumed by the existing rite resolver.
  const vessel={blessing:4,manifestation:6,legate:8,sanctified:5,domain:10,mandate:12,incarnation:16,sovereign:20,sanctum:12,concord:24,theophany:32}[u.mode??'blessing'];
  if(!positive(vessel))return bad;
  const mode=u.mode??'blessing',channel=100n+(m.vessel&&mode!=='blessing'?15n:0n)+(['manifestation','legate','incarnation','sovereign'].includes(mode)?10n:0n)+(['domain','mandate','incarnation','sovereign','sanctum','concord','theophany'].includes(mode)?20n:0n)+(['incarnation','sovereign','theophany'].includes(mode)?25n:0n);
  const energy=n(p.charge)>n(vessel)*investment?n(p.charge):n(vessel)*investment;
  bonus=energy*channel/100n+2n*n(Math.max(0,p.modifier));
 }else if(system==='godhood'){
  const p=plans.godhood,u=t.godhoodUse;
  if(!p||p.kind!=='use-'+u.mode)return bad;
  const source=p.source??a,m=s.divineFirmaments?.[source],d=s.divineDomains?.[u.domain];
  if(!m||!d||d.location!==t.location)return bad;
  const paid=n(p.deu??0)+n(p.sourceDeu??0)+n(p.reserveSpent??0);
  if(paid<=0n)return bad;
  // Divine Essence has its own order of magnitude. A square-root conversion
  // allows genuinely advanced divine expenditure without linear DEU-to-HP inflation.
  const nominal=({domain:1000,anchor:2000,authority:25000,manifestation:5000,delegated:5000,jurisdiction:1000000,kingdom:25000,'personal-law':30100000})[u.mode];
  const energy=paid>n(nominal)*investment?paid:n(nominal)*investment;
  const formed=m.open.filter(k=>k.startsWith('node-')||k.startsWith('interface-')||k.startsWith('anchor-')).length;
  const authority=100n+n(formed)/2n+(m.anchor?20n:0n)+(m.personalLaw?50n:0n);
  bonus=root(energy/10n)*authority/100n+3n*n(Math.max(0,p.modifier));
 }else if(system==='patronage'){
  const p=plans.patronageEffect;
  // Fate and Fortune were paid by the patron and independently accepted for
  // this exact mission; an Aegis is a protection, never an offensive resource.
  if(!p||!['fate','fortune','greater-fortune'].includes(p.effect))return {reason:'patronage-blessing-required'};
  bonus=n(p.effect==='greater-fortune'?90:p.effect==='fortune'?12:6)+(p.array?(p.effect==='greater-fortune'?30n:4n):0n);
 }
 const refined=refinedNative(s,a,t,system,plans);
 bonus=scaleNativeBonus(bonus,refined);
 // Scale the paid native output once, independently from bodily delivery.
 // Geographical actions retain their existing geography-specific owner.
 if(system==='martial'&&refined&&!t.martialUse?.scope)bonus*=BigInt(martialAscensionMultiplier(s,s.martial[a]));
 if(system==='arcane'&&refined){
  const flow=arcaneAscension(s,s.arcaneLaws[s.arcane[a].law],s.arcane[a]);
  bonus*=BigInt(flow);
  if(own(plans.arcaneUse,'formulaCost'))bonus=bonus*BigInt(arcaneFocusPercent(flow,Number(investment)))/100n;
 }
 if(system==='soul'&&refined)bonus*=BigInt(soulAscension(s,s.soulLaws[s.souls[a].law],s.souls[a]));
 if(system==='dimensional'&&refined)bonus*=BigInt(dimensionalAscension(s,s.dimensionalLaws[s.dimensional[a].law],s.dimensional[a]));
 if(system==='transmutation'&&refined)bonus*=BigInt(genesisAscension(s,s.transmutationLaws[s.transmutation[a].law],s.transmutation[a]));
 if(system==='covenant'&&refined){
  const flow=BigInt(covenantAscension(s,s.covenantLaws[s.covenant[a].law],s.covenant[a],t.covenantUse.mode==='network'?plans.covenant?.conductingGrade:undefined));
  bonus*=flow;
  if(personalHarmony!==undefined)personalHarmony=scaleNativeBonus(personalHarmony,refined)*flow;
 }
 if(system==='mysticism'&&refined){const source=plans.mysticism?.source??((t.mysticismUse.mode??'blessing')==='blessing'?s.mysticismBlessings?.[a]?.source:a),m=s.mysticism?.[source];bonus*=BigInt(mysticismAscension(s,s.mysticismLaws?.[m?.law],m));}
 if(system==='godhood'&&refined){const source=plans.godhood?.source??a,m=s.divineFirmaments?.[source];bonus*=BigInt(godhoodAscension(s,s.divineFirmamentLaws?.[m?.law],m));}
 if(release){
  const concentrated=scaleConcentratedRelease(release,refined,currentDeliveryLaw(s,a,t,system,plans));
  bonus+=concentrated;
  if(personalHarmony!==undefined)personalHarmony+=concentrated;
 }
 const personal=personalHarmony??bonus;
 // Only amplify the actor's own paid native component, before equipment,
 // area sharing and restraint. Never multiply a partner's grant or a ward.
 const inherited=refined?inheritedRelease(s,a,system,personal,t,plans):0n;
 const communion=resonantRelease(s,a,t,plans,system,gift,personal);
 // Measure the same paid release for all targets and counters. A partner,
 // gift, physical carrier or deployed manifestation cannot amplify it.
 const quality=releaseQuality(s,a,t,system,plans);
 const handling=personal*BigInt(quality.output)/1000n;
 // Meter the single native release, including when prepared as a counter.
 // Exclude prepaid support, the physical carrier and any later additions.
 // This is local to the preparation. Never store BigInt in an action receipt.
 const attempted=quality.attempted===undefined?handling:personal*BigInt(quality.attempted)/1000n;
 plans.measureRelease?.(bonus+communion+attempted+inherited,quality.saving);
 // Prepaid presence reinforces native output, not the permanent carrier.
 const presence=system==='arcane'?plans.arcaneUse?.presence:system==='martial'?plans.technique?.presence:system==='soul'?plans.soulAccess?.presence:system==='runic'?plans.runicUse?.presence:system==='dimensional'?plans.dimensional?.presence:system==='transmutation'?plans.transmutation?.presence:system==='covenant'?plans.covenant?.presence:system==='mysticism'?plans.mysticism?.presence:system==='godhood'?plans.godhood?.presence:null;
 if(refined&&presence)bonus=bonus*BigInt(100+presence.outputPercent)/100n;
 // An authored base may describe the delivery vehicle, but cannot itself
 // grant unlimited supernatural output to a refined native application.
 // Legacy and unscaled actions retain their original authored magnitude.
 const base=refined&&n(t.combat.damage)>bonus+1n?bonus+1n:n(t.combat.damage);
 // Permanent carrier force and paid native output are additive, not
 // mutually exclusive and not multiplied into one another. The prepared
 // strike charges the corresponding physical exertion separately.
 // Keep the original clamp on the authored carrier. Communion neither
 // increases the base nor compounds the separate manifestation bonus.
 bonus+=communion+handling+inherited;
 const total=base*n(nativeBodilyForce(s,a,t,system,reinforcement,gift))+bonus;
 if(total>max||bonus>max)return {reason:'overflow'};
 return {system,bonus:Number(bonus),potentialDamage:Number(total)};
}
