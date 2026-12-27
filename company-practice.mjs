// A personal approach is an influence on choices, never an action grant.
// All of its opportunities are real registry targets. Nothing here can
// supply a person, spend their consent or claim an outcome on their behalf.
import {pursuitRole} from './company-roles.mjs';
import {createHash} from 'node:crypto';
import {ordinarySkillNames} from './contextual-checks.mjs';
import {absentBody,personalManifestations,manifestationForms,groupManifestations,mapManifestations,authoredArts,knownSource,expressionUses,responseWorking} from './personal-manifestations.mjs';
import {nativeAttainments} from './ancestry-evidence.mjs';
import {restrictedTitle} from './families.mjs';
import {beastRole} from './company-beasts.mjs';
import {runicRole} from './company-runic.mjs';
import {devotionalRole} from './company-devotions.mjs';

const record=x=>!!x&&typeof x==='object'&&!Array.isArray(x);
const only=(o,keys)=>record(o)&&Object.keys(o).every(k=>keys.includes(k));
const label=(x,max=240)=>typeof x==='string'&&x.trim().length>0&&x.length<=max;
const own=(o,k)=>Object.hasOwn(o??{},k);
const living=(s,id)=>s.actors[id]?.living?.health.hp>0&&!s.lifecycles?.[id]?.death&&!absentBody(s.actors[id]);
const paths=['martial','arcane','soul','dimensional','transmutation','covenant','mysticism','runic'];
const approaches=['protect','harry','breach','screen','rescue','direct','supply','observe','evade','contain'];
const fieldId=id=>'field-'+(id.length<=64?id:createHash('sha256').update(id).digest('hex').slice(0,40));
function option(s,id,x){
 if(!only(x,['intent','targetId'])||!own(s.targets,x.targetId)||!label(x.targetId,80))return false;
 const t=s.targets[x.targetId];
 if(t.secret||t.combat||t.opportunity||t.context?.actorId&&t.context.actorId!==id)return false;
 if(x.intent==='attempt')return t.context?.actorId===id;
 return paths.some(k=>x.intent==='cultivate-'+k&&t[k]&&
  (s[k==='soul'?'souls':k]?.[id]?.law===t[k].law||
   k==='mysticism'&&s.mysticismSites?.[t[k].site]?.patron===id));
}
// A registered walk to a local place of worship can discover that site's
// narrative fact. It cannot discover arbitrary secrets or award a rite.
export function shrineApproach(s,q,t){
 const id=q.actorId,a=s.actors[id],c=t?.context,m=s.mysticism?.[id];
 if(!m||q.intent!=='attempt'||c?.actorId!==id||c.uses!==1||t.location!==a.location||
    !a.agency.companyPractice?.plans.some(x=>x.targetId===q.targetId&&x.intent===q.intent)||
    !only(t,['location','progress','context'])||!only(c,['actorId','description','requiresKnowledge','successFacts','cost','dc','seconds','uses'])||
    !c.requiresKnowledge.some(k=>knownSource(s,id,k))||c.successFacts.length!==1)return false;
 const fact=c.successFacts[0],f=s.world.facts[fact];
 return f?.kind==='fact'&&f.discovery==='narrative'&&!a.knowledge.includes(fact)&&
  Object.values(s.mysticismSites??{}).some(x=>x.fact===fact&&x.location===a.location&&x.law===m.law);
}
export function validateCompanyPractice(s,id){
 const a=s.actors[id],p=a.agency?.companyPractice;
 if(!only(p,['source','role','approach','plans','field'])||a.controller!=='world'||!label(p.role,120)||
    !approaches.includes(p.approach)||!knownSource(s,id,p.source)||!Array.isArray(p.plans)||p.plans.length>24||
    new Set(p.plans.map(x=>x?.targetId)).size!==p.plans.length||
    p.plans.some(x=>!only(x,['targetId','intent'])||!label(x.targetId,80)||!own(s.targets,x.targetId)||
      x.intent!=='attempt'&&!paths.some(k=>x.intent==='cultivate-'+k)||
      s.targets[x.targetId].context?.actorId&&s.targets[x.targetId].context.actorId!==id)||
    own(p,'field')&&(p.field!==fieldId(id)||s.targets[p.field]?.context?.actorId!==id||
      !s.targets[p.field].context.requiresKnowledge.includes(p.source)||!s.targets[p.field].context.check))
  throw Error('invalid personal role');
}
export function registerCompanyPractice(s,plans,register,developNpcDisposition){
 const rows=Object.entries(plans??{}),targets={},facts={},records={},goals={};
 if(!s.embodiedAscension||!record(plans)||!rows.length||rows.length>50)throw Error('invalid company size');
 for(const [id,p] of rows){
  const a=s.actors[id];
  if(!own(s.actors,id)||!a.agency||a.controller!=='world'||!living(s,id)||a.possession||a.combatCoordinates||
    a.combatHold?.until>s.time||s.reincarnations?.[id]||own(a.agency,'companyPractice')||
    !only(p,['source','role','approach','plans','field'])||!knownSource(s,id,p.source)||
    !label(p.role,120)||!approaches.includes(p.approach)||!Array.isArray(p.plans)||
    !p.plans.length&&!p.field||p.plans.length>24||!p.plans.every(x=>option(s,id,x)))throw Error('invalid practice for '+id);
  const {source,role,approach}=p;
  const plan={source,role,approach,plans:structuredClone(p.plans)};
  if(own(p,'field')){
   const x=p.field;
   if(!only(x,['description','finding','skill','motive','priority','seconds','dc'])||!label(x.description,480)||!label(x.finding,480)||
      !ordinarySkillNames.includes(x.skill)||!Number.isInteger(x.dc)||x.dc<1||x.dc>40||
      !Number.isInteger(x.seconds)||x.seconds<1||x.seconds>86400)throw Error('invalid field exercise');
   const targetId=fieldId(id),discovery='fact-'+targetId;
   facts[discovery]={kind:'fact',discovery:'resolved',entityId:s.world.facts[source].entityId,text:x.finding};
   targets[targetId]={location:a.location,progress:0,context:{actorId:id,description:x.description,check:{skill:x.skill},
    uses:1,seconds:x.seconds,cost:0,dc:x.dc,requiresKnowledge:[source],successFacts:[discovery]}};
   goals[id]={id:targetId,intent:'attempt',targetId,motive:x.motive,priority:x.priority,repeat:false,requiresKnowledge:source};
   plan.field=targetId;
  }
  records[id]=plan;
 }
 const world=Object.keys(targets).length?register(s,{targets,facts}):{registered:{facts:[],targets:[]}};
 for(const [id,p] of Object.entries(records)){
  if(goals[id])developNpcDisposition(s,id,{newGoals:[goals[id]]});
  s.actors[id].agency.companyPractice=structuredClone(p);
  validateCompanyPractice(s,id);
 }
 world.companyPractice=records;
 return world;
}

