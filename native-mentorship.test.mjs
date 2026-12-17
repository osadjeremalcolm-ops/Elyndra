import {nativePreparationSeconds} from './native-development.mjs';
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createStartingWorld} from './starting-world.mjs';
import {resolve,validate,view,nativeProgressionOptions} from './engine.mjs';
import {prepareArcane,applyArcane} from './arcane.mjs';
import {nativeLesson,prepareNativeMentorship,mentorships,nativeTeachingQuality,nativeTransmissionPriority,mentorshipGoals} from './professions.mjs';
test('native mentorship consumes one accepted lesson and multiplies actual paid comprehension, not proof',()=>{
 let s=createStartingWorld({campaignId:'native-mentorship',playerName:'Mira',region:'asteria',creation:{origin:'commoner',discipline:'arcane'},progressionDifficulty:'high'});
 const a='a',source=s.targets['asteria-arcane-essence'],b=Object.keys(s.arcane).find(id=>id!==a&&s.actors[id].agency&&s.actors[id].location===source.location);
 assert.ok(b);const l=s.arcaneLaws[source.arcane.law],subject=source.arcane.subject;
 // Isolate teacher's completed comprehension, not a fabricated player result.
 s.actors[a].location=source.location;s.actors[a].attribute=100;
 for(const id of [a,b]){const m=s.arcane[id];if(m.circle<0){const p=prepareArcane(s,{actorId:id},s.targets['asteria-arcane-ignite']);assert.equal(p.reason,undefined);applyArcane(s,{actorId:id},p,true);}}
 const target='native-lesson-test',t=s.targets[target]={location:source.location,progress:0,arcane:{...source.arcane}};
 assert.equal(nativeLesson(s,a,b,t),null);
 s.arcane[b].study[subject]=l.principles[subject].study;
 const fact=Object.keys(s.world.facts).find(k=>s.world.facts[k].kind==='fact'&&s.world.entities[s.world.facts[k].entityId]?.kind==='person'&&s.world.entities[s.world.facts[k].entityId].links.some(x=>x.kind==='actor'&&x.id===b));
 assert.ok(fact);if(!s.actors[a].knowledge.includes(fact))s.actors[a].knowledge.push(fact);
 const known=view(s,a,'player'),option=known.mentorshipOptions?.find(x=>x.targetId===target&&x.mentor===b);
 assert.ok(option);assert.equal(option.factor,3);validate(s);
 const req=(intent,targetId,inputs)=>({requestId:'native-lesson-'+s.revision+'-'+targetId,campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,actorId:a,intent,targetId,...(inputs?{inputs}:{})});
 const declined=resolve(s,req('interact',option.conversationTarget,{purpose:'request-mentorship',utterance:'Will you teach this principle?',target,npcDecision:false}),'gm');
 assert.equal(declined.result.social?.outcome,'declined');assert.equal(mentorships(declined.state,a).length,0);
 const accepted=resolve(s,req('interact',option.conversationTarget,{purpose:'request-mentorship',utterance:'Will you teach this principle?',target,npcDecision:true}),'gm');
 assert.equal(accepted.result.status,'committed',JSON.stringify(accepted.result));assert.equal(accepted.result.social?.mentorship?.native,true);s=accepted.state;
 const plain=prepareArcane(s,{actorId:a},t),away=structuredClone(s);away.actors[b].location='away';assert.equal(prepareNativeMentorship(away,{actorId:a,targetId:target},t,{arcane:plain}).reason,'mentorship-unavailable');
 // A student can bring an actual owned ordinary material to the agreed
 // lesson, or study alone. Neither consumes the same agreement twice.
 s.goods.stocks[a]['lucent-quartz']=1;
 const material='lucent-quartz',lessonId=accepted.result.social.mentorship.id;
 const options=nativeProgressionOptions(s,a,'player'),combined=options.find(x=>x.trainingMentorship?.id===lessonId&&x.cultivationAid?.item===material);
 assert.ok(combined);assert.ok(options.some(x=>x.cultivationAid?.item===material&&!x.trainingMentorship));
 const combinedReq=req('cultivate-arcane',combined.targetId),taught=resolve(s,combinedReq,'player');
 assert.equal(taught.result.status,'committed',JSON.stringify(taught.result));assert.equal(taught.result.success,true);
 assert.equal(taught.result.trainingMentorship.id,lessonId);assert.equal(taught.result.cultivationAid.item,material);
 assert.equal(taught.state.arcane[a].study[subject],Math.min(l.principles[subject].study,plain.gain*3*taught.result.cultivationAid.factor));
 assert.equal(taught.state.actors[a].mana,s.actors[a].mana-plain.action.cost);
 assert.equal(taught.state.goods.stocks[a][material],undefined);assert.equal(mentorships(taught.state,a)[0].status,'completed');
 assert.deepEqual(resolve(taught.state,combinedReq,'player'),taught);validate(taught.state);
 const changed={...t,arcane:{...t.arcane,seconds:t.arcane.seconds+1},cultivationAid:{kind:'material',item:material,lesson:lessonId}};
 assert.equal(prepareNativeMentorship(s,{actorId:a,targetId:'changed'},changed,{arcane:prepareArcane(s,{actorId:a},changed)}).reason,'mentorship-capability');
 assert.equal(prepareNativeMentorship(taught.state,{actorId:a,targetId:target},{...t,cultivationAid:{kind:'material',item:material,lesson:lessonId}},{arcane:plain}).reason,'mentorship-unavailable');
 const mana=s.actors[a].mana,teacherStudy=s.arcane[b].study[subject],request=req('cultivate-arcane',target),out=resolve(s,request,'player');assert.equal(out.result.status,'committed',JSON.stringify(out.result));assert.equal(out.result.success,true);assert.equal(out.result.trainingMentorship.id,accepted.result.social.mentorship.id);assert.equal(out.result.trainingEnvironment.factor,3);
 assert.equal(out.state.arcane[a].study[subject],Math.min(l.principles[subject].study,plain.gain*3));assert.equal(out.state.actors[a].mana,mana-plain.action.cost);assert.equal(out.state.arcane[b].study[subject],teacherStudy);assert.equal(out.state.arcane[a].circle,0);assert.equal(mentorships(out.state,a)[0].status,'completed');assert.deepEqual(resolve(out.state,request,'player'),out);validate(out.state);
});

