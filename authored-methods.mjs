import {workGrade} from './creation-grades.mjs';
import {newPhysicalSkills} from './weapon-training.mjs';
import {numericRequirements,validRequirements} from './technique-requirements.mjs';
import {skillStage} from './skill-practice.mjs';
import {movementReader,fightingSources} from './fighting-styles.mjs';
// A method lives on a known world entry. Its plays are actual, individual
// skill checks. There is no parallel clock, random stream or XP counter.
import {isDeepStrictEqual} from 'node:util';
const own=(x,k)=>x!=null&&Object.hasOwn(x,k);
const only=(x,keys)=>!!x&&typeof x==='object'&&!Array.isArray(x)&&Object.keys(x).every(k=>keys.includes(k));
const id=x=>typeof x==='string'&&/^[a-zA-Z0-9_-]{1,80}$/.test(x)&&!own(Object.prototype,x);
const label=x=>typeof x==='string'&&!!x.trim()&&x.length<=80;
const links=(x,ids)=>Array.isArray(x)&&x.length<=ids.size&&new Set(x).size===x.length&&x.every(k=>ids.has(k));
const outcomes=['win','loss','tie'];
const strikes=new Set(['swordsmanship',...Object.keys(newPhysicalSkills)]);
const bodily=new Set([...strikes,'wrestling','footwork']);
const formDetails=(m,x)=>m.kind==='fighting'?{form:x.form,intensity:x.intensity,...(x.system?{system:x.system}:{})}:{};
function fightingMove(x){
 if(!Number.isInteger(x.intensity)||x.intensity<1||x.intensity>3||
    own(x,'system')&&(typeof x.system!=='string'||!own(fightingSources,x.system))||own(x,'opposition')&&!bodily.has(x.opposition))return false;
 if(x.form==='control')return x.skill==='wrestling';
 if(x.form==='evasion')return x.skill==='footwork';
 return ['attack','counter','defence'].includes(x.form)&&strikes.has(x.skill);
}
// Editorial names, fact IDs, role names and move IDs confer no new design.
function structure(m){
 const roles=new Map(),index=new Map(m.moves.map((x,i)=>[x.id,i]));
 const list=xs=>(xs??[]).map(k=>index.get(k)).sort((a,b)=>a-b);
 // Raising a limit beyond the last possible step changes no rule.
 let length=0,paths=m.starts;
 while(length<m.limit&&paths.length){
  length++;
  paths=[...new Set(paths.flatMap(k=>outcomes.flatMap(r=>m.moves[index.get(k)][r]??[])))];
 }
 return [m.kind,length,list(m.starts),m.moves.map(x=>{
  if(!roles.has(x.role))roles.set(x.role,roles.size);
  return [roles.get(x.role),x.skill,x.opposition,x.seconds,...outcomes.map(k=>list(x[k])),
   ...(m.kind==='fighting'?[x.form,x.intensity,x.system]:[]),
   ...(x.foundations||x.requiresMoves?[numericRequirements(x.foundations)??null,list(x.requiresMoves)]:[])];
 })];
}
// Proof can carry between sessions. A pupil must still be able to reach
// each lesson before earning it. This also rejects a cycle through a
// required entrance even when the explicit prerequisite graph is acyclic.
function reachable(m,moves){
 const proved=new Set();
 let count;
 do{
  count=proved.size;
  const seen=new Set();
  let pending=m.starts;
  for(let i=0;i<m.limit&&pending.length;i++){
   const layer=new Set(pending);pending=[];
   for(const k of layer){
    const x=moves.get(k);
    if(seen.has(k)||x.requiresMoves?.some(id=>!proved.has(id)))continue;
    seen.add(k);
    for(const result of outcomes)pending.push(...(x[result]??[]));
   }
  }
  for(const k of seen)proved.add(k);
 }while(proved.size!==count&&proved.size!==moves.size);
 return proved.size===moves.size;
}
export function validateMethod(s,f){
 const m=f.method;
 if(f.kind!=='fact'||!only(m,['author','name','kind','moves','limit','starts','parent'])||!own(s.actors,m.author)||
    m.kind==='fighting'&&!id(m.author)||
    !label(m.name)||!['game','formation','drill','fighting'].includes(m.kind)||!Number.isInteger(m.limit)||m.limit<1||m.limit>100||
    !Array.isArray(m.moves)||!m.moves.length||m.moves.length>48)throw Error('invalid authored method');
 const ids=new Set(m.moves.map(x=>x?.id));
 if(ids.size!==m.moves.length||!links(m.starts,ids)||!m.starts.length)throw Error('invalid opening moves');
 for(const x of m.moves){
  if(!only(x,['id','name','skill','role','opposition','seconds',...outcomes,
     ...(['drill','fighting'].includes(m.kind)?['foundations']:[]),...(m.kind==='fighting'?['form','intensity','system','requiresMoves']:[])])||
     m.kind==='fighting'&&!fightingMove(x)||
     own(x,'foundations')&&!validRequirements(x.foundations,x.system)||
     own(x,'requiresMoves')&&(!links(x.requiresMoves,ids)||!x.requiresMoves.length)||
     !id(x.id)||!label(x.name)||!id(x.role)||!id(x.skill)||!Number.isSafeInteger(x.seconds)||x.seconds<1||
     !links(x.win,ids)||!links(x.loss,ids)||(own(x,'opposition')?(!id(x.opposition)||!links(x.tie,ids)):own(x,'tie')))
   throw Error('invalid method move');
 }
 // Every advertised move must be reachable inside the actual session bound.
 const moves=new Map(m.moves.map(x=>[x.id,x]));
 if(!reachable(m,moves)||m.kind==='formation'&&new Set(m.moves.map(x=>x.role)).size<2)throw Error('unreachable method move or missing role');
 if(own(m,'parent')){
  const prior=s.world.facts[m.parent],a=s.actors[m.author];
  if(!id(m.parent)||!prior?.method||prior.revision>=f.revision||!a.knowledge.includes(m.parent)||
     m.kind!==prior.method.kind||isDeepStrictEqual(structure(prior.method),structure(m)))throw Error('invalid method revision');
 }
}
// An author can compose an ordinary procedure in the manuscript itself.
// No check, right to act, willingness or outcome is encoded by the author.
export function draftMethod(s,author,proposal,hash){
 if(!only(proposal,['name','kind','starts','limit','moves','parent']))return null;
 const method={...structuredClone(proposal),author};
 try{validateMethod(s,{kind:'fact',revision:s.revision,method});}catch{return null;}
 for(const x of method.moves)if(x.foundations)x.foundations=numericRequirements(x.foundations);
 const shape=structure(method),id='fact-method-'+hash([author,shape]).slice(0,32);
 const existing=s.world.facts[id];
 if(existing)return s.actors[author].knowledge.includes(id)&&isDeepStrictEqual(existing.method,method)?{id}:null;
 if(s.actors[author].knowledge.some(k=>s.world.facts[k]?.method&&isDeepStrictEqual(structure(s.world.facts[k].method),shape)))return null;
 const text=[method.name,...method.moves.map(x=>[x.name,x.role,x.skill,x.opposition,x.seconds+'s',
  ...(method.kind==='fighting'?[x.form,'intensity '+x.intensity,x.system]:[]),
  ...(x.requiresMoves?['demonstrate '+x.requiresMoves.map(k=>method.moves.find(v=>v.id===k).name).join(', ')]:[]),
  ...Object.entries(x.foundations??{}).flatMap(([role,groups])=>Object.entries(groups).map(([kind,levels])=>
   role+' '+kind+' '+Object.entries(levels).map(([skill,n])=>skill+' '+n+(kind==='quality'?'%':' ('+skillStage(n)+')')).join(', '))),
  ...outcomes.filter(k=>x[k]?.length).map(k=>k+' → '+x[k].join(', '))].filter(Boolean).join(' · '))].join('\n');
 return {id,entry:{text,kind:'fact',discovery:'narrative',method}};
}
// Older custom checks may have used a different attribute for the same
// word. A new fighting lesson must use the physical skill on both sides.
function fightingSide(x){
 const attribute=newPhysicalSkills[x.skill]??(x.skill==='wrestling'?'strength':'dexterity');
 return x.effort!=='none'&&(!own(x,'attribute')||x.attribute===attribute);
}
export function validateMethodCheck(s,t){
 const c=t.context,m=c.method,rules=s.world.facts[m?.fact]?.method,move=rules?.moves.find(x=>x.id===m.move);
 if(!only(m,['fact','move','after'])||!c.check||!move||!c.requiresKnowledge.includes(m.fact)||
    move.skill!==c.check.skill||move.opposition!==c.check.opponent?.skill||c.seconds<move.seconds||
    rules.kind==='fighting'&&(t.physical?.effort==='none'||!fightingSide(c.check)||c.check.opponent&&!fightingSide(c.check.opponent))||
    (own(m,'after')?!id(m.after)||s.targets[m.after]?.context?.method?.fact!==m.fact:!rules.starts.includes(m.move)))
  throw Error('invalid method check');
}
// Reconstruct the chain from immutable receipts. A failed step and a tie
// both spend their predecessor. No fork, retry or out-of-order action.
export function methodHistory(){
 return {steps:new Map(),spent:new Set()};
}
function remember(history,t,check){
 const m=t.context.method,prev=history.steps.get(m.after);
 const roles=new Map(prev?.roles??[]);
 roles.set(check.method.role,check.actorId);
 if(m.after)history.spent.add(m.after);
 history.steps.set(check.targetId,{roles,location:t.location,record:check.method});
}
function played(s){
 const history=methodHistory();
 const checks=Object.values(s.history).map(h=>h.result).filter(r=>r.check?.method).sort((a,b)=>a.revision-b.revision);
 for(const r of checks)remember(history,s.targets[r.check.targetId],r.check);
 return history;
}
function options(s,fact,after,location,history){
 const m=s.world.facts[fact].method,prev=history.steps.get(after);
 if(!after)return {moves:m.starts,round:1,roles:new Map()};
 if(!prev||prev.location!==location||prev.record.fact!==fact||history.spent.has(after)||!prev.record.next.length)return null;
 return {moves:prev.record.next,round:prev.record.round+1,roles:prev.roles};
}
function canAct(roles,role,actor){
 return roles.has(role)?roles.get(role)===actor:![...roles.values()].includes(actor);
}
export function prepareMethod(s,t,history){
 const c=t.context,{fact,move,after}=c.method,rule=s.world.facts[fact].method;
 const choices=options(s,fact,after,t.location,history??played(s));
 const x=rule.moves.find(x=>x.id===move);
 if(!choices?.moves.includes(move))return {reason:'method-branch'};
 if(!canAct(choices.roles,x.role,c.actorId))return {reason:'method-role'};
 if(!history){
  const rival=c.check.opponent?.actorId;
  if(rule.kind==='game'&&rival&&!s.actors[rival].knowledge.includes(fact))return {reason:'method-opponent'};
  for(const id of choices.roles.values()){
   const a=s.actors[id];
   if(a.location!==t.location||!a.living?.health.hp||s.lifecycles?.[id]?.death)return {reason:'method-participant'};
  }
 }
 // Live checks use present capabilities. Historical receipts keep their
 // original costs, roll and difficulty even when proficiency changes.
 const requirements=history?{}:movementReader(s,c.actorId,fact)(x);
 if(requirements.foundation?.ready===false)return {reason:'technique-foundation'};
 const coordinated=rule.kind!=='formation'||new Set([...choices.roles.values(),c.actorId]).size>=2;
 return {fact,move,rule,x,round:choices.round,coordinated,...requirements,...(after?{after}:{})};
}
export function methodReceipt(plan,outcome){
 const {fact,move,rule,x,round,after}=plan;
 const next=round===rule.limit?[]:[...x[outcome]];
 return {fact,move,name:rule.name,kind:rule.kind,step:x.name,role:x.role,...formDetails(rule,x),round,...(after?{after}:{}),next,
  status:next.length?'active':x[outcome].length?'limit':outcome==='win'?(plan.coordinated?'completed':'incomplete'):outcome==='tie'?'draw':'failed'};
}
export function verifyMethodStep(s,t,check,history){
 if(!t.context.method){
  if(own(check,'method'))throw Error('unexpected method receipt');
  return;
 }
 const plan=prepareMethod(s,t,history);
 if(plan.reason||!isDeepStrictEqual(check.method,methodReceipt(plan,check.outcome)))throw Error('invalid method history');
 remember(history,t,check);
}
export function inspectMethod(s,a,fact,after){
 const actor=s.actors[a],m=s.world?.facts[fact]?.method;
 const unavailable={ready:false,reason:'method-unavailable'};
 if(!m||!actor.knowledge.includes(fact)||!actor.living?.health.hp||after!==undefined&&!id(after))return unavailable;
 const history=played(s),prior=history.steps.get(after);
 // A new participant can inspect a private continuation only when the GM
 // has already offered that actor a step in this run.
 if(after&&(!prior||![...prior.roles.values()].includes(a)&&!Object.values(s.targets).some(t=>
   t.context?.actorId===a&&t.context.method?.after===after&&t.context.method.fact===fact)))return unavailable;
 const x=options(s,fact,after,actor.location,history);
 if(!x)return unavailable;
 const read=movementReader(s,a,fact);
 const choices=m.moves.filter(v=>x.moves.includes(v.id)&&canAct(x.roles,v.role,a)).map(v=>
  ({move:v.id,name:v.name,role:v.role,skill:v.skill,seconds:v.seconds,...(v.opposition?{opposition:v.opposition}:{}),
   ...formDetails(m,v),...read(v),
   method:{fact,move:v.id,...(after?{after}:{})}}));
 const trials=Object.values(s.history).map(h=>h.result).filter(r=>r.check?.actorId===a&&r.check.method?.fact===fact);
 return {ready:choices.some(v=>v.foundation?.ready!==false),...workGrade(s,a,fact),name:m.name,kind:m.kind,round:x.round,choices,
  practice:{attempts:trials.length,completed:trials.filter(r=>r.check.method.status==='completed').length,
   setbacks:trials.filter(r=>r.check.outcome==='loss').length}};
}

