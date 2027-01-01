import {nextStreamBoundary} from './income-streams.mjs';
import {clockPreview,targetsAt,readGroups} from './validation-targets.mjs';
import {opportunityAvailable} from './world-routines.mjs';
import {localCalendarDate} from './immersion.mjs';
import {civicGoals} from './economic-decisions.mjs';
import {freightPermitted} from './trade-policy.mjs';
import {savingsGoals} from './economic-mobility.mjs';
import {supportGoals} from './family-support.mjs';
import {careerGoals} from './career-mobility.mjs';
import {procurementGoals} from './production-networks.mjs';
import {closedBusiness,managedBusiness} from './business-resolution.mjs';
import {enterpriseGoals} from './enterprise-finance.mjs';
import {routeGoals,additionalCargo} from './commercial-freight.mjs';
import {subsistenceGoals,workshopGoals} from './subsistence-work.mjs';
import {householdProvisionGoals} from './household-economy.mjs';
import {prepareTreatyAccess} from './politics.mjs';
import {annihilatedLocation} from './world-scope.mjs';
import {institutionalStockAt,localInstitutionalStorage,validPlannedSupply} from './institutional-freight.mjs';
import {facilityOwner} from './facility-title.mjs';
import {chooseNpcCreationMaterials,resolveCreationMaterials,creationProfessionalRequirements} from './material-creation.mjs';
import {nativeCreationReady} from './creation-convergence.mjs';
import {marketPrice,creationSupplyItem,prepareGoods} from './goods.mjs';
import {independentHuntCraft,independentAlchemyCraft,fieldAlchemyDesign} from './hunt-crafting.mjs';
import {craftedMedicine,selectMedicineDose} from './field-items.mjs';
import {equipmentCondition} from './crafted-equipment.mjs';
import {prepareCommissionSale} from './workshop-commissions.mjs';
import {combinedRecognition,professionalPay,professionalPreference,missingDemonstrations,professionalStudyNeeded,professionalGoalDependency,prepareProfession,meetsProfessionalRequirements,professionalPrerequisites} from './professions.mjs';
import {prepareOrganisation} from './organisations.mjs';
// Opt-in personal livelihood policies create candidates, never transactions.
const record=x=>x!==null&&typeof x==='object'&&!Array.isArray(x);
const uint=x=>Number.isSafeInteger(x)&&x>=0;
const own=(o,k)=>!!o&&Object.hasOwn(o,k);
const intent=t=>t.profession?.kind??t.goods?.kind??(t.organisation?.kind==='join'?'join':undefined);
function validPolicy(s,owner,policy,institutional){
 if(!record(policy)||Object.keys(policy).some(k=>!['coinReserve','stock','opportunities','commerce','sales','premises','staffing'].includes(k))||
 !uint(policy.coinReserve)||!record(policy.stock)||!record(policy.opportunities)||!own(s.economy?.balances,owner)||
 Object.entries(policy.stock).some(([k,v])=>!own(s.goods?.items,k)||!uint(v)||!v)||
 Object.entries(policy.opportunities).some(([k,v])=>!own(s.targets,k)||!['work','gather','buy','sell','craft','repair',...(!institutional?['apprentice','qualify','appraise','join']:[])].includes(intent(s.targets[k]))||typeof v!=='string'||!v.trim()||
 (institutional?s.targets[k].goods?.institution?.id!==owner:!!s.targets[k].goods?.institution)))return false;
 // Staffing refers to disclosed individuals and actual invitation controls;
 // the organisation owner validates the role and job and resolves consent.
 if(policy.staffing!==undefined&&(!institutional||!Array.isArray(policy.staffing)||policy.staffing.length>16||new Set(policy.staffing.map(x=>x?.subject)).size!==policy.staffing.length||policy.staffing.some(x=>!record(x)||Object.keys(x).some(k=>!['control','fact','subject','role','bonus','work'].includes(k))||!own(s.actors,x.subject)||!own(s.world.facts,x.fact)||s.world.facts[x.fact].kind!=='fact'||!s.world.entities[s.world.facts[x.fact].entityId]?.links.some(y=>y.kind==='actor'&&y.id===x.subject)||!own(s.organisations[owner]?.roles,x.role)||!uint(x.bonus)||s.targets[x.control]?.organisation?.id!==owner||s.targets[x.control].organisation.kind!=='invite-member'||!s.targets[x.control].organisation.variable||s.targets[x.control].secret||x.work!==undefined&&(s.targets[x.work]?.profession?.kind!=='work'||s.targets[x.work].profession.employer!==owner||!s.targets[x.work].affiliation?.roles.includes(x.role)||s.targets[x.work].secret))))return false;
 // Explicit commercial commitments are finite existing sale offers, not
 // permission to sell communal reserves or a new source of demand.
 if(policy.premises!==undefined&&(!institutional||!record(policy.premises)||Object.keys(policy.premises).length>8||Object.values(policy.premises).filter(x=>x?.office==='headquarters').length!==1||new Set(Object.keys(policy.premises).map(k=>s.targets[k]?.location)).size!==Object.keys(policy.premises).length||Object.entries(policy.premises).some(([k,x])=>{const t=s.targets[k],c=s.targets[x?.control],recipe=s.goods.recipes[t?.goods?.recipe];return !record(x)||Object.keys(x).some(k=>!['control','name','office','supply'].includes(k))||!own(policy.opportunities,k)||t?.goods?.kind!=='craft'||!recipe?.creation?.facility||!['building','facility','structure'].includes(s.goods.items[Object.keys(recipe.outputs)[0]]?.kind)||!['headquarters','branch'].includes(x.office)||typeof x.name!=='string'||!x.name.trim()||x.name.length>80||c?.location!==t.location||c.organisation?.id!==owner||c.organisation.kind!=='establish-office'||!c.organisation.variable||c.secret||x.supply!==undefined&&(x.office!=='branch'||!Array.isArray(x.supply)||x.supply.length>8||new Set(x.supply.map(q=>q?.item)).size!==x.supply.length||x.supply.some(q=>!validPlannedSupply(s,q)));})))return false;
 if(policy.sales!==undefined&&(!own(s.goods?.stocks,owner)||!Array.isArray(policy.sales)||policy.sales.length>32||new Set(policy.sales).size!==policy.sales.length||policy.sales.some(k=>{const x=s.targets[k]?.goods;return !own(policy.opportunities,k)||x?.kind!=='sell'||x.creationSupply||x.medicineSupply||!x.price;})))return false;
 if(policy.commerce!==undefined){
  if(institutional||!Array.isArray(policy.commerce)||policy.commerce.length>32||!own(s.goods?.stocks,owner))return false;
  const seen=new Set();
  for(const r of policy.commerce){
   if(!record(r)||Object.keys(r).some(k=>!['buy','sell','margin'].includes(k))||!uint(r.margin)||!r.margin||!own(policy.opportunities,r.buy)||!own(policy.opportunities,r.sell)||seen.has(r.buy)||seen.has(r.sell))return false;
   const b=s.targets[r.buy],x=s.targets[r.sell];
   if(b.goods?.kind!=='buy'||x.goods?.kind!=='sell'||b.goods.item!==x.goods.item||b.goods.quantity!==x.goods.quantity||b.goods.vendor===x.goods.vendor||b.location===x.location||b.secret||x.secret||b.opportunity||x.opportunity)return false;
   seen.add(r.buy);seen.add(r.sell);
  }
 }
 return !Object.keys(policy.stock).length||own(s.goods?.stocks,owner);
}
export function validateLivelihood(s,a){
 const policy=s.actors[a].agency.livelihood;
 if(policy!==undefined&&!validPolicy(s,a,policy,false))throw Error('invalid livelihood policy');
}
export function validateInstitutionalLivelihood(s,owner,policy){
 if(policy!==undefined&&(!own(s.goods?.stocks,owner)||!validPolicy(s,owner,policy,true)))throw Error('invalid institutional livelihood');
}
// A workshop may disclose a design without conferring its methods. Never
// infer a course of study from a hidden plan or an inaccessible native art.
export function localCraftDesign(s,id,t){
 const actor=s.actors[id],p=t?.goods;
 if(p?.kind!=='craft'||!p.uses||t.location!==actor.location||t.secret||t.opportunity)return;
 if(p.order){
  const order=s.targets[p.order]?.goods?.commission;
  if(s.goods.commissions?.[p.order]?.status!=='open'||order?.maker&&order.maker!==id||s.goods.commissions[p.order].customer===id)return;
 }
 // Fixed-dose preparations have no Free Creation record. Only the
 // original, unchanged field formulae disclose this method.
 const r=s.goods.recipes[p.recipe],d=r.creation??(fieldAlchemyDesign(s,p.recipe)&&{profession:r.credential.profession,skills:['preparation']});
 if(!d||d.manuscript?.stationery||r.manual&&!actor.knowledge.includes(r.manual)||
    [p.requiresKnowledge,d.knowledge,d.manuscript?.requiresKnowledge,d.manuscript?.facts].some(keys=>keys?.some(k=>!actor.knowledge.includes(k)))||
    !nativeCreationReady(s,id,d))return;
 return d;
}
// A personal goal and a livelihood policy use the same disclosed method.
// Orders and institutional work always retain their licence requirements.
export function localCraftRequirements(s,a,t){
 const d=localCraftDesign(s,a,t);
 if(!d)return;
 const {recipe,order,institution}=t.goods,{credential}=s.goods.recipes[recipe];
 const need=creationProfessionalRequirements(s,d,recipe);
 if(!need)return;
 if(credential?.profession===d.profession&&(institution||order||t.affiliation||
    !(independentHuntCraft(s,a,recipe)||independentAlchemyCraft(s,a,recipe))))
  need.requiresQualifications=[...new Set([...need.requiresQualifications,credential.qualification])];
 const recognition=s.targets[order]?.goods?.commission?.recognition;
 if(recognition)need.recognition=combinedRecognition(s.economy.professions[d.profession],need.recognition,recognition);
 return need;
}
// Preserve registry order and simultaneous memberships. This reverse
// lookup belongs to one read only. Roles, duties and funds stay live.
export function employerMemberships(s,a){
 const groups=readGroups(s);
 if(!groups)return Object.keys(s.organisations??{}).filter(id=>s.organisations[id].members?.[a]);
 let byActor=groups.get(employerMemberships);
 if(!byActor){
  byActor=new Map();
  for(const [org,o] of Object.entries(s.organisations??{}))for(const [id,m] of Object.entries(o.members??{})){
   if(!m)continue;
   if(!byActor.has(id))byActor.set(id,[]);
   byActor.get(id).push(org);
  }
  groups.set(employerMemberships,byActor);
 }
 return byActor.get(a)??[];
}
export function livelihoodGoals(s,a){
 const actor=s.actors[a],n=actor.agency;
 if(!actor.living.health.hp||annihilatedLocation(s,actor.location))return [];
 const out=n.livelihood?policyGoals(s,a,a,n.livelihood):[];
 // The same live memberships determine both institutional work and
 // district tenders.
 const memberships=employerMemberships(s,a);
 for(const owner of memberships){
  const o=s.organisations[owner];
  if(o.livelihood)out.push(...policyGoals(s,a,owner,o.livelihood));
 }
 if(s.economy?.circulation?.version===1){
  out.push(...householdProvisionGoals(s,a),...enterpriseGoals(s,a));
  if(s.economy.circulation.enterprises?.mobility){
   out.push(...savingsGoals(s,a),...supportGoals(s,a),...civicGoals(s,a,memberships));
   for(const g of careerGoals(s,a))if(!out.some(x=>x.targetId===g.targetId&&x.intent===g.intent))out.push(g);
  }
  for(const g of [...routeGoals(s,a),...additionalCargo(s,a),...procurementGoals(s,a)])if(!out.some(x=>x.targetId===g.targetId&&x.intent===g.intent))out.push(g);
  if(!out.some(g=>g.intent==='work'))out.push(...workshopGoals(s,a));
  if(!out.some(g=>g.intent==='work'))out.push(...subsistenceGoals(s,a));
 }
 return out;
}
function policyGoals(s,a,owner,p){
 const actor=s.actors[a],n=actor.agency,institutional=owner!==a;
 const o=institutional?s.organisations[owner]:null,role=o?.roles[o.members[a]?.role];
 // A disclosed ancestral hall may supply a missing prerequisite of an
 // independently chosen occupation. Discover only local, explicitly known
 // lessons; preserve fees, teacher consent, available places and credentials.
 // These candidates are derived, not additional saved livelihood policies.
 const opportunities={...p.opportunities};
 const method=x=>x.skill&&s.economy.professions[x.profession].techniques?.[x.skill];
 const disclosed=x=>!!x?.uses&&(!x.mentor||actor.knowledge.includes(x.mentor.fact))&&
   !x.requiresKnowledge?.some(k=>!actor.knowledge.includes(k));
 const knownGoal=x=>{
  if(!disclosed(x)||x.supportFor)return false;
  const technique=method(x);
  if(technique&&!actor.career?.[x.profession]?.skills.includes(x.skill)){
   const source=x.mentor?.fact??technique.source;
   if(!actor.knowledge.includes(source))return false;
  }
  return x.kind==='work'||x.kind==='qualify'||x.kind==='apprentice'&&!!technique;
 };
 if(!institutional){
  const goals=Object.entries(p.opportunities).flatMap(([id,fact])=>{const t=s.targets[id],x=t.profession;return actor.knowledge.includes(fact)&&!t.secret&&!t.opportunity&&!annihilatedLocation(s,t.location)&&knownGoal(x)?[x]:[];});
  for(const [id,t] of targetsAt(s,actor.location,'profession')){
   const x=t.profession,knowledge=x?.requiresKnowledge;
   if(own(opportunities,id)||!x?.legacyHall||!x.uses||t.secret||t.opportunity||t.location!==actor.location||!knowledge?.length||!knowledge.every(k=>actor.knowledge.includes(k))||!goals.some(g=>professionalGoalDependency(actor.career?.[x.profession],x,g,s,a)))continue;
   if(prepareProfession(s,actor,t,{actorId:a,intent:x.kind,targetId:id}).reason)continue;
   opportunities[id]=knowledge[0];
  }
 }
 const stockOwner=institutional?institutionalStockAt(s,owner,actor.location):owner;
 const expansion=[];
 for(const [targetId,x] of Object.entries(p.premises??{})){
  const t=s.targets[targetId],control=s.targets[x.control],known=actor.knowledge.includes(p.opportunities[targetId])&&!t.goods.requiresKnowledge?.some(k=>!actor.knowledge.includes(k));
  if(!known||annihilatedLocation(s,t.location)||t.secret||t.opportunity||Object.values(o.offices??{}).some(y=>y.location===t.location)||x.office==='branch'&&!Object.values(o.offices??{}).some(y=>y.office==='headquarters'))continue;
  const built=Object.entries(s.goods.items).find(([,item])=>facilityOwner(item)===owner&&item.creationRecord?.facility?.target===targetId);
  if(built){if(role.permissions.includes('appoint')&&control.organisation.uses&&!built[1].facilitySale&&(equipmentCondition(s,built[0])?.remaining??1)>0)expansion.push({id:x.control,targetId:x.control,intent:'establish-office',inputs:{facility:built[0],name:x.name,office:x.office},source:'livelihood',motive:'duty',priority:85,repeat:false,done:false});continue;}
  const recipe=s.goods.recipes[t.goods.recipe];if(t.goods.uses&&t.affiliation?.roles.includes(o.members[a].role)&&stockOwner===owner&&institutionalStockAt(s,owner,t.location)===owner&&s.economy.balances[owner]-t.goods.institution.wage>=p.coinReserve&&Object.entries(recipe.inputs).every(([k,v])=>(s.goods.stocks[owner][k]??0)-v>=(p.stock[k]??0)))expansion.push({id:targetId,targetId,intent:'craft',source:'livelihood',motive:'duty',priority:75,repeat:false,done:false});
 }
 if(institutional&&(!s.goods?.stocks?.[stockOwner]||!localInstitutionalStorage(s,owner,actor.location)))return expansion;
 const coins=s.economy.balances[owner],stock=s.goods?.stocks?.[stockOwner]??{},wanted=k=>p.stock[k]??0,have=k=>stock[k]??0;
 const produced={};
 // Unique crafted items satisfy demand for their design's output type,
 // while inputs, purchases and sale quantities still require exact stock.
 for(const [k,quantity] of Object.entries(stock)){
  const creation=s.goods.items[k]?.creationRecord;
  if(!creation)continue;
  const output=Object.keys(s.goods.recipes[creation.design].outputs)[0];
  produced[output]=(produced[output]??0)+quantity;
 }
 // Fixed works satisfy construction demand at their own site, even when
 // damaged; they are never portable stock. Do not build a replacement
 // solely because an existing structure is missing from the inventory.
 const fixed=new Map();
 for(const item of Object.values(s.goods?.items??{})){
  const x=item.creationRecord;
  if(!x?.facility||facilityOwner(item)!==owner)continue;
  const output=Object.keys(s.goods.recipes[x.design].outputs)[0],key=x.facility.location+':'+output;
  fixed.set(key,(fixed.get(key)??0)+1);
 }
 // A disclosed, solvent local commercial outlet justifies one additional
 // sale lot above protected reserves. Workers need not hold treasury office
 // to produce, but the actual sale still requires that authority.
 const sales=new Map();
 for(const targetId of p.sales??[]){const t=s.targets[targetId],x=t.goods;if(t.location!==actor.location||t.secret||t.opportunity||!x.uses||!actor.knowledge.includes(p.opportunities[targetId])||x.requiresKnowledge?.some(k=>!actor.knowledge.includes(k))||prepareTreatyAccess(s,t,a)?.reason)continue;
  const buyer=s.economy.balances[x.vendor],price=marketPrice(s,x,'local',stockOwner);
  if(x.vendor===stockOwner)continue;if(buyer===undefined||buyer<price||!price)continue;
  sales.set(x.item,Math.max(sales.get(x.item)??0,x.quantity));
 }
 const deficit=(k,t)=>Math.max(0,Math.min(Number.MAX_SAFE_INTEGER,wanted(k)+(t.location===actor.location?sales.get(k)??0:0))-have(k)-(produced[k]??0)-(fixed.get(t.location+':'+k)??0));
 const maintenance=t=>{
  const x=t.goods;if(x?.kind!=='repair'||!x.uses||t.location!==actor.location)return false;
  const item=s.goods.items[x.item]?.creationRecord,r=x.repair,condition=equipmentCondition(s,x.item);
  if(!condition||!item)return false;
  if(item.facility?item.facility.location!==t.location||facilityOwner(s.goods.items[x.item])!==owner:!have(x.item))return false;
  const c=actor.career?.[r.profession];
  return !!c?.skills.includes(r.skill)&&(c.mastery?.[r.skill]??10)>=r.minimumMastery&&condition.maximum-condition.remaining>=Math.min(r.restore,condition.maximum);
 };
 // Known recipes create demand for inputs beyond protected reserves.
 const knowsGoods=t=>{
  const x=t.goods,r=x?.kind==='craft'&&s.goods.recipes[x.recipe];
  return !x?.requiresKnowledge?.some(k=>!actor.knowledge.includes(k))&&(!r||
   (!r.manual||actor.knowledge.includes(r.manual))&&!r.creation?.knowledge?.some(k=>!actor.knowledge.includes(k)));
 };
 const eligible=Object.entries(opportunities).filter(([id,fact])=>!annihilatedLocation(s,s.targets[id].location)&&(!institutional||stockOwner===owner&&institutionalStockAt(s,owner,s.targets[id].location)===owner||s.targets[id].location===actor.location)&&!s.targets[id].secret&&!s.targets[id].opportunity&&actor.knowledge.includes(fact)&&knowsGoods(s.targets[id]));
 // Keep known work in view when choosing lessons, even if the worker
 // cannot yet take the job. Only pursue a shift or lesson they can use.
 const goals=eligible.flatMap(([id])=>{
  const t=s.targets[id],x=t.profession;if(!knownGoal(x))return [];
  // A distant notice supplies no private budget information. A local
  // worker can check whether there is an actual paying job to pursue.
  if(x.kind==='work'&&t.location===actor.location&&
     (closedBusiness(s,x.employer)||professionalPay(s,a,x).wage>s.economy.balances[x.employer]))return [];
  return [x];
 });
 const requirements=goals.map(x=>professionalPrerequisites(s,x,a));
 const development=t=>{
  const x=t.profession;
  return disclosed(x)&&['apprentice','qualify'].includes(x.kind)&&meetsProfessionalRequirements(s,a,x)&&professionalStudyNeeded(actor.career?.[x.profession],x,requirements);
 };
 const paidLesson=x=>!institutional&&!x.supportFor&&goals.some((g,i)=>{
  if(g===x||g.profession!==x.profession)return false;
  if(professionalGoalDependency(actor.career?.[x.profession],x,g,s,a))return true;
  const proof=requirements[i].recognition?.demonstrations;
  return proof?.some(id=>s.targets[id]?.profession===x&&missingDemonstrations(s,a,x.profession,[id]).size);
 });
 // A known, open order creates demand for one delivery, even if this
 // workshop has no reason to keep a finished example for itself.
 const required={...p.stock},plans={},orders=new Set(),precision=new Map();
 // A disclosed local creation offer exposes its actual purchasable lot.
 // Remote offers can satisfy explicit output-type demand but do not reveal
 // hidden lot identities or intrinsic compatibility before arrival.
 const offered=eligible.map(([id])=>s.targets[id]).filter(t=>t.goods?.uses&&['buy','gather'].includes(t.goods.kind)&&!t.goods.requiresKnowledge?.some(k=>!actor.knowledge.includes(k)));
 const suppliedItem=t=>t.goods.creationSupply||t.goods.medicineSupply?(t.location!==actor.location?undefined:t.goods.creationSupply?creationSupplyItem(s,t.goods):selectMedicineDose(s,t.goods.vendor,t.goods.medicineSupply.design,t.goods.medicineSupply.minimumPotency)):t.goods.item;
 const supplies=[...new Set(offered.map(suppliedItem).filter(Boolean))];
 for(const [id] of eligible){
  const t=s.targets[id],x=t.goods;
  if(maintenance(t)){const r=x.repair;required[r.material]=Math.max(required[r.material]??0,Math.min(Number.MAX_SAFE_INTEGER,wanted(r.material)+r.quantity));if(r.tool)required[r.tool]=Math.max(required[r.tool]??0,1);continue;}
  if(x?.kind!=='craft'||!x.uses||p.premises?.[id]&&(Object.values(o.offices??{}).some(y=>y.location===t.location)||p.premises[id].office==='branch'&&!Object.values(o.offices??{}).some(y=>y.office==='headquarters')))continue;
  const design=s.goods.recipes[x.recipe];
  if(x.order){
   if(t.location!==actor.location||institutional&&!t.affiliation?.roles.includes(o.members[a].role)||
      prepareCommissionSale(s,{actorId:a},t).reason)continue;
   orders.add(id);
  }else if(!Object.keys(design.outputs).some(k=>deficit(k,t)>0))continue;
  // Training for an unmet personal order comes from known policy offers.
  // Let the workshop check supplies and access before pursuing a lesson.
  const need=!institutional&&localCraftRequirements(s,a,t);
  if(need){
   const plan=prepareGoods(s,actor,t,{actorId:a,targetId:id,intent:'craft'});
   if(['professional-capability','professional-recognition'].includes(plan.reason)){
    goals.push(need);requirements.push(professionalPrerequisites(s,need,a));
   }else if(plan.approach)precision.set(id,plan.approach.precision);
  }
  const choice=chooseNpcCreationMaterials(s,design,stockOwner,a,{reserve:p.stock,supplies}),r=choice===null?design:resolveCreationMaterials(s,design,choice)?.recipe??design;
  plans[id]=r;
  for(const k of new Set([...Object.keys(r.inputs),...Object.keys(r.tools)])){
   if(r===design&&own(design.creation?.alternatives?.[k],'unit'))continue;
   const count=Math.min(Number.MAX_SAFE_INTEGER,(r.inputs[k]??0)+Math.max(wanted(k),r.tools[k]??0));
   required[k]=Math.max(required[k]??0,count);
  }
 }
 // A practical lesson creates demand only once it is actually available.
 // For private tuition this includes the teacher's live agreement. Buy or
 // gather through disclosed offers, preserving both reserves and tuition.
 const practiceFees=new Map();
 if(!institutional)for(const [id] of eligible){
  const t=s.targets[id],x=t.profession;
  if(!x?.practice||t.location!==actor.location||closedBusiness(s,x.employer)||
     !(development(t)||x.kind==='work'&&x.wage>x.fee&&(coins<p.coinReserve||paidLesson(x))))continue;
  if(prepareProfession(s,actor,t,{actorId:a,targetId:id,intent:x.kind}).reason!=='materials-or-tools')continue;
  const missing=[];
  for(const [k,n] of Object.entries(x.practice.samples)){
   const need=Math.min(Number.MAX_SAFE_INTEGER,wanted(k)+n);
   if(have(k)<need)missing.push([k,need]);
  }
  for(const [k,n] of Object.entries(x.practice.tools))if(have(k)<n)missing.push([k,n]);
  if(!missing.every(([k])=>supplies.includes(k)))continue;
  for(const [k,n] of missing){
   if(have(k)>=(required[k]??0)||practiceFees.has(k))practiceFees.set(k,Math.min(practiceFees.get(k)??x.fee,x.fee));
   required[k]=Math.max(required[k]??0,n);
  }
 }
 const shortage=k=>Math.max(0,(required[k]??0)-have(k)-Math.min(wanted(k),produced[k]??0));
 const supplyDemand=t=>{
  const k=suppliedItem(t),generic=t.goods.creationSupply||t.goods.medicineSupply?t.goods.item:k,m=t.goods.medicineSupply;
  // A reserve of a named medicinal design is met by doses that actually
  // meet the disclosed offer's potency floor, not its template or spent
  // or unsuitable doses. Only examine the buyer's own inventory.
  const qualifying=m?Object.entries(stock).reduce((n,[item,quantity])=>n+(s.goods.items[item]?.creationRecord?.design===m.design&&(craftedMedicine(s,item)?.hp??0)>=m.minimumPotency?quantity:0),0):0;
  return Math.max(k?shortage(k):0,m?Math.max(0,(required[generic]??0)-qualifying):generic?shortage(generic):0);
 };
 // Earn enough for the cheapest known needed purchase while preserving
 // savings. Do not inspect remote sellers' stock or wealth.
 const quote=(t,estimate='upper')=>marketPrice(s,t.goods,t.location===actor.location?'local':estimate,stockOwner);
 const prices=eligible.map(([id])=>s.targets[id]).filter(t=>t.goods?.kind==='buy'&&t.goods.uses&&supplyDemand(t)>0).map(t=>quote(t));
 const commerce=new Set((p.commerce??[]).flatMap(r=>[r.buy,r.sell]));
 const routes=(p.commerce??[]).filter(r=>freightPermitted(s,a,r.sell)&&!closedBusiness(s,s.targets[r.buy].goods.vendor)&&!managedBusiness(s,s.targets[r.sell].goods.vendor)&&!annihilatedLocation(s,s.targets[r.buy].location)&&!annihilatedLocation(s,s.targets[r.sell].location)&&actor.knowledge.includes(p.opportunities[r.buy])&&actor.knowledge.includes(p.opportunities[r.sell])&&knowsGoods(s.targets[r.buy])&&knowsGoods(s.targets[r.sell])&&!prepareTreatyAccess(s,s.targets[r.buy],a)?.reason&&!prepareTreatyAccess(s,s.targets[r.sell],a)?.reason);
 for(const r of routes){
  const b=s.targets[r.buy],x=s.targets[r.sell],lot=b.goods.quantity;
  if(!b.goods.uses||!x.goods.uses)continue;
  // Remote quotes are conservative published bounds, never hidden inventory.
  if(have(b.goods.item)-(required[b.goods.item]??0)<lot&&marketPrice(s,x.goods,'lower')-quote(b)>=r.margin)prices.push(quote(b));
 }
 const wages=institutional?eligible.map(([id])=>s.targets[id]).filter(t=>t.goods?.kind==='craft'&&t.goods.uses&&Object.keys(s.goods.recipes[t.goods.recipe].outputs).some(k=>deficit(k,t)>0)).map(t=>t.goods.institution.wage):[];
 const tuition=institutional?[]:eligible.map(([id])=>s.targets[id]).filter(development).map(t=>t.profession.fee);
 const cashTarget=Math.min(Number.MAX_SAFE_INTEGER,p.coinReserve+(prices.length?Math.min(...prices):0)+(wages.length?Math.min(...wages):0)+(tuition.length?Math.min(...tuition):0)),cash=coins<cashTarget;
 const urgency=(missing,desired)=>Math.floor(30*missing/Math.max(1,desired));
 const out=[];
 for(const [targetId,knowledge] of Object.entries(opportunities)){
  const t=s.targets[targetId],k=intent(t);
  if(closedBusiness(s,t.goods?.vendor??t.profession?.employer)||k==='sell'&&managedBusiness(s,t.goods?.vendor))continue;
  if(annihilatedLocation(s,t.location)||p.premises?.[targetId]||commerce.has(targetId)||t.secret||t.opportunity||!actor.knowledge.includes(knowledge)||!knowsGoods(t)||institutional&&(t.location!==actor.location||!t.affiliation?.roles.includes(o.members[a].role)||k!=='craft'&&!role.permissions.includes('treasury'))||n.goals.some(g=>!g.done&&g.targetId===targetId&&g.intent===k))continue;
  let priority=0,motive='duty';
  if(k==='work'){
   const x=t.profession;
   if(!x.uses||x.wage<=x.fee||coins<x.fee||!meetsProfessionalRequirements(s,a,x)||
      t.location===actor.location&&professionalPay(s,a,x).wage>s.economy.balances[x.employer])continue;
   if(cash){priority=35+urgency(cashTarget-coins,cashTarget);motive='survival';}
   else{
    // A paid learning shift may be worthwhile even with a full purse.
    // Stop as soon as it no longer advances a separate, known objective.
    if(!paidLesson(x))continue;
    priority=45;motive='growth';
   }
   if(!institutional)priority+=professionalPreference(s,a,x,cash);
  }else if(k==='join'){
   // Explicitly chosen membership is a means to a known, viable livelihood,
   // not automatic enrollment, recruitment acceptance or hereditary office.
   if(institutional||!cash||t.location!==actor.location||!t.organisation.uses)continue;
   const org=s.organisations[t.organisation.id];
   if(!org?.open||org.members[a]||org.academy||org.circle||prepareOrganisation(s,actor,t,{actorId:a,intent:'join',targetId}).reason)continue;
   const available=eligible.some(([jobId])=>{
    const job=s.targets[jobId],f=job.affiliation,p=job.profession;
    return job.location===actor.location&&p?.kind==='work'&&p.uses&&p.employer===t.organisation.id&&p.wage>p.fee&&coins>=p.fee&&f?.id===t.organisation.id&&f.roles.includes(org.entryRole)&&(f.minimumStanding??0)<=0&&(!f.objective||org.objectives[f.objective].progress<org.objectives[f.objective].required)&&!prepareTreatyAccess(s,job,a)?.reason&&!prepareProfession(s,actor,job,{actorId:a,intent:'work',targetId:jobId}).reason;
   });
   if(!available)continue;
   priority=45+urgency(cashTarget-coins,cashTarget);motive='survival';
  }else if(k==='appraise'){
   const x=t.goods;if(!x.uses||!have(x.item)||actor.knowledge.includes(x.appraisal.fact))continue;
   priority=55;motive='growth';
  }else if(['apprentice','qualify'].includes(k)){
   if(!development(t)||t.profession.fee>0&&coins-t.profession.fee<p.coinReserve)continue;
   priority=k==='qualify'?55:45;motive='growth';
  }else{
   const x=t.goods;
   if(!x.uses)continue;
   if(k==='sell'){
    const commercial=p.sales?.includes(targetId)&&sales.has(x.item);
    if(!cash&&!commercial)continue;
    if(x.medicineSupply){
     // The existing trade owner selects a specific eligible dose. Protect
     // both that exact lot and the generic manufactured-output reserve.
     const item=selectMedicineDose(s,stockOwner,x.medicineSupply.design,x.medicineSupply.minimumPotency);
     if(!item||have(item)-(required[item]??0)<x.quantity||have(x.item)+(produced[x.item]??0)-(required[x.item]??0)<x.quantity)continue;
    }else if(x.creationSupply){
     const item=creationSupplyItem(s,x,stockOwner);
     if(!item||have(item)-(required[item]??0)<x.quantity||have(x.item)+(produced[x.item]??0)-(required[x.item]??0)<x.quantity)continue;
    }else if(have(x.item)-(required[x.item]??0)<x.quantity)continue;
    priority=commercial?65:40+urgency(cashTarget-coins,cashTarget);motive='survival';
   }else if(k==='repair'){
    const r=x.repair;if(!maintenance(t)||have(r.material)-r.quantity<wanted(r.material)||r.tool&&!have(r.tool))continue;
    priority=60;
   }else if(k==='craft'){
    const r=plans[targetId]??s.goods.recipes[x.recipe];
    const missing=Object.keys(r.outputs).filter(k=>deficit(k,t)>0);
    if((x.order?!orders.has(targetId):!missing.length)||institutional&&coins-(x.institution.wage??0)<p.coinReserve)continue;
    // Retain explicitly protected reserves, including reusable tools.
    if(Object.entries(r.inputs).some(([k,v])=>have(k)-v<wanted(k)))continue;
    priority=x.order?60:35+Math.max(...missing.map(k=>urgency(deficit(k,t),Math.min(Number.MAX_SAFE_INTEGER,wanted(k)+(sales.get(k)??0)))));
    // Prefer the more reliable of similarly urgent personal orders.
    priority+=precision.get(targetId)??0;
    if(institutional&&x.institution.wage>0&&n.livelihood&&s.economy.balances[a]<n.livelihood.coinReserve)priority+=20;
   }else{
    const missing=supplyDemand(t);if(!missing)continue;
    if(k==='buy'&&coins-quote(t)<p.coinReserve+(practiceFees.get(suppliedItem(t))??0))continue;
    priority=(k==='gather'?25:15)+urgency(missing,Math.max(required[x.item]??0,required[suppliedItem(t)]??0));
   }
  }
  out.push({id:targetId,source:'livelihood',targetId,intent:k,motive:institutional?'duty':motive,priority,repeat:true,done:false});
 }
 for(const r of routes){
  const b=s.targets[r.buy],x=s.targets[r.sell],item=b.goods.item,lot=b.goods.quantity,carried=have(item)-(required[item]??0);
  let targetId,intent,priority;
  if(carried>=lot&&x.goods.uses){targetId=r.sell;intent='sell';priority=65;}
  else if(carried<lot&&b.goods.uses&&x.goods.uses&&coins-quote(b)>=p.coinReserve&&marketPrice(s,x.goods,'lower')-quote(b)>=r.margin){targetId=r.buy;intent='buy';priority=45;}
  else continue;
  if(n.goals.some(g=>!g.done&&g.targetId===targetId&&g.intent===intent))continue;
  out.push({id:targetId,source:'commerce',targetId,intent,motive:'duty',priority,repeat:true,done:false});
 }
 return [...expansion,...out];
}