test('known senior household and institutional membership affects method-offer willingness without creating a transfer',()=>{
 // A narrow policy fixture: no manufactured offer, native evidence or
 // state changes. The existing formula-share planner still owns proofs,
 // exact manual knowledge, locality, disclosure and recipient reading.
 const teacher={location:'hall',living:{health:{hp:10}},knowledge:['fact-hall'],agency:{personality:{compassion:55,diligence:60},relationships:{student:{trust:25,resentment:0,fear:0}}}};
 const student={location:'hall',living:{health:{hp:10}},knowledge:['fact-hall']};
 const s={actors:{teacher,student},arcane:{teacher:{law:'law'},student:{law:'law'}},arcaneLaws:{law:{groupedAptitude:true}},organisations:{hall:{entryFact:'fact-hall',roles:{master:{rank:3},member:{rank:1}},members:{teacher:{role:'master'},student:{role:'member'}},academy:{}}},world:{entities:{hall:{kind:'academy'}}}};
 const before=structuredClone(s);
 assert.equal(nativeTeachingQuality(s,'student','teacher').factor,4);assert.equal(nativeTransmissionPriority(s,'teacher','student','arcane'),74);assert.deepEqual(s,before);
 delete s.organisations.hall.academy;s.world.entities.hall.kind='noble-house';teacher.agency.relationships.student.trust=10;
 assert.equal(nativeTeachingQuality(s,'student','teacher').factor,5);assert.equal(nativeTransmissionPriority(s,'teacher','student','arcane'),78);
 student.knowledge=[];assert.equal(nativeTransmissionPriority(s,'teacher','student','arcane'),0);student.knowledge=['fact-hall'];
 teacher.agency.relationships.student.resentment=21;assert.equal(nativeTransmissionPriority(s,'teacher','student','arcane'),0);teacher.agency.relationships.student.resentment=0;
 delete s.arcaneLaws.law.groupedAptitude;assert.equal(nativeTransmissionPriority(s,'teacher','student','arcane'),0);
 teacher.agency.personality.compassion=65;teacher.agency.relationships.student.trust=40;assert.equal(nativeTransmissionPriority(s,'teacher','student','arcane'),70);
 student.location='elsewhere';assert.equal(nativeTransmissionPriority(s,'teacher','student','arcane'),0);
});

