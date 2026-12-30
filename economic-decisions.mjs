import {validSettlementInputs,settlementChoices,prepareSettlement,applySettlement} from './territorial-settlement.mjs';
import {validAnnalsInputs,prepareAnnals,applyAnnals,annalsChoices,annalsPriority} from './political-annals.mjs';
import {validWarInputs,prepareWar,applyWar,warChoices,warGoals,warPriority} from './war-actions.mjs';
import {validDefenceInputs,prepareDefence,applyDefence,defenceChoices,defenceGoals,defencePriority} from './defence-actions.mjs';
import {validDiplomaticInputs,prepareDiplomacy,applyDiplomacy,diplomaticChoices,diplomaticGoals} from './diplomatic-actions.mjs';
import {validCourtInputs,prepareCourt,applyCourt,courtChoices,courtGoals} from './court-actions.mjs';
import {reservedByCourt} from './court-government.mjs';
import {validEstateInputs,prepareEstate,applyEstate,estateChoices,estateGoals} from './estate-actions.mjs';
import {validProjectInputs,projectChoices,prepareProject,applyProject,projectGoals} from './settlement-projects.mjs';
import {validBorderInputs,borderChoices,prepareBorder,applyBorder,borderGoals} from './border-policy.mjs';
import {validWorksInputs,prepareWorks,applyWorks,worksChoices,worksGoals,worksView,validateWorks} from './public-works.mjs';
import {politicalEconomy,districtAt,localActor,validatePolitics} from './political-economy.mjs';
import {localDesk} from './family-support.mjs';
import {validFiscalInputs,fiscalChoices,prepareFiscal,applyFiscal,fiscalGoals,fiscalView,validateFiscal} from './fiscal-policy.mjs';
import {validTradeInputs,tradeChoices,prepareTradePolicy,applyTradePolicy,tradeGoals,tradeView,validateTradePolicy} from './trade-policy.mjs';
import {validInfluenceInputs,influenceChoices,prepareInfluence,applyInfluence,influenceGoals,influenceView,validateInfluence} from './civic-influence.mjs';

