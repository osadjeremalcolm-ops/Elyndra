// The register is an index of public facts. Reading uses ordinary character
// knowledge. A court's vote, a sealed letter or an unfulfilled order is never
// a historical event and cannot be learned through this index.
import {isDeepStrictEqual} from 'node:util';
import {own,key,only,courtAt,officer,delegation} from './court-government.mjs';
import {localDesk,present} from './family-support.mjs';
import {localCalendarDate} from './immersion.mjs';
import {settlementProfile} from './settlement-development.mjs';
import {diplomaticRoutes} from './diplomatic-routes.mjs';
import {opposingSides} from './military-territory.mjs';
import {provinceAt} from './political-geography.mjs';
import {receiptAtRevision} from './validation-targets.mjs';

const day=86400,read='read-annals';
const labels={war:'Declaration of war',occupation:'Change of control',recapture:'Recaptured district',return:'Restored control',
 concession:'Concession',withdrawal:'Withdrawal',truce:'Truce',accord:'Treaty',termination:'Treaty ended',
 succession:'Succession',transfer:'Transfer of authority',protection:'Protection compact',release:'Compact ended',
 aid:'Public relief',growth:'District growth',decline:'District decline'};
const enabled=s=>s.geopolitics?.version===1;
const name=(s,k)=>own(s.world?.entities,k)?s.world.entities[k].name:undefined;
const capital=(s,k)=>s.politicalGeography?.provinces[s.diplomacy?.capitals[k]]?.seat;
const calendar=(s,loc,at)=>{
 const c=localCalendarDate(s,loc,at);
 return c?c.day+' '+c.month+', '+c.era+' '+c.year:'Day '+(1+Math.floor(at/day));
};
const recognisedPair=(s,a,b)=>!!name(s,a)&&!!name(s,b)&&a!==b&&own(s.organisations,a)&&own(s.organisations,b);

