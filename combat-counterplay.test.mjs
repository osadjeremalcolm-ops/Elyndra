import assert from 'node:assert/strict';
import {test} from 'node:test';
import {ordinaryHuman} from './living-actor.mjs';
import {beastMethods,methodTarget} from './beast-techniques.mjs';
import {domainContest} from './combat-domains.mjs';
import {prepareCombat} from './combat.mjs';
import {nativeEvasion} from './native-combat-delivery.mjs';
import {evolutionView} from './biological-evolution.mjs';
import {currentFixture,resolveCurrent,validate} from './engine.mjs';
import {createStartingWorld} from './starting-world.mjs';
import {registerMartial} from './martial.mjs';
import {historicalMC01} from './martial-mc01.mjs';
import {registerArcane,historicalArcane} from './arcane.mjs';
import {registerSoul,historicalSoul} from './soul.mjs';
import {registerTransmutation,historicalGenesis} from './transmutation.mjs';
import {registerRunic,historicalRunic} from './runic.mjs';
import {registerDimensional,historicalDimensional} from './dimensional.mjs';
import {registerMysticism,historicalMysticism} from './mysticism.mjs';
import {registerCovenant,historicalCovenant} from './covenant.mjs';
import {growEmbodiedHealth,growEndurance} from './physical-health.mjs';
const d='dragon-veyrath';

const scope=s=>({campaignId:s.campaignId,rulesVersion:s.rulesVersion,expectedRevision:s.revision,requestId:'act-'+s.revision});
function prepared(s,band){
 let n=structuredClone(s);
 const inputs={facts:{}};
 if(band){
  const fact='fact-breath';
  inputs.facts[fact]={entityId:'person-'+d,kind:'fact',discovery:'narrative',text:'Veyrath honed his breath against the seaward glaciers.'};
  inputs.beastHistory={[d]:{fact,band,...(band>=2?{branch:'pursuit'}:{})}};
  const opening=resolveCurrent(s,{...scope(s),intent:'gm-register',inputs},'gm');
  assert.equal(opening.result.status,'committed',opening.result.detail);
  n=opening.state;
 }
 const a=n.actors.a;
 a.location=n.actors[d].location;
 a.knowledge.push('fact-species-auroral-dragon','fact-artisan');
 n.targets.guard={location:a.location,progress:0,context:{actorId:'a',description:'Meet the blast',dc:1,seconds:2,cost:1,uses:1,requiresKnowledge:[],successFacts:[]},combat:{kind:'guard',mode:'brace'}};
 // Enter hostilities before the territorial reply. Do not bypass safe conduct.
 const clash=resolveCurrent(n,{...scope(n),actorId:'a',intent:'attempt',targetId:'auroral-strike-dragon'},'player');
 assert.equal(clash.result.status,'committed',clash.result.reason);
 const brace=resolveCurrent(clash.state,{...scope(clash.state),actorId:'a',intent:'attempt',targetId:'guard'},'player');
 assert.equal(brace.result.status,'committed',brace.result.reason);
 assert.ok(brace.result.success&&brace.result.staminaDelta<0);
 return brace.state;
}

test('nine stages of territorial breath meet the same paid brace on eight different trained bodies',()=>{
 const start=createStartingWorld({campaignId:'breath',playerName:'Tester',region:'asteria',progressionDifficulty:'high'});
 const inputs={facts:{'fact-artisan':{entityId:'artisan',kind:'fact',discovery:'narrative',text:'Studied the frost marks of the dragon.'}},
  entities:{artisan:{kind:'person',name:'Maker',summary:'Forge master.',links:[{kind:'actor',id:'a'}]}}};
 const {state:s,result}=resolveCurrent(start,{...scope(start),intent:'gm-register',inputs},'gm');
 assert.equal(result.status,'committed');
 const choices=[
  ['martial',registerMartial,historicalMC01,{realm:18,vital:100}],
  ['arcane',registerArcane,historicalArcane,{circle:1,learnedSpells:['academy-flame-lance'],stability:s.arcaneLaws['foundation-arcane'].stability}],
  ['soul',registerSoul,historicalSoul,{stage:8,su:2}],
  ['runic',registerRunic,historicalRunic,{order:9,learnedPatterns:['continental-runic-pattern-expanded']}],
  ['transmutation',registerTransmutation,historicalGenesis,{stage:3,gcu:2,metabolic:10,strain:0}],
  ['dimensional',registerDimensional,historicalDimensional,{attainment:2,sru:2,strain:0}],
  ['mysticism',registerMysticism,historicalMysticism,{consecration:2,site:'sacred-site-hearth',charge:1}],
  ['covenant',registerCovenant,historicalCovenant,{grade:1,spirit:'root-echo',cru:2,strain:0}]
 ];
 for(let band=0;band<=8;band++){
  const base=prepared(s,band);
  const ability=evolutionView(base,d).beastPower.ability;
  for(const [key,enroll,make,params] of choices){
   // Independent fixtures differ only in the prepared defender. Keep
   // the actual earlier payment, one-use guard, location and RNG state.
   const s=structuredClone(base),a=s.actors.a;
   if(key==='covenant')a.knowledge.push(s.spirits['root-echo'].fact);
   if(key==='mysticism')a.knowledge.push(s.mysticismSites['sacred-site-hearth'].fact);
   enroll(s,{[key+'Enroll']:{a:{law:'foundation-'+key,...(key==='runic'?{talent:'B',focus:'inscription-control'}:{talent:{group:key,disciplines:[key],profile:'B'}})}}});
   const before=structuredClone(s);
   Object.assign(s[key==='soul'?'souls':key].a,make(s,'a',params,null,'fact-artisan'));
   growEmbodiedHealth(before,s,'a');growEndurance(before,s,'a');
   const h=a.living.health,prior=before.actors.a.living.health;
   h.hp=h.maxHp-(prior.maxHp-prior.hp);
   h.stamina=h.maxStamina-(prior.maxStamina-prior.stamina);
   const q={...scope(s),actorId:d,intent:'attempt',targetId:s.creatureTerritories[d].breath};
   const {state:t,result:r}=resolveCurrent(s,q,'gm');
   assert.equal(r.status,'committed',key+' band '+band+' '+r.reason);
   assert.equal(r.manaDelta,-ability.cost);
   assert.equal(r.combat.guard,'brace');
   assert.equal(r.combat.impact.output,ability.damage);
   assert.equal(t.actors.a.combatGuard,undefined);
   assert.equal(t.actors.a.living.health.hp,h.hp-r.combat.damage);
   assert.ok(r.combat.damage<=ability.damage-Math.floor(Math.min(ability.damage,h.maxHp)/3));
   assert.equal(t.actors[d].mana,s.actors[d].mana-ability.cost);
   assert.equal(t.time-s.time,r.elapsed);
   if(band===4&&key==='arcane'){
    assert.deepEqual(resolveCurrent(t,q,'gm').result,r);
    validate(t);
   }
  }
 }
});

