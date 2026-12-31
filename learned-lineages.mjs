import {responseGrowth} from './inherited-might.mjs';
// Use only a confirmed congenital lineage in the current native law. There
// is no second earned-state ledger. Legacy worlds keep the records they loaded.
const grades=['common','uncommon','rare','exceptional','legendary','heavenly','divine'];
const owners={arcane:'arcane',soul:'souls',runic:'runic'};
const soulBranches={
 origin:'origin-architecture',essence:'essence-architecture',resonance:'resonance-control',
 perception:'spiritual-perception',cognition:'cognitive-integration',adaptation:'spiritual-adaptation',
 independence:'spiritual-independence',authority:'authority-potential',innovation:'spiritual-innovation'
};
function source(s,a,path,c){
 const d=s.inheritanceCatalog?.[c.id],nativeLaw=path+'-v1';
 if(!d||d.nativeLaw!==nativeLaw||c.nativeLaw!==nativeLaw||d.lineage!==c.lineage||
  c.origin!=='inherited'||!['dormant','expressed'].includes(c.expression))return;
 const tier=grades.indexOf(d.grade)+1;
 const m=s[owners[path]]?.[a],l=m&&s[path+'Laws']?.[m.law];
 if(!tier||!l?.groupedAptitude||!d.lineage?.startsWith(path+'-line-'))return;
 const key=d.lineage.slice(path.length+6),family=path==='soul'?soulBranches[key]:key;
 const t=path==='soul'?l.traits?.[c.id]:l.identity?.traits?.[c.id];
 if(!t||!family||c.id!==path+'-heritage-'+key+'-'+d.grade||
   !(path==='runic'?t.family===family:t.specialties?.[family]>0))return;
 const expressed=c.expression==='expressed',record=m.architecture?.[c.id];
 const stage=expressed&&t.architecture?(Array.isArray(record)?record.length:record??0):0;
 return {family,tier,stage,expressed,staged:!!t.architecture};
}
function strength(s,a,path,family,active){
 let best=0;
 for(const c of s.actors[a]?.living?.development?.constitutions??[]){
  const value=source(s,a,path,c);
  if(value?.family!==family||active&&!value.expressed)continue;
  const growth=active&&value.tier>=3?responseGrowth(s,a,path,c):0;
  best=Math.max(best,active?value.tier+value.stage+growth:value.tier);
 }
 return best;
}
export function learnedStage(s,a,path,family){
 let best=0;
 for(const c of s.actors[a]?.living?.development?.constitutions??[]){
  const value=source(s,a,path,c);
  if(value?.family===family)best=Math.max(best,value.stage);
 }
 return best;
}
// Congenital control assists a native check, even on an unsuccessful
// attempt. No name, observation, awakening or earned stage is published.
export function lineageControl(s,a,path,family){
 const n=strength(s,a,path,family,false);
 return n>=4?2:n?1:0;
}
const expressions={
 arcane:{
  'mana-architecture':'Opening a channel or junction can steady a damaged circuit.',
  circulation:'Circulating at low stability brings a faltering circuit back into rhythm.',
  'magical-control':'Proving a spell steadies an unstable circuit.',
  affinity:'A proven spell with the same essence gives a new weave a head start.',
  comprehension:'Completing a principle carries insight into another unfinished principle of the same kind.',
  innovation:'A proven spell of another essence can supply a familiar structure for a new weave.',
  resilience:'A failed ordinary spell proof cannot collapse the last point of stability.'
 },
 soul:{
  'origin-architecture':'Opening a facet reinforces strained coherence.',
  'essence-architecture':'Opening a node with stored essence steadies the soul.',
  'resonance-control':'A new channel trains an unfinished resonance exercise.',
  'spiritual-perception':'Opening a facet sharpens an unfinished perception exercise.',
  'cognitive-integration':'Opening an anchor settles strained coherence while the mind remains clear.',
  'spiritual-adaptation':'Stabilisation during injury binds more of the fracture.'
 },
 runic:{
  'glyph-comprehension':'Draft a familiar root from an earlier proven inscription.',
  'inscription-control':'Reproduce a modifier from a proven pattern while drafting.',
  'material-resonance':'Preserve the surface of personally made, proven local inscriptions.',
  'energy-circulation':'Charge a personally made, proven core with less overhead within its throughput.',
  'array-architecture':'A linked array reduces wear on its matched donor.',
  'construct-design':'A proven construct carries its creator’s design control into independent operation.',
  authority:'A personally forged seat of authority needs less additional charge.'
 }
};
const first={
 'mana-architecture':'Advancing a circle can also settle the circuit.',
 circulation:'Regulate ordinary circulation before severe instability, up to three quarters of full stability.',
 'magical-control':'Attuning a field also steadies the circuit.',
 'origin-architecture':'Anchors now also reinforce coherence.',
 'essence-architecture':'Transformations that spend essence also steady the soul.',
 'resonance-control':'Finished resonance work can carry channel insight into an ongoing refinement.',
 'glyph-comprehension':'A proven root of the same family can guide a draft.',
 'inscription-control':'A proven modifier of the same family can guide a draft.',
 'material-resonance':'Repair more of the maker’s own proven inscription per paid service.',
 'energy-circulation':'The charging rhythm extends to other proven cores in the artisan’s possession.'
};
const second={
 'arcane-heritage-mana-architecture-legendary':'Circulation converts part of its yield to stability.',
 'arcane-heritage-mana-architecture-heavenly':'Reclaim mana from a live local field by ending it.',
 'arcane-heritage-mana-architecture-divine':'Recenter a damaged origin with mana.',
 'arcane-heritage-circulation-legendary':'Combine study of a known manual with circulation.',
 'arcane-heritage-magical-control-legendary':'Attune to an essence demonstrated in a proven spell.',
 'soul-heritage-origin-legendary':'Opening a veil can replenish strained coherence from the expanded origin.',
 'soul-heritage-origin-heavenly':'Stabilisation can convert essence to consciousness.',
 'soul-heritage-origin-divine':'Spend available soul units to catch nonlethal overflow.',
 'soul-heritage-essence-legendary':'Opening an anchor can now draw on the enlarged reservoir.',
 'soul-heritage-essence-heavenly':'Assimilate newly gathered essence into soul units.',
 'soul-heritage-essence-divine':'Meditate to turn essence into coherence.',
 'soul-heritage-resonance-legendary':'Reduce the cost of nonphysical access without a soul form.',
 'runic-heritage-glyph-comprehension-legendary':'Study a root directly through a known manual.',
 'runic-heritage-glyph-comprehension-heavenly':'Study a modifier directly through a known manual.',
 'runic-heritage-glyph-comprehension-divine':'Master one eligible glyph from a known manual.',
 'runic-heritage-material-resonance-legendary':'Greater restoration from repair materials.',
 'runic-heritage-material-resonance-heavenly':'Repair with less mana.',
 'runic-heritage-inscription-control-legendary':'Accelerate practice with modified designs.',
 'runic-heritage-energy-circulation-legendary':'Reduce mana for a direct single-root inscription.'
};
// Private GM lookup. Never merge this into public identity or observation.
export function learnedLineageGuide(s,a,id){
 const c=s.actors[a]?.living?.development?.constitutions?.find(c=>c.id===id);
 const path=c?.nativeLaw?.split('-')[0];
 if(!Object.hasOwn(owners,path))return;
 const value=source(s,a,path,c);
 if(!value)return;
 const {family,tier,stage}=value;
 return {family,stage,innate:'+'+(tier>=4?2:1)+' on matching native checks',
  ...(value.staged?{first:first[family],second:second[id]}:{}),
  expression:tier>=3?expressions[path][family]:'Awakened native speciality in '+family+'.'};
}

