import test from 'node:test';
import assert from 'node:assert/strict';
import {currentFixture,decodeCurrent,resolve,worldView,validate} from './engine.mjs';
import {ordinaryHuman} from './living-actor.mjs';
import {emptyWorld} from './world-registry.mjs';
import {rankingBatches,rankingBatch,rankingContext} from './ranking-lists.mjs';

const ward='era-polity-capital',grove='elaris-capital',young='public-316-lanterns-316',leader='register-veyra';
const ask=(s,intent,body)=>({campaignId:s.campaignId,rulesVersion:s.rulesVersion,requestId:'ranks-'+s.revision+'-'+intent,
 expectedRevision:s.revision,intent,...body});
const register=(s,inputs)=>ask(s,'gm-register',{inputs});
const read=(s,id,actorId='a')=>ask(s,'attempt',{actorId,targetId:'read-public-'+id});
function run(s,q,principal='gm'){
 const {result,state}=resolve(s,q,principal);
 assert.equal(result.status,'committed',JSON.stringify(result));
 if(q.intent==='gm-register')assert.equal(state.time,s.time);
 return state;
}
function fixture(year=316){
 const s=currentFixture();
 s.world=emptyWorld('gm');
 Object.assign(s.actors.a,{location:ward,living:ordinaryHuman('Visitor')});
 s.actors.b={...s.actors.a,controller:'second',living:ordinaryHuman('Reader'),knowledge:[]};
 s.actors.c={...s.actors.a,controller:'third',location:grove,living:ordinaryHuman('Archivist'),knowledge:[]};
 const place=(name,kind='city')=>({kind,name,summary:name,links:[]});
 const entities={[ward]:place('Windholm Ward'),[grove]:place('Silvergrove'),
  'reach-elaris-clan':place('Red Bough','clan'),'reach-asteria-claimant':place('Nine Suns','reported-beast')};
 return run(s,register(s,{entities,calendars:{common:{name:'Common',era:'Golden Age of Cultivation',year,day:0,second:0,
  weekday:0,weekdays:['Firstday'],months:[{name:'Frostwane',season:'winter',days:30}]}}}));
}
const seed=s=>run(s,register(s,rankingBatches(s)[0]));
const context=(s,query,actor='a')=>rankingContext(s,actor,{query,limit:12}).editions;
const current=(s,actor)=>context(s,'Veyra Tal',actor).find(x=>x.entity===young);

test('real editions compare like results and keep competing judgements, sources and identities distinct',()=>{
 assert.deepEqual(rankingBatches(fixture(315)),[]);
 const s=fixture(),start=JSON.stringify(s),n=seed(s);
 assert.equal(JSON.stringify(s),start);
 assert.deepEqual(n.actors,s.actors);
 assert.deepEqual(rankingBatches(n),[]);
 const all=context(n,'Dimensional genius'),v=all[0];
 assert.equal(all.length,7);
 assert.equal(v.entity,young);
 assert.deepEqual(v.entries.map(e=>[e.subject,e.rank,e.change??'new']),[[leader,1,'new'],['register-ilva',2,0],['register-torren',3,-2]]);
 assert.equal(v.entries[0].newEntry,true);
 assert.equal(v.entries[0].actorId,undefined);
 assert.equal(n.world.entities[leader].links.some(l=>l.id==='reach-elaris-clan'),true);
 assert.equal(n.world.entities[young].links.some(l=>l.id===leader),true);
 assert.equal(v.previous.year,315);
 const rival=all.find(x=>x.series==='pilots-choice');
 assert.equal(rival.entries.find(e=>e.subject===leader).rank,3);
 assert.notEqual(rival.basis,v.basis);
 assert.equal(rival.entries[0].change,undefined);
 assert.equal(context(n,'Skyball')[0].entries[0].score,6);
 assert.deepEqual(context(n,'Martial')[0].entries.map(e=>e.rank),[1,1]);
 assert.equal(context(n,'Beasts')[0].entries[0].subject,'reach-asteria-claimant');
 assert.equal(context(n,'Spirit Covenant')[0].entries[1].subject,'register-reed');
 assert.deepEqual(current(decodeCurrent(JSON.stringify(n),s.campaignId)),v);
});

