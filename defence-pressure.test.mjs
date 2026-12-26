import {test} from 'node:test';
import assert from 'node:assert/strict';
import {defenceWorld,warrant,raised,watch,order} from './defence-world.fixture.mjs';
import {step} from './estate-charters.fixture.mjs';
import {defenceCover} from './defence-pressure.mjs';
import {civilianPressure,civilianPressureAt} from './civilian-economy.mjs';
import {dailyNeed} from './military-logistics.mjs';
import {applyWarfare} from './warfare.mjs';

const post=s=>s.territorialDefence.districts.town;
const unit=s=>s.militaryUnits[post(s).unit];
const town=s=>s.civilianSettlements.town;
const population=c=>c.resident+c.displaced+c.allocated+(c.deceased??0);
function front(count=10){
 const initial=warrant(defenceWorld());
 const s=watch(count===10?raised(initial):order(initial,'raise-company',{count}));
 s.militaryFronts={gate:{campaign:'siege',location:'yard',terrain:'fortified',fortification:80,owner:'house',revision:s.revision}};
 return s;
}
test('local cover is a read-only quote and a battle spends from one real roster',()=>{
 const s=front(),snapshot=structuredClone(s),u=unit(s),c=town(s),old=town(snapshot);
 assert.equal(defenceCover(s,'town'),1);
 assert.deepEqual(s,snapshot);
 const r=civilianPressure(s,'gate',2);
 assert.deepEqual(r.defence,{prevented:1,suppliesSpent:1});
 assert.equal(r.infrastructureLoss,1);
 assert.equal(r.displaced,Math.ceil(old.resident/200));
 assert.equal(c.stability,old.stability-1);
 assert.equal(c.infrastructure,old.infrastructure-1);
 assert.equal(population(c),population(old));
 assert.equal(c.allocated,old.allocated);
 assert.equal(u.supplies,unit(snapshot).supplies-1);
 assert.equal(u.revision,s.revision);
 assert.deepEqual(s.goods,snapshot.goods);
 assert.deepEqual(s.economy,snapshot.economy);
});
test('a successful siege spends attacker and watch provisions separately and never shields the wall or runes',()=>{
 const s=front(),before=unit(s).supplies;
 s.militaryUnits.raiders={active:10,supplies:6};
 s.runicArtifacts={ward:{integrity:100}};
 s.runicSites={ward:{location:'yard',pattern:'sigil'}};
 s.runicPatterns={sigil:{law:'law',material:'slate'}};
 s.runicLaws={law:{materials:{slate:{durability:100}}}};
 const order={p:{kind:'breach',front:'gate',campaign:'siege',unit:'raiders'},amount:4};
 const failed=applyWarfare(s,{},order,false);
 assert.equal(failed.civilian,undefined);
 assert.equal(unit(s).supplies,before);
 const hit=applyWarfare(s,{},order,true);
 assert.equal(hit.change,-4);
 assert.equal(s.militaryFronts.gate.fortification,76);
 assert.equal(hit.civilian.infrastructureLoss,0);
 assert.equal(hit.civilian.displaced,0);
 assert.equal(hit.civilian.runicDamage[0].integrityLoss,1);
 assert.equal(s.runicArtifacts.ward.integrity,99);
 assert.equal(s.militaryUnits.raiders.supplies,4);
 assert.equal(unit(s).supplies,before-1);
});
test('watch strength is bounded, protects feeding and cannot spend twice for one incident',()=>{
 const s=front(),u=unit(s);
 u.supplies=dailyNeed(u)+1;
 assert.equal(civilianPressure(s,'gate',1).defence.prevented,1);
 assert.equal(defenceCover(s,'town'),0);
 assert.equal(civilianPressure(s,'gate',1).infrastructureLoss,1);
 assert.equal(u.supplies,dailyNeed(u));
});
test('a veteran company can limit losses without spending on unavoidable destruction',()=>{
 const s=front(15),u=unit(s);
 Object.assign(u,{training:55,morale:80,supplies:12});
 assert.equal(defenceCover(s,'town'),3);
 assert.equal(civilianPressure(s,'gate',10).infrastructureLoss,7);
 assert.equal(u.supplies,9);
 town(s).infrastructure=1;
 assert.equal(civilianPressure(s,'gate',8).defence,undefined);
 assert.equal(u.supplies,9);
});
test('watch checks current control, fitness, custody, time and formation identity independently of warrants',()=>{
 const base=front();
 delete post(base).warrant;
 assert.equal(defenceCover(base,'town'),1);
 for(const change of [
  s=>delete s.territorialDefence,s=>delete post(s).watch,s=>s.time=post(s).watch.until,
  s=>post(s).watch.posted=s.time+1,s=>unit(s).home='away',s=>unit(s).location='away',
  s=>unit(s).org='raiders',s=>unit(s).sourceSettlement='other',s=>unit(s).active=4,
  s=>unit(s).training=24,s=>unit(s).morale=49,s=>unit(s).assembly={until:s.time+1},s=>unit(s).surrenderOffer={until:s.time+1},
  s=>unit(s).custody={active:2,wounded:0},s=>s.militaryFronts.gate.owner='raiders',
  s=>unit(s).supplies=dailyNeed(unit(s)),s=>town(s).resident=0
 ]){
  const s=structuredClone(base),u=unit(s);
  change(s);
  const supplies=u.supplies;
  assert.equal(defenceCover(s,'town'),0,String(change));
  assert.equal(civilianPressure(s,'gate',2).infrastructureLoss,2,String(change));
  assert.equal(u.supplies,supplies);
 }
});
test('natural terrain loss, superseded fronts and exceptional destruction bypass the watch',()=>{
 const base=front();
 for(const amount of [1,2,100]){
  const s=structuredClone(base);
  const hit=civilianPressureAt(s,'yard',amount);
  assert.equal(hit.infrastructureLoss,Math.min(town(base).infrastructure,amount));
  assert.equal(hit.defence,undefined);
  assert.equal(unit(s).supplies,unit(base).supplies);
 }
 const s=structuredClone(base);
 assert.equal(civilianPressure(s,'gate',50).infrastructureLoss,50);
 s.militaryFronts.later={...s.militaryFronts.gate,supersedes:'gate'};
 assert.equal(civilianPressure(s,'gate',1).infrastructureLoss,1);
 assert.equal(unit(s).supplies,unit(base).supplies);
});
test('resolving and replaying an actual battle debits the watch once in addition to combat rations',()=>{
 const s=front(),revision=s.revision;
 s.actors.c.location='yard';
 s.militaryCampaigns={siege:{name:'West Ward siege',sides:['crown','house'],status:'active',revision}};
 s.militaryUnits.raiders={org:'crown',commander:'c',name:'Scouts',kind:'infantry',location:'yard',home:'yard',
  capacity:5,training:10,supplyItem:'grain',reserve:0,active:5,wounded:0,dead:0,deserted:0,morale:60,supplies:6,revision};
 s.politics??={treaties:{},rivalries:[],nominations:{}};
 s.politics.rivalries.push({from:'crown',to:'house',revision});
 s.targets.assault={location:'yard',progress:0,context:{actorId:'c',description:'Attack the fortified gate',
  dc:1,cost:0,seconds:5,uses:1,requiresKnowledge:[],successFacts:[]},
  warfare:{kind:'battle',campaign:'siege',unit:'raiders',front:'gate'}};
 const out=step(s,{actorId:'c',intent:'attempt',targetId:'assault'}),report=out.result.military;
 assert.equal(report.civilian.infrastructureLoss,1);
 assert.equal(report.civilian.defence.suppliesSpent,1);
 assert.equal(unit(out.state).supplies,unit(s).supplies-report.defenders[0].suppliesSpent-1);
 assert.equal(population(town(out.state)),population(town(s)));
});