function here(s,id){
 const k=districtAt(s,s.actors[id]?.location);
 return k&&localActor(s,id,k)?k:undefined;
}
const civil=(s,k)=>Object.hasOwn(politicalEconomy(s).districts,k);
export function validPolicyInputs(q){
 return validSettlementInputs(q)||validAnnalsInputs(q)||validWarInputs(q)||validDefenceInputs(q)||validDiplomaticInputs(q)||validCourtInputs(q)||validEstateInputs(q)||validProjectInputs(q)||validBorderInputs(q)||q.intent==='enterprise'&&!!q.inputs?.district&&(validFiscalInputs(q)||validTradeInputs(q)||validInfluenceInputs(q)||validWorksInputs(q));
}
export function policyChoices(s,id,t){
 if(t.enterprise?.personal!==true||t!==s.targets[localDesk(s,id)])return [];
 const k=here(s,id);
 const list=[...borderChoices(s,id),...projectChoices(s,id),...estateChoices(s,id),...courtChoices(s,id),...diplomaticChoices(s,id),...defenceChoices(s,id),...warChoices(s,id),...annalsChoices(s,id),...settlementChoices(s,id)];
 if(!k)return list.filter(x=>!reservedByCourt(s,x));
 list.push(...tradeChoices(s,id,k));
 if(civil(s,k))list.push(...fiscalChoices(s,id,k),...influenceChoices(s,id,k),...worksChoices(s,id,k));
 return list.filter(x=>!reservedByCourt(s,x));
}
export function preparePolicy(s,q,t){
 if(validSettlementInputs(q))return prepareSettlement(s,q,t);
 if(validAnnalsInputs(q))return prepareAnnals(s,q,t);
 if(validWarInputs(q))return prepareWar(s,q,t);
 if(validDefenceInputs(q))return prepareDefence(s,q,t);
 if(validDiplomaticInputs(q))return prepareDiplomacy(s,q,t);
 if(validCourtInputs(q))return prepareCourt(s,q,t);
 if(reservedByCourt(s,q.inputs))return {reason:'court-pending'};
 if(validEstateInputs(q))return prepareEstate(s,q,t);
 if(validProjectInputs(q))return prepareProject(s,q,t);
 if(validBorderInputs(q))return prepareBorder(s,q,t);
 const k=q.inputs.district;
 if(k===here(s,q.actorId)&&q.targetId===localDesk(s,q.actorId)&&t===s.targets[q.targetId]&&t.enterprise?.personal===true){
  if(validTradeInputs(q))return prepareTradePolicy(s,q,t);
  if(civil(s,k)){
   if(validWorksInputs(q))return prepareWorks(s,q);
   if(validFiscalInputs(q))return prepareFiscal(s,q,t);
   if(validInfluenceInputs(q))return prepareInfluence(s,q,t);
  }
 }
 return {reason:'jurisdiction-unavailable'};
}
export function applyPolicy(n,q,p){
 if(validSettlementInputs(q))return applySettlement(n,q,p);
 if(validAnnalsInputs(q))return applyAnnals(n,q,p);
 if(validWarInputs(q))return applyWar(n,q,p);
 if(validDefenceInputs(q))return applyDefence(n,q,p);
 if(validDiplomaticInputs(q))return applyDiplomacy(n,q,p);
 if(validCourtInputs(q))return applyCourt(n,q,p);
 if(validEstateInputs(q))return applyEstate(n,q,p);
 if(validProjectInputs(q))return applyProject(n,q,p);
 if(validBorderInputs(q))return applyBorder(n,q,p);
 if(validTradeInputs(q))return applyTradePolicy(n,q,p);
 if(validWorksInputs(q))return applyWorks(n,q,p);
 if(validFiscalInputs(q))return applyFiscal(n,q,p);
 return applyInfluence(n,q,p);
}
function courtPriority(x){
 if(x.kind==='consult-register')return 40;
 if(x.kind==='file-petition')return x.subject==='records'?45:68;
 if(x.kind==='offer-mandate')return 79;
 return 82;
}
export function civicGoals(s,id,memberships){
 const a=s.actors[id];
 if(a?.controller!=='world'||!a.agency)return [];
 const k=here(s,id),choices=[...borderGoals(s,id),...projectGoals(s,id),...estateGoals(s,id),...courtGoals(s,id),...diplomaticGoals(s,id),...defenceGoals(s,id),...warGoals(s,id),...annalsChoices(s,id,true),...settlementChoices(s,id,true)];
 if(!k&&!choices.length)return [];
 const targetId=localDesk(s,id),out=[];
 if(k)choices.push(...tradeGoals(s,id,k));
 if(k&&civil(s,k))choices.push(...fiscalGoals(s,id,k),...influenceGoals(s,id,k,memberships),...worksGoals(s,id,k));
 for(const inputs of choices){
  const q={actorId:id,targetId,intent:'enterprise',inputs};
  if(!validPolicyInputs(q)||preparePolicy(s,q,s.targets[targetId]).reason)continue;
  out.push({id:targetId,targetId,intent:q.intent,inputs,source:'livelihood',motive:['work-project','build-project','estate-service','claim-relief','shelter-work'].includes(inputs.kind)?'survival':'duty',priority:validSettlementInputs(q)?76:validAnnalsInputs(q)?annalsPriority(s,id):validWarInputs(q)?warPriority(inputs):validDefenceInputs(q)?defencePriority(s,id,inputs):validDiplomaticInputs(q)?(inputs.kind==='draft-accord'?68:83):validCourtInputs(q)?courtPriority(inputs):validEstateInputs(q)?(inputs.kind==='estate-service'?70:85):['open-works','commission-project'].includes(inputs.kind)?45:60,repeat:true,done:false});
 }
 return out;
}
export function economicPolicyView(s,id){
 const k=here(s,id);if(!k)return;
 return {district:k,...tradeView(s,id,k),...(civil(s,k)?{...fiscalView(s,id,k),influence:influenceView(s,id,k),works:worksView(s,k)}:{})};
}
export function validateDecisions(s){
 validatePolitics(s);
 if(politicalEconomy(s)){validateFiscal(s);validateTradePolicy(s);validateInfluence(s);validateWorks(s);}
}
