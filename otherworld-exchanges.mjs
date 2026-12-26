// Agreements are local choices. The GM may inspect both sides, but a visitor
// can only act on evidence they themselves obtained. Reuse the regular
// contextual action, knowledge, ecology, injury and encounter owners.
import {createHash} from 'node:crypto';
import {isDeepStrictEqual} from 'node:util';
import {otherworldOrigin} from './otherworld-origins.mjs';
import {otherworldDecision,otherworldAccord,otherworldWilling} from './otherworld-society.mjs';
import {otherworldMethods,otherworldPrice} from './otherworld-contact.mjs';
import {removeWildDeparture} from './world-scope.mjs';
import {shelterGift} from './otherworld-gifts.mjs';
import {artifactSpiritActive} from './runic-host.mjs';
import {feralRush} from './ancestral-gifts.mjs';

const own=(o,k)=>!!o&&Object.hasOwn(o,k);
const key=parts=>createHash('sha256').update(JSON.stringify(parts)).digest('hex').slice(0,32);
const departure=id=>'absent-echo-'+key([id]);
const target=(rev,o)=>'otherworld-'+key([rev,o.actorId,o.subject,o.visitor,o.kind,o.path,o.stage,o.resonant,o.noStamina]);
const discovery=(id,other)=>'fact-anchor-'+key([id,other]);
const present=(s,id)=>own(s.actors,id)&&s.actors[id]?.living?.health.hp>0&&!s.lifecycles?.[id]?.death&&
 !s.reincarnations?.[id]&&!s.otherworld?.[id]?.released&&!s.actors[id].possession&&artifactSpiritActive(s,id);
const prices={
 bargain:[60,0,0],withdraw:[6,0,0],listen:[120,1,0],
 restore:[480,6,4],release:[300,4,3],expose:[12,2,1],shelter:[15,1,6]
};
const descriptions={
 bargain:'Ask for a personal truce',withdraw:'End the truce and its protection',
 listen:'Ask to hear a local custom',restore:'Stabilise the failing anchor with its keeper',
 release:'Help the willing presence leave this realm',expose:'Read a vulnerable interval in the anchor',
 shelter:'Extend protection to a guest'
};
const duration={bargain:3600,expose:300,shelter:600};
const canLeave=(s,id)=>{
 const a=s.actors[id];
 return !!a.wildlife&&!s.spirits?.[id]&&!a.wildlife.instinct&&!a.combatCoordinates&&!a.combatGuard&&
  !(a.combatRecovery?.until>s.time)&&!a.combatHold&&!a.combatSurrender&&!s.creatureTerritories?.[id]&&
  !Object.values(s.actors).some(b=>b.combatHold?.holder===id||b.possession?.director===id);
};
function price(o){
 if(o.kind==='trace')return otherworldPrice(o.path,o.stage,o.resonant,o.noStamina);
 if(!own(prices,o.kind))return;
 const [seconds,effort,mana]=prices[o.kind];
 return {seconds,stamina:o.noStamina?0:effort,cost:mana+(o.noStamina?effort:0)};
}
function localCustom(s,id){
 const k='fact-culture-'+id,a=s.actors[id],f=s.world?.facts?.[k];
 if(f?.kind==='fact'&&f.discovery==='narrative'&&f.entityId==='haven-'+id&&a.knowledge.includes(k)&&
    a.agency?.shareable.includes(k))return k;
}
export function otherworldEncounters(s,actorId){
 const a=s.actors[actorId],rows=[];
 if(!a||!present(s,actorId)||feralRush(s,actorId))return rows;
 const h=a.living.health,noStamina=h.stamina===undefined;
 for(const [other,b] of Object.entries(s.actors)){
  if(other===actorId||b.location!==a.location||
     !b.wildlife&&!s.spirits?.[other]&&!s.otherworld?.[actorId]?.accords?.[other]||!present(s,other))continue;
  const p=otherworldOrigin(s,other);
  const ownPact=s.otherworld?.[actorId]?.accords?.[other];
  if(!p&&!ownPact)continue;
  const options=[];
  function add(kind,extra={},giver=false){
   const subject=giver?actorId:other,visitor=giver?other:actorId;
   const o={actorId,subject,visitor,kind,intent:'attempt',noStamina,description:descriptions[kind],...extra};
   const quote=price(o);
   if(!quote||a.mana<quote.cost||(h.stamina??0)<quote.stamina||
      quote.stamina&&h.injuries.some(x=>x.blocks?.includes('exertion'))||
      !Number.isSafeInteger(s.time+quote.seconds+(duration[kind]??0)))return;
   const targetId=target(s.revision,o);
   if(!own(s.targets,targetId))options.push({...o,...quote,targetId});
  }
  // The giver chooses and pays for a protection. It cannot be requisitioned
  // through the visitor's command or applied at a distance.
  if(ownPact&&otherworldAccord(s,actorId,other)){
   add('withdraw',{},true);
   const guard=s.otherworld[actorId].shelters?.[other];
   if(otherworldAccord(s,actorId,other,s.time+prices.shelter[0])&&!(guard?.until>s.time)&&
      otherworldWilling(s,actorId,other)){
    const gift=shelterGift(otherworldOrigin(s,actorId).kind);
    add('shelter',{description:gift.name+' · '+gift.effect},true);
   }
  }
  if(!p){if(options.length)rows.push({other,options});continue;}
  const state=s.otherworld?.[other],read=state?.discoveries?.[actorId],accord=otherworldAccord(s,other,actorId);
  const methods=otherworldMethods(s,actorId,other);
  const row={other,sign:p.sign,options};
  if(!read){
   if(!own(s.world?.facts,discovery(actorId,other)))for(const {path,stage,resonant,description} of methods)
    add('trace',{path,stage,resonant,description});
  }else{
   const decision=otherworldDecision(s,other,actorId);
   Object.assign(row,{anchor:p.anchor,need:p.need,fact:read.fact,restored:!!state.restored});
   if(accord){
    row.until=state.accords[actorId].until;
    add('withdraw');
    const before=kind=>otherworldAccord(s,other,actorId,s.time+prices[kind][0]);
    const k=localCustom(s,other);
    if(k&&!a.knowledge.includes(k)&&before('listen')&&otherworldWilling(s,other,actorId))add('listen');
    if(decision.restore&&before('restore'))add('restore',{description:'Steady the '+p.anchor+' · '+p.need});
    if(decision.release&&before('release')&&canLeave(s,other))add('release',{description:'Release the '+p.anchor+' so the keeper can leave'});
   }else{
    if(decision.bargain)add('bargain',{description:'Seek an hour of peace · '+p.need});
    if(!(state.openings?.[actorId]?.until>s.time))
     for(const {path,stage,resonant} of methods)add('expose',{path,stage,resonant,description:descriptions.expose+' · '+path});
   }
  }
  rows.push(row);
 }
 return rows;
}

