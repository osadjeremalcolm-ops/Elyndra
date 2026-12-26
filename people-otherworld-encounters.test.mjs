import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createStartingWorld} from './starting-world.mjs';
import {validate,view,resolveCurrent,otherworldEncounters} from './engine.mjs';
import {inspectGmContextState} from './bridge.mjs';
import {evolvedProtection} from './biological-evolution.mjs';
import {otherworldAccord} from './otherworld-society.mjs';
import {offeredShelter} from './otherworld-gifts.mjs';
import {reservedWildlife,untrackedPopulation} from './world-scope.mjs';
import {speakingBeast} from './beast-speech.mjs';
import {actionWindows} from './system-windows.mjs';

function visit(region='valedorn'){
 let s=createStartingWorld({campaignId:'echoes',playerName:'Visitor',region});
 const row=(id,actor='a')=>otherworldEncounters(s,actor).find(x=>x.other===id);
 const opt=(id,k,actor)=>row(id,actor)?.options.find(x=>x.kind===k);
 const prompt=({intent,actorId,targetId,inputs})=>({campaignId:s.campaignId,requestId:'visit-'+s.revision,
  expectedRevision:s.revision,rulesVersion:s.rulesVersion,intent,...(inputs?{inputs}:{actorId,targetId})});
 function tryIt(o,p='player'){return resolveCurrent(s,prompt(o),p);}
 function act(o,p='player'){
  const before=s,q=prompt(o),out=resolveCurrent(s,q,p),r=out.result;
  assert.equal(r.status,'committed',JSON.stringify(r).slice(0,200));
  s=out.state;
  if(o.kind){
   assert.equal(r.otherworld.kind,o.kind);
   assert.equal(r.elapsed,o.seconds);
   assert.equal(r.roll,null);assert.equal(before.rng,s.rng);
   assert.equal(before.actors[o.actorId].mana-s.actors[o.actorId].mana,o.cost);
   assert.equal(before.actors[o.actorId].living.health.stamina-s.actors[o.actorId].living.health.stamina,o.stamina);
   assert.ok(actionWindows(r).windows.length);
   assert.deepEqual(resolveCurrent(s,q,p).result,r);
  }
  return r;
 }
 function approach(prefix){
  act({intent:'attempt',actorId:'a',targetId:'notice-'+prefix});
  act({intent:'move',actorId:'a',targetId:'road-'+prefix});
 }
 return {row,opt,act,tryIt,approach,get s(){return s;},go(state){s=state;}};
}

test('Oathgrave can be fought, restored or released. A release reserves no corpse, death, loot or extra head',()=>{
 const j=visit(),{opt,act,approach,tryIt}=j,id='revenant-oathgrave';
 assert.equal(j.row(id),undefined);
 approach('oathgrave');
 const prior=j.s,guard=prior.actors[id],{region,species}=guard.wildlife;
 const census=()=>j.s.biospheres[region].populations[species]??0;
 const strike={actorId:'a',intent:'attempt',targetId:'oathgrave-strike'};
 assert.equal(census(),1);
 assert.ok(!opt(id,'release')&&!opt(id,'expose')&&!j.row(id).anchor);
 const trace=opt(id,'trace'),finding=act(trace).otherworld;
 assert.equal(finding.anchor,'oath-sigil');
 assert.ok(j.s.actors.a.knowledge.includes(finding.fact));
 assert.ok(!guard.knowledge.includes(finding.fact));
 assert.ok(!prior.actors.a.knowledge.includes(finding.fact));
 assert.equal(tryIt(trace).result.status,'rejected');
 const truce=act(opt(id,'bargain')).otherworld;
 assert.equal(truce.until,j.s.time+3600);
 assert.ok(otherworldAccord(j.s,id,'a'));
 assert.equal(tryIt(strike).result.reason,'personal-truce');
 assert.equal(opt(id,'expose'),undefined);
 const branch=j.s,offer=opt('a','shelter',id);
 assert.equal(tryIt(offer).result.status,'rejected');
 assert.equal(act(offer,'gm').otherworld.gift,'Oathshield');
 assert.equal(offeredShelter(j.s,'a','kinetic'),20);
 assert.equal(offeredShelter(j.s,'a','magical'),0);
 const impact={onSuccess:{damageKind:'spiritual',damage:40}};
 assert.equal(evolvedProtection(j.s,'a',impact,true).plan.onSuccess.damage,32);
 assert.equal(evolvedProtection(j.s,id,impact,true).plan.onSuccess.damage,70);
 act(opt(id,'restore'));
 assert.equal(evolvedProtection(j.s,id,impact,true).plan.onSuccess.damage,40);
 assert.equal(opt(id,'restore'),undefined);
 assert.equal(j.s.actors[id].living.health.hp,guard.living.health.hp);
 validate(j.s);
 act(opt(id,'release'));
 assert.equal(census(),0);
 assert.equal(untrackedPopulation(j.s,region,species),0);
 assert.equal(reservedWildlife(j.s,[region]).get(region)[species],undefined);
 assert.equal(j.s.lifecycles[id].death,undefined);
 assert.equal(j.s.actors[id].living.health.hp,guard.living.health.hp);
 assert.equal(j.row(id),undefined);
 assert.equal(offeredShelter(j.s,'a','kinetic'),0);
 assert.equal(tryIt(strike).result.status,'rejected');
 assert.equal(tryIt({actorId:'a',intent:'gather',targetId:'oathgrave-trophy'}).result.status,'rejected');
 assert.equal(tryIt({actorId:id,intent:'npc-turn',targetId:id},'world').result.reason,'body-absent');
 validate(JSON.parse(JSON.stringify(j.s)));
 const tampered=structuredClone(j.s);
 tampered.otherworld[id].released=false;
 assert.throws(()=>validate(tampered));
 j.go(branch);
 act(opt(id,'withdraw'));
 const opening=act(opt(id,'expose')).otherworld;
 assert.equal(opening.until,j.s.time+300);
 assert.ok(!opt(id,'expose'));
 assert.equal(act(strike).combat.opponent,id);
 assert.equal(opt(id,'bargain'),undefined);
 validate(j.s);
});

