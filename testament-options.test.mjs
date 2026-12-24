import {test} from 'node:test';
import assert from 'node:assert/strict';
import {currentFixture,resolveCurrent,validate} from './engine.mjs';
import {ordinaryHuman} from './living-actor.mjs';
import {estateGoals} from './lifecycle.mjs';
import {decodeCurrent} from './cloud-adapter.mjs';
import {installTestaments,prepareTestament} from './testament-options.mjs';

const scope=s=>({campaignId:s.campaignId,rulesVersion:s.rulesVersion,expectedRevision:s.revision,requestId:'testament-'+s.revision});
const request=(s,id,targetId)=>({...scope(s),actorId:id,targetId,intent:s.targets[targetId].estate?.kind??'attempt'});
const locate=(s,kind,beneficiary)=>Object.keys(s.targets).filter(k=>{
 const p=s.targets[k].estate;
 return p?.kind===kind&&p.owner==='a'&&p.beneficiary===beneficiary;
});
const elect=(s,b)=>request(s,'a',locate(s,'bequeath',b)[0]);
const commit=(s,q,principal=s.actors[q.actorId]?.controller??'gm')=>{
 const {state,result}=resolveCurrent(s,q,principal);
 assert.equal(result.status,'committed',JSON.stringify(result));validate(state);
 return state;
};
function fixture(){
 const s=currentFixture();s.actors.a.living=ordinaryHuman('Maker');
 s.actors.b={...structuredClone(s.actors.a),controller:'second',living:ordinaryHuman('Heir')};
 s.actors.c={...structuredClone(s.actors.a),controller:'third',living:ordinaryHuman('Neighbour')};
 s.world={gm:'gm',entities:{yard:{kind:'place',name:'Yard',summary:'Yard',revision:0,links:[]}},facts:{}};
 s.lifecycles={};
 for(const [id,a] of Object.entries(s.actors)){
  const entityId='person-'+id,name=id==='b'?'The Weaver':a.living.name;
  s.world.entities[entityId]={kind:'person',name,summary:name,revision:0,links:[{kind:'actor',id}]};
  s.world.facts['fact-'+id]={kind:'fact',text:name,discovery:'narrative',entityId,revision:0};
  a.knowledge=['fact-a','fact-b','fact-c'];s.lifecycles[id]={registeredAt:0,ageSeconds:30*365*86400};
 }
 s.economy={currencyUnit:'copper',professions:{},balances:{a:13,b:4,c:0}};
 s.goods={items:{apple:{kind:'food',name:'Apple'}},stocks:{a:{apple:1},b:{},c:{}},recipes:{}};
 s.targets.fall={location:'yard',progress:0,context:{actorId:'a',seconds:30,dc:1,uses:1,cost:0,requiresKnowledge:[],successFacts:[],description:'The bridge collapses.'},
  physical:{onSuccess:{damage:10000,fatal:true},onFailure:{damage:10000,fatal:true}}};
 validate(s);return s;
}
const enroll=s=>commit(s,{...scope(s),intent:'gm-register',inputs:{economicExpansion:{version:1},enterpriseExpansion:{version:1},enterpriseGovernance:{version:1}}});
function preview(){
 const s=fixture();
 s.economy.circulation={enterprises:{governance:{version:1}}};
 return s;
}
test('only living known parties in the same place gain options, never an implied designation',()=>{
 const old=fixture();assert.deepEqual(installTestaments(old),[]);
 const s=preview();s.actors.c.location='away';
 const before=structuredClone(s);assert.equal(installTestaments(s).length,2);
 assert.deepEqual(installTestaments(s),[]);
 for(const key of ['actors','world','lifecycles','economy','goods','time','rng'])assert.deepEqual(s[key],before[key]);
 const q=elect(s,'b'),t=s.targets[q.targetId];assert.equal(prepareTestament(s,q,t),undefined);
 s.actors.b.location='away';assert.ok(prepareTestament(s,q,t).reason);
 s.actors.b.location='yard';s.actors.b.knowledge=['fact-b'];assert.ok(prepareTestament(s,q,t).reason);
 for(const alter of [a=>a.actors.b.knowledge=[],a=>a.world.facts['fact-b'].kind='rumour',
   a=>delete a.lifecycles.b,a=>a.actors.b.wildlife={},a=>delete a.economy.balances.b,
   a=>delete a.goods.stocks.b,a=>a.actors.b.living.health.hp=0,a=>a.lifecycles.b.death={}]){
  const n=preview();alter(n);installTestaments(n);assert.equal(locate(n,'bequeath','b').length,0);
 }
});
test('private parentage requires both parties to know the actual family link and respects authored terms',()=>{
 const s=preview();s.actors.a.knowledge=['fact-family'];s.actors.b.knowledge=['fact-family','fact-parent'];
 s.kinship={a:{fact:'fact-family',parents:['b'],parentFacts:{b:'fact-parent'}}};
 assert.deepEqual(installTestaments(s),[]);
 s.actors.a.knowledge.push('fact-parent');
 s.targets.private={location:'yard',progress:0,secret:'reserved',estate:{kind:'bequeath',owner:'a',beneficiary:'b',seconds:900,cost:1,uses:1}};
 const before=structuredClone(s.targets.private);assert.equal(installTestaments(s).length,1);
 assert.deepEqual(s.targets.private,before);assert.deepEqual(locate(s,'bequeath','b'),['private']);
 assert.equal(prepareTestament(s,{targetId:'private'},s.targets.private),undefined);
});
test('a communicated election issues one private notice and one claim, gated on death, with exact replay',()=>{
 const original=fixture(),a=enroll(original);assert.equal(a.time,original.time);assert.deepEqual(a.lifecycles,original.lifecycles);
 const q=elect(a,'b'),s=commit(a,q);
 assert.equal(s.time-a.time,300);assert.equal(s.rng,a.rng);assert.deepEqual(s.economy.balances,a.economy.balances);
 const [key]=locate(s,'inherit','b'),fact=s.targets[key].estate.knowledge,notice=s.world.facts[fact];
 assert.equal(notice.discovery,'resolved');assert.equal(notice.revision,s.lifecycles.a.will.revision);
 assert.match(notice.text,/The Weaver/);assert.doesNotMatch(notice.text,/Heir|13|apple/);
 assert.ok(s.actors.a.knowledge.includes(fact));assert.ok(s.actors.b.knowledge.includes(fact));assert.ok(!s.actors.c.knowledge.includes(fact));
 assert.equal(resolveCurrent(s,q,'player').state,s);
 assert.equal(resolveCurrent(s,request(s,'b',key),'second').state,s);
 assert.equal(resolveCurrent(s,elect(s,'b'),'player').state,s);
 const n=commit(s,request(s,'a','fall')),claim=request(n,'b',key);
 assert.equal(resolveCurrent(n,request(n,'c',key),'third').state,n);
 const hidden=structuredClone(n);hidden.actors.b.knowledge=hidden.actors.b.knowledge.filter(x=>x!==fact);
 assert.equal(resolveCurrent(hidden,claim,'second').state,hidden);
 const inherited=commit(n,claim);
 assert.equal(inherited.economy.balances.b,17);assert.equal(inherited.goods.stocks.b.apple,1);
 const loaded=decodeCurrent(JSON.stringify(inherited),s.campaignId);
 assert.equal(resolveCurrent(loaded,claim,'second').state,loaded);
});
test('revised elections supersede earlier notices, including when the original heir is named again',()=>{
 let s=enroll(fixture());
 for(const b of ['b','c','b'])s=commit(s,elect(s,b));
 s=commit(s,request(s,'a','fall'));
 const keys=locate(s,'inherit','b');assert.equal(keys.length,2);
 assert.equal(resolveCurrent(s,request(s,'b',keys[0]),'second').state,s);
 assert.equal(resolveCurrent(s,request(s,'c',locate(s,'inherit','c')[0]),'third').state,s);
 assert.equal(commit(s,request(s,'b',keys[1])).lifecycles.a.settlement.beneficiary,'b');
});
test('eligible NPCs can claim only a disclosed current testament for a deceased benefactor',()=>{
 const f=fixture();Object.assign(f.actors.b,{controller:'world',agency:{
  personality:{ambition:60,diligence:70,caution:60,compassion:50,sociability:60},
  relationships:{},goals:[],memory:[],consents:[],shareable:[],carePolicy:'open',routine:{interval:3600,nextAt:0}}});
 let s=enroll(f);s=commit(s,elect(s,'b'));assert.deepEqual(estateGoals(s,'b'),[]);
 s=commit(s,request(s,'a','fall'));assert.deepEqual(estateGoals(s,'b').map(g=>g.targetId),locate(s,'inherit','b'));
});
test('a later introduction enables an elective NPC will without assuming a choice or charging the player',()=>{
 const f=fixture();Object.assign(f.actors.b,{controller:'world',agency:{
  personality:{ambition:60,diligence:70,caution:60,compassion:50,sociability:60},
  relationships:{},goals:[],memory:[],consents:[],shareable:[],carePolicy:'open',routine:{interval:3600,nextAt:0}}});
 f.actors.b.knowledge=['fact-b'];
 let s=enroll(f);assert.deepEqual(locate(s,'bequeath','b'),[]);
 s=commit(s,{...scope(s),intent:'gm-reveal',inputs:{actorId:'b',facts:['fact-a']}},'gm');
 assert.equal(locate(s,'bequeath','b').length,1);
 const targetId=Object.keys(s.targets).find(k=>s.targets[k].estate?.owner==='b'&&s.targets[k].estate.beneficiary==='a');
 assert.ok(targetId);assert.equal(s.lifecycles.b.will,undefined);
 const q=request(s,'b',targetId);
 assert.equal(resolveCurrent(s,q,'player').state,s);
 const signed=commit(s,q,'gm');
 assert.equal(signed.lifecycles.b.will.beneficiary,'a');
 assert.equal(signed.lifecycles.a.will,undefined);
 assert.deepEqual(signed.economy.balances,s.economy.balances);
 assert.equal(signed.time,s.time+300);
});
