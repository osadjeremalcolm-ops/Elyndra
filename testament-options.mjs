// A local opportunity to name an heir carries no grant, promise or title.
// Only a committed election creates a communicated notice and a claim.
import {createHash} from 'node:crypto';
import {disclosedPeople} from './character-presentation.mjs';
import {sharedParentage} from './families.mjs';
import {populationAdult} from './population.mjs';
import {activeControl,activeSurrender} from './combat.mjs';
import {activeJudicialCustody} from './justice.mjs';
import {absentBody} from './personal-manifestations.mjs';
import {annihilatedLocation} from './world-scope.mjs';

const enabled=s=>s.economy?.circulation?.enterprises?.governance?.version===1;
const own=(o,k)=>!!o&&Object.hasOwn(o,k);
const key=(owner,beneficiary,location)=>JSON.stringify([owner,beneficiary,location]);
const hash=value=>createHash('sha256').update(value).digest('hex').slice(0,32);
const election='testament-elect-',claim='testament-claim-',notice='fact-testament-notice-';
const signed=(p,location,revision)=>hash(key(p.owner,p.beneficiary,location)+'/'+revision);
const eligible=(s,id)=>{
 const a=s.actors[id],life=s.lifecycles?.[id];
 return !!life&&!life.death&&a?.living?.health.hp>0&&!a.wildlife&&!a.possession&&!absentBody(a)&&
  !s.reincarnations?.[id]&&own(s.economy.balances,id)&&own(s.goods?.stocks,id)&&populationAdult(s,id)&&
  !activeControl(s,id)&&!activeSurrender(s,id)&&!activeJudicialCustody(s,id);
};
const kin=(s,a,b)=>sharedParentage(s,a,b)||sharedParentage(s,b,a);
const known=(s,a,b)=>disclosedPeople(s,a).has(b)&&disclosedPeople(s,b).has(a)||kin(s,a,b);

export function installTestaments(s,focus){
 if(!enabled(s)||!s.world)return [];
 // A contact must be mutually disclosed or explicitly related. A
 // focused installation can locate the possible counterparties before
 // checking eligibility. Retain actor order for both directions.
 const names=new Map(),candidates=focus&&new Set(focus);
 if(focus){
  for(const id of focus){
   const known=disclosedPeople(s,id);
   names.set(id,known);
   for(const other of known.keys())if(s.actors[id]?.location===s.actors[other]?.location)candidates.add(other);
  }
  for(const [child,k] of Object.entries(s.kinship??{}))for(const parent of k.parents){
   if(focus.has(child))candidates.add(parent);
   if(focus.has(parent))candidates.add(child);
  }
  if(candidates.size<2)return [];
 }
 const added=[];
 // A disclosure rarely creates a new pair. A matching generated option
 // proves this exact pair and location already has an offer. Search for
 // authored equivalents only on a miss, and at most once per installation.
 let existing;
 function registered(k,id){
  const t=s.targets[id],p=t?.estate;
  if(p?.kind==='bequeath'&&key(p.owner,p.beneficiary,t.location)===k)return true;
  if(!existing){
   existing=new Set();
   for(const entry of Object.values(s.targets)){
    const x=entry.estate;
    if(x?.kind==='bequeath')existing.add(key(x.owner,x.beneficiary,entry.location));
   }
  }
  return existing.has(k);
 }
 // Enumerate learned names and explicitly shared parentage only.
 const people=new Map();
 for(const id of Object.keys(s.actors))if((!candidates||candidates.has(id))&&eligible(s,id))people.set(id,names.get(id)??disclosedPeople(s,id));
 function offer(owner,beneficiary){
  if(focus&&!focus.has(owner)&&!focus.has(beneficiary))return;
  if(owner===beneficiary||!people.has(owner)||!people.has(beneficiary))return;
  const location=s.actors[owner].location,k=key(owner,beneficiary,location);
  if(s.actors[beneficiary].location!==location||annihilatedLocation(s,location))return;
  const id=election+hash(k);
  if(registered(k,id))return;
  if(own(s.targets,id))throw Error('testament option conflict');
  s.targets[id]={location,progress:0,estate:{kind:'bequeath',owner,beneficiary,seconds:300,cost:0,uses:1}};
  existing.add(k);added.push(id);
 }
 for(const [owner,names] of people)for(const b of names.keys())if(people.get(b)?.has(owner))offer(owner,b);
 for(const [child,k] of Object.entries(s.kinship??{}))for(const parent of k.parents){
  if(focus&&!focus.has(child)&&!focus.has(parent)||!sharedParentage(s,child,parent))continue;
  offer(child,parent);offer(parent,child);
 }
 return added;
}