// Copies travel only over public routes available at the time of
// dispatch. A transfer reaches both sovereign seats and the local court.
function dispatch(s,location,from,to,province){
 const p=provinceAt(s,location),prov=s.politicalGeography?.provinces[p];
 if(!prov||prov.seat!==location)return;
 const paths=diplomaticRoutes(s,p),copies={};
 for(const dest of [s.diplomacy?.capitals[from],s.diplomacy?.capitals[to],province]){
  const delay=paths.get(dest)?.seconds;
  if(delay>0)copies[s.politicalGeography.provinces[dest].seat]=s.time+delay;
 }
 if(Object.keys(copies).length)return {copies};
}
// A full profile checks real road connections. Avoid rebuilding the
// trading network for every small daily fluctuation in each district.
const band=n=>n>=2000?3:n>=100?2:n>=50?1:0;
const crossed=(a,b,levels)=>levels.some(limit=>(a<limit)!==(b<limit));
function districtChanges(s,n,issue){
 // A long jump can support one net observation at the close, never
 // invented dates for intermediate seasons or every missed harvest.
 if(!s.settlementDevelopment||!n.settlementDevelopment)return;
 for(const [k,c] of Object.entries(n.civilianSettlements??{})){
  const old=s.civilianSettlements?.[k],a=old?.development,b=c.development;
  if(!a||!b||old.location!==c.location)continue;
  // A muster or demobilisation alone must not publicise the size of a
  // garrison through apparent growth or decline in the civilian census.
  if(old.allocated!==c.allocated&&old.resident+old.allocated===c.resident+c.allocated&&
     old.displaced===c.displaced&&a.born===b.born&&a.uprooted===b.uprooted)continue;
  const beforeBand=band(old.resident),afterBand=band(c.resident);
  if(beforeBand===afterBand&&!!old.resident===!!c.resident&&!!a.hunger===!!b.hunger&&
     !crossed(old.infrastructure,c.infrastructure,[50,80])&&!crossed(old.stability,c.stability,[40,60])&&
     !crossed(a.prosperity,b.prosperity,[30,65,85])&&isDeepStrictEqual(a.improvements,b.improvements))continue;
  const before=settlementProfile(s,c.location),after=settlementProfile(n,c.location);
  if(!before||!after)continue;
  const scale=['vacant','refuge','distressed','hamlet','village','local district','market town','city'];
  const shift=scale.indexOf(after.service)-scale.indexOf(before.service);
  const boundary=[0,50,100,2000][Math.max(beforeBand,afterBand)];
  if(shift&&(!['vacant','refuge'].includes(before.service)||c.resident)){
   issue(shift>0?'growth':'decline',c.location,c.name+' changed from '+before.service+' to '+after.service+' in the district register.');
  }else if(beforeBand!==afterBand){
   const up=afterBand>beforeBand;
   issue(up?'growth':'decline',c.location,c.name+(up?' reached at least ':' fell below ')+boundary+' residents.');
  }
 }
}
export function recordAnnals(s,n,q,r){
 if(!enabled(s)||!enabled(n)||!n.world?.facts||r?.status!=='committed'||r.revision!==n.revision||
    s.revision>=n.revision||q.intent==='gm-register')return;
 const book=n.geopolitics.annals,revision=n.revision,at=n.time;
 let slot=0;
 function issue(kind,location,text,from,to,existing,province){
  if(!key(location)||!name(n,location)||from&&!name(n,from)||to&&!recognisedPair(n,from,to))return;
  let fact=existing;
  if(!fact){
   do{fact='fact-annal-'+revision+'-'+(++slot);}while(own(n.world.facts,fact));
   n.world.facts[fact]={kind:'fact',discovery:'resolved',revision,entityId:location,
    text:calendar(n,location,at)+' · '+text};
  }
  const second=to&&!['occupation','recapture','return'].includes(kind)?dispatch(n,location,from,to,province):undefined;
  book[fact]={kind,revision,at,location,...(from?{from}:{}),...(to?{to}:{}),...second};
 }
 const f=r.finance,p=r.political,m=r.military,loc=n.actors[q.actorId]?.location;
 if(r.success&&!s.targets?.[q.targetId]?.secret){
  const w=n.conquest?.wars[f?.war],c=n.militaryCampaigns?.[f?.war];
  if(f?.kind==='declare-war'&&w?.declared===at&&c?.status==='active'&&!s.militaryCampaigns?.[f.war]){
   issue('war',loc,name(n,w.from)+' declared war on '+name(n,w.to)+'.',w.from,w.to);
  }else if(m?.kind==='declare'&&!m.joined&&s.militaryCampaigns?.[m.campaign]?.status==='planned'&&
           n.militaryCampaigns[m.campaign].status==='active'){
   const campaign=n.militaryCampaigns[m.campaign],from=s.targets[q.targetId]?.warfare?.org;
   const to=campaign.sides.find(k=>opposingSides(campaign,from,k));
   if(from&&to)issue('war',loc,name(n,from)+' declared war on '+name(n,to)+'.',from,to);
  }
  if(m?.kind==='capture'||f?.kind==='restore-control'){
   for(const [k,front] of Object.entries(n.militaryFronts??{})){
    const change=front.occupations?.at(-1);
    if(change?.revision!==revision||change.from!==s.militaryFronts?.[k]?.owner||change.to!==front.owner)continue;
    const back=f?.kind==='restore-control'||front.occupations[0].from===front.owner;
    const archive=m?.historicalFact??(back&&Object.keys(n.world.facts).find(key=>
     key.startsWith('fact-occupation-')&&n.world.facts[key].revision===revision&&!own(s.world.facts,key)));
    issue(f?.kind==='restore-control'?'return':back?'recapture':'occupation',front.location,name(n,change.to)+(back?' regained':' took')+
     ' control of '+name(n,front.location)+' from '+name(n,change.from)+'.',change.from,change.to,archive);
   }
  }
  if(w&&c?.status==='ended'&&s.militaryCampaigns?.[f.war]?.status==='active'&&w.closed===at){
   if(w.outcome==='conceded')issue('concession',loc,name(n,w.from)+' and '+name(n,w.to)+' ended the war by concession.',w.from,w.to);
   if(w.outcome==='withdrawn')issue('withdrawal',loc,name(n,w.from)+' withdrew the offensive against '+name(n,w.to)+'.',w.from,w.to);
  }
  const change=f?.transfer??f?.statusChange;
  if(change){
   const {province,from,to}=change,site=n.politicalGeography?.provinces[province];
   const where=loc??site?.seat;
   const kind=f.transfer?'transfer':change.kind;
   if(site&&kind==='transfer'&&s.politicalGeography.provinces[province]?.sovereign===from&&site.sovereign===to)
    issue(kind,where,'Authority over '+site.name+' passed from '+name(n,from)+' to '+name(n,to)+'.',from,to,undefined,province);
   else if(site&&['protection','release'].includes(kind))issue(kind,where,name(n,from)+' and '+name(n,to)+
    (kind==='protection'?' concluded':' ended')+' a protection compact.',from,to);
  }else if(f?.kind==='honour-protection'&&f.aid?.amount>0){
   const {from,to}=f.aid;
   issue('aid',loc,name(n,from)+' gave defence aid to '+name(n,to)+' under a protection compact.',from,to);
  }else if(['accept-accord','end-accord'].includes(f?.kind)||['ratify-treaty','end-treaty'].includes(p?.kind)){
   const k=f?.mission??p?.treaty,t=n.politics?.treaties[k];
   if(t?.changed===revision&&s.politics?.treaties[k]?.status!==t.status&&['active','ended'].includes(t.status)){
    const kind=t.status==='ended'?'termination':t.kind==='truce'?'truce':'accord';
    const title=t.kind==='truce'?'truce':t.kind==='trade'?'trade agreement':t.kind==='alliance'?'alliance':'treaty';
    issue(kind,loc,name(n,t.from)+' and '+name(n,t.to)+(t.status==='ended'?' ended their ':title==='alliance'?' ratified an ':' ratified a ')+title+'.',t.from,t.to);
   }
  }
  if(p?.kind==='accept-succession'&&p.successor===q.actorId){
   const org=p.org,role=n.organisations[org].members[q.actorId].role;
   const seat=Object.values(n.politicalGeography?.provinces??{}).find(v=>[v.sovereign,v.administration].includes(org));
   if(seat&&role!==s.organisations[org].members[q.actorId]?.role)
    issue('succession',capital(n,org)??seat.seat,'A new head took office in '+name(n,org)+'.',org);
  }
 }
 if(Math.floor(s.time/day)!==Math.floor(n.time/day)||m||f&&f.kind!==read)districtChanges(s,n,issue);
}
function available(s,id,e){
 const loc=s.actors[id]?.location;
 return !!e&&(e.location===loc||e.copies?.[loc]<=s.time);
}
const atDesk=(s,id)=>enabled(s)&&!!localDesk(s,id)&&present(s,id);
export function validAnnalsInputs(q){
 const x=q.inputs;
 return q.intent==='enterprise'&&only(x,['kind','entry'])&&x.kind===read&&key(x.entry);
}
export function prepareAnnals(s,q,t){
 const id=q.actorId,entry=q.inputs?.entry,record=s.geopolitics?.annals?.[entry];
 if(!validAnnalsInputs(q)||!atDesk(s,id)||!t?.enterprise?.personal||q.targetId!==localDesk(s,id)||
    t!==s.targets[q.targetId]||!available(s,id,record)||s.actors[id].knowledge.includes(entry))
  return {reason:'annals-unavailable'};
 return {kind:read,entry,summary:'Read the public annals · '+labels[record.kind],coinDelta:0,action:{seconds:120,cost:0,dc:0}};
}
export function applyAnnals(n,q,p){
 if(p.reason||!isDeepStrictEqual(p,prepareAnnals(n,q,n.targets[q.targetId])))throw Error('stale annals entry');
 n.actors[q.actorId].knowledge.push(p.entry);
 return {kind:read,entry:p.entry,name:p.summary,coinDelta:0,fact:p.entry,account:n.world.facts[p.entry].text};
}
// Ministers and delegates can read public business alongside a permanent
// duty. This only proposes an action, never reveals news on their behalf.
function publicDuty(s,id){
 const h=courtAt(s,id);
 return h?.atSeat&&(officer(s,id,h)||!!delegation(s,id,h));
}
export const annalsPriority=(s,id)=>publicDuty(s,id)?73:36;
export function nextAnnalsBoundary(s,id){
 if(!enabled(s)||s.actors[id]?.controller!=='world')return Infinity;
 const a=s.actors[id];
 let next=Infinity;
 for(const e of Object.values(s.geopolitics.annals)){
  const at=e.copies?.[a.location];
  if(at>s.time&&at<=e.at+30*day)next=Math.min(next,at);
 }
 return next;
}
export function annalsChoices(s,id,auto=false){
 if(!atDesk(s,id))return [];
 const options=[],book=s.geopolitics.annals,keys=Object.keys(book);
 if(!keys.length)return [];
 const a=s.actors[id],g=a.agency;
 if(auto&&(a.controller!=='world'||!g))return [];
 const official=auto&&publicDuty(s,id);
 if(auto&&!official&&((g.goals??[]).some(x=>!x.done&&!x.repeat)||g.militaryStrategy||
    g.personality.diligence+g.personality.caution<90))return [];
 for(let i=keys.length-1;i>=0&&options.length<5;i--){
  const entry=keys[i],e=book[entry];
  if(auto&&s.time-e.at>30*day)break;
  if(!available(s,id,e))continue;
  if(!a.knowledge.includes(entry))options.push({kind:read,entry});
  if(auto&&(!official||options.length))break;
 }
 return options;
}
export function annalsView(s,id){
 if(!enabled(s)||!s.actors[id])return [];
 const local=atDesk(s,id),known=new Set(s.actors[id].knowledge),book=s.geopolitics.annals;
 const list=[],keys=Object.keys(book);
 for(let i=keys.length-1;i>=0&&list.length<5;i--){
  const key=keys[i],e=book[key],label=labels[e.kind];
  if(known.has(key))list.push({label,value:s.world.facts[key].text});
  else if(local&&available(s,id,e))list.push({label,value:calendar(s,e.location,e.at)+' · Available to read'});
 }
 return list;
}
// Recent, personally learned public acts can inform decisions. The facts
// endure after their influence fades. No single conflict can pay twice
// for signing a truce and closing a campaign in the same resolution.
export function politicalSignal(s,id,org){
 let aggression=0,peace=0;
 if(enabled(s)&&own(s.organisations,org)){
  const book=s.geopolitics.annals;
  for(const k of s.actors[id]?.knowledge??[]){
   const e=book[k];
   if(!e||s.time-e.at>365*day||org!==e.from&&org!==e.to)continue;
   if(e.kind==='war'&&org===e.from||e.kind==='occupation'&&org===e.to)aggression++;
   if(['truce','concession','accord','protection','transfer'].includes(e.kind)||
      ['aid','return','withdrawal'].includes(e.kind)&&e.from===org)peace++;
  }
 }
 return {aggression,peace,score:Math.max(-12,Math.min(12,3*peace-4*aggression))};
}
function evidence(s,r,e){
 if(r?.status!=='committed')return false;
 if(['growth','decline'].includes(e.kind))return true;
 if(!r.success)return false;
 const f=r.finance,m=r.military,p=r.political;
 const same=x=>x?.from===e.from&&x.to===e.to;
 const w=s.conquest?.wars[f?.war],t=s.politics?.treaties[f?.mission??p?.treaty];
 switch(e.kind){
 case 'war':
  return f?.kind==='declare-war'&&same(w)&&w.declared===e.at||
   m?.kind==='declare'&&!m.joined&&opposingSides(s.militaryCampaigns?.[m.campaign],e.from,e.to);
 case 'occupation':case 'recapture':case 'return':{
  const fronts=m?.kind==='capture'&&e.kind!=='return'?[m.front]:e.kind==='return'&&f?.kind==='restore-control'&&w?[w.origin,w.objective]:[];
  return fronts.some(k=>{
   const front=s.militaryFronts?.[k];
   return front?.location===e.location&&(e.kind==='return'||(front.occupations?.[0]?.from===e.to)===(e.kind==='recapture'))&&
    front.occupations?.some(o=>o.revision===e.revision&&o.time===e.at&&same(o));
  });
 }
 case 'concession':return f?.kind==='concede-front'&&same(w)&&w.closed===e.at;
 case 'withdrawal':return f?.kind==='abandon-offensive'&&same(w)&&w.closed===e.at;
 case 'truce':case 'accord':return same(t)&&(t.kind==='truce')===(e.kind==='truce')&&
  (f?.kind==='accept-accord'&&!f.statusChange||p?.kind==='ratify-treaty');
 case 'termination':return same(t)&&(f?.kind==='end-accord'&&!f.statusChange||p?.kind==='end-treaty');
 case 'succession':return p?.kind==='accept-succession'&&p.org===e.from;
 case 'transfer':return same(f?.transfer);
 case 'protection':case 'release':return f?.statusChange?.kind===e.kind&&same(f.statusChange);
 case 'aid':return f?.kind==='honour-protection'&&same(f.aid);
 }
 return false;
}
export function validateAnnals(s){
 if(!enabled(s))return;
 const book=s.geopolitics.annals;
 if(!book||typeof book!=='object'||Array.isArray(book))throw Error('invalid political annals');
 for(const [k,e] of Object.entries(book)){
  const f=s.world?.facts?.[k];
  if(!only(e,['kind','at','revision','location','from','to','copies'])||
    !key(e.location)||typeof e.kind!=='string'||
    !own(labels,e.kind)||!key(k)||!name(s,e.location)||!Number.isSafeInteger(e.at)||e.at<0||e.at>s.time||
    f?.kind!=='fact'||f.revision!==e.revision||!Number.isSafeInteger(e.revision)||e.revision<1||e.revision>s.revision||
    (f.entityId!==e.location&&(!['occupation','recapture','return'].includes(e.kind)||s.world.entities[f.entityId]?.kind!=='archive'))||
    own(e,'copies')&&(!e.copies||typeof e.copies!=='object'||Array.isArray(e.copies)||
     !Object.keys(e.copies).length||Object.keys(e.copies).length>2||
     Object.entries(e.copies).some(([loc,arrives])=>!name(s,loc)||e.location===loc||
      !Number.isSafeInteger(arrives)||arrives<=e.at))||
    (['growth','decline'].includes(e.kind)?own(e,'from')||own(e,'to'):e.kind==='succession'?
     !own(s.organisations,e.from)||own(e,'to'):!recognisedPair(s,e.from,e.to))||
    !evidence(s,receiptAtRevision(s,e.revision),e))throw Error('invalid political annal');
 }
}
