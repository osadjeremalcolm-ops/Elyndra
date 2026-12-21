import {createHash} from 'node:crypto';
import {decode,decodeCurrent,resolveCurrent as resolve,currentRulesReason} from './engine.mjs';
export {decode,decodeCurrent};
export const digest=s=>createHash('sha256').update(JSON.stringify(s)).digest('hex');
// Provider read must return text and revision from the same snapshot.
// Provider replace must enforce requiredRevisionId and exactly one replacement.
export async function execute(provider,q,principal){
 const snap=await provider.read();const s=decodeCurrent(snap.text,q.campaignId);if(!snap.revision)throw Error('missing provider revision');
 const out=resolve(s,q,principal),obsolete=currentRulesReason(out.state);if(obsolete)return {status:'rejected',reason:obsolete};if(out.state===s)return out.result;
 try{await provider.replace(snap.revision,JSON.stringify(s),JSON.stringify(out.state));}catch{/* uncertain acknowledgment: reconcile, never reroll */}
 const latest=decodeCurrent((await provider.read()).text,q.campaignId);
 if(!Object.hasOwn(latest.history,q.requestId))throw Error('commit unconfirmed; retain request and reconcile');
 const replay=resolve(latest,q,principal);
 if(replay.state===latest&&replay.result.status==='committed')return replay.result;
 throw Error('commit unconfirmed; retain request and reconcile');
}
