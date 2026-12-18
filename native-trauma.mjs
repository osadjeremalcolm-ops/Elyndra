// Architecture wounds are ordinary, persistent health injuries, not new
// cultivation levels or another resource. Only explicit native wound sites
// invoke these effects; ordinary arm wounds remain ordinary wounds.
const sites=Object.freeze({martial:['meridian','dantian'],arcane:['mana-circuit','mana-core'],soul:['soul-anchor','soul-core'],dimensional:['spatial-lattice','spatial-nucleus'],transmutation:['genesis-core'],covenant:['covenant-nexus'],mysticism:['sacred-vessel'],godhood:['divine-firmament']});
const owners={martial:['martial','martialLaws'],arcane:['arcane','arcaneLaws'],soul:['souls','soulLaws'],dimensional:['dimensional','dimensionalLaws'],transmutation:['transmutation','transmutationLaws'],covenant:['covenant','covenantLaws'],mysticism:['mysticism','mysticismLaws'],godhood:['divineFirmaments','divineFirmamentLaws']};
const channels={martial:['kinetic'],arcane:['magical'],soul:['spiritual'],dimensional:['magical'],transmutation:['kinetic'],covenant:['spiritual'],mysticism:['magical','spiritual'],godhood:['magical','spiritual']};
function native(s,a,system,functional=false){
 const [key,laws]=owners[system]??[],m=s[key]?.[a],l=s[laws]?.[m?.law];
 if(!l||!m||!l.refinementLaw&&!(functional&&s.embodiedAscension===true))return null;
 if(system==='arcane'?m.circle<0:system==='martial'?!m.awake:!m.proofs?.length)return null;
 // These three formed architectures are present only under the new
 // embodied law. A pact, blessing or acknowledged claim alone is not anatomy.
 if(['covenant','mysticism','godhood'].includes(system)&&(s.embodiedAscension!==true||!l.refinementLaw||!(system==='covenant'?m.open?.includes('core'):system==='mysticism'?m.vessel:m.open?.includes('spark'))))return null;
 return {m,l};
}
export function architectureCondition(s,a,system){
 if(!native(s,a,system))return 100;
 const injuries=s.actors[a]?.living?.health.injuries??[];
 return Math.max(40,100-20*injuries.filter(i=>sites[system].includes(i.site)).length);
}
// Acquired native conductance depends on the same living architecture as
// combat. A wound does not erase basic aptitude, inherited knowledge, or
// completed proofs; it reduces the extra yield supplied by attained anatomy.
// The caller supplies its own native learning law and unchanged base rate.
export function nativeLearningWithCondition(s,a,system,base,attained,current=true){
 if(!current||s.embodiedAscension!==true||attained<=base)return attained;
 const condition=architectureCondition(s,a,system);
 return condition===100?attained:base+(attained-base)*condition/100;
}
export function architectureWoundView(s,a){
 return Object.keys(sites).flatMap(system=>{
  const condition=architectureCondition(s,a,system);
  return condition===100?[]:[{system,condition,injuries:s.actors[a].living.health.injuries.filter(i=>sites[system].includes(i.site)).map(i=>i.id)}];
 });
}
// Commit only after every existing protection and actual HP application.
// Soul loss is already owned by soulAfter, never charged a second time.
export function applyArchitectureTrauma(s,a,t,plan,success,health){
 const e=success?plan?.onSuccess:plan?.onFailure;
 if(!t.combatImpact||!health?.injuryId||!(health.hpDelta<0)||!e?.injury)return null;
 const system=Object.keys(sites).find(k=>channels[k].includes(e.damageKind)&&sites[k].includes(e.injury.site));
 const pair=system&&native(s,a,system);if(!pair||!s.actors[a].living.health.injuries.some(i=>i.id===health.injuryId&&i.site===e.injury.site))return null;
 const {m,l}=pair,loss=Math.max(1,Math.floor(-health.hpDelta/4)),report={system,injuryId:health.injuryId};
 if(system==='arcane'){
  const n=Math.min(m.stability,loss);m.stability-=n;report.stabilityDelta=-n;
 }else if(system==='dimensional'){
  const n=Math.min(m.integrity,loss);m.integrity-=n;report.integrityDelta=-n;
 }else if(system==='transmutation'){
  const n=Math.min(l.strain-m.strain,loss);m.strain+=n;report.strainDelta=n;
 }else if(system==='covenant'){
  const n=Math.min(Math.max(0,l.maxStrain-m.strain),loss);m.strain+=n;report.strainDelta=n;
 }
 // A vessel or firmament wound impairs its own conductance. Do not
 // consume sacred charge, DEU, grants, claims or somebody else's reserve.
 return report;
}

// Native reconstruction is exact-wound self-care, never advancement or
// generic HP recovery. Native planners own eligibility and resource costs.
export function nativeWound(s,a,system,id){
 return !!native(s,a,system)&&!!s.actors[a]?.living?.health.hp&&
  s.actors[a].living.health.injuries.some(i=>i.id===id&&sites[system]?.includes(i.site));
}
// Functional damage is specific to an attained architecture and application.
// A tag on an unrelated injury cannot disable a native technique.
export function combatNativeFunctionBlocked(s,a,t,plans={}){
 const tags=[
  [t.martialUse||t.martialIntentUse,'martial','martial-circulation'],
  [t.arcaneUse,'arcane','arcane-casting'],
  [t.soulAccess,'soul','soul-projection'],
  [t.dimensionalUse,'dimensional','spatial-weaving'],
  [t.transmutationUse,'transmutation','genesis-regulation'],
  [t.covenantUse,'covenant','covenant-conduction'],
  // A blessing is already accepted and belongs to its recipient. An
  // ongoing rite or delegated authority uses the actual prepared source.
  [t.mysticismUse&&['blessing',undefined].includes(t.mysticismUse.mode)===false,'mysticism','sacred-conduction',plans.mysticism?.source??a],
  [t.godhoodUse,'godhood','firmament-conduction',plans.godhood?.source??a]
 ];
 return tags.some(([used,system,tag,source=a])=>used&&native(s,source,system,true)&&s.actors[source]?.living?.health.injuries.some(i=>sites[system].includes(i.site)&&i.blocks?.includes(tag)));
}
export function restoreNativeWound(s,a,system,id){
 if(!nativeWound(s,a,system,id))return false;
 const h=s.actors[a].living.health;h.injuries=h.injuries.filter(i=>i.id!==id);return true;
}

// Only concentrated cultivation backlash is mitigated. Ordinary costs and
// failure effects remain with the native owners. Whole-unit losses round down.
export function protectedCultivationLoss(loss,reduction=0){return Number(BigInt(loss)*BigInt(100-reduction)/100n);}
