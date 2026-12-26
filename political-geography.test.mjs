import {test} from 'node:test';
import assert from 'node:assert/strict';
import {currentFixture,resolveCurrent,validate} from './engine.mjs';
import {ordinaryHuman} from './living-actor.mjs';
import {jurisdictionView,jurisdictionAt,provinceAt,crossingView,borderNeighbours,validateGeography} from './political-geography.mjs';
import {gmContext} from './world-registry.mjs';
import {compactScene} from './gm-turn.mjs';
import {lockedGameplayOperation} from './gameplay.mjs';

const map=()=>({version:1,provinces:{
 march:{name:'East March',sovereign:'crown',seat:'yard',locations:['yard','farm']},
 manor:{kind:'estate',name:'Linden Manor',sovereign:'crown',administration:'house',seat:'hall',locations:['hall']},
 haven:{kind:'city-state',name:'Haven',sovereign:'council',seat:'port',locations:['port']}
},unclaimed:['field']});
const request=(s,p)=>({campaignId:s.campaignId,rulesVersion:s.rulesVersion,expectedRevision:s.revision,
 requestId:'land-'+s.revision,intent:'gm-register',inputs:{politicalGeography:p}});
function world(){
 const s=currentFixture();s.actors.a.living=ordinaryHuman('Walker');
 const place=(kind,name)=>({kind,name,summary:name,links:[],revision:0});
 s.world={gm:'gm',facts:{},entities:{yard:place('city','Town'),farm:place('village','Farm'),port:place('city','The Docks'),
  hall:place('estate','Hall'),field:place('wilderness','Field'),crown:place('kingdom','The Crown'),
  house:place('noble-house','House Linden'),council:place('council','Haven Council')}};
 s.organisations=Object.fromEntries(['crown','house','council'].map(k=>[k,{entryRole:'clerk',roles:{
  clerk:{title:'Clerk',rank:0,permissions:[]},chair:{title:'Chair',rank:1,permissions:['appoint']}},
  members:{a:{role:'chair',joinedAt:0,standing:0}},objectives:{},open:true}]));
 s.economy={currencyUnit:'copper',balances:{a:1,crown:4,house:3,council:7},professions:{}};
 const route=(location,to)=>({location,progress:0,travel:{to,seconds:100,cost:0,requires:['walk']}});
 Object.assign(s.targets,{path:route('yard','port'),lane:route('hall','yard')});
 validate(s);return s;
}
function register(s,x=map()){
 const q=request(s,x),r=resolveCurrent(s,q,'gm');
 assert.equal(r.result.status,'committed',r.result.reason+' '+r.result.detail);
 const n=JSON.parse(JSON.stringify(r.state));validate(n);
 assert.equal(resolveCurrent(n,q,'gm').state,n);
 assert.equal(n.time,s.time);assert.deepEqual(n.actors,s.actors);assert.deepEqual(n.organisations,s.organisations);
 return n;
}
test('the survey is optional, GM-only and additive without economic expansion or a calendar',()=>{
 const s=world(),q=request(s,map());
 assert.equal(resolveCurrent(s,q,'player').state,s);
 assert.equal(jurisdictionView(s,'a'),undefined);
 assert.equal(crossingView(s,'yard','port'),undefined);
 const n=register(s);
 assert.equal(gmContext(n,'gm','a').jurisdiction.province,'march');
 assert.deepEqual(n.politicalGeography,{...map(),orders:{}});
 const c=register(n,{version:1,extend:{march:['field']}});
 assert.equal(provinceAt(c,'field'),'march');assert.deepEqual(c.politicalGeography.unclaimed,[]);
 assert.deepEqual(n.politicalGeography.unclaimed,['field']);
 for(const p of [map(),{version:1,extend:{march:['port']}},{version:1,extend:{missing:['field']}},{version:1,unclaimed:['hall']}])
  assert.equal(resolveCurrent(n,request(n,p),'gm').state,n);
});
test('invalid claims, non-places, forged enforcement and cross-world provinces fail atomically',()=>{
 const s=world();
 for(const f of [
  p=>p.provinces.march.locations.push('farm'),p=>p.provinces.manor.sovereign='unknown',
  p=>p.provinces.manor.administration='yard',p=>p.provinces.haven.seat='yard',
  p=>p.provinces.haven.name='',p=>p.unclaimed.push('constructor'),p=>p.unclaimed.push('crown'),
  p=>p.provinces.march.kind='empire',p=>p.orders={},p=>p.version=2,p=>p.unclaimed.push('port'),
  p=>p.provinces.constructor=p.provinces.manor,p=>p.provinces.march.tax=10]){
  const x=map();f(x);
  const r=resolveCurrent(s,request(s,x),'gm');assert.equal(r.state,s);assert.equal(r.result.status,'rejected');
 }
 assert.equal(s.politicalGeography,undefined);
 const n=register(s);n.worldScopes={east:{kind:'region',parent:'first',locations:['yard']},west:{kind:'region',parent:'other',locations:['farm']}};
 assert.throws(()=>validateGeography(n),/physical worlds/);
});
test('civil title survives a change of effective power and does not create a border between friendly provinces',()=>{
 const n=register(world());
 assert.equal(crossingView(n,'yard','farm').kind,'domestic');
 assert.equal(crossingView(n,'yard','hall').kind,'provincial');
 assert.equal(crossingView(n,'yard','port').kind,'international');
 assert.equal(crossingView(n,'port','field').kind,'frontier');
 assert.equal(jurisdictionAt(n,'hall').administration,'house');
 n.militaryFronts={siege:{location:'hall',owner:'council'}};
 assert.equal(crossingView(n,'yard','hall').kind,'occupation');
 assert.equal(jurisdictionAt(n,'hall').controller,'council');
 assert.equal(jurisdictionAt(n,'hall').sovereign,'crown');
 n.militaryFronts.siege.owner='house';
 assert.equal(jurisdictionAt(n,'hall').occupied,false);
 assert.equal(crossingView(n,'yard','hall').kind,'provincial');
});
test('only a public directed road establishes neighbours, and later residents see the current jurisdiction',()=>{
 const n=register(world());
 assert.deepEqual(borderNeighbours(n,'haven'),['march']);
 assert.deepEqual(borderNeighbours(n,'march'),[]);
 n.targets.path.secret=true;assert.deepEqual(borderNeighbours(n,'haven'),[]);
 delete n.targets.path.secret;n.targets.path.travel.knowledge='hidden';
 assert.deepEqual(borderNeighbours(n,'haven'),[]);
 n.actors.extra={...structuredClone(n.actors.a),location:'field',controller:'world'};
 assert.deepEqual(jurisdictionView(n,'extra'),{kind:'unassigned'});
 n.actors.extra.location='hall';const v=jurisdictionView(n,'extra');
 assert.equal(v.administration,'House Linden');assert.equal(v.sovereign,'The Crown');
 n.justiceLaws={code:{fact:'charter',jurisdiction:'house',location:'hall'}};
 assert.equal(jurisdictionView(n,'extra').courts,undefined);
 n.actors.extra.knowledge.push('charter');
 assert.deepEqual(jurisdictionView(n,'extra').courts,['House Linden']);
});
test('ordinary and dialogue windows stay compact and geography is actor-scoped',()=>{
 const n=register(world());
 for(const scene of ['ordinary','dialogue'])assert.ok(!compactScene(n,'a',{scene}).status.windows.some(x=>x.kind==='geography'));
 const window=compactScene(n,'a',{records:['geography']}).status.windows.find(x=>x.kind==='geography');
 assert.ok(window.rows.some(r=>r.value==='East March'));assert.ok(!JSON.stringify(window).includes('Haven'));
 const journey=compactScene(n,'a',{scene:'exploration'}).status.windows.find(x=>x.kind==='local-journey');
 assert.ok(journey.sections.some(x=>x.rows.some(r=>r.label==='Destination jurisdiction'&&r.value==='Haven')));
});
test('a newly surveyed road preserves time already spent by a distant traveller',()=>{
 const s=world();
 s.actors.a.location='hall';
 s.actors.b={...structuredClone(s.actors.a),location:'yard',controller:'world',living:ordinaryHuman('Courier'),
  agency:{personality:{caution:50,diligence:70,ambition:40,sociability:45,compassion:50},
   goals:[{id:'delivery',intent:'move',targetId:'path',motive:'duty',priority:100,repeat:false,done:false}],
   relationships:{},memory:[],consents:[],shareable:[],carePolicy:'open',routine:{interval:3600,nextAt:0}}};
 s.economy.balances.b=0;
 const wait=(n,seconds)=>{
  const q={actorId:'a',expectedRevision:n.revision,campaignId:n.campaignId,rulesVersion:n.rulesVersion,
   requestId:'pause-'+n.revision,intent:'wait',targetId:'wait-'+seconds};
  const r=lockedGameplayOperation(n,q,'player',{maxSeconds:seconds,worldTurns:1});
  assert.equal(r.result.status,'committed',r.result.reason);validate(r.state);
  return r.state;
 };
 const before=wait(s,40);assert.ok(before.actors.b.agency.routine.pending);
 const after=wait(register(before),60);
 assert.equal(after.time-s.time,100);assert.equal(after.actors.b.location,'port');
 assert.equal(after.actors.b.agency.routine.pending,undefined);
});
