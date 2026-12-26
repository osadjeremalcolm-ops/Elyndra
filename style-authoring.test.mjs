import {test} from 'node:test';
import assert from 'node:assert/strict';
import {currentFixture,resolveCurrent,validate,inspectOriginalManuscript} from './engine.mjs';
import {emptyWorld} from './world-registry.mjs';
import {ordinaryHuman} from './living-actor.mjs';
import {draftMethod} from './authored-methods.mjs';

const school={kind:'manual',name:'East gate school',summary:'A programme of drills',links:[]};
const opening={id:'enter',name:'Inside step',skill:'unarmed',role:'pupil',seconds:20,win:['cover'],loss:[],form:'attack',intensity:2};
const cover={id:'cover',name:'Slip outside',skill:'footwork',role:'pupil',seconds:15,win:[],loss:[],form:'evasion',intensity:1};
const style={kind:'fighting',name:'The turning gate',starts:['enter'],limit:2,moves:[opening,cover]};
const method=rules=>({entityId:'school',text:'At the gate',kind:'fact',discovery:'narrative',method:{...rules,author:'a'}});
const design=rules=>({name:'Essays on footwork',stationery:'folio',sections:[{kind:'instruction',title:'A safe exit',facts:[{method:rules}]}]});
function fresh(){
 const s=currentFixture('fighting');
 s.world=emptyWorld('gm');
 s.world.entities.shop={kind:'business',name:'Stationer',summary:'Book stall',links:[],revision:0};
 s.actors.a.living=ordinaryHuman('Writer');
 s.actors.b={...structuredClone(s.actors.a),controller:'reader',living:ordinaryHuman('Reader')};
 s.economy={currencyUnit:'copper',balances:{a:10,b:5,shop:8},professions:{}};
 s.goods={items:{folio:{kind:'material',name:'Paper and ink',functionalProperties:{'writing-capacity':8}}},stocks:{a:{folio:4},b:{},shop:{}},recipes:{}};
 validate(s);return s;
}
function run(s,action){
 const q={campaignId:s.campaignId,rulesVersion:s.rulesVersion,requestId:'step-'+s.revision,expectedRevision:s.revision,...action};
 const user=s.actors[q.actorId]?.controller??'gm';
 return resolveCurrent(s,q,user);
}
function commit(s,action){
 const out=run(s,action);assert.equal(out.result.status,'committed',JSON.stringify(out.result));validate(out.state);return out;
}
const register=(s,inputs)=>commit(s,{intent:'gm-register',inputs}).state;
const teach=(s,actorId,fact)=>commit(s,{intent:'gm-reveal',inputs:{actorId,facts:[fact]}}).state;
const inspect=(s,actorId,what)=>inspectOriginalManuscript(s,actorId,s.actors[actorId].controller,what);
const act=(s,actorId,intent,targetId)=>commit(s,{actorId,intent,targetId});
const trade=(kind,item)=>({location:'yard',progress:0,goods:{kind,vendor:'shop',item,quantity:1,price:2,seconds:10,cost:0,uses:1,dc:0}});
function lesson(actorId,fact,x,after){
 const check={skill:x.skill,...(x.opposition?{opponent:{actorId:'b',skill:x.opposition}}:{})};
 return {location:'yard',progress:0,context:{actorId,description:'Test the turn',cost:1,seconds:x.seconds,uses:1,
  requiresKnowledge:[fact],successFacts:[],check,...(x.opposition?{}:{dc:4}),method:{fact,move:x.id,...(after?{after}:{})}}};
}

