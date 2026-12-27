import {communityBreakdown,aggregateCommunity} from './community-rolls.mjs';
// The private survey is a view of the existing owners. It creates no roll,
// inheritance, residency, consent or personal knowledge on load.
import {generationAtlas} from './generation-lineage.mjs';
import {migrationMap} from './migration-routes.mjs';
import {districtBalance,supportDays} from './population-cohorts.mjs';
import {regionAt} from './world-scope.mjs';
import {jurisdictionAt} from './political-geography.mjs';
import {dailyCivilian} from './civilian-economy.mjs';

const scope=(s,site)=>{
 const region=regionAt(s,site),province=jurisdictionAt(s,site),world=s.worldScopes?.[region]?.parent;
 const realm=s.worldScopes?.[world]?.parent??(['realm','divine-realm'].includes(s.world.entities[site]?.kind)?site:undefined);
 return {region,world,realm,province:province?.province,sovereign:province?.sovereign};
};
const coverage=()=>({districts:0,roll:0,resident:0,displaced:0,allocated:0,supported:0,
 born:0,lost:0,grown:0,arrivals:0,departures:0,netChange:0,namedPresent:0,registeredHomes:0});
function add(r,b){
 r.districts++;
 for(const k of ['roll','resident','displaced','allocated','supported'])r[k]+=b[k];
 if(!b.change)return;
 r.born+=b.change.born;r.lost+=b.change.lost;r.grown+=b.change.grown;
 r.arrivals+=b.change.arrived;r.departures+=b.change.departed;r.netChange+=b.change.net;
}
export function populationSurvey(s){
 const partial=Object.values(s.civilianSettlements??{}).some(c=>c.communities);
 const named=generationAtlas(s),districts=[],totals=coverage(),places=new Map(),groups=new Map();
 const at=site=>{
  if(!places.has(site)){
   const where=scope(s,site),all=[totals];
   for(const [kind,id] of Object.entries(where)){
    if(!id)continue;
    const key=kind+'/'+id;
    if(!groups.has(key))groups.set(key,{kind,id,...coverage()});
    all.push(groups.get(key));
   }
   places.set(site,{where,all});
  }
  return places.get(site);
 };
 for(const [id,c] of Object.entries(s.civilianSettlements??{})){
  const {where,all}=at(c.location),d=c.development,b=districtBalance(c,true,s);
  const {need,production}=dailyCivilian(c,s),stock=s.goods.stocks[id][c.food]??0;
  const pressure=[];
  if(c.displaced)pressure.push('displacement');
  if(c.shortageDays||stock+production<need)pressure.push('shortage');
  else if(stock<3*need)pressure.push('low reserve');
  if(d&&!b.freeHomes)pressure.push('housing');
  if(c.infrastructure<60||c.stability<60||c.governance?.grievances>=40)pressure.push('instability');
  if(jurisdictionAt(s,c.location)?.occupied)pressure.push('occupation');
  const communities=communityBreakdown(s,c,partial);
  if(communities)for(const group of all)aggregateCommunity(group,communities);
  districts.push({id,...(communities?{communities}:{}),site:c.location,name:c.name,...where,...b,pressure,stock,need,production,
   ...(d?{growthDays:d.growth,birthsOnRecord:d.born}:{}),deathsOnRecord:c.deceased??0});
  for(const group of all)add(group,b);
 }
 for(const p of named.people){
  const home=s.civilHomes?.homes?.[p.id];
  if(home)p.home={site:home.site,first:home.first,since:home.at};
  if(!['living','incapacitated'].includes(p.status))continue;
  if(p.site&&!p.site.startsWith('absent-'))for(const g of at(p.site).all)g.namedPresent++;
  if(home)for(const g of at(home.site).all)g.registeredHomes++;
 }
 return {day:Math.floor(s.time/86400),supportDays,totals,scopes:[...groups.values()],districts,named,migration:migrationMap(s)};
}
