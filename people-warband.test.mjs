import test from 'node:test';
import assert from 'node:assert/strict';
import {ancestralDevelopment,currentFixture,resolveCurrent,validate} from './engine.mjs';
import {mortalBody,racialProtection,YEAR} from './species.mjs';
import {emptyWorld} from './world-registry.mjs';

const band=['b','c','d'],rivals=['e','f','g'];
const bouts=70;
function warband(){
 const s=currentFixture('warband');
 s.world=emptyWorld('gm');
 s.world.entities.band={kind:'company',name:'The Mountain Guard',summary:'Orc warband',links:[],revision:0};
 s.economy={currencyUnit:'copper',balances:{band:0},professions:{}};
 s.lifecycles={};
 const members={};
 for(const id of ['a',...band,...rivals]){
  const leader=id==='a';
  s.actors[id]={...structuredClone(s.actors.a),controller:leader?'player':id,living:mortalBody('Fighter '+id,'orc')};
  Object.assign(s.actors[id].living.health,{stamina:500,maxStamina:500});
  s.lifecycles[id]={ageSeconds:22*YEAR,registeredAt:0};
  s.economy.balances[id]=0;
  if(!rivals.includes(id))members[id]={role:leader?'leader':'member',joinedAt:0,standing:0};
 }
 s.organisations={band:{roles:{leader:{title:'Captain',rank:1,permissions:['appoint','command']},
  member:{title:'Guard',rank:0,permissions:[]}},members,entryRole:'member',open:false,objectives:{}}};
 for(let i=0;i<bouts;i++)s.targets['bout-'+i]={location:'yard',progress:0,
  context:{actorId:'a',description:'Break through an opposing guard',uses:1,seconds:5,cost:1,requiresKnowledge:[],successFacts:[],dc:1},
  combat:{kind:'strike',damageKind:'kinetic',opponent:rivals[i%rivals.length],damage:1,requires:['grip','movement']}};
 validate(s);
 return s;
}

test('Asura requires earned control, contested fights and three current, individually revocable pledges',()=>{
 let s=warband();
 const view=(id='a')=>ancestralDevelopment(s,id);
 const option=(kind,id)=>view(id).options.find(x=>x.kind===kind);
 const request=(actorId,targetId,intent='attempt')=>({campaignId:s.campaignId,rulesVersion:s.rulesVersion,
  requestId:'act-'+s.revision,expectedRevision:s.revision,actorId,intent,targetId});
 function denied({actorId,targetId}){
  const o=resolveCurrent(s,request(actorId,targetId),'player');
  assert.equal(o.result.status,'rejected');
  assert.equal(o.state,s);
 }
 function act(actorId,targetId,intent){
  const controller=s.actors[actorId].controller;
  const q=request(actorId,targetId,intent);
  const o=resolveCurrent(s,q,controller);
  assert.equal(o.result.status,'committed',JSON.stringify(o.result));
  validate(o.state);
  assert.equal(resolveCurrent(o.state,q,controller).state,o.state);
  s=o.state;
  return o.result;
 }
 function gift(kind,id='a'){
  const choice=option(kind,id);
  assert.ok(choice,JSON.stringify(view(id)));
  const r=act(id,choice.targetId);
  assert.equal(r.ancestry.kind,kind);
  assert.equal(r.roll,null);
  assert.equal(r.elapsed,choice.seconds);
  assert.equal(r.staminaDelta??0,0-choice.stamina);
 }
 assert.equal(view().evolution.checks.leadership,true);
 assert.equal(option('evolve'),undefined);
 for(let i=0;i<bouts&&view().evidence.practice<60;i++)act('a','bout-'+i);
 assert.equal(view().evidence.combat,3);
 assert.ok(view().evidence.practice>=60,JSON.stringify(view()));
 assert.deepEqual(view().evidence.disciplines,[]);
 for(let level=1;level<=3;level++){
  gift('invoke');
  gift('temper');
  assert.equal(view().control,level);
  assert.equal(option('temper'),undefined);
  act('a','wait-600','wait');
 }
 denied(option('lend','b')); // The captain cannot answer for a member.
 for(const id of band){
  assert.equal(option('evolve'),undefined);
  gift('lend',id);
  assert.equal(view(id).pledgedTo,'a');
  assert.equal(option('invoke',id),undefined);
 }
 assert.ok(option('evolve'));
 act('a','wait-2950','wait'); // The first pledge cannot last through the whole rite.
 assert.equal(view('b').pledgedTo,'a');
 assert.equal(option('evolve'),undefined);
 act('a','wait-700','wait');
 for(const id of band)gift('lend',id);
 const previous=option('evolve');
 assert.ok(previous);
 gift('withdraw','c');
 assert.equal(option('evolve'),undefined);
 denied(previous);
 gift('lend','c');
 gift('evolve');
 assert.equal(view().form,'Asura');
 const hide=id=>racialProtection(s.actors[id].living,{onSuccess:{damageKind:'kinetic',damage:100}},true,s,id).report.absorbed;
 assert.equal(hide('a'),15);
 assert.equal(hide('b'),10);
 assert.equal(option('evolve'),undefined);
 for(const id of band)assert.equal(view(id).pledgedTo,undefined);
 validate(JSON.parse(JSON.stringify(s)));
});
