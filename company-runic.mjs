// Private GM briefing. A drawing, a working plate, an offer to lend one
// and an ally actually holding it are four different things.
import {historicalRunic,personalPortableRunic,prepareRunic,prepareRunicUse,runicCoreCapacity} from './runic.mjs';
import {hostPossessed,hostSound,runicCombatApplication} from './runic-host.mjs';
import {patternPracticeRequired} from './runic-refinement.mjs';
import {restrictedTitle} from './families.mjs';
import {prepareAffiliation} from './organisations.mjs';
import {absentBody} from './personal-manifestations.mjs';

const own=(o,k)=>!!o&&Object.hasOwn(o,k);
const record=x=>!!x&&typeof x==='object'&&!Array.isArray(x);
const only=(x,keys)=>record(x)&&Object.keys(x).every(k=>keys.includes(k));
const applications=(p,l)=>[...new Set(p.glyphs.map(k=>l.glyphs[k].application).filter(Boolean))];
const mastered=(m,l,p,k)=>m?.law===p.law&&m.patterns[k]===patternPracticeRequired(l,p);
const works=['charge-core','repair-artifact','calibrate-artifact','offer-artifact','accept-artifact','link-core','transfer-charge','inscribe'];

// Portray an untrained recipient only on their own separate turn. They
// can accept a real offer or offer the borrowed piece back to its maker.
// No training, active effect, third-party gift or purchase is implied.
export function runicHandOff(s,id,t){
 const a=s.actors[id],r=t?.runic,z=s.runicSites?.[r?.subject],v=s.runicArtifacts?.[r?.subject];
 if(!a?.agency||a.controller!=='world'||s.runic?.[id]||restrictedTitle(s,id)||!z?.portable||z.host||
   !v?.proven||own(v,'salePrice')||!only(t,['location','progress','runic'])||a.location!==t.location||
   s.runicPatterns[z.pattern].personal||!['offer-artifact','accept-artifact'].includes(r.kind))return false;
 if(r.kind==='offer-artifact'?(v.owner!==id||r.other!==v.creator):v.offer!==id)return false;
 return !prepareRunic(s,{actorId:id},t).reason;
}

// Check the direct two-second operation without resolving a strike or
// assuming a target. Range, recovery, extra investment and defence timing
// are re-quoted by combat composition when the GM declares the action.
function instrument(s,id,site,v){
 const a=s.actors[id],z=s.runicSites[site],pattern=z.pattern,p=s.runicPatterns[pattern],l=s.runicLaws[p.law];
 const roots=applications(p,l),capacity=runicCoreCapacity(l,p);
 const local=z.portable||z.location===a.location,weapon=z.host?.item;
 const reason=!local?'elsewhere':!v.integrity?'broken':p.manual&&!a.knowledge.includes(p.manual)?'manual':
  weapon&&(!hostSound(s,id,z)||s.goods.equipment?.[id]?.weapon!==weapon)?'equip-weapon':null;
 const op=!reason&&prepareRunicUse(s,{actorId:id},{location:a.location,context:{actorId:id,seconds:2,cost:0,requiresKnowledge:[]},
  runicUse:{site,application:roots[0]},...(weapon?{combat:{kind:'strike',weapon:true}}:{})});
 const blocked=reason||op.reason||(a.mana<op.cost?'mana':!v.proven?'demonstration':null);
 return {site,name:s.world.entities[site].name,pattern,design:p.name,portable:!!z.portable,proven:v.proven,integrity:v.integrity,
  ...(capacity?{capacity,charge:v.charge}:{}),...(weapon?{weapon}:{}),applications:roots,
  ...(!blocked?{strike:roots.filter(x=>runicCombatApplication(p,l,x,false)),
   counter:weapon?[]:['kinetic','magical'].filter(c=>roots.some(x=>runicCombatApplication(p,l,x,true,c)))}:{blocked}),
  ...(op&&!op.reason?{operation:{mana:op.cost,charge:op.charge,wear:op.wear}}:{}),
  ...(v.donor?{linked:v.donor}:{}),...(v.offer?{offeredTo:v.offer}:{}),
  ...(v.creator&&v.creator!==id?{madeBy:v.creator}:{}),
  ...(z.portable&&!weapon&&!p.personal&&v.proven&&v.integrity&&!own(v,'salePrice')?{canOffer:true}:{})};
}

