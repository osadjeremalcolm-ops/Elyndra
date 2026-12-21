// A remembered expression can survive an ended relationship. Author new
// opportunities under the ordinary owners, never their agreement or payment.
import {regionalExpression} from './historical-expression.mjs';
function remember(b,id,discipline,name,principle,action,requiresKnowledge,native){
 const invoke=id+'-echo',actor=b.actors[id],past=b.historicalAttainment[id];
 b.targets[invoke]={location:actor.location,progress:0,context:{actorId:id,description:action,dc:1,cost:0,seconds:4,uses:1,requiresKnowledge:[requiresKnowledge],successFacts:[]},...native};
 (past.personalArts??=[]).push({discipline,design:{name,principle,responses:[{id:'echo',name:action,invoke}]},maturity:'developing',mastered:['echo']});
}
export function priorHarmony(s,b,id){
 const native=b.historicalAttainment[id].native.covenant;
 if(!s.embodiedAscension||native.grade<5||!native.completedPact)return;
 const previous=b.covenantPacts[native.completedPact],{law,spirit}=previous;
 const pact=id+'-echo-pact',fact='fact-'+pact,location=b.actors[id].location;
 b.entities[pact]={kind:'object',name:'Terms for a second harmony',summary:'A new proposal, separate from the fulfilled agreement.',links:[id,spirit].map(id=>({kind:'actor',id}))};
 b.facts[fact]={entityId:pact,kind:'fact',discovery:'narrative',text:'A possible new exchange of resonance to reconstruct a shared memory. Either party may refuse.'};
 for(const who of [id,spirit])b.actors[who].knowledge.push(fact);
 b.covenantPacts[pact]={law,initiator:id,spirit,fact,duration:3600,terms:{initiator:3,spirit:3}};
 for(const kind of ['offer-pact','accept-pact','seal-pact','contribute-resonance','withdraw-pact','settle-pact','resonate','regulate']){
  const resource=['resonate','regulate'].includes(kind);
  b.targets[pact+'-'+kind]={location,progress:0,covenant:{law,kind,...(resource?{amount:2}:{subject:pact}),seconds:8,dc:1}};
 }
 const quiet=b.actors[id].agency.personality.caution>=50;
 remember(b,id,'covenant',quiet?'Between Two Breaths':'The Returning Call',
  quiet?'Hold the silence until a familiar spirit freely completes the interval.':'Pass a single note between two voices until each can hear the other’s memory.',
  quiet?'Catch the answering breath':'Sound the returning note',fact,{covenantUse:{law,pact}});
 regionalExpression(s,b,id,b.historicalAttainment[id],'covenant');
}
export function priorSacredPractice(s,b,id,siteFact){
 const {consecration,site}=b.historicalAttainment[id].native.mysticism;
 if(!s.embodiedAscension||consecration<6)return;
 const {law}=b.mysticismEnroll[id],location=b.actors[id].location;
 for(const [kind,extra] of [['petition',{purpose:'manifestation'}],['manifest',{}],['dismiss-manifestation',{}]]){
  b.targets[id+'-echo-'+kind]={location,progress:0,mysticism:{law,site,kind,seconds:kind==='petition'?30:8,dc:1,...extra}};
 }
 const watch=b.actors[id].agency.personality.caution>=50;
 remember(b,id,'mysticism',watch?'The Vigil Lamp':'Open Palms',
  watch?'A thread of consecrated light traces the edge of the sanctuary.':'Let the granted light pool in cupped hands before it falls upon the shrine.',
  watch?'Trace the threshold':'Pour light upon the shrine',siteFact,{mysticismUse:{law,site,mode:'manifestation'}});
 regionalExpression(s,b,id,b.historicalAttainment[id],'mysticism');
}
