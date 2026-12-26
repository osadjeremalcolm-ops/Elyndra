// A seed permits contact across realms. It conveys neither rank nor a
// permanent licence to use the bearer. The body still owns every action.
import {isDeepStrictEqual} from 'node:util';
import {divineSeed} from './people-origins.mjs';
import {nativeAttainments} from './ancestry-evidence.mjs';
import {beastBand} from './beast-ranks.mjs';
import {drawD20} from './contextual-checks.mjs';
const peaks={martial:24,arcane:20,soul:18,runic:16,dimensional:19,transmutation:17,covenant:15,mysticism:18};
const terms={
 request:[10,1,'Ask to guard through the seed'],decline:[2,0,'Refuse the request'],
 permit:[3,0,'Allow a single guard'],compact:[30,0,'Agree to lend a guard when called for one day'],
 withdraw:[2,0,'Withdraw permission'],direct:[2,4,'Call on the agreed guard'],
 compel:[3,40,'Contest command of the body'],resist:[1,0,'Break the god’s hold'],
 relinquish:[1,0,'Give up the hold'],
 honour:[10,1,'Honour the refusal and renounce compulsion for a day'],
 censure:[10,1,'Condemn the resistance as heresy and suspend willing service']
};
const byGod=new Set(['request','direct','compel','relinquish','honour','censure']);
const invalid=()=>{throw Error('invalid seed influence')};
const policy=gap=>gap>=6?'coercible':gap<=-6?'permission':'negotiable';
export function seedStrength(s,g,b){
 // A spirit's axis identifies its compatible nexus, not a power level.
 // Only completed forms count, on the same scale as beast ascents.
 let forms=0;
 for(let x=s.covenant?.[b]?.spiritForm;x&&forms<5;x=x.prior)forms++;
 const god=2*(s.divineFirmaments?.[g]?.proofs?.length??0);
 const bearer=Math.min(32,Math.max(0,beastBand(s,b)*6,forms*6,
   ...nativeAttainments(s,b).map(x=>Math.round(32*x.stage/peaks[x.path]))));
 return {god,bearer,mode:policy(god-bearer)};
}
function available(row,mode,at){
 const a=[];
 if(row.hold?.until>at)return ['resist','relinquish'];
 if(row.judgement==='open')a.push('honour','censure');
 if(row.request>at){
  a.push('decline','permit');
  if(mode==='negotiable')a.push('compact');
 }else if(row.permit>at||row.compact>at){
  a.push('withdraw');
  if(row.permit>at||mode!=='permission')a.push('direct');
 }else if(!(row.censure>at))a.push('request');
 if(mode==='coercible'&&!(row.cooldown>at))a.push('compel');
 return a;
}
const alive=(s,id)=>s.actors[id]?.living?.health.hp>0&&!s.lifecycles?.[id]?.death&&
 !s.reincarnations?.[id]&&!s.otherworld?.[id]?.released&&!s.actors[id].location.startsWith('absent-');
