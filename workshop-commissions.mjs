import {targetEntries,receiptAtRevision} from './validation-targets.mjs';
import {deceased} from './lifecycle.mjs';
import {validRecognition,meetsRecognition,meetsProfessionalRequirements,hasCredential,languageReady} from './professions.mjs';
import {creationProfessionalRequirements} from './material-creation.mjs';
import {nativeCreationReady} from './creation-convergence.mjs';
import {writingCapability} from './contextual-checks.mjs';

// A local commission authorises a fixed price. Only the maker's own craft
// action can spend stock, supply a finished piece and settle the account.
const own=(o,k)=>!!o&&Object.hasOwn(o,k);
const rec=x=>x!==null&&typeof x==='object'&&!Array.isArray(x);
const only=(o,ks)=>rec(o)&&Object.keys(o).every(k=>ks.includes(k));
const positive=x=>Number.isSafeInteger(x)&&x>0;
const party=(s,a)=>typeof a==='string'&&!!s.actors[a]?.living&&own(s.economy?.balances,a)&&own(s.goods.stocks,a);
const local=(s,a,loc)=>s.actors[a]?.living?.health.hp>0&&!deceased(s,a)&&s.actors[a].location===loc;
function definition(s,id){
 const t=s.targets[id],p=t?.goods;
 return p?.kind==='commission'?{t,p,work:s.targets[p.commission?.work]}:null;
}
function terms(s,id){
 const {work,price,minimumQuality=1,maker}=s.targets[id].goods.commission;
 return {id,work,price,minimumQuality,...(maker?{maker,independent:true}:{})};
}
function invalid(){throw Error('invalid workshop commission');}
export function validateCommissions(s){
 for(const [id,t] of targetEntries(s)){
  const p=t.goods;if(!p)continue;
  if(p.kind==='commission'){
   const c=p.commission,w=s.targets[c?.work],g=w?.goods,r=s.goods?.recipes[g?.recipe];
   if(!only(c,['work','price','minimumQuality','maker','recognition','reputation'])||
      c.minimumQuality!==undefined&&(!positive(c.minimumQuality)||c.minimumQuality>100)||
      typeof c.work!=='string'||!positive(c.price)||g?.kind!=='craft'||g.order!==id||w.location!==t.location||
      !r?.creation||r.creation.process||r.creation.facility||p.dc!==0||p.uses>1||t.affiliation||
      ['institution','item','vendor','recipe','quantity','price','order'].some(k=>own(p,k)))invalid();
   if(g.institution){
    if(own(c,'maker'))invalid();
   }else if(own(w,'affiliation')||!party(s,c.maker))invalid();
   const d=s.economy?.professions[r.creation.profession];
   if(own(c,'recognition')&&(!d||!validRecognition(d,c.recognition,s))||
      own(c,'reputation')&&(!d||!Number.isSafeInteger(c.reputation)||c.reputation<0||c.reputation>100))invalid();
  }else if(own(p,'commission'))invalid();
  if(p.kind==='cancel-commission'||own(p,'order')){
   const d=definition(s,p.order);
   if(typeof p.order!=='string'||!d||t.location!==d.t.location||
     !(p.kind==='craft'&&d.p.commission?.work===id||p.kind==='cancel-commission'&&p.dc===0&&!t.affiliation&&
       !['institution','item','vendor','recipe','quantity','price'].some(k=>own(p,k))))invalid();
  }
 }
 const ledger=s.goods?.commissions;if(ledger===undefined)return;
 if(!rec(ledger))invalid();
 const delivered=new Set();
 for(const [id,x] of Object.entries(ledger)){
  const d=definition(s,id),c=d?.p.commission;
  if(!d||!only(x,['customer','placed','status','item','maker','completed'])||!party(s,x.customer)||
     x.customer===c.maker||!positive(x.placed)||x.placed>s.revision||!['open','cancelled','complete'].includes(x.status)||d.p.uses!==0)invalid();
  // Legacy guild placements predate quoted terms on the receipt. For a
  // named maker the buyer's original authorisation also fixes the payee.
  const placement=receiptAtRevision(s,x.placed),placed=placement?.inventory?.commission;
  if(c.maker||own(placed,'price')){
   if(!placement?.success||placement.inventory?.kind!=='commission'||placed?.status!=='open'||placed.customer!==x.customer||
      Object.entries(terms(s,id)).some(([k,v])=>placed[k]!==v))invalid();
  }
  if(x.status==='complete'){
   const cr=s.goods.items[x.item]?.creationRecord,work=d.work.goods;
   const result=receiptAtRevision(s,x.completed),sale=result?.inventory?.commission;
   if(!cr||cr.design!==work.recipe||cr.maker!==x.maker||cr.institution!==work.institution?.id||
      cr.quality<(c.minimumQuality??1)||x.maker===x.customer||c.maker&&x.maker!==c.maker||
      cr.revision!==x.completed||x.completed<=x.placed||delivered.has(x.item)||
      !result?.success||result.inventory?.kind!=='craft'||sale?.id!==id||sale.price!==c.price||Object.keys(x).some(k=>x[k]!==sale[k]))invalid();
   delivered.add(x.item);
  }else if(['item','maker','completed'].some(k=>own(x,k)))invalid();
 }
}

