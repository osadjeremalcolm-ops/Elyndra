// Private cross-reference over the ordinary owners. A place is a research
// focus, never permission to see, meet or travel to anything returned here.
import {regionalContext} from './regional-networks.mjs';
import {rankingContext} from './ranking-lists.mjs';
import {identity,reported,citesSubject} from './story-subjects.mjs';
import {jurisdictionAt} from './political-geography.mjs';
import {deceased,lifecycleView} from './lifecycle.mjs';
import {regionAt} from './world-scope.mjs';
import {subjectTerms} from './scene-memory.mjs';
import {targetEntries} from './validation-targets.mjs';

const own=(o,k)=>typeof k==='string'&&o&&Object.hasOwn(o,k);
const ids=e=>(e?.links??[]).filter(l=>l.kind==='entity').map(l=>l.id);
const unique=xs=>[...new Set(xs)];
const order=(a,b)=>b.score-a.score||a.id.localeCompare(b.id);
const places=new Set(['village','town','city','kingdom','wilderness','region','realm','province','district','civilian-district']);
const groups=new Set(['clan','guild','noble-house','company','house','family','organisation','academy','order','sect']);
const locationGroup=(s,k)=>!!(s.organisations?.[k]||s.families?.[k]||s.civilianSettlements?.[k]);
const guidance='Reuse established ties where they fit. Invent the rest. Separate what happened from each telling and what the listener knows. An earlier account can outlive a correction.';