test('finding and reading a table grants one issue, never its sources, earlier edition, family or talent',()=>{
 const s=seed(fixture()),v=current(s),q=read(s,'lanterns-316');
 assert.equal(v.targetId,q.targetId);
 assert.equal(v.known,false);
 assert.equal(v.entries[0].evidence.location,grove);
 assert.equal(v.entries[0].evidence.targetId,undefined);
 assert.equal(current(s,'c').entries[0].evidence.targetId,'read-public-lanterns-316-return');
 assert.deepEqual(worldView(s,'player','a').facts,[]);
 const n=run(s,q,'player'),row=current(n);
 assert.equal(n.time-s.time,120);
 assert.equal(row.known,true);
 assert.equal(row.targetId,undefined);
 assert.equal(row.previous.known,false);
 assert.equal(row.entries[0].evidence.known,false);
 assert.equal(current(n,'b').known,false);
 const printed=worldView(n,'player','a').facts;
 assert.deepEqual(printed.map(f=>f.id),[v.fact]);
 assert.match(printed[0].text,/1. Veyra Tal \(12\)/);
 assert.doesNotMatch(JSON.stringify(printed),/Red Bough|talent|genius|three failed|actorId|previousRank/);
 assert.notEqual(resolve(n,read(n,'lanterns-316'),'player').result.status,'committed');
 assert.notEqual(resolve(n,read(n,'lanterns-316-return'),'player').result.status,'committed');
 const m=run(n,read(n,'lanterns-316','b'),'second');
 assert.equal(current(m,'b').known,true);
 const witness=run(m,read(m,'lanterns-316-return','c'),'third');
 assert.equal(current(witness,'c').known,false);
 assert.equal(current(witness,'c').entries[0].evidence.known,true);
});

test('new editions require factual signed results, maintain ties and do not rewrite a reader’s copy',()=>{
 const original=seed(fixture()),s=run(original,read(original,'lanterns-316'),'player'),v=current(s);
 const names=[leader,'register-torren','register-ilva'],source='public-316-finals';
 const issue={id:'finals',year:316,name:'Winter final',source:'Clerks of the ferry',location:ward,links:names,
  text:v.basis+' Veyra Tal (8). Torren Vask (9). Ilva Fen (9). All three crossings were witnessed.'};
 const n=run(s,register(s,{publicIssue:issue})),rankingIssue={id:'winter',series:v.series,title:v.title,basis:v.basis,
  source:v.source,location:ward,previous:v.entity,entries:names.map((subject,i)=>({subject,score:i?9:8,source}))};
 for(const bad of [{previous:undefined},{previous:v.previous.entity},{previous:young,series:'other'},{year:317},{year:315},
   {basis:'Purity of Vital Energy.'},{entries:rankingIssue.entries.map(e=>({...e,skill:100}))},
   {entries:rankingIssue.entries.map(e=>({...e,score:e.score+1}))},{entries:rankingIssue.entries.map(e=>({...e,subject:leader}))},
   {entries:rankingIssue.entries.map(e=>({...e,source:v.entity}))}]){
  assert.throws(()=>rankingBatch(n,{...rankingIssue,...bad}));
 }
 const q=register(n,{rankingIssue}),m=run(n,q);
 assert.deepEqual(resolve(m,q,'gm').result,resolve(n,q,'gm').result);
 const next=context(m,'Winter final').find(e=>e.entity==='public-316-winter');
 assert.deepEqual(next.entries.map(e=>e.rank),[1,1,3]);
 assert.deepEqual(next.entries.map(e=>e.change),[2,1,-2]);
 assert.equal(next.known,false);
 assert.equal(next.previous.known,true);
 assert.deepEqual(current(m),v);
 assert.throws(()=>rankingBatch(m,{...rankingIssue,id:'fork'}));
 const fork=rankingBatch(n,{...rankingIssue,id:'fork'});
 assert.notEqual(resolve(m,register(m,fork),'gm').result.status,'committed');
 const fake=run(s,register(s,{publicIssue:{...issue,kind:'rumour'}}));
 assert.throws(()=>rankingBatch(fake,rankingIssue));
 const noLink=run(s,register(s,{publicIssue:{...issue,links:names.slice(1)}}));
 assert.throws(()=>rankingBatch(noLink,rankingIssue));
 assert.notEqual(resolve(n,q,'player').result.status,'committed');
});

