import {test} from 'node:test';
import assert from 'node:assert/strict';
import {currentFixture,resolveCurrent,validate} from './engine.mjs';
import {ordinaryHuman} from './living-actor.mjs';
import {livelihoodGoals} from './npc-livelihood.mjs';
import {mentorships} from './professions.mjs';

const notice='fact-tide-notice',source='fact-turn-observations';
const agency=()=>({personality:{ambition:85,diligence:90,caution:15,compassion:70,sociability:60},
 relationships:{},goals:[],memory:[],consents:[],shareable:[],carePolicy:'open'});
const worker=()=>({controller:'world',location:'yard',mana:100,attribute:50,proficiency:2,
 knowledge:[notice],living:ordinaryHuman('Surveyor'),agency:agency()});
function coast({policy=false,teacher=false,paid=false}={}){
 const s=currentFixture('harbour');
 s.actors.a.living=ordinaryHuman('Observer');
 const b=s.actors.b=worker();
 const fact=(text,discovery)=>({entityId:'guild',kind:'fact',text,discovery,revision:0});
 s.world={gm:'gm',entities:{guild:{name:'Pilots Guild',summary:'Surveyors of the estuary.',kind:'guild',links:[],revision:0}},
  facts:{[notice]:fact('The guild offers surveying instruction and work at the harbour.','narrative'),
   [source]:fact('At the turn of the tide, compare the sounding to the waterline on the north piling.','resolved')}};
 s.economy={balances:{a:0,b:5,guild:50},professions:{surveying:{
  skills:['survey','sounding'],qualifications:[],levels:[{cp:0,title:'Surveyor'}],
  techniques:{sounding:{name:'Sounding the turn',source,foundations:{survey:13}}}
 }}};
 const offer=(kind,extra)=>({location:'yard',progress:0,profession:{kind,profession:'surveying',cost:1,seconds:120,
  dc:1,uses:3,requiresSkills:[],requiresQualifications:[],wage:0,fee:0,employer:'guild',reputation:0,...extra}});
 s.targets.basics=offer('apprentice',{skill:'survey',development:{skills:['survey'],challenge:20}});
 s.targets.method=offer(paid?'work':'apprentice',{skill:'sounding',development:{skills:['sounding'],challenge:20},wage:paid?3:0,fee:paid?0:2});
 s.targets.channel=offer('work',{requiresSkills:['sounding'],wage:8,reputation:1});
 if(policy)b.agency.livelihood={coinReserve:2,stock:{},opportunities:{basics:notice,method:notice,channel:notice}};
 else b.agency.goals.push({id:'chart',intent:'work',targetId:'channel',motive:'duty',priority:100,repeat:false,done:false});
 if(teacher){
  const m=s.actors.m=worker();
  m.living=ordinaryHuman('Pilot');
  m.knowledge.push(source);
  m.agency.relationships.b={trust:60,respect:20,affection:0,fear:0,resentment:0,loyalty:0,dependence:0,compatibility:0};
  m.career={surveying:{cp:0,skills:['survey','sounding'],qualifications:[],mastery:{survey:62,sounding:50},reputation:5}};
  s.economy.balances.m=0;
  s.targets.pilot={location:'yard',progress:0,social:{npc:'m',kind:'greet',seconds:2}};
  Object.assign(s.targets.method.profession,{employer:'m',mentor:{actor:'m',fact:notice,mastery:{sounding:40}}});
 }else b.knowledge.push(source);
 validate(s);
 return s;
}
const turn=s=>({requestId:'survey-'+s.revision,campaignId:s.campaignId,rulesVersion:s.rulesVersion,
 expectedRevision:s.revision,actorId:'b',intent:'npc-turn',targetId:'b'});
function act(s,id){
 const q=turn(s),{state:n,result:r}=resolveCurrent(s,q,'world');
 assert.equal(r.npcAction?.targetId,id,JSON.stringify({status:r.status,reason:r.reason,action:r.npcAction}));
 assert.equal(r.status,'committed');validate(n);
 assert.deepEqual(n.actors.a,s.actors.a);
 assert.deepEqual(resolveCurrent(n,q,'world').result,r);
 return {n,r};
}

