import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createStartingWorld} from './starting-world.mjs';
import {inspectWorkshop,resolve,validate} from './engine.mjs';
import {prepareRecipeBatch} from './goods.mjs';
import {prepareCreation} from './material-creation.mjs';
import {professionalTerms,professionalPrerequisites,meetsProfessionalRequirements} from './professions.mjs';
const shell='beast-shell-plate',plate='craft-'+shell;
const base=createStartingWorld({campaignId:'workshop-capability',playerName:'Tess',region:'asteria'});
function smith(forging=20){
 const s=structuredClone(base);
 s.actors.a.attribute=100;
 s.actors.a.career={smithing:{cp:0,skills:['forging'],mastery:{forging},qualifications:[],reputation:0}};
 Object.assign(s.goods.stocks.a,{'hunt-smith-tools':1,'forge-backing':1,'tideclaw-shell':1});
 return s;
}
function turn(s,intent,targetId){
 const q={campaignId:s.campaignId,rulesVersion:s.rulesVersion,requestId:'workshop-'+s.revision,expectedRevision:s.revision,actorId:'a',intent,targetId};
 const r=resolve(s,q,'player');
 assert.equal(r.result.success,true,JSON.stringify(r.result));
 assert.deepEqual(resolve(r.state,q,'player').result,r.result);
 validate(r.state);return r;
}
test('personal shell work needs skill and material familiarity, with no guild, free tools or unearned training',()=>{
 const s=smith(19),a=s.actors.a;
 // An older save has no separate beast craft skill in its definition.
 delete s.targets['hunt-beast-forging-training'];
 const d=s.economy.professions.smithing;
 d.skills=d.skills.filter(k=>k!=='beast-forging');delete d.talent['beast-forging'];
 delete d.specialisations;
 const preview=()=>inspectWorkshop(s,'a','player',plate);
 a.knowledge.push('fact-species-tideclaw');
 assert.equal(preview().reason,'professional-capability');
 a.career.smithing.mastery.forging=20;a.knowledge.pop();
 a.knowledge.push('fact-species-glasswing');
 assert.equal(preview().reason,'professional-capability');
 a.knowledge.push('fact-species-tideclaw');
 delete s.goods.stocks.a['hunt-smith-tools'];
 assert.equal(preview().reason,'materials-or-tools');
 s.goods.stocks.a['hunt-smith-tools']=1;
 const before=structuredClone(s);
 assert.equal(preview().ready,true);assert.deepEqual(s,before);
 const {state,result}=turn(s,'craft',plate);
 assert.equal(result.inventory.creation.maker,'a');
 assert.deepEqual(state.actors.a.career.smithing.skills,['forging']);
 assert.deepEqual(state.actors.a.career.smithing.qualifications,[]);
 assert.equal(state.goods.stocks.a['tideclaw-shell'],undefined);
 // The maker's existing work is evidence even if the piece leaves their stock.
 state.actors.a.knowledge.pop();
 state.goods.stocks.a['tideclaw-shell']=1;state.goods.stocks.a['forge-backing']=1;
 const item=result.inventory.creation.item;delete state.goods.stocks.a[item];
 state.goods.stocks['hunt-craft-supplies'][item]=1;
 assert.equal(inspectWorkshop(state,'a','player',plate).ready,true);
});
test('a learned beast technique develops on the same work receipt, keeping formal and institutional permission separate',()=>{
 const s=smith();
 const taught=turn(s,'apprentice','hunt-beast-forging-training').state;
 assert.ok(taught.actors.a.career.smithing.skills.includes('beast-forging'));
 assert.deepEqual(taught.actors.a.career.smithing.qualifications,[]);
 assert.equal(prepareRecipeBatch(taught,'a',shell,1,'hunt-craft-supplies',true).reason,'professional-capability');
 const {state,result}=turn(taught,'craft',plate);
 assert.ok(result.inventory.mastery['beast-forging'].experience.earned>0);
 assert.ok(result.inventory.mastery.forging.experience.earned>0);
 assert.deepEqual(state.actors.a.career.smithing.qualifications,[]);
 assert.equal(meetsProfessionalRequirements(state,'a',state.targets['hunt-forging-exam'].profession),false);
});
test('trained specialists cannot skip an authored credential requirement or native convergence',()=>{
 const s=smith(30),c=s.actors.a.career.smithing;
 c.skills.push('beast-forging');c.mastery['beast-forging']=40;
 assert.equal(prepareCreation(s,'a',shell).competency,40);
 s.goods.recipes['guild-only']=structuredClone(s.goods.recipes[shell]);
 assert.equal(prepareRecipeBatch(s,'a','guild-only',1,'a',true).reason,'professional-capability');
 s.goods.recipes[shell].creation.challenge++;
 assert.equal(prepareRecipeBatch(s,'a',shell,1,'a',true).reason,'professional-capability');
 c.qualifications.push('beast-forging');
 assert.equal(prepareRecipeBatch(s,'a','guild-only',1,'a',true).reason,undefined);
 s.goods.stocks.a['glasswing-scale']=1;
 const preview=()=>inspectWorkshop(s,'a','player','craft-glasswing-flame-focus');
 assert.equal(preview().reason,'professional-capability');
 c.skills.push('enchantment');c.mastery.enchantment=19;
 assert.equal(preview().reason,'professional-capability');
 c.mastery.enchantment=20;
 assert.equal(preview().reason,'creation-native-capability');
});
test('advanced work requires familiarity with every beast material and the relevant mastery',()=>{
 const s=smith(29),c=s.actors.a.career.smithing;
 c.skills.push('enchantment');c.mastery.enchantment=20;
 Object.assign(s.goods.stocks.a,{'thornstag-antler':1,'reedhart-hide':1});
 const preview=()=>inspectWorkshop(s,'a','player','craft-heartwood-vestment');
 s.actors.a.knowledge.push('fact-species-thornstag','fact-species-reedhart');
 assert.equal(preview().reason,'professional-capability');
 c.mastery.forging=30;s.actors.a.knowledge.pop();
 assert.equal(preview().reason,'professional-capability');
 s.actors.a.knowledge.push('fact-species-reedhart');
 assert.equal(preview().ready,true);
});

