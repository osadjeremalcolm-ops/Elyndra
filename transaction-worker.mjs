import {readFileSync} from 'node:fs';
import {lockedTransaction} from './engine.mjs';
import {lockedGameplayTransaction} from './gameplay.mjs';
import {gmAuthorized} from './world-registry.mjs';
const {q,principal,options}=JSON.parse(readFileSync(0,'utf8'));
const batchOperation=options?.gmBatch===true?(await import('./gm-turn.mjs')).runGmBatch:null;
const operation=batchOperation?(s,q,p)=>{if(p!=='gm'||!gmAuthorized(s,p))throw Error('unauthorized GM batch');return batchOperation(s,q);}:undefined;
const result=!batchOperation&&options?.gameplay
 ?lockedGameplayTransaction(process.argv[2],q,principal,{worldTurns:options.worldTurns??1,repeat:options.repeat??1,maxSeconds:options.maxSeconds,sequence:options.sequence})
 :lockedTransaction(process.argv[2],q,principal,undefined,operation);
console.log(JSON.stringify(result));
