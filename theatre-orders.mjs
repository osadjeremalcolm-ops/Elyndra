// Bind ordinary warfare targets to the two existing fronts and their real
// walking legs. These records grant no movement, provisions or victory.
import {createHash} from 'node:crypto';
import {isDeepStrictEqual} from 'node:util';
import {publicWalk} from './diplomatic-routes.mjs';
import {jurisdictionAt} from './political-geography.mjs';
import {regionAt,terrainCondition,annihilatedLocation} from './world-scope.mjs';
import {guardedSite,territorialConditions} from './territorial-conditions.mjs';
import {isCurrentFront,militaryHostile,ownerAt,warGroup,currentFront} from './military-territory.mjs';
import {activeSurrender} from './military-settlement.mjs';
import {dailyNeed} from './military-logistics.mjs';
import {freshIntel} from './military-strategy.mjs';

const own=(o,k)=>!!o&&Object.hasOwn(o,k);
const day=86400;
const movement=k=>k==='march'||k==='withdraw';
const local={
 recon:[1800,'Scout the local front'],
 assemble:[1800,'Assemble the company to support an allied attack'],
 battle:[3600,'Lead a formation battle'],
 capture:[1800,'Take control of the undefended front'],
 breach:[3600,'Breach the local fortifications'],
 'repair-wall':[3600,'Repair the local fortifications']
};
function intact(s,loc){
 return !!loc&&!annihilatedLocation(s,loc)&&terrainCondition(s,regionAt(s,loc))>0&&!guardedSite(s,loc);
}
function sameWorld(s,a,b){
 const world=loc=>s.worldScopes?.[regionAt(s,loc)]?.parent;
 return !world(a)||!world(b)||world(a)===world(b);
}
function pair(s,from,to){
 if(!from||!to||from===to||!sameWorld(s,from,to))return;
 let outbound,inbound;
 const best=(id,prior)=>{
  const seconds=s.targets[id].travel.seconds,previous=s.targets[prior]?.travel?.seconds;
  return !prior||seconds<previous||seconds===previous&&id<prior?id:prior;
 };
 for(const id in s.targets){
  const t=s.targets[id];
  if(!t.travel||t.location!==from&&t.location!==to||!publicWalk(s,t))continue;
  if(t.location===from&&t.travel.to===to)outbound=best(id,outbound);
  if(t.location===to&&t.travel.to===from)inbound=best(id,inbound);
 }
 if(outbound&&inbound)return {outbound,inbound};
}
export function theatreRoads(s,from,to){
 if(![from,to].every(loc=>intact(s,loc)&&!jurisdictionAt(s,loc)?.occupied))return;
 return pair(s,from,to);
}
function descriptor(campaign,unit,u,kind,location,ref,seconds){
 const travel=movement(kind);
 const description=travel?(kind==='march'?'March to the opposite front':'Withdraw the company home'):local[kind][1];
 return {location,progress:0,militaryRoutine:true,context:{actorId:u.commander,description,dc:1,cost:0,
  seconds:travel?seconds:local[kind][0],uses:1,requiresKnowledge:[],successFacts:[]},
  warfare:{kind,campaign,unit,...(travel?{route:ref}:{front:ref})}};
}
// The commander and use count may change over the lifetime of a company.
// Identity belongs to the campaign, formation, site and original order.
function keyFor(s,t,expected){
 const p=t.warfare,parts=[p.campaign,p.unit,p.kind,t.location,p.front??p.route,t.context.seconds];
 const key='theatre-'+p.kind+'-'+createHash('sha256').update(JSON.stringify(parts)).digest('hex').slice(0,32);
 let id=key,i=0;
 while(id!==expected&&own(s.targets,id))id=key+'-'+(++i);
 return id;
}
function endpoints(s,w){return [w.origin,w.objective].map(k=>s.militaryFronts?.[k]?.location);}
function eligible(s,campaign,u,w,sites){
 const leader=warGroup(s.militaryCampaigns[campaign],u?.org)?.[0];
 return !!u&&!!leader&&(leader===w.from&&u.home===sites[0]||leader===w.to&&u.home===sites[1]);
}
export function installTheatreOrders(s,campaign,unit){
 const w=s.conquest?.wars?.[campaign],u=s.militaryUnits?.[unit];
 if(!w||!own(w.pledges,unit)||s.militaryCampaigns?.[campaign]?.status!=='active')return;
 const sites=endpoints(s,w);
 if(!eligible(s,campaign,u,w,sites)||Object.keys(w.orders??{}).some(k=>s.targets[k]?.warfare?.unit===unit))return;
 const roads=pair(s,...sites);
 if(!roads)return;
 const book=w.orders??={};
 for(const [i,front] of [w.origin,w.objective].entries()){
  const location=sites[i],route=i?roads.inbound:roads.outbound;
  const add=(kind,ref,seconds)=>{
   const t=descriptor(campaign,unit,u,kind,location,ref,seconds),id=keyFor(s,t);
   s.targets[id]=t;book[id]=true;
  };
  add('march',route,s.targets[route].travel.seconds);
  if(location!==u.home)add('withdraw',route,s.targets[route].travel.seconds);
  for(const kind of Object.keys(local)){
   if((kind==='breach'||kind==='repair-wall')&&s.militaryFronts[front].terrain!=='fortified')continue;
   add(kind,front);
  }
 }
}
function invalid(){throw Error('invalid theatre orders');}
export function validateOrders(s,campaign){
 const w=s.conquest.wars[campaign],book=w.orders;
 if(book!==undefined&&(!book||typeof book!=='object'||Array.isArray(book)))invalid();
 const initial=!['active','ended'].includes(s.militaryCampaigns?.[campaign]?.status);
 if(initial){if(Object.keys(book??{}).length)invalid();return;}
 if(!book){if(Object.keys(w.pledges??{}).length)invalid();return;}
 const sites=endpoints(s,w),sets=new Map(),fronts=[w.origin,w.objective];
 const expected=11+fronts.filter(k=>s.militaryFronts?.[k]?.terrain==='fortified').length*2;
 for(const [id,flag] of Object.entries(book)){
  const t=s.targets[id],p=t?.warfare,u=s.militaryUnits?.[p?.unit],i=sites.indexOf(t?.location);
  if(flag!==true||!p||!own(w.pledges,p.unit)||p.campaign!==campaign||!eligible(s,campaign,u,w,sites)||i<0||!t.context||
     !Number.isSafeInteger(t.progress)||t.progress<0||t.progress>s.revision||keyFor(s,t,id)!==id)invalid();
  const move=movement(p.kind),front=fronts[i],route=s.targets[p.route];
  if(move){
   if(!route?.travel||route.location!==t.location||route.travel.to!==sites[1-i]||
      p.kind==='withdraw'&&route.travel.to!==u.home)invalid();
  }else if(!own(local,p.kind)||p.front!==front||
     ['breach','repair-wall'].includes(p.kind)&&s.militaryFronts[front].terrain!=='fortified')invalid();
  const canonical=descriptor(campaign,p.unit,u,p.kind,t.location,move?p.route:front,t.context.seconds);
  if(!isDeepStrictEqual({...t,progress:0},canonical))invalid();
  if(!sets.has(p.unit))sets.set(p.unit,new Set());
  const slots=sets.get(p.unit),slot=i+'-'+p.kind;
  if(slots.has(slot))invalid();
  slots.add(slot);
 }
 if(sets.size!==Object.keys(w.pledges??{}).length)invalid();
 for(const slots of sets.values())if(slots.size!==expected)invalid();
}
// A historical posting survives a closed road. Only a current, legal
// departure may use it. Authored orders use their own authority checks.
export function theatreOrderAllowed(s,t){
 const p=t?.warfare,w=s.conquest?.wars?.[p?.campaign];
 if(!w||!Object.keys(w.orders??{}).some(k=>s.targets[k]===t))return true;
 const u=s.militaryUnits[p.unit],war=s.militaryCampaigns[p.campaign],sites=endpoints(s,w);
 if(!eligible(s,p.campaign,u,w,sites)||!own(w.pledges,p.unit)||t.context.actorId!==u.commander||u.location!==t.location||
    s.actors[u.commander]?.location!==u.location||!intact(s,u.location))return false;
 if(war.status!=='active'&&!(war.status==='ended'&&p.kind==='withdraw'))return false;
 const leader=warGroup(war,u.org)[0],opposite=leader===w.from?w.to:w.from;
 if(war.status==='active'&&(!militaryHostile(s,war,w.from,w.to)||!militaryHostile(s,war,u.org,opposite)))return false;
 const current=k=>isCurrentFront(s,k)&&[w.from,w.to].includes(warGroup(war,s.militaryFronts[k].owner)?.[0]);
 if(!movement(p.kind))return current(p.front)&&s.militaryFronts[p.front].location===u.location;
 const road=s.targets[p.route],to=road?.travel?.to;
 if(!publicWalk(s,road)||road.location!==u.location||to!==sites[1-sites.indexOf(u.location)]||
    !intact(s,to)||!sameWorld(s,u.location,to))return false;
 if(p.kind==='withdraw'&&(to!==u.home||ownerAt(s,to)!==leader&&ownerAt(s,to)!==u.org))return false;
 // A signed handover closes the old front to orders but cannot trap
 // its visiting troops. Any later campaign supersedes this route.
 if(war.status==='ended'){
  if([w.origin,w.objective].some((ref,i)=>currentFront(s,sites[i])?.[0]!==ref))return false;
 }else if(!current(w.origin)||!current(w.objective))return false;
 return !s.actors[u.commander].living?.health?.injuries?.some(i=>i.blocks?.some(x=>x==='walk'||x==='movement'));
}

