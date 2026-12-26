import {test} from 'node:test';
import assert from 'node:assert/strict';
import {currentFixture} from './engine.mjs';
import {mortalBody} from './species.mjs';
import {prepareCombat,incomingCombat} from './combat.mjs';
import {otherworldMethods,otherworldPrice} from './otherworld-contact.mjs';
import {personalPaths} from './people-origins.mjs';

// At the delivery boundary, the native planner has already priced the
// application. Verify the same hit before and after exposure to Cinderwake.
function basin(){
 const s=currentFixture('ember-vent');
 s.time=600;s.revision=6;
 const a=s.actors.a;
 a.living=mortalBody('Witness','human');
 Object.assign(a.living.health,{stamina:100,maxStamina:100});
 a.combatCoordinates={location:a.location,x:0,y:0};
 const b=s.actors.b=structuredClone(a);
 b.controller='world';
 b.living.origin='wildlife';b.living.name='Cinderwake';delete b.living.race;
 b.wildlife={species:'species-cinderwake-elemental',anatomy:['core','mantle','arms']};
 b.combatCoordinates.x=1;
 s.actors.c=structuredClone(a);s.actors.c.controller='world';
 s.actors.c.combatCoordinates.y=1;
 return s;
}
function expose(s,path,id='a',subject='b'){
 s.otherworld={[subject]:{openings:{[id]:{path,revision:s.revision,until:s.time+300}}}};
 return s.otherworld[subject].openings[id];
}
function strike(s,[damageKind='kinetic',use={},plans={}]=[],combat={},actorId='a'){
 const t={...use,location:'yard',context:{actorId,cost:1,seconds:3,dc:1,uses:1},
  combat:{kind:'strike',opponent:'b',damageKind,damage:6,tempo:'quick',...(damageKind&&Object.keys(use).length?{scaling:'native'}:{}),...combat}};
 return prepareCombat(s,{actorId,targetId:'contact',intent:'attempt'},t,3,plans);
}

test('individual observations distinguish the registered spirit, living mortal and released echo',()=>{
 const s=basin();
 assert.deepEqual(otherworldMethods(s,'a','b').map(x=>x.path),['ordinary']);
 assert.deepEqual(otherworldMethods(s,'a','c'),[]);
 s.spirits={c:{nature:'shallows',axis:2}};
 assert.equal(otherworldMethods(s,'a','c')[0].seconds,120);
 s.actors.c.location='road';
 assert.deepEqual(otherworldMethods(s,'a','c'),[]);
 s.actors.c.location='yard';
 s.otherworld={c:{released:true}};
 assert.deepEqual(otherworldMethods(s,'a','c'),[]);
 assert.ok(strike(s,[],{opponent:'c'}).reason);
 assert.ok(strike(s,[],{},'c').reason);
 delete s.actors.a.living.health.stamina;
 const m=otherworldMethods(s,'a','b')[0];
 assert.equal(m.stamina,0);assert.equal(m.cost,1);
 assert.equal(otherworldPrice('godhood',1),undefined);
 assert.equal(otherworldPrice('ordinary',1),undefined);
 assert.equal(otherworldPrice('soul',0),undefined);
});

test('mundane knowledge stays personal, expires at contact and never negates a guard',()=>{
 const s=basin(),base=strike(s),ally=strike(s,[],{},'c');
 const x=expose(s,'ordinary');
 const hit=strike(s);
 assert.equal(base.dc-hit.dc,1);
 assert.deepEqual(hit.physical,base.physical);
 assert.deepEqual(strike(s,[],{},'c'),ally);
 assert.equal(strike(s,['magical']).anchorAim,undefined);
 assert.equal(strike(s,[],{opponent:'c'}).anchorAim,undefined);
 x.until=s.time+3;
 assert.deepEqual(strike(s),base);
 x.until++;
 s.targets.brace={location:'yard',combat:{kind:'guard',mode:'brace'}};
 s.actors.b.combatGuard={targetId:'brace',mode:'brace',until:s.time+15,revision:s.revision};
 const braced=strike(s);
 assert.equal(braced.anchorAim.bonus,1);assert.equal(braced.guard,'brace');
 assert.equal(incomingCombat(s,braced,true).onSuccess.damage,4);
 assert.ok(!s.actors.b.combatGuard);
 s.actors.b.combatCoordinates.x=40;
 assert.equal(strike(s).reason,'combat-out-of-reach');
});

