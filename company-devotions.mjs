// A role belongs to this participant. Perception, a concluded pact or a
// high consecration is never a shortcut to another actor's contribution.
import {prepareCovenant} from './covenant.mjs';
import {prepareMysticism} from './mysticism.mjs';
import {sacredContactAuthority} from './mysticism-apex.mjs';
import {covenantSovereignConduction} from './covenant-apex.mjs';
import {spiritEvolutionView,validSpiritLineage} from './spirit-evolution.mjs';
import {absentBody} from './personal-manifestations.mjs';

const known=(s,id,fact)=>s.actors[id]?.knowledge.includes(fact);
const living=(s,id)=>!!s.actors[id]?.living?.health.hp&&!s.lifecycles?.[id]?.death;
const record=v=>v&&typeof v==='object'&&!Array.isArray(v);
const present=(s,id,peer)=>living(s,peer)&&s.actors[id].location===s.actors[peer].location;

// Add a missing *route* to an established spirit. The inherited gift variant
// is deliberately excluded: it would change resistance, reserve and attacks
// immediately. Trials, materials and the evolution still need real receipts.
export function registerSpiritLineages(s,plans){
 if(!record(plans)||!Object.keys(plans).length||Object.keys(plans).length>50)throw Error('invalid spirit lineages');
 const additions={},records={};
 for(const [id,lineage] of Object.entries(plans)){
  const a=s.actors[id],spirit=s.spirits?.[id],m=s.covenant?.[id];
  const talent=a?.living?.development?.potential?.find(x=>x.disciplines.includes('covenant'))?.profile;
  if(!s.embodiedAscension||!Object.hasOwn(s.spirits??{},id)||a?.controller!=='world'||!a.agency||!living(s,id)||
     a.possession||a.combatCoordinates||a.combatHold?.until>s.time||absentBody(a)||s.reincarnations?.[id]||
     !m||m.spiritForm||m.spiritTrials||spirit.artifact||Object.hasOwn(spirit,'lineage')||
     !known(s,id,spirit.fact)||!record(lineage)||Object.hasOwn(lineage,'heritage')||
     !talent||talent!==lineage.potential?.name||!validSpiritLineage({...spirit,lineage}))throw Error('invalid dormant spirit lineage');
  for(const f of Object.values(lineage.forms)){
   if([f.trial,...Object.values(f.proofs)].some(t=>t.location!==a.location)||
      f.material&&!Object.hasOwn(s.goods?.items??{},f.material.item))throw Error('invalid spirit trial site or material');
  }
  additions[id]={...spirit,lineage:structuredClone(lineage)};
  records[id]={fact:spirit.fact,name:lineage.name,forms:Object.keys(lineage.forms)};
 }
 s.spirits={...s.spirits,...additions};
 return records;
}

function spiritPractice(s,id){
 const l=s.spirits?.[id]?.lineage;
 if(!l)return {needsLineage:true};
 const {spiritEvolution:x}=spiritEvolutionView(s,id),routes=[];
 for(const [form,f] of Object.entries(l.forms)){
  if(f.parent?f.parent!==x.form:x.form||!l.potential.roots.includes(form))continue;
  const proved=s.covenant[id].spiritTrials?.[form]??{};
  routes.push({form,name:f.name,grade:f.minimumGrade,missing:Object.keys(f.proofs).filter(p=>!Object.hasOwn(proved,p)),
   prospects:['ability','ward','sense','work','restoration','refinement'].flatMap(k=>f[k]?[f[k].name]:[])});
 }
 const learned=['abilities','wards','senses','work','restorations','refinements'].flatMap(type=>
  x[type].map(({name,cru,channel})=>({type,name,cru,...(channel?{channel}:{})})));
 return {lineage:l.name,...(x.form?{form:x.name}:{}),learned,routes};
}

function covenantRole(s,id,m){
 const independent=!!s.spirits?.[id],peers=new Set(),agreements=[],networks=[];
 for(const peer of [m.perceived,m.attuned,m.additionalAttunement])if(peer&&peer!==id)peers.add(peer);
 for(const [pact,p] of Object.entries(s.covenantPacts??{})){
  if(![p.spirit,p.initiator].includes(id)||!known(s,id,p.fact))continue;
  const peer=id===p.spirit?p.initiator:p.spirit,c=p.state;
  peers.add(peer);
  const expired=c?.until<=s.time&&['active','fulfilled'].includes(c.status);
  const permission=c?.permission;
  agreements.push({pact,peer,status:expired?'expired':c?.status??'draft',terms:{...p.terms},
   ...(c?.until!==undefined?{until:c.until}:{}),...(c?.channeled?{channeled:true}:{}),
   ...(permission?.until>s.time&&!expired?{authorization:{target:permission.target,until:permission.until}}:{})});
 }
 for(const [network,n] of Object.entries(s.covenantNetworks??{})){
  if(n.owner!==id||!known(s,id,n.fact))continue;
  networks.push({network,formed:!!n.state?.formed,fieldGrade:covenantSovereignConduction(s,id,network,0),
   members:n.pacts.map(k=>{
    const spirit=s.covenantPacts[k].spirit,permit=n.state?.permissions[k];peers.add(spirit);
    return {spirit,pact:k,joined:!!n.state?.joined[k],...(permit?.until>s.time?{authorization:{target:permit.target,until:permit.until}}:{})};
   })});
 }
 const partners=[...peers].map(peer=>({peer,present:present(s,id,peer),attuned:m.attuned===peer||m.additionalAttunement===peer,
  ...(s.spirits?.[peer]?{spirit:spiritPractice(s,peer)}:{})}));
 return {grade:m.proofs.length,resonance:m.cru,strain:m.strain,partners,agreements,networks,
  ...(independent?{spirit:spiritPractice(s,id)}:{}),
  constraints:[...(!independent&&!partners.length?['seek-spirit']:[]),
   ...(!independent&&!agreements.some(x=>x.status==='fulfilled')?['no-fulfilled-pact']:[]),
   ...(networks.length?['each-release-needs-member-permissions']:[])]};
}

