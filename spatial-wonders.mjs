import {identityKnown,controlKnown} from './lineage-awareness.mjs';
import {restoreStamina} from './physical-health.mjs';
// Paid actions, native tissues, useful lattice positions and actual contacts
// are the sources. No additional rank, practice meter or staged save rewrite.
const body={
 'heritage-bone-heavenly':['Pillar of the Firmament','Prove Bone Forging over fully refined tendons',x=>x.proved('bone')&&x.full('tendon'),'With uninjured footing, ground part of a kinetic blow and divert the load away from your bones. Your skeleton already resists impact while dormant.'],
 'heritage-bone-divine':['Mountain Drinks the Avalanche','Finish all bone conditioning and prove marrow',x=>x.full('bone')&&x.proved('marrow'),'Turn environmental pressure or falling weight into stamina through the living mountain frame.'],
 'heritage-marrow-heavenly':['River of the Seven Stars','Prove marrow and fully condition bone and marrow',x=>x.proved('marrow')&&x.full('bone')&&x.full('marrow'),'Successful circulation carries a healing pulse through the blood. Structural injuries remain.'],
 'heritage-marrow-divine':['Sun Beneath the Skin','Complete marrow conditioning and prove the organs',x=>x.full('marrow')&&x.proved('organ'),'Feed environmental exposure into a solar mantle and regenerate existing tissue from the heat.'],
 'heritage-breath-heavenly':['Typhoon Lung','Prove the organs after fully tempering both flesh and marrow',x=>x.proved('organ')&&x.full('flesh')&&x.full('marrow'),'Breathe hostile magic into a vortex that restores stamina.'],
 'heritage-breath-divine':['Breath Before Creation','Finish every tissue and demonstrate organ control',x=>x.proved('organ')&&x.complete,'Convert pressure on the spirit into a mantle of returning breath and reinforce the organs against injury.'],
 'heritage-tendon-heavenly':['Silk Lightning','Prove both tendon and flesh at full conditioning',x=>x.proved('tendon')&&x.proved('flesh')&&x.full('tendon')&&x.full('flesh'),'Coil a glancing kinetic impact into a burst of stamina while the limbs are mobile.'],
 'primordial-heavenly-war-body':['Red Star Furnace','Awaken Vital Force and open a foundation gate',x=>x.awake&&x.open('gate-foundation-1'),'Reinforcing a wounded body kindles a second wind that recovers lost health and stamina.'],
 'nine-heavenly-dantian':['Orbit of Nine Moons','Open nine primary meridians with Vital Force remaining',x=>x.awake&&x.count('meridian-primary')>=9&&x.fuel,'When a new chamber forms, its first orbit captures spatial pressure as usable Vital Force.'],
 'eternal-phoenix-marrow':['Ashes Remember Spring','Circulate to hold at least eighteen Vital Force with fully conditioned marrow',x=>x.awake&&x.full('marrow')&&x.vital>=18,'Each successful phoenix renewal sends a second current through exhausted limbs and restores more wounded flesh.'],
 'world-bearing-titan-body':['Shoulders of Atlas','Open the first skeletal meridian and first foundation gate',x=>x.open('meridian-skeletal-1')&&x.open('gate-foundation-1'),'Become a living buttress against crushing pressure, grounding heavier kinetic blows through a stable stance.'],
 'thousandfold-heavenly-meridian':['Thousand Tributaries','Refine two primary meridians and open an extraordinary one',x=>x.refined('primary',1)&&x.refined('primary',2)&&x.open('meridian-extraordinary-1'),'A paid channel refinement sends a fraction of its work down other already opened channels.'],
 'eyes-of-martial-origin':['Source in the Mirror','Assess your aptitudes and refine the first primary meridian',x=>x.awake&&x.assessed&&x.refined('primary',1),'Studying a movement reveals the common form in another known art already under study.'],
 'void-emperor-physique':['Empty Emperor’s Maw','Refine the first extraordinary meridian and hold Vital Force',x=>x.refined('extraordinary',1)&&x.fuel,'Unravel spiritual damage into stamina, while your void mantle continues to absorb magic.'],
 'heavens-unbroken-body':['Seamless Golden Bell','Open the first two organ meridians and assess the body',x=>x.open('meridian-organ-1')&&x.open('meridian-organ-2')&&x.assessed,'Turn a magical injury into a ringing shock, sparing the structure when the remaining wound is survivable.'],
 'myriad-weapon-sovereign':['Rain of Spectral Blades','Refine the first muscular meridian and hold Vital Force',x=>x.refined('muscular',1)&&x.fuel,'When studying an art, spectral blades exercise other unfinished weapon patterns in parallel.'],
 'primordial-adaptive-war-body':['Thousand Skins','Open the first skeletal and muscular meridians and refine the first organ channel',x=>x.open('meridian-skeletal-1')&&x.open('meridian-muscular-1')&&x.refined('organ',1),'Successful adaptation sheds the wounded skin, mending flesh. Matching hostile pressure hardens the new surface.']
};
// Paired demands combine actual topology, mastery and geography. No
// inheritance is needed to open a conventional position or learn a topic.
const space={
 'dimensional-perception-heavenly':['Thread of the Horizon','Open all twelve facets and master folding',x=>x.n('facet')===12&&x.knows('folding'),'orient','thread','orientation'],
 'dimensional-perception-divine':['Map of the Unseen Fold','Master passage while attuned to two anchors',x=>x.knows('passage')&&x.anchors>=2,'fold','map'],
 'heavens-spatial-eye':['Eye That Sees Both Ends','Master orientation with all six axes open',x=>x.knows('orientation')&&x.n('axis')===6,'orient','survey'],
 'dimensional-lattice-heavenly':['Sympathetic Loom','Open twenty junctions and master fabric',x=>x.n('junction')>=20&&x.knows('fabric'),'open-position open-lattice-batch','echo','fabric'],
 'dimensional-lattice-divine':['Weaver of Broken Ways','Open a chamber and twenty-four junctions',x=>x.n('chamber')>=1&&x.n('junction')>=24,'weave','mend'],
 'infinite-lattice-body':['Lattice of Returning Light','Open opposite axes one and four and their first facets',x=>x.has('axis-1','axis-4','facet-1','facet-4'),'align-lattice-pair open-lattice-batch','reclaim'],
 'dimensional-resonance-heavenly':['Silent Tuning Fork','Master folding at full spatial integrity',x=>x.knows('folding')&&x.intact,'recover','calm'],
 'dimensional-resonance-divine':['Resonant Vessel of Dawn','Master passage and recover to zero strain',x=>x.knows('passage')&&x.clear,'stabilize','renew'],
 'origin-resonance-vessel':['Unspent Origin','Master orientation, recover at least twelve resonance and restore integrity',x=>x.knows('orientation')&&x.resonance>=12&&x.intact,'recover','mend'],
 'dimensional-anchoring-heavenly':['Roots Across the Divide','Bind two known anchors with sixteen anchor positions',x=>x.anchors>=2&&x.n('anchor')>=16,'attune-anchor traverse','root'],
 'dimensional-anchoring-divine':['Parallax Refuge','Bind two anchors, open a chamber and restore full integrity',x=>x.anchors>=2&&x.n('chamber')>0&&x.intact,'traverse navigate','harbour'],
 'eternal-anchor-heart':['Home at Both Horizons','Bind one known anchor with four anchor positions open',x=>x.anchors>0&&x.n('anchor')>=4,'echo-attune attune-anchor','relay'],
 'dimensional-boundary-heavenly':['Glass Tide','Open twelve boundaries and master folding',x=>x.n('boundary')>=12&&x.knows('folding'),'weave raise-boundary','shell'],
 'dimensional-boundary-divine':['Wall Between Heartbeats','Master boundary study with two chambers open',x=>x.knows('boundary')&&x.n('chamber')>=2,'fold raise-boundary','veil'],
 'absolute-boundary-body':['Palace Within a Palm','Raise a live boundary around a known personal anchor',x=>x.boundary,'raise-boundary establish-sanctuary','palace'],
 'dimensional-realmwalking-heavenly':['Footsteps Beyond Distance','Prove passage, hold two attuned anchors and fully restore the lattice',x=>x.proved('passage')&&x.anchors>=2&&x.intact,'traverse navigate','wake'],
 'dimensional-realmwalking-divine':['Crossing Without Shadow','Master navigation with three known anchors',x=>x.knows('navigation')&&x.anchors>=3,'navigate cross-rift realmwalk','slip'],
 'riftborn-traveller':['Rift Remembers the Road','Prove passage and open at least twenty-four pathways',x=>x.proved('passage')&&x.n('pathway')>=24,'traverse cross-rift realmwalk','rift'],
 'dimensional-worldmaking-heavenly':['Seed Orchard','Master containment and open three chambers',x=>x.knows('containment')&&x.n('chamber')>=3,'store-pocket','garden'],
 'dimensional-worldmaking-divine':['Sky Within a Seed','Form a pocket and master navigation',x=>x.pocket&&x.knows('navigation'),'retrieve-pocket','womb'],
 'primordial-world-seed':['Heartwood of Space','Form a pocket and link four chambers with intact geometry',x=>x.pocket&&x.n('chamber')>=4&&x.intact,'store-pocket retrieve-pocket form-inner-world','world'],
 'dimensional-authority-heavenly':['Decree of Still Waters','Master passage with twenty-four open boundaries and no strain',x=>x.knows('passage')&&x.n('boundary')>=24&&x.clear,'fold assert-spatial-authority','still'],
 'dimensional-authority-divine':['Judgment of the Threshold','Prove boundary and gather thirty-six intact junctions',x=>x.proved('boundary')&&x.n('junction')>=36&&x.intact,'raise-boundary assert-spatial-authority','seal'],
 'first-space-sigil':['Edict of the First Gate','Demonstrate a rift crossing and hold three attuned anchors',x=>x.rifts>0&&x.anchors>=3,'cross-rift assert-spatial-authority establish-dominion','edict']
};
const responses={
 thread:'Follow the horizon into an unfinished principle and draw spatial strain into the thread.',
 echo:'Opening one lattice position resonates through an unfinished principle and mends lattice damage.',
 map:'Folding space reveals known routes among attuned anchors and mends damaged geometry.',
 survey:'Project known anchors, their attunement and known rift mouths while releasing spatial strain.',
 mend:'Reweave torn spatial integrity.',reclaim:'Recycle expended lattice alignment into stamina.',
 calm:'Discharge accumulated strain through a silent vibration.',
 renew:'Convert dissipated strain into resonance.',root:'Drive root threads into a stable anchor and knit integrity while venting strain.',
 harbour:'Project a harbour against magic and exhaustion on arrival.',
 relay:'Reconstitute spent stamina and stitch the lattice while establishing the linked endpoint.',
 rift:'Leave a rift echo on arrival. The next hostile environment feeds stamina back through it.',
 shell:'Cast a glass skin that shears kinetic pressure.',veil:'Lay a veil that catches magic and vents strain on contact.',
 palace:'Enclose the body against kinetic and magical pressure and reweave the shell on contact.',
 wake:'Release the burden of the road as a restorative current through tired limbs and the lattice.',
 slip:'Shed the burden of dimensional travel through a shadow that draws away spiritual damage.',
 garden:'Plant the displaced volume as a living seed that mends the bearer.',
 womb:'Unfold the remembered shape of the pocket to repair the body and lattice.',
 world:'Grow a small world around the bearer to intercept environmental pressure and nourish the body.',
 still:'Suspend impact in a fold of still space and turn the load into lattice stability.',
 seal:'Seal out a spiritual blow and prevent a nonlethal structural wound.',
 edict:'Exile incoming magic or spiritual pressure and discharge spatial strain.'
};
const keys={heavenly:1,divine:2,supreme:3};
function source(s,key,c,l){
 if(!l?.groupedAptitude||typeof c?.id!=='string'||c.origin!=='inherited'||c.nativeLaw!==key+'-v1')return;
 const table=key==='martial'?body:space;
 if(!Object.hasOwn(table,c.id))return;
 const d=s.inheritanceCatalog?.[c.id];
 if(d?.nativeLaw!==c.nativeLaw||d.lineage!==c.lineage||!Object.hasOwn(keys,d.grade))return;
 if(d.grade==='supreme'?(c.id!==d.lineage||s.supremeInheritances?.[c.id]?.nativeLaw!==d.nativeLaw):!c.id.endsWith('-'+d.grade))return;
 return table[c.id];
}
function magnitude(key,m,l,c,grade){
 const n=keys[grade],stage=m.architecture?.[c.id]??m.evolutions?.[c.id]??0;
 if(key==='martial'){
  const r=m.awake&&m.mc01?6+m.mc01.network+Number(m.mc01.chambers.includes('lower'))+Number(!!m.depth?.sea)+Number(m.mc01.condensed)+Number(m.mc01.core)+(m.mc01.embodiment?.length??0)+(m.mc01.apex?.completed?.length??0):(m.proofs?.length??0);
  const tissue=Object.keys(l.benchmarks).reduce((a,k)=>a+(m.training?.[k]??0)/l.benchmarks[k],0);
  const pressure=Math.floor((3+n+r+tissue+(m.open?.length??0)/20+stage*2)*(1+r/4)**2);
  return {realm:r,pressure,...(c.id==='heritage-bone-heavenly'?{kineticResistance:Math.floor(12*(1+r/3+tissue/5)*(c.expression==='expressed'?1:0.5)),redirectPercent:Math.min(65,20+r*2+5*stage)}:{})};
 }
 const rank=(m.proofs?.length??0);
 return {attainment:rank,pressure:Math.floor((4+n+rank+(m.open?.length??0)/16+(stage.length??0)*4)*(1+rank/4)**2),duration:15+4*rank,contacts:1+Math.floor(rank/6)};
}
export function wonder(s,a,key,c,m,l,t){
 if(!m||!t||!['martial','dimensional'].includes(key))return;
 const row=source(s,key,c,l);if(!row)return;
 const [name,condition,test,desc,effect]=row,scale=liveScale(s,key,m,l,c);
 const proved=k=>m.proofs?.includes(k),full=k=>m.training?.[k]>=l.benchmarks?.[k],refined=(group,index)=>{const id='meridian-'+group+'-'+index;return m.depth?.refined?.[id]>=l.depth?.refinement?.[id];};
 const known=id=>!!s.dimensionalAnchors?.[id]?.fact&&s.actors[a]?.knowledge?.includes(s.dimensionalAnchors[id].fact);
 const ready=key==='martial'?{proved,full,refined,complete:Object.keys(l.benchmarks).every(full),open:k=>m.open?.includes(k),count:g=>(m.open??[]).filter(x=>x.startsWith(g+'-')).length,awake:m.awake,assessed:m.assessed,vital:m.vital,fuel:m.vital>0}
  :{proved,knows:k=>m.study?.[k]>=(l.studyRequirements?.[k]??l.study),n:g=>(m.open??[]).filter(k=>l.positions[k]?.group===g).length,has:(...ids)=>ids.every(k=>m.open?.includes(k)),anchors:(m.anchors??[]).filter(known).length,resonance:m.sru,clear:m.strain===0,intact:m.integrity===l.integrity,pocket:!!m.pocket,rifts:m.riftHistory?.length??0,boundary:m.boundary?.until>s.time&&known(m.boundary.anchor)&&m.anchors.includes(m.boundary.anchor)};
 return {name,condition,met:!!test(ready),ability:(key==='martial'?desc:desc.split(' ').map(x=>x.replaceAll('-',' ')).join(' / ')+' — '+responses[effect])+' Invocation concentrates the next matching response.',scale};
}