test('all nine native curricula reward proven advanced instruction without transferring gifts, proofs or resources',ctx=>{
 const actor={location:'hall',living:{health:{hp:100}},knowledge:['shrine-fact']};
 const tissues=['flesh','tendon','bone','marrow','organ'];
 const martial=(rank)=>({law:'law',proofs:tissues.slice(0,rank),awake:rank>=6,mc01:{network:0},depth:{refined:{}}});
 const simple=(rank,extra={})=>({law:'law',proofs:Array(rank).fill('attained'),...extra});
 const defs=[
 ['martial','martial','martialLaws',{mc01:{refinementDepthPercent:[100]},benchmarks:{flesh:28800}}, {kind:'condition',subject:'flesh'},martial,0,'gain'],
 ['arcane','arcane','arcaneLaws',{masteryGrowth:1.75,principles:{essence:{study:720}}},{kind:'study-principle',subject:'essence'},(rank)=>({law:'law',circle:rank,study:{essence:720}}),0,'gain'],
 ['runic','runic','runicLaws',{masteryGrowth:1.82,glyphs:{glyph:{study:960}}},{kind:'study-glyph',subject:'glyph'},(rank)=>({law:'law',order:rank,study:{glyph:960}}),0,'gain'],
 ['soul','souls','soulLaws',{perception:7200,refinementRequirements:[230400]},{kind:'study-perception'},rank=>simple(rank,{perception:7200}),1,'gain'],
 ['dimensional','dimensional','dimensionalLaws',{studyRequirements:{orientation:43200}},{kind:'study',subject:'orientation'},rank=>simple(rank,{study:{orientation:43200}}),1,'gain'],
 ['transmutation','transmutation','transmutationLaws',{studyRequirements:{vital:57600}},{kind:'study',subject:'vital'},rank=>simple(rank,{study:{vital:57600}}),1,'studyGain'],
 ['covenant','covenant','covenantLaws',{studyRequirements:{communication:28800}},{kind:'study',subject:'communication'},rank=>simple(rank,{study:{communication:28800}}),1,'studyGain'],
 ['mysticism','mysticism','mysticismLaws',{liturgyRequirements:[3600,6660]},{kind:'study-liturgy',site:'shrine'},rank=>simple(rank,{liturgy:[3600,6660]}),1,'gain'],
 ['godhood','divineFirmaments','divineFirmamentLaws',{alignmentRequirements:[4800,9360]},{kind:'refine-firmament'},rank=>simple(rank,{alignment:[4800,9360]}),1,'gain']
 ];
 for(const [key,owner,registry,law,practice,attain,start,field] of defs){
  const t={location:'hall',progress:0,[key]:{law:'law',seconds:120,...practice}};
  const s={time:0,actors:{a:structuredClone(actor),b:{...structuredClone(actor),agency:{}}},[registry]:{law:{groupedAptitude:true,...law}},[owner]:{a:attain(start),b:attain(start+1)},mysticismSites:{shrine:{fact:'shrine-fact'}},history:{consent:{result:{success:true,social:{mentorship:{id:'lesson',student:'a',mentor:'b',target:'training',kind:'accepted',native:true,until:300}}}}}};
  // The student has unfinished current practice, unlike the qualified tutor.
  const student=s[owner].a;
  if(key==='mysticism')student.liturgy=student.liturgy.slice(0,start);
  else if(key==='godhood')student.alignment=student.alignment.slice(0,start);
  else if(student.study)student.study={};
  else if(key==='soul')student.perception=0;
  const gains=[];
  for(const gap of [1,3,6]){
   s[owner].b=attain(start+gap);
   const before=structuredClone(s),lesson=nativeLesson(s,'a','b',t);
   assert.equal(lesson?.key,key,JSON.stringify({key,gap,lesson}));
   const brief={...t,[key]:{...t[key],seconds:1,effort:6,amount:4}};
   const briefLesson=nativeLesson(s,'a','b',brief);
   assert.equal(briefLesson?.seconds,key==='martial'?60:key==='arcane'||key==='mysticism'||key==='godhood'?120:180,key);
   const expires=structuredClone(s);expires.history.consent.result.social.mentorship.until=100;
   const briefPlan={[field]:20,sustainedRemaining:1000,action:{cost:4,seconds:briefLesson.seconds,dc:1}};
   const limited=prepareNativeMentorship(expires,{actorId:'a',targetId:'training'},brief,{[key]:briefPlan});
   if(key!=='martial')assert.equal(limited.reason,'mentorship-unavailable',key);
   else assert.equal(limited.factor,briefLesson.factor,key);
   assert.equal(lesson.factor,3+Math.floor(gap/3));
   const plan={[field]:20,sustainedRemaining:1000,action:{cost:4,seconds:120,dc:1}},nativeCost={...plan.action};
   const prepared=prepareNativeMentorship(s,{actorId:'a',targetId:'training'},t,{[key]:plan});
   assert.equal(prepared?.factor,lesson.factor);
   assert.equal(plan[field],20*lesson.factor);assert.deepEqual(plan.action,nativeCost);
   assert.equal(plan.sustainedRemaining,undefined);
   assert.deepEqual(s,before);gains.push(plan[field]);
  }
  // NPCs in each discipline may seek the same legitimate lesson rather
  // than receiving an automatic mentor. A disclosed relation and an
  // explicit goal are required; absent consent, the action is dialogue.
  const npc=structuredClone(s);npc.history={};npc.targets={training:t,greeting:{location:'hall',progress:0,social:{kind:'greet',npc:'b',seconds:10}}};
  npc.actors.a.agency={personality:{diligence:80},relationships:{b:{}},goals:[{id:'study',targetId:'training',intent:'cultivate-'+key,motive:'growth',priority:80,done:false}]};
  const goal=mentorshipGoals(npc,'a')[0];assert.equal(goal?.intent,'interact');assert.equal(goal.inputs.target,'training');assert.equal(goal.targetId,'greeting');
  const developing=structuredClone(npc),growth={...developing.actors.a.agency.goals[0],source:'native-development',priority:40};
  developing.actors.a.agency.goals=[];const beforeDevelopment=structuredClone(developing);
  assert.deepEqual(mentorshipGoals(developing,'a'),[]);
  const offered=mentorshipGoals(developing,'a',[growth]);assert.equal(offered.length,1,key);assert.equal(offered[0].intent,'interact');assert.equal(offered[0].inputs.target,'training');assert.equal(offered[0].priority,50);
  assert.deepEqual(developing,beforeDevelopment);
  assert.deepEqual(mentorshipGoals(developing,'a',[{...growth,targetId:'unregistered'}]),[]);
  const contextualId='native-training-example',contextual={...growth,targetId:contextualId};
  const proposed=mentorshipGoals(developing,'a',[contextual],{[contextualId]:t});
  assert.equal(proposed.length,1,key);assert.equal(proposed[0].inputs.target,contextualId);
  assert.equal(developing.targets[contextualId],undefined);assert.deepEqual(developing,beforeDevelopment);
  assert.deepEqual(mentorshipGoals(developing,'a',[contextual],{[contextualId]:{...t,secret:true}}),[]);
  developing.actors.a.agency.goals=[npc.actors.a.agency.goals[0]];assert.equal(mentorshipGoals(developing,'a',[growth]).length,1);
  const unknown=structuredClone(npc);unknown.actors.a.agency.relationships={};assert.deepEqual(mentorshipGoals(unknown,'a'),[]);
  const refused=structuredClone(npc);refused.history={declined:{result:{success:true,social:{dialogue:{speaker:'a',npc:'b',purpose:'request-mentorship',lessonTarget:'training'}}}}};assert.deepEqual(mentorshipGoals(refused,'a'),[]);
  // A completed paid lesson authorizes no more study. An unfinished
  // student may request a fresh session, not reuse the prior agreement.
  const continuing=structuredClone(npc);
  continuing.history={accepted:{result:{revision:1,success:true,social:{dialogue:{speaker:'a',npc:'b',purpose:'request-mentorship',lessonTarget:'training'},mentorship:{id:'lesson',student:'a',mentor:'b',target:'training',kind:'accepted',native:true,system:key,until:300}}}},learned:{result:{revision:2,success:true,trainingMentorship:{id:'lesson'}}}};
  assert.equal(mentorships(continuing,'a')[0].status,'completed');
  const next=mentorshipGoals(continuing,'a');assert.equal(next.length,1,key);assert.equal(next[0].intent,'interact');assert.equal(next[0].inputs.target,'training');
  const withdrawn=structuredClone(continuing);delete withdrawn.history.learned;withdrawn.history.closed={result:{revision:2,success:true,social:{mentorship:{id:'lesson',kind:'withdrawn'}}}};assert.deepEqual(mentorshipGoals(withdrawn,'a'),[]);
  const laterRefusal=structuredClone(continuing);laterRefusal.history.refused={result:{revision:3,success:true,social:{dialogue:{speaker:'a',npc:'b',purpose:'request-mentorship',lessonTarget:'training'}}}};assert.deepEqual(mentorshipGoals(laterRefusal,'a'),[]);
  const active=structuredClone(continuing);delete active.history.learned;assert.equal(mentorshipGoals(active,'a')[0].intent,'cultivate-'+key);
  const absent=structuredClone(npc);absent.actors.b.location='away';assert.deepEqual(mentorshipGoals(absent,'a'),[]);
  const finished=structuredClone(npc),current=finished[owner].a;
  if(key==='martial')current.training={flesh:28800};
  else if(key==='soul')current.perception=7200;
  else if(key==='mysticism')current.liturgy=[3600,6660];
  else if(key==='godhood')current.alignment=[4800,9360];
  else current.study=structuredClone(finished[owner].b.study);
  assert.deepEqual(mentorshipGoals(finished,'a'),[]);
  finished.history=structuredClone(continuing.history);assert.deepEqual(mentorshipGoals(finished,'a'),[]);
  // The lesson still requires the actual completed subject, not just the
  // teacher's attainment. Strip that evidence and check the same planner.
  const teacher=s[owner].b;
  if(key==='martial')teacher.proofs=[];
  else if(key==='soul')teacher.perception=0;
  else if(key==='mysticism')teacher.liturgy=[];
  else if(key==='godhood')teacher.alignment=[];
  else teacher.study={};
  assert.equal(nativeLesson(s,'a','b',t),null);
  ctx.diagnostic(JSON.stringify({discipline:key,paidLessonGain:gains,scope:'native preparation modifier only'}));
 }
});

