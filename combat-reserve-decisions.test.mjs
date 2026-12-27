import {test} from 'node:test';
import {tacticalAdjustment} from './npc-combat.mjs';
import assert from 'node:assert/strict';
import {combatShortfall,recoveryFundingOpportunity,recoveryDefinition} from './combat-endurance.mjs';

// Exercise the boundary between a failed action and the planner's priced
// reply. Each row provides the same prepared fields as its native owner.
// Live actions and interruption are covered in direct-combat and native-steep-progression.
const types=[
 ['martial','martialUse','vital-force','vital','circulate',{technique:{cost:9}},{gain:8}],
 ['arcane','arcaneUse','resource','mana','circulate',{arcaneUse:{cost:9}},{gain:8}],
 ['soul','soulAccess','soul-units','su','meditate',{soulAccess:{su:9}},{gain:8,p:{su:0}}],
 ['runic','runicUse','runic-charge','charge','charge-core',{runicUse:{site:'plate',charge:9,wear:1}},{p:{amount:8}}],
 ['dimensional','dimensionalUse','spatial-resonance','sru','recover',{dimensional:{sru:9}},{gain:8}],
 ['transmutation','transmutationUse','genesis-charge','gcu','generate-charge',{transmutation:{gcu:9,metabolic:2}},{chargeGain:8,metabolic:1}],
 ['covenant','covenantUse','covenant-resonance','cru','resonate',{covenant:{cru:9}},{gain:8}],
 ['mysticism','mysticismUse','mysticism-charge','charge','prepare-rite',{mysticism:{charge:9,kind:'use-manifestation'}},{gain:8}]
];
for(const [key,use,reason,field,kind,native,restore] of types){
 test(key+' values a priced reply only when its own recovery can fund the whole release',()=>{
  const owner=key==='soul'?'souls':key;
  const law={mc01:{refinementDepthPercent:100},masteryGrowth:true,refinementRequirements:{},
   studyRequirements:{communication:28800,orientation:43200,vital:57600},liturgyRequirements:[3600],cores:{gem:{capacity:12}}};
  const s={embodiedAscension:true,time:10,actors:{a:{location:'yard',knowledge:[],mana:key==='arcane'?1:10,living:{health:{stamina:5}}}},
   [key+'Laws']:{l:law},[owner]:{a:{law:'l',[field]:1,metabolic:3,manifestation:{until:17,remaining:1}}},
   runicArtifacts:{plate:{owner:'a',charge:1,integrity:1,proven:true}},runicSites:{plate:{pattern:'ring'}},runicPatterns:{ring:{law:'l',core:'gem'}}};
  const t={location:'yard',context:{actorId:'a',cost:0,requiresKnowledge:[]},combat:{scaling:'native',kind:'strike',repeatable:true},
   [use]:key==='runic'?{site:'plate'}:{}};
  const restoreTarget={location:'yard',[key]:{law:'l',kind,subject:'plate'}};
  const d=recoveryDefinition(s,'a',restoreTarget);
  const price={t,action:{cost:key==='arcane'?9:0,seconds:4},combat:{kind:'strike'},exertion:{cost:2},...native};
  if(key==='covenant')price.covenant={...native.covenant,consumePermission:true,pactId:'pact'};
  if(key==='covenant'){
   s.covenantPacts={pact:{initiator:'a',spirit:'guest',state:{status:'fulfilled',until:99,permission:{until:17,source:'yard'}}}};
   s.actors.guest={location:'yard',living:{health:{hp:1}}};
  }
  const initial=structuredClone(s);
  const quote=prepare=>combatShortfall(s,'a',t,{reason},prepare,()=>12,{[key]:field});
  const miss=quote(view=>{
   const account=key==='runic'?view.runicArtifacts.plate:key==='arcane'?view.actors.a:view[owner].a;
   assert.equal(account[field],12);
   return price;
  });
  assert.equal(miss.fundingNeed.amount,8);
  assert.equal(quote(()=>({reason:'combat-out-of-reach'})).fundingNeed,undefined);
  const recovery={action:{cost:0,seconds:3},[key]:restore,exertion:{cost:3}};
  const gain=p=>recoveryFundingOpportunity(s,'a',d,p,[],[miss]);
  assert.equal(gain(recovery),1);
  assert.equal(gain({...recovery,exertion:{cost:4}}),0);
  if(key==='soul')assert.equal(gain({...recovery,soul:{...restore,p:{su:1}}}),0);
  if(key==='transmutation')assert.equal(gain({...recovery,transmutation:{...restore,metabolic:2}}),0);
  if(key==='mysticism'||key==='covenant')assert.equal(gain({...recovery,action:{cost:0,seconds:4}}),0);
  assert.deepEqual(s,initial);
  // Compare the same recovery under two observed attack rhythms. One
  // short interval, a channel switch or a practice blow is insufficient.
  const actor=s.actors.a;
  actor.agency={personality:{diligence:85,ambition:70,caution:66},goals:[],memory:[],relationships:{}};
  Object.assign(actor.living.health,{hp:40,maxHp:100,maxStamina:100});
  s[owner].a.proofs=[];
  t.combat.opponent='b';
  s.targets={restore:restoreTarget,shot:t};
  const goal={source:'combat',targetId:'restore',intent:d.intent};
  const threats=new Map([['b',{kind:'magical',actorId:'b',time:s.time}]]);
  const plan={...recovery,t:restoreTarget};
  const score=hits=>tacticalAdjustment(s,'a',goal,plan,{threats,history:[],incoming:new Map([['b',hits]])});
  const hit=time=>({channel:'magical',loss:12,time});
  const quick=[hit(10),hit(9),hit(8)],ordinary=score([]);
  assert.ok(score(quick)<ordinary);
  assert.equal(score([hit(10),hit(7),hit(4)]),ordinary);
  assert.equal(score(quick.slice(0,2)),ordinary);
  for(const patch of [{channel:'spiritual'},{controlled:true},{loss:0}])
   assert.equal(score([quick[0],{...quick[1],...patch},quick[2]]),ordinary);
  t.combat.investment=2;
  assert.equal(quote(()=>assert.fail('Do not chase a stronger optional release')).fundingNeed,undefined);
 });
}
