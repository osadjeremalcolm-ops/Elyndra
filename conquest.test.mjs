import test from 'node:test';
import assert from 'node:assert/strict';
import {warWorld,war,warning,company,warOrder,fileWar,crisis} from './war-world.fixture.mjs';
import {register,perform,scope,step} from './estate-charters.fixture.mjs';
import {validate,resolveCurrent,inspectLocalActions} from './engine.mjs';
import {localDesk} from './family-support.mjs';
import {compactScene} from './gm-turn.mjs';
import {warChoices,warGoals,warView,nextWarBoundary} from './war-actions.mjs';
import {stage,day,held,secured} from './conquest.mjs';
import {militaryAllied,militaryHostile,ownerAt} from './military-territory.mjs';
import {jurisdictionAt} from './political-geography.mjs';
import {politicsView} from './politics.mjs';
import {rival} from './sovereign-diplomacy.mjs';
import {defencePost,condition} from './territorial-defence.mjs';

const claim={kind:'press-claim',home:'town',target:'east'};
const book=s=>s.conquest.wars[crisis(s)];
const host=s=>s.territorialDefence.districts.town.unit;
const decision=(s,kind)=>({kind,war:crisis(s)});
const west=s=>company(s,'b','town');
function reject(s,actorId,inputs){
 const q={...scope(s),actorId,targetId:localDesk(s,actorId),intent:'enterprise',inputs};
 const out=resolveCurrent(s,q,s.actors[actorId].controller);
 assert.equal(out.result.status,'rejected');assert.equal(out.state,s);
}
function refusal(s,id,kind){reject(s,id,decision(s,kind));}
function order(s,id,kind){
 const targetId=Object.keys(book(s).orders).find(k=>{
  const t=s.targets[k];return t.context.actorId===id&&t.location===s.actors[id].location&&t.warfare.kind===kind;
 });
 assert.ok(targetId,kind);
 return step(s,{actorId:id,intent:'attempt',targetId}).state;
}
function institution(s,name,id){
 s.world.entities[name]={kind:'guild',name,summary:name,links:[],revision:0};
 s.organisations[name]={...structuredClone(s.organisations.house),members:{[id]:{role:'leader',standing:0,joinedAt:0}}};
 s.economy.balances[name]=50;s.goods.stocks[name]={};
}
function council(){
 const s=warWorld(false);
 institution(s,'law','a');institution(s,'temple','d');
 s.courtGovernment.seats.manor={form:'assembly',delegations:['law','temple']};
 return register(s,{conquest:{version:1}});
}
function launch(s=west(warWorld())){
 let n=warning(s);n.time=book(n).arrives+day;
 n=warOrder(n,'b','commit-company');
 return warOrder(n,'b','declare-war');
}
test('Registration is prospective and only an informed local officer can file across a real frontier',()=>{
 const base=warWorld(false);reject(base,'b',claim);
 const s=register(base,{conquest:{version:1}});
 for(const key of ['actors','goods','economy','militaryUnits','politicalGeography','targets','time'])assert.deepEqual(s[key],base[key]);
 assert.deepEqual(warChoices(s,'b'),[claim]);assert.deepEqual(warChoices(s,'a'),[]);
 assert.ok(inspectLocalActions(s,'b','b').options.some(x=>x.inputs?.kind==='press-claim'));
 reject(s,'a',claim);reject(s,'b',{...claim,to:'crown'});reject(s,'c',claim);
 for(const key of ['road','back']){
  const n=structuredClone(s);delete n.targets[key];assert.deepEqual(warChoices(n,'b'),[]);
 }
 const t=fileWar(s);assert.equal(t.militaryCampaigns,undefined);
 assert.equal(warView(t,'a'),undefined);assert.equal(warView(t,'c'),undefined);
 assert.equal(nextWarBoundary(t,'b'),t.time+3600);
 reject(t,'b',claim);refusal(t,'b','issue-ultimatum');
 const n=warOrder(t,'b','cancel-claim');assert.equal(n.politics?.rivalries?.length??0,0);
});
test('Binding institutions must genuinely consent. Votes do not survive loss of authority',()=>{
 let s=fileWar(west(council()));
 s=warOrder(s,'a','support-claim');refusal(s,'a','support-claim');
 s.time+=3600;refusal(s,'b','issue-ultimatum');
 const split=warOrder(structuredClone(s),'d','oppose-claim');refusal(split,'b','issue-ultimatum');
 s=warOrder(s,'d','support-claim');s=warOrder(s,'b','issue-ultimatum');
 assert.equal(book(s).arrives,s.time+1200);assert.equal(warView(s,'c'),undefined);
 assert.equal(nextWarBoundary(s,'c'),Infinity);
 assert.equal(rival(s,'crown','house'),false);assert.equal(rival(s,'house','crown'),true);
 assert.equal(politicsView(s,'c').rivalries.length,0);
 assert.equal(condition(s,defencePost(s,'c')).concern,false);
 s.time=book(s).arrives;assert.ok(warView(s,'c'));
 assert.equal(politicsView(s,'c').rivalries.length,1);
 assert.equal(condition(s,defencePost(s,'c')).concern,true);
 s=warOrder(s,'b','commit-company');refusal(s,'b','declare-war');
 s.time+=day;s.actors.d.location='port';refusal(s,'b','declare-war');s.actors.d.location='yard';
 s=warOrder(s,'b','declare-war');assert.equal(s.militaryCampaigns[crisis(s)].status,'active');
});
test('Withdrawal of a commitment, loss of supplies, expiry and a ratified truce prevent escalation',()=>{
 let s=warning(west(warWorld()));s.time=book(s).arrives+day;
 refusal(s,'b','declare-war');
 s=warOrder(s,'b','commit-company');
 const n=warOrder(structuredClone(s),'b','recall-pledge');refusal(n,'b','declare-war');
 const late=structuredClone(s);late.time=book(late).expires-60;refusal(late,'b','declare-war');
 const short=structuredClone(s);short.militaryUnits[host(s)].supplies=1;refusal(short,'b','declare-war');
 let peace=perform(s,'c',{kind:'draft-accord',other:'house',term:'truce'}).state;
 const mission=Object.keys(peace.diplomacy.missions)[0];peace.time+=3600;
 peace=perform(peace,'c',{kind:'send-accord',mission,round:1}).state;
 peace.time+=4800;peace=perform(peace,'b',{kind:'accept-accord',mission,round:1}).state;
 assert.equal(stage(peace,crisis(peace),book(peace)),'cancelled');
 refusal(peace,'b','recall-pledge');refusal(peace,'b','declare-war');assert.equal(peace.militaryCampaigns,undefined);
});
test('March, capture, garrison, concession and restoration retain distinct histories and institutions',()=>{
 let s=launch();const k=crisis(s),goal=book(s).objective;
 s=order(s,'b','march');assert.equal(ownerAt(s,'port'),'crown');
 s=order(s,'b','capture');
 assert.equal(ownerAt(s,'port'),'house');assert.equal(jurisdictionAt(s,'port').occupied,true);
 assert.equal(s.politicalGeography.provinces.court.sovereign,'crown');
 assert.equal(s.civilianSettlements.east.founder,'crown');assert.equal(defencePost(s,'c'),undefined);
 assert.equal(s.militaryCampaigns[k].status,'active');refusal(s,'c','concede-front');refusal(s,'b','secure-hold');
 const windows=compactScene(s,'c',{records:['war']}).status.windows;
 assert.match(JSON.stringify(windows),/Held by/);assert.doesNotMatch(JSON.stringify(windows),/pledges|morale|orders|supplies|frontier-/);
 s.time+=day;
 const food=s.militaryUnits[host(s)].supplies;
 s=warOrder(s,'b','secure-hold');assert.equal(s.militaryUnits[host(s)].supplies,food-1);
 refusal(s,'b','secure-hold');assert.ok(secured(s,k,book(s),held(s,book(s))));
 const gone=order(structuredClone(s),'b','withdraw');refusal(gone,'c','concede-front');
 s=warOrder(s,'c','concede-front');
 assert.equal(s.militaryCampaigns[k].status,'ended');assert.equal(ownerAt(s,'port'),'house');
 s=order(s,'b','withdraw');s=warOrder(s,'b','restore-control');
 assert.equal(ownerAt(s,'port'),'crown');assert.ok(defencePost(s,'c'));
 assert.deepEqual(s.militaryFronts[goal].occupations.map(x=>x.to),['house','crown']);refusal(s,'b','restore-control');
 assert.deepEqual(s.organisations.crown.members.c.role,'leader');validate(JSON.parse(JSON.stringify(s)));
});
test('An auxiliary company decides whether to serve. Its oath neither invents rivalries nor displaces local rule',()=>{
 const world=warWorld();institution(world,'lord','d');
 world.politicalGeography.provinces.manor.sovereign='lord';
 world.diplomacy.capitals={lord:'manor',crown:'court'};validate(world);
 let s=company(west(world),'c','east');
 s=perform(s,'d',claim).state;s.time+=3600;
 s=warOrder(s,'d','issue-ultimatum');s.time=book(s).arrives+day;
 refusal(s,'d','declare-war');refusal(s,'d','commit-company');
 s=warOrder(s,'b','commit-company');s=warOrder(s,'d','declare-war');
 const w=s.militaryCampaigns[crisis(s)];
 assert.deepEqual(w.joined,['house']);assert.ok(militaryHostile(s,w,'house','crown'));
 assert.ok(militaryAllied(s,w,'lord','house'));assert.equal(ownerAt(s,'yard'),'house');
 assert.equal(defencePost(s,'b').org,'house');assert.equal(s.politics.rivalries.length,1);
 assert.equal(s.politics.rivalries[0].from,'lord');
 assert.equal(order(s,'b','march').actors.b.location,'port');
});
test('A later claim inherits the real prior front. Earlier commands cannot move troops into a new war',()=>{
 let s=launch(),old=crisis(s);const prior=book(s).origin;
 s=warOrder(s,'b','abandon-offensive');assert.equal(stage(s,old,book(s)),'ended');
 reject(s,'b',claim);
 s.time+=8*day;
 s=fileWar(s);const k=Object.keys(s.conquest.wars).at(-1);
 const act=(s,kind)=>perform(s,'b',{kind,war:k}).state;
 s.time+=3600;s=act(s,'issue-ultimatum');
 s.time=s.conquest.wars[k].arrives+day;
 // The previous peaceful duty term has expired. Pay the actual reservists again.
 s=perform(s,'b',{kind:'open-defence',district:'town'}).state;
 s=perform(s,'b',{kind:'recall-company',district:'town'}).state;
 s=act(s,'commit-company');s=act(s,'declare-war');
 assert.equal(s.militaryFronts[s.conquest.wars[k].origin].supersedes,prior);
 assert.ok(Object.keys(s.conquest.wars[old].orders).every(k=>s.targets[k].progress===0));
});
test('Current records reject tampered declarations, fabricated controls and forged mandate timestamps',()=>{
 const s=war(warWorld());
 for(const change of [w=>w.declared=w.filed,w=>w.objective='missing',w=>w.by='phantom',
  w=>w.sent=w.filed,w=>w.expires++,w=>w.votes=[{org:'other',support:true,by:'c',at:w.filed}],w=>w.pledges[host(s)].at=w.declared+1,w=>w.pledges={}]){
  const copy=structuredClone(s);change(book(copy));assert.throws(()=>validate(copy));
 }
});
test('An ambitious world officer may pursue an existing rivalry. Peace and the player have no automatic claim',()=>{
 const s=warWorld(),a=s.actors.b;a.controller='world';
 a.agency={personality:{caution:10,diligence:90,compassion:25,ambition:95,sociability:40},
  goals:[],relationships:{},memory:[],consents:[],shareable:[],carePolicy:'open',routine:{interval:600,nextAt:s.time}};
 assert.deepEqual(warGoals(s,'b'),[]);assert.deepEqual(warGoals(s,'c'),[]);
 s.politics={treaties:{},rivalries:[{from:'house',to:'crown',revision:s.revision}],nominations:{}};
 assert.deepEqual(warGoals(s,'b'),[claim]);
 a.agency.personality.caution=99;assert.deepEqual(warGoals(s,'b'),[]);
});
test('Only an observed native achievement benefiting the rival can deter a claim',()=>{
 const s=company(warWorld(),'c','east'),a=s.actors.b;
 a.controller='world';a.agency={personality:{ambition:70,diligence:80,caution:40,compassion:40,sociability:40}};
 s.politics={treaties:{},rivalries:[{from:'house',to:'crown',revision:s.revision}],nominations:{}};
 // A fixture for the completed output of a paid shield, not a live reserve.
 const unit=s.territorialDefence.districts.east.unit;
 const combat={kind:'battlefield',mode:'protect',unit,front:'gate'};
 s.targets.ward={context:{actorId:'c'},combat};
 s.history.display={result:{status:'committed',success:true,combat:{...combat,hit:true,
  targetId:'ward',power:{system:'arcane',capacity:900}}}};
 s.world.facts.shield={nativeAchievement:{receipt:'display'}};
 assert.deepEqual(warGoals(s,'b'),[claim]);
 a.knowledge.push('shield');assert.deepEqual(warGoals(s,'b'),[]);
 s.targets.ward.secret=true;assert.deepEqual(warGoals(s,'b'),[claim]);
 delete s.targets.ward.secret;s.history.display.result.success=false;
 assert.deepEqual(warGoals(s,'b'),[claim]);
});
