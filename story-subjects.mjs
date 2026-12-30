import {untrackedPopulation,regionAt} from './world-scope.mjs';
// A name can travel before its owner enters individual simulation. Reports,
// physical traces and the private identification have separate knowledge.
import {localCalendarDate} from './immersion.mjs';
import {expandHistoricalHousehold} from './contextual-household.mjs';
import {linkedCharacterBatch} from './linked-character.mjs';
import {vocationalHistory} from './vocational-history.mjs';
import {isPersonified} from './species.mjs';

const only=(x,keys)=>!!x&&typeof x==='object'&&!Array.isArray(x)&&Object.keys(x).every(k=>keys.includes(k));
const id=x=>typeof x==='string'&&/^[a-zA-Z0-9_-]{1,60}$/.test(x)&&!['constructor','prototype','__proto__'].includes(x);
const text=x=>typeof x==='string'&&x.trim().length>0;
const list=(a,check,max=12)=>Array.isArray(a)&&a.length<=max&&new Set(a).size===a.length&&a.every(check);
const has=(map,k)=>typeof k==='string'&&!!map&&Object.hasOwn(map,k);
const entity=id=>({kind:'entity',id});
const unique=xs=>[...new Set(xs)];
const normal=x=>x.normalize('NFKC').toLowerCase().trim().replace(/\s+/gu,' ');
export const reported=e=>['reported-person','reported-beast','reported-spirit'].includes(e?.kind);
export function identity(s,subject){
 const e=s.world.entities['identity-'+subject];
 if(!e)return {};
 const actorId=e.links.find(l=>l.kind==='actor')?.id;
 return actorId?{actorId}:{dismissed:true};
}
export function validateIdentity(s,key,e){
 const subject=key.slice(9),refs=e.links.filter(l=>l.kind==='actor');
 if(key!=='identity-'+subject||!reported(s.world.entities[subject])||!e.links.some(l=>l.kind==='entity'&&l.id===subject)||
  refs.length>1||refs.length&&s.actors[refs[0].id].controller!=='world')throw Error('invalid reported identity');
}
export function citesSubject(s,f,subject){
 if(!f)return false;
 const e=s.world.entities[f.entityId];
 return f.entityId===subject||e.kind!=='identity-record'&&
  (['testimony','event-notice'].includes(e.kind)||f.kind==='rumour'||f.kind==='belief')&&
  e.links.some(l=>l.kind==='entity'&&l.id===subject);
}
export function recordReport(s,r,register,reveal){
 const es=s.world.entities,fs=s.world.facts;
 if(!only(r,['id','subject','location','source','text','anchors','witnesses','tellers','trail','sources'])||
  !id(r.id)||!has(es,r.location)||!text(r.source)||!text(r.text)||
  !list(r.anchors??[],k=>has(es,k))||!list(r.sources??[],k=>has(fs,k)&&es[fs[k].entityId].kind!=='identity-record')||
  !list(r.tellers??[],k=>has(s.actors,k)&&s.actors[k].agency&&r.witnesses?.includes(k))||
  !list(r.witnesses??[],k=>has(s.actors,k)&&s.actors[k].location===r.location))
  throw Error('invalid testimony or absent listener');
 const entities={},facts={},targets={},key='report-'+r.id,fact='fact-'+key;
 let subject=r.subject;
 if(typeof subject!=='string'){
  if(!only(subject,['id','name','kind'])||!id(subject.id)||typeof subject.kind!=='string'||!text(subject.name)||!reported({kind:'reported-'+subject.kind})||
    Object.values(es).some(e=>reported(e)&&normal(e.name)===normal(subject.name)))
   throw Error('invalid or repeated subject, reuse the existing reference');
  entities[subject.id]={kind:'reported-'+subject.kind,name:subject.name,summary:'Named in the account of '+r.source+'.',
   links:unique([r.location,...(r.anchors??[])]).map(entity)};
  subject=subject.id;
 }else if(!id(subject)||!reported(es[subject]))throw Error('unknown reported subject');
 if(key===subject)throw Error('testimony cannot be its subject');
 const date=s.calendars?localCalendarDate(s,r.location):null;
 const stamp=date?date.day+' '+date.month+' '+date.year+' '+date.era:'World second '+s.time;
 entities[key]={kind:'testimony',name:r.source,summary:stamp+' at '+es[r.location].name,
  links:unique([subject,r.location,...(r.anchors??[]),...(r.sources??[]).map(k=>fs[k].entityId)]).map(entity)};
 facts[fact]={entityId:key,text:stamp+', '+r.source+' — '+r.text,kind:'rumour',discovery:'narrative'};
 if(r.trail!==undefined){
  const t=r.trail,trace='fact-trace-'+r.id,task='trace-'+r.id;
  if(!only(t,['location','description','finding','seconds','cost','dc'])||!has(es,t.location)||!text(t.finding)||
    !text(t.description)||!Number.isSafeInteger(t.dc)||t.dc<1)throw Error('invalid investigation');
  entities[key].links.push({kind:'target',id:task});
  facts[trace]={entityId:key,text:t.finding,kind:'fact',discovery:'resolved'};
  targets[task]={location:t.location,progress:0,context:{sharedSurvey:true,description:t.description,
   seconds:t.seconds,cost:t.cost,dc:t.dc,uses:1,requiresKnowledge:[fact],successFacts:[trace]}};
 }
 for(const [i,npc] of (r.tellers??[]).entries()){
  targets['ask-'+r.id+'-'+i]={location:r.location,progress:0,social:{npc,kind:'request-knowledge',topic:fact,seconds:120}};
 }
 const world=register(s,{entities,facts,targets});
 world.report={subject,fact,at:s.time,sources:r.sources??[],listeners:(r.witnesses??[]).map(actorId=>reveal(s,{actorId,facts:[fact]}))};
 // Only the new account may be offered. A later conversation still
 // requires the right teller, time, location and social decision.
 for(const npc of r.tellers??[])s.actors[npc].agency.shareable.push(fact);
 return world;
}