function mysticRole(s,id,m){
 const sites=[];
 for(const [site,v] of Object.entries(s.mysticismSites??{})){
  if(v.law!==m.law||!known(s,id,v.fact)||m.patron&&v.patron!==m.patron)continue;
  const sources=[];
  if(m.patron){
   for(const mode of ['domain','sanctum','incarnation']){
    const x=sacredContactAuthority(s,id,{mode,site,law:m.law});
    if(x)sources.push({mode,owner:x.source});
   }
  }
  sites.push({site,patron:v.patron,local:s.actors[id].location===v.location,available:living(s,v.patron),sources});
 }
 const request=s.mysticismRequests?.[id],blessing=s.mysticismBlessings?.[id];
 const term=x=>({site:x.site,until:x.until,status:x.until<=s.time&&['offered','pending','approved','ready'].includes(x.status)?'expired':x.status});
 return {consecration:m.proofs.length,charge:m.charge,sites,
  ...(m.patron?{patron:m.patron}:{}),
  ...(request?{petition:{...term(request),purpose:request.purpose,beneficiary:request.beneficiary,...(request.mission?{mission:request.mission}:{})}}:{}),
  ...(blessing?{blessing:{...term(blessing),source:blessing.source}}:{}),
  ...(m.concordOffer?{concord:{partner:m.concordOffer.partner,status:m.concordOffer.until<=s.time&&['accepted','offered'].includes(m.concordOffer.status)?'expired':m.concordOffer.status,sealed:!!m.concordOffer.sealed}}:{}),
  constraints:[...(!m.patron?['no-established-patron']:!living(s,m.patron)?['patron-unavailable']:[]),
   ...(!sites.some(x=>x.local&&x.available)?['no-local-sanctuary']:[]),
   ...(request&&request.until>s.time&&request.status==='pending'?['await-patron']:[])]};
}

// Inspect native prerequisites for local options. This is neither a commitment
// nor a promise of availability after travel, injury or an intervening turn.
export function devotionalRole(s,id,path){
 const a=s.actors[id],m=s[path]?.[id];
 if(!['mysticism','covenant'].includes(path)||!m||!living(s,id))return;
 const covenant=path==='covenant',role=covenant?covenantRole(s,id,m):mysticRole(s,id,m);
 const prepare=covenant?prepareCovenant:prepareMysticism,options=[],seen=new Set();
 const goals=new Set((a.agency?.goals??[]).filter(g=>!g.done).map(g=>g.targetId));
 for(const targetId in s.targets){
  const t=s.targets[targetId],p=t[path]??t[path+'Use'];
  if(!p||p.law!==m.law||t.location!==a.location||t.secret||t.opportunity||t.affiliation||t.sponsorshipAccess||t.combat||
     t.context&&(t.context.actorId!==id||!t.context.uses||t.context.requiresKnowledge.some(f=>!known(s,id,f)))||
     p.actor&&p.actor!==id||p.personal&&p.personal.owner!==id)continue;
  if(covenant&&p.subject&&s.spirits?.[p.subject]&&!known(s,id,s.spirits[p.subject].fact)&&p.subject!==id&&!goals.has(targetId))continue;
  const intent=t.context?'attempt':'cultivate-'+path;
  const kind=p.kind??p.mode??(covenant?'channel-harmony':'use-blessing');
  const code=kind+'-'+(p.purpose??p.personal?.name??p.proof??'');
  if(seen.has(code))continue;
  const x=prepare(s,{actorId:id,targetId,intent},t);
  if(!x||x.reason)continue;
  seen.add(code);
  options.push({targetId,intent,kind,seconds:x.action.seconds,...(p.purpose?{purpose:p.purpose}:{}),
   ...(p.personal?{name:p.personal.name}:{}),...(goals.has(targetId)?{goal:true}:{})});
 }
 role.options=options.sort((a,b)=>Number(!!b.goal)-Number(!!a.goal)).slice(0,8);
 return role;
}
