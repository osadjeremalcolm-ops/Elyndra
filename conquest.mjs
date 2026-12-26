// Sovereign decisions refer to the military campaign and its real fronts.
// Only the front records physical possession. A title is never rewritten.
import {own,key,only,binding,tally,adult} from './court-government.mjs';
import {party,channel,rival,accords} from './sovereign-diplomacy.mjs';
import {localDesk,present} from './family-support.mjs';
import {jurisdictionAt} from './political-geography.mjs';
import {registerWarfare,prepareWarfare,applyWarfare} from './warfare.mjs';
import {currentFront,opposingSides,warGroup,militaryParticipant} from './military-territory.mjs';
import {dailyNeed} from './military-logistics.mjs';
import {activeSurrender} from './military-settlement.mjs';
import {preparePolitics,applyPolitics} from './politics.mjs';
import {theatreRoads,installTheatreOrders,validateOrders} from './theatre-orders.mjs';
import {validateRelief} from './occupation-relief.mjs';
import {regionAt,terrainCondition,annihilatedLocation} from './world-scope.mjs';

export const day=86400;
const map=x=>!!x&&typeof x==='object'&&!Array.isArray(x);
const integer=(v,l,h)=>Number.isSafeInteger(v)&&v>=l&&v<=h;
export const wars=s=>Object.entries(s.conquest?.wars??{});
export const stage=(s,k,w)=>w.declared!==undefined?s.militaryCampaigns[k].status:
 w.cancelled!==undefined?'cancelled':s.time>=w.expires?'expired':w.sent!==undefined?'warning':'filed';
