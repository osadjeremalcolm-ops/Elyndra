// Classify a settled event, never intent text, a preview or the passage of time.
// Eligibility, any roll, expression and who understands it belong to the caller.
import {inheritedScale} from './inherited-might.mjs';
import {lineageWonder} from './lineage-wonders.mjs';
import {nativeTissue} from './martial-lineage.mjs';
import {appliedTechniqueBenefit} from './martial-mastery.mjs';
import {lineageSignature} from './native-lineage-effects.mjs';
import {arcaneFamily} from './arcane-identity.mjs';
import {soulFamily} from './soul-identity.mjs';
import {patternPracticeRequired} from './runic-refinement.mjs';
import {scopeContains} from './world-scope.mjs';

const owner=k=>k==='soul'?'souls':k;
const work={martial:'cultivation',arcane:'arcaneCultivation',runic:'runicCultivation',soul:'soulCultivation'};
const uses={martial:'techniqueUse',arcane:'spellUse',runic:'runeUse',soul:'soulUse'};
const channels={
 martial:['kinetic','environment'],arcane:['magical'],soul:['spiritual'],runic:['magical'],
 dimensional:['magical'],transmutation:['kinetic','environment'],covenant:['spiritual'],mysticism:['spiritual','magical']
};
const significant=(h,n)=>n>=Math.max(2,Math.ceil(h.maxHp/10));
const impacts=combat=>combat?.kind==='strike'?[combat]:combat?.impacts??[];

// Only the recipient's own share counts. Neither output on paper nor damage
// caught by cover or equipment establishes a bodily or spiritual shock.
function* exposure(before,a,{actorId,target:t,success,result:r,scopeRecipients}){
 for(const hit of impacts(r.combat)){
  if(hit.opponent===a&&hit.hit){
   const split=hit.impact?.beforeFinalProtection;
   if(split)yield ['kinetic',Math.max(0,hit.damage-split.native)];
   yield [t.combat?.damageKind,split?Math.max(0,hit.damage-split.kinetic):hit.damage,hit.injury&&!split,hit.architectureTrauma?.system];
  }
  if(actorId===a&&hit.reflection?.damage)yield ['kinetic',hit.reflection.damage];
 }
 if(actorId===a&&r.health){
  const effect=t.physical?.[success?'onSuccess':'onFailure'];
  if(effect)yield [effect.damageKind,-r.health.hpDelta,!!r.health.injuryId,r.health.architectureTrauma?.system];
 }
 for(const field of [r.arcaneCultivation?.terrainEffect,r.soulCultivation?.spiritualEffect,r.transmutation?.scopeEffect]){
  if(!field?.contacts?.length)continue;
  const share=field?.inhabitants?.find(x=>x.actor===a);
  if(share)yield [field.contacts?.find(x=>x.region===share.region)?.damageKind,share.damage,!!share.health?.injuryId,share.health?.architectureTrauma?.system];
  // Remote effects publish only aggregate casualties. Use the engine's
  // private list of exposed residents and cap by each actual health loss.
  else if(scopeRecipients?.has(a)){
   const contact=field.contacts.find(x=>scopeContains(before,x.region,before.actors[a].location));
   if(contact)yield [contact.damageKind,contact.damage];
  }
 }
}
function stimulus(before,after,a,key,d,action){
 const old=before.actors[a].living.health,h=after.actors[a].living.health;
 const {actorId,success,result:r,target:t}=action;
 for(const [kind,harm,injury,trauma] of exposure(before,a,action)){
  const relevant=channels[key].includes(kind)||!!kind&&kind===d.resistance?.kind||
   (key==='covenant'&&t.covenantUse&&kind==='magical');
  if(trauma===key||relevant&&(significant(old,Math.min(harm,old.hp-h.hp))||injury&&h.injuries?.length>old.injuries?.length))
   return 'A severe impact reached the bearer.';
 }
 if(actorId===a||!success)return;
 const pact=r.covenant;
 if(key==='covenant'&&pact?.recipient===a&&pact.transferred>0&&pact.status==='fulfilled'&&
  before.covenantPacts?.[pact.pact]?.state.status==='active'&&after.covenantPacts?.[pact.pact]?.state.status==='fulfilled'&&
  after.covenant[a].cru>before.covenant[a].cru)return 'A partner fulfilled a reciprocal pledge.';
 const rite=r.mysticism;
 if(key==='mysticism'&&rite?.kind==='perform-miracle'&&rite.patient===a&&significant(old,Math.min(rite.hpRestored,h.hp-old.hp)))
  return 'A miracle restored a serious wound.';
}

