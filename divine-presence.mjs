// A prayer, a decision by a god and the recognition of an answer are
// separate acts. An appearance has witnesses, never an automatic audience.
import {isDeepStrictEqual} from 'node:util';
import {createHash} from 'node:crypto';
import {directReach,councilReach} from './pantheon-affairs.mjs';
import {realmIdentityAt} from './world-scope.mjs';
import {speakingBeast} from './beast-speech.mjs';
import {feralRush} from './ancestral-gifts.mjs';
import {artifactSpiritActive} from './runic-host.mjs';
import {populationCanConverse} from './population.mjs';
import {divineSeed} from './people-origins.mjs';

const own=(o,k)=>!!o&&Object.hasOwn(o,k),pair=(p,a)=>JSON.stringify([p,a]);
const active=(v,t)=>v&&v.until>t;
const divine=(s,id)=>own(s.divinities,id);
const alive=(s,id)=>s.actors[id]?.living?.health.hp>0&&!s.lifecycles?.[id]?.death&&
 !s.otherworld?.[id]?.released&&!s.reincarnations?.[id]&&!s.actors[id].location?.startsWith('absent-');
const attentive=(s,id)=>alive(s,id)&&!s.actors[id].possession&&!feralRush(s,id)&&artifactSpiritActive(s,id);
const available=(s,id)=>attentive(s,id)&&populationCanConverse(s,id)&&(!s.actors[id].wildlife||speakingBeast(s,id));
// A seed connects two living identities. It is never a public route or
// a way of locating the bearer. Silent bearers need no spoken liturgy.
function privateBond(s,id){
 if(!attentive(s,id))return;
 const seed=divineSeed(s,id);
 if(seed&&attentive(s,seed.patron))return seed;
}
const thread=offer=>({source:'seed',offer});
const route=(s,g,loc,n)=>directReach(s,g,loc,n)??councilReach(s,g,loc,n);
const prefix=g=>'fact-divine-presence-'+createHash('sha256').update(g).digest('hex').slice(0,24)+'-';
function known(s,id,g){
 const knows=s.actors[id].knowledge,p=s.patronages?.[g],m=s.mysticism?.[id];
 if(s.patronageFaith?.[id]===g||m?.patron===g&&m.proofs?.length||p?.status==='recognised'&&
    own(s.organisations?.[p.organisation]?.members,id))return true;
 if(Object.values(s.mysticismSites??{}).some(z=>z.patron===g&&knows.includes(z.fact)))return true;
 const token=prefix(g);
 return knows.some(k=>{
  const f=s.world.facts[k];
  return f?.kind==='fact'&&(k.startsWith(token)||s.world.entities[f.entityId]?.links?.some(l=>l.kind==='actor'&&l.id===g));
 });
}
function advice(s,g,site,id){
 // Share a real public sanctuary known to the respondent. No private
 // biography, unsanctioned route, initiation or proof of attainment.
 const known=s.actors[g].knowledge,recipient=s.actors[id].knowledge;
 const sites=Object.entries(s.mysticismSites??{}).filter(([k,z])=>{
  const f=s.world.facts[z.fact],shrine=s.patronageShrines?.[k],temple=s.mysticismTemples?.[k];
  const order=temple?.organisation??s.patronages?.[g]?.organisation;
  return z.patron===g&&known.includes(z.fact)&&!recipient.includes(z.fact)&&
   f?.kind==='fact'&&f.discovery==='narrative'&&!s.organisations?.[order]?.entryFact&&
   (!shrine||shrine.status==='built')&&(!temple?.charter||temple.charter.active)&&
   !!directReach(s,g,z.location);
 });
 return sites.find(([,z])=>z.location===site)?.[1].fact??sites[0]?.[1].fact;
}
const durations={
 'prayer-petition':60,'prayer-withdraw':10,'prayer-decline':10,
 'prayer-omen':30,'prayer-answer':60,'prayer-receive':15,'prayer-appear':90,'prayer-witness':15
};
const reply=k=>['prayer-omen','prayer-answer','prayer-decline'].includes(k);
const paid=k=>['prayer-omen','prayer-answer','prayer-appear'].includes(k);
const fee=(k,b)=>!paid(k)||b.source==='presence'&&!b.rift?0:
 (k==='prayer-appear'?24:k==='prayer-answer'?8:4)+(b.rift?6:0)+(b.ally?4:0);
