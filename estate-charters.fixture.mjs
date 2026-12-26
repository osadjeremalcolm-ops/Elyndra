import assert from 'node:assert/strict';
import {currentFixture,validate,resolveCurrent} from './engine.mjs';
import {ordinaryHuman} from './living-actor.mjs';
import {localDesk} from './family-support.mjs';

export const terms={liege:'court',amount:5,termDays:90,firstDays:10};
export const grantInputs={estateCharters:{version:1,grants:{manor:terms}}};
export const scope=s=>({campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,requestId:'fealty-'+s.revision});
export function step(s,q,principal){
 const request={...scope(s),...q},who=principal??s.actors[q.actorId]?.controller??'gm';
 const out=resolveCurrent(s,request,who);
 assert.equal(out.result.status,'committed',out.result.reason+' '+out.result.detail);
 validate(out.state);assert.equal(resolveCurrent(out.state,request,who).state,out.state);return out;
}
export const register=(s,inputs)=>step(s,{intent:'gm-register',inputs}).state;
export const perform=(s,id,inputs)=>step(s,{actorId:id,targetId:localDesk(s,id),intent:'enterprise',inputs});
export function estateWorld(enable=true){
 const s=currentFixture();s.actors.a.living=ordinaryHuman('Traveller');
 for(const [id,name,location] of [['b','Baron','yard'],['c','Regent','port'],['d','Carter','yard']])
  s.actors[id]={...structuredClone(s.actors.a),controller:id,location,living:ordinaryHuman(name)};
 for(const a of Object.values(s.actors))Object.assign(a.living.health,{stamina:100,maxStamina:100});
 s.lifecycles=Object.fromEntries(Object.keys(s.actors).map(k=>[k,{ageSeconds:30*31536000,registeredAt:0}]));
 const site=(kind,name,local)=>({kind,name,summary:name,links:local?[{kind:'entity',id:local}]:[],revision:0});
 s.world={gm:'gm',entities:{yard:site('estate','Lime Manor','house'),port:site('city','Lake Court','crown'),
  house:site('noble-house','House Lime','yard'),crown:site('kingdom','Lake Crown','port')},facts:{
  'fact-house':{entityId:'house',kind:'fact',discovery:'narrative',text:'The charter of House Lime.',revision:0}}};
 s.actors.b.knowledge.push('fact-house');
 const org=(id,title)=>({entryRole:'member',roles:{member:{title:'Retainer',rank:0,permissions:[]},
  heir:{title:'Heir',rank:1,permissions:[]},leader:{title,rank:2,permissions:['treasury','appoint','command']}},
  members:{[id]:{joinedAt:0,standing:0,role:'leader'}},open:false,objectives:{}});
 s.organisations={house:org('b','Baron'),crown:org('c','Sovereign')};
 s.families={house:{law:[],organisation:'house',succession:{descendantOf:'b',legitimacy:['recognised']}}};
 s.kinship={b:{houses:['house'],parents:[],birthOrder:1,legitimacy:'recognised',fact:'fact-house',revision:0}};
 s.economy={currencyUnit:'copper',balances:{a:3,b:3,c:3,d:3,house:100,crown:100},professions:{}};
 s.goods={items:{},recipes:{},stocks:{a:{},b:{},c:{},d:{},house:{},crown:{}}};
 const road=(location,to)=>({location,travel:{to,seconds:1200,cost:0,requires:['walk']},progress:0});
 s.targets.road=road('yard','port');s.targets.back=road('port','yard');validate(s);
 const provinces={manor:{name:'Lime Manor',kind:'estate',seat:'yard',sovereign:'crown',administration:'house',locations:['yard']},
  court:{name:'Lake Court',seat:'port',sovereign:'crown',locations:['port']}};
 const n=register(s,{economicExpansion:{version:1},enterpriseExpansion:{version:1},enterpriseGovernance:{version:1},
  enterpriseNetworks:{version:1},economicMobility:{version:1},economicPolitics:{version:1},politicalGeography:{version:1,provinces}});
 return enable?register(n,grantInputs):n;
}
