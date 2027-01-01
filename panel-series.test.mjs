import {test} from 'node:test';
import assert from 'node:assert/strict';
import {renderChatPanel,renderReceiptPanel} from './gameplay-renderer.mjs';

const options={panel:'receipt',afterReceiptRevision:3};
const row=(label,value)=>({label,value});
const receipt=(n,...windows)=>({status:'committed',playerReceipt:true,receiptRevision:n,action:{revision:n,windows}});
function series(){
 const trial=n=>{
  const won=n%2===0,skill=won?'balance':'observation';
  const check={kind:'skill-check',title:'Skill check',rows:[
    row(skill,won?'18 +2 = 20 vs 15':'3 +2 = 5 vs 15'),row('Modifier','practice +2'),
    row('Outcome',won?'win · strong':'loss · strong')]};
  if(n<8){
   check.practice={skill,current:n,next:10};
   check.rows.push(row('Practice',won?'+2':'+1'));
  }
  if(n===5)check.rows.unshift(row('Reed Step','Turn'),row('Method','failed'));
  return {...receipt(n,check,...(won?[]:[{kind:'action',tone:'warning',title:'Missed',rows:[row('Stamina','-1')]}])),success:won};
 };
 return {status:'confirmed',steps:[receipt(3),receipt(4),...[5,6,7,8,9].map(trial)],privateGM:'PRIVATE'};
}

test('one engraved series retains each roll, loss, toll, gauge and full local breakdown',()=>{
 const source=series(),before=structuredClone(source);
 const html=renderChatPanel(source,options);
 assert.deepEqual(source,before);
 assert.equal(html.match(/<article/g).length,1);
 assert.equal(html.match(/class="trial"/g).length,5);
 assert.equal(html.match(/<details/g).length,5);
 assert.equal(html.match(/class="gauge"/g).length,3);
 assert.equal(html.match(/class="verdict loss"/g).length,3);
 assert.equal(html.match(/class="verdict">Strong Success/g).length,2);
 assert.equal(html.match(/Stamina<\/dt><dd>-1/g).length,3);
 assert.match(html,/Observation · Missed.*<details.*Reed Step.*Turn.*Method.*failed.*3 \+2 = 5 vs 15/s);
 assert.match(html,/summary:focus-visible/);
 // Older WebEngine readers ignore the inset shorthand and put the number below the die.
 assert.match(html,/\.poly small\{position:absolute;top:0;right:0;bottom:0;left:0;display:grid;place-items:center/);
 assert.doesNotMatch(html,/PRIVATE|<script|(?:href|src)="https?:/);
 assert.doesNotMatch(renderReceiptPanel(source,options),/href="#eg/);
 // Compare the text of every revision, including terms in closed disclosures,
 // with the single-step template. A later practice balance is never reused.
 const text=h=>h.replace(/<[^>]+>/g,'');
 for(const step of source.steps.slice(2)){
  const single=renderChatPanel({status:'confirmed',steps:[step]},options);
  const content=h=>text(h.split('data-receipt-revision="'+step.receiptRevision+'"')[1].split('<h2>')[1].split('</section>')[0]);
  assert.equal(content(html),content(single));
 }
 assert.equal(renderChatPanel(source,{...options,afterReceiptRevision:9}),'');
});

test('series honours the confirmed cursor and handles escaped text, stale and private steps',()=>{
 const source=series(),last=source.steps.at(-1);
 last.action.windows[0].rows.push(row('Note','</details><script>bad</script>'));
 source.steps.push(last,...[{npcAction:{}},{world:{}},{status:'rejected'},{playerReceipt:false}].map((extra,i)=>
  ({...receipt(10+i,{kind:'action',title:'PRIVATE',rows:[row('Private','PRIVATE')]}),...extra})));
 const h=renderChatPanel(source,{...options,afterReceiptRevision:7});
 assert.equal(h.match(/data-receipt-revision=/g).length,2);
 assert.equal(h.match(/class="trial"/g).length,2);
 assert.match(h,/&lt;script&gt;/);
 assert.doesNotMatch(h,/PRIVATE|<script|data-receipt-revision="7"|Reed Step|class="gauge"/);
 assert.doesNotMatch(renderChatPanel(source,{...options,afterReceiptRevision:8}),/<article/);
});

test('an activity with totals or a richer record retains its ordinary receipt',()=>{
 const source=series();
 source.steps.push(receipt(10,{kind:'action',title:'Action resolved',rows:[row('Mana','-3')]}));
 const mixed=renderChatPanel(source,options);
 assert.doesNotMatch(mixed,/<article/);
 assert.match(mixed,/Mana.*-3/s);
 source.steps.pop();
 source.steps.push({...receipt(11),activity:{completed:2,requested:2,elapsed:8,stop:'step-limit',
   actions:source.steps.slice(2,4).map(({action},i)=>receipt(i+10,...action.windows))}});
 const activity=renderChatPanel(source,options);
 assert.doesNotMatch(activity,/<article/);
 assert.match(activity,/Activity record.*World time elapsed.*8s/s);
});

test('single and grouped checks retain scoped die art and keyboard controls in compact previews',()=>{
 const source=series(),single=renderChatPanel({status:'confirmed',steps:[source.steps[2]]},options);
 const grouped=renderChatPanel(source,options);
 // Fixed fixture budgets only. Never truncate a larger real receipt to fit.
 assert.ok(single.length<7800);
 assert.ok(grouped.length<9000);
 for(const html of [single,grouped]){
  assert.match(html,/\.trial svg\{[^}]*fill:none;stroke:#edd398;stroke-linejoin:round/);
  assert.match(html,/summary:focus-visible/);
  assert.match(html,/min-height:44px/);
  assert.match(html,/aria-hidden="true"/);
  assert.match(html,/class="poly".*<b>3<\/b><small>d20<\/small>.*<small>Total<\/small><b>5<em> \/ 15<\/em>/s);
  assert.match(html,/class="verdict loss">Failure.*Stamina.*-1.*<summary>Skill check · Breakdown<\/summary>.*Reed Step.*3 \+2 = 5 vs 15/s);
  assert.doesNotMatch(html,/PRIVATE|<script|(?:href|src)="https?:/);
 }
 assert.match(single,/\.record-detail\[open\]>summary:after/);
 assert.match(single,/@media\(max-width:420px\)/);
});
