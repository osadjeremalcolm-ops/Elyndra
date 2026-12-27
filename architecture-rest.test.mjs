import {test} from 'node:test';
import assert from 'node:assert/strict';
import {currentFixture} from './engine.mjs';
import {ordinaryHuman} from './living-actor.mjs';
import {prepareCare,applyCare} from './physical-health.mjs';

// Exercise the rest owner against completed facilities at a settlement.
function lodging(){
 const s=currentFixture('lodging'),a=s.actors.a;
 a.living=ordinaryHuman('Guest');a.mana=75;
 Object.assign(a.living.health,{stamina:20,maxStamina:100});
 s.architecture={};
 s.goods={items:{},recipes:{},wear:{}};
 s.targets.pause={location:'yard',progress:0,healthCare:{kind:'rest',hp:0,cost:0,seconds:1800,uses:1,manaRecovery:{amount:25,ceiling:100}}};
 function add(id,{maker='a',access='private',location='yard',quality=80,toughness=100,service='quarters'}={}){
  s.goods.recipes[id]={creation:{facility:{access,durability:{property:'toughness',divisor:1,wear:1},architecture:{service,units:1}}}};
  return s.goods.items[id]={kind:'building',name:id,creationRecord:{maker,design:id,quality,properties:{toughness},facility:{location}}};
 }
 const rest=()=>prepareCare(s,a,s.targets.pause,{actorId:'a',targetId:'pause',intent:'rest'},'player');
 return {s,a,h:a.living.health,rest,add};
}

test('one earned rest bonus follows access, title, location and the strongest room still standing',()=>{
 const {s,a,h,rest,add}=lodging();
 add('Distant',{location:'port'});add('Shop',{service:'works'});
 const room=add('Loft',{maker:'other'});
 const plain=rest();assert.equal(plain.staminaGain,25);assert.equal(plain.quarters,undefined);
 s.organisations={guild:{members:{a:{role:'apprentice'}}}};
 room.facilityTitle={owner:'guild'};
 const before=structuredClone(s),p=rest();
 assert.deepEqual(s,before);
 assert.deepEqual(p.quarters,{item:'Loft',name:'Loft',stamina:5});
 assert.equal(p.staminaGain,30);assert.deepEqual(p.action,plain.action);
 assert.equal(p.manaGain,plain.manaGain);assert.equal(p.hp,plain.hp);
 delete s.organisations.guild.members.a;
 assert.deepEqual(rest(),plain);
 add('Hostel',{maker:'other',access:'public',toughness:48});
 add('Cottage');
 assert.equal(rest().staminaGain,30);
 s.goods.wear.Cottage=50;
 assert.equal(rest().quarters.item,'Hostel');assert.equal(rest().staminaGain,28);
 s.goods.wear.Hostel=48;
 assert.deepEqual(rest().quarters,{item:'Cottage',name:'Cottage',stamina:2});
 s.goods.wear.Cottage=100;
 assert.deepEqual(rest(),plain);
 delete s.goods.wear.Cottage;
 const result=applyCare(s,'pause',rest());
 assert.equal(result.staminaDelta,30);assert.equal(result.quarters.stamina,5);
 assert.equal(h.stamina,50);assert.equal(a.mana,100);assert.equal(h.hp,100);
});

test('quarters respect the deficit, recovery injuries, combat and wildlife restrictions',()=>{
 const {s,a,h,rest,add}=lodging();
 add('Shelter',{quality:100,toughness:250});
 assert.equal(rest().staminaGain,31);
 h.stamina=74;
 const p=rest();assert.equal(p.staminaGain,26);assert.equal(p.quarters.stamina,1);
 applyCare(s,'pause',p);assert.equal(h.stamina,h.maxStamina);
 assert.equal(rest().reason,'no-recovery-needed');
 h.stamina=10;
 h.injuries.push({id:'wound',site:'chest',description:'Breathless',blocks:['recovery']});
 assert.equal(rest().reason,'no-recovery-needed');
 a.mana=50;assert.equal(rest().staminaGain,0);assert.equal(rest().quarters,undefined);
 h.injuries=[];
 for(const [field,value] of [['wildlife',{}],['combatGuard',{until:s.time+10}],['combatCoordinates',{location:'yard',x:0,y:0}]]){
  a[field]=value;assert.equal(rest().staminaGain,25);assert.equal(rest().quarters,undefined);delete a[field];
 }
 s.worldScopes={earth:{kind:'world',annihilated:true},province:{kind:'region',parent:'earth',locations:['yard']}};
 assert.equal(rest().quarters,undefined);
 a.combatRecovery={until:s.time+60};
 assert.equal(rest().reason,'combat-recovery');
});
