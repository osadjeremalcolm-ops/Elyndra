// Use the same constitutional actions for an existing hereditary office
// with no authored nomination route. Never create a dynasty for a council.
import {createHash} from 'node:crypto';
import {preparePolitics,livingAdult,wantsOffice} from './politics.mjs';
import {houseDescentEligible,familyEligible} from './families.mjs';
import {present} from './homeland-belonging.mjs';
import {openTerritory} from './homeland-registry.mjs';
import {jurisdictionAt} from './political-geography.mjs';
import {targetEntries} from './validation-targets.mjs';

const own=(v,k)=>!!v&&Object.hasOwn(v,k);
const verbs=['nominate-successor','accept-succession','reject-succession','cancel-succession'];
const prefix='dynastic-office-';
export const officeTarget=k=>typeof k==='string'&&k.startsWith(prefix);
const hash=x=>createHash('sha256').update(JSON.stringify(x)).digest('hex').slice(0,32);

function official(s,org,site){
 const j=jurisdictionAt(s,site),e=s.world.entities[org];
 if(j?.seat===site&&j.administration===org)return true;
 // Older independent houses use a documented headquarters in a town.
 return (['house','royal-house','noble-house'].includes(e?.kind)||!j&&e?.kind==='kingdom')&&
  e.links.some(x=>x.kind==='entity'&&x.id===site)&&
  ['city','town','village','settlement','estate'].includes(s.world.entities[site]?.kind);
}
function evidence(s,a,org){
 return [s.organisations[org].entryFact,'fact-'+org+'-public','fact-'+org].find(k=>
  k&&a.knowledge.includes(k)&&s.world.facts[k]?.entityId===org&&s.world.facts[k].kind==='fact');
}
function leader(o,a){
 const r=o.roles[o.members[a]?.role];
 return !!r?.permissions.includes('appoint')&&!Object.values(o.roles).some(x=>x.rank>r.rank&&x.permissions.includes('appoint'));
}
function routes(s,id){
 const a=s.actors[id],site=a?.location,out=[];
 if(!s.world||!s.kinship?.[id]||!present(s,id,site)||!livingAdult(s,id)||!openTerritory(s,site))return out;
 const atSeat=s.kinship[id].houses.filter(h=>s.families[h]?.succession&&own(s.organisations?.[s.families[h].organisation]?.members,id));
 if(!atSeat.length)return out;
 const registered=targetEntries(s).filter(([k,t])=>!officeTarget(k)&&verbs.includes(t.political?.kind));
 for(const house of atSeat){
  const family=s.families[house],org=family.organisation,o=s.organisations[org],n=s.politics?.nominations[org];
  const authored=registered.filter(([,t])=>t.political.org===org);
  const knowledge=evidence(s,a,org);
  const seated=!!knowledge&&official(s,org,site);
  function add(targetId,t,derived=false){
   const p=t.political;
   if(t.location!==site||t.secret||t.opportunity||!p.uses||p.cost>a.mana||
      p.incoming&&!livingAdult(s,p.incoming)||p.kind==='nominate-successor'&&!leader(o,id)||
      p.kind==='cancel-succession'&&n?.outgoing!==id)return;
   const q={actorId:id,intent:p.kind,targetId};
   if(preparePolitics(s,a,t,q).reason)return;
   if(out.some(r=>r.targetId===targetId))return;
   out.push({...q,org,house,seconds:p.seconds,cost:p.cost,...(p.incoming?{incoming:p.incoming}:{}),
    ...(p.vacancy?{vacancy:p.vacancy}:{}),...(derived?{target:t}:{})});
  }
  for(const [k,t] of authored)add(k,t);
  // Authored, time-limited and undisclosed actions retain their own rules.
  // Only fill the gap where no such route was ever defined.
  if(!seated||authored.some(([,t])=>!t.political.vacancy))continue;
  function propose(kind,extra={}){
   const political={org,kind,seconds:kind==='nominate-successor'?300:120,cost:0,uses:1,...extra};
   const targetId=prefix+hash([s.revision,id,house,site,political]);
   if(!own(s.targets,targetId))add(targetId,{location:site,progress:0,political},true);
  }
  if(n){
   if(n.outgoing===id)propose('cancel-succession');
   if(n.incoming===id&&leader(o,n.outgoing)){
    propose('accept-succession');propose('reject-succession');
   }
   continue;
  }
  if(leader(o,id)&&(houseDescentEligible(s,house,id)||familyEligible(s,org,id))){
   for(const incoming of Object.keys(o.members)){
    if(incoming!==id&&familyEligible(s,org,incoming)&&livingAdult(s,incoming))
     propose('nominate-successor',{incoming,fallback:o.entryRole});
   }
  }else if(family.succession.vacancy==='seniority'){
   for(const prior of Object.keys(o.members)){
    if(!s.lifecycles?.[prior]?.death||!leader(o,prior)||authored.some(([,t])=>t.political.vacancy===prior))continue;
    for(const v of verbs.slice(1,3))propose(v,{vacancy:prior,knowledge});
   }
  }
 }
 return out;
}
export function officeChoices(s,id){
 return routes(s,id).map(({target,...x})=>x);
}
export function officePlan(s,q){
 if(!verbs.includes(q.intent)||q.inputs!=null)return;
 return routes(s,q.actorId).find(v=>v.targetId===q.targetId&&v.intent===q.intent);
}

// The same comparison as an institutional response. No clock tick names
// a successor. Only an already named candidate weighs their own answer.
export function officeResponses(s,id){
 const n=s.actors[id]?.agency,pending=s.politics?.nominations,out=[];
 if(!n||!pending||!Object.values(pending).some(p=>p.incoming===id))return out;
 for(const v of routes(s,id)){
  const {targetId,intent,org,target}=v,p=pending[org];
  if(p?.incoming!==id||!['accept-succession','reject-succession'].includes(intent)||
     s.targets[targetId]?.political?.estateProvince||
     n.goals.some(g=>!g.done&&['accept-succession','reject-succession'].includes(g.intent)&&s.targets[g.targetId]?.political?.org===org))continue;
  if((intent==='accept-succession')!==wantsOffice(n,p.outgoing))continue;
  out.push({target,goal:{id:targetId,targetId,intent,source:'institutional-succession',
   motive:'duty',priority:75,repeat:false,done:false}});
 }
 return out;
}

// A legacy receipt may omit the time and the role. Check new receipts
// against persistent identities, never against today's occupant or age.
export function validateAccession(s,r){
 const p=r.political;
 if(!own(p,'at')&&!own(p,'role')&&!own(p,'vacancy'))return;
 const role=s.organisations?.[p.org]?.roles[p.role];
 if(!r.success||!Number.isSafeInteger(p.at)||p.at<0||p.at>s.time||
    !own(s.actors,p.predecessor)||!own(s.actors,p.successor)||p.predecessor===p.successor||
    !role?.permissions?.includes('appoint')||
    own(p,'vacancy')&&(p.vacancy!==true||!(s.lifecycles?.[p.predecessor]?.death?.revision<r.revision)))
  throw Error('invalid accession history');
}
