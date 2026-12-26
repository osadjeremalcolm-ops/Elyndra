import {availableResidents} from './population-cohorts.mjs';
import {knownRivalry} from './politics.mjs';
// The district keeps the warrants. Population, personnel, money, provisions,
// native capabilities and command remain on their original ledgers.
import {own,key,only,adult,usable} from './court-government.mjs';
import {present,localDesk} from './family-support.mjs';
import {jurisdictionAt} from './political-geography.mjs';
import {ownerAt,militaryParticipant} from './military-territory.mjs';
import {activeSurrender} from './military-settlement.mjs';
import {dailyCivilian} from './civilian-economy.mjs';
import {dailyNeed} from './military-logistics.mjs';
import {territorialConditions} from './territorial-conditions.mjs';
import {diplomaticNativePressure} from './military-strategy.mjs';
import {validateService} from './defence-service.mjs';

export const day=86400;
export const warrantLife=7*86400;
export const current=(s,r)=>!!r&&s.time<r.until;
const integer=(n,a,b)=>Number.isSafeInteger(n)&&n>=a&&n<=b;
const map=x=>x&&typeof x==='object'&&!Array.isArray(x);
export function registerDefence(s,x){
 if(s.territorialDefence||!only(x,['version'])||x.version!==1||!s.politicalGeography||
    !s.economy?.circulation?.enterprises?.political||s.economy.currencyUnit!=='copper')
  throw Error('invalid territorial defence registration');
 const keys=Object.keys(s.civilianSettlements??{});
 s.territorialDefence={version:1,districts:Object.fromEntries(keys.map(k=>[k,{}]))};
 return {districts:keys.length};
}
export function validateDefence(s){
 if(!own(s,'territorialDefence'))return;
 const x=s.territorialDefence;
 if(!only(x,['version','districts','service'])||x.version!==1||!map(x.districts)||!s.politicalGeography||
   !s.economy?.circulation?.enterprises?.political||s.economy.currencyUnit!=='copper'||
   Object.keys(x.districts).length!==Object.keys(s.civilianSettlements??{}).length)throw Error('invalid territorial defence');
 for(const [k,d] of Object.entries(x.districts)){
  const c=s.civilianSettlements?.[k],u=s.militaryUnits?.[d?.unit];
  if(!key(k)||!c||!only(d,['unit','warrant','watch','drilled','raised','paidUntil'])||
    own(d,'unit')&&(!key(d.unit)||!u||u.sourceSettlement!==k||u.home!==c.location||u.org!==c.founder||u.supplyItem!==c.food)||
    own(d,'unit')!==own(d,'raised')||own(d,'unit')!==own(d,'paidUntil')||
    own(d,'raised')&&(!integer(d.raised,0,s.time)||!integer(d.paidUntil,d.raised,s.time+warrantLife))||
    own(d,'drilled')&&(!u||!integer(d.drilled,0,s.time)))throw Error('invalid home company');
  for(const [field,at,span] of [['warrant','issued',warrantLife],['watch','posted',day]]){
   if(!own(d,field))continue;
   const r=d[field];
   if(!only(r,['by',at,'until'])||!key(r.by)||!own(s.actors,r.by)||!integer(r[at],0,s.time)||
     !Number.isSafeInteger(r.until)||r.until!==r[at]+span||
     field==='watch'&&(!u||r[at]<d.raised||r.until>d.paidUntil))throw Error('invalid defence order');
  }
 }
 validateService(s);
}
export function defencePost(s,id){
 const x=s.territorialDefence;
 if(!x||!present(s,id)||!localDesk(s,id))return;
 const location=s.actors[id].location;
 const k=Object.keys(x.districts).find(k=>s.civilianSettlements[k].location===location);
 if(!k)return;
 const c=s.civilianSettlements[k],d=x.districts[k],org=c.founder,holder=ownerAt(s,location);
 if(holder&&holder!==org||!usable(s,location))return;
 const o=s.organisations[org],permissions=adult(s,id)?o.roles[o.members[id]?.role]?.permissions??[]:[];
 const officer=permissions.includes('command')||permissions.includes('appoint');
 return {c,d,key:k,org,id,officer,treasurer:permissions.includes('treasury'),open:current(s,d.warrant),
  unit:s.militaryUnits?.[d.unit],sovereign:jurisdictionAt(s,location)?.sovereign??org};
}
export function atHome(s,h){
 const u=h.unit;
 return !!u&&u.location===h.c.location&&!u.custody&&!activeSurrender(s,u)&&!(u.assembly?.until>s.time);
}
export function atWar(s,h){
 return Object.values(s.militaryCampaigns??{}).some(w=>w.status==='active'&&w.sides.includes(h.org)&&militaryParticipant(w,h.org));
}
// A call draws only from available residents. Confidence and grievances
// limit turnout. The ceiling includes other companies and unreplaced losses.
export function turnout(h){
 const c=h.c,g=c.governance,trust=g?.confidence[h.org]??50;
 if(c.shortageDays||c.stability<40||c.infrastructure<30||trust<25||g?.grievances>=60)return 0;
 const proportion=Math.min(12,Math.max(3,Math.floor((trust+c.stability-(g?.grievances??0))/15)));
 const eligible=availableResidents(c);
 return Math.min(eligible,Math.max(0,Math.floor((eligible+c.allocated)*proportion/100)-c.allocated));
}
export function provisions(s,h){
 const {c,key:k}=h;
 return Math.max(0,(s.goods.stocks[k]?.[c.food]??0)-dailyCivilian(c,s).need*3);
}
export function condition(s,h){
 const risks=territorialConditions(s,h.c.location,h.id);
 const foes=new Set();
 for(const r of s.politics?.rivalries??[]){
  if([h.org,h.sovereign].includes(r.from))foes.add(r.to);
  if([h.org,h.sovereign].includes(r.to)&&knownRivalry(s,r,r.to))foes.add(r.from);
 }
 const native=Math.max(0,...Array.from(foes,o=>diplomaticNativePressure(s,h.id,h.org,o)));
 const war=atWar(s,h);
 // Unseen guardians can prevent a manoeuvre, but a hidden name, interior
 // or unstable far shore cannot become an actor's intelligence through it.
 const warned=risks.guarded&&Object.values(s.creatureTerritories??{}).some(t=>
  t.location===h.c.location&&s.actors[h.id].knowledge.includes(t.warning));
 return {war,warning:warned||risks.unstable,damaged:risks.damaged,escalated:native>=20,
  concern:war||warned||risks.unstable||foes.size>0,
  days:h.unit&&dailyNeed(h.unit)?Math.floor(h.unit.supplies/dailyNeed(h.unit)):0};
}
