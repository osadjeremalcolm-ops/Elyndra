import {withParsedHistory} from './campaign-history.mjs';
import {readFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {lockedTransaction,withTransactionLock} from './engine.mjs';
import {lockedGameplayTransaction} from './gameplay.mjs';
import {runGmBatch} from './gm-turn.mjs';
import {gmAuthorized} from './world-registry.mjs';

// Both local transports enter here with the same kernel guard held.
// Actor scope comes from the authenticated host, never from a command.
function runLocked(path,{q,principal,options},actorScope){
 if(options?.gmBatch===true)return lockedTransaction(path,q,principal,undefined,(s,batch,p)=>{
  if(p!=='gm'||!gmAuthorized(s,p))throw Error('unauthorized GM batch');
  return withParsedHistory(s,()=>runGmBatch(s,batch));
 });
 if(options?.gameplay)return lockedGameplayTransaction(path,q,principal,{
  worldTurns:options.worldTurns??1,repeat:options.repeat??1,maxSeconds:options.maxSeconds,sequence:options.sequence
 },actorScope);
 return lockedTransaction(path,q,principal);
}

// Keep the worker's JSON boundary for the small command and reply only.
// A warm host does not need to start and load another Node process per turn.
export function transactLocal(path,q,principal,options,actorScope){
 const command=JSON.parse(JSON.stringify({q,principal,options}));
 const result=withTransactionLock(path,()=>runLocked(path,command,actorScope));
 return JSON.parse(JSON.stringify(result));
}

if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
 const command=JSON.parse(readFileSync(0,'utf8'));
 console.log(JSON.stringify(runLocked(process.argv[2],command)));
}
