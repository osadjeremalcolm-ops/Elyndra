import test from 'node:test';
import assert from 'node:assert/strict';
import {estateWorld,step,register} from './estate-charters.fixture.mjs';
import {civilisationContext} from './civilisation.mjs';
import {livingDecisions} from './living-decisions.mjs';
import {homelandFact} from './homeland-registry.mjs';
import {validate} from './engine.mjs';

const world=actor=>Object.assign(actor,{controller:'world',agency:{
 personality:{ambition:35,diligence:80,caution:30,compassion:75,sociability:70},
 goals:[],relationships:{},memory:[],consents:[],shareable:[],carePolicy:'trusted'}});
const response=(s,kind,id='b')=>livingDecisions(s,id).find(o=>o.action.kind===kind)?.action;
function doCivic(s,actorId,kind){
 const option=civilisationContext(s,actorId).options.find(o=>o.kind===kind);
 assert.ok(option,kind);
 return step(s,{actorId,intent:'attempt',targetId:option.targetId}).state;
}
const turn=s=>step(s,{actorId:'b',targetId:'b',intent:'npc-turn'},'world');

test('A host decides about a visitor independently on a real paid turn. Neither side can sign for the other',()=>{
 let s=estateWorld(false);
 for(const id of ['b','c'])for(const k of ['hearth-read','hearth-sign'])s=doCivic(s,id,k);
 s=step(s,{actorId:'c',intent:'move',targetId:'back'}).state;
 s=doCivic(s,'b','hearth-host');
 for(const k of ['hearth-read','hearth-visit','hearth-propose'])s=doCivic(s,'c',k);
 assert.deepEqual(livingDecisions(s,'b'),[]);
 world(s.actors.b);
 const before=structuredClone(s);
 assert.equal(response(s,'hearth-second').subject,'c');
 assert.deepEqual(s,before);
 const reluctant=structuredClone(s);
 Object.assign(reluctant.actors.b.agency.personality,{caution:98,compassion:5,sociability:7});
 const no=turn(reluctant);
 assert.equal(no.result.civic.kind,'hearth-decline');
 assert.deepEqual(no.state.civilHomes.houses,{});
 const yes=turn(s);
 assert.equal(yes.result.civic.kind,'hearth-second');
 assert.equal(yes.result.elapsed,600);
 assert.equal(yes.result.roll,null);
 assert.equal(Object.keys(yes.state.civilHomes.houses).length,1);
 assert.equal(yes.state.civilHomes.homes.c.site,'port');
 assert.deepEqual(s.actors.c.knowledge,yes.state.actors.c.knowledge);
 assert.deepEqual(livingDecisions(yes.state,'b'),[]);
 validate(JSON.parse(JSON.stringify(yes.state)));
 for(const mutate of [
  d=>d.actors.b.possession={},d=>d.actors.b.agency.routine={nextAt:d.time+1},
  d=>d.actors.c.location='port',d=>d.time=d.civilHomes.proposals.c.until
 ]){
  const d=structuredClone(s);mutate(d);
  assert.deepEqual(livingDecisions(d,'b'),[]);
 }
});

function manor(){
 const s=estateWorld(false),district={name:'Manor',location:'yard',population:100,founder:'house',
  productivity:20,storage:150,food:'grain'};
 const v=register(s,{entities:{town:{name:'Manor',kind:'settlement',summary:'Manor',links:[]}},
  civilianSettlements:{town:district},settlementDevelopment:{version:1},
  accounts:['town'],items:{grain:{kind:'food',name:'Grain'}},stocks:{town:{grain:80}}});
 const n=doCivic(doCivic(v,'b','hearth-read'),'b','hearth-sign');
 world(n.actors.b);world(n.actors.d);
 return n;
}

test('An adopted trial can prompt local work, a proposal can be declined, and neither compels a visitor',()=>{
 const s=manor();
 assert.deepEqual(livingDecisions(s,'b'),[]);
 const p={at:s.time,until:s.time+86400,issue:'rounds',author:'d',fact:'fact-note'};
 s.legacyCare={offers:{town:p},districts:{},used:{}};
 assert.equal(response(s,'steward-adopt').subject,p.fact);
 assert.deepEqual(livingDecisions(s,'d'),[]);
 s.actors.b.agency.relationships.d={resentment:80};
 assert.ok(response(s,'steward-decline'));
 delete s.actors.b.agency.relationships.d;
 s.legacyCare.offers={};
 s.legacyCare.districts.town={...p,revision:s.revision,resident:'b',remaining:3};
 assert.equal(response(s,'service-aid').legacy,s.revision);
 s.legacyCare.districts.town.remaining=0;
 assert.deepEqual(livingDecisions(s,'b'),[]);
});