const sameRoute=(a,b)=>a&&b&&a.site===b.site&&a.rift===b.rift&&a.ally===b.ally&&a.source===b.source;
const figure=b=>b.source==='presence'&&!b.rift?'in person':'apparition';
function destinations(s,g){
 const sites=new Set([s.actors[g].location]);
 for(const [,x] of Object.entries(s.patronages??{}))if(x.status==='recognised')sites.add(x.location);
 for(const z of Object.values(s.mysticismSites??{}))sites.add(z.location);
 for(const z of Object.values(s.divineDomains??{}))sites.add(z.location);
 for(const z of Object.values(s.divineWorlds??{}))sites.add(z.location);
 for(const r of Object.values(s.dimensionalRifts??{}))sites.add(s.dimensionalAnchors?.[r.to]?.location);
 for(const c of Object.values(s.divinePresence?.calls??{}))if(!c.seed&&c.patron===g&&c.status==='pending'&&active(c,s.time))sites.add(c.location);
 return sites;
}
function willing(s,g,id){
 const n=s.actors[g].agency,r=n?.relationships[id];
 if(!n)return true;
 const last=n.memory.findLast(m=>m.actorId===id&&['attacked-hit','attacked-miss','accepted-apology'].includes(m.outcome));
 return (!last||last.outcome==='accepted-apology')&&(r?.fear??0)<50&&
  (r?.trust??0)+(r?.loyalty??0)+n.personality.compassion+20>=(r?.resentment??0);
}
export function divinePresence(s,id){
 const options=[],pending=[],a=s.actors[id],out={options,pending};
 const seed=privateBond(s,id),publicContact=available(s,id);
 if(!publicContact&&!seed||!own(s.world?.entities,a?.location))return out;
 const rows=s.divinePresence,god=divine(s,id),loc=a.location;
 function add(kind,subject,description,bridge,guide){
  const seconds=durations[kind],deuSpent=fee(kind,bridge),
    stamina=kind==='prayer-petition'&&own(a.living.health,'stamina')?1:0;
  if(!Number.isSafeInteger(s.time+seconds+3600)||deuSpent>(s.divineFirmaments?.[id]?.deu??0)||
     stamina&&(a.living.health.stamina<stamina||a.living.health.injuries?.some(i=>i.blocks?.includes('exertion'))))return;
  options.push({kind,subject,description,seconds,stamina,cost:0,deuSpent,...(bridge?{bridge}:{}),...(guide?{guide}:{})});
 }
 if(god){
  out.origin=s.divinities[id].origin;
  for(const c of Object.values(rows?.calls??{})){
   if(c.patron!==id||c.status!=='pending'||!active(c,s.time))continue;
   const who=c.petitioner;
   if(c.seed&&privateBond(s,who)?.offer!==c.seed)continue;
   pending.push({petitioner:who,...(c.seed?{seed:c.seed}:{location:c.location}),until:c.until});
   if(active(c,s.time+10))add('prayer-decline',who,'Let the petition pass without a sign');
   if(!c.seed&&(!available(s,who)||s.actors[who].location!==c.location)||!willing(s,id,who))continue;
   const b=c.seed?thread(c.seed):route(s,id,c.location,30);
   if(b&&active(c,s.time+30))add('prayer-omen',who,'Send a sign discernible only to the petitioner',b);
   const path=c.seed?thread(c.seed):route(s,id,c.location,60),guide=path&&advice(s,id,path.site,who);
   if((guide||c.seed)&&active(c,s.time+60))add('prayer-answer',who,
    guide?'Name a public sanctuary to the petitioner alone':'Answer the bearer directly through the seed',path,guide);
  }
  if(!active(rows?.appearances?.[id],s.time)){
   for(const destination of destinations(s,id)){
    const e=s.world.entities[destination];if(!e)continue;
    const b=route(s,id,destination,90+300);
    if(b)add('prayer-appear',destination,b.rift?'Project a visible likeness through the opening at '+s.world.entities[b.site].name:
     (figure(b)==='in person'?'Appear in person at ':'Manifest a visible likeness at ')+e.name,b);
   }
  }
 }
 for(const g of Object.keys(s.divinities??{})){
  if(id===g)continue;
  const x=rows?.appearances?.[g];
  if(publicContact&&x?.location===loc&&active(x,s.time)&&sameRoute(x.bridge,route(s,g,loc,0))){
   const recognised=known(s,id,g);
   (out.appearances??=[]).push({form:figure(x.bridge),until:x.until,...(recognised?{name:s.actors[g].living.name}:{})});
   if(active(x,s.time+15)&&!a.knowledge.includes(prefix(g)+x.revision)&&sameRoute(x.bridge,route(s,g,loc,15)))
    add('prayer-witness',g,'Listen for the name of the figure while it remains visible');
  }
  if(god)continue;
  const c=rows?.calls?.[pair(g,id)];
  if(active(c,s.time)){
   if(c.seed?seed?.offer!==c.seed:!publicContact)continue;
   if(['pending','omen','answer'].includes(c.status)){
    pending.push({patron:g,until:c.until,awaiting:c.status==='pending'?'decision':'recognition'});
    if(c.status==='pending'&&active(c,s.time+10))add('prayer-withdraw',g,'Withdraw the petition');
    else if(c.status!=='pending'&&active(c,s.time+15))add('prayer-receive',g,'Consider the private sign');
   }
   continue;
  }
  if(seed?.patron===g){
   add('prayer-petition',g,'Seek a private sign from the giver of the seed',thread(seed.offer));
   continue;
  }
  if(!publicContact||!known(s,id,g))continue;
  const b=route(s,g,loc,60);
  if(b)add('prayer-petition',g,'Ask '+s.actors[g].living.name+' for a sign in private');
 }
 return out;
}

