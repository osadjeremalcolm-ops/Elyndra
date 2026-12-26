// The original expedition defines the cost, result, risk and prerequisite.
// Offer the same field work to an eligible third participant, without ever
// copying a stock, a reward, a road or a spent personal attempt.
import {createHash} from 'node:crypto';
import {ruinExpeditions} from './starting-world-archaeology.mjs';
import {present} from './civilisation-service.mjs';
import {openTerritory} from './homeland-registry.mjs';
import {territorySurveyAllowed} from './creature-territory.mjs';

const prefix='ruin-study-';
export const fieldTarget=k=>typeof k==='string'&&k.startsWith(prefix);
const hash=x=>prefix+createHash('sha256').update(JSON.stringify(x)).digest('hex').slice(0,32);
const own=(x,k)=>!!x&&Object.hasOwn(x,k);
function work(s,id){
 const a=s.actors[id],site=a?.location,out=[];
 if(!site||!s.world?.entities||!present(s,id))return out;
 for(const [country] of ruinExpeditions){
  const ruin=country+'-ruin',chamber=ruin+'-chamber',capital=country+'-capital';
  if(![ruin,chamber,capital].includes(site)||!openTerritory(s,site))continue;
  const stem='fact-'+chamber+'-',access=stem+'access',record=stem+'evidence';
  const tasks=site===ruin?[['survey',access],['careful',access]]:
   site===chamber?[['record',record,access]]:[['interpret',stem+'interpretation',record]];
  const original=id==='a'||id==='archaeologist-'+country;
  for(const [task,fact,prior] of tasks){
   const pattern=ruin+'-'+(original?id:'a')+'-'+task,t=s.targets[pattern],c=t?.context;
   if(!c||t.location!==site||c.actorId!==(original?id:'a')||!Number.isSafeInteger(c.dc)||
      t.secret||t.opportunity||Object.keys(t).some(k=>!['location','progress','context','physical'].includes(k))||
      Object.keys(c).some(k=>!['actorId','description','dc','cost','seconds','uses','requiresKnowledge','successFacts'].includes(k))||
      c.successFacts.length!==1||c.successFacts[0]!==fact||a.knowledge.includes(fact)||
      c.requiresKnowledge.length!==Number(!!prior)||prior&&(c.requiresKnowledge[0]!==prior||!a.knowledge.includes(prior))||
      s.world.facts[fact]?.discovery!=='resolved'||s.world.facts[fact].entityId!==chamber||
      !territorySurveyAllowed(s,id,pattern,c.seconds)||a.mana<c.cost||!Number.isSafeInteger(s.time+c.seconds))continue;
   const targetId=original?pattern:hash([id,ruin,task]);
   if(original?!c.uses:own(s.targets,targetId))continue;
   const q={actorId:id,intent:'attempt',targetId,task,description:c.description,
    seconds:c.seconds,cost:c.cost,dc:c.dc,...(t.physical?.onFailure?{hazard:true}:{})};
   if(!original)q.target={...structuredClone(t),progress:0,context:{...structuredClone(c),actorId:id,uses:1}};
   out.push(q);
  }
 }
 return out;
}
export function fieldChoices(s,id){
 return work(s,id).map(({target,...x})=>x);
}
export function fieldPlan(s,q){
 if(q.intent!=='attempt'||typeof q.targetId!=='string'||q.inputs!=null||!fieldTarget(q.targetId)&&!q.targetId.includes('-ruin-'))return;
 return work(s,q.actorId).find(x=>x.targetId===q.targetId);
}
