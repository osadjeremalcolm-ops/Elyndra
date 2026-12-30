import {seedChannel,seedProtection} from './seed-gifts.mjs';
// Combat reads a funded, temporary gift. No target, item or attack input
// can supply a lineage or choose its strength. Check contact after wind-up.
import {activeGift} from './ancestral-gifts.mjs';

export function giftThroughContact(s,id,seconds){
 const gift=activeGift(s,id),path=seedChannel(s,id,seconds);
 const present=gift&&gift.until-s.time>seconds?gift:undefined;
 return path?{...present,seedPath:path}:present;
}

// Increase only innate carrier force. A paid reinforcement is added later.
// A weak body can still express a single additional unit of force. The
// normal exertion law, contact caps, material limits and wear still apply.
export function mightForce(gift,force){
 if(gift?.effect!=='might'||!force)return force;
 return Math.min(Number.MAX_SAFE_INTEGER,force+Math.max(1,Math.floor(force/(gift.evolved?2:4))));
}

// The native planner has established the real debit or committed use.
// Remote supplies, borrowed rites and other people's work stay separate.
// At full control the returning anatomy can carry a small part of the
// wielder's own paid output. Physical force and native output stay separate.
const ancestralRelease=gift=>gift?.effect==='resonance'||gift?.beast&&gift.control===3;
export const channelsRelease=gift=>ancestralRelease(gift)||!!gift?.seedPath;
export function personalRelease(s,id,t,p,system){
 if(t.context?.manifestation?.supplyMana)return false;
 let local;
 switch(system){
  case 'martial':local=!p.technique.geography&&!t.martialUse?.scope;break;
  case 'arcane':local=!p.arcaneUse.relay&&!t.arcaneUse.projection;break;
  case 'soul':local=!p.soulAccess.consume&&!t.soulAccess.trait&&!t.soulAccess.chorus;break;
  case 'dimensional':local=!p.dimensional.proof&&!p.dimensional.travel&&!t.dimensionalUse.authority;break;
  case 'transmutation':local=!p.transmutation.proof;break;
  case 'runic':{
   const u=t.runicUse,r=p.runicUse;
   local=s.runic?.[id]&&s.runicArtifacts?.[u?.site]?.owner===id&&!s.runicSites?.[u.site]?.host&&
    !r.apex&&!r.donor&&!r.donorCharge&&!r.latticeSupply&&!u.network&&!u.array&&!u.construct&&!u.authority;
   break;
  }
  case 'covenant':local=!p.covenant.networkUse&&!p.covenant.proof&&(p.covenant.channel||p.covenant.consumePermission);break;
  case 'mysticism':{
   const m=p.mysticism;
   local=(!m.source||m.source===id)&&!m.radiance&&!['use-blessing','use-legate','use-sanctum'].includes(m.kind);
   break;
  }
 }
 return !!local;
}
export function resonantRelease(s,id,t,p,system,gift,personal){
 if(!channelsRelease(gift)||personal<=0n||!personalRelease(s,id,t,p,system))return 0n;
 // The same paid contribution can carry one gift. In particular a
 // Covenant partner's contribution is excluded from both calculations.
 const seed=gift.seedPath===system;
 const lineage=ancestralRelease(gift);
 if(!seed&&!lineage)return 0n;
 const divisor=lineage?(gift.beast?8n:gift.evolved?2n:4n):0n;
 const gain=personal/(seed&&(!lineage||divisor>6n)?6n:divisor);
 return gain||1n;
}

// A ward protects against the kinetic remainder after armour. It is neither
// part of the opponent's parry nor a new pool of health to draw on. An
// oversized strike can only lose a fraction of the body's own durability.
export function ancestralWard(s,id,t,plan,success){
 const hit=plan?.onSuccess;
 if(!t.combatImpact||!success||hit?.damageKind!=='kinetic'||!hit.damage)return {plan};
 const gift=activeGift(s,id);
 if(gift?.effect!=='ward')return {plan};
 // A stronger seed ward resolves in the shared resistance step below.
 // Otherwise only this ward can spend protection on the same contact.
 if(seedProtection(s,id,'kinetic')>=(gift.evolved?25:15))return {plan};
 const exposed=Math.min(hit.damage,s.actors[id].living.health.maxHp);
 const absorbed=Number(BigInt(exposed)*(gift.evolved?25n:15n)/100n);
 if(!absorbed)return {plan};
 return {plan:{...plan,onSuccess:{...hit,damage:hit.damage-absorbed}},report:{absorbed,channel:'kinetic'}};
}
