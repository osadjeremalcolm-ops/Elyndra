// A book is an ordered set of short, edition-specific accounts. These GM
// commands use the existing registry, reading clock and knowledge receipts.
// No shelf or working draft creates a tradeable copy or an earned discovery.
import {manuscriptLayout,manuscriptSections} from './material-creation.mjs';
import {gmAuthorized} from './world-registry.mjs';

const own=(o,k)=>o!=null&&Object.hasOwn(o,k);
const obj=o=>o!==null&&typeof o==='object'&&!Array.isArray(o);
const only=(o,keys)=>obj(o)&&Object.keys(o).every(k=>keys.includes(k));
const id=k=>typeof k==='string'&&/^[a-zA-Z0-9_-]{1,80}$/.test(k)&&!['__proto__','constructor','prototype'].includes(k);
const label=(x,n)=>typeof x==='string'&&!!x.trim()&&x.length<=n;
const num=x=>Number.isSafeInteger(x)&&x>0;
const unique=(xs,test)=>Array.isArray(xs)&&xs.length>0&&new Set(xs).size===xs.length&&xs.every(test);
const part=(id,n)=>'fact-'+id+'-part-'+n;
const fail=reason=>{throw Error('book: '+reason);};
const writer=e=>e.kind==='desk-draft'?e.links[0].id:undefined;

function makeBook(b,actor){
 const shelf=b.op==='shelf';
 if(!only(b,['op','id','name','sections','location',...(shelf?[]:['sources','credits','seconds','background'])])||
    !id(b.location)||!label(b.name,80)||!Array.isArray(b.sections)||!b.sections.length||b.sections.length>32)
  fail('invalid work');
 const entity={kind:shelf?'shelf-work':'desk-draft',name:b.name,summary:shelf?'Reference at the reading desk.':'Loose working manuscript.',
  links:shelf?[]:[{kind:'actor',id:actor}]};
 const facts={},sections=[];
 for(const [i,x] of b.sections.entries()){
  if(!only(x,['title','summary','kind','leaves','buildsOn','claim'])||!label(x.title,80)||
     !label(x.summary,800)||!num(x.leaves)||x.leaves>1440||
     own(x,'claim')&&!['fact','rumour','belief'].includes(x.claim))fail('invalid section');
  const k=part(b.id,i+1),kind=x.kind??'record',links=x.buildsOn===undefined?{}:{buildsOn:x.buildsOn};
  sections.push({kind,title:x.title,facts:[k],...links});
  facts[k]={entityId:b.id,kind:x.claim??'fact',discovery:'narrative',text:x.summary,
   passage:{number:i+1,title:x.title,kind,leaves:x.leaves,...links,...(shelf?{location:b.location}:{})}};
 }
 if(!manuscriptSections(sections))fail('invalid section order or kind');
 return {entity,facts};
}
function registered(s,key){
 const entity=s.world.entities[key];
 if(!['shelf-work','desk-draft'].includes(entity?.kind))return;
 const facts={};
 for(let i=1;i<=32;i++){
  const k=part(key,i),f=s.world.facts[k];
  if(!f?.passage||f.entityId!==key)break;
  facts[k]=f;
 }
 if(Object.keys(facts).length)return {entity,facts};
}
function readerScope(s,viewer,actor){
 if(!gmAuthorized(s,'gm')||!id(viewer)||!own(s.actors,viewer)||s.actors[viewer].agency||
    !id(actor)||!own(s.actors,actor)||actor!==viewer&&(!s.actors[actor].agency||
    s.actors[actor].controller!=='world'||s.actors[viewer].location!==s.actors[actor].location))fail('actor scope');
}
// Public shelf access is a place. Private access is an explicit GM assertion
// of sharing by the present author. A book id alone never grants a reading.
function checkAccess(s,actor,b,work,keys){
 const a=s.actors[actor],author=writer(work.entity);
 if(a.location!==b.location)fail('wrong location');
 if(author){
  if(b.sharedBy!==author||s.actors[author]?.location!==a.location||
    keys.some(k=>!s.actors[author].knowledge.includes(k)))fail('private draft');
 }else if(b.sharedBy!==undefined||keys.some(k=>work.facts[k].passage.location!==a.location))fail('shelf unavailable');
}
function sourceKeys(b){
 const sources=b.sources??[],credits=b.credits??[];
 if(!Array.isArray(sources)||!Array.isArray(credits)||sources.length+credits.length>32||
    !sources.every(x=>id(x)&&x.startsWith('fact-'))||!credits.every(x=>only(x,['name','permission'])&&
      label(x.name,80)&&id(x.permission)&&x.permission.startsWith('fact-')))fail('invalid attribution');
 return [...new Set([...sources,...credits.map(x=>x.permission)])];
}
function compileActivity(b,actor,keys,work,requestId,principal,after){
 // Cost the represented pages, independently of the synopsis length.
 const layout=manuscriptLayout({world:work},keys),read=b.op==='read';
 const min=read?layout.study:layout.seconds,seconds=b.seconds??min;
 if(!num(seconds)||seconds<min)fail('choose a supported interval or fewer sections');
 const sources=read?[]:sourceKeys(b);
 const background=b.background;
 if(background!==undefined&&(!only(background,['check','method','dc','requiresKnowledge','facts','successFacts','description'])||
   !label(background.description,1000)||!obj(background.check)||background.check.opponent||background.check.partner||
   background.check.effort!=='none'||!num(background.dc)||!Array.isArray(background.requiresKnowledge??[])))fail('invalid incidental practice');
 const credit=b.credits?.length?' Accounts cleared for this use: '+b.credits.map(c=>c.name).join(', ')+'.':'';
 const description=(read?'Read at the desk':'Compose loose working sheets')+' · '+work.entity.name+' · '+layout.leaves+' leaves · '+keys.join(', ')+'.'+credit+
  (b.sharedBy?' Shared here by '+b.sharedBy+'.':'')+(background?' Only the background exercise is uncertain. '+background.description:'');
 const task={registrationId:requestId+'-prepare',location:b.location,seconds,
  ...(background??{physical:{effort:'none'}}),description,
  requiresKnowledge:[...new Set([...sources,...(background?.requiresKnowledge??[])])]};
 return {principal,actorId:actor,requestId,targetId:requestId+'-desk',task,
  ...(after===undefined?{}:{after}),...(background?{onMiss:'continue'}:{})};
}

