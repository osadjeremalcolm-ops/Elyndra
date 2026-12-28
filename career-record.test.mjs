import {test} from 'node:test';
import assert from 'node:assert/strict';
import {currentFixture,view} from './engine.mjs';
import {ordinaryHuman} from './living-actor.mjs';
import {lockedGameplayOperation,reconcileGameplayState} from './gameplay.mjs';
import {contextualWindows,gameplayActionWindows,statusWindows} from './system-windows.mjs';
import {renderGameplay,renderReceiptPanel} from './gameplay-renderer.mjs';
import {narrationGrounding} from './scene-memory.mjs';

const obsolete=/\bCP\b|career progress|professional progress|next progress requirement/i;
test('professional record separates practice, recognised work and credentials without a career meter',()=>{
 const v={revision:3,time:10,career:[{
  profession:'smithing',title:'Expert smith',skills:['forging'],skillDegrees:{forging:{name:'Expert',mastery:79}},
  qualifications:['guild-inspection'],specialisations:['hinge-repair'],recognitions:['Roadwright'],
  reputation:29,distinctions:[{title:'Keeper of the Seal',item:'private-item-key'}],
  cp:51,nextCP:4,nextRecognition:{qualifications:['unearned-license']}
 }]};
 const before=JSON.stringify(v);
 const status=contextualWindows(v,{records:['career']});
 assert.deepEqual(status.windows.map(p=>p.kind),['career']);
 const html=renderGameplay({revision:3,status});
 for(const x of ['Expert smith','forging mastery','79','guild inspection','hinge repair','Roadwright','29','Keeper of the Seal'])assert.ok(html.includes(x),x);
 assert.doesNotMatch(html,obsolete);
 assert.doesNotMatch(html,/private-item-key|unearned/);
 assert.doesNotMatch(JSON.stringify(statusWindows(v)),obsolete);
 assert.deepEqual(contextualWindows(v,{records:['career'],hidden:['career']}).windows,[]);
 assert.equal(JSON.stringify(v),before);
});

test('confirmed work receipts show the earned total, preserve old journals and hide obsolete report rewards',()=>{
 const receipt={status:'committed',revision:17,success:true,elapsed:600,occupation:{cpDelta:4,coinDelta:2,reputation:5,
  title:'Expert smith',newRecognitions:['Expert smith','<Master of Locks>'],mastery:{forging:{before:64,after:65,experience:{earned:30}}}}};
 const before=JSON.stringify(receipt),action=gameplayActionWindows(receipt),result={status:'committed',current:{},receiptRevision:17,action};
 const html=renderReceiptPanel(result);
 assert.match(html,/forging mastery.*\+1.*>65</);
 assert.match(html,/\+30.*SXP/);
 assert.match(html,/&lt;Master of Locks&gt;/);
 assert.equal(html.split('Expert smith').length,2);
 assert.doesNotMatch(html,obsolete);
 assert.equal(renderReceiptPanel(result,{afterReceiptRevision:17}),'');
 for(const report of [{huntReport:'target'},{surveyReport:{survey:'pass',sample:'clay'}}]){
  const old=gameplayActionWindows({...receipt,occupation:{...report,reputation:2,cpDelta:4,coinDelta:1}});
  assert.doesNotMatch(JSON.stringify(old),obsolete);
  assert.ok(old.windows.some(p=>p.rows.some(r=>r.label==='Reputation'&&r.value===2)));
 }
 assert.equal(JSON.stringify(receipt),before);
});

function workshop(){
 const s=currentFixture('alpha');
 s.actors.a.living=ordinaryHuman('Worker');
 s.economy={balances:{a:10,guild:100},masteryCurve:2,professions:{smithing:{skills:['forging'],qualifications:[],levels:[{cp:0,title:'Apprentice'}]}}};
 s.actors.a.career={smithing:{skills:['forging'],mastery:{forging:21},cp:4,reputation:1,qualifications:[]}};
 s.targets.job={location:'yard',progress:0,profession:{kind:'work',profession:'smithing',minimumCP:0,cost:1,seconds:1800,dc:1,cp:4,
  uses:3,requiresSkills:['forging'],requiresQualifications:[],wage:1,fee:0,employer:'guild',reputation:0,development:{skills:['forging'],challenge:25}}};
 const q={requestId:'work',campaignId:s.campaignId,expectedRevision:s.revision,actorId:'a',intent:'work',targetId:'job',rulesVersion:s.rulesVersion};
 return {s,q,options:{repeat:2,worldTurns:0}};
}
test('activity totals count actual SXP once and omit the summary after a partial cursor',()=>{
 const {s,q,options}=workshop();
 const {state,result}=lockedGameplayOperation(s,q,'player',options);
 assert.equal(result.activity.completed,2);
 const earned=Object.values(state.history).reduce((n,x)=>n+x.result.occupation.mastery.forging.experience.earned,0);
 assert.ok(earned>0);
 assert.deepEqual(result.activity.totals.rows.find(x=>x.label.includes('SXP')),{label:'smithing · forging SXP earned',value:'+'+earned});
 assert.equal(state.economy.balances.a,12);
 const report=reconcileGameplayState(state,q,'player',options),html=renderReceiptPanel(report);
 assert.doesNotMatch(html,obsolete);
 assert.match(html,/SXP earned/);
 assert.doesNotMatch(renderReceiptPanel(report,{afterReceiptRevision:result.receiptRevision}),/SXP earned/);
 assert.equal(renderReceiptPanel(report,{afterReceiptRevision:state.revision}),'');
});

