// The existing fiscal district is authoritative. A government without a
// district can receive import duties at its specifically linked port only.
import {ownerAt} from './military-territory.mjs';
import {annihilatedLocation} from './world-scope.mjs';
import {activeControl,activeSurrender} from './combat.mjs';
import {activeJudicialCustody} from './justice.mjs';
import {absentBody} from './personal-manifestations.mjs';
import {localDesk} from './family-support.mjs';
const own=(o,k)=>!!o&&Object.hasOwn(o,k);
const record=x=>!!x&&typeof x==='object'&&!Array.isArray(x);
const only=(o,keys)=>record(o)&&Object.keys(o).every(k=>keys.includes(k));
const enterprises=s=>s.economy?.circulation?.enterprises;
export const politicalEconomy=s=>enterprises(s)?.political;
export function jurisdiction(s,k){
 const p=politicalEconomy(s);
 return own(p?.districts,k)?p.districts[k]:own(p?.ports,k)?p.ports[k]:undefined;
}
export function districtLocation(s,k){
 const x=jurisdiction(s,k);if(!x)return;
 return x.location??s.civilianSettlements?.[k]?.location;
}
export function districtAt(s,location){
 const p=politicalEconomy(s);
 if(!p||typeof location!=='string')return;
 for(const k in p.districts)if(s.civilianSettlements[k].location===location)return k;
 for(const k in p.ports)if(p.ports[k].location===location)return k;
}
export function authority(s,k){
 const location=districtLocation(s,k);
 if(!location)return;
 // A military succession changes control of a district immediately. A
 // displaced charter cannot send the occupier's customs into its old till.
 const controller=ownerAt(s,location);
 if(own(politicalEconomy(s).ports,k))return !controller||controller===k?k:undefined;
 return controller??s.civilianSettlements[k].founder;
}
export function localActor(s,id,k){
 const a=s.actors[id],l=districtLocation(s,k);
 return !!l&&districtAt(s,l)===k&&a?.location===l&&a.living?.health.hp>0&&!a.wildlife&&!a.possession&&
  !s.lifecycles?.[id]?.death&&!s.reincarnations?.[id]&&!absentBody(a)&&!annihilatedLocation(s,l)&&
  !activeControl(s,id)&&!activeSurrender(s,id)&&!activeJudicialCustody(s,id)&&own(s.economy.balances,id)&&
  !!authority(s,k)&&!!localDesk(s,id);
}
export function authorised(s,id,k){
 if(!localActor(s,id,k))return false;
 const o=s.organisations?.[authority(s,k)],m=o?.members?.[id];
 return !!m&&o.roles[m.role]?.permissions.includes('treasury')===true;
}
function port(s,k,location){
 const w=s.world?.entities?.[k];
 return typeof location==='string'&&own(s.economy.balances,k)&&own(s.organisations,k)&&
  !own(s.actors,k)&&!own(s.civilianSettlements,k)&&['kingdom','customs-office'].includes(w?.kind)&&
  w.links.some(x=>x.kind==='entity'&&x.id===location)&&
  Object.keys(enterprises(s).routes).some(id=>s.targets[id].location===location);
}
function districts(s){
 return Object.keys(s.civilianSettlements??{}).filter(k=>s.civilianSettlements[k].fiscal&&own(s.economy.balances,k));
}
export function installPolitics(s,config){
 const e=enterprises(s);
 if(config!==undefined){
  if(e?.mobility?.version!==1||own(e,'political')||!only(config,['version','ports'])||config.version!==1||
     own(config,'ports')&&!record(config.ports))throw Error('invalid political economy');
  e.political={version:1,districts:{},ports:{}};
 }
 const p=e?.political;if(!p)return;
 for(const key of districts(s))if(!own(p.districts,key))p.districts[key]={fiscal:{},trade:{},influence:{}};
 for(const [k,x] of Object.entries(config?.ports??{})){
  if(!only(x,['location'])||!port(s,k,x.location)||districtAt(s,x.location)||ownerAt(s,x.location)&&ownerAt(s,x.location)!==k)
   throw Error('invalid customs jurisdiction');
  p.ports[k]={location:x.location,trade:{}};
 }
}
export function validatePolitics(s){
 const e=enterprises(s);
 if(!own(e,'political'))return;
 const p=e.political;
 if(e.mobility?.version!==1||!only(p,['version','districts','ports'])||p.version!==1||
    !record(p.districts)||!record(p.ports))throw Error('invalid political economy');
 const fiscal=districts(s);
 if(Object.keys(p.districts).length!==fiscal.length)throw Error('fiscal coverage');
 for(const k of fiscal){
  const x=p.districts[k];
  if(!only(x,['fiscal','trade','influence','works'])||!record(x.fiscal)||!record(x.trade)||!record(x.influence))
   throw Error('invalid district economy');
 }
 const places=new Set();
 for(const [k,x] of Object.entries(p.ports)){
  if(!only(x,['location','trade'])||!record(x.trade)||!port(s,k,x.location)||places.has(x.location))
   throw Error('invalid customs jurisdiction');
  places.add(x.location);
 }
}
