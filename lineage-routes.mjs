// React only to committed events, after the action and its costs have settled.
// Natural and stimulated expression are involuntary. The underlying event is
// never replayed or improved retroactively by a newly expressed inheritance.
import {awakenKinds,awakeningEvidence} from './lineage-awakening.mjs';
import {classifyCatalyst} from './lineage-catalysts.mjs';
import {identityKnown,recordAwareness} from './lineage-awareness.mjs';
import {drawD20} from './contextual-checks.mjs';

const details={martial:'cultivation',arcane:'arcaneCultivation',soul:'soulCultivation',runic:'runicCultivation'};
function record(n,a,c,last){
 const revision=n.revision;
 recordAwareness(n,a,c.id,{revision,route:last.route,stirring:last.outcome==='stirring',last:{...last,revision,at:n.time}});
}
function deliberate(n,a,c,key,result){
 // The native planner has already resolved and paid for this attempt.
 const detail=result[details[key]??key];
 if(detail&&!identityKnown(n,a,c.id)){
  for(const field of ['subject','trait','constitution'])if(detail[field]===c.id)delete detail[field];
 }
 const check=result.roll==null?{}:{roll:result.roll,modifier:result.total-result.roll,dc:result.dc};
 record(n,a,c,{route:'deliberate',reason:'An informed personal initiation.',...check,
  outcome:c.expression==='expressed'?'awakened':'stirring'});
}
function direction(s,a,c,action){
 const cue=s.lineageCues?.find(x=>x.actorId===a&&x.trait===c.id&&x.initiator===action.actorId);
 if(!cue||cue.targetId!==action.targetId||cue.intent!==action.intent||cue.location!==s.actors[a].location)return;
 if(cue.kind==='defer')return {route:'defer'};
 const combat=action.result.combat;
 if(a!==action.actorId&&combat?.kind==='area'&&!combat.impacts.some(x=>x.opponent===a&&x.hit))return;
 if(a!==action.actorId&&combat?.kind==='strike'&&!combat.hit)return;
 if(!action.success)return;
 return {route:cue.kind,reason:cue.basis,adjustment:cue.adjustment};
}
function react(s,n,a,c,action){
 const e=awakeningEvidence(n,a,c);
 if(!e)return;
 const event=direction(s,a,c,action)??classifyCatalyst(s,n,a,c,action);
 if(!event||event.route==='defer')return;
 const {route,reason,adjustment=0}=event;
 if(!e.ready||route==='stir'){
  record(n,a,c,{route:route==='stir'?'stimulated':route,reason,outcome:'stirring'});
  return;
 }
 // Use the bearer's own check, never an assailant's modifier or roll.
 // Native preparation already contributes to the contextual DC.
 const actor=n.actors[a],dc=Math.max(5,e.dc+adjustment);
 const modifier=Math.floor((actor.attribute-10)/2)+actor.proficiency;
 const certain=modifier+1>=dc||modifier+20<dc;
 const roll=certain?null:drawD20(n);
 const awakened=(roll??1)+modifier>=dc;
 if(awakened)c.expression='expressed';
 record(n,a,c,{route,reason,dc,modifier,roll,outcome:awakened?'awakened':'stirring'});
}
export function settleLineages(s,n,q,target,result,scopeRecipients,interrupted){
 if(!n.inheritanceCatalog||q.intent==='wait'||result.status!=='committed')return;
 // Consume the initiator's next non-wait action even on a miss or mismatch.
 // Intervening authoring, world clock cuts and other actors cannot spend it.
 if(s.lineageCues){
  const remaining=s.lineageCues.filter(x=>x.initiator!==q.actorId&&
   (x.actorId!==q.actorId||x.location===n.actors[q.actorId].location));
  if(remaining.length)n.lineageCues=remaining;
  else delete n.lineageCues;
 }
 if(interrupted||result.interrupted)return;
 const action={actorId:q.actorId,targetId:q.targetId,intent:q.intent,target,success:result.success,result,scopeRecipients};
 const combat=result.combat;
 const affected=new Set([q.actorId,...(scopeRecipients??[]),combat?.opponent,...(combat?.impacts??[]).map(x=>x.opponent),
  result.mysticism?.kind==='accept-intercession'?s.mysticismBlessings?.[q.actorId]?.source:result.mysticism?.source,result.mysticism?.patient,result.covenant?.recipient]);
 for(const a of affected){
  const l=n.actors[a]?.living;
  if(!l?.health?.hp||!s.actors[a]?.living?.health?.hp)continue;
  for(const c of l.development?.constitutions??[]){
   if(c.origin!=='inherited'||!n.inheritanceCatalog[c.id])continue;
   const key=c.nativeLaw.replace(/-v1$/,''),p=target[key];
   if(!Object.hasOwn(awakenKinds,key))continue;
   if(a===q.actorId&&q.intent==='cultivate-'+key&&p?.kind===awakenKinds[key]){
    if(p.subject===c.id&&awakeningEvidence(s,a,c))deliberate(n,a,c,key,result);
    continue;
   }
   if(c.expression==='dormant')react(s,n,a,c,action);
  }
 }
}
