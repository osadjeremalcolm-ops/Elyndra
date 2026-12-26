import test from 'node:test';
import assert from 'node:assert/strict';
import {createStartingWorld} from './starting-world.mjs';
import {resolveCurrent,validate,civilisationContext,worldView} from './engine.mjs';
import {inspectGmContextState} from './bridge.mjs';
import {compactScene} from './gm-turn.mjs';
import {gameplayActionWindows} from './system-windows.mjs';
import {homelandFact,homelandSites} from './homeland-registry.mjs';

const start=()=>createStartingWorld({campaignId:'orchard-seat',playerName:'Kia',region:'valedorn'});
const view=(s,options={})=>inspectGmContextState(s,'gm','a',{peoples:options}).peoples;
const ask=(s,body)=>({campaignId:s.campaignId,rulesVersion:s.rulesVersion,expectedRevision:s.revision,
 requestId:'seat-'+s.revision,...body});
const custom={name:'The Last Sheaf',peoples:['goblin','halfling'],seats:{'valedorn-capital':{
 role:'shared',institution:'Millers of the Lower Stream',anchor:'valedorn-capital',
 custom:'The last sheaf hangs from the mill wheel until all the villages have sent a hand.',
 tension:'Whose hand will the weir keepers count?'}}};
test('The GM can add a shared homeland with a living anchor. A survey confers no knowledge, citizenship or population.',()=>{
 const s=start(),old=structuredClone(s),q=t=>ask(s,{intent:'gm-register',inputs:{culturalHomelands:{sheaf:t}}});
 assert.equal(resolveCurrent(s,q(custom),'player').result.status,'rejected');
 for(const bad of [{peoples:['imaginary']},{peoples:['elf','elf']},{seats:{}},{subjects:['a']},
  {seats:{'valedorn-capital':{...custom.seats['valedorn-capital'],anchor:'lost-place'}}}]){
  assert.equal(resolveCurrent(s,q({...custom,...bad}),'gm').result.status,'rejected');
 }
 assert.deepEqual(s,old);
 const {state:n,result:r}=resolveCurrent(s,q(custom),'gm');
 assert.equal(r.status,'committed',r.reason);validate(n);
 assert.equal(n.time,s.time);assert.deepEqual(n.actors,s.actors);
 assert.deepEqual(n.civilianSettlements,s.civilianSettlements);
 assert.deepEqual(worldView(s,'player','a'),{...worldView(n,'player','a'),revision:s.revision});
 const query={homelands:true},survey=view(n,query).homelands;
 assert.ok(!view(n).homelands);
 assert.throws(()=>inspectGmContextState(n,'player','a',{peoples:query}));
 assert.equal(survey.places.length,new Set(survey.places.map(x=>x.site)).size);
 assert.equal(survey.traditions.find(t=>t.id==='sheaf').recognised,0);
 assert.ok(survey.traditions.find(t=>t.id==='bread-ferry').seats.length>1);
 assert.ok(!JSON.stringify(compactScene(n,'a',{scene:'dialogue'})).includes(custom.name));
 const duplicate=ask(n,{intent:'gm-register',inputs:q(custom).inputs});
 assert.equal(resolveCurrent(n,duplicate,'gm').result.status,'rejected');
});

test('A visitor can carry a local practice to another estate only by consent. A seasonal seat lapses unless the visiting table adopts it.',()=>{
 let s=start();
 const key='orchard-weights',capital=s.actors.a.location,place='aurevane-estate',guest='a';
 const find=(id,kind,k,path)=>civilisationContext(s,id).options.find(o=>o.kind===kind&&(!k||o.subject===k)&&o.path===path);
 const doIt=(id,kind,k,path)=>{
  const move=kind==='move',o=move?{targetId:k}:find(id,kind,k,path);
  assert.ok(o,[id,kind,k,path].join(' '));
  const q=ask(s,{actorId:id,targetId:o.targetId,intent:move?'move':'attempt'}),who=id==='a'?'player':'gm';
  const {state:n,result:r}=resolveCurrent(s,q,who);
  assert.equal(r.status,'committed',r.reason);
  if(!move){
   assert.equal(r.roll,null);assert.equal(n.time-s.time,o.seconds);
   assert.equal(r.staminaDelta??0,-o.stamina||0);
   assert.match(JSON.stringify(gameplayActionWindows(r).windows),/Civic life|Local history|Homeland|Recognition|Workshop/);
  }
  s=n;return q;
 };
 const sign=id=>{doIt(id,'hearth-read');doIt(id,'hearth-sign')};
 const visit=id=>doIt(id,'homeland-visit',key);
 const known=homelandFact(capital,key),stale=find(guest,'homeland-visit',key);
 assert.ok(!find(guest,'belong-ask',key));
 const q=visit(guest);
 assert.deepEqual(resolveCurrent(s,q,'player').result,s.history[q.requestId].result);
 assert.equal(resolveCurrent(s,ask(s,{actorId:guest,intent:'attempt',targetId:stale.targetId}),'player').result.status,'rejected');
 assert.equal(s.actors[guest].knowledge.filter(k=>k===known).length,1);
 sign(guest);
 const npc='power-graincompact-leader';
 assert.ok(!s.actors[npc].knowledge.includes(known));visit(npc);sign(npc);
 doIt(guest,'belong-ask',key);
 doIt(npc,'belong-vouch',guest,key);
 doIt(guest,'belong-accept',key);
 const roll=()=>view(s,{homelands:true}).homelands.traditions.find(t=>t.id===key);
 assert.equal(roll().recognised,1);
 doIt(guest,'workshop-prepare',key,'ordinary');
 doIt(npc,'workshop-attend',key,'ordinary');
 doIt(guest,'belong-dissent',key);assert.equal(roll().dissenting,1);
 doIt(guest,'belong-return',key);
 doIt(guest,'move','road-aurevane');
 assert.equal(s.actors[guest].location,place);
 const local=()=>homelandSites(s,place).find(t=>t.id===key);
 // A portable historical copy is evidence of a foreign practice. It
 // neither opens a seat nor admits its local reader.
 doIt(guest,'memory-deposit',known);
 doIt('aurevane-head','memory-consult');
 assert.ok(!find('aurevane-head','belong-ask',key));
 assert.ok(!local());doIt(guest,'homeland-offer',key);
 assert.ok(!local()&&!find(guest,'homeland-host',guest,key));
 const host='aurevane-heir';sign(host);
 doIt(host,'homeland-decline',guest,key);
 assert.ok(!local());
 doIt(guest,'homeland-offer',key);doIt(host,'homeland-host',guest,key);
 const seasonal=structuredClone(s);
 assert.equal(local().role,'diaspora');assert.equal(local().from,capital);
 assert.ok(!find(host,'homeland-endow',key));
 const until=local().until;
 s.time=until-420;assert.ok(!find(host,'homeland-visit',key));
 s.time=until;assert.ok(local().dormant);assert.ok(!find(host,'workshop-prepare',key,'ordinary'));
 s=seasonal;
 visit(host);visit(guest);
 doIt(host,'hearth-host');doIt(guest,'hearth-read');doIt(guest,'hearth-visit',host);
 doIt(guest,'hearth-propose',host);doIt(host,'hearth-second',guest);
 doIt(host,'homeland-endow',key);doIt(guest,'belong-leave',key);
 assert.ok(!local().until);assert.equal(roll().recognised,0);
 assert.equal(s.civilHomes.homes[guest].site,capital);
 const saved=JSON.parse(JSON.stringify(s));validate(saved);
 saved.culturalTerritories.seats[place][key].host=guest;
 assert.throws(()=>validate(saved),/cultural territory/);
});
