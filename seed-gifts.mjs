// An enduring seed belongs to one accepted offer. The cost in DP and DEU
// has already been paid by that patron. Its bearer cannot withdraw those
// resources, spend someone else's charge, or commit the next incarnation.
import {isDeepStrictEqual} from 'node:util';
import {divineSeed,personalPaths} from './people-origins.mjs';
import {nativeAttainments} from './ancestry-evidence.mjs';
import {seedSite} from './seed-proposal.mjs';
import {feralRush} from './ancestral-gifts.mjs';

const capacity=3,duration=120;
const prices={
 'gift-invoke':[6,2,1,-1],
 'gift-channel':[6,3,2,-2],
 'gift-vigil':[600,6,5,1]
};
const channels={
 martial:'Hold the seal in a paid strike',arcane:'Carry the seal in a personal spell',
 soul:'Keep the seal with the original will',runic:'Trace the seal on a personal inscription',
 dimensional:'Fold the seal along the near boundary',transmutation:'Carry the seal through living tissue',
 covenant:'Give the seal only your own part of the harmony',mysticism:'Set the seal in a personal invocation'
};
const own=(x,k)=>!!x&&Object.hasOwn(x,k);
function profile(s,patron){
 const seat=s.divineFirmaments?.[patron]?.domain;
 const lineage=!!s.patronages[patron].family;
 const domain=s.divineDomains?.[seat]?.concept??(lineage?'lineage':'threshold');
 const giver=s.actors[patron].living.name;
 // A deity's own held domain, never a sanctuary's name or another god
 // in the same pantheon. An unfamiliar domain still has a usable grant.
 switch(domain){
  case 'hearth':return {domain,name:'The Last Coal',channel:'kinetic'};
  case 'stars':return {domain,name:'The Unsetting Light',channel:'spiritual'};
  case 'tides':return {domain,name:'Turning of the Tide',channel:'magical'};
  case 'provision':return {domain,name:'The Full Granary',channel:'environment'};
  default:return {domain,name:giver+(lineage?' · Ancestral Mantle':' · Seal of '+domain),channel:lineage?'kinetic':'spiritual'};
 }
}
function bond(s,id){
 if(!s.divineSeeds||s.reincarnations?.[id]||s.otherworld?.[id]?.released)return;
 const x=divineSeed(s,id);
 if(x&&!s.reincarnations?.[x.patron])return x;
}
function price(kind,absent){
 const [seconds,effort,mana]=prices[kind];
 return {seconds,stamina:absent?0:effort,cost:mana+(absent?effort:0)};
}
const active=(g,time)=>g?.until>time;
function accessible(s,id,{patron,site}){
 const place=s.mysticismSites?.[site],a=s.actors[id];
 return seedSite(s,patron,site,true)&&place.location===a.location&&a.knowledge.includes(place.fact);
}
export function seedGifts(s,id){
 const x=bond(s,id),options=[];
 if(!x)return {options};
 const {offer,patron}=x,g=s.seedGifts?.[offer],a=s.actors[id],h=a.living.health;
 const gift=profile(s,patron),charge=g?.charge??capacity,noStamina=h.stamina===undefined;
 const view={...x,...gift,charge,capacity,options};
 if(active(g,s.time))return {...view,until:g.until,...(g.path?{path:g.path}:{})};
 if(a.possession||feralRush(s,id)||a.location?.startsWith('absent-'))return view;
 function add(kind,description,path){
  const quote=price(kind,noStamina),delta=prices[kind][3];
  if(charge+delta<0||charge+delta>capacity||quote.cost>a.mana||quote.stamina>(h.stamina??0)||
     !Number.isSafeInteger(s.time+quote.seconds+duration)||
     quote.stamina&&h.injuries.some(i=>i.blocks?.includes('exertion')))return;
  options.push({kind,subject:offer,description,...quote,...(path?{path}:{}),noStamina});
 }
 add('gift-invoke','Invoke '+gift.name+' against '+gift.channel+' harm');
 if(charge>=2)for(const {path,stage} of nativeAttainments(s,id))
  if(stage>0&&own(channels,path))add('gift-channel',channels[path]+' · '+gift.name,path);
 if(charge<capacity&&accessible(s,id,x))add('gift-vigil','Keep vigil at the giving site to restore one divine spark');
 return view;
}

