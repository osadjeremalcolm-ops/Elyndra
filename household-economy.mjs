import {readGroups} from './validation-targets.mjs';
import {familyDependents,prepareDirectChildSupport} from './families.mjs';
import {socialObligations,applyHouseholdSupport} from './dialogue.mjs';
import {racialAdultYears,needsFood} from './species.mjs';
import {activeJudicialCustody} from './justice.mjs';
import {activeControl,activeSurrender} from './combat.mjs';
import {annihilatedLocation} from './world-scope.mjs';
import {prepareGoods} from './goods.mjs';
import {absentBody} from './personal-manifestations.mjs';

const day=86400,max=Number.MAX_SAFE_INTEGER;
const enabled=s=>s.economy?.circulation?.version===1;
const purseHolder=(s,id)=>{
 const a=s.actors[id];
 return !!a?.living?.health.hp&&!a.wildlife&&!absentBody(a)&&!s.lifecycles?.[id]?.death&&Object.hasOwn(s.economy.balances,id);
};
const eligible=(s,id)=>purseHolder(s,id)&&s.actors[id].living.origin==='mortal'&&!s.spirits?.[id];
const adult=(s,id)=>{
 const l=s.lifecycles?.[id];
 return l&&BigInt(l.ageSeconds)+BigInt(s.time-l.registeredAt)>=BigInt(racialAdultYears(s.actors[id].living,s))*31536000n;
};
function dependents(s,id){
 // Most people have no recorded children. Avoid looking up a greeting
 // target (or surveying the whole market) on every ordinary actor turn.
 // During a grouped read, familyDependents already indexes guardians.
 if(!readGroups(s)&&!Object.values(s.kinship??{}).some(k=>k.parents.includes(id)||k.caregivers?.[id]))return [];
 return familyDependents(s,id).filter(({child})=>s.actors[child].location===s.actors[id].location);
}

// A working cash cushion, never a compulsory fee. One ordinary meal per
// dependent, two for oneself. Private debt is already owned by dialogue.
export function householdBudget(s,id){
 if(!enabled(s)||!purseHolder(s,id))return null;
 const n=s.actors[id].agency,household=eligible(s,id),children=household?dependents(s,id):[],coins=s.economy.balances[id];
 const debt=socialObligations(s,id).reduce((sum,x)=>x.borrower===id?Math.min(max,sum+x.amount):sum,0);
 // Divine and spirit traders can hold coins and owe debts without
 // inheriting a mortal's food budget, household or labour obligations.
 const upkeep=(household&&needsFood(s.actors[id].living,s)?2:0)+
  children.filter(({child})=>needsFood(s.actors[child].living,s)).length;
 const reserve=Math.min(max,Math.max(upkeep,n?.livelihood?.coinReserve??0)+debt);
 const goal=Math.min(max,reserve+upkeep+Math.floor((n?.personality?.caution??0)/30));
 return {reserve,goal,dependents:children.length,shortfall:Math.max(0,goal-coins),disposable:Math.max(0,coins-reserve)};
}
export function householdProvisionGoals(s,id){
 if(!enabled(s)||s.actors[id]?.controller!=='world'||!s.actors[id].agency||!eligible(s,id)||!adult(s,id))return [];
 const a=s.actors[id],g=s.goods,stock=g?.stocks?.[id];
 if(!stock)return [];
 const mouths=dependents(s,id).filter(({child})=>needsFood(s.actors[child].living,s)).length;
 if(!mouths)return [];
 const budget=householdBudget(s,id);
 if(!budget.disposable)return [];
 const staple=k=>g.items[k]?.kind==='food'&&!g.items[k].creationRecord&&g.items[k].functionalProperties?.['food-stamina']>0;
 const held=Object.entries(stock).reduce((n,[k,v])=>n+(staple(k)?Math.max(0,v-(a.agency.livelihood?.stock?.[k]??0)):0),0);
 if(held>=mouths)return [];
 let best;
 for(const targetId of Object.keys(s.economy.circulation.retail??{})){
  const t=s.targets[targetId],p=t.goods;
  if(t.location!==a.location||p?.kind!=='buy'||!p.uses||p.quantity!==1||!staple(p.item)||p.cost||
     Object.keys(t).some(k=>!['progress','location','goods'].includes(k))||
     p.institution||p.theft||p.rift||p.creationSupply||p.medicineSupply)continue;
  const plan=prepareGoods(s,a,t,{actorId:id,targetId,intent:'buy'});
  if(plan.reason||!(-plan.coin>0)||-plan.coin>Math.min(budget.disposable,2))continue;
  if(!best||-plan.coin<best.price)best={targetId,price:-plan.coin};
 }
 if(!best)return [];
 return [{id:best.targetId,targetId:best.targetId,source:'livelihood',intent:'buy',motive:'aid',priority:68,repeat:true,done:false}];
}