test('a new specialisation interrupts repeated work even within the same skill degree',()=>{
 const {s,q,options}=workshop();
 delete s.economy.masteryCurve;
 s.economy.professions.smithing.specialisations={hinges:{mastery:{forging:22},precision:1,workmanship:1}};
 const {state,result}=lockedGameplayOperation(s,q,'player',options);
 assert.equal(result.activity.completed,1);
 assert.equal(result.activity.stop,'changed-circumstances');
 assert.equal(state.economy.balances.a,11);
 const c=view(state,'a','player').career[0];
 assert.equal(c.skillDegrees.forging.name,'Apprentice');
 assert.deepEqual(c.specialisations,['hinges']);
});

test('a real shift records the new title and independent recognition on exactly one receipt',()=>{
 const {s,q}=workshop();
 delete s.economy.masteryCurve;
 s.actors.a.career.smithing.mastery.forging=19;
 const d=s.economy.professions.smithing;
 delete d.levels;
 d.recognitions={local:{title:'Local ironworker',recognition:{mastery:{forging:20}}}};
 const first=lockedGameplayOperation(s,q,'player',{worldTurns:0});
 const read=(state,request)=>renderReceiptPanel(reconcileGameplayState(state,request,'player'));
 const earned=read(first.state,q);
 assert.match(earned,/Apprentice smith/);
 assert.match(earned,/Local ironworker/);
 const next={...q,requestId:'more-work',expectedRevision:first.state.revision};
 const second=lockedGameplayOperation(first.state,next,'player',{worldTurns:0});
 assert.equal(second.result.status,'committed');
 assert.doesNotMatch(read(second.state,next),/Professional title|Local ironworker/);
 assert.equal(read(second.state,q),earned);
 const v=view(second.state,'a','player');
 const status=contextualWindows(v,{records:['career']});
 assert.ok(status.windows[0].sections[0].rows.some(x=>x.label==='Primary skill'&&x.value==='forging'));
 assert.doesNotMatch(JSON.stringify(contextualWindows(v,{hidden:['career']}).windows),/Apprentice smith/);
});

function workshopMethod(){
 const {s,q}=workshop();
 s.world={gm:'gm',entities:{guild:{name:'Foundry',kind:'site',summary:'The test bench.',links:[],revision:0}},
  facts:{'fact-pattern':{entityId:'guild',kind:'fact',text:'Follow the edge through the turn.',discovery:'resolved',revision:0}}};
 const d=s.economy.professions.smithing;
 d.skills.push('rolled-eye');
 d.techniques={'rolled-eye':{name:'Curl of the Reed',source:'fact-pattern',foundations:{forging:20}}};
 Object.assign(s.targets.job.profession,{skill:'rolled-eye',development:{skills:['rolled-eye'],challenge:25}});
 return {s,q};
}