test('an original ghost shares a real custom through consent, and retains an independent allegiance',()=>{
 const j=visit(),{act,opt}=j,id='fold-tender';
 const gm=peoples=>inspectGmContextState(j.s,'gm','a',{peoples}).peoples;
 const arrival={id,name:'Naia',kind:'ghost',ally:'root-echo',loyalty:'The oath to Syll comes first.',
  profile:{custom:'The oldest guest warms a lamp before calling the missing names.'}};
 const m=gm({arrival}).proposal;
 assert.equal(j.tryIt(m).result.status,'rejected');
 act(m,'gm');act(m.approach);
 assert.ok(!j.s.actors.a.knowledge.includes(m.custom));
 assert.equal(gm({actorIds:[id]}).people[1].otherworld.loyalty,arrival.loyalty);
 const a=act(opt(id,'trace'));
 assert.ok(!a.discovery.learned.includes(m.custom));
 act(opt(id,'bargain'));
 assert.equal(opt(id,'release'),undefined);
 assert.ok(opt(id,'restore'));
 const listened=act(opt(id,'listen'));
 assert.ok(listened.discovery.learned.includes(m.custom));
 assert.ok(gm({}).people[0].culture.accounts.some(x=>x.facts.includes(m.custom)));
 assert.ok(!j.s.actors.a.knowledge.includes('fact-'+id+'-loyalty'));
 assert.equal(opt(id,'listen'),undefined);
 assert.equal(j.s.actors[id].agency.relationships['root-echo'].loyalty,65);
 const bad=structuredClone(j.s);
 bad.otherworld[id].accords.a.until+=3600;
 assert.throws(()=>validate(bad),/invalid otherworld/);
 const travel=m.departure;
 act(travel);
 assert.equal(j.row(id),undefined);
 assert.ok(j.s.actors.a.knowledge.includes(m.custom));
 validate(j.s);
});

test('an elemental can answer by signs, accept stabilisation and speak without a new species or pact',()=>{
 const j=visit('dravaryn'),{act,opt}=j,id='elemental-cinderwake';
 j.approach('cinderwake');
 const species=j.s.actors[id].wildlife.species;
 assert.ok(!speakingBeast(j.s,id));
 act(opt(id,'trace'));act(opt(id,'bargain'));
 assert.equal(opt(id,'release'),undefined);
 act(opt(id,'restore'));
 assert.ok(speakingBeast(j.s,id));
 assert.equal(j.s.actors[id].wildlife.species,species);
 assert.equal(j.s.actors[id].living.race,undefined);
 assert.equal(j.s.covenant?.[id],undefined);
 assert.equal(view(j.s,'a','player').encounters.find(x=>x.anchor==='core').restored,true);
 validate(j.s);
});

test('each society offers its own shelter, contingent on presence and one live agreement',()=>{
 // Small effect fixtures isolate clock, channel and injury boundaries.
 const living={health:{hp:80,maxHp:100,injuries:[]}};
 const s={time:20,actors:{a:{living,location:'ford'},b:{living:structuredClone(living),mana:20,
  location:'ford',wildlife:{species:'visitors'}}},otherworld:{b:{accords:{a:{revision:1,until:200}},
  shelters:{a:{revision:2,until:150}}}},wildSpecies:{visitors:{otherworld:{paths:[]}}}};
 const effect=(kind,channel)=>{
  s.wildSpecies.visitors.otherworld.kind=kind;
  return offeredShelter(s,'a',channel);
 };
 assert.equal(effect('djinn','environment'),35);
 assert.equal(effect('ifrit','environment'),40);
 assert.equal(effect('angel','spiritual'),20);
 assert.equal(effect('monster','kinetic'),15);
 living.health.hp=40;
 assert.equal(effect('angel','spiritual'),40);
 assert.equal(effect('monster','kinetic'),35);
 assert.equal(effect('devil','magical'),35);
 assert.equal(effect('demon','kinetic'),30);
 s.actors.b.living.health.hp=42;
 assert.equal(effect('demon','kinetic'),0);
 assert.equal(effect('ghost','kinetic'),35);
 s.actors.a.combatGuard={until:65};
 assert.equal(effect('ghost','kinetic'),0);
 assert.equal(effect('undead','kinetic'),20);
 assert.equal(effect('elemental','magical'),20);
 assert.equal(effect('spirit','spiritual'),25);
 s.actors.b.location='bank';
 assert.equal(effect('spirit','spiritual'),0);
 s.actors.b.location='ford';s.time=141;
 assert.equal(effect('devil','magical'),0);
 s.time=150;assert.equal(effect('djinn','kinetic'),0);
});
