// Wild jurisdictions coexist with mortal borders. The home biosphere stays
// authoritative for land, capacity and residents. Only embodied individuals
// can take an oath, answer a call to guard or enter an actual fight.
import {isDeepStrictEqual} from 'node:util';
import {biologicalBeast} from './biological-evolution.mjs';
import {beastBand} from './beast-ranks.mjs';
import {regionAt,worldAnnihilated,untrackedPopulation,habitatSupportCapacity,restoreHabitat} from './world-scope.mjs';

const day=86400,grace=300;
const prices={
 'court-claim':[600,10], 'court-tend':[600,6], 'court-rally':[120,4],
 'court-swear':[45,2], 'court-watch':[60,3], 'court-leave':[1,0],
 'court-grant':[30,1], 'court-revoke':[15,1], 'court-crown':[900,12], 'court-cede':[30,0]
};
const alive=(s,id)=>s.actors[id]?.living?.health?.hp>0&&!s.lifecycles?.[id]?.death&&!s.reincarnations?.[id];
const local=(s,id,site)=>alive(s,id)&&s.actors[id].location===site;
const wild=(s,site)=>s.world?.entities?.[site]?.kind==='wilderness';
const viable=(s,region)=>s.biospheres?.[region]?.capacity>0&&!worldAnnihilated(s,region)&&habitatSupportCapacity(s,region)>0;
const active=(s,c,end=s.time)=>!!c&&c.until>end&&alive(s,c.leader)&&viable(s,c.region)&&
 s.actors[c.leader].wildlife?.region===c.region&&beastBand(s,c.leader)>=2;
const attacked=(s,id,other,revision=0)=>s.actors[id]?.agency?.memory.some(m=>m.actorId===other&&m.revision>revision&&
 ['attacked-hit','attacked-miss'].includes(m.outcome));
const conflict=(s,id,other)=>attacked(s,id,other)||attacked(s,other,id);
const section=(s,c,id)=>c.members[id]&&alive(s,id)&&beastBand(s,id)<beastBand(s,c.leader)&&!conflict(s,id,c.leader);
const sworn=(s,c,id)=>id===c.leader||section(s,c,id);
function membership(s,id){
 return Object.values(s.beastCourts??{}).find(c=>(id===c.leader||c.members[id])&&active(s,c));
}

// The strength of a local response is bounded twice, when called and now.
// A solitary species never acquires an anonymous retinue. A named follower
// cannot count simultaneously as part of the untracked population.
function residents(s,c){
 const species=s.actors[c.leader].wildlife.species,social=s.wildSpecies[species]?.fieldProfile?.social;
 return ['herd','pack','colony'].includes(social)?untrackedPopulation(s,c.region,species):0;
}
function backing(s,c,end=s.time){
 const watches=Object.keys(c.members).filter(id=>c.members[id].until>end&&section(s,c,id)&&
  regionAt(s,s.actors[id].location)===c.region&&wild(s,s.actors[id].location)&&!s.actors[id].possession).length;
 const answered=c.rally?.until>end?Math.min(c.rally.residents,residents(s,c)):0;
 const quorum=watches+(answered>=6?2:answered>=2?1:0)>=2;
 return {watches,answered,quorum};
}
const kingdom=(s,c)=>!!c.crowned&&beastBand(s,c.leader)>=3&&backing(s,c).quorum;
function rangeAt(s,site){
 if(!s.beastCourts||!wild(s,site))return;
 const c=s.beastCourts[regionAt(s,site)];
 if(active(s,c)&&(c.site===site||kingdom(s,c)))return c;
}
function officer(s,c,id,revision=s.revision+1){
 if(id===c.leader)return c.revision<revision;
 const x=c.members[id];
 return x?.until>s.time&&x.watch<revision&&section(s,c,id)&&!s.actors[id].possession;
}
function officersHere(s,c,site){
 return [c.leader,...Object.keys(c.members)].filter(id=>local(s,id,site)&&officer(s,c,id));
}
const conduct=(s,c,id)=>c.visitors[id]??s.creaturePassages?.[c.leader]?.[id];
function broken(s,c,id,since){
 return [c.leader,...Object.keys(c.members)].some(member=>sworn(s,c,member)&&attacked(s,member,id,since));
}
function protectedVisit(s,c,id){
 const pass=conduct(s,c,id);
 return !!pass&&pass.until>s.time&&!broken(s,c,id,pass.revision);
}

