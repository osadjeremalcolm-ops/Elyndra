import test from 'node:test';
import assert from 'node:assert/strict';
import {warWorld,war,crisis} from './war-world.fixture.mjs';
import {warrant,raised} from './defence-world.fixture.mjs';
import {step,perform,scope} from './estate-charters.fixture.mjs';
import {resolveCurrent,validate} from './engine.mjs';
import {localDesk} from './family-support.mjs';
import {recordOccupation} from './military-settlement.mjs';
import {dailyCivilian} from './civilian-economy.mjs';
import {dailyNeed} from './military-logistics.mjs';
import {prepareRelief,applyRelief,validReliefInputs,reliefChoices,reliefView,validateRelief} from './occupation-relief.mjs';

const town=s=>s.civilianSettlements.town,army=s=>s.militaryUnits.column,grain=s=>s.goods.stocks.town.grain;
const district='town',work={kind:'shelter-work',district},food={kind:'share-provisions',district};
const aid={...food,unit:'column'},repair={kind:'repair-district',district,item:'timber'},home={kind:'return-households',district};
const q=(s,id,inputs)=>({...scope(s),actorId:id,intent:'enterprise',targetId:localDesk(s,id),inputs});
function blocked(s,id,x){
 const out=resolveCurrent(s,q(s,id,x),s.actors[id].controller);
 assert.equal(out.result.status,'rejected');assert.equal(out.state,s);
}
function aftermath(){
 // An older war has no matching entry in conquest.wars. Use its actual
 // formation battle and civil pressure to displace the local households.
 const s=raised(warrant(warWorld()));
 const revision=s.revision;
 s.actors.c.location='yard';
 s.militaryCampaigns={siege:{name:'West Ward siege',sides:['crown','house'],status:'active',revision}};
 s.militaryFronts={gate:{campaign:'siege',location:'yard',terrain:'plain',owner:'house',revision}};
 s.militaryUnits.column={org:'crown',commander:'c',name:'Royal column',kind:'infantry',location:'yard',home:'port',
  capacity:20,training:80,supplyItem:'grain',reserve:0,active:20,wounded:0,dead:0,deserted:0,morale:80,supplies:40,revision};
 s.politics??={treaties:{},rivalries:[],nominations:{}};
 s.politics.rivalries.push({from:'crown',to:'house',revision});
 s.targets.assault={location:'yard',progress:0,context:{actorId:'c',description:'Attack the gate',
  dc:1,cost:0,seconds:5,uses:1,requiresKnowledge:[],successFacts:[]},
  warfare:{kind:'battle',campaign:'siege',unit:'column',front:'gate'}};
 const {state:n,result:r}=step(s,{actorId:'c',intent:'attempt',targetId:'assault'});
 assert.ok(r.military.civilian.displaced>0);
 assert.equal(r.military.civilian.displaced,town(n).displaced);
 recordOccupation(n,n.militaryFronts.gate,'crown');
 n.goods.items.timber={name:'Timber',kind:'material'};n.goods.stocks.crown.timber=4;
 n.goods.stocks.crown.grain=15;validate(n);return n;
}
test('paid shelter work during occupation relieves distress without pledging loyalty or conscripting anybody',()=>{
 const s=aftermath(),before=town(s),g=before.governance;
 assert.equal(reliefView(s,'a').some(x=>x.value.includes('Occupation')),true);
 assert.deepEqual(reliefChoices(s,'a'),[work]);assert.deepEqual(reliefChoices(s,'a',true),[]);
 const {state:n,result:r}=perform(s,'a',work);
 assert.equal(n.time-s.time,3600);assert.equal(n.rng,s.rng);assert.equal(r.staminaDelta,-30);
 assert.equal(n.economy.balances.town,s.economy.balances.town-1);
 assert.equal(n.economy.balances.a,s.economy.balances.a+1);assert.equal(grain(n),grain(s)-1);
 assert.equal(n.economy.circulation.enterprises.mobility.people.a.earned,'1');
 assert.equal(town(n).governance.grievances,g.grievances-1);
 assert.deepEqual(town(n).governance.confidence,g.confidence);
 assert.deepEqual(n.militaryUnits,s.militaryUnits);assert.equal(town(n).displaced,before.displaced);
 blocked(n,'a',work);blocked(n,'d',work);
 const forged=structuredClone(n);forged.conquest.relief.town[work.kind].by='d';
 assert.throws(()=>validateRelief(forged),/invalid occupation relief/);
});
test('an occupying commander can distribute only a physically present surplus and local trust follows actual help',()=>{
 const s=aftermath(),reserve=3*dailyNeed(army(s));
 army(s).supplies=reserve+4;s.goods.stocks.town.grain=10;
 blocked(s,'b',aid);blocked(s,'d',food);
 const {state:n,result:r}=perform(s,'c',aid);
 assert.equal(r.finance.transferred,4);assert.equal(army(n).supplies,reserve);
 assert.equal(grain(n),grain(s)+4);assert.deepEqual(n.goods.stocks.crown,s.goods.stocks.crown);
 assert.equal(town(n).governance.confidence.crown,37);
 assert.equal(town(n).governance.confidence.house,town(s).governance.confidence.house);
 blocked(n,'c',food);blocked(n,'c',aid);
 const moved=structuredClone(s);army(moved).location='port';blocked(moved,'c',aid);
 const depleted=structuredClone(s);army(depleted).supplies=reserve;blocked(depleted,'c',aid);
 const fromStores=perform(s,'c',food).state;
 assert.equal(grain(fromStores),grain(s)+15);assert.equal(fromStores.goods.stocks.crown.grain,undefined);
 assert.equal(army(fromStores).supplies,army(s).supplies);
 assert.doesNotMatch(JSON.stringify(reliefView(n,'d')),/column|supplies|treasury|receipt/i);
});
test('peace permits material repair and local return, subject to trust, capacity, terrain and reserves',()=>{
 const s=aftermath();blocked(s,'c',repair);blocked(s,'c',home);
 s.militaryCampaigns.siege.status='ended';blocked(s,'c',home);
 const n=perform(s,'c',repair).state;
 assert.equal(town(n).infrastructure,100);assert.equal(n.goods.stocks.crown.timber,2);
 const trust=town(n).governance.confidence.crown;
 assert.equal(trust,37);blocked(n,'c',home);
 recordOccupation(n,n.militaryFronts.gate,'house');
 const threshold=3*dailyCivilian(town(n)).need;
 const scarce=structuredClone(n);scarce.goods.stocks.town.grain=threshold;
 blocked(scarce,'b',home);blocked(scarce,'a',work);
 const {state:m,result:r}=perform(n,'b',home);
 assert.equal(r.finance.resettled,town(n).displaced);assert.equal(town(m).displaced,0);
 assert.equal(town(m).resident,town(n).resident+town(n).displaced);
 assert.equal(town(m).allocated,town(n).allocated);assert.equal(grain(m),grain(n)-1);
 blocked(m,'b',home);
 assert.ok(reliefView(m,'d').some(x=>x.value.includes('residents housed')));
});
test('work and aid recheck control, civilian reserves, age and private requests at settlement',()=>{
 const s=aftermath();
 const request=q(s,'c',food),p=prepareRelief(s,request,s.targets[request.targetId]);assert.equal(p.reason,undefined);
 const n=structuredClone(s);n.time+=600;n.revision++;recordOccupation(n,n.militaryFronts.gate,'house');
 const prior=structuredClone(n);
 assert.throws(()=>applyRelief(n,request,p),/stale wartime relief/);assert.deepEqual(n,prior);
 for(const change of [
  s=>s.actors.a.living.health.stamina=1,s=>s.lifecycles.a.ageSeconds=10*365*86400,
  s=>s.economy.balances.town=town(s).fiscal.reserveCoins,s=>s.actors.a.location='port'
 ]){
  const m=structuredClone(s);change(m);blocked(m,'a',work);assert.deepEqual(reliefChoices(m,'a'),[]);
 }
 for(const extra of [{wage:9},{district:'constructor'},{unit:'column'}])
  assert.equal(validReliefInputs(q(s,'a',{...work,...extra})),false);
 const old=structuredClone(s);delete old.conquest;
 assert.deepEqual(reliefChoices(old,'a'),[]);assert.deepEqual(reliefView(old,'a'),[]);
});

