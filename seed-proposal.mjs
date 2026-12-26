import {createHash} from 'node:crypto';
import {annihilatedLocation} from './world-scope.mjs';

const own=(o,k)=>!!o&&Object.hasOwn(o,k);
// Shrine builders and temple administrators are different owners. An
// inactive charter can be registered in advance, but cannot host a rite.
export function seedSite(s,patron,site,working=false){
 const v=s.mysticismSites?.[site],d=s.patronages?.[patron];
 if(!d||!v||v.patron!==patron||working&&annihilatedLocation(s,v.location))return false;
 const shrine=s.patronageShrines?.[site],temple=s.mysticismTemples?.[site];
 if(shrine?.patron===patron&&(!working||shrine.status==='built'))return true;
 return s.divinities?.[patron]?.origin==='traditional'&&!!temple&&
  temple.organisation===d.organisation&&(!working||temple.charter?.active===true);
}
function living(s,id){
 return typeof id==='string'&&own(s.actors,id)&&s.actors[id]?.living?.health.hp>0&&
  !s.lifecycles?.[id]?.death&&!s.reincarnations?.[id]&&!s.otherworld?.[id]?.released;
}

// Register named opportunities only. Relationship, power, payment,
// knowledge, presence and the recipient's choice belong to patronage.
export function seedProposal(s,actorId,request){
 const {recipient,site}=request??{},patron=actorId;
 if(!request||Object.keys(request).some(k=>!['recipient','site'].includes(k))||
    !living(s,patron)||!living(s,recipient)||recipient===patron||own(s.divinities,recipient)||
    !['mortal','wildlife'].includes(s.actors[recipient].living.origin)||
    typeof site!=='string'||!own(s.mysticismSites,site)||!seedSite(s,patron,site)||
    annihilatedLocation(s,s.mysticismSites[site].location))throw Error('invalid divine seed proposal');
 const token=createHash('sha256').update(JSON.stringify([s.campaignId,s.revision,patron,recipient,site])).digest('hex').slice(0,24);
 const targets={},from=s.actors[patron].location,at=s.mysticismSites[site].location;
 function action(kind,actorId,location,fields){
  const targetId=kind+'-'+token;
  if(own(s.targets,targetId))throw Error('duplicate divine seed proposal');
  targets[targetId]={location,progress:0,patronage:{kind,patron,seconds:30,...fields}};
  return {actorId,intent:'patronage',targetId};
 }
 const offer=action('offer-seed',patron,from,{recipient,site}),ref={offer:offer.targetId};
 return {intent:'gm-register',patron,recipient,site,offer,accept:action('accept-seed',recipient,at,ref),
  decline:action('decline-seed',recipient,at,ref),revoke:action('revoke-seed',patron,from,ref),inputs:{targets}};
}