// At the contact boundary, hold the same attack, prepared body and roll
// modifiers fixed. Vary only whether an already funded defence survives
// through impact. Each presence uses its own native expiry and condition.
function yard(){
 const s=currentFixture('following');
 s.actors.a.living=ordinaryHuman('Hunter');
 s.actors.b={...structuredClone(s.actors.a),attribute:100,controller:'world',living:ordinaryHuman('Keeper')};
 return s;
}
function blades(s,id,until){
 s.martialLaws={law:{refinementLaw:{version:1}}};
 const key='edge-'+id;
 (s.martialTechniques??={})[key]={personalBlade:id};
 (s.martial??={})[id]={law:'law',awake:true,proofs:['flesh','tendon','bone','marrow','organ'],open:[],
  mc01:{network:0,chambers:[]},depth:{techniques:{[key]:{bladeDevelopment:'mature'}}},
  personalBlades:{technique:key,location:'yard',remaining:1000,until}};
}
const windows={
 martial:[blades,'kinetic',8],
 arcane:[(s,id,until)=>{
  s.arcaneLaws={law:{refinementLaw:{version:1},stability:100,principles:{}}};
  s.arcaneSpells={mist:{components:[]}};
  s.arcane={[id]:{law:'law',circle:12,open:[],stability:100,
   advanced:{personalReleases:{mist:{mobile:true,witnessed:['mist']}},release:{location:'yard',signature:'mist',until}}}};
 },'magical',6],
 soul:[(s,id,until)=>{
  s.soulLaws={law:{refinementLaw:{version:1}}};
  s.souls={[id]:{law:'law',proofs:Array(12).fill('attained'),perception:4,coherence:100,consciousness:100,integrity:100,
   manifestations:{personalChoruses:{echo:{contacts:1}},domain:{location:'yard',until},chorus:{location:'yard',until,id:'echo',links:[]}}}};
 },'spiritual',4],
 transmutation:[(s,id,until)=>{
  s.transmutationLaws={law:{refinementLaw:{version:1},strain:100}};
  s.transmutation={[id]:{law:'law',proofs:Array(12).fill('attained'),open:[],strain:0,form:{kind:'resilience',remaining:1,until}}};
 },'kinetic',6]
};
for(const [path,[deploy,channel,benefit]] of Object.entries(windows))test(path+' active defence survives a Mythic hunter following all passive movement',()=>{
 const s=yard(),actor=s.actors.a;
 actor.living.origin='wildlife';
 actor.wildlife={species:'hunter',anatomy:['wings','eyes','breath-organ']};
 s.wildSpecies={hunter:{family:'avian'}};
 s.beastAscents={a:{band:4,form:'hunter',branch:'pursuit'}};
 const method=beastMethods(s,'a').find(m=>m.ability.channel===channel),t=methodTarget(s,'a','b',method);
 const seconds=t.context.seconds;
 function contact(until){
  deploy(s,'b',until);
  const before=structuredClone(s);
  const p=prepareCombat(s,{actorId:'a',intent:'attempt',targetId:'strike'},t,seconds);
  assert.equal(p.reason,undefined);assert.deepEqual(s,before);
  return p;
 }
 const expired=contact(s.time+seconds-1),live=contact(s.time+seconds);
 assert.ok(expired.dc>1);
 // Authority has its own contest. Isolate movement from field pressure.
 const field=domainContest(s,'a','b',t,seconds,null,false);
 assert.equal(live.dc-expired.dc,benefit+(field?.adjustment??0));
 assert.equal(live.physical.onSuccess.damage,expired.physical.onSuccess.damage);
 assert.equal(nativeEvasion(s,'b',channel,path,path,100,seconds),benefit);
});

test('a matching personal defence cannot be spent as offensive tracking in a bodily exchange',()=>{
 const s=yard(),t={location:'yard',context:{actorId:'a',cost:1,seconds:3,dc:1,uses:1},
  combat:{kind:'strike',opponent:'b',damage:10,damageKind:'kinetic'}};
 const strike=()=>prepareCombat(s,{actorId:'a',intent:'attempt',targetId:'strike'},t,3).dc-(domainContest(s,'a','b',t,3,null,false)?.adjustment??0);
 blades(s,'a',s.time+2);blades(s,'b',s.time+2);
 const baseline=strike();
 blades(s,'b',s.time+3);assert.equal(strike(),baseline+8);
 blades(s,'a',s.time+3);assert.equal(strike(),baseline+8);
 s.martial.b.personalBlades.remaining=0;assert.equal(strike(),baseline);
});