// A court order establishes who can choose to help, not a free strike.
// Both calls from the witness and response paths require co-presence.
// Accepting a watch after a fight cannot supply a retroactive observation.
export function courtWitness(s,id,other,revision=s.revision+1){
 if(!s.beastCourts||id===other)return false;
 const site=s.actors[id].location,c=rangeAt(s,site);
 return !!c&&local(s,other,site)&&officer(s,c,id,revision)&&sworn(s,c,other)&&
  (other===c.leader||c.members[other].revision<revision);
}
export function courtGuardsSite(s,site){
 const c=rangeAt(s,site);
 return !!c&&!s.creatureTerritories?.[c.leader]?.peaceful&&officersHere(s,c,site).length>0;
}
function warning(s,c,who,site){
 // A newly recognized outer border receives a new warning even when
 // the visitor arrived before a crown existed or the watch lapsed.
 let at=site===c.site?c.markedAt:Math.max(c.crownedAt,c.rally.at);
 if(site!==c.site)for(const row of Object.values(c.members))if(row.until>s.time)at=Math.max(at,row.started);
 for(const h of Object.values(s.history??{})){
  const r=h.result;
  if(r.departure?.actorId===who&&r.movement?.to===site)at=Math.max(at,r.departure.time);
 }
 return Math.max(0,grace+at-s.time);
}
export function courtBarrier(s,id,who,site){
 const c=rangeAt(s,site);
 if(!c||!officer(s,c,id)||!local(s,id,site))return;
 if(attacked(s,id,who))return;
 if(sworn(s,c,who))return 'court-truce';
 if(protectedVisit(s,c,who))return 'creature-safe-conduct';
 if(broken(s,c,who,c.revision))return;
 if(s.creatureTerritories?.[c.leader]?.peaceful)return 'creature-nonhostile';
 if(warning(s,c,who,site))return 'creature-warning-period';
}
// Locally visible signs only. The ruler's identity, residents, watches and
// other visitors' arrangements stay in the trusted GM view.
export function courtNotice(s,id){
 if(!s.beastCourts)return {};
 const site=s.actors[id].location,c=rangeAt(s,site);
 if(!c)return {};
 const pass=protectedVisit(s,c,id);
 return {wildBorder:{kingdom:kingdom(s,c),safeConduct:pass,warningSeconds:pass||sworn(s,c,id)?0:warning(s,c,id,site),
  ...(pass?{until:Math.min(c.until,conduct(s,c,id).until)}:{})}};
}
export function courtView(s,id){
 const c=membership(s,id)??rangeAt(s,s.actors[id]?.location);
 if(!c)return;
 return {leader:c.leader,site:c.site,region:c.region,until:c.until,kingdom:kingdom(s,c),tended:!!c.tended,
  ...(c.rally?.until>s.time?{rallyUntil:c.rally.until}:{}),...backing(s,c),
  members:Object.keys(c.members).filter(x=>section(s,c,x)),watching:officer(s,c,id)};
}

