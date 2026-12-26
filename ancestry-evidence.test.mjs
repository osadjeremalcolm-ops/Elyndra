import test from 'node:test';
import assert from 'node:assert/strict';
import {currentFixture,resolveCurrent,validate} from './engine.mjs';
import {mortalBody,YEAR} from './species.mjs';
import {emptyWorld} from './world-registry.mjs';
import {ancestryEvidence,followersOf} from './ancestry-evidence.mjs';

function yard(){
 const s=currentFixture('ancestry-evidence');
 s.world=emptyWorld('gm');
 s.actors.a.living=mortalBody('Wind','orc');
 s.actors.b={...structuredClone(s.actors.a),controller:'guest',living:mortalBody('River','orc')};
 for(const a of Object.values(s.actors))Object.assign(a.living.health,{stamina:100,maxStamina:100});
 return s;
}
test('an ordinary player earns combat evidence once from a contested exchange, with no dependence on ancestry bonuses',()=>{
 let s=yard();
 for(const id of ['one','two'])s.targets[id]={location:'yard',progress:0,
  context:{actorId:'a',description:'Meet an opposing guard',uses:1,seconds:5,cost:1,requiresKnowledge:[],successFacts:[],dc:1},
  combat:{kind:'strike',damageKind:'kinetic',opponent:'b',damage:1,requires:['grip','movement']}};
 assert.equal(ancestryEvidence(s,'a').combat,0);
 for(const targetId of ['one','two']){
  s.rng=123456789;
  const q={requestId:'trial-'+s.revision,expectedRevision:s.revision,rulesVersion:s.rulesVersion,campaignId:s.campaignId,
   actorId:'a',intent:'attempt',targetId};
  const o=resolveCurrent(s,q,'player');assert.equal(o.result.combat.hit,true);s=o.state;
  assert.equal(resolveCurrent(s,q,'player').state,s);
  validate(s);
  assert.equal(ancestryEvidence(s,'a').combat,1);
  assert.equal(ancestryEvidence(s,'b').combat,0);
 }
 const copy=JSON.parse(JSON.stringify(s)),x=ancestryEvidence(s,'a');
 assert.equal(x.practice,4);assert.deepEqual(x.disciplines,[]);
 assert.deepEqual(s,copy);
});

function record(s,id,revision,result,more={}){
 s.history[id]={...more,result:{status:'committed',revision,success:true,elapsed:5,...result}};
}
test('only real impacts and paid interception count, including individual area outcomes and voluntary party history',()=>{
 const s=yard();
 for(const id of ['c','d','e','f','g','h'])s.actors[id]={...structuredClone(s.actors.b),controller:id};
 s.actors.a.controller='world';s.actors.a.agency={};
 s.actors.e.living.health.maxHp=20;
 s.actors.f.living.origin='dummy';
 const impact=opponent=>({opponent,hit:true,damage:2});
 const action=(name,revision,hits)=>{
  s.targets[name]={context:{actorId:'a'},combat:{kind:'area',opponents:hits.map(h=>h.opponent)}};
  record(s,name,revision,{roll:14,total:18,dc:15,combat:{kind:'area',impacts:hits}},
   {encounterAction:{actorId:'a',intent:'attempt',targetId:name}});
 };
 const party={leader:'a',companion:'g',kind:'accepted',id:'journey',revision:1};
 record(s,'journey',1,{social:{party}});
 action('wave',2,[impact('b'),{...impact('c'),damage:0,guard:'counter',counter:{absorbed:2}},
  {...impact('d'),damage:0,guard:'brace'},impact('e'),impact('f'),impact('g'),{...impact('h'),hit:false}]);
 record(s,'exit',3,{social:{party:{...party,kind:'left',by:'g'}}});
 s.history=Object.fromEntries(Object.entries(s.history).reverse());
 assert.equal(ancestryEvidence(s,'a').combat,1);
 assert.equal(ancestryEvidence(s,'c').combat,1);
 assert.equal(ancestryEvidence(s,'d').combat,0);
 action('later',4,[impact('g')]);
 assert.equal(ancestryEvidence(s,'a').combat,2);
 s.history.later.result.possessedAction={};
 assert.equal(ancestryEvidence(s,'a').combat,1);
 const expeditionRecord={leader:'a',companion:'h',agreement:'ridge'};
 record(s,'start',5,{social:{outcome:'accepted',expeditionRecord}});
 action('during',6,[impact('h')]);
 assert.equal(ancestryEvidence(s,'a').combat,1);
 record(s,'finish',7,{occupation:{surveyReport:{...expeditionRecord,survey:'survey'}}});
 action('after',8,[impact('h')]);
 assert.equal(ancestryEvidence(s,'a').combat,2);
 assert.equal(ancestryEvidence(s,'h').wisdom,1);
 s.organisations={company:{members:{a:{role:'chief',joinedAt:1},b:{role:'member',joinedAt:1}},
  roles:{chief:{permissions:['command']},member:{permissions:[]}}}};
 assert.equal(ancestryEvidence(s,'a').combat,1);
});

