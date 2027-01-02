// A memory is an actor's experience, not an award. No synthetic practice,
// second journal, private recognition by observers, or advancement by label.
import {experience,skillStage,contested} from './skill-practice.mjs';
import {ordinarySkillNames} from './contextual-checks.mjs';
import {checkHistory} from './campaign-history.mjs';
const own=(x,k)=>x!=null&&Object.hasOwn(x,k);
const only=(x,keys)=>x&&typeof x==='object'&&!Array.isArray(x)&&Object.keys(x).every(k=>keys.includes(k));
const word=x=>typeof x==='string'&&x.trim()&&x.length<=100;
const kinds=['instinct','inspiration','understanding','example'];
export function validateLearning(s,f,k){
 const x=f.learning;
 if(!only(f,['entityId','kind','text','discovery','sceneAt','revision','learning'])||
    f.sceneAt===undefined||f.discovery!=='narrative'||f.kind!=='fact'||
    !only(x,['actor','subject','kind','source','skill'])||!word(x.actor)||!own(s.actors,x.actor)||
    !s.actors[x.actor].living||!kinds.includes(x.kind)||!word(x.subject)||
    Object.entries(s.actors).some(([id,a])=>id!==x.actor&&a.knowledge.includes(k))||
    (x.kind==='example'&&!own(x,'skill'))||own(x,'skill')&&!ordinarySkillNames.includes(x.skill))
  throw Error('invalid personal learning');
 if(own(x,'source')){
  const basis=word(x.source)&&own(s.world.facts,x.source)&&s.world.facts[x.source];
  if(!basis||basis.revision>=f.revision||!s.actors[x.actor].knowledge.includes(x.source))
   throw Error('unavailable personal source');
 }
}