test('A school, its fighting method and steps can be registered together, without granting anyone the method',()=>{
 const fact='fact-school',initial=fresh();
 assert.deepEqual(initial.world.facts,{});
 let s=register(initial,{entities:{school},facts:{[fact]:method(style)},targets:{
  enter:lesson('a',fact,opening),outside:lesson('a',fact,cover,'enter'),again:lesson('a',fact,cover,'enter')}});
 assert.equal(inspect(s,'a',{method:fact}).ready,false);
 assert.equal(run(s,{actorId:'a',intent:'attempt',targetId:'enter'}).state,s);
 s=teach(s,'a',fact);
 const offer=inspect(s,'a',{method:fact});
 assert.deepEqual(offer.choices,[{move:'enter',name:opening.name,role:'pupil',skill:'unarmed',form:'attack',
  intensity:2,seconds:20,method:{fact,move:'enter'}}]);
 assert.equal(offer.practice.attempts,0);
 const first=act(s,'a','attempt','enter');
 assert.ok(Number.isInteger(first.result.roll));assert.equal(first.result.check.method.kind,'fighting');
 assert.deepEqual(first.result.check.method.next,['cover']);
 assert.equal(first.state.time,s.time+opening.seconds);
 assert.equal(inspect(first.state,'a',{method:fact,after:'enter'}).choices[0].form,'evasion');
 const next=act(first.state,'a','attempt','outside');
 assert.equal(next.result.check.method.round,2);
 assert.equal(next.state.time,first.state.time+cover.seconds);
 assert.equal(run(next.state,{actorId:'a',intent:'attempt',targetId:'again'}).result.reason,'method-branch');
 assert.equal(inspect(next.state,'a',{method:fact}).practice.attempts,2);
 const forged=structuredClone(next.state);
 forged.history['step-'+s.revision].result.check.method.intensity=3;
 assert.throws(()=>validate(forged),/method history/);
 const changed=structuredClone(next.state);
 changed.world.facts[fact].method.moves[0].form='counter';
 assert.throws(()=>validate(changed),/method history/);
});

test('Writing, trading and reading an edition teaches the moves without conferring mastery or a native grant',()=>{
 let s=fresh();
 const rules={...style,moves:[{...opening,system:'martial'},cover]},quote=inspect(s,'a',design(rules));
 assert.equal(quote.ready,true);assert.equal(quote.assessment.subjectGrade,1);
 const out=commit(s,{actorId:'a',intent:'craft',targetId:quote.targetId,inputs:quote.inputs});
 s=out.state;
 const item=out.result.inventory.creation.item,passage=inspect(s,'a',{item}).sections[0].passages[0],fact=passage.id;
 assert.equal(passage.method.author,'a');assert.match(passage.text,/attack · intensity 2 · martial/);
 assert.equal(s.goods.stocks.a.folio,3);
 assert.equal(inspect(s,'a',{method:fact}).practice.attempts,0);
 s=register(s,{targets:{sell:trade('sell',item),buy:trade('buy',item),start:lesson('b',fact,opening)}});
 s=act(s,'a','sell','sell').state;
 s=act(s,'b','buy','buy').state;
 assert.equal(inspect(s,'b',{method:fact}).ready,false);
 assert.equal(run(s,{actorId:'b',intent:'attempt',targetId:'start'}).state,s);
 const read=act(s,'b','read','read-'+item);
 assert.equal(read.result.elapsed,quote.readingSeconds);
 const n=JSON.parse(JSON.stringify(read.state));validate(n);
 const offer=inspect(n,'b',{method:fact});
 assert.equal(offer.choices[0].system,'martial');
 assert.equal(offer.practice.attempts,0);
 assert.equal(n.martial?.b,undefined);
 assert.equal(n.actors.b.proficiency,s.actors.b.proficiency);
 const first=act(n,'b','attempt','start');
 assert.equal(first.result.check.method.fact,fact);assert.equal(first.result.check.actorId,'b');
 assert.equal(first.result.check.method.system,'martial');
 assert.equal(first.result.check.parts.insight,undefined);
 assert.equal(inspect(first.state,'a',{method:fact}).practice.attempts,0);
});

test('Only physical combinations and the eight native systems can be described by a fighting move',()=>{
 const s=fresh(),facts={};
 const make=x=>({...style,moves:[{...opening,...x},cover]});
 const skills=['unarmed','swordsmanship','polearms','axes','blunt-weapons','short-blades','close-weapons'];
 const systems=['martial','arcane','soul','runic','dimensional','transmutation','covenant','mysticism'];
 const add=x=>{facts['fact-move-'+Object.keys(facts).length]=method(make(x));};
 for(const form of ['attack','counter','defence'])for(const skill of skills)add({form,skill});
 for(const system of systems)add({system,form:'control',skill:'wrestling',intensity:3});
 add({form:'evasion',skill:'footwork',opposition:'wrestling',tie:[]});
 const known=register(s,{entities:{school},facts});
 assert.equal(Object.keys(known.world.facts).length,Object.keys(facts).length);
 for(const invalid of [{form:'guard'},{form:'control'},{form:'evasion'},{skill:'footwork'},{skill:'wrestling'},
  {form:'defence',skill:'wrestling'},{skill:'archery'},{system:'godhood'},{system:'unknown'},{system:null},
  {intensity:0},{intensity:4},{intensity:1.1},{intensity:'3'},{seconds:0},{opposition:'trading',tie:[]},
  {opposition:'footwork'},{damage:12},{dc:1},{bonus:20},{mana:0},{mastery:99},{proof:true}]){
  const proposal=make(invalid);
  assert.equal(inspect(s,'a',design(proposal)).ready,false,JSON.stringify(invalid));
  const rejected=run(s,{intent:'gm-register',inputs:{entities:{school},facts:{'fact-bad':method(proposal)}}});
  assert.equal(rejected.state,s,JSON.stringify(invalid));
 }
 for(const field of ['form','intensity']){
  const proposal=make({});delete proposal.moves[0][field];
  assert.equal(inspect(s,'a',design(proposal)).ready,false);
 }
});

