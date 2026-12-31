import {controlKnown} from './lineage-awareness.mjs';
// Personal wonders use the bearer's existing state. No implicit initiations,
// new stores, copied spells, artifact owners or additional sources of essence.
const arcane={
 'arcane-heritage-mana-architecture-heavenly':['Moon-Tide Reversal','Open a channel and a junction, then hold mana in a stable circuit.','Spend two stability to draw a tide of mana into a depleted circuit.',v=>v.channel&&v.junction&&v.mana>0&&v.stable],
 'arcane-heritage-mana-architecture-divine':['Dawn Before the First Flame','Master a form and an essence and open an affinity.','Rekindle the circuit from its origin, even after stability reaches zero.',v=>v.form&&v.essence&&v.affinity],
 'infinite-astral-mana-heart':['Sidereal Perihelion','Prove a spell and open a second mana channel.','Draw an orbit of mana from the stars while below half capacity.',v=>v.proven&&v.channel>=2],
 'heavens-perfect-circuit':['Mirror of the Perfect Weave','Prove a spell and master a modifying principle.','Echo proven forms across every related unfinished weave.',v=>v.proven&&v.modifier],
 'myriad-element-origin':['Crown of Many Suns','Master two distinct essences and open an affinity.','Rehearse multiple unproven spells across different elements in a single chorus.',v=>v.essence>=2&&v.affinity],
 'eyes-first-arcana':['The Unwritten Diagram','Master a form and two modifiers, then prove a spell.','Read unfinished principles from known manuals, including a first glimpse of eligible diagrams.',v=>v.form&&v.modifier>=2&&v.proven],
 'world-devouring-mana-core':['Eclipse Banquet','Prove two spells and open two formations.','Devour your own live mana barrier for mana and circuit stability.',v=>v.proven>=2&&v.formation>=2]
};
const runic={
 'runic-heritage-glyph-comprehension-heavenly':['Script Written in Moonlight','Master a root and a modifier, then practise a pattern.','A mastered modifier casts its reflection across unfinished patterns carrying that mark.',v=>v.roots&&v.mods&&v.practised],
 'runic-heritage-glyph-comprehension-divine':['The First Alphabet','Master roots from two different families and demonstrate an inscription.','Let proven roots illuminate related root glyphs whose Order is within reach.',v=>v.families>=2&&v.proven],
 'runic-heritage-material-resonance-heavenly':['Silver Seam','Practise a pattern and demonstrate a piece you personally inscribed.','Bind small cracks in a local inscription by weaving mana through its original material.',v=>v.practised&&v.proven],
 'living-codex-of-creation':['Walking Library','Master three glyphs and practise two designs.','Unfold the studied pages of every known manual to practise eligible glyphs together.',v=>v.roots+v.mods>=3&&v.practised>=2],
 'origin-material-vessel':['Furnace of the Mother Vein','Demonstrate two pieces of your own workmanship on the same substrate.','Call a shared substrate into resonance and mend its whole local family.',v=>v.shared],
 'heavens-inscription-hand':['Skybrush Multiplicity','Demonstrate a modified inscription and master two modifiers.','Trace parallel drafts around a proven root without using a new plate.',v=>v.modified&&v.mods>=2],
 'infinite-resonance-network':['Constellation of Wicks','Prove a core-bearing inscription and another inscription.','Fan paid mana through the local cores you forged, divided across the circuit.',v=>v.cored&&v.proven>=2],
 'primordial-construct-matrix':['Artisan Without Hands','Demonstrate a compound pattern and master a modifier.','Animate the most worn working inscription to rebuild its surface and conduct a charge.',v=>v.compound&&v.mods],
 'first-architect-sigil':['Edict of the Keystone','Prove two distinct designs spanning at least two root families.','Unify the root and modifier studies of unfinished arrays using a live keystone.',v=>v.designs>=2&&v.families>=2]
};
const soul={
 'soul-heritage-origin-heavenly':['Mirror of Clear Water','Open three facets and begin perception study.','Turn coherence into lucid consciousness without crossing the surviving integrity of the soul.',v=>v.facet>=3&&v.perception],
 'soul-heritage-origin-divine':['Citadel Under Ash','Open four facets and retain at least ten soul units.','Reassemble a collapsed or faltering coherence shell, even at zero coherence.',v=>v.facet>=4&&v.su>=10],
 'soul-heritage-essence-heavenly':['Starwell Distillation','Gather six essence and open two facets.','Distil stored essence into a pulse of soul units.',v=>v.essence>=6&&v.facet>=2],
 'soul-heritage-essence-divine':['Ocean of Returning Names','Hold ten essence and open four facets.','Convert essence into both clarity and coherence across the damaged soul.',v=>v.essence>=10&&v.facet>=4],
 'eternal-lotus':['Petals After Winter','Gather eight essence and open a fifth facet.','Restore living integrity and consciousness together by flowering through a wound.',v=>v.essence>=8&&v.facet>=5],
 'unbroken-origin':['Knot Beyond Ruin','Open six facets while holding full integrity.','Suture integrity with coherence, keeping a final strand intact.',v=>v.facet>=6&&v.integrity===100],
 'heaven-devouring-core':['Mouth of the Void','Gather twelve essence and hold twelve soul units.','Consume essence to train the least complete accessible spiritual study.',v=>v.essence>=12&&v.su>=12],
 'ten-thousand-minds':['Council Behind the Brow','Open two channels and begin resonance study.','Split attention between unfinished studies and labour on each concurrently.',v=>v.channel>=2&&v.resonance],
 'eternal-archive':['Palace of Yesterday','Open four facets and personally learn three facts.','Replay memories of known facts to consolidate a current study and regain composure.',v=>v.facet>=4&&v.facts>=3],
 'eternal-eyes':['Sight Behind the Veil','Complete perception study and open a fifth facet.','Trace the unseen intervals of resonance or refinement from your own perception.',v=>v.perceived&&v.facet>=5],
 'sovereign-resonance-heart':['Throne of the Inner Bell','Open four channels and maintain at least ten soul units.','Sound a countertone to restore coherence and compress resonance study.',v=>v.channel>=4&&v.su>=10],
 'boundless-astral':['Return of the Astral Sail','Open three nodes and hold six essence.','Reel the mind home through its nodes to recover consciousness and spiritual reserves from essence.',v=>v.node>=3&&v.essence>=6],
 'myriad-incarnation':['Assembly of Other Selves','Open four anchors with ten essence in reserve.','Have the anchored selves reconstruct living identity and rehearse refinement together.',v=>v.anchor>=4&&v.essence>=10],
 'dream-sovereign':['A Thousand Nights in One','Reach full consciousness with five facets and four essence.','Trade a little waking clarity for a long dream of the next eligible exercise.',v=>v.consciousness===100&&v.facet>=5&&v.essence>=4],
 'beyond-cycle':['Circle Drawn Backward','Open six nodes and retain eight soul units.','Turn the last of a waning reserve back into circulation by sacrificing coherence.',v=>v.node>=6&&v.su>=8],
 'world-tree-origin':['Orchard of Spirit Roots','Open four nodes and hold eight essence.','Root a canopy through the nodes to rebuild coherence and replenish soul units from stored essence.',v=>v.node>=4&&v.essence>=8],
 'first-spirit-sovereign':['First Word of Command','Open five nodes and master resonance.','Command native refinement and restore lucid thought using invested essence.',v=>v.node>=5&&v.resonated]
};
const sets={arcane,runic,soul};
const council=(s,a)=>s.actors[a]?.living?.development?.constitutions??[];
const grade=id=>id.endsWith('-heavenly')?'heavenly':id.endsWith('-divine')?'divine':'supreme';
const model=(s,a,key)=>s[key==='soul'?'souls':key]?.[a];
const definition=(l,key,id)=>(key==='soul'?l?.traits:l?.identity?.traits)?.[id];
function pieces(s,a,m,local){
 const out=[];
 for(const [site,v] of Object.entries(s.runicArtifacts??{})){
  if(!v.proven||v.creator!==a)continue;
  const z=s.runicSites?.[site],p=s.runicPatterns?.[z?.pattern];
  if(!p||p.law!==m.law||local&&(v.owner!==a||!v.integrity||z.host||z.portable||z.location!==s.actors[a].location))continue;
  out.push({site,v,p,design:z.pattern});
 }
 return out.sort((x,y)=>x.site.localeCompare(y.site));
}
function evidence(s,a,key,m,l){
 const v={...m,facts:s.actors[a].knowledge?.length??0,mana:s.actors[a].mana,stable:m.stability>0};
 for(const k of ['channel','junction','affinity','formation','facet','node','anchor'])v[k]=(m.open??[]).filter(x=>x.startsWith(k+'-')).length;
 if(key==='soul'){
  v.perceived=l.perception>0&&m.perception>=l.perception;
  v.resonated=l.resonance>0&&m.resonance>=l.resonance;
 }else if(key==='arcane'){
  for(const k of ['essence','modifier','form'])v[k]=Object.entries(m.study??{}).filter(([id,n])=>l.principles[id]?.kind===k&&n>=l.principles[id].study).length;
  v.proven=Object.values(m.spells??{}).filter(x=>x.proven).length;
 }else{
  const work=pieces(s,a,m,false),known=Object.entries(m.study??{}).flatMap(([k,n])=>n>=l.glyphs[k]?.study?[l.glyphs[k]]:[]),roots=known.filter(g=>g.kind==='root');
  v.roots=roots.length;v.mods=known.length-v.roots;v.families=new Set(roots.map(g=>g.family)).size;
  v.practised=Object.values(m.patterns??{}).filter(x=>x>0).length;v.proven=work.length;v.designs=new Set(work.map(x=>x.design)).size;
  v.shared=new Set(work.map(x=>x.p.material)).size<work.length;
  v.cored=work.some(x=>x.p.core);
  v.modified=work.some(x=>x.p.glyphs.some(k=>l.glyphs[k].kind==='modifier'));
  v.compound=work.some(x=>x.p.glyphs.filter(k=>l.glyphs[k].kind==='root').length>=2);
 }
 return v;
}
function scaleOf(key,c,m){
 const rank=key==='soul'?m.proofs.length:key==='arcane'?m.circle:m.order;
 const stage=m.architecture?.[c.id]??0,depth=Array.isArray(stage)?stage.length:stage;
 const power=({heavenly:5,divine:7,supreme:9})[grade(c.id)]+Math.max(0,rank)+3*depth;
 return {rank,depth,power,percent:Math.min(45,8+power)};
}
function registered(s,key,c,l,t){
 const d=s.inheritanceCatalog?.[c.id];
 return !!t&&!!l?.groupedAptitude&&Object.hasOwn(sets,key)&&Object.hasOwn(sets[key],c.id)&&
  c.origin==='inherited'&&d?.grade===grade(c.id)&&d.lineage===c.lineage&&c.nativeLaw===key+'-v1'&&d.nativeLaw===c.nativeLaw;
}
export function wonder(s,a,key,c,m,l,t){
 if(!m||!registered(s,key,c,l,t))return;
 const [name,condition,ability,meets]=sets[key][c.id];
 return {name,condition,met:!!meets(evidence(s,a,key,m,l)),ability,scale:scaleOf(key,c,m)};
}
const kind=key=>'invoke-'+key+'-wonder';
const formula=(key,id)=>({kind:kind(key),subject:id,seconds:18,dc:8,...(key==='soul'?{cost:0,su:3}:{})});
export function validateWonder(l,key,p){
 const fixed=formula(key,p.subject);
 if(!Object.hasOwn(sets[key],p.subject)||!definition(l,key,p.subject)||!l.groupedAptitude||
  Object.keys(p).some(k=>k!=='law'&&!Object.hasOwn(fixed,k))||Object.entries(fixed).some(([k,value])=>p[k]!==value))throw Error('invalid personal wonder');
}
export function wonderActions(s,a){
 const actor=s.actors[a],out=[];
 if(!actor?.living?.health?.hp)return out;
 for(const c of council(s,a)){
  if(c.expression!=='expressed'||!controlKnown(s,a,c.id))continue;
  const key=c.nativeLaw.replace(/-v1$/,'');
  if(!Object.hasOwn(sets,key))continue;
  const m=model(s,a,key),l=s[key+'Laws']?.[m?.law];
  if(!m||!registered(s,key,c,l,definition(l,key,c.id)))continue;
  out.push({key,target:{location:actor.location,progress:0,[key]:{law:m.law,...formula(key,c.id)}}});
 }
 return out;
}

