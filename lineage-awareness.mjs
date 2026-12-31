// Private evidence belongs to a single bearer. No row is required in an old
// save. Preserve existing access for old expressions and congenital abilities.
const row=(s,a,id)=>s.lineageAwareness?.[a]?.[id];
const owns=(o,k)=>!!o&&Object.hasOwn(o,k);
const factKnown=(s,a,f)=>typeof f==='string'&&owns(s.world?.facts,f)&&s.world.facts[f].kind==='fact'&&s.actors[a]?.knowledge?.includes(f);
export function identityKnown(s,a,id){
 const r=row(s,a,id);
 return !r||r.identified===true;
}
export function controlKnown(s,a,id){
 const r=row(s,a,id);
 return !r||r.controlled===true;
}
export function methodKnown(s,a,id){
 return !!factKnown(s,a,row(s,a,id)?.instruction);
}
export function awarenessGuide(s,a,c){
 const r=row(s,a,c.id),active=c.expression==='expressed';
 const cue=s.lineageCues?.find(x=>x.actorId===a&&x.trait===c.id&&x.location===s.actors[a].location);
 return {state:active?'awakened':r?.stirring?'stirring':'dormant',
  identified:r?!!r.identified:active,controlled:r?!!r.controlled:active,method:methodKnown(s,a,c.id),
  ...(r?.last?{last:r.last}:{}),...(cue?{cue}:{})};
}
export function recordAwareness(s,a,id,changes){
 const next={...row(s,a,id),...changes};
 s.lineageAwareness={...s.lineageAwareness,[a]:{...s.lineageAwareness?.[a],[id]:next}};
}
const inherited=(s,a,id)=>s.actors[a]?.living?.development?.constitutions?.find(c=>c.id===id&&
 c.origin==='inherited'&&c.nativeLaw!=='godhood-v1'&&c.nativeLaw===s.inheritanceCatalog?.[id]?.nativeLaw);
