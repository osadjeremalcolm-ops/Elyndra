// Mutual sanctuary is a personal undertaking by two recognised gods.
// A council's charter, a temple's reserve and an individual's profession
// of faith have their own owners. None of them is awarded by this treaty.
import {isDeepStrictEqual} from 'node:util';
import {annihilatedLocation,regionAt,realmIdentityAt,terrainCondition} from './world-scope.mjs';
import {canCrossRift} from './rift-window.mjs';

const own=(o,k)=>!!o&&Object.hasOwn(o,k),day=86400;
const live=(s,id)=>own(s.actors,id)&&s.actors[id].living?.health.hp>0&&!s.lifecycles?.[id]?.death&&
 !s.reincarnations?.[id]&&!s.otherworld?.[id]?.released&&!s.actors[id].possession&&
 !s.actors[id].location?.startsWith('absent-');
const divine=(s,id)=>own(s.divinities,id)&&live(s,id)&&!annihilatedLocation(s,s.actors[id].location);
const patron=(s,id)=>s.patronages?.[id]?.status==='recognised'&&divine(s,id);
const political=(s,id)=>patron(s,id)&&!!s.divineFirmaments?.[id]&&
 s.actors[id].knowledge.includes(s.patronages[id].fact);
const usable=(s,loc)=>!!loc&&!annihilatedLocation(s,loc)&&terrainCondition(s,regionAt(s,loc))>0;
const approved=(s,id)=>Object.entries(s.divinePantheons??{}).find(([,p])=>
 p.status==='active'&&own(p.members,id)&&patron(s,p.founder))?.[0];
const current=(s,id,seat)=>seat&&s.divinePantheons?.[seat]?.status==='active'&&
 own(s.divinePantheons[seat].members,id)&&patron(s,s.divinePantheons[seat].founder);

// A domain must actually be held. A vacant slot or a shrine proposal has
// no effect, even when a local historian already knows its name.
function bases(s,id){
 const out=new Map(),a=s.actors[id],m=s.divineFirmaments?.[id];
 function add(site,source){
  if(usable(s,site)&&(!out.has(site)||['presence','seat'].includes(out.get(site))))out.set(site,source);
 }
 add(a.location,'presence');
 for(const k of [m?.domain,m?.satellite])if(k)add(s.divineDomains?.[k]?.location,'domain');
 if(patron(s,id)){
  const p=s.patronages[id];
  if(a.knowledge.includes(p.fact))add(p.location,'seat');
  for(const z of Object.values(s.divineTerritories??{}))if(z.patron===id&&z.status==='recognised'&&
     [m?.domain,m?.satellite].includes(z.domain)&&s.divineDomains?.[z.domain]?.location===z.location)add(z.location,'territory');
  for(const w of Object.values(s.divineWorlds??{}))if(w.patron===id&&['domain','world'].includes(w.status)&&
     w.built&&m?.proofs?.length>=11&&m.kingdom?.site&&m.kingdom.site===m.satellite&&m.network)add(w.location,'world');
 }
 for(const [k,z] of Object.entries(s.mysticismSites??{})){
  if(z.patron!==id||!a.knowledge.includes(z.fact))continue;
  const shrine=s.patronageShrines?.[k];
  if(shrine){
   if(shrine.status==='built'&&patron(s,id))add(z.location,'shrine');
  }else if(!s.mysticismTemples?.[k]?.charter||s.mysticismTemples[k].charter.active)add(z.location,'sanctuary');
 }
 return out;
}
const safe=(s,n)=>Number.isSafeInteger(n)&&n>=0&&Number.isSafeInteger(s.time+n);
function root(s,places,location){
 if(places.has(location))return {site:location,source:places.get(location)};
 const region=regionAt(s,location);
 if(region)for(const [site,source] of places)if(['shrine','sanctuary','domain','world','territory'].includes(source)&&
  regionAt(s,site)===region)return {site,source};
}
function reach(s,id,location,seconds,traveller,allied=false){
 if(!safe(s,seconds)||!divine(s,id)||!usable(s,location))return;
 const places=bases(s,id);
 // A partner can lend its established sanctuary but cannot move the
 // other deity's presence, or lend an unchartered gathering place.
 if(allied)for(const [k,source] of places)if(source==='presence')places.delete(k);
 const here=root(s,places,location);
 if(here)return here;
 // A single actual outward window must span the entire interval. No
 // reverse lookup, transitive bridge, inherited route knowledge or travel.
 for(const [rift,r] of Object.entries(s.dimensionalRifts??{})){
  const from=s.dimensionalAnchors?.[r.from]?.location,to=s.dimensionalAnchors?.[r.to]?.location;
  if(to!==location||!usable(s,from)||!canCrossRift(r,s.time,Math.max(1,seconds))||
      traveller&&!s.actors[traveller].knowledge.includes(r.fact))continue;
  const site=root(s,places,from);
  if(site)return {...site,rift};
 }
}
export function directReach(s,patron,location,seconds=0){
 return reach(s,patron,location,seconds);
}
const pair=(a,b)=>JSON.stringify([a,b].sort());
const partner=(x,id)=>x.first===id?x.second:x.second===id?x.first:undefined;
function open(s,x,seconds){
 if(!x||x.status!=='signed'||x.until<=s.time||x.until<s.time+seconds||!patron(s,x.first)||!patron(s,x.second))return false;
 // The extra term is underwritten by actual institutional recognition,
 // and lapses if the representatives lose their standing there.
 return x.at+day>=s.time+seconds&&x.at+day>s.time||
  !!x.council&&current(s,x.first,x.council)&&current(s,x.second,x.council);
}
export function councilReach(s,id,location,seconds=0){
 if(!s.divineHospitality||!safe(s,seconds))return;
 for(const x of Object.values(s.divineHospitality)){
  const ally=partner(x,id);
  if(!ally||!open(s,x,seconds))continue;
  const b=reach(s,ally,location,seconds,undefined,true);
  if(b)return {...b,ally,until:x.council&&(!current(s,id,x.council)||!current(s,ally,x.council))?x.at+day:x.until};
 }
}
export function pilgrimWelcome(s,id,host,seconds=0){
 if(!s.divineHospitality||!live(s,id)||own(s.divinities,id)||!safe(s,seconds))return false;
 for(const x of Object.values(s.divineHospitality)){
  const ally=partner(x,host);
  if(!ally||!open(s,x,seconds))continue;
  const faith=s.patronageFaith?.[id],m=s.mysticism?.[id];
  if(faith!==ally&&!(m?.patron===ally&&m.proofs?.length)&&!own(s.organisations?.[s.patronages[ally].organisation]?.members,id))continue;
  if(reach(s,host,s.actors[id].location,seconds,id,true))return true;
 }
 return false;
}

