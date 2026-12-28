import {contextualWindows} from './system-windows.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import {currentFixture,resolveCurrent,validate,decodeCurrent,view} from './engine.mjs';
import {lockedGameplayOperation} from './gameplay.mjs';
import {ordinaryHuman} from './living-actor.mjs';
import {professionalHistory,historyView,collectRelationships} from './campaign-history.mjs';

function yard(){
 const s=currentFixture('career-records');
 const smith=()=>({skills:['forging'],mastery:{forging:70},qualifications:[],reputation:2});
 const fact=(text,discovery='narrative')=>({entityId:'guild',kind:'fact',text,discovery,revision:0});
 s.world={gm:'gm',entities:{guild:{kind:'guild',name:'Smiths',summary:'A busy forge.',links:[],revision:0}},
  facts:{'fact-yard':fact('The forge teaches smiths.'),'fact-private':fact('The metal is folded twice.','resolved')}};
 s.economy={balances:{a:20,b:5,c:20,guild:40},professions:{smith:{skills:['forging'],qualifications:['license']},
  surveying:{skills:['survey'],qualifications:[]}}};
 for(const id of ['a','b','c'])s.actors[id]={controller:id==='b'?'world':'player',location:'yard',mana:100,attribute:60,
  proficiency:2,knowledge:['fact-yard'],living:ordinaryHuman('Worker'),career:{smith:smith()}};
 s.actors.b.agency={personality:{ambition:60,diligence:80,caution:20,compassion:70,sociability:60},
  relationships:{a:{trust:55,respect:0,affection:0,fear:0,resentment:0,loyalty:0,dependence:0,compatibility:0}},
  goals:[{id:'earn',intent:'work',targetId:'shift',priority:90,motive:'duty',repeat:false,done:false}],
  memory:[],shareable:[],consents:[],carePolicy:'open'};
 const job=(kind,extra)=>({location:'yard',progress:0,profession:{kind,profession:'smith',cost:1,seconds:30,
  dc:1,uses:4,requiresSkills:[],requiresQualifications:[],fee:0,wage:0,employer:'guild',reputation:0,...extra}});
 s.targets.shift=job('work',{requiresSkills:['forging'],wage:4});
 s.targets.lesson=job('apprentice',{skill:'forging',mentor:{actor:'b',fact:'fact-yard',mastery:{forging:50}},
  development:{skills:['forging'],challenge:80}});
 s.targets.exam=job('qualify',{qualification:'license',requiresSkills:['forging']});
 s.targets.survey=job('apprentice',{profession:'surveying',skill:'survey'});
 s.targets.talk={location:'yard',progress:0,social:{npc:'b',kind:'greet',seconds:2}};
 const material={grade:6,rarity:'rare',purity:100,condition:100,origin:'Quarry',form:'ingot',properties:{hardness:100},traits:[]};
 s.goods={items:{metal:{name:'Iron',kind:'material',material},hammer:{name:'Hammer',kind:'tool'},
  blade:{name:'Blade',kind:'weapon'},scrap:{name:'Scrap',kind:'material'}},
  stocks:{a:{metal:12,hammer:1},b:{},c:{}},
  recipes:{blade:{inputs:{metal:2},tools:{hammer:1},outputs:{blade:1},failure:{scrap:1},
   creation:{profession:'smith',skills:['forging'],properties:{hardness:['metal']},challenge:80}}}};
 s.targets.research={location:'yard',progress:0,context:{description:'Examine a sample.',dc:12,cost:1,seconds:75,uses:1,
  requiresKnowledge:['fact-yard'],successFacts:['fact-private'],research:{samples:{metal:1},tools:{hammer:1},
   practice:{profession:'smith',skills:['forging'],challenge:75}}}};
 const task=(kind,extra)=>({location:'yard',progress:0,goods:{kind,cost:0,seconds:45,dc:0,uses:1,...extra}});
 s.targets.order=task('commission',{commission:{work:'make',price:8,maker:'a'}});
 s.targets.make=task('craft',{recipe:'blade',order:'order',dc:1,uses:3});
 s.targets.personal=task('craft',{recipe:'blade',dc:1,uses:3});
 validate(s);return s;
}
function act(s,intent,targetId,actorId='a',inputs,success=true){
 const q={campaignId:s.campaignId,requestId:'event-'+s.revision,rulesVersion:s.rulesVersion,
  expectedRevision:s.revision,actorId,intent,targetId,...(inputs?{inputs}:{})};
 const principal=s.actors[actorId].controller;
 const {state:n,result:r}=resolveCurrent(s,q,principal);
 assert.equal(r.status,'committed',r.reason);
 assert.equal(r.success,success,JSON.stringify(r.npcAction));
 validate(n);
 assert.deepEqual(resolveCurrent(n,q,principal).result,r);
 return n;
}