// Opportunities follow actors when a meeting or genuine disclosure makes
// a new pair possible. A new choice does not indicate a selected heir.
export function updateTestamentContacts(s,n,affected){
 if(!enabled(n))return;
 const changed=new Set();
 for(const id of affected??Object.keys(n.actors)){
  const a=n.actors[id],prior=s.actors[id];
  if(a===prior)continue;
  if(!prior||prior.location!==a.location||prior.knowledge.length!==a.knowledge.length)changed.add(id);
 }
 if(changed.size)installTestaments(n,changed);
}

// Preserve authored testament rules. The automatic estate planner calls
// prepareEstate without targetId, so identify its exact registered claim too.
export function prepareTestament(s,q,t){
 if(!enabled(s))return;
 const p=t.estate,location=t.location,id=q.targetId;
 const denied={reason:'estate-unavailable'};
 if(p.kind==='bequeath'){
  if(!id?.startsWith(election))return;
  if(id!==election+hash(key(p.owner,p.beneficiary,location))||q.actorId!==p.owner||
     !eligible(s,p.owner)||!eligible(s,p.beneficiary)||s.actors[p.owner].location!==location||
     s.actors[p.beneficiary].location!==location||annihilatedLocation(s,location)||
     !known(s,p.owner,p.beneficiary))return denied;
  const token=signed(p,location,s.revision+1),fact=notice+token;
  if(own(s.targets,claim+token)||own(s.world.facts,fact)||own(s.world.entities,'testament-'+token)||
     Object.values(s.actors).some(a=>a.knowledge.includes(fact)))return denied;
  return;
 }
 if(!id?.startsWith(claim)&&!(id===undefined&&p.knowledge?.startsWith(notice)))return;
 const will=s.lifecycles[p.owner]?.will;
 if(!will||will.beneficiary!==p.beneficiary||q.actorId!==p.beneficiary||!eligible(s,p.beneficiary)||
    s.actors[p.beneficiary].location!==location||annihilatedLocation(s,location))return denied;
 const token=signed(p,location,will.revision),fact=s.world.facts[p.knowledge];
 if((id!==undefined?id!==claim+token:s.targets[claim+token]!==t)||p.knowledge!==notice+token||
    fact?.revision!==will.revision||fact.discovery!=='resolved'||fact.entityId!=='testament-'+token)return denied;
}

export function applyTestament(s,q,p){
 if(!enabled(s)||p.kind!=='bequeath'||!q.targetId?.startsWith(election))return;
 const t=s.targets[q.targetId],{location}=t,{owner,beneficiary}=p;
 const token=signed(p,location,s.revision),knowledge=notice+token,entityId='testament-'+token;
 // A private record carries no actor links, undisclosed canonical identities,
 // holdings, business names, or financial amounts. The named participants
 // know one another only under the identities already disclosed to them.
 const giver=disclosedPeople(s,beneficiary).get(owner),recipient=disclosedPeople(s,owner).get(beneficiary);
 const text=giver&&recipient?giver+' named '+recipient+' as beneficiary of a private testament.':
  sharedParentage(s,owner,beneficiary)?'A child named their parent as beneficiary of a private testament.':
  'A parent named their child as beneficiary of a private testament.';
 s.world.entities[entityId]={name:'Private testament',kind:'testament',summary:'A designation communicated to the beneficiary.',links:[],revision:s.revision};
 s.world.facts[knowledge]={entityId,kind:'fact',discovery:'resolved',text,revision:s.revision};
 for(const id of [owner,beneficiary])s.actors[id].knowledge.push(knowledge);
 s.targets[claim+token]={location,progress:0,estate:{owner,beneficiary,kind:'inherit',knowledge,cost:0,seconds:300,uses:1}};
 // The ordinary will owner rejects naming the current beneficiary twice.
 // After a different election, a later change of mind remains possible.
 t.estate.uses=1;
}