// A projection of what is actually learned. A deployment, local anchor,
// conditioned body or proof is deliberately separate from a high rank.
function pathPractice(s,id,path){
 const a=s.actors[id],m=s[path==='soul'?'souls':path][id];
 if(path==='runic')return runicRole(s,id);
 if(path==='covenant'||path==='mysticism')return devotionalRole(s,id,path);
 if(path==='martial'){
  const techniques=Object.entries(m.depth?.techniques??{}).filter(([,p])=>p.proven).flatMap(([key])=>{
   const t=s.martialTechniques[key];
   return !t||t.knowledge&&!a.knowledge.includes(t.knowledge)?[]:[{key,name:t.name,applications:t.applications}];
  });
  return {techniques,awake:!!m.awake,available:m.vital??0,weapon:s.goods?.equipment?.[id]?.weapon};
 }
 if(path==='arcane'){
  const spells=Object.entries(m.spells??{}).filter(([,p])=>p.proven).flatMap(([key])=>{
   const t=s.arcaneSpells[key];
   return !t||t.manual&&!a.knowledge.includes(t.manual)?[]:[{key,name:t.name,components:t.components,sustained:!!t.sustained}];
  });
  return {spells,mana:a.mana,field:m.middle?.field?.until>s.time&&m.middle.field.location===a.location};
 }
 if(path==='soul')return {units:m.su,proofs:m.proofs,forms:m.proofs.filter(x=>['projection','incarnation','split','domain','world','primordial'].includes(x)),
  access:['projection','incarnation','split','domain'].filter(k=>m.manifestations?.[k]?.until>s.time&&m.manifestations[k].location===a.location)};
 if(path==='dimensional'){
  const anchors=(m.anchors??[]).filter(k=>a.knowledge.includes(s.dimensionalAnchors[k]?.fact));
  return {anchors,local:anchors.filter(k=>s.dimensionalAnchors[k].location===a.location),
   applications:m.proofs.filter(k=>['orient','weave','fold','passage','boundary'].includes(k)),strain:m.strain,resonance:m.sru};
 }
 return {organs:m.modifications??[],integrated:m.integrated??[],metabolic:m.metabolic,charge:m.gcu,strain:m.strain,
  remaining:m.form?.remaining??0,adaptation:m.adaptationProof};
}