// A willing guardian may top up a penniless dependent at the next dawn.
// No passive withdrawals from a player's purse or automatic gifts to a
// player. A second guardian sees the first one's transfer. No stipend
// accrues for earlier days, and nothing is deducted from civilian stores.
export function advanceHouseholds(s,n){
 const first=(Math.floor(s.time/day)+1)*day;
 if(first>n.time||!enabled(s)||!enabled(n))return;
 const present=id=>eligible(s,id)&&eligible(n,id)&&n.actors[id].agency&&n.actors[id].controller==='world'&&
  s.actors[id].location===n.actors[id].location&&!annihilatedLocation(n,n.actors[id].location);
 const parents=new Set();
 for(const [child,k] of Object.entries(s.kinship??{})){
  if(!present(child)||n.economy.balances[child]||adult(s,child))continue;
  for(const id of [...k.parents,...Object.keys(k.caregivers??{})]){
   if(!present(id)||!adult(s,id)||s.actors[id].location!==s.actors[child].location)continue;
   const {compassion,diligence}=s.actors[id].agency.personality;
   if(compassion+diligence>=130)parents.add(id);
  }
 }
 if(!parents.size)return;
 // Without another action a new need cannot appear. Skip directly to
 // changes of capacity (a sibling comes of age, or custody ends).
 const boundaries=new Set([first]);
 function after(time){
  const edge=Math.ceil(time/day)*day;
  if(edge>first&&edge<=n.time)boundaries.add(edge);
 }
 const people=new Set(parents);
 for(const id of parents)for(const {child} of dependents(s,id)){
  people.add(child);
  const l=s.lifecycles[child];
  after(l.registeredAt-l.ageSeconds+racialAdultYears(s.actors[child].living,s)*31536000);
 }
 for(const id of people)for(const limit of [activeJudicialCustody(s,id),activeControl(s,id),activeSurrender(s,id)])if(limit)after(limit.until);
 for(const time of [...boundaries].sort((a,b)=>a-b)){
  const at={...s,time,economy:n.economy};
  const free=id=>!activeJudicialCustody(at,id)&&!activeControl(at,id)&&!activeSurrender(at,id);
  for(const id of [...parents].sort()){
   if(!free(id))continue;
   const money=householdBudget(at,id);
   if(!money?.disposable)continue;
   for(const {child,supportTarget} of dependents(at,id)){
    if(!money.disposable)break;
    if(!supportTarget||!present(child)||at.economy.balances[child]||!free(child))continue;
    const rel=at.actors[id].agency.relationships?.[child];
    if((rel?.resentment??0)>(rel?.trust??0)+30)continue;
    const q={actorId:id,inputs:{purpose:'support-child',child,amount:1}};
    const proposed=prepareDirectChildSupport(at,q,at.targets[supportTarget]);
    if(!proposed?.support)continue;
    applyHouseholdSupport(n,proposed.support);money.disposable--;
   }
  }
 }
}
