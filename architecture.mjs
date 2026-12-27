// A surveyed site holds construction rights and named plans. Real work
// belongs to the craft target, and finished buildings stay in the goods
// registry. There is no transferable copy of the building in inventory.
import {equipmentCondition} from './crafted-equipment.mjs';
import {facilityOwner} from './facility-title.mjs';
import {annihilatedLocation,regionAt} from './world-scope.mjs';
import {ownerAt} from './military-territory.mjs';
import {guardedSite} from './territorial-conditions.mjs';

const own=(o,k)=>!!o&&Object.hasOwn(o,k);
const data=x=>x!==null&&typeof x==='object'&&!Array.isArray(x);
const only=(x,keys)=>data(x)&&Object.keys(x).every(k=>keys.includes(k));
const id=k=>typeof k==='string'&&/^[a-zA-Z0-9_-]{1,80}$/.test(k)&&!['constructor','__proto__','prototype'].includes(k);
const label=x=>typeof x==='string'&&x.trim().length&&x.length<=80;
const count=(x,limit=1000000)=>Number.isSafeInteger(x)&&x>=1&&x<=limit;
const unique=xs=>Array.isArray(xs)&&new Set(xs).size===xs.length&&xs.every(id);
const civic=['housing','market','works','road','rampart'];
const services=['custom','hall','quarters','workshop','production','training',...civic];
const fail=message=>{throw Error('architecture: '+message);};
const mandate=(o,a)=>o?.roles[o.members[a]?.role]?.permissions.includes('treasury');
const entries=o=>Object.entries(o??{});
const area=(s,k)=>s.goods.recipes[k].creation.facility.architecture;
const institution=(s,p)=>s.organisations?.[p.owner];
const open=(s,p)=>!annihilatedLocation(s,p.location)&&!guardedSite(s,p.location);
const local=(s,p,a)=>s.actors[a]?.location===p.location&&s.actors[a].living?.health.hp>0&&!s.lifecycles?.[a]?.death;
const paymentDue=(s,p)=>p.price&&!Object.values(p.rooms).some(k=>s.targets[k].progress)?p.price:0;

function title(s,x){
 if(!only(x,['name','location','owner','fact','units','seller','price'])||!label(x.name)||!count(x.units,1000000)||
    ![x.owner,x.location,x.fact].every(id)||!own(s.world.entities,x.location)||!own(s.goods?.stocks,x.owner)||
    (!s.actors[x.owner]?.living&&!institution(s,x)))fail('a site needs a local title and a real stock owner');
 const f=s.world.facts[x.fact];
 if(f?.kind!=='fact'||f.entityId!==x.location||Object.values(s.architecture??{}).some(p=>p.fact===x.fact))
  fail('use a distinct established land agreement for this location');
 if(own(x,'price')||own(x,'seller')){
  if(!count(x.price,1000000000)||!id(x.seller)||x.owner===x.seller||!own(s.economy?.balances,x.owner)||
     !own(s.economy.balances,x.seller)||!own(s.organisations,x.seller))fail('invalid land sale');
 }
 return {...x,revision:s.revision,rooms:{}};
}

