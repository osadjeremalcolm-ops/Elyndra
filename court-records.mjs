// A register publishes a civil directory. The character's own receipt is
// the dated extract, never authority to join a faction or use a route.
import {jurisdictionAt,publicBorderRoad} from './political-geography.mjs';
import {annihilatedLocation,regionAt,terrainCondition} from './world-scope.mjs';
import {localDesk,present} from './family-support.mjs';
import {targetValues} from './validation-targets.mjs';

const day=86400,term=14*day,renewal=30*day,seconds=300;
const own=(o,k)=>!!o&&Object.hasOwn(o,k);
const key=k=>typeof k==='string'&&/^[a-zA-Z0-9_-]{1,80}$/.test(k)&&!['constructor','__proto__','prototype'].includes(k);
const map=x=>x&&typeof x==='object'&&!Array.isArray(x);
const exact=(x,ks)=>map(x)&&Object.keys(x).length===ks.length&&ks.every(k=>own(x,k));
function seat(s,k){
 const seats=s.courtGovernment?.seats;
 return own(seats,k)?seats[k]:undefined;
}
function usable(s,k,location){
 const p=s.politicalGeography?.provinces?.[k];
 return p?.locations.includes(location)&&[location,p.seat].every(loc=>
  !annihilatedLocation(s,loc)&&terrainCondition(s,regionAt(s,loc))>0&&!jurisdictionAt(s,loc)?.occupied);
}
export function recordsGround(s,province,location){
 const court=seat(s,province);
 if(!court||court.records&&s.time-court.records.opened<Math.max(renewal,court.records.back+term)||s.time>Number.MAX_SAFE_INTEGER-term-seconds||
    !usable(s,province,location))return;
 return {title:'Open a public register of civil offices for 14 days',urgent:false};
}
export function prepareRecords(s,id,province,location,back=0){
 if(!recordsGround(s,province,location)||!Number.isSafeInteger(back)||back<0||
    (location===s.politicalGeography.provinces[province].seat)!==(back===0)||
    s.time>Number.MAX_SAFE_INTEGER-term-seconds-back)return;
 const p=s.politicalGeography.provinces[province],o=s.organisations[p.administration??p.sovereign];
 const m=o.members[id];
 if(!m||!o.roles[m.role]?.permissions.includes('appoint')||s.actors[id]?.location!==p.seat||
    !present(s,id)||!localDesk(s,id))return;
 return {province,location,back,officer:id,summary:'Open the '+p.name+' civil register for 14 days'};
}
export function applyRecords(n,id,province,location,quote){
 const plan=prepareRecords(n,id,province,location,quote?.back);
 if(!plan||!quote||Object.keys(plan).some(k=>quote[k]!==plan[k]))throw Error('stale register order');
 const c=seat(n,province);
 c.records={opened:n.time,location,back:plan.back,readers:c.records?.readers??{}};
 return {kind:'open-register',name:plan.summary,expires:n.time+term};
}
function extract(s,province,id){
 const readers=seat(s,province)?.records?.readers;
 if(!own(readers,id)||!own(s.history,readers[id]))return;
 const result=s.history[readers[id]].result,r=result?.finance;
 if(result?.status==='committed'&&result.success&&r?.kind==='consult-register'&&r.province===province&&r.reader===id)return r;
}
function openBook(s,id,province){
 const book=seat(s,province)?.records,loc=s.actors[id]?.location;
 if(!book||s.time<book.opened||
    loc!==book.location&&loc!==s.politicalGeography.provinces[province].seat||
    !usable(s,province,loc)||!present(s,id)||!localDesk(s,id))return;
 const arrives=book.opened+(loc===book.location?book.back:0);
 if(s.time>=arrives&&s.time-arrives<term)return {opened:book.opened,arrives,expires:arrives+term,readers:book.readers};
}
// Limit neighbouring jurisdictions to direct, ordinary, public outbound
// roads at this counter. No remote destinations or personal names.
function directory(s,id){
 const location=s.actors[id].location,j=jurisdictionAt(s,location);
 const name=k=>s.world.entities[k].name;
 const offices=Object.values(s.organisations[j.administration].roles).filter(r=>r.permissions.includes('appoint'));
 const neighbours=new Map();
 for(const t of targetValues(s)){
  if(t.location!==location||!publicBorderRoad(s,t)||t.affiliation||t.travel.journey)continue;
  const other=jurisdictionAt(s,t.travel.to);
  if(!other||other.province===j.province||other.seat!==t.travel.to||other.occupied||
     annihilatedLocation(s,other.seat)||terrainCondition(s,regionAt(s,other.seat))<=0)continue;
  neighbours.set(other.province,{place:other.name,government:name(other.administration)});
 }
 return {place:j.name,seat:name(j.seat),government:name(j.administration),sovereign:name(j.sovereign),
  ...(offices.length===1?{office:offices[0].title}:{}),neighbours:[...neighbours.values()]};
}
export function validConsult(q){
 const x=q.inputs;
 return q.intent==='enterprise'&&exact(x,['kind','province'])&&x.kind==='consult-register'&&key(x.province);
}
function available(s,id,province,duration){
 const book=openBook(s,id,province);
 if(book&&book.expires-s.time>duration&&extract(s,province,id)?.opened!==book.opened)return book;
}
export function prepareConsult(s,q){
 const fail={reason:'register-unavailable'};
 if(!validConsult(q)||!q.targetId||q.targetId!==localDesk(s,q.actorId))return fail;
 const {province,kind}=q.inputs,book=available(s,q.actorId,province,seconds);
 if(!book)return fail;
 return {kind,province,opened:book.opened,arrives:book.arrives,summary:'Consult the public register of civil offices',
  coinDelta:0,action:{seconds,cost:0,dc:0}};
}
export function applyConsult(n,q,p){
 const {province,kind}=q.inputs,reader=q.actorId,book=available(n,reader,province,0);
 if(!book||!validConsult(q)||!q.requestId||!q.targetId||q.targetId!==localDesk(n,reader)||
    p.kind!==kind||p.province!==province||p.opened!==book.opened||p.arrives!==book.arrives||n.time-book.arrives<seconds)
  throw Error('stale public consultation');
 book.readers[reader]=q.requestId;
 return {kind,province,name:p.summary,coinDelta:0,opened:p.opened,arrives:p.arrives,readAt:n.time,reader,guide:directory(n,reader)};
}
export function consultChoices(s,id,province,auto=false){
 if(!available(s,id,province,seconds))return [];
 const a=s.actors[id],traits=a.agency?.personality;
 if(auto){
  const p=s.politicalGeography.provinces[province],office=s.organisations[p.administration??p.sovereign];
  // Officials already work with the directory. Other readers may seek
  // it out, but the calendar will never send them back each renewal.
  if(a.controller!=='world'||!traits||traits.diligence+traits.sociability<130||traits.caution+10<traits.ambition||
     own(office.members,id)||extract(s,province,id))return [];
 }
 return [{kind:'consult-register',province}];
}
export function recordsView(s,id,province){
 const court=seat(s,province);
 if(!court?.records||!s.politicalGeography.provinces[province].locations.includes(s.actors[id]?.location))return;
 const book=openBook(s,id,province),copy=extract(s,province,id);
 if(!book&&!copy)return;
 return {open:!!book,...(book?{expires:book.expires}:{}),
  ...(copy?{readAt:copy.readAt,guide:structuredClone(copy.guide)}:{})};
}
function validGuide(x){
 const text=v=>typeof v==='string'&&v.trim().length>0;
 return exact(x,['place','seat','government','sovereign','neighbours',...(own(x,'office')?['office']:[])])&&
  Object.keys(x).every(k=>k==='neighbours'||text(x[k]))&&Array.isArray(x.neighbours)&&
  x.neighbours.every(y=>exact(y,['place','government'])&&text(y.place)&&text(y.government));
}
export function validateRecords(s,province){
 const court=seat(s,province);
 if(!own(court,'records'))return;
 const r=court.records;
 const p=s.politicalGeography.provinces[province];
 if(!exact(r,['location','back','opened','readers'])||!p.locations.includes(r.location)||
    !Number.isSafeInteger(r.back)||r.back<0||(r.location===p.seat)!==(r.back===0)||
    !Number.isSafeInteger(r.opened)||r.opened<0||r.opened>Math.min(s.time,Number.MAX_SAFE_INTEGER-term-r.back)||!map(r.readers))
  throw Error('invalid court register');
 for(const [id,request] of Object.entries(r.readers)){
  const copy=extract(s,province,id);
  if(!own(s.actors,id)||typeof request!=='string'||!copy||!Number.isSafeInteger(copy.opened)||
     copy.opened<0||copy.opened>r.opened||!Number.isSafeInteger(copy.readAt)||!Number.isSafeInteger(copy.arrives)||
     copy.arrives<copy.opened||copy.readAt<copy.arrives+seconds||copy.readAt>=copy.arrives+term||
     copy.readAt>s.time||!validGuide(copy.guide))
   throw Error('invalid register reader');
 }
}
