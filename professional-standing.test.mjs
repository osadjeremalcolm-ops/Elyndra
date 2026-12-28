import {test} from 'node:test';
import assert from 'node:assert/strict';
import {currentFixture,nextNpcTurn,resolve,validate,view} from './engine.mjs';
import {ordinaryHuman} from './living-actor.mjs';
import {audienceImpression,professionalStanding,professionalImpression} from './audience-reputation.mjs';

function smithy(){
 const s=currentFixture(),career=()=>({smith:{skills:['forging'],mastery:{forging:70},qualifications:[],reputation:100}});
 s.world={gm:'gm',entities:{guild:{kind:'guild',name:'Local smiths',summary:'A shared forge.',links:[],revision:0}},
  facts:{'fact-notice':{entityId:'guild',kind:'fact',text:'The smiths teach here.',discovery:'narrative',revision:0}}};
 Object.assign(s.actors.a,{living:ordinaryHuman('Smith'),attribute:100,knowledge:['fact-notice'],career:career()});
 s.economy={balances:{a:4,guild:4,b:30,c:30},professions:{
  smith:{skills:['forging'],qualifications:[]},tailor:{skills:['stitching'],qualifications:[]}}};
 const member=role=>({role,standing:0,joinedAt:0});
 s.organisations={guild:{entryRole:'member',open:true,objectives:{},
  roles:{member:{title:'Associate',rank:0,permissions:[]},manager:{title:'Master',rank:1,permissions:['appoint','treasury']}},
  members:{a:member('manager'),b:member('member'),c:member('member')}}};
 for(const id of ['b','c']){
  s.actors[id]={controller:'world',location:'yard',mana:100,attribute:50,proficiency:2,knowledge:['fact-notice'],
   living:ordinaryHuman(id==='b'?'Client':'Colleague'),career:career(),
   agency:{personality:{ambition:50,diligence:80,caution:20,compassion:50,sociability:5},
    relationships:{a:{trust:16,respect:0,affection:0,fear:0,resentment:0,loyalty:0,dependence:0,compatibility:0}},
    goals:[],memory:[],consents:[],shareable:[],carePolicy:'open'}};
  s.targets['talk'+id]={location:'yard',progress:0,social:{npc:id,kind:'greet',seconds:2}};
  s.targets['lesson'+id]={location:'yard',progress:0,profession:{kind:'apprentice',profession:'smith',cost:1,seconds:5,
   dc:1,uses:3,requiresSkills:[],requiresQualifications:[],wage:0,fee:1,employer:'guild',reputation:1,skill:'forging',
   mentor:{actor:id,fact:'fact-notice',mastery:{forging:50}},development:{skills:['forging'],challenge:80}}};
 }
 const material={grade:6,rarity:'rare',purity:100,condition:100,origin:'Quarry',form:'ingot',properties:{hardness:100},traits:[]};
 s.goods={items:{metal:{name:'Iron',kind:'material',material},hammer:{name:'Hammer',kind:'tool'},blade:{name:'Blade',kind:'weapon'},scrap:{name:'Waste',kind:'material'}},
  stocks:{guild:{metal:8,hammer:1},a:{},b:{},c:{}},
  recipes:{sword:{inputs:{metal:2},tools:{hammer:1},outputs:{blade:1},failure:{scrap:1},
   creation:{profession:'smith',skills:['forging'],properties:{hardness:['metal']},challenge:80}}}};
 const task=(kind,extra)=>({location:'yard',progress:0,goods:{kind,cost:0,seconds:3,dc:0,uses:1,...extra}});
 s.targets.order=task('commission',{commission:{work:'fulfil',price:8}});
 s.targets.fulfil={...task('craft',{recipe:'sword',dc:10,cost:2,institution:{id:'guild',wage:3},order:'order'}),
  affiliation:{id:'guild',roles:['manager']}};
 s.actors.b.agency.routine={interval:5,nextAt:0};
 s.actors.b.agency.goals.push({id:'buy',intent:'commission',targetId:'order',motive:'duty',priority:50,repeat:false,done:false});
 validate(s);
 return s;
}
const request=(s,intent,targetId)=>({requestId:'request-'+s.revision,campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,actorId:'a',intent,targetId});
const ask=(s,id='b',decision)=>resolve(s,{...request(s,'interact','talk'+id),inputs:{purpose:'request-mentorship',utterance:'Will you teach me?',target:'lesson'+id,
 ...(decision===undefined?{}:{npcDecision:decision})}},decision===undefined?'player':'gm');