// A new weave can draw on an already proven method. This never supplies
// a missing principle, a spell, a completed practice bar or a proof.
export function familiarWeave(s,a,l,m,spell,required){
 const affinity=strength(s,a,'arcane','affinity',true),innovation=strength(s,a,'arcane','innovation',true);
 if(Math.max(affinity,innovation)<3)return 0;
 let credit=0;
 for(const [key,v] of Object.entries(m.spells)){
  if(!v.proven)continue;
  const prior=s.arcaneSpells[key];
  if(prior?.law!==m.law)continue;
  const common=spell.components.filter(k=>prior.components.includes(k));
  const same=common.some(k=>l.principles[k].kind==='essence');
  if(same&&affinity>=3)credit=Math.max(credit,affinity);
  if(!same&&common.length&&innovation>=3)credit=Math.max(credit,innovation);
 }
 return Math.min(required-1,Math.floor(required*Math.min(20,credit*3)/100));
}
export function stabilisingFlow(s,a,m,l,kind,gain){
 if(kind!=='circulate'||gain<5||m.stability*4>l.stability*3)return 0;
 if(m.stability*2>l.stability&&!learnedStage(s,a,'arcane','circulation'))return 0;
 const n=strength(s,a,'arcane','circulation',true);
 return Math.min(l.stability-m.stability,Math.floor((gain-1)/4),Math.floor(n/3));
}
export function arcaneResponse(s,a,l,m,p,gain,success,intensive){
 const level=f=>strength(s,a,'arcane',f,true);
 if(!success){
  if(!intensive&&p.kind==='prove-spell'&&!m.stability&&level('resilience')>=3)m.stability=1;
  return;
 }
 let force=0;
 if(p.kind==='open-structure'&&/^(channel|junction)-/.test(p.subject))force=level('mana-architecture');
 if(p.kind==='advance-circle'&&learnedStage(s,a,'arcane','mana-architecture'))force=level('mana-architecture');
 if(p.kind==='attune-field'&&learnedStage(s,a,'arcane','magical-control'))force=level('magical-control');
 if(p.kind==='prove-spell')force=level('magical-control');
 if(force>=3)m.stability=Math.min(l.stability,m.stability+Math.floor(force/3));
 if(p.kind==='study-principle'&&m.study[p.subject]===l.principles[p.subject].study){
  const n=level('comprehension');
  if(n<3)return;
  const other=Object.keys(m.study).sort().find(k=>m.study[k]>0&&m.study[k]<l.principles[k].study-1&&
   l.principles[k].kind===l.principles[p.subject].kind&&l.principles[k].minimum<=m.circle);
  if(!other)return;
  const insight=Math.min(l.principles[other].study-1-m.study[other],Math.ceil(l.principles[p.subject].study*n/100));
  m.study[other]+=insight;
  return {parallelStudy:{subject:other,studyDelta:insight}};
 }
}
export function soulStabilisation(s,a,m){
 if(m.integrity===100&&m.consciousness===100)return 1;
 const n=strength(s,a,'soul','spiritual-adaptation',true);
 return n>=3?1+n/10:1;
}
export function soulResponse(s,a,m,p,max,required,transformationCost){
 const level=f=>strength(s,a,'soul',f,true);
 let force=0,subject,study=0;
 if(p.kind==='open-structure'){
  if(p.subject.startsWith('facet-')){
   force=level('origin-architecture');
   subject='perception';study=level('spiritual-perception');
  }
  if(p.subject.startsWith('node-')&&m.essence>0)force=level('essence-architecture');
  if(p.subject.startsWith('anchor-')){
   if(learnedStage(s,a,'soul','origin-architecture'))force=level('origin-architecture');
   if(m.essence>0&&learnedStage(s,a,'soul','essence-architecture')===2)force=Math.max(force,level('essence-architecture'));
  }
  if(p.subject.startsWith('veil-')&&learnedStage(s,a,'soul','origin-architecture')===2)force=level('origin-architecture');
  if(p.subject.startsWith('channel-')){
   subject='resonance';study=level('resonance-control');
   if(study&&m.resonance>=required('resonance')&&learnedStage(s,a,'soul','resonance-control'))subject='refinement';
  }
 }
 if(transformationCost>0&&learnedStage(s,a,'soul','essence-architecture'))force=level('essence-architecture');
 if(p.kind==='open-structure'&&p.subject.startsWith('anchor-')&&m.consciousness===m.integrity)force=Math.max(force,level('cognitive-integration'));
 if(force>=3)m.coherence=Math.min(max,m.coherence+Math.floor(force/3));
 // Only carry existing work. In particular, never start a locked study.
 if(study>=3&&m[subject]>0){
  const insight=Math.min(required(subject)-1-m[subject],Math.floor(study/3));
  if(insight>0){m[subject]+=insight;return {parallelStudy:{subject,studyDelta:insight}};}
 }
}

