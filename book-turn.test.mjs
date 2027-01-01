import {test} from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync,writeFileSync,readFileSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {currentFixture,validate,inspectOriginalManuscript} from './engine.mjs';
import {emptyWorld} from './world-registry.mjs';
import {ordinaryHuman} from './living-actor.mjs';
import {createGmSession,stageTurn,runGmBatch,reconcileGmBatch,executeGmBatch,focusTurn} from './gm-turn.mjs';
import {deskView} from './book-turn.mjs';

function fresh(){
 const s=currentFixture('alpha');
 s.world=emptyWorld('gm');
 s.world.entities.yard={kind:'site',name:'Pier',summary:'The old pier.',links:[],revision:0};
 s.world.facts['fact-grant']={entityId:'yard',kind:'fact',discovery:'narrative',text:'Pilot approved quoting the knot. Keep the wage private.',revision:0};
 s.actors.a.knowledge.push('fact-grant');
 s.actors.a.living=ordinaryHuman('Courier');
 s.actors.b={controller:'world',location:'yard',mana:100,attribute:18,proficiency:2,
  knowledge:[],living:ordinaryHuman('Pilot'),agency:{personality:{ambition:50,diligence:50,
   caution:50,compassion:50,sociability:50},relationships:{},goals:[],memory:[],consents:[],shareable:[],carePolicy:'open'}};
 s.goods={items:{folio:{name:'Folio and ink',kind:'material',functionalProperties:{'writing-capacity':8}}},
  recipes:{},stocks:{a:{folio:2}},equipment:{}};
 validate(s);return s;
}
const batch=(s,...commands)=>({campaignId:s.campaignId,rulesVersion:s.rulesVersion,actorId:'a',expectedRevision:s.revision,commands});
const write=()=>({requestId:'write',principal:'player',book:{op:'write',id:'river',name:'Two banks',location:'yard',
 credits:[{name:'The pilot',permission:'fact-grant'}],sections:[
  {title:'Tides',leaves:10,summary:'An outgoing tide uncovered the stone.'},
  {title:'Knots',leaves:6,summary:'The pilot loosened the knot.',kind:'observation',buildsOn:[1]}]}});