const validBasis=x=>typeof x==='string'&&x.trim().length>=5&&x.length<=600;
const cues=['natural','stimulated','stir','defer'];
const learning={instruction:'instruction',identify:'identification',control:'practice'};
const integer=Number.isSafeInteger;
const at=(s,v)=>integer(v)&&v>0&&v<=s.revision;
const adjustment=d=>integer(d)&&Math.abs(d)<=3;
const object=x=>x&&typeof x==='object'&&!Array.isArray(x);
function checkCue(s,c){
 if(!object(c)||!at(s,c.revision)||!cues.includes(c.kind)||!adjustment(c.adjustment)||!validBasis(c.basis)||
  !inherited(s,c.actorId,c.trait)||!owns(s.actors,c.initiator)||!owns(s.targets,c.targetId)||s.targets[c.targetId].location!==c.location||typeof c.intent!=='string'||!c.intent||c.intent==='wait'||c.intent.startsWith('gm-'))
  throw Error('invalid awakening context');
}
export function validateAwareness(s){
 if(owns(s,'lineageCues')){
  if(!Array.isArray(s.lineageCues))throw Error('invalid lineage cues');
  for(const cue of s.lineageCues)checkCue(s,cue);
 }
 if(!owns(s,'lineageAwareness'))return;
 if(!object(s.lineageAwareness))throw Error('invalid lineage awareness');
 for(const [a,rows] of Object.entries(s.lineageAwareness)){
  if(!owns(s.actors,a)||!object(rows))throw Error('invalid lineage bearer');
  for(const [id,r] of Object.entries(rows)){
   const c=inherited(s,a,id);
   if(!c||!object(r)||!at(s,r.revision))throw Error('invalid lineage record');
   for(const f of Object.values(learning))if(owns(r,f)&&(!factKnown(s,a,r[f])||!validBasis(r.evidence?.[f])))
    throw Error('unearned lineage knowledge');
   if(c.expression==='expressed'&&!r.last||r.practice&&[r.identification,r.instruction].includes(r.practice))throw Error('missing awakening or practice');
   if(!!r.identified!==!!r.identification||!!r.controlled!==!!r.practice||r.controlled&&(!r.identified||c.expression!=='expressed'))
    throw Error('unsupported lineage understanding');
   if(r.last){
    const x=r.last;
    if(x.roll===null&&(!integer(x.dc)||!integer(x.modifier)||x.modifier+1<x.dc&&x.modifier+20>=x.dc||
      (x.modifier+1>=x.dc)!==(x.outcome==='awakened')))throw Error('invalid certain awakening');
    if(x.route!=='deliberate'&&x.outcome==='awakened'&&x.roll===undefined)throw Error('missing awakening check');
    if(!at(s,x.revision)||x.revision>r.revision||x.route!==r.route||r.stirring!==(x.outcome==='stirring')||!['natural','stimulated','deliberate'].includes(x.route)||!validBasis(x.reason)||
      (x.outcome==='awakened')!==(c.expression==='expressed')||!['stirring','awakened'].includes(x.outcome)||
      (x.roll!=null&&(!integer(x.roll)||x.roll<1||x.roll>20||!integer(x.dc)||!integer(x.modifier)||
       (x.roll+x.modifier>=x.dc)!==(x.outcome==='awakened'))))throw Error('invalid awakening outcome');
   }
  }
 }
}
// One GM-only direction. A cue cannot write expression, transfer knowledge,
// pay for an invocation, or compel the actor to take the associated action.
export function judgeLineage(s,x){
 if(!object(x))throw Error('invalid lineage judgement');
 const {actorId:a,trait:id,kind,basis}=x,c=inherited(s,a,id),prev=row(s,a,id);
 if(!c||!validBasis(basis)||c.expression==='expressed'&&!prev)throw Error('invalid lineage judgement');
 const only=fields=>Object.keys(x).every(k=>['actorId','trait','kind','basis',...fields].includes(k));
 if(owns(learning,kind)){
  const f=learning[kind];
  if(!only(['fact'])||!factKnown(s,a,x.fact)||prev?.[f]||
    (kind==='control'&&(c.expression!=='expressed'||!prev?.identified||[prev.identification,prev.instruction].includes(x.fact)||!prev.last||prev.last.outcome!=='awakened'))||
    (kind==='instruction'&&c.expression!=='dormant'))throw Error('missing personal lineage evidence');
  recordAwareness(s,a,id,{revision:s.revision,[f]:x.fact,evidence:{...prev?.evidence,[f]:basis},
   ...(kind==='identify'?{identified:true}:kind==='control'?{controlled:true}:{})});
 }else{
  const {initiator=a,targetId,intent,adjustment=0}=x,location=s.actors[a].location;
  const cue={actorId:a,trait:id,initiator,targetId,intent,kind,adjustment,basis,location,revision:s.revision};
  checkCue(s,cue);
  if(!only(['targetId','intent','initiator','adjustment'])||c.expression!=='dormant'||
     s.targets[targetId].location!==location||s.actors[initiator].location!==location||
     initiator!==a&&kind==='natural'||adjustment&&['defer','stir'].includes(kind))throw Error('invalid local catalyst');
  s.lineageCues=[...(s.lineageCues??[]).filter(z=>z.actorId!==a||z.trait!==id),cue];
 }
 return {registered:{targets:[]},lineageJudgement:true};
}

// GM reviews are private and bounded to this batch. An NPC's experience
// doesn't become a public encounter or a discovery by a nearby player.
export function lineageChanges(s,since){
 const changes=[];
 for(const [actorId,all] of Object.entries(s.lineageAwareness??{})){
  for(const [trait,r] of Object.entries(all)){
   if(r.last?.revision>since)changes.push({actorId,trait,...r.last});
  }
 }
 return changes.sort((a,b)=>a.revision-b.revision);
}
