// Recognition belongs to a person and a tradition. The roll names the
// place of admission, so a move or a change of ruler cannot undo it.
import {isDeepStrictEqual} from 'node:util';
import {homelandFact,homelandSites,knowsHomeland} from './homeland-registry.mjs';
import {jurisdictionAt} from './political-geography.mjs';
import {populationCanConverse} from './population.mjs';
import {activeControl,activeSurrender} from './combat.mjs';
import {activeJudicialCustody} from './justice.mjs';
import {artifactSpiritActive} from './runic-host.mjs';
import {feralRush} from './ancestral-gifts.mjs';
import {speakingBeast} from './beast-speech.mjs';

const day=86400;
const prices={ask:[180,1],cancel:[20,0],vouch:[420,2],retract:[20,0],accept:[300,1],
 decline:[20,0],dissent:[60,0],return:[180,1],leave:[60,0]};
const own=(o,k)=>!!o&&Object.hasOwn(o,k);
const fresh=()=>({members:{},requests:{}});
const invalid=()=>{throw Error('invalid homeland recognition')};
function alive(s,id){
 const a=s.actors?.[id];
 return a?.living?.health.hp>0&&!s.lifecycles?.[id]?.death&&!s.reincarnations?.[id]&&!s.otherworld?.[id]?.released;
}
export function belongsTo(s,id,key){
 return own(s.homelandBelonging?.members[id],key)&&alive(s,id);
}
export function canRepresent(s,id,key){
 return belongsTo(s,id,key)&&!s.homelandBelonging.members[id][key].dissent;
}
export function present(s,id,site){
 const a=s.actors?.[id];
 return !!site&&a?.location===site&&!site.startsWith('absent-')&&alive(s,id)&&!a.possession&&
  populationCanConverse(s,id)&&!activeControl(s,id)&&!activeSurrender(s,id)&&!activeJudicialCustody(s,id)&&
  artifactSpiritActive(s,id)&&!feralRush(s,id)&&(!a.wildlife||speakingBeast(s,id));
}
// A declaration cannot compel a stranger to vouch. Recent aggression must
// first be addressed. A completed welcome counts as a personal introduction.
export function willing(s,id,other,introduced=false){
 const n=s.actors[id].agency;
 if(!n)return true;
 const r=n.relationships?.[other],m=n.memory?.findLast(e=>e.actorId===other&&
   ['attacked-hit','attacked-miss','accepted-apology'].includes(e.outcome));
 if(m&&m.outcome!=='accepted-apology'||r?.fear>=50||r?.resentment>=60)return false;
 const trust=(r?.trust??0)-(r?.resentment??0);
 const reserve=(n.personality?.caution??50)-(n.personality?.sociability??50);
 return trust>=Math.max(-10,Math.ceil(reserve/4)-(introduced?20:0));
}
function attached(s,id,site){
 const j=jurisdictionAt(s,site);
 return Object.keys(s.organisations??{}).find(k=>own(s.organisations[k].members,id)&&
  (k===site||j?.civic===k||j?.seat===site&&j.administration===k||
   s.world.entities[k]?.links?.some(l=>l.kind==='entity'&&l.id===site)));
}
function standing(s,id,guest,site,key,until){
 if(id===guest||!present(s,id,site)||!present(s,guest,site)||
   !knowsHomeland(s,id,site,key)||!knowsHomeland(s,guest,site,key))return;
 const local=s.civilHomes?.homes[id]?.site===site,w=s.civilHomes?.welcomes[guest];
 if(!willing(s,id,guest,local&&w?.host===id&&w.site===site&&w.until>=until))return;
 // Dissent suspends the public role even for a resident guild officer.
 if(belongsTo(s,id,key))return canRepresent(s,id,key)?'member':undefined;
 if(local)return 'hearth';
 const org=attached(s,id,site);
 if(org)return 'institution-'+org;
}
const takesPlace=verb=>['ask','vouch','accept','return'].includes(verb);
export function homelandBelonging(s,id){
 const options=[],out={options},a=s.actors?.[id],site=a?.location;
 if(!present(s,id,site))return out;
 const rows=s.homelandBelonging??fresh(),p=rows.requests[id],h=a.living.health;
 const places=homelandSites(s,site).filter(t=>t.role!=='lost-seat'&&knowsHomeland(s,id,site,t.id));
 function add(verb,subject,description,until=Infinity,path,basis){
  const [seconds,n]=prices[verb],stamina=own(h,'stamina')?n:0;
  if(takesPlace(verb)&&!places.some(t=>t.id===(path??subject)&&(t.until??Infinity)>s.time+seconds))return;
  if(!Number.isSafeInteger(s.time+seconds+day)||s.time+seconds>until||
    stamina&&(h.stamina<n||h.injuries?.some(i=>i.blocks.includes('exertion'))))return;
  options.push({kind:'belong-'+verb,subject,...(path?{path}:{}),...(basis?{basis}:{}),
   seconds,stamina,cost:0,description:description.slice(0,540)});
 }
 for(const [key,m] of Object.entries(rows.members[id]??{})){
  const name=m.name;
  (out.memberships??=[]).push({homeland:key,...m});
  add('leave',key,'Withdraw from '+name+' and surrender the right to stand for it');
  if(!m.dissent)add('dissent',key,'Remain in '+name+' but decline to speak for it');
  else add('return',key,'Resume public duties for '+name);
 }
 if(p?.until>s.time){
  out.pending={...p};
  if(!p.sponsor)add('cancel',p.homeland,'Withdraw the request to join '+p.name,p.until);
  else{
   add('decline',p.homeland,'Decline admission to '+p.name,p.until);
   if(p.site===site&&places.some(t=>t.id===p.homeland)&&willing(s,id,p.sponsor,true)&&
     standing(s,p.sponsor,id,site,p.homeland,s.time+prices.accept[0])===p.basis)
    add('accept',p.homeland,'Accept recognition in '+p.name+' with '+s.actors[p.sponsor].living.name,p.until);
  }
 }else for(const t of places){
  if(!belongsTo(s,id,t.id))add('ask',t.id,'Ask for a sponsor at '+t.institution+' · '+t.name);
 }
 for(const [guest,q] of Object.entries(rows.requests)){
  if(guest===id||q.until<=s.time)continue;
  if(q.sponsor===id)add('retract',guest,'Withdraw my offer to sponsor '+s.actors[guest].living.name+' in '+q.name,q.until,q.homeland);
  else if(!q.sponsor&&q.site===site&&places.some(t=>t.id===q.homeland)){
   const basis=standing(s,id,guest,site,q.homeland,s.time+prices.vouch[0]);
   if(basis)add('vouch',guest,'Offer to sponsor '+s.actors[guest].living.name+' in '+q.name,q.until,q.homeland,basis);
  }
 }
 return out;
}

