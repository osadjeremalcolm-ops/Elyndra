import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createStartingWorld} from './starting-world.mjs';
import {resolve,validate,view,inspectWorkshop} from './engine.mjs';
import {huntDesigns} from './hunt-crafting.mjs';
import {professionalMasteryCost} from './professions.mjs';
const fresh=(region='asteria')=>createStartingWorld({campaignId:'hunt-crafting',playerName:'Mira',region});
// A returning student has already banked all but one point of experience.
// They must still demonstrate the skill on an actual lesson before the exam.
function returningStudent(region,profession,skill,value){
 const s=fresh(region);
 s.actors.a.career={[profession]:{skills:[skill],qualifications:[],reputation:0,mastery:{[skill]:value},
  masteryExperience:{[skill]:professionalMasteryCost(value,true)-1}}};
 return harness(s);
}
function harness(s){return {get state(){return s;},act(intent,targetId){const q={requestId:'craft-'+s.revision+'-'+targetId,campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,actorId:'a',intent,targetId};const r=resolve(s,q,'player');if(r.result.status==='committed'){s=r.state;validate(s);assert.deepEqual(resolve(s,q,'player').result,r.result);}return r.result;},learn(fact){const q={requestId:'learn-'+s.revision,campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,intent:'gm-reveal',inputs:{actorId:'a',facts:[fact]}};const r=resolve(s,q,'gm');assert.equal(r.result.status,'committed');s=r.state;}};}
test('bestiary trophies and ordinary drops have measured material properties, and rare trophies are not fabricated in store stock',()=>{const s=fresh();validate(s);assert.equal(s.goods.items['tidevault-scale'].material.grade,8);assert.equal(s.goods.items['glasswing-scale'].material.properties.resonance,95);assert.ok(s.goods.items['cinderwake-core-shard'].material.properties.resonance>s.goods.items['glasswing-scale'].material.properties.resonance);for(const id of Object.keys(huntDesigns))assert.ok(s.goods.recipes[id].creation.equipment);assert.equal(s.goods.stocks['guild-adventurers']['tidevault-scale'],undefined);assert.equal(harness(s).act('buy','buy-recovered-tidevault-scale').reason,'stock');});
test('ordinary beast material is gathered, paid for, crafted and equipped with real derived properties and provenance',()=>{const h=returningStudent('lythria','smithing','forging',29);h.state.actors.a.attribute=100;h.learn('fact-species-tideclaw');assert.equal(h.act('move','road-wild-lythria').status,'committed');assert.equal(h.act('gather','wild-lythria-hunt').success,true);assert.equal(h.act('move','road-wild-lythria-return').status,'committed');assert.equal(h.act('move','road-lythria-valedorn').status,'committed');assert.equal(h.act('move','road-valedorn-asteria').status,'committed');assert.equal(h.act('craft','craft-beast-shell-plate').reason,'materials-or-tools');
 const exam=h.state.targets['hunt-forging-exam'].profession;
 assert.equal(exam.minimumMastery.forging,30);
 assert.equal(h.act('qualify','hunt-forging-exam').reason,'professional-capability');
 assert.equal(h.act('apprentice','hunt-forging-training').success,true);
 assert.ok(h.state.actors.a.career.smithing.mastery.forging>=30);
 const result=h.act('qualify','hunt-forging-exam');
 assert.equal(result.occupation.qualification,'beast-forging');
 assert.equal(result.dc,10);assert.equal(result.elapsed,1800);
 assert.equal(h.act('buy','buy-forge-backing').status,'committed');assert.equal(h.act('buy','buy-hunt-smith-tools').status,'committed');const r=h.act('craft','craft-beast-shell-plate'),x=r.inventory.creation;assert.equal(r.success,true);assert.equal(x.components['tideclaw-shell'],1);assert.equal(h.state.goods.stocks.a['tideclaw-shell'],undefined);assert.equal(h.state.goods.stocks.a['hunt-smith-tools'],1);assert.ok(x.properties.hardness>0);assert.equal(h.act('equip','equip-'+x.item).inventory.equipment.item,x.item);assert.equal(view(h.state,'a','player').equipment.armor.capacity,Math.floor(x.properties.hardness/10));assert.equal(h.act('unequip','unequip-'+x.item).status,'committed');});