function difficult(r){
 // At least a 15 on the actual d20 after all modifiers, not a nominal high DC.
 return Number.isInteger(r.roll)&&Number.isInteger(r.total)&&r.dc-(r.total-r.roll)>=15;
}
function strenuousUse(before,a,key,t,r){
 const use=key==='soul'?t.soulAccess:t[key+'Use'];
 if(!use||!r[uses[key]??key]||!difficult(r))return false;
 if(key==='runic'&&before.runicArtifacts?.[use.site]?.creator!==a)return false;
 if(key==='mysticism'&&!['manifestation','incarnation'].includes(use.mode))return false;
 return impacts(r.combat).some(hit=>hit.hit&&hit.damage>0);
}
function matchingWork(key,p,d,l){
 const f=d.family??Object.keys(d.specialties??{})[0]??d.gift?.kind;
 if(key==='martial')return !!d.specialties?.[p.kind];
 if(key==='arcane')return arcaneFamily(l,p)===f;
 if(key==='soul')return soulFamily(p)===f;
 return lineageSignature(key,f)?.actions.includes(p.kind);
}
function milestone(before,after,a,key,c,d,action){
 const {actorId,intent,success,target:t,result:r}=action;
 if(!success)return;
 const old=before[owner(key)]?.[a],m=after[owner(key)][a],l=after[key+'Laws'][m.law];
 if(old&&old.law!==m.law)return;
 const p=t[key],receipt=r[work[key]??key];
 // The person accepting an intercession grants its proof to the source.
 const accepted=key==='mysticism'&&receipt?.kind==='accept-intercession'&&
  before.mysticismBlessings?.[actorId]?.source===a&&before.mysticismBlessings[actorId].status==='offered'&&
  after.mysticismBlessings?.[actorId]?.status==='ready';
 if(actorId!==a&&!accepted)return;
 const native=intent==='cultivate-'+key&&p?.law===m.law&&receipt?.kind===p.kind&&receipt.success;
 const application=intent==='attempt'&&t[key+'Use']?.law===m.law&&receipt?.success;
 if(native||application||accepted){
  const rank=inheritedScale(after,a,key,c).attained;
  if(rank>0&&rank>(inheritedScale(before,a,key,c)?.attained??0))return 'A new stage of cultivation was achieved.';
 }
 if(actorId!==a||!old)return;
 if(strenuousUse(before,a,key,t,r))return 'A demanding technique succeeded under opposition.';
 if(key==='martial'){
  const tissue=nativeTissue(after,c,l)?.tissue;
  if(tissue&&(r.martialConditioning?.tissue===tissue||t.martial?.subject===tissue&&r.cultivation)&&
   old.training[tissue]<l.benchmarks[tissue]&&m.training[tissue]>=l.benchmarks[tissue])return 'Conditioning reached its full measure.';
  if(r.martialMastery&&t.martialUse){
   const stage=s=>appliedTechniqueBenefit(s,a,t.martialUse).stage??0;
   if(stage(after)>stage(before))return 'An application reached a new degree of mastery.';
  }
 }
 if(!native||p.kind.startsWith('assess')||p.kind.endsWith('-trait'))return;
 // Completion of a named upper condition may occur between ranks. Do not
 // react again to an already satisfied condition on a maintenance action.
 if(!before.lineageAwareness?.[a]?.[c.id]?.last?.dc&&lineageWonder(after,a,key,c)?.met&&!lineageWonder(before,a,key,c)?.met)
  return 'A native foundation came together.';
 if(key==='arcane'&&(d.specialties?.innovation||d.specialties?.resilience)&&m.spells?.[p.subject]?.proven&&!old.spells?.[p.subject]?.proven)
  return 'A spell was proven in practice.';
 if(key==='runic'&&['inscription-control','array-architecture','construct-design','construct','precision'].includes(d.family)&&
  p.kind==='practice-pattern'&&after.runicPatterns?.[p.subject]){
  const required=patternPracticeRequired(l,after.runicPatterns[p.subject]);
  if(old.patterns[p.subject]<required&&m.patterns[p.subject]>=required)return 'A pattern reached full mastery.';
 }
 if(difficult(r)&&matchingWork(key,p,d,l)&&((m.open?.length??0)>(old.open?.length??0)||receipt.restoredInjury))
  return 'Difficult work established a new structure or repaired an injury.';
}
export function classifyCatalyst(before,after,a,c,action){
 if(c?.origin!=='inherited'||c.expression!=='dormant'||action?.result?.status!=='committed'||!action.target)return;
 const key=c.nativeLaw.replace(/-v1$/,'');
 if(!Object.hasOwn(channels,key)||!before.actors[a]?.living?.health.hp||!after.actors[a]?.living?.health.hp||
  !inheritedScale(after,a,key,c)||!before[owner(key)]?.[a]&&action.result.nativeEnrollment?.discipline!==key)return;
 const l=after[key+'Laws'][after[owner(key)][a].law],d=(l.identity?.traits??l.traits)[c.id];
 const reason=stimulus(before,after,a,key,d,action);
 if(reason)return {route:'stimulated',reason};
 const achievement=milestone(before,after,a,key,c,d,action);
 if(achievement)return {route:'natural',reason:achievement};
}