function accepts(s,id,other,watch=false){
 const a=s.actors[id],n=a.agency,p=n?.personality;
 if(!n||a.possession||conflict(s,id,other))return false;
 const r=n.relationships[other],regard=r?(r.trust??0)+(r.loyalty??0)-(r.resentment??0):0;
 const h=a.living.health;
 return regard>=0&&h.hp>=Math.ceil(h.maxHp/2)&&
  (watch?p.diligence+p.compassion:p.diligence+p.sociability)+regard>=p.caution;
}
export function courtOptions(s,id){
 const a=s.actors[id],w=a?.wildlife,h=a?.living?.health,options=[];
 if(!w||!biologicalBeast(s,id)||!alive(s,id)||a.possession||!Number.isSafeInteger(h.stamina))return options;
 const site=a.location,region=regionAt(s,site),band=beastBand(s,id),held=membership(s,id),c=s.beastCourts?.[region];
 function add(kind,description,subject,autonomous=false){
  const [seconds,stamina]=prices[kind],end=s.time+seconds;
  if(h.stamina<stamina||!Number.isSafeInteger(end+3*day)||kind!=='court-claim'&&!active(s,held??c,end))return;
  options.push({kind,description,region:held?.region??region,site:held?.site??site,seconds,stamina,cost:0,
   ...(subject?{subject}:{}),...(autonomous?{autonomous:true}:{})});
 }
 if(held){
  if(held.leader!==id){
   add('court-leave','Leave the wild court',held.leader);
   if(held===c&&site===c.site&&local(s,c.leader,site)&&c.rally?.until>s.time+prices['court-watch'][0]&&
      !(c.members[id].until>s.time)&&section(s,c,id)&&accepts(s,id,c.leader,true))
    add('court-watch','Answer the call to guard the range',c.leader);
   return options;
  }
  add('court-cede','Relinquish the range and release the watch');
  if(held!==c||site!==c.site)return options;
  if(!c.tended||c.until-s.time<=day)
   add('court-tend','Renew the boundary and tend the habitat',undefined,
    c.until-s.time<=day&&a.agency?.personality.diligence>=60&&h.hp>=Math.ceil(h.maxHp/2)&&h.stamina>12);
  if(!(c.rally?.until>s.time))add('court-rally','Call the residents and invite a watch');
  if(!c.crowned&&band>=3&&c.tended&&c.rally?.until>s.time+prices['court-crown'][0]&&backing(s,c,s.time+prices['court-crown'][0]).quorum)
   add('court-crown','Establish the wild kingdom with the support of the range');
  // A pre-existing sanctuary or dragon keeps its own social consent law.
  if(!s.creatureTerritories?.[id])for(const [other,x] of Object.entries(s.actors)){
   if(!local(s,other,site)||sworn(s,c,other))continue;
   if(protectedVisit(s,c,other))add('court-revoke','Withdraw safe conduct from '+x.living.name,other);
   else if(!broken(s,c,other,c.revision)&&accepts(s,id,other))add('court-grant','Offer safe conduct to '+x.living.name,other);
  }
 }else if(active(s,c)){
  if(site===c.site&&local(s,c.leader,site)&&band<beastBand(s,c.leader)&&accepts(s,id,c.leader)&&accepts(s,c.leader,id))
   add('court-swear','Join the local wild court',c.leader);
 }else if(band>=2&&wild(s,site)&&region===w.region&&viable(s,region)&&
          (!s.creatureTerritories?.[id]||s.creatureTerritories[id].location===site)&&
          !Object.entries(s.creatureTerritories??{}).some(([x,p])=>x!==id&&regionAt(s,p.location)===region&&alive(s,x)))
  add('court-claim','Mark and take responsibility for this wild range');
 return options;
}