// Add the institution and kin group together. A newly established chief has
// duties and a household, but no inherited treasury or command over a court.
function clanBatch(s,c){
 if(!only(c,['id','name','seat','history','anchors','chief','kin'])||!id(c.id)||!text(c.name)||!text(c.history)||
  !has(s.world.entities,c.seat)||!list(c.anchors??[],k=>has(s.world.entities,k))||!id(c.chief?.id)||
  !Array.isArray(c.kin??[])||(c.kin??[]).length>4||[c.chief,...(c.kin??[])].some(p=>!id(p?.id)||p.houses!==undefined)||
  Object.entries(s.world.entities).some(([k,e])=>(s.families?.[k]||s.organisations?.[k])&&normal(e.name)===normal(c.name)))
  throw Error('invalid or repeated clan');
 const k=c.id,fact='fact-'+k+'-charter',members=[c.chief,...(c.kin??[])].map(p=>({...p,shareable:p.shareable??[],
  knowledge:unique([fact,...(p.knowledge??[])])}));
 const b=expandHistoricalHousehold(s,{household:{family:k,location:c.seat,context:[fact],members},
  entities:{[k]:{kind:'clan',name:c.name,summary:c.history,links:[...unique([c.seat,...(c.anchors??[])]).map(entity),
   {kind:'actor',id:c.chief.id}]}},
  facts:{[fact]:{entityId:k,kind:'fact',text:c.history,discovery:'narrative'}},
  families:{[k]:{law:[],organisation:k}},accounts:[k],stocks:{[k]:{}},
  organisations:{[k]:{entryRole:'member',open:false,roles:{member:{title:'Clan member',rank:0,permissions:[]},
   chief:{title:'Clan chief',rank:2,permissions:['appoint','command','treasury']}},
   members:Object.fromEntries(members.map(p=>[p.id,{role:p.id===c.chief.id?'chief':'member'}])),objectives:{}}}});
 return b;
}
export function combineRecords(world,receipt){
 for(const [key,ids] of Object.entries(receipt.registered))(world.registered[key]??=[]).push(...ids);
 for(const [key,v] of Object.entries(receipt))if(key!=='registered'){
  if(world[key]===undefined)world[key]=v;
  else if(Array.isArray(v))world[key].push(...v);
  else Object.assign(world[key],v);
 }
 return world;
}
// One named life may already be counted in a local species total. Use
// the ordinary ecology reservation, never add another animal to the herd.
function creatureBatch(s,p,kind){
 const {beast,spirit,context,...life}=p;
 if(!only(life,['name','story','id','location','age','traits','relationships','goals','history','knowledge'])||
   Boolean(beast)===Boolean(spirit)||kind!==(beast?'reported-beast':'reported-spirit'))
  throw Error('invalid reported creature');
 const {id,location,name}=life;
 const b=expandHistoricalHousehold({...s},{characters:{location,context,
  members:[{...life,race:'human',gender:'nonbinary',shareable:[]}]}});
 const a=b.actors[id],entry=b.entities['person-'+id],key='fact-'+id+'-biography';
 if(beast){
  const region=regionAt(s,location),{species,anatomy,hp,mana,attribute}=beast;
  if(!only(beast,['species','anatomy','hp','mana','attribute'])||!region||!has(s.wildSpecies,species)||
    ['plant','frontier-producer'].includes(s.wildSpecies[species].family)||!untrackedPopulation(s,region,species)||!list(anatomy,text,32)||
    !anatomy.length||![hp,mana,attribute].every(Number.isSafeInteger)||hp<=0||mana<0||attribute<=0)
   throw Error('a beast needs a living, untracked local population and an appropriate body');
  entry.kind='beast';
  if(!entry.links.some(l=>l.kind==='entity'&&l.id===species))entry.links.push(entity(species));
  a.living={name,origin:'wildlife',health:{hp,maxHp:hp,injuries:[],
   ...(a.living.health.stamina!==undefined?{stamina:100,maxStamina:100}:{})}};
  a.wildlife={species,region,anatomy:[...anatomy],aggressive:false};
  a.mana=mana;a.attribute=attribute;a.agency.carePolicy='never';delete b.targets['greet-'+id];
 }else{
  if(!only(spirit,['nature','axis'])||!text(spirit.nature)||!Number.isSafeInteger(spirit.axis))throw Error('invalid spirit history');
  entry.kind='spirit';a.living={name,origin:'spirit',health:a.living.health};
  b.spirits={[id]:{nature:spirit.nature,axis:spirit.axis,fact:key}};
 }
 return b;
}
export function developSubject(s,d,register,attain){
 const es=s.world.entities,fs=s.world.facts;
 if(!only(d,['subject','actorId','character','creature','dismissed','account','sources','createClan','economicHistory'])||
   !id(d.subject)||!reported(es[d.subject])||has(es,'identity-'+d.subject)||!text(d.account)||
   !list(d.sources,k=>has(fs,k)&&citesSubject(s,fs[k],d.subject))||!d.sources.length||
   ['actorId','character','creature','dismissed'].filter(k=>Object.hasOwn(d,k)).length!==1||
   d.dismissed!==undefined&&d.dismissed!==true||d.createClan!==undefined&&!d.character)
  throw Error('unsubstantiated, conflicting or previously settled identity');
 const subject=d.subject,key='identity-'+subject,world={registered:{}},a=d.character?.id??d.creature?.id??d.actorId;
 let historicalAttainment;
 if(d.character||d.creature){
  const person=structuredClone(d.character??d.creature);
  if(!id(person.id)||!text(person.name)||!text(person.story)||!has(es,person.location)||
    d.character&&es[subject].kind!=='reported-person'||Object.values(s.actors).some(x=>x.living?.name&&normal(x.living.name)===normal(person.name)))
   throw Error('invalid or repeated person, check existing lives');
  if(d.createClan){
   const c=d.createClan;
   combineRecords(world,register(s,clanBatch(s,c)));
   const charter='fact-'+c.id+'-charter';
   person.houses=unique([...(person.houses??[]),c.id]);
   person.context=unique([...(person.context??[]),charter]);
   person.knowledge=unique([...(person.knowledge??[]),charter]);
   (person.memberships??={})[c.id]??={event:'biography',role:'member'};
  }
  const {historicalAttainment:plan,...batch}=d.creature?creatureBatch(s,person,es[subject].kind):linkedCharacterBatch(s,person);
  historicalAttainment=plan;
  const life=register(s,batch);
  if(plan)life.historicalAttainment=attain(plan,life);
  combineRecords(world,life);
  const profiles=(world.registered.actors??[]).filter(k=>!s.checkProfiles?.[k]);
  if(profiles.length)combineRecords(world,register(s,{checkProfiles:Object.fromEntries(profiles.map(k=>[k,vocationalHistory(s,k).profile]))}));
 }
 if(has(d,'economicHistory')){
  if(!d.character)throw Error('only a newly established person can introduce prior holdings here');
  const accounts=new Set([a,d.createClan?.id,d.createClan?.chief?.id,...(d.createClan?.kin??[]).map(k=>k.id)]);
  if(!only(d.economicHistory,['profiles','streams'])||
     Object.values(d.economicHistory.streams??{}).some(row=>!accounts.has(row?.from)&&!accounts.has(row?.to)))
   throw Error('unrelated agreements');
  if(Object.keys(d.economicHistory?.profiles??{}).some(k=>!accounts.has(k)))throw Error('unrelated history');
  world.economicHistory=register(s,{economicHistory:d.economicHistory}).economicHistory;
 }
 if(!d.dismissed){
  const actor=s.actors[a];
  if(!has(s.actors,a)||!actor?.living||actor.controller!=='world')throw Error('use an established world actor');
  const type=s.spirits?.[a]?'spirit':actor.wildlife&&!isPersonified(actor)?'beast':'person';
  if(es[subject].kind!=='reported-'+type)throw Error('wrong kind of subject');
 }
 const links=unique([subject,...d.sources.map(k=>fs[k].entityId)]).map(entity);
 if(a)links.push({kind:'actor',id:a});
 const record={kind:'identity-record',name:es[subject].name,summary:d.account,links};
 combineRecords(world,register(s,{entities:{[key]:record}}));
 world.identification={subject,sources:[...d.sources],...(a?{actorId:a}:{dismissed:true})};
 return {world,historicalAttainment};
}
