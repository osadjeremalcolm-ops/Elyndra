import {housingCapacity} from './architecture-district.mjs';
// An invitation travels with a host. An origin witness records volunteers,
// and the treasury checks the petition and dispatches the party. These
// people represent the two districts and never move with the cohort.
import {createHash} from 'node:crypto';
import {isDeepStrictEqual as same} from 'node:util';
import {targetEntries} from './validation-targets.mjs';
import {present} from './civilisation-service.mjs';
import {willing} from './homeland-belonging.mjs';
import {openTerritory} from './homeland-registry.mjs';
import {jurisdictionAt} from './political-geography.mjs';
import {ownerAt} from './military-territory.mjs';
import {regionAt,terrainCondition} from './world-scope.mjs';
import {roadInspection} from './travel-law.mjs';
import {dailyCivilian,prepareCivilian,applyCivilian} from './civilian-economy.mjs';
import {projectedMilitary} from './military-logistics.mjs';
import {welcomeAt} from './migration-support.mjs';

const day=86400,term=7*day,rest=30*day;
const prices={invite:[1200,2],petition:[900,2],hear:[240,1],decline:[60,0],withdraw:[60,0],dispatch:[0,2]};
const own=(a,k)=>!!a&&Object.hasOwn(a,k);
const empty=()=>({pending:{},passages:{},welcomes:{}});
const bad=()=>{throw Error('invalid voluntary migration')};
const active=(x,t)=>x&&x.at<=t&&x.until>t;
const code=(route,revision)=>'fact-passage-'+createHash('sha256').update(JSON.stringify([route,revision])).digest('hex').slice(0,30);
const home=(s,id)=>s.civilHomes?.homes?.[id]?.site;
const able=(s,id,site)=>s.actors?.[id]?.location===site&&present(s,id);
function treasury(s,k,id){
 const o=s.organisations?.[k],m=o?.members?.[id];
 return !!m&&o.roles?.[m.role]?.permissions?.includes('treasury');
}
const stock=(s,k)=>s.goods.stocks[k][s.civilianSettlements[k].food]??0;
function room(s,k){
 const c=s.civilianSettlements[k];
 if(!c.resident||c.shortageDays||c.infrastructure<60||c.stability<50||c.displaced*5>c.population||
    c.governance?.grievances>=60||terrainCondition(s,regionAt(s,c.location))<50)return 0;
 return Math.max(0,Math.min(4,housingCapacity(s,c)-c.resident-c.allocated-c.displaced,1000000-c.population,Math.floor(stock(s,k)/3)*10-c.resident-c.displaced));
}
function connected(s,r){
 const {origin,destination,route,org,destinationOrg}=r;
 const c=s.civilianSettlements[origin],d=s.civilianSettlements[destination],t=s.targets[route],access=t.treatyAccess;
 if(!openTerritory(s,c.location)||!openTerritory(s,d.location)||
    (ownerAt(s,c.location)??c.founder)!==org||(ownerAt(s,d.location)??d.founder)!==destinationOrg)return false;
 const a=jurisdictionAt(s,c.location),b=jurisdictionAt(s,d.location);
 if(!access)return org===destinationOrg&&a?.sovereign===b?.sovereign;
 const treaty=s.politics?.treaties?.[access.treaty];
 return org!==destinationOrg&&access.org===org&&treaty?.status==='active'&&['alliance','trade'].includes(treaty.kind)&&
  [treaty.from,treaty.to].includes(org)&&[treaty.from,treaty.to].includes(destinationOrg);
}
// Use only plain, walkable same-world roads. An authored relocation
// programme owns its entire corridor even when its own uses are spent.
function roads(s,here){
 if(!s.settlementDevelopment||!s.civilianSettlements)return [];
 const bySite=new Map(Object.entries(s.civilianSettlements).filter(([,c])=>c.development).map(([k,c])=>[c.location,k]));
 const list=targetEntries(s),reserved=new Set(),out=[];
 for(const [,t] of list){
  const p=t.warfare;
  if(p?.kind==='relocate-residents'||p?.kind==='relocate-displaced')reserved.add(p.settlement+'>'+p.destination);
 }
 for(const [route,t] of list){
  const p=t.travel;
  if(!p||here&&t.location!==here&&p.to!==here||t.location===p.to||p.cost!==0||
     Object.keys(t).some(k=>!['location','progress','travel','treatyAccess'].includes(k))||
     Object.keys(p).some(k=>!['to','cost','seconds','requires'].includes(k))||
     !p.requires?.includes('walk')||p.requires.some(k=>k!=='walk')||!Number.isSafeInteger(p.seconds)||p.seconds<1)continue;
  const origin=bySite.get(t.location),destination=bySite.get(p.to);
  if(!origin||!destination||reserved.has(origin+'>'+destination))continue;
  const world=s.worldScopes?.[regionAt(s,t.location)]?.parent;
  if(!world||world!==s.worldScopes[regionAt(s,p.to)]?.parent)continue;
  const r={origin,destination,route,org:s.civilianSettlements[origin].founder,destinationOrg:s.civilianSettlements[destination].founder};
  if(connected(s,r))out.push(r);
 }
 return out;
}
function ready(rows,r,at){
 return !Object.values(rows.pending).some(p=>active(p,at)&&
  [p.origin,p.destination].some(k=>k===r.origin||k===r.destination))&&
  !Object.values(rows.passages).some(p=>p.at+rest>at&&[p.origin,p.destination].some(k=>k===r.origin||k===r.destination));
}
function prepared(s,rows,r,at){
 const site=s.civilianSettlements[r.destination].location;
 const p=welcomeAt(s,site,at,at+prices.invite[0]);
 if(p&&rows.welcomes[r.route]!==p.revision)return p.revision;
}
export function migrationMap(s){
 const rows=s.civilMigration??empty();
 const links=roads(s).map(r=>{
  const t=s.targets[r.route],inspection=roadInspection(s,t),places=room(s,r.destination);
  return {...r,seconds:t.travel.seconds+inspection,inspection,room:places,available:!!places&&ready(rows,r,s.time)};
 });
 return structuredClone({roads:links,pending:Object.values(rows.pending).filter(v=>active(v,s.time)),passages:Object.values(rows.passages)});
}
function documented(s,p){
 const c=s.civilianSettlements[p.origin];
 const fact=code(p.route,p.petition);
 return {fact,entry:{entityId:c.location,kind:'fact',discovery:'narrative',revision:p.petition,
  text:'Voluntary petition · '+c.name+' to '+s.civilianSettlements[p.destination].name+
   ' · '+p.count+' '+(p.cohort==='displaced'?'displaced people':'residents')+
   ' asked to travel under the seven-day invitation. The treasury must check the offer again before departure.'}};
}
function numbers(s,p){
 const c=s.civilianSettlements[p.origin],cohort=c.displaced?'displaced':'resident';
 const count=Math.min(p.places,c.population-1,cohort==='displaced'?c.displaced:Math.floor(c.resident/10));
 return {cohort,count};
}
// The speakers remain free to withdraw. A changed destination, closed
// border or depleted stock blocks dispatch. Nobody is reserved by a note.
function authorise(s,id,p,end){
 const {origin,destination,route,org,destinationOrg,cohort,count}=p;
 const c=s.civilianSettlements[origin],t=s.targets[route],q={actorId:id};
 if(!connected(s,p)||!connected(end,p)||p.until<end.time||!s.actors[id].knowledge.includes(p.fact))return;
 const order={location:c.location,context:{actorId:id,cost:0,requiresKnowledge:[p.fact],seconds:t.travel.seconds,uses:1},
  warfare:{kind:cohort==='resident'?'relocate-residents':'relocate-displaced',settlement:origin,org,destination,destinationOrg,route,count}};
 const start=prepareCivilian(s,q,order),finish=prepareCivilian(end,q,order,s);
 if(start.reason||finish.reason)return;
 for(const v of [s,end]){
  const src=v.civilianSettlements[origin];
  if(room(v,destination)<count||src[cohort]<count||src.population<=count||
     (cohort==='resident'&&(src.resident<count*10||src.displaced))||
     stock(v,origin)<dailyCivilian(src,v).need*3+finish.food)return;
 }
 return finish;
}
function available(s,id,start,settling){
 const options=[],a=s.actors?.[id],site=a?.location,rows=s.civilMigration??empty();
 if(!s.settlementDevelopment||!s.civilHomes||!present(s,id))return {options};
 const h=a.living.health;
 // The home desk may cross a harvest or a day of displacement before
 // it counts available beds and volunteers. Quote the closing register.
 const closeAfter=seconds=>settling?s:projectedMilitary(s,seconds);
 function add(verb,r,description,extra={}){
  const [base,n]=prices[verb],stamina=own(h,'stamina')?n:0;
  const seconds=verb==='dispatch'?s.targets[r.route].travel.seconds+extra.inspection:base-(extra.welcome?300:0);
  if(!Number.isSafeInteger(start+seconds+rest)||!settling&&stamina>(h.stamina??0)||
    verb!=='invite'&&start+seconds>r.until)return;
  options.push({kind:'migration-'+verb,subject:r.route,origin:r.origin,destination:r.destination,org:r.org,
   destinationOrg:r.destinationOrg,seconds,stamina,cost:0,description,...extra});
 }
 for(const p of Object.values(rows.pending))if(active(p,start)&&
    ((p.host===id||p.sponsor===id)&&site===s.civilianSettlements[p.origin].location||
     p.host===id&&!p.sponsor&&site===s.civilianSettlements[p.destination].location))
  add('withdraw',p,'Withdraw support for the proposed move');
 if(!home(s,id)&&!Object.keys(rows.pending).length)return {options};
 for(const r of roads(s,site)){
  const c=s.civilianSettlements[r.origin],d=s.civilianSettlements[r.destination],p=rows.pending[r.route];
  if(site===d.location&&home(s,id)===site&&ready(rows,r,start)&&
     (r.org===r.destinationOrg||treasury(s,r.destinationOrg,id))){
   const welcome=prepared(s,rows,r,start),end=closeAfter(prices.invite[0]-(welcome?300:0));
   const places=room(end,r.destination);
   if(places)add('invite',r,'Offer room for up to '+places+' people from '+c.name,{places,...(welcome?{welcome}:{})});
   continue;
  }
  if(!active(p,start)||site!==c.location)continue;
  if(p.host===id||p.sponsor===id)continue;
  const officer=treasury(s,p.org,id);
  if(officer&&p.sponsor)add('decline',p,'Decline the request for passage to '+d.name);
  if(!able(s,p.host,site)||home(s,p.host)!==d.location||
     r.org!==r.destinationOrg&&!treasury(s,r.destinationOrg,p.host))continue;
  if(!p.sponsor&&home(s,id)===site&&willing(s,id,p.host,true)&&willing(s,p.host,id,true)){
   const {count,cohort}=numbers(closeAfter(prices.petition[0]),p);
   if(count>0)add('petition',p,'Record the request of '+count+' willing '+(cohort==='resident'?'residents':'displaced people')+
    ' to move to '+d.name,{count,cohort});
   continue;
  }
  if(!officer||!p.sponsor||!able(s,p.sponsor,site)||home(s,p.sponsor)!==site)continue;
  if(!p.officer){
   if(!a.knowledge.includes(p.fact))add('hear',p,'Read the signed request for passage to '+d.name);
  }else if(p.officer===id){
   const t=s.targets[r.route],inspection=roadInspection(s,t),seconds=t.travel.seconds+inspection;
   if(!Number.isSafeInteger(start+seconds)||start+seconds>p.until)continue;
   const departure=settling?{...s,time:start}:s,end=closeAfter(seconds);
   const move=authorise(departure,id,p,end);
   if(move)add('dispatch',p,'Arrange passage for '+p.count+' volunteers to '+d.name,{inspection,food:move.food});
  }
 }
 return {options};
}
export const migrationRoutes=(s,id)=>available(s,id,s.time,false);
function record(s,rows,x,revision,paid,homes,write){
 const {actorId:id,subject:route,location:site,origin,destination,org,destinationOrg,at}=x;
 const verb=x.kind.slice(10),t=s.targets[route],c=s.civilianSettlements[origin],d=s.civilianSettlements[destination];
 const start=at-paid.seconds,p=rows.pending[route],price=prices[verb];
 if(!own(prices,verb)||!c||!d||!own(s.actors,id)||!t?.travel||t.location!==c.location||t.travel.to!==d.location||
    c.founder!==org||d.founder!==destinationOrg||x.path!==undefined||typeof x.unmetered!=='boolean'||
    paid.stamina!==(x.unmetered?0:price[1])||!Number.isSafeInteger(start)||start<0||!Number.isSafeInteger(at+rest)||
    (site!==(verb==='invite'?d.location:c.location)&&!(verb==='withdraw'&&p?.host===id&&!p.sponsor&&site===d.location))||
    verb!=='dispatch'&&(own(x,'transfer')||own(x,'inspection')))bad();
 const expected=verb==='dispatch'?t.travel.seconds+x.inspection:price[0]-(x.welcome?300:0);
 if(expected!==paid.seconds||verb!=='invite'&&x.welcome!==undefined)bad();
 if(verb==='invite'){
  const r={route,origin,destination,org,destinationOrg};
  if(!ready(rows,r,start)||homes[id]?.site!==site||!Number.isInteger(x.places)||x.places<1||x.places>4||
     x.welcome!==prepared(s,rows,r,start))bad();
  if(x.welcome)rows.welcomes[route]=x.welcome;
  rows.pending[route]={...r,host:id,places:x.places,at,revision,until:at+term};
  return [];
 }
 if(!active(p,start)||p.until<at||p.origin!==origin||p.destination!==destination||p.revision>=revision)bad();
 if(verb==='withdraw'){
  if(id!==p.host&&id!==p.sponsor)bad();
  delete rows.pending[route];return [];
 }
 if(id===p.host||id===p.sponsor)bad();
 if(verb==='decline'){
  if(!p.sponsor)bad();
  delete rows.pending[route];return [];
 }
 if(homes[p.host]?.site!==d.location)bad();
 if(verb==='petition'){
  if(p.sponsor||homes[id]?.site!==site||!Number.isSafeInteger(x.count)||x.count<1||x.count>p.places||
     !['resident','displaced'].includes(x.cohort))bad();
  Object.assign(p,{sponsor:id,petition:revision,count:x.count,cohort:x.cohort});
  const {fact,entry}=documented(s,p);
  if(write){
   if(own(s.world.facts,fact))bad();
   s.world.facts[fact]=entry;
  }
  if(!same(s.world.facts[fact],entry))bad();
  p.fact=fact;
  return [];
 }
 if(!p.sponsor||homes[p.sponsor]?.site!==site||p.petition>=revision)bad();
 const a=s.actors[id];
 if(verb==='hear'){
  if(p.officer||!a.knowledge.includes(p.fact)&&!write)bad();
  if(write){
   if(a.knowledge.includes(p.fact))bad();
   a.knowledge.push(p.fact);
  }
  p.officer=id;p.heard=revision;
  return [p.fact];
 }
 if(id!==p.officer||p.heard>=revision||!a.knowledge.includes(p.fact)||!Number.isSafeInteger(x.inspection)||
    x.inspection<0||x.inspection>paid.seconds||x.count!==p.count||x.cohort!==p.cohort||x.host!==p.host||x.sponsor!==p.sponsor)bad();
 const f=x.transfer,field=p.cohort==='resident'?'Resident':'Displaced';
 if(!f||f.kind!=='relocate-'+(p.cohort==='resident'?'residents':'displaced')||f.settlement!==origin||f.destination!==destination||
    f.relocated!==p.count||f.provisionsConsumed!==Math.ceil(p.count/10)*Math.max(1,Math.ceil(paid.seconds/day))||
    !['resident','displaced','destinationResident','destinationDisplaced'].every(k=>Number.isSafeInteger(f[k])&&f[k]>=0)||
    f['destination'+field]<p.count)bad();
 rows.passages[route]={route,origin,destination,host:p.host,sponsor:p.sponsor,officer:id,petition:p.petition,
  count:p.count,cohort:p.cohort,at,revision,transfer:structuredClone(f)};
 delete rows.pending[route];
 return [];
}
export function settleMigration(s,o){
 const {actorId:id,kind,subject,origin,destination,org,destinationOrg}=o,a=s.actors[id];
 const expected=available(s,id,s.time-o.seconds,true).options.find(v=>v.kind===kind&&v.subject===subject);
 if(!expected||Object.keys(expected).some(k=>o[k]!==expected[k]))bad();
 const rows=s.civilMigration??empty(),x={location:a.location,origin,destination,org,destinationOrg,unmetered:!own(a.living.health,'stamina')};
 for(const k of ['welcome','places','count','cohort','inspection'])if(own(expected,k))x[k]=expected[k];
 if(kind==='migration-dispatch'){
  const p=rows.pending[subject],move=authorise({...s,time:s.time-o.seconds},id,p,s);
  if(!move||move.food!==o.food)bad();
  Object.assign(x,{host:p.host,sponsor:p.sponsor,count:p.count,cohort:p.cohort,transfer:applyCivilian(s,move)});
 }
 x.learned=record(s,rows,{...o,...x,at:s.time},s.revision,o,s.civilHomes.homes,true);
 s.civilMigration=rows;
 return x;
}
export function validateMigration(s,results){
 const rows=empty(),homes={};
 let found=false;
 for(const r of results){
  const x=r.civic;
  if(x.kind==='hearth-sign'||x.kind==='hearth-move')homes[x.actorId]={site:x.subject};
  if(x.kind==='hearth-leave')delete homes[x.actorId];
  if(!x.kind.startsWith('migration-'))continue;
  found=true;
  if(!r.success||r.roll!==null||r.manaDelta!==0||s.targets[x.targetId]?.location!==x.location)bad();
  const learned=record(s,rows,x,r.revision,{seconds:r.elapsed,stamina:-(r.staminaDelta??0)},homes,false);
  if(!same(learned,x.learned)||!same(learned,r.discovery?.learned??[]))bad();
 }
 if(found?!same(rows,s.civilMigration):own(s,'civilMigration'))bad();
}
