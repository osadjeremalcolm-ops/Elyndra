import test from 'node:test';
import assert from 'node:assert/strict';
import {livingHistory,knownHistory} from './living-history.mjs';
import {civilBirth,transferCohorts} from './population-cohorts.mjs';
import {createStartingWorld} from './starting-world.mjs';
import {civilisationContext,resolveCurrent,validate} from './engine.mjs';
import {inspectGmContextState} from './bridge.mjs';
import {civilianPressureAt} from './civilian-economy.mjs';

const record=(revision,x)=>({result:{revision,status:'committed',success:true,...x}});
function valley(){
 const actor=()=>({location:'ford',knowledge:[]});
 return {time:80,actors:{a:actor(),b:actor()},world:{entities:{ford:{name:'The Ford',kind:'village'},
  hill:{name:'Hill Gate',kind:'town'}},facts:{}},history:{}};
}
test('One accepted transfer has one issue, a dated arrival and no unlearned office information',()=>{
 const s=valley();
 s.geopolitics={annals:{
  seal:{kind:'succession',location:'hill',at:60,revision:4,from:'court',copies:{ford:100}},
  ground:{kind:'growth',location:'hill',at:60,revision:4}}};
 s.world.facts.seal={kind:'fact',text:'A new head took office at Hill Gate.'};
 s.history.offer=record(3,{political:{kind:'nominate-successor',org:'court',successor:'heir'}});
 s.history.accept=record(4,{political:{kind:'accept-succession',org:'court',successor:'heir',predecessor:'regent',at:60}});
 s.actors.a.knowledge.push('seal');
 assert.deepEqual(livingHistory(s,'ford').events,[]);
 assert.deepEqual(knownHistory(s,'a'),[]);
 const issues=livingHistory(s).events;
 assert.equal(issues.length,2);
 assert.equal(issues.find(e=>e.kind==='succession').successor,'heir');
 assert.equal(issues[0].arrivals,undefined);
 s.time=100;
 const local=livingHistory(s,'ford').events;
 assert.equal(local.length,1);
 assert.equal(local[0].at,60);assert.equal(local[0].arrivedAt,100);
 assert.equal(local[0].site,'hill');
 assert.deepEqual(knownHistory(s,'b'),[]);
 assert.deepEqual(knownHistory(s,'a'),[{kind:'Public record',text:s.world.facts.seal.text,at:60,standing:'fact'}]);
 local[0].arrivals.ford=0;
 assert.equal(s.geopolitics.annals.seal.copies.ford,100);
});

test('A compared telling keeps its original uncertainty. No private account travels to another reader',()=>{
 const s=valley();
 s.world.facts.voice={kind:'belief',text:'The last boat may have sailed before the frost.'};
 s.world.facts.lease={kind:'belief',text:'Private details of the original account.'};
 const v={source:'lease',fact:'voice',student:'a',teller:'b',at:20,revision:2,depth:1,
  path:'covenant',site:'ford',origin:'hill'};
 s.generationLines={heard:{a:{lease:v}},requests:{}};
 s.actors.a.knowledge.push('voice');
 s.history.heard=record(2,{civic:{actorId:'a',kind:'generation-hear',subject:'b',at:20,location:'ford'}});
 assert.deepEqual(knownHistory(s,'b'),[]);
 assert.deepEqual(knownHistory(s,'a','hill'),[]);
 assert.deepEqual(knownHistory(s,'a'),[{kind:'Retelling',text:s.world.facts.voice.text,standing:'belief',at:20}]);
 s.actors.a.location='hill';
 assert.deepEqual(knownHistory(s,'a'),[]);
 s.actors.a.knowledge.push('lease');
 Object.assign(v,{checkedAt:60,checkedRevision:5});
 s.history.checked=record(5,{civic:{kind:'generation-compare',actorId:'a',subject:'lease',location:'hill',at:60}});
 const events=livingHistory(s).events;
 assert.deepEqual(events.map(x=>x.kind),['generation-hear','generation-compare']);
 assert.ok(events.every(x=>x.source==='lease'&&x.standing==='belief'&&x.path==='covenant'));
 assert.deepEqual(knownHistory(s,'a'),[{kind:'Retelling',text:s.world.facts.voice.text,standing:'belief',at:60,checked:true}]);
 s.actors.a.possession={};assert.deepEqual(knownHistory(s,'a'),[]);
});

test('Migration remains one event after the same road reopens. Roll growth and named lives have distinct evidence',()=>{
 const s=valley(),ward=location=>({location,resident:80,allocated:0,displaced:0,stability:77,infrastructure:89});
 s.civilianSettlements={valley:ward('ford'),summit:ward('hill')};
 s.populationOrigins={b:{kind:'birth',location:'ford',revision:2,time:10}};
 const w=s.civilianSettlements.valley,d=s.civilianSettlements.summit;
 civilBirth(w,0,2);w.resident+=2;
 for(const rev of [3,6]){
  transferCohorts(s,'valley','summit','resident',3);w.resident-=3;d.resident+=3;
  s.history[rev]=record(rev,{civic:{kind:'migration-dispatch',actorId:'a',subject:'road',location:'ford',
   origin:'valley',destination:'summit',count:3,cohort:'resident',at:rev*10}});
 }
 const {events,districts}=livingHistory(s);
 assert.deepEqual(events.map(e=>e.kind),['birth','migration-dispatch','migration-dispatch']);
 assert.equal(districts[0].change.born,2);assert.equal(districts[0].change.departed,6);
 assert.equal(districts[1].change.arrived,6);
 assert.equal(livingHistory(s,'hill').events.length,2);
 assert.equal(districts.reduce((n,x)=>n+x.roll,0),162);
});

