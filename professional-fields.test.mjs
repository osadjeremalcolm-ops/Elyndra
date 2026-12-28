import {test} from 'node:test';
import assert from 'node:assert/strict';
import {standardFields,standardDefinition,standardWork,standardCreation} from './professional-fields.mjs';
import {huntDesigns} from './hunt-crafting.mjs';

const sample=(profession,skill,challenge=45)=>({
 kind:'work',profession,requiresSkills:[skill],development:{skills:[skill],challenge}
});

test('standard specialisations use a real subject of every skilled trade',()=>{
 const subjects={
  governance:'administration',scholarship:'research','guild-service':'administration',
  'field-service':'patrol',commerce:'accounting',surveying:'survey','workshop-service':'inspection',
  'civil-service':'relief','ritual-service':'ritual','archive-service':'interpretation',
  adventuring:'fieldcraft','beast-training':'handling',smithing:'forging',alchemy:'preparation',
  'lineage-instruction':'method-comparison',linguistics:'trade-speech'
 };
 const definitions={'market-assistance':{skills:[]}};
 for(const [trade,skill] of Object.entries(subjects))definitions[trade]={skills:[skill]};
 const fresh=standardFields(definitions);
 assert.equal(Object.keys(fresh).length,Object.keys(subjects).length);
 assert.equal(fresh['market-assistance'],undefined);
 for(const [trade,skill] of Object.entries(subjects)){
  const key=standardWork(sample(trade,skill));
  const rule=fresh[trade].specialisations[key];
  assert.ok(rule?.mastery[skill]>20,trade);
  assert.deepEqual(rule,standardDefinition(trade,key));
  assert.ok(rule.precision>0&&rule.precision<=6);
  assert.ok(rule.workmanship>=0&&rule.workmanship<=15);
  assert.equal(definitions[trade].specialisations,undefined);
  Object.assign(definitions[trade],fresh[trade]);
 }
 assert.deepEqual(standardFields(definitions),{});
});

test('an extension preserves authored and safety rules and never manufactures missing skills',()=>{
 const custom={mastery:{forging:70},precision:4,workmanship:5};
 const definitions={
  smithing:{skills:['forging','beast-forging'],specialisations:{'precision-forging':custom}},
  linguistics:{skills:['hydraulic-terminology']},
  'beast-training':{skills:['handling'],specialisations:{'dangerous-beast-handling':{},'biological-conditioning':{}}}
 };
 const patch=standardFields(definitions);
 assert.deepEqual(Object.keys(patch.smithing.specialisations),['beast-forging']);
 assert.deepEqual(Object.keys(patch['beast-training'].specialisations),['behavioural-training']);
 assert.equal(patch.linguistics,undefined);
 const beast=patch.smithing.specialisations['beast-forging'];
 assert.deepEqual(Object.keys(beast.mastery),['forging','beast-forging']);
 beast.mastery.forging=1;
 assert.ok(standardDefinition('smithing','beast-forging').mastery.forging>20);
 assert.equal(standardDefinition('smithing','toString'),undefined);
 assert.equal(standardDefinition('beast-training','dangerous-beast-handling'),undefined);
 assert.equal(standardDefinition('beast-training','biological-conditioning'),undefined);
});

test('historical professions only bind the matching local work and leave its trainee copy alone',()=>{
 for(const [profession,skill] of Object.entries({
  'lineage-instruction':'method-comparison','relic-conservation':'text-preservation',
  'aether-engineering':'apparatus-inspection','method-research':'comparative-analysis',
  'convoy-logistics':'supply-routing','territory-stewardship':'migration-records',
  'sacred-jurisprudence':'charter-interpretation','expedition-cartography':'route-recording',
  'shelter-logistics':'reserve-accounting'
 })){
  const fields=standardFields({[profession]:{skills:[skill]}});
  assert.deepEqual(Object.keys(fields),[profession]);
  const role=sample(profession,skill,55);
  const key=standardWork(role);
  assert.deepEqual(fields[profession].specialisations[key].mastery,{[skill]:45});
  assert.equal(standardWork({...role,kind:'apprentice',skill,requiresSkills:[]}),undefined);
  assert.equal(standardWork(sample(profession,'administration')),undefined);
 }
});

test('introductory work, lessons, named methods and explicit restrictions retain their own rules',()=>{
 const work=sample('smithing','forging');
 for(const update of [
  {kind:'apprentice'},{kind:'exam'},{mentor:'han'},{supportFor:'forge'},
  {specialisation:'beast-forging'},{requiresSkills:[]},{development:{...work.development,method:'wire'}},
  {development:{skills:['forging','enchantment'],challenge:70}}
 ])assert.equal(standardWork({...work,...update}),undefined);
 assert.equal(standardWork(sample('smithing','forging',25)),undefined);
 const beast=sample('smithing','beast-forging');
 assert.equal(standardWork(beast),undefined);
 assert.equal(standardWork({...beast,requiresSkills:['forging','beast-forging']}),'beast-forging');
 assert.equal(standardWork({...sample('scholarship','research'),employer:'asteria-academy'}),undefined);
 assert.equal(standardWork(sample('linguistics','hydraulic-terminology')),'hydraulic-translation');
});

test('trophy patterns and field formulas have distinct focuses while simple products stay general',()=>{
 const d={profession:'smithing',skills:['forging'],challenge:35};
 for(const id of Object.keys(huntDesigns))assert.equal(standardCreation(d,id),'beast-forging');
 assert.equal(standardCreation(d,'pinion'),'precision-forging');
 assert.equal(standardCreation({...d,challenge:20},'make-press-ram'),undefined);
 assert.equal(standardCreation({...d,specialisation:'wire'},'pinion'),undefined);
 assert.equal(standardCreation({...d,methods:['wire']},'pinion'),undefined);
 const brew={profession:'alchemy',skills:['preparation'],challenge:45,medicine:{}};
 for(const id of ['brew-moonleaf','brew-wintermoss','brew-stonebreak-elixir','brew-venomclearing-tonic'])
  assert.equal(standardCreation(undefined,id),'medicinal-preparation');
 assert.equal(standardCreation(brew,'brew-measured-moonleaf'),'medicinal-preparation');
 assert.equal(standardCreation({...brew,challenge:25},'prepare-root-broth'),undefined);
 assert.equal(standardCreation(undefined,'house-remedy'),undefined);
});