function delivery(s,path){
 const row={law:'law',open:[],proofs:['first']};
 s[path==='soul'?'souls':path]={a:row};
 const law={};s[path+'Laws']={law};
 switch(path){
  case 'martial':
   Object.assign(row,{awake:true,depth:{techniques:{palm:{proven:true}}}});
   s.martialTechniques={palm:{vitalCost:8}};
   return ['kinetic',{martialUse:{application:'strike',technique:'palm'}},{technique:{technique:'palm',cost:8,modifier:2}}];
  case 'arcane':
   Object.assign(row,{circle:1,spells:{spark:{proven:true}}});
   s.arcaneSpells={spark:{components:['flame']}};
   Object.assign(law,{principles:{flame:{mu:5,complexity:1}},control:{1:1},throughput:{1:10}});
   return ['magical',{arcaneUse:{spell:'spark',application:'heat'}},{arcaneUse:{spell:'spark',cost:5,modifier:2}}];
  case 'runic':
   row.order=1;
   s.runicSites={lamp:{portable:true,pattern:'light'}};
   s.runicArtifacts={lamp:{proven:true,owner:'a',integrity:100}};
   s.runicPatterns={light:{law:'law',glyphs:['warm'],material:'iron'}};
   Object.assign(law,{glyphs:{warm:{kind:'root',mu:4,load:2}},cores:{},materials:{iron:{durability:100,tolerance:4}}});
   return ['magical',{runicUse:{site:'lamp',application:'warm'}},{runicUse:{site:'lamp',cost:4,charge:0,modifier:1}}];
  case 'soul':
   Object.assign(row,{coherence:100,integrity:100,consciousness:100,resonance:1,refinement:1});
   law.traits={};
   return ['spiritual',{soulAccess:{form:'projection'}},{soulAccess:{su:8,modifier:1}}];
  case 'dimensional':
   s.actors.b.combatCoordinates.x=7;
   Object.assign(row,{anchors:['stone'],study:{fabric:4},integrity:100,strain:0});
   Object.assign(law,{integrity:100,strain:100});
   return ['magical',{dimensionalUse:{anchor:'stone',application:'weave'}},{dimensional:{kind:'weave',modifier:1,sru:5}}];
  case 'transmutation':
   s.actors.b.living.health.hp--;
   Object.assign(row,{study:{},strain:0,form:{kind:'resilience',until:s.time+100}});
   law.strain=100;
   return ['kinetic',{transmutationUse:{application:'metamorphic'}},{transmutation:{metamorph:true,modifier:1,gcu:6,metabolic:2}}];
  case 'covenant':
   Object.assign(row,{study:{harmony:2},strain:0});law.maxStrain=100;
   s.covenant.peer={open:[]};s.covenantPacts={link:{spirit:'peer'}};
   return ['spiritual',{covenantUse:{pact:'link',mode:'embodiment'}},{covenant:{kind:'channel-harmony',consumePermission:true,pactId:'link',cru:18,modifier:2}}];
  case 'mysticism':
   row.vessel=true;
   return ['magical',{mysticismUse:{mode:'manifestation'}},{mysticism:{kind:'use-manifestation',charge:4,modifier:1}}];
 }
}
for(const path of personalPaths)test(path+' observation aids only its own priced delivery through the shared combat planner',()=>{
 const s=basin(),release=delivery(s,path),copy=structuredClone(release);
 const methods=otherworldMethods(s,'a','b');
 assert.deepEqual(methods.map(x=>x.path),['ordinary',path]);
 const method=methods[1];
 assert.ok(method.seconds<methods[0].seconds);
 assert.equal(method.seconds,otherworldPrice(path,method.stage,method.resonant).seconds);
 const base=strike(s,release);
 assert.equal(base.reason,undefined,base.reason);
 const x=expose(s,path);
 const paid=strike(s,release);
 assert.equal(paid.anchorAim.path,path);
 assert.equal(paid.anchorAim.bonus,2+Number(method.resonant));
 assert.equal(base.dc-paid.dc,paid.anchorAim.bonus);
 assert.deepEqual(paid.physical,base.physical);
 assert.deepEqual(paid.offense,base.offense);
 assert.deepEqual(release,copy);
 assert.equal(strike(s).anchorAim,undefined);
 x.path=path==='arcane'?'martial':'arcane';
 assert.deepEqual(strike(s,release),base);
 x.path=path;
 x.until=s.time+3;assert.deepEqual(strike(s,release),base);
});

