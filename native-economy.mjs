// Private local estimates. A price never grants a rite, room, reserve,
// partner, successful working or right to a particular person's labour.
import {localSource} from './world-source.mjs';
import {resourceSkills,resourceProfile} from './resource-mastery.mjs';
import {releaseSkill} from './resource-biography.mjs';
import {creationGradeNames} from './creation-grades.mjs';
import {marketPrice,prepareGoods} from './goods.mjs';
import {commissionedNative} from './native-commission.mjs';
import {prepareAffiliation} from './organisations.mjs';
import {prepareContext} from './world-registry.mjs';
import {deceased} from './lifecycle.mjs';

const access={
 martial:'Proven technique, bodily condition and Vital Force',
 arcane:'Proven spell, components and mana',
 soul:'Demonstrated resonance, subject access and coherence',
 runic:'Admissible pattern, substrate, title and charge',
 dimensional:'Reach, anchor access and spatial reserve',
 transmutation:'Compatible living material, consent and Genesis charge',
 covenant:'Independent spirit assent, pact terms and resonance',
 mysticism:'Site and patron authority, sacred reserve and rite'
};
const own=(x,k)=>typeof k==='string'&&Object.hasOwn(x??{},k);
const blocked=reason=>({status:'unavailable',reason});
const invalid=()=>{throw Error('invalid native quote');};
const present=(s,id,location)=>own(s.actors,id)&&s.actors[id].location===location&&!deceased(s,id)&&
 !s.reincarnations?.[id]&&s.actors[id].living?.health?.hp!==0;

// Only quote an identified listing. A missing listing must never fall
// through to a made-up price for a secret, exhausted or restricted lot.
function listing(s,actorId,system,targetId,kind){
 const a=s.actors[actorId],t=own(s.targets,targetId)&&s.targets[targetId],o=t?.opportunity;
 if(!t||Object.hasOwn(t,'secret')||t.location!==a.location||prepareAffiliation(s,t,actorId)?.reason||
   o&&(!o.uses||!a.knowledge.includes(o.knowledge)||s.time<o.opensAt||s.time>=o.closesAt||
    (t.context?.seconds??t.goods?.seconds)>o.closesAt-s.time))return blocked('access');
 if(kind==='service'){
  const key=system==='soul'?'soulAccess':system+'Use';
  if(!commissionedNative(s,t).includes(key)||t.context.actorId!==actorId)return blocked('access');
  const plan=prepareContext(a,t,{actorId,targetId,intent:'attempt'},s);
  if(plan.reason)return blocked(plan.reason);
  return {status:'posted',reward:t.context.reward.coins,action:{targetId,intent:'attempt'},
   check:'Recheck the application, reserve, deadlines and permissions. The named payer pays only on success.'};
 }
 const p=t.goods,intent=kind==='supply'?'buy':'commission';
 if(p?.kind!==intent||p.institution||p.theft)return blocked('access');
 const plan=prepareGoods(s,a,t,{actorId,targetId,intent});
 if(plan.reason&&plan.reason!=='funds')return blocked(plan.reason);
 const total=intent==='buy'?(plan.reason?marketPrice(s,p,'local',actorId):Math.abs(plan.coin)):p.commission.price;
 const lot=intent==='buy'?{quantity:p.quantity}:{payment:'on accepted delivery'};
 if(plan.reason)return {...blocked('funds'),total,...lot};
 return {status:'posted',total,...lot,action:{targetId,intent}};
}

export function nativeQuote(s,input){
 if(!input||typeof input!=='object'||Array.isArray(input))invalid();
 const {actorId,system,kind='service',providerId,targetId,inputs=[],grade='Common',hours=1}=input;
 const listed=own(input,'targetId'),keys=['actorId','system','kind',...(listed?['targetId']:
  kind==='site'?['hours']:['hours','providerId','inputs','grade'])];
 if(!Object.keys(input).every(k=>keys.includes(k))||!own(s.actors,actorId)||!own(resourceSkills,system)||
   !['supply','commission','service','site'].includes(kind)||listed&&kind==='site'||
   !listed&&['commission','supply'].includes(kind)||!creationGradeNames.includes(grade)||
   !Number.isInteger(hours)||hours<1||hours>720||!Array.isArray(inputs)||inputs.length>16||
   inputs.some(x=>typeof x!=='string')||new Set(inputs).size!==inputs.length)invalid();
 const location=s.actors[actorId].location,unit=s.economy?.currencyUnit;
 if(unit!=='copper'||!present(s,actorId,location))return blocked('local-market');
 const base={location,kind,system,unit};
 if(listed)return {...base,...listing(s,actorId,system,targetId,kind)};
 const field=localSource(s,location).worldSource;
 if(field?.potential===0||kind==='site'&&!field)return blocked('site');
 const balance=s.economy.balances[actorId];
 const estimate=(total,x)=>({...base,...(field?{field}:{}),status:'estimate',hours,total,
  ...(Number.isSafeInteger(balance)?{shortfall:Math.max(0,total-balance)}:{}),...x});
 const density=field?.density??100;
 if(kind==='site'){
  // Pay for the current draw. Untapped potential alone earns no premium.
  const hourly=Math.max(1,Math.round(2*(density/100)**4));
  return estimate(hours*hourly,{hourly,check:'Confirm occupation rights, capacity and local terms. No access is reserved.'});
 }
 const profile=providerId!==undefined&&present(s,providerId,location)&&resourceProfile(s,providerId,system);
 if(providerId!==undefined&&!profile)return blocked('practitioner');
 const skill=profile&&profile.skills[releaseSkill[system]];
 // Four copper is an ordinary skilled hour. A thinner source increases
 // recovery overhead. A higher effect is assessed once per undertaking,
 // never once per hour. Grade means the work requested, not the caster.
 const hourly=Math.ceil(4*2**(skill?.bonus??0)*200/(100+density));
 const rank=creationGradeNames.indexOf(grade),premium=4*(5**rank-1);
 const materials=[],lots=new Set();
 let total=hours*hourly+premium;
 for(const id of inputs){
  const quote=listing(s,actorId,system,id,'supply');
  if(quote.status!=='posted'&&quote.reason!=='funds')return blocked(quote.reason);
  const p=s.targets[id].goods,key=p.vendor+'/'+(p.item??'');
  if(lots.has(key))return blocked('overlapping-inputs');
  lots.add(key);
  total+=quote.total;
  if(!Number.isSafeInteger(total))return blocked('overflow');
  materials.push(quote);
 }
 return estimate(total,{grade,premium,hourly,materials,...(skill?{practice:skill.label,stage:skill.stage}:{}),
  check:access[system]+'. Verify the actual application and agreement. Use a funded commission or supported service on delivery.'});
}
