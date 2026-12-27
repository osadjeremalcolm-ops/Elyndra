import {craftedMedicine,validMedicineSupply} from './field-items.mjs';
import {receiptAtRevision} from './validation-targets.mjs';
import {createHash} from 'node:crypto';
import {equipmentCondition} from './crafted-equipment.mjs';
import {annihilatedLocation} from './world-scope.mjs';
import {deceased} from './lifecycle.mjs';
// Stocks remain in the existing goods ledger. A shipment has custody, not
// a second inventory or an independent source of goods.
import {freightManagement} from './freight-intents.mjs';
export {freightManagement,freightResponses} from './freight-intents.mjs';
const own=(o,k)=>!!o&&Object.hasOwn(o,k);
const rec=x=>x!==null&&typeof x==='object'&&!Array.isArray(x);
const id=x=>typeof x==='string'&&/^[a-zA-Z0-9_-]{1,80}$/.test(x)&&!['__proto__','constructor','prototype'].includes(x);
const positive=x=>Number.isSafeInteger(x)&&x>0;
const uint=x=>Number.isSafeInteger(x)&&x>=0;
const only=(x,ks)=>rec(x)&&Object.keys(x).length===ks.length&&Object.keys(x).every(k=>ks.includes(k));
const hash=x=>createHash('sha256').update(JSON.stringify(x)).digest('hex').slice(0,32);
const alive=(s,a)=>!!s.actors[a]?.living?.health.hp&&!deceased(s,a);
const usable=(s,o,office)=>!!o.offices?.[office]&&!annihilatedLocation(s,o.offices[office].location)&&(equipmentCondition(s,office)?.remaining??1)>0;
const validItem=(s,k)=>id(k)&&!!s.goods?.items[k]&&!s.goods.items[k].creationRecord?.facility;
const depotId=(org,office)=>'branch-depot-'+hash([org,office]);
const receipt=(s,revision)=>receiptAtRevision(s,revision)?.institution;
const balance=(s,stock,item)=>s.goods?.stocks[stock]?.[item]??0;
const available=(s,k)=>!own(s.world.entities,k)&&!own(s.goods.stocks,k)&&!own(s.actors,k)&&!own(s.economy.balances,k)&&!own(s.targets,k);
function storage(s,org,o,office){
 if(o.offices?.[office]?.office==='headquarters')return org;
 return o.logistics?.depots[office]??depotId(org,office);
}
// Legacy unassigned worksites retain their existing stock account.
 // An established branch never silently draws on headquarters.
