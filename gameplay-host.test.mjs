import {test} from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync,writeFileSync,readFileSync,rmSync,existsSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {currentFixture as fixture,validate,resolve} from './engine.mjs';
import {ordinaryHuman} from './living-actor.mjs';
import {emptyWorld} from './world-registry.mjs';
import {createGameplayHost} from './gameplay-host.mjs';
import {dialogueRequest} from './gameplay.mjs';
const playerToken='local-player-test-credential-00001',gmToken='local-gm-test-credential-00000001';
const scope={campaignId:'alpha',actorId:'a'};
async function open(root){
 const server=createGameplayHost({root,...scope,playerToken,gmToken});
 await new Promise((resolve,reject)=>{server.once('error',reject);server.listen(0,'127.0.0.1',resolve);});
 const url='http://127.0.0.1:'+server.address().port;
 return {url,close:()=>new Promise((resolve,reject)=>server.close(e=>e?reject(e):resolve())),visual:async(q,cursor)=>{const r=await fetch(url+'/command',{method:'POST',headers:{Authorization:'Bearer '+playerToken,'Content-Type':'application/json',Accept:'text/html',...(cursor===undefined?{}:{'X-Elyndra-After-Receipt':String(cursor)})},body:JSON.stringify(q)});return {code:r.status,type:r.headers.get('content-type'),csp:r.headers.get('content-security-policy'),html:await r.text()};},call:async(q,credential=playerToken)=>{
  const r=await fetch(url+(q===undefined?'/scene':'/command'),{method:q===undefined?'GET':'POST',headers:{Authorization:'Bearer '+credential,...(q===undefined?{}:{'Content-Type':'application/json'})},...(q===undefined?{}:{body:JSON.stringify(q)})});
  return {code:r.status,result:await r.json()};
 }};
}
test('G01 actual HTTP scene, natural dialogue, atomic action, persistence and scoped reconciliation',async()=>{
 const root=mkdtempSync(join(tmpdir(),'elyndra-host-')),path=join(root,'alpha.json');
 let host;
 try{
  const s=fixture('alpha');s.world=emptyWorld('gm');s.actors.a.living=ordinaryHuman('Traveller');
  s.actors.b={...structuredClone(s.actors.a),controller:'world',living:ordinaryHuman('Neighbour'),agency:{personality:{ambition:50,diligence:50,caution:50,compassion:50,sociability:65},relationships:{},goals:[],memory:[],consents:[],shareable:[],carePolicy:'open'}};
  s.targets.greet={location:'yard',progress:0,social:{npc:'b',kind:'greet',seconds:60}};
  s.world.entities.secret={kind:'site',name:'Hidden cellar',summary:'Unknown place',links:[],revision:0};
  s.world.facts['fact-hidden']={entityId:'secret',text:'Private secret',kind:'fact',discovery:'narrative',revision:0};
  validate(s);writeFileSync(path,JSON.stringify(s));writeFileSync(join(root,'beta.json'),JSON.stringify(fixture('beta')));
  const original=readFileSync(path,'utf8'),other=readFileSync(join(root,'beta.json'),'utf8');
  host=await open(root);
  assert.equal((await host.call(undefined,'wrong')).code,401);
  const scene=(await host.call()).result;assert.equal(scene.revision,0);assert.equal(scene.time,0);assert.equal(scene.location,'yard');
  assert.deepEqual(scene.conversation,[{targetId:'greet',npcId:'b',name:'Unidentified person'}]);assert.ok(!JSON.stringify(scene).includes('Private secret'));assert.ok(Array.isArray(scene.options));
  const visual=await host.visual({intent:'gameplay-scene',records:['character','resources'],hidden:['resources']});
  assert.equal(visual.code,200);assert.match(visual.type,/text\/html/);assert.match(visual.csp,/default-src 'none'/);assert.match(visual.html,/Traveller/);assert.doesNotMatch(visual.html,/data-kind="resources"|Private secret/);assert.match(visual.html,/<li>Personal resources<\/li>/);
  assert.equal(readFileSync(path,'utf8'),original);
  const privateContext=await host.call({intent:'gm-context',actorId:'a',selection:{entityIds:['secret']}},gmToken);
  assert.equal(privateContext.code,200);assert.ok(privateContext.result.facts.some(f=>f.id==='fact-hidden'&&!f.knownToPlayer));assert.ok(privateContext.result.people.some(p=>p.id==='b'));
  assert.equal((await host.call({intent:'gm-context',actorId:'a'})).code,403);assert.equal(readFileSync(path,'utf8'),original);
  for(const q of [{intent:'view'},{intent:'gm-reveal'},{intent:'gameplay-view',campaignId:'beta'},{intent:'gameplay-view',actorId:'b'},{intent:'gameplay-create',creationOptions:{}}])assert.equal((await host.call(q)).code,403);
  assert.equal((await host.call({intent:'gameplay-turn'},gmToken)).code,403);
  const say={...scope,intent:'gameplay-say',requestId:'hello',expectedRevision:scene.revision,rulesVersion:scene.rulesVersion,targetId:'greet',utterance:'Good morning. How are you?',worldTurns:0};
  const first=(await host.call(say)).result;assert.equal(first.status,'committed',JSON.stringify(first));assert.equal(first.social.dialogue.utterance,say.utterance);assert.ok(first.social.dialogue.reply);assert.equal(first.current.time,60);
  const after=readFileSync(path,'utf8');const shown=await host.visual({intent:'gameplay-reconcile',action:dialogueRequest(say)});
  assert.match(shown.html,/data-receipt-revision="1"/);assert.match(shown.html,/class="speech"/);
  assert.doesNotMatch((await host.visual({intent:'gameplay-reconcile',action:dialogueRequest(say)},first.receiptRevision)).html,/class="speech"|data-receipt-revision/);
  assert.deepEqual((await host.call(say)).result,first);assert.equal(readFileSync(path,'utf8'),after);
  await host.close();host=await open(root);
  assert.deepEqual((await host.call({intent:'gameplay-reconcile',action:dialogueRequest(say)})).result,first);
  const recall={intent:'gm-context',actorId:'a',selection:{recall:{actorIds:['b'],topics:['morning']}}};
  assert.equal((await host.call(recall)).code,403);
  const memory=(await host.call(recall,gmToken)).result.recall;
  assert.equal(memory.recent[0].utterance,say.utterance);
  assert.deepEqual(memory.earlierDialogue,[]);
  recall.selection.recall.since=1;
  const later=(await host.call(recall,gmToken)).result.recall;
  assert.deepEqual(later.recent,[]);
  assert.deepEqual(later.earlierDialogue,memory.recent);
  assert.equal(readFileSync(path,'utf8'),after);
  const current=(await host.call()).result;
  const action={...scope,requestId:'practice-one',expectedRevision:current.revision,rulesVersion:current.rulesVersion,intent:'practice',targetId:'stone'};
  const envelope={intent:'gameplay-turn',action,worldTurns:0};
  const committed=(await host.call(envelope)).result;assert.equal(committed.status,'committed',JSON.stringify(committed));assert.equal(committed.receiptRevision,current.revision+1);
  const saved=readFileSync(path,'utf8'),state=JSON.parse(saved);assert.equal(state.actors.a.mana,s.actors.a.mana-10);validate(state);
  assert.deepEqual((await host.call(envelope)).result,committed);
  const stale=(await host.call({...envelope,action:{...action,requestId:'stale'}})).result;assert.equal(stale.reason,'revision');
  assert.equal((await host.call({...envelope,action:{...action,campaignId:'beta'}})).code,403);
  assert.equal((await host.call({intent:'gameplay-reconcile',action:{...action,requestId:'absent'}})).code,400);
  assert.equal(readFileSync(path,'utf8'),saved);assert.equal(readFileSync(join(root,'beta.json'),'utf8'),other);
  // GM authoring uses a separate configured credential. Revelation remains
  // an ordinary engine transaction, not a fabricated scene detail.
  const revealed=(await host.call({intent:'gm-reveal',requestId:'reveal',expectedRevision:state.revision,rulesVersion:state.rulesVersion,inputs:{actorId:'a',facts:['fact-hidden']}},gmToken)).result;
  assert.equal(revealed.status,'committed',JSON.stringify(revealed));assert.ok(JSON.stringify((await host.call()).result).includes('Private secret'));
 }finally{if(host)await host.close();rmSync(root,{recursive:true,force:true});}
});