test('a professional ambition can require a foundation and a practical method before paid work',()=>{
 const s=coast(),{n:trained}=act(s,'basics');
 const c=trained.actors.b.career.surveying;
 assert.ok(c.mastery.survey>=13);assert.deepEqual(c.skills,['survey']);
 assert.equal(trained.targets.channel.profession.uses,3);
 const {n:learnt,r}=act(trained,'method');
 assert.deepEqual(r.occupation.technique,{name:'Sounding the turn',skill:'sounding',learned:true});
 assert.ok(learnt.actors.b.career.surveying.skills.includes('sounding'));
 assert.equal(learnt.actors.b.agency.goals[0].done,false);
 assert.equal(learnt.economy.balances.b,3);
 const {n:paid}=act(learnt,'channel');
 assert.equal(paid.actors.b.agency.goals[0].done,true);
 assert.equal(paid.actors.b.career.surveying.reputation,1);
 assert.equal(paid.economy.balances.b,11);assert.equal(paid.economy.balances.guild,44);
 assert.equal(paid.time,360);
});

test('an explicit work goal can use a paid teaching shift and cannot invent a missing source',()=>{
 const {n:trained}=act(coast({paid:true}),'basics');
 const unknown=structuredClone(trained);unknown.actors.b.knowledge=[notice];validate(unknown);
 const blocked=resolveCurrent(unknown,turn(unknown),'world');
 assert.equal(blocked.result.reason,'no-feasible-goal');assert.equal(blocked.state,unknown);
 const {n:learned}=act(trained,'method');
 assert.equal(learned.economy.balances.b,8);
 assert.equal(learned.targets.method.profession.uses,2);
 const {n:paid}=act(learned,'channel');
 assert.equal(paid.economy.balances.b,16);
 assert.equal(paid.actors.b.agency.goals[0].done,true);
});

test('a disclosed paid lesson supports a chosen livelihood even before money runs short',()=>{
 const s=coast({policy:true,paid:true}),{n:trained}=act(s,'basics');
 const unknown=structuredClone(trained);unknown.actors.b.knowledge=[notice];
 const gone=structuredClone(trained);gone.targets.method.profession.uses=0;
 for(const x of [unknown,gone]){
  validate(x);
  assert.deepEqual(livelihoodGoals(x,'b'),[]);
 }
 const unrelated=structuredClone(trained);delete unrelated.actors.b.agency.livelihood.opportunities.channel;
 assert.deepEqual(livelihoodGoals(unrelated,'b'),[]);
 const {n:learned}=act(trained,'method');
 assert.equal(learned.economy.balances.b,8);
 assert.deepEqual(livelihoodGoals(learned,'b'),[]);
 assert.equal(learned.targets.channel.profession.uses,3);
});

for(const policy of [false,true])test((policy?'a chosen livelihood':'a personal work goal')+' can lead to a voluntary lesson without revealing the source in advance',()=>{
 const s=coast({policy,teacher:true});
 const {n:trained}=act(s,'basics');
 const {n:agreed,r}=act(trained,'pilot');
 assert.equal(r.social.outcome,'accepted');
 assert.deepEqual(agreed.economy,trained.economy);
 assert.deepEqual(agreed.actors.b.career,trained.actors.b.career);
 assert.ok(!agreed.actors.b.knowledge.includes(source));
 assert.equal(mentorships(agreed,'b')[0].status,'active');
 const {n:learned}=act(agreed,'method');
 assert.equal(learned.economy.balances.m,2);
 assert.equal(learned.economy.balances.b,3);
 assert.equal(mentorships(learned,'b')[0].status,'completed');
 assert.ok(learned.actors.b.career.surveying.skills.includes('sounding'));
 assert.equal(learned.actors.b.knowledge.filter(k=>k===source).length,1);
 assert.ok(!learned.actors.a.knowledge.includes(source));
 if(!policy)assert.equal(act(learned,'channel').n.economy.balances.b,11);
});

