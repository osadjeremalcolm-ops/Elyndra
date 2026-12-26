import test from 'node:test';
import assert from 'node:assert/strict';
import {recoveryView,recoveryAt,settleRecovery,validateRecovery} from './living-recovery.mjs';
import {civilianPressureAt} from './civilian-economy.mjs';
import {defenceWorld,warrant,raised,watch} from './defence-world.fixture.mjs';
import {step} from './estate-charters.fixture.mjs';
import {civilisationContext,validate} from './engine.mjs';

const day=86400;
const option=(s,id='a',path='ordinary')=>recoveryView(s,id).options.find(o=>o.path===path);
function prepare(s,id='a',kind='recovery-prepare'){
 const o=civilisationContext(s,id).options.find(o=>o.kind===kind);
 const {state,result}=step(s,{actorId:id,intent:o.intent,targetId:o.targetId});
 assert.equal(result.roll,null);
 assert.equal(result.elapsed,o.seconds);
 assert.equal(result.staminaDelta,-o.stamina);
 assert.equal(state.rng,s.rng);
 return state;
}
test('No automatic progression or casting. Eight individually attained practical methods fit different local hardships',()=>{
 const methods=new Set(),costs=new Set(),base=defenceWorld();
 const specialties={ordinary:'rounds',martial:'damage',arcane:'provisions',soul:'grievances',runic:'damage',
  dimensional:'displacement',transmutation:'provisions',covenant:'displacement',mysticism:'grievances'};
 for(const [path,issue] of Object.entries(specialties)){
  const s=structuredClone(base),a=s.actors.a,c=s.civilianSettlements.town;
  if(path!=='ordinary'){
   const training={circle:0,order:0,proofs:[]};
   s[path==='soul'?'souls':path]={a:training};
   assert.ok(!option(s,'a',path));
   training.circle=training.order=1;training.proofs.push('earned');
   assert.ok(!option(s,'d',path));
  }
  const usual=option(s,'a',path);
  if(issue==='provisions')s.goods.stocks.town.grain=5;
  if(issue==='grievances')c.governance.grievances=55;
  if(issue==='damage')c.infrastructure=66;
  if(issue==='displacement'){c.resident-=15;c.displaced=15;}
  const before=structuredClone(s),o=option(s,'a',path);
  methods.add(o.description);costs.add(o.seconds+'/'+o.stamina);
  assert.deepEqual(s,before);
  assert.equal(o.issue,issue);
  if(path!=='ordinary')assert.equal(o.capacity,usual.capacity+2);
  const targetId='work';
  s.targets[targetId]={location:a.location};
  s.time+=o.seconds;s.revision++;a.living.health.stamina-=o.stamina;
  const x=settleRecovery(s,{...o,targetId,actorId:'a'});
  const civic={at:s.time,actorId:'a',targetId,subject:'town',kind:o.kind,path,...x};
  validateRecovery(s,[{success:true,roll:null,revision:s.revision,elapsed:o.seconds,staminaDelta:-o.stamina,manaDelta:0,civic}]);
  assert.deepEqual(s.goods,before.goods);assert.deepEqual(s.economy,before.economy);
  assert.equal(a.mana,before.actors.a.mana);assert.deepEqual(a.knowledge,before.actors.a.knowledge);
  assert.deepEqual(c,before.civilianSettlements.town);
  assert.equal(recoveryAt(s,'yard').capacity,o.capacity);
  assert.deepEqual(recoveryView(s,'a').options,[]);
 }
 assert.equal(methods.size,9);assert.equal(costs.size,9);
});

test('Crew terms cannot be reset by moving, waiting a day, adding helpers or swapping to service',()=>{
 const base=defenceWorld();
 assert.ok(!option(prepare(base,'a','service-aid')));
 let s=prepare(base);
 assert.ok(!civilisationContext(s,'a').options.some(o=>o.kind.startsWith('service-')));
 const until=s.time+7*day;
 assert.equal(recoveryAt(s,'yard',until),undefined);
 assert.ok(!recoveryAt(s,'port'));
 s.actors.a.location='port';s.time+=day;
 assert.ok(!option(s));
 s.actors.a.location='yard';
 assert.ok(!option(s));
 assert.ok(civilisationContext(s,'a').options.some(o=>o.kind==='service-aid'));
 s=prepare(prepare(s,'b'),'d');
 const rate=recoveryAt(s,'yard');
 assert.deepEqual(rate,{workers:3,until,percent:30,capacity:27});
 s.actors.c.location='yard';
 assert.ok(!option(s,'c'));
 s.time=until;
 assert.ok(!recoveryAt(s,'yard'));
 s=prepare(s);
 assert.equal(recoveryAt(s,'yard').workers,1);
 validate(JSON.parse(JSON.stringify(s)));
 for(const change of [
  r=>r.livingRecovery.districts.town.crew[0].capacity++,
  r=>r.livingRecovery.districts.town.until++,
  r=>r.livingRecovery.workers.a--,
  r=>Object.values(r.history).find(v=>v.result.civic).result.civic.capacity++,
  r=>Object.values(r.history).find(v=>v.result.civic).result.staminaDelta=0
 ]){
  const bad=structuredClone(s);change(bad);assert.throws(()=>validate(bad));
 }
});