test('G03 authenticated host continues into a genuinely ascended identity without granting unrelated actor access',async()=>{
 const root=mkdtempSync(join(tmpdir(),'elyndra-divine-host-')),path=join(root,'alpha.json');let host;
 try{
  const s=fixture('alpha');s.world=emptyWorld('gm');s.actors.a.living=ordinaryHuman('Mortal');s.actors.a.attribute=50;
  s.actors.other={...structuredClone(s.actors.a),living:ordinaryHuman('Unrelated player-controlled person')};
  const proof={law:'guided-practice-v1',discipline:'soul',capability:'stability'};
  const registered=resolve(s,{requestId:'register',campaignId:'alpha',expectedRevision:0,rulesVersion:s.rulesVersion,intent:'gm-register',inputs:{lifecycles:{a:{ageSeconds:100}},targets:{proof:{location:'yard',progress:0,nativeChallenge:{kind:'demonstrate',...proof,minimumCP:0,cost:1,seconds:2,dc:1}},ascend:{location:'yard',progress:0,ascension:{mortal:'a',divineId:'divine-a',mode:'living',name:'Awakened identity',realm:'firmament',maxHp:120,seconds:4,cost:3,proof}}}}},'gm');
  assert.equal(registered.result.status,'committed',JSON.stringify(registered.result));writeFileSync(path,JSON.stringify(registered.state));host=await open(root);
  const scene=(await host.call()).result;
  const action=(current,intent,targetId,actorId='a')=>({campaignId:'alpha',actorId,requestId:'host-'+current.revision+'-'+targetId,expectedRevision:current.revision,rulesVersion:current.rulesVersion,intent,targetId});
  const turn=async a=>(await host.call({intent:'gameplay-turn',action:a,worldTurns:0})).result;
  assert.equal((await host.call({intent:'gameplay-view',actorId:'divine-a'})).code,403);
  assert.equal((await host.call({intent:'gameplay-view',actorId:'other'})).code,403);
  assert.equal((await turn(action(scene,'ascend','ascend'))).reason,'ascension-capability');
  const earned=await turn(action(scene,'demonstrate','proof'));assert.equal(earned.status,'committed',JSON.stringify(earned));
  const req=action(earned.current,'ascend','ascend'),ascended=await turn(req);assert.equal(ascended.status,'committed',JSON.stringify(ascended));assert.deepEqual(ascended.continuation,{actorId:'divine-a',kind:'divine'});
  assert.ok(ascended.action.windows.some(x=>x.kind==='divinity'));
  const selection=(await host.call({intent:'gameplay-perspective',destination:'divine-a'})).result;assert.equal(selection.actorId,'divine-a');
  const divine=await host.call({intent:'gameplay-record',actorId:'divine-a',scene:'divine'});assert.equal(divine.code,200);assert.equal(divine.result.location,'firmament');assert.ok(divine.result.status.windows.some(x=>x.kind==='divinity'&&x.rows.some(y=>y.label==='Divinity points'&&y.value===0)));
  assert.equal((await host.call({intent:'gameplay-patronage',actorId:'divine-a'})).code,200);
  const divineScene=await host.call({intent:'gameplay-scene',actorId:'divine-a',scene:'divine'});assert.equal(divineScene.code,200);assert.deepEqual(divineScene.result.continuity.links,[{actorId:'a',kind:'mortal'}]);assert.ok(Array.isArray(divineScene.result.options));
  assert.match((await host.visual({intent:'gameplay-scene',actorId:'divine-a',scene:'divine'})).html,/Divine legacy/);
  const saved=readFileSync(path,'utf8');assert.deepEqual(await turn(req),ascended);assert.equal(readFileSync(path,'utf8'),saved);
  await host.close();host=await open(root);assert.equal((await host.call({intent:'gameplay-view',actorId:'divine-a'})).code,200);
  assert.equal((await host.call({intent:'gameplay-perspective',actorId:'divine-a',destination:'a'})).result.actorId,'a');
  assert.equal((await host.call({intent:'gameplay-turn',action:action(divine.result,'practice','stone','other'),worldTurns:0})).code,403);
  assert.equal((await host.call({intent:'gameplay-turn',actorId:'a',action:action(divine.result,'practice','stone','divine-a'),worldTurns:0})).code,403);
  assert.equal(readFileSync(path,'utf8'),saved);validate(JSON.parse(saved));
 }finally{if(host)await host.close();rmSync(root,{recursive:true,force:true});}
});

test('authenticated host records contextual medical willingness without granting treatment',async()=>{
 const root=mkdtempSync(join(tmpdir(),'elyndra-care-host-')),path=join(root,'alpha.json');let host;
 try{
  const s=fixture('alpha');s.world=emptyWorld('gm');s.actors.a.living=ordinaryHuman('Healer');
  s.actors.b={...structuredClone(s.actors.a),controller:'world',living:ordinaryHuman('Patient'),agency:{personality:{ambition:50,diligence:50,caution:50,compassion:50,sociability:50},relationships:{},goals:[],memory:[],consents:[],shareable:[],carePolicy:'trusted'}};
  s.actors.b.living.health.hp=50;s.targets.clinic={location:'yard',progress:0,healthCare:{kind:'treat',patient:'b',hp:20,cost:2,seconds:5,uses:3,consentWindow:12,consentSeconds:2}};
  validate(s);writeFileSync(path,JSON.stringify(s));host=await open(root);
  const action={...scope,requestId:'context-care',expectedRevision:s.revision,rulesVersion:s.rulesVersion,intent:'request-care',targetId:'clinic',inputs:{npcDecision:true}};
  const command={...scope,intent:'gameplay-turn',action,worldTurns:0};
  assert.equal((await host.call(command)).result.reason,'gameplay-scope');
  const accepted=(await host.call(command,gmToken)).result;assert.equal(accepted.status,'committed',JSON.stringify(accepted));assert.equal(accepted.social.outcome,'accepted');
  assert.equal(JSON.parse(readFileSync(path,'utf8')).actors.b.living.health.hp,50);assert.deepEqual((await host.call(command,gmToken)).result,accepted);
  const treatment={...scope,requestId:'context-treatment',expectedRevision:accepted.current.revision,rulesVersion:s.rulesVersion,intent:'treat',targetId:'clinic'};
  const treated=(await host.call({...scope,intent:'gameplay-turn',action:treatment,worldTurns:0})).result;assert.equal(treated.status,'committed',JSON.stringify(treated));
  const saved=JSON.parse(readFileSync(path,'utf8'));assert.equal(saved.actors.b.living.health.hp,70);assert.equal(saved.actors.b.agency.consents.length,0);validate(saved);
 }finally{if(host)await host.close();rmSync(root,{recursive:true,force:true});}
});

test('authenticated GM selects local NPC research through the existing action gateway',async()=>{
 const root=mkdtempSync(join(tmpdir(),'elyndra-research-host-')),path=join(root,'alpha.json');let host;
 try{
  const s=fixture('alpha');s.world=emptyWorld('gm');s.actors.a.living=ordinaryHuman('Traveller');
  const researcher={...structuredClone(s.actors.a),controller:'world',attribute:50,knowledge:['fact-method'],living:ordinaryHuman('Researcher'),agency:{personality:{ambition:10,diligence:30,caution:70,compassion:80,sociability:30},relationships:{},goals:[],memory:[],consents:[],shareable:[],carePolicy:'open'}};
  const reg=resolve(s,{campaignId:'alpha',requestId:'research-register',expectedRevision:0,rulesVersion:s.rulesVersion,intent:'gm-register',inputs:{actors:{b:researcher},entities:{lab:{kind:'site',name:'Laboratory',summary:'Known laboratory',links:[]}},facts:{'fact-method':{entityId:'lab',kind:'fact',text:'Known measurement method',discovery:'narrative'},'fact-finding':{entityId:'lab',kind:'fact',text:'Measured response',discovery:'resolved'}},items:{sample:{name:'Sample',kind:'material'}},stocks:{b:{},lab:{sample:1}},targets:{experiment:{location:'yard',progress:0,context:{description:'Measure the sample',dc:1,cost:1,seconds:5,uses:1,requiresKnowledge:['fact-method'],successFacts:['fact-finding'],research:{tools:{},samples:{sample:1}}}}}}},'gm');
  assert.equal(reg.result.status,'committed',JSON.stringify(reg.result));reg.state.goods.stocks.b.sample=1;delete reg.state.goods.stocks.lab.sample;validate(reg.state);writeFileSync(path,JSON.stringify(reg.state));host=await open(root);
  const action={campaignId:'alpha',actorId:'b',requestId:'research-host-action',expectedRevision:reg.state.revision,rulesVersion:s.rulesVersion,intent:'attempt',targetId:'experiment'};
  assert.equal((await host.call(action)).code,403);
  const result=(await host.call(action,gmToken)).result;assert.equal(result.status,'committed',JSON.stringify(result));assert.equal(result.success,true);assert.deepEqual((await host.call(action,gmToken)).result,result);
  const saved=JSON.parse(readFileSync(path,'utf8'));assert.ok(saved.actors.b.knowledge.includes('fact-finding'));assert.equal(saved.goods.stocks.b.sample,undefined);assert.equal(saved.time,5);validate(saved);
 }finally{if(host)await host.close();rmSync(root,{recursive:true,force:true});}
});

