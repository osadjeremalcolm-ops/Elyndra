import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createStartingWorld} from './starting-world.mjs';
import {heritageFoundation} from './starting-world-heritage.mjs';
import {spellPracticeRequired} from './arcane.mjs';
import {patternPracticeRequired} from './runic-refinement.mjs';
test('current native formulae and patterns require escalating mastery; historical law arithmetic remains isolated',()=>{
 const make=progressionDifficulty=>createStartingWorld({campaignId:'mastery-'+progressionDifficulty,playerName:'Mira',region:'asteria',creation:{origin:'commoner',discipline:'arcane'},progressionDifficulty});
 const high=make('high'),standard=heritageFoundation({progressionDifficulty:'standard'}),a=high.arcaneLaws['foundation-arcane'],r=high.runicLaws['foundation-runic'];
 assert.throws(()=>make('standard'),/legacy-native-law/);
 const basic=high.arcaneSpells['academy-flame-lance'],apex=high.arcaneSpells['academy-circuit-20'];
 assert.equal(spellPracticeRequired(a,basic),a.mastery);
 assert.ok(spellPracticeRequired(a,apex)>a.mastery*100);
 assert.equal(spellPracticeRequired(standard.arcaneLaws['foundation-arcane'],apex),standard.arcaneLaws['foundation-arcane'].mastery);
 const first=high.runicPatterns['continental-warm-pattern-1'],later=high.runicPatterns['continental-warm-pattern-5'];
 assert.equal(patternPracticeRequired(r,first),r.mastery);
 assert.ok(patternPracticeRequired(r,later)>r.mastery*4);
 assert.equal(patternPracticeRequired(standard.runicLaws['foundation-runic'],later),standard.runicLaws['foundation-runic'].mastery);
});
