// GM-only context. The atlas is never copied into character knowledge.
// Price civic actions from the same revision at which they will be paid.
import {createHash} from 'node:crypto';
import {civilisationAtlas} from './civilisation-atlas.mjs';
import {settlementMemory,settleMemory,validateMemory,rememberVisit} from './civilisation-memory.mjs';
import {civicService,settleService,validateService} from './civilisation-service.mjs';
import {civicHomes,settleHome,validateHomes} from './civilisation-homes.mjs';

import {territoryContext,settleTerritory,validateTerritories} from './homeland-territories.mjs';
import {homelandBelonging,settleBelonging,validateBelonging} from './homeland-belonging.mjs';
import {homelandPractice,settlePractice,validatePractice} from './homeland-practice.mjs';
import {homelandSites,knowsHomeland} from './homeland-registry.mjs';

import {officeChoices} from './national-succession.mjs';
import {nationalReading,settleReading,validateReadings} from './national-reading.mjs';
import {nationalService,settleNational,validateNational} from './national-service.mjs';

import {fieldChoices} from './legacy-expeditions.mjs';
import {legacyReading,settleLegacy,validateLegacy} from './legacy-records.mjs';
import {warMemory,settleWarMemory,validateWarMemory} from './historical-wars.mjs';
import {legacyInquiry,settleInquiry,validateInquiry} from './legacy-inquiry.mjs';
import {stewardship,settleCare,validateCare} from './legacy-stewardship.mjs';

const handlers=new Map([['legacy',settleLegacy],['remembrance',settleWarMemory],['inquiry',settleInquiry],['steward',settleCare],
 ['nation',settleReading],['archive',settleNational],
 ['homeland',settleTerritory],['belong',settleBelonging],['workshop',settlePractice],
 ['hearth',settleHome],['memory',settleMemory],['service',settleService]]);
const handler=k=>typeof k==='string'&&handlers.get(k.split('-')[0]);
const reads={legacy:legacyReading,remembrance:warMemory,inquiry:legacyInquiry,steward:stewardship,
 nation:nationalReading,archive:nationalService,homeland:territoryContext,belong:homelandBelonging,workshop:homelandPractice,
 hearth:civicHomes,memory:settlementMemory,service:civicService};
const target=(revision,{actorId,kind,subject,path})=>'civil-life-'+createHash('sha256')
 .update(JSON.stringify([revision,actorId,kind,subject,path])).digest('hex').slice(0,32);
export const civicTarget=k=>typeof k==='string'&&k.startsWith('civil-life-');

function choices(s,actorId){
 const out={options:[]};
 if(!s.world?.entities||!Object.hasOwn(s.actors,actorId)||s.actors[actorId].possession)return out;
 for(const [name,view] of Object.entries(reads)){
  const {options,...record}=view(s,actorId);
  if(Object.keys(record).length)out[name]=record;
  for(const row of options){
   const option={...row,actorId,intent:'attempt'};
   option.targetId=target(s.revision,option);
   out.options.push(option);
  }
 }
 return out;
}
export function civilisationContext(s,id){
 const succession=officeChoices(s,id),expeditions=fieldChoices(s,id);
 return {atlas:civilisationAtlas(s,id),...choices(s,id),...(expeditions.length?{expeditions}:{}),...(succession.length?{succession}:{})};
}
export function civicPlan(s,q){
 if(!civicTarget(q.targetId)||q.intent!=='attempt'||q.inputs!=null||Object.hasOwn(s.targets,q.targetId))return;
 const option=choices(s,q.actorId).options.find(o=>o.targetId===q.targetId);
 if(!option)return;
 const {actorId,description,seconds,stamina}=option;
 return {option,target:{location:s.actors[actorId].location,progress:0,
  physical:{effort:'none',...(stamina?{requires:['exertion']}:{})},
  context:{actorId,description,seconds,cost:0,uses:1,requiresKnowledge:[],successFacts:[]}}};
}
export function settleCivic(s,o,r){
 const {kind,subject,actorId,targetId,path}=o;
 const x={actorId,targetId,kind,subject,...(path?{path}:{}),at:s.time,...handler(kind)(s,o)};
 if(kind==='homeland-visit')rememberVisit(s,x);
 if(x.learned?.length){
  r.discovery??={learned:[]};
  r.discovery.learned.push(...x.learned);
 }
 return x;
}
export function validateCivic(s,results){
 results.sort((a,b)=>a.revision-b.revision);
 for(const r of results){
  const x=r.civic,t=s.targets[x?.targetId],c=t?.context;
  if(!c||!handler(x.kind)||c.actorId!==x.actorId||!r.success||r.roll!==null||r.possessedAction||
     t.progress!==1||c.uses!==0||r.elapsed!==c.seconds||r.manaDelta!==0||c.cost!==0||
     !Number.isSafeInteger(x.at)||x.at>s.time||x.at<r.elapsed||x.targetId!==target(r.revision-1,x))
   throw Error('invalid civic action');
 }
 validateHomes(s,results);
 validateMemory(s,results);
 validateService(s,results);
 validateBelonging(s,results);
 validateTerritories(s,results);
 validatePractice(s,results);
 validateReadings(s,results);
 validateNational(s,results);
 validateLegacy(s,results);
 validateWarMemory(s,results);
 validateInquiry(s,results);
 validateCare(s,results);
}
export function civicScene(s,id){
 const member=s.homelandBelonging?.members[id],a=s.actors[id];
 const local=a?.knowledge?.some(k=>k.startsWith('fact-culture-homeland-'))?
  homelandSites(s,a.location).filter(t=>knowsHomeland(s,id,a.location,t.id)):[];
 const studied=Object.entries(s.nationalStudies?.readers[id]??{}).filter(([k,v])=>
  a?.location===v.site&&a.knowledge.includes(k)).slice(-3).map(([,v])=>v.title);
 const past=Object.entries(s.legacyStudies?.readers[id]??{}).filter(([k,v])=>
  a?.location===v.site&&a.knowledge.includes(k)).slice(-3).map(([k,v])=>({title:v.title,kind:s.world.facts[k].kind}));
 if(!s.civilHomes&&!member&&!local.length&&!studied.length&&!past.length)return {};
 const {roll,home,tables,options}=civicHomes(s,id),out={};
 if(past.length)out.legacies=past;
 if(studied.length)out.history=studied;
 if(member)out.traditions=Object.values(member).map(({name,dissent})=>({name,dissent}));
 if(local.length)out.familiar=local.map(t=>t.name);
 if(home)out.home=s.world.entities[home.site].name;
 if(roll?.welcomeUntil)out.guidedUntil=roll.welcomeUntil;
 const pending=options.filter(o=>['hearth-visit','hearth-second','hearth-decline'].includes(o.kind));
 if(pending.length)out.invitations=pending.map(o=>({description:o.description,intent:'attempt',targetId:target(s.revision,{...o,actorId:id})}));
 const familiar=tables?.filter(t=>t.fact);
 if(familiar?.length)out.tables=familiar;
 return Object.keys(out).length?{civicLife:out}:{};
}