test('GM transport registers a contextual person, reveals a known fact and resolves a greeting in one ordinary locked batch',async()=>{
 const root=mkdtempSync(join(tmpdir(),'elyndra-live-gm-')),path=join(root,'alpha.json');let host;
 try{
  const s=fixture('alpha');s.world=emptyWorld('gm');s.actors.a.living=ordinaryHuman('Traveller');
  s.world.entities.yard={kind:'settlement',name:'Crossing',summary:'Ferry settlement',links:[],revision:0};
  s.world.facts['fact-crossing']={entityId:'yard',text:'The ferry households maintain the crossing.',kind:'fact',discovery:'narrative',revision:0};
  s.world.entities.archive={kind:'site',name:'Archive',summary:'A known distant archive',links:[],revision:0};
  s.world.facts['fact-archive']={entityId:'archive',text:'A disclosed distant record.',kind:'fact',discovery:'narrative',revision:0};
  s.world.facts['fact-voucher']={entityId:'archive',text:'The silver voucher bears a crane.',kind:'fact',discovery:'resolved',revision:0};
  s.actors.a.knowledge.push('fact-voucher','fact-crossing','fact-archive');
  validate(s);writeFileSync(path,JSON.stringify(s));host=await open(root);
  const mk=(requestId,intent,inputs,principal='gm',targetId)=>({principal,action:{requestId,intent,campaignId:'alpha',rulesVersion:s.rulesVersion,...(inputs?{inputs}:{}),...(principal==='player'?{actorId:'a',targetId}:{} )},...(principal==='player'?{options:{worldTurns:0}}:{})});
  const author=mk('host-new-person','gm-register',{characters:{location:'yard',context:['fact-crossing'],members:[{id:'ferry-worker',name:'Ila Reed',age:35,story:'A ferry worker with independent responsibilities.',history:[{key:'private',age:23,text:'A private dispute about an old contract.'}]}]}});
  const reveal=mk('host-meet-person','gm-reveal',{actorId:'a',facts:['fact-ferry-worker-biography']});
  const greet=mk('host-greet-person','interact',{purpose:'converse',utterance:'Good morning.'},'player','greet-ferry-worker');
  const invalid=mk('host-invalid-wait','wait',undefined,'player','wait-0'),later=mk('host-later-wait','wait',undefined,'player','wait-60');
  const batch={campaignId:'alpha',actorId:'a',expectedRevision:0,steps:[author,reveal,greet,invalid,later]};
  const envelope={intent:'gm-batch',actorId:'a',batch};
  const before=readFileSync(path,'utf8');
  const brief={intent:'gm-brief',actorId:'a',selection:{topics:['crossing']}};
  assert.equal((await host.call(brief)).code,403);
  const opening=await host.call(brief,gmToken);
  assert.equal(opening.code,200);assert.ok(opening.result.privateGM);
  assert.equal(opening.result.revision,0);assert.equal(opening.result.time,0);
  assert.equal(readFileSync(path,'utf8'),before);
  const sceneCommand={intent:'gm-scene',actorId:'a'};
  assert.equal((await host.call(sceneCommand)).code,403);
  const training={...sceneCommand,selection:{scene:'training'}};
  assert.equal((await host.call(training)).code,403);
  assert.ok((await host.call(training,gmToken)).result.manifestationGuide.reveal);
  assert.equal((await host.call({intent:'gameplay-scene',scene:'training'})).result.manifestationGuide,undefined);
  assert.equal((await host.call({...sceneCommand,campaignId:'beta'},gmToken)).code,403);
  assert.equal((await host.call({...sceneCommand,actorId:'missing'},gmToken)).code,403);
  const compact=await host.call(sceneCommand,gmToken);assert.equal(compact.code,200,JSON.stringify(compact));
  assert.equal(compact.result.revision,batch.expectedRevision);assert.equal(compact.result.status,undefined);
  assert.deepEqual(compact.result.facts.map(f=>f.id),['fact-crossing']);
  const detailed=await host.call({...sceneCommand,selection:{records:['character'],factIds:['fact-archive']}},gmToken);
  assert.equal(detailed.code,200);assert.ok(detailed.result.status.windows.some(w=>w.kind==='character'));assert.ok(detailed.result.facts.some(f=>f.id==='fact-archive'));
  assert.equal(readFileSync(path,'utf8'),before);
  assert.equal((await host.call(envelope)).code,403);
  assert.equal((await host.call({...envelope,batch:{...batch,campaignId:'beta'}},gmToken)).code,403);
  assert.equal(readFileSync(path,'utf8'),before);
  const reply=await host.call(envelope,gmToken);assert.equal(reply.code,200,JSON.stringify(reply));assert.equal(reply.result.status,'committed');assert.equal(reply.result.stop,'rejected');assert.equal(reply.result.steps.length,4);assert.equal(reply.result.time,60);
  const bytes=readFileSync(path,'utf8'),saved=JSON.parse(bytes);validate(saved);assert.equal(saved.revision,3);assert.equal(saved.history['host-later-wait'],undefined);assert.equal(saved.history['host-greet-person'].result.social.dialogue.utterance,'Good morning.');
  assert.ok(saved.actors.a.knowledge.includes('fact-ferry-worker-biography'));assert.ok(!saved.actors.a.knowledge.includes('fact-ferry-worker-history-private'));
  const scene=(await host.call()).result;assert.ok(scene.conversation.some(x=>x.npcId==='ferry-worker'));assert.ok(!JSON.stringify(scene).includes('A private dispute'));
  assert.equal(scene.grounding,undefined);
  assert.equal(reply.result.grounding.people.find(p=>p.id==='ferry-worker').firstDialogue.utterance,'Good morning.');
  assert.ok(!bytes.includes('"grounding"'));
  const retry=await host.call(envelope,gmToken);assert.equal(retry.result.reason,'revision-or-replay');assert.equal(retry.result.grounding,undefined);assert.equal(readFileSync(path,'utf8'),bytes);
  const reconcile={...envelope,intent:'gm-batch-reconcile'};assert.equal((await host.call(reconcile)).code,403);const confirmed=await host.call(reconcile,gmToken);assert.equal(confirmed.code,200,JSON.stringify(confirmed));assert.equal(confirmed.result.committed,3);assert.deepEqual(confirmed.result.steps,reply.result.steps.slice(0,3));assert.deepEqual(confirmed.result.unconfirmedRequests,['host-invalid-wait','host-later-wait']);assert.equal(readFileSync(path,'utf8'),bytes);
  const context=await host.call({intent:'gm-context',actorId:'a'},gmToken);assert.ok(context.result.facts.some(f=>f.id==='fact-ferry-worker-history-private'&&!f.knownToPlayer));
  // Resume the exact committed scene via the same authenticated transport.
  await host.close();host=await open(root);
  const resumed=await host.call({...sceneCommand,selection:{allFacts:true}},gmToken);
  assert.equal(resumed.code,200);assert.equal(resumed.result.revision,saved.revision);assert.equal(resumed.result.time,saved.time);
  assert.deepEqual(resumed.result.grounding,reply.result.grounding);
  assert.ok(!resumed.result.grounding.facts.some(f=>f.id==='fact-voucher'));
  const prompt={...sceneCommand,selection:{exchange:'Was the silver voucher part of a private dispute?'}};
  assert.equal((await host.call(prompt)).code,403);
  const changed=(await host.call(prompt,gmToken)).result;
  assert.ok(changed.grounding.facts.some(f=>f.id==='fact-voucher'&&f.discovery==='resolved'));
  assert.doesNotMatch(JSON.stringify(changed),/history-private|private dispute/i);
  assert.ok(resumed.result.facts.some(f=>f.id==='fact-ferry-worker-biography'));assert.ok(!JSON.stringify(resumed.result).includes('A private dispute'));
  assert.equal((await host.call({...sceneCommand,actorId:'ferry-worker'},gmToken)).code,403);
  assert.deepEqual((await host.call(reconcile,gmToken)).result,confirmed.result);assert.equal(readFileSync(path,'utf8'),bytes);
 }finally{if(host)await host.close();rmSync(root,{recursive:true,force:true});}
});

