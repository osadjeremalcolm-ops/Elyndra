import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createStartingWorld} from './starting-world.mjs';
import {inspectWorkshop,resolve,validate} from './engine.mjs';
import {prepareRecipeBatch} from './goods.mjs';
import {independentAlchemyCraft} from './hunt-crafting.mjs';

const basic='brew-moonleaf',measured='brew-measured-moonleaf',advanced='brew-stonebreak-elixir';
const base=createStartingWorld({campaignId:'field-preparation',playerName:'Tess',region:'elaris'});
function maker(preparation){
 const s=structuredClone(base),a=s.actors.a;
 a.attribute=100;
 a.career={alchemy:{skills:['preparation'],mastery:{preparation},qualifications:[],reputation:0}};
 Object.assign(s.goods.stocks.a,{moonleaf:3,'glasswing-scale':1,'hunt-alchemy-tools':1,'medicine-solvent':3});
 return s;
}
function craft(s,targetId,success=true){
 const q={campaignId:s.campaignId,rulesVersion:s.rulesVersion,requestId:'field-'+s.revision,expectedRevision:s.revision,actorId:'a',intent:'craft',targetId};
 const quote=inspectWorkshop(s,'a','player',targetId);
 assert.equal(quote.ready,true,quote.reason);
 const r=resolve(s,q,'player');
 assert.equal(r.result.success,success,JSON.stringify(r.result));
 assert.equal(r.result.manaDelta,-quote.mana);
 assert.equal(quote.mana,s.targets[targetId].goods.cost+quote.approach.extraCost);
 assert.deepEqual(r.result.inventory.approach,quote.approach);
 assert.deepEqual(resolve(r.state,q,'player').result,r.result);
 validate(r.state);
 return r;
}
test('personal alchemy requires skill, each active ingredient and tools without changing licences or formulae',()=>{
 const s=maker(19),a=s.actors.a;
 a.knowledge.push('fact-species-moonleaf');
 assert.equal(independentAlchemyCraft(s,'a',basic),false);
 a.career.alchemy.mastery.preparation=20;
 assert.equal(independentAlchemyCraft(s,'a',basic),true);
 assert.equal(prepareRecipeBatch(s,'a',basic).reason,'professional-capability');
 assert.equal(prepareRecipeBatch(s,'a',basic,1,'hunt-craft-supplies',true).reason,'professional-capability');
 assert.equal(prepareRecipeBatch(s,'a',basic,1,'a',true,undefined,false).reason,'professional-capability');
 assert.equal(prepareRecipeBatch(s,'a',basic,2,'a',true).reason,'professional-capability');
 assert.equal(prepareRecipeBatch(s,'a',basic,1,'a',true,{}).reason,'professional-capability');
 delete s.goods.stocks.a['hunt-alchemy-tools'];
 assert.equal(inspectWorkshop(s,'a','player',basic).reason,'materials-or-tools');
 s.goods.stocks.a['hunt-alchemy-tools']=1;
 const before=structuredClone(s),r=craft(s,basic);
 assert.deepEqual(s,before);
 assert.equal(r.result.inventory.approach.key,'medicinal-preparation');
 assert.equal(r.result.inventory.approach.route,'knowledge');
 assert.equal(r.result.inventory.approach.extraCost,1);
 assert.ok(r.result.inventory.mastery.preparation.experience.earned>0);
 assert.equal(r.state.goods.stocks.a['moonleaf-draught'],1);
 assert.deepEqual(r.state.actors.a.career.alchemy.qualifications,[]);
 a.career.alchemy.mastery.preparation=35;
 assert.equal(independentAlchemyCraft(s,'a',advanced),false);
 a.knowledge.push('fact-species-glasswing');
 assert.equal(independentAlchemyCraft(s,'a',advanced),true);
 a.career.alchemy.mastery.preparation=34;
 assert.equal(independentAlchemyCraft(s,'a',advanced),false);
 s.goods.recipes[basic].outputs['moonleaf-draught']=2;
 assert.equal(prepareRecipeBatch(s,'a',basic,1,'a',true).reason,'professional-capability');
});
test('fixed and measured doses improve for specialists while measured work keeps component provenance',()=>{
 const junior=maker(25),expert=maker(60);
 for(const s of [junior,expert]){
  s.actors.a.knowledge.push('fact-species-moonleaf');
  s.actors.a.attribute=10;s.actors.a.proficiency=2;s.rng=2;
 }
 const ordinary=craft(junior,basic).result,trained=craft(expert,basic).result;
 assert.equal(trained.inventory.approach.route,'specialist');
 assert.equal(trained.total-trained.roll-(ordinary.total-ordinary.roll),trained.inventory.approach.precision-ordinary.inventory.approach.precision);
 const made=craft(expert,measured).result.inventory;
 assert.equal(made.approach.route,'specialist');
 assert.equal(made.creation.components.moonleaf,1);
 assert.ok(made.mastery.preparation.experience.earned>0);
});
test('a generalist can experiment on a specialised design without its optional skill, never overriding the actual design gates',()=>{
 const s=maker(25),a=s.actors.a,d=s.economy.professions.alchemy,r=s.goods.recipes[measured];
 a.career.alchemy.qualifications.push('field-alchemy');
 d.skills.push('distillation');
 (d.specialisations??={}).distiller={mastery:{preparation:25,distillation:40},precision:2,workmanship:4,generalist:{mastery:{preparation:25},experiment:true}};
 r.creation.specialisation='distiller';
 r.creation.knowledge=['fact-species-moonleaf'];
 const quote=()=>inspectWorkshop(s,'a','player',measured);
 assert.equal(quote().reason,'workshop-access');
 a.knowledge.push('fact-species-moonleaf');
 r.creation.recognition={specialisations:['distiller']};
 assert.equal(quote().reason,'professional-recognition');
 delete r.creation.recognition;
 const mana=a.mana;
 a.mana=s.targets[measured].goods.cost;
 assert.equal(quote().reason,'resource');
 a.mana=mana;
 const failed=structuredClone(s);
 failed.actors.a.attribute=10;failed.actors.a.proficiency=2;failed.rng=4;
 const loss=craft(failed,measured,false);
 assert.equal(loss.result.inventory.approach.route,'experiment');
 assert.equal(loss.state.goods.stocks.a['hunt-scrap'],1);
 assert.equal(loss.state.goods.stocks.a.moonleaf,2);
 assert.equal(loss.result.inventory.creation,undefined);
 const g=craft(s,measured);
 assert.equal(g.result.inventory.approach.route,'experiment');
 assert.ok(g.result.inventory.approach.extraCost>0);
 assert.deepEqual(g.state.actors.a.career.alchemy.skills,['preparation']);
 a.career.alchemy.skills.push('distillation');
 a.career.alchemy.mastery.distillation=40;
 const specialist=craft(s,measured);
 assert.equal(specialist.result.inventory.approach.route,'specialist');
 assert.ok(specialist.result.inventory.creation.quality>g.result.inventory.creation.quality);
});

test('a legacy certificate still covers a fixed dose without teaching the missing preparation skill',()=>{
 const s=maker(20),c=s.actors.a.career.alchemy;
 c.qualifications=['field-alchemy'];c.skills=[];delete c.mastery;
 const {state,result}=craft(s,basic);
 assert.equal(result.inventory.approach.route,'experience');
 assert.deepEqual(state.actors.a.career.alchemy.skills,[]);
 assert.equal(inspectWorkshop(s,'a','player',measured).reason,'professional-capability');
});
