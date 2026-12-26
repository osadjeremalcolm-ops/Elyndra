import test from 'node:test';
import assert from 'node:assert/strict';
import {civicHomes,settleHome,validateHomes} from './civilisation-homes.mjs';
import {civilisationAtlas} from './civilisation-atlas.mjs';
import {civicScene,civilisationContext,civicPlan} from './civilisation.mjs';
import {cultureContext} from './people-cultures.mjs';

function district(){
 const person=(location)=>({location,knowledge:[],mana:80,living:{origin:'mortal',name:'Guide',race:'human',
  health:{hp:100,stamina:100,injuries:[]}}});
 return {time:80,revision:5,actors:{a:person('hill'),b:person('ford'),c:person('ford'),d:person('ford')},
  world:{facts:{},entities:{hill:{kind:'city',name:'Windholm Ward',links:[]},
   ford:{kind:'village',name:'Stoneridge Crossing',links:[]},ruin:{kind:'ruin',name:'A ruin',links:[]}}},
  targets:{},geopolitics:{annals:{}}};
}
const pick=(s,id,k,path)=>civicHomes(s,id).options.find(o=>o.kind==='hearth-'+k&&o.path===path);
function act(s,history,id,k,path){
 const o=pick(s,id,k,path);
 assert.ok(o,k+' for '+id);
 const revision=++s.revision,actor=s.actors[id];
 s.time+=o.seconds;actor.living.health.stamina-=o.stamina;
 const targetId='action-'+revision;
 s.targets[targetId]={location:actor.location};
 const row={...o,actorId:id,at:s.time,targetId};
 const civic={...row,...settleHome(s,row)};
 history.push({revision,civic,success:true,roll:null,manaDelta:0,elapsed:o.seconds,staminaDelta:-o.stamina,
  discovery:{learned:civic.learned??[]}});
 validateHomes(s,history);
 return civic;
}
function sign(s,h,id){act(s,h,id,'read');act(s,h,id,'sign');}
function visit(s,h){
 sign(s,h,'a');sign(s,h,'b');
 s.actors.a.location='ford';
 act(s,h,'a','read');act(s,h,'b','host');act(s,h,'a','visit');
}

test('Home, presence and first registration stay separate through travel and deliberate resettlement',()=>{
 const s=district(),h=[];sign(s,h,'a');sign(s,h,'b');
 s.actors.a.location='ford';
 assert.equal(civilisationAtlas(s,'b').local.namedHomes.visitors,1);
 assert.ok(!pick(s,'a','move'));
 act(s,h,'a','read');act(s,h,'a','leave');
 assert.ok(!pick(s,'a','sign'));
 act(s,h,'b','host');
 const prompt=civicScene(s,'a').civicLife.invitations[0];
 assert.ok(civicPlan(s,{actorId:'a',intent:prompt.intent,targetId:prompt.targetId}));
 act(s,h,'a','visit');
 assert.ok(!pick(s,'c','visit'));
 act(s,h,'a','move');
 assert.deepEqual(civilisationAtlas(s,'a').local.namedHomes,{registered:2,visitors:0,newcomers:1,away:0});
 assert.equal(s.civilHomes.homes.a.first,'hill');
 assert.equal(s.actors.a.location,'ford');
 s.actors.a.location='ruin';
 assert.equal(civilisationAtlas(s,'b').local.namedHomes.away,1);
 assert.ok(!pick(s,'a','read'));
 validateHomes(s,h);
});
test('A visiting table needs two distinct willing people and becomes a durable local cultural source',()=>{
 const s=district(),h=[];visit(s,h);
 act(s,h,'a','propose');
 assert.ok(!pick(s,'a','second')&&!pick(s,'c','second'));
 s.actors.a.location='hill';
 assert.ok(!pick(s,'b','second'));
 s.actors.a.location='ford';
 act(s,h,'b','decline');
 assert.deepEqual(s.civilHomes.houses,{});
 act(s,h,'a','propose');act(s,h,'a','cancel');
 assert.ok(!pick(s,'b','second'));
 act(s,h,'a','propose');const x=act(s,h,'b','second');
 assert.equal(s.actors.c.knowledge.length,0);
 const t=civilisationAtlas(s,'b').institutions.find(x=>x.grounds.includes('visiting-table'));
 assert.equal(t.from,'hill');
 assert.equal(s.world.entities[t.id].kind,'community');
 assert.ok(!pick(s,'a','propose'));
 act(s,h,'a','leave');act(s,h,'b','leave');
 act(s,h,'c','learn');
 assert.ok(cultureContext(s,'c').accounts.some(y=>y.facts.includes(x.learned[0])));
 assert.ok(!pick(s,'c','learn'));
 s.world.facts[x.learned[0]].text='A false treaty';
 assert.throws(()=>validateHomes(s,h));
});
test('Every attained path can offer a public demonstration. Nobody inherits a new discipline or stage',()=>{
 for(const path of ['martial','arcane','soul','runic','dimensional','covenant','mysticism','transmutation']){
  const s=district(),h=[];sign(s,h,'b');
  const key=path==='soul'?'souls':path;
  assert.ok(!pick(s,'b','host',path));
  s[key]={b:{proofs:['flesh'],order:1,circle:1}};
  const before=structuredClone(s[key]);act(s,h,'b','host');
  s.time+=86400;
  assert.ok(!pick(s,'c','visit'));
  act(s,h,'b','host',path);
  const x=act(s,h,'c','visit');
  assert.match(x.learned[0],/^fact-culture-rounds-/);
  assert.ok(!s.actors.d.knowledge.length);
  assert.deepEqual(s[key],before);
  assert.ok(!pick(s,'d','visit'));
 }
});
test('An invitation respects fear, revocation, expiry and shared actor availability',()=>{
 const s=district(),h=[];sign(s,h,'b');act(s,h,'b','host');
 s.actors.b.agency={relationships:{c:{fear:80}},memory:[]};
 assert.ok(!pick(s,'c','visit')&&pick(s,'d','visit'));
 act(s,h,'b','close');assert.ok(!pick(s,'d','visit'));
 act(s,h,'b','host');s.time+=86400-170;
 assert.ok(!pick(s,'d','visit'));
 s.time+=200;act(s,h,'b','host');act(s,h,'d','visit');
 s.actors.d.possession={};
 assert.deepEqual(civilisationContext(s,'d').options,[]);
 delete s.actors.d.possession;
 s.actors.b.living.health.hp=0;
 assert.ok(!civicHomes(s,'d').roll.welcomeUntil);
 validateHomes(s,h);
});
test('A welcome remains visible to the last moment, but cannot authorise an action that would outlast it',()=>{
 const s=district(),h=[];visit(s,h);
 s.time+=86399;
 assert.equal(civicScene(s,'a').civicLife.guidedUntil,s.time+1);
 assert.equal(pick(s,'a','move'),undefined);
 s.time++;
 assert.equal(civicHomes(s,'a').roll.welcomeUntil,undefined);
 s.civilianSettlements={stores:{location:'ford',resident:0,displaced:0}};
 assert.ok(pick(s,'c','read'));
});