function order(s,id='order'){
 const q=nextNpcTurn(s,'world');
 assert.ok(q);
 const x=resolve(s,q,'world');
 assert.equal(x.result.success,true,JSON.stringify(x.result));
 assert.equal(x.state.goods.commissions[id].status,'open');
 return x.state;
}
test('only an actual customer considers completed work when asked to teach that trade',()=>{
 const s=order(smithy());
 assert.equal(ask(s).result.social.outcome,'declined');
 assert.equal(professionalStanding(s,'b','a','smith'),null);
 const q=request(s,'craft','fulfil'),r=resolve(s,q,'player'),n=r.state;
 assert.equal(r.result.success,true,JSON.stringify(r.result));
 validate(n);
 assert.deepEqual(resolve(n,q,'player'),r);
 assert.deepEqual(professionalStanding(n,'b','a','smith'),{deliveries:1,lessons:0,impression:4});
 assert.equal(professionalImpression(n,'c','a','smith'),0);
 assert.equal(professionalImpression(n,'b','a','tailor'),0);
 assert.equal(audienceImpression(n,'b','a'),0);
 assert.equal(resolve(n,request(n,'interact','talkb'),'player').result.social.outcome,'reserved');
 assert.equal(ask(n,'c').result.social.outcome,'declined');
 assert.equal(ask(n,'b',false).result.social.outcome,'declined');
 const yes=ask(n);
 assert.equal(yes.result.social.outcome,'accepted');
 assert.deepEqual(yes.state.actors.b.agency.relationships,s.actors.b.agency.relationships);
 assert.equal(view(yes.state,'a','player').professionalStanding,undefined);
 assert.equal(yes.result.social.professionalStanding,undefined);
 n.actors.b.agency.relationships.a.trust=-1;
 assert.equal(ask(n).result.social.outcome,'declined');
});
test('repeat personal orders stay private and bounded even when the customer likes the work',()=>{
 let s=smithy();
 s.goods.stocks.a={metal:6,hammer:1};
 const b=s.actors.b.agency;
 b.routine.interval=1;
 b.goals=[];
 delete s.targets.fulfil.goods.institution;
 delete s.targets.fulfil.affiliation;
 s.targets.order.goods.commission.maker='a';
 for(const suffix of ['','2','3']){
  const id='order'+suffix,work='fulfil'+suffix;
  s.targets[id]=structuredClone(s.targets.order);
  s.targets[id].goods.commission.work=work;
  s.targets[work]=structuredClone(s.targets.fulfil);
  s.targets[work].goods.order=id;
  b.goals.push({id:'buy'+suffix,intent:'commission',targetId:id,motive:'duty',priority:90-20*b.goals.length,repeat:false,done:false});
 }
 for(const suffix of ['','2','3']){
  s=order(s,'order'+suffix);
  const r=resolve(s,request(s,'craft','fulfil'+suffix),'player');
  assert.equal(r.result.success,true,JSON.stringify(r.result));
  s=r.state;
  validate(s);
 }
 assert.deepEqual(professionalStanding(s,'b','a','smith'),{deliveries:3,lessons:0,impression:10});
 assert.equal(professionalStanding(s,'c','a','smith'),null);
 assert.equal(ask(s,'c').result.social.outcome,'declined');
 s.actors.b.agency.personality.diligence=0;
 assert.equal(ask(s).result.social.outcome,'declined');
});
test('a piece below the agreed quality and an unsuccessful supervised attempt give no credit',()=>{
 const s=smithy();
 s.actors.a.career.smith.mastery.forging=10;
 s.targets.order.goods.commission.minimumQuality=100;
 const n=order(s),r=resolve(n,request(n,'craft','fulfil'),'player');
 assert.ok(r.result.inventory.commission.declinedItem);
 assert.equal(professionalStanding(r.state,'b','a','smith'),null);
 const start=ask(s,'b',true).state;
 start.actors.a.attribute=10;
 start.actors.a.proficiency=0;
 start.targets.lessonb.profession.dc=19;
 const failure=resolve(start,request(start,'apprentice','lessonb'),'player');
 assert.equal(failure.result.success,false,JSON.stringify(failure.result));
 assert.equal(professionalStanding(failure.state,'b','a','smith'),null);
});
test('a tutor recognises a successful supervised exercise once, without sharing knowledge across the guild',()=>{
 const s=smithy();
 s.actors.b.agency.relationships.a.trust=18;
 const start=ask(s,'b',true).state;
 assert.equal(professionalStanding(start,'b','a','smith'),null);
 const taught=resolve(start,request(start,'apprentice','lessonb'),'player');
 assert.equal(taught.result.success,true,JSON.stringify(taught.result));
 validate(taught.state);
 assert.deepEqual(professionalStanding(taught.state,'b','a','smith'),{deliveries:0,lessons:1,impression:2});
 assert.equal(professionalImpression(taught.state,'c','a','smith'),0);
 const next=ask(taught.state);
 assert.equal(next.result.social.outcome,'accepted');
 const repeat=resolve(next.state,request(next.state,'apprentice','lessonb'),'player');
 assert.equal(repeat.result.success,true,JSON.stringify(repeat.result));
 assert.equal(professionalImpression(repeat.state,'b','a','smith'),2);
});