test('decoded and raw registrations preserve publication integrity',()=>{
 const s=seed(fixture()),edit=n=>n.world.facts['fact-'+young];
 for(const alter of [
  n=>edit(n).ranking.entries[0].score++,
  n=>edit(n).ranking.entries[0].talent='S',
  n=>edit(n).ranking.filedAt++,
  n=>edit(n).ranking.era='Different age',
  n=>edit(n).text+=' A private reward.',
  n=>edit(n).kind='rumour',
  n=>edit(n).ranking.previous=young,
  n=>n.world.entities[young].links=n.world.entities[young].links.filter(l=>l.id!==leader),
  n=>delete n.targets['read-public-lanterns-316-return']
 ]){
  const n=structuredClone(s);
  alter(n);
  assert.throws(()=>validate(n));
 }
});

test('a later private identification follows the same printed subject across rival lists',()=>{
 const s=fixture();
 s.actors.d={...s.actors.c,controller:'world',living:ordinaryHuman('Veyra Tal')};
 const n=seed(s),row=current(n);
 const developSubject={subject:leader,actorId:'d',account:'The ferry clerk identified the surveyor from the signed return.',
  sources:[row.fact,row.entries[0].evidence.fact]};
 const m=run(n,register(n,{developSubject}));
 assert.equal(context(m,'newly realised geniuses')[0].entity,young);
 assert.equal(context(m,'sports').slice(0,2).some(e=>e.series==='six-courts'),true);
 assert.equal(context(m,'powerful beast')[0].series,'ridge-watch');
 assert.deepEqual(context(m,'Veyra Tal').flatMap(x=>x.entries.filter(e=>e.subject===leader).map(e=>e.actorId)),['d','d']);
 assert.deepEqual(m.world.facts[row.fact],n.world.facts[row.fact]);
 assert.deepEqual(worldView(m,'player','a').facts,[]);
 assert.notEqual(resolve(m,register(m,{developSubject}),'gm').result.status,'committed');
 const absent=run(n,register(n,{developSubject:{subject:leader,dismissed:true,sources:[row.fact],account:'The entry was a relay under a borrowed name.'}}));
 assert.equal(current(absent).entries[0].dismissed,true);
 assert.equal(current(absent).entries[0].actorId,undefined);
});

test('legacy register captions use their own imprint and do not require individual simulation',()=>{
 const s=fixture(),f='fact-foundation-academy-register';
 assert.deepEqual(rankingContext(s,'a'),{registers:[],boards:{},editions:[]});
 const n=run(s,register(s,{entities:{'continental-registers':{kind:'archive',name:'Records',summary:'Accreditation.',links:[]}},
  facts:{[f]:{entityId:'continental-registers',kind:'fact',discovery:'narrative',
   text:'Continental Academy Register. Published Golden Age of Cultivation 316 accreditation audit. 1. Luminspire Astral Academy'}}}));
 const [legacy]=rankingContext(n,'a').registers;
 assert.equal(legacy.known,false);
 assert.match(legacy.basis,/316/);
 assert.equal(legacy.entries.length,1);
 assert.equal(legacy.entries[0].rank,1);
 assert.equal(legacy.entries[0].actorId,undefined);
 assert.deepEqual(rankingContext(seed(n),'a').registers,[legacy]);
});
