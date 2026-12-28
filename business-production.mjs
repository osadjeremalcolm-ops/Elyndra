// A production order uses one paid professional shift and the employer's
// own stock. The profession action already owns time, pay and the skill roll.
import {prepareRecipeBatch,applyRecipeBatch} from './goods.mjs';
import {spendOrdinaryUse} from './crafted-equipment.mjs';
import {ordinaryIntegrity} from './item-functions.mjs';
import {storageProfile} from './storage-items.mjs';
import {annihilatedLocation} from './world-scope.mjs';

const own=(o,k)=>!!o&&Object.hasOwn(o,k);
const record=x=>x!==null&&typeof x==='object'&&!Array.isArray(x);
const only=(o,keys)=>record(o)&&Object.keys(o).every(k=>keys.includes(k));
const positive=n=>Number.isSafeInteger(n)&&n>0;
const firms=s=>s.economy?.circulation?.enterprises;
const terms=['kind','profession','employer','wage','fee','cost','seconds','uses','dc','cp','reputation',
 'minimumCP','requiresSkills','requiresQualifications','requiresKnowledge','skill','development','minimumMastery','specialisation',
 'minimumReputation','recognition','premium'];

function ordinary(s,id,tool=false){
 const item=s.goods.items[id];
 return only(item,['name','kind','material','functionalProperties'])&&
  (tool?item.kind==='tool':['material','food','tool'].includes(item.kind)&&!ordinaryIntegrity(s,id))&&
  !storageProfile(s,id);
}

function validateOrder(s,id,x){
 const t=s.targets[id],p=t?.profession,owner=p?.employer,business=s.world?.entities?.[owner];
 if(!only(x,['recipe','limit'])||typeof x.recipe!=='string'||!own(s.goods?.recipes,x.recipe)||!positive(x.limit)||
    !own(s.targets,id)||!only(t,['location','profession','progress'])||!only(p,terms)||
    p.kind!=='work'||!positive(p.wage)||p.fee||!positive(p.dc)||!(p.requiresSkills?.length||p.skill||p.development?.skills?.length)||
    !own(firms(s)?.firms,owner)||!own(s.goods.stocks,owner)||!own(s.economy.balances,owner)||s.actors[owner]||s.organisations?.[owner]||
    s.civilianSettlements?.[owner]||s.militaryDepots?.[owner]||s.genesisSites?.[owner]||s.dimensionalPockets?.[owner]||
    s.runicArtifacts?.[owner]?.enterprise||!['market','shop','site','business'].includes(business?.kind)||
    !business.links?.some(l=>l.kind==='entity'&&l.id===t.location))throw Error('invalid paid production order');
 // Leave individual designs, specialised medicine, commissioned creations
 // and their protected tools entirely to their existing owners.
 const r=s.goods.recipes[x.recipe],outputs=Object.keys(r.outputs),item=outputs[0];
 if(!only(r,['inputs','outputs','failure','tools','credential','manual'])||outputs.length!==1||
    !positive(r.outputs[item])||r.outputs[item]>x.limit||!ordinary(s,item)||own(r.inputs,item)||own(r.tools,item)||
    !Object.keys(r.inputs).length||Object.keys(r.inputs).some(k=>!ordinary(s,k)||own(r.tools,k))||
    Object.keys(r.tools).some(k=>!ordinary(s,k,true))||
    Object.values(s.goods.recipes).some(d=>d.creation&&own(d.outputs,item)))throw Error('invalid production recipe');
}

export function installProduction(s,orders){
 if(orders===undefined)return;
 const registry=firms(s)?.production;
 if(!record(orders)||!record(registry))throw Error('invalid production orders');
 for(const [id,order] of Object.entries(orders)){
  if(own(registry,id))throw Error('duplicate production order');
  validateOrder(s,id,order);
 }
 Object.assign(registry,structuredClone(orders));
}

export function validateProduction(s){
 const e=firms(s);
 if(!e)return;
 if(!record(e.production))throw Error('invalid production orders');
 for(const [id,x] of Object.entries(e.production))validateOrder(s,id,x);
}

// Called only on a successfully settled paid shift. Stock and know-how
// must already exist at the start. Missing inputs leave the job's ordinary
// service intact, with no inventory change or automatic future output.
export function produceAtWork(s,n,q){
 const order=firms(s)?.production?.[q.targetId];
 if(!order||q.intent!=='work')return;
 const t=s.targets[q.targetId],p=t.profession,owner=p.employer,worker=q.actorId;
 if(!p.uses||n.targets[q.targetId].profession.uses!==p.uses-1||
    s.actors[worker]?.location!==t.location||annihilatedLocation(n,t.location)||
    p.requiresKnowledge?.some(f=>!s.actors[worker].knowledge.includes(f)))return;
 const r=s.goods.recipes[order.recipe],[[item,quantity]]=Object.entries(r.outputs);
 const stock=s.goods.stocks[owner],current=n.goods.stocks[owner];
 if((stock[item]??0)>order.limit-quantity||
    [item,...Object.keys(r.inputs),...Object.keys(r.tools)].some(k=>stock[k]!==current[k]))return;
 const plan=prepareRecipeBatch(s,worker,order.recipe,1,owner);
 if(plan.reason)return;
 applyRecipeBatch(n,worker,plan,true,owner);
 for(const k of Object.keys(r.tools))spendOrdinaryUse(n,k);
 return {item,quantity};
}
