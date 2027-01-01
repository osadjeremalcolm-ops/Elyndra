import {test} from 'node:test';
import assert from 'node:assert/strict';
import {addPersonalOutlook} from './population.mjs';
import {portrayalSources} from './portrayal-sources.mjs';

function people(){
 const npc=()=>({controller:'world',living:{name:'Ada'},agency:{shareable:[]},knowledge:[]});
 const s={actors:{a:npc(),b:npc()},world:{entities:{},facts:{}}};
 for(const id of ['a','b'])s.world.entities['person-'+id]={kind:'person',links:[{kind:'actor',id}]};
 return s;
}
function add(s,id,text,extra={}){
 s.world.facts[id]={entityId:'person-b',kind:'fact',discovery:'narrative',text,...extra};
 s.actors.b.knowledge.push(id);
}
test('an established outlook and conversation retain exact personal evidence, independently of the namesake',()=>{
 const s=people();
 add(s,'fact-b-private-outlook','Ada enjoys an audience. Being upstaged stings.');
 add(s,'fact-b-conversation','She changes the subject when embarrassed. Her secret technique is called Willow.');
 add(s,'fact-life-b','She grew up in the hills.');
 const before=JSON.stringify(s),expected=[
  {id:'fact-b-private-outlook',text:'Ada enjoys an audience. Being upstaged stings.'},
  {id:'fact-b-conversation',text:'She changes the subject when embarrassed.'}];
 assert.deepEqual(portrayalSources(s,'b'),expected);
 assert.deepEqual(portrayalSources(s,'a'),[]);
 portrayalSources(s,'b')[0].text='Altered';
 assert.equal(JSON.stringify(s),before);
 assert.deepEqual(portrayalSources(JSON.parse(before),'b'),expected);
});
test('only a directly linked, held personal narrative can be a cue',()=>{
 const s=people();
 for(const patch of [{kind:'belief'},{kind:'rumour'},{discovery:'resolved'},{entityId:'person-a'},
  {method:{}},{passage:{}},{finding:{}},{sceneAt:0},{text:'A secret technique. An opening.'},{text:'word '.repeat(800)}]){
  add(s,'fact-life-b','The innkeeper hates an interruption.',patch);
  assert.deepEqual(portrayalSources(s,'b'),[]);
 }
 add(s,'fact-life-b','The innkeeper hates an interruption.');
 s.actors.b.knowledge=[];
 s.actors.a.knowledge=['fact-life-b'];
 assert.deepEqual(portrayalSources(s,'b'),[]);
 s.actors.b.knowledge.push('fact-life-b');
 s.world.entities['person-b'].links.push({kind:'actor',id:'a'});
 assert.deepEqual(portrayalSources(s,'b'),[]);
 s.world.entities['person-b'].links.pop();
 s.actors.b.controller='player';
 assert.deepEqual(portrayalSources(s,'b'),[]);
});
test('new residents retain their generated habits without scanning unrelated records',()=>{
 const s=people();
 const {text}=addPersonalOutlook({actors:s.actors,facts:s.world.facts},'b',32);
 s.world.facts=new Proxy(s.world.facts,{ownKeys(){throw Error('full fact scan');}});
 const [row]=portrayalSources(s,'b');
 assert.equal(row.id,'fact-b-outlook');
 assert.ok(text.endsWith(row.text));
 assert.ok(row.text.length<=160);
 add(s,'fact-b-outlook','Ada wants '+('fine '.repeat(38))+'cloth. Speaks softly even in a quarrel.');
 assert.equal(portrayalSources(s,'b')[0].text,'Speaks softly even in a quarrel.');
});