export function institutionalStockAt(s,org,location){
 const o=s.organisations?.[org];
 const office=Object.entries(o?.offices??{}).find(([,x])=>x.location===location);
 if(!office)return org;
 return storage(s,org,o,office[0]);
}
export function localInstitutionalStorage(s,org,location){
 const o=s.organisations?.[org],office=Object.entries(o?.offices??{}).find(([,x])=>x.location===location);
 return !office||usable(s,o,office[0]);
}
function transfer(s,from,to,item,quantity){
 const source=s.goods.stocks[from],destination=s.goods.stocks[to];
 const remainder=source[item]-quantity;if(remainder)source[item]=remainder;else delete source[item];
 destination[item]=(destination[item]??0)+quantity;
}
function createStorage(s,key,kind,name,org){
 s.world.entities[key]={kind,name,summary:'Institutional logistics custody for '+s.world.entities[org].name+'.',links:[{kind:'entity',id:org}],revision:s.revision};
 s.goods.stocks[key]={};
}
function depotKey(s,org,o,office){
 if(!own(s.goods?.stocks,org))return;
 if(o.offices[office].office==='headquarters')return org;
 const key=storage(s,org,o,office);
 if(own(o.logistics?.depots,office))return own(s.goods.stocks,key)?key:undefined;
 if(available(s,key))return key;
}
function officeStock(s,org,o,office){
 if(usable(s,o,office))return depotKey(s,org,o,office);
}
function ensureStorage(s,org,o,office){
 const key=officeStock(s,org,o,office);
 if(!key)throw Error('institutional storage unavailable');
 if(!own(s.goods.stocks,key)){
  createStorage(s,key,'branch-depot',o.offices[office].name+' stock',org);
  (o.logistics??={depots:{},shipments:{}}).depots[office]=key;
 }
 return key;
}
// Quotes must not open a depot or treat a colliding ID as medicine.
// Only the authorised first transaction may initialise a real branch.
export function provisionableInstitutionalStorage(s,org,location){
 const o=s.organisations?.[org];if(!o||!own(s.goods?.stocks,org))return;
 if(!o.offices)return org;
 const office=Object.keys(o.offices).find(k=>o.offices[k].location===location);
 if(office)return officeStock(s,org,o,office);
}
export function ensureInstitutionalStorage(s,org,location){
 const key=provisionableInstitutionalStorage(s,org,location);
 if(!key)throw Error('institutional storage unavailable');
 if(own(s.goods.stocks,key))return key;
 const o=s.organisations[org],office=Object.keys(o.offices).find(k=>o.offices[k].location===location);
 return ensureStorage(s,org,o,office);
}
export function freightLiabilities(o){
 const offered=Object.values(o.logistics?.offers??{}).filter(x=>x.status==='offered');
 const moving=Object.values(o.logistics?.shipments??{}).filter(x=>x.status==='in-transit');
 return [...offered,...moving].reduce((n,x)=>n+(x.wage??0),0);
}
const supplyKey=x=>'supply-'+hash([x.from,x.to,x.item]);
function validSupplyInput(x,planned=false){
 const measured=own(x,'design')||own(x,'minimumPotency');
 const courier=!planned||own(x,'courier')||own(x,'wage');
 const fields=['item','desired','reserve','batch',...(planned?[]:['from','to']),...(courier?['courier','wage']:[]),...(measured?['design','minimumPotency']:[])];
 return only(x,fields)&&id(x.item)&&uint(x.desired)&&uint(x.reserve)&&positive(x.batch)&&
  (!measured||id(x.design)&&positive(x.minimumPotency))&&
  (planned?x.desired>0:id(x.from)&&id(x.to)&&x.from!==x.to)&&
  (!courier||!planned&&x.courier===null&&x.wage===0||id(x.courier)&&positive(x.wage));
}
function validSupplyItem(s,x){
 return validItem(s,x.item)&&(!x.design||s.goods.items[x.item].kind==='medicine'&&validMedicineSupply(s,x.item,x.design,x.minimumPotency));
}
// A planned branch has no facility IDs yet. Its supply terms must still
// describe a real item and the same measured dose as a live policy.
export function validPlannedSupply(s,x){
 return validSupplyInput(x,true)&&validSupplyItem(s,x)&&(!own(x,'courier')||own(s.actors,x.courier));
}
function validSupply(s,o,x){
 return validSupplyInput(x)&&own(o.offices,x.from)&&own(o.offices,x.to)&&validSupplyItem(s,x)&&
  (x.courier===null||own(s.actors,x.courier)&&own(s.economy.balances,x.courier));
}
export function validFreightInputs(intent,x){
 if(intent==='configure-supply')return validSupplyInput(x);
 if(intent==='offer-freight')return only(x,['from','to','item','quantity','courier','wage'])&&id(x.from)&&id(x.to)&&x.from!==x.to&&id(x.item)&&positive(x.quantity)&&id(x.courier)&&positive(x.wage);
 if(intent==='recover-freight')return only(x,['shipment'])&&id(x.shipment);
 return intent==='dispatch-freight'?only(x,['from','to','item','quantity'])&&id(x.from)&&id(x.to)&&x.from!==x.to&&id(x.item)&&positive(x.quantity):freightManagement.includes(intent)&&only(x,['depot','item','quantity'])&&id(x.depot)&&id(x.item)&&positive(x.quantity);
}
export function validateFreight(s,org,o){
 const l=o.logistics;if(l===undefined)return;
 if(!rec(l)||Object.keys(l).some(k=>!['depots','shipments','offers','supply'].includes(k))||!rec(l.depots)||!rec(l.shipments)||l.offers!==undefined&&!rec(l.offers)||l.supply!==undefined&&!rec(l.supply))throw Error('invalid institutional logistics');
 if(Object.keys(l.supply??{}).length>32)throw Error('too many supply policies');
 for(const [key,x] of Object.entries(l.supply??{})){
  const {revision,...terms}=x;
  if(!validSupply(s,o,terms)||!terms.desired||key!==supplyKey(terms)||!positive(revision)||revision>s.revision)throw Error('invalid supply policy');
  const result=receipt(s,revision);
  if(result?.kind!=='configure-supply'||result.id!==org||result.route!==key||JSON.stringify(result.policy)!==JSON.stringify(terms))throw Error('invalid supply policy provenance');
 }
 for(const [office,key] of Object.entries(l.depots)){
  if(o.offices?.[office]?.office!=='branch'||key!==depotId(org,office)||s.world.entities[key]?.kind!=='branch-depot'||!own(s.goods?.stocks,key)||own(s.economy.balances,key))throw Error('invalid branch depot');
 }
 for(const [key,x] of Object.entries(l.offers??{})){
  if(!only(x,['from','to','item','quantity','courier','wage','manager','revision','status','changed'])||key!=='freight-offer-'+hash([org,x.manager,x.revision])||!own(o.offices,x.from)||!own(o.offices,x.to)||x.from===x.to||!validItem(s,x.item)||!positive(x.quantity)||!positive(x.wage)||!own(s.actors,x.courier)||!own(s.actors,x.manager)||x.courier===x.manager||!positive(x.revision)||x.revision>s.revision||!['offered','accepted','declined','withdrawn'].includes(x.status))throw Error('invalid freight offer');
  const original=receipt(s,x.revision);
  if(original?.kind!=='offer-freight'||original.id!==org||original.offer!==key||original.courier!==x.courier||original.wage!==x.wage||original.from!==x.from||original.to!==x.to||original.item!==x.item||original.quantity!==x.quantity)throw Error('invalid freight offer provenance');
  if(x.status==='offered'?x.changed!==null:!positive(x.changed)||x.changed<=x.revision||x.changed>s.revision)throw Error('invalid freight offer decision');
  if(x.status!=='offered'){const change=receipt(s,x.changed);if(change?.id!==org||change.offer!==key||change.kind!==(x.status==='accepted'?'accept-freight':x.status==='declined'?'decline-freight':'recover-freight'))throw Error('invalid freight offer receipt');}
  for(const kind of ['accept-freight','decline-freight']){const t=s.targets[key+'-'+kind];if(t?.location!==o.offices[x.from].location||t.organisation?.kind!==kind||t.organisation.id!==org||t.organisation.offer!==key||t.organisation.uses!==(x.status==='offered'?1:0))throw Error('invalid freight offer control');}
 }
 for(const [key,x] of Object.entries(l.shipments)){
  if(!id(key)||!rec(x)||Object.keys(x).some(k=>!['from','to','item','quantity','carrier','revision','status','delivered','offer','wage','recovered'].includes(k))||key!=='freight-'+hash([org,x.carrier,x.revision])||!own(o.offices,x.from)||!own(o.offices,x.to)||x.from===x.to||!validItem(s,x.item)||!positive(x.quantity)||!own(s.actors,x.carrier)||!positive(x.revision)||x.revision>s.revision||!['in-transit','delivered','recovered'].includes(x.status)||s.world.entities[key]?.kind!=='institutional-freight'||!own(s.goods.stocks,key)||own(s.economy.balances,key))throw Error('invalid shipment');
  const dispatch=receipt(s,x.revision);
  if(dispatch?.kind!==(x.offer?'accept-freight':'dispatch-freight')||dispatch.id!==org||dispatch.shipment!==key||dispatch.item!==x.item||dispatch.quantity!==x.quantity||dispatch.from!==x.from||dispatch.to!==x.to||dispatch.carrier!==x.carrier)throw Error('invalid shipment provenance');
  if(x.offer){const offer=l.offers?.[x.offer];if(!offer||offer.status!=='accepted'||offer.changed!==x.revision||offer.courier!==x.carrier||offer.wage!==x.wage||dispatch.offer!==x.offer||!positive(x.wage))throw Error('invalid hired shipment');}else if(own(x,'wage'))throw Error('invalid freight wage');
  const cargo=s.goods.stocks[key],target=s.targets[key+'-deliver'];
  if(target?.location!==o.offices[x.to].location||target.organisation?.kind!=='deliver-freight'||target.organisation.id!==org||target.organisation.shipment!==key)throw Error('invalid freight delivery');
  if(x.status==='in-transit'){
   if(x.delivered!==null||Object.keys(cargo).length!==1||cargo[x.item]!==x.quantity||target.organisation.uses!==1)throw Error('invalid shipment cargo');
  }else if(x.status==='recovered'){
   const recovered=receipt(s,x.recovered);
   if(x.delivered!==null||!positive(x.recovered)||x.recovered<=x.revision||x.recovered>s.revision||recovered?.kind!=='recover-freight'||recovered.id!==org||recovered.shipment!==key||Object.keys(cargo).length||target.organisation.uses!==0)throw Error('invalid recovered cargo');
  }else{
   const delivered=receipt(s,x.delivered);
   if(!positive(x.delivered)||x.delivered<=x.revision||x.delivered>s.revision||delivered?.kind!=='deliver-freight'||delivered.shipment!==key||delivered.id!==org||Object.keys(cargo).length||target.organisation.uses!==0)throw Error('invalid delivered shipment');
  }
 }
}
export function prepareFreight(s,q,p,o,location){
 const org=p.id,a=q.actorId,action={cost:p.cost,seconds:p.seconds,dc:0},role=o.roles[o.members[a]?.role];
 if(['accept-freight','decline-freight'].includes(p.kind)){
  const x=o.logistics?.offers?.[p.offer];
  if(!x||x.status!=='offered'||x.courier!==a||!alive(s,a)||o.offices[x.from].location!==location)return {reason:'freight-unavailable'};
  if(p.kind==='decline-freight')return {p,action,freight:{kind:p.kind,key:p.offer}};
  const manager=o.roles[o.members[x.manager]?.role],source=officeStock(s,org,o,x.from),key='freight-'+hash([org,a,s.revision+1]),b=s.economy.balances;
  if(!alive(s,x.manager)||!manager?.permissions.includes('appoint')||!manager.permissions.includes('treasury')||!source||!officeStock(s,org,o,x.to)||!available(s,key)||!available(s,key+'-deliver')||balance(s,source,x.item)<x.quantity)return {reason:'freight-unavailable'};
  if(!own(b,a)||b[org]<x.wage||!Number.isSafeInteger(b[a]+x.wage))return {reason:'funds'};
  return {p,action,freight:{kind:p.kind,key,source}};
 }
 if(p.kind==='deliver-freight'){
  const x=o.logistics?.shipments[p.shipment];
  if(!x||x.status!=='in-transit'||x.carrier!==a||!alive(s,a)||!officeStock(s,org,o,x.to)||o.offices[x.to].location!==location)return {reason:'freight-unavailable'};
  const to=storage(s,org,o,x.to),b=s.economy.balances;
  if(x.wage&&(!own(b,a)||b[org]<x.wage||!Number.isSafeInteger(b[a]+x.wage)))return {reason:'funds'};
  if(!Number.isSafeInteger(balance(s,to,x.item)+x.quantity))return {reason:'stock'};
  return {p,action,freight:{kind:p.kind,key:p.shipment}};
 }
 if(!role?.permissions.includes('treasury')||!role.permissions.includes('appoint'))return {reason:'organisation-authority'};
 if(p.kind==='configure-supply'){
  const {from,to,item,desired,reserve,batch,courier,wage,design,minimumPotency}=p;
  const terms={from,to,item,desired,reserve,batch,courier,wage,...(own(p,'design')?{design,minimumPotency}:{})},key=supplyKey(terms);
  if(!validSupply(s,o,terms)||!usable(s,o,from)||o.offices[from].location!==location||courier===a||(!desired&&!own(o.logistics?.supply,key))||desired&&!own(o.logistics?.supply,key)&&Object.keys(o.logistics?.supply??{}).length>=32)return {reason:'supply-policy'};
  return {p,action,freight:{kind:p.kind,key,terms}};
 }
 if(p.kind==='recover-freight'){
  const offer=o.logistics?.offers?.[p.shipment],x=o.logistics?.shipments[p.shipment];
  if(offer?.status==='offered'&&o.offices[offer.from].location===location)return {p,action,freight:{kind:p.kind,key:p.shipment,withdraw:true}};
  if(!x||x.status!=='in-transit'||!(x.carrier===a||!alive(s,x.carrier))||s.actors[x.carrier].location!==location)return {reason:'freight-unavailable'};
  const office=Object.keys(o.offices).find(k=>o.offices[k].location===location&&officeStock(s,org,o,k));
  if(!office)return {reason:'freight-unavailable'};
  const depot=storage(s,org,o,office);
  if(!Number.isSafeInteger(balance(s,depot,x.item)+x.quantity))return {reason:'stock'};
  return {p,action,freight:{kind:p.kind,key:p.shipment,office}};
 }
 if(!validItem(s,p.item))return {reason:'stock'};
 if(p.kind==='offer-freight'){
  const source=officeStock(s,org,o,p.from);
  if(!source||!officeStock(s,org,o,p.to)||o.offices[p.from].location!==location||p.courier===a||!alive(s,p.courier)||s.actors[p.courier].location!==location||!own(s.economy.balances,p.courier))return {reason:'freight-unavailable'};
  const key='freight-offer-'+hash([org,a,s.revision+1]);
  if(own(o.logistics?.offers,key)||['accept-freight','decline-freight'].some(kind=>!available(s,key+'-'+kind))||balance(s,source,p.item)<p.quantity)return {reason:'stock'};
  if(s.economy.balances[org]<p.wage)return {reason:'funds'};
  return {p,action,freight:{kind:p.kind,key}};
 }
 if(p.kind==='dispatch-freight'){
  const source=officeStock(s,org,o,p.from);
  if(!source||!officeStock(s,org,o,p.to)||o.offices[p.from].location!==location)return {reason:'freight-unavailable'};
  const key='freight-'+hash([org,a,s.revision+1]);
  if(!available(s,key)||!available(s,key+'-deliver')||own(o.logistics?.shipments,key))return {reason:'freight-unavailable'};
  if(balance(s,source,p.item)<p.quantity)return {reason:'stock'};
  return {p,action,freight:{kind:p.kind,key,source}};
 }
 if(!officeStock(s,org,o,p.depot)||o.offices[p.depot].location!==location||!own(s.goods.stocks,a))return {reason:'freight-unavailable'};
 const depot=storage(s,org,o,p.depot),from=p.kind==='issue-stock'?depot:a,to=p.kind==='issue-stock'?a:depot;
 if(balance(s,from,p.item)<p.quantity||!Number.isSafeInteger(balance(s,to,p.item)+p.quantity))return {reason:'stock'};
 return {p,action,freight:{kind:p.kind,from,to}};
}
export function applyFreight(s,q,p,o,f){
 const org=p.id,a=q.actorId,result={id:org,kind:p.kind,coinDelta:0};
 if(p.kind==='configure-supply'){
  const l=o.logistics??={depots:{},shipments:{}},policies=l.supply??={};
  if(f.terms.desired)policies[f.key]={...f.terms,revision:s.revision};else delete policies[f.key];
  return {...result,route:f.key,policy:f.terms};
 }
 if(p.kind==='offer-freight'){
  const l=o.logistics??={depots:{},shipments:{}},key=f.key;
  (l.offers??={})[key]={from:p.from,to:p.to,item:p.item,quantity:p.quantity,courier:p.courier,wage:p.wage,manager:a,revision:s.revision,status:'offered',changed:null};
  for(const kind of ['accept-freight','decline-freight'])s.targets[key+'-'+kind]={location:o.offices[p.from].location,progress:0,organisation:{id:org,kind,offer:key,seconds:3,cost:0,uses:1}};
  return {...result,offer:key,from:p.from,to:p.to,item:p.item,quantity:p.quantity,courier:p.courier,wage:p.wage};
 }
 if(p.kind==='recover-freight'&&f.withdraw||p.kind==='decline-freight'||p.kind==='accept-freight'){
  const offer=p.kind==='recover-freight'?f.key:p.offer,x=o.logistics.offers[offer];
  x.status=p.kind==='accept-freight'?'accepted':p.kind==='decline-freight'?'declined':'withdrawn';x.changed=s.revision;
  for(const kind of ['accept-freight','decline-freight'])s.targets[offer+'-'+kind].organisation.uses=0;
  if(p.kind!=='accept-freight')return {...result,offer,status:x.status};
  const key=f.key;
  createStorage(s,key,'institutional-freight','Hired freight shipment',org);
  transfer(s,f.source,key,x.item,x.quantity);
  o.logistics.shipments[key]={from:x.from,to:x.to,item:x.item,quantity:x.quantity,carrier:a,revision:s.revision,status:'in-transit',delivered:null,offer,wage:x.wage};
  s.targets[key+'-deliver']={location:o.offices[x.to].location,progress:0,organisation:{id:org,kind:'deliver-freight',shipment:key,seconds:3,cost:0,uses:1}};
  return {...result,offer,shipment:key,item:x.item,quantity:x.quantity,from:x.from,to:x.to,carrier:a,wage:x.wage};
 }
 if(p.kind==='recover-freight'){
  const x=o.logistics.shipments[f.key],depot=ensureStorage(s,org,o,f.office);
  transfer(s,f.key,depot,x.item,x.quantity);x.status='recovered';x.recovered=s.revision;s.targets[f.key+'-deliver'].organisation.uses=0;
  return {...result,shipment:f.key,item:x.item,quantity:x.quantity,depot:f.office};
 }
 if(p.kind==='dispatch-freight'){
  const l=o.logistics??={depots:{},shipments:{}},key=f.key;
  createStorage(s,key,'institutional-freight','Freight shipment',org);
  transfer(s,f.source,key,p.item,p.quantity);
  l.shipments[key]={from:p.from,to:p.to,item:p.item,quantity:p.quantity,carrier:a,revision:s.revision,status:'in-transit',delivered:null};
  s.targets[key+'-deliver']={location:o.offices[p.to].location,progress:0,organisation:{id:org,kind:'deliver-freight',shipment:key,seconds:3,cost:0,uses:1}};
  return {...result,shipment:key,item:p.item,quantity:p.quantity,from:p.from,to:p.to,carrier:a};
 }
 if(p.kind==='deliver-freight'){
  const x=o.logistics.shipments[f.key],depot=ensureStorage(s,org,o,x.to);
  transfer(s,f.key,depot,x.item,x.quantity);x.status='delivered';x.delivered=s.revision;
  if(x.wage){s.economy.balances[org]-=x.wage;s.economy.balances[a]+=x.wage;}
  return {...result,shipment:f.key,item:x.item,quantity:x.quantity,depot:x.to,...(x.wage?{coinDelta:x.wage,treasuryDelta:-x.wage}:{})};
 }
 ensureStorage(s,org,o,p.depot);transfer(s,f.from,f.to,p.item,p.quantity);
 return {...result,depot:p.depot,item:p.item,quantity:p.quantity};
}
// Shared institutional stock/dispatch records are used only by authorised
// managers, and only on explicitly configured routes. No general remote
// inventory or hidden vendor inspection is introduced.
export function matchesSupply(s,x,item){
 if(!x.design)return item===x.item;
 return s.goods.items[item]?.creationRecord?.design===x.design&&(craftedMedicine(s,item)?.hp??0)>=x.minimumPotency;
}
function incomingLots(o,office){
 const lots=[];
 for(const x of Object.values(o.logistics?.offers??{}))if(x.status==='offered'&&x.to===office)lots.push({item:x.item,quantity:x.quantity,kind:'pending'});
 for(const x of Object.values(o.logistics?.shipments??{}))if(x.status==='in-transit'&&x.to===office)lots.push({item:x.item,quantity:x.quantity,kind:'transit'});
 return lots;
}
export function medicineInboundLots(s,org,location){
 const o=s.organisations?.[org],office=Object.keys(o?.offices??{}).find(k=>o.offices[k].location===location);
 return office?incomingLots(o,office).filter(y=>s.goods?.items[y.item]?.kind==='medicine'):[];
}
function inboundUnits(s,o,office,x){
 return incomingLots(o,office).reduce((n,y)=>n+(matchesSupply(s,x,y.item)?y.quantity:0),0);
}
// A standing route remains the authority. The ward reports only net
// shortfalls after allocating stock, courier commitments and incoming lots.
function wardClaims(pressure,org,o,office,x){
 const location=o.offices[office].location;
 return pressure.filter(y=>y.institution===org&&y.location===location&&y.item===x.item&&y.design===x.design);
}
function routeDemand(s,org,o,x,pressure=[]){
 const pending=wardClaims(pressure,org,o,x.to,x).filter(y=>y.missing)
  .sort((a,b)=>Number(!!b.emergency)-Number(!!a.emergency)||(b.minimumPotency??0)-(a.minimumPotency??0));
 const emergency=pending.some(y=>y.emergency);
 const minimumPotency=Math.max(x.minimumPotency??0,pending[0]?.minimumPotency??0);
 const need=minimumPotency>(x.minimumPotency??0)?{...x,minimumPotency}:x;
 const inbound=inboundUnits(s,o,x.to,x),held=new Map();
 for(const y of Object.values(o.logistics?.offers??{}))if(y.status==='offered'&&y.from===x.from)
  held.set(y.item,(held.get(y.item)??0)+y.quantity);
 const from=depotKey(s,org,o,x.from),to=depotKey(s,org,o,x.to);
 if(!from||!to)return {source:0,destination:0,inbound,reserved:0,quantity:0};
 const lots=(key,rule)=>Object.keys(s.goods.stocks[key]??{}).filter(item=>matchesSupply(s,rule,item)).sort();
 const total=(key,items)=>items.reduce((n,item)=>n+balance(s,key,item),0);
 const items=x.design?lots(from,x):[x.item],destination=total(to,x.design?lots(to,x):[x.item]);
 // Quote the next grade separately. An ordinary dose cannot count as
 // the second half of a batch if the next patient needs a stronger lot.
 const deficit=pending.reduce((n,y)=>n+(Math.max(y.minimumPotency??0,x.minimumPotency??0)===minimumPotency?y.missing:0),0);
 const baseline=need===x?x.desired-destination-inbound:0;
 const batch=Math.min(x.batch,Math.max(deficit,baseline));
 // Emergency orders may raise the grade but cannot spend the source's
 // last local doses, violate the reserve or send a mixed physical lot.
 const free=item=>balance(s,from,item)-(held.get(item)??0);
 const reserved=items.reduce((n,k)=>n+(held.get(k)??0),0);
 const local=wardClaims(pressure,org,o,x.from,x).sort((a,b)=>(b.minimumPotency??0)-(a.minimumPotency??0));
 let unfilled=0;
 for(const claim of local){
  let left=claim.required;
  const suitable=lots(from,claim).sort((a,b)=>(craftedMedicine(s,a)?.hp??0)-(craftedMedicine(s,b)?.hp??0));
  for(const k of suitable){
   const take=Math.max(0,Math.min(left,free(k)));
   held.set(k,(held.get(k)??0)+take);left-=take;
   if(!left)break;
  }
  if((claim.minimumPotency??0)<=minimumPotency)unfilled+=left;
 }
 const eligible=items.filter(k=>matchesSupply(s,need,k));
 if(pending.length&&x.design)eligible.sort((a,b)=>craftedMedicine(s,a).hp-craftedMedicine(s,b).hp);
 const source=total(from,eligible),lot=eligible.find(k=>free(k)>0);
 const blocked=eligible.reduce((n,k)=>n+(held.get(k)??0),0)+unfilled;
 const spare=items.filter(k=>!matchesSupply(s,need,k)).reduce((n,k)=>n+Math.max(0,free(k)),0);
 const protectedUnits=blocked+Math.max(0,x.reserve-spare);
 const quantity=lot?Math.max(0,Math.min(batch,free(lot),source-protectedUnits)):0;
 return {source,destination,inbound,reserved,quantity,...(x.design&&quantity?{lot}:{}),
  ...(pending.length?{waiting:true,emergency}:{}),...(need!==x?{minimumPotency}:{}),
  ...(local.length&&protectedUnits>source?{overcommitted:true}:{}),required:batch?batch+protectedUnits:0};
}
export function medicalFreightNeeds(s,org,location,pressure=[]){
 const o=s.organisations?.[org],needs=[];
 for(const [route,x] of Object.entries(o?.logistics?.supply??{})){
  if(s.goods.items[x.item]?.kind!=='medicine'||o.offices[x.from].location!==location||
     !officeStock(s,org,o,x.from)||!officeStock(s,org,o,x.to))continue;
  const d=routeDemand(s,org,o,x,pressure),replenish=inboundUnits(s,o,x.from,d.minimumPotency?{...x,minimumPotency:d.minimumPotency}:x);
  const shortage=Math.max(0,d.required-d.source-replenish);
  needs.push({route,...x,...d,shortage});
 }
 return needs;
}
// Acceptance and delivery still use the original offer and its exact
// cargo. An emergency can expedite that decision, never force acceptance.
function criticalCargo(s,org,o,cargo,pressure){
 return pressure.length>0&&Object.values(o.logistics?.supply??{}).some(x=>
  x.from===cargo.from&&x.to===cargo.to&&matchesSupply(s,x,cargo.item)&&
  wardClaims(pressure,org,o,x.to,x).some(y=>y.emergency&&matchesSupply(s,y,cargo.item)));
}
export function freightView(s,org,o,a,manager){
 const local=s.actors[a].location;
 return {supply:manager?Object.entries(o.logistics?.supply??{}).map(([route,x])=>({route,...structuredClone(x),...routeDemand(s,org,o,x)})):[],offers:Object.entries(o.logistics?.offers??{}).filter(([,x])=>manager||x.courier===a).map(([offer,x])=>({offer,...structuredClone(x)})),depots:manager?Object.entries(o.offices??{}).filter(([k,x])=>x.location===local&&depotKey(s,org,o,k)).map(([office,x])=>({office,name:x.name,stock:structuredClone(s.goods?.stocks[storage(s,org,o,office)]??{})})):[],shipments:Object.entries(o.logistics?.shipments??{}).filter(([,x])=>manager||x.carrier===a).map(([shipment,x])=>({shipment,...structuredClone(x),deliveryTarget:shipment+'-deliver'}))};
}
// Before a hired carrier takes possession, a new local emergency may
// have claimed part of the offered stock. Check the source against the
// agreed cargo only, without counting that offer a second time.
function sourceShort(s,org,o,cargo,pressure){
 if(!pressure.length)return false;
 const source=pressure.filter(y=>y.institution===org&&y.location===o.offices[cargo.from].location);
 return source.length>0&&Object.values(o.logistics?.supply??{}).some(x=>
  x.from===cargo.from&&x.to===cargo.to&&matchesSupply(s,x,cargo.item)&&routeDemand(s,org,o,x,source).overcommitted);
}
export function freightGoals(s,a,pressure=[]){
 const actor=s.actors[a];if(!actor?.agency||!alive(s,a))return [];
 const out=[];
 for(const [org,o] of Object.entries(s.organisations??{})){
  for(const [key,x] of Object.entries(o.logistics?.offers??{})){
   if(x.status!=='offered'||x.courier!==a||o.offices[x.from].location!==actor.location)continue;
   const p=actor.agency.personality,rel=actor.agency.relationships[x.manager],willing=p.diligence+p.ambition+Math.min(30,x.wage*5)+Math.max(0,rel?.trust??0)>=p.caution+65+Math.max(0,rel?.resentment??0);
   const target=s.targets[key+'-accept-freight'],feasible=!prepareFreight(s,{actorId:a},target.organisation,o,target.location).reason;
   const intent=willing&&feasible&&!sourceShort(s,org,o,x,pressure)?'accept-freight':'decline-freight';
   const rush=criticalCargo(s,org,o,x,pressure);
   out.push({id:key+'-'+intent,targetId:key+'-'+intent,intent,source:'freight',motive:'duty',priority:rush?95:60,...(rush?{emergency:true}:{}),repeat:false,done:false});
  }
  for(const [key,x] of Object.entries(o.logistics?.shipments??{}))if(x.status==='in-transit'&&x.carrier===a&&officeStock(s,org,o,x.to)){
   const rush=criticalCargo(s,org,o,x,pressure);
   out.push({id:key,targetId:key+'-deliver',intent:'deliver-freight',source:'freight',motive:'duty',priority:rush?98:70,...(rush?{emergency:true}:{}),repeat:false,done:false});
  }
  const role=o.roles[o.members[a]?.role];
  if(!role?.permissions.includes('appoint')||!role.permissions.includes('treasury'))continue;
  // A declared expansion plan may establish an ordinary supply policy
  // after real branch premises and headquarters exist. No stock is moved here.
  const hq=Object.entries(o.offices??{}).find(([,x])=>x.office==='headquarters');
  if(hq&&usable(s,o,hq[0]))for(const [build,project] of Object.entries(o.livelihood?.premises??{})){
   if(!project.supply?.length||!actor.knowledge.includes(o.livelihood.opportunities[build]))continue;
   const branch=Object.entries(o.offices).find(([,x])=>x.office==='branch'&&x.location===s.targets[build].location);if(!branch||!usable(s,o,branch[0]))continue;
   const control=Object.entries(s.targets).find(([,t])=>t.location===hq[1].location&&!t.secret&&t.organisation?.id===org&&t.organisation.kind==='configure-supply'&&t.organisation.variable&&t.organisation.uses);
   if(!control)continue;
   for(const x of project.supply){const inputs={from:hq[0],to:branch[0],...x,courier:x.courier??null,wage:x.wage??0},key=supplyKey(inputs);if(own(o.logistics?.supply,key))continue;out.push({id:key,targetId:control[0],intent:'configure-supply',inputs,source:'freight',motive:'duty',priority:70,repeat:false,done:false});}
  }
  // Do not repeatedly dispatch while already carrying an active shipment.
  if(Object.values(o.logistics?.shipments??{}).some(x=>x.status==='in-transit'&&x.carrier===a))continue;
  for(const [key,x] of Object.entries(o.logistics?.supply??{})){
   if(!usable(s,o,x.from)||!usable(s,o,x.to)||o.offices[x.from].location!==actor.location)continue;
   const {quantity,lot,waiting,emergency}=routeDemand(s,org,o,x,pressure);if(!quantity)continue;
   const intent=x.courier===null?'dispatch-freight':'offer-freight';
   if(x.courier!==null){
    if(x.courier===a||!alive(s,x.courier)||s.actors[x.courier].location!==actor.location)continue;
    // A refused offer is not repeated until a manager revises the policy.
    if(Object.values(o.logistics?.offers??{}).some(y=>y.from===x.from&&y.to===x.to&&matchesSupply(s,x,y.item)&&y.courier===x.courier&&(y.status==='offered'||y.status==='declined'&&y.revision>=x.revision)))continue;
    if(Object.values(o.logistics?.shipments??{}).some(y=>y.status==='in-transit'&&y.carrier===x.courier))continue;
    const liabilities=freightLiabilities(o);
    if(s.economy.balances[org]-liabilities-x.wage<(o.livelihood?.coinReserve??0))continue;
   }
   const inputs={from:x.from,to:x.to,item:lot??x.item,quantity,...(x.courier===null?{}:{courier:x.courier,wage:x.wage})};
   const control=Object.entries(s.targets).find(([,t])=>t.location===actor.location&&!t.secret&&t.organisation?.id===org&&t.organisation.kind===intent&&t.organisation.variable&&t.organisation.uses&&(!t.organisation.office||usable(s,o,t.organisation.office)));
   if(!control||prepareFreight(s,{actorId:a},{...control[1].organisation,...inputs},o,actor.location).reason)continue;
   out.push({id:key,targetId:control[0],intent,inputs,source:'freight',motive:'duty',priority:emergency?95:waiting?80:45,...(emergency?{emergency:true}:{}),repeat:true,done:false});
  }
 }
 return out;
}
export function protectedFreightStock(s,key){return ['branch-depot','institutional-freight'].includes(s.world?.entities?.[key]?.kind);}
