import {test} from 'node:test';
import assert from 'node:assert/strict';
import {renderChatPanel,renderReceiptPanel} from './gameplay-renderer.mjs';

const row=(label,value)=>({label,value});
const receipt=(...windows)=>({status:'confirmed',steps:[{status:'committed',playerReceipt:true,
 receiptRevision:11,action:{revision:11,windows}}]});
const options={panel:'receipt',afterReceiptRevision:10};
const styles=html=>[...html.matchAll(/<style>(.*?)<\/style>/gs)].map(m=>m[1]).join('');

test('compact receipts retain the scoped check, disclosure states and exact public terms',()=>{
 const source=receipt({kind:'skill-check',title:'Balance',practice:{skill:'balance',current:4,next:8},
  rows:[row('balance','5 -1 = 4 vs 14'),row('Outcome','loss · strong'),row('Practice','+2'),
   row('Method','<i class="lineage">public & escaped</i>')]});
 const html=renderChatPanel(source,options),css=styles(html);
 assert.ok(html.includes(renderReceiptPanel(source,options)));
 assert.match(html,/class="verdict loss">Failure.*class="gauge".*<details.*5 -1 = 4 vs 14.*&lt;i class=/s);
 for(const rule of ['.record .trial .poly b','.record .verdict.loss','.record .gauge i',
  '.record-detail>summary:focus-visible','.record-detail[open]>summary:after','.record-detail summary:hover'])
  assert.ok(css.includes('.elyndra-receipt '+rule),rule);
 assert.doesNotMatch(css,/\.lineage|\.cost|\.measure|\.profile|\.attainment|@media[^{]+\{\}/);
 assert.equal(renderChatPanel(source,{...options,afterReceiptRevision:11}),'');
});

test('style selection covers the entire batch, nested media rules and closed record pages',()=>{
 const cost={kind:'action',title:'Action resolved',rows:[row('Stamina','-1')]};
 const family={kind:'family',title:'Family',lineage:{nodes:['A','B','C'].map(id=>({id,name:id})),
  edges:['A','B'].map(from=>({from,to:'C',kind:'parent'}))},meters:[{label:'Affinity',current:1,maximum:2}]};
 const html=renderChatPanel(receipt(cost,family),options);
 assert.match(styles(html),/@media\(max-width:420px\)\{[^@]*\.elyndra-receipt \.record \.cost dt:before/);
 assert.match(styles(html),/\.record\[data-kind="action"\]:has\(\.cost\)/);
 assert.match(styles(html),/\.measure meter::-webkit-meter-optimum-value/);
 assert.doesNotMatch(styles(html),/\.trial|skill-check/);
 const status={windows:[{kind:'character',title:'Traveller',rows:[row('Name','C')]},family],
  personalRecord:{sections:[{title:'Identity',records:['character']},{title:'Family',records:['family']}]}};
 const profile=renderChatPanel({status},{panel:'records'});
 assert.match(styles(profile),/input:focus-visible\+label/);
 assert.match(styles(profile),/input:nth-of-type\(2\):checked~\.profile-body \.profile-leaf:nth-child\(2\)/);
 assert.match(styles(profile),/@media\(max-width:480px\)\{[^@]*\.lineage \.pair strong:nth-child\(-n\+2\)/);
 assert.match(profile,/<strong>A<\/strong><strong>B<\/strong><span>Parents of<\/span><strong>C<\/strong>/);
});

test('each self-contained scene has its own complete illustration and native controls',()=>{
 for(const seal of ['academy','martial','festival','forge']){
  const html=renderChatPanel({locationName:'Ward',date:{hour:20,minute:20}},
   {panel:'scene',seal,sections:[{title:'Terms',rows:[row('Fee',2)]}]});
  const ids=[...html.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]);
  assert.equal(new Set(ids).size,ids.length);
  for(const [,id] of html.matchAll(/(?:href="|url\()#([\w-]+)/g))assert.ok(ids.includes(id),id);
  assert.equal(ids.includes('ev-lamp'),seal==='festival');
  assert.equal(ids.includes('ev-roof'),seal==='festival'||seal==='martial');
  assert.match(styles(html),/\.ely details\[open\] summary/);
  assert.match(html,/<details><summary>Terms<\/summary>/);
  assert.doesNotMatch(html,/<script|https?:/);
 }
});