test('A treasury duty competes with district preparation. A paid recovery shift excludes a second shift',()=>{
 const s=manor(),c=s.civilianSettlements.town;
 c.displaced=12;c.resident-=12;
 validate(s);
 assert.deepEqual(livingDecisions(s,'d'),[]);
 const action=response(s,'recovery-prepare');
 assert.equal(action.path,'ordinary');
 assert.ok(response(s,'service-aid'));
 const cautious=structuredClone(s);
 Object.assign(cautious.actors.b.agency.personality,{compassion:10,diligence:5,caution:99});
 assert.deepEqual(livingDecisions(cautious,'b'),[]);
 const weary=structuredClone(s);
 weary.actors.b.living.health.stamina=26;
 assert.deepEqual(livingDecisions(weary,'b'),[]);
 const supply=structuredClone(s);
 supply.civilianSettlements.town.displaced=0;supply.civilianSettlements.town.resident+=12;
 supply.goods.stocks.town.grain=0;
 assert.deepEqual(livingDecisions(supply,'b'),[]);
 s.actors.b.agency.personality.compassion=35;
 assert.equal(turn(s).result.finance.kind,'resettle-households');
 s.organisations.house.roles.leader.permissions=['appoint','command'];
 const {state:n,result:r}=turn(s);
 assert.equal(r.civic.kind,'recovery-prepare');
 assert.equal(r.elapsed,action.seconds);assert.equal(r.staminaDelta,-action.stamina);
 assert.equal(r.roll,null);assert.deepEqual(n.goods,s.goods);
 assert.deepEqual(livingDecisions(n,'b'),[]);
 assert.deepEqual(livingDecisions(n,'d'),[]);
 n.actors.d.agency.relationships.b={trust:30,resentment:0};
 assert.ok(response(n,'recovery-prepare','d'));
 n.actors.b.possession={};
 assert.deepEqual(livingDecisions(n,'d'),[]);
 delete n.actors.b.possession;
 n.actors.b.location='port';
 assert.deepEqual(livingDecisions(n,'d'),[]);
});

test('District volunteers draw on each path they actually trained. Personal history can connect a visitor to local need',()=>{
 const s=manor(),c=s.civilianSettlements.town;
 c.displaced=15;c.resident-=15;
 s.civilMemory={studies:{d:{'fact-toll':{origin:'yard'}}}};
 assert.deepEqual(livingDecisions(s,'d'),[]);
 s.actors.d.knowledge.push('fact-toll');
 const paths=['martial','arcane','soul','runic','dimensional','transmutation','covenant','mysticism'];
 for(const path of paths){
  const v=structuredClone(s);
  v[path==='soul'?'souls':path]={d:{proofs:['earned'],circle:1,order:1}};
  assert.equal(response(v,'recovery-prepare','d').path,path);
  assert.equal(response(v,'recovery-prepare','b').path,'ordinary');
  v.actors.d.location='port';
  assert.deepEqual(livingDecisions(v,'d'),[]);
 }
});

test('A personal connection can support sponsorship, never the guest’s acceptance',()=>{
 const s=manor(),site='yard',key='fire',fact=homelandFact(site,key);
 s.culturalHomelands={[key]:{name:'Fire',peoples:['human'],seats:{
  yard:{role:'heartland',institution:'Wardens',custom:'Mark a door.',tension:'Who collects?',anchor:site}}}};
 s.world.facts[fact]={entityId:site,kind:'fact',discovery:'narrative',revision:1,text:'Fire · Wardens · Mark a door.'};
 for(const id of ['b','d'])s.actors[id].knowledge.push(fact);
 s.homelandBelonging={members:{},requests:{d:{site,homeland:key,name:'Fire',at:s.time,until:s.time+86400}}};
 assert.deepEqual(livingDecisions(s,'b'),[]);
 s.actors.b.agency.relationships.d={trust:25};
 assert.equal(response(s,'belong-vouch').subject,'d');
 s.actors.b.agency.relationships.d.fear=75;
 assert.deepEqual(livingDecisions(s,'b'),[]);
 s.homelandBelonging.requests.d.sponsor='b';
 assert.deepEqual(livingDecisions(s,'d'),[]);
});

test('A Windholm memorial needs two independent studies, not a look at somebody else’s proposal',()=>{
 const s=estateWorld(false),site='era-polity-capital';
 const sources=['fact-windholm-three-fires','fact-era-polity-authority-lineage'];
 const a=world(s.actors.b);
 a.location=site;
 s.world.entities[site]={kind:'city',name:'Windholm Ward',links:[]};
 s.civilMemory={studies:{b:{}}};
 for(const [i,key] of sources.entries()){
  s.world.facts[key]={entityId:i?'era-polity-authority':'era-polity',text:'Public testimony',
   kind:'fact',discovery:'narrative',revision:0};
  a.knowledge.push(key);
 }
 s.warMemories={memorials:{},proposals:{marker:{site,sources,proposer:'c',at:s.time,until:s.time+3600}}};
 for(const key of sources){
  assert.deepEqual(livingDecisions(s,'b'),[]);
  s.civilMemory.studies.b[key]={origin:site,type:'history',at:s.time,revision:s.revision};
 }
 assert.deepEqual(response(s,'remembrance-second').sources,sources);
 a.knowledge.pop();
 assert.deepEqual(livingDecisions(s,'b'),[]);
});