// Older checks did not record the acting character. Ordinary skill
// transfer and book attribution must use the same unambiguous source.
export function legacyLessonSources(s,legacy,actor){
 const found=new Map(),seen=new Set();
 for(const [id,t] of Object.entries(s.targets)){
  const c=t.context;
  if(!t.progress||!c)continue;
  for(const fact of c.successFacts)if(legacy.has(fact)){
   if(seen.has(fact)||c.check||c.actorId!==actor)found.delete(fact);
   else found.set(fact,id);
   seen.add(fact);
  }
 }
 return found;
}
// Freeze only the selected legacy attributions. A later independent trial
// of the same question must not change the original author's edition.
function historicalCredits(s,legacy,author,snapshot){
 if(snapshot===undefined)return legacy.size?legacyLessonSources(s,legacy,author):new Map();
 const credits=new Map();
 for(const [fact,target] of Object.entries(snapshot)){
  const t=s.targets[target],c=t?.context;
  if(!legacy.has(fact)||!id(target)||!t?.progress||!c||c.check||c.actorId!==author||!c.successFacts.includes(fact))
   throw Error('invalid manuscript attribution');
  credits.set(fact,target);
 }
 return credits;
}
// Review the evidence the author actually included, frozen at the edition's
// registration revision. A statement can be novel without being established.
// A heading, reputation or a second copy of the same text is not evidence.
function reviewEvidence(s,sections,author,revision,pending,snapshot){
 const ids=new Set(sections.flatMap(x=>x.facts)),tested=new Set(),original=new Set(),outcomes=new Map();
 const facts=s.world.facts,steps=new Map(),completed=[],legacy=new Set();
 for(const {result:r} of Object.values(s.history)){
  if(r.revision>revision||!r.elapsed)continue;
  const c=r.check,m=c?.method;
  if(m&&ids.has(m.fact)){
   steps.set(c.targetId,r);
   if(m.status==='completed'&&r.success)completed.push(r);
  }
  if(!r.success||!Number.isInteger(r.roll))continue;
  for(const key of r.discovery?.learned??[]){
   const f=facts[key];
   if(!ids.has(key)||f?.kind!=='fact'||f.discovery!=='resolved')continue;
   tested.add(key);
   if(c?.actorId===author)original.add(key);
   else if(!c)legacy.add(key);
   if(f.finding&&ids.has(f.finding.claim)){
    if(!outcomes.has(f.finding.claim))outcomes.set(f.finding.claim,new Set());
    outcomes.get(f.finding.claim).add(f.finding.verdict);
   }
  }
 }
 const credits=historicalCredits(s,legacy,author,snapshot);
 for(const fact of credits.keys())original.add(fact);
 // A formation may finish on a partner's turn. Count a completed
 // trial for this writer only if they actually performed a rolled step.
 for(const last of completed){
  let step=last;
  for(let i=0;step&&i<100;i++){
   const c=step.check;
   if(c.actorId===author&&Number.isInteger(step.roll)){
    tested.add(c.method.fact);
    if(facts[c.method.fact]?.method?.author===author)original.add(c.method.fact);
    break;
   }
   step=steps.get(c.method.after);
  }
 }
 let supported=0,refuted=0,disputed=0,open=0,instructions=0,methods=0;
 const levels=[];
 for(const section of sections){
  let grounded=false;
  for(const key of section.facts){
   const evidence=outcomes.get(key);
   if((facts[key]??pending[key])?.method)methods++;
   if(evidence?.size===2){disputed++;continue;}
   if(evidence?.has('refutes')){refuted++;continue;}
   if(evidence?.has('supports')||tested.has(key)){supported++;grounded=true;}
   else open++;
  }
  const prior=Math.max(0,...(section.buildsOn??[]).map(i=>levels[i-1]));
  levels.push(grounded?prior+1:0);
  if(section.kind==='instruction'&&grounded&&prior)instructions++;
 }
 const depth=Math.max(0,...levels);
 // A conservative ceiling tied to evidenced content. Real workmanship
 // still bounds the grade of each physical copy separately.
 const subjectGrade=1+Number(supported>0)+Number(original.size>0)+Number(depth>=2)+Number(instructions>0);
 const assessment={accuracy:{supported,open,refuted,disputed},originalContributions:original.size,depth,
  teaching:{instructions,methods},subjectGrade:refuted||disputed?Math.min(2,subjectGrade):subjectGrade};
 return {assessment,review:{author,revision,...(credits.size?{sources:Object.fromEntries(credits)}:{})}};
}
export function reviewDraft(s,sections,author,pending={}){
 return reviewEvidence(s,sections,author,s.revision,pending);
}
export function workAssessment(s,book){
 const r=book.review;
 return r?reviewEvidence(s,book.sections,r.author,r.revision,{},r.sources??{}).assessment:undefined;
}
