import assert from 'node:assert/strict';
import {resolve} from './engine.mjs';

export function gmLineage(s,inputs,intent='gm-register',principal=s.world.gm){
 return resolve(s,{campaignId:s.campaignId,rulesVersion:s.rulesVersion,requestId:'lineage-'+s.revision,
  expectedRevision:s.revision,intent,inputs},principal);
}
function commit(s,inputs,intent){
 const r=gmLineage(s,inputs,intent);
 assert.equal(r.result.status,'committed',JSON.stringify(r.result));
 return r.state;
}
export function context(s,trait,fields){
 return commit(s,{lineageJudgement:{actorId:'a',trait,...fields}});
}
const evidence={
 instruction:'The bearer learned a breathing sequence for a personal initiation.',
 identify:'A specialist identified the family and explained its signs to the bearer.',
 control:'The bearer repeatedly demonstrated intentional release and restraint in practice.'
};
export function teach(s,trait,kind='instruction',actorId='a'){
 const fact='fact-lineage-'+s.revision,basis=evidence[kind];
 const entityId=Object.keys(s.world.entities)[0];
 s=commit(s,{facts:{[fact]:{entityId,kind:'fact',discovery:'narrative',text:basis}}});
 s=commit(s,{actorId,facts:[fact]},'gm-reveal');
 return context(s,trait,{actorId,kind,fact,basis});
}
export function understand(s,trait){
 return teach(teach(s,trait,'identify'),trait,'control');
}
