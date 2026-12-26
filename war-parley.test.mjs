import test from 'node:test';
import assert from 'node:assert/strict';
import {resolveCurrent,validate} from './engine.mjs';
import {perform,scope} from './estate-charters.fixture.mjs';
import {war,warWorld,crisis} from './war-world.fixture.mjs';
import {localDesk} from './family-support.mjs';
import {recordOccupation} from './military-settlement.mjs';
import {ownerAt} from './military-territory.mjs';
import {courtAt,officer} from './court-government.mjs';
import {channel,party} from './sovereign-diplomacy.mjs';
import {diplomaticChoices,diplomaticGoals,diplomacyView,nextDiplomaticBoundary,diplomaticNotice} from './diplomatic-actions.mjs';

const draft=other=>({kind:'draft-accord',other,term:'truce'});
const accord=(mission,kind)=>({kind:kind+'-accord',mission,round:1});
function blocked(s,actorId,inputs){
 const q={...scope(s),actorId,intent:'enterprise',targetId:localDesk(s,actorId),inputs};
 const out=resolveCurrent(s,q,s.actors[actorId].controller);
 assert.equal(out.result.status,'rejected');assert.equal(out.state,s);
}
function occupied(west=false){
 const s=war(warWorld()),w=s.conquest.wars[crisis(s)];
 s.time++;s.revision++;
 recordOccupation(s,s.militaryFronts[west?w.origin:w.objective],west?'crown':'house');
 validate(s);return s;
}
for(const [author,recipient,other] of [['b','c','crown'],['c','b','house']]){
 test('Cessation terms travel under occupation from '+author+' to '+recipient+' with both signatures',()=>{
  let s=occupied();
  const k=crisis(s),knowledge=structuredClone(s.actors.c.knowledge);
  assert.equal(party(s,'c'),undefined);assert.equal(officer(s,'c',courtAt(s,'c')),false);
  assert.equal(channel(s,'house','crown'),undefined);
  assert.deepEqual(diplomaticChoices(s,'c'),[draft('house')]);
  const first=perform(s,author,draft(other)),m=first.result.finance.mission;
  s=first.state;
  assert.equal(diplomacyView(s,recipient),undefined);
  assert.equal(diplomaticNotice(s,draft(other),author),s.time);
  assert.equal(nextDiplomaticBoundary(s,author),s.time+3600);
  blocked(s,author,accord(m,'send'));
  s.time+=3600;
  const sent=perform(s,author,accord(m,'send'));
  s=sent.state;
  assert.equal(sent.result.finance.delivery,1200);
  assert.equal(diplomacyView(s,recipient),undefined);
  assert.equal(channel(s,'crown','house'),undefined);
  blocked(s,recipient,accord(m,'accept'));
  s.time+=1200;
  assert.ok(diplomacyView(s,recipient));
  blocked(s,recipient,accord(m,'accept'));
  s.time+=3600;
  blocked(s,author,accord(m,'accept'));
  s=perform(s,recipient,accord(m,'accept')).state;
  assert.equal(s.politics.treaties[m].kind,'truce');
  assert.equal(s.politics.treaties[m].status,'active');
  assert.equal(s.militaryCampaigns[k].status,'ended');
  assert.equal(s.diplomacy.missions[m].signedBy,author);
  assert.equal(s.diplomacy.missions[m].ratifier,recipient);
  assert.deepEqual(s.actors.c.knowledge,knowledge);
  assert.equal(ownerAt(s,'port'),'house');
  assert.equal(party(s,'c'),undefined);
  assert.equal(channel(s,'house','crown'),undefined);
  assert.deepEqual(diplomaticChoices(s,'c'),[]);
  blocked(s,'c',accord(m,'end'));
 });
}
test('An occupied assembly needs its actual delegates and the original signer must still hold office',()=>{
 let s=occupied();
 for(const [org,id] of [['guild','a'],['temple','d']]){
  s.actors[id].location='port';
  s.world.entities[org]={kind:org,name:org,summary:org,links:[{kind:'entity',id:'port'}],revision:0};
  s.organisations[org]={...structuredClone(s.organisations.house),members:{[id]:{role:'leader',standing:0,joinedAt:0}}};
  s.economy.balances[org]=10;s.goods.stocks[org]={};
 }
 s.courtGovernment.seats.court={form:'assembly',delegations:['guild','temple']};
 validate(s);
 const first=perform(s,'c',draft('house')),m=first.result.finance.mission;
 s=first.state;s.time+=3600;
 blocked(s,'c',accord(m,'send'));
 s=perform(s,'a',accord(m,'support')).state;
 blocked(s,'c',accord(m,'send'));
 s=perform(s,'d',accord(m,'support')).state;
 s=perform(s,'c',accord(m,'send')).state;
 s.time=s.diplomacy.missions[m].arrives+3600;
 const moved=structuredClone(s);moved.actors.c.location='yard';
 blocked(moved,'b',accord(m,'accept'));
 s=perform(s,'b',accord(m,'accept')).state;
 assert.equal(s.militaryCampaigns[crisis(s)].status,'ended');
});
test('The exception cannot open other business, another campaign, a blocked road or an ordinary courier route',()=>{
 const s=occupied(),k=crisis(s),w=s.conquest.wars[k];
 const reverse=occupied(true);
 assert.deepEqual(diplomaticChoices(reverse,'b'),[draft('crown')]);
 for(const term of ['trade','exchange','refuge','alliance'])blocked(s,'c',{...draft('house'),term});
 blocked(s,'c',{kind:'introduce-court',other:'house'});
 const spectator=structuredClone(s);spectator.actors.d.location='port';
 blocked(spectator,'d',draft('house'));
 for(const cut of [
  n=>delete n.conquest.wars[k],
  n=>n.militaryCampaigns[k].status='ended',
  n=>n.conquest.wars[k].objective=w.origin,
  n=>n.militaryFronts[w.objective].campaign='other',
  n=>n.militaryFronts[w.objective].owner='third',
  n=>n.actors.c.living.health.hp=0
 ]){
  const n=structuredClone(s);cut(n);
  assert.deepEqual(diplomaticChoices(n,'c'),[]);
 }
 const auto=structuredClone(s),leader=auto.actors.c;
 leader.controller='world';
 leader.agency={personality:{compassion:90,caution:80,diligence:78,ambition:20,sociability:75},goals:[]};
 assert.deepEqual(diplomaticGoals(auto,'c'),[draft('house')]);
 auto.targets.back.travel.knowledge='undisclosed';
 assert.deepEqual(diplomaticGoals(auto,'c'),[]);
 assert.equal(ownerAt(auto,'port'),'house');
});