// A divine audience is a meeting, not the commissioning of a mortal
// temple. Only the speaker pays from their own divine essence reserve.
const prices={
 'council-offer':[120,8,'Offer reciprocal sanctuary'],
 'council-accept':[90,8,'Welcome one another’s pilgrims'],
 'council-decline':[15,0,'Decline the sanctuary terms'],
 'council-contest':[60,6,'Dispute the other patron’s sanctuary rights'],
 'council-withdraw':[15,0,'Withdraw the offer or end reciprocal sanctuary'],
 'council-reconcile':[180,12,'Offer reconciliation and reopen the question of sanctuary']
};
function disposition(s,id,other){
 const n=s.actors[id].agency;
 // Players choose their own position. Independent NPCs may decline
 // even friendly terms. Severe personal danger rules out acceptance.
 if(!n)return {accept:true};
 const p=n.personality,r=n.relationships[other];
 const last=n.memory.findLast(m=>m.actorId===other&&['attacked-hit','attacked-miss','accepted-apology'].includes(m.outcome));
 if(last&&last.outcome!=='accepted-apology'||r?.fear>45)return {accept:false,reason:'recent harm or fear'};
 const regard=(r?.trust??0)+(r?.loyalty??0)-(r?.resentment??0)-(r?.fear??0);
 const k=approved(s,id),j=approved(s,other);
 const terms=regard+p.compassion+p.sociability+Math.floor(p.diligence/2)-p.caution-
  Math.max(0,p.ambition-p.diligence)+(k&&j?k===j?30:-15:0);
 return terms>=0?{accept:true}:{accept:false,reason:'conflicting loyalties or distrust'};
}
export function pantheonAffairs(s,id){
 const options=[],agreements=[];
 if(!political(s,id))return {options};
 const location=s.actors[id].location,seat=approved(s,id);
 function add(kind,subject){
  const [seconds,deuSpent,description]=prices[kind];
  if(!safe(s,seconds+3*day)||s.divineFirmaments[id].deu<deuSpent)return;
  options.push({kind,subject,seconds,stamina:0,cost:0,deuSpent,description:description+' · '+s.actors[subject].living.name});
 }
 for(const other of Object.keys(s.patronages)){
  if(id===other||!political(s,other))continue;
  const x=s.divineHospitality?.[pair(id,other)],together=location===s.actors[other].location;
  if(!together&&!x)continue;
  const record={other,...(x&&x.until>s.time?{status:x.status,until:x.until,initiator:x.initiator}:{})};
  const charter=approved(s,other);
  if(charter)record.pantheon=charter;
  const existing=x&&x.until>s.time;
  if(existing)agreements.push(record);
  if(existing&&x.status==='signed'&&open(s,x,0)){
   if(s.time+15<x.until)add('council-withdraw',other);
   if(together&&s.time+60<x.until&&open(s,x,60))add('council-contest',other);
  }else if(existing&&x.status==='offered'){
   if(id===x.initiator){
    if(s.time+15<x.until)add('council-withdraw',other);
   }else if(together){
    const d=disposition(s,id,other);
    if(d.accept&&s.time+90<x.until)add('council-accept',other);
    if(!d.accept)record.refusal=d.reason;
    if(s.time+15<x.until)add('council-decline',other);
    if(s.time+60<x.until)add('council-contest',other);
   }
  }else if(existing&&x.status==='contested'){
   if(together&&x.initiator!==id&&s.time+180<x.until)add('council-reconcile',other);
  }else if(together&&(!existing||x.status==='signed'))add('council-offer',other);
 }
 // Ascension creates an identity. Report the actual origin, not a
 // fictional former life for a traditional god or its custodian.
 const origin=s.divinities[id].origin;
 const places=[...bases(s,id)].map(([site,source])=>({site,source,realm:realmIdentityAt(s,site)}));
 return {options,agreements,origin,...(seat?{pantheon:seat}:{}),places};
}

