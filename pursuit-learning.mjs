// An achievement can inform the same person's next paid practice. Resolution
// owns the evidence and each native discipline still owns its proofs and costs.
import {isDeepStrictEqual} from 'node:util';
import {mcRealm} from './martial-mc01.mjs';
import {isNativePreparation} from './native-development.mjs';

const uses={martial:'martialUse',arcane:'arcaneUse',soul:'soulAccess',runic:'runicUse',dimensional:'dimensionalUse',transmutation:'transmutationUse',covenant:'covenantUse',mysticism:'mysticismUse'};
const systems=Object.keys(uses);
function stage(s,id,key){
 const p=s[key==='soul'?'souls':key]?.[id];
 // Arcane enrolment starts at -1. A student without an ignited circle
 // cannot bank Arcane learning or displace another valid path in a hybrid.
 if(key==='arcane'&&p?.circle<0)return;
 return p?key==='martial'&&p.mc01?mcRealm(p):p.circle??p.order??p.proofs?.length:undefined;
}
// Match actual disciplines, trades and skills, never keywords in the
// player's dialogue or an item's name. A hybrid gets one relevant lead.
const links={
 martial:['athletics','balance','endurance','footwork','lifting','wrestling','swordsmanship','archery','smithing','forging','field-service'],
 arcane:['magical-theory','spellcraft','enchantment','scholarship'],
 soul:['concentration','resistance','soulcraft','spiritual-perception','insight'],
 runic:['inscription','engraving','glyphs','smithing','enchantment','workshop-service'],
 dimensional:['survey','surveying','navigation','cartography','spatial-perception'],
 transmutation:['healing','medicine','anatomy','alchemy','monster-lore'],
 covenant:['handling','spirit-communion','beast-training','spirit-lore'],
 mysticism:['ritual','ritual-service','liturgy','sacred-lore']
};
const weight={discovery:2,expedition:3,craft:3,service:3,vocation:4,contest:5,masterwork:8};
const newCredential=job=>job?.qualification||Object.values(job?.skillDegrees??{}).some(x=>x.before);
const difficultCheck=(r,id)=>r.check?.actorId===id&&Number.isInteger(r.roll)&&(r.check.opposed||r.dc-r.check.modifier>=8);
const newFinding=(s,r)=>r.discovery?.learned?.some(k=>s.world?.facts[k]?.kind==='fact'&&s.world.facts[k].discovery==='resolved');
const exceptionalSkill=(s,r)=>s.world?.facts[r.discovery?.skillAttainment?.fact]?.skillAttainment;
function evidence(s,id,t,r){
 const use=systems.find(k=>t[uses[k]]),job=r.occupation,made=r.inventory?.creation;
 function match(source,...skills){
  const discipline=use??systems.find(k=>stage(s,id,k)!==undefined&&skills.some(skill=>links[k].includes(skill)));
  return discipline?{source,discipline}:undefined;
 }
 // A new qualification or mastery degree, not wages for repeating a job.
 if(job?.surveyReport||r.discovery?.survey&&r.discovery.learned?.length)return match('expedition','survey');
 if(job?.huntReport||r.inventory?.huntContract)return match('expedition','field-service','monster-lore');
 if(newCredential(job))
  return match('vocation',job.profession,...Object.keys(job.skillDegrees??{}));
 const feat=exceptionalSkill(s,r);
 if(feat?.actor===id)return match('masterwork',feat.profession,feat.skill);
 if(made?.maker===id){
  const design=s.goods?.recipes[made.design]?.creation;
  if(!design)return;
  // An original manuscript must draw on the author's actual resolved work.
  // No copy, quotation alone, authored title or general literacy award.
  if(made.work?.assessment?.originalContributions>0&&design.manuscript?.review?.author===id&&t.progress===0){
   const facts=new Set(design.manuscript?.facts);
   for(const {result:x} of Object.values(s.history)){
    if(x.revision>design.manuscript.review.revision||x.check?.actorId!==id||!x.success||!Number.isInteger(x.roll)||
       !x.discovery?.learned?.some(k=>facts.has(k)&&s.world.facts[k]?.discovery==='resolved'))continue;
    const route=match('craft',x.check.skill);
    if(route)return route;
   }
  }
  if(made.qualityGrade>=4&&r.inventory.commission?.status==='complete'){
   const discipline=design.native?.find(x=>x.application&&systems.includes(x.system))?.system;
   return discipline?{source:'craft',discipline}:match('craft',design.profession,...(design.skills??[]));
  }
 }
 const hit=r.combat;
 if(hit?.hit&&hit.incapacitated&&s.actors[hit.opponent]?.living?.health.maxHp>=s.actors[id].living.health.maxHp/2){
  // A sword victory by itself proves no native art. An actually applied
  // method (including a prepaid body enhancement) can inform that path.
  if(hit.fighting&&!use){
   const effect=hit.reinforcement;
   if(effect?.prepaid&&(effect.addedForce>0||effect.addedReflexes>0)&&systems.includes(effect.system))
    return {source:'contest',discipline:effect.system};
   return;
  }
  return match('contest','wrestling');
 }
 if(r.commitment||r.institutionalContract?.kind==='finish'||use&&t.opportunity&&r.discovery?.reward)
  return match('service',r.check?.skill,job?.profession,r.health?.treatedInjury?'healing':undefined);
 const check=r.check;
 if(!difficultCheck(r,id))return;
 if(newFinding(s,r))return match('discovery',check.skill);
 // An earned improvement against opposition or an independently completed
 // finite goal can teach even without a written discovery.
 if(check.opposed&&(check.learning?.bonus>(check.parts.practice??0)||
    r.npcAction&&s.actors[id].agency?.goals.some(g=>g.targetId===check.targetId&&g.done&&!g.repeat)))
  return match('contest',check.skill);
}

