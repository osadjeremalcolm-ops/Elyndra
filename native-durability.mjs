// Refined physical and spiritual anatomy is not another HP pool.
// This final intrinsic resistance is applied to combat impacts only, after
// existing typed active protections, never to cultivation trials or training.
import {mcRealm,martialAscensionMultiplier,martialBodyScale} from './martial-mc01.mjs';
import {arcaneBodyScale,arcaneAscension} from './arcane-refinement.mjs';
import {soulBodyScale,soulAscension,soulCombatCondition} from './soul-refinement.mjs';
import {dimensionalBodyScale,dimensionalAscension} from './dimensional-refinement.mjs';
import {runicBodyScale} from './runic-refinement.mjs';
import {genesisBodyScale,genesisAscension,innateGenesis} from './transmutation-refinement.mjs';
import {covenantBodyScale,covenantAscension} from './covenant-refinement.mjs';
import {mysticismBodyScale,mysticismAscension} from './mysticism-refinement.mjs';
import {godhoodBodyScale,godhoodAscension} from './godhood-refinement.mjs';
import {bornSupreme} from './inheritance.mjs';
import {genesisGift} from './transmutation-identity.mjs';
import {breachResistance} from './combat-survival.mjs';
import {beastPhysiology} from './beast-physiology.mjs';
export {beastPhysiology};
import {beastBand} from './beast-ranks.mjs';
import {isPersonified} from './species.mjs';
import {beastified} from './ancestral-gifts.mjs';
import {architectureCondition} from './native-trauma.mjs';
const int=x=>Number.isSafeInteger(x)&&x>=0;
const profiles={F:100,E:110,D:125,C:145,B:170,A:200,S:250,SS:300};
const potential=(s,a,f,b)=>{const v=s.actors[a]?.living?.development?.potential??[];return profiles[v.find(x=>x.disciplines.includes(f))?.profile??v.find(x=>x.disciplines.includes(b))?.profile]??100;};
const expressed=(s,a,native)=>(s.actors[a]?.living?.development?.constitutions??[]).filter(c=>c.nativeLaw===native&&c.expression==='expressed');
// Natural Supreme physiology does not confer a native technique, resource,
// active manifestation or proof. Only these canonical inherited identities
// receive the corresponding passive function under embodied ascension.
const bornMartial=(s,a,id)=>bornSupreme(s,a,'martial-v1',id);
// Reinforce the already attained native structure, never a hybrid's foreign
// body or another ward. Existing callers determine channel and condition.
const inheritedStructure=(s,a,l,m,native,id,value,percent,step,earned)=>{
 if(!value||s.embodiedAscension!==true||!(l.identity?.traits??l.traits)?.[id]||!bornSupreme(s,a,native,id))return value;
 const raw=m.evolutions?.[id]??m.architecture?.[id],stage=earned??(Array.isArray(raw)?raw.length:raw??0);
 return Math.floor(value*(100+Math.min(150,percent+step*stage))/100);
};
function martialStructure(s,a){
 const m=s.martial?.[a],l=s.martialLaws?.[m?.law];
 if(!l?.refinementLaw||!m.mc01||!m.awake)return 0;
 const realm=mcRealm(m);
 if(realm<15)return 0;
 // Golden Body already has its own base protection. This is the additional
 // integrated anatomy beyond that stage, not a second copy of the base gift.
 const extra=realm-15;
 const specialty=Math.max(0,...expressed(s,a,'martial-v1').map(c=>{
  const t=l.traits?.[c.id];
  return t?.resistance?.kind==='kinetic'?(t.resistance.amount??0)*extra:0;
 }));
 return Math.floor((extra*(extra+3)*2+specialty)*potential(s,a,'martial-physical-architecture','martial')/100);
}
function soulStructure(s,a){
 const m=s.souls?.[a],l=s.soulLaws?.[m?.law],rank=m?.proofs?.length??0;
 const embodied=s.embodiedAscension===true;
 if(!l?.refinementLaw||rank<(embodied?1:9)||!m.coherence||!m.integrity||!m.consciousness)return 0;
 const extra=Math.max(0,rank-8),anchors=(m.open??[]).filter(k=>k.startsWith('anchor-')).length;
 const heritage=Math.max(0,...expressed(s,a,'soul-v1').map(c=>{
  const t=l.traits?.[c.id];return t?.specialties?.['spiritual-adaptation']??t?.specialties?.['adaptation']??t?.specialties?.['soul-adaptation']??0;
 }));
 const stability=soulCombatCondition(s,a);
 // Realm-integrated Soul anchors reinforce the whole native spiritual
 // structure; this is permanent anatomy, not SU-funded ward capacity.
 const integration=s.embodiedAscension===true&&rank>=14?1+Math.floor(anchors/6):1;
 // A transformed soul has enduring spiritual resilience before its
 // manifestation milestones. Retain the stronger established anchor
 // integration curve, rather than stacking a second intrinsic defence.
 const base=Math.max((extra*(extra+1)+Math.floor(anchors/6))*integration,embodied?Math.ceil(rank*rank/2):0);
 const resistance=Math.floor((base+heritage)*soulAscension(s,l,m)*potential(s,a,'soul-spiritual-adaptation','soul')*stability/10000);
 return l.refinementRequirements&&l.perception>=7200?inheritedStructure(s,a,l,m,'soul-v1','unbroken-origin',resistance,60,20):resistance;
}
// A stable, advanced mana circuit can disperse hostile magical delivery
// through its own architecture. This is not a prepaid mana barrier and
// cannot intercept kinetic or spiritual harm.
function arcaneStructure(s,a){
 const m=s.arcane?.[a],l=s.arcaneLaws?.[m?.law];
 const embodied=s.embodiedAscension===true;
 if(!l?.refinementLaw||m.circle<(embodied?0:8)||!m.stability||!l.stability||embodied&&!m.open?.includes('core'))return 0;
 const depth=Math.max(0,m.circle-7),formed=(m.open??[]).filter(k=>k.startsWith('formation-')).length;
 const traits=l.identity?.traits??{};
 const resilience=Math.max(0,...expressed(s,a,'arcane-v1').map(c=>{
  const t=traits[c.id];if(!t)return 0;
  return (t.specialties?.resilience??0)*(1+(m.architecture?.[c.id]??0));
 }));
 const condition=Math.min(100,Math.floor(100*m.stability/l.stability));
 // Completed high-circle formations disperse output collectively.
 // No additional barrier, mana debit or free replenishment is implied.
 const integration=s.embodiedAscension===true&&m.circle>=15?1+Math.floor(formed/5):1;
 // Awakened circuits continually disperse compatible hostile output.
 // The older advanced formation contribution remains a higher alternative.
 // This is neither a barrier activation nor a debit from stored mana.
 const base=Math.max((depth*(depth+1)+Math.floor(formed/4))*integration,embodied?Math.ceil((m.circle+1)**2/2):0);
 const resistance=Math.floor((base+resilience)*arcaneAscension(s,l,m)*potential(s,a,'arcane-resilience','arcane')*condition/10000);
 return l.masteryGrowth?inheritedStructure(s,a,l,m,'arcane-v1','heavens-perfect-circuit',resistance,35,15):resistance;
}
// Advanced Genesis integrates actual healthy organs; an inactive temporary
// adaptation does not confer its paid protection. Acquired refinement
// determines the channel, rather than a universal cultivation tier.
function genesisStructure(s,a,kind){
 const m=s.transmutation?.[a],l=s.transmutationLaws?.[m?.law],h=s.actors[a]?.living?.health;
 const rank=m?.proofs?.length??0,pair=kind==='kinetic'?['bone','muscle']:['brain','immune'];
 if(!l?.refinementLaw||rank<13||!h?.hp||m.strain>=l.strain||
    m.refinement!==(kind==='kinetic'?'resilience':'regulation')||
    !pair.every(k=>m.integrated?.includes(k)&&!h.injuries.some(i=>i.site===k)))return 0;
 const depth=rank-12,formed=(m.open??[]).filter(k=>pair.includes(({skeletal:'bone',muscular:'muscle',neural:'brain',immune:'immune'})[l.positions[k]?.axis])).length;
 const gift=l.identity?genesisGift(s,a,l,m,'adaptation'):0;
 const regulation=Math.max(0,100-Math.floor(100*m.strain/l.strain));
 const resistance=Math.floor((depth*(depth+1)+Math.floor(formed/12)+4*gift*depth)*genesisAscension(s,l,m)*potential(s,a,'genesis-adaptation','transmutation')*regulation/10000);
 return l.studyRequirements?.vital>=57600?inheritedStructure(s,a,l,m,'transmutation-v1','origin-genesis-body',resistance,40,20):resistance;
}
// An attained spatial lattice can disperse a compatible magical contact
// through its own completed boundaries. This is not a maintained SRU ward,
// a teleportation, or a reaction: the boundary's paid interception is separate.
function spatialStructure(s,a){
 const m=s.dimensional?.[a],l=s.dimensionalLaws?.[m?.law],scale=dimensionalBodyScale(s,l,m);
 if(scale===null||!m.integrity||!l.integrity)return 0;
 const formed=m.open.filter(k=>l.positions[k]?.group==='boundary').length;
 // A proven weave can spread magical contact through its own junctions,
 // even before the first boundary. Cap that contribution at the original
 // weave geometry. Actual boundary construction replaces it when stronger.
 const required=l.latticeRequirements?.[3]?.junction;
 const woven=l.studyRequirements?.orientation>=43200&&required&&m.proofs.includes('weave')?
  Math.min(required,m.open.filter(k=>l.positions[k]?.group==='junction').length):0;
 if(!formed&&!woven)return 0;
 const integrity=Math.min(m.integrity,l.integrity);
 const lattice=woven?Math.floor(4*woven*integrity*potential(s,a,'dimensional-lattice','dimensional')/(100*l.integrity)):0;
 const boundary=formed?Math.floor(2*(scale-1)*Math.min(100,25+3*formed)*integrity*potential(s,a,'dimensional-boundary','dimensional')/(10000*l.integrity)):0;
 const resistance=Math.max(lattice,boundary);
 return l.studyRequirements?.orientation>=43200&&m.proofs.length>=6?inheritedStructure(s,a,l,m,'dimensional-v1','absolute-boundary-body',resistance,75,25):resistance;
}
// The formed nexus resists spiritual disruption in its own right. Neither
// a pact, its partner's reserve nor a currently granted manifestation is
// part of this resistance. Resonance overload compromises the nexus.
function covenantStructure(s,a,conductingGrade){
 const m=s.covenant?.[a],l=s.covenantLaws?.[m?.law],scale=covenantBodyScale(s,l,m,conductingGrade);
 if(scale===null||!l.maxStrain)return 0;
 const resistance=Math.floor(3*(scale-1)*Math.max(0,l.maxStrain-m.strain)*potential(s,a,'covenant-resilience','covenant')/(100*l.maxStrain));
 return l.studyRequirements?.communication>=28800?inheritedStructure(s,a,l,m,'covenant-v1','eternal-harmonic-heart',resistance,50,20):resistance;
}
// Consecrated personal vessels retain their own established protection;
// no new patron permission, sacred charge or active rite is implied.
function sacredStructure(s,a,kind){
 const m=s.mysticism?.[a],l=s.mysticismLaws?.[m?.law],scale=mysticismBodyScale(s,l,m);
 if(scale===null||!m.vessel)return 0;
 const resistance=Math.floor((kind==='spiritual'?3:1)*(scale-1)*potential(s,a,'mysticism-vessel','mysticism')/100);
 return l.liturgyRequirements?.[0]>=3600?inheritedStructure(s,a,l,m,'mysticism-v1','heart-of-the-living-reliquary',resistance,kind==='spiritual'?50:25,15):resistance;
}
// The attained firmament itself resists hostile magical/spiritual delivery.
// This does not extend to a follower, territory, domain or delegated grant.
function divineStructure(s,a,kind){
 const m=s.divineFirmaments?.[a],l=s.divineFirmamentLaws?.[m?.law],scale=godhoodBodyScale(s,l,m);
 if(scale===null)return 0;
 const resistance=Math.floor((kind==='spiritual'?4:2)*(scale-1)*potential(s,a,'godhood-authority','godhood')/100);
 return l.alignmentRequirements?.[0]>=4800?inheritedStructure(s,a,l,m,'godhood-v1','unbroken-divine-origin',resistance,kind==='spiritual'?60:40,20,Math.floor((m.inheritedOpen?.['unbroken-divine-origin']?.anchor??0)/216)):resistance;
}
function intrinsicProfiles(s,a){
 const best=(a,b)=>b.resistance>a.resistance?b:a;
 const profile=(system,resistance)=>({system,resistance:Math.floor(resistance*architectureCondition(s,a,system)/100)});
 const body=embodiedCapability(s,a);
 // Worldheart can bear external pressure, Starborne can also resist
 // spiritual intrusion. Neither stacks with a stronger personal defence.
 const rank=beastBand(s,a),active=rank>=6&&(!isPersonified(s.actors[a])||beastified(s,a));
 const hide=active?Math.max(0,beastScale(s,a)-1):0;
 const shelter=hide&&beastBranch(s,a)==='shelter';
 return {
  kinetic:best(best(profile('martial',martialStructure(s,a)),profile('transmutation',genesisStructure(s,a,'kinetic'))),{system:body.system,resistance:body.resistance}),
  magical:[profile('beast',hide*(shelter?3:2)),profile('arcane',arcaneStructure(s,a)),profile('transmutation',genesisStructure(s,a,'magical')),profile('dimensional',spatialStructure(s,a)),profile('mysticism',sacredStructure(s,a,'magical')),profile('godhood',divineStructure(s,a,'magical'))].reduce(best),
  spiritual:[profile('beast',rank>=7?hide*(shelter?2:1):0),profile('soul',soulStructure(s,a)),profile('covenant',covenantStructure(s,a)),profile('mysticism',sacredStructure(s,a,'spiritual')),profile('godhood',divineStructure(s,a,'spiritual'))].reduce(best)
 };
}
// Each active reinforcement is derived from the same native anatomy which
// would otherwise resist this contact. Never amplify a hybrid's foreign body.
export function nativeStructuralResistance(s,a,system,channel,conductingGrade){
 let native=0;
 if(channel==='kinetic'&&['martial','transmutation'].includes(system)){
  const depth=embodiedDevelopment(s,a).find(([k])=>k===system)?.[1]??0;
  if(!depth)return 0;
  native=Math.max(8*(embodiedScale(s,a,system,depth)-1),system==='martial'?martialStructure(s,a):genesisStructure(s,a,channel));
 }else if(channel==='magical'){
  native=system==='arcane'?arcaneStructure(s,a):system==='dimensional'?spatialStructure(s,a):system==='transmutation'?genesisStructure(s,a,channel):system==='mysticism'?sacredStructure(s,a,channel):system==='godhood'?divineStructure(s,a,channel):0;
 }else if(channel==='spiritual'){
  native=system==='soul'?soulStructure(s,a):system==='covenant'?covenantStructure(s,a,conductingGrade):system==='mysticism'?sacredStructure(s,a,channel):system==='godhood'?divineStructure(s,a,channel):0;
 }
 return Math.max(0,Math.min(Number.MAX_SAFE_INTEGER,Math.floor(native*architectureCondition(s,a,system)/100)));
}
export function intrinsicDurability(s,a){
 const p=intrinsicProfiles(s,a);
 return {kinetic:p.kinetic.resistance,spiritual:p.spiritual.resistance,...(p.magical.resistance?{magical:p.magical.resistance}:{})};
}
// Compatible attained architecture spreads the residual contact through its
// integrated structure. Concentrated output can overload it; absent or
// damaged channel resistance cannot be replaced by unrelated bodily power.
function structuralDispersionFactor(scale){return scale<16?0:Math.floor(8*Math.log2(scale/8));}
function dispersedContact(s,a,permanent,impact,remaining,breach,concentration){
 if(!remaining||!permanent?.system||!steepEmbodiedLaw(s,a,permanent.system))return remaining;
 const depth=embodiedDevelopment(s,a).find(([k])=>k===permanent.system)?.[1]??0;
 const spread=depth?structuralDispersionFactor(embodiedScale(s,a,permanent.system,depth)):0;
 const resistance=permanent.resistance-breachResistance(permanent.resistance,impact,breach);
 if(!spread||!resistance)return remaining;
 // A genuinely focused release occupies a smaller contact footprint.
 // Existing concentration investment is the linear focus measure;
 // the integrated body's spreading advantage falls with its square.
 // This changes only residual dispersion, never flat resistance,
 // funded wards, counter absorption or the overwhelm threshold.
 const focus=int(concentration)&&concentration>=2&&concentration<=4?concentration:1;
 const factor=Math.ceil(spread/(focus*focus));
 const r=BigInt(resistance),d=BigInt(impact);
 if(d>=12n*r)return remaining;
 const taper=d<=2n*r?10n*r:12n*r-d,base=10n*r*d,denom=base+BigInt(factor)*r*taper;
 return Number((BigInt(remaining)*base+denom-1n)/denom);
}
export function applyIntrinsicDurability(s,a,t,plan,success,manifestation=null,disperse=true){
 const k=success?'onSuccess':'onFailure',e=plan?.[k];
 if(!t.combatImpact||!e?.damage||!s.actors[a]?.living?.health.hp)return {plan};
 const permanent=intrinsicProfiles(s,a)[e.damageKind],profile=manifestation?.channel===e.damageKind&&manifestation.resistance>(permanent?.resistance??0)?manifestation:permanent,resistance=profile?.resistance??0;
 if(!int(resistance)||!resistance)return {plan};
 const bypass=breachResistance(resistance,e.damage,t.tacticalBreach),effective=resistance-bypass;
 const flatAbsorbed=Math.min(e.damage,effective),residual=e.damage-flatAbsorbed;
 // A funded same-architecture reinforcement strengthens both its flat
 // threshold and compatible dispersion. A foreign ward does not acquire
 // the permanent body's dispersion coefficient, nor does an artifact
 // gain biological dispersion merely from its operator's attainment.
 const dispersal=profile?.system===permanent?.system&&profile.system!=='runic'?profile:permanent;
 const damage=disperse?dispersedContact(s,a,dispersal,e.damage,residual,t.tacticalBreach,t.nativeConcentration):residual,absorbed=e.damage-damage,penetrated=Math.min(e.damage,resistance)-flatAbsorbed;
 // An attack that barely exceeds intrinsic resistance cannot force the
 // scenario's injury tag through fully integrated anatomy.
 const injuryPrevented=!!e.injury&&damage<=Math.floor(effective/4);
 return {plan:{...plan,[k]:{...e,damage,...(!damage?{fatal:false}:{}),...(!damage||injuryPrevented?{injury:undefined}:{})}},report:{system:profile.system,absorbed,...(profile.reinforcement?{reinforcement:profile.reinforcement}:{}),...(residual>damage?{dispersed:residual-damage}:{}),...(profile.foundation?{manifestation:{foundation:profile.foundation,resistance:profile.resistance,...(profile.bodyStage?{bodyStage:profile.bodyStage,until:profile.until,extraAbsorbed:Math.max(0,flatAbsorbed-Math.min(e.damage,(permanent?.resistance??0)-breachResistance(permanent?.resistance??0,e.damage,t.tacticalBreach)))}:{})}}:{}),...(penetrated?{breach:{opportunity:t.tacticalBreach.opportunity,bypassed:penetrated}}:{}),...(injuryPrevented?{injuryPrevented:true}:{})}};
}
// Native flow converts owned energy into ward interception. Intact advanced
// architectures can conduct much more contact energy per native unit; the
// low-flow curve remains unchanged. Round payment upward and funding down.
export function wardFlowEfficiency(flow){
 const depth=Math.max(0,flow-16);
 return 1+Math.floor(depth*depth/8);
}
export function wardFundedCapacity(available,efficiency){
 const capacity=BigInt(Math.max(0,available))*BigInt(efficiency)/2n;
 return Number(capacity>BigInt(Number.MAX_SAFE_INTEGER)?BigInt(Number.MAX_SAFE_INTEGER):capacity);
}
export function wardEnergyCost(absorbed,efficiency,rate=2){
 const d=BigInt(efficiency);
 return Number((BigInt(absorbed)*BigInt(rate)+d-1n)/d);
}