const read=()=>({requestId:'read',principal:'gm',actorId:'b',book:{op:'read',id:'river',location:'yard',sharedBy:'a',parts:[2]}});
const look=(s,q={})=>deskView(s,'a',{id:'river',...q});
test('summary and physical copy preserve leaf costs, authorship and the reader’s actual scope',()=>{
 const s=fresh(),b=batch(s,write(),read()),old=structuredClone(s);
 const {state:n,result:r}=runGmBatch(s,b);
 assert.equal(r.stop,'complete',JSON.stringify([r.preflight,r.steps?.at(-1)]));validate(n);assert.deepEqual(s,old);
 assert.deepEqual(r.books.map(x=>x.leaves),[16,6]);
 assert.equal(n.time,16*300+6*60);
 assert.ok(n.history.write&&n.history.read);
 assert.equal(n.history.write.result.roll,null);
 assert.equal(n.actors.b.knowledge.includes('fact-grant'),false);
 assert.equal(n.actors.b.knowledge.includes('fact-river-part-1'),false);
 assert.deepEqual(look(n,{actorId:'b',part:1}),{known:false});
 assert.equal(look(n,{actorId:'b',part:2}).sections[0].summary,'The pilot loosened the knot.');
 assert.ok(!JSON.stringify(look(n,{actorId:'b'})).includes('knot.'));
 assert.deepEqual(look(n,{actorId:'b',design:true}).design,undefined);
 const {design}=look(n,{design:true}),quote=inspectOriginalManuscript(n,'a','player',design);
 assert.deepEqual([quote.outline.leaves,quote.outline.seconds,quote.outline.readingSeconds],[16,4800,960]);
 assert.equal(quote.assessment.originalContributions,0);
 assert.equal(inspectOriginalManuscript(n,'a','player',{...design,sections:[{kind:'record',title:'Excerpt',facts:[
  {source:'fact-river-part-1',excerpt:'outgoing tide'}]}]}).ready,false);
 const plan=inspectOriginalManuscript(n,'a','player',{...design,stationery:'folio'});
 assert.ok(plan.ready,plan.reason);assert.equal(plan.seconds,4800);
 assert.equal(plan.supplies.folio,2);
 const {intent,targetId,inputs}=plan;
 const printed=runGmBatch(n,batch(n,{principal:'player',requestId:'print',intent,targetId,inputs}));
 assert.equal(printed.result.stop,'complete');validate(printed.state);
 assert.equal(printed.state.goods.stocks.a.folio??0,0);
 assert.equal(printed.state.time-n.time,4800);
 assert.deepEqual(reconcileGmBatch(printed.state,b,'gm').books,r.books);
 assert.equal(runGmBatch(n,b).state,n);
});
test('a public work can be read in parts without writing it, and looking it up is free',()=>{
 const s=fresh(),shelf=write();shelf.book.op='shelf';delete shelf.book.credits;shelf.principal='gm';
 const c=read();delete c.book.sharedBy;delete c.actorId;c.principal='player';
 const b=batch(s,shelf,c);
 const {state:n,result:r}=runGmBatch(s,b);assert.equal(r.stop,'complete');assert.equal(n.time,360);
 const old=JSON.stringify(n);
 const v=focusTurn(n,{actorId:'a',book:{id:'river',part:2},lookup:{queries:['pilot']}});
 assert.equal(v.book.sections[0].leaves,6);assert.equal(JSON.stringify(n),old);
 assert.equal(look(n).sections.length,1);
 const q={requestId:'pin',principal:'gm',book:{op:'quote',id:'river',key:'first',part:2,words:'Watch the loop.'}};
 const more=runGmBatch(n,batch(n,q));
 assert.equal(more.state.time,n.time);assert.equal(look(more.state,{part:2}).sections[0].quotations[0].words,q.book.words);
 assert.deepEqual(look(more.state,{actorId:'b',part:2}),{known:false});
 const duplicate=runGmBatch(more.state,batch(more.state,{...q,requestId:'other',book:{...q.book,words:'Changed'}}));
 assert.equal(duplicate.state,more.state);
 assert.equal(runGmBatch(n,batch(n,{...q,book:{...q.book,part:1}})).state,n);
 assert.equal(runGmBatch(n,batch(n,{...c,requestId:'again'})).state,n);
 const other=runGmBatch(n,batch(n,{...c,requestId:'other',book:{...c.book,parts:[1]}}));
 assert.equal(look(other.state).sections.length,2);assert.equal(other.state.time,960);
 assert.deepEqual(reconcileGmBatch(other.state,b,'gm').steps,r.steps);
});
test('desk checks reject invented access, hidden sources, unpaid length and forged evidence',()=>{
 const s=fresh(),w=write(),c=read();
 assert.equal(runGmBatch(s,batch(s,{...w,book:{...w.book,sources:['fact-missing']}})).state,s);
 for(const change of [{seconds:10},{sections:[{title:'Bad',leaves:0,summary:'secret'}]},{sections:[{title:'Bad',summary:'secret',leaves:1,method:{}}]}])
  assert.throws(()=>runGmBatch(s,batch(s,{...w,book:{...w.book,...change}})),/book/);
 const {state:n}=runGmBatch(s,batch(s,w));validate(n);
 delete c.book.sharedBy;
 const denied=runGmBatch(n,batch(n,c));
 assert.equal(denied.state,n);assert.equal(denied.result.stop,'rejected');assert.ok(!n.history.read);
 const bad=structuredClone(n);bad.world.facts['fact-river-part-1'].passage.leaves=0;
 assert.throws(()=>validate(bad),/passage/);
 assert.throws(()=>reconcileGmBatch(n,batch(s,{...w,book:{...w.book,name:'Tampered'}}),'gm'));
});
test('one staging transaction handles ordinary writing, an incidental miss and an independent reader',async t=>{
 const folder=mkdtempSync(join(tmpdir(),'elyndra-books-'));
 t.after(()=>rmSync(folder,{recursive:true,force:true}));
 const file=join(folder,'alpha.json'),s=fresh(),w=write(),c=read();
 w.book.background={description:'Pick out a second pen while writing.',check:{skill:'observation',effort:'none'},dc:18};
 c.after=[];
 const b=batch(s,w,c),src=JSON.stringify(s);
 writeFileSync(file,src);
 const out=stageTurn(file,'alpha',join(folder,'next'),b);
 assert.equal(out.report.stop,'complete');
 assert.equal(out.report.sectionCount,2);
 assert.equal(out.report.books.length,2);assert.doesNotMatch(JSON.stringify(out.report),/uncovered the stone/);
 const state=JSON.parse(readFileSync(join(folder,'next','alpha.json')));
 assert.equal(state.history.write.result.success,false);
 assert.equal(state.time,5160);
 assert.equal(readFileSync(file,'utf8'),src);
 let text=src,writes=0;
 const result=await executeGmBatch({read:async()=>({text,revision:String(writes)}),replace:async(_,before,after)=>{
  assert.equal(text,before);text=after;writes++;throw Error('lost acknowledgement');
 }},b);
 assert.equal(writes,1);assert.deepEqual(JSON.parse(text),state);assert.deepEqual(reconcileGmBatch(state,b,'gm').books,result.books);
});
test('the private focus can cost a long outline and the ordinary gate keeps refusals out of the registry',()=>{
 const s=fresh(),w=write();
 w.book.sections[0].leaves=194;
 const before=JSON.stringify(s);
 const plan=focusTurn(s,{actorId:'a',guide:{commands:[w]}});
 assert.equal(plan.guide.preflight.checks[0].seconds,60000);
 assert.equal(JSON.stringify(s),before);
 const c=read();c.book.parts=[1];c.book.seconds=1;
 assert.throws(()=>runGmBatch(s,batch(s,w,c)),/supported interval/);
 const blocked={requestId:'ask',principal:'player',targetId:'miss',
  task:{registrationId:'reg-miss',description:'Listen for the bell.',seconds:60,location:'yard',check:{skill:'observation'},dc:18}};
 const out=runGmBatch(s,batch(s,blocked,w));
 assert.equal(out.result.stop,'interruption');assert.equal(out.state.time,60);
 assert.ok(!out.state.world.entities.river);assert.deepEqual(out.result.books,[]);
});
test('a warm session uses only exact published bytes and never exposes pending work by reference',t=>{
 const folder=mkdtempSync(join(tmpdir(),'elyndra-books-'));
 t.after(()=>rmSync(folder,{recursive:true,force:true}));
 const file=join(folder,'alpha.json'),s=fresh(),directory=join(folder,'turn');
 writeFileSync(file,JSON.stringify(s));
 const session=createGmSession(file,'alpha'),request=batch(s,write());
 const staged=session({mode:'turn',request,directory});
 staged.report.books[0].leaves=999;
 const actual=readFileSync(join(directory,'alpha.json')),other=JSON.parse(actual);
 const focus={mode:'focus',request:{actorId:'a',book:{id:'river',part:1}}};
 other.actors.a.mana--;
 writeFileSync(file,JSON.stringify(other));
 assert.throws(()=>session(focus),/publication pending/);
 writeFileSync(file,actual);
 const first=session(focus);assert.equal(first.report.book.sections[0].leaves,10);
 first.report.book.sections[0].summary='edited';
 assert.equal(session(focus).report.book.sections[0].summary,'An outgoing tide uncovered the stone.');
 writeFileSync(file,JSON.stringify(s));
 assert.equal(session(focus).report.book.known,false);
});