// The short read is on the regular GM path. No search through every fact,
// NPC biography or board on ordinary turns. Keep dormant people dormant.
export function storyHints(s,location,query=[],actor,viewer=actor){
 const area=regionalContext(s,location),es=s.world?.entities;
 if(!es)return;
 const terms=subjectTerms(query),matches=[];
 const local=new Set([location,area?.clan,area?.company,area?.village,area?.wilds].filter(Boolean));
 const anchors=area?[area.authority,area.village,area.clan,area.company,area.wilds]:[];
 const names=actor?new Set(s.kinship?.[actor]?.houses??[]):null;
 if(actor)for(const [k,v] of Object.entries(s.organisations??{}))if(own(v.members,actor))anchors.unshift(k);
 for(const [id,e] of Object.entries(es)){
  if(reported(e)){
   const ref=identity(s,id),near=ids(e).some(k=>local.has(k));
   const hits=terms.size?[...subjectTerms([e.name,id])].filter(x=>terms.has(x)).length:0;
   const score=(actor&&ref.actorId===actor?100:0)+hits*10+(id===area?.claimant?4:near?2:0);
   if(score)matches.push({id,score,name:e.name,kind:e.kind,...ref});
  }else if((groups.has(e.kind)||places.has(e.kind))&&
    (names?.has(id)||e.links.some(l=>l.kind==='entity'&&l.id===location))&&!anchors.includes(id))anchors.push(id);
 }
 const subjects=matches.sort(order).slice(0,3).map(({score,...x})=>x);
 const roots=unique(anchors).filter(k=>own(es,k)).slice(0,6).map(id=>({id,name:es[id].name}));
 const ranking=[...terms].some(t=>/^(rank|genius|prodig|tournament|standings|leaderboard|scholastic)/.test(t));
 if(!subjects.length&&!roots.length&&!ranking)return;
 return {roots,subjects,...(area?{petition:area.petition,report:area.report}:{}),
  ...(ranking?{rankings:rankingContext(s,viewer,{query})?.editions.map(({entity,title,year})=>({entity,title,year}))??[]}:{}),guide:guidance};
}
function connectedLife(s,actorId,location,native){
 const a=s.actors[actorId],kin=s.kinship?.[actorId],bonds=a.agency?.relationships??{};
 const offices=[];
 for(const [id,o] of Object.entries(s.organisations??{})){
  const entry=o.members[actorId];
  if(entry)offices.push({id,role:entry.role,title:o.roles[entry.role].title,standing:entry.standing});
 }
 return {actorId,name:a.living?.name,location:a.location,...lifecycleView(s,actorId),atFocus:a.location===location&&!deceased(s,actorId),
  deceased:deceased(s,actorId),offices,...(kin?{houses:kin.houses,parents:kin.parents}:{}),
  relationships:bonds,work:Object.keys(a.career??{}),goals:a.agency?.goals.filter(g=>!g.done).slice(0,4),
  ...(a.wildlife?{species:a.wildlife.species}:{}),...(s.spirits?.[actorId]?{nature:s.spirits[actorId].nature}:{}),
  native:native(s,actorId)};
}
export function worldbuildingContext(s,viewer,x,native){
 const {entities:es,facts:fs}=s.world,a=s.actors[viewer];
 if(!x||typeof x!=='object'||Array.isArray(x)||Object.keys(x).some(k=>!['query','location','subject','limit'].includes(k))||
  x.query!==undefined&&(typeof x.query!=='string'||x.query.length>600)||x.location!==undefined&&!own(es,x.location)||
  x.subject!==undefined&&!own(es,x.subject)||x.limit!==undefined&&(!Number.isSafeInteger(x.limit)||x.limit<1||x.limit>24))
  throw Error('invalid worldbuilding selection');
 const {location=a.location,query='',subject,limit=8}=x;
 const area=regionalContext(s,location),jurisdiction=jurisdictionAt(s,location),known=new Set(a.knowledge);
 const terms=subjectTerms([query]),hits=t=>terms.size?[...subjectTerms([t])].filter(w=>terms.has(w)).length:0;
 const direct=unique([location,subject,...ids(es[subject]),...ids(es[location]),jurisdiction?.controller,area?.authority,
  area?.village,area?.wilds,area?.clan,area?.company,area?.district].filter(k=>own(es,k)));
 const near=new Set(direct),anchors=[],subjects=[],people=new Map(),docs=new Map();
 const focus=subject?new Set([subject,...ids(es[subject])]):new Set();
 const reportHistory=new Map(),basis=new Map(),mentions=new Map();
 // Only this explicit private read follows provenance through old receipts.
 for(const h of Object.values(s.history)){
  const {report,identification}=h.result.world??{};
  if(report?.fact)reportHistory.set(report.fact,report);
  if(identification?.subject)basis.set(identification.subject,identification.sources);
 }
 if(terms.size)for(const f of Object.values(fs)){
  const e=es[f.entityId];
  // An ordinary story can concern any GM-authored subject. Search its
  // words on a focused read, without requiring a named actor or report.
  if((f.kind==='rumour'||f.kind==='belief')&&e.kind!=='testimony'&&f.sceneAt===undefined){
   const score=hits(f.text);
   if(score)mentions.set(f.entityId,Math.max(mentions.get(f.entityId)??0,score));
  }
  if(!reported(e)&&e.kind!=='testimony'&&e.kind!=='event-notice')continue;
  const refs=reported(e)?[f.entityId]:ids(e).filter(k=>reported(es[k]));
  if(!refs.length)continue;
  const merit=hits(f.text);
  for(const k of refs)mentions.set(k,Math.max(mentions.get(k)??0,merit));
 }
 const index=(id,score)=>{if(s.actors[id]?.living)people.set(id,Math.max(people.get(id)??0,score));};
 for(const [id,e] of Object.entries(es)){
  const isReported=reported(e);
  if(!isReported&&!places.has(e.kind)&&!groups.has(e.kind)&&!locationGroup(s,id)&&!near.has(id)&&!mentions.has(id))continue;
  if(e.kind==='identity-record')continue;
  const links=ids(e),name=hits(e.name+' '+id),detail=hits(e.summary);
  const score=(id===subject?10000:0)+(focus.has(id)||links.includes(subject)?500:0)+name*100+detail*5+(mentions.get(id)??0)*20+
   (id===location?50:near.has(id)?30:0)+(links.includes(location)?20:links.some(k=>near.has(k))?6:0)+(id===area?.claimant?40:0);
  if(!score)continue;
  (isReported?subjects:anchors).push({id,score,name:e.name,kind:e.kind,summary:e.summary,links});
 }
 const leads=subjects.sort(order).slice(0,limit),roots=anchors.sort(order).slice(0,limit);
 const selected=new Set([...leads,...roots].map(x=>x.id));
 const targets=targetEntries(s),via=new Map(),roads=[];
 for(const [key,t] of targets){
  if(t.secret)continue;
  if(t.travel&&t.location===location)roads.push({targetId:key,to:t.travel.to,seconds:t.travel.seconds});
  const offer=t.social?.kind==='request-knowledge'?t.social:null;
  for(const k of offer?[offer.topic]:t.context?.successFacts??[]){
   if(!via.has(k))via.set(k,[]);
   via.get(k).push({targetId:key,location:t.location,...(offer?{ask:offer.npc}:{requiresKnowledge:t.context.requiresKnowledge})});
  }
 }
 const relevant=Object.entries(fs).filter(([,f])=>selected.has(f.entityId)||
  es[f.entityId].links.some(l=>l.kind==='entity'&&leads.some(y=>y.id===l.id)));
 const evidence=(key,f)=>{
  if(!docs.has(key)){
   const origin=reportHistory.get(key);
   const witnesses=Object.entries(s.actors).filter(([,b])=>b.knowledge.includes(key));
   const tellers=witnesses.filter(([,b])=>b.agency?.shareable?.includes(key)).map(([id])=>id);
   docs.set(key,{fact:key,source:f.entityId,revision:f.revision,kind:f.kind,text:f.text,discovery:f.discovery,known:known.has(key),
    ...(origin?{heardAt:origin.at,ageSeconds:s.time-origin.at,citations:origin.sources}:{}),
    witnesses:witnesses.map(([k])=>k).slice(0,12),tellers:tellers.slice(0,12),routes:via.get(key)??[]});
  }
  return docs.get(key);
 };
 // Keep the latest account alongside the viewpoint's evidence even when
 // repeated retellings would crowd it out. Recency does not imply truth.
 function accounts(rows,cap){
  rows.sort(([,a],[,b])=>b.revision-a.revision);
  if(rows.length>cap){
   const heard=rows.find(([k])=>known.has(k));
   const match=terms.size?rows.find(([,f])=>hits(f.text)):undefined;
   rows=[...new Set([rows[0],heard,match,...rows].filter(Boolean))].slice(0,cap);
  }
  return rows.map(([k,f])=>evidence(k,f));
 }
 for(const row of leads){
  const {id}=row;
  Object.assign(row,identity(s,id));
  if(row.actorId)index(row.actorId,10000);
  if(row.actorId||row.dismissed){
   row.privateAccount=es['identity-'+id].summary;
   row.decisionSources=basis.get(id);
  }
  row.sources=accounts(relevant.filter(([,f])=>citesSubject(s,f,id)),16);
  for(const f of row.sources)for(const k of f.tellers)index(k,60);
  delete row.score;
 }
 for(const row of roots){
  const {id}=row,o=s.organisations?.[id],c=s.civilianSettlements?.[id];
  if(o){
   row.roles=o.roles;
   row.objectives=o.objectives;
   row.members=Object.entries(o.members).map(([k,m])=>{
    index(k,40+o.roles[m.role].rank+(id===subject?500:0));
    return {actorId:k,name:s.actors[k].living?.name,role:m.role,title:o.roles[m.role].title,deceased:deceased(s,k)};
   });
  }
  if(s.families?.[id])row.family=s.families[id];
  if(c)row.settlement={population:c.population,displaced:c.displaced,stability:c.stability,shortageDays:c.shortageDays};
  for(const l of es[id].links)if(l.kind==='actor')index(l.id,id===subject?500:20);
  row.facts=accounts(relevant.filter(([,f])=>f.entityId===id&&f.sceneAt===undefined),4);
  delete row.score;
 }
 for(const [k,b] of Object.entries(s.actors)){
  if(!b.living)continue;
  const name=hits(b.living.name??'');
  if(name||b.location===location||s.kinship?.[k]?.houses.some(h=>focus.has(h)))index(k,name?1000+name:b.location===location?10:55);
 }
 const lives=[...people].map(([id,score])=>({id,score})).sort(order).slice(0,limit).map(({id})=>connectedLife(s,id,location,native));
 return {location,viewerLocation:a.location,region:regionAt(s,location),jurisdiction,area,roads:roads.slice(0,limit),anchors:roots,subjects:leads,
  lives,rankings:rankingContext(s,viewer,{query:query||es[subject]?.name||'',limit}),guide:guidance+
   ' Private focus only. Check dates, competing accounts, eligibility and travel. Read development for actual competence. Names and rank cannot establish truth, consent or hostility.'};
}