function* bearers(s,a,key,all=false){
 const m=s[key]?.[a],l=s[key+'Laws']?.[m?.law];
 if(!l?.groupedAptitude)return;
 for(const c of s.actors[a]?.living?.development?.constitutions??[]){
  if(!all&&c.expression!=='expressed')continue;
  const row=source(s,key,c,l);if(!row)continue;
  const t=(l.identity?.traits??l.traits)?.[c.id];if(!t)continue;
  yield {c,m,l,row,scale:liveScale(s,key,m,l,c)};
 }
}
// Automatic responses may have a visible effect before the bearer can
// identify its source. Keep the actual identity on the native state only.
const attribution=(s,a,c,row)=>identityKnown(s,a,c.id)?{name:row[0]}:{};
export function shelterView(s,a,b){
 const {id,...contact}=b;
 return identityKnown(s,a,id)?{...b}:contact;
}
function restore(h,key,max,n){
 if(!h||!(h[key]<max)||!(n>0)||key==='hp'&&!h.hp)return 0;
 const amount=Math.min(max-h[key],Math.ceil(n));
 if(key==='stamina')restoreStamina(h,amount);else h[key]+=amount;
 return amount;
}
const wounded=h=>h.hp>0&&h.hp<h.maxHp;
const grounded=h=>!h.injuries.some(i=>i.blocks?.some(b=>['movement','exertion','balance'].includes(b)));
const strong=(scale,load)=>Math.max(1,Math.min(scale.pressure,load));
export function pillarResistance(s,a){
 for(const {c,scale} of bearers(s,a,'martial',true))if(c.id==='heritage-bone-heavenly')return scale.kineticResistance;
 return 0;
}
// These effects use one paid and successful native result. They cannot give
// an unopened meridian, a new technique, an assessment or a proof.
export function martialResponse(s,a,p,gain,capacity,refinement){
 const h=s.actors[a].living.health;
 for(const {c,m,l,row,scale} of bearers(s,a,'martial')){
  if(p.kind==='invoke-martial-wonder'){
   if(c.id===p.subject)return concentrate(s,m,c,row,scale);
   continue;
  }
  const k=p.kind,r=attribution(s,a,c,row),n=scale.pressure;
  const charged=!!scale.concentratedUntil;
  switch(c.id){
   case 'heritage-marrow-heavenly':
    if(k!=='circulate'||!wounded(h))continue;
    r.hp=restore(h,'hp',h.maxHp,Math.min(n,gain,h.maxHp)/(charged?6:12));break;
   case 'primordial-heavenly-war-body':
    if(k!=='reinforce'||!wounded(h))continue;
    r.hp=restore(h,'hp',h.maxHp,Math.min(n/6,h.maxHp/8,p.vitalCost*(charged?4:2)));
    r.stamina=restore(h,'stamina',h.maxStamina,r.hp);break;
   case 'nine-heavenly-dantian':
    if(k!=='form-chamber'&&!(k==='express-gift'&&p.subject===c.id))continue;
    r.vital=restore(m,'vital',capacity(),Math.min(n,p.vitalCost*(charged?4:2)));break;
   case 'eternal-phoenix-marrow':
   case 'primordial-adaptive-war-body':
    if(k!=='express-gift'||p.subject!==c.id)continue;
    r.hp=restore(h,'hp',h.maxHp,Math.min(n/4,h.maxHp/5));
    if(c.id==='eternal-phoenix-marrow')r.stamina=restore(h,'stamina',h.maxStamina,n/2);
    break;
   case 'thousandfold-heavenly-meridian':{
    if(k!=='refine-pathway'||!gain)continue;
    const paths=[];
    for(const path of m.open){
     if(path===p.subject||!l.depth.refinement[path])continue;
     const cap=refinement(l,m,path),before=m.depth.refined[path]??0;
     const work=Math.min(cap-before,Math.ceil(gain/(charged?2:4)),n);
     if(work<=0)continue;
     m.depth.refined[path]=before+work;paths.push({path,work});
     if(paths.length>=1+Math.floor(scale.realm/6))break;
    }
    if(!paths.length)continue;
    r.echoes=paths;break;
   }
   case 'eyes-of-martial-origin':
   case 'myriad-weapon-sovereign':{
    if(k!=='study-technique'||!gain)continue;
    const source=s.martialTechniques[p.subject],patterns=[];
    if(source.personalBlade)continue;
    for(const [id,v] of Object.entries(m.depth.techniques)){
     const method=s.martialTechniques[id];
     if(id===p.subject||v.proven||!method||method.personalBlade||method.knowledge&&!s.actors[a].knowledge.includes(method.knowledge))continue;
     const sight=c.id==='eyes-of-martial-origin';
     if(!method.applications.some(x=>sight?source.applications.includes(x):['strike','projection','intent'].includes(x)))continue;
     const work=Math.min(method.benchmark-v.practice,Math.ceil(gain*(charged?2:1)/(sight?2:5)),n);
     if(work<=0)continue;
     v.practice+=work;patterns.push({id,work});
     if(patterns.length>=(sight?1:2+Math.floor(scale.realm/6)))break;
    }
    if(!patterns.length)continue;
    r.patterns=patterns;break;
   }
   default: continue;
  }
  spendConcentration(s,m,c,r);
  return {wonder:r};
 }
 return {};
}
const shelters={rift:['environment'],harbour:['magical'],shell:['kinetic'],veil:['magical'],palace:['kinetic','magical'],slip:['spiritual'],world:['environment'],still:['kinetic'],seal:['spiritual'],edict:['magical','spiritual']};
export function validSpatialShelter(s,a){
 const b=s.dimensional[a].shelter;
 if(b===undefined)return true;
 if(!b||Object.keys(b).length!==3||!Number.isSafeInteger(b.until)||b.until<1||!Number.isSafeInteger(b.remaining)||b.remaining<1)return false;
 for(const {c,row,scale} of bearers(s,a,'dimensional')){
  if(b.id===c.id&&shelters[row[4]]&&b.until-s.time<=scale.duration&&b.remaining<=scale.contacts)return true;
 }
 return false;
}
export function spatialResponse(s,a,p,principles,capacity){
 const actor=s.actors[a],h=actor.living.health;
 for(const {c,m,l,row,scale} of bearers(s,a,'dimensional')){
  if(p.kind==='invoke-dimensional-wonder'){
   if(c.id===p.p.subject)return concentrate(s,m,c,row,scale);
   continue;
  }
  if(!row[3].split(' ').includes(p.kind)||!p.sru&&!(p.action?.cost>0))continue;
  const effect=row[4],r=attribution(s,a,c,row),n=scale.pressure,work=Math.max(1,p.sru||p.gain||p.action.cost)*(scale.concentratedUntil?2:1);
  const repair=()=>{if(m.integrity>0)r.integrity=restore(m,'integrity',l.integrity,Math.min(work,n/12));};
  const soothe=()=>{r.relief=Math.min(m.strain,work,Math.ceil(n/10));m.strain-=r.relief;};
  const rest=()=>{r.stamina=restore(h,'stamina',h.maxStamina,Math.min(n/3,work*2));};
  switch(effect){
   case 'thread':case 'echo':{
    if(effect==='thread')soothe();else repair();
    const id=principles.slice(0,(m.proofs?.length??0)).find(x=>x!==row[5]&&m.study[x]>0&&m.study[x]<(l.studyRequirements?.[x]??l.study));
    if(!id)break;
    r.principle=id;r.work=restore(m.study,id,l.studyRequirements?.[id]??l.study,n*work);
    break;
   }
   case 'map':case 'survey':{
    // Projection only of geography already known by the acting character.
    r.survey=Object.entries(s.dimensionalAnchors??{}).filter(([,x])=>x.law===m.law&&actor.knowledge.includes(x.fact))
     .sort(([,x],[,y])=>Number(y.location===actor.location)-Number(x.location===actor.location))
     .slice(0,1+Math.floor(Math.sqrt(n))).map(([id,x])=>({anchor:id,local:x.location===actor.location,attuned:m.anchors.includes(id),
      mouths:Object.entries(s.dimensionalRifts??{}).filter(([,z])=>z.law===m.law&&z.from===id&&actor.knowledge.includes(z.fact)).map(([id])=>id)}));
    if(effect==='survey')soothe();else{
     r.connections=r.survey.filter(x=>x.attuned).map(x=>x.anchor);
     repair();
    }
    break;
   }
   case 'renew':r.resonance=restore(m,'sru',capacity(),Math.min(n,p.relief+p.repair));break;
   case 'mend':repair();break;
   case 'reclaim':case 'harbour':rest();break;
   case 'calm':soothe();break;
   case 'root':repair();soothe();break;
   case 'relay':rest();repair();break;
   case 'wake':rest();soothe();break;
   case 'womb':repair();
   // fall through
   case 'garden':case 'world':r.hp=restore(h,'hp',h.maxHp,Math.min(n/6,work));break;
  }
  // A fresh fold replaces the previous one. Never stockpile activations.
  if(shelters[effect]&&s.time<=Number.MAX_SAFE_INTEGER-scale.duration){
   m.shelter={id:c.id,until:s.time+scale.duration,remaining:scale.contacts};
   r.shelter=shelterView(s,a,m.shelter);
  }else spendConcentration(s,m,c,r);
  return {wonder:r};
 }
 return {};
}
// Only actual contact, never a defensive preview. Take one response on the
// residual channel to prevent stacked hybrid multipliers or double payment.
export function routePressure(s,a,e,damage){
 if(!damage)return;
 const h=s.actors[a].living.health,kind=e.damageKind,kinetic=kind==='kinetic';
 const b=s.dimensional?.[a]?.shelter;
 if(b?.until>s.time)for(const {m,l,c,row,scale} of bearers(s,a,'dimensional')){
  const mode=row[4];
  if(c.id!==b.id||!shelters[mode]?.includes(kind))continue;
  const absorbed=Math.min(scale.pressure,Math.ceil(damage*(scale.concentratedUntil?0.85:mode==='palace'?0.7:0.5)));
  const report={...attribution(s,a,c,row),absorbed,remaining:--b.remaining};
  if(!b.remaining)delete m.shelter;
  if(mode==='rift')report.stamina=restore(h,'stamina',h.maxStamina,absorbed/3);
  if(['veil','edict'].includes(mode)){report.relief=Math.min(m.strain,Math.ceil(absorbed/3));m.strain-=report.relief;}
  if(['palace','still'].includes(mode)&&m.integrity>0)report.repair=restore(m,'integrity',l.integrity,absorbed/4);
  spendConcentration(s,m,c,report);
  return {...report,guarded:mode==='seal'&&!e.fatal&&damage-absorbed<h.hp};
 }
 for(const {m,c,row,scale} of bearers(s,a,'martial')){
  let rate=0,protect=false,convert;
  switch(c.id){
   case 'heritage-bone-heavenly':if(kinetic&&grounded(h)){rate=scale.redirectPercent;protect=true;}break;
   case 'heritage-bone-divine':if(kinetic||kind==='environment'){rate=35;convert='stamina';}break;
   case 'heritage-marrow-divine':if(kind==='environment'){rate=40;convert='hp';}break;
   case 'heritage-breath-heavenly':if(kind==='magical'){rate=25;convert='stamina';}break;
   case 'heritage-breath-divine':if(kind==='spiritual'){rate=40;protect=e.injury?.site==='organ';}break;
   case 'heritage-tendon-heavenly':if(kinetic&&grounded(h)&&damage<=scale.pressure){rate=25;convert='stamina';}break;
   case 'world-bearing-titan-body':if(kinetic&&grounded(h)){rate=55;protect=damage<=scale.pressure;}break;
   case 'void-emperor-physique':if(kind==='spiritual'){rate=45;convert='stamina';}break;
   case 'heavens-unbroken-body':if(kind==='magical'&&e.injury){rate=35;protect=true;}break;
   case 'primordial-adaptive-war-body':if(m.gifts?.[c.id]?.adapted===kind&&m.gifts?.[c.id]?.until>s.time)rate=45;break;
  }
  if(!rate)continue;
  if(scale.concentratedUntil&&!scale.redirectPercent)rate=Math.min(85,rate+20);
  const absorbed=strong(scale,Math.ceil(damage*(rate/100)));
  const r={...attribution(s,a,c,row),absorbed,guarded:protect&&!e.fatal&&damage-absorbed<h.hp&&damage-absorbed<=scale.pressure};
  if(convert==='stamina')r.stamina=restore(h,'stamina',h.maxStamina,absorbed/2);
  if(convert==='hp'&&!e.fatal&&damage-absorbed<h.hp)r.hp=restore(h,'hp',h.maxHp,absorbed/4);
  spendConcentration(s,m,c,r);
  return r;
 }
}