// An autonomous withdrawal gives a unit time to regroup. Use actual
// command memories, not a second deployment clock or a travel shortcut.
function regrouping(s,id,campaign){
 const n=s.actors[id].agency;
 return n.memory?.some(m=>m.actorId===id&&m.outcome==='success'&&s.time-m.time<day&&
   own(s.conquest.wars[campaign].orders,m.targetId)&&s.targets[m.targetId]?.warfare?.kind==='withdraw');
}
// Existing military strategies still score their own options. In a two-site
// campaign a return march must not outscore fighting, holding or retreating
// at the destination. Authored missions retain their distinct policies.
export function theatreStrategyAllowed(s,id,targetId){
 const t=s.targets[targetId],p=t?.warfare,w=s.conquest?.wars?.[p?.campaign];
 if(!w||!own(w.orders,targetId))return true;
 const u=s.militaryUnits[p.unit],policy=s.actors[id]?.agency?.militaryStrategy;
 if(!policy||id!==u?.commander||!theatreOrderAllowed(s,t))return false;
 if(p.kind==='withdraw')return true;
 const front=u.location===s.militaryFronts[w.origin].location?w.origin:w.objective;
 const report=freshIntel(s,u,front),days=Math.floor(u.supplies/Math.max(1,dailyNeed(u)));
 if(p.kind==='recon')return days>=2&&(!report||s.time-report.time>=day);
 if(!report||days<2)return false;
 if(p.kind==='march')return policy.objective==='conquer'&&u.location===u.home&&days>=4&&
   !report.formations&&u.morale>=50&&!regrouping(s,id,p.campaign)&&!(u.assembly?.until>s.time);
 if(p.kind==='assemble')return Object.values(s.militaryUnits).some(v=>
   v!==u&&v.org===u.org&&v.active&&v.location===u.location);
 if(p.kind==='battle')return report.formations>0;
 if(p.kind==='capture')return policy.objective!=='preserve';
 return days>=3;
}