export function registerConquest(s,x){
 if(s.conquest||!only(x,['version'])||x.version!==1||!s.territorialDefence||!s.diplomacy)
  throw Error('invalid conquest registration');
 s.conquest={version:1,wars:{}};
 return {districts:Object.keys(s.territorialDefence.districts).length};
}
// A later lawful settlement cannot change the parties to an older
// declaration, withdrawn claim, or concluded campaign.
function sovereignAt(s,location,at){
 const j=jurisdictionAt(s,location);
 if(!j||at===undefined)return j?.sovereign;
 let first;
 for(const r of Object.values(s.geopolitics?.settlements??{})){
  if(r.kind==='transfer'&&r.province===j.province&&r.enacted>at&&
     (!first||r.revision<first.revision))first=r;
 }
 return first?.from??j.sovereign;
}
export function sites(s,home,target,at){
 const d=s.civilianSettlements;
 if(home===target||!own(d,home)||!own(d,target))return;
 const a=d[home],b=d[target],from=sovereignAt(s,a.location,at),to=sovereignAt(s,b.location,at);
 if(!from||!to||from===to||!own(s.diplomacy.capitals,from)||!own(s.diplomacy.capitals,to))return;
 const groups=[[...new Set([from,a.founder])],[...new Set([to,b.founder])]];
 if(groups[0].some(o=>groups[1].includes(o)))return;
 return {home,target,from,to,a,b,groups};
}
export function corridor(s,home,target,except){
 const area=sites(s,home,target);
 if(!area)return;
 const {a,b,from,to,groups}=area;
 for(const [k,w] of wars(s)){
  if(k===except)continue;
  if((w.home===home||w.home===target||w.target===home||w.target===target||
   [from,to].every(o=>w.from===o||w.to===o))&&
   (['filed','warning','active'].includes(stage(s,k,w))||s.time-(w.closed??w.cancelled??w.expires)<7*day))return;
 }
 for(const x of [a,b]){
  const front=currentFront(s,x.location);
  if(front&&s.militaryCampaigns[front[1].campaign].status!=='ended')return;
 }
 if(Object.values(s.militaryCampaigns??{}).some(w=>w.status!=='ended'&&
    groups[0].some(o=>groups[1].some(p=>opposingSides(w,o,p)))))return;
 if(groups[0].some(o=>groups[1].some(p=>accords(s,o,p).length)))return;
 if(!theatreRoads(s,a.location,b.location))return;
 return area;
}
export function warSeat(s,id){
 if(!s.conquest||!s.actors?.[id])return;
 const h=party(s,id);
 if(h)return h;
 // An occupied office can acknowledge a defeat, never issue new orders.
 const a=s.actors[id],j=a&&jurisdictionAt(s,a.location);
 if(!j?.occupied||j.seat!==a.location||s.diplomacy.capitals[j.sovereign]!==j.province||
    !localDesk(s,id)||!present(s,id)||!adult(s,id))return;
 const org=j.sovereign,o=s.organisations[org];
 if(o.roles[o.members[id]?.role]?.permissions.includes('appoint'))return {id,org,sign:true,occupied:true};
}
export function approval(s,h,w){
 const eligible=w.votes.filter(v=>!own(s.organisations[w.to].members,v.by));
 return tally(s,h,{voices:eligible}).approved;
}
export function notice(s,w){
 return channel(s,w.from,w.to)?.seconds;
}
export function rivalry(s,w,actor){
 if(rival(s,w.from,w.to))return;
 const t={location:s.actors[actor].location,political:{kind:'declare-rivalry',org:w.from,other:w.to,uses:1,seconds:300,cost:0}};
 const q={actorId:actor,intent:'declare-rivalry',targetId:'notice'};
 const p=preparePolitics(s,s.actors[actor],t,q);
 if(p.reason)throw Error('invalid notice of rivalry');
 const view={...s,targets:{notice:t}};
 applyPolitics(view,q,p);s.politics=view.politics;w.rivalRevision=s.revision;
}
// Do not revive a settled claim when a later rivalry starts.
export function settleWarnings(s){
 for(const [k,w] of wars(s)){
  if(stage(s,k,w)==='warning'&&!rival(s,w.from,w.to))w.cancelled=s.time;
 }
}
export function ready(s,k,id){
 const u=s.militaryUnits?.[k],a=s.actors[id],o=s.organisations[u?.org];
 return !!u&&u.commander===id&&u.active>=5&&u.morale>=30&&u.supplies>=2*dailyNeed(u)&&
  !u.custody&&!activeSurrender(s,u)&&!(u.assembly?.until>s.time)&&a?.location===u.location&&
  present(s,id)&&adult(s,id)&&o.roles[o.members[id]?.role]?.permissions.some(p=>p==='command'||p==='appoint')&&
  !annihilatedLocation(s,u.location)&&terrainCondition(s,regionAt(s,u.location))>0;
}
export function committed(s,w,district){
 const u=s.territorialDefence.districts[district]?.unit,r=w.pledges[u];
 return !!r&&ready(s,u,r.by)&&s.militaryUnits[u].location===s.civilianSettlements[district].location;
}
export function freshKey(s){
 const base='frontier-'+s.revision;
 let k=base;
 for(let i=1;own(s.conquest.wars,k)||own(s.militaryCampaigns,k)||own(s.militaryFronts,k+'-home')||
   own(s.militaryFronts,k+'-goal');i++)k=base+'-'+i;
 return k;
}
function front(s,campaign,c,org){
 const old=currentFront(s,c.location);
 if(old)return {campaign,location:c.location,owner:old[1].owner,terrain:old[1].terrain,supersedes:old[0]};
 const kind=s.world.entities[c.location]?.kind;
 const terrain=kind==='fortress'||kind==='castle'?'fortified':kind==='city'||kind==='town'?'urban':'plain';
 return {campaign,location:c.location,terrain,owner:org};
}
export function activate(s,k,w,id){
 const {a,b,groups}=sites(s,w.home,w.target),sides=groups.flat();
 w.origin=k+'-home';w.objective=k+'-goal';w.declared=s.time;w.declaredBy=id;
 registerWarfare(s,{militaryCampaigns:{[k]:{name:a.name+' and '+b.name+' border war',sides,
  ...(sides.length>2?{coalitions:groups}:{})}},militaryFronts:{
   [w.origin]:front(s,k,a,w.from),[w.objective]:front(s,k,b,w.to)}});
 const q={actorId:id,intent:'attempt'};
 const t={location:a.location,context:{seconds:1,actorId:id},warfare:{kind:'declare',org:w.from,campaign:k}};
 const p=prepareWarfare(s,q,t);
 if(p.reason)throw Error('invalid declaration');
 applyWarfare(s,q,p,true);
 for(const unit of Object.keys(w.pledges))enlist(s,k,unit);
}
export function enlist(s,k,unit){
 const campaign=s.militaryCampaigns[k],u=s.militaryUnits[unit];
 if(!militaryParticipant(campaign,u.org))campaign.joined.push(u.org);
 installTheatreOrders(s,k,unit);
}
export function held(s,w){
 const home=s.militaryFronts[w.origin],goal=s.militaryFronts[w.objective];
 if(!home||!goal||home.owner!==goal.owner)return;
 const f=goal.owner===w.from?goal:home;
 const event=f.occupations?.at(-1);
 return event&&{owner:f.owner,loser:f===goal?w.to:w.from,front:f===goal?w.objective:w.origin,location:f.location,event};
}
export function holdingForce(s,k,w,hold){
 if(!hold)return;
 const war=s.militaryCampaigns[k];
 return Object.keys(w.pledges).find(id=>{
  const u=s.militaryUnits[id];
  return u.location===hold.location&&warGroup(war,u.org)?.[0]===hold.owner&&ready(s,id,u.commander);
 });
}
export function secured(s,k,w,hold){
 return !!hold&&w.hold?.capture===hold.event.revision&&!!holdingForce(s,k,w,hold);
}
export function validateConquest(s){
 if(!own(s,'conquest'))return;
 const x=s.conquest,actor=id=>key(id)&&own(s.actors,id),fail=()=>{throw Error('invalid frontier war');};
 if(!only(x,['version','wars','relief'])||x.version!==1||!map(x.wars)||!s.territorialDefence||!s.diplomacy)fail();
 for(const [k,w] of wars(s)){
  if(!key(k)||!/^frontier-[1-9]\d*(-[1-9]\d*)?$/.test(k)||!only(w,['from','to','home','target','filed','by','votes',
    'expires','rivalRevision','sent','issuer','arrives','pledges','cancelled','declared','declaredBy','origin','objective','orders',
    'hold','outcome','closed','decidedBy','returned'])||!key(w.home)||!key(w.target)||!actor(w.by)||
    !integer(w.filed,0,s.time)||!Number.isSafeInteger(w.expires)||!Array.isArray(w.votes)||!map(w.pledges))fail();
  const pair=sites(s,w.home,w.target,w.filed);
  if(!pair||w.from!==pair.from||w.to!==pair.to)fail();
  const sent=own(w,'sent'),launched=own(w,'declared'),campaign=s.militaryCampaigns?.[k];
  if(own(w,'rivalRevision')&&(!sent||!integer(w.rivalRevision,1,s.revision))||sent!==own(w,'issuer')||sent!==own(w,'arrives')||w.expires!==(sent?w.arrives:w.filed)+14*day||
    sent&&(!actor(w.issuer)||!integer(w.sent,w.filed+3900,Math.min(s.time,w.filed+14*day-1))||
     !integer(w.arrives,w.sent+1,w.expires-1))||
    own(w,'cancelled')&&(launched||!integer(w.cancelled,w.filed,s.time))||
    launched!==!!campaign||launched!==own(w,'declaredBy')||launched!==own(w,'origin')||launched!==own(w,'objective'))fail();
  const bodies=new Set(),people=new Set(),court=s.courtGovernment.seats[s.diplomacy.capitals[w.from]];
  for(const v of w.votes){
   if(!only(v,['org','by','support','at'])||!actor(v.by)||v.by===w.by||v.by===w.issuer||v.by===w.declaredBy||
    typeof v.support!=='boolean'||![w.from,...(court.delegations??[])].includes(v.org)||
    people.has(v.by)||bodies.has(v.org)||!integer(v.at,w.filed,w.sent??s.time))fail();
   bodies.add(v.org);people.add(v.by);
  }
  const support=w.votes.filter(v=>v.support).length;
  if(sent&&binding(court)&&support<2)fail();
  for(const [unit,r] of Object.entries(w.pledges)){
   const u=s.militaryUnits?.[unit],first=u?.sourceSettlement===w.home;
   if(!sent||!key(unit)||!u||![w.home,w.target].includes(u.sourceSettlement)||!only(r,['by','at'])||!actor(r.by)||
    s.territorialDefence.districts[u.sourceSettlement].unit!==unit||!integer(r.at,first?w.sent:w.arrives,s.time))fail();
  }
  if(!launched){
   if(['orders','hold','outcome','closed','decidedBy','returned'].some(name=>own(w,name)))fail();
   continue;
  }
  if(!sent||!actor(w.declaredBy)||!integer(w.declared,w.arrives+day+300,Math.min(s.time,w.expires-1))||
   w.origin!==k+'-home'||w.objective!==k+'-goal'||!['active','ended'].includes(campaign.status)||
   s.militaryFronts?.[w.origin]?.campaign!==k||s.militaryFronts?.[w.objective]?.campaign!==k||
   s.militaryFronts[w.origin].location!==pair.a.location||s.militaryFronts[w.objective].location!==pair.b.location||
   campaign.sides.length!==pair.groups.flat().length||pair.groups.some(g=>g.some(o=>warGroup(campaign,o)?.[0]!==g[0]))||
   !(w.pledges[s.territorialDefence.districts[w.home].unit]?.at<=w.declared))fail();
  for(const [front,owner] of [[w.origin,w.from],[w.objective,w.to]]){
   const f=s.militaryFronts[front];
   if((f.occupations?.[0]?.from??f.owner)!==owner)fail();
  }
  const pledged=new Set(Object.keys(w.pledges).map(u=>s.militaryUnits[u].org));
  if(campaign.joined?.some(org=>!pledged.has(org))||
     [...pledged].some(org=>!militaryParticipant(campaign,org)))fail();
  if(own(w,'hold')){
   const r=w.hold,f=s.militaryFronts[r?.front],e=f?.occupations?.find(e=>e.revision===r?.capture);
   if(!only(r,['by','at','front','capture'])||!actor(r.by)||!e||f.campaign!==k||
    ![w.origin,w.objective].includes(r.front)||e.to!==(r.front===w.origin?w.to:w.from)||
    !integer(r.at,e.time+day,w.closed??s.time))fail();
  }
  if(own(w,'outcome')!==own(w,'closed')||own(w,'outcome')!==own(w,'decidedBy')||
    own(w,'outcome')&&(campaign.status!=='ended'||!['conceded','withdrawn'].includes(w.outcome)||
     !actor(w.decidedBy)||!integer(w.closed,w.declared,s.time))||
    own(w,'returned')&&(campaign.status!=='ended'||!integer(w.returned,w.declared,s.time)))fail();
  validateOrders(s,k);
 }
 validateRelief(s);
}
