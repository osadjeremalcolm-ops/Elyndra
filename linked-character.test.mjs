import test from 'node:test';
import assert from 'node:assert/strict';
import {prepareStartingWorld} from './starting-world.mjs';
import {validate,resolveCurrent as resolve,nativeProgressionOptions} from './engine.mjs';
import {personalManifestations} from './personal-manifestations.mjs';
import {resourceProfile} from './resource-mastery.mjs';
import {mcRealm} from './martial-mc01.mjs';
import {linkedCharacterBatch} from './linked-character.mjs';

const context=['fact-era-history-elyndra-world'],location='elaris-capital',id='thorn-warden';
const warden={id,location,context,name:'Arvek',gender:'man',race:'beastkin',age:53,
 story:'Arvek took to the canopy thirty-one years ago. He guards the last living bridge between two groves and refuses to fell a tree for a quicker crossing.',
 traits:{diligence:92,caution:75},combatTactics:true,
 history:[{key:'commission',age:25,text:'Silvergrove paid Arvek to patrol the eastern canopy.'}],
 careers:{'field-service':{event:'commission',skills:['patrol'],mastery:{patrol:80}}},
 memberships:{elaris:{event:'commission',role:'member',standing:20}},
 training:{discipline:'martial',years:31,talent:'A'}};
function act(s,requestId,fields,principal='gm'){
 const q={campaignId:s.campaignId,rulesVersion:s.rulesVersion,expectedRevision:s.revision,requestId,...fields};
 const out=resolve(s,q,principal);
 assert.equal(out.result.status,'committed',out.result.detail??out.result.reason);
 return out;
}
function register(s,requestId,lives){
 const inputs={};
 for(const life of lives)for(const [k,v] of Object.entries(linkedCharacterBatch(s,life))){
  if(k==='accounts')(inputs.accounts??=[]).push(...v);
  else Object.assign(inputs[k]??={},v);
 }
 return act(s,requestId,{intent:'gm-register',inputs}).state;
}

