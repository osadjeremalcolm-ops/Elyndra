import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createStartingWorld} from './starting-world.mjs';
import {establishedLives} from './established-lives.mjs';
import {continentalLives} from './starting-world-lives.mjs';
import {resolveCurrent,validate} from './engine.mjs';
import {runicHandOff,runicRole} from './company-runic.mjs';
import {personalManifestations} from './personal-manifestations.mjs';

const maker='lythria-ruler',heir='lythria-heir';
const request=(s,action)=>({campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,requestId:'shore-'+s.revision,...action});
const author=(s,inputs)=>request(s,{intent:'gm-register',inputs});
function step(s,q){
 const out=resolveCurrent(s,q,'gm');
 assert.equal(out.result.status,'committed',out.result.reason);
 return out.state;
}
function opening(){
 const s=createStartingWorld({campaignId:'coastal-workshop',region:'dravaryn',playerName:'Visitor'});
 if(s.runic?.[maker]?.order)return s;
 const [input]=establishedLives(s,{seed:3454848347,ids:[maker],templates:new Set([maker]),individuals:continentalLives(s)});
 return step(s,author(s,input));
}
const start=opening(),location=start.actors[maker].location,law=start.runic[maker].law;
const personal=Object.keys(start.runic[maker].patterns).find(k=>start.runicPatterns[k].personal===maker);
const lamp='continental-warm-pattern-5';
const entity=name=>({kind:'object',name,summary:'An old cargo instrument from the coast.',links:[{kind:'actor',id:maker}]});
function input(){
 return {
  facts:{'fact-salt':{entityId:start.world.facts[start.runic[maker].historicalOrder.fact].entityId,kind:'fact',discovery:'narrative',text:'The lamp lit the stairs. The separate plate is still waiting for its first trial.'}},
  entities:{tray:entity('The salt tray'),lantern:entity('The hooded lamp')},
  runicSites:{tray:{location,pattern:personal},lantern:{location,pattern:lamp,portable:true}},
  priorInscriptions:{[maker]:{fact:'fact-salt',inscriptions:{tray:{integrity:49,charge:0},lantern:{integrity:35,charge:112}}}}
 };
}
const reg=author(start,input()),after=step(start,reg);
const work=(kind,extra)=>({location,progress:0,runic:{law,subject:'lantern',kind,seconds:8,dc:1,...extra}});
const opportunities=step(after,author(after,{targets:{
 offer:work('offer-artifact',{other:heir}),returnLamp:work('offer-artifact',{other:maker}),borrow:work('accept-artifact'),feed:work('charge-core',{amount:12}),
 first:{location,progress:0,context:{actorId:maker,description:'Trace the light beneath the crust.',dc:1,cost:0,seconds:2,uses:1,requiresKnowledge:['fact-salt'],successFacts:[]},runicUse:{site:'tray',application:start.runicLaws[law].glyphs[start.runicPatterns[personal].glyphs[0]].application}}
}}));
function act(s,id,targetId){
 const move=runicRole(s,id).preparation.find(x=>x.targetId===targetId);
 assert.ok(move,targetId);
 return step(s,request(s,{actorId:id,intent:move.intent,targetId}));
}