// Only reconsider a clock-gated local opening when the ordinary livelihood
// owners could actually propose it at the next working instant. The preview
// never advances the state, reserves a shift or promises work in the future.
export function nextEmploymentBoundary(s,id,end){
 // An idle party can reconsider their actual options after an agreed
 // payment. The calendar still rechecks authority and live balances.
 return Math.min(nextStreamBoundary(s,id),nextWorkBoundary(s,id,end));
}
function nextWorkBoundary(s,id,end){
 const a=s.actors[id],n=a.agency;
 if(!s.economy?.circulation||!s.lifecycles?.[id]||a.wildlife||n.militaryStrategy||n.politicalStrategy||n.civilianStewardship)return Infinity;
 let at=s.time;
 for(const m of n.memory)if(m.actorId===id&&m.intent==='work')at=Math.max(at,m.time+21600);
 if(at>=end)return Infinity;
 const clock=localCalendarDate(s,a.location,at);
 if(clock&&(clock.hour<7||clock.hour>=19))
  at+=((clock.hour<7?7:31)-clock.hour)*3600-clock.minute*60-clock.second;
 if(at<=s.time||at>=end)return Infinity;
 const preview=clockPreview(s,at);
 return careerGoals(preview,id).length||workshopGoals(preview,id).length||subsistenceGoals(preview,id,s).length?at:Infinity;
}

