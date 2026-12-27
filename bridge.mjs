import {decodeCurrent as decode,prepareWrite} from './cloud-adapter.mjs';
import {statusWindows,actionWindows} from './system-windows.mjs';
import {resolveCurrent as resolve,nextNpcTurn,worldView,view,currentRulesReason,inspectLocalActions,inspectNpcCombatPreparation} from './engine.mjs';
import {gmContext} from './world-registry.mjs';
// Stateless transport boundary. Only the trusted orchestrator supplies snapshots.
export function prepare(snapshot,q,principal){
 if(typeof snapshot.revision!=='string'||!snapshot.revision)throw Error('missing provider revision');
 const s=decode(snapshot.text,q.campaignId),out=resolve(s,q,principal);
 const obsolete=currentRulesReason(out.state);if(obsolete)return {kind:'result',result:{status:'rejected',reason:obsolete}};
 if(out.state===s)return {kind:'result',result:out.result};
 return prepareWrite(snapshot,out.state);
}
export function reconcile(snapshot,q,principal){return reconcileState(decode(snapshot.text,q.campaignId),q,principal);}
// Trusted caller already decoded the same state. The resolver checks its
// validity and exact request fingerprint before returning the committed receipt.
export function reconcileState(s,q,principal){
 const obsolete=currentRulesReason(s);if(obsolete)throw Error(obsolete);
 // Never call resolver for an absent request: no speculative second roll.
 if(!Object.hasOwn(s.history,q.requestId))throw Error('commit unconfirmed');
 const out=resolve(s,q,principal);
 if(out.state!==s||out.result.status!=='committed')throw Error('commit unconfirmed');
 return out.result;
}

// Read-only scheduling query; callers submit the returned request via prepare.
export function schedule(snapshot,campaignId,principal){return nextNpcTurn(decode(snapshot.text,campaignId),principal);}

export function inspectWorld(snapshot,campaignId,principal,actorId){return worldView(decode(snapshot.text,campaignId),principal,actorId);}
export function inspectGmContext(snapshot,campaignId,principal,actorId,selection){
 return inspectGmContextState(decode(snapshot.text,campaignId),principal,actorId,selection);
}
export function inspectGmContextState(s,principal,actorId,selection){
 const context=gmContext(s,principal,actorId,selection);
 if(context.peoples||context.checks||context.recall||context.creation)return context;
 // Attach only the expressly selected independent actors' real local
 // opportunities. Ordinary scene reads and player views remain unchanged.
 for(const person of context.people){
  if(!selection?.actorIds?.includes(person.id)||s.actors[person.id].controller!=='world'||!s.actors[person.id].agency)continue;
  if(selection.contextual===true)person.livelihood=inspectLocalActions(s,person.id,principal);
  if(selection.combat===true){
   person.combatPreparation=inspectNpcCombatPreparation(s,person.id,principal);
   if(person.combatPreparation.company)person.company=person.combatPreparation.company;
  }
 }
 return context;
}

// Read-only player-facing projections. Action presentation requires exact
// committed request replay; current status is separately revision-labelled.
export function inspectWindows(snapshot,campaignId,principal,actorId){
 const s=decode(snapshot.text,campaignId);return statusWindows(view(s,actorId,principal));
}
export function reconcileWindows(snapshot,q,principal){
 const result=reconcile(snapshot,q,principal);return actionWindows(result);
}
