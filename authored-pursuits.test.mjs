import {test} from 'node:test';
import assert from 'node:assert/strict';
import {currentFixture,resolveCurrent,validate} from './engine.mjs';
import {gmContext,emptyWorld} from './world-registry.mjs';
import {ordinaryHuman} from './living-actor.mjs';
import {martialProductionFoundation} from './world-martial-law.mjs';
import {specialistStudy} from './historical-eras.mjs';
import {personalManifestations,manifestationForms,groupManifestations,deriveManifestation} from './personal-manifestations.mjs';

const request=(s,inputs)=>({campaignId:s.campaignId,rulesVersion:s.rulesVersion,requestId:'private-'+s.revision,
 expectedRevision:s.revision,intent:'gm-register',inputs});
const write=(s,plans)=>resolveCurrent(s,request(s,{personalPursuits:plans}),'gm');
const idea={entityId:'person-potter',text:'The potter wants a silent kiln. Her teeth ache when glaze sings.',
 action:'Test the cracked mould for a second note.',finding:'The second note comes from the handle.',
 motive:'growth',skill:'observation',seconds:240,priority:71,dc:14};

function setup(power=false){
 const s=currentFixture('pursuits');
 s.world=emptyWorld('gm');s.actors.a.living=ordinaryHuman('Visitor');
 const b={actors:{},entities:{},facts:{},lifecycles:{}};
 for(const id of ['potter','weaver']){
  b.actors[id]={controller:'world',location:'yard',mana:100,attribute:14,proficiency:2,living:ordinaryHuman(id),
   knowledge:['fact-'+id],agency:{personality:{ambition:72,diligence:65,caution:47,sociability:36,compassion:51},
   relationships:{},consents:[],shareable:[],memory:[],carePolicy:'trusted',goals:[],routine:{interval:3600,nextAt:0}}};
  b.entities['person-'+id]={kind:'person',name:id,summary:'A local maker.',links:[{kind:'actor',id}]};
  b.facts['fact-'+id]={kind:'fact',discovery:'narrative',entityId:'person-'+id,text:'The old kiln trained her to meet a blow from any angle.'};
  b.lifecycles[id]={ageSeconds:80*31536000};
 }
 if(power){
  Object.assign(b,martialProductionFoundation({progressionDifficulty:'high'}));
  const focus='physical-architecture',profile='SS',law='foundation-martial';
  const study=specialistStudy(b,'martial',profile,84000,focus,true);
  b.martialEnroll={potter:{law,focus,talent:{group:'martial',disciplines:['martial'],profile}}};
  b.historicalAttainment={potter:{fact:'fact-potter',native:{martial:{...study.native,vital:100}},
   personalArts:[{discipline:'martial',maturity:'developing',mastered:['rim'],design:{
    name:'A Singing Kiln',principle:'Turn a blow across the rim.',appearance:'Clay plates turn round the wrist.',
    responses:[{id:'rim',name:'Catch the Edge',composition:{martialCounter:{technique:'mc-external',against:'kinetic',investment:1}}}]}}]}};
  if(power==='unrecorded')delete b.historicalAttainment.potter.personalArts;
 }
 const out=resolveCurrent(s,request(s,b),'gm');assert.equal(out.result.status,'committed',out.result.detail);
 return out.state;
}
test('private aim becomes a selectable, costed attempt with an uncertain, owner-only finding',()=>{
 for(const dc of [1,21]){
  const s=setup(),before=structuredClone(s),plans={potter:{...idea,dc}};
  const {state:n,result:r}=write(s,plans);
  assert.equal(r.status,'committed',r.detail);assert.deepEqual(before,s);
  assert.deepEqual(n.actors.a,s.actors.a);assert.equal(n.time,s.time);assert.equal(n.rng,s.rng);
  assert.deepEqual(resolveCurrent(n,request(s,{personalPursuits:plans}),'gm').result,r);
  assert.equal(write(n,plans).result.status,'rejected');
  const read=v=>gmContext(v,'gm','a',{actorIds:['potter']}).people.find(p=>p.id==='potter').direction;
  const [m]=read(n).moves;assert.equal(m.skill,idea.skill);assert.equal(m.outcome,'pending');
  const q={...request(n,{}),intent:'npc-turn',actorId:'potter',targetId:'potter'};
  delete q.inputs;
  const {state:v,result:t}=resolveCurrent(n,q,'world');
  assert.equal(t.status,'committed',JSON.stringify(t).slice(0,196));assert.equal(t.npcAction.targetId,m.targetId);
  assert.equal(t.elapsed,idea.seconds);assert.equal(t.success,dc===1);
  assert.equal(v.targets[m.targetId].context.uses,0);assert.equal(read(v).moves[0].outcome,t.success?'discovered':'missed');
  for(const id of ['a','weaver','potter'])assert.equal(v.actors[id].knowledge.includes('fact-finding-potter'),id==='potter'&&t.success);
  assert.deepEqual(resolveCurrent(v,q,'world').result,t);validate(v);
 }
});
test('private authorship refuses a foreign identity, player, unearned technique or bundled outcome atomically',()=>{
 const s=setup(),before=structuredClone(s);
 assert.equal(resolveCurrent(s,request(s,{personalPursuits:{potter:idea}}),'player').result.status,'rejected');
 for(const plan of [{a:idea},{weaver:idea},{potter:idea,weaver:idea},{potter:{...idea,skill:'royalty'}},
  {potter:{...idea,success:true}},{potter:{...idea,practice:{native:{martial:{realm:20}}}}},
  {potter:{...idea,practice:{manifestations:[{stage:'Mature',technique:'mc-external'}]}}}]){
  assert.equal(write(s,plan).result.status,'rejected');assert.deepEqual(before,s);
 }
});
test('a native form requires the same owner and sufficient historical practice, retaining the first art and paid reserve',()=>{
 const s=setup(true),[old]=personalManifestations(s,'potter');
 const expression={source:old.foundation.id,stage:'Developed',design:{name:'The Broken Kiln',manifestation:'blade',pathways:[],application:'strike'}};
 for(const change of [{source:'unknown'},{stage:'Mature'},{design:{...expression.design,manifestation:'fusion'}}])
  assert.equal(write(s,{potter:{...idea,expression:{...expression,...change}}}).result.status,'rejected');
 const {state:n,result:r}=write(s,{potter:{...idea,expression}});
 assert.equal(r.status,'committed',r.detail);assert.equal(n.martial.potter.vital,s.martial.potter.vital);
 const arts=personalManifestations(n,'potter');
 assert.equal(arts.length,1);assert.deepEqual(manifestationForms(arts)[0],old);
 const [blade]=arts[0].expressions;
 assert.equal(blade.name,expression.design.name);assert.equal(blade.foundation.form,'blade');
 assert.deepEqual(personalManifestations(JSON.parse(JSON.stringify(n)),'potter'),arts);
 const person=gmContext(n,'gm','a',{actorIds:['potter'],combat:true}).people.find(x=>x.id==='potter'),brief=person.combat;
 assert.deepEqual(brief.manifestations,arts);
 const [parent]=person.company.paths.find(x=>x.path==='martial').forms;
 assert.deepEqual(parent.foundation,old.foundation);
 assert.deepEqual(parent.expressions[0].foundation,blade.foundation);
 const request={kind:'develop-blade-application',expression:{application:'strike'},from:blade.foundation};
 assert.equal(deriveManifestation(n,'potter','martial',request).subject,blade.foundation.id);
 assert.equal(deriveManifestation(n,'potter','martial',{...request,from:old.foundation}),null);
 assert.equal(deriveManifestation(n,'weaver','martial',request),null);
 assert.equal(deriveManifestation(n,'potter','arcane',request),null);
 const decoy={...old,foundation:{form:'personal',id:'unrelated'}};
 assert.deepEqual(groupManifestations(n,'potter',[decoy,blade,old])[0].foundation,old.foundation);
 assert.equal(n.martial.potter.personalBlades,undefined);validate(n);
});

