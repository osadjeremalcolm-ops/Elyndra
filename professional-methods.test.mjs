import {test} from 'node:test';
import assert from 'node:assert/strict';
import {currentFixture,resolveCurrent as resolve,validate,view} from './engine.mjs';
import {ordinaryHuman} from './living-actor.mjs';
import {careerView,professionalTechniques} from './professions.mjs';
import {emptyWorld} from './world-registry.mjs';

const brief='fact-guild-notice',source='fact-wire-inlay';
const fact=(text,discovery)=>({entityId:'guild',kind:'fact',text,discovery,revision:0});
const record=(skill,value)=>({skills:[skill],mastery:{[skill]:value},qualifications:[],reputation:0});
const job=(kind,extra)=>({location:'yard',progress:0,profession:{kind,profession:'smithing',cost:1,seconds:60,dc:1,
 uses:4,requiresSkills:[],requiresQualifications:[],wage:0,fee:0,employer:'guild',reputation:0,...extra}});
const lesson=(profession,skill)=>job('apprentice',{profession,skill,development:{skills:[skill],challenge:50}});
const request=(s,intent,targetId)=>({requestId:'demo-'+s.revision,campaignId:s.campaignId,rulesVersion:s.rulesVersion,
 expectedRevision:s.revision,actorId:'a',intent,targetId});