test('The GM sees actual preparations and subsequent pressure. A scene or a repeated request cannot spend shelter places',()=>{
 const initial=createStartingWorld({campaignId:'history-of-the-gate',playerName:'Kai',region:'dravaryn'});
 const id='dravaryn-ruler',site=initial.actors[id].location;
 const o=civilisationContext(initial,id).options.find(o=>o.kind==='recovery-prepare'&&o.path==='ordinary');
 assert.ok(o);
 const q={campaignId:initial.campaignId,rulesVersion:initial.rulesVersion,expectedRevision:initial.revision,
  actorId:id,targetId:o.targetId,intent:'attempt',requestId:'shelter-at-the-gate'};
 const {state:s,result:r}=resolveCurrent(initial,q,'gm');
 assert.equal(r.status,'committed',r.reason);
 assert.deepEqual(resolveCurrent(s,q,'gm').result,r);
 const survey=role=>inspectGmContextState(s,role,'a',{peoples:{history:true}}).peoples.history;
 const before=structuredClone(s);
 const report=survey('gm');
 const localView=inspectGmContextState(s,'gm','a',{peoples:{history:'local'}}).peoples.history;
 assert.deepEqual(localView,livingHistory(s,site));
 assert.ok(localView.districts.every(d=>d.site===site));
 assert.throws(()=>inspectGmContextState(s,'gm','a',{peoples:{history:'all'}}));
 assert.deepEqual(s,before);validate(s);
 assert.throws(()=>survey('player'));
 assert.ok(report.earlier.some(x=>x.id==='first-empire'));
 const preparation=report.events.filter(e=>e.kind==='recovery-prepare');
 assert.equal(preparation.length,1);
 assert.equal(preparation[0].actor,id);
 assert.equal(report.districts.find(d=>d.site===site).shelter.available,o.capacity);
 assert.deepEqual(knownHistory(s,'a'),[]);
 // Reuse the actual pressure owner to exercise all three receipt shapes.
 const c=s.civilianSettlements[o.subject];
 for(const type of ['military','techniqueUse','arcaneCultivation']){
  s.time++;s.revision++;
  const hit=civilianPressureAt(s,site,2);
  s.history[type]=record(s.revision,{[type]:type==='military'?{civilian:hit}:{terrainEffect:{civilian:[hit]}}});
 }
 const local=livingHistory(s,site),after=local.districts.find(v=>v.id===o.subject);
 const hits=local.events.filter(e=>e.kind==='pressure');
 assert.equal(hits.length,3);
 assert.equal(after.displaced,c.displaced);
 assert.equal(after.shelter.sheltered,hits.reduce((n,e)=>n+(e.sheltered??0),0));
 s.time=o.until;
 const expired=livingHistory(s,site).districts[0].shelter;
 assert.equal(expired.available,0);assert.equal(expired.expired,true);
 assert.equal(expired.sheltered,after.shelter.sheltered);
});

test('A checked source can explain a later preparation without releasing another reader’s notes',()=>{
 const s=valley(),site='ford',fact='notes';
 s.actors.a.knowledge=[fact,'older','marker','edition'];
 s.actors.b.knowledge=['other'];
 s.world.facts={older:{kind:'fact',text:'The first crossing'},edition:{kind:'fact',text:'Corrected ferry tolls'},
  notes:{kind:'fact',text:'The stair width changes halfway up.'},other:{kind:'fact',text:'Unshared observations'},
  marker:{kind:'belief',text:'The ferry was said to rise in winter.'}};
 s.civilMemory={copies:{older:{place:site,at:10}}};
 s.warMemories={memorials:{marker:{site,at:20}}};
 s.nationalArchives={editions:{lease:{fact:'edition',location:site,revision:3,form:'runic'}},
  readers:{a:{lease:{at:30,location:site}}}};
 s.legacyInquiry={studies:{a:{notes:{site,checkedAt:40,checkedBy:'b',peerPath:'martial',corroboration:'comparison'}}}};
 s.history.pair=record(4,{civic:{actorId:'a',kind:'inquiry-check',subject:'stairs',fact,location:site,at:40,path:'runic'}});
 s.history.plan=record(5,{civic:{actorId:'a',kind:'recovery-prepare',subject:'ward',location:site,at:60,path:'runic',
  lesson:{kind:'inquiry',revision:4},capacity:10}});
 const events=livingHistory(s,site).events;
 assert.equal(events[1].lesson.revision,events[0].revision);
 assert.equal(events[0].peerPath,'martial');
 const cues=knownHistory(s,'a');
 assert.deepEqual(cues.map(x=>x.kind),['Compared notes','Checked edition','Memorial']);
 assert.doesNotMatch(JSON.stringify(cues),/Unshared|martial|first crossing/);
 assert.deepEqual(knownHistory(s,'b'),[]);
});