// A draft must still have lawful access, glyph study and material. Matching
// roots or modifiers transfer practice only from the maker's own proven work.
export function familiarDraft(s,a,l,m,pattern,required){
 const roots=strength(s,a,'runic','glyph-comprehension',true);
 const modifiers=strength(s,a,'runic','inscription-control',true);
 if(Math.max(roots,modifiers)<3)return 0;
 const broaden={root:learnedStage(s,a,'runic','glyph-comprehension'),modifier:learnedStage(s,a,'runic','inscription-control')};
 let credit=0;
 for(const [site,v] of Object.entries(s.runicArtifacts??{})){
  if(v.creator!==a||!v.proven)continue;
  const prior=s.runicPatterns[s.runicSites[site].pattern];
  if(prior.law!==m.law)continue;
  for(const k of pattern.glyphs){
   const g=l.glyphs[k];
   if(!prior.glyphs.includes(k)&&!(broaden[g.kind]&&prior.glyphs.some(x=>l.glyphs[x].kind===g.kind&&l.glyphs[x].family===g.family)))continue;
   const n=l.glyphs[k].kind==='root'?roots:modifiers;
   if(n>=3)credit=Math.max(credit,n);
  }
 }
 return Math.min(required-1,Math.floor(required*Math.min(20,credit*3)/100));
}
export function runicFunction(s,a,family){
 const n=strength(s,a,'runic',family,true);
 return n<3?0:1+Math.floor((n-3)/3);
}