test('all nine native lesson durations use actual effort cadence and retain older laws',()=>{
 const cases=[
  ['martial',{mc01:{refinementDepthPercent:[100]}},{kind:'refine-pathway',effort:12},120],
  ['soul',{perception:7200,refinementRequirements:[1]},{kind:'study-refinement',effort:4},120],
  ['arcane',{masteryGrowth:1.75},{kind:'study-principle',effort:6},120],
  ['runic',{masteryGrowth:1.82},{kind:'practice-pattern',effort:4},120],
  ['dimensional',{studyRequirements:{orientation:43200}},{kind:'study',effort:4},120],
  ['transmutation',{studyRequirements:{vital:57600}},{kind:'study',effort:4},120],
  ['covenant',{studyRequirements:{communication:28800}},{kind:'study',effort:4},120],
  ['mysticism',{liturgyRequirements:[3600]},{kind:'study-liturgy',amount:4},120],
  ['godhood',{alignmentRequirements:[4800]},{kind:'refine-firmament',amount:4},120]
 ];
 for(const [key,law,p,seconds] of cases){
  assert.equal(nativePreparationSeconds(key,law,{...p,seconds:1}),seconds,key);
  assert.equal(nativePreparationSeconds(key,law,{...p,seconds:200}),200,key);
  assert.equal(nativePreparationSeconds(key,{}, {...p,seconds:1}),1,key);
  assert.equal(nativePreparationSeconds(key,law,{kind:'assess',seconds:1}),1,key);
 }
 assert.equal(nativePreparationSeconds('runic',{masteryGrowth:1.82},{kind:'study-glyph',seconds:1}),30);
});