// Replay the dated decisions, never today's relationships or addresses.
function record(s,rows,x,revision,homes){
 const {actorId:id,location:site,subject,path,at,basis}=x,verb=x.kind.slice(7);
 const sponsor=verb==='vouch'||verb==='retract',guest=sponsor?subject:id,key=sponsor?path:subject;
 if(!own(prices,verb)||!own(s.actors,id)||!own(s.actors,guest)||!key||sponsor&&guest===id||
   sponsor!==own(x,'path')||own(x,'basis')!==(verb==='vouch')||
   own(x,'name')!==(verb==='ask')||!Number.isSafeInteger(at+day)||at<prices[verb][0]||at>s.time)invalid();
 const p=rows.requests[guest],m=rows.members[id]?.[key];
 if(takesPlace(verb)&&!knowsHomeland(s,id,site,key))invalid();
 if(verb==='ask'){
  const {name}=x,f=s.world.facts[homelandFact(site,key)];
  if(m||p?.until>at-prices.ask[0]||!name||!f?.text?.startsWith(name+' · ')||f.revision>=revision)invalid();
  rows.requests[id]={homeland:key,name,site,revision,at,until:at+day};
 }else if(['leave','dissent','return'].includes(verb)){
  if(!m||verb==='dissent'&&m.dissent||verb==='return'&&!m.dissent)invalid();
  if(verb==='leave'){
   delete rows.members[id][key];
   if(!Object.keys(rows.members[id]).length)delete rows.members[id];
  }else m.dissent=verb==='dissent';
  if(verb!=='return')for(const [who,q] of Object.entries(rows.requests))
   if(q.sponsor===id&&q.homeland===key)delete rows.requests[who];
 }else{
  if(!p||p.homeland!==key||p.until<at||p.at>at-prices[verb][0]||
     takesPlace(verb)&&p.site!==site||!!p.sponsor!==['retract','accept','decline'].includes(verb))invalid();
  if(verb==='vouch'){
   if(m){
    if(m.dissent||basis!=='member')invalid();
   }else if(basis==='hearth'){
    if(homes[id]?.site!==site)invalid();
   }else if(!basis?.startsWith('institution-')||!own(s.organisations,basis.slice(12)))invalid();
   Object.assign(p,{sponsor:id,basis,at,revision,until:at+day});
  }else{
   if(verb==='retract'&&p.sponsor!==id)invalid();
   if(verb==='accept'){
    if(m||p.basis==='hearth'&&homes[p.sponsor]?.site!==site)invalid();
    (rows.members[id]??={})[key]={name:p.name,site,sponsor:p.sponsor,at,revision,dissent:false};
   }
   delete rows.requests[guest];
  }
 }
}
export function settleBelonging(s,o){
 const {actorId:id,kind,subject,path,basis}=o,a=s.actors[id],location=a.location;
 const rows=s.homelandBelonging??fresh(),p=rows.requests[id];
 if(!present(s,id,location))invalid();
 const here=takesPlace(kind.slice(7))&&homelandSites(s,location).find(t=>t.id===(path??subject)&&t.role!=='lost-seat');
 if(here===undefined)invalid();
 if(kind==='belong-vouch'&&standing(s,id,subject,location,path,s.time)!==basis)invalid();
 if(kind==='belong-accept'&&(!p?.sponsor||!willing(s,id,p.sponsor,true)||
   standing(s,p.sponsor,id,location,subject,s.time)!==p.basis))invalid();
 const x={location,unmetered:!own(a.living.health,'stamina'),...(basis?{basis}:{}),
  ...(kind==='belong-ask'?{name:here.name}:{})};
 record(s,rows,{...o,...x,at:s.time},s.revision,s.civilHomes?.homes??{});
 s.homelandBelonging=rows;
 return x;
}
export function validateBelonging(s,results){
 const rows=fresh(),homes={};
 let found=false;
 for(const r of results){
  const x=r.civic;
  if(!x)continue;
  if(['hearth-sign','hearth-move'].includes(x.kind))homes[x.actorId]={site:x.location};
  if(x.kind==='hearth-leave')delete homes[x.actorId];
  if(!x.kind.startsWith('belong-'))continue;
  found=true;
  const rate=prices[x.kind.slice(7)];
  if(!rate||!r.success||r.roll!==null||r.manaDelta!==0||r.elapsed!==rate[0]||
    typeof x.unmetered!=='boolean'||(r.staminaDelta??0)!==-(x.unmetered?0:rate[1])||
    s.targets[x.targetId]?.location!==x.location||x.learned||r.discovery?.learned?.length)invalid();
  record(s,rows,x,r.revision,homes);
 }
 if(found?!isDeepStrictEqual(rows,s.homelandBelonging):own(s,'homelandBelonging'))invalid();
}
