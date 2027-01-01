import {lineageGuide} from './lineage-guide.mjs';
import {economicLeads} from './economic-history.mjs';
// Trusted GM only. The caller supplies a decoded current campaign. Never add
// this projection to a player response, a receipt or a saved fact.
import {currentRulesReason,passageOutlook,nativeProgressionReport} from './engine.mjs';
import {gmContext} from './world-registry.mjs';
import {resumeMemory,gmJudgement} from './scene-memory.mjs';
import {activeControl,activeSurrender,surrenderOffers} from './combat.mjs';
import {recoveryView} from './combat-timing.mjs';
import {activeJudicialCustody} from './justice.mjs';
import {taskGuide as prepareTasks} from './opt-tasks.mjs';

// Reuse the normal exposure, local opportunity and deadline checks. A
// one-minute look ahead does not reserve an action or advance any clock.
function conditions(s,id){
 const actor=s.actors[id],health=actor.living?.health;
 const {blocked,decisionAt,worldEventAt}=passageOutlook(s,id,60,[]);
 const hold=activeControl(s,id),yielding=activeSurrender(s,id),offers=surrenderOffers(s,id);
 const custody=activeJudicialCustody(s,id);
 const institution=Object.values(s.politics?.nominations??{}).some(n=>n.incoming===id)||
  Object.values(s.organisations??{}).some(o=>Object.values(o.recruitment??{}).some(r=>r.subject===id&&r.status==='offered'));
 return {horizon:60,...(blocked?{blocked}:{}),...(decisionAt!==undefined?{decisionAt}:{}),
  ...(worldEventAt!==undefined?{worldEventAt}:{}),
  ...(health?{hp:health.hp,stamina:health.stamina,injuries:health.injuries.length}:{}),
  ...(hold?{hold:{role:hold.role,until:hold.until}}:{}),...recoveryView(s,id),
  ...(yielding?{yieldingTo:yielding.recipient,until:yielding.until}:{}),
  ...(offers.length?{surrenderOffers:offers}:{}),
  ...(custody?{custody:{caseId:custody.caseId,until:custody.until}}:{}),
  ...(institution?{reviewInstitutionOffers:true}:{}),...(actor.possession?{reviewPossession:true}:{})};
}

// Prioritise complete evidence. Never silently cut off a correction, a
// quotation or an attribution mid-sentence. Oversized and secondary records
// remain addressable by id through scene.factIds.
function evidence(s,viewer,g,topics){
 const known=s.actors[viewer].knowledge.flatMap(id=>{
  const f=s.world.facts[id];
  return f?[{id,kind:f.kind,discovery:f.discovery,text:f.text,revision:f.revision,sceneAt:f.sceneAt}]:[];
 });
 const {resume,memory}=resumeMemory(known,topics,s.time,1);
 const people=g.people.map(({id,name,earliestShared,latestShared,firstDialogue,lastDialogue})=>({
  id,name,earliestShared,latestShared,firstDialogue:firstDialogue?.revision,lastDialogue:(lastDialogue??firstDialogue)?.revision
 }));
 const rows=new Map(g.facts.map(f=>[f.id,f]));
 for(const f of memory)if(!rows.has(f.id))
  rows.set(f.id,{...f,knownBy:[viewer,...people.filter(p=>s.actors[p.id].knowledge.includes(f.id)).map(p=>p.id)]});
 const priority=new Set([resume?.lastObservation?.id,resume?.latestAccount,...(g.earlierTerms??[]),
  ...(g.world?.context??[]).map(x=>x.fact),...(g.learning?.discoveries??[]),
  ...(g.learning?.transfer??[]).map(x=>x.fact),...memory.map(f=>f.id),
  ...[...rows.values()].sort((a,b)=>b.revision-a.revision).map(f=>f.id)]);
 const facts=[],moreFacts=[];
 let left=4600;
 for(const id of priority){
  const f=rows.get(id);
  if(!f)continue;
  const {revision,kind,discovery,text,knownBy}=f;
  if(text.length>left){moreFacts.push(id);continue;}
  left-=text.length;
  facts.push({id,revision,kind,discovery,text,knownBy});
 }
 // Preserve the actual latest exchange even if it follows the latest
 // authored scene. Older utterances can be read from the play projection.
 const recent=g.people.map(p=>p.lastDialogue??p.firstDialogue).filter(Boolean)
  .sort((a,b)=>b.revision-a.revision)[0];
 const earlierDialogue=g.earlierDialogue?.map(({revision,speaker,npc})=>({revision,speaker,npc}));
 return {resume,grounding:{facts,people,...(recent?{latestDialogue:recent}:{}),earlierTerms:g.earlierTerms,world:g.world,
  ...(g.learning?{learning:g.learning}:{}),...(earlierDialogue?{earlierDialogue}:{}),
  ...(moreFacts.length?{moreFacts}:{})}};
}

