import assert from 'node:assert/strict';
import {inspectNativeManifestation,validate} from './engine.mjs';
import {personalManifestations} from './personal-manifestations.mjs';
import {accepted,foe} from './tidevault-fixture.mjs';

// Convert the unplayed fixture seat to an NPC before the encounter. The
// GM can then record earlier practice under the usual biography rules.
// No live character changes controller. Keep the real preparations paid.
export function captain(start,discipline,{name,history,personality,design}){
 let s=structuredClone(start);
 const a=s.actors.a,at=a.combatCoordinates,enemy=s.actors[foe].combatCoordinates;
 if(s.personas)delete s.personas.a;
 delete a.combatCoordinates;delete s.actors[foe].combatCoordinates;
 a.living.name=name;a.controller='world';
 a.agency={personality,relationships:{},goals:[],memory:[],consents:[],shareable:[],carePolicy:'open',
  combatTactics:true,routine:{interval:3600,nextAt:s.time+3600}};
 const entityId='tidevault-captain',fact='fact-first-voyage';
 const record={discipline,maturity:'true',mastered:design.responses.map(x=>x.id),opponent:foe,design};
 s=accepted(s,{intent:'gm-register',inputs:{entities:{[entityId]:{kind:'person',name,summary:history,links:[{kind:'actor',id:'a'}]}}}},'gm').state;
 s=accepted(s,{intent:'gm-register',inputs:{facts:{[fact]:{entityId,text:history,kind:'fact',discovery:'narrative'}},
  priorPractice:{a:{fact,personalArts:[record]}}}},'gm').state;
 if(at)s.actors.a.combatCoordinates=at;
 if(enemy)s.actors[foe].combatCoordinates=enemy;
 validate(s);
 const art=known(s,discipline);
 assert.equal(art.maturity,'true');assert.deepEqual(art.mastered,record.mastered);
 return s;
}
const known=(s,key)=>personalManifestations(s,'a').find(x=>x.discipline===key&&x.foundation.form==='personal');
export function aim(s,key,response,targetId){
 const {foundation:from,responses}=known(s,key);
 const move=responses.find(x=>x.id===response);assert.ok(move,response);
 const targets=move.composition&&Object.values(move.composition).some(x=>x?.opponent==='$opponent');
 return inspectNativeManifestation(s,'a','gm',key,{from,response,...(targetId?{targetId}:{}),...(targets?{opponent:foe}:{})});
}
export function release(s,key,response,targetId){
 const p=aim(s,key,response,targetId);
 assert.ok(p.ready,response+' '+p.reason);
 const result=accepted(s,{actorId:'a',targetId:p.targetId,intent:p.intent,inputs:p.inputs},'gm');
 assert.equal(result.result.personalExpression.response,response);
 return result;
}
