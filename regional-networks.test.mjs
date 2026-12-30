import test from 'node:test';
import assert from 'node:assert/strict';
import {currentFixture,currentRulesReason,decodeCurrent,resolveCurrent as resolve} from './engine.mjs';
import {prepareStartingWorld} from './starting-world.mjs';
import {emptyWorld} from './world-registry.mjs';
import {ordinaryHuman} from './living-actor.mjs';
import {dailyCivilian} from './civilian-economy.mjs';
import {prepareProfession} from './professions.mjs';
import {regionAt} from './world-scope.mjs';
import {jurisdictionAt} from './political-geography.mjs';
import {regionalBatches,regionalContext} from './regional-networks.mjs';
import {citesSubject} from './story-subjects.mjs';

function request(s,intent,fields){
 return {campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,
  requestId:'regional-'+intent+'-'+s.revision,intent,...fields};
}
function commit(s,q,principal){
 const {result,state}=resolve(s,q,principal);
 assert.equal(result.status,'committed',result.detail??result.reason);
 return state;
}
const register=(s,inputs)=>commit(s,request(s,'gm-register',{inputs}),'gm');
const act=(s,intent,targetId)=>commit(s,request(s,intent,{actorId:'a',targetId}),'player');

function checkDistrict(s,k){
 const r=regionalContext(s,'reach-'+k+'-village');
 const {village,wilds,root,capital,speaker,factor,clan,company,district,record,claimant,report}=r;
 assert.equal(regionalContext(s,capital).village,village);
 assert.equal(regionalContext(s,wilds).clan,clan);
 assert.ok(regionAt(s,village));
 assert.equal(regionAt(s,village),regionAt(s,wilds));
 for(const [key,from,to] of [['road',capital,village],['trail',village,wilds]]){
  const road=s.targets[root+'-'+key],back=s.targets[root+'-'+key+'-return'];
  assert.deepEqual([road.location,road.travel.to,back.location,back.travel.to],[from,to,to,from]);
  assert.ok(road.travel.seconds>0&&back.travel.seconds>0);
 }
 const c=s.civilianSettlements[district],{production,need}=dailyCivilian(c,s);
 assert.equal(c.location,village);
 assert.ok(production>=need&&c.governance.confidence[clan]>0);
 assert.ok(s.goods.stocks[district][c.food]>=need);
 assert.equal(s.families[clan].organisation,clan);
 assert.ok(s.kinship[speaker].houses.includes(clan));
 assert.ok(s.actors[speaker].agency.relationships[factor]);
 for(const [actorId,org] of [[speaker,clan],[factor,company]]){
  const targetId='work-'+org,t=s.targets[targetId];
  assert.equal(s.organisations[org].members[actorId].role,'chief');
  assert.equal(t.profession.employer,org);
  assert.ok(s.economy.balances[org]>=t.profession.uses*t.profession.wage);
  assert.equal(prepareProfession(s,s.actors[actorId],t,{actorId,targetId,intent:'work'}).reason,undefined);
 }
 const trade=s.targets['buy-'+company].goods;
 assert.equal(trade.vendor,company);
 assert.equal(trade.uses,s.goods.stocks[company][trade.item]);
 assert.equal(s.world.facts[report].kind,'rumour');
 assert.equal(s.world.facts[record].kind,'fact');
 assert.ok(citesSubject(s,s.world.facts[report],claimant));
 assert.ok(!citesSubject(s,s.world.facts[s.organisations[clan].entryFact],claimant));
 assert.ok(s.actors[speaker].agency.shareable.includes(report));
 assert.ok(!s.actors[factor].knowledge.includes(report));
 assert.ok(!s.actors.a.knowledge.includes(record));
 assert.ok(!s.actors[claimant]&&!s.world.entities['identity-'+claimant]);
 return r;
}