function blueprint(s,site,p,room,x){
 if(!id(room)||own(p.rooms,room)||!only(x,['name','purpose','service','access','units','requires','district','profession','skill','challenge',
    'inputs','tools','structure','properties','production','credential','roles','wage','route','batch','capabilities'])||
    !label(x.name)||!services.includes(x.service)||
    (x.service==='custom'||own(x,'purpose'))&&(typeof x.purpose!=='string'||!x.purpose.trim()||x.purpose.length>240)||
    !count(x.units,1000)||!count(x.challenge,100)||x.challenge<10||
    !id(x.profession)||!id(x.skill)||!s.economy.professions[x.profession]?.skills.includes(x.skill)||
    !id(x.structure)||!unique(x.properties??[])||!unique(x.requires??[])||x.requires?.some(k=>!own(p.rooms,k)))
  fail('invalid room, profession or construction sequence');
 const org=institution(s,p),district=s.civilianSettlements?.[x.district],publicWork=civic.includes(x.service);
 const access=x.access??(publicWork?'public':'private');
 if(!['private','public'].includes(access)||publicWork&&(access!=='public'||!id(x.district)||!district?.development||
   district.location!==p.location||district.founder!==p.owner||!org)||!publicWork&&own(x,'district'))
  fail('public works need a district mandate');
 if(x.service==='market'&&x.units<5||['works','rampart'].includes(x.service)&&x.units<4)fail('insufficient area for civic service');
 if(x.service==='road'){
  const r=x.route;
  if(!only(r,['to','seconds'])||!id(r.to)||r.to===p.location||!own(s.world.entities,r.to)||!count(r.seconds,86400)||
     !Object.values(s.politicalGeography?.provinces??{}).some(v=>v.locations.includes(p.location)&&v.locations.includes(r.to))||
     guardedSite(s,r.to)||
     x.units<5||regionAt(s,p.location)!==regionAt(s,r.to)||annihilatedLocation(s,r.to))fail('invalid local road');
 }else if(own(x,'route'))fail('only a road can connect places');
 if(org?(!unique(x.roles)||!x.roles.length||x.roles.some(k=>!own(org.roles,k))||
    x.wage!==undefined&&x.wage!==0&&!count(x.wage)):own(x,'roles')||own(x,'wage'))fail('invalid construction crew');
 const batch=x.batch??1;
 if(!count(batch,8)||x.units%batch||!data(x.inputs)||!entries(x.inputs).length||entries(x.inputs).length>16||
    !data(x.tools)||!entries(x.tools).length||entries(x.tools).some(([k,n])=>!id(k)||!count(n)||s.goods.items[k]?.kind!=='tool')||
    entries(x.inputs).some(([k,n])=>!id(k)||!count(n)||!s.goods.items[k]?.material||s.goods.items[k].kind!=='material'))
  fail('use measured lots, tools and whole shifts');
 const inputs=Object.fromEntries(entries(x.inputs).map(([k,n])=>[k,n*batch]));
 const properties={};
 for(const prop of new Set([x.structure,...(x.properties??[])])){
  const sources=Object.keys(inputs).filter(k=>own(s.goods.items[k].material.properties,prop)&&s.goods.items[k].material.properties[prop]>0);
  if(!sources.length)fail('function lacks a material source');
  properties[prop]=sources;
 }
 if(x.service==='training'&&!Object.keys(properties).some(k=>/^cultivation-(martial|arcane|soul|dimensional|runic|transmutation|covenant|mysticism|godhood)$/.test(k)||k==='training-apparatus-kg'))
  fail('training needs an actual cultivation material');
 if(x.service==='production'?!only(x.production,['property','divisor'])||!own(properties,x.production.property)||!count(x.production.divisor):own(x,'production'))
  fail('production needs a measured output');
 const key='build-'+site+'-'+room,shifts=x.units/batch;
 if(!id(key)||own(s.targets,key)||own(s.goods.recipes,key)||own(s.goods.items,key))fail('plan identity collision');
 const architecture={site,room,units:x.units,service:x.service,...(x.purpose?{purpose:x.purpose}:{}),requires:x.requires??[],shifts,revision:s.revision,
  ...(publicWork?{district:x.district}:{}),...(x.route?{route:x.route}:{})};
 const facility={access,durability:{property:x.structure,divisor:1,wear:1},architecture,...(x.production?{production:x.production}:{})};
 const creation={profession:x.profession,skills:[x.skill],properties,challenge:x.challenge,facility,knowledge:[p.fact],
  ...(x.capabilities?{capabilities:x.capabilities}:{})};
 const recipe={inputs,tools:x.tools,outputs:{[key]:1},failure:{},creation,...(x.credential?{credential:x.credential}:{})};
 const seconds=batch*(1800+60*x.challenge);
 const target={location:p.location,progress:0,goods:{kind:'craft',recipe:key,uses:shifts,dc:6+Math.ceil(x.challenge/6),seconds,cost:0,
  requiresKnowledge:[p.fact],...(org?{institution:{id:p.owner,wage:x.wage??0}}:{})},
  ...(org?{affiliation:{id:p.owner,roles:x.roles,standing:0}}:{})};
 return {key,recipe,target,item:{name:x.name,kind:x.service==='road'?'infrastructure':'building'}};
}