test('the journal counts actual lessons, exams and paid shifts for the practitioner, including an NPC',()=>{
 let s=yard();
 assert.deepEqual(professionalHistory(s,'a'),{});
 s=act(s,'npc-turn','b','b');
 assert.equal(professionalHistory(s,'b').smith.lastAt,s.time);
 s=act(s,'interact','talk','a',{purpose:'request-mentorship',utterance:'Please teach me.',target:'lesson'});
 s=act(s,'apprentice','lesson');
 s=act(s,'qualify','exam');
 s=act(s,'work','shift');
 s=act(s,'apprentice','survey');
 const n=decodeCurrent(JSON.stringify(s),s.campaignId),before=JSON.stringify(n);
 const history=professionalHistory(n,'a');
 assert.deepEqual(history.smith,{attempts:3,successes:3,paidShifts:1,lessons:1,supervisedLessons:1,exams:1,
  crafts:0,deliveries:0,research:0,seconds:90,firstRevision:3,lastRevision:5,lastActivity:'work'});
 assert.equal(history.surveying.lessons,1);assert.equal(history.surveying.supervisedLessons,0);
 assert.equal(history.surveying.seconds,30);
 const tutor=professionalHistory(n,'b').smith;
 assert.equal(tutor.attempts,1);assert.equal(tutor.paidShifts,1);assert.equal(tutor.seconds,30);
 assert.equal(tutor.lastAt,30);
 assert.deepEqual(professionalHistory(n,'c'),{});
 history.smith.paidShifts=99;
 assert.equal(professionalHistory(n,'a').smith.paidShifts,1);
 assert.equal(JSON.stringify(n),before);
});

test('personal manufacture, private research and delivery count each effort once and omit client identities',()=>{
 let s=act(yard(),'attempt','research');
 s=act(s,'craft','personal');
 s=act(s,'commission','order','c');
 s=act(s,'craft','make');
 const summary=professionalHistory(s,'a');
 assert.deepEqual(summary.smith,{attempts:3,successes:3,paidShifts:0,lessons:0,supervisedLessons:0,exams:0,
  crafts:2,deliveries:1,research:1,seconds:165,firstRevision:1,lastRevision:4,lastActivity:'commission'});
 assert.deepEqual(professionalHistory(s,'c'),{});
 assert.doesNotMatch(JSON.stringify(summary),/customer|license|guild|blade|cp|fact-private|order|maker|price|coinDelta/);
});

test('failed shifts and named craft attempts consume real time without earnings or delivery credit',()=>{
 let s=yard();s.actors.a.attribute=10;s.actors.a.proficiency=0;
 s.targets.shift.profession.dc=20;s.rng=0;
 s=act(s,'work','shift','a',undefined,false);
 s=act(s,'commission','order','c');
 s.targets.make.goods.dc=15;s.rng=1;
 s=act(s,'craft','make','a',undefined,false);
 const summary=professionalHistory(s,'a').smith;
 assert.equal(summary.attempts,2);assert.equal(summary.successes,0);assert.equal(summary.crafts,0);
 assert.equal(summary.paidShifts,0);assert.equal(summary.deliveries,0);assert.equal(summary.seconds,75);
});