test('a missing discipline repertoire uses the new narrative as its private evidence exactly once',()=>{
 const s=setup('unrecorded');
 const practice={personalArts:[{discipline:'martial',design:{
  name:'Kiln Hook',principle:'Turn the hook into the first blow.',appearance:'A hot hook ignites above one wrist.',
  responses:[{id:'turn',name:'Turn',composition:{martialCounter:{technique:'mc-external',against:'kinetic',investment:1}}}]
 },maturity:'partial',mastered:['turn']}]};
 const story={...idea,text:'She learnt to deflect a blow with a hook of glowing clay while tending the kiln.',practice};
 const {state:n,result:r}=write(s,{potter:story});
 assert.equal(r.status,'committed',r.detail);validate(n);
 const source=r.world.personalPursuits.potter.fact;
 assert.equal(r.world.priorPractice.potter.fact,source);
 assert.equal(n.actors.potter.knowledge.filter(x=>x===source).length,1);
 assert.equal(personalManifestations(n,'potter')[0].name,'Kiln Hook');
 assert.equal(n.martial.potter.vital,s.martial.potter.vital);
 assert.equal(write(setup(true),{potter:story}).result.status,'rejected');
});

test('each discipline groups its own earned forms without pooling uses, reviving retired powers or taking another bearer’s art',()=>{
 const forms={martial:'body',arcane:'projection',runic:'inscription',soul:'chorus',dimensional:'mark',
  transmutation:'anatomy',covenant:'guardian',mysticism:'sacred'};
 const rows=Object.entries(forms).flatMap(([discipline,form])=>{
  const art={discipline,owner:'potter',name:'Clear Sky',foundation:{form:'personal',id:'same'},demonstrations:{rain:2}};
  return [{...art,owner:'weaver'},{...art,foundation:{form:'personal',id:'earlier'},retiredBy:'same'},
   {discipline,name:art.name,foundation:{form,id:'same'},uses:7},art];
 });
 const before=structuredClone(rows);
 const groups=groupManifestations({history:{}},'potter',[...rows,{...rows.at(-1),discipline:'godhood'}]);
 assert.deepEqual(groups.map(x=>x.discipline),Object.keys(forms));
 for(const g of groups){
  assert.equal(g.foundation.form,'personal');assert.equal(g.foundation.id,'same');
  assert.equal(g.uses,undefined);assert.deepEqual(g.demonstrations,{rain:2});
  const [previous,native]=g.expressions;
  assert.equal(previous.retiredBy,g.foundation.id);
  assert.equal(native.foundation.form,forms[g.discipline]);assert.equal(native.uses,7);
  assert.equal(native.demonstrations,undefined);
 }
 assert.equal(manifestationForms(groups).length,24);
 assert.deepEqual(rows,before);
});
