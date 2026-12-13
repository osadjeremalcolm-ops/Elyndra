import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createStartingWorld} from './starting-world.mjs';
import {resolve,validate} from './engine.mjs';
import {mountedCargo,storageTargetId} from './storage-items.mjs';
function fixture(){
 let s=createStartingWorld({campaignId:'mounted-cargo-test',playerName:'Mira',region:'valedorn'}),b='wildlife-valedorn',scope='wild-valedorn',greet='greet-'+b,road='road-'+scope+'-ruin';
 const req=(state,intent,targetId,inputs)=>({requestId:'cargo-'+state.revision+'-'+intent,campaignId:state.campaignId,expectedRevision:state.revision,rulesVersion:state.rulesVersion,actorId:'a',intent,targetId,...(inputs?{inputs}:{})});
 const act=(intent,targetId,inputs)=>{const q=req(s,intent,targetId,inputs),r=resolve(s,q,'player');assert.equal(r.result.status,'committed',JSON.stringify(r.result));s=r.state;validate(s);return {q,result:r.result};};
 act('move','road-'+scope);(s.actors.a.career??={})['beast-training']={cp:6,skills:['handling'],qualifications:[],reputation:0,mastery:{handling:20}};s.actors[b].agency.relationships.a={trust:85,respect:0,affection:0,fear:0,resentment:0,loyalty:0,dependence:0,compatibility:0};
 assert.equal(act('interact',greet,{purpose:'bond-beast',utterance:'I offer a willing partnership.'}).result.social.outcome,'accepted');
 const permission=act('interact',greet,{purpose:'request-mount',route:road,utterance:'May I ride with you along this trail?'});assert.equal(permission.result.social.outcome,'accepted');
 return {s,b,road,req,permission:permission.q.requestId};
}
test('actual permitted movement uses both inventories and rechecks cargo after consent',()=>{
 const {s,b,road,req,permission}=fixture();
 const light=resolve(s,req(s,'move',road,{mount:permission}),'player');assert.equal(light.result.status,'committed',JSON.stringify(light.result));assert.equal(light.result.elapsed,1170);
 const loaded=structuredClone(s);loaded.wildSpecies['species-reedhart'].mount.cargoKg=100;
 loaded.goods.items.cargo={name:'Test iron crate',kind:'tool',functionalProperties:{'mass-kg':20}};loaded.goods.stocks.a.cargo=2;(loaded.goods.stocks[b]??={}).cargo=1;validate(loaded);
 const q=req(loaded,'move',road,{mount:permission}),r=resolve(loaded,q,'player');assert.equal(r.result.status,'committed',JSON.stringify(r.result));assert.equal(r.result.elapsed,1580);assert.equal(r.result.movement.mount.cargo.knownKg,'60');assert.equal(r.result.movement.mount.cargo.capacityKg,'100');assert.equal(r.result.movement.mount.cargo.extraSeconds,410);assert.equal(r.state.actors[b].mana,loaded.actors[b].mana-4);assert.equal(r.state.actors.a.location,r.state.actors[b].location);assert.deepEqual(resolve(r.state,q,'player').result,r.result);validate(r.state);
 const excess=structuredClone(loaded);excess.goods.stocks.a.cargo=5;validate(excess);const rejected=resolve(excess,req(excess,'move',road,{mount:permission}),'player');assert.equal(rejected.result.reason,'mount-load');assert.equal(rejected.state,excess);
 const invalid=structuredClone(loaded);invalid.wildSpecies['species-reedhart'].mount.cargoKg=-1;assert.throws(()=>validate(invalid),/invalid wild species/);
});
test('ordinary bag and spatial ring cargo follow real stored content mass',()=>{
 const {s,b}=fixture();s.goods.items.cargo={name:'Test crate',kind:'tool',functionalProperties:{'mass-kg':20}};s.goods.items.bag={name:'Test bag',kind:'tool',functionalProperties:{'mass-kg':1,'storage-mass-capacity-kg':100}};s.goods.stocks.a={bag:1};s.goods.stocks.bag={cargo:2};s.goods.stocks[b]={cargo:1};
 const ordinary=mountedCargo(s,'a',b,1170,100);assert.equal(ordinary.knownKg,'61');assert.equal(ordinary.extraSeconds,422);
 s.goods.items.bag.functionalProperties['storage-carried-content-percent']=0;const spatial=mountedCargo(s,'a',b,1170,100);assert.equal(spatial.knownKg,'21');assert.equal(spatial.extraSeconds,0);
 s.goods.items.unknown={name:'Unweighed goods',kind:'tool'};s.goods.stocks.a.unknown=3;assert.equal(mountedCargo(s,'a',b,1170,100).unknownUnits,'3');
});

test('durable portable storage wears on committed use and never strands contents when broken',()=>{
 const {s,req}=fixture();
 s.goods.items.bag={name:'Durable field bag',kind:'tool',functionalProperties:{'mass-kg':1,'storage-unit-capacity':4,'durability-max':2,'durability-wear':1}};
 s.goods.items.cargo={name:'Test cargo',kind:'tool',functionalProperties:{'mass-kg':1}};
 s.goods.stocks.a.bag=1;s.goods.stocks.a.cargo=3;validate(s);
 const inputs={storage:{container:'bag',item:'cargo',quantity:1}};
 const use=(state,intent)=>{const q=req(state,intent,storageTargetId(intent,inputs.storage),inputs);return {q,...resolve(state,q,'player')};};
 const first=use(s,'store-item');assert.equal(first.result.status,'committed',JSON.stringify(first.result));assert.equal(first.result.inventory.storage.integrity.remaining,1);
 assert.deepEqual(resolve(first.state,first.q,'player').result,first.result);
 const second=use(first.state,'store-item');assert.equal(second.result.status,'committed',JSON.stringify(second.result));assert.equal(second.result.inventory.storage.integrity.remaining,0);assert.equal(second.state.goods.stocks.bag.cargo,2);
 const rejected=use(second.state,'store-item');assert.equal(rejected.result.reason,'equipment-unavailable');assert.equal(rejected.state,second.state);
 const retrieved=use(second.state,'retrieve-item');assert.equal(retrieved.result.status,'committed',JSON.stringify(retrieved.result));assert.equal(retrieved.state.goods.stocks.bag.cargo,1);assert.equal(retrieved.state.goods.stocks.a.cargo,2);assert.equal(retrieved.state.goods.wear.bag,2);validate(retrieved.state);
});
