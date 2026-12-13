import {test} from 'node:test';
import assert from 'node:assert/strict';
import {legacyFrontierProperties,legacyManuscript} from './legacy-item-content.mjs';
test('legacy generated provisions and grain retain distinct profiles',()=>{
 const food={name:'Luminous fern provisions',kind:'food'},grain={name:'Lantern Grove grain',kind:'food'};
 assert.deepEqual(legacyFrontierProperties(food,'natural-wgen-cdeccd5b-1-food'),{'mass-kg':1,'food-stamina':5,'consume-seconds':120});
 assert.deepEqual(legacyFrontierProperties(grain,'natural-wgen-cdeccd5b-1-grain'),{'mass-kg':1});
 assert.equal(legacyFrontierProperties(food,'unrelated-food'),null);assert.equal(legacyFrontierProperties(grain,'natural-test-food'),null);assert.equal(legacyFrontierProperties({...food,kind:'tool'},'natural-test-food'),null);
 assert.deepEqual(food,{name:'Luminous fern provisions',kind:'food'});
});
test('legacy handbook references only established content and invents no facts',()=>{
 const id='oxbell-conditioning-book',fact='fact-ren-beginning-body-intro',s={goods:{items:{[id]:{kind:'book',name:'The Beginning Body — elementary conditioning handbook'}}},world:{facts:{}}};
 assert.equal(legacyManuscript(s,id),null);
 s.world.facts[fact]={kind:'fact',discovery:'narrative',text:'Introductory exercises'};s.world.facts['fact-ren-beginning-body-hypotheses']={kind:'fact',discovery:'resolved',text:'Unproven hypotheses'};
 const before=JSON.stringify(s);assert.deepEqual(legacyManuscript(s,id),{facts:[fact],requiresKnowledge:[],seconds:120});assert.equal(JSON.stringify(s),before);
 s.goods.items[id].name='Unrelated book';assert.equal(legacyManuscript(s,id),null);
});