test('A resisting sparring partner need not know the move and never learns it merely by resisting',()=>{
 const fact='fact-spar',spar={...opening,opposition:'footwork',tie:['cover']},rules={...style,moves:[spar,cover]};
 let s=register(fresh(),{entities:{school},facts:{[fact]:method(rules)},targets:{spar:lesson('a',fact,spar)}});
 s=teach(s,'a',fact);
 assert.equal(inspect(s,'b',{method:fact}).ready,false);
 const {result,state}=act(s,'a','attempt','spar');
 assert.ok(result.check.opposed);assert.deepEqual(result.check.method.next,spar[result.check.outcome]);
 assert.deepEqual(state.actors.b.knowledge,s.actors.b.knowledge);
 assert.equal(inspect(state,'b',{method:fact}).ready,false);
});

test('A fighting lesson cannot substitute an unrelated attribute or waive either participant’s effort',()=>{
 const fact='fact-spar',spar={...opening,opposition:'axes',tie:[]};
 const s=register(fresh(),{entities:{school},facts:{[fact]:method({...style,moves:[spar,cover]})}});
 for(const side of ['actor','opponent'])for(const patch of [{attribute:'intelligence'},{effort:'none'}]){
  const t=lesson('a',fact,spar),x=t.context.check;
  Object.assign(side==='actor'?x:x.opponent,patch);
  assert.equal(run(s,{intent:'gm-register',inputs:{targets:{spar:t}}}).state,s);
 }
 const free=lesson('a',fact,spar);free.physical={effort:'none'};
 assert.equal(run(s,{intent:'gm-register',inputs:{targets:{free}}}).state,s);
 const t=lesson('a',fact,spar),x=t.context.check;
 Object.assign(x,{attribute:'dexterity',effort:'moderate'});
 Object.assign(x.opponent,{attribute:'strength',effort:'heavy'});
 const n=register(s,{targets:{spar:t}});
 assert.ok(n.targets.spar);
});

test('Changing only a title, move id or role name cannot turn a known style into a new one',()=>{
 const parent='fact-base';
 let s=register(fresh(),{entities:{school},facts:{[parent]:method(style)}});
 const revise=patch=>({...style,parent,moves:[{...opening,...patch},cover]});
 const submit=rules=>run(s,{intent:'gm-register',inputs:{facts:{'fact-new':method(rules)}}});
 assert.equal(submit(revise({form:'defence'})).state,s);
 s=teach(s,'a',parent);
 const copy={...style,parent,name:'Another gate',starts:['in'],moves:[
  {...opening,name:'New entry',id:'in',win:['out'],role:'student'},
  {...cover,name:'New exit',id:'out',role:'student'}]};
 assert.equal(submit(copy).state,s);assert.equal(inspect(s,'a',design(copy)).ready,false);
 const editions=new Set();
 for(const change of [{form:'counter'},{intensity:3},{system:'dimensional'}]){
  const proposal=revise(change),out=submit(proposal);
  assert.equal(out.result.status,'committed');
  const quote=inspect(s,'a',design(proposal));
  assert.equal(quote.ready,true);editions.add(quote.designId);
 }
 assert.equal(editions.size,3);
});

test('Existing games, drills and formations keep their exact structural input and reject fighting attributes',()=>{
 const s=fresh();
 for(const kind of ['game','drill','formation']){
  const {form,intensity,...first}=opening;
  const second={id:'cover',role:'partner',name:'Follow',skill:'balance',seconds:15,win:[],loss:[]};
  const proposal={...style,kind,moves:[{...first,skill:'tactics'},second]};
  let shape;
  const draft=draftMethod(s,'a',proposal,x=>{shape=x;return 'e'.repeat(64);});
  assert.ok(draft);
  assert.deepEqual(shape,['a',[kind,2,[0],[[0,'tactics',undefined,20,[1],[],[]],[1,'balance',undefined,15,[],[],[]]]]]);
  assert.equal(inspect(s,'a',design({...style,kind})).ready,false);
 }
});