export function otherworldPlan(s,q){
 if(typeof q.targetId!=='string'||!q.targetId.startsWith('otherworld-')||q.intent!=='attempt'||q.inputs!=null||
    !own(s.actors,q.actorId)||own(s.targets,q.targetId))return;
 for(const row of otherworldEncounters(s,q.actorId)){
  const option=row.options.find(o=>o.targetId===q.targetId);
  if(!option)continue;
  const {actorId,subject,visitor,kind,description,seconds,stamina}=option;
  const t={location:s.actors[actorId].location,progress:0,
   physical:{effort:'none',...(stamina?{requires:['exertion']}:{})},
   context:{actorId,description,seconds,cost:0,uses:1,
    requiresKnowledge:actorId===visitor&&kind!=='trace'?[discovery(visitor,subject)]:[],
    successFacts:[]}};
  return {option,target:t};
 }
}
function invalid(){throw Error('invalid otherworld encounter');}
function apply(rows,x,revision){
 const {subject:id,visitor:v,kind,at}=x;
 const r=rows[id]??={discoveries:{}};
 const prior=r.accords?.[v];
 if(r.released||kind!=='trace'&&!r.discoveries[v])invalid();
 switch(kind){
  case 'trace':
   if(r.discoveries[v]||x.fact!==discovery(v,id))invalid();
   r.discoveries[v]={fact:x.fact,path:x.path,revision};break;
  case 'bargain':
   (r.accords??={})[v]={revision,until:at+duration.bargain};
   if(r.openings)delete r.openings[v];
   if(r.shelters)delete r.shelters[v];
   break;
  case 'withdraw':
   if(!prior)invalid();
   delete r.accords[v];if(r.shelters)delete r.shelters[v];break;
  case 'expose':
   (r.openings??={})[v]={revision,path:x.path,until:at+duration.expose};break;
  default:
   if(!prior||prior.until<=at)invalid();
   if(kind==='shelter')(r.shelters??={})[v]={revision,until:Math.min(at+duration.shelter,prior.until)};
   else if(kind==='restore'){
    if(r.restored)invalid();
    r.restored=true;r.restorer=v;
   }else if(kind==='release'){
    r.released=true;r.departedAt=at;
    delete r.openings;delete r.shelters;delete r.accords;
   }else if(kind!=='listen')invalid();
 }
}
export function settleOtherworld(s,o,r){
 const {actorId,subject,visitor,kind,noStamina,targetId}=o;
 const x={actorId,subject,visitor,kind,targetId,noStamina,at:s.time};
 if(o.path)Object.assign(x,{path:o.path,stage:o.stage,resonant:o.resonant});
 if(!r.success)return x;
 const p=otherworldOrigin(s,subject),b=s.actors[subject];
 if(kind==='trace'){
  const fact=discovery(visitor,subject);
  const entityId=s.world.facts[s.spirits?.[subject]?.fact]?.entityId??b.wildlife.species;
  s.world.facts[fact]={entityId,text:p.sign+' '+p.anchor+' — '+p.need,kind:'fact',discovery:'resolved',revision:s.revision};
  s.actors[visitor].knowledge.push(fact);
  x.fact=fact;x.anchor=p.anchor;x.need=p.need;
  r.discovery??={learned:[]};
  r.discovery.learned.push(fact);
 }
 if(kind==='listen'){
  const k=localCustom(s,subject);
  if(!k||s.actors[visitor].knowledge.includes(k))invalid();
  s.actors[visitor].knowledge.push(k);
  x.fact=k;r.discovery??={learned:[]};r.discovery.learned.push(k);
 }
 if(kind==='release'){
  removeWildDeparture(s,subject);
  b.location=departure(subject);
 }
 apply(s.otherworld??={},x,s.revision);
 if(duration[kind])x.until=kind==='shelter'?s.otherworld[subject].shelters[visitor].until:s.time+duration[kind];
 if(kind==='shelter')x.gift=shelterGift(p.kind).name;
 return x;
}
export function otherworldBarrier(s,q,t){
 if(!s.otherworld)return;
 const id=q.actorId,combat=t.combat;
 if(s.otherworld[id]?.released)return 'body-absent';
 for(const other of combat?.opponents??[combat?.opponent]){
  if(!other)continue;
  if(s.otherworld[other]?.released)return 'body-absent';
  if(otherworldAccord(s,id,other)||otherworldAccord(s,other,id))return 'personal-truce';
 }
 if(s.otherworld[t.social?.npc]?.released||s.otherworld[t.goods?.carcass?.actor]?.released)return 'body-absent';
}
export function validateOtherworld(s,results,absent){
 if(!results.length&&!own(s,'otherworld')&&!absent.size)return;
 const rows={};
 results.sort((a,b)=>a.revision-b.revision);
 for(const r of results){
  const x=r.otherworld,{actorId,subject,visitor,kind,targetId,at}=x??{},t=s.targets[targetId];
  const c=t?.context,p=otherworldOrigin(s,subject);
  if(!p||!own(s.actors,visitor)||visitor===subject||actorId!==visitor&&actorId!==subject||
     (kind!=='withdraw'&&actorId!==(kind==='shelter'?subject:visitor))||
     !Number.isSafeInteger(at)||at<r.elapsed||at>s.time||!c||c.actorId!==actorId||
     typeof x.noStamina!=='boolean'||target(r.revision-1,x)!==targetId||c.uses!==0||
     t.progress!==Number(r.success)||r.roll!==null||r.possessedAction)invalid();
  const quote=price(x);
  if(!quote||c.cost!==0||r.manaDelta!==-quote.cost||quote.seconds!==c.seconds||
     r.elapsed!==quote.seconds||(r.staminaDelta??0)!==-quote.stamina)invalid();
  if(['trace','expose'].includes(kind)){
   if(!otherworldPrice(x.path,x.stage)||x.resonant!==p.paths.includes(x.path))invalid();
  }else if(x.path!==undefined)invalid();
  if(!r.success)continue;
  if(kind==='trace'){
   const f=s.world.facts[x.fact];
   if(f?.kind!=='fact'||f.discovery!=='resolved'||f.revision!==r.revision||!r.discovery?.learned?.includes(x.fact)||
      !s.actors[actorId].knowledge.includes(x.fact)||x.anchor!==p.anchor||x.need!==p.need||
      f.text!==p.sign+' '+p.anchor+' — '+p.need)invalid();
  }
  if(kind==='listen'&&(x.fact!=='fact-culture-'+subject||!s.actors[subject].knowledge.includes(x.fact)||
     !s.actors[visitor].knowledge.includes(x.fact)||!r.discovery?.learned.includes(x.fact)))invalid();
  if(kind==='shelter'&&x.gift!==shelterGift(p.kind).name)invalid();
  if(kind==='restore'&&(!p.restore||s.spirits?.[subject])||kind==='release'&&(!p.release||!s.actors[subject].wildlife||s.spirits?.[subject]))invalid();
  apply(rows,x,r.revision);
  if(duration[kind]&&x.until!==(kind==='shelter'?rows[subject].shelters[visitor].until:at+duration[kind]))invalid();
  if(kind==='release'&&(!absent.delete(subject)||s.actors[subject].location!==departure(subject)))invalid();
 }
 if(!isDeepStrictEqual(rows,own(s,'otherworld')?s.otherworld:{}))invalid();
}