test('private indexed reads retain chronological revisions and never rescan unrelated journal rows',()=>{
 let s=act(yard(),'work','shift');
 s=act(s,'work','shift','c');
 s=act(s,'work','shift');
 const first=s.history['event-0'],last=s.history['event-2'];
 last.result.concurrent={startedAt:15,completedAt:45,worldElapsed:0,settledAt:90};
 const before=professionalHistory(s,'a');
 assert.equal(before.smith.lastAt,45);
 const indexed={...s,history:{'2':last,'8':first,'9':first,unrelated:s.history['event-1']}};
 const rows=historyView(indexed,[],[],true);
 for(const [id,h] of Object.entries(indexed.history))collectRelationships(rows,id,h);
 indexed.history=new Proxy(indexed.history,{ownKeys(){throw Error('second history scan');}});
 assert.deepEqual(professionalHistory(indexed,'a'),before);
 assert.equal(professionalHistory(indexed,'c').smith.attempts,1);
 assert.deepEqual(professionalHistory(indexed,'b'),{});
 assert.equal(before.smith.lastRevision,3);assert.equal(before.smith.firstRevision,1);
 assert.equal(before.smith.seconds,60);
});

test('months between shifts and a repeated calendar request never become additional practice',()=>{
 const s=yard(),month=30*86400;
 const q={campaignId:s.campaignId,requestId:'season',rulesVersion:s.rulesVersion,
  actorId:'a',expectedRevision:0,intent:'work',targetId:'shift'};
 const options={repeat:3,sequence:[{intent:'wait',targetId:'wait-period-'+month}],maxSeconds:3*(month+30),worldTurns:1};
 const out=lockedGameplayOperation(s,q,'player',options);
 assert.equal(out.result.status,'committed');
 assert.equal(out.state.time,3*(month+30));
 const record=professionalHistory(out.state,'a').smith;
 assert.equal(record.attempts,3);assert.equal(record.paidShifts,3);assert.equal(record.seconds,90);
 assert.equal(record.lastAt,undefined);
 const replay=lockedGameplayOperation(out.state,q,'player',options);
 assert.equal(replay.state,out.state);assert.deepEqual(professionalHistory(replay.state,'a').smith,record);
});

test('a below-grade piece records manufacture with no accepted customer delivery',()=>{
 const s=yard();s.targets.order.goods.commission.minimumQuality=100;
 s.actors.a.attribute=10;s.actors.a.career.smith.mastery.forging=40;
 const n=act(act(s,'commission','order','c'),'craft','make');
 assert.equal(n.goods.commissions.order.status,'open');
 const x=professionalHistory(n,'a').smith;
 assert.equal(x.attempts,1);assert.equal(x.crafts,1);assert.equal(x.deliveries,0);
 assert.equal(x.lastActivity,'craft');assert.equal(x.paidShifts,0);
});

test('a personal career window records the practitioner’s own time and work without customer details',()=>{
 const n=act(act(yard(),'work','shift'),'craft','personal');
 const v=view(n,'a','player'),record=v.career.find(c=>c.profession==='smith');
 assert.deepEqual(record.history,professionalHistory(n,'a').smith);
 assert.equal(record.history.seconds,75);assert.equal(record.history.paidShifts,1);
 assert.equal(record.history.crafts,1);
 const text=JSON.stringify(contextualWindows(v,{records:['career']}).windows);
 assert.match(text,/Paid shifts/);assert.match(text,/1m 15s/);assert.match(text,/Pieces made/);
 assert.doesNotMatch(text,/fact-private|fact-yard|firstRevision|lastRevision|customer|cpDelta/);
 assert.equal(view(n,'c','player').career[0].history,undefined);
 assert.deepEqual(contextualWindows(v,{records:['career'],hidden:['career']}).windows,[]);
 record.history.seconds=999;assert.equal(view(n,'a','player').career[0].history.seconds,75);
});

