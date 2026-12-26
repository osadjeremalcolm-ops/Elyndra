// Both governments must assent. A changed rate first applies to an
// unaccrued term, with the original due dates and all receipts intact.
import {estateLedger,estateOfficer,estateFunds} from './estate-charters.mjs';
import {reliefView} from './estate-relief.mjs';
const day=86400,window=14*day,seconds=300;
const motions=['reduce-dues','increase-dues','accept-dues','refuse-dues'];
const own=(x,k)=>Object.hasOwn(x,k);
const authorised=(s,id,l,side)=>estateOfficer(s,id,l,side)&&estateOfficer(s,id,l,side,'appoint');
export function validTerms(q){
 const x=q.inputs;
 return q.intent==='enterprise'&&motions.includes(x?.kind)&&typeof x.province==='string'&&
  /^[a-zA-Z0-9_-]{1,80}$/.test(x.province)&&!['__proto__','constructor','prototype'].includes(x.province)&&Object.keys(x).length===2;
}
export function offerView(s,l){
 const g=l.grant,p=g.amendment;
 if(!p||!l.active||l.due||l.settled!==g.lastOffer||reliefView(s,l))return;
 const remainingSeconds=window+p.opened-l.elapsed;
 if(remainingSeconds>0)return {from:p.side,rate:g.amount+(p.side==='house'?-1:1),remainingSeconds};
}
function plan(s,id,l,kind,duration=seconds){
 if(!l?.active||!l.settled||l.due||reliefView(s,l))return;
 const g=l.grant,p=offerView(s,l),name=s.world.entities[l.house].name;
 const base={kind,province:l.province,term:l.settled+1,coinDelta:0,action:{seconds,cost:0,dc:0}};
 if(kind==='increase-dues'||kind==='reduce-dues'){
  const up=kind==='increase-dues',side=up?'liege':'house',rate=g.amount+(up?1:-1);
  if(g.lastOffer===l.settled||l.next<=window+duration||rate<1||rate>1000000||!authorised(s,id,l,side))return;
  return {...base,rate,side,summary:'Propose '+rate+' copper per term for '+name};
 }
 if(!p||p.remainingSeconds<=duration||id===g.amendment.by||
    !authorised(s,id,l,p.from==='liege'?'house':'liege'))return;
 const verb=kind==='accept-dues'?'Accept':'Refuse';
 return {...base,rate:p.rate,opened:g.amendment.opened,summary:verb+' '+p.rate+' copper per term for '+name};
}
export function prepareTerms(s,q){
 const x=q.inputs;
 return validTerms(q)&&plan(s,q.actorId,estateLedger(s,x.province),x.kind)||{reason:'estate-unavailable'};
}
export function applyTerms(n,q,p){
 const {kind,province}=q.inputs,l=estateLedger(n,province),r=plan(n,q.actorId,l,kind,0);
 if(!r||['rate','side','term','opened','kind','province'].some(k=>p[k]!==r[k]))throw Error('stale estate amendment');
 const g=l.grant;
 if(r.side){
  g.lastOffer=l.settled;g.amendment={side:r.side,by:q.actorId,opened:l.elapsed};
 }else{
  if(kind==='accept-dues')g.amount=r.rate;
  delete g.amendment;
 }
 return {kind,province,rate:r.rate,term:r.term,name:r.summary,coinDelta:0};
}
export function termChoices(s,id,l,auto){
 if(!l.settled||l.due)return [];
 const options=motions.filter(k=>plan(s,id,l,k)).map(kind=>({kind,province:l.province}));
 if(!auto||!options.length)return options;
 const t=s.actors[id].agency.personality,g=l.grant,p=offerView(s,l);
 const find=kind=>options.filter(o=>o.kind===kind);
 if(!p){
  // An officer can initiate on their own finances. Neither office
  // reads the other's reserves to decide whether to make an offer.
  if(options[0].kind==='reduce-dues')
   return estateFunds(s,l.house)<4*g.amount&&t.caution>=45?options:[];
  return estateFunds(s,l.liege)<4*g.amount&&t.ambition>t.compassion?options:[];
 }
 const accept=p.from==='house'?t.compassion>=55&&estateFunds(s,l.liege)>=4*g.amount:
  t.diligence>t.caution&&estateFunds(s,l.house)>=8*p.rate;
 return find(accept?'accept-dues':'refuse-dues');
}
export function validateTerms(s,l){
 const g=l.grant,p=g.amendment;
 if(own(g,'lastOffer')&&(!Number.isSafeInteger(g.lastOffer)||g.lastOffer<1||g.lastOffer>l.settled))
  throw Error('invalid estate amendment term');
 if(!own(g,'amendment'))return;
 const start=(g.firstDays+(g.lastOffer-1)*g.termDays)*day;
 if(!own(g,'lastOffer')||!p||typeof p!=='object'||Array.isArray(p)||Object.keys(p).length!==3||
    !['house','liege'].includes(p.side)||typeof p.by!=='string'||!own(s.actors,p.by)||
    !Number.isSafeInteger(p.opened)||p.opened<start+seconds||p.opened>l.elapsed||p.opened+window>=start+g.termDays*day||
    (p.side==='house'?g.amount<=1:g.amount>=1000000))throw Error('invalid estate amendment');
}