// Like the existing Ward, this district already has a civil and physical
// owner. Giving it a village must not replace either, or change the player.
function ward(){
 const s=currentFixture('ward'),capital='era-polity-capital',government='era-polity-authority';
 s.world=emptyWorld('gm');
 Object.assign(s.actors.a,{location:capital,living:ordinaryHuman('Visitor')});
 const names={sky:'realm',land:'world',basin:'region',[government]:'kingdom',[capital]:'city',fern:'species'};
 const entities={},facts={};
 for(const [id,kind] of Object.entries(names)){
  entities[id]={kind,name:id===capital?'Windholm Ward':id,summary:'An established place or institution.',links:[]};
  facts['fact-'+id]={entityId:id,kind:'fact',discovery:'narrative',text:'The existing record for '+id+'.'};
 }
 const field=skill=>({skills:[skill],qualifications:[],levels:[{cp:0,title:'Worker'}]});
 return register(s,{entities,facts,
  characters:{location:capital,context:['fact-'+government],members:[{id:'regent',age:49,race:'human',name:'Ari',story:'Ari administers the roads.'}]},
  accounts:['a',government],stocks:{a:{},[government]:{}},
  organisations:{[government]:{roles:{head:{title:'Regent',rank:2,permissions:['appoint']},helper:{title:'Helper',rank:0,permissions:[]}},
   members:{regent:{role:'head'}},entryRole:'helper',open:false,objectives:{}}},
  professions:{governance:field('administration'),'workshop-service':field('inspection')},
  items:{'highmere-grain':{kind:'food',name:'Grain'},'luminspire-glass':{kind:'material',name:'Glass'}},
  wildSpecies:{fern:{family:'plant',fact:'fact-fern'}},biospheres:{basin:{capacity:60,populations:{fern:15}}},
  worldScopes:{sky:{kind:'realm',fact:'fact-sky',resistance:2},land:{kind:'world',parent:'sky',fact:'fact-land',resistance:2},
   basin:{kind:'region',parent:'land',fact:'fact-basin',resistance:2,locations:[capital]}},
  politicalGeography:{version:1,provinces:{county:{name:'Windholm Country',seat:capital,sovereign:government,locations:[capital]}}}});
}

test('a surveyed province keeps its jurisdiction, prior lives and time across one opt-in adoption and replay',()=>{
 const s=ward(),prior=JSON.stringify(s),q=request(s,'gm-register',{inputs:{regionalNetworks:{}}});
 assert.deepEqual(regionalBatches({}),[]);
 assert.equal(regionalBatches(s).length,1);
 assert.equal(JSON.stringify(s),prior);
 assert.equal(resolve(s,q,'player').result.status,'rejected');
 const n=commit(s,q,'gm');
 for(const [id,a] of Object.entries(s.actors))assert.deepEqual(n.actors[id],a);
 assert.equal(n.time,s.time);
 assert.equal(n.rng,s.rng);
 const r=checkDistrict(n,'windholm');
 for(const place of [r.village,r.wilds])assert.equal(jurisdictionAt(n,place).province,'county');
 assert.equal(r.jurisdiction.civic,r.clan);
 assert.equal(n.world.entities[r.claimant].kind,'reported-spirit');
 assert.equal(regionAt(n,r.village),'basin');
 assert.deepEqual(regionalBatches(n),[]);
 const restored=decodeCurrent(JSON.stringify(n),n.campaignId);
 assert.deepEqual(resolve(restored,q,'gm').state,restored);
 assert.equal(resolve(restored,request(restored,'gm-register',{inputs:{regionalNetworks:{}}}),'gm').result.status,'rejected');
});

test('continental opening connects five economies and leaves the identity behind an elf forest account open',()=>{
 const {state:s}=prepareStartingWorld({campaignId:'roads',seed:16540028,era:'cultivation'});
 assert.equal(currentRulesReason(s),null);
 assert.deepEqual(regionalBatches(s),[]);
 for(const country of ['valedorn','asteria','dravaryn','lythria','elaris'])checkDistrict(s,country);
 assert.equal(s.world.entities['reach-asteria-claimant'].kind,'reported-beast');
 assert.equal(s.world.entities['reach-windholm-village'],undefined); // the sixth polity has another history
 const r=regionalContext(s,'elaris-capital');
 assert.ok(s.world.entities[r.wilds].links.some(l=>l.id==='wildlife-elaris'));
 assert.ok(s.world.entities[r.clan].links.some(l=>l.id==='house-moonveil'));
 assert.ok(s.world.entities[r.company].links.some(l=>l.id==='power-passkeepers'));
 assert.equal(s.actors[r.speaker].living.race,'beastfolk');
 assert.equal(s.actors[r.factor].living.race,'elf');
 // Stand the disposable visitor at Silvergrove and follow both ordinary roads.
 s.actors.a.location=r.capital;
 const n=act(s,'move',r.root+'-road');
 assert.equal(n.actors.a.location,r.village);
 assert.equal(n.time-s.time,s.targets[r.root+'-road'].travel.seconds);
 assert.equal(resolve(n,request(n,'join',{actorId:'a',targetId:'join-'+r.clan}),'player').result.reason,'organisation-knowledge');
 const member=act(act(n,'attempt','read-'+r.clan),'join','join-'+r.clan);
 assert.equal(member.organisations[r.clan].members.a.role,'affiliate');
 assert.ok(!member.kinship?.a?.houses?.includes(r.clan));
 const reader=act(member,'attempt','read-'+r.root+'-record');
 assert.ok(reader.actors.a.knowledge.includes(r.record));
 assert.ok(!reader.actors.a.knowledge.includes(r.report));
 const forest=act(reader,'move',r.root+'-trail');
 assert.equal(forest.actors.a.location,r.wilds);
 assert.equal(act(forest,'move',r.root+'-trail-return').actors.a.location,r.village);
});
