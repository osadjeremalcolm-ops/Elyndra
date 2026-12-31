import {test} from 'node:test';
import assert from 'node:assert/strict';
import {renderChatPanel} from './gameplay-renderer.mjs';
import {gameplayActionWindows} from './system-windows.mjs';
import {checkFigure} from './panel-engraving.mjs';

function display(source,options){
 const before=structuredClone({source,options});
 const html=renderChatPanel(source,options);
 assert.deepEqual({source,options},before);
 assert.doesNotMatch(html,/<script|SECRET|(?:href|src)="https?:/);
 return html;
}
const row=(label,value)=>({label,value});
const check=()=>({kind:'skill-check',title:'Skill check',practice:{skill:'concentration',current:3,next:10},
 rows:[row('Listening · Footwork','1 +1 = 2 vs 20'),row('Method','completed'),row('concentration','10 +5 = 15 vs 14'),
 row('Modifier','willpower +2 · prior experience +3'),row('Outcome','win · narrow'),row('Practice','+2')]});
const receipt=windows=>({status:'confirmed',steps:[{status:'committed',success:true,receiptRevision:9,
 playerReceipt:true,action:{revision:9,windows}}],privateGM:'SECRET'});
const opts={panel:'receipt',afterReceiptRevision:8};

test('scene artwork uses the public theme and clock, with working disclosures and no new facts',()=>{
 const scene={locationName:'Gate <west>',date:{hour:13,minute:9},grounding:{facts:['SECRET']}};
 const options={panel:'scene',seal:'festival',sections:[{title:'Market',rows:[row('Stall','Buns')]}]};
 const day=display(scene,options);
 assert.match(day,/href="#ev-lamp".*Gate &lt;west&gt;.*<summary>Market<\/summary>.*Buns.*1:09 PM/s);
 assert.doesNotMatch(day,/#8c81be/);
 assert.match(display({...scene,date:{hour:23,minute:9}},options),/#8c81be/);
 assert.match(display(scene,{...options,seal:'forge'}),/id="ef-fog"/);
 assert.doesNotMatch(display(scene,{...options,vista:'martial'}),/href="#ev-lamp"/);
 assert.doesNotMatch(display(scene,{panel:'scene',seal:'<script>',vista:'SECRET'}),/href="#ev-lamp"/);
});

test('single checks put the recorded result on the face, including failures, and keep exact terms',()=>{
 const c=check();
 const html=display(receipt([c]),opts);
 assert.match(html,/class="trial".*<b>\+5<\/b>.*<b>10<\/b>.*15<em> \/ 14.*Narrow Success.*<details.*10 \+5 = 15 vs 14.*willpower \+2/s);
 assert.equal(html.match(/class="trial"/g).length,1);
 c.rows[4]=row('Outcome','loss · strong');
 c.rows[2]=row('concentration','5 -1 = 4 vs 14');
 delete c.practice;
 assert.match(display(receipt([c]),opts),/class="trial".*<b>-1<\/b>.*class="verdict loss">Failure/s);
 assert.equal(display(receipt([c]),{...opts,afterReceiptRevision:9}),'');
});
test('no made-up roll, target or group verdict',()=>{
 const outcome=row('Outcome','win · clear');
 for(const val of ['certain','21 +2 = 23','0 +1 = 1','10 +2 = 12 <script>']){
  assert.equal(checkFigure({rows:[row('focus',val),outcome]}),'');
 }
 const opposed=checkFigure({rows:[row('focus','11 +2 = 13'),outcome]});
 assert.match(opposed,/<b>13<\/b>/);
 assert.doesNotMatch(opposed,/<em>/);
 assert.doesNotMatch(display(receipt([check(),check()]),opts),/class="trial"/);
});
test('a separate stamina cost stays on the method card and warnings stay visible',()=>{
 const cost={kind:'action',title:'Action resolved',rows:[row('Stamina','-3')]};
 const source=receipt([check(),cost]);
 const options={...opts,panel:'method',seal:'melody'};
 const html=display(source,options);
 assert.match(html,/METHOD DEVELOPMENT.*Listening.*class="trial".*3 \/ 10.*width:30%.*Stamina.*-3.*<details/s);
 assert.equal(html.match(/>Stamina</g).length,1);
 cost.tone='warning';
 cost.title='Exhausted';
 const warning=display(source,options);
 assert.match(warning,/Exhausted/);
 assert.doesNotMatch(warning,/METHOD DEVELOPMENT/);
});
test('a breakthrough borrows its realm only from the successful proof itself',()=>{
 const cultivation={kind:'prove',success:true,realm:{name:'Flesh Tempering'}};
 const project=(x,success=true)=>gameplayActionWindows({status:'committed',revision:9,success,elapsed:20,cultivation:x}).windows;
 const html=display(receipt(project(cultivation)),opts);
 assert.match(html,/class="attainment".*Realm attained.*Flesh Tempering/s);
 assert.doesNotMatch(html,/class="trial"/);
 for(const windows of [project(cultivation,false),project({...cultivation,realm:undefined}),
    project({...cultivation,success:false}),project({...cultivation,kind:'train'})]){
  assert.doesNotMatch(display(receipt(windows),opts),/class="attainment"|Realm attained|Flesh Tempering/);
 }
});