function invalid(){throw Error('invalid divine hospitality');}
function record(s,records,x,revision){
 const {actorId:id,subject,kind,at,council}=x;
 const k=pair(id,subject),v=records[k],previous=v&&v.until>at;
 const pending=previous&&v.status==='offered',signed=previous&&v.status==='signed';
 const row={first:[id,subject].sort()[0],second:[id,subject].sort()[1],initiator:id,at,revision};
 switch(kind){
  case 'council-offer':
   if(previous&&!(signed&&v.council&&at>=v.at+day))invalid();
   row.status='offered';row.until=at+3600;break;
  case 'council-reconcile':
   if(!previous||v.status!=='contested'||v.initiator===id)invalid();
   row.status='offered';row.until=at+3600;break;
  case 'council-accept':
   if(!pending||v.initiator===id||council&&(!own(s.divinePantheons,council)||typeof council!=='string'))invalid();
   row.status='signed';row.until=at+(council?3:1)*day;
   if(council)row.council=council;
   break;
  case 'council-decline':
   if(!pending||v.initiator===id)invalid();
   row.status='declined';row.until=at+3600;break;
  case 'council-contest':
   if(!signed&&(!pending||v.initiator===id))invalid();
   row.status='contested';row.until=at+day;break;
  case 'council-withdraw':
   if(!signed&&(!pending||v.initiator!==id))invalid();
   row.status='withdrawn';row.until=at+3600;break;
  default:invalid();
 }
 if(!Number.isSafeInteger(row.until))invalid();
 records[k]=row;return row;
}
export function settleCouncil(s,o){
 const {actorId:id,subject,kind}=o;
 if(!own(prices,kind)||!pantheonAffairs({...s,time:s.time-prices[kind][0]},id).options
  .some(x=>x.kind===kind&&x.subject===subject))invalid();
 const m=s.divineFirmaments[id],deuSpent=prices[kind][1],reserve=m.deu;
 if(reserve<deuSpent)invalid();
 const seat=kind==='council-accept'&&approved(s,id);
 const council=seat&&seat===approved(s,subject)?seat:undefined;
 const x={actorId:id,subject,kind,at:s.time,...(council?{council}:{})};
 const row=record(s,s.divineHospitality??={},x,s.revision);
 m.deu-=deuSpent;
 return {deuSpent,reserveBefore:reserve,reserveAfter:m.deu,status:row.status,until:row.until,...(council?{council}:{})};
}
export function validateCouncils(s,results){
 const records={};
 for(const r of results){
  const x=r.faith;
  if(!x?.kind?.startsWith('council-')||!r.success)continue;
  const {actorId:id,subject,kind,at}=x,price=prices[kind];
  if(!price||!own(s.divinities,id)||!own(s.divinities,subject)||!own(s.patronages,id)||!own(s.patronages,subject)||
     id===subject||r.roll!=null||(r.manaDelta??0)!==0||(r.staminaDelta??0)!==0||
     r.elapsed!==price[0]||!Number.isSafeInteger(at)||at<r.elapsed||at>s.time||
     !Number.isSafeInteger(x.reserveBefore)||x.deuSpent!==price[1]||x.reserveAfter!==x.reserveBefore-price[1]||
     x.reserveAfter<0||own(x,'council')&&(kind!=='council-accept'||!x.council))invalid();
  const row=record(s,records,x,r.revision);
  if(row.status!==x.status||row.until!==x.until)invalid();
 }
 if(Object.keys(records).length?!isDeepStrictEqual(records,s.divineHospitality):own(s,'divineHospitality'))invalid();
}