test('refusal does not teach, spend, consume a place or prompt repeated requests',()=>{
 const {n:s}=act(coast({policy:true,teacher:true}),'basics');
 s.actors.m.agency.relationships.b.trust=-90;
 const {n,r}=act(s,'pilot');
 assert.equal(r.social.outcome,'declined');
 assert.deepEqual(n.economy,s.economy);
 assert.deepEqual(n.actors.b.career,s.actors.b.career);
 assert.deepEqual(mentorships(n,'b'),[]);
 assert.equal(n.targets.method.profession.uses,3);
 const next=resolveCurrent(n,turn(n),'world');
 assert.equal(next.state,n);assert.equal(next.result.status,'rejected');
});

for(const teacher of [false,true])test((teacher?'private tuition':'independent practice')+' sources samples through a known seller and protects tuition and reserves',()=>{
 const {n:s}=act(coast({policy:true,teacher}),'basics');
 const policy=s.actors.b.agency.livelihood;
 policy.stock.chalk=1;policy.opportunities.supply=notice;
 s.goods={items:{chalk:{kind:'material',name:'Marking chalk'},line:{kind:'tool',name:'Sounding line'}},
  recipes:{},stocks:{a:{},b:{chalk:1,line:1},guild:{chalk:2}}};
 s.targets.method.profession.practice={samples:{chalk:1},tools:{line:1}};
 s.targets.supply={location:'yard',progress:0,goods:{kind:'buy',item:'chalk',vendor:'guild',price:1,quantity:1,uses:2,cost:0,seconds:30,dc:0}};
 validate(s);
 if(teacher){
  const hostile=structuredClone(s);hostile.actors.m.agency.relationships.b.trust=-90;
  const declined=act(hostile,'pilot');
  assert.equal(declined.r.social.outcome,'declined');
  assert.deepEqual(livelihoodGoals(declined.n,'b').filter(g=>g.intent==='buy'),[]);
  const accepted=act(s,'pilot');
  assert.equal(accepted.r.social.outcome,'accepted');
  assert.deepEqual(accepted.n.goods,s.goods);
  const {n:stocked}=act(accepted.n,'supply');
  const {n:learned}=act(stocked,'method');
  assert.equal(learned.economy.balances.b,2);
  assert.deepEqual(learned.goods.stocks.b,{chalk:1,line:1});
  assert.ok(learned.actors.b.career.surveying.skills.includes('sounding'));
  return;
 }
 const poor=structuredClone(s);poor.economy.balances.b=4;
 const unknown=structuredClone(s);delete unknown.actors.b.agency.livelihood.opportunities.supply;
 const missing=structuredClone(s);delete missing.goods.stocks.b.line;
 for(const before of [poor,unknown,missing]){
  validate(before);
  const result=resolveCurrent(before,turn(before),'world');
  assert.equal(result.result.reason,'no-feasible-goal');assert.equal(result.state,before);
 }
 const {n:stocked}=act(s,'supply');
 assert.equal(stocked.economy.balances.b,4);assert.equal(stocked.goods.stocks.b.chalk,2);
 assert.equal(stocked.targets.method.profession.uses,3);
 const {n:learned}=act(stocked,'method');
 assert.equal(learned.economy.balances.b,2);
 assert.deepEqual(learned.goods.stocks.b,{chalk:1,line:1});
 assert.ok(learned.actors.b.career.surveying.skills.includes('sounding'));
 assert.deepEqual(livelihoodGoals(learned,'b'),[]);
});

test('a surveyor pursues a specific field demonstration once, only after it becomes known',()=>{
 const s=coast();
 const work=s.targets.channel.profession;
 work.requiresSkills=[];work.recognition={demonstrations:['shoal']};
 s.targets.shoal={location:'yard',progress:0,profession:{...work,requiresSkills:['sounding'],wage:2}};
 delete s.targets.shoal.profession.recognition;
 validate(s);
 const hidden=structuredClone(s);
 hidden.targets.shoal.profession.requiresKnowledge=[source];
 hidden.actors.b.knowledge=[notice];
 assert.equal(resolveCurrent(hidden,turn(hidden),'world').result.reason,'no-feasible-goal');
 const {n:basics}=act(s,'basics'),{n:trained}=act(basics,'method');
 const {n:shown}=act(trained,'shoal'),{n:complete}=act(shown,'channel');
 assert.equal(complete.targets.shoal.profession.uses,2);
 assert.equal(complete.economy.balances.b,13);
 assert.equal(complete.actors.b.agency.goals[0].done,true);
});