// Only an authenticated, separate GM registration can interpret the land
// agreement. It supplies no stock, labour, progress, payment or privilege.
export function registerArchitecture(s,x,register,hash){
 if(!only(x,['site','title','officer','rooms'])||!id(x.site)||!data(x.rooms)||!entries(x.rooms).length||
    entries(x.rooms).length>64||own(x,'title')===own(s.architecture,x.site))fail('use a new title or extend the existing site');
 const p=x.title?title(s,x.title):s.architecture[x.site],org=institution(s,p),a=org?x.officer:p.owner;
 if(!open(s,p)||!local(s,p,a)||!s.actors[a].knowledge.includes(p.fact)||(org?!id(a)||!mandate(org,a):own(x,'officer')))
  fail('a present owner or treasury officer must know the land agreement');
 const batch={items:{},recipes:{},targets:{}},projects=[];
 let reserved=Object.values(p.rooms).reduce((n,k)=>n+area(s,k).units,0);
 for(const [room,plan] of entries(x.rooms)){
  const {key,recipe,target,item}=blueprint(s,x.site,p,room,plan);
  if((reserved+=plan.units)>p.units)fail('not enough space');
  p.rooms[room]=key;
  batch.items[key]=item;batch.recipes[key]=recipe;batch.targets[key]=target;
  projects.push({room,targetId:key,name:item.name,shifts:target.goods.uses,seconds:target.goods.seconds,
   materials:recipe.inputs,signature:hash([recipe,item,target])});
 }
 (s.architecture??={})[x.site]=p;
 const world=register(s,batch);
 return {...world,architecture:{site:x.site,...(x.title?{title:{...x.title}}:{}),projects}};
}

function buildings(s){
 const map=new Map();
 for(const [item,v] of entries(s.goods?.items)){
  const c=v.creationRecord;
  if(c?.facility&&s.goods.recipes[c.design]?.creation?.facility?.architecture){
   if(map.has(c.design))fail('duplicate building');
   map.set(c.design,item);
  }
 }
 return map;
}
function support(s,p,x,finished){
 return x.requires.every(k=>{
  const item=finished.get(p.rooms[k]);
  return item&&facilityOwner(s.goods.items[item])===p.owner&&equipmentCondition(s,item)?.remaining>0;
 });
}
export function planConstruction(s,q,t,design){
 const x=design?.creation?.facility?.architecture;
 if(!x)return;
 const p=s.architecture[x.site],org=institution(s,p),id=q.actorId;
 if(t.goods.recipe!==q.targetId||p.rooms[x.room]!==q.targetId||p.location!==t.location||!local(s,p,id)||
    !open(s,p)||t.progress>=x.shifts||(!org&&id!==p.owner)||!support(s,p,x,buildings(s)))return {reason:'construction-unavailable'};
 if(x.district){
  const holder=ownerAt(s,p.location);
  if(s.civilianSettlements[x.district]?.founder!==p.owner||holder&&holder!==p.owner||
    x.route&&(annihilatedLocation(s,x.route.to)||guardedSite(s,x.route.to)))return {reason:'district-authority'};
 }
 const fee=paymentDue(s,p);
 if(fee){
  const b=s.economy.balances;
  if(org&&!mandate(org,id)||b[p.owner]<fee+(t.goods.institution?.wage??0)||!Number.isSafeInteger(b[p.seller]+fee))return {reason:'land-payment'};
 }
 return {site:x.site,name:s.goods.items[q.targetId].name,service:x.service,units:x.units,shifts:x.shifts,
  targetId:q.targetId,...(fee?{fee}:{})};
}

