import {test} from 'node:test';
import assert from 'node:assert/strict';
import {currentFixture as fixture,resolve,validate,view,inspectLocalActions} from './engine.mjs';
import {inspectSceneState,lockedGameplayOperation} from './gameplay.mjs';
import {ordinaryHuman,advanceHealth} from './living-actor.mjs';
import {decode} from './cloud-adapter.mjs';
import {prepare,reconcile} from './bridge.mjs';
const setup=()=>{const s=fixture();s.actors.a.living=ordinaryHuman('A');return s;};
const req=(s,intent,targetId,actorId='a')=>({requestId:`${actorId}-${s.revision}-${intent}`,campaignId:s.campaignId,expectedRevision:s.revision,actorId,intent,targetId,rulesVersion:s.rulesVersion});
const act=(s,intent,target,actor='a',principal='player')=>resolve(s,req(s,intent,target,actor),principal);
const reject=(s,intent,target,reason,actor='a',principal='player')=>{const old=JSON.stringify(s),o=act(s,intent,target,actor,principal);assert.equal(o.result.reason,reason);assert.equal(o.state,s);assert.equal(JSON.stringify(s),old);};
const target=(s,id,fields)=>s.targets[id]={location:'yard',progress:0,...fields};
const wound={site:'arm',description:'fracture',blocks:['grip']};
const hazard=(s,damage=30)=>{s.targets.stone.physical={onSuccess:{damage,injury:wound},onFailure:{damage,injury:wound}};return s;};
const hurt=()=>act(hazard(setup()),'practice','stone').state;
const care=(s,id,fields)=>target(s,id,{healthCare:{kind:'rest',hp:20,cost:0,seconds:30,uses:1,...fields}});
test('physical consequences share health, resource and time ownership and replay exactly once',()=>{
 const s=hazard(setup()),q=req(s,'practice','stone'),o=resolve(s,q,'player');assert.equal(o.result.status,'committed');assert.equal(o.result.health.hpDelta,-30);assert.equal(o.state.actors.a.living.health.hp,70);assert.equal(o.state.actors.a.living.health.injuries[0].description,'fracture');assert.equal(o.state.actors.a.mana,90);assert.equal(o.state.time,6);assert.equal(s.actors.a.living.health.hp,100);
 const n=decode(JSON.stringify(o.state),'disposable');assert.deepEqual(resolve(n,q,'player'),{state:n,result:o.result});const v=view(n,'a','player');v.living.health.injuries[0].blocks.push('walk');assert.deepEqual(n.actors.a.living.health.injuries[0].blocks,['grip']);
});
test('localized injury denies required functions but permits unaffected activities',()=>{
 const s=hurt();target(s,'grip',{physical:{requires:['grip']}});target(s,'study',{physical:{requires:['focus']}});reject(s,'practice','grip','physical-capability');assert.equal(act(s,'practice','study').result.status,'committed');
});
test('HP recovery does not repair structural injury; treatment separately restores function',()=>{
 let s=hurt();const id=s.actors.a.living.health.injuries[0].id;care(s,'bed',{hp:100});const r=act(s,'rest','bed');assert.equal(r.result.roll,null);assert.equal(r.state.rng,s.rng);assert.equal(r.result.health.hpDelta,30);s=r.state;assert.equal(s.actors.a.living.health.injuries.length,1);target(s,'grip',{physical:{requires:['grip']}});reject(s,'practice','grip','physical-capability');care(s,'splint',{kind:'treat',hp:0,injuryId:id,cost:3});const t=act(s,'treat','splint');assert.equal(t.result.health.treatedInjury,id);assert.equal(t.state.actors.a.living.health.injuries.length,0);assert.equal(t.state.actors.a.mana,s.actors.a.mana-3);assert.equal(act(t.state,'practice','grip').result.status,'committed');
});
test('aftermath keeps a fracture visible at full HP and offers its exact local treatment through replay',()=>{
 let s=hurt();const injuryId=s.actors.a.living.health.injuries[0].id;
 care(s,'bed',{hp:100});care(s,'splint',{kind:'treat',hp:0,cost:3,injuryId});
 target(s,'grip',{physical:{requires:['grip']}});
 s=act(s,'rest','bed').state;assert.equal(s.actors.a.living.health.hp,100);
 const before=JSON.stringify(s),scene=inspectSceneState(s,'player','a',{scene:'aftermath'});
 const injuries=scene.status.windows.find(x=>x.kind==='injuries');
 assert.deepEqual(injuries.rows,[{label:'arm',value:'fracture · Blocks grip'}]);
 assert.ok(inspectSceneState(s,'player','a',{scene:'combat'}).status.windows.some(x=>x.kind==='injuries'));
 for(const selection of [{scene:'dialogue'},{scene:'aftermath',hidden:['injuries']},{records:['resources']}]){
  assert.ok(!inspectSceneState(s,'player','a',selection).status.windows.some(x=>x.kind==='injuries'));
 }
 const choices=scene.options.filter(x=>x.intent==='treat');
 assert.deepEqual(choices,[{targetId:'splint',intent:'treat',kind:'self-treatment',name:'Treat fracture',site:'arm',seconds:30,mana:3,hpGain:0,uses:1}]);
 assert.equal(JSON.stringify(s),before);reject(s,'practice','grip','physical-capability');
 const [option]=choices,q=req(s,option.intent,option.targetId),out=lockedGameplayOperation(s,q,'player',{worldTurns:0});
 assert.equal(out.result.status,'committed');
 assert.ok(out.result.action.windows.some(w=>w.rows.some(r=>r.label==='Injury treated'&&r.value==='arm')));
 assert.ok(!JSON.stringify([choices,out.result.action]).includes(injuryId));
 const healed=decode(JSON.stringify(out.state),s.campaignId);
 assert.equal(healed.time,s.time+option.seconds);assert.equal(healed.actors.a.mana,s.actors.a.mana-option.mana);
 assert.equal(healed.targets.splint.healthCare.uses,0);assert.equal(healed.actors.a.living.health.injuries.length,0);
 const after=inspectSceneState(healed,'player','a',{scene:'aftermath'});
 assert.ok(!after.status.windows.some(x=>x.kind==='injuries'));assert.ok(!after.options.some(x=>x.intent==='treat'));
 const replay=lockedGameplayOperation(healed,q,'player',{worldTurns:0});
 assert.equal(replay.state,healed);assert.deepEqual(replay.result,out.result);
 assert.equal(act(healed,'practice','grip').result.status,'committed');
});
test('available self-care quotes only a usable personal dose and keeps portable remedies separate',()=>{
 const s=setup();s.actors.a.living.health.hp=95;s.actors.b=structuredClone(s.actors.a);
 s.goods={items:{salve:{name:'Restorative salve',kind:'medicine'},'moonleaf-draught':{name:'Moonleaf draught',kind:'medicine'}},recipes:{},stocks:{a:{salve:2,'moonleaf-draught':1}}};
 const remedy={kind:'treat',patient:'a',hp:10,cost:2,seconds:4,uses:3,medicine:{item:'salve',amount:2},knowledge:'salve-method'};
 care(s,'care',remedy);care(s,'private',{...remedy,patient:'b'});care(s,'spent',{...remedy,uses:0});
 care(s,'distant',remedy);s.targets.distant.location='elsewhere';
 care(s,'concealed',remedy);s.targets.concealed.secret=true;
 care(s,'unknown',{...remedy,knowledge:'other-method'});
 care(s,'costly',{...remedy,cost:s.actors.a.mana+1});
 target(s,'use-moonleaf-draught',{portableItem:true,healthCare:{kind:'treat',hp:20,cost:0,seconds:30,uses:2,medicine:{item:'moonleaf-draught',amount:1}}});
 const local=()=>inspectLocalActions(s,'a','player').options.filter(x=>x.intent==='treat');
 assert.deepEqual(local().map(x=>x.targetId),['use-moonleaf-draught']);
 s.actors.a.knowledge.push('salve-method');s.goods.stocks.a.salve=1;
 assert.deepEqual(local().map(x=>x.targetId),['use-moonleaf-draught']);
 s.goods.stocks.a.salve=2;
 const choices=local();assert.deepEqual(choices.map(x=>x.targetId),['care','use-moonleaf-draught']);
 const [choice,portable]=choices;assert.equal(portable.kind,'portable-item');assert.equal(choice.hpGain,5);
 assert.deepEqual(choice.medicine,{item:'salve',amount:2});assert.equal(choice.name,'Restorative salve');
 const {state,result}=act(s,choice.intent,choice.targetId);assert.equal(result.status,'committed');
 assert.deepEqual(result.health.medicineConsumed,choice.medicine);assert.equal(result.health.hpDelta,choice.hpGain);
 assert.equal(state.goods.stocks.a.salve,undefined);assert.equal(state.goods.stocks.a['moonleaf-draught'],1);
 assert.equal(state.actors.b.living.health.hp,95);assert.equal(state.targets.care.healthCare.uses,2);
 validate(state);
});
test('zero HP prevents actions, trusted co-controlled treatment can restore HP without erasing wounds',()=>{
 let s=act(hazard(setup(),999),'practice','stone').state;assert.equal(s.actors.a.living.health.hp,0);care(s,'bed',{});reject(s,'rest','bed','incapacitated');reject(s,'practice','stone','incapacitated');s.actors.b={...structuredClone(setup().actors.a),controller:'player'};care(s,'aid',{kind:'treat',patient:'a',hp:10});const o=act(s,'treat','aid','b');assert.equal(o.result.health.patientId,'a');assert.equal(o.state.actors.a.living.health.hp,10);assert.equal(o.state.actors.a.living.health.injuries.length,1);assert.equal(o.state.actors.b.living.health.hp,100);
});
test('treatment cannot act on independent actors or remotely located patients',()=>{
 const s=hurt();s.actors.b={...structuredClone(s.actors.a),controller:'other'};care(s,'aid',{kind:'treat',patient:'b'});reject(s,'treat','aid','patient-unauthorized');s.actors.b.controller='player';s.actors.b.location='elsewhere';reject(s,'treat','aid','access');
});
test('finite care uses, no-op and missing injury prevent payment and time loss',()=>{
 let s=setup();care(s,'bed',{});reject(s,'rest','bed','no-recovery-needed');s.actors.a.living.health.hp=30;const o=act(s,'rest','bed');assert.equal(o.state.targets.bed.healthCare.uses,0);s=o.state;reject(s,'rest','bed','supplies');care(s,'aid',{kind:'treat',injuryId:'missing'});reject(s,'treat','aid','injury-absent');reject(s,'practice','aid','unsupported');reject(s,'treat','bed','unsupported');
});
test('treatment consumes supplies and time only once through cloud bridge',()=>{
 const s=hurt();care(s,'aid',{kind:'treat',hp:10,cost:2,injuryId:s.actors.a.living.health.injuries[0].id});const q=req(s,'treat','aid'),p=prepare({revision:'one',text:JSON.stringify(s)},q,'player');assert.equal(p.kind,'write');const n=decode(p.after,'disposable');assert.equal(n.targets.aid.healthCare.uses,0);assert.equal(n.time,s.time+30);assert.deepEqual(reconcile({text:p.after},q,'player'),resolve(s,q,'player').result);assert.equal(prepare({revision:'two',text:p.after},q,'player').kind,'result');
});
test('health advancement retains injury functions and HP deficit',()=>{const s=hurt(),l=s.actors.a.living,n=advanceHealth(l,150);assert.equal(n.health.hp,120);assert.deepEqual(n.health.injuries,l.health.injuries);});
test('malformed injury effects, health care and physical consequences are rejected',()=>{
 const s=hazard(setup());s.targets.stone.physical.onSuccess.damage=-1;assert.throws(()=>validate(s),/physical damage/);s.targets.stone.physical.onSuccess.damage=0;care(s,'bed',{uses:-1});assert.throws(()=>validate(s),/health care/);delete s.targets.bed;s.actors.a.living.health.injuries=[{id:'i',site:'arm',description:'x',blocks:['grip','grip']}];assert.throws(()=>validate(s),/injury functions/);
});
test('failure consequences are distinct from success and cannot be supplied by the requester',()=>{
 const s=setup();s.targets.stone.physical={onFailure:{damage:12}};s.actors.a.attribute=0;s.actors.a.proficiency=0;const q=req(s,'practice','stone');assert.equal(resolve(s,{...q,inputs:{damage:0}},'player').result.reason,'request');const o=resolve(s,q,'player');assert.equal(o.result.success,false);assert.equal(o.result.health.hpDelta,-12);assert.equal(o.state.actors.a.living.health.injuries.length,0);
});