function invalid(){throw Error('invalid divine presence');}
const marker=(s,g)=>{
 const org=s.patronages?.[g]?.organisation;
 if(org==='power-stars')return 'A point of light remains when the observer closes either eye.';
 if(org==='power-hearth')return 'A coal shines between two open hands without burning either palm.';
 if(org==='power-tides')return 'Two waves sound together, one arriving and the other receding.';
 if(org==='power-seeded-tradition')return 'A single grain throws the shadow of a laden ear.';
 if(s.divinities[g].origin!=='traditional')return 'A single voice speaks in two registers, then gives its divine name.';
 return 'A voice gives its name and leaves an answering note hanging in the air.';
};
function transcript(s,x,event){
 const name=s.actors[x.patron].living.name;
 const text=(x.kind==='prayer-witness'?
  name+(figure(event.bridge)==='in person'?' appeared in person. ':' appeared as a visible likeness. '):
  event.seed&&event.status==='answer'?name+' answered the petition directly through the seed. ':
  'A private reply from '+name+'. ')+marker(s,x.patron);
 return {key:prefix(x.patron)+event.revision,text,entityId:event.location};
}
function record(s,rows,x,revision){
 const {actorId:id,subject,kind,at,location,patron:g,bridge}=x;
 const a=reply(kind)?subject:id,k=pair(g,a),c=rows.calls[k],v=rows.appearances[g],t=at-durations[kind];
 if(!divine(s,g)||!own(s.actors,id)||!own(s.world.entities,location)||
   g!==(reply(kind)||kind==='prayer-appear'?id:subject)||x.origin!==s.divinities[g].origin||
   kind!=='prayer-witness'&&kind!=='prayer-appear'&&(!own(s.actors,a)||divine(s,a)))invalid();
 if(bridge?.source==='seed'){
  const key=bridge.offer,offer=s.targets?.[key]?.patronage;
  if(!['prayer-petition','prayer-omen','prayer-answer'].includes(kind)||
     !isDeepStrictEqual(bridge,thread(key))||!['accepted','revoked'].includes(s.divineSeeds?.[key])||
     offer?.kind!=='offer-seed'||offer.patron!==g||offer.recipient!==a)invalid();
 }else if(paid(kind)||kind==='prayer-petition'){
  if(!bridge||!own(s.world.entities,bridge.site)||
    !['seat','shrine','sanctuary','presence','domain','territory','world'].includes(bridge.source)||
    bridge.ally&&(!divine(s,bridge.ally)||bridge.ally===g||bridge.until<at)||
    bridge.rift&&s.dimensionalAnchors?.[s.dimensionalRifts?.[bridge.rift]?.to]?.location!==location)invalid();
 }else if(bridge)invalid();
 if(kind==='prayer-appear'){
  if(subject!==location||active(v,t))invalid();
  return rows.appearances[g]={location,bridge:{...bridge},revision,until:at+300};
 }
 if(kind==='prayer-witness'){
  if(!active(v,at)||v.location!==location||id===g)invalid();
  return v;
 }
 const item={patron:g,petitioner:a,location,revision};
 if(kind==='prayer-petition'){
  if(active(c,t))invalid();
  if(bridge.source==='seed')item.seed=bridge.offer;
  return rows.calls[k]={...item,status:'pending',until:at+3600};
 }
 if(!active(c,at)||location!==c.location)invalid();
 if(paid(kind)&&c.seed!==(bridge.source==='seed'?bridge.offer:undefined))invalid();
 if(c.seed)item.seed=c.seed;
 if(kind==='prayer-receive'){
  if(!['answer','omen'].includes(c.status))invalid();
  rows.calls[k]={...item,status:'received',until:at+600};
  return c;
 }
 if(c.status!=='pending')invalid();
 const status=kind.slice('prayer-'.length),until=at+(paid(kind)?3600:600);
 if(kind==='prayer-answer'&&(!c.seed||own(x,'guide'))){
  const f=s.world.facts[x.guide];
  if(!f||f.kind!=='fact'||f.discovery!=='narrative'||!s.actors[g].knowledge.includes(x.guide)||
     !Object.values(s.mysticismSites??{}).some(z=>z.patron===g&&z.fact===x.guide))invalid();
  item.guide=x.guide;
 }
 return rows.calls[k]={...item,status,until};
}
function derive(s,o){
 const {actorId:id,subject,kind}=o;
 if(!own(durations,kind))invalid();
 const start={...s,time:s.time-durations[kind]};
 if(start.time<0)invalid();
 // The shared transaction has already deducted this minute's effort.
 if(kind==='prayer-petition'&&o.stamina){
  const a=s.actors[id],h=a.living.health;
  start.actors={...s.actors,[id]:{...a,living:{...a.living,health:{...h,stamina:h.stamina+o.stamina}}}};
 }
 const action=divinePresence(start,id).options.find(x=>x.kind===kind&&x.subject===subject);
 if(!action)invalid();
 const patron=reply(kind)||kind==='prayer-appear'?id:subject;
 const c=s.divinePresence?.calls?.[pair(patron,reply(kind)?subject:id)];
 const location=kind==='prayer-appear'?subject:kind==='prayer-witness'||kind==='prayer-petition'?s.actors[id].location:c.location;
 const bridge=action.bridge??(kind==='prayer-petition'?route(start,patron,location,60):undefined);
 const {deuSpent,guide}=action;
 const out={patron,location,origin:s.divinities[patron].origin,deuSpent};
 if(bridge)out.bridge=bridge;
 const realm=realmIdentityAt(s,location);
 if(realm)out.realm=realm;
 if(guide)out.guide=guide;
 if(deuSpent){
  const reserve=s.divineFirmaments[id].deu;
  out.reserveBefore=reserve;out.reserveAfter=reserve-deuSpent;
 }
 return out;
}
export function settlePrayer(s,o){
 const out=derive(s,o),x={...out,actorId:o.actorId,subject:o.subject,kind:o.kind,at:s.time};
 const rows=s.divinePresence??{calls:{},appearances:{}};
 const event=record(s,rows,x,s.revision);
 if(out.deuSpent)s.divineFirmaments[o.actorId].deu=out.reserveAfter;
 out.until=event.until;
 if(event.bridge)out.form=figure(event.bridge);
 if(o.kind==='prayer-receive'||o.kind==='prayer-witness'){
  const {key,text,entityId}=transcript(s,x,event),a=s.actors[o.actorId];
  if(!own(s.world.facts,key))s.world.facts[key]={entityId,text,kind:'fact',discovery:'narrative',revision:s.revision};
  out.learned=[key,...(event.guide?[event.guide]:[])].filter(k=>!a.knowledge.includes(k));
  a.knowledge.push(...out.learned);
 }
 s.divinePresence=rows;
 return out;
}
export function validatePrayers(s,results){
 const rows={calls:{},appearances:{}};
 let found=false;
 for(const r of results){
  const x=r.faith;
  if(!x?.kind?.startsWith('prayer-')||!r.success)continue;
  found=true;
  const {kind,at,actorId:id,deuSpent}=x;
  if(!own(durations,kind)||r.elapsed!==durations[kind]||!Number.isSafeInteger(at)||at<r.elapsed||at>s.time||
   !Number.isSafeInteger(at+3600)||r.roll!=null||(r.manaDelta??0)!==0||
   (r.staminaDelta??0)!==(kind==='prayer-petition'&&own(s.actors[id]?.living?.health,'stamina')?-1:0)||
   kind!=='prayer-answer'&&own(x,'guide'))invalid();
  const event=record(s,rows,x,r.revision);
  if(deuSpent!==fee(kind,x.bridge)||event.until!==x.until||x.form!==(event.bridge?figure(event.bridge):undefined)||
    (deuSpent?(!Number.isSafeInteger(x.reserveBefore)||x.reserveAfter!==x.reserveBefore-deuSpent||x.reserveAfter<0):
     own(x,'reserveBefore')||own(x,'reserveAfter')))invalid();
  if(kind==='prayer-receive'||kind==='prayer-witness'){
   const {key,text,entityId}=transcript(s,x,event),f=s.world.facts[key],a=s.actors[id];
   if(f?.kind!=='fact'||f.discovery!=='narrative'||f.revision>r.revision||f.entityId!==entityId||f.text!==text||
      !Array.isArray(x.learned)||!x.learned.includes(key)||event.guide&&!a.knowledge.includes(event.guide)||
      !isDeepStrictEqual(x.learned,r.discovery?.learned)||x.learned.some(k=>!a.knowledge.includes(k)||k!==key&&k!==event.guide))invalid();
  }else if(own(x,'learned'))invalid();
 }
 if(found?!isDeepStrictEqual(rows,s.divinePresence):own(s,'divinePresence'))invalid();
}
