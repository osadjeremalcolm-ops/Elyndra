import {test} from 'node:test';
import assert from 'node:assert/strict';
import {currentFixture,view} from './engine.mjs';
import {ordinaryHuman} from './living-actor.mjs';
import {lockedGameplayOperation,reconcileGameplayState} from './gameplay.mjs';
import {contextualWindows,gameplayActionWindows,statusWindows} from './system-windows.mjs';
import {renderGameplay,renderReceiptPanel} from './gameplay-renderer.mjs';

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