test('a method appears only to its reader, remains theory until applied and retains its name through replay',()=>{
 let {s,q}=workshopMethod();
 const panels=n=>contextualWindows(view(n,'a','player'),{records:['career','skills']}).windows;
 const remember=n=>narrationGrounding(n,'a',{exchange:'How do I practise Curl of the Reed?'}).grounding?.learning;
 assert.doesNotMatch(JSON.stringify(panels(s)),/Curl of the Reed|fact-pattern|rolled eye/);
 assert.equal(remember(s)?.craft,undefined);
 s.world.facts['fact-sketch']={entityId:'guild',kind:'fact',text:'A sketched iron strip.',discovery:'narrative',revision:0};
 s.actors.a.knowledge.push('fact-sketch');
 s.actors.reader={...structuredClone(s.actors.a),controller:'reader-player'};
 s.actors.reader.career.smithing.mastery.forging=15;
 s.economy.balances.reader=0;
 s.goods={items:{strip:{name:'Test strip',kind:'material'}},stocks:{a:{strip:1}},recipes:{}};
 s.targets.compare={location:'yard',progress:0,context:{description:'Examine the turned strip.',requiresKnowledge:['fact-sketch'],
  successFacts:['fact-pattern'],dc:1,cost:1,uses:1,seconds:180,research:{tools:{},samples:{strip:1},
   practice:{profession:'smithing',skills:['forging'],challenge:25,minimumMastery:{forging:20}}}}};
 const research=(n,id,principal)=>contextualWindows(view(n,id,principal),{records:['research']}).windows[0];
 const available=research(s,'a','player'),blocked=research(s,'reader','reader-player');
 assert.equal(available.options[0].targetId,'compare');
 assert.ok(available.rows.some(r=>r.label==='Learning challenge'&&r.value===25));
 assert.deepEqual(blocked.options,[]);
 assert.doesNotMatch(JSON.stringify([available,blocked]),/Curl of the Reed|fact-pattern|rolled eye/);
 const examine={...q,intent:'attempt',targetId:'compare',requestId:'read-the-pattern'};
 const trial=lockedGameplayOperation(s,examine,'player',{worldTurns:0});
 assert.equal(trial.result.success,true);
 s=trial.state;q={...q,expectedRevision:s.revision};
 const record=renderReceiptPanel(trial.result);
 assert.equal(record.split('forging · experience').length,2);
 assert.match(record,/Samples consumed/);
 const cue=narrationGrounding(s,'a').grounding.learning;
 assert.deepEqual(cue.professions,['smithing']);
 assert.deepEqual(cue.discoveries,['fact-pattern']);
 assert.equal(narrationGrounding(s,'reader').grounding?.learning?.craft,undefined);
 const studied=panels(s);
 assert.ok(studied[0].sections[0].rows.some(r=>r.label==='Curl of the Reed'&&r.value==='Studied'));
 assert.deepEqual(remember(s).craft[0].techniques,[{skill:'rolled-eye',name:'Curl of the Reed',stage:'Studied'}]);
 assert.deepEqual(remember(s).craft[0].skills,['forging']);
 const first=lockedGameplayOperation(s,q,'player',{worldTurns:0});
 assert.equal(first.result.status,'committed');
 const html=renderReceiptPanel(first.result);
 assert.match(html,/Technique learned/);
 assert.match(html,/Curl of the Reed/);
 assert.doesNotMatch(html,/fact-pattern|rolled[- ]eye/);
 const applied=panels(first.state);
 assert.match(JSON.stringify(applied),/Practised/);
 assert.doesNotMatch(JSON.stringify(applied),/fact-pattern|rolled[- ]eye/);
 assert.equal(remember(first.state).craft[0].techniques[0].stage,'Practised');
 const next={...q,requestId:'apply-again',expectedRevision:first.state.revision};
 const second=lockedGameplayOperation(first.state,next,'player',{worldTurns:0,repeat:2});
 assert.equal(second.result.activity.completed,2);
 assert.equal(second.result.activity.totals.rows.filter(r=>r.label==='smithing · Curl of the Reed SXP earned').length,1);
 assert.doesNotMatch(renderReceiptPanel(second.result),/Technique learned|fact-pattern|rolled[- ]eye/);
 assert.equal(renderReceiptPanel(reconcileGameplayState(second.state,q,'player')),html);
 assert.equal(renderReceiptPanel(reconcileGameplayState(second.state,examine,'player')),record);
 assert.doesNotMatch(record,/Technique learned|fact-pattern/);
});

test('repeated practice reports tool wear once and stops before a spent tool can fund another shift',()=>{
 const {s,q}=workshop();
 s.goods={items:{mandrel:{name:'Test mandrel',kind:'tool',functionalProperties:{'durability-max':2,'durability-wear':1}},
  strip:{name:'Test strip',kind:'material'}},stocks:{a:{mandrel:1,strip:3}},recipes:{}};
 s.targets.job.profession.practice={tools:{mandrel:1},samples:{strip:1}};
 const {state,result}=lockedGameplayOperation(s,q,'player',{worldTurns:0,repeat:3});
 assert.equal(result.activity.completed,2);
 assert.equal(state.economy.balances.a,12);
 assert.equal(state.goods.stocks.a.strip,1);
 const html=renderReceiptPanel(result);
 assert.equal(html.split('mandrel integrity').length,3);
 assert.match(html,/1\/2/);
 assert.match(html,/0\/2/);
 assert.equal(renderReceiptPanel(reconcileGameplayState(state,q,'player')),html);
});
