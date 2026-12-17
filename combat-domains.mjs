import {arcaneLayerSuppressed} from './arcane-world-layer.mjs';
import {arcaneManifestationPresence} from './arcane-advanced.mjs';
import {architectureCondition} from './native-trauma.mjs';
import {covenantField,covenantFieldPressure,covenantManifestationPresence,covenantShelterAuthority} from './covenant-apex.mjs';
import {soulManifestationPresence,chorusApplication} from './soul-manifestation.mjs';
import {soulCombatCondition} from './soul-refinement.mjs';
import {divineEdictPresence,divineEdictConduction} from './godhood-advanced.mjs';
import {linkedSacredAuthority,sacredContactAuthority,carriedSacredAuthority} from './mysticism-apex.mjs';
import {runicCitadelAuthorities,runicLatticeConduction} from './runic.mjs';
import {spatialManifestationPresence,spatialMarkConduction} from './dimensional.mjs';
import {bladeManifestationPresence,bladeApplicationParent} from './martial-depth.mjs';
import {adaptiveAuthority} from './transmutation-middle.mjs';
import {genesisFormAuthority} from './transmutation-advanced.mjs';
// Persistent native fields are owned by their existing manifestations and
// clock. This module reads them; it neither creates fields nor spends uses.
// Only participants in a hostile combat application are compared, never
// bystanders, allies, or unseen remote sources.
const live=(s,a)=>!!s.actors[a]?.living?.health.hp&&!s.lifecycles?.[a]?.death&&!s.reincarnations?.[a];
const timed=(s,v,n)=>!!v&&v.until>s.time&&v.until-s.time>=n;
const local=(s,a,loc)=>live(s,a)&&s.actors[a].location===loc;
const scale=(v,condition,max)=>Number.isSafeInteger(v)&&v>0&&condition>0&&max>0?Math.floor(Math.min(100,v)*Math.min(1,condition/max)):0;
const cap=x=>Math.min(6,Math.max(0,Math.floor(x)));
export function localAuthorities(s,a,loc,seconds,kind){
 if(!local(s,a,loc))return [];
 const fields=[],add=(system,form,strength,personal=0,site)=>{const condition=architectureCondition(s,a,system);if(strength>0||personal>0)fields.push({system,form,strength:cap(strength*condition/100)+Math.floor(Math.min(6,Math.max(0,personal))*condition/100),...(site?{site}:{})});};
 if(kind==='kinetic'){
  const m=s.martial?.[a],l=s.martialLaws?.[m?.law],f=m?.mc01?.apex?.field,art=l?.mc01?.apex?.domain?.technique;
  // Martial Domain is a paid, location-bound projection of attained
  // intent. Its proven art and later sovereignty govern its control;
  // it does not negate magical/spiritual attacks or amplify HP damage.
  if(l?.refinementLaw&&art&&m.mc01?.apex?.completed.includes('domain')&&m.depth?.techniques[art]?.proven&&timed(s,f,seconds)&&f.location===loc){
   const technique=s.martialTechniques[art],sovereign=m.mc01.apex.completed.includes('sovereignty');
   add('martial','martial-domain',Math.max(1,Math.floor((technique.modifier+(sovereign?l.mc01.apex.sovereignty.modifier:0))/4)));
  }
 }
 if(kind==='kinetic'){
  const m=s.martial?.[a],l=s.martialLaws?.[m?.law],p=bladeManifestationPresence(s,a,seconds,'authority');
  if(l?.refinementLaw&&p?.control>0)add('martial','personal-martial-intent',p.control);
 }
 if(kind==='kinetic'||kind==='magical')add('transmutation','genesis-adaptation',adaptiveAuthority(s,a,kind,seconds));
 if(kind==='kinetic'){
  // A living structural expression, unlike a spare heart or a nursery,
  // can conduct pressure through actual cultivated movement and force.
  add('transmutation','personal-genesis-form',genesisFormAuthority(s,a,seconds));
 }
 if(kind==='magical'){
  const m=s.arcane?.[a],l=s.arcaneLaws?.[m?.law],w=m?.apex?.world,d=m?.advanced?.domain;
  if(l?.refinementLaw&&m.stability>0){
   if(m.circle>=15&&timed(s,w,seconds)&&w.location===loc){
    const personal=m.apex?.personalWorlds?.[w.signature],witnessed=personal?.witnessed??[];
    const developed=s.embodiedAscension===true&&witnessed.includes(w.signature)?Math.min(6,2+witnessed.length)*m.stability/l.stability:0;
    add('arcane','arcane-world',scale(l.apex?.worldBonus,m.stability,l.stability)/2,developed);
   }
   if(m.circle>=14&&timed(s,d,seconds)&&d.location===loc&&!arcaneLayerSuppressed(s,a,'domain',d)){const signature=m.advanced?.personalDomains?.[d.signature],witnessed=signature?.witnessed??[];const personal=s.embodiedAscension===true&&witnessed.includes(d.signature)?Math.min(6,2+witnessed.length)*m.stability/l.stability:0;add('arcane','arcane-domain',scale(l.advanced?.domainBonus,m.stability,l.stability)/2,personal);}
  }
 }
 if(kind==='spiritual'){
  const m=s.souls?.[a],l=s.soulLaws?.[m?.law],d=m?.manifestations?.domain;
  if(l?.refinementLaw&&m.proofs.length>=12&&timed(s,d,seconds)&&d.location===loc){
   const base=scale(m.authority,l.refinementRequirements?soulCombatCondition(s,a):Math.min(m.integrity,m.coherence,m.consciousness),100)/2;
   add('soul','soul-domain',base);
   const chorus=soulManifestationPresence(s,a,seconds);
   if(chorus?.control>0)add('soul','personal-soul-chorus',base,Math.floor(chorus.control/2));
  }
  }
 if(['kinetic','magical','spiritual'].includes(kind)){
  const pressure=covenantFieldPressure(s,a,seconds,kind);
  const presence=pressure?covenantManifestationPresence(s,a,seconds):null;
  // Only the funded, channel-compatible field may conduct Procession control.
  // The existing authority comparison owns the clash; it grants no extra attack.
  add('covenant',presence?'covenant-procession':'covenant-resonance',pressure,Math.floor((presence?.control??0)/2));
 }
 if(kind==='magical'||kind==='kinetic'){
  for(const field of runicCitadelAuthorities(s,a,seconds))add('runic','runic-citadel',field.strength,0,field.site);
  const m=s.dimensional?.[a],l=s.dimensionalLaws?.[m?.law],d=m?.authority,anchor=s.dimensionalAnchors?.[d?.anchor];
  if(l?.refinementLaw&&m.proofs.length>=13&&timed(s,d,seconds)&&m.anchors.includes(d.anchor)&&anchor?.law===m.law&&anchor.location===loc&&m.integrity>0&&m.strain<l.strain)
   add('dimensional','spatial-authority',scale(m.inner?.primordial?8:4,m.integrity,l.integrity)*(1-m.strain/l.strain));
  // A personal mark is also a local stabilising reference against magical
  // displacement. Parallel marks retain separate deployments, not stacked control.
  if(kind==='magical'){const p=spatialManifestationPresence(s,a,seconds);if(p)add('dimensional','personal-spatial-mark',p.control);}
 }
 if(kind==='magical'||kind==='spiritual'){
  const m=s.mysticism?.[a],l=s.mysticismLaws?.[m?.law],d=m?.domain,site=s.mysticismSites?.[d?.site];
  if(l?.refinementLaw&&m.proofs.length>=10&&live(s,m.patron)&&timed(s,d,seconds)&&d.remaining>0&&site?.law===m.law&&site.patron===m.patron&&site.location===loc)
   add('mysticism','sacred-domain',3);
  else add('mysticism','linked-sacred-sanctum',linkedSacredAuthority(s,a,kind,seconds));
  add('mysticism','carried-sacred-incarnation',carriedSacredAuthority(s,a,seconds));
  const g=s.divineFirmaments?.[a],law=s.divineFirmamentLaws?.[g?.law],v=g?.manifestation,domain=s.divineDomains?.[g?.domain];
  if(law?.refinementLaw&&g.proofs.length>=7&&timed(s,v,seconds)&&v.remaining>0&&domain?.law===g.law&&domain.location===loc)
   add('godhood','divine-manifestation',5);
 }
 const edict=divineEdictPresence(s,a,seconds),record=s.divineFirmaments?.[a]?.personalEdicts?.[edict?.foundation];if(edict&&record?.channels.includes(kind))add('godhood','personal-divine-edict',0,edict.control);
 return fields.filter(x=>x.strength>0);
}
const strongest=fields=>fields.reduce((best,x)=>!best||x.strength>best.strength?x:best,null);
// A field protects its owner against a matching incoming channel. To exert
// offensive pressure the attacker must deliver a paid native application
// of that field's own discipline. Multiple fields do not stack.
export function domainContest(s,a,b,t,seconds,offense,refined,plans={}){
 const kind=t.combat.damageKind,loc=t.location;
 const defensive=localAuthorities(s,b,loc,seconds,kind);
 // A jointly established shelter opposes incoming authority on behalf of
 // its beneficiaries, using the actual donor's condition and channel.
 // It is defensive only: the recipient cannot conduct it into an attack.
 const shelter=covenantShelterAuthority(s,b,loc,seconds,kind);
 if(shelter){
  const condition=architectureCondition(s,shelter.owner,'covenant');
  const strength=cap(shelter.pressure*condition/100)+Math.floor(Math.min(6,Math.floor(shelter.control/2))*condition/100);
  if(strength>0)defensive.push({system:'covenant',form:shelter.form,strength});
 }
 const defend=strongest(defensive);
 const own=localAuthorities(s,a,loc,seconds,kind);
 const requested=t.arcaneUse?.manifestation;
 const arcaneMatches=x=>{
  if(x.system!=='arcane')return true;
  // A selected Release is not the simultaneously manifested Domain or
  // World. Explicit domain/world applications retain their native checks.
  if(requested)return requested==='domain'?x.form==='arcane-domain':['world','astral','personal'].includes(requested)&&x.form==='arcane-world';
  const m=s.arcane?.[a],w=m?.apex?.world,personal=m?.apex?.personalWorlds?.[w?.signature];
  if(x.form!=='arcane-world'||!personal||!t.arcaneUse?.spell)return true;
  // Ordinary compatible formulae may conduct an established personal
  // World. Reuse the native witnessed-essence query rather than treating
  // an unrelated cast as paid World authority.
  const spell=s.arcaneSpells?.[t.arcaneUse.spell];
  return !!spell&&!!arcaneManifestationPresence(s,a,m,seconds,spell,false,'world')?.matched;
 };
 // A sovereign Covenant is a collective conductor, not a generic bonus for
 // unrelated bilateral pacts. Its own paid network application is the only
 // offensive conductor; the field can still passively oppose hostile pressure.
 const matches=x=>x.system===offense.system&&(!x.site||t.runicUse?.authority&&t.runicUse.site===x.site&&(!plans.runicUse||plans.runicUse.apex&&plans.runicUse.site===x.site&&plans.runicUse.costs?.some(c=>c.site===x.site&&c.charge>0)))&&arcaneMatches(x)&&(x.system!=='soul'||(t.soulAccess?.chorus?x.form==='personal-soul-chorus'&&soulManifestationPresence(s,a,seconds)?.foundation===t.soulAccess.chorus:x.form==='soul-domain'&&(!t.soulAccess||t.soulAccess.form==='domain')))&&(!['personal-spatial-mark','carried-sacred-incarnation','genesis-adaptation','personal-martial-intent'].includes(x.form)&&(x.form!=='personal-genesis-form'||genesisFormAuthority(s,a,seconds,t,plans.transmutation)>0))&&(x.system!=='covenant'||t.covenantUse?.mode==='network'&&t.covenantUse.network===covenantField(s,loc)?.network&&(!plans.covenant||plans.covenant.networkUse&&plans.covenant.networkId===t.covenantUse.network&&plans.covenant.cru>0));
 const passive=strongest(own);
 let offensive=refined&&offense?strongest(own.filter(x=>matches(x)&&(x.form!=='personal-divine-edict'||!!divineEdictConduction(s,a,t.godhoodUse,seconds,kind)&&(!plans.godhood||plans.godhood.presence?.foundation===s.divineFirmaments?.[a]?.edict?.id)))):null;
 // A witnessed focused chorus concentrates its own spiritual contact.
 // Preserve the passive field as the defensive comparator, and replace
 // only the selected, already-funded conductor by its directional control.
 if(refined&&offense?.system==='soul'&&t.soulAccess?.chorus&&local(s,a,loc)&&kind==='spiritual'){
  const u=t.soulAccess,base=own.find(x=>x.form==='personal-soul-chorus');
  const normal=soulManifestationPresence(s,a,seconds),selected=soulManifestationPresence(s,a,seconds,u.chorusApplication);
  if(base&&normal?.foundation===u.chorus&&selected?.foundation===u.chorus&&(!u.chorusApplication||chorusApplication(s,a,u.chorus,u.chorusApplication))&&(!plans.soulAccess||plans.soulAccess.su>0&&plans.soulAccess.presence?.foundation===u.chorus)){
   const condition=architectureCondition(s,a,'soul');
   const gain=Math.floor(Math.floor(selected.control/2)*condition/100)-Math.floor(Math.floor(normal.control/2)*condition/100);
   offensive={...base,strength:base.strength+Math.max(0,gain)};
  }else offensive=null;
 }
 // A selected blade conducts its own deployed foundation, not another
 // simultaneous blade or the practitioner's separately established Domain.
 // Ordinary paid kinetic arts already receive condensed intent support.
 if(refined&&offense?.system==='martial'&&t.martialUse&&local(s,a,loc)&&kind==='kinetic'){
  const u=t.martialUse,method=s.martialTechniques?.[u.technique],m=s.martial?.[a],l=s.martialLaws?.[m?.law];
  if(l?.refinementLaw&&method){
   const personal=method.personalBlade===a,root=personal?bladeApplicationParent(s,u.technique):undefined;
   const p=bladeManifestationPresence(s,a,seconds,'offense',root);
   const strength=cap((p?.control??0)*architectureCondition(s,a,'martial')/100);
   if(personal)offensive=strength?{system:'martial',form:'personal-martial-intent',strength}:null;
   else if(!u.scope&&strength>(offensive?.strength??0))offensive={system:'martial',form:'personal-martial-intent',strength};
  }
 }
 // A Runic lattice conducts only its actual prepared member's contact;
 // the supplying core selected by the native planner remains authoritative.
 if(refined&&offense?.system==='runic'&&local(s,a,loc)&&kind==='magical'&&!t.runicUse?.authority){
  const strength=cap(runicLatticeConduction(s,a,t,seconds,plans.runicUse)*architectureCondition(s,a,'runic')/100);
  if(strength)offensive={system:'runic',form:'personal-runic-lattice',strength};
 }
 // A marked spatial weave/fold conducts through its own reference, not
 // another simultaneously active authority or another anchor's mark.
 if(refined&&offense?.system==='dimensional'&&t.dimensionalUse&&local(s,a,loc)&&['kinetic','magical'].includes(kind)){
  const u=t.dimensionalUse,m=s.dimensional?.[a],paid=plans.dimensional;
  if(u.authority){
   if(m?.authority?.anchor!==u.anchor||paid&&(paid.authorityUsed!==u.anchor||paid.sru<=0||paid.sru>m.sru))offensive=null;
  }else{
   const p=kind==='magical'?spatialMarkConduction(s,a,t,seconds,paid):null;
   const strength=cap((p?.control??0)*architectureCondition(s,a,'dimensional')/100);
   offensive=strength?{system:'dimensional',form:'personal-spatial-mark',strength}:null;
  }
 }
 if(refined&&offense?.system==='mysticism'&&t.mysticismUse&&local(s,a,loc)&&['magical','spiritual'].includes(kind)){
  // Only the selected paid domain, sanctum or incarnation may conduct
  // offensive authority. A guest uses the actual donor's condition, not
  // their own unrelated attainment or inherited architecture.
  const conductor=sacredContactAuthority(s,a,t.mysticismUse,seconds,plans.mysticism);
  offensive=conductor?{system:'mysticism',form:conductor.form,strength:cap(conductor.strength)}:null;
 }
 // An established field can oppose a hostile field passively. Once a
 // specific native field is conducting a paid strike, however, compare
 // that conductor: a stronger unrelated manifestation cannot substitute.
 const attack=offensive??passive;
 const suppression=Math.max(0,(defend?.strength??0)-(attack?.strength??0));
 const penetration=Math.max(0,(offensive?.strength??0)-(defend?.strength??0));
 if(!defend&&!offensive)return null;
 const adjustment=suppression-penetration;
 return {adjustment,report:{outcome:adjustment>0?'suppressed':adjustment<0?'dominant':'contested',...(defend?{defending:defend.form}:{}),...((adjustment<0?offensive:attack)?{attacking:(adjustment<0?offensive:attack).form}:{})}};
}
// Neither a domain nor a one-use guard stacks without bound. Opposed
// pressures cancel, while coincident pressures take the stronger value.
export function combinedAuthorityPressure(counter,domain){
 const a=counter?.adjustment??0,b=domain?.adjustment??0;
 return Math.max(a,b,0)+Math.min(a,b,0);
}