// Expansion is deterministic from the request and immutable work definitions.
// On recovery, never check today's location, grant permission, or roll again.
export function expandBooks(s,batch,replay=false){
 if(!Array.isArray(batch?.commands)||!batch.commands.some(c=>own(c,'book')))return {batch};
 if(!gmAuthorized(s,'gm'))fail('unauthorized');
 const made=new Map(),checks=new Map(),commands=[],review=[];
 for(const c of batch.commands){
  if(!own(c,'book')){commands.push(c);continue;}
  const {book:b,actorId:actor=batch.actorId,requestId:r,principal,after}=c;
  if(!only(c,['book','actorId','requestId','principal','after'])||!id(r)||r.length>60||!id(b?.id)||b.id.length>48||
     !id(actor)||!own(s.actors,actor)||!['write','shelf','read','quote'].includes(b.op))fail('invalid command');
  const gm=(suffix,intent,inputs,deps=after)=>commands.push({principal:'gm',requestId:r+suffix,intent,inputs,
   ...(deps===undefined?{}:{after:deps})});
  const disclose=(keys,deps)=>gm('-know','gm-reveal',{actorId:actor,facts:keys},deps);
  if(b.op==='shelf'||b.op==='write'){
   const shelf=b.op==='shelf';
   if(shelf&&(principal!=='gm'||own(c,'actorId')))fail('invalid shelf authority');
   const work=makeBook(b,actor),keys=Object.keys(work.facts);
   if(made.has(b.id)||!replay&&s.revision===batch.expectedRevision&&
      (own(s.world.entities,b.id)||keys.some(k=>own(s.world.facts,k))))fail('duplicate work');
   made.set(b.id,work);
   if(!shelf){
    if(!replay&&s.revision===batch.expectedRevision&&Object.values(s.actors).some(a=>keys.some(k=>a.knowledge.includes(k))))
     fail('duplicate passage');
    commands.push(compileActivity(b,actor,keys,work,r,principal,after));
    checks.set(r+'-prepare',n=>{
     readerScope(n,batch.actorId,actor);
     const author=n.actors[actor];
     if(author.location!==b.location||sourceKeys(b).some(k=>!author.knowledge.includes(k)||!own(n.world.facts,k)))fail('missing source');
     if(b.credits?.some(x=>n.world.facts[x.permission].kind!=='fact'))fail('missing permission');
    });
   }
   const deps=shelf?after:b.background?after??[]:[r];
   gm(shelf?'':'-record','gm-register',{entities:{[b.id]:work.entity},facts:work.facts},deps);
   if(!shelf)disclose(keys,deps);
   review.push({id:b.id,op:b.op,actorId:shelf?undefined:actor,receipt:shelf?r:r+'-know',sections:keys.length,
    leaves:manuscriptLayout({world:work},keys).leaves});
   continue;
  }
  const work=made.get(b.id)??registered(s,b.id);
  if(!work)fail('unknown desk work');
  if(b.op==='quote'){
   // Pin a newly established line once, only for someone who knows its
   // section. No passage is generated by a read, nor is this a lesson.
   if(principal!=='gm'||!only(b,['op','id','part','key','words'])||!num(b.part)||!id(b.key)||b.key.length>12||
      !label(b.words,600)||!work.facts[part(b.id,b.part)])fail('invalid quotation');
   const src=part(b.id,b.part),k=src+'-q-'+b.key;
   if(!id(k))fail('invalid quotation id');
   checks.set(r,n=>{
    readerScope(n,batch.actorId,actor);
    if(!n.actors[actor].knowledge.includes(src)||own(n.world.facts,k))fail('unknown section or existing quotation');
   });
   gm('','gm-register',{facts:{[k]:{entityId:b.id,kind:work.facts[src].kind,discovery:'narrative',text:b.words}}});
   disclose([k],after);
   continue;
  }
  if(!only(b,['op','id','location','parts','seconds','sharedBy','background'])||!id(b.location)||
     b.sharedBy!==undefined&&!id(b.sharedBy)||b.parts!==undefined&&!unique(b.parts,n=>num(n)&&n<=32))fail('invalid reading');
  const keys=b.parts?b.parts.map(n=>part(b.id,n)):Object.keys(work.facts);
  if(keys.some(k=>!work.facts[k]))fail('unknown section');
  checks.set(r+'-prepare',n=>{
   const current=registered(n,b.id);
   if(!current)fail('work unavailable');
   readerScope(n,batch.actorId,actor);
   checkAccess(n,actor,b,current,keys);
   if(keys.every(k=>n.actors[actor].knowledge.includes(k)))fail('already known, inspect without replay');
  });
  commands.push(compileActivity(b,actor,keys,work,r,principal,after));
  disclose(keys,b.background?after??[]:[r]);
  review.push({op:b.op,id:b.id,receipt:r+'-know',actorId:actor,sections:keys.length,leaves:manuscriptLayout({world:work},keys).leaves});
 }
 return {batch:{...batch,commands},checks,review};
}