test('A hamlet carries fractions between shocks, while exhausted places, collapsing ground and expired plans give no protection',()=>{
 const s=prepare(defenceWorld()),c=s.civilianSettlements.town;
 for(let i=0;i<9;i++)assert.equal(civilianPressureAt(s,'yard',1).displaced,1);
 const hit=civilianPressureAt(s,'yard',1);
 assert.equal(hit.shelter.sheltered,1);assert.equal(hit.displaced,0);
 assert.equal(c.resident,191);assert.equal(c.displaced,9);
 assert.equal(recoveryAt(s,'yard').capacity,8);
 const later=structuredClone(s);later.time=recoveryAt(s,'yard').until;
 assert.equal(civilianPressureAt(later,'yard',20).shelter,undefined);
 const severe=structuredClone(s);
 assert.equal(civilianPressureAt(severe,'yard',90).shelter,undefined);
 const wave=civilianPressureAt(s,'yard',89);
 assert.equal(wave.shelter.sheltered,8);
 assert.equal(wave.displaced,Math.ceil(191*89/200)-8);
 assert.ok(!recoveryAt(s,'yard'));
 assert.equal(civilianPressureAt(s,'yard',1).shelter,undefined);
 assert.equal(c.resident+c.displaced,200);assert.equal(c.infrastructure,0);
});

test('A current watch acts first. Shelter reduces the residual displacement exactly once and leaves damage with the civilian owner',()=>{
 let s=watch(raised(warrant(defenceWorld())));
 const c=s.civilianSettlements.town;
 c.resident+=1800;c.population+=1800;
 s=prepare(s);
 const revision=s.revision;
 s.militaryFronts={gate:{campaign:'siege',location:'yard',terrain:'fortified',fortification:80,owner:'house',revision}};
 s.actors.c.location='yard';
 s.militaryCampaigns={siege:{name:'West Ward siege',sides:['crown','house'],status:'active',revision}};
 s.militaryUnits.raiders={org:'crown',commander:'c',name:'Scouts',kind:'infantry',location:'yard',home:'yard',
  capacity:5,training:10,supplyItem:'grain',reserve:0,active:5,wounded:0,dead:0,deserted:0,morale:60,supplies:6,revision};
 s.politics??={treaties:{},rivalries:[],nominations:{}};
 s.politics.rivalries.push({from:'crown',to:'house',revision});
 s.targets.assault={location:'yard',progress:0,context:{actorId:'c',description:'Attack the fortified gate',
  dc:1,cost:0,seconds:5,uses:1,requiresKnowledge:[],successFacts:[]},
  warfare:{kind:'battle',campaign:'siege',unit:'raiders',front:'gate'}};
 const {state,result}=step(s,{actorId:'c',intent:'attempt',targetId:'assault'}),r=result.military.civilian;
 assert.deepEqual(r.defence,{prevented:1,suppliesSpent:1});
 assert.deepEqual([r.infrastructureLoss,r.shelter.sheltered,r.displaced],[1,1,9]);
 const v=state.civilianSettlements.town;
 assert.deepEqual([v.resident,v.displaced,v.allocated,v.infrastructure],[1981,9,10,99]);
 assert.equal(v.generations.years[0].uprooted,9);
 assert.equal(recoveryAt(state,'yard').capacity,recoveryAt(s,'yard').capacity-1);
 validate(JSON.parse(JSON.stringify(state)));
 const edit=structuredClone(state);
 edit.livingRecovery.districts.town.spent=0;
 assert.throws(()=>validate(edit));
 const record=Object.values(state.history).find(h=>h.result.military?.civilian);
 record.result.military.civilian.shelter.sheltered=2;
 assert.throws(()=>validate(state));
});

test('No shift while exhausted, controlled, away, too late, under hostile rule or on an empty register',()=>{
 const base=defenceWorld();
 for(const change of [
  s=>s.actors.a.living.health.stamina=3,
  s=>s.actors.a.living.health.injuries.push({blocks:['exertion']}),
  s=>s.actors.a.possession={},
  s=>s.actors.a.location='port',
  s=>s.time=day-600,
  s=>s.militaryFronts={gate:{location:'yard',owner:'crown'}},
  s=>s.civilianSettlements.town.resident=0,
  s=>s.civilianSettlements.town.infrastructure=0
 ]){
  const s=structuredClone(base);change(s);assert.ok(!option(s));
 }
 base.actors.a.living.race='builder';base.martial={a:{proofs:['earned']}};base.runic={a:{order:1}};
 assert.ok(!option(base,'a','martial'));assert.ok(option(base,'a','runic'));
});