test('authenticated GM prepares, fills and finalizes an established world before player access',async()=>{
 const root=mkdtempSync(join(tmpdir(),'elyndra-world-first-host-')),path=join(root,'alpha.json'),draftPath=join(root,'alpha.world-draft.json');let host;
 try{
  const other=JSON.stringify(fixture('beta'));writeFileSync(join(root,'beta.json'),other);host=await open(root);
  const gm=q=>host.call(q,gmToken),prepare={intent:'gameplay-world-prepare',worldOptions:{seed:489137,worldRegion:'asteria',physicalEndurance:false}};
  for(const intent of ['gameplay-world-prepare','gameplay-world-fill','gameplay-world-view','gameplay-world-finalize'])assert.equal((await host.call({intent})).code,403);
  assert.equal((await gm({...prepare,campaignId:'beta'})).code,403);
  assert.equal((await gm({...prepare,actorId:'a'})).code,403);
  const prepared=await gm(prepare);assert.equal(prepared.code,200,JSON.stringify(prepared.result));assert.equal(prepared.result.stage,'world-before-character');assert.equal(existsSync(path),false);
  const first=readFileSync(draftPath,'utf8');assert.equal((await host.call()).code,400);assert.equal((await gm(prepare)).code,503);assert.equal(readFileSync(draftPath,'utf8'),first);
  const inspected=await gm({intent:'gameplay-world-view',selection:{location:'asteria-capital'}});assert.equal(inspected.code,200,JSON.stringify(inspected.result));assert.ok(inspected.result.characterOptions.locations.some(x=>x.id==='asteria-capital'));assert.ok(inspected.result.characterOptions.training.length);assert.equal(inspected.result.revision,prepared.result.revision);
  assert.equal(readFileSync(draftPath,'utf8'),first);
  const browser='Basic '+Buffer.from('gm:'+gmToken).toString('base64');
  const page=(route,auth=browser,body)=>fetch(host.url+route,{headers:{Authorization:auth,'Content-Type':'application/json'},...(body?{method:'POST',body:JSON.stringify(body)}:{})});
  assert.equal((await page('/origin','Bearer '+playerToken)).status,403);
  assert.equal((await page('/origin')).status,409);
  assert.equal((await page('/origin/record')).status,404);
  assert.equal((await page('/origin/record','Bearer '+playerToken)).status,403);
  assert.equal((await page('/command',browser,{intent:'gameplay-world-view'})).status,401);
  assert.equal((await page('/origin',browser,{intent:'gm-register'})).status,403);
  const blank={intent:'gameplay-world-finalize',expectedRevision:prepared.result.revision,creationOptions:{creation:{randomize:true}}};
  for(const intent of ['gameplay-world-finalize','gameplay-create'])assert.equal((await gm({...blank,intent})).result.reason,'world-fill-required');
  assert.equal(readFileSync(draftPath,'utf8'),first);assert.equal(existsSync(path),false);
  const registration={campaignId:'alpha',requestId:'world-first-public-history',intent:'gm-register',expectedRevision:inspected.result.revision,rulesVersion:inspected.result.rulesVersion,inputs:{entities:{'new-world-archive':{kind:'institution',name:'An established archive',summary:'A regional record of previous generations.',links:[{kind:'entity',id:'asteria-capital'}]}},facts:{'fact-new-world-archive':{entityId:'new-world-archive',kind:'fact',discovery:'narrative',text:'A private historical record awaiting discovery.'}}}};
  const fill={intent:'gameplay-world-fill',registration},added=await gm(fill);assert.equal(added.code,200,JSON.stringify(added.result));assert.equal(added.result.result.status,'committed',JSON.stringify(added.result));const second=readFileSync(draftPath,'utf8');
  assert.equal((await gm(fill)).result.result.status,'committed');assert.equal(readFileSync(draftPath,'utf8'),second);
  const draftPage=await page('/origin');assert.equal(draftPage.status,200);
  const html=await draftPage.text();
  assert.match(html,/The Thread of Origin/);assert.match(html,/Seal my origin/);
  assert.match(draftPage.headers.get('content-security-policy'),/script-src 'nonce-/);
  for(const secret of [gmToken,playerToken,'A private historical record awaiting discovery.','"seed":','"colleague":'])assert.ok(!html.includes(secret));
  assert.equal(readFileSync(draftPath,'utf8'),second);
  for(const creationOptions of [{},{creation:{}},{playerName:'Unfinished'}]){
   assert.equal((await gm({...blank,expectedRevision:added.result.revision,creationOptions})).result.reason,'creation-submission-required');
   assert.equal(readFileSync(draftPath,'utf8'),second);assert.equal(existsSync(path),false);
  }
  const finalize={intent:'gameplay-world-finalize',expectedRevision:added.result.revision,creationOptions:{playerName:'Mira',region:'lythria',playerAge:22,creation:{origin:'commoner',race:'human',family:'none',discipline:'none'}}};
  assert.equal((await gm({...finalize,expectedRevision:prepared.result.revision})).code,503);assert.equal(readFileSync(draftPath,'utf8'),second);assert.equal(existsSync(path),false);
  await host.close();host=await open(root);
  const bad=await page('/origin',browser,{...finalize,creationOptions:{...finalize.creationOptions,creation:{...finalize.creationOptions.creation,subtype:'highland-dwarf'}}});
  assert.equal(bad.status,422);
  assert.deepEqual(await bad.json(),{status:'rejected',reason:'incompatible-origin',field:'race'});
  assert.equal((await page('/origin',browser,{...finalize,expectedRevision:prepared.result.revision})).status,409);
  assert.equal(readFileSync(draftPath,'utf8'),second);
  Object.assign(finalize.creationOptions.creation,{persona:{traits:['patient'],speech:'random',autonomy:'manual'},aspirations:'Learn to navigate',contextRequest:'Raised near the port'});
  const done=await page('/origin',browser,finalize);assert.equal(done.status,200);assert.equal((await done.json()).location,'lythria-capital');assert.equal(existsSync(draftPath),false);
  const saved=readFileSync(path,'utf8'),state=JSON.parse(saved);validate(state);assert.equal(state.actors.a.living.name,'Mira');
  assert.deepEqual(state.personas.a.current.traits,['patient']);assert.equal(state.personas.a.current.autonomy,'manual');
  assert.match(state.world.facts['fact-player-aspirations'].text,/Learn to navigate/);
  assert.ok(state.world.facts['fact-new-world-archive']);assert.equal(state.time,prepared.result.time);
  const record=await page('/origin/record');assert.equal(record.status,200);
  const personal=await record.text();
  assert.match(personal,/Mira/);assert.match(personal,/Learn to navigate/);
  assert.ok(personal.includes(state.world.entities[state.actors.a.location].name));
  assert.doesNotMatch(personal,/lythria[ -]capital/);
  assert.match(personal,/personal-record/);assert.match(personal,/patient/);
  assert.doesNotMatch(personal,/Raised near the port|A private historical record awaiting discovery|<script|Seal my origin/);
  assert.equal((await page('/origin/record',browser,finalize)).status,404);
  assert.equal(await (await page('/origin/record','Bearer '+gmToken)).text(),personal);
  assert.equal(readFileSync(path,'utf8'),saved);
  const scene=await host.call();assert.equal(scene.code,200);assert.equal(scene.result.location,'lythria-capital');assert.ok(!JSON.stringify(scene.result).includes('A private historical record awaiting discovery.'));
  assert.equal((await gm(finalize)).code,503);assert.equal((await gm({intent:'gameplay-world-view'})).code,400);assert.equal(readFileSync(path,'utf8'),saved);assert.equal(readFileSync(join(root,'beta.json'),'utf8'),other);
 }finally{if(host)await host.close();rmSync(root,{recursive:true,force:true});}
});

test('WG-03 authenticated GM performs off-screen NPC invention through the existing durable host',async()=>{
 const root=mkdtempSync(join(tmpdir(),'elyndra-hybrid-host-')),path=join(root,'alpha.json');let host;
 try{
  const s=fixture('alpha');s.world=emptyWorld('gm');s.actors.a.living=ordinaryHuman('Traveller');
  const b={controller:'world',location:'distant-hall',attribute:100,proficiency:0,mana:100,knowledge:['fact-artisan'],living:ordinaryHuman('Independent artisan'),agency:{personality:{ambition:80,diligence:80,caution:30,compassion:40,sociability:40},relationships:{},goals:[],memory:[],consents:[],shareable:[],carePolicy:'open',routine:{interval:3600,nextAt:3600}}};
  const mat=(name,properties)=>({name,kind:'material',material:{grade:4,rarity:'uncommon',purity:100,condition:100,origin:'Local deposits',form:'refined',properties,traits:[]}});
  const inputs={actors:{b},lifecycles:{b:{ageSeconds:40*31536000}},entities:{artisan:{kind:'person',name:'Independent artisan',summary:'A distant artisan',links:[{kind:'actor',id:'b'}]},workshopSupply:{kind:'site',name:'Workshop supplies',summary:'Finite ordinary opening stock',links:[]}},facts:{'fact-artisan':{entityId:'artisan',kind:'fact',text:'Private professional history.',discovery:'narrative'}},accounts:['b'],professions:{smith:{skills:['forging'],qualifications:[],levels:[{cp:0,title:'Smith'}]}},backgrounds:{b:{events:[{fact:'fact-artisan',ageSeconds:30*31536000}],careers:{smith:{fact:'fact-artisan',record:{cp:0,skills:['forging'],qualifications:[],reputation:0,mastery:{forging:95}}}},proofs:[]}},items:{frame:mat('Frame alloy',{hardness:100}),lens:mat('Resonant crystal',{resonance:120}),hammer:{name:'Hammer',kind:'tool'},instrument:{name:'Instrument',kind:'tool'},scrap:{name:'Scrap',kind:'material'}},stocks:{b:{},workshopSupply:{frame:2,lens:1,hammer:1}},recipes:{frameDesign:{inputs:{frame:1},outputs:{instrument:1},tools:{hammer:1},failure:{scrap:1},creation:{profession:'smith',skills:['forging'],challenge:30,properties:{hardness:['frame']}}}},targets:{makeFrame:{location:'distant-hall',progress:0,goods:{kind:'craft',recipe:'frameDesign',cost:1,seconds:5,dc:1,uses:3}}}};
  const reg=resolve(s,{campaignId:'alpha',requestId:'artisan-register',expectedRevision:0,rulesVersion:s.rulesVersion,intent:'gm-register',inputs},'gm');
  assert.equal(reg.result.status,'committed',JSON.stringify(reg.result));
  // Disposable fixture only: establish the artisan's initial possession by
  // conserving the registered ordinary supply, before the tested history.
  // Actor stock registration must remain empty in the real GM API.
  reg.state.goods.stocks.b=reg.state.goods.stocks.workshopSupply;
  reg.state.goods.stocks.workshopSupply={};validate(reg.state);
  writeFileSync(path,JSON.stringify(reg.state));host=await open(root);
  const read=()=>JSON.parse(readFileSync(path,'utf8')),gm=async q=>{const out=await host.call(q,gmToken);assert.equal(out.code,200,JSON.stringify(out));return out.result;};
  const request=(id,intent,extra={})=>({campaignId:'alpha',requestId:id,expectedRevision:read().revision,rulesVersion:s.rulesVersion,intent,...extra});
  const fact=(id,text)=>({[id]:{entityId:'artisan',kind:'fact',discovery:'narrative',text}});
  const away=request('artisan-away','gm-register',{inputs:{facts:fact('fact-away','A period of independent study.'),npcDevelopment:{b:{fact:'fact-away'}}}});
  assert.equal((await gm(away)).status,'committed');
  const wait=request('artisan-interval','wait',{actorId:'a',targetId:'wait-3600'});
  const elapsed=await host.call({intent:'gameplay-turn',action:wait,worldTurns:0});assert.equal(elapsed.result.status,'committed',JSON.stringify(elapsed));
  const growth=request('artisan-growth','gm-register',{inputs:{facts:fact('fact-growth','The artisan developed a new private research direction.'),npcDevelopment:{b:{fact:'fact-growth',from:'artisan-away',career:{smith:{cp:8,mastery:{forging:96}}},disposition:{personality:{ambition:90}}}}}});
  assert.equal((await gm(growth)).status,'committed');
  // A legacy field can be read. Only the authored capability advances.
  const smith=read().actors.b.career.smith;
  assert.equal(smith.mastery.forging,96);assert.equal(smith.cp,0);
  const proto=request('artisan-prototype','craft',{actorId:'b',targetId:'makeFrame'});
  assert.equal((await host.call(proto)).code,403);
  const first=await gm(proto);assert.equal(first.success,true,JSON.stringify(first));assert.equal(first.inventory.creation.maker,'b');
  const design={workshop:'makeFrame',name:'Resonant measuring instrument',material:'lens',property:'resonance',quantity:1};
  const inspection={intent:'gameplay-physical-design',actorId:'b',design},before=readFileSync(path,'utf8');
  assert.equal((await host.call(inspection)).code,403);
  const plan=await gm(inspection);assert.equal(plan.ready,true,JSON.stringify(plan));assert.equal(readFileSync(path,'utf8'),before);
  const build=request('artisan-invention','craft',{actorId:'b',targetId:plan.targetId,inputs:plan.inputs});
  const made=await gm(build);assert.equal(made.success,true,JSON.stringify(made));assert.equal(made.inventory.creation.maker,'b');assert.ok(made.inventory.creation.properties.resonance>0);
  const bytes=readFileSync(path,'utf8'),saved=read();validate(saved);assert.equal(saved.goods.stocks.b.frame,undefined);assert.equal(saved.goods.stocks.b.lens,undefined);assert.equal(saved.goods.stocks.b.hammer,1);assert.equal(saved.actors.b.mana,98);assert.deepEqual(saved.actors.a,JSON.parse(before).actors.a);
  assert.ok(!saved.actors.a.knowledge.includes('fact-growth'));assert.ok(!JSON.stringify((await host.call()).result).includes('new private research direction'));
  await host.close();host=await open(root);
  assert.deepEqual(await gm(build),made);assert.equal(readFileSync(path,'utf8'),bytes);
  const ctx=await gm({intent:'gm-context',actorId:'a',selection:{actorIds:['b']}});assert.ok(ctx.people.some(p=>p.id==='b'));
 }finally{if(host)await host.close();rmSync(root,{recursive:true,force:true});}
});

test('attainment preview uses all nine native laws and keeps preview art out of ordinary records',async()=>{
 const {paths,insignia}=await import('./attainment-art.mjs');
 const {renderAttainmentArchive,renderThreadOfOrigin}=await import('./chronicle-pages.mjs');
 const {renderGameplay}=await import('./gameplay-renderer.mjs');
 const {statusWindows}=await import('./system-windows.mjs');
 const {runInNewContext,Script}=await import('node:vm');
 const marks=paths.flatMap(([kind,,,names])=>names.map((_,i)=>insignia(kind,i).replace(/#[0-9A-F]{6}/g,'')));
 assert.equal(paths.length,9);assert.equal(marks.length,164);assert.equal(new Set(marks).size,164);
 assert.equal(insignia('arcane',-1),'');assert.equal(insignia('arcane',21),'');
 const script=html=>html.match(/<script nonce="[^"]+">([\s\S]*?)<\/script>/)[1];
 const elements={};
 const get=id=>elements[id]??={selectedIndex:0,replaceChildren(...items){this.items=items;this.selectedIndex=0;}};
 const preview=renderAttainmentArchive();
 assert.doesNotMatch(preview.policy,/connect-src/);
 runInNewContext(script(preview.html),{document:{getElementById:get},Option:class{constructor(label){this.label=label;}}});
 assert.equal(get('prev').disabled,true);assert.equal(get('title').textContent,'Flesh Tempering');
 get('next').onclick();assert.equal(get('title').textContent,'Tendon Refinement');
 get('discipline').selectedIndex=1;get('discipline').onchange();
 assert.equal(get('stage').selectedIndex,0);assert.equal(get('rank').textContent,'Arcane · Spark · 0');
 get('next').onclick();assert.equal(get('rank').textContent,'Arcane · Circle I');
 get('stage').selectedIndex=20;get('stage').onchange();assert.equal(get('next').disabled,true);
 get('next').onclick();assert.equal(get('art').innerHTML,insignia('arcane',20));
 const player=structures=>renderGameplay({status:statusWindows({arcane:{structures,circle:{number:0,name:'Spark'}}})});
 assert.ok(!player([]).includes(insignia('arcane',0)));
 assert.ok(player(['core']).includes(insignia('arcane',0)));
 assert.doesNotMatch(player(['core']),/Absolute Magus|<script/);
 const draft={filled:true,revision:7,characterOptions:{locations:[{id:'harbour',name:'</script><script>forbidden()'}],ancestries:[],training:[],jobs:[],families:[],disciplines:[]}};
 const origin=renderThreadOfOrigin(draft);
 assert.doesNotMatch(origin.html,/<script>forbidden/);new Script(script(origin.html));
 assert.throws(()=>renderThreadOfOrigin({...draft,filled:false}),/world-fill-required/);
});

test('origin controls keep conflicting ancestry visible and submit the corrected draft exactly once',async()=>{
 const {renderThreadOfOrigin}=await import('./chronicle-pages.mjs');
 const {runInNewContext}=await import('node:vm');
 const dwarf={id:'dwarf',name:'Dwarf',subtypes:[{id:'highland-dwarf',name:'Highland Dwarf',functions:['low-light-vision','climb-rock']}],adultYears:25,startingAgeLimit:350};
 const human={id:'human',name:'Human',subtypes:[],adultYears:18,startingAgeLimit:150};
 const {html}=renderThreadOfOrigin({revision:7,filled:true,institutions:[{id:'artisans',name:'Harbour Artisans',treasury:1234567}],characterOptions:{
  locations:[{id:'port',name:'Port',region:'coast'},{id:'inland',name:'Hill Town',region:'hills'}],ancestries:[human,dwarf],
  jobs:[{id:'merchants',location:'inland',profession:'guild-service',skill:'administration'},
   {id:'artisans',location:'port',profession:'guild-service',skill:'administration'},
   {id:'sailors',location:'port',profession:'guild-service',skill:'administration'}],
  families:[],disciplines:['none','arcane','martial'],
  training:[{location:'port',discipline:'arcane',law:'local-arcane',targetId:'spark',kind:'ignite'},
   {location:'inland',discipline:'martial',law:'hill-martial',targetId:'hill-stance',kind:'train'},
   {location:'port',discipline:'martial',law:'local-martial',targetId:'stance',kind:'train'}]
 }});
 assert.doesNotMatch(html,/1234567|treasury/);
 const nodes={},requests=[],navigation=[];
 class Element{
  children=[];value='';textContent='';
  set id(id){nodes[id]=this;}
  append(node){this.children.push(node);}
  replaceChildren(...nodes){this.children=nodes;this.value=nodes[0]?.value??'';this.textContent='';}
  get selectedOptions(){return this.children.filter(x=>x.value===this.value);}
  setAttribute(k,v){this[k]=v;}
  scrollIntoView(){}
 }
 for(const [,id] of html.matchAll(/ id="([^"]+)"/g))nodes[id]=new Element();
 const document={getElementById:id=>nodes[id],createElement:()=>new Element()};
 const pick=(id,value)=>{const e=nodes[id];e.value=value;e.onchange();};
 const fetch=async(path,{body})=>{
  assert.equal(path,'/origin');requests.push(JSON.parse(body));
  return requests.length===1?{ok:false,json:()=>({status:'rejected',field:'playerAge'})}:{ok:true,json:()=>({revision:9,actorId:'a'})};
 };
 runInNewContext(html.match(/<script nonce="[^"]+">([\s\S]*?)<\/script>/)[1],{document,
  Option:class{constructor(label,value){this.textContent=label;this.value=value;}},window:{location:{replace:path=>navigation.push(path)}},fetch});
 pick('playerName','Nara');pick('playerAge','26');pick('subtype','highland-dwarf');
 pick('race','human');nodes.tabs.children[4].onclick();
 assert.equal(nodes.subtype.value,'highland-dwarf');assert.equal(nodes.seal.disabled,true);
 await nodes.seal.onclick();assert.equal(requests.length,0);
 assert.equal(nodes.fix.hidden,false);nodes.fix.onclick();assert.equal(nodes.tabs.children[0]['aria-current'],'true');
 pick('race','random');assert.match(nodes.ancestry.textContent,/Dwarf adulthood begins at 25.*rock climbing/);
 pick('second','dwarf');assert.equal(nodes.seal.disabled,true);pick('second','none');
 nodes.playerAge.validity={badInput:true};nodes.leaves.oninput();assert.equal(nodes.seal.disabled,true);
 nodes.playerAge.validity={badInput:false};nodes.leaves.oninput();assert.equal(nodes.seal.disabled,false);
 nodes.randomise.checked=true;nodes.randomise.onchange();assert.match(nodes.review.textContent,/delegated/);
 nodes.randomise.checked=false;nodes.randomise.onchange();
 pick('race','random');nodes.next.onclick();pick('location','port');pick('lineage','none');
 nodes.next.onclick();pick('origin','commoner');nodes.next.onclick();pick('discipline','arcane');
 pick('nativeHistory','introductory');pick('nativeLaw','local-arcane');pick('training','spark');
 pick('discipline','martial');
 assert.equal(nodes.seal.disabled,true);assert.equal(nodes.nativeLaw.value,'local-arcane');
 assert.equal(nodes.leaves.children[3].children.find(n=>n.children.includes(nodes.nativeLaw)).hidden,false);
 pick('nativeLaw','local-martial');assert.equal(nodes.seal.disabled,true);
 pick('training','stance');nodes.next.onclick();
 assert.equal(requests.length,0);assert.equal(nodes.seal.disabled,false);
 const edit=nodes.review.children[1].children[0];assert.match(edit['aria-label'],/Identity/);
 edit.onclick();assert.equal(nodes.tabs.children[0]['aria-current'],'true');assert.equal(nodes.training.value,'stance');
 nodes.tabs.children[4].onclick();
 await nodes.seal.onclick();assert.equal(nodes.playerAge['aria-invalid'],'true');assert.equal(nodes.playerName.value,'Nara');
 pick('playerAge','28');pick('location','random');pick('lineage','local');pick('parentNames','Ren, Ren');
 pick('origin','experienced-worker');
 assert.equal(nodes.job.children.length,3);
 pick('job','1');
 assert.equal(nodes.workplace.textContent.includes('Port'),true);
 assert.equal(nodes.priorInstitution.value,'none');
 assert.deepEqual(Array.from(nodes.priorInstitution.children,o=>o.textContent),['None','Leave to fate','Harbour Artisans','sailors']);
 assert.equal(nodes.nativeLaw.children.some(o=>o.value==='hill-martial'),false);
 pick('location','inland');assert.equal(nodes.seal.disabled,true);
 pick('location','random');assert.equal(nodes.seal.disabled,false);
 pick('origin','commoner');assert.equal(nodes.nativeLaw.children.some(o=>o.value==='hill-martial'),true);
 pick('origin','experienced-worker');nodes.tabs.children[4].onclick();
 assert.equal(nodes.traits.placeholder,'Leave to fate');
 assert.match(nodes[nodes.traits['aria-describedby']].textContent,/commas/);
 pick('traits',', ,');await nodes.seal.onclick();assert.equal(requests.length,1);assert.equal(nodes.traits['aria-invalid'],'true');
 pick('traits','patient, curious, patient');
 const reviewed=nodes.review.children.flatMap(el=>el.children.map(row=>row.textContent));
 assert.ok(reviewed.includes('Port · from local work'));assert.ok(reviewed.includes('patient, curious'));
 await Promise.all([nodes.seal.onclick(),nodes.seal.onclick()]);
 assert.equal(requests.length,2);assert.equal(requests[1].expectedRevision,7);
 const selected=requests[1].creationOptions;
 assert.equal(selected.playerName,'Nara');assert.equal(selected.playerAge,28);
 assert.equal(selected.creation.race,'random');assert.equal(selected.creation.subtype,'highland-dwarf');
 assert.equal(selected.creation.nativeLaw,'local-martial');assert.deepEqual(selected.creation.nativeTraining,['stance']);
 assert.equal(selected.location,'port');assert.equal(selected.creation.profession,'guild-service');
 assert.equal(selected.creation.skill,'administration');assert.equal(selected.creation.priorInstitution,'none');
 assert.deepEqual(selected.creation.parentNames,['Ren','Ren']);
 assert.deepEqual(selected.creation.persona.traits,['patient','curious']);assert.deepEqual(navigation,['/origin/record']);
});

// Optional layout check using Chrome's offline renderer. Only fictional
// fixtures enter the document. No host, credentials, save or external URLs.
if(process.env.ELYNDRA_PAGE_PREVIEW)test('origin, records, archive and gameplay chat panels fit narrow and wide pages with working local controls',async t=>{
 const {execFileSync}=await import('node:child_process');
 const {pathToFileURL}=await import('node:url');
 const {mkdirSync}=await import('node:fs');
 const {renderThreadOfOrigin,renderAttainmentArchive}=await import('./chronicle-pages.mjs');
 const {contextualWindows}=await import('./system-windows.mjs');
 const {renderOriginRecord,renderChatPanel}=await import('./gameplay-renderer.mjs');
 const {ancestryOptions}=await import('./species.mjs');
 const root=mkdtempSync(join(tmpdir(),'elyndra-layout-'));
 t.after(()=>rmSync(root,{recursive:true,force:true}));
 const draft={revision:1,filled:true,era:'Concord Era',year:742,characterOptions:{
  locations:[{id:'haven',name:'Lantern Haven',region:'coast'}],ancestries:ancestryOptions({}),families:[],jobs:[],training:[],disciplines:['none','arcane']}};
 const origin=renderThreadOfOrigin(draft).html;
 const archive=renderAttainmentArchive().html;
 const v={revision:1,time:0,location:'lantern-haven',locationName:'Lantern Haven',living:{name:'Mira Vale',race:{name:'Dwarf',subtypeName:'Highland Dwarf',naturalCapabilities:['low-light-vision','climb-rock']}},
  persona:{traits:['Patient','Curious']},lifecycle:{ageSeconds:26*31536000},kinship:{parents:['m','n']},relatives:[{id:'m',name:'Sen Vale'},{id:'n',name:'Ira Vale'}],
  background:{events:[{ageSeconds:0,text:'Mira grew up in the harbour district of Lantern Haven.'}]},inventory:[{item:'rope',name:'Braided rope',quantity:1}]};
 const personal=renderOriginRecord({location:v.location,locationName:v.locationName,
  date:{day:1,month:'Sunreach',year:742,era:'Concord Era',weekday:'Secondday',hour:8,minute:0,second:30},status:contextualWindows(v,{actorId:'a',records:['personal']})});
 const frame=(doc,width)=>'<iframe width="'+width+'" srcdoc="'+doc.replaceAll('&','&amp;').replaceAll('"','&quot;')+'"></iframe>';
 const chat=(source,presentation)=>renderChatPanel(source,presentation).split('\n').slice(1,-1).join('\n');
 const scene={locationName:v.locationName,date:{weekday:'Secondday',day:1,month:'Sunreach',year:742,era:'Concord Era',season:'summer',hour:8,minute:0}};
 const forge=chat(scene,{panel:'scene',place:'Bell Forge',seal:'forge',event:'First casting',subtitle:'At the crucible',
  sections:[{title:'Terms',rows:[{label:'Instruction',value:'Supervised'},{label:'Tuition',value:'Provided'}]}]});
 const actions=windows=>({status:'confirmed',endRevision:2,steps:[{status:'committed',success:true,playerReceipt:true,
  receiptRevision:2,action:{revision:2,elapsed:3600,windows}}]});
 const method=chat(actions([{kind:'skill-check',title:'Skill check',practice:{skill:'balance',current:3,next:10},rows:[
  {label:'River Steps · Crossing',value:'Return'},{label:'Method',value:'completed'},{label:'balance',value:'12 +3 = 15 vs 14'},
  {label:'Modifier',value:'prior experience +3'},{label:'Outcome',value:'win · narrow'},{label:'Practice',value:'+2 · bonus now +1'}]}]),
  {panel:'method',afterReceiptRevision:1,seal:'melody'});
 const rest=chat(actions([{kind:'action',rows:[{label:'Stamina',value:'+12'}]}]),{panel:'renewal',afterReceiptRevision:1,
  current:{...scene,revision:2,status:{windows:[{kind:'character',title:'Mira Vale',rows:[{label:'Age',value:26}]},
   {kind:'resources',rows:[{label:'Coins',value:'8 copper'}],meters:[{label:'Stamina',current:48,maximum:50}]}]}}});
 const pages=[origin,personal,archive,forge,method,rest,chat(draft,{panel:'origin'})];
 const frames=pages.map(doc=>'<div>'+frame(doc,360)+frame(doc,880)+'</div>').join('');
 const page=join(root,'layout.html');
 writeFileSync(page,`<!doctype html><meta charset="utf-8"><style>body{margin:0;background:#141220}div{display:flex}iframe{border:0;flex:none}</style>${frames}<script>
 addEventListener('error',e=>document.body.setAttribute('data-layout-error',e.message));
 addEventListener('load',()=>{
  for(const [i,f] of Array.from(document.querySelectorAll('iframe')).entries()){
   const d=f.contentDocument, get=id=>d.getElementById(id), pick=(id,v)=>{get(id).value=v;get(id).onchange()};
   if(i<2){
    pick('playerName','Mira Vale');pick('playerAge','26');pick('subtype','highland-dwarf');
    for(const tab of get('tabs').children){
     tab.click();
     if(d.documentElement.scrollWidth>Number(f.width))throw Error('section '+tab.textContent);
    }
    if(!get('review').textContent.includes('Mira Vale')||get('seal').disabled)throw Error('review');
    const hint=get(get('traits').getAttribute('aria-describedby'));
    if(!hint.offsetHeight||hint.scrollWidth>hint.clientWidth||!hint.textContent.includes('commas'))throw Error('trait hint');
    get('review').querySelector('button').click();
    if(get('playerName').value!=='Mira Vale'||get('playerName').offsetWidth<44)throw Error('edit');
    if(i===1)get('tabs').lastElementChild.click();
   }else if(i<4){
    const tabs=d.querySelectorAll('.profile-book label');
    for(const tab of tabs){
     tab.click();
     const visible=Array.from(d.querySelectorAll('.profile-leaf')).filter(x=>x.offsetWidth);
     if(visible.length!==1||visible[0].getAttribute('aria-label')!==tab.textContent||d.documentElement.scrollWidth>Number(f.width))throw Error('record');
    }
    tabs[i-2].click();
   }else if(i<6){
    for(const option of get('discipline').options){
     pick('discipline',option.value);
     if(!get('prev').disabled||get('stage').selectedIndex!==0||d.documentElement.scrollWidth>Number(f.width))throw Error('discipline '+option.value);
    }
    pick('discipline','arcane');get('next').click();
    if(get('stage').selectedIndex!==1||get('rank').textContent!=='Arcane · Circle I')throw Error('archive');
    if(i===5)pick('discipline','covenant');
   }else if(i<10){
    const details=d.querySelector('details');
    details.querySelector('summary').click();
    if(!details.open||!details.offsetWidth)throw Error('chat disclosure');
   }else if(i<12){
    if(!d.querySelector('.renewal').textContent.includes('+12'))throw Error('rest');
   }else{
    get('randomise').click();
    if(!get('review').querySelector('textarea').readOnly||get('seal'))throw Error('chat draft');
   }
   // Measure again after the compact-height media rules stop applying.
   f.height=d.documentElement.scrollHeight+2;
   f.height=Math.max(Number(f.height),d.documentElement.scrollHeight)+2;
   d.scrollingElement.scrollTop=0;
   const width=+f.getAttribute('width');
   if(d.documentElement.scrollWidth>width||d.documentElement.clientWidth!==width)throw Error('width');
   f.setAttribute('data-layout',width+'x'+f.height);
  }
  window.scrollTo(0,0);
 });
 </script>`);
 const args=['--headless','--disable-gpu','--disable-background-networking','--no-first-run','--hide-scrollbars','--user-data-dir='+join(root,'profile'),pathToFileURL(page).href];
 const render=flags=>execFileSync('google-chrome',[...flags,...args],{encoding:'utf8',timeout:30000,stdio:['ignore','pipe','pipe']});
 const dom=render(['--dump-dom']),sizes=Array.from(dom.matchAll(/data-layout="(\d+)x(\d+)"/g),m=>m.slice(1).map(Number));
 t.diagnostic('Rendered page dimensions '+JSON.stringify(sizes));
 const problem=dom.match(/data-layout-error="([^"]+)"/);
 if(problem)assert.fail(problem[1]);
 assert.deepEqual(sizes.map(x=>x[0]),pages.flatMap(()=>[360,880]));
 const height=pages.reduce((sum,_,i)=>sum+Math.max(sizes[2*i][1],sizes[2*i+1][1]),0);
 const dir=process.env.ELYNDRA_PAGE_PREVIEW;
 mkdirSync(dir,{recursive:true});
 render(['--window-size=1240,'+height,'--screenshot='+join(dir,'chronicle.png')]);
});

test('one authenticated skill attempt publishes its paired receipts once, supports compact evidence and survives a host restart',async()=>{
 const root=mkdtempSync(join(tmpdir(),'elyndra-skill-')),path=join(root,'alpha.json');let host;
 try{
  const s=fixture('alpha');s.world=emptyWorld('gm');s.actors.a.living=ordinaryHuman('Traveller');
  s.world.entities.yard={kind:'site',name:'Crossing',summary:'Private local context',links:[],revision:0};
  const before=JSON.stringify(s);writeFileSync(path,before);host=await open(root);
  const batch={...scope,expectedRevision:s.revision,rulesVersion:s.rulesVersion,attempt:{
   principal:'player',registrationId:'author-crossing',requestId:'make-crossing',targetId:'crossing',
   location:'yard',description:'Read the stepping pattern',seconds:6,cost:1,dc:6,worldTurns:0,check:{skill:'observation'},
   facts:{'fact-stepping':{entityId:'yard',text:'The last stone shifts.',kind:'fact',discovery:'resolved'}},successFacts:['fact-stepping']}};
  const envelope={intent:'gm-batch',actorId:'a',batch};
  const context={intent:'gm-context',actorId:'a',selection:{checks:{skill:'observation',query:'stone'}}};
  assert.equal((await host.call(envelope)).code,403);assert.equal((await host.call(context)).code,403);
  const guide=(await host.call(context,gmToken)).result.checks.difficulty;
  assert.equal(guide.anchors.Moderate,12);
  assert.equal(readFileSync(path,'utf8'),before);
  const blocked=structuredClone(envelope);blocked.batch.attempt.cost=150;
  const rejected=await host.call(blocked,gmToken);
  assert.equal(rejected.result.reason,'resource');assert.equal(readFileSync(path,'utf8'),before);
  const out=await host.call(envelope,gmToken);assert.equal(out.code,200,JSON.stringify(out));
  assert.equal(out.result.steps.length,2);assert.equal(out.result.revision,2);
  assert.equal(out.result.steps[1].action.windows[0].kind,'skill-check');
  assert.equal(out.result.facts[0].id,'fact-stepping');
  const saved=readFileSync(path,'utf8'),n=JSON.parse(saved);validate(n);assert.equal(n.time,6);assert.equal(n.actors.a.mana,99);
  await host.close();host=await open(root);
  const view=await host.call(context,gmToken);assert.equal(view.code,200);
  assert.deepEqual(view.result.checks.difficulty,guide);
  assert.equal(view.result.checks.recent[0].description,'Read the stepping pattern');
  assert.equal(view.result.checks.recent[0].dc,6);
  assert.equal(view.result.checks.recent[0].roll,n.history['make-crossing'].result.roll);
  assert.equal(view.result.checks.lessons[0].text,'The last stone shifts.');
  assert.doesNotMatch(JSON.stringify(view.result),/Private local context/);
  const confirmed=await host.call({...envelope,intent:'gm-batch-reconcile'},gmToken);
  assert.deepEqual(confirmed.result.steps,out.result.steps);
  assert.equal((await host.call(envelope,gmToken)).result.reason,'revision-or-replay');
  assert.equal(readFileSync(path,'utf8'),saved);
 }finally{await host?.close();rmSync(root,{recursive:true,force:true});}
});

test('GM frames a witnessed fight from actual exchanges without a second clock or an unopposed NPC shortcut',async()=>{
 const root=mkdtempSync(join(tmpdir(),'elyndra-contest-')),path=join(root,'alpha.json');
 let host;
 try{
  const s=fixture('alpha');s.world=emptyWorld('gm');s.actors.a.living=ordinaryHuman('Witness');
  for(const [actor,other,x] of [['b','c',1],['c','b',2]]){
   s.actors[actor]={...structuredClone(s.actors.a),controller:'world',attribute:actor==='c'?100:30,living:ordinaryHuman(actor),combatCoordinates:{location:'yard',x,y:0},agency:{personality:{ambition:90,diligence:60,caution:10,compassion:20,sociability:10},relationships:{},goals:[],memory:[],consents:[],shareable:[],carePolicy:'never',routine:{interval:1,nextAt:0},combatTactics:true}};
   Object.assign(s.actors[actor].living.health,{stamina:80,maxStamina:100});
   s.targets[actor+'-probe']={location:'yard',progress:0,context:{actorId:actor,description:'Engage opponent',dc:1,cost:1,seconds:1,uses:1,requiresKnowledge:[],successFacts:[]},combat:{kind:'strike',opponent:other,damage:2,damageKind:'kinetic',repeatable:true}};
  }
  s.actors.c.agency.goals=[{id:'grasp',targetId:'grasp',intent:'attempt',motive:'survival',priority:100,repeat:true,done:false}];
  s.targets.grasp={location:'yard',progress:0,context:{actorId:'c',description:'Get a hold',dc:1,cost:1,seconds:5,uses:1,requiresKnowledge:[],successFacts:[]},combat:{kind:'control',mode:'grapple',opponent:'b',requires:['grip','movement'],repeatable:true}};
  validate(s);writeFileSync(path,JSON.stringify(s));host=await open(root);
  const gm=async q=>(await host.call(q,gmToken)).result;
  const selection={actorIds:['b','c'],combat:true},query={intent:'gm-context',actorId:'a',selection};
  const opening=await gm(query);
  assert.ok(opening.people.find(x=>x.id==='b').combatPreparation.combatOptions.some(x=>x.targetId==='b-probe'));
  assert.ok(opening.combatGuide.pacing);
  assert.ok((await gm({intent:'gm-scene',actorId:'a',selection:{scene:'combat'}})).combatGuide.chronology);
  const batch=(revision,id,move)=>({intent:'gm-batch',actorId:'a',batch:{...scope,expectedRevision:revision,steps:[
   {principal:'gm',action:{...scope,actorId:'b',requestId:id,rulesVersion:s.rulesVersion,intent:'attempt',targetId:move.targetId,...(move.inputs?{inputs:move.inputs}:{})}},
   {principal:'player',action:{...scope,requestId:id+'-wait',rulesVersion:s.rulesVersion,intent:'wait',targetId:'wait-60'}}
  ]}});
  const first=await gm(batch(0,'probe',{targetId:'b-probe'}));
  assert.equal(first.stop,'interruption');assert.equal(first.steps.length,1);
  const quote=await gm({intent:'gameplay-composition',actorId:'b',composition:{unarmed:{opponent:'c',tempo:'heavy'}}});
  assert.equal(quote.ready,true);assert.equal(quote.seconds,8);
  const second=batch(first.revision,'heavy',quote),out=await gm(second);
  assert.equal(out.stop,'interruption');assert.equal(out.steps.length,1);assert.ok(out.steps[0].combatGuide.pacing);
  const saved=readFileSync(path,'utf8'),after=JSON.parse(saved);validate(after);
  assert.equal(after.revision,3);assert.equal(after.time,6);assert.equal(after.history.heavy.result.elapsed,0);
  assert.equal(after.history.heavy.result.combat.interrupted,'combat-held');assert.equal(after.actors.b.combatHold.holder,'c');
  assert.ok(after.actors.c.living.health.stamina<80);assert.ok(after.actors.b.living.health.stamina<80);
  assert.equal(after.history['heavy-wait'],undefined);
  const record=out.steps[0].action;assert.equal(record.elapsed,5);
  const rows=record.windows.find(x=>x.kind==='combat-exchange').rows;
  assert.ok(rows.some(x=>x.value==='Response during preparation'));assert.ok(!rows.some(x=>x.unit==='s'));
  const read=await gm({...second,intent:'gm-batch-reconcile'});assert.deepEqual(read.steps,out.steps);
  const frame=beats=>({...query,selection:{...selection,pacing:{afterRevision:0,beats}}});
  const one=frame([{throughRevision:3,duration:'A long struggle for position'}]);
  assert.equal((await host.call(one)).code,403);
  const combined=(await gm(one)).combatGuide;
  assert.equal(combined.mechanics.worldSeconds,6);assert.equal(combined.beats.length,1);
  assert.equal(combined.beats[0].narrativeDuration,'A long struggle for position');
  assert.deepEqual(combined.beats[0].turningPoints.map(t=>t.event),['grapple','interrupted']);
  const two=frame([{throughRevision:1,duration:'An opening feint'},{throughRevision:3,duration:'A heartbeat'}]);
  const split=(await gm(two)).combatGuide;
  assert.deepEqual(split.mechanics,combined.mechanics);assert.equal(split.beats.length,2);
  assert.deepEqual(split.beats[1].turningPoints,combined.beats[0].turningPoints);
  assert.deepEqual(split.beats.flatMap(b=>b.contacts),combined.beats[0].contacts);
  const failed=combined.beats[0].contacts.find(v=>v.revision===after.history.heavy.result.revision);
  assert.equal(failed.interrupted,'combat-held');assert.equal(failed.hit,false);
  assert.equal(failed.damage,0);
  // The reaction already owns a separate receipt. Do not bill its summary
  // to the initiator or charge it a second time when grouping both beats.
  for(const actor of ['b','c'])for(const resource of ['mana','stamina']){
   const pool=state=>resource==='mana'?state.actors[actor].mana:state.actors[actor].living.health.stamina;
   const diff=pool(s)-pool(after);
   const total=guide=>guide.beats.flatMap(x=>x.resources).filter(x=>x.actor===actor&&x.resource===resource).reduce((n,x)=>n+x.spent,0);
   assert.equal(total(combined),diff);
   assert.equal(total(split),diff);
  }
  const privateB=await gm({...one,selection:{...one.selection,actorIds:['b']}});
  assert.ok(privateB.combatGuide.beats[0].resources.every(x=>x.actor==='b'));
  // Do not separate a response from the attack, ask for future data,
  // pass a clock override, or return the private direction to players.
  for(const beat of [{throughRevision:2},{throughRevision:4},{throughRevision:3,worldSeconds:800}])
   assert.equal((await host.call(frame([{...beat,duration:'Long'}]),gmToken)).code,400);
  const player=await host.call({intent:'gameplay-scene',scene:'combat'});
  assert.equal(player.result.combatGuide,undefined);assert.equal(player.result.people,undefined);
  assert.equal(readFileSync(path,'utf8'),saved);
 }finally{if(host)await host.close();rmSync(root,{recursive:true,force:true});}
});