const act=(s,intent,id)=>resolve(s,request(s,intent,id),'player');
function reject(s,intent,id,reason){
 const r=act(s,intent,id);
 assert.equal(r.result.reason,reason);assert.equal(r.state,s);
}
function trial(s,intent,id){
 const q=request(s,intent,id),r=resolve(s,q,'player');
 assert.equal(r.result.status,'committed',r.result.reason);
 assert.equal(r.state.revision,s.revision+1);
 validate(r.state);
 assert.deepEqual(resolve(r.state,q,'player'),r);
 return r;
}
function workshop(){
 const s=currentFixture('goldwire');
 const a=s.actors.a;
 a.living=ordinaryHuman('Trainee');a.attribute=50;a.mana=100;
 a.career={smithing:record('forging',19),jewellery:record('setting',25)};
 s.world=emptyWorld('gm');
 s.world.entities.guild={kind:'guild',name:'Guild',summary:'Guild workshop',links:[],revision:0};
 s.world.facts[brief]=fact('Compare samples at the guild bench.','narrative');
 s.world.facts[source]=fact('Undercut the groove before seating the fine wire.','resolved');
 a.knowledge.push(brief);
 s.economy={balances:{a:20,guild:50},professions:{
  smithing:{skills:['forging','inlay'],qualifications:[],techniques:{inlay:{name:'Wire inlay',source,foundations:{forging:'Apprentice'}}},
   specialisations:{wirework:{mastery:{forging:20},knowledge:[source],precision:1,workmanship:2}}},
  jewellery:{skills:['setting','filigree'],qualifications:[],techniques:{filigree:{name:'Gilt filigree',source,foundations:{setting:20},transfer:{profession:'smithing',skill:'inlay'}}}}
 }};
 s.goods={items:{wire:{name:'Fine wire',kind:'material'},punch:{name:'Punch',kind:'tool'}},stocks:{a:{wire:4,punch:1}},recipes:{}};
 s.targets.compare={location:'yard',progress:0,context:{description:'Compare two metal samples.',dc:12,cost:1,seconds:60,uses:1,
  requiresKnowledge:[brief],successFacts:[source],research:{samples:{wire:1},tools:{punch:1},
   practice:{profession:'smithing',skills:['forging'],challenge:40,minimumMastery:{forging:19}}}}};
 s.targets.bench=lesson('smithing','inlay');
 s.targets.jeweller=lesson('jewellery','filigree');
 s.targets.hilt=job('work',{requiresSkills:['inlay'],wage:5});
 validate(s);return s;
}
test('a single research attempt trains an existing skill and discloses a method for later demonstration',()=>{
 const s=workshop(),b=structuredClone(s);
 assert.deepEqual(professionalTechniques(s,'a','smithing'),[]);
 const preview=view(s,'a','player').researchOptions;
 assert.equal(preview[0].practiceReady,true);
 assert.doesNotMatch(JSON.stringify(preview),/wire-inlay|Undercut/);
 reject(s,'apprentice','bench','professional-capability');
 b.actors.a.career.smithing.mastery.forging=20;
 reject(b,'apprentice','bench','professional-knowledge');
 const {result:r,state:n}=trial(s,'attempt','compare');
 assert.equal(r.success,true);assert.equal(n.time,s.time+60);assert.equal(n.actors.a.mana,99);
 assert.deepEqual(n.goods.stocks.a,{wire:3,punch:1});assert.deepEqual(r.discovery.learned,[source]);
 assert.deepEqual(r.discovery.practice.newSpecialisations,['wirework']);
 assert.deepEqual(r.discovery.practice.skillDegrees.forging,{before:'Beginner',after:'Apprentice'});
 assert.deepEqual(n.actors.a.career.smithing.skills,['forging']);
 assert.equal(careerView(n,'a').career[0].techniques[0].stage,'Studied');
 reject(n,'attempt','compare','already-researched');reject(n,'work','hilt','professional-capability');
 const trained=trial(n,'apprentice','bench');
 assert.deepEqual(trained.result.occupation.technique,{skill:'inlay',name:'Wire inlay',learned:true});
 assert.equal(professionalTechniques(trained.state,'a','smithing')[0].stage,'Practised');
 assert.equal(trial(trained.state,'work','hilt').state.economy.balances.a,25);
});
test('research checks existing practical ability, avoids undisclosed names, and cannot grant them as exercise',()=>{
 const s=workshop(),p=s.targets.compare.context.research.practice;
 s.actors.a.career.smithing.mastery.forging=18;
 assert.equal(view(s,'a','player').researchOptions[0].practiceReady,false);
 reject(s,'attempt','compare','professional-capability');
 p.skills=['inlay'];delete p.minimumMastery;
 assert.deepEqual(view(s,'a','player').researchOptions[0].practice.skills,[]);
 reject(s,'attempt','compare','professional-capability');
});
test('failed experiments consume samples once, with only a near miss teaching, then permit a real retry',()=>{
 const s=workshop();s.actors.a.attribute=10;s.actors.a.proficiency=0;
 const probe=act(s,'attempt','compare');
 s.targets.compare.context.dc=probe.result.total+1;
 const {result:r,state:n}=trial(s,'attempt','compare');
 assert.equal(r.success,false);assert.equal(r.discovery.practice.learningFromFailure,true);
 assert.equal(n.actors.a.career.smithing.mastery.forging,19);
 assert.equal(n.actors.a.knowledge.includes(source),false);assert.equal(n.goods.stocks.a.wire,3);
 n.actors.a.attribute=50;
 const success=trial(n,'attempt','compare');
 assert.equal(success.state.goods.stocks.a.wire,2);assert.deepEqual(success.result.discovery.learned,[source]);
 s.targets.compare.context.dc=probe.result.total+6;
 assert.deepEqual(trial(s,'attempt','compare').result.discovery.practice.mastery,{});
});
test('only stronger demonstrated expertise in an explicitly related field improves earned learning',()=>{
 const n=trial(workshop(),'attempt','compare').state;
 const baseline=trial(n,'apprentice','jeweller').result.occupation.mastery.filigree;
 assert.equal(baseline.transfer,undefined);
 const s=trial(n,'apprentice','bench').state;
 const before=structuredClone(s.actors.a.career.smithing);
 const unlinked=structuredClone(s);delete unlinked.economy.professions.jewellery.techniques.filigree.transfer;
 assert.deepEqual(trial(unlinked,'apprentice','jeweller').result.occupation.mastery.filigree,baseline);
 assert.deepEqual(s.actors.a.career.jewellery.skills,['setting']);
 const {result:r,state:m}=trial(s,'apprentice','jeweller'),growth=r.occupation.mastery.filigree;
 assert.deepEqual(growth.transfer,{profession:'smithing',skill:'inlay'});
 assert.equal(growth.experience.earned,baseline.experience.earned+Math.floor(baseline.experience.earned/4));
 assert.deepEqual(m.actors.a.career.smithing,before);assert.deepEqual(m.actors.a.career.jewellery.qualifications,[]);
 assert.equal(trial(m,'apprentice','jeweller').result.occupation.mastery.filigree.transfer,undefined);
});
function teacher(){
 const s=workshop();s.actors.a.career.smithing.mastery.forging=20;
 const craft=record('forging',70);craft.skills.push('inlay');craft.mastery.inlay=50;
 s.actors.master={controller:'world',location:'yard',mana:50,attribute:40,proficiency:2,knowledge:[brief,source],
  living:ordinaryHuman('Master'),career:{smithing:craft},agency:{personality:{ambition:30,diligence:80,caution:20,compassion:70,sociability:60},
  relationships:{a:{trust:60,respect:20,affection:0,fear:0,resentment:0,loyalty:0,dependence:0,compatibility:0}},
  goals:[],memory:[],consents:[],shareable:[],carePolicy:'open'}};
 s.economy.balances.master=0;s.targets.greet={location:'yard',progress:0,social:{npc:'master',kind:'greet',seconds:2}};
 Object.assign(s.targets.bench.profession,{fee:3,mentor:{actor:'master',fact:brief,mastery:{inlay:40}}});
 validate(s);return s;
}
const talk=(s,agreement)=>resolve(s,{...request(s,'interact','greet'),inputs:{utterance:'About my lesson.',
 ...(agreement?{purpose:'withdraw-mentorship',agreement}:{purpose:'request-mentorship',target:'bench'})}},'player');
