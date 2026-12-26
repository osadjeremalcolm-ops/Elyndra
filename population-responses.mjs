// Only a request already made can elicit a response. A listener cannot
// choose a speaker's story or speak for a migrating household.
import {generationView} from './generation-lineage.mjs';
import {migrationRoutes} from './migration-routes.mjs';

export function populationResponses(s,id){
 const a=s.actors[id],n=a?.agency,out=[];
 if(!n||a.controller!=='world'||a.possession)return out;
 const p=n.personality,requests=s.generationLines?.requests;
 if(requests&&Object.entries(requests).some(([student,r])=>r.until>s.time&&
    (student===id&&r.fact||r.teller===id&&!r.fact))){
  const actions=generationView(s,id).options;
  for(const [student,r] of Object.entries(requests)){
   const listener=student===id&&r.fact;
   if(!listener&&(r.teller!==id||r.fact)||r.until<=s.time||r.site!==a.location)continue;
   const other=listener?r.teller:student;
   if(s.actors[other]?.location!==a.location)continue;
   const bond=n.relationships?.[other],trust=(bond?.trust??0)-(bond?.resentment??0);
   const inclination=(listener?p.ambition:p.compassion)+p.sociability+trust-p.caution;
   const options=actions.filter(o=>o.student===student&&o.teller===r.teller);
   const accept=listener?'generation-hear':'generation-tell',decline=listener?'generation-refuse':'generation-decline';
   const stories=options.filter(o=>o.kind===accept);
   // A cautious teacher favours a checked account. A teacher with the
   // energy to demonstrate can bring their own attained practice to it.
   const score=o=>(o.checked?p.caution:0)+(o.path&&o.path!=='ordinary'?p.diligence:0)-
     ((a.living.health.stamina??100)<15?10:1)*o.stamina;
   stories.sort((x,y)=>score(y)-score(x)||x.subject.localeCompare(y.subject));
   const action=inclination>=0&&stories.length?stories[0]:options.find(o=>o.kind===decline);
   if(action)out.push({action,motive:'social',priority:65});
  }
 }
 const pending=s.civilMigration?.pending;
 if(pending&&Object.values(pending).some(r=>r.sponsor&&r.until>s.time&&s.civilianSettlements[r.origin].location===a.location)){
  const options=migrationRoutes(s,id).options;
  for(const r of Object.values(pending)){
   if(!r.sponsor||r.until<=s.time||s.civilianSettlements[r.origin].location!==a.location)continue;
   const actions=options.filter(o=>o.subject===r.route);
   const hear=actions.find(o=>o.kind==='migration-hear');
   if(hear){out.push({action:hear,motive:'duty',priority:70});continue;}
   if(r.officer!==id)continue;
   const careful=p.caution>p.compassion+p.diligence;
   const dispatch=actions.find(o=>o.kind==='migration-dispatch'),refuse=actions.find(o=>o.kind==='migration-decline');
   const action=careful?refuse:dispatch??refuse;
   if(action)out.push({action,motive:'duty',priority:75});
  }
 }
 return out;
}