test('a single paid area cast preserves shares and opposing DCs for every other recipient',()=>{
 const s=basin(),arc=delivery(s,'arcane');
 const area={kind:'area',opponents:['b','c']};
 const quote=()=>strike(s,arc,area);
 const before=quote();
 assert.equal(before.reason,undefined,before.reason);
 expose(s,'arcane');
 const after=quote();
 assert.equal(after.impacts[0].anchorAim.bonus,2);
 assert.equal(after.impacts[0].dc,before.impacts[0].dc-2);
 assert.equal(after.dc,Math.min(...after.impacts.map(x=>x.dc)));
 assert.deepEqual(after.impacts[1],before.impacts[1]);
 assert.deepEqual(after.impacts[0].physical,before.impacts[0].physical);
 assert.deepEqual(after.offense,before.offense);
});

test('a hybrid cannot aim a spell using a different discipline or a mere enrolment',()=>{
 const s=basin(),arc=delivery(s,'arcane'),runes=delivery(s,'runic');
 s.runic.a.order=0;
 expose(s,'runic');
 assert.ok(!otherworldMethods(s,'a','b').some(x=>x.path==='runic'));
 assert.equal(strike(s,arc).anchorAim,undefined);
 assert.equal(strike(s,runes).anchorAim,undefined);
 s.runic.a.order=1;
 assert.equal(strike(s,arc).anchorAim,undefined);
 assert.equal(strike(s,runes).anchorAim.path,'runic');
 const mixed=strike(s,runes,{imbue:'unarmed',requires:['movement','grip']});
 assert.equal(mixed.anchorAim.bonus,2);
 delete s.otherworld;
 const plain=strike(s,runes,{imbue:'unarmed',requires:['movement','grip']});
 assert.equal(plain.dc-mixed.dc,2);
 assert.deepEqual(plain.imbuement,mixed.imbuement);
});

test('recognising a familiar origin shortens the reading, without supplying a free action or a new reserve',()=>{
 const prices=new Set();
 for(const path of personalPaths){
  const low=otherworldPrice(path,1),known=otherworldPrice(path,1,true);
  const high=otherworldPrice(path,15,true),legacy=otherworldPrice(path,15,true,true);
  assert.ok(low.seconds>known.seconds&&known.seconds>=high.seconds&&high.seconds>=24);
  assert.equal(legacy.stamina,0);
  assert.equal(legacy.cost,low.stamina+low.cost);
  assert.ok(legacy.cost>0&&legacy.cost<=4);
  prices.add(JSON.stringify(low));
 }
 assert.equal(prices.size,8);
 assert.equal(otherworldPrice(['arcane'],2),undefined);
 assert.deepEqual(otherworldPrice('ordinary',0,true),otherworldPrice('ordinary',0));
});