test('alchemical training and a harvested herb produce medicine which restores actual health and is consumed once',()=>{const h=returningStudent('elaris','alchemy','preparation',19);h.state.actors.a.attribute=100;h.learn('fact-species-moonleaf');assert.equal(h.act('move','road-wild-elaris').status,'committed');assert.equal(h.act('gather','wild-elaris-forage').success,true);assert.equal(h.act('move','road-wild-elaris-return').status,'committed');
 const exam=h.state.targets['hunt-alchemy-exam'].profession;
 assert.equal(exam.minimumMastery.preparation,20);
 const mastery=()=>h.state.actors.a.career?.alchemy?.mastery?.preparation??0;
 assert.equal(h.act('qualify','hunt-alchemy-exam').reason,'professional-capability');
 assert.equal(h.act('apprentice','hunt-alchemy-training').success,true);
 assert.ok(mastery()>=20);
 assert.equal(h.act('qualify','hunt-alchemy-exam').occupation.qualification,'field-alchemy');
 assert.ok(h.state.actors.a.career.alchemy.qualifications.includes('field-alchemy'));assert.equal(h.act('buy','buy-hunt-alchemy-tools').status,'committed');assert.equal(h.act('buy','buy-medicine-solvent').status,'committed');assert.equal(h.act('craft','brew-moonleaf').success,true);assert.equal(h.state.goods.stocks.a['moonleaf'],undefined);const hp=h.state.actors.a.living.health.maxHp;h.state.actors.a.living.health.hp=hp-10;const r=h.act('treat','use-moonleaf-draught');assert.equal(r.health.hpDelta,10);assert.equal(h.state.goods.stocks.a['moonleaf-draught'],undefined);assert.equal(h.act('treat','use-moonleaf-draught').reason,'medicine-stock');});
test('enchanted weapon counter actions require real equipped weapons and paid activation knowledge',()=>{const h=harness(fresh('dravaryn'));h.state.actors.a.attribute=100;assert.equal(h.act('attempt','notice-cinderwake').success,true);assert.equal(h.act('move','road-cinderwake').status,'committed');assert.equal(h.act('attempt','cinderwake-weapon-counter').reason,'equipment-capability');assert.equal(h.act('attempt','cinderwake-weapon-release').reason,'capability');assert.equal(h.state.goods.recipes['embercore-blade'].creation.equipment.activation.mana,5);});

test('the Asteria millwright supplies a real press which produces a usable resistance trainer',()=>{
 let s=fresh('asteria');
 const turn=(intent,targetId,inputs)=>{
  const q={requestId:'workshop-'+s.revision,campaignId:s.campaignId,rulesVersion:s.rulesVersion,actorId:'a',expectedRevision:s.revision,
   intent,targetId,...(inputs?{inputs}:{})};
  const done=resolve(s,q,'player');
  assert.equal(done.result.success,true,targetId+JSON.stringify(done.result));
  s=done.state;return done.result;
 };
 turn('apprentice','hunt-forging-training');
 for(const id of ['hunt-smith-tools','spring-steel','spring-steel','spring-steel','forged-beam','forge-backing'])turn('buy','buy-'+id);
 const preview=id=>inspectWorkshop(s,'a','player',id);
 assert.equal(preview('make-resistance-bow').reason,'workshop-capability');
 for(const part of ['press-ram','press-ram','press-yoke'])turn('craft','make-'+part);
 const quote=preview('make-bench-press-frame');assert.equal(quote.ready,true,JSON.stringify(quote));
 assert.equal(new Set(Object.values(quote.inputs.materials)).size,3);assert.equal(quote.mechanism.stages.length,2);
 const made=turn(quote.intent,quote.targetId,quote.inputs).inventory.creation;
 assert.ok(made.properties['press-force']>=45);
 const bow=turn('craft','make-resistance-bow').inventory;
 assert.equal(bow.workshop['press-force'].item,made.item);assert.equal(s.goods.wear[made.item],1);
 assert.ok(bow.creation.properties['training-apparatus-kg']>0);
 turn('repair','repair-'+made.item);assert.equal(s.goods.wear?.[made.item],undefined);
 assert.equal(s.goods.stocks.a['forge-backing'],undefined);validate(s);
});