// A market transaction can make a waiting job feasible. Wake only local
// workers with a relevant interest. No notice is itself an offer, an event
// in memory, or knowledge of the buyer, seller's books or competing goals.
export function employmentNotice(s,id,t,receipt,openings){
 const a=s.actors[id],n=a.agency;
 if(a.location!==t.location||a.wildlife||!receipt.success)return false;
 const c=receipt.inventory?.commission;
 if(c?.status==='open'&&c.independent&&c.maker===id)return true;
 const vendor=t.profession?.employer??t.goods?.vendor??t.goods?.institution?.id??t.enterprise?.vendor;
 if(!vendor&&!c)return false;
 const interested=key=>{
  const x=s.targets[key];
  if(!x||x.location!==a.location||x.secret||x.opportunity&&!opportunityAvailable(s,a,x))return false;
  const p=x.profession??x.goods;
  if(!p?.uses||p.requiresKnowledge?.some(k=>!a.knowledge.includes(k)))return false;
  if(c&&x.goods?.order===c.id)return true;
  return !!vendor&&(p.employer===vendor||p.vendor===vendor||p.institution?.id===vendor);
 };
 if(openings.get(vendor)?.some(interested))return true;
 if(n.goals.some(g=>!g.done&&(g.nextAt??0)<=s.time&&(!g.requiresKnowledge||a.knowledge.includes(g.requiresKnowledge))&&interested(g.targetId)))return true;
 const policy=p=>p&&Object.entries(p.opportunities).some(([k,f])=>a.knowledge.includes(f)&&interested(k));
 if(policy(n.livelihood)||Object.values(s.organisations??{}).some(o=>o.members[id]&&policy(o.livelihood)))return true;
 // Ambient jobs come from the existing commercial registry. A successful
 // sale can also replenish a workshop shift or helper vacancy.
 if(!s.economy?.circulation||!s.lifecycles?.[id]||!vendor)return false;
 const e=s.economy.circulation.enterprises;
 return !!e?.firms?.[vendor]||!!s.targets['casual-shift-'+vendor]?.profession?.uses;
}
