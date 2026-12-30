import {available,validateProtection} from './protection.mjs';
// Negotiation records contain proposals and transmissions. Only the existing
// treaty book can confer political, military and commercial rights.
import {own,key,only,courtAt,officer,usable,delegation,tally,binding} from './court-government.mjs';
import {publicBorderRoad,provinceAt} from './political-geography.mjs';
import {present,localDesk} from './family-support.mjs';
import {targetValues} from './validation-targets.mjs';
import {preparePolitics,applyPolitics,knownRivalry} from './politics.mjs';
import {diplomaticRoute} from './diplomatic-routes.mjs';

export const day=86400;
export const articles={
 trade:{kind:'trade',name:'Commercial accord',terms:'Protect bilateral freight under existing customs and public passage laws.'},
 exchange:{kind:'trade',name:'Academy exchange',terms:'Protected trade and a reciprocal two-copper study allowance for visiting practitioners.'},
 alliance:{kind:'alliance',name:'Defensive alliance',terms:'Allow separate decisions on coalition service and protect bilateral trade.'},
 refuge:{kind:'alliance',name:'Sanctuary alliance',terms:'Defensive cooperation and two copper for visiting civilians in distress under each signatory’s local reserve rules.'},
 protection:{kind:'alliance',name:'Compact of protection',terms:'The requesting court retains its sovereignty and can seek six copper in defence aid from the other signatory during a crisis.'},
 truce:{kind:'truce',name:'Cessation of hostilities',terms:'End mutual rivalries and suspend hostile operations under existing campaign law.'}
};
const map=x=>!!x&&typeof x==='object'&&!Array.isArray(x);
const integer=(n,lo,hi)=>Number.isSafeInteger(n)&&n>=lo&&n<=hi;
export const label=(s,org)=>s.world.entities[org].name;
export const pair=(m,a,b)=>m.from===a&&m.to===b||m.from===b&&m.to===a;
export const rival=(s,a,b)=>s.politics?.rivalries?.some(r=>pair(r,a,b)&&knownRivalry(s,r,a))??false;
export const accords=(s,a,b)=>Object.values(s.politics?.treaties??{}).filter(r=>r.status==='active'&&pair(r,a,b));
export const live=(s,m)=>['draft','sealed'].includes(m.status)&&s.time<m.expires;
export const arrived=(s,m)=>m.status==='sealed'&&m.arrives!==undefined&&s.time>=m.arrives;
export const station=(s,org)=>s.diplomacy?.capitals[org];
export const missions=s=>Object.entries(s.diplomacy?.missions??{});
export function registerDiplomacy(s,x){
 if(!only(x,['version','capitals'])||x.version!==1||!map(x.capitals)||!Object.keys(x.capitals).length)
  throw Error('invalid diplomatic registration');
 const d=s.diplomacy??={version:1,capitals:{},missions:{}};
 for(const [o,k] of Object.entries(x.capitals)){
  if(!key(o)||own(d.capitals,o))throw Error('duplicate diplomatic seat');
  d.capitals[o]=k;
 }
 validateDiplomacy(s);
 return {capitals:Object.keys(x.capitals).length};
}
export function party(s,id){
 if(!s.diplomacy||!present(s,id)||!localDesk(s,id))return;
 const h=courtAt(s,id);
 if(!h?.atSeat||station(s,h.org)!==h.province||!usable(s,h.location))return;
 return {...h,id,sign:officer(s,id,h),body:delegation(s,id,h)};
}
export function authorisedSigner(s,id,org,other){
 const h=party(s,id);
 return !!h?.sign&&h.org===org&&!own(s.organisations[other].members,id);
}
// A visitor can introduce two administrations using their own genuine
// register extract. No route, private fact, vote or title is transmitted.
export function extract(s,id,org){
 const k=station(s,org),book=s.courtGovernment?.seats[k]?.records;
 const r=s.history?.[book?.readers?.[id]]?.result;
 return r?.status==='committed'&&r.success&&r.finance?.kind==='consult-register'&&r.finance.reader===id&&r.finance.province===k?r.finance:undefined;
}
export function neighbours(s,org){
 const set=new Set(),g=s.politicalGeography.provinces;
 const locations=new Set(Object.values(g).filter(p=>p.sovereign===org).flatMap(p=>p.locations));
 for(const t of targetValues(s,'travel')){
  if(!locations.has(t.location)||!publicBorderRoad(s,t)||t.affiliation||t.travel.journey)continue;
  const other=g[provinceAt(s,t.travel.to)]?.sovereign;
  if(other&&other!==org&&own(s.diplomacy.capitals,other))set.add(other);
 }
 return set;
}
export function acquainted(s,h,other,borders){
 return borders.has(other)||!!s.diplomacy.introductions?.[h.org]?.[other]||
  s.actors[h.id].knowledge.some(f=>s.world.facts[f]?.entityId===other)||
  accords(s,h.org,other).length>0||rival(s,h.org,other)||
  missions(s).some(([,m])=>pair(m,h.org,other)&&(m.from===h.org||m.arrives<=s.time));
}
export function channel(s,a,b){
 return diplomaticRoute(s,station(s,a),station(s,b));
}
export function compatible(s,a,b,term,except,requester=a){
 if(term==='protection'&&!available(s,requester,requester===a?b:a))return false;
 const type=articles[term]?.kind;
 if(!type||!own(s.diplomacy.capitals,b)||a===b||!own(s.diplomacy.capitals,a)||
    rival(s,a,b)!==(type==='truce'))return false;
 if(Object.values(s.politics?.treaties??{}).some(t=>pair(t,a,b)&&t.kind===type&&['active','offered'].includes(t.status)))return false;
 return !missions(s).some(([k,m])=>k!==except&&pair(m,a,b)&&(live(s,m)||s.time-m.changed<7*day));
}
// Reserve authored treaty references even if their proposal has not fired.
export function freshMission(s){
 const reserved=new Set(Object.keys(s.politics?.treaties??{}));
 for(const t of targetValues(s)){
  if(t.political?.treaty)reserved.add(t.political.treaty);
  if(t.treatyAccess)reserved.add(t.treatyAccess.treaty);
 }
 const prefix='envoy-'+s.revision;
 let k=prefix;
 for(let i=1;reserved.has(k);i++)k=prefix+'-'+i;
 return k;
}
export function consent(s,h,m){
 const voices=m.status==='draft'?m.proposal:m.response;
 const other=m.from===h.org?m.to:m.from;
 return tally(s,h,{voices:voices.filter(v=>!own(s.organisations[other].members,v.by))});
}
// Run the same authority, treaty compatibility, rivalry, and truce laws
// as authored actions. Transient descriptors consume no authored uses.
export function enact(s,k,m,signer,end=false){
 const article=articles[m.term],org=end?party(s,signer).org:m.to;
 const orders=end?[[signer,{kind:'end-treaty',org}]]:
  [[m.signedBy,{kind:'propose-treaty',org:m.from,other:m.to,type:article.kind,terms:article.terms}],
   [signer,{kind:'ratify-treaty',org}]];
 const view={...s,politics:s.politics?{...s.politics,treaties:{...s.politics.treaties,
   ...(end?{[k]:{...s.politics.treaties[k]}}:{})}}:undefined};
 for(const [id,x] of orders){
  const t={location:s.actors[id].location,political:{...x,treaty:k,cost:0,seconds:300,uses:1}};
  const q={actorId:id,intent:x.kind,targetId:k};
  const p=preparePolitics(view,view.actors[id],t,q);
  if(p.reason)throw Error('stale diplomatic authority');
  view.targets={[k]:t};
  applyPolitics(view,q,p);
 }
 s.politics=view.politics;
}
function validateMission(s,k,m){
 const d=s.diplomacy,actor=id=>key(id)&&own(s.actors,id),bad=()=>{throw Error('invalid diplomatic mission');};
 if(!only(m,['from','to','term','status','round','by','opened','changed','expires','proposal','response',
   'signedBy','sent','arrives','carrier','closedBy','ratifier','ratified','claims','appeal'])||!key(k)||!/^envoy-[1-9][0-9]*(-[1-9][0-9]*)?$/.test(k)||
    !integer(Number(k.split('-')[1]),1,s.revision)||!key(m.from)||!key(m.to)||!own(d.capitals,m.from)||!own(d.capitals,m.to)||
    m.from===m.to||!own(articles,m.term)||!key(m.term)||!actor(m.by)||!integer(m.round,1,3)||
    !integer(m.opened,0,s.time)||!integer(m.changed,m.opened,s.time)||!integer(m.expires,m.opened+1,Number.MAX_SAFE_INTEGER)||
    !['draft','sealed','declined','withdrawn','signed','ended'].includes(m.status))bad();
 const sent=own(m,'sent'),signed=['signed','ended'].includes(m.status);
 if(m.expires!==(m.arrives??m.sent??m.opened)+14*day||m.status!=='ended'&&m.changed>=m.expires||
    sent&&m.sent>=m.opened+14*day||own(m,'carrier')&&own(m,'arrives')&&(m.arrives>=m.sent+14*day||m.arrives>m.changed)||
    sent!==own(m,'signedBy')||sent&&(!actor(m.signedBy)||!integer(m.sent,m.opened+3900,m.changed))||
    !sent&&!['draft','withdrawn'].includes(m.status)||sent&&m.status==='draft'||
    own(m,'carrier')&&(!sent||!actor(m.carrier)||m.carrier===m.signedBy||m.carrier===m.by)||
    own(m,'arrives')&&(!sent||!integer(m.arrives,m.sent+1,m.expires-1))||
    (signed||m.status==='declined')&&!(m.arrives+3900<=m.changed)||
    own(m,'closedBy')!==['declined','ended','withdrawn'].includes(m.status)||own(m,'closedBy')&&!actor(m.closedBy)||
    signed!==own(m,'ratifier')||signed!==own(m,'ratified')||
    signed&&(!integer(m.ratified,m.arrives+3900,Math.min(m.changed,m.expires-1))||
     m.status==='signed'&&m.ratified!==m.changed||[m.by,m.carrier].includes(m.ratifier)))bad();
 const treaty=s.politics?.treaties?.[k];
 if(signed&&(!treaty||!actor(m.ratifier)||m.ratifier===m.signedBy||treaty.proposedBy!==m.signedBy||
   treaty.from!==m.from||treaty.to!==m.to||treaty.kind!==articles[m.term].kind||treaty.terms!==articles[m.term].terms||
   (m.status==='ended'?treaty.status!=='ended':treaty.status!=='active'))||!signed&&treaty)bad();
 const orgs=new Set(),people=new Set([m.by,m.carrier,m.signedBy,m.ratifier]);
 for(const [side,voices] of [[m.from,m.proposal],[m.to,m.response]]){
  const seat=s.courtGovernment.seats[d.capitals[side]];
  if(!Array.isArray(voices)||side===m.to&&voices.length&&!arrivedForVotes(m,s.time))bad();
  // Two affirmative institutions are the minimum possible majority.
  // Past delegates may have moved or lost office since sealing.
  if(binding(seat)&&(side===m.from?sent:signed)&&voices.filter(v=>v?.support===true).length<2)bad();
  for(const v of voices){
   if(!only(v,['by','org','at','support'])||!actor(v.by)||typeof v.support!=='boolean'||
     ![side,...(seat.delegations??[])].includes(v.org)||orgs.has(v.org)||people.has(v.by)||
     !integer(v.at,side===m.from?m.opened:m.arrives,side===m.from&&sent?m.sent:m.ratified??m.changed))bad();
   orgs.add(v.org);people.add(v.by);
  }
 }
 if(own(m,'claims')){
  if(!signed||!['exchange','refuge'].includes(m.term)||!map(m.claims))bad();
  for(const [id,at] of Object.entries(m.claims))if(!actor(id)||!integer(at,m.ratified,m.status==='ended'?m.changed:s.time))bad();
 }
}
const arrivedForVotes=(m,t)=>m.arrives!==undefined&&m.arrives<=t;
export function validateDiplomacy(s){
 if(!own(s,'diplomacy'))return;
 const d=s.diplomacy;
 if(!only(d,['version','capitals','missions','introductions'])||d.version!==1||!map(d.missions)||!map(d.capitals)||
    !Object.keys(d.capitals).length||own(d,'introductions')&&!map(d.introductions))throw Error('invalid diplomatic register');
 for(const [org,k] of Object.entries(d.capitals)){
  const p=s.politicalGeography?.provinces?.[k];
  if(!key(org)||!key(k)||p?.sovereign!==org||p.administration&&p.administration!==org||
    !own(s.courtGovernment?.seats,k))throw Error('invalid sovereign seat');
 }
 for(const [a,contacts] of Object.entries(d.introductions??{})){
  if(!own(d.capitals,a)||!map(contacts))throw Error('invalid diplomatic contact');
  for(const [b,rev] of Object.entries(contacts))if(!own(d.capitals,b)||a===b||!integer(rev,1,s.revision))throw Error('invalid introduction');
 }
 const pending=new Set();
 for(const [k,m] of Object.entries(d.missions)){
  validateMission(s,k,m);
  validateProtection(s,m);
  if(live(s,m)){
   const pair=JSON.stringify([m.from,m.to].sort());
   if(pending.has(pair))throw Error('duplicate diplomatic mission');
   pending.add(pair);
  }
 }
}
