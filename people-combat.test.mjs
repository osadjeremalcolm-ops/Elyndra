import test from 'node:test';
import assert from 'node:assert/strict';
import {currentFixture} from './engine.mjs';
import {mortalBody} from './species.mjs';
import {prepareCombat,incomingCombat} from './combat.mjs';
import {ancestralWard} from './combat-ancestry.mjs';

// Start at the combat planner boundary, after the separate native owners
// have priced a real release. The gift is a temporary condition of the
// actor. No target, plan or request specifies it.
function yard(){
 const s=currentFixture('ancestral-contact');
 s.actors.a.living=mortalBody('Visitor','orc');
 Object.assign(s.actors.a.living.health,{stamina:100,maxStamina:100});
 s.actors.b={...structuredClone(s.actors.a),controller:'world',living:mortalBody('Defender','dwarf')};
 s.actors.a.combatCoordinates={location:'yard',x:0,y:0};
 s.actors.b.combatCoordinates={location:'yard',x:1,y:0};
 s.goods={items:{blade:{kind:'weapon',name:'Sword',functionalProperties:{'weapon-kinetic':40,'durability-max':100,'durability-wear':1}}},
  stocks:{a:{blade:1}},equipment:{a:{weapon:'blade'}}};
 return s;
}
function activate(s,id,effect,evolved=true,duration=30){
 s.ancestralGifts={[id]:{effect,until:s.time+duration,evolved}};
}
function quote(s,c={},use={},plans={}){
 const q={actorId:'a',targetId:'clash',intent:'attempt'};
 const t={location:'yard',context:{actorId:'a',cost:1,seconds:3,dc:1,uses:1},...use,
  combat:{kind:'strike',opponent:'b',damage:6,damageKind:'kinetic',tempo:'quick',...c}};
 const p=prepareCombat(s,q,t,3,plans);
 assert.equal(p.reason,undefined,p.reason);
 return p;
}
const discharges={
 martial(s){
  s.martial={a:{law:'law',awake:true,depth:{techniques:{fist:{proven:true}}},open:[],proofs:[]}};
  s.martialTechniques={fist:{vitalCost:8}};
  s.martialLaws={law:{}};
  return ['kinetic',{martialUse:{application:'strike',technique:'fist'}},{technique:{technique:'fist',cost:8,modifier:2}}];
 },
 arcane(s){
  s.arcane={a:{law:'law',circle:1,open:[],spells:{fire:{proven:true}}}};
  s.arcaneSpells={fire:{components:['flame']}};
  s.arcaneLaws={law:{principles:{flame:{mu:5,complexity:1}},control:{1:1},throughput:{1:10}}};
  return ['magical',{arcaneUse:{spell:'fire',application:'heat'}},{arcaneUse:{spell:'fire',cost:5,modifier:2}}];
 },
 runic(s){
  s.runic={a:{law:'law',order:1}};
  s.runicSites={fire:{portable:true,pattern:'stove'}};
  s.runicArtifacts={fire:{proven:true,owner:'a',integrity:100}};
  s.runicPatterns={stove:{law:'law',glyphs:['warm'],material:'iron'}};
  s.runicLaws={law:{glyphs:{warm:{kind:'root',mu:4,load:2}},cores:{},materials:{iron:{durability:100,tolerance:4}}}};
  return ['magical',{runicUse:{site:'fire',application:'warm'}},{runicUse:{site:'fire',cost:4,charge:0,modifier:1}}];
 },
 soul(s){
  s.souls={a:{law:'law',open:[],proofs:[],coherence:100,integrity:100,consciousness:100,resonance:1,refinement:1}};
  s.soulLaws={law:{traits:{}}};
  return ['spiritual',{soulAccess:{form:'incarnation'}},{soulAccess:{su:8,modifier:1}}];
 },
 dimensional(s){
  s.dimensional={a:{law:'law',proofs:[],open:[],anchors:['stone'],study:{fabric:4},integrity:100,strain:0}};
  s.dimensionalLaws={law:{integrity:100,strain:100}};
  return ['magical',{dimensionalUse:{anchor:'stone',application:'weave'}},{dimensional:{kind:'weave',modifier:1,sru:5}}];
 },
 transmutation(s){
  s.transmutation={a:{law:'law',proofs:[],open:[],study:{},strain:0,form:{kind:'resilience',until:100}}};
  s.transmutationLaws={law:{strain:100}};
  return ['kinetic',{transmutationUse:{application:'metamorphic'}},{transmutation:{metamorph:true,modifier:1,gcu:6,metabolic:2}}];
 },
 covenant(s){
  s.covenant={a:{law:'law',proofs:[],open:[],study:{harmony:2},strain:0},peer:{open:[]}};
  s.covenantLaws={law:{maxStrain:100}};
  s.covenantPacts={link:{spirit:'peer'}};
  return ['spiritual',{covenantUse:{pact:'link',mode:'embodiment'}},{covenant:{kind:'channel-harmony',consumePermission:true,pactId:'link',cru:18,modifier:2}}];
 },
 mysticism(s){
  s.mysticism={a:{law:'law',proofs:[],vessel:true}};
  s.mysticismLaws={law:{}};
  return ['magical',{mysticismUse:{mode:'manifestation'}},{mysticism:{kind:'use-manifestation',charge:4,modifier:1}}];
 }
};
for(const [path,equip] of Object.entries(discharges)){
 test(path+' restores bodily force and channels only a paid release at full Beastification control',()=>{
  const s=yard(),[damageKind,use,plans]=equip(s),snapshot=structuredClone(plans);
  s.actors.a.living=mortalBody('River runner','beastfolk','river-beastfolk');
  Object.assign(s.actors.a.living.health,{stamina:100,maxStamina:100});
  const c={damageKind,imbue:'unarmed',scaling:'native',requires:['movement','grip']};
  const base=quote(s,c,use,plans);
  const g={effect:'might',beastForm:true,control:2,until:s.time+120,feralUntil:s.time};
  s.ancestralGifts={a:g};
  const trained=quote(s,c,use,plans);
  assert.ok(trained.imbuement.physical>base.imbuement.physical);
  assert.equal(trained.imbuement.native,base.imbuement.native);
  g.control=3;
  const mastered=quote(s,c,use,plans);
  assert.ok(mastered.imbuement.native>trained.imbuement.native);
  assert.ok(mastered.imbuement.native<=trained.imbuement.native+Math.max(1,Math.floor(trained.imbuement.native/8)));
  assert.equal(mastered.physical.onSuccess.damage,mastered.imbuement.physical+mastered.imbuement.native);
  g.until=s.time+3;
  assert.deepEqual(quote(s,c,use,plans),base);
  assert.deepEqual(plans,snapshot);
 });
 test(path+' keeps bodily force and the funded native component separate under either gift',()=>{
  const s=yard(),[damageKind,use,plans]=equip(s),snapshot=structuredClone(plans);
  for(const imbue of ['unarmed','weapon']){
   const c={damageKind,imbue,scaling:'native',requires:['movement','grip'],...(imbue==='weapon'?{weapon:true,boundWeapon:'blade'}:{})};
   delete s.ancestralGifts;
   const base=quote(s,c,use,plans);
   activate(s,'a','might');
   const strong=quote(s,c,use,plans);
   assert.ok(strong.imbuement.physical>base.imbuement.physical);
   assert.equal(strong.imbuement.native,base.imbuement.native);
   assert.equal(strong.imbuement.physical-base.imbuement.physical,6*(strong.bodilyForce-base.bodilyForce));
   if(c.weapon)assert.ok(strong.weapon.wear>base.weapon.wear);
   activate(s,'a','resonance');
   let measured;
   const focused=quote(s,c,use,{...plans,measureRelease:x=>{measured=x;}});
   assert.equal(focused.imbuement.physical,base.imbuement.physical);
   assert.ok(focused.imbuement.native>base.imbuement.native);
   assert.equal(BigInt(focused.imbuement.native),measured);
   assert.equal(focused.physical.onSuccess.damage,focused.imbuement.native+focused.imbuement.physical);
   activate(s,'a','resonance',true,3);
   assert.deepEqual(quote(s,c,use,plans),base);
   assert.deepEqual(plans,snapshot);
  }
 });
}
test('plain attacks respect contact, force control, weapon limits and expiry',()=>{
 const s=yard(),plain=quote(s);
 activate(s,'a','might');
 const strong=quote(s);
 assert.ok(strong.physical.onSuccess.damage>plain.physical.onSuccess.damage);
 assert.equal(quote(s,{forceCap:1}).physical.onSuccess.damage,6);
 assert.equal(quote(s,{reach:10}).physical.onSuccess.damage,6);
 const blade=s.goods.items.blade.functionalProperties;
 blade['durability-max']=1;
 assert.equal(quote(s,{weapon:true}).physical.onSuccess.damage,46);
 activate(s,'a','might',true,2);
 assert.deepEqual(quote(s),plain);
});
test('a ward has one finite kinetic share after a guarded mixed strike, leaving native damage and guard accounting intact',()=>{
 const s=yard(),[damageKind,use,plans]=discharges.arcane(s);
 const p=quote(s,{damageKind,imbue:'unarmed',scaling:'native',requires:['movement','grip']},use,plans);
 p.guard='brace';p.imbuement.physical=60;
 activate(s,'b','ward');
 const mixed=incomingCombat(s,p,true);
 assert.equal(mixed.kineticPortion,40);
 assert.equal(mixed.onSuccess.damage,40+p.imbuement.native);
 const protect=(damage,damageKind='kinetic')=>ancestralWard(s,'b',{combatImpact:true},{onSuccess:{damage,damageKind}},true);
 assert.equal(protect(mixed.kineticPortion).report.absorbed,10);
 assert.equal(protect(1000).report.absorbed,Math.floor(s.actors.b.living.health.maxHp/4));
 assert.equal(protect(100,'magical').report,undefined);
 s.time+=30;
 assert.equal(protect(40).report,undefined);
});
test('only personally funded local output resonates, without boosting a channel partner',()=>{
 const boost=(s,[damageKind,use,plans])=>{
  const c={damageKind,scaling:'native'};
  delete s.ancestralGifts;
  const ordinary=quote(s,c,use,plans).offense.bonus;
  activate(s,'a','resonance');
  return quote(s,c,use,plans).offense.bonus-ordinary;
 };
 const s=yard(),runes=discharges.runic(s);
 assert.ok(boost(s,runes)>0);
 s.runicArtifacts.fire.owner='b';
 assert.equal(boost(s,runes),0);
 s.runicArtifacts.fire.owner='a';
 Object.assign(runes[2].runicUse,{donor:'tower',donorCharge:6});
 assert.equal(boost(s,runes),0);
 const rite=discharges.mysticism(s);
 s.mysticism.b=structuredClone(s.mysticism.a);
 rite[2].mysticism.source='b';
 assert.equal(boost(s,rite),0);
 const pact=discharges.covenant(s);
 const personal=boost(s,pact);
 assert.ok(personal>0);
 s.covenant.peer.open=Array.from({length:35},(_,i)=>'node-'+i);
 assert.equal(boost(s,pact),personal);
 const divine=yard();
 divine.divineFirmaments={a:{law:'law',open:[],proofs:[]}};
 divine.divineFirmamentLaws={law:{}};
 divine.divineDomains={gate:{location:'yard'}};
 assert.equal(boost(divine,['magical',{godhoodUse:{domain:'gate',mode:'domain'}},{godhood:{kind:'use-domain',deu:1000,modifier:0}}]),0);
});
test('area effects share a single improvement across the footprint and personal gifts never double on a direct technique',()=>{
 const s=yard(),[damageKind,use,plans]=discharges.arcane(s);
 s.actors.third=structuredClone(s.actors.b);
 const c={kind:'area',opponents:['b','third'],damageKind,scaling:'native'};
 const plain=quote(s,c,use,plans);
 activate(s,'a','resonance',false);
 const fresh=quote(s,c,use,plans);
 activate(s,'a','resonance');
 const evolved=quote(s,c,use,plans);
 assert.ok(evolved.offense.bonus>fresh.offense.bonus&&fresh.offense.bonus>plain.offense.bonus);
 for(const p of [plain,fresh,evolved])assert.equal(p.impacts.reduce((n,x)=>n+x.physical.onSuccess.damage,0),p.offense.potentialDamage);
 const [kind,martial,terms]=discharges.martial(s),strike={damageKind:kind,scaling:'native'};
 delete s.ancestralGifts;
 const direct=quote(s,strike,martial,terms);
 activate(s,'a','might');
 const strong=quote(s,strike,martial,terms);
 assert.equal(strong.offense.bonus,direct.offense.bonus);
 assert.equal(strong.offense.potentialDamage-direct.offense.potentialDamage,6*(strong.bodilyForce-(direct.bodilyForce??1)));
});
