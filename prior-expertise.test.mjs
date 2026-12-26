import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createStartingWorld,prepareStartingWorld} from './starting-world.mjs';
import {establishedLives} from './established-lives.mjs';
import {continentalLives} from './starting-world-lives.mjs';
import {gmContext} from './world-registry.mjs';
import {skillContext} from './contextual-checks.mjs';
import {resolveCurrent,validate} from './engine.mjs';

const seed=3454848347,king='lythria-ruler',queen='valedorn-ruler',listener='elaris-ruler';
const original=createStartingWorld({campaignId:'prior-training',region:'dravaryn',playerName:'Visitor'});
const ids=[king,queen,listener];
function input(s){
 const [b]=establishedLives(s,{seed,ids,templates:new Set(ids),individuals:continentalLives(s)});
 return b;
}
function request(s,inputs){
 return {requestId:'life-'+s.revision,campaignId:s.campaignId,rulesVersion:s.rulesVersion,expectedRevision:s.revision,intent:'gm-register',inputs};
}
test('prior expertise fills actual gaps in older people, retaining career progress and private history',()=>{
 const base=structuredClone(original);
 const career=base.actors[queen].career.governance;
 career.mastery={administration:42};career.masteryExperience={administration:48};
 const snapshot=structuredClone(base),q=request(base,input(base));
 const {state:s,result:r}=resolveCurrent(base,q,'gm');
 assert.equal(r.status,'committed',JSON.stringify(r).slice(0,200));
 assert.deepEqual(base,snapshot);validate(s);
 assert.deepEqual(resolveCurrent(s,q,'gm').result,r);
 assert.equal(s.time,base.time);assert.equal(s.rng,base.rng);
 assert.deepEqual(s.actors.a,base.actors.a);assert.deepEqual(s.economy,base.economy);
 assert.deepEqual(s.actors[queen].career.governance.masteryExperience,career.masteryExperience);
 assert.equal(s.actors[queen].career.governance.mastery.administration,42);
 assert.equal(s.actors[queen].career.governance.cp,career.cp);
 assert.ok(s.actors[queen].career.commerce.mastery.accounting);
 assert.equal(s.actors[king].mana,base.actors[king].mana);
 assert.ok(s.runic[king]?.order>0);assert.ok(s.souls[listener]?.su>0);
 assert.deepEqual(establishedLives(s,{seed,ids,individuals:continentalLives(s)}),[]);
 assert.notDeepEqual(skillContext(s,king,{skill:'negotiation'}).contribution,skillContext(s,listener,{skill:'negotiation'}).contribution);
 const again={priorExpertise:{[queen]:{fact:r.world.priorExpertise[queen].fact,career:{scholarship:{begin:true,cp:10,skills:['instruction'],mastery:{instruction:23}}}}}};
 assert.equal(resolveCurrent(s,request(s,again),'gm').result.status,'rejected');
});
test('invalid requests cannot convert a protected title into power, change wages, replace mastery or supply stock',()=>{
 const base=structuredClone(original);
 base.actors[queen].career.governance.mastery={administration:42};
 const plans=input(base),snapshot=structuredClone(base);
 assert.equal(resolveCurrent(base,request(base,plans),'player').result.status,'rejected');
 for(const edit of [
  b=>{b.runicEnroll[queen]=b.runicEnroll[king];b.priorExpertise[queen].native=b.priorExpertise[king].native;},
  b=>{b.priorExpertise[queen].career.governance.cp=90;},
  b=>{b.priorExpertise[queen].career.governance.mastery.administration=99;},
  b=>{b.priorExpertise[king].stock={gold:900};},
  b=>{b.priorExpertise[king].fact=b.priorExpertise[queen].fact;},
  b=>{b.priorExpertise.a=b.priorExpertise[king];},
  b=>{delete b.runicEnroll;},
  b=>{delete b.priorExpertise[listener];}
 ]){
  const v=structuredClone(plans);edit(v);
  const {state,result}=resolveCurrent(base,request(base,v),'gm');
  assert.equal(result.status,'rejected',edit.toString());assert.deepEqual(state,snapshot);
 }
});
test('a generated world has individual officers and beasts before the player arrives, visible in named GM context only',()=>{
 const s=prepareStartingWorld({campaignId:'continental-careers',seed,era:'cultivation'}).state;
 const actors=[...ids,'dragon-veyrath','spirit-veilshade','treant-ithral'];
 const before=JSON.stringify(s);
 const focus=gmContext(s,'gm','a',{actorIds:actors,combat:true});
 const person=id=>focus.people.find(p=>p.id===id);
 assert.equal(person(queen).combat.cultivationRestricted,true);
 assert.deepEqual(person(queen).native,{});
 assert.equal(person(king).combat.cultivationRestricted,false);
 assert.ok(person(king).native.runic.repertoire.some(x=>x.name==='Lantern Beneath the Salt'&&x.glyphs.length));
 assert.ok(person(listener).combat.manifestations.some(x=>x.name==='One Leaf at Dusk'));
 assert.equal(person('dragon-veyrath').combat.beastPower.attainment,'Mythic');
 assert.ok(person('dragon-veyrath').combat.beastPower.ability.damage>10000);
 assert.equal(person('treant-ithral').combat.beastPower.stage,'Ancient Grovekeeper');
 assert.ok(person('spirit-veilshade').native.soul);assert.equal(person('spirit-veilshade').combat.beastPower.attainment,undefined);
 for(const id of actors)assert.equal(Object.keys(person(id).checkProfile.attributes).length,9);
 assert.equal(gmContext(s,'gm','a',{actorIds:ids}).people.find(p=>p.id===king).combat,undefined);
 assert.throws(()=>gmContext(s,'player','a',{actorIds:ids,combat:true}));
 assert.equal(JSON.stringify(s),before);
});

test('filling one partial profile keeps authored scores and requires an individual history',()=>{
 const s=structuredClone(original);
 s.checkProfiles??={};
 s.checkProfiles[queen]={attributes:{strength:12},specialties:['recall']};
 const partial={...continentalLives(s)[queen],fillAttributes:true};
 const [b]=establishedLives(s,{seed,ids:[queen,queen],individuals:{[queen]:partial}});
 assert.equal(b.checkProfiles,undefined);
 const {result,state}=resolveCurrent(s,request(s,b),'gm');
 assert.equal(result.status,'committed',result.detail);
 assert.equal(state.checkProfiles[queen].attributes.strength,12);
 assert.deepEqual(state.checkProfiles[queen].specialties,['recall']);
 assert.equal(Object.keys(state.checkProfiles[queen].attributes).length,9);
 assert.deepEqual(establishedLives(state,{seed,ids:[queen],individuals:{[queen]:partial}}),[]);
});
