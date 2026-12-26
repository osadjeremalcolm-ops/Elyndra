// Suggestions for the ordinary NPC planner. Only the selected civic
// attempt settles, with a fresh quote and the actor's own time and effort.
import {civicHomes} from './civilisation-homes.mjs';
import {homelandBelonging,willing} from './homeland-belonging.mjs';
import {warMemory} from './historical-wars.mjs';
import {stewardship} from './legacy-stewardship.mjs';
import {civicService,present} from './civilisation-service.mjs';
import {recoveryView} from './living-recovery.mjs';

const day=86400;
const active=(x,t)=>x&&x.at<=t&&t<x.until;
function trust(a,other){
 const r=a.agency.relationships?.[other];
 return (r?.trust??0)-(r?.resentment??0);
}
// Prefer a better result for the time available. A tired volunteer
// values a less strenuous method and always leaves a reserve for home.
function method(a,options,kind){
 const h=a.living.health,p=a.agency.personality;
 const low=h.stamina<h.maxStamina/2;
 const value=o=>(o.capacity??0)*120-o.seconds-o.stamina*(low?300:30+p.caution);
 return options.filter(o=>o.kind===kind&&(!o.stamina||h.stamina-o.stamina>=Math.ceil((h.maxStamina??h.stamina)/4)))
  .sort((x,y)=>value(y)-value(x)||x.path.localeCompare(y.path))[0];
}
function fieldwork(s,id,k,local,offer){
 const a=s.actors[id],site=a.location,t=s.time,p=a.agency.personality,c=s.civilianSettlements[k];
 const trial=s.legacyCare?.districts[k],plan=s.livingRecovery?.districts[k],drill=s.civilianService?.districts[k]?.drill;
 const desk=s.migrationSupport?.plans[site]?.at(-1);
 const hardship=c.displaced>0||c.shortageDays>0||c.infrastructure<80;
 const testing=active(trial,t)&&trial.remaining>0&&[trial.resident,trial.author].includes(id);
 const team=active(plan,t)&&plan.crew.some(v=>v.actor!==id&&s.actors[v.actor]?.location===site&&present(s,v.actor)&&
  trust(a,v.actor)>0&&willing(s,id,v.actor));
 if(!hardship&&!testing&&!team)return;
 const known=local||testing||team||active(desk,t)&&desk.actor===id||
  drill&&drill.at+7*day>t&&(drill.actor===id||drill.workers.includes(id))||
  Object.entries(s.civilMemory?.studies?.[id]??{}).some(([key,r])=>r.origin===site&&a.knowledge.includes(key));
 if(!known||p.compassion+p.diligence<p.caution+30)return;
 // Local evidence can motivate aid without attributing civilian hardship
 // to a particular army, migration or ruler. A stock forecast alone cannot.
 if(hardship||testing){
  const aid=method(a,civicService(s,id).options,'service-aid');
  if(aid&&(hardship||aid.legacy))offer(aid,'aid',aid.legacy?55:40);
 }
 if(hardship||team)offer(method(a,recoveryView(s,id).options,'recovery-prepare'),'duty',team?48:35);
}

export function livingDecisions(s,id){
 const a=s.actors[id],n=a?.agency,out=[],t=s.time;
 if(a?.controller!=='world'||!n||a.possession||n.routine?.nextAt>t||!s.world?.entities||
   !(s.civilHomes||s.homelandBelonging||s.warMemories||s.legacyCare||s.livingRecovery||
     s.civilianService||s.migrationSupport||s.civilMemory)||!present(s,id))return out;
 const site=a.location,p=n.personality,local=s.civilHomes?.homes[id]?.site===site;
 const offer=(action,motive,priority)=>{if(action)out.push({action,motive,priority});};
 const here=x=>x.site===site&&active(x,t);
 const friendly=other=>p.sociability+p.compassion+trust(a,other)>=p.caution+30&&willing(s,id,other,true);
 // A visiting table is a joint commitment. A host can decline the
 // proposal without changing the visitor's roll or accepting on their behalf.
 if(local&&Object.values(s.civilHomes.proposals??{}).some(q=>q.host===id&&here(q))){
  const options=civicHomes(s,id).options;
  for(const no of options.filter(o=>o.kind==='hearth-decline')){
   const yes=options.find(o=>o.kind==='hearth-second'&&o.subject===no.subject);
   if(!friendly(no.subject))offer(no,'social',52);
   else offer(yes,'social',52);
  }
 }
 if(Object.values(s.homelandBelonging?.requests??{}).some(q=>!q.sponsor&&here(q))){
  for(const o of homelandBelonging(s,id).options){
   if(o.kind!=='belong-vouch'||!friendly(o.subject))continue;
   const w=s.civilHomes?.welcomes?.[o.subject];
   if(trust(a,o.subject)>0||w?.host===id&&here(w))offer(o,'social',44);
  }
 }
 if(Object.values(s.warMemories?.proposals??{}).some(here)&&p.diligence+p.compassion>p.caution){
  for(const o of warMemory(s,id).options)if(o.kind==='remembrance-second'&&
     willing(s,id,s.warMemories.proposals[o.subject].proposer))offer(o,'duty',43);
 }
 const district=Object.keys(s.civilianSettlements??{}).find(k=>s.civilianSettlements[k].location===site);
 if(!district)return out;
 const trial=s.legacyCare?.offers[district];
 if(local&&active(trial,t)&&trial.author!==id){
  const options=stewardship(s,id).options;
  const accept=p.diligence+p.compassion+trust(a,trial.author)>=p.caution+30&&willing(s,id,trial.author,true);
  offer(options.find(o=>o.kind===(accept?'steward-adopt':'steward-decline')),'duty',56);
 }
 fieldwork(s,id,district,local,offer);
 return out;
}