test('proportionate brief bodily rest shares the existing clock, recovery ceiling and exact-once receipt',()=>{
 const s=setup();s.actors.a.mana=80;
 target(s,'brief',{healthCare:{kind:'rest',hp:0,cost:0,seconds:720,uses:1,manaRecovery:{amount:10,ceiling:100}}});
 target(s,'long',{healthCare:{kind:'rest',hp:0,cost:0,seconds:1800,uses:1,manaRecovery:{amount:25,ceiling:100}}});
 validate(s);
 const request=req(s,'rest','brief'),r=resolve(s,request,'player');
 assert.equal(r.result.status,'committed',JSON.stringify(r.result));assert.equal(r.state.actors.a.mana,90);assert.equal(r.state.time,s.time+720);assert.equal(r.result.roll,null);assert.deepEqual(resolve(r.state,request,'player'),r);
 const again=act(r.state,'rest','brief');assert.equal(again.state.actors.a.mana,100);assert.equal(again.state.time,s.time+1440);assert.equal(act(again.state,'rest','brief').result.reason,'no-recovery-needed');
 const long=act(s,'rest','long');assert.equal(long.state.actors.a.mana,100);assert.equal(long.state.time,s.time+1800);
 for(const [seconds,amount] of [[719,10],[359,5],[720,25]]){const invalid=structuredClone(s);invalid.targets.brief.healthCare.seconds=seconds;invalid.targets.brief.healthCare.manaRecovery.amount=amount;assert.throws(()=>validate(invalid),/invalid ordinary mana rest/);}
 validate(decode(JSON.stringify(again.state),s.campaignId));
});
