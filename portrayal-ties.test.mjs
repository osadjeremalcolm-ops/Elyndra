import {test} from 'node:test';
import assert from 'node:assert/strict';
import {castTies} from './portrayal-ties.mjs';

function scene(){
 const actor=name=>({living:{name},knowledge:[],agency:{relationships:{},memory:[]},location:'yard'});
 return {actors:{a:{...actor('Lou'),agency:undefined},b:actor('Mae'),c:actor('Pia'),d:actor('Jai')},
  world:{entities:{},facts:{}},kinship:{}};
}
const read=s=>castTies(s,'a',['b','c']);
test('character cues retain asymmetric loyalties and individual outcomes without exposing a conversation',()=>{
 const s=scene();
 const n=s.actors.b.agency;
 n.relationships={a:{trust:1},c:{affection:8,resentment:22,loyalty:0},d:{trust:98}};
 n.memory=[{intent:'interact',actorId:'c',targetId:'private',outcome:'declined',revision:4},
  {intent:'interact',actorId:'d',outcome:'accepted',revision:5}];
 const before=JSON.stringify(s),rows=read(s);
 assert.deepEqual(rows,[{from:'b',to:'c',relationship:{affection:8,resentment:22},last:{intent:'interact',outcome:'declined',revision:4}}]);
 rows[0].relationship.affection=100;
 assert.equal(JSON.stringify(s),before);
 s.actors.c.agency.relationships.a={fear:10,trust:1};
 assert.deepEqual(read(s).find(x=>x.to==='a').relationship,{fear:10,trust:1});
});
test('only the existing bond owner can report an active friendship, household or marriage',()=>{
 const s=scene();
 const get=()=>castTies(s,'a',['b','c'],id=>id==='b'?records:[]);
 const records=[{partner:'a',kind:'friendship',status:'active'},{partner:'c',kind:'proposed',status:'proposed'}];
 assert.deepEqual(get(),[{from:'b',to:'a',bond:'friendship'}]);
 records[0].status='bereaved';
 assert.deepEqual(get(),[]);
 records[1]={partner:'c',kind:'confirmed',status:'active',marriage:{private:true}};
 assert.deepEqual(get(),[{from:'b',to:'c',bond:'marriage'}]);
});
test('common location and witnesses alone do not count. Shared practice needs a specific disclosed account',()=>{
 const s=scene(),facts=s.world.facts;
 for(const [id,text] of [['gate','Mae and Pia were watching the guard.'],['lesson','Mae and Pia trained at the gate.']])
  facts[id]={kind:'fact',discovery:'narrative',text,entityId:'gate',sceneAt:1,revision:2};
 s.actors.b.knowledge=['gate','lesson'];
 s.actors.c.knowledge=['gate'];
 assert.deepEqual(read(s),[]);
 s.actors.c.knowledge.push('lesson');
 assert.deepEqual(read(s),[{from:'b',to:'c',experience:'lesson'}]);
 for(const bad of [{kind:'rumour'},{passage:true},{discovery:'resolved'},{sceneAt:undefined}]){
  const old=facts.lesson;
  facts.lesson={...old,...bad};
  assert.deepEqual(read(s),[]);
  facts.lesson=old;
 }
 s.actors.c.living.name='Mae';
 assert.deepEqual(read(s),[]);
});
test('explicit person links do not assert kinship and every generation needs shared disclosure',()=>{
 const s=scene();
 const e=id=>({kind:'person',links:[{kind:'actor',id}]});
 s.world.entities={'person-b':e('b'),'person-c':e('c')};
 s.world.entities['person-b'].links.push({kind:'entity',id:'person-c'});
 s.kinship={b:{parents:['p'],fact:'b1'},c:{parents:['q'],fact:'c1'},p:{parents:['g'],fact:'p1',parentFacts:{g:'later'}},q:{parents:['g'],fact:'q1'}};
 s.actors.b.knowledge=['b1','c1','p1','q1','later'];
 s.actors.c.knowledge=['b1','c1','p1','q1'];
 assert.deepEqual(read(s),[{from:'b',to:'c',link:'person'}]);
 s.actors.c.knowledge.push('later');
 assert.deepEqual(read(s),[{from:'b',to:'c',link:'person',family:'shared-grandparent'}]);
 s.kinship.c.parents=['p'];
 assert.equal(read(s)[0].family,'shared-parent');
 s.kinship.b.parents=['c'];
 assert.equal(read(s)[0].family,'child-of');
});
test('cast size is bounded, deterministic and independent of the order of selection',()=>{
 const s=scene();
 const ids=Array.from({length:12},(_,i)=>'x'+i);
 for(const id of ids){
  s.actors[id]=structuredClone(s.actors.b);
  for(const to of [...ids,'a'])s.actors[id].agency.relationships[to]={respect:25};
 }
 const rows=castTies(s,'a',ids);
 assert.deepEqual(rows,castTies(s,'a',[...ids.reverse(),...ids]));
 assert.ok(rows.length>0&&rows.length<=12);
 for(const id of ids)assert.ok(rows.filter(r=>r.from===id||r.to===id).length<=3);
});