// Check professional eligibility without reserving stock, applying wear,
// exposing the maker's private inventory or committing them to the job.
function eligibility(s,c,worker,placing=false){
 const work=s.targets[c.work].goods,r=s.goods.recipes[work.recipe],d=r.creation,a=s.actors[worker];
 if(!meetsRecognition(s,worker,d.profession,c.recognition))return 'professional-recognition';
 if(!c.maker)return;
 // Commercial orders retain explicit credentials. The normal craft planner
 // handles the remaining design requirements when a worker actually acts.
 if(r.credential&&!hasCredential(a,r.credential))return 'professional-capability';
 if(!placing)return;
 const requirements=creationProfessionalRequirements(s,d),m=d.manuscript;
 if(requirements&&!meetsProfessionalRequirements(s,worker,requirements)||
    work.requiresKnowledge?.some(k=>!a.knowledge.includes(k))||r.manual&&!a.knowledge.includes(r.manual)||
    m&&([...m.facts,...m.requiresKnowledge].some(k=>!a.knowledge.includes(k))||!languageReady(a,m.language))||
    m?.stationery&&writingCapability(s,worker).reason||!nativeCreationReady(s,worker,d))return 'professional-capability';
}
export function prepareCommission(s,q,t){
 const p=t.goods,a=q.actorId;
 if(!party(s,a))return {reason:'inventory-unavailable'};
 if(!local(s,a,t.location))return {reason:'commission-unavailable'};
 if(p.kind==='commission'){
  const c=p.commission;
  if(s.goods.commissions?.[q.targetId]||!s.targets[c.work].goods.uses||c.maker===a||
     c.maker&&!local(s,c.maker,t.location))return {reason:'commission-unavailable'};
  if(s.economy.balances[a]<c.price)return {reason:'funds'};
  if(c.maker){
   const reason=eligibility(s,c,c.maker,true);
   if(reason)return {reason};
  }
  return {commissionAction:{kind:p.kind,id:q.targetId,customer:a}};
 }
 const x=s.goods.commissions?.[p.order];
 if(x?.status!=='open'||x.customer!==a)return {reason:'commission-unavailable'};
 return {commissionAction:{kind:p.kind,id:p.order,customer:a}};
}
export function prepareCommissionSale(s,q,t){
 const p=t.goods;if(p.order===undefined)return null;
 const c=definition(s,p.order).p.commission,x=s.goods.commissions?.[p.order],worker=q.actorId;
 if(x?.status!=='open'||x.customer===worker||c.maker&&worker!==c.maker||
    !local(s,worker,t.location)||!local(s,x.customer,t.location))return {reason:'commission-unavailable'};
 const reason=eligibility(s,c,worker);if(reason)return {reason};
 const b=s.economy.balances,org=p.institution?.id,pay=p.institution?.wage??c.price;
 if(b[x.customer]<c.price||!Number.isSafeInteger(b[worker]+pay)||
    org&&(b[org]<pay||!Number.isSafeInteger(b[org]-pay+c.price)))return {reason:'funds'};
 const profession=s.goods.recipes[p.recipe].creation.profession;
 return {...terms(s,p.order),customer:x.customer,pay,profession,reputation:c.reputation??0};
}
export function applyCommissionAction(s,plan){
 const {kind,id,customer}=plan;
 const ledger=s.goods.commissions??={};
 if(kind==='commission')ledger[id]={customer,placed:s.revision,status:'open'};else ledger[id].status='cancelled';
 return {...terms(s,id),...ledger[id],customerCoinDelta:0,makerCoinDelta:0};
}
export function settleCommission(s,q,plan,made,owner){
 const {id,customer,price,minimumQuality,pay,profession}=plan;
 const x=s.goods.commissions[id],agreed=terms(s,id);
 if(!made?.key||made.record.quality<minimumQuality)return {...agreed,...x,customerCoinDelta:0,
  makerCoinDelta:made?.key&&owner!==q.actorId?pay:0,...(made?.key?{declinedItem:made.key,quality:made.record.quality}:{})};
 s.economy.balances[customer]-=price;s.economy.balances[owner]+=price;
 s.goods.stocks[customer][made.key]=made.quantity;
 Object.assign(x,{status:'complete',item:made.key,maker:q.actorId,completed:s.revision});
 const career=s.actors[q.actorId].career?.[profession],before=career?.reputation;
 if(career)career.reputation=Math.min(100,before+plan.reputation);
 return {...agreed,...x,customerCoinDelta:-price,makerCoinDelta:pay,
  ...(career?{profession,reputation:career.reputation,reputationDelta:career.reputation-before}:{})};
}
export function commissionView(s,a){
 const orders=Object.entries(s.goods?.commissions??{}).filter(([id,x])=>{
  if(x.customer===a)return true;
  const d=definition(s,id);
  if(d.p.commission.maker)return d.p.commission.maker===a;
  const o=s.organisations[d.work.goods.institution.id],role=o.members[a]?.role;
  return d.work.affiliation.roles.includes(role);
 }).map(([id,x])=>({...terms(s,id),...x}));
 return orders.length?{commissions:orders}:{};
}