test('a saved exam applies current practical standards without changing its historical terms',()=>{
 const s=smith(29),p=s.targets['hunt-forging-exam'].profession;
 delete p.development;delete p.minimumMastery;
 Object.assign(p,{minimumCP:2,cost:1,seconds:600,dc:1});
 const before=structuredClone(p);
 s.actors.a.career.smithing.cp=51;
 const q={requestId:'legacy',campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,actorId:'a',intent:'qualify',targetId:'hunt-forging-exam'};
 assert.equal(resolve(s,q,'player').result.reason,'professional-capability');
 s.actors.a.career.smithing.mastery.forging=30;s.actors.a.career.smithing.cp=0;
 const {state,result}=turn(s,'qualify','hunt-forging-exam');
 assert.equal(result.dc,10);assert.equal(state.time-s.time,1800);assert.equal(s.actors.a.mana-state.actors.a.mana,2);
 assert.equal(result.occupation.coinDelta,-1);assert.equal(result.occupation.qualification,'beast-forging');
 assert.ok(result.occupation.mastery.forging.experience.earned>0);
 assert.deepEqual(state.targets['hunt-forging-exam'].profession,{...before,uses:before.uses-1});
 assert.deepEqual(s.targets['hunt-forging-exam'].profession,before);
});
test('earlier practical exams and fresh offers agree, while a stricter custom guild standard remains in force',()=>{
 const s=smith(21),raw=s.targets['hunt-forging-exam'].profession;
 const old={...raw,uses:8,minimumMastery:{forging:20},development:{skills:['forging'],challenge:30}};
 assert.equal(meetsProfessionalRequirements(s,'a',old),false);
 assert.deepEqual(professionalTerms(old),{...raw,uses:8});
 assert.deepEqual(professionalPrerequisites(s,old).minimumMastery,{forging:30});
 for(const custom of [{...old,minimumMastery:{forging:45}},{...old,fee:5},{...old,employer:'private-workshop'},
  {...old,requiresKnowledge:['manual']},{...old,development:{skills:['forging'],challenge:48}}])
  assert.equal(professionalTerms(custom),custom);
});
test('an existing license stays valid but advanced artificers must demonstrate both crafts',()=>{
 const s=smith(21),c=s.actors.a.career.smithing;
 c.qualifications.push('beast-forging');
 assert.equal(prepareRecipeBatch(s,'a',shell,1,'a',true).reason,undefined);
 c.skills.push('enchantment');c.mastery.enchantment=30;
 const p=s.targets['hunt-enchantment-exam'].profession;
 assert.equal(meetsProfessionalRequirements(s,'a',p),false);
 c.mastery.forging=30;c.mastery.enchantment=29;
 assert.equal(meetsProfessionalRequirements(s,'a',p),false);
 c.mastery.enchantment=30;
 const {result}=turn(s,'qualify','hunt-enchantment-exam');
 assert.equal(result.dc,13);assert.equal(result.elapsed,2700);
 assert.equal(result.occupation.qualification,'resonant-forging');
});
test('all public guild and affiliated examinations use practical checks while academic assessments retain their own rules',()=>{
 const exams=Object.values(base.targets).filter(t=>t.profession?.kind==='qualify').map(t=>t.profession);
 const professions=new Set();
 for(const raw of exams){
  const p=professionalTerms(raw);
  assert.ok(p.dc>=8,p.employer+' '+p.qualification);
  assert.deepEqual(professionalTerms(p),p);
  if(raw.assessment)assert.equal(p,raw);
  professions.add(p.profession);
 }
 assert.ok(professions.size>=11);
 const hazard=professionalTerms(base.targets['adventurer-hazard-license'].profession);
 assert.deepEqual(hazard.minimumMastery,{fieldcraft:20,'monster-lore':20});
 assert.deepEqual(hazard.requiresQualifications,['field-license']);
 assert.equal(base.targets['hunt-remedy-exam'].profession.dc,12);
});
