// The travelling reader and the keeper of a local hearth act separately.
// A visiting table can maintain a branch after its first season. Neither
// signature moves a resident, creates a bloodline or changes a border.
import {isDeepStrictEqual} from 'node:util';
import {fixedSeats,homelandSites,homelandFact,knowsHomeland,openTerritory} from './homeland-registry.mjs';
import {canRepresent,present,willing} from './homeland-belonging.mjs';
const day=86400,season=30*day;
const prices={visit:[420,1],offer:[900,2],cancel:[30,0],host:[1800,4],decline:[60,0],endow:[3600,6]};
const own=(o,k)=>!!o&&Object.hasOwn(o,k);
const fresh=()=>({offers:{},seats:{}});
const invalid=()=>{throw Error('invalid cultural territory')};
const text=t=>t.name+' · '+t.institution+' · '+t.custom;
const active=(t,at)=>!!t&&(t.until??Infinity)>at;
const house=(s,from,site,revision)=>Object.values(s.civilHomes?.houses??{}).some(x=>
 x.from===from&&x.site===site&&x.revision<revision);
const member=(s,id,key)=>s.homelandBelonging?.members[id]?.[key];
function available(s,who,p,site,end){
 return p.site===site&&who!==p.reader&&s.civilHomes?.homes[who]?.site===site&&
  present(s,p.reader,site)&&canRepresent(s,p.reader,p.key)&&member(s,p.reader,p.key).revision===p.admission&&
  willing(s,who,p.reader,s.civilHomes.welcomes?.[p.reader]?.host===who&&
    s.civilHomes.welcomes[p.reader].until>=end);
}
function visiting(s,site,p){
 const {name,peoples,institution,custom}=p.tradition;
 return {name,peoples:[...peoples],institution:s.world.entities[site].name+' visiting circle',
  custom:'The visiting circle keeps this account from '+institution+' — '+custom,
  tension:'Which parts of the account should local apprentices change before they pass it on?'};
}
export function territoryContext(s,id){
 const options=[],out={options},a=s.actors[id],site=a?.location;
 if(!present(s,id,site))return out;
 const h=a.living.health,rows=s.culturalTerritories??fresh(),mine=rows.offers[id];
 function add(verb,subject,description,until=Infinity,path){
  const [seconds,n]=prices[verb],stamina=own(h,'stamina')?n:0,end=s.time+seconds;
  if(!Number.isSafeInteger(end+season)||end>until||stamina&&(h.stamina<n||
     h.injuries?.some(x=>x.blocks?.includes('exertion'))))return;
  options.push({kind:'homeland-'+verb,subject,...(path?{path}:{}),seconds,stamina,cost:0,description:description.slice(0,480)});
 }
 if(active(mine,s.time)){
  out.offered={site:mine.site,homeland:mine.key,until:mine.until};
  add('cancel',mine.key,'Withdraw the visiting circle proposal',mine.until);
 }
 if(!openTerritory(s,site))return out;
 const seats=homelandSites(s,site);
 for(const t of seats){
  const known=knowsHomeland(s,id,site,t.id);
  if(known)(out.familiar??=[]).push({id:t.id,name:t.name});
  else if(!t.dormant&&(t.until??Infinity)>s.time+prices.visit[0])add('visit',t.id,(t.role==='lost-seat'?'Study the surviving account at ':'Hear the local custom at ')+
    t.institution+' · '+t.name,t.until);
  if(known&&t.until>s.time+prices.endow[0]&&s.civilHomes?.homes[id]?.site===site&&house(s,t.from,site,s.revision+1)&&
    rows.seats[site][t.id].host===id)add('endow',t.id,'Give '+t.name+' a regular place at the visiting table',t.until);
 }
 // Extend a tradition from a recorded place of admission. A short-lived
 // circle cannot multiply itself through a succession of visiting hosts.
 const fixed=fixedSeats(s,site);
 if(!fixed.some(t=>t.role!=='lost-seat'))return out;
 if(!active(mine,s.time))for(const [key,m] of Object.entries(s.homelandBelonging?.members[id]??{})){
  if(m.site===site||!canRepresent(s,id,key)||!knowsHomeland(s,id,m.site,key)||
     !fixedSeats(s,m.site).some(t=>t.id===key)||fixed.some(t=>t.id===key)||
     active(rows.seats[site]?.[key],s.time)||rows.seats[site]?.[key]&&rows.seats[site][key].from!==m.site)continue;
  add('offer',key,'Offer a season of '+m.name+' to a keeper of a local hearth');
 }
 if(s.civilHomes?.homes[id]?.site===site)for(const [who,p] of Object.entries(rows.offers)){
  if(who===id||p.site!==site||p.until<=s.time||active(rows.seats[site]?.[p.key],s.time))continue;
  const name=p.tradition.name;
  add('decline',who,'Decline the visiting circle for '+name,p.until,p.key);
  if(available(s,id,p,site,s.time+prices.host[0]))
   add('host',who,'Host '+name+' for thirty days at '+s.world.entities[site].name,p.until,p.key);
 }
 return out;
}
function record(s,rows,x,revision,write){
 const {actorId:id,subject:k,path,location:site,at}=x,v=x.kind.slice(9);
 if(!own(prices,v)||!own(s.actors,id)||!own(s.world.entities,site)||!Number.isSafeInteger(at+season)||
    ['host','decline'].includes(v)!==own(x,'path'))invalid();
 const start=at-prices[v][0];
 if(v==='visit'){
  const t=fixedSeats(s,site).find(t=>t.id===k),entry=rows.seats[site]?.[k];
  if(!t&&!active(entry,at))invalid();
  const fact=homelandFact(site,k),f=s.world.facts[fact];
  // Preserve the first reading even if the site later gains a new keeper.
  const language=x.account??f?.text;
  if(typeof language!=='string'||!language.length||own(x,'account')!==(!f||f.revision===revision)||
     write&&!f&&language!==text(t??entry.tradition))invalid();
  if(!f&&write)s.world.facts[fact]={entityId:site,kind:'fact',discovery:'narrative',text:language,revision};
  const stored=s.world.facts[fact];
  if(!stored||stored.entityId!==site||stored.kind!=='fact'||stored.discovery!=='narrative'||
     stored.text!==language||stored.revision>revision)invalid();
  if(write){
   if(knowsHomeland(s,id,site,k))invalid();
   s.actors[id].knowledge.push(fact);
  }
  if(!knowsHomeland(s,id,site,k))invalid();
  return [fact];
 }
 if(v==='offer'){
  const {from,admission}=x,t=fixedSeats(s,from).find(t=>t.id===k);
  if(!t||from===site||!knowsHomeland(s,id,from,k)||fixedSeats(s,site).some(t=>t.id===k)||
     active(rows.offers[id],start)||active(rows.seats[site]?.[k],start)||
     rows.seats[site]?.[k]&&rows.seats[site][k].from!==from)invalid();
  const {name,institution,custom}=t,{peoples}=x;
  if(!Array.isArray(peoples)||new Set(peoples).size!==peoples.length||peoples.some(r=>!t.peoples.includes(r)))invalid();
  rows.offers[id]={reader:id,from,site,key:k,at,until:at+day,admission,revision,
   tradition:{name,peoples:[...peoples],institution,custom}};
 }else if(v==='cancel'){
  if(rows.offers[id]?.key!==k||rows.offers[id].until<at)invalid();
  delete rows.offers[id];
 }else if(v==='endow'){
  const t=rows.seats[site]?.[k];
  if(!t?.until||t.until<=at||t.host!==id||!house(s,t.from,site,revision)||!knowsHomeland(s,id,site,k))invalid();
  delete t.until;
  t.established={revision,at};
 }else{
  const p=rows.offers[k];
  if(id===k||p?.key!==path||p.site!==site||p.at>start||p.until<at||active(rows.seats[site]?.[path],start))invalid();
  delete rows.offers[k];
  if(v==='host'){
   (rows.seats[site]??={})[path]={from:p.from,reader:k,host:id,at,revision,until:at+season,tradition:visiting(s,site,p)};
   for(const [actor,q] of Object.entries(rows.offers))if(q.site===site&&q.key===path)delete rows.offers[actor];
  }
 }
 return [];
}
export function settleTerritory(s,o){
 const {actorId:id,kind,subject:k}=o,a=s.actors[id],location=a.location;
 const rows=s.culturalTerritories??fresh(),v=kind.slice(9),m=member(s,id,k);
 if(!present(s,id,location)||v!=='cancel'&&!openTerritory(s,location)||
    v==='offer'&&!canRepresent(s,id,k)||v==='host'&&!available(s,id,rows.offers[k],location,s.time)||
    ['endow','decline'].includes(v)&&s.civilHomes?.homes[id]?.site!==location)invalid();
 const x={location,unmetered:!own(a.living.health,'stamina'),...(v==='offer'?{from:m.site,admission:m.revision}:{})};
 if(v==='offer')x.peoples=[...fixedSeats(s,m.site).find(t=>t.id===k).peoples];
 if(v==='visit'&&!own(s.world.facts,homelandFact(location,k)))
  x.account=text(homelandSites(s,location).find(t=>t.id===k));
 const learned=record(s,rows,{...o,...x,at:s.time},s.revision,true);
 if(learned.length)x.learned=learned;
 else s.culturalTerritories=rows;
 return x;
}
export function validateTerritories(s,results){
 const rows=fresh(),members={},homes={};
 let changed=false;
 for(const r of results){
  const x=r.civic,{actorId:id,subject:k,location:site,kind,path}=x;
  if(['hearth-sign','hearth-move'].includes(kind))homes[id]=site;
  if(kind==='hearth-leave')delete homes[id];
  if(kind==='belong-accept')(members[id]??={})[k]={site,admission:r.revision};
  if(['belong-dissent','belong-return'].includes(kind))members[id][k].dissent=kind==='belong-dissent';
  if(kind==='belong-leave')delete members[id][k];
  if(kind.startsWith('workshop-')){
   const branch=rows.seats[site]?.[k],m=members[id]?.[k];
   if(x.season!==(branch?.until??null)||x.represented!==(kind==='workshop-prepare'&&!!m&&!m.dissent))invalid();
  }
  if(!kind.startsWith('homeland-'))continue;
  const v=kind.slice(9),rate=prices[v],p=rows.offers[k],m=v==='host'?members[k]?.[path]:members[id]?.[k];
  if(!rate||r.elapsed!==rate[0]||typeof x.unmetered!=='boolean'||(r.staminaDelta??0)!==-(x.unmetered?0:rate[1])||
     s.targets[x.targetId]?.location!==site||['endow','host','decline'].includes(v)&&homes[id]!==site||
     v==='offer'&&(!m||m.dissent||x.from!==m.site||x.admission!==m.admission)||
     v==='host'&&(!m||m.dissent||p?.admission!==m.admission))invalid();
  const learned=record(s,rows,x,r.revision,false);
  if(!isDeepStrictEqual(x.learned??[],learned)||!isDeepStrictEqual(r.discovery?.learned??[],learned))invalid();
  if(v!=='visit')changed=true;
 }
 if(changed?!isDeepStrictEqual(rows,s.culturalTerritories):own(s,'culturalTerritories'))invalid();
}