function earned(book,entry,requestId){
 const {stage,discipline,source}=entry,prior=book?.[discipline];
 const seen=prior?.stage===stage?prior.sources:[];
 if(prior?.stage===stage&&prior.pending||seen.includes(source)||seen.length>=2)return;
 return {...book,[discipline]:{stage,sources:[...seen,source],pending:requestId}};
}
function spent(book,key){
 const {pending,...rest}=book[key];
 return {...book,[key]:rest};
}
export function recordPursuit(s,q,t,r){
 if(!s.embodiedAscension||!t||!r.success||!r.elapsed||r.possessedAction||q.intent.startsWith('cultivate-')||
    r.martialConditioning||r.martialMastery||r.formulaInsight||r.glyphInsight||r.spiritualInsight)return;
 const actor=s.actors[q.actorId];
 if(!actor?.living?.health.hp)return;
 const route=evidence(s,q.actorId,t,r);
 if(!route)return;
 const rank=stage(s,q.actorId,route.discipline);
 if(rank===undefined)return;
 const entry={actorId:q.actorId,...route,stage:rank};
 const next=earned(actor.pursuitLearning,entry,q.requestId);
 if(!next)return;
 actor.pursuitLearning=next;
 r.pursuit=entry;
}
function available(s,id,key){
 const row=s.actors[id]?.pursuitLearning?.[key];
 if(!row?.pending||row.stage!==stage(s,id,key))return;
 return s.history[row.pending]?.result;
}
export function pursuitContext(s,id,disciplines){
 const entries=[];
 for(const key of disciplines){
  const r=available(s,id,key);
  if(r)entries.push({discipline:key,source:r.pursuit.source,revision:r.revision,
   ...(r.check?{skill:r.check.skill}:{}),...(r.occupation?{profession:r.occupation.profession}:{})});
 }
 return entries;
}
export function pursuitBonus(s,id,key,t,gain,remaining){
 if(!systems.includes(key)||!isNativePreparation(key,t[key]?.kind)||!Number.isSafeInteger(gain)||gain<=0||
    !Number.isSafeInteger(remaining)||remaining<=gain)return 0;
 const entry=available(s,id,key)?.pursuit;
 if(!entry)return 0;
 // One application across the entire session. The smaller of an earned
 // share of unfinished work and a stage-scaled number of real practice
 // units prevents a tiny exercise from paying for an entire advanced art.
 const scale=weight[entry.source];
 return Math.min(remaining-gain,Math.max(1,Math.floor(remaining*scale/100)),gain*scale*(entry.stage+1)**2);
}
export function consumePursuit(s,id,key,t,bonus,r){
 if(!r.success||!bonus)return;
 const actor=s.actors[id],book=actor.pursuitLearning;
 r.pursuitTransfer={actorId:id,discipline:key,from:book[key].pending,bonus};
 actor.pursuitLearning=spent(book,key);
}

// Inspect what the receipt can establish permanently. Later changes to an
// opponent's health, a pupil's rank or a retired NPC goal are irrelevant.
function supported(s,r,{source,actorId:id}){
 const x=r.inventory,job=r.occupation;
 switch(source){
  case 'discovery':return difficultCheck(r,id)&&newFinding(s,r);
  case 'expedition':return job?.surveyReport||job?.huntReport||x?.huntContract||r.discovery?.survey&&r.discovery.learned?.length;
  case 'craft':return x?.creation?.maker===id&&(x.creation.work?.assessment?.originalContributions>0||
   x.creation.qualityGrade>=4&&x.commission?.status==='complete');
  case 'service':return r.commitment||r.institutionalContract?.kind==='finish'||r.discovery?.reward;
  case 'vocation':return newCredential(job);
  case 'contest':return r.combat?.hit&&r.combat.incapacitated||difficultCheck(r,id)&&r.check.opposed;
  case 'masterwork':return exceptionalSkill(s,r)?.actor===id;
 }
}
const receipt={martial:'cultivation',soul:'soulCultivation',arcane:'arcaneCultivation',runic:'runicCultivation'};
// Rebuild only the small personal entitlement index from committed receipts.
// This catches edits to an actor's pending claim and duplicate redemption.
export function validatePursuits(s,evidence){
 const books=new Map();
 evidence.sort((a,b)=>a[1].result.revision-b[1].result.revision);
 for(const [requestId,{result:r,encounterAction:q}] of evidence){
  const p=r.pursuit??r.pursuitTransfer,id=p.actorId,d=p.discipline,book=books.get(id);
  if(!s.embodiedAscension||!systems.includes(d)||!s.actors[id]?.living||!r.success||!r.elapsed||r.pursuit&&r.pursuitTransfer)
   throw Error('invalid pursuit');
  if(r.pursuit){
   if(!Object.hasOwn(weight,p.source)||!Number.isSafeInteger(p.stage)||p.stage<0||p.stage>24||book?.[d]?.stage>p.stage||
      r.check&&r.check.actorId!==id||q&&q.actorId!==id||!supported(s,r,p))
    throw Error('invalid pursuit evidence');
   const next=earned(book,p,requestId);
   if(!next)throw Error('repeated pursuit');
   books.set(id,next);
  }else{
   if(!book?.[d]?.pending||book[d].pending!==p.from||q?.actorId!==id||q.intent!=='cultivate-'+d||
      !isNativePreparation(d,r[receipt[d]??d]?.kind)||!Number.isSafeInteger(p.bonus)||p.bonus<=0)throw Error('invalid pursuit transfer');
   books.set(id,spent(book,d));
  }
 }
 for(const [id,actor] of Object.entries(s.actors))if(!isDeepStrictEqual(books.get(id),actor.pursuitLearning))throw Error('invalid pursuit learning');
}