export function runicRole(s,id){
 const a=s.actors[id],m=s.runic?.[id],l=s.runicLaws?.[m?.law];
 if(!a?.living)return;
 const tools=[],support=[],incoming=[];
 for(const [site,v] of Object.entries(s.runicArtifacts??{})){
  if(v.owner===id&&hostPossessed(s,id,s.runicSites[site]))tools.push(instrument(s,id,site,v));
  else if(v.creator===id&&v.owner!==id)support.push({site,holder:v.owner,charge:v.charge,integrity:v.integrity});
  if(v.offer===id)incoming.push({site,from:v.owner});
 }
 if(!m&&!tools.length&&!incoming.length)return;
 const designs=Object.keys(m?.patterns??{}).filter(k=>mastered(m,l,s.runicPatterns[k],k));
 const signatures=designs.filter(k=>s.runicPatterns[k].personal===id).map(pattern=>{
  const tool=tools.find(t=>t.pattern===pattern);
  return {pattern,name:s.runicPatterns[pattern].name,...(tool?{site:tool.site,proven:tool.proven}:{requires:'inscription'})};
 });
 const restricted=restrictedTitle(s,id),preparation=[];
 // These targets are existing opportunities, never commands to lend or
 // accept. Check both sides independently, including untrained recipients.
 if(a.living.health.hp&&!s.lifecycles?.[id]?.death&&!absentBody(a)){
  for(const targetId in s.targets){
   const t=s.targets[targetId],r=t.runic,u=t.runicUse;
   if(t.location!==a.location||t.secret||t.opportunity||t.sponsorshipAccess||!r&&!u)continue;
   if(t.affiliation){
    const o=s.organisations?.[t.affiliation.id];
    if(!o||!a.knowledge.includes(o.entryFact??'fact-'+t.affiliation.id)||prepareAffiliation(s,t,id)?.reason)continue;
   }
   if(u){
    const c=t.context;
    if(c?.actorId!==id||!only(t,['location','progress','context','runicUse'])||!c.uses||!tools.some(x=>x.site===u.site)||!c.requiresKnowledge.every(k=>a.knowledge.includes(k)))continue;
    const p=prepareRunicUse(s,{actorId:id},t);
    if(!p.reason&&a.mana>=p.cost)preparation.push({intent:'attempt',targetId,site:u.site,application:u.application,mana:p.cost,wear:p.wear,charge:p.charge});
    continue;
   }
   const study=r.kind==='study-glyph'&&m?.order===0&&r.law===m.law&&(!Object.keys(m.study).length||own(m.study,r.subject));
   if(restricted||!only(t,['location','progress','runic','affiliation'])||!(study||works.includes(r.kind))||!m&&!runicHandOff(s,id,t))continue;
   const subject=r.subject;
   if(!study&&!tools.some(x=>x.site===subject)&&!incoming.some(x=>x.site===subject)&&
      !(r.kind==='inscribe'&&designs.includes(s.runicSites[subject]?.pattern)))continue;
   const p=prepareRunic(s,{actorId:id},t);
   if(!p.reason&&a.mana>=p.action.cost)preparation.push({intent:'cultivate-runic',targetId,kind:r.kind,subject,
    ...(r.other?{other:r.other}:{}),mana:p.action.cost,seconds:p.action.seconds});
  }
 }
 return {order:m?.order??0,patterns:designs.length,signatures,tools,preparation,
  ...(restricted?{restricted:true}:{}),...(incoming.length?{incoming}:{}),...(support.length?{support}:{}),
  ...(m?.order&&!tools.length&&!support.length?{requires:'working inscription'}:{})};
}