test('age, care and authority remain distinct, with only current qualified authority over eligible individuals',()=>{
 const s=yard(),life=years=>({registeredAt:0,ageSeconds:years*YEAR});
 s.time=YEAR-1;
 s.lifecycles={a:life(15),b:life(16),young:life(2),peer:life(20),visitor:life(23)};
 for(const key of ['young','peer','visitor'])s.actors[key]=structuredClone(s.actors.b);
 s.actors.visitor.living=mortalBody('Visitor','elf');
 s.kinship={young:{parents:['a'],fact:'child'}};s.actors.a.knowledge.push('child');
 const org={roles:{leader:{rank:2,permissions:['command']},member:{rank:0,permissions:[]}},
  members:{a:{role:'leader'},b:{role:'member'},young:{role:'member'},peer:{role:'leader'},visitor:{role:'member'}}};
 s.organisations={guild:org,band:structuredClone(org)};
 assert.equal(ancestryEvidence(s,'a').adult,false);
 assert.deepEqual(followersOf(s,'a'),[]);
 ++s.time;
 const x=ancestryEvidence(s,'a');
 assert.equal(x.adult,true);assert.equal(x.years,16);
 assert.equal(x.household,1);assert.equal(x.leadership,1);
 assert.deepEqual(followersOf(s,'a'),['b']);
 delete s.organisations.guild;
 s.organisations.band.roles.leader.credential={profession:'officer',qualification:'captain'};
 assert.deepEqual(followersOf(s,'a'),[]);
 s.actors.a.career={officer:{skills:[],qualifications:['captain']}};
 assert.deepEqual(followersOf(s,'a'),['b']);
 s.lifecycles.b.death={time:s.time};
 assert.deepEqual(followersOf(s,'a'),[]);
 delete s.lifecycles.b.death;
 s.organisations.band.roles.leader.permissions=['treasury'];
 assert.deepEqual(followersOf(s,'a'),[]);
});

test('disciplines preserve all eight distinct owners and separate earned stages from enrollment and divine ranks',()=>{
 const s=yard();
 s.martial={a:{mc01:{network:2},awake:true,proofs:['flesh','tendon','bone','marrow','organ']}};
 s.arcane={a:{circle:2}};s.runic={a:{order:4}};
 for(const [owner,level] of Object.entries({souls:3,dimensional:5,transmutation:6,covenant:7,mysticism:1,divineFirmaments:12}))
  s[owner]={a:{proofs:Array(level).fill('proof')}};
 const v=ancestryEvidence(s,'a');
 assert.deepEqual(Object.fromEntries(v.disciplines.map(x=>[x.path,x.stage])),
  {martial:8,arcane:2,runic:4,soul:3,dimensional:5,transmutation:6,covenant:7,mysticism:1});
 assert.equal(v.wisdom,8);
 s.arcane.a.circle=-1;
 assert.equal(ancestryEvidence(s,'a').wisdom,7);
});

test('knowledge has a source, repeated accounts and easy checks cannot stand in for independent experience',()=>{
 const s=yard(),teacher=s.actors.a,fact='fact-culture-grove';
 for(const [key,entityId,kind,discovery] of [[fact,'grove','fact','narrative'],[fact+'-song','grove','fact','narrative'],
  [fact+'-lost','tower','belief','narrative'],['find','ridge','fact','resolved']]){
  s.world.facts[key]={entityId,kind,discovery};teacher.knowledge.push(key);
 }
 const read=()=>ancestryEvidence(s,'a');
 assert.equal(read().cultures,1);assert.equal(read().wisdom,0);
 const r={check:{actorId:'a',skill:'observation',outcome:'win'},roll:10,total:15,dc:1,discovery:{learned:['find']}};
 record(s,'easy',1,r);
 assert.equal(read().wisdom,0);
 record(s,'site',2,{...r,dc:15});record(s,'return',3,{...r,dc:15});
 assert.equal(read().wisdom,1);
 s.actors.b.knowledge.push(fact);
 record(s,'lesson',4,{discovery:{culturalLesson:{teacher:'a',student:'b',fact}}});
 assert.equal(read().wisdom,2);assert.equal(ancestryEvidence(s,'b').wisdom,0);
 assert.equal(ancestryEvidence(s,'b').cultures,1);
});
