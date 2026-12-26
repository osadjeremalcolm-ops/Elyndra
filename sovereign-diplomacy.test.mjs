import {compactScene} from './gm-turn.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import {estateWorld,register,perform,scope} from './estate-charters.fixture.mjs';
import {validate,resolveCurrent,inspectLocalActions} from './engine.mjs';
import {localDesk} from './family-support.mjs';
import {inspectionSeconds} from './border-policy.mjs';
import {militaryTreaty} from './military-territory.mjs';
import {diplomaticChoices,diplomaticGoals,diplomacyView,nextDiplomaticBoundary,diplomaticNotice} from './diplomatic-actions.mjs';
import {day,party,consent} from './sovereign-diplomacy.mjs';

const capitals={house:'manor',crown:'court'};
function world(form='crown'){
 const s=estateWorld(false);
 const p=s.politicalGeography.provinces.manor;
 p.sovereign='house';delete p.administration;
 const delegations=[];
 if(form!=='crown')for(const [org,id] of [['guild','a'],['temple','d']]){
  s.world.entities[org]={kind:org,name:org,summary:org,links:[{kind:'entity',id:'yard'}],revision:0};
  s.organisations[org]={...structuredClone(s.organisations.house),members:{[id]:{role:'leader',standing:0,joinedAt:0}}};
  s.economy.balances[org]=10;s.goods.stocks[org]={};delegations.push(org);
 }
 const manor={form,...(delegations.length?{delegations}:{})};
 return register(s,{courtGovernment:{version:1,seats:{manor,court:{form:'crown'}}},diplomacy:{version:1,capitals}});
}
const draft=(term='trade')=>({kind:'draft-accord',term,other:'crown'});
const begin=(s,term)=>perform(s,'b',draft(term)).state;
const mission=s=>Object.keys(s.diplomacy.missions)[0];
const record=s=>s.diplomacy.missions[mission(s)];
const act=(s,kind,term)=>({kind:kind+'-accord',mission:mission(s),round:record(s).round,...(term?{term}:{})});
const use=(s,id,kind,term)=>perform(s,id,act(s,kind,term)).state;
function send(s,id='b'){s.time+=3600;return use(s,id,'send');}
function receive(s){s.time=record(s).arrives+3600;return s;}
function reject(s,actorId,inputs){
 const q={...scope(s),actorId,targetId:localDesk(s,actorId),intent:'enterprise',inputs};
 const out=resolveCurrent(s,q,s.actors[actorId].controller);
 assert.equal(out.result.status,'rejected');assert.equal(out.state,s);
}
function agency(s,id,high){
 const a=s.actors[id];a.controller='world';
 a.agency={personality:{diligence:high?78:10,compassion:high?90:20,caution:high?30:90,ambition:40,sociability:high?75:20},
  goals:[],relationships:{},memory:[],consents:[],shareable:[],carePolicy:'open',routine:{interval:3600,nextAt:s.time}};
}
test('Two officers, local debate and an inspected post precede a revocable commercial right',()=>{
 let s=world();
 s=perform(s,'c',{kind:'inspect-border',province:'court',from:'manor'}).state;
 assert.equal(inspectionSeconds(s,'yard','port'),300);
 assert.ok(inspectLocalActions(s,'b','b').options.some(x=>x.inputs?.kind==='draft-accord'));
 reject(s,'a',draft());reject(s,'b',{...draft(),signedBy:'c'});reject(s,'b',draft('truce'));
 s=begin(s);
 assert.ok(diplomacyView(s,'b'));assert.equal(diplomacyView(s,'a'),undefined);assert.equal(diplomacyView(s,'c'),undefined);
 assert.equal(nextDiplomaticBoundary(s,'b'),s.time+3600);
 reject(s,'b',draft('alliance'));reject(s,'b',act(s,'send'));reject(s,'c',act(s,'accept'));
 s=send(s);
 assert.equal(record(s).arrives,s.time+1500);
 assert.equal(diplomacyView(s,'c'),undefined);
 assert.equal(nextDiplomaticBoundary(s,'c'),Infinity);
 assert.equal(inspectionSeconds(s,'yard','port'),300);
 reject(s,'c',act(s,'accept'));
 s.time=record(s).arrives;
 assert.ok(diplomacyView(s,'c'));reject(s,'c',act(s,'accept'));
 const original=structuredClone(s.targets);original[localDesk(s,'c')].progress++;
 s=use(receive(s),'c','accept');
 assert.deepEqual(s.targets,original);
 assert.equal(inspectionSeconds(s,'yard','port'),0);
 assert.ok(militaryTreaty(s,'house','crown','trade'));
 assert.match(diplomacyView(s,'a')[0].label,/Commercial/);
 reject(s,'c',act(s,'accept'));reject(s,'a',act(s,'end'));
 s=use(s,'b','end');
 assert.equal(inspectionSeconds(s,'yard','port'),300);
 assert.equal(s.politics.treaties[mission(s)].status,'ended');
 assert.equal(diplomacyView(s,'a'),undefined);
});
test('Amended terms return for fresh approval, including in the original court',()=>{
 let s=send(begin(world())),obsolete=act(s,'accept');
 s=use(receive(s),'c','counter','alliance');
 assert.equal(record(s).round,2);assert.equal(record(s).from,'crown');
 assert.equal(record(s).signedBy,undefined);assert.equal(record(s).arrives,undefined);
 s=receive(send(s,'c'));reject(s,'b',obsolete);
 s=use(s,'b','accept');
 assert.ok(militaryTreaty(s,'crown','house','alliance'));
 assert.ok(!militaryTreaty(s,'crown','house','trade'));
});
test('A binding court requires two institutions with current authority and a positive majority',()=>{
 let s=begin(world('assembly'));
 s=use(s,'a','support');reject(s,'a',act(s,'oppose'));
 s.time+=3600;reject(s,'b',act(s,'send'));
 const split=use(structuredClone(s),'d','oppose');reject(split,'b',act(split,'send'));
 s=use(s,'d','support');assert.equal(consent(s,party(s,'b'),record(s)).approved,true);
 s.actors.d.location='port';reject(s,'b',act(s,'send'));s.actors.d.location='yard';
 s=use(s,'b','send');
 s=use(receive(s),'c','counter','exchange');assert.deepEqual(record(s).proposal,[]);
 s=receive(send(s,'c'));reject(s,'b',act(s,'accept'));
 s=use(use(s,'a','support'),'d','support');
 s=use(s,'b','accept');
 assert.equal(record(s).status,'signed');
});
test('A rival can conclude a truce. Refusal, recall and lapse confer nothing',()=>{
 let s=world();
 s.politics={treaties:{},nominations:{},rivalries:[{from:'house',to:'crown',revision:s.revision}]};
 reject(s,'b',draft());
 s=send(begin(s,'truce'));
 const w=use(structuredClone(s),'b','withdraw');
 assert.equal(w.politics.rivalries.length,1);assert.equal(record(w).status,'withdrawn');
 const late=structuredClone(s);late.time=record(late).expires-100;
 reject(late,'c',act(late,'accept'));late.time+=100;assert.equal(diplomacyView(late,'c'),undefined);
 const no=use(receive(structuredClone(s)),'c','decline');
 assert.equal(no.politics.rivalries.length,1);assert.deepEqual(no.politics.treaties,{});
 s=use(receive(s),'c','accept');
 assert.equal(s.politics.rivalries.length,0);assert.ok(militaryTreaty(s,'house','crown','truce'));
});
test('Independent initiative, delayed notices, opposite dispositions and expired authority',()=>{
 let s=world();const governor=structuredClone(s);agency(governor,'b',true);
 assert.deepEqual(diplomaticGoals(governor,'b'),[draft()]);
 s=begin(s);const pending=structuredClone(s);agency(pending,'b',true);assert.deepEqual(diplomaticGoals(pending,'b'),[]);
 s=send(s);agency(s,'c',false);assert.equal(nextDiplomaticBoundary(s,'c'),record(s).arrives);
 assert.equal(diplomaticNotice(s,act(s,'send'),'c'),record(s).arrives);
 assert.ok(!diplomaticGoals(s,'c').some(x=>x.kind==='accept-accord'));
 s=receive(s);assert.deepEqual(diplomaticGoals(s,'c'),[act(s,'decline')]);
 agency(s,'c',true);assert.deepEqual(diplomaticGoals(s,'c'),[act(s,'accept')]);
 s.organisations.house.members.b.role='member';
 assert.ok(!diplomaticChoices(s,'c').some(x=>x.kind==='accept-accord'));
});
test('Forged roles, early signatures and duplicate missions cannot enter persistent state',()=>{
 const s=send(begin(world()));
 for(const change of [m=>m.sent--,m=>m.expires++,m=>m.ratifier='b',m=>m.round=8,m=>m.signedBy='missing']){
  const copy=structuredClone(s);change(record(copy));assert.throws(()=>validate(copy),/diplomatic/);
 }
 const forged=structuredClone(s);forged.diplomacy.missions['envoy-1']=structuredClone(record(s));
 assert.throws(()=>validate(forged),/duplicate diplomatic/);
});
test('Optional foreign relations windows show local public rights without private details or dialogue clutter',()=>{
 let s=send(begin(world()));
 const panels=()=>compactScene(s,'a',{records:['diplomacy']}).status.windows;
 assert.deepEqual(panels(),[]);
 s=use(receive(s),'c','accept');
 assert.equal(panels()[0].kind,'diplomacy');
 assert.doesNotMatch(JSON.stringify(panels()),/envoy-|votes|signedBy|ratifier|balances/);
 assert.ok(!compactScene(s,'a',{scene:'dialogue'}).status.windows.some(x=>x.kind==='diplomacy'));
});
test('Authorised signatures cannot accidentally unlock an older authored access gate',()=>{
 let s=world();const reserved='envoy-'+(s.revision+1);
 s.targets.road.treatyAccess={org:'house',treaty:reserved};
 s.targets.dispatch={location:'yard',progress:0,travel:{to:'port',seconds:1200,cost:0,requires:['walk']}};
 validate(s);s=begin(s);assert.notEqual(mission(s),reserved);
 s=use(receive(send(s)),'c','accept');
 assert.equal(s.politics.treaties[reserved],undefined);assert.equal(s.targets.road.treatyAccess.treaty,reserved);
});
test('A postal quote uses the inspection in force when the letter leaves the court',()=>{
 let s=perform(world(),'c',{kind:'inspect-border',province:'court',from:'manor'}).state;
 const expiry=s.time+3*day;
 s=begin(s);s.time=expiry-150;
 s=use(s,'b','send');
 assert.equal(record(s).arrives-s.time,1200);
});
