// A preference is local to a choice. It cannot supply a target, grant
// instruction or evaluate the hidden merits of a person or a technique.
import {isNativePreparation} from './native-development.mjs';
import {pursuitContext} from './pursuit-learning.mjs';

const practical=new Set(['condition','practice-spell','practice-pattern','study-technique']);
const inward=new Set(['study-perception','study-resonance','study-refinement','refine-pathway','refine-firmament']);
const people=new Set(['persuasion','negotiation','deception','leadership','intimidation']);
const notice=new Set(['perception','observation','investigation','tracking','survival','insight']);
const quiet=new Set(['magical-theory','recall','concentration','tactics','administration']);
function exercise(t,intent){
 if(!t||t.secret||t.combat||t.warfare||t.justice||t.social)return;
 if(intent.startsWith('cultivate-')){
  const system=intent.slice(10),p=t[system];
  if(!p||!isNativePreparation(system,p.kind))return;
  const path=system==='covenant'?'company':system==='mysticism'?'custom':
   practical.has(p.kind)?'hands':inward.has(p.kind)?'solitude':'study';
  return {path,system,subject:p.subject,kind:p.kind};
 }
 if(intent==='read')return {path:'study'};
 if(intent==='craft'||intent==='apprentice'||intent==='work'&&t.profession)
  return {path:t.profession?.mentor?'company':'making',profession:t.profession?.profession};
 if(intent==='practice')return {path:'hands'};
 const c=t.context,skill=c?.check?.skill;
 if(intent!=='attempt'||!skill)return;
 const path=c.check.opponent?'contest':c.culturalLesson?'custom':c.requirements?.tools?'making':
  c.riftSurvey||c.siteSurvey||notice.has(skill)?'explore':people.has(skill)?'company':
  skill==='healing'?'care':quiet.has(skill)?'study':'hands';
 return {path,skill};
}
function appetite(p,path){
 switch(path){
  case 'hands':return (p.ambition+p.diligence+100-p.caution)/3;
  case 'making':return (p.diligence+p.ambition)/2;
  case 'contest':return (p.ambition+p.sociability+100-p.caution)/3;
  case 'explore':return (100-p.caution+p.ambition)/2;
  case 'company':return (p.sociability+p.compassion)/2;
  case 'care':return p.compassion;
  case 'custom':return (p.sociability+p.diligence)/2;
  case 'solitude':return (p.diligence+100-p.sociability)/2;
  default:return (p.diligence+p.caution)/2;
 }
}
// Recent experience comes from this person's own actions. Do not use a
// shared place, another pupil's record or GM-only words as evidence.
function lastEffort(s,id){
 const list=s.actors[id].agency.memory;
 for(let i=list.length-1;i>=Math.max(0,list.length-8);i--){
  const m=list[i];
  if(m.actorId!==id||!['success','failure'].includes(m.outcome))continue;
  const entry=exercise(s.targets[m.targetId],m.intent);
  if(entry)return {...entry,miss:m.outcome==='failure',at:m.revision};
 }
}
// An idea may draw its owner to try something once. Read only their
// latest discoveries. A later effort supersedes that first impulse.
function spark(s,id,last){
 const known=s.actors[id].knowledge,memory=s.actors[id].agency.memory;
 const since=last?.at??memory.at(-9)?.revision??0;
 let best;
 for(let i=known.length-1;i>=Math.max(0,known.length-12);i--){
  const f=s.world?.facts?.[known[i]],x=f?.learning;
  if(x?.actor===id&&x.skill&&f.revision>(best?.revision??since))
   best={kind:x.kind,subject:x.subject,skill:x.skill,revision:f.revision};
 }
 return best;
}
function sameWork(x,y){
 if(x.system)return x.system===y.system&&x.kind===y.kind&&x.subject===y.subject;
 if(x.skill)return x.skill===y.skill;
 return !!x.profession&&x.profession===y.profession;
}
function personalWork(s,a,id,x){
 const work=a.agency.companyPractice;
 if(!work||!a.knowledge.includes(work.source))return false;
 return work.field===id||work.plans.some(p=>p.targetId===id)||
  !!x.skill&&work.field&&s.targets[work.field]?.context?.check?.skill===x.skill;
}
// At most six points of reluctance among ordinary growth opportunities.
// No bonus above the existing score or loss of a mentor's accepted lesson.
// Side effects, prerequisites, rest, known dangers, costs and feasibility
// all continue through the owning planner at each end of a time interval.
export function learningReluctance(s,id,g,t){
 if(!t||g.motive!=='growth'||g.source==='social-obligation'||g.readiness||s.actors[id].wildlife)return 0;
 const x=exercise(t,g.intent);
 if(!x)return 0;
 const a=s.actors[id],p=a.agency.personality;
 if(personalWork(s,a,g.targetId,x)||x.system&&a.pursuitLearning?.[x.system]?.pending&&pursuitContext(s,id,[x.system]).length)return 0;
 let interest=appetite(p,x.path);
 const recent=lastEffort(s,id);
 if(x.skill&&spark(s,id,recent)?.skill===x.skill)return 0;
 if(recent&&sameWork(x,recent)){
  // An uncomfortable setback can provoke a rematch or a change of
  // occupation. A gratifying success can also make a favourite habit.
  interest+=recent.miss?(p.ambition+p.diligence-2*p.caution)/4:(p.diligence-p.ambition)/3;
 }
 return Math.min(6,Math.max(0,Math.round((90-interest)/15)));
}