// High-grade paid wards can fully intercept sufficiently weak channel-matched
// output. Use remaining funded capacity, not total theoretical capacity.
export function fundedInterception(damage,percent,funded,advanced){
 if(!int(damage)||!damage||!int(funded)||!funded)return 0;
 const d=BigInt(damage),f=BigInt(funded),base=BigInt(percent);
 let fraction=base;
 if(advanced){
  const relative=f*100n/d;
  if(relative>=300n)fraction=100n;
  else if(relative>100n)fraction=base+(100n-base)*(relative-100n)/200n;
 }
 const absorption=d*fraction/100n,limit=advanced?d:d-1n;
 return Number([absorption,f,limit].reduce((a,b)=>a<b?a:b));
}

// Provisional embodied capability of attained native architectures. A
// drained reserve does not erase anatomy; damaged architecture can still
// impair the current expression. This is not a common power rank.
// New campaigns use the permanent embodied rule independently of the
// optional ordinary endurance pilot. Unmarked historical campaigns retain
// their established stamina-enabled semantics until explicitly migrated.
export function embodiedEnabled(s,a){
 const x=s.actors[a];return !!x?.living?.health&&(Object.hasOwn(x.living.health,'stamina')||s.embodiedAscension===true);
}
// A biological attainment competes for the same body as a personal path.
// Neither an advertised hazard rating nor a morph by itself awards a band.
// The full attained scale sets capacity. Current shape only limits expression.
const legacyBeastScales=[1,4,36,384,3584,32768,45056,56320,69632];
export function legacyBeastScale(s,a){
 if(s.embodiedAscension!==true||!s.beastAscents?.[a])return 1;
 if(!s.biologicalForms?.[a]?.form&&s.beastAscents[a].form!==s.actors[a]?.wildlife?.species)return 1;
 const actor=s.actors[a];
 return actor?.wildlife&&actor.living?.origin==='wildlife'?legacyBeastScales[beastBand(s,a)]??1:1;
}
export function beastScale(s,a){
 if(!beastBand(s,a)||s.embodiedAscension!==true)return 1;
 return beastPhysiology(s,a)?.scale??1;
}
export function beastBranch(s,a){
 if(beastBand(s,a)>=2&&beastScale(s,a)>1)return s.beastAscents[a].branch;
}
export function embodiedDevelopment(s,a){
 const m=s.martial?.[a],arc=s.arcane?.[a],soul=s.souls?.[a],runic=s.runic?.[a],sp=s.dimensional?.[a],g=s.transmutation?.[a],co=s.covenant?.[a],my=s.mysticism?.[a],div=s.divineFirmaments?.[a];
 const realm=m?.mc01?mcRealm(m):0;
 const gates=(n,thresholds)=>thresholds.filter(x=>n>=x).length;
 const proof=x=>x?.proofs?.length??0;
 // The individual milestones have different weights and thresholds;
 // they describe embodied change, not equivalence of native ranks.
 const depths=[
  ['martial',gates(realm,[martialBodyScale(s,m)!==null?2:6,9,10,13,15,16,17,18,19,20,21,22,23,24])],
  ['arcane',arcaneBodyScale(s,s.arcaneLaws?.[arc?.law],arc)!==null?1+gates(arc.circle,[5,8,10,13,15,16,17,18,19,20]):gates(arc?.circle??0,[3,5,8,10,13,15,16,17,18,19,20])],
  ['soul',gates(proof(soul),[soulBodyScale(s,s.soulLaws?.[soul?.law],soul)!==null?1:5,9,12,14,15,16,17,18])],
  ['runic',gates(runic?.order??0,[runicBodyScale(s,s.runicLaws?.[runic?.law],runic)!==null?1:5,8,12,14,15,16])],
  ['dimensional',gates(proof(sp),[dimensionalBodyScale(s,s.dimensionalLaws?.[sp?.law],sp)!==null?1:4,7,10,13,15,16,17,18,19])],
  ['transmutation',gates(proof(g),[genesisBodyScale(s,s.transmutationLaws?.[g?.law],g)!==null?1:3,6,9,11,13,14,15,16,17])+(['bone','muscle'].every(k=>g?.integrated?.includes(k))?1:0)],
  ['covenant',gates(proof(co),[covenantBodyScale(s,s.covenantLaws?.[co?.law],co)!==null?1:4,7,10,12,14,15])],
  ['mysticism',gates(proof(my),[mysticismBodyScale(s,s.mysticismLaws?.[my?.law],my)!==null?1:4,8,12,14,16,18])],
  ['godhood',gates(proof(div),[1,3,5,7,9,11,12,13,14,15,16])]
 ];
 if(beastScale(s,a)>1)depths.push(['beast',beastBand(s,a)]);
 return depths;
}
// Partial attained native architecture precedes the first major bodily
// milestone. Preserve the established later curves and legacy campaign rules.
// The fraction is derived from each path's own earned stages, not enrollment,
// reserve, age, potential alone or a cross-path rank.
export function earlyEmbodiment(s,a){
 if(s.embodiedAscension!==true)return [];
 const m=s.martial?.[a],proof=x=>x?.proofs?.length??0;
 return [
  ['martial',m?.mc01?mcRealm(m):0,s.martialLaws?.[m?.law]?.refinementLaw?2:6],
  ['arcane',s.arcane?.[a]?.open.includes('core')?s.arcane[a].circle+1:0,4],
  ['soul',proof(s.souls?.[a]),5],
  ['runic',s.runic?.[a]?.order??0,5],
  ['dimensional',proof(s.dimensional?.[a]),4],
  ['transmutation',proof(s.transmutation?.[a]),3],
  ['covenant',proof(s.covenant?.[a]),4],
  ['mysticism',proof(s.mysticism?.[a]),4]
 ].filter(([,rank,first])=>rank>0&&rank<first).filter(([system])=>!(system==='transmutation'&&['bone','muscle'].every(k=>s.transmutation[a].integrated?.includes(k)))&&!(system==='arcane'&&arcaneBodyScale(s,s.arcaneLaws?.[s.arcane?.[a]?.law],s.arcane?.[a])!==null)&&!(system==='soul'&&soulBodyScale(s,s.soulLaws?.[s.souls?.[a]?.law],s.souls?.[a])!==null)&&!(system==='dimensional'&&dimensionalBodyScale(s,s.dimensionalLaws?.[s.dimensional?.[a]?.law],s.dimensional?.[a])!==null)&&!(system==='runic'&&runicBodyScale(s,s.runicLaws?.[s.runic?.[a]?.law],s.runic?.[a])!==null)&&!(system==='transmutation'&&genesisBodyScale(s,s.transmutationLaws?.[s.transmutation?.[a]?.law],s.transmutation?.[a])!==null)&&!(system==='covenant'&&covenantBodyScale(s,s.covenantLaws?.[s.covenant?.[a]?.law],s.covenant?.[a])!==null)&&!(system==='mysticism'&&mysticismBodyScale(s,s.mysticismLaws?.[s.mysticism?.[a]?.law],s.mysticism?.[a])!==null));
}
export function embodiedScale(s,a,system,depth){
 if(system==='beast')return beastScale(s,a);
 if(system==='martial')return martialBodyScale(s,s.martial?.[a])??2**depth;
 if(system==='arcane')return arcaneBodyScale(s,s.arcaneLaws?.[s.arcane?.[a]?.law],s.arcane?.[a])??2**depth;
 if(system==='soul')return soulBodyScale(s,s.soulLaws?.[s.souls?.[a]?.law],s.souls?.[a])??2**depth;
 if(system==='dimensional')return dimensionalBodyScale(s,s.dimensionalLaws?.[s.dimensional?.[a]?.law],s.dimensional?.[a])??2**depth;
 if(system==='runic')return runicBodyScale(s,s.runicLaws?.[s.runic?.[a]?.law],s.runic?.[a])??2**depth;
 if(system==='transmutation')return genesisBodyScale(s,s.transmutationLaws?.[s.transmutation?.[a]?.law],s.transmutation?.[a])??2**depth;
 if(system==='covenant')return covenantBodyScale(s,s.covenantLaws?.[s.covenant?.[a]?.law],s.covenant?.[a])??2**depth;
 if(system==='mysticism')return mysticismBodyScale(s,s.mysticismLaws?.[s.mysticism?.[a]?.law],s.mysticism?.[a])??2**depth;
 if(system==='godhood')return godhoodBodyScale(s,s.divineFirmamentLaws?.[s.divineFirmaments?.[a]?.law],s.divineFirmaments?.[a])??2**depth;
 return 2**depth;
}
export function embodiedEndurance(s,a,system,depth,scale=embodiedScale(s,a,system,depth)){
 if(system==='beast')return 10*(scale-1)*[1,1,2,4,8,12,15,18,21][depth];
 // More efficient supernatural physiology extends endurance beyond the
 // rising force cost. Other disciplines keep their native curve for now.
 const efficiency=Math.floor(Math.sqrt(system==='martial'?martialAscensionMultiplier(s,s.martial?.[a]):system==='arcane'?arcaneAscension(s,s.arcaneLaws?.[s.arcane?.[a]?.law],s.arcane?.[a]):system==='soul'?soulAscension(s,s.soulLaws?.[s.souls?.[a]?.law],s.souls?.[a]):system==='dimensional'?dimensionalAscension(s,s.dimensionalLaws?.[s.dimensional?.[a]?.law],s.dimensional?.[a]):system==='transmutation'?genesisAscension(s,s.transmutationLaws?.[s.transmutation?.[a]?.law],s.transmutation?.[a]):system==='covenant'?covenantAscension(s,s.covenantLaws?.[s.covenant?.[a]?.law],s.covenant?.[a]):system==='mysticism'?mysticismAscension(s,s.mysticismLaws?.[s.mysticism?.[a]?.law],s.mysticism?.[a]):system==='godhood'?godhoodAscension(s,s.divineFirmamentLaws?.[s.divineFirmaments?.[a]?.law],s.divineFirmaments?.[a]):1));
 const earlyMartial=system==='martial'&&martialBodyScale(s,s.martial?.[a])!==null?60*(mcRealm(s.martial[a])-1):0;
 return Math.max(earlyMartial,10*(scale-1)*efficiency);
}
// Native delivery may select its own architecture; ordinary physical actions retain the complete body.
export function embodiedCapability(s,a,onlySystem=null,seconds=0){
 const h=s.actors[a]?.living?.health;
 if(!h?.hp||!embodiedEnabled(s,a))return {force:1,resistance:0,agility:0,endurance:0,system:null};
 let best={force:1,resistance:0,agility:0,endurance:0,system:null};
 // Distinct bodily expressions, not another rank or resource. Preserve
 // the calibrated force/resistance curves; separate sensory and movement
 // contributions are strongest-per-property, never multiplied together.
 const differentiated=s.embodiedAscension===true;
 const blocked=(...functions)=>h.injuries.some(i=>i.blocks?.some(k=>functions.includes(k)));
 if(differentiated){
  Object.assign(best,{speed:1,acceleration:1,reflexes:0,perception:0,loadKg:50});
  if((!onlySystem||onlySystem==='martial')&&bornMartial(s,a,'world-bearing-titan-body')){
   // The Titan frame grows with its own actual martial embodiment, not
   // another discipline's rank. Active load gifts remain separate.
   const depth=embodiedDevelopment(s,a).find(([k])=>k==='martial')?.[1]??0;
   const scale=embodiedScale(s,a,'martial',depth),condition=architectureCondition(s,a,'martial');
   const functional=n=>Math.floor(n*condition/100);
   best.resistance=functional(40*scale);best.system='martial';
   if(!blocked('grip','movement','exertion')){
    best.force=Math.max(1,functional(8*scale));
    best.loadKg=Math.max(50,functional(1000*scale));
   }
  }
  if((!onlySystem||onlySystem==='martial')&&bornMartial(s,a,'eyes-of-martial-origin')&&!blocked('sight','vision','perception')){
   best.perception=4;
   if(!blocked('movement','reflexes'))best.reflexes=2;
   best.system??='martial';
  }
 }
 for(const [system,rank,first] of earlyEmbodiment(s,a)){
  if(onlySystem&&system!==onlySystem)continue;
  const condition=architectureCondition(s,a,system),partial=n=>Math.floor(n*rank*condition/(first*100));
  // Integer resolution must not round an intact attained supernatural
  // body's strength or sensory/motor improvement back to the mortal
  // baseline. A damaged architecture can still reduce its expression.
  const minimum=n=>condition===100?Math.max(1,partial(n)):partial(n);
  const force=1+minimum(1),resistance=minimum(8),agility=minimum(2),endurance=minimum(10);
  const loadUnit=system==='martial'?75:['runic','transmutation'].includes(system)?60:50;
  best={...best,force:Math.max(best.force,force),resistance:Math.max(best.resistance,resistance),agility:Math.max(best.agility,agility),endurance:Math.max(best.endurance,endurance),system:resistance>best.resistance?system:best.system};
  best.speed=Math.max(best.speed,1+agility+partial(['martial','dimensional'].includes(system)?1:0));
  best.acceleration=Math.max(best.acceleration,1+minimum(['martial','dimensional','transmutation'].includes(system)?2:1));
  best.reflexes=Math.max(best.reflexes,agility+partial(['martial','soul'].includes(system)?1:0));
  best.perception=Math.max(best.perception,minimum(['arcane','soul','dimensional','covenant','mysticism'].includes(system)?2:1));
  best.loadKg=Math.max(best.loadKg,50+partial(loadUnit));
 }
 for(const [system,depth] of embodiedDevelopment(s,a)){
  if(!depth||onlySystem&&system!==onlySystem)continue;
  const full=embodiedScale(s,a,system,depth),condition=architectureCondition(s,a,system);
  const reduced=system==='beast'&&isPersonified(s.actors[a])&&!beastified(s,a,seconds);
  const scale=reduced?Math.floor(full/2):full;
  // Motor and sensory capability grows sublinearly relative to force,
  // but no longer stagnates at mortal-adjacent linear values.
  // Wings trade mass for acceleration. A rooted frame can sustain a
  // much larger load but its reach is no grant of rapid movement.
  const beast=system==='beast'&&!reduced?beastPhysiology(s,a):null;
  const flight=beast?.motion==='winged'&&!blocked('wings','flight');
  const drive=flight?15/16:beast?.motion==='rooted'?1/3:2/3;
  const motor=system==='beast'?Math.max(depth,Math.floor(Math.sqrt(scale)*drive)):system==='martial'&&martialBodyScale(s,s.martial?.[a])!==null?Math.max(depth,Math.floor(Math.sqrt(scale)*15/16)):system==='dimensional'&&dimensionalBodyScale(s,s.dimensionalLaws?.[s.dimensional?.[a]?.law],s.dimensional?.[a])!==null?Math.max(depth,Math.floor(Math.sqrt(scale))):['arcane','soul','runic','transmutation','covenant','mysticism','godhood'].includes(system)&&scale>2**depth?Math.max(depth,Math.floor(Math.sqrt(scale)*2/3)):depth;
  const shelter=system==='beast'&&beastBranch(s,a)==='shelter';
  const force=1+Math.floor((scale-1)*condition/100),resistance=Math.floor(8*(scale-1)*condition*(shelter?6:5)/500),agility=Math.floor(2*motor*condition/100),endurance=Math.floor(embodiedEndurance(s,a,system,depth)*condition/100);
  // Hybrid paths do not multiply each other's bodily force. Take the
  // strongest available contribution separately for each bodily property.
  best={...best,force:Math.max(best.force,force),resistance:Math.max(best.resistance,resistance),agility:Math.max(best.agility,agility),endurance:Math.max(best.endurance,endurance),system:resistance>best.resistance?system:best.system};
  if(differentiated){
   const extraSpeed=['martial','dimensional','beast'].includes(system)?motor:0;
   const extraReflex=['martial','soul'].includes(system)?motor:0;
   const extraSense=['arcane','soul','dimensional','covenant','mysticism','godhood'].includes(system)?motor:0;
   const functional=n=>Math.floor(n*condition/100);
   best.speed=Math.max(best.speed,1+agility+functional(extraSpeed));
   best.acceleration=Math.max(best.acceleration,1+functional(motor+(['martial','dimensional','transmutation'].includes(system)||flight?motor:0)));
   best.reflexes=Math.max(best.reflexes,agility+functional(extraReflex));
   best.perception=Math.max(best.perception,functional(motor+extraSense));
   // Candidate short-duration load capacity, not strike damage or a
   // universal power rank. Native structural specialization changes the
   // supported load independently of the already calibrated attack curve.
   const loadUnit=beast?.motion==='rooted'&&!blocked('roots')?90:system==='martial'?75:['runic','transmutation'].includes(system)?60:50;
   best.loadKg=Math.max(best.loadKg,50+functional(loadUnit*(scale-1)));
  }
 }
 return best;
}