test('an independent volunteer can staff a shelter without commandeering existing duties',()=>{
 const s=aftermath(),d=s.actors.d;
 d.controller='world';d.agency={personality:{ambition:40,compassion:80,diligence:75,caution:50,sociability:45},
  goals:[],relationships:{},memory:[],consents:[],shareable:[],carePolicy:'open',routine:{interval:3600,nextAt:s.time}};
 assert.deepEqual(reliefChoices(s,'d',true),[work]);
 const n=step(s,{actorId:'d',targetId:'d',intent:'npc-turn'}).state;
 assert.equal(n.conquest.relief.town['shelter-work'].by,'d');
 assert.equal(n.economy.balances.d,s.economy.balances.d+1);
 assert.equal(n.economy.balances.a,s.economy.balances.a);
 d.agency.goals.push({done:false,intent:'work'});assert.deepEqual(reliefChoices(s,'d',true),[]);
 d.agency.goals=[];d.agency.personality.compassion=15;
 assert.deepEqual(reliefChoices(s,'d',true),[]);
});
test('a personal safe conduct cannot move a district crew past an undisclosed holder',()=>{
 const s=aftermath();s.militaryCampaigns.siege.status='ended';
 assert.ok(reliefChoices(s,'c').some(x=>x.kind===repair.kind));
 s.creatureTerritories={d:{location:'yard',warning:'private-warning'}};
 s.creaturePassages={d:{c:{until:s.time+86400,revision:s.revision}}};
 assert.equal(reliefChoices(s,'c').some(x=>x.kind===repair.kind),false);
 assert.equal(reliefChoices(s,'a').some(x=>x.kind===work.kind),false);
 assert.doesNotMatch(JSON.stringify(reliefView(s,'a')),/private-warning|safe conduct|guardian/i);
});

test('a declared frontier war exposes an actual new local need only after a battle',()=>{
 const start=war(warWorld()),k=crisis(start);
 const command=(s,kind)=>{
  const targetId=Object.keys(s.conquest.wars[k].orders).find(id=>{
   const t=s.targets[id];
   return t.context.actorId==='c'&&t.location===s.actors.c.location&&t.warfare.kind===kind;
  });
  assert.ok(targetId,kind);
  return step(s,{actorId:'c',intent:'attempt',targetId}).state;
 };
 assert.deepEqual(reliefChoices(start,'a'),[]);
 const march=command(start,'march'),n=command(march,'battle');
 assert.ok(town(n).displaced>0);
 assert.ok(reliefChoices(n,'a').some(x=>x.kind===work.kind));
 const served=perform(n,'a',work).state;
 assert.equal(town(served).stability,town(n).stability+2);
 assert.equal(town(served).allocated,town(n).allocated);
 assert.equal(served.militaryCampaigns[k].status,'active');
});
