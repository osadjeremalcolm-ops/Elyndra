import test from 'node:test';
import assert from 'node:assert/strict';
import {recordPursuit,pursuitContext,pursuitBonus,validatePursuits} from './pursuit-learning.mjs';

function pupil(){
 return {embodiedAscension:true,actors:{a:{living:{health:{hp:100}}}},arcane:{a:{circle:-1}},history:{}};
}
function advance(s,profession){
 const requestId='study-'+Object.keys(s.history).length;
 const result={revision:Object.keys(s.history).length+1,elapsed:600,success:true,
  occupation:{profession,skillDegrees:{[profession==='scholarship'?'research':profession]:{before:'Beginner',after:'Apprentice'}}}};
 recordPursuit(s,{actorId:'a',intent:'work',requestId},{},result);
 s.history[requestId]={result};
 validatePursuits(s,Object.entries(s.history).filter(([,h])=>h.result.pursuit));
 return result;
}
test('a scholarship milestone before ignition cannot be claimed after ignition',()=>{
 const s=pupil(),earned=advance(s,'scholarship');
 assert.equal(earned.pursuit,undefined);
 assert.equal(s.actors.a.pursuitLearning,undefined);
 s.arcane.a.circle=0;
 assert.deepEqual(pursuitContext(s,'a',['arcane']),[]);
 assert.equal(pursuitBonus(s,'a','arcane',{arcane:{kind:'study-principle'}},10,100),0);
 const invalid={...earned,pursuit:{actorId:'a',source:'vocation',discipline:'arcane',stage:-1}};
 assert.throws(()=>validatePursuits(s,[['invalid',{result:invalid}]]),/invalid pursuit evidence/);
});
test('an unignited Arcane enrolment leaves a valid hybrid route available',()=>{
 const s=pupil();
 s.runic={a:{order:0}};
 const r=advance(s,'enchantment');
 assert.equal(r.pursuit.discipline,'runic');
 assert.equal(s.actors.a.pursuitLearning.arcane,undefined);
});
test('an eligible first stage in every personal path still supports relevant earned learning',()=>{
 for(const [path,profession] of [['martial','athletics'],['arcane','scholarship'],['soul','concentration'],
  ['runic','inscription'],['dimensional','navigation'],['transmutation','medicine'],['covenant','handling'],['mysticism','ritual']]){
  const s=pupil();
  s[path==='soul'?'souls':path]={a:path==='arcane'?{circle:0}:path==='runic'?{order:0}:{proofs:[]}};
  const result=advance(s,profession);
  assert.deepEqual(result.pursuit,{actorId:'a',discipline:path,stage:0,source:'vocation'});
  assert.deepEqual(pursuitContext(s,'a',[path]),[{discipline:path,source:'vocation',revision:1,profession}]);
 }
});
