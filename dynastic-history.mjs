// Private GM read. Keep a legal family, an office's members and a line
// of accepted successions separate, even when the same people appear in all
// three. Derive dates from the journal and death records, never from age,
// institutional joining dates, assumed generations or a character's title.
import {familyEligible,familyVacancyOrder,titleStanding} from './families.mjs';
import {livingAdult} from './politics.mjs';
import {nativeAttainments} from './ancestry-evidence.mjs';
import {hasCredential} from './professions.mjs';

const own=(o,k)=>!!o&&Object.hasOwn(o,k);
const label=(s,id)=>s.actors[id]?.living?.name??s.world?.entities?.[id]?.name??id;
const death=(s,id)=>s.lifecycles?.[id]?.death;
const stamp=({revision,time})=>({revision,at:time});
function add(map,id,row){
 if(!map.has(id))map.set(id,[]);
 map.get(id).push(row);
}

// Pass this index to each dynasticHistory call within one survey. It is
// never stored on a campaign and must not be reused after an action.
export function dynasticIndex(s){
 const families=new Map(),kin=new Map(),seats=new Map(),transitions=new Map(),declines=new Map(),marriages=new Map();
 for(const [id,f] of Object.entries(s.families??{}))if(f.organisation)add(families,f.organisation,id);
 for(const [id,k] of Object.entries(s.kinship??{}))for(const h of k.houses)add(kin,h,id);
 for(const [province,p] of Object.entries(s.politicalGeography?.provinces??{})){
  const court=s.courtGovernment?.seats[province],administration=p.administration??p.sovereign;
  for(const org of new Set([p.sovereign,administration]))add(seats,org,{province,seat:p.seat,
   sovereign:p.sovereign,administration,...(court?{form:court.form}:{})});
 }
 for(const [id,x] of Object.entries(s.politics?.treaties??{})){
  // A marriage alone never ratifies a treaty. Keep even a rejected offer
  // dated, with the two persons on whom that particular offer rested.
  if(!x.dynasticPartner)continue;
  for(const org of [x.from,x.to])add(marriages,org,{id,from:x.from,to:x.to,kind:x.kind,status:x.status,
   proposedBy:x.proposedBy,dynasticPartner:x.dynasticPartner,household:x.household,revision:x.revision,changed:x.changed});
 }
 const notices=new Map();
 for(const [id,e] of Object.entries(s.geopolitics?.annals??{}))if(e.kind==='succession')notices.set(e.revision,{id,...e});
 for(const {result:r} of Object.values(s.history??{})){
  const p=r?.political;
  if(!p||r.status!=='committed'||r.success!==true)continue;
  if(p.kind==='reject-succession'&&p.predecessor)
   add(declines,p.org,{predecessor:p.predecessor,declined:p.declined,revision:r.revision});
  if(p.kind!=='accept-succession'||!p.successor)continue;
  const notice=notices.get(r.revision),annal=notice?.from===p.org?notice:undefined;
  // Earlier acceptance receipts named a predecessor only in a vacancy.
  // Other old handovers may lack both a date and the previous holder.
  const vacancy=p.vacancy===true||!!p.predecessor&&!p.role&&p.at===undefined;
  const at=p.at??annal?.at;
  add(transitions,p.org,{successor:p.successor,revision:r.revision,source:'politics',
   cause:vacancy?'vacancy':'nomination',...(p.predecessor?{predecessor:p.predecessor}:{}),
   ...(p.role?{role:p.role}:{}),...(at!==undefined?{at}:{}),...(annal?{annal:annal.id}:{})});
 }
 for(const list of transitions.values())list.sort((a,b)=>a.revision-b.revision);
 return {families,kin,seats,transitions,declines,marriages};
}
function relative(s,h,id){
 const k=s.kinship[id],standing=titleStanding(s,h,id),d=death(s,id);
 return {id,name:label(s,id),parents:[...k.parents],legitimacy:k.legitimacy,birthOrder:k.birthOrder,
  ...(standing?{standing}:{}),...(d?{death:stamp(d)}:{})};
}
function house(s,h,index){
 const f=s.families[h],name=s.world?.entities[h]?.name??h;
 return {id:h,name,...(f.succession?{succession:structuredClone(f.succession)}:{}),
  ...(f.cultivationCustom?{cultivationCustom:structuredClone(f.cultivationCustom)}:{}),
  kin:(index.kin.get(h)??[]).map(id=>relative(s,h,id))};
}
const appoint=r=>r.permissions.includes('appoint');
const when=t=>({revision:t.revision,...(t.at===undefined?{}:{at:t.at})});
// A successor can accept an office long after its holder died. Leave
// that gap visible. A co-ruler taking office cannot end an unrelated
// reign and a missing accession never becomes the start of the campaign.
function reigns(s,o,rank,offices,transitions){
 const spans=[],open=new Map();
 function enter(holder,role,accession){
  const term={holder,role,...(accession?{accession:when(accession)}:{})};
  spans.push(term);open.set(holder,term);
  return term;
 }
 function finish(holder,role,outgoing){
  const prior=open.get(holder);
  const term=prior?.role===role?prior:enter(holder,role);
  const d=death(s,holder);
  if(d&&(!outgoing||d.revision<=outgoing.revision))term.end={...stamp(d),reason:'death'};
  else term.end={...when(outgoing),reason:'handover'};
  if(term.accession?.at!==undefined&&term.end.at>=term.accession.at)
   term.seconds=term.end.at-term.accession.at;
  open.delete(holder);
 }
 for(const t of transitions){
  const r=o.roles[t.role];
  if(!r||r.rank!==rank||!appoint(r))continue;
  if(t.predecessor)finish(t.predecessor,t.role,t);
  enter(t.successor,t.role,t);
 }
 for(const {id,role,death:d} of offices){
  const r=o.roles[role];
  if(r.rank!==rank||!appoint(r))continue;
  if(d)finish(id,role);
  else{
   const term=open.get(id);
   if(term?.role===role)term.current=true;
   else enter(id,role).current=true;
  }
 }
 return spans;
}
// Candidates describe the pool of adult members with legal standing for
// this rank. Only the political planner can authorise any particular act.
export function dynasticHistory(s,org,index=dynasticIndex(s)){
 if(!own(s.organisations,org))return;
 const o=s.organisations[org],entity=s.world?.entities?.[org],heads=[],candidates=[],offices=[],vacancies=[];
 const houses=(index.families.get(org)??[]).map(h=>house(s,h,index));
 const roles=Object.values(o.roles).filter(appoint),rank=Math.max(...roles.map(r=>r.rank));
 const senior=roles.filter(r=>r.rank===rank),nomination=s.politics?.nominations?.[org];
 const transitions=structuredClone(index.transitions.get(org)??[]);
 for(const [id,m] of Object.entries(o.members)){
  const role=o.roles[m.role],d=death(s,id),head=role.rank===rank&&appoint(role);
  const row={id,name:label(s,id),role:m.role,rank:role.rank,title:role.title,attainments:nativeAttainments(s,id)};
  if(d)row.death=stamp(d);
  if(head&&!d){
   heads.push(id);
   const last=transitions.findLast(t=>t.successor===id||t.predecessor===id);
   if(last?.successor===id&&last.role===m.role)row.accession=when(last);
  }
  if(role.rank<rank&&!s.reincarnations?.[id]&&!s.otherworld?.[id]?.released&&livingAdult(s,id)&&familyEligible(s,org,id)&&
    senior.some(r=>!r.credential||hasCredential(s.actors[id],r.credential)))candidates.push(id);
  offices.push(row);
 }
 offices.sort((a,b)=>b.rank-a.rank);
 if(!heads.length)for(const row of offices){
  if(!row.death||row.rank!==rank||!appoint(o.roles[row.role]))continue;
  const predecessor=row.id,seat=o.roles[row.role];
  const declined=(index.declines.get(org)??[]).filter(x=>x.predecessor===predecessor&&x.revision>row.death.revision)
   .map(x=>x.declined);
  const available=candidates.filter(a=>!declined.includes(a)&&(!seat.credential||hasCredential(s.actors[a],seat.credential)));
  const seniority=houses.some(h=>h.succession?.vacancy==='seniority');
  const first=seniority&&!nomination?familyVacancyOrder(s,org,available):null;
  vacancies.push({predecessor,role:row.role,since:{...row.death},declined,
   ...(first?{firstByLaw:first}:{}),...(seniority&&!first&&!nomination&&available.length?{disputed:true}:{})});
 }
 return {org,name:entity?.name??org,kind:entity?.kind,heads,candidates,houses,offices,transitions,vacancies,
  reigns:reigns(s,o,rank,offices,transitions),
  ...(nomination?{nomination:structuredClone(nomination)}:{}),seats:structuredClone(index.seats.get(org)??[]),
  marriageTreaties:structuredClone(index.marriages.get(org)??[])};
}