// A portrayal can itself be a long manuscript. Keep references instead
// of copying a second unbounded body of prose into the prompt. The full
// play projection stays available without repeating a turn.
function limitDetails(grounding,privateGM){
 const omitted=[];
 function narrow(owner,key,max,shorten){
  const value=owner[key];
  if(value===undefined||JSON.stringify(value).length<=max)return;
  omitted.push(key);
  if(shorten)owner[key]=shorten(value);
  else delete owner[key];
 }
 // Preserve the actual gate and its evidence together. If a scene spans
 // several disciplines, request the full play read for the remainder.
 const facts=grounding.learning?.foundations;
 if(facts){
  const {foundations,...lesson}=grounding.learning;
  grounding.learning=lesson;
  narrow(grounding,'learning',2300);
  grounding.learning??={};
  grounding.learning.foundations=foundations;
  narrow(grounding.learning,'foundations',4200,({worldSource,ordinary,moves,resources})=>({
   ...(worldSource?{worldSource}:{}),...(ordinary?{ordinary:ordinary.slice(0,4)}:{}),
   ...(resources?{resources:resources.slice(0,1)}:{}),
   ...(moves?{moves:moves.slice(0,3).map(({fact,move,stage,foundation})=>({fact,move,stage,ready:foundation?.ready}))}:{}),
   partial:true
  }));
 }else narrow(grounding,'learning',2300);
 narrow(grounding,'world',1600);
 narrow(grounding,'latestDialogue',1800,({revision,speaker,npc})=>({revision,speaker,npc}));
 narrow(privateGM,'people',3000,rows=>rows.map(({id})=>({id})));
 narrow(privateGM,'leads',900,rows=>rows.map(({targetId})=>({targetId})));
 narrow(privateGM,'connections',1700,({roots,subjects})=>({roots:roots.map(x=>x.id),subjects:subjects.map(x=>x.id),partial:true}));
 narrow(privateGM,'era',2200,({field,response})=>({field,response,partial:true}));
 narrow(privateGM,'places',900,rows=>rows.map(({id})=>({id})));
 narrow(privateGM,'local',600,rows=>rows.map(({id})=>({id})));
 narrow(privateGM,'habitat',600,rows=>rows.map(({id})=>({id})));
 narrow(privateGM,'settlements',800,rows=>({count:rows.length}));
 narrow(privateGM,'events',1000,rows=>({
  count:rows.length,firstClosing:rows.reduce((a,b)=>a.secondsLeft<=b.secondsLeft?a:b).id
 }));
 if(omitted.length)privateGM.consultFullPlay=omitted;
}

// An exact, optional quote. Never inspect a raw target by guessed id.
// The native planner owns eligibility, local offers, cost and consent.
function trainingPreview(s,actorId,targetId){
 if(typeof targetId!=='string'||!/^[a-zA-Z0-9_-]{1,80}$/.test(targetId))throw Error('invalid training target');
 const report=nativeProgressionReport(s,actorId,s.actors[actorId].controller);
 const offer=report.options.find(x=>x.targetId===targetId);
 if(offer)return {status:'offered',offer};
 const unmet=report.unmet?.find(x=>x.targetId===targetId);
 return unmet?{status:'foundation',unmet}:{status:'unavailable'};
}

export function turnBrief(s,actorId,selection={}){
 const obsolete=currentRulesReason(s);
 if(obsolete)throw Error(obsolete);
 if(s.actors[actorId]?.agency)throw Error('unauthorized');
 if(!selection||typeof selection!=='object'||Array.isArray(selection))throw Error('invalid play selection');
 const {lineageActor,trainingTarget,worldbuilding,wealth,nativeQuote,taskGuide,...query}=selection;
 const {campaignId,rulesVersion,revision,time,play}=gmContext(s,'gm',actorId,{play:query});
 const {location,date,grounding,events,settlements,surroundings,places,leads,sources}=play;
 const evidenceView=evidence(s,actorId,grounding??{people:[],facts:[]},selection.topics);
 const cast=new Set(evidenceView.grounding.people.map(p=>p.id));
 const people=play.people.filter(p=>cast.has(p.id)).map(({id,voice,portrayal,goals})=>({id,voice,portrayal,goals}));
 const {region,realm,habitat,local}=surroundings??{};
 const privateGM={judgement:gmJudgement,people,events,settlements,region,realm,
  ...(lineageActor!==undefined?{lineage:lineageGuide(s,lineageActor)}:{}),
  ...(play.connections?{connections:play.connections}:{}),
  ...(play.era?{era:play.era}:{}),
  ...(play.developmentGuide?{developmentGuide:play.developmentGuide}:{}),
  ...(trainingTarget!==undefined?{training:trainingPreview(s,actorId,trainingTarget)}:{}),
  ...(taskGuide!==undefined?{taskGuide:prepareTasks(s,actorId,taskGuide)}:{}),
  habitat:habitat?.map(({id,name,ability,sourceKnown})=>({id,name,ability,sourceKnown})),
  local:local?.map(({id,name,kind})=>({id,name,kind})),
  places:places.map(({id,name,via})=>({id,name,via})),leads:leads.map(({targetId,missing})=>({targetId,...(missing?.length?{missing}:{})})),
  sources:sources.map(({fact,knownBy})=>({fact,knownBy})),
  limits:'Private leads only. Check attendance, current conditions and consent. Retrieve missing evidence via scene factIds and full play context before relying on it.'};
 limitDetails(evidenceView.grounding,privateGM);
 if(s.economy?.fortunes)privateGM.cashClues=economicLeads(s,[actorId,...cast,worldbuilding?.subject].filter(Boolean));
 if(wealth!==undefined||nativeQuote!==undefined){
  const request={...(wealth!==undefined?{wealth}:{}),...(nativeQuote!==undefined?{nativeQuote}:{})};
  const view=gmContext(s,'gm',actorId,request);
  for(const k of Object.keys(request))privateGM[k]=view[k];
 }
 if(worldbuilding!==undefined)privateGM.worldbuilding=gmContext(s,'gm',actorId,{worldbuilding}).worldbuilding;
 return {campaignId,rulesVersion,actorId,revision,time,location,date,conditions:conditions(s,actorId),...evidenceView,privateGM};
}
