import {wonderActions as spatialActions} from './spatial-wonders.mjs';
import {wonderActions as learnedActions} from './learned-wonders.mjs';
import {sacredWonderCandidates} from './sacred-wonders.mjs';
import {genesisWonderCandidates} from './genesis-wonders.mjs';
import {controlKnown,identityKnown} from './lineage-awareness.mjs';
import {awakenKinds} from './lineage-awakening.mjs';
import {lineageAccess} from './native-lineage-effects.mjs';
import {lineageArchitecture,martialGift} from './martial-lineage.mjs';
import {identityView as divineIdentityView} from './godhood-identity.mjs';
import {targetsAt} from './validation-targets.mjs';
import {originKind} from './soul-origin.mjs';
import {bornSupreme} from './inheritance.mjs';
// Trusted continental training definitions; the existing native planners own
// every prerequisite, resource payment, awakening and evolution.
const sites={martial:'dravaryn-capital',soul:'valedorn-capital',arcane:'asteria-capital',runic:'asteria-capital',dimensional:'asteria-capital',transmutation:'elaris-capital',covenant:'elaris-capital',mysticism:'valedorn-capital',godhood:'divine-heavens'};
const kinds={...awakenKinds,godhood:'awaken-divine-trait'};
const evolution={martial:'evolve-constitution',soul:'evolve-soul-constitution',arcane:'evolve-arcane-trait',dimensional:'evolve-dimensional-trait',transmutation:'evolve-genesis-trait',covenant:'evolve-covenant-trait',mysticism:'evolve-mysticism-trait',godhood:'evolve-divine-trait'};
const own=(o,k)=>!!o&&Object.hasOwn(o,k);
const owners={martial:'martial',soul:'souls',arcane:'arcane',dimensional:'dimensional',transmutation:'transmutation',covenant:'covenant',mysticism:'mysticism',godhood:'divineFirmaments'};
// Expressed personal architecture belongs to the practitioner, not a venue.
// No dormant trait is disclosed; Runic retains its artifact-specific owner.
// Generate only the next actual native evolution, not a catalogue of future
// stages or a substitute for the existing proof and expenditure checks.
export function personalEvolutionCandidates(s,a){
 const actor=s.actors[a],out=[];
 if(!actor?.living?.health.hp)return out;
 for(const c of actor.living.development?.constitutions??[]){
  const key=c.nativeLaw.replace(/-v1$/,'');
  if(c.expression!=='expressed'||!own(owners,key)||!controlKnown(s,a,c.id))continue;
  const m=s[owners[key]]?.[a],l=(key==='godhood'?s.divineFirmamentLaws:s[key+'Laws'])?.[m?.law];
  if(!l?.groupedAptitude)continue;
  const d=(l.identity?.traits??l.traits)?.[c.id],stages=key==='martial'?lineageArchitecture(l,c.id)?.stages:d?.architecture?.stages??d?.stages;
  if(!stages?.length)continue;
  const earned=m.architecture?.[c.id]??m.evolutions?.[c.id]??0,step=(Array.isArray(earned)?earned.length:earned)+1,b=stages[step-1];
  if(!b)continue;
  const fields=key==='martial'?{step,cost:0,vitalCost:b.cost}:key==='soul'?{step,cost:0,su:b.su}:key==='arcane'?{step}:{stage:step};
  const p={law:m.law,kind:evolution[key],seconds:60,dc:8,subject:c.id,...fields};
  // Respect an existing ordinary local definition. A separate restricted
  // curriculum is not copied, nor does it prevent personal self-practice.
  if(targetsAt(s,actor.location,key).some(([,t])=>Object.keys(t).every(k=>['location','progress',key].includes(k))&&t[key]?.law===p.law&&t[key].kind===p.kind&&t[key].subject===p.subject&&(t[key].step??t[key].stage)===step))continue;
  out.push({key,target:{location:actor.location,progress:0,[key]:p}});
 }
 return out;
}
function opportunities(s,a){
 const entries=[];
 for(const c of s.actors[a]?.living?.development?.constitutions??[]){
  const system=c.nativeLaw.replace(/-v1$/,'');if(!own(sites,system))continue;
  const p=s.inheritancePools?.['continental-'+system],index=p?.traits.indexOf(c.id)??-1;if(index<0)continue;
  const law='foundation-'+system,registry=system==='godhood'?s.divineFirmamentLaws:s[system+'Laws'],l=registry?.[law],trait=(l?.identity?.traits??l?.traits)?.[c.id];
  if(!trait)continue;
  const location=sites[system];if(!s.world?.entities[location])continue;
  const base='heritage-'+system+'-'+index,extra=system==='martial'?{cost:0,vitalCost:0}:system==='soul'?{cost:0,su:0}:{};
  const add=(suffix,kind,fields,phase)=>entries.push({id:base+'-'+suffix,system,phase,c,target:{location,progress:0,[system]:{law,kind,seconds:60,dc:8,subject:c.id,...extra,...fields}}});
  add('awaken',kinds[system],{},'awaken');
  // Runic evolution requires a particular proven artifact, not a generic
  // training token. Leave it to actual artifact-specific opportunities.
  if(system==='runic')continue;
  const stages=system==='martial'?lineageArchitecture(l,c.id)?.stages:trait.architecture?.stages??trait.stages;
  for(const [i,b] of (stages??[]).entries()){
   const step=i+1,fields=system==='martial'?{step,vitalCost:b.cost}:system==='soul'?{step,su:b.su}:system==='arcane'?{step}:{stage:step};
   add('evolve-'+step,evolution[system],fields,'evolve');
  }
 }
 return entries;
}
export function inheritanceTrainingTargets(s,actors){
 const targets={};
 for(const a of actors)for(const e of opportunities(s,a))if(!own(s.targets,e.id))targets[e.id]=e.target;
 if(Object.keys(targets).length>100)throw Error('too many inheritance training opportunities');
 return targets;
}
// Only a currently feasible opportunity for this owner is surfaced. Dormant
// identity is not named. The numeric catalogue slot is not a public catalogue.
export function inheritanceTrainingView(s,a,prepare){
 const actor=s.actors[a],entries=opportunities(s,a).filter(e=>own(s.targets,e.id)&&s.targets[e.id][e.system]?.law===e.target[e.system].law&&s.targets[e.id][e.system]?.kind===e.target[e.system].kind&&s.targets[e.id][e.system]?.subject===e.c.id),seen=new Set(entries.map(e=>e.id));
 // Independently authored curricula do not require a continental venue.
 // Only actual disclosed local targets for the owner's own constitution
 // qualify. Native preparation still checks law, access, costs and proofs.
 for(const c of actor.living?.development?.constitutions??[]){
  const system=c.nativeLaw.replace(/-v1$/,'');
  if(!own(kinds,system)||!s.inheritanceCatalog?.[c.id])continue;
  for(const [id,t] of targetsAt(s,actor.location,system)){
   const p=t[system];if(seen.has(id)||own(t,'secret')||t.location!==actor.location||p?.subject!==c.id)continue;
   const phase=p.kind===kinds[system]?'awaken':p.kind===evolution[system]?'evolve':null;
   if(!phase)continue;
   entries.push({id,system,phase,c,target:t});seen.add(id);
  }
 }
 return entries.filter(e=>own(s.targets,e.id)&&!own(s.targets[e.id],'secret')&&actor.location===s.targets[e.id].location&&(e.phase==='awaken'?e.c.expression==='dormant':e.c.expression==='expressed')&&!prepare(e.id,'cultivate-'+e.system).reason).map(e=>({targetId:e.id,intent:'cultivate-'+e.system,system:e.system,kind:e.phase,label:e.phase==='awaken'?'Attempt constitution awakening':identityKnown(s,a,e.c.id)?'Develop '+s.inheritanceCatalog[e.c.id].name:'Develop a familiar ability'}));
}