// Plans contain only the exact local changes the native owner will settle.
// In particular no extension accepts a caller's amount, cap, benefit or cost.
const fraction=(limit,percent)=>Math.ceil(limit*percent/100);
const ordered=o=>Object.keys(o).sort();
const credit=(list,id,current,required,percent)=>{
 const gain=Math.min(required-current-1,fraction(required,percent));
 if(gain>0)list.push({id,gain});
};
function arcaneEffect(s,a,m,l,id,scale,bounds){
 const {percent,power}=scale,actor=s.actors[a],room=bounds.cap-actor.mana,
  mana=Math.min(room,fraction(bounds.cap,percent)),stability=Math.min(l.stability-m.stability,fraction(l.stability,percent));
 if(id==='arcane-heritage-mana-architecture-heavenly')return m.stability>2&&mana>0?{mana,stability:-2}:null;
 if(id==='arcane-heritage-mana-architecture-divine')return stability>0?{stability}:null;
 if(id==='infinite-astral-mana-heart')return room*2>=bounds.cap&&mana>0?{mana}:null;
 if(id==='world-devouring-mana-core'){
  if(!m.barrier?.remaining||m.barrier.until<s.time+18||!mana&&!stability)return;
  const budget=Math.min(m.barrier.remaining,power*power),rebuilt=Math.min(stability,Math.ceil(budget/4));
  return {consumeBarrier:true,stability:rebuilt,mana:Math.min(mana,budget-rebuilt)};
 }
 if(id==='eyes-first-arcana'){
  const known=new Set(actor.knowledge),principles=new Set(),study=[];
  for(const sp of Object.values(s.arcaneSpells??{}))if(sp.law===m.law&&sp.manual&&known.has(sp.manual))for(const k of sp.components)principles.add(k);
  for(const k of [...principles].sort()){
   const d=l.principles[k];
   if(d.minimum<=m.circle)credit(study,k,m.study[k]??0,d.study,percent);
   if(study.length>=1+Math.floor(power/5))break;
  }
  return study.length?{study}:null;
 }
 const forms=new Set(),essences=new Set(),spells=[];
 for(const k of ordered(m.spells))if(m.spells[k].proven)for(const j of s.arcaneSpells[k].components)if(l.principles[j].kind==='form')forms.add(j);
 for(const k of ordered(m.spells)){
  const sp=s.arcaneSpells[k],v=m.spells[k];
  if(v.proven||!bounds.usable(sp))continue;
  let essence;
  if(id==='heavens-perfect-circuit'){
   if(!sp.components.some(j=>forms.has(j)))continue;
  }else{
   essence=sp.components.find(j=>l.principles[j].kind==='essence'&&!essences.has(j));
   if(!essence)continue;
  }
  const n=spells.length;
  credit(spells,k,v.practice,bounds.practice(sp),percent);
  if(spells.length>n&&essence)essences.add(essence);
 }
 return spells.length?{spells}:null;
}
function soulEffect(s,a,m,id,{percent,power},b){
 const charge=(n)=>Math.min(b.cap-m.su,fraction(b.cap,n)),
  steady=Math.min(b.max-m.coherence,fraction(b.max,percent)),mend=Math.min(100-m.integrity,percent),
  lucid=Math.max(0,Math.min(m.integrity-m.consciousness,percent));
 const study=[],subjects=['perception','resonance','refinement'].filter(k=>b.available(k)&&m[k]+1<b.required(k));
 function train(subject,rate=percent){
  if(subject&&subjects.includes(subject))credit(study,subject,m[subject],b.required(subject),rate);
 }
 const whole=()=>({integrity:mend,consciousness:Math.max(0,Math.min(m.integrity+mend-m.consciousness,percent))});
 let effect;
 switch(id){
  case 'soul-heritage-origin-heavenly':
   if(m.coherence>3&&lucid)effect={coherence:-3,consciousness:lucid};break;
  case 'soul-heritage-origin-divine':
   if(m.coherence*2<=b.max)effect={coherence:Math.min(b.max-m.coherence,steady*2)};break;
  case 'soul-heritage-essence-heavenly':
   if(charge(percent)>3)effect={essence:-2,su:charge(percent)};break;
  case 'soul-heritage-essence-divine':
   if(lucid||steady)effect={essence:-2,consciousness:lucid,coherence:steady};break;
  case 'eternal-lotus':
   if(mend||lucid)effect={essence:-3,...whole()};break;
  case 'unbroken-origin':
   if(mend&&m.coherence>5)effect={coherence:-5,integrity:mend};break;
  case 'heaven-devouring-core':
   train(subjects.sort((x,y)=>m[x]/b.required(x)-m[y]/b.required(y))[0],percent+8);
   if(study.length)effect={essence:-3,study};break;
  case 'ten-thousand-minds':
   for(const k of subjects)train(k,Math.ceil(percent*2/3));
   if(study.length)effect={study};break;
  case 'eternal-archive':{
   const memories=s.actors[a].knowledge.length;
   if(!memories)break;
   train(subjects[0],percent+Math.min(10,memories));
   if(study.length||steady)effect={coherence:Math.min(steady,memories*power),study};break;
  }
  case 'eternal-eyes':
   train('resonance');train('refinement');
   if(study.length)effect={study};break;
  case 'sovereign-resonance-heart':
   train('resonance');
   if(study.length||steady)effect={coherence:steady,study};break;
  case 'boundless-astral':
   if(lucid||charge(percent)>3)effect={essence:-2,consciousness:lucid,su:charge(percent)};break;
  case 'myriad-incarnation':
   train('refinement');
   if(study.length||mend||lucid)effect={essence:-4,...whole(),study};break;
  case 'dream-sovereign':
   train(subjects[0],percent+10);
   if(study.length&&m.consciousness>3)effect={consciousness:-3,study};break;
  case 'beyond-cycle':
   if(m.su*2<=b.cap&&m.coherence>4&&charge(percent)>3)effect={coherence:-4,su:charge(percent)};break;
  case 'world-tree-origin':
   if(steady||charge(percent)>3)effect={essence:-3,coherence:steady,su:charge(percent)};break;
  case 'first-spirit-sovereign':
   train('refinement',percent+Math.min(10,m.authority));
   if(study.length||lucid)effect={essence:-2,consciousness:lucid,study};break;
 }
 if(effect&&m.essence+(effect.essence??0)>=0)return effect;
}
function runicEffect(s,a,m,l,id,{power,percent},b){
 const work=pieces(s,a,m,true).filter(x=>b.usable(x.p)),patterns=[],study=[],artifacts=[];
 const glyphs=(p,kind)=>p.glyphs.filter(k=>l.glyphs[k].kind===kind);
 const owned=work.flatMap(x=>glyphs(x.p,'root'));
 const proposed=ordered(m.patterns).filter(k=>b.usable(s.runicPatterns[k]));
 if(['runic-heritage-glyph-comprehension-heavenly','heavens-inscription-hand','first-architect-sigil'].includes(id)){
  const lunar=id.startsWith('runic-'),seat=id==='first-architect-sigil';
  for(const k of proposed){
   const p=s.runicPatterns[k],mods=glyphs(p,'modifier'),root=glyphs(p,'root');
   if(lunar?!mods.length:!root.some(x=>owned.includes(x)))continue;
   if(seat&&(!mods.length||root.length<2))continue;
   credit(patterns,k,m.patterns[k],b.practice(p),seat?percent+10:percent);
  }
  if(seat&&owned.length){
   const marks=new Set(work.flatMap(x=>glyphs(x.p,'modifier').map(k=>l.glyphs[k].family)));
   for(const k of ordered(m.study)){
    const g=l.glyphs[k];
    if(g.minimum<=m.order&&marks.has(g.family))credit(study,k,m.study[k],g.study,percent);
   }
  }
  return patterns.length||study.length?{patterns,study}:null;
 }
 if(id==='living-codex-of-creation'||id==='runic-heritage-glyph-comprehension-divine'){
  const candidates=new Set();
  if(id==='living-codex-of-creation'){
   for(const p of Object.values(s.runicPatterns??{}))if(p.law===m.law&&p.manual&&(!p.personal||p.personal===a)&&s.actors[a].knowledge.includes(p.manual))for(const k of p.glyphs)candidates.add(k);
  }else{
   const families=new Set(owned.map(k=>l.glyphs[k].family));
   for(const [k,g] of Object.entries(l.glyphs))if(g.kind==='root'&&families.has(g.family))candidates.add(k);
  }
  for(const k of [...candidates].sort()){
   const g=l.glyphs[k];
   if(g.minimum<=m.order)credit(study,k,m.study[k]??0,g.study,percent);
   if(study.length>=1+Math.floor(power/3))break;
  }
  return study.length?{study}:null;
 }
 const integrity=x=>l.materials[x.p.material].durability;
 const worn=work.filter(x=>x.v.integrity<integrity(x)).sort((x,y)=>x.v.integrity/integrity(x)-y.v.integrity/integrity(y));
 if(id==='infinite-resonance-network'){
  // Distribute a single paid pulse. Never exceed a core's own per-second
  // throughput, stored capacity, or the common mana budget.
  let remaining=power*2;
  const cores=work.filter(x=>x.p.core&&x.v.charge<b.core(x.p));
  for(const [i,x] of cores.entries()){
   const charge=Math.min(Math.ceil(remaining/(cores.length-i)),b.core(x.p)-x.v.charge,l.cores[x.p.core].throughput*18);
   if(charge>0){artifacts.push({site:x.site,charge});remaining-=charge;}
  }
 }else{
  const chorus=id==='origin-material-vessel',awaken=id==='primordial-construct-matrix';
  for(const x of worn){
   if(chorus&&x.p.material!==worn[0].p.material)continue;
   const restore=Math.min(integrity(x)-x.v.integrity,fraction(integrity(x),percent));
   const charge=awaken&&x.p.core?Math.max(0,Math.min(power,b.core(x.p)-x.v.charge,l.cores[x.p.core].throughput*18)):0;
   artifacts.push({site:x.site,integrity:restore,charge});
   if(!chorus||artifacts.length>=Math.ceil(power/3))break;
  }
 }
 return artifacts.length?{artifacts}:null;
}
export function prepareWonder(s,a,key,p,m,l,modifier,bounds){
 const c=council(s,a).find(x=>x.id===p.subject&&x.nativeLaw===key+'-v1'),t=definition(l,key,p.subject);
 const bad={reason:key+'-capability'};
 if(c?.expression!=='expressed'||!controlKnown(s,a,c.id)||!registered(s,key,c,l,t)||m.law!==p.law||!s.actors[a].living.health.hp)return bad;
 try{validateWonder(l,key,p);}catch{return bad;}
 const scale=scaleOf(key,c,m);
 if(scale.rank<t.minimum)return bad;
 if(key==='arcane'&&!m.stability&&p.subject!=='arcane-heritage-mana-architecture-divine')return bad;
 if(key==='soul'){
  if(!m.integrity||!m.consciousness||!m.coherence&&p.subject!=='soul-heritage-origin-divine')return bad;
  if(m.su<p.su)return {reason:'soul-units'};
 }
 const effect=key==='arcane'?arcaneEffect(s,a,m,l,c.id,scale,bounds):key==='soul'?soulEffect(s,a,m,c.id,scale,bounds):runicEffect(s,a,m,l,c.id,scale,bounds);
 if(!effect)return bad;
 const cost=key==='soul'?0:key==='arcane'?c.id==='infinite-astral-mana-heart'||effect.mana?0:4:
  4+(effect.artifacts??[]).reduce((n,x)=>n+(x.charge??0),0);
 return {p,gain:0,...(key==='runic'?{consume:[]}:{}),modifier,action:{cost,seconds:p.seconds,dc:p.dc},
  wonder:{name:sets[key][c.id][0],scale,effect}};
}
export function applyWonder(s,a,key,m,{p,wonder},success){
 const d=success?wonder.effect:{};
 if(key==='soul')m.su-=p.su;
 if(success){
  if(d.mana)s.actors[a].mana+=d.mana;
  if(d.consumeBarrier)delete m.barrier;
  for(const k of ['stability','coherence','integrity','consciousness','essence','su'])if(d[k])m[k]+=d[k];
  for(const {id,gain} of d.study??[]){
   if(key==='soul')m[id]+=gain;
   else m.study[id]=(m.study[id]??0)+gain;
  }
  for(const {id,gain} of d.spells??[])m.spells[id].practice+=gain;
  for(const {id,gain} of d.patterns??[])m.patterns[id]+=gain;
  for(const x of d.artifacts??[]){
   const v=s.runicArtifacts[x.site];
   if(x.integrity)v.integrity+=x.integrity;
   if(x.charge)v.charge+=x.charge;
  }
 }
 return {kind:p.kind,success,wonder:{name:wonder.name,scale:wonder.scale,...(success?{effect:d}:{})},
  ...(key==='soul'?{suDelta:(d.su??0)-p.su,essenceDelta:d.essence??0}:{}),
  ...(key==='runic'?{order:m.order,consumed:[]}:{} )};
}