// An inspection is always scoped to existing knowledge. A held printed
// edition still goes through inspectOriginalManuscript and its read action.
export function deskView(s,viewer,q){
 const actor=q?.actorId??viewer;
 readerScope(s,viewer,actor);
 if(!only(q,['actorId','id','part','design'])||!id(q.id)||own(q,'part')&&!num(q.part)||
    own(q,'design')&&typeof q.design!=='boolean')fail('invalid selection');
 const work=registered(s,q.id),known=new Set(s.actors[actor].knowledge);
 const visible=Object.entries(work?.facts??{}).filter(([k,f])=>known.has(k)&&(!q.part||q.part===f.passage.number));
 if(!visible.length)return {known:false};
 const sections=visible.map(([key,f])=>{
  const {title,kind,number,leaves}=f.passage;
  const row={number,title,kind,leaves,claim:f.kind};
  if(q.part){
   row.summary=f.text;
   row.quotations=[...known].filter(k=>k.startsWith(key+'-q-')&&s.world.facts[k]?.entityId===q.id)
    .map(k=>({key:k.slice((key+'-q-').length),words:s.world.facts[k].text}));
  }
  return row;
 });
 const result={known:true,name:work.entity.name,sections};
 if(q.design&&writer(work.entity)===actor&&visible.length===Object.keys(work.facts).length){
  result.design={name:result.name,sections:visible.map(([k,f])=>{
   const {kind,title,buildsOn}=f.passage;
   return {kind,title,facts:[k],...(buildsOn?{buildsOn}:{})};
  })};
 }
 return result;
}