// The court is a small projection of settled commitments. Expired marks can
// be replaced; their history is never spliced into the next holder's claim.
function invalid(){throw Error('invalid beast court');}
function apply(courts,x,revision){
 const {actorId:id,kind,region,site,at,subject}=x,c=courts[region];
 const start=at-prices[kind][0];
 if(kind==='court-claim'){
  courts[region]={leader:id,region,site,markedAt:at,revision,until:at+3*day,members:{},visitors:{}};
  return;
 }
 if(!c||c.site!==site||c.until<=at)invalid();
 if(['court-swear','court-watch','court-leave'].includes(kind)){
  if(c.leader!==subject||c.leader===id)invalid();
  if(kind==='court-swear'){
   if(c.members[id])invalid();
   c.members[id]={revision};
   delete c.visitors[id];
  }else{
   if(!c.members[id])invalid();
   if(kind==='court-leave')delete c.members[id];
   else{
    if(!c.rally||c.rally.until<=at||c.members[id].until>start)invalid();
    c.members[id].watch=revision;c.members[id].started=at;c.members[id].until=at+day;
   }
  }
  return;
 }
 if(c.leader!==id)invalid();
 switch(kind){
  case 'court-cede':delete courts[region];break;
  case 'court-tend':
   if(c.tended&&c.until-start>day||![0,1,2].includes(x.restored))invalid();
   if(x.renewal&&(!c.crowned||!c.rally||c.rally.until<=at||!c.tended))invalid();
   c.tended=true;c.until=at+3*day;break;
  case 'court-rally':
   if(c.rally?.until>start||!Number.isSafeInteger(x.residents)||x.residents<0)invalid();
   c.rally={revision,at,until:at+day,residents:x.residents};break;
  case 'court-crown':
   if(c.crowned||!c.tended||!c.rally||c.rally.until<=at||typeof x.confirmed!=='boolean')invalid();
   if(x.confirmed){c.crowned=true;c.crownedAt=at;}
   break;
  case 'court-grant':c.visitors[subject]={revision,until:at+(x.royal?day:3600)};break;
  case 'court-revoke':if(!c.visitors[subject])invalid();delete c.visitors[subject];break;
  default:invalid();
 }
}
export function settleCourt(s,id,option){
 const {region,site,kind,subject}=option,c=s.beastCourts?.[region];
 const result={region,site,...(subject?{subject}:{})};
 if(kind==='court-tend'){
  const b=s.biospheres[region],room=Math.max(0,habitatSupportCapacity(s,region)-b.capacity);
  const royal=kingdom(s,c);
  result.restored=restoreHabitat(b,Math.min(royal?2:1,room));
  // Genuine recovery or independent patrols under a renewed call. Ceding
  // and remarking the same ground cannot turn initial care into a renewal.
  if(royal&&c.rally?.until>s.time&&(result.restored>0||backing(s,c).watches>=2))result.renewal=true;
 }
 if(kind==='court-rally')result.residents=residents(s,c);
 // An intervening day of migration can take away the promised support.
 // The assembly still took place and used time and effort.
 if(kind==='court-crown')result.confirmed=backing(s,c).quorum;
 if(kind==='court-grant')result.royal=kingdom(s,c);
 apply(s.beastCourts??={},{actorId:id,kind,at:s.time,...result},s.revision);
 return result;
}
export function validateCourts(s,results){
 if(!Object.hasOwn(s,'beastCourts')&&!results.some(r=>r.beastRise?.kind?.startsWith('court-')))return;
 const courts={};
 for(const r of results){
  const x=r.beastRise;
  if(!x?.kind?.startsWith('court-'))continue;
  const {actorId:id,kind,region,site,subject,at}=x,price=prices[kind];
  if(!price||!s.actors[id]?.wildlife||!Object.hasOwn(s.biospheres??{},region)||regionAt(s,site)!==region||
     !wild(s,site)||!Number.isSafeInteger(at)||at<price[0]||at>s.time||!Number.isSafeInteger(at+3*day)||
     !r.success||r.roll!==null||r.elapsed!==price[0]||(r.staminaDelta??0)!==-price[1])invalid();
  const requires=['court-swear','court-watch','court-leave','court-grant','court-revoke'].includes(kind);
  if(requires?typeof subject!=='string'||!Object.hasOwn(s.actors,subject)||subject===id:subject!==undefined)invalid();
  if(kind==='court-grant'&&typeof x.royal!=='boolean')invalid();
  apply(courts,x,r.revision);
 }
 if(!isDeepStrictEqual(courts,s.beastCourts))invalid();
}