// One-way preference, from the pupil's own relationships. A master
// returning that affection or agreeing to teach is a separate decision.
export function mentorInterest(n,b){
 const r=n.relationships[b];
 if(!r)return 0;
 return (r.trust??0)+(r.respect??0)+(r.affection??0)/2-(r.resentment??0)-Math.max(0,r.fear??0);
}
export function seeksLesson(n,interest){
 const p=n.personality;
 return p.diligence+(p.sociability-50)/3+Math.max(-35,Math.min(35,interest/3))>=50;
}

// Spoken defaults for autonomous exchanges. No names, secret techniques,
// promises of success, or extra terms of the agreement in the dialogue.
export function lessonRequest(n,b,again,proof,trade){
 if(proof)return 'Will you guide me through the form trial?';
 const close=mentorInterest(n,b)>45,p=n.personality;
 if(again)return close?'Another lesson? I’d like that.':'Would you teach me again?';
 if(p.caution>p.sociability+20)return 'Could I take a lesson with you, if you have time?';
 if(trade)return close?'Will you show me how you do it?':'Could I learn the work at your side?';
 return close?'Teach me? I want to try it your way.':'Would you show me how?';
}
export function lessonReply(n,pupil,accepted){
 const p=n.personality,close=mentorInterest(n,pupil)>45;
 if(!accepted)return close?'I’m sorry. I can’t teach you this one.':
  p.compassion>p.ambition?'No, I’m afraid I can’t.':'No. Find another teacher.';
 if(close)return p.sociability>p.caution?'You had to ask? Of course I’ll teach you.':'Yes. We’ll do it together.';
 return p.compassion>p.ambition+15?'Of course. We can start wherever you get stuck.':
  p.diligence>p.sociability+15?'Yes. I’ll show you, then it’s your turn.':'All right. One lesson.';
}

// A small cue for a private brief. A teacher may move differently from
// how they speak. Give the GM a personal stake or a way to convey the
// craft and let an existing voice or a stronger circumstance overrule it.
const gestures={
 contest:'Might want another turn before hearing what anyone else saw.',
 making:'Let the work or the person it is meant for hold their attention.',
 custom:'A remembered observance or a familiar gathering can give the work meaning.',
 care:'Show whose comfort or safety matters to them.',
 explore:'An odd sight might draw them away from the intended exercise.',
 hands:'They could try it on the spot and struggle to put it into words.',
 study:'Let a favourite subject draw them in. They may want to think in peace.',
 company:'Who would they like to share this with or impress?',
 solitude:'Give them room to disappear into the work or keep a discovery private.'
};
export function learningPortrayal(s,id,partner){
 const a=s.actors[id],n=a.agency,p=n.personality,last=lastEffort(s,id);
 let interest;
 for(const g of n.goals){
  if(g.done||g.motive!=='growth'||g.requiresKnowledge&&!a.knowledge.includes(g.requiresKnowledge))continue;
  const t=s.targets[g.targetId],x=exercise(t,g.intent);
  if(!x||t.context?.requiresKnowledge?.some(k=>!a.knowledge.includes(k)))continue;
  const rank=g.priority-learningReluctance(s,id,g,t);
  if(!interest||rank>interest.rank)interest={rank,x};
 }
 const idea=spark(s,id,last),work=n.companyPractice;
 const role=work&&a.knowledge.includes(work.source)?work.role:undefined;
 if(!interest&&!last&&!idea&&!role)return;
 const x=interest?.x??last;
 const r=partner&&partner!==id?n.relationships[partner]:undefined;
 const approach=idea&&(!interest||x.skill===idea.skill)?'An idea may be worth trying before they can explain it.':
  last?.miss&&sameWork(x,last)&&p.ambition>p.caution?
  'A miss may make another try tempting, especially with company.':x&&gestures[x.path];
 const teaching=r&&mentorInterest(n,partner)<-20?'They may guard what they know or keep their distance.':
  r&&mentorInterest(n,partner)>45?'Familiarity may allow a private joke or a shared memory to do the teaching.':
  p.compassion>p.ambition+15?'They might quietly ease the first attempt or help pick up the pieces.':
  p.sociability>p.caution+15?'If they teach, a game or challenge may come more easily than an explanation.':
  p.diligence>=70?'They might repeat a movement at the learner’s side and let them catch it.':
  'They may know how to do it and have little idea how to teach it.';
 const topic=effort=>effort.skill??effort.profession??effort.system??effort.path;
 return {...(role?{role}:{}),...(idea?{idea}:{}),...(interest?{interest:topic(x)}:{}),...(approach?{approach}:{}),
  teaching,...(last?{last:{subject:topic(last),outcome:last.miss?'failure':'success',revision:last.at}}:{})};
}