test('an untracked forest warden enters with his own past and can use a paid personal form',()=>{
 const {state:s}=prepareStartingWorld({campaignId:'canopy',seed:16540028,era:'cultivation'});
 const seed=s.rng,knowledge=[...s.actors.a.knowledge],b=linkedCharacterBatch(s,warden);
 assert.deepEqual(b,linkedCharacterBatch({...s,martial:{...s.martial,a:undefined}},warden));
 assert.equal(s.rng,seed);
 assert.equal(s.actors[id],undefined);
 assert.throws(()=>linkedCharacterBatch(s,{...warden,age:30}),/invalid historical discipline/);
 assert.throws(()=>linkedCharacterBatch(s,{...warden,training:{...warden.training,realm:22}}),/invalid historical discipline/);
 const early=linkedCharacterBatch(s,{...warden,training:{...warden.training,hours:10}});
 assert.ok(early.historicalAttainment[id].native.martial.realm<b.historicalAttainment[id].native.martial.realm);
 assert.throws(()=>linkedCharacterBatch(s,{...warden,training:{...warden.training,years:1,hours:481}}),/practice hours/);
 const hearsay={...s,world:{...s.world,facts:{...s.world.facts,report:{kind:'rumour',entityId:location}}}};
 assert.throws(()=>linkedCharacterBatch(hearsay,{...warden,context:['report']}),/invalid contextual household/);
 const n=register(s,'canopy-record',[warden]),a=n.actors[id],m=n.martial[id];
 assert.equal(n.time,s.time);
 assert.equal(a.living.race,'beastfolk');
 assert.equal(n.organisations.elaris.members[id].standing,20);
 assert.equal(a.career['field-service'].mastery.patrol,80);
 assert.deepEqual(n.actors.a.knowledge,knowledge);
 assert.deepEqual(a.agency.shareable,[]);
 assert.deepEqual(a.agency.relationships,{});
 assert.deepEqual(a.agency.consents,[]);
 assert.ok(a.knowledge.includes('fact-thorn-warden-history-commission'));
 assert.equal(n.targets['greet-'+id].social.npc,id);
 assert.throws(()=>linkedCharacterBatch(n,warden));
 assert.ok(mcRealm(m)>=13);
 const form=personalManifestations(n,id).find(x=>x.foundation.form==='body');
 assert.equal(n.martialTechniques[form.foundation.id].personalBlade,id);
 const use=nativeProgressionOptions(n,id,'gm').find(x=>x.kind==='raise-personal-blades'&&x.subject===form.foundation.id);
 const {state:d,result}=act(n,'test-canopy-guard',{actorId:id,targetId:use.targetId,intent:use.intent});
 assert.equal(result.cultivation.kind,use.kind);
 assert.equal(result.cultivation.subject,form.foundation.id);
 assert.equal(result.elapsed,use.seconds);
 assert.ok(d.martial[id].vital<m.vital);
 validate(d);

 // No scripted goal, teacher, instruction, opponent or promised success.
 // Let the world planner take the warden's due turns on a separate branch.
 let today=n,trained=false;
 assert.deepEqual(a.agency.goals,[]);
 for(let i=1;i<=3&&!trained;i++){
  const {state:due}=act(today,'wait-'+i,{actorId:'a',targetId:'wait-3600',intent:'wait'},'player');
  const turn=act(due,'choice-'+i,{actorId:id,targetId:id,intent:'npc-turn'},'world');
  today=turn.state;
  if(turn.result.npcAction.intent==='cultivate-martial'&&today.martial[id].vital<due.martial[id].vital)trained=true;
 }
 assert.ok(trained);
 validate(today);

 // Independent specialists in the same world. Keep each registration under
 // the ordinary size limit, including the spirit's own independent goals.
 const specialist=(discipline,location,extra={})=>({id:'prior-'+discipline,name:'Oro '+discipline,
  age:56,traits:{diligence:90},race:'human',context,location,
  story:'Oro spent thirty years studying '+discipline+' before taking up ferry work.',
  training:{discipline,years:30,talent:'A',...extra}});
 const guilds=['arcane','soul','runic','dimensional','transmutation'];
 const child={id:'reed-carver',name:'Anya',location,context,age:19,parents:[id],birthOrder:2,
  goals:[{id:'visit-father',targetId:'greet-'+id,intent:'interact',priority:70,motive:'social',repeat:false,done:false}],
  story:'Arvek’s younger daughter cuts reeds to fit the breathing pipes under the ferry.'};
 assert.throws(()=>linkedCharacterBatch(d,{...child,age:45}),/chronology/);
 const g=register(d,'new-ferrymen',[child,...guilds.map(key=>specialist(key,'asteria-capital'))]);
 assert.deepEqual(g.kinship[child.id].parents,[id]);
 assert.equal(g.kinship[child.id].birthOrder,2);
 assert.deepEqual(g.actors[child.id].agency.goals,child.goals);
 assert.equal(g.actors[child.id].living.race,'beastfolk');
 assert.equal(g.martial[child.id],undefined);
 const f=register(g,'new-keepers',[
  specialist('mysticism','lythria-capital',{site:'sacred-site-tides',consecration:6}),
  specialist('covenant',location,{grade:7,partner:{id:'silver-voice',name:'Silver Voice',age:72,
   story:'A river spirit who sings the names of trees washed downstream.',nature:'rootwater',axis:1,talent:'B',
   communion:'They learnt to distinguish the answering calls from the far bank.',
   pact:'Their exchange of resonance ended when the boats reached harbour.',
   refinement:'Both parties extended the agreement by two minutes for the final verse.',
   coordination:'They agreed to perform the last two calls as a duet.'}})
 ]);
 assert.equal(f.time,d.time);
 for(const key of [...guilds,'mysticism','covenant']){
  const id='prior-'+key,m=f[key==='soul'?'souls':key][id];
  assert.ok((m.circle??m.order??m.proofs.length)>=6,key);
  assert.ok(Object.values(resourceProfile(f,id,key).skills).some(x=>x.practice>0),key);
  assert.equal(f.actors.a.knowledge.includes('fact-'+id+'-biography'),false);
 }
 assert.equal(f.dimensional['prior-dimensional'].anchors.length,2);
 assert.equal(f.mysticism['prior-mysticism'].manifestation.remaining,0);
 assert.equal(f.mysticismRequests?.['prior-mysticism'],undefined);
 assert.equal(f.actors['silver-voice'].living.origin,'spirit');
 assert.equal(f.covenantPacts[f.covenant['prior-covenant'].binding].state.status,'closed');
 assert.equal(f.covenantPacts['prior-covenant-echo-pact'].state,undefined);
 assert.throws(()=>linkedCharacterBatch(f,{...specialist('covenant',location,{spirit:'silver-voice',grade:5}),id:'other-person'}),/shared evidence/);
 assert.throws(()=>linkedCharacterBatch(f,{...specialist('mysticism',location,{site:'sacred-site-tides',consecration:3}),id:'other-person'}),/local shrine/);
 validate(JSON.parse(JSON.stringify(f)));
});