export function earlierWork(s,key){
 let sum=0;
 for(const {result:r} of Object.values(s.history)){
  const step=r.inventory?.architecture;
  if(r.success&&step?.targetId===key)sum+=step.quality;
 }
 return sum;
}

// Successful shifts pay the agreed wage once through applyGoods. Land is
// bought once, from the same source of funds, at the first successful shift.
export function settleConstruction(s,q,plan,success,made){
 const {site,targetId,fee,...details}=plan,p=s.architecture[site],t=s.targets[targetId];
 const receipt={site:p.name,targetId,...details,completed:t.progress,built:!!made?.key};
 if(!success)return receipt;
 if(fee){
  const b=s.economy.balances;
  b[p.owner]-=fee;b[p.seller]+=fee;receipt.fee=fee;
 }
 receipt.quality=made.shiftQuality;
 if(!made.key)return receipt;
 const item=made.key,d=s.goods.recipes[targetId].creation,facility=d.facility;
 const install=(key,location,action)=>{
  if(own(s.targets,key))fail('duplicate building service');
  s.targets[key]={location,progress:0,...action};
 };
 const material=d.properties[facility.durability.property][0],org=institution(s,p);
 const repair={profession:d.profession,skill:d.skills[0],challenge:d.challenge,minimumMastery:10,
  material,quantity:1,restore:Math.max(1,Math.ceil(equipmentCondition(s,item).maximum/10)),
  tool:Object.keys(s.goods.recipes[targetId].tools)[0]};
 install('mend-'+item,p.location,{goods:{kind:'repair',item,repair,cost:0,dc:Math.max(4,t.goods.dc-3),seconds:1800,uses:1000000,
  ...(org?{institution:{id:p.owner,wage:0}}:{})},...(org?{affiliation:{id:p.owner,roles:Object.keys(org.roles),standing:0}}:{})});
 if(org&&details.service==='hall')install('office-'+item,p.location,{organisation:{
  id:p.owner,kind:'establish-office',variable:true,seconds:300,cost:0,uses:1}});
 const route=facility.architecture.route;
 if(route){
  const road=to=>({travel:{to,seconds:route.seconds,cost:0,requires:['walk'],builtRoad:item}});
  install('out-'+item,p.location,road(route.to));
  install('back-'+item,route.to,road(p.location));
 }
 return receipt;
}

// A local passer-by sees completed public buildings, never a private
// construction budget, method or a list of unfinished wings.
export function architectureView(s,a,check){
 if(!s.architecture)return [];
 const v=[],finished=buildings(s);
 for(const p of Object.values(s.architecture)){
  if(p.location!==s.actors[a].location)continue;
  const org=institution(s,p),member=org?.members[a];
  const known=(member||a===p.owner)&&s.actors[a].knowledge.includes(p.fact);
  const rooms=[];
  for(const key of Object.values(p.rooms)){
   const item=finished.get(key),r=s.goods.recipes[key],f=r.creation.facility,x=f.architecture,t=s.targets[key];
   const title=item&&facilityOwner(s.goods.items[item]);
   const controls=known&&(!title||title===p.owner);
   if(!controls&&(!item||f.access!=='public'&&title!==a&&!s.organisations?.[title]?.members[a]))continue;
   const blocked=!item&&!support(s,p,x,finished);
   const integrity=item&&equipmentCondition(s,item);
   const status=item?(!integrity.remaining?'ruined':integrity.remaining<integrity.maximum?'damaged':'complete'):
    blocked?'blocked':t.progress?'building':'planned';
   const canWork=controls&&(!org||t.affiliation.roles.includes(member.role));
   const summary={name:s.goods.items[key].name,units:x.units,service:x.service,...(x.purpose?{purpose:x.purpose}:{}),access:f.access,status,
    completed:t.progress,shifts:x.shifts};
   if(item){
    const c=s.goods.items[item].creationRecord;
    rooms.push({...summary,item,integrity,quality:c.quality,...(controls&&integrity.remaining<integrity.maximum?{repair:'mend-'+item}:{}),
     ...(controls&&org&&x.service==='hall'&&!own(org.offices,item)?{office:'office-'+item}:{})});
   }else rooms.push({...summary,seconds:t.goods.seconds,requires:x.requires.map(k=>s.goods.items[p.rooms[k]].name),
    materials:entries(r.inputs).map(([k,quantity])=>({name:s.goods.items[k].name,quantity})),
    ...(canWork?{targetId:key,intent:'craft',wage:t.goods.institution?.wage??0,
      ...(check?{available:check(key)}:{})}:{available:false})});
  }
  if(rooms.length){
   const planned=rooms.reduce((n,x)=>n+x.units,0),built=rooms.reduce((n,x)=>n+(x.item?x.units:0),0);
   v.push({name:p.name,location:p.location,units:known?p.units:planned,planned,built,rooms,
    ...(known&&paymentDue(s,p)?{fee:p.price}:{})});
  }
 }
 return v;
}