// Report what the individual can work with before their first personal
// expression. These observations are not additional progression gates.
function foundation(path,practice){
 switch(path){
  case 'martial':return !practice.awake?'physical conditioning':practice.techniques.length?'proven techniques':'awakened circulation';
  case 'arcane':return practice.spells.length?'proven spells':'principle study';
  case 'soul':return practice.proofs.includes('perceive')?'perception and refinement':'study perception';
  case 'dimensional':return practice.anchors.length?'known anchors':'orientation';
  case 'transmutation':return practice.integrated.length?'integrated modifications':'cellular study';
  case 'runic':return practice.signatures.some(x=>x.site&&!x.proven)?'personal inscription awaiting demonstration':
   practice.tools.length?'ordinary inscription':practice.support?.length?'equipment on loan':'glyph and pattern study';
  case 'covenant':return practice.spirit?'independent spirit development':
   practice.agreements.some(x=>x.status==='fulfilled')?'fulfilled pact':practice.partners.length?'spirit contact':'seek a willing spirit';
  case 'mysticism':return practice.patron?'patron and liturgy':'seek a patron';
 }
}
function infer(a,arts,specialties){
 const p=a.agency.personality;
 if(arts.some(x=>x.focus==='guard'))return 'protect';
 if(arts.some(x=>x.focus==='stride'))return 'harry';
 if(specialties.includes('healing'))return 'rescue';
 if(specialties.includes('leadership'))return 'direct';
 if(p.caution>p.ambition+20)return 'screen';
 if(p.compassion>=75)return 'protect';
 if(p.ambition>=80)return 'breach';
 return p.caution>=60?'observe':'contain';
}
// Only the GM receives comparisons. No other bearer, location, history,
// target or technique is disclosed, even when an entire repertoire matches.
function personalDevelopment(s,id,repertoire,source,plans){
 const selected=repertoire.filter(x=>x.foundation.form==='personal'&&!x.bound&&!x.suppressed&&!x.legacy);
 const result=new Map();
 if(!selected.length)return result;
 const peers=authoredArts(s).filter(x=>x.owner!==id&&x.responses&&s.actors[x.owner]?.agency&&living(s,x.owner)&&
  !x.retiredBy&&!x.sacrificedFor&&!x.passedOn&&!x.dismissed&&!x.usurped&&!x.suppressed&&!x.bound&&!x.legacy);
 const moves=x=>JSON.stringify([...new Set(x.responses.map(r=>responseWorking(s,r)))].sort());
 const plain=t=>t?.trim().toLowerCase().replace(/\s+/g,' ');
 for(const art of selected){
  const others=peers.filter(x=>x.discipline===art.discipline);
  const shared=['name','principle','appearance'].filter(k=>art[k]&&others.some(x=>plain(x[k])===plain(art[k])));
  const actions=moves(art);
  const same=others.filter(x=>moves(x)===actions);
  if(same.length)shared.push('applications');
  const proven=art.responses.filter(x=>art.demonstrations[x.id]>0).map(x=>x.id);
  const mastered=art.mastered??[],leads=[];
  if(source&&(proven.length||mastered.length))for(const step of plans){
   const t=s.targets[step.targetId];
   if(step.intent!=='attempt'||!t?.[expressionUses[art.discipline]]||t.context?.actorId!==id||
      t.secret||t.opportunity||t.combat||t.context.uses===0||t.location!==s.actors[id].location||
      t.context.manifestation&&t.context.manifestation.foundation!==art.foundation.id)continue;
   const key=responseWorking(s,{invoke:step.targetId});
   if(!art.responses.some(x=>responseWorking(s,x)===key))leads.push(step.targetId);
  }
  const repeated=same.some(x=>['name','principle','appearance'].some(k=>art[k]&&plain(x[k])===plain(art[k])));
  result.set(art.foundation.id,{shared,...(repeated?{repeated:true}:{}),proven,mastered,leads});
 }
 return result;
}
export function companyProfile(s,id,arts,prepared){
 const a=s.actors[id];
 if(!a?.agency||a.controller!=='world'||!s.embodiedAscension)return;
 if(!living(s,id)||a.possession)return {status:'unavailable'};
 const beast=beastRole(s,id,prepared);
 const restricted=restrictedTitle(s,id),p=a.agency.companyPractice,original=p??pursuitRole(a,id);
 const special=s.checkProfiles?.[id]?.specialties??[];
 const native=restricted?[]:nativeAttainments(s,id);
 const repertoire=native.length?manifestationForms(arts??personalManifestations(s,id)).filter(x=>!x.retiredBy&&!x.sacrificedFor&&!x.passedOn&&!x.dismissed&&!x.usurped):[];
 const personal=original?.source??['fact-direction-'+id,'fact-'+id+'-outlook','fact-life-'+id,...(s.backgrounds?.[id]?.events??[]).map(x=>x.fact),...a.knowledge].find(k=>knownSource(s,id,k));
 const development=personalDevelopment(s,id,repertoire,personal,p?.plans??[]);
 const groups=groupManifestations(s,id,repertoire);
 const route=native.map(({path,stage})=>{
  const forms=mapManifestations(groups.filter(x=>x.discipline===path),x=>({name:x.name,foundation:x.foundation,
   ...(x.principle?{principle:x.principle}:{}),...(x.appearance?{appearance:x.appearance}:{}),
   ...(x.maturity||x.stage?{maturity:x.maturity??x.stage}:{}),
   ...(development.has(x.foundation.id)?{development:development.get(x.foundation.id)}:{}),
   ...(x.responses?{applications:x.responses.map(r=>({id:r.id,name:r.name,mastered:x.mastered?.includes(r.id)??false,
    ...(r.variation?{variation:r.variation}:{})}))}:{})}));
  const options=prepared?.options?.filter(x=>x.system===path),practice=pathPractice(s,id,path);
  return {path,stage,forms,practice,...(!forms.length&&practice?{development:foundation(path,practice)}:{}),
   ...(options?.length?{preparations:options.map(x=>x.targetId)}:{})};
 });
 const basis=personal?{source:personal,history:s.world.facts[personal].text}:{};
 const plans=p?[...(p.field?[{intent:'attempt',targetId:p.field}]:[]),...p.plans.map(x=>({...x}))]:[];
 for(const g of a.agency.goals)if(!g.done&&g.id.startsWith('pursue-')&&s.targets[g.targetId]?.context?.actorId===id&&
     !plans.some(x=>x.targetId===g.targetId))plans.push({intent:g.intent,targetId:g.targetId,initiative:'npc-turn'});
 // A beneficiary can decline without studying the priest's discipline.
 // Offer both independent responses only while the offer is pending.
 const b=s.mysticismBlessings?.[id];
 if(b?.status==='offered'&&b.until>s.time&&b.source!==id){
  const replies=new Map();
  for(const [targetId,t] of Object.entries(s.targets)){
   const r=t.mysticism;
   if(r?.site!==b.site||t.location!==a.location||!only(t,['location','progress','mysticism'])||
      !['accept-intercession','decline-intercession'].includes(r.kind))continue;
   const earlier=replies.get(r.kind);
   if(!earlier||r.seconds<s.targets[earlier].mysticism.seconds)replies.set(r.kind,targetId);
  }
  for(const [decision,targetId] of replies){
   const step=plans.find(x=>x.targetId===targetId);
   const response={decision,source:b.source,until:b.until};
   if(step)Object.assign(step,response);
   else plans.push({intent:'cultivate-mysticism',targetId,...response});
  }
 }
 const trades=Object.keys(a.career??{});
 const supplied=!restricted&&!s.runic?.[id]&&runicRole(s,id);
 const approach=original?.approach??beast?.approach??infer(a,repertoire,special);
 const role=original?.role??beast?.role??a.agency.combatStyle?.name??trades[0]??special[0]??approach;
 const needs=[];
 if(!personal)needs.push('individual history');
 for(const x of route){
  for(const form of manifestationForms(x.forms))if(form.development?.repeated)
   needs.push(x.path+' · '+form.name+' shares its applications and presentation');
  if(!x.forms.length&&!x.development)needs.push(x.path+' practice');
  if(x.practice?.requires)needs.push(x.practice.requires);
  if(!x.forms.length&&x.stage&&!(p?.plans.length||x.preparations?.length||x.practice?.preparation?.length||x.practice?.options?.length)&&
     !(x.path==='martial'&&!x.practice?.awake))needs.push(x.path+' personal application or next lesson');
 }
 if(!plans.length&&!beast&&!a.agency.goals.some(g=>!g.done))needs.push('a feasible next action');
 return structuredClone({role,approach,...basis,restricted,skills:special,trades,paths:route,
  ...(beast?{beast}:{}),...(supplied?{supplied}:{}),plans,...(needs.length?{review:needs}:{})});
}