test('private instruction requires a competent teacher and live consent, and only success transmits the method',()=>{
 const s=teacher(),poor=structuredClone(s);poor.actors.master.career.smithing.mastery.inlay=39;
 assert.equal(talk(poor).result.reason,'mentorship-capability');
 reject(s,'apprentice','bench','mentorship-consent');
 const consent=talk(s),n=consent.state;
 assert.equal(n.actors.a.knowledge.includes(source),false);
 reject(talk(n,consent.result.social.mentorship.id).state,'apprentice','bench','mentorship-consent');
 const failed=structuredClone(n);failed.actors.a.attribute=10;failed.actors.a.proficiency=0;failed.targets.bench.profession.dc=20;
 const miss=trial(failed,'apprentice','bench');
 assert.equal(miss.result.success,false);assert.equal(miss.result.occupation.technique,undefined);
 assert.equal(miss.state.actors.a.knowledge.includes(source),false);assert.deepEqual(miss.state.actors.a.career.smithing.skills,['forging']);
 assert.equal(miss.state.economy.balances.a,17);
 const learned=trial(n,'apprentice','bench');
 assert.deepEqual(learned.result.occupation.newSpecialisations,['wirework']);
 assert.equal(learned.state.actors.a.knowledge.filter(k=>k===source).length,1);
 assert.equal(learned.result.occupation.technique.learned,true);
 reject(learned.state,'apprentice','bench','mentorship-consent');
});
test('invalid sources, cyclic foundations, relabelled skills and unearned capabilities are rejected',()=>{
 for(const edit of [
  (s,d)=>s.world.facts[source].discovery='narrative',
  (s,d)=>d.techniques.inlay.foundations={inlay:20},
  (s,d)=>d.techniques.inlay.transfer={profession:'smithing',skill:'inlay'},
  (s,d)=>s.actors.a.career.smithing.skills.push('inlay'),
  s=>delete s.targets.bench.profession.development,
  s=>s.targets.compare.context.dc=0,
  s=>s.targets.compare.context.research.practice.minimumMastery={inlay:30},
  s=>s.targets.compare.context.research.practice.skills=['forging','forging'],
  s=>s.targets.compare.context.research.practice.challenge=101,
  s=>s.targets.compare.context.research.practice.skill='inlay'
 ]){
  const s=workshop();edit(s,s.economy.professions.smithing);assert.throws(()=>validate(s));
 }
 const s=workshop();
 const extend=ext=>resolve(s,{intent:'gm-register',requestId:'add-method',rulesVersion:s.rulesVersion,
  expectedRevision:s.revision,campaignId:s.campaignId,inputs:{professionExtensions:{smithing:ext}}},'gm');
 const method={name:'Gold leaf',source,foundations:{forging:20}};
 assert.equal(extend({techniques:{forging:method}}).state,s);
 const added=extend({skills:['gilding'],techniques:{gilding:method}});
 assert.equal(added.result.status,'committed',added.result.reason);
 assert.deepEqual(added.state.actors.a.career,s.actors.a.career);
});