// Personal, expressed abilities use the native owner's ordinary action law.
// No external target, source stock, artifact, partner or location-bound
// authority is manufactured. Native planners decide whether a gift is ready.
export function personalGiftCandidates(s,a){
 const actor=s.actors[a],out=[];
 if(!actor?.living?.health.hp)return out;
 out.push(...spatialActions(s,a),...learnedActions(s,a),...sacredWonderCandidates(s,a),...genesisWonderCandidates(s,a));
 const add=(key,m,kind,subject,fields)=>out.push({key,target:{location:actor.location,progress:0,[key]:{law:m.law,kind,subject,seconds:8,dc:8,...fields}}});
 // Personal paired anatomy: offer the next compatible pair for each
 // presently openable position, not a Cartesian catalogue of all pairs.
 // The native planner still decides eligibility, expenditure and outcome.
 const pairs=(key,m,l,kind,excluded,local=false)=>{
  const opened=new Set(m.open),eligible=Object.entries(l.positions).filter(([id,p])=>!excluded.includes(id)&&!opened.has(id)&&p.minimum<=m.proofs.length);
  for(const [id,p] of eligible){
   if(!p.requires.every(k=>opened.has(k)))continue;
   const next=eligible.find(([other,q])=>other!==id&&(!local||(p.axis??p.group)===(q.axis??q.group))&&q.requires.every(k=>k===id||opened.has(k)));
   if(next)add(key,m,kind,id,{other:next[0]});
  }
 };
 for(const c of actor.living.development?.constitutions??[]){
  if(!controlKnown(s,a,c.id))continue;
  // The native planners already recognise these congenital learning
  // abilities before expression or evolution. Discover the usable action,
  // not a future stage or a new inheritance. Soul's named personal
  // technique requires the practitioner's existing assessment.
  const innate=s.embodiedAscension===true&&bornSupreme(s,a,c.nativeLaw,c.id);
  if(innate&&c.nativeLaw==='arcane-v1'&&['myriad-element-origin','eyes-first-arcana'].includes(c.id)){
   const m=s.arcane?.[a],l=s.arcaneLaws?.[m?.law];
   if(l?.masteryGrowth&&m.circle>=0)for(const [subject,p] of Object.entries(s.arcaneSpells??{})){
    if(p.law!==m.law||!p.manual||!actor.knowledge.includes(p.manual))continue;
    const kind=c.id==='myriad-element-origin'?'study-constellation':'read-formula';
    const remaining=p.components.filter(k=>{const g=l.principles[k];return (kind==='study-constellation'?g.kind==='essence':g.kind!=='essence')&&g.minimum<=m.circle&&(m.study[k]??0)<g.study;});
    if(remaining.length>=2&&!Object.values(s.targets).some(t=>t.location===actor.location&&t.arcane?.law===m.law&&t.arcane.kind===kind&&t.arcane.subject===subject))add('arcane',m,kind,subject,{});
   }
   // This distinct innate action is available even before evolution.
   // The evolved branch below remains responsible for older law snapshots.
   if(l?.masteryGrowth)continue;
  }
  if(innate&&c.nativeLaw==='covenant-v1'&&c.id==='eyes-of-the-primordial-spirit'){
   const m=s.covenant?.[a],l=s.covenantLaws?.[m?.law];
   // Innate perception can resolve a dependent pair before expression.
   // Unlike a same-group batch, the second position may require the first.
   if(l?.groupedAptitude&&m.proofs.length){pairs('covenant',m,l,'align-nexus-pair',['core','sovereignty']);continue;}
  }
  if(innate&&c.nativeLaw==='runic-v1'&&c.id==='living-codex-of-creation'){
   const m=s.runic?.[a],l=s.runicLaws?.[m?.law];
   if(l?.masteryGrowth)for(const [subject,p] of Object.entries(s.runicPatterns??{})){
    if(p.law!==m.law||!p.manual||!actor.knowledge.includes(p.manual)||p.personal&&p.personal!==a||p.adapted)continue;
    const remaining=p.glyphs.filter(k=>l.glyphs[k].minimum<=m.order&&(m.study[k]??0)<l.glyphs[k].study);
    if(remaining.length>=2&&!Object.values(s.targets).some(t=>t.location===actor.location&&t.runic?.law===m.law&&t.runic.kind==='study-codex'&&t.runic.subject===subject))add('runic',m,'study-codex',subject,{});
   }
  }
  if(innate&&c.expression!=='expressed'&&c.nativeLaw==='soul-v1'&&c.id==='ten-thousand-minds'){
   const m=s.souls?.[a],l=s.soulLaws?.[m?.law],g=l?.traits[c.id]?.gift;
   if(m?.assessed&&l.refinementRequirements&&g?.kind==='minds'&&m.proofs.length>=1)add('soul',m,'parallel-contemplation',c.id,{su:g.su,cost:0});
  }
  if(c.expression!=='expressed')continue;
  if(c.nativeLaw==='martial-v1'){
   const m=s.martial?.[a],g=martialGift(s.martialLaws?.[m?.law],c.id);
   if(g)add('martial',m,'express-gift',c.id,{vitalCost:g.cost,cost:0});
  }else if(c.nativeLaw==='soul-v1'){
   const m=s.souls?.[a],l=s.soulLaws?.[m?.law],trait=l?.traits[c.id],g=trait?.gift;
   if(!g)continue;
   const act=(kind,su,fields={})=>add('soul',m,kind,c.id,{su,cost:0,...fields});
   if(['lotus','devour'].includes(g.kind))act(g.kind==='lotus'?'lotus-renewal':'devour-essence',g.su);
   if(g.kind==='minds')act('parallel-contemplation',g.su);
   if(g.kind==='archive')for(const fact of actor.knowledge.filter(k=>s.world?.facts[k]&&!m.archives?.[c.id]?.includes(k)))act('engrave-memory',g.su,{fact});
   if(originKind(g)){
    if(['boundless-astral','dream-sovereign'].includes(g.kind)){
     for(const fact of actor.knowledge.filter(k=>s.world?.facts[k]&&(g.kind!=='boundless-astral'||s.world.entities[s.world.facts[k].entityId]?.kind==='realm')))act('prepare-supreme-origin',g.su,{fact});
    }else act('prepare-supreme-origin',g.su);
   }
   if(l.refinementLaw&&trait.architecture?.law==='resonance-return'&&m.architecture?.[c.id]===2){
    act('attune-resonance-ward',12);act('discharge-resonance',4);
   }
  }else if(c.nativeLaw==='arcane-v1'){
   const m=s.arcane?.[a],l=s.arcaneLaws?.[m?.law];
   if(!l?.identity?.traits[c.id]?.architecture||m.architecture?.[c.id]!==2)continue;
   const proven=Object.entries(m.spells).filter(([,v])=>v.proven).map(([id])=>id);
   const manuals=Object.entries(s.arcaneSpells??{}).filter(([,v])=>v.law===m.law&&v.manual&&actor.knowledge.includes(v.manual));
   const action=(kind,subject,fields={})=>out.push({key:'arcane',target:{location:actor.location,progress:0,arcane:{law:m.law,kind,seconds:8,dc:8,...(subject!==undefined?{subject}:{}),...fields}}});
   if(c.id==='infinite-astral-mana-heart'){for(const subject of ['field','release','domain','world'])action('renew-manifestation',subject);if(s.embodiedAscension===true)for(const v of [m.middle?.sustained,m.middle?.parallelSustained])if(v?.until>s.time)action('renew-manifestation','sustained',{source:v.spell});}
   if(c.id==='heavens-perfect-circuit')for(const dest of proven.filter(id=>!m.middle?.refined?.includes(id))){
    const source=(m.middle?.refined??[]).find(id=>proven.includes(id)&&['form','essence'].every(kind=>s.arcaneSpells[id].components.some(k=>l.principles[k].kind===kind&&s.arcaneSpells[dest].components.includes(k))));
    if(source)action('transmit-circuit',dest,{source});
   }
   if(c.id==='myriad-element-origin'||c.id==='eyes-first-arcana')for(const [id] of manuals)action(c.id==='myriad-element-origin'?'study-constellation':'read-formula',id);
   if(c.id==='arcane-heritage-mana-architecture-heavenly')action('reclaim-field');
   if(c.id==='arcane-heritage-mana-architecture-divine')action('recenter-origin');
   if(c.id==='arcane-heritage-circulation-legendary')for(const [id,sp] of manuals)for(const source of sp.components.filter(k=>l.principles[k].kind==='essence'))action('flow-study',id,{source});
   if(c.id==='arcane-heritage-magical-control-legendary')for(const subject of new Set(proven.flatMap(id=>s.arcaneSpells[id].components.filter(k=>l.principles[k].kind==='essence'))))action('attune-essence',subject);
  }else if(c.nativeLaw==='transmutation-v1'&&c.id==='heart-of-unending-renewal'){
   const m=s.transmutation?.[a],l=s.transmutationLaws?.[m?.law];
   if(l?.identity?.traits[c.id])for(const amount of [1,2,3,4])add('transmutation',m,'renew-tissue',c.id,{amount});
  }else if(c.nativeLaw==='dimensional-v1'&&c.id==='origin-resonance-vessel'){
   const m=s.dimensional?.[a],l=s.dimensionalLaws?.[m?.law];
   if(l?.identity?.traits[c.id])for(const amount of [1,2,3,4])add('dimensional',m,'harmonize-resonance',c.id,{amount});
  }else if(c.nativeLaw==='dimensional-v1'){
   const m=s.dimensional?.[a],l=s.dimensionalLaws?.[m?.law],t=l?.identity?.traits[c.id],g=t?.gift??t?.family;
   if(!m||m.architecture?.[c.id]?.length!==2)continue;
   if(g==='lattice')pairs('dimensional',m,l,'align-lattice-pair',['nucleus-1'],!t.gift);
   if(g==='resonance'&&lineageAccess(s,a,'dimensional','harmonize'))add('dimensional',m,'harmonize-resonance',c.id,{amount:1});
   if(g==='authority'&&m.authority&&s.dimensionalAnchors[m.authority.anchor]?.location===actor.location)add('dimensional',m,'renew-spatial-authority',m.authority.anchor,{});
   if(g==='boundary'&&m.sanctuary&&s.dimensionalAnchors[m.sanctuary.anchor]?.location===actor.location)for(const amount of t.gift?[1,2]:[1])add('dimensional',m,'replenish-sanctuary',m.sanctuary.anchor,{amount});
   if(g==='anchoring')for(const subject of m.riftHistory??[]){
    const r=s.dimensionalRifts?.[subject];if(!r)continue;
    for(const [from,other] of [[r.from,r.to],[r.to,r.from]])if(s.dimensionalAnchors[from]?.location===actor.location&&m.anchors.includes(from)&&!m.anchors.includes(other))add('dimensional',m,'echo-attune',subject,{other});
   }
  }else if(c.nativeLaw==='transmutation-v1'){
   const m=s.transmutation?.[a],l=s.transmutationLaws?.[m?.law];
   const superior=l?.identity?.traits[c.id]?.gift==='architecture'&&m.evolutions?.[c.id]?.length>=1;
   if(superior||lineageAccess(s,a,'transmutation','align'))pairs('transmutation',m,l,'align-genesis-pair',['genesis-core','sanctuary-seed'],!superior);
  }else if(c.nativeLaw==='covenant-v1'){
   const m=s.covenant?.[a],l=s.covenantLaws?.[m?.law];
   const superior=l?.identity?.traits[c.id]?.gift==='perception'&&m.evolutions?.[c.id]?.length>=1;
   if(superior||lineageAccess(s,a,'covenant','align'))pairs('covenant',m,l,'align-nexus-pair',['core','sovereignty'],!superior);
  }else if(c.nativeLaw==='mysticism-v1'&&(c.id==='eyes-of-the-sacred-word'||lineageAccess(s,a,'mysticism','discern'))){
   const m=s.mysticism?.[a],l=s.mysticismLaws?.[m?.law];
   if(!l?.identity?.traits[c.id])continue;
   for(const [site,v] of Object.entries(s.mysticismSites??{}))if(v.law===m.law&&v.location===actor.location&&!actor.knowledge.includes(v.fact)&&(!m.patron||m.patron===v.patron))out.push({key:'mysticism',target:{location:actor.location,progress:0,mysticism:{law:m.law,kind:'discern-sanctum',site,seconds:8,dc:8}}});
  }else if(c.nativeLaw==='godhood-v1'){
   const m=s.divineFirmaments?.[a],l=s.divineFirmamentLaws?.[m?.law];
   if(!l?.identity?.traits[c.id])continue;
   // Read the native identity owner's actual unlocked anatomy. Generate
   // bounded batches only for this owner's expressed constitution.
   const v=divineIdentityView(s,a,m,l).inheritedArchitectures.find(x=>x.id===c.id);
   for(const [group,x] of Object.entries(v?.anatomy??{})){
    const amount=Math.min(64,x.available-x.opened,Math.floor(m.deu/10000));
    if(amount>0)add('godhood',m,'open-inherited-anatomy',c.id,{group,amount,seconds:Math.max(8,2*amount)});
   }
   if(c.id==='eyes-of-eternal-jurisdiction')for(const [subject,v] of Object.entries(s.divineDomains??{}))if(v.law===m.law&&v.location===actor.location&&!actor.knowledge.includes(v.fact))add('godhood',m,'discern-jurisdiction',subject,{});
  }
 }
 return out;
}
