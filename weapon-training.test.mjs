import test from 'node:test';
import assert from 'node:assert/strict';
import {weaponSkill} from './weapon-training.mjs';
import {fusedEquipment,prepareEquipment,applyEquipment,validateItemPhysical,weaponDelivery} from './crafted-equipment.mjs';
import {currentFixture,validate,resolveCurrent} from './engine.mjs';
import {ordinaryHuman} from './living-actor.mjs';
import {emptyWorld} from './world-registry.mjs';
import {finishedGradeView} from './creation-grades.mjs';

const weapon=(name,properties={})=>({name,kind:'weapon',functionalProperties:{'weapon-kinetic':12,...properties}});
const contact={combat:{weapon:true,damage:5,damageKind:'kinetic'}};
const identify=item=>weaponSkill({goods:{items:{piece:item}}},'piece');

test('Weapon words identify a family only on actual weapons and at whole-word boundaries',()=>{
 for(const [skill,names] of [
  ['swordsmanship',['Fine steel sword','GREATsword','Training sabre','blunt longsword','Rapier of Dawn']],
  ['polearms',['Pike','War spear','pole-axe','staff','Quarterstaff','Glaive']],
  ['axes',['Iron axe','Twin axes','Battleaxe','Hatchet']],
  ['blunt-weapons',['Smith’s maul','Iron mace','War hammer','Cudgel']],
  ['short-blades',['Dagger','Stiletto','Short blade','Hunting knife']],
  ['close-weapons',['Swordfish','swordsmanship','Axehead','Taxes','Daggersong','Longbowman','Rainbow',
    'Embercore blade','Sword and axe','雨sword','Nameless','x'.repeat(256)+' Sword']],
  [null,['Crossbow','Twin bows','Long-bow','Longbow','Hand crossbow','Sling','Throwing axe','Javelin','Bow and sword']]
 ])for(const name of names)assert.equal(identify(weapon(name)),skill,name);
 assert.equal(identify({kind:'tool',name:'Axe'}),null);
 const s={goods:{items:{sword:weapon('Bronze relic')}}};
 assert.equal(weaponSkill(s,'sword'),'close-weapons');
 assert.equal(weaponSkill(s,'missing'),null);
 assert.equal(weaponSkill({},'sword'),null);
});
test('Positive family properties take precedence over names, with no inference from power, grade, or precision',()=>{
 for(const [property,expected] of Object.entries({'weapon-sword':'swordsmanship','weapon-polearm':'polearms',
   'weapon-axes':'axes','weapon-blunt':'blunt-weapons','weapon-short-blade':'short-blades',
   'weapon-close-weapons':'close-weapons','weapon-ranged':null,'weapon-archery':null})){
  const item=weapon('Twilight sword',{[property]:1,'weapon-precision':500});
  validateItemPhysical(item);assert.equal(identify(item),expected,property);
 }
 assert.equal(identify(weapon('Sword',{'weapon-axe':0})),'swordsmanship');
 assert.equal(identify(weapon('Sword',{'weapon-sword':10,'weapon-axe':1})),'close-weapons');
 assert.equal(identify(weapon('Sword',{'weapon-ranged':1,'weapon-sword':10})),null);
});
test('Legacy weapon identity leaves stock, equipping and the existing delivery owner in charge',()=>{
 const key='fine-steel-sword',item={name:'Fine steel sword',kind:'weapon'};
 const s={goods:{items:{[key]:item},stocks:{a:{}},recipes:{}}},q={kind:'equip',item:key};
 const before=structuredClone(s);
 assert.equal(weaponSkill(s,key),'swordsmanship');
 assert.deepEqual(s,before);
 assert.equal(prepareEquipment(s,'a',q).reason,'equipment-unavailable');
 s.goods.stocks.a[key]=1;
 assert.equal(weaponDelivery(s,'a',contact).reason,'equipment-capability');
 applyEquipment(s,'a',prepareEquipment(s,'a',q).equipment);
 const hit=weaponDelivery(s,'a',contact);
 assert.equal(weaponSkill(s,hit.item),'swordsmanship');
 assert.equal(hit.damage,17);assert.equal(s.goods.stocks.a[key],1);
});
test('Crafting yields a classified individual item without altering either grade, its condition or its maker',()=>{
 const s=currentFixture();s.world=emptyWorld('gm');
 Object.assign(s.actors.a,{living:ordinaryHuman('Smith'),attribute:50,career:{
  smith:{cp:0,skills:['forging'],qualifications:[],reputation:0,mastery:{forging:95}}}});
 s.economy={currencyUnit:'copper',balances:{a:0},professions:{
  smith:{skills:['forging'],qualifications:[],levels:[{cp:0,title:'Smith'}]}}};
 s.goods={items:{
  metal:{name:'Rift iron',kind:'material',material:{grade:7,rarity:'uncommon',purity:90,condition:100,
   origin:'Quarry',form:'refined',properties:{hardness:160,'weapon-axe':100},traits:[]}},
  blank:{name:'Winter star',kind:'weapon'},hammer:{name:'Hammer',kind:'tool'},scrap:{name:'Scrap',kind:'material'}
 },recipes:{design:{inputs:{metal:2},outputs:{blank:1},failure:{scrap:1},tools:{hammer:1},
  creation:{profession:'smith',skills:['forging'],properties:{hardness:['metal'],'weapon-axe':['metal']},challenge:70,
   equipment:{slot:'weapon',channel:'kinetic',property:'hardness',divisor:10}}}},stocks:{a:{metal:2,hammer:1}}};
 s.targets.work={location:'yard',progress:0,goods:{kind:'craft',recipe:'design',cost:0,seconds:300,dc:10,uses:1}};
 validate(s);
 const q={requestId:'craft',campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,
  intent:'craft',targetId:'work',actorId:'a'};
 const {result,state:n}=resolveCurrent(s,q,'player');
 assert.equal(result.success,true);validate(n);
 const creation=result.inventory.creation,id=creation.item,record=n.goods.items[id].creationRecord;
 const before=structuredClone(n);
 assert.equal(weaponSkill(n,id),'axes');
 const grade=finishedGradeView(n,record);
 assert.equal(grade.qualityGrade,creation.qualityGrade);
 assert.equal(grade.gradeName,creation.gradeName);
 assert.deepEqual(n,before);
});
test('A fused weapon takes its classification from the real surrendered components and cannot hide a bow',()=>{
 const durable=(name,props)=>weapon(name,{'durability-max':30,'durability-wear':1,...props});
 const items={a:durable('First oath',{'weapon-sword':1}),b:durable('Cutlass'),c:durable('Mace'),d:durable('Crossbow')};
 const s={goods:{items,recipes:{},stocks:{a:{}}}};
 for(const [ids,title,skill] of [[['a','b'],'Fire axe','swordsmanship'],[['a','c'],'Palace sword','close-weapons'],
  [['a','d'],'Court dagger',null]]){
  const item=fusedEquipment(s,ids,title);assert.ok(item);
  items.joined=item;
  const before=structuredClone(s);
  assert.equal(weaponSkill(s,'joined'),skill);assert.deepEqual(s,before);
 }
 for(const fusedFrom of [['a','a'],['a','missing'],['a','joined'],null]){
  items.joined={name:'Sword',kind:'weapon',fusedFrom};assert.equal(weaponSkill(s,'joined'),null);
 }
});