test('recognition can require actual fieldwork by this practitioner without a product or another tally',()=>{
 const s=teacher();
 const d=s.economy.professions.smithing;
 d.recognitions={reader:{title:'Assayer',recognition:{demonstrations:['compare']}},
  examiner:{title:'Guild examiner',recognition:{demonstrations:['compare','hilt'],mastery:{inlay:10}}}};
 s.targets.audit=job('work',{recognition:{demonstrations:['compare','hilt']},wage:10});
 s.targets.compare.context.dc=12;
 validate(s);
 reject(s,'work','audit','professional-recognition');
 const found=trial(s,'attempt','compare');
 assert.deepEqual(found.result.discovery.practice.newRecognitions,['Assayer']);
 assert.deepEqual(careerView(found.state,'a').career[0].recognitions,['Assayer']);
 const trained=trial(talk(found.state).state,'apprentice','bench').state;
 reject(trained,'work','audit','professional-recognition');
 const failed=structuredClone(trained);failed.actors.a.attribute=10;failed.actors.a.proficiency=0;failed.targets.hilt.profession.dc=20;
 const miss=trial(failed,'work','hilt');
 assert.equal(miss.result.success,false);reject(miss.state,'work','audit','professional-recognition');
 const good=trial(trained,'work','hilt');
 assert.deepEqual(good.result.occupation.newRecognitions,['Guild examiner']);
 assert.deepEqual(careerView(good.state,'a').career[0].recognitions,['Assayer','Guild examiner']);
 assert.equal(careerView(good.state,'master').career[0].recognitions,undefined);
 assert.equal(trial(good.state,'work','audit').result.occupation.coinDelta,10);
 for(const target of ['jeweller','missing','audit']){
  const bad=structuredClone(s);bad.targets.audit.profession.recognition.demonstrations=[target];assert.throws(()=>validate(bad));
 }
});

test('a spent research tool prevents retries, including after a failure, without double consumption',()=>{
 const s=workshop();
 s.goods.items.punch.functionalProperties={'durability-max':2,'durability-wear':2};
 s.actors.a.attribute=10;s.actors.a.proficiency=0;s.targets.compare.context.dc=20;
 const miss=trial(s,'attempt','compare');
 assert.equal(miss.result.success,false);
 assert.equal(miss.state.goods.stocks.a.wire,3);
 assert.deepEqual(miss.result.discovery.toolWear,[{item:'punch',wear:2,remaining:0,maximum:2,broken:true}]);
 reject(miss.state,'attempt','compare','research-materials');
});

test('a public offer identifies the teacher without disclosing their private method',()=>{
 const s=teacher(),v=view(s,'a','player');
 assert.equal(v.mentorshipOptions[0].mentor,'master');
 assert.equal(v.mentorshipOptions[0].skill,undefined);
 assert.doesNotMatch(JSON.stringify(v.mentorshipOptions),/inlay|Wire inlay/);
 const n=trial(s,'attempt','compare').state;
 assert.equal(view(n,'a','player').mentorshipOptions[0].skill,'inlay');
});