function linked(s,key){
 const p=s.targets[key]?.patronage;
 return p?.kind==='offer-seed'&&alive(s,p.patron)&&alive(s,p.recipient)&&divineSeed(s,p.recipient)?.offer===key;
}
export function seedInfluence(s,id){
 const bonds=[],options=[];
 for(const key of Object.keys(s.divineSeeds??{})){
  const {patron:g,recipient:b}=s.targets[key].patronage;
  if(id!==g&&id!==b||!linked(s,key))continue;
  const power=seedStrength(s,g,b),row=s.seedInfluence?.[key]??{};
  const held=s.actors[b].possession?.offer===key;
  const bond={offer:key,patron:g,recipient:b,...power};
  if(row.judgement)bond.judgement=row.judgement;
  if(held)bond.control={...row.hold,inputs:{possession:key}};
  for(const k of ['permit','compact','cooldown','request','censure'])if(row[k]>s.time)bond[k]=row[k];
  bonds.push(bond);
  if(!held&&(s.actors[b].possession||s.actors[g].possession||
     Object.values(s.actors).some(a=>[b,g].includes(a.possession?.director))))continue;
  for(const verb of available(row,power.mode,s.time)){
   const [seconds,deuSpent,description]=terms[verb];
   if((byGod.has(verb)?g:b)!==id||deuSpent>(s.divineFirmaments?.[g]?.deu??0)||
      !Number.isSafeInteger(s.time+seconds+86400))continue;
   if(['permit','compact','direct','decline'].includes(verb)&&
     !available(row,power.mode,s.time+seconds).includes(verb))continue;
   options.push({kind:'seed-'+verb,subject:key,seconds,cost:0,stamina:0,deuSpent,description,...power});
  }
 }
 return bonds.length?{options,bonds}:{options};
}
function contest(s,verb,row,god,bearer){
 // A tie leaves the body to its owner. Repeated resistance weakens
 // coercion. A voluntary licence can always be cancelled directly.
 const bonus=verb==='resist'?8*(1+row.hold.attempts):0;
 const certain=Math.abs(god-bearer-bonus)>=20;
 const divineRoll=certain?null:drawD20(s,true),mortalRoll=certain?null:drawD20(s,true);
 return {divineRoll,mortalRoll,bonus,won:god+divineRoll>bearer+bonus+mortalRoll};
}
function transition(row,x,revision,seconds){
 const {kind,at,god,bearer,mode,contest:c}=x,v=kind.slice(5);
 if(!Object.hasOwn(terms,v)||terms[v][0]!==seconds||terms[v][1]!==x.deuSpent||
   ![god,bearer].every(n=>Number.isSafeInteger(n)&&n>=0&&n<=32)||mode!==policy(god-bearer)||
   !available(row,mode,at-seconds).includes(v))invalid();
 const fight=v==='compel'||v==='resist'&&row.hold.forced;
 if(fight){
  const bonus=v==='resist'?8*(1+row.hold.attempts):0;
  const certain=Math.abs(god-bearer-bonus)>=20;
  if(!c||c.bonus!==bonus||![c.divineRoll,c.mortalRoll].every(n=>certain?n===null:Number.isInteger(n)&&n>=1&&n<=20)||
     c.won!==(god+c.divineRoll>bearer+bonus+c.mortalRoll))invalid();
 }else if(c!==undefined)invalid();
 if(v==='request')row.request=at+600;
 if(v==='honour'||v==='censure'){
  row.judgement=v;
  if(v==='honour'){row.cooldown=at+86400;delete row.censure;}
  else{
   row.censure=at+86400;
   delete row.request;delete row.compact;delete row.permit;
  }
 }
 if(v==='resist'&&row.hold.forced)row.judgement='open';
 if(['decline','compact','permit'].includes(v)){
  if(at>=row.request)invalid();
  delete row.request;
  if(v!=='decline')row[v]=at+(v==='compact'?86400:90);
 }
 if(v==='withdraw'||v==='compel'){delete row.request;delete row.permit;delete row.compact;}
 if(v==='compel')row.cooldown=at+3600;
 if(v==='direct'&&!(row.permit>at||row.compact>at&&mode!=='permission'))invalid();
 if(v==='direct'||v==='compel'&&c.won){
  delete row.permit;
  row.hold={revision,until:at+30,forced:v==='compel',attempts:0,guard:'seed-guard-'+revision};
 }
 if(v==='relinquish'||v==='resist'&&(!c?.won||at>=row.hold.until)){
  delete row.hold;
  if(v==='resist')delete row.compact;
 }else if(v==='resist')row.hold.attempts++;
}
function control(s,key,h){
 return {offer:key,director:s.targets[key].patronage.patron,until:h.until,revision:h.revision};
}
const permitted=(t,b,h,id)=>t?.context?.actorId===b&&t.context.seconds<=10&&
 (h.guard===id&&t.combat?.kind==='guard'||h.forced&&!id.startsWith('seed-guard-')&&
  ['strike','reposition','guard'].includes(t.combat?.kind)&&
  Object.keys(t.context).every(k=>['actorId','description','seconds','uses','dc','cost','requiresKnowledge','successFacts'].includes(k))&&
  t.context.successFacts.length===0&&Object.keys(t).every(k=>['location','progress','context','combat','physical'].includes(k)));