test('an earlier toolkit preserves practice, progression, reserves, player knowledge and every existing footing',()=>{
 assert.equal(after.time,start.time);assert.equal(after.rng,start.rng);
 assert.deepEqual(after.runic,start.runic);assert.deepEqual(after.actors.a,start.actors.a);
 assert.deepEqual(after.goods,start.goods);assert.deepEqual(after.targets,start.targets);
 assert.equal(after.actors[maker].mana,start.actors[maker].mana);
 assert.deepEqual(after.actors[maker].knowledge,[...start.actors[maker].knowledge,'fact-salt']);
 assert.ok(!after.runicArtifacts[personal+'-site']);
 assert.equal(resolveCurrent(after,reg,'gm').state,after);
 assert.equal(resolveCurrent(start,reg,'player').result.status,'rejected');
 const before=structuredClone(after),role=runicRole(after,maker);
 assert.deepEqual(after,before);assert.equal(role.signatures[0].proven,false);
 const item=role.tools.find(t=>t.site==='lantern');
 assert.deepEqual(item.strike,['warm']);assert.deepEqual(item.counter,['magical']);
 assert.ok(item.operation.charge>0);assert.equal(item.operation.mana,0);assert.ok(item.canOffer);
 assert.equal(role.tools.find(t=>t.site==='tray').blocked,'demonstration');
});
test('the maker must demonstrate the actual signature and pay separately to restore stored charge',()=>{
 const s=act(opportunities,maker,'first');
 assert.ok(s.actors[maker].mana<opportunities.actors[maker].mana);
 assert.equal(s.runicArtifacts.tray.proven,true);
 assert.ok(personalManifestations(s,maker).some(x=>x.foundation.id==='tray'));
 assert.ok(!runicRole(s,maker).preparation.some(x=>x.targetId==='first'));
 const t=act(s,maker,'feed');assert.equal(t.actors[maker].mana,s.actors[maker].mana-12);
 assert.equal(t.runicArtifacts.lantern.charge,s.runicArtifacts.lantern.charge+12);
 validate(t);
});
test('a portable lamp travels only after its holder and recipient take separate actions',()=>{
 assert.ok(!runicRole(opportunities,heir)?.tools.length);
 assert.equal(runicHandOff(opportunities,heir,opportunities.targets.borrow),false);
 const s=act(opportunities,maker,'offer');
 assert.equal(runicHandOff(s,heir,s.targets.borrow),true);
 assert.equal(runicHandOff(s,heir,s.targets.feed),false);
 assert.equal(runicHandOff(s,heir,{...s.targets.borrow,secret:true}),false);
 assert.equal(s.runicArtifacts.lantern.owner,maker);
 assert.deepEqual(runicRole(s,heir).incoming,[{site:'lantern',from:maker}]);
 const t=act(s,heir,'borrow');
 assert.equal(t.runicArtifacts.lantern.owner,heir);
 assert.equal(t.runicArtifacts.lantern.creator,maker);
 assert.equal(runicRole(t,maker).support[0].holder,heir);
 assert.equal(runicRole(t,heir).tools[0].charge,112);
 assert.ok(!runicRole(t,maker).tools.some(x=>x.site==='lantern'));
 assert.equal(runicHandOff(t,heir,t.targets.returnLamp),true);
 assert.equal(runicHandOff(t,heir,work('offer-artifact',{other:'a'})),false);
 const returned=act(act(t,heir,'returnLamp'),maker,'borrow');
 assert.equal(returned.runicArtifacts.lantern.owner,maker);
 assert.equal(returned.runicArtifacts.lantern.charge,112);
 validate(t);
});
test('an invalid historical plate cannot attach stock, proof, mastery, an overcharged core or another toolkit',()=>{
 const bad=[
  b=>b.stocks={[maker]:{'continental-inscription-plate':2}},
  b=>b.priorInscriptions[maker].inscriptions.tray.proven=true,
  b=>b.runicSites.tray.pattern='continental-runic-unified-pattern',
  b=>b.priorInscriptions[maker].inscriptions.lantern.charge=721,
  b=>b.entities.extra=entity('Hidden spare')
 ];
 for(const edit of bad){
  const b=input();edit(b);
  const x=resolveCurrent(start,author(start,b),'gm');
  assert.equal(x.result.status,'rejected');assert.equal(x.state,start);
 }
 const another=input(),plan=another.priorInscriptions[maker];
 another.facts={'fact-more':another.facts['fact-salt']};plan.fact='fact-more';
 another.runicSites={spare:another.runicSites.lantern};another.entities={spare:entity('Replacement')};
 plan.inscriptions={spare:plan.inscriptions.lantern};
 assert.equal(resolveCurrent(after,author(after,another),'gm').result.status,'rejected');
});
test('an empty, broken or absent instrument gives no combat option, while portable tools travel',()=>{
 const s=structuredClone(opportunities);
 const tool=site=>runicRole(s,maker).tools.find(x=>x.site===site);
 s.runicArtifacts.lantern.charge=0;
 assert.ok(tool('lantern').blocked);
 assert.equal(tool('lantern').strike,undefined);
 assert.equal(tool('lantern').counter,undefined);
 s.runicArtifacts.lantern.charge=112;
 s.runicArtifacts.lantern.integrity=0;
 assert.equal(tool('lantern').blocked,'broken');
 s.runicArtifacts.lantern.integrity=35;
 s.actors[maker].location=s.actors.a.location;
 assert.equal(tool('tray').blocked,'elsewhere');
 assert.deepEqual(tool('lantern').strike,['warm']);
 assert.ok(!runicRole(s,maker).preparation.some(x=>x.targetId==='first'));
});