// A commander may act on local reports and their own roster. Never inspect
// an opponent's unit or prospective battle roll to select an objective.
// The ordinary action planner still has to approve every candidate.
export function theatreGoals(s,id){
 const actor=s.actors?.[id],n=actor?.agency,out=[];
 if(!s.conquest||actor?.controller!=='world'||!n||!actor.living?.health.hp||s.lifecycles?.[id]?.death)return out;
 const {caution,ambition,diligence,compassion}=n.personality;
 for(const [campaign,w] of Object.entries(s.conquest.wars)){
  if(!w.orders||n.militaryStrategy?.campaigns.includes(campaign)||
     n.goals.some(g=>!g.done&&s.targets[g.targetId]?.warfare?.campaign===campaign))continue;
  const war=s.militaryCampaigns[campaign];
  for(const key of Object.keys(w.pledges??{})){
   const u=s.militaryUnits[key];
   if(!u||u.commander!==id||u.location!==actor.location||u.custody||activeSurrender(s,u)||!dailyNeed(u))continue;
   const role=s.organisations[u.org]?.members[id]?.role;
   if(!s.organisations[u.org]?.roles[role]?.permissions.some(x=>x==='command'||x==='appoint'))continue;
   const front=[w.origin,w.objective].find(f=>s.militaryFronts[f].location===u.location);
   if(!front)continue;
   const here=s.militaryFronts[front],leader=warGroup(war,u.org)?.[0];
   const orders={};
   for(const targetId of Object.keys(w.orders)){
    const t=s.targets[targetId];
    if(t.warfare.unit===key&&t.location===u.location)orders[t.warfare.kind]=targetId;
   }
   const offer=(kind,priority)=>{
    const targetId=orders[kind],t=s.targets[targetId];
    if(t&&theatreOrderAllowed(s,t))out.push({id:targetId,targetId,source:'military',theatre:true,intent:'attempt',
      motive:kind==='withdraw'?'survival':'duty',priority,repeat:true,done:false});
   };
   const away=u.location!==u.home,days=Math.floor(u.supplies/dailyNeed(u)),report=freshIntel(s,u,front);
   const grave=report?.nativeThreat==='overwhelming'||report?.estimate==='vast'||
    report?.estimate==='substantial'&&u.active<50&&caution>ambition;
   const retreat=days<2||u.morale<30||u.wounded*2>=u.active||grave&&caution+compassion>=ambition;
   if(away&&(war.status==='ended'||retreat)){offer('withdraw',95);continue;}
   if(war.status!=='active'||!u.active||!days||u.morale<20||u.assembly?.until>s.time)continue;
   if(!report){
    if(days>=2)offer('recon',60+Math.floor(caution/4));
    continue;
   }
   const ours=here.owner===leader||here.owner===u.org;
   if(report.formations&&(!grave||ambition>caution)){
    if(diligence+ambition>=caution&&days>=2)offer('battle',78);
    // Unsupported opposition can be routed before a report expires.
    // Occupation is still subject to the live uncontested-front check.
    if(!ours&&!here.fortification&&days>=2)offer('capture',55);
    if(s.time-report.time>=day&&days>=3)offer('recon',70);
    continue;
   }
   if(retreat||grave)continue;
   if(!ours){
    if(here.fortification&&days>=3&&ambition+diligence>=caution)offer('breach',70);
    else if(!here.fortification&&days>=2)offer('capture',75);
   }else if(here.fortification<100&&days>=3&&diligence>=35)offer('repair-wall',65);
   else if(!away&&leader===w.from&&days>=4&&u.morale>=50&&!regrouping(s,id,campaign)){
    const risk=territorialConditions(s,u.location,id);
    if(ambition+diligence>=caution+(risk.damaged||risk.unstable?45:15))offer('march',65);
   }
  }
 }
 return out;
}