// Supply a missing historical toolkit once. Only an existing maker's
// established patterns qualify. There is no restock after loss, transfer,
// deliberate expenditure or a previous disclosure. A personal design
// still needs a real demonstration, even when the workpiece exists.
export function recordPriorInscriptions(s,plans,world,inputs){
 if(!s.embodiedAscension||!record(plans)||!Object.keys(plans).length||
    !only(inputs,['entities','facts','runicSites']))throw Error('invalid historical workshop');
 const prior=new Set();
 for(const h of Object.values(s.history))for(const id of Object.keys(h.result.world?.priorInscriptions??{}))prior.add(id);
 for(const v of Object.values(s.runicArtifacts??{})){prior.add(v.owner);prior.add(v.creator);}
 const records={},seen=new Set(),facts=new Set();
 for(const [id,plan] of Object.entries(plans)){
  const a=s.actors[id],m=s.runic?.[id],l=s.runicLaws?.[m?.law],life=s.lifecycles?.[id];
  const f=s.world.facts[plan?.fact],foundation=m?.historicalOrder;
  if(!own(s.actors,id)||a.controller!=='world'||!a.agency||!a.living?.health?.hp||a.possession||a.combatCoordinates||
    a.combatHold?.until>s.time||absentBody(a)||!life||life.death||s.reincarnations?.[id]||restrictedTitle(s,id)||
    prior.has(id)||!l?.refinementLaw||!m.order||foundation?.order!==m.order||!a.knowledge.includes(foundation.fact)||
    !only(plan,['fact','inscriptions'])||!record(plan.inscriptions)||!Object.keys(plan.inscriptions).length||
    !world.registered.facts?.includes(plan.fact)||facts.has(plan.fact)||f?.kind!=='fact'||f.discovery!=='narrative'||
    f.scene||f.sceneAt!==undefined||f.entityId!==s.world.facts[foundation.fact].entityId||
    !s.world.entities[f.entityId].links.some(x=>x.kind==='actor'&&x.id===id))throw Error('invalid historical maker');
  const learnedPatterns=[];
  let fixed=0,portable=0,signature=0;
  for(const [site,c] of Object.entries(plan.inscriptions)){
   const z=s.runicSites?.[site],p=s.runicPatterns?.[z?.pattern],e=s.world.entities[site];
   if(!world.registered.entities?.includes(site)||!world.registered.runicSites?.includes(site)||seen.has(site)||
     e?.kind!=='object'||e.links?.length!==1||e.links[0].kind!=='actor'||e.links[0].id!==id||
     !only(z,['pattern','location','portable'])||z.location!==a.location||!p||!mastered(m,l,p,z.pattern)||
     p.personal&&p.personal!==id||!only(c,['integrity','charge'])||!Number.isSafeInteger(c.integrity)||c.integrity<1||
     c.integrity>l.materials[p.material].durability||!Number.isSafeInteger(c.charge)||c.charge<0||
     c.charge>(p.core?l.cores[p.core].capacity:0)||z.portable&&m.order<6&&!personalPortableRunic(s,id,l,m,p))
    throw Error('invalid earlier inscription');
   if(p.personal)signature++;
   else if(z.portable)portable++;
   else fixed++;
   if(!learnedPatterns.includes(z.pattern))learnedPatterns.push(z.pattern);
   seen.add(site);
  }
  // A matched pair for a maker who can link cores. No pre-linked
  // network, current calibration, activation, transfer or charge refill.
  if(signature>1||portable>1||fixed>(m.order>=7?2:1))throw Error('invalid workshop size');
  historicalRunic(s,id,{order:m.order,learnedPatterns,inscriptions:plan.inscriptions},world,plan.fact);
  for(const site of Object.keys(plan.inscriptions)){
   if(s.runicPatterns[s.runicSites[site].pattern].personal)s.runicArtifacts[site].proven=false;
  }
  a.knowledge.push(plan.fact);
  facts.add(plan.fact);
  records[id]={fact:plan.fact,foundation:foundation.fact,sites:Object.keys(plan.inscriptions)};
 }
 if(world.registered.entities.length!==seen.size||world.registered.runicSites.length!==seen.size||
    world.registered.facts.length!==facts.size)throw Error('unmatched workshop declaration');
 return records;
}
