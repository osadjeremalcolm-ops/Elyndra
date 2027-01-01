import {test} from 'node:test';
import assert from 'node:assert/strict';
import {renderChatPanel,renderReceiptPanel} from './gameplay-renderer.mjs';

const row=(label,value)=>({label,value});
const action=(n,...windows)=>({status:'committed',success:true,playerReceipt:true,
 receiptRevision:n,action:{revision:n,windows}});
const cost=()=>({kind:'action',title:'Action resolved',tone:'neutral',rows:[row('Stamina','-1')]});
const check=()=>({kind:'skill-check',title:'Skill check',practice:{skill:'concentration',current:16,next:25},
 rows:[row('Listening · Writing','Pen strokes'),row('Role','pupil'),row('Round',1),row('Method','completed'),
  row('concentration','19 +5 = 24 vs 18'),row('Modifier','willpower +2 · practice +2 · prior experience +1'),
  row('Outcome','win · strong'),row('Practice','+3')]});
const options={panel:'method',seal:'melody',afterReceiptRevision:1};
const batch=()=>({status:'confirmed',steps:[action(2,cost()),{...action(3,check()),npcAction:{},privateGM:'SECRET'},
 action(4,check(),{...cost(),rows:[row('New facts',1)]})]});

test('one completed method keeps a preceding toll separate and preserves the full player check',()=>{
 const q=batch(),before=structuredClone(q),html=renderChatPanel(q,options);
 assert.deepEqual(q,before);
 assert.match(html,/METHOD DEVELOPMENT.*data-receipt-revision="2".*Earlier step · Stamina.*-1.*data-receipt-revision="4".*class="trial".*Strong Success.*16 \/ 25/s);
 assert.match(html,/<details>.*Roll 19 · Willpower \+2.*Practice \+2 · Prior experience \+1.*Pen strokes.*19 \+5 = 24 vs 18.*Role.*pupil.*Round.*Method.*completed.*New facts/s);
 assert.doesNotMatch(html,/SECRET|data-receipt-revision="3"|<script/);
 assert.equal(html.match(/>Stamina|· Stamina/g).length,1);
 assert.ok(html.length<.8*renderChatPanel(q,{...options,panel:'receipt'}).length);
 const partial=renderChatPanel(q,{...options,afterReceiptRevision:2});
 assert.match(partial,/METHOD DEVELOPMENT/);assert.doesNotMatch(partial,/Earlier step|data-receipt-revision="2"/);
 assert.equal(renderChatPanel(q,{...options,afterReceiptRevision:4}),'');
});

test('an additional check, other presentation, gain or hazard keeps its normal treatment',()=>{
 for(const replacement of [{tone:'warning',title:'Fatigue'},{rows:[row('Stamina','+1')]},
  {rows:[row('Stamina','-1'),row('Mana','-2')]},{meters:[{label:'Stamina',current:9,maximum:10}]},check()]){
  const q=batch();Object.assign(q.steps[0].action.windows[0],replacement);
  const html=renderChatPanel(q,options);
  assert.doesNotMatch(html,/METHOD DEVELOPMENT/);
  assert.equal(html,renderChatPanel(q,{...options,panel:'receipt'}));
 }
 const q=batch();q.steps[2].action.windows[1].tone='warning';q.steps[2].action.windows[1].title='Watch the water';
 assert.match(renderChatPanel(q,options),/Watch the water/);
});

test('repeated engravings share only their geometry within the document',()=>{
 const q={status:'committed',steps:[2,3,4,5].map(n=>action(n,check()))};
 const o={panel:'receipt',afterReceiptRevision:1};
 const fragment=renderReceiptPanel(q,o),html=renderChatPanel(q,o);
 assert.doesNotMatch(fragment,/href="#eg/);
 assert.ok(html.length<.8*fragment.length);
 const shapes=new Map();
 const first=html.replace(/<g id="(eg\d+)">([\s\S]*?)<\/g><\/svg>/g,(_,id,shape)=>{
  assert.ok(!shapes.has(id));shapes.set(id,shape);return shape+'</svg>';
 });
 assert.equal(shapes.size,3);
 const expanded=first.replace(/<use href="#(eg\d+)"\/>/g,(_,id)=>shapes.get(id));
 assert.ok(expanded.includes(fragment));
 assert.equal(html.match(/class="trial"/g).length,4);
 assert.equal(html.match(/<details/g).length,4);
 for(const n of [2,3,4,5])assert.ok(html.includes('data-receipt-revision="'+n+'"'));
});