// Give the GM a way to recognise an already lived experience. Exact matches
// only. Counting occasions is for pacing, never a second advancement rule.
export function growthView(s,viewer,request,selection={}){
 const automatic=request===undefined;
 const q=automatic?{}:request;
 if(!only(q,['actorId','subject','skill','method','purpose'])||
    ['actorId','subject','skill'].some(k=>own(q,k)&&!word(q[k]))||
    own(q,'method')&&(!only(q.method,['fact','move'])||!word(q.method.fact)||!word(q.method.move))||
    own(q,'purpose')&&!['background','idea','stakes','practice'].includes(q.purpose))throw Error('invalid growth request');
 const id=q.actorId??viewer,a=s.actors[id];
 if(!own(s.actors,id)||!a?.living||id!==viewer&&(!a.agency||a.location!==s.actors[viewer].location)){
  if(automatic)return;
  throw Error('unavailable learner');
 }
 const method=q.method,knowledge=new Set(a.knowledge);
 const rule=method&&knowledge.has(method.fact)&&s.world.facts[method.fact]?.method;
 const move=rule&&rule.moves.find(m=>m.id===method.move);
 if(method&&(!move||q.skill&&q.skill!==move.skill))throw Error('unknown exercise');
 const subject=q.subject?.trim().toLowerCase();
 let skill=q.skill??move?.skill;
 const memories=[];
 for(const fact of knowledge){
  const f=s.world.facts[fact],x=f?.learning;
  if(x?.actor!==id||subject&&x.subject.trim().toLowerCase()!==subject||skill&&x.skill!==skill)continue;
  memories.push({fact,...x,revision:f.revision});
 }
 memories.sort((a,b)=>b.revision-a.revision);
 const rows=[],echoes=[],used=new Set();
 const draw=skill&&q.purpose==='stakes';
 for(const {result:r} of checkHistory(s)){
  const c=r.check;
  if(draw&&c?.actorId===id){
   if(c.inspiration)used.add(c.inspiration);
   else if(c.skill!==skill&&contested(r))echoes.push(r);
  }
  if(c?.actorId!==id||!r.elapsed||skill&&skill!==c.skill||
    method&&(c.method?.fact!==method.fact||c.method?.move!==method.move))continue;
  rows.push(r);
 }
 rows.sort((a,b)=>b.revision-a.revision);
 let last=rows[0]?.check?.method;
 const topic=[selection.exchange,...(Array.isArray(selection.topics)?selection.topics:[])].filter(x=>typeof x==='string').join(' ').toLowerCase();
 // A recent drill must never turn an unrelated reunion into more training.
 if(automatic){
  // A named exercise may have preceded some other work. An arbitrary
  // recent check or private thought is never the subject by default.
  const match=rows.find(r=>{
   const m=r.check.method;
   return m&&knowledge.has(m.fact)&&m.kind==='drill'&&
    [m.name.split(' · ')[0],m.step].some(k=>k.trim().length>=4&&topic.includes(k.toLowerCase()));
  });
  if(!match){
   const named=memories.filter(x=>topic.includes(x.subject.trim().toLowerCase()));
   if(named.length)return {actorId:id,memories:named.slice(0,2)};
   return;
  }
  last=match.check.method;
  skill=match.check.skill;
 }
 const filter=method??(automatic?last:undefined);
 const relevant=!skill||subject&&!filter?[]:rows.filter(r=>!filter||r.check.method?.fact===filter.fact&&r.check.method?.move===filter.move);
 const won=relevant.find(r=>r.success&&r.check.outcome==='win'&&!r.check.opposed&&r.check.method?.kind!=='fighting');
 const example=!filter&&(subject||skill)&&memories.find(x=>x.kind==='example');
 skill??=example?.skill;
 const p=skill&&experience(s,id).find(x=>x.skill===skill);
 const mode=q.purpose??(automatic?'background':undefined);
 // Pass a stable reference, never the earlier modifier, opponent or roll.
 let basis;
 if(won){
  const from=Object.keys(s.history).find(k=>s.history[k].result.revision===won.revision);
  if(from)basis={rehearsal:{from}};
 }else if(example)basis={rehearsal:{lesson:example.fact},requiresKnowledge:[example.fact]};
 const route=mode==='idea'?'remember':mode==='stakes'?'resolve':
  !mode?'inspect':basis?'rehearse':mode==='background'?'carry':'first-use';
 const inspirations=[];
 if(echoes.length){
  const keys=new Map(Object.entries(s.history).map(([k,h])=>[h.result.revision,k]));
  for(const r of echoes.sort((a,b)=>b.revision-a.revision)){
   const k=keys.get(r.revision);
   if(!k||used.has(k))continue;
   inspirations.push({from:k,skill:r.check.skill,outcome:r.check.outcome});
   if(inspirations.length===3)break;
  }
 }
 return {actorId:id,route,...(skill?{skill}:{}),...(inspirations.length?{inspirations}:{}),...(filter?{method:{fact:filter.fact,move:filter.move}}:{}),
  ...(memories.length&&!automatic?{memories:memories.slice(0,6)}:{}),
  ...(skill||filter?{attempts:relevant.length,lastSuccess:won?.revision,
    ...(p?{stage:skillStage(p.tier??p.bonus),practice:p.practice,familiar:p.familiar??0}:{}),
    ...(relevant.length>1&&filter?{familiarScene:true}:{})}:{}),
  ...(route==='rehearse'?{attach:basis}:{}),
  ...(relevant.length>1&&filter&&mode==='background'?{pacing:'Leave the familiar part quiet. Stop only for a meaningful change, a cost, a choice or something the person cares about.'}:{}),
  ...(route==='carry'?{limit:'Keep the intention in the background. No passive effect or practice credit yet.'}:{})};
}

export const growthGuide=[
 'Begin with what matters to this person today. Leave room for joy, rivalry, bad habits, grief, wonder, luck and work done for love. A gifted pupil may act without explaining. Let others want something different.',
 'A familiar refrain can pass in silence. Use growth for a paid rehearsal within compatible work. Never make a fresh test for each mention of a standing intention. A hunch or inspiration may change the plan without proving it.',
 'Different people can imitate, dream, theorise or stumble into a discovery. Keep private learning separate from what they can demonstrate. Let a maker choose what a work should do and what to give up for it. Use inspiration only for a real connection.',
 'Resolve a consequential attempt once. Use nativeOpportunity for a passing chance. Show a changed possibility, price or relationship when it matters. Let a miss sometimes just be a miss. Keep experiments for those who choose them.'
].join(' ');