// Explicit invocation concentrates an already expressed response. It never
// manufactures the blow, study, chamber, journey or allied consent itself.
const formula=(key,id)=>({kind:'invoke-'+key+'-wonder',subject:id,seconds:8,dc:8,
 ...(key==='martial'?{cost:4,vitalCost:0}:{})});
export function wonderActions(s,a){
 const out=[];
 if(!s.actors[a]?.living?.health?.hp)return out;
 for(const key of ['martial','dimensional'])for(const {m,c} of bearers(s,a,key)){
  if(!controlKnown(s,a,c.id))continue;
  out.push({key,target:{location:s.actors[a].location,progress:0,[key]:{law:m.law,...formula(key,c.id)}}});
 }
 return out;
}
export function validInvocation(l,key,p){
 const fields=formula(key,p.subject);
 return !!l.groupedAptitude&&Object.hasOwn(key==='martial'?body:space,p.subject)&&
 !!(l.identity?.traits??l.traits)[p.subject]&&Object.keys(p).every(k=>k==='law'||Object.hasOwn(fields,k))&&
 Object.keys(fields).every(k=>fields[k]===p[k]);
}
export function validConcentration(s,a,key){
 const b=s[key][a].concentration;
 if(b===undefined)return true;
 if(!b||Object.keys(b).length!==2||!Number.isSafeInteger(b.until)||b.until<1)return false;
 return [...bearers(s,a,key)].some(({c,scale})=>c.id===b.id&&b.until-s.time<=scale.window);
}
export function canConcentrate(s,a,key,p){
 for(const {m,l,c,scale} of bearers(s,a,key)){
  if(c.id!==p.subject||!controlKnown(s,a,c.id)||m.law!==p.law||!validInvocation(l,key,p))continue;
  if(m.concentration?.until>s.time||s.time>Number.MAX_SAFE_INTEGER-p.seconds-scale.window)return false;
  return s.actors[a].living.health.hp>0&&(key==='martial'||m.integrity>0);
 }
 return false;
}
function concentrate(s,m,c,row,scale){
 m.concentration={id:c.id,until:s.time+scale.window};
 return {wonder:{name:row[0],...m.concentration}};
}
function spendConcentration(s,m,c,report){
 if(m.concentration?.id===c.id&&m.concentration.until>s.time){
  report.concentrated=true;
  delete m.concentration;
 }
}
function liveScale(s,key,m,l,c){
 const base=magnitude(key,m,l,c,s.inheritanceCatalog[c.id].grade);
 const rank=base.realm??base.attainment,window=600+rank*60;
 const active=m.concentration?.id===c.id&&m.concentration.until>s.time;
 return {...base,window,...(active?{concentratedUntil:m.concentration.until,pressure:base.pressure*2,
   ...(base.redirectPercent?{redirectPercent:Math.min(85,base.redirectPercent+20)}:{})}:{})};
}
