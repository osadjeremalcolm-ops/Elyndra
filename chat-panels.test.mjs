import {test} from 'node:test';
import assert from 'node:assert/strict';
import {renderChatPanel,renderReceiptPanel} from './gameplay-renderer.mjs';
import {gmGuide} from './scene-memory.mjs';
import {currentFixture} from './engine.mjs';
import {ordinaryHuman} from './living-actor.mjs';
import {emptyWorld} from './world-registry.mjs';
import {gmPanel,runGmBatch} from './gm-turn.mjs';
import {gameplayActionWindows} from './system-windows.mjs';

const privateData={gmGuide:'PRIVATE',grounding:{facts:['PRIVATE']},passageBaseline:{gmOnly:true,name:'PRIVATE'},
 options:[{name:'PRIVATE'}],facts:[{text:'PRIVATE'}],recentDialogue:['PRIVATE']};
const dialogue={kind:'dialogue',dialogue:{reply:'PRIVATE'}};
const scene={...privateData,locationName:'Copper Ward',date:{era:'Age of Glass',weekday:'Secondday',
 day:3,month:'Spring',year:55,hour:13,minute:4,second:7,season:'spring'}};

function preview(source,options){
 const before=structuredClone({source,options});
 const panel=renderChatPanel(source,options);
 assert.deepEqual({source,options},before);
 assert.match(panel,/^```html preview\n<!doctype html>[\s\S]*<\/html>\n```$/i);
 assert.equal(panel.match(/^```/gm).length,2);
 assert.doesNotMatch(panel,/PRIVATE|<script\b|<blockquote\b|<iframe\b|<img\b/i);
 return panel;
}

test('LC-01 resume uses the approved scene frame, public place, local details and clock in order',()=>{
 assert.match(gmGuide,/html preview/);
 const html=preview(scene,{panel:'scene',place:'Bell Forge',seal:'forge',event:'First casting',subtitle:'At the crucible',
  sections:[{title:'Terms',rows:[{label:'Price',value:3,unit:'copper'}]}]});
 assert.match(html,/radial-gradient\(ellipse at 50% 5%,#382b46,#1a1629 60%,#100f1b\)/);
 assert.match(html,/border:1px solid #b89a5c/);
 assert.match(html,/\.ely \.frame\{border:1px solid #6e593b/);
 assert.match(html,/M3 46V3H46M7 37V7H37/);
 assert.equal(html.match(/<use href="#leaf"/g).length,4);
 let at=-1;
 for(const part of ['>ELYNDRA<','>Age of Glass<','class="seal"','M50 2L98 50 50 98 2 50Z','M24 48H77L74 55',
  '>Bell Forge<','>Copper Ward<','>◆<','>First casting<','>At the crucible<','<details><summary>Terms</summary>',
  '>Price<','>3 copper<','>◇<','>Secondday · 3 Spring 55<','>1:04:07 PM<','>spring<']){
  at=html.indexOf(part,at+1);assert.ok(at>=0,part);
 }
 assert.doesNotMatch(html,/data-receipt-revision|Available records|Local opportunities/);
});

test('inline clock and labels cannot introduce executable markup or an extra Markdown fence',()=>{
 const poison='</style><script>alert(1)</script>\n```\n<img src=x>';
 const html=preview({...scene,locationName:poison,date:{...scene.date,era:poison}},
  {panel:'scene',place:'Stones & Bells',sections:[{title:poison,rows:[{label:poison,value:poison}]}]});
 assert.match(html,/Stones &amp; Bells/);
 assert.match(html,/&lt;script&gt;/);
});

test('selected records preserve the personal tabs, family and context without exposing dialogue or menus',()=>{
 const record=(kind,title)=>({kind,title,rows:[{label:'Name',value:'Ash & Oak'}]});
 const status={available:[{title:'PRIVATE'}],windows:[record('character','Traveller'),record('family','Kin'),
  record('combat-position','Footing'),dialogue],personalRecord:{sections:[
   {title:'Identity',records:['character']},{title:'Lineage',records:['family']}]}};
 const html=preview({...scene,status},{panel:'records'});
 assert.match(html,/class="profile"/);
 assert.equal(html.match(/type="radio"/g).length,2);
 assert.match(html,/>Identity<[^]*>Lineage</);
 assert.match(html,/Ash &amp; Oak/);
 assert.match(html,/class="record military" data-kind="combat-position"/);
 assert.equal(renderChatPanel({...scene,status:{windows:[dialogue]}},{panel:'records'}),'');
});

test('chat reuses confirmed player receipts once, honours the cursor and suppresses private steps',()=>{
 const step=(revision,value)=>({status:'committed',playerReceipt:true,receiptRevision:revision,practiceReview:['PRIVATE'],
  action:{revision,windows:[{kind:'action',title:'Action resolved',rows:[{label:'Stamina',value}]},dialogue]}});
 const visible=step(4,'-2'),hidden=step(5,'PRIVATE');
 const source={...privateData,status:'confirmed',steps:[step(3,'PRIVATE'),visible,visible,{...hidden,npcAction:{}},
  {...hidden,world:{}},{...hidden,playerReceipt:false},{...hidden,status:'rejected'}]};
 const options={panel:'receipt',afterReceiptRevision:3};
 const html=preview(source,options);
 assert.ok(html.includes(renderReceiptPanel(source,options)));
 assert.equal(html.match(/data-receipt-revision="4"/g).length,1);
 assert.equal(renderChatPanel(source,{...options,afterReceiptRevision:4}),'');
 assert.equal(renderChatPanel({...source,status:'unconfirmed'},options),'');
 assert.throws(()=>renderChatPanel(source,{panel:'receipt'}));
});

test('the chat command reads selected windows and reconciles an exact player step without running it',()=>{
 const s=currentFixture('alpha');s.world=emptyWorld('gm');s.actors.a.living=ordinaryHuman('Traveller');
 assert.match(gmPanel(s,{actorId:'a',presentation:{panel:'scene',place:'Bell Forge'}}),/Bell Forge/);
 assert.match(gmPanel(s,{actorId:'a',selection:{records:['personal']},presentation:{panel:'records'}}),/Traveller/);
 const scope={campaignId:s.campaignId,rulesVersion:s.rulesVersion};
 const targets={balance:{location:'yard',progress:0,context:{actorId:'a',cost:0,uses:1,requiresKnowledge:[],successFacts:[],
  dc:5,seconds:10,check:{skill:'balance',effort:'moderate'},description:'PRIVATE'}}};
 const batch={campaignId:s.campaignId,actorId:'a',expectedRevision:0,steps:[
  {principal:'gm',action:{...scope,requestId:'start',intent:'gm-register',inputs:{targets}}},
  {principal:'player',action:{...scope,actorId:'a',requestId:'test',intent:'attempt',targetId:'balance'},options:{worldTurns:0}}]};
 const request={actorId:'a',batch,presentation:{panel:'receipt',afterReceiptRevision:0}};
 assert.equal(gmPanel(s,request),'');
 assert.equal(s.revision,0);
 const {state,result}=runGmBatch(s,batch);
 assert.equal(result.status,'committed');
 const before=JSON.stringify(state);
 const receipt=gmPanel(state,request);
 assert.match(receipt,/Balance/);assert.doesNotMatch(receipt,/PRIVATE/);
 assert.equal(receipt,renderChatPanel(result,request.presentation));
 assert.throws(()=>gmPanel(state,{...request,actorId:'b'}));
 assert.equal(JSON.stringify(state),before);
});

const checked=(revision,extras)=>({status:'committed',success:true,playerReceipt:true,receiptRevision:revision,
 action:gameplayActionWindows({status:'committed',revision,elapsed:900,success:true,...extras})});

test('method development uses the real result, gain, total, modifier, measure and one disclosure',()=>{
 const step=checked(9,{roll:10,total:15,dc:14});
 step.action.windows=[{kind:'skill-check',title:'Skill check',practice:{skill:'concentration',current:3,next:10},
  rows:[{label:'Listening · In motion',value:'Return'},{label:'Method',value:'completed'},
   {label:'concentration',value:'10 +5 = 15 vs 14'},{label:'Modifier',value:'willpower +2 · prior experience +3'},
   {label:'Outcome',value:'win · narrow'},{label:'Practice',value:'+2 · bonus now +1'}]}];
 const source={status:'confirmed',steps:[step]};
 const opts={panel:'method',afterReceiptRevision:8,seal:'melody',outcomes:[{label:'In motion',value:'Unverified'}]};
 const html=preview(source,opts);
 assert.match(html,/METHOD DEVELOPMENT.*Listening.*M5 16H85Q110/s);
 assert.match(html,/Unverified.*Concentration.*\+2.*3 \/ 10.*width:30%.*modifier increased to \+1/s);
 assert.match(html,/Narrow Success　15 \/ 14.*Roll 10 · Willpower \+2/s);
 assert.equal(renderChatPanel(source,{...opts,afterReceiptRevision:9}),'');
 step.action.windows.push({kind:'action',tone:'warning',title:'Exhausted',rows:[]});
 const warned=preview(source,opts);
 assert.doesNotMatch(warned,/METHOD DEVELOPMENT/);
 assert.match(warned,/Exhausted/);
});

test('rest totals use whole matching spans only, with no guessed reserves, ranks, or repeated awards',()=>{
 const a=checked(8,{staminaDelta:5,manaDelta:3}),b=checked(9,{staminaDelta:2});
 const result={status:'confirmed',endRevision:9,steps:[a,b]};
 const current={...scene,revision:9,status:{windows:[
  {kind:'character',title:'Aster',rows:[{label:'Age',value:25}]},
  {kind:'resources',rows:[{label:'Mana',value:7},{label:'Coins',value:'9 copper'}],meters:[{label:'Stamina',current:28,maximum:40}]},
  {kind:'covenant',title:'Covenant',rows:[{label:'Grade',value:'Unawakened / not attained'}],meters:[{label:'Nexus',current:0,maximum:20}]}
 ]}};
 const opts={panel:'renewal',current,afterReceiptRevision:7};
 const full=preview(result,opts);
 assert.match(full,/Morning Renewal.*Aster.*Stamina.*\+7.*28 \/ 40.*Mana.*\+3.*Sleep.*9 copper/s);
 assert.doesNotMatch(full,/7 \/ 100|Covenant|Nexus|Fully rested/);
 for(const partial of [{current:{...current,revision:10}},{afterReceiptRevision:8}]){
  const html=preview(result,{...opts,...partial});
  assert.doesNotMatch(html,/Morning Renewal|Aster/);assert.match(html,/\+2/);
 }
 assert.equal(renderChatPanel(result,{...opts,afterReceiptRevision:9}),'');
});

test('catalogue controls and every discipline stay in the approved interactive archive',()=>{
 const html=renderChatPanel(null,{panel:'archive'});
 assert.match(html,/^```html preview\n<!doctype html>.*Archive of Attainment/s);
 for(const name of ['Martial','Arcane','Soul','Runic','Dimensional','Living Transmutation','Spirit Covenant','Mysticism','Godhood'])assert.ok(html.includes(name));
 assert.match(html,/id="discipline".*id="stage".*Previous.*Next/s);
 assert.doesNotMatch(html,/fetch\(|PRIVATE/);
});
