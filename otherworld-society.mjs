// A creature may accept a truce while declining treatment, a departure,
// a lesson or a new agreement. Private deliberation supplies no public fact.
import {otherworldOrigin} from './otherworld-origins.mjs';
import {partyAgreements} from './adventurer-contracts.mjs';
import {socialObligations} from './dialogue.mjs';
import {familyDependents} from './families.mjs';

const present=(s,id)=>s.actors[id]?.living?.health.hp>0&&!s.otherworld?.[id]?.released&&
 !s.lifecycles?.[id]?.death&&!s.reincarnations?.[id];
const assault=m=>m.outcome==='attacked-hit'||m.outcome==='attacked-miss';
const breach=(s,id,other,since)=>s.actors[id]?.agency?.memory?.some(m=>m.actorId===other&&m.revision>since&&assault(m));

// Neither a later apology nor an old agreement with an ally restores a
// broken personal truce. Check through the end of any proposed activity.
export function otherworldAccord(s,id,visitor,end=s.time){
 const pact=s.otherworld?.[id]?.accords?.[visitor];
 return !!pact&&pact.until>Math.max(s.time,end)&&present(s,id)&&present(s,visitor)&&
  !breach(s,id,visitor,pact.revision)&&!breach(s,visitor,id,pact.revision);
}
export function otherworldWilling(s,id,visitor){
 if(!present(s,id)||!present(s,visitor))return false;
 const n=s.actors[id]?.agency,r=n?.relationships?.[visitor];
 if((r?.fear??0)>40||(r?.trust??0)-(r?.resentment??0)<-10)return false;
 const last=n?.memory?.findLast(m=>m.actorId===visitor&&(assault(m)||m.outcome==='accepted-apology'));
 return !last||last.outcome==='accepted-apology';
}

function obligations(s,id){
 if(s.spirits?.[id]?.artifact)return 'host';
 if(s.creatureTerritories?.[id])return 'sanctuary';
 if(Object.values(s.covenantPacts??{}).some(p=>[p.initiator,p.spirit].includes(id)&&
    ['accepted','active','fulfilled'].includes(p.state?.status)))return 'covenant';
 if(partyAgreements(s,id).length)return 'party';
 if(socialObligations(s,id).length)return 'promise';
 if(familyDependents(s,id).length)return 'dependent';
}
const duties={
 host:'Bound to a particular vessel.',sanctuary:'Keeps a living sanctuary.',covenant:'Has a standing obligation to a Covenant partner.',
 party:'Has agreed to travel with a companion.',promise:'Has unsettled personal business.',dependent:'Has a dependent in their care.'
};

// Resolve current loyalties from actual memberships, existing oaths and
// personal ties. A common culture or birthplace never creates membership.
export function otherworldDecision(s,id,visitor){
 const origin=otherworldOrigin(s,id),a=s.actors[id],b=s.actors[visitor],n=a?.agency;
 let loyalty=origin?.loyalty??'Speaks for themselves.';
 const decline=reason=>({bargain:false,restore:false,release:false,loyalty,reason});
 if(!origin||!n||id===visitor||!present(s,id)||!present(s,visitor)||a.location!==b.location)return decline('absent');
 if(a.possession||b.possession)return decline('controlled');
 const p=n.personality,r=n.relationships[visitor];
 const groups=Object.entries(s.organisations??{}).filter(([,g])=>g.members?.[id]);
 const shared=groups.some(([,g])=>g.members[visitor]);
 const duty=obligations(s,id);
 const faithful=Object.keys(n.relationships).some(k=>n.relationships[k].loyalty>=60&&present(s,k));
 if(!origin.loyalty){
  if(duty)loyalty=duties[duty];
  else if(faithful)loyalty='An existing personal allegiance takes precedence.';
  else if(groups.length)loyalty='Serves '+(s.world?.entities?.[groups[0][0]]?.name??groups[0][1].name??'an established organisation')+'.';
  else if(p.diligence>=p.ambition)loyalty='Keeps faith with the work already in hand.';
  else loyalty='Values the freedom to choose a new allegiance.';
 }
 const state=s.otherworld?.[id];
 if(!state?.discoveries?.[visitor])return decline('undiscovered');
 if(!otherworldWilling(s,id,visitor))return decline('distrust');
 const regard=(r?.trust??0)+(r?.loyalty??0)-(r?.resentment??0)-(r?.fear??0);
 const kin=b.wildlife?.species&&b.wildlife.species===a.wildlife?.species||
  s.spirits?.[id]?.nature&&s.spirits[id].nature===s.spirits?.[visitor]?.nature;
 const goodwill=regard+(shared?15:0)+(kin?10:0);
 const room=p.compassion+p.diligence+p.sociability+goodwill-p.caution;
 if(!otherworldAccord(s,id,visitor)){
  if(room<0)return decline('wary');
  return {loyalty,bargain:true,restore:false,release:false};
 }
 // A settled truce permits an offer. Treatment and departure have their
 // own thresholds. Even perfect rapport cannot settle someone else's vow.
 // A free spirit already has a sound identity. Its native spirit and
 // Covenant owners handle injury and evolution independently.
 const restore=!!origin.restore&&!s.spirits?.[id]&&!state.restored&&room>=0;
 const release=!!origin.release&&!duty&&!faithful&&room>=Math.max(0,p.ambition-p.diligence);
 return {loyalty,bargain:false,restore,release,...(origin.release&&!release?{reason:duty??(faithful?'allegiance':'staying')}: {})};
}