function localOrder(){
 // Keep this waiting artisan free of unrelated independent research.
 const s=yard();delete s.targets.research;
 const goal=(intent,targetId)=>({id:targetId,intent,targetId,priority:95,motive:'duty',repeat:false,done:false});
 const artisan=s.actors.b,client=s.actors.c;
 s.targets.order.goods.commission.maker='b';
 artisan.agency.goals=[goal('craft','make')];
 artisan.agency.routine={interval:600,nextAt:0};
 client.controller='world';client.agency=structuredClone(artisan.agency);
 client.agency.goals=[goal('commission','order')];
 s.goods.stocks.b={metal:4,hammer:1};validate(s);return s;
}
function waitForOrders(s,seconds){
 const q={campaignId:s.campaignId,requestId:'order-wait-'+s.revision,rulesVersion:s.rulesVersion,
  expectedRevision:s.revision,actorId:'a',intent:'wait',targetId:'wait-'+seconds};
 const options={worldTurns:1,maxSeconds:seconds};
 const {state:n,result}=lockedGameplayOperation(s,q,'player',options);
 assert.equal(result.status,'committed',result.reason);assert.equal(n.time,s.time+seconds);
 assert.equal(lockedGameplayOperation(n,q,'player',options).state,n);
 validate(n);return n;
}
test('an order placed during a quiet wait lets an idle local maker choose, work and deliver on the same clock',()=>{
 const s=localOrder(),n=waitForOrders(s,1800);
 const order=n.goods.commissions?.order;
 assert.equal(order?.status,'complete');assert.equal(order.maker,'b');assert.equal(order.customer,'c');
 const log=Object.values(n.history).map(x=>x.result).filter(x=>x.inventory?.commission);
 assert.deepEqual(log.map(x=>[x.npcAction.intent,x.concurrent.startedAt,x.concurrent.completedAt]),[['commission',0,45],['craft',45,90]]);
 assert.equal(n.goods.stocks.c[order.item],1);assert.equal(n.goods.stocks.b.metal,2);
 assert.equal(n.economy.balances.b,13);assert.equal(n.economy.balances.c,12);
 assert.equal(professionalHistory(n,'b').smith.deliveries,1);
 assert.deepEqual(professionalHistory(n,'a'),{});assert.deepEqual(professionalHistory(n,'c'),{});
});
test('a partially worked commission grants no item or wage before completion and cancellation invalidates the quote',()=>{
 const early=waitForOrders(localOrder(),60);
 assert.equal(early.goods.commissions.order.status,'open');assert.equal(early.goods.stocks.b.metal,4);
 assert.equal(early.economy.balances.b,5);assert.deepEqual(professionalHistory(early,'b'),{});
 const done=waitForOrders(decodeCurrent(JSON.stringify(early),early.campaignId),30);
 assert.equal(done.goods.commissions.order.status,'complete');assert.equal(professionalHistory(done,'b').smith.seconds,45);
 const stop=structuredClone(early);
 stop.targets.cancel={location:'yard',progress:0,goods:{kind:'cancel-commission',order:'order',cost:0,seconds:5,uses:1,dc:0}};
 stop.actors.c.agency.goals.push({id:'cancel',intent:'cancel-commission',targetId:'cancel',priority:99,motive:'duty',repeat:false,done:false});
 stop.actors.c.agency.routine.nextAt=stop.time;
 const n=waitForOrders(stop,60);
 assert.equal(n.goods.commissions.order.status,'cancelled');assert.equal(n.goods.stocks.b.metal,4);
 assert.equal(n.economy.balances.b,5);assert.deepEqual(professionalHistory(n,'b'),{});
});

test('older paid player work counts only with a sole player, a matching skill and the same net terms',()=>{
 const s=yard();
 delete s.actors.c;delete s.goods.stocks.c;delete s.economy.balances.c;
 s.targets.shift.profession.skill='forging';
 const q={campaignId:s.campaignId,requestId:'opaque',rulesVersion:s.rulesVersion,expectedRevision:0,
  actorId:'a',intent:'work',targetId:'shift'};
 const {state:n}=lockedGameplayOperation(s,q,'player',{maxSeconds:30,worldTurns:0});
 const x=n.history.opaque.result.occupation;delete x.actorId;delete x.targetId;x.cpDelta=11;
 const before=structuredClone(n);validate(n);
 assert.equal(professionalHistory(n,'a').smith.paidShifts,1);
 const c=view(n,'a','player').career[0];
 assert.equal(c.history.paidShifts,1);assert.equal(c.history.seconds,30);
 assert.deepEqual(n,before);assert.deepEqual(professionalHistory(n,'b'),{});
 for(const change of [v=>v.actors.c=structuredClone(v.actors.a),v=>v.targets.shift.profession.wage++,
    v=>v.history.opaque.result.occupation.skill='other',v=>delete v.history.opaque.result.gameplayActivity,
    v=>v.history.opaque.result.npcAction={intent:'work',targetId:'shift'}]){
  const altered=structuredClone(n);change(altered);assert.deepEqual(professionalHistory(altered,'a'),{});
 }
});