export function seedAllows(s,b,g,key,id){
 const h=s.seedInfluence?.[key]?.hold,p=s.actors[b]?.possession,t=s.targets[id];
 return !!h&&p?.offer===key&&p.director===g&&linked(s,key)&&permitted(t,b,h,id)&&
   t.context.seconds+s.time<=h.until;
}
export function settleInfluence(s,o){
 const {subject:key,kind,deuSpent,god,bearer,mode}=o,{recipient:b,patron:g}=s.targets[key].patronage;
 const row=(s.seedInfluence??={})[key]??={},verb=kind.slice(5);
 const x={god,bearer,mode,deuSpent};
 if(deuSpent){
  const firm=s.divineFirmaments[g];
  x.reserveBefore=firm.deu;firm.deu-=deuSpent;x.reserveAfter=firm.deu;
 }
 if(verb==='compel'||verb==='resist'&&row.hold.forced)x.contest=contest(s,verb,row,god,bearer);
 transition(row,{...o,...x,at:s.time},s.revision,o.seconds);
 const h=row.hold;
 if(h?.revision===s.revision){
  if(Object.hasOwn(s.targets,h.guard))invalid();
  s.actors[b].possession=control(s,key,h);
  s.targets[h.guard]={location:s.actors[b].location,progress:0,
   context:{actorId:b,description:'Brace through the divine seed',dc:1,cost:1,seconds:2,uses:1,requiresKnowledge:[],successFacts:[]},
   combat:{kind:'guard',mode:'brace'}};
 }
 if(!h&&s.actors[b].possession?.offer===key)delete s.actors[b].possession;
 if(h?.until>s.time)x.until=h.until;
 return x;
}
export function clearSeedHolds(s,order){
 if(order?.seed)delete s.seedInfluence[order.offer].hold;
 if(!s.seedInfluence)return;
 for(const a of Object.values(s.actors)){
  const k=a.possession?.offer;
  if(k&&s.seedInfluence[k]&&(!(s.seedInfluence[k].hold?.until>s.time)||!linked(s,k)))delete a.possession;
 }
}
export function validateInfluence(s,results){
 const rows={};
 for(const r of results){
  const d=r.possessedAction;
  if(d?.seed===true){
   const h=rows[d.offer]?.hold,p=s.targets[d.offer]?.patronage;
   if(!h||p?.recipient!==d.body||p.patron!==d.director||!Number.isSafeInteger(d.at)||
      d.at>h.until||d.at-r.elapsed<h.until-30||d.at>s.time||!r.combat||
      !permitted(s.targets[d.action],d.body,h,d.action)||(r.npcAction&&d.action!==r.npcAction.targetId))invalid();
   delete rows[d.offer].hold;
  }
  const x=r.faith;
  if(!x?.kind.startsWith('seed-'))continue;
  const {subject:k,actorId:id,deuSpent}=x,p=s.targets[k]?.patronage;
  if(p?.kind!=='offer-seed'||!['accepted','revoked'].includes(s.divineSeeds?.[k])||
    (byGod.has(x.kind.slice(5))?p.patron:p.recipient)!==id||r.manaDelta||r.staminaDelta||
    deuSpent&&(!Number.isSafeInteger(x.reserveAfter)||x.reserveAfter<0||x.reserveBefore-x.reserveAfter!==deuSpent))invalid();
  const row=rows[k]??={};
  transition(row,x,r.revision,r.elapsed);
  if(x.until!==(row.hold?.until>x.at?row.hold.until:undefined))invalid();
 }
 if(!isDeepStrictEqual(rows,s.seedInfluence??{}))invalid();
 const expected=new Map();
 for(const [k,row] of Object.entries(rows)){
  if(!(row.hold?.until>s.time)||!linked(s,k))continue;
  const guard=s.targets[row.hold.guard];
  if(guard?.combat?.kind!=='guard'||guard.context?.actorId!==s.targets[k].patronage.recipient)invalid();
  const b=s.targets[k].patronage.recipient;
  expected.set(b,control(s,k,row.hold));
  if(!isDeepStrictEqual(s.actors[b].possession,expected.get(b)))invalid();
 }
 for(const [b,a] of Object.entries(s.actors))if(a.possession&&s.targets[a.possession.offer]?.patronage?.kind==='offer-seed'&&!expected.has(b))invalid();
}