// Permanent living recovery and longevity are independent of active wards,
// native reserves and the optional mortal stamina reservoir. Only the new
// campaign rule uses these candidate rates; no rewrite of historical saves.
// Longevity is an expected biological span, not a death deadline.
// Identify the persisted steep candidate law, not an arbitrary global
// difficulty setting or an actor's claimed advancement.
export function steepEmbodiedLaw(s,a,system){
 const laws={
  beast:()=>beastScale(s,a)>1,
  martial:()=>!!s.martialLaws?.[s.martial?.[a]?.law]?.mc01?.refinementDepthPercent,
  arcane:()=>!!s.arcaneLaws?.[s.arcane?.[a]?.law]?.masteryGrowth,
  soul:()=>!!s.soulLaws?.[s.souls?.[a]?.law]?.refinementRequirements,
  runic:()=>!!s.runicLaws?.[s.runic?.[a]?.law]?.masteryGrowth,
  dimensional:()=>s.dimensionalLaws?.[s.dimensional?.[a]?.law]?.studyRequirements?.orientation>=43200,
  transmutation:()=>s.transmutationLaws?.[s.transmutation?.[a]?.law]?.studyRequirements?.vital>=57600,
  covenant:()=>s.covenantLaws?.[s.covenant?.[a]?.law]?.studyRequirements?.communication>=28800,
  mysticism:()=>s.mysticismLaws?.[s.mysticism?.[a]?.law]?.liturgyRequirements?.[0]>=3600,
  godhood:()=>s.divineFirmamentLaws?.[s.divineFirmaments?.[a]?.law]?.alignmentRequirements?.[0]>=4800
 };
 return system?!!laws[system]?.():Object.values(laws).some(check=>check());
}
export function embodiedVitality(s,a,inCombat=false){
 const actor=s.actors[a],h=actor?.living?.health;
 if(s.embodiedAscension!==true||!h||!h.hp)return {recoveryPerHour:0,longevityFactor:1};
 // The Phoenix constitution has natural recuperation even while latent.
 // The existing rest owner applies HP recovery; no automatic injury repair,
 // passive combat regeneration or creation of Vital Force.
 const phoenix=bornMartial(s,a,'eternal-phoenix-marrow');
 const depths=embodiedDevelopment(s,a);
 const martialDepth=depths.find(([k])=>k==='martial')?.[1]??0;
 // One shared HP pool must not lend a stronger body's repair rate to a
 // weaker secondary architecture. Apply the mature combat limit to every
 // contributing path of the same actor, not only the strongest path.
 const matureCombat=inCombat&&steepEmbodiedLaw(s,a)&&depths.some(([system,depth])=>depth>0&&embodiedScale(s,a,system,depth)>=576);
 const martialMultiplier=martialAscensionMultiplier(s,s.martial?.[a]);
 let recoveryPerHour=phoenix?Math.floor((25+5*martialDepth)*martialMultiplier*architectureCondition(s,a,'martial')/100):0,longevityFactor=1;
 // In mature combat retain absolute hourly repair throughput. Integer
 // percentages of a vast HP pool otherwise round small but genuine
 // recovery down to zero, or inflate a secondary path by rounding up.
 const hourly=rate=>BigInt(h.maxHp)*BigInt(Math.max(0,Math.floor(rate)))/100n;
 let recoveryHp=hourly(recoveryPerHour),integratedFloor=0n;
 const maxHourly=(rate,cap,condition)=>{
  const own=hourly(rate),bounded=cap===null||own<cap?own:cap;
  const actual=bounded*BigInt(condition)/100n;
  if(actual>recoveryHp)recoveryHp=actual;
 };
 for(const [system,depth] of depths){
  if(!depth)continue;
  let rate=2+depth+(system==='martial'?Math.ceil(depth/2):system==='transmutation'?depth:0);
  let longevity=2**depth;
  if(['soul','transmutation','godhood'].includes(system))longevity*=1+Math.floor(depth/3);
  if(system==='martial'){
   const m=s.martial?.[a],l=s.martialLaws?.[m?.law];
   // Only completed regenerative architecture confers this added resting
   // recovery. The native paid exact-wound reconstruction remains distinct.
   const earned=expressed(s,a,'martial-v1').some(x=>{
    const repair=l?.traits?.[x.id]?.architecture?.repair;
    return !!repair&&(m.architecture?.[x.id]??0)>=repair.stage;
   });
   if(earned)rate+=6;
   if(martialBodyScale(s,m)!==null)rate=Math.max(rate,2+Math.floor(mcRealm(m)/2));
   rate*=martialMultiplier;
  }
  if(system==='beast'){rate*=depth;longevity*=1+depth;}
  if(system==='arcane')rate*=Math.floor(Math.sqrt(arcaneAscension(s,s.arcaneLaws?.[s.arcane?.[a]?.law],s.arcane?.[a])));
  if(system==='soul')rate*=Math.floor(Math.sqrt(soulAscension(s,s.soulLaws?.[s.souls?.[a]?.law],s.souls?.[a])));
  if(system==='dimensional')rate*=Math.floor(Math.sqrt(dimensionalAscension(s,s.dimensionalLaws?.[s.dimensional?.[a]?.law],s.dimensional?.[a])));
  if(system==='covenant')rate*=Math.floor(Math.sqrt(covenantAscension(s,s.covenantLaws?.[s.covenant?.[a]?.law],s.covenant?.[a])));
  if(system==='mysticism')rate*=Math.floor(Math.sqrt(mysticismAscension(s,s.mysticismLaws?.[s.mysticism?.[a]?.law],s.mysticism?.[a])));
  if(system==='godhood')rate*=Math.floor(Math.sqrt(godhoodAscension(s,s.divineFirmamentLaws?.[s.divineFirmaments?.[a]?.law],s.divineFirmaments?.[a])));
  if(system==='transmutation'){
   const m=s.transmutation?.[a],l=s.transmutationLaws?.[m?.law];
   if(l?.identity&&genesisGift(s,a,l,m,'regeneration')===3)rate+=6;
   // The congenital Renewal Heart aids actual resting tissue repair even
   // before its first earned evolution. It cannot recreate substrate,
   // native charge or a missing organ, and shares the combat recovery cap.
   if(l?.studyRequirements?.vital>=57600&&m.proofs.length>=2&&innateGenesis(s,a,l,'heart-of-unending-renewal','regeneration'))rate+=8+4*(m.evolutions?.['heart-of-unending-renewal']?.length??0);
   if(['heart','lung'].every(k=>m.integrated?.includes(k)&&!h.injuries.some(i=>i.site===k)))rate+=2;
   rate*=Math.floor(Math.sqrt(genesisAscension(s,l,m)));
  }
  // Attained anatomy also supports deliberate restoration over actual time.
  // Keep native recovery rates and constitutions distinct; strengthen only
  // mature bodies (scale >= 576), with sublinear growth rather than another
  // multiplying HP/force curve. The strongest path supplies living recovery.
  // Rest and combat recovery share this rate; strikes never heal implicitly.
  rate+=90*Math.floor(Math.sqrt(embodiedScale(s,a,system,depth))/24);
  // An ordinary mature Martial body cannot repair its entire expanded HP
  // tolerance in one combat breath. Quiet recuperation retains the resting
  // rate; active recovery is limited by the attained body's repair throughput.
  // Completed restorative architecture and Phoenix marrow remain exceptional.
  if(inCombat&&system==='martial'&&!matureCombat){
   const scale=embodiedScale(s,a,system,depth),m=s.martial?.[a],l=s.martialLaws?.[m?.law];
   const repair=expressed(s,a,'martial-v1').some(x=>{
    const law=l?.traits?.[x.id]?.architecture?.repair;
    return !!law&&(m.architecture?.[x.id]??0)>=law.stage;
   });
   if(scale>=576&&!phoenix)rate=Math.min(rate,Math.max(1,Math.floor(360000*(repair?4:2)*scale/h.maxHp)));
  }
  // Quiet recovery is not a repeatable combat reset. On the steep laws,
  // compare deliberate short-interval healing to the actual embodied
  // force scale rather than the expanded HP pool. A ten-second breath
  // can restore at most one scale unit of ordinary living tolerance;
  // a real mature regenerative architecture can restore three, before
  // accounting for the reduced residual load of integrated structure. Paid
  // native reconstruction and the exceptional Phoenix remain separate.
  const scale=embodiedScale(s,a,system,depth);
  // Before mature embodiment, percentage-only regeneration rounded an
  // entire deliberate combat recovery to zero even on integrated bodies.
  // Retain the native rate as the underlying repair faculty, but give it
  // an absolute throughput proportional to its own compatible anatomy.
  // Quiet rest is stronger, and the mature absolute cap is unchanged.
  if(!matureCombat&&steepEmbodiedLaw(s,a,system)&&structuralDispersionFactor(scale)>0){
   const strength=Math.max(0,Math.min(12,Math.floor(rate)));
   const work=30n*BigInt(scale)*BigInt(strength)*BigInt(inCombat?1:2)/BigInt(1+Math.floor(structuralDispersionFactor(scale)/3));
   const usable=work*BigInt(architectureCondition(s,a,system))/100n;
   if(usable>integratedFloor)integratedFloor=usable;
  }
  if(matureCombat&&!(system==='martial'&&phoenix)){
   const m=s.martial?.[a],l=s.martialLaws?.[m?.law],g=s.transmutation?.[a],gl=s.transmutationLaws?.[g?.law];
   const regenerative=system==='martial'&&expressed(s,a,'martial-v1').some(x=>{
    const repair=l?.traits?.[x.id]?.architecture?.repair;
    return !!repair&&(m.architecture?.[x.id]??0)>=repair.stage;
   })||system==='transmutation'&&!!gl?.identity&&(genesisGift(s,a,gl,g,'regeneration')>=3||gl.studyRequirements?.vital>=57600&&g.proofs.length>=2&&innateGenesis(s,a,gl,'heart-of-unending-renewal','regeneration'));
   const absoluteCap=360n*BigInt(regenerative?3:1)*BigInt(scale)/BigInt(1+Math.floor(structuralDispersionFactor(scale)/3));
   maxHourly(rate,absoluteCap,architectureCondition(s,a,system));
  }else if(matureCombat)maxHourly(rate,null,architectureCondition(s,a,system));
  recoveryPerHour=Math.max(recoveryPerHour,Math.floor(rate*architectureCondition(s,a,system)/100));
  longevityFactor=Math.max(longevityFactor,longevity);
 }
 for(const [system,rank,first] of earlyEmbodiment(s,a)){
  const condition=architectureCondition(s,a,system);
  const earned=Math.floor((system==='martial'?4:3)*rank*condition/(first*100));
  const rate=condition===100?Math.max(1,earned):earned;
  // Partial early anatomy has at most two units of bodily force. Do not
  // round a sub-one-percent rate up against another path's vast HP pool.
  if(matureCombat)maxHourly(rate,720n*BigInt(condition)/100n,100);
  else recoveryPerHour=Math.max(recoveryPerHour,rate);
  longevityFactor=Math.max(longevityFactor,1+rank/first);
 }
 // A functional wound can impair rest, but does not retroactively erase
 // earned anatomical advancement or decrease the recorded lifespan.
 if(h.injuries.some(i=>i.blocks?.includes('recovery'))){recoveryPerHour=0;recoveryHp=0n;integratedFloor=0n;}
 if(!matureCombat&&integratedFloor>hourly(recoveryPerHour)){
  recoveryHp=integratedFloor;
  const bounded=recoveryHp>BigInt(Number.MAX_SAFE_INTEGER)?BigInt(Number.MAX_SAFE_INTEGER):recoveryHp;
  return {recoveryPerHour:Number(bounded*100n/BigInt(h.maxHp)),recoveryHpPerHour:Number(bounded),longevityFactor};
 }
 if(matureCombat){
  const bounded=recoveryHp>BigInt(Number.MAX_SAFE_INTEGER)?BigInt(Number.MAX_SAFE_INTEGER):recoveryHp;
  return {recoveryPerHour:Number(bounded*100n/BigInt(h.maxHp)),recoveryHpPerHour:Number(bounded),longevityFactor};
 }
 return {recoveryPerHour,longevityFactor};
}