// Read the contact clock and the original bond every time. A revocation
// breaks the benefit immediately, even during a previously paid window.
export function seedProtection(s,id,channel){
 const x=bond(s,id);
 if(!x)return 0;
 const g=profile(s,x.patron);
 if(channel!==g.channel)return 0;
 if(!active(s.seedGifts?.[x.offer],s.time))return 8;
 const h=s.actors[id].living.health;
 if(g.domain==='hearth'&&h.hp<=Math.floor(h.maxHp/2))return 35;
 if(g.domain==='stars'&&s.actors[id].mana<=20)return 35;
 if(g.domain==='tides'&&h.stamina<=Math.floor(h.maxStamina/3))return 35;
 if(g.domain==='provision')return 35;
 return 25;
}
export function seedChannel(s,id,seconds){
 if(!s.seedGifts)return;
 const x=bond(s,id);
 if(!x)return;
 const g=s.seedGifts[x.offer];
 if(g?.path&&active(g,s.time+seconds)&&nativeAttainments(s,id).some(e=>e.path===g.path&&e.stage>0))return g.path;
}

function invalid(){throw Error('invalid divine seed gift');}
function project(rows,x){
 const {kind,subject,at,charge,path}=x,g=rows[subject];
 if(!own(prices,kind)||active(g,at-prices[kind][0])||charge!==(g?.charge??capacity)+prices[kind][3]||
    charge<0||charge>capacity||(kind==='gift-channel'?!personalPaths.includes(path):path!==undefined))invalid();
 const state={charge};
 if(kind!=='gift-vigil'){
  if(!Number.isSafeInteger(at+duration)||x.until!==at+duration)invalid();
  state.until=x.until;
  if(path)state.path=path;
 }else if(x.until!==undefined)invalid();
 rows[subject]=state;
}
export function settleSeedGift(s,o){
 const {actorId,subject,kind,path,noStamina}=o,x=bond(s,actorId);
 if(!x||x.offer!==subject||!own(prices,kind)||kind==='gift-vigil'&&!accessible(s,actorId,x))invalid();
 if(kind==='gift-channel'&&!nativeAttainments(s,actorId).some(e=>e.path===path&&e.stage>0))invalid();
 const charge=(s.seedGifts?.[subject]?.charge??capacity)+prices[kind][3];
 const out={charge,capacity,patron:x.patron,...profile(s,x.patron),noStamina,
  ...(kind!=='gift-vigil'?{until:s.time+duration}:{})};
 project(s.seedGifts??={},{...out,subject,kind,path,at:s.time});
 return out;
}
export function validateSeedGifts(s,results){
 const rows={};
 for(const r of results){
  const x=r.faith;
  if(!x?.kind?.startsWith('gift-'))continue;
  const {kind,actorId,subject,patron,at,noStamina}=x;
  const offer=s.targets?.[subject]?.patronage;
  if(!own(prices,kind)||!own(s.divineSeeds,subject)||!['revoked','accepted'].includes(s.divineSeeds[subject])||
     offer?.kind!=='offer-seed'||offer.patron!==patron||offer.recipient!==actorId||
     !Number.isSafeInteger(at)||at<r.elapsed||at>s.time||typeof noStamina!=='boolean'||
     x.capacity!==capacity||x.channel!==profile(s,patron).channel||x.domain!==profile(s,patron).domain)invalid();
  const p=price(kind,noStamina);
  if(r.roll!==null||r.elapsed!==p.seconds||(r.staminaDelta??0)!==-p.stamina||r.manaDelta!==-p.cost)invalid();
  if(r.success)project(rows,x);
 }
 if(!isDeepStrictEqual(rows,own(s,'seedGifts')?s.seedGifts:{}))invalid();
}