// A plan is immutable. Check commissioned scope, work and final output
// against the original receipts, including on a reloaded campaign.
export function validateArchitecture(s,hash){
 if(s.architecture===undefined)return;
 if(!data(s.architecture)||!Object.keys(s.architecture).length)fail('invalid sites');
 const designs=new Map(),titles=new Map(),totals=new Map(),fees=new Map();
 for(const {result:r} of Object.values(s.history)){
  const grant=r.world?.architecture;
  if(grant){
   if(grant.title)titles.set(grant.site,{...grant.title,revision:r.revision});
   for(const project of grant.projects)designs.set(project.targetId,project.signature);
  }
  const work=r.inventory?.architecture;
  if(!work||!r.success)continue;
  const k=work.targetId,x=area(s,k),row=totals.get(k)??{steps:0,score:0};
  if(!count(work.quality,100)||++row.steps>x.shifts||work.built!==(row.steps===x.shifts)||
     work.completed!==row.steps||work.shifts!==x.shifts||work.service!==x.service||work.units!==x.units)fail('invalid shift');
  row.score+=work.quality;
  if(work.fee)fees.set(x.site,(fees.get(x.site)??0)+work.fee);
  if(work.built)row.item=r.inventory.creation.item;
  totals.set(k,row);
 }
 const finished=buildings(s);
 for(const [site,p] of entries(s.architecture)){
  const {rooms,...rights}=p;
  if(!titles.has(site)||s.world.facts[p.fact]?.entityId!==p.location||hash(titles.get(site))!==hash(rights)||!data(rooms)||!Object.keys(rooms).length)fail('missing land title');
  titles.delete(site);
  let reserved=0;
  for(const [room,k] of entries(rooms)){
   const t=s.targets[k],r=s.goods.recipes[k],x=r?.creation?.facility?.architecture;
   const row=totals.get(k),item=finished.get(k);
   if(!x||x.site!==site||x.room!==room||t?.goods?.recipe!==k||t.progress!==(row?.steps??0)||
      t.goods.uses+t.progress!==x.shifts||hash([r,s.goods.items[k],{...t,progress:0,goods:{...t.goods,uses:x.shifts}}])!==designs.get(k)||
      item!==row?.item||item&&s.goods.items[item].creationRecord.quality!==Math.floor(row.score/row.steps))
    fail('construction record mismatch');
   designs.delete(k);
   if((reserved+=x.units)>p.units)fail('overbuilt site');
   if(item&&x.route){
    for(const [way,location,to] of [['out',p.location,x.route.to],['back',x.route.to,p.location]]){
     const road=s.targets[way+'-'+item];
     if(road?.location!==location||road.travel?.builtRoad!==item||road.travel.to!==to||road.travel.seconds!==x.route.seconds)
      fail('invalid road');
    }
   }
  }
  if((fees.get(site)??0)!==((p.price??0)-paymentDue(s,p)))fail('invalid land payment');
 }
 if(designs.size||titles.size)fail('missing commissioned project');
}
