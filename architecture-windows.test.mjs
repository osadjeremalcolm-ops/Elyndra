import {test} from 'node:test';
import assert from 'node:assert/strict';
import {actionWindows,contextualWindows} from './system-windows.mjs';
import {renderGameplay} from './gameplay-renderer.mjs';

test('a local building record groups paid shifts, dependencies and operating condition without disclosing private IDs',()=>{
 const site={location:'private-location',owner:'private-owner',name:'Reed Isle',units:20,built:4,planned:8,fee:20,rooms:[
  {name:'<Quay>',service:'works',units:4,completed:4,shifts:4,status:'damaged',integrity:{remaining:15,maximum:20},access:'public',quality:83,grade:3,item:'private-item'},
  {name:'Salt Hall',service:'market',units:4,completed:1,shifts:4,status:'building',seconds:3600,available:false,materials:[{name:'Oak beam',quantity:3}],requires:['<Quay>'],access:'private',targetId:'private-target'}
 ]};
 const v={revision:10,time:600,location:site.location,facilities:[{item:'private-item',name:'<Quay>',location:site.location,gradeName:'Rare',qualityGrade:4}],architecture:[site,{...site,name:'Remote island',location:'other'}]};
 const before=structuredClone(v),records=['architecture'];
 const status=contextualWindows(v,{records}),[p]=status.windows;
 assert.equal(p.kind,'architecture');assert.equal(p.rows[0].value,'40 m² built · 80 m² planned · 200 m² total');
 assert.deepEqual(p.sections.map(x=>x.title),['<Quay> · Damaged','Salt Hall · Under construction']);
 const html=renderGameplay({revision:10,status});
 assert.match(html,/&lt;Quay&gt;/);assert.match(html,/3 × Oak beam/);
 assert.match(html,/15 \/ 20/);assert.match(html,/1 \/ 4/);assert.match(html,/1 h/);
 assert.doesNotMatch(html,/<Quay>|private-|Remote island/);
 assert.match(html,/Rare/);assert.match(html,/Unavailable/);assert.equal(p.rows[1].value,20);
 assert.deepEqual(contextualWindows(v,{scene:'workshop'}).windows,[p]);
 assert.deepEqual(contextualWindows(v,{scene:'workshop',hidden:records}).windows,[]);
 for(const scene of ['workshop','exploration','administration'])assert.ok(contextualWindows(v,{scene}).windows.some(x=>x.kind==='architecture'));
 for(const opts of [{},{scene:'dialogue'},{records:['personal']},{records,hidden:records}])
  assert.doesNotMatch(JSON.stringify(contextualWindows(v,opts)),/Reed Isle|Salt Hall/);
 assert.deepEqual(contextualWindows({...v,location:'elsewhere'},{records}).windows,[]);
 assert.deepEqual(v,before);
});

test('housing places are included in total capacity and the rest bonus in total recovery',()=>{
 const community={district:'Reed Isle',capacity:103,improvements:{},architecture:{places:3,markets:1,improvements:1}};
 const [settlement]=contextualWindows({revision:2,time:0},{community,records:['settlement']}).windows;
 assert.equal(settlement.rows.find(x=>x.label==='Housing places').value,103);
 assert.equal(settlement.rows.find(x=>x.label==='From public housing').value,3);
 const [rest]=actionWindows({status:'committed',success:true,staminaDelta:25,health:{quarters:{item:'private-id',name:'Pine Lodge',stamina:5}}}).windows;
 assert.deepEqual(rest.rows,[{label:'Stamina',value:'+25'},{label:'From Pine Lodge',value:5,unit:'stamina included'}]);
});

test('confirmed construction receipts distinguish attempts, shifts and finished rooms',()=>{
 for(const [success,built,title] of [[false,false,'Construction setback'],[true,false,'Construction progress'],[true,true,'Construction completed']]){
  const architecture={site:'Reed Isle',name:'Pine Lodge',service:'quarters',units:8,completed:built?8:5,shifts:8,built};
  const inventory={kind:'craft',items:{timber:-2},architecture,...(built?{creation:{facility:{location:'private-location'},item:'private-item',design:'private-design',quality:88}}:{})};
  const record=actionWindows({status:'committed',success,inventory}).windows.find(x=>x.kind==='inventory-change');
  assert.equal(record.title,title);assert.match(JSON.stringify(record),/Pine Lodge/);
  assert.equal(record.rows.find(x=>x.label==='Shifts completed').value,built?'8 / 8':'5 / 8');
  assert.equal(record.rows.find(x=>x.label==='timber').value,'-2');
  assert.doesNotMatch(JSON.stringify(record),/private-/);
 }
});
