import {responseGrowth} from './inherited-might.mjs';
// MC-01 anatomy shared by saved continental laws and newly constructed ones.
// Resolve defaults without altering a registered law, old proofs or its first
// permanent gains. Training, expression, evolution and gift use stay separate.
const weights={common:1,uncommon:2,rare:3,exceptional:5,legendary:8,heavenly:12,divine:18};
const tissueOf={bone:'bone',marrow:'marrow',breath:'organ',tendon:'tendon',skin:'flesh',channels:'marrow',core:'organ',focus:'organ',balance:'bone',recovery:'flesh',heat:'organ',sense:'tendon'};
// At Rare and above, expression changes how a native action works.
const passives={
 bone:'Residual kinetic pressure no greater than the brace cannot cause a nonlethal structural injury.',
 skin:'Resist environmental exposure with half the strength of the expressed hide.',
 marrow:'Recover more Vital Force by circulating below half health.',
 breath:'Successful circulation restores some stamina with the returning breath.',
 channels:'Open at least four linked positions at once, or six at Exceptional.',
 core:'Reconstruct a damaged dantian with less Vital Force.',
 tendon:'Ordinary proven strikes use less Vital Force.',
 focus:'Practice transfers between proven methods and a new technique sharing their application.'
};
const organs={bone:'skeletal',marrow:'organ',breath:'organ',tendon:'muscular',skin:'peripheral'};
const ward=(name,cost,channels,percent,charges,description)=>({name,cost,kind:'load-bearing',channels,percent,charges,duration:45,description});
const blood=(name,cost,percent,cooldown,description)=>({name,cost,kind:'blood-renewal',percent,cooldown,description});
const breath=(name,cost,percent,cooldown,description)=>({name,cost,kind:'second-wind',percent,cooldown,description});
const sinew=(name,cost,control,discount,description)=>({name,cost,kind:'elastic-release',control,discount,duration:30,description});
// Each row binds a named paid expression to a particular native structure.
// The old named tier stays first for the three lines which already had it.
const lines={
 'bone-legendary':['Titan Ribs','Burden of the Hills',10,0,ward('Titan Brace',8,['kinetic'],25,1,'Brace against one residual impact. The second stage doubles the number of contacts.')],
 'bone-heavenly':['Pillar Roots','Heaven and Earth Truss',16,0,ward('Bear the Falling Sky',12,['kinetic'],40,2,'Route two impacts through the skeleton. The completed truss spreads three impacts and shields against a nonlethal structural injury.')],
 'bone-divine':['Mountain Load Lattice','Walking Mountain',40,0,ward('Mountain Stillness',16,['kinetic','environment'],50,3,'Disperse impact and environmental pressure. The completed frame protects against a structural wound on each guarded contact.')],
 'skin-legendary':['Iron Grain','Hundredfold Hide',12,0,ward('Close the Scales',8,['environment','kinetic'],20,2,'Seal the skin against exposure and glancing blows. A denser weave holds for a third contact.')],
 'marrow-legendary':['Crimson Well','Returning Blood Tide',0,15,blood('Recall the Blood',12,6,300,'Restore lost health from Vital Force. The second tide also restores stamina.')],
 'marrow-heavenly':['Star Blood','Celestial Pulse',0,24,blood('Celestial Transfusion',16,10,240,'Replenish health from Vital Force. A completed pulse restores stamina and quickens recovery.')],
 'marrow-divine':['Solar Marrow Furnace','Daybreak Marrow',0,60,blood('Solar Rebirth',20,15,180,'Recover health and, after Daybreak, stamina. Neither restores a destroyed organ nor revives the dead.')],
 'breath-legendary':['Returning Breath','Thousand Breath Pearl',0,10,breath('Borrow a Breath',8,10,180,'Convert Vital Force to stamina. The pearl improves the exchange and shortens recovery.')],
 'breath-heavenly':['Heavenly Breath Loop','Still Heaven',0,15,breath('Wind without End',12,16,150,'Recover stamina through the breath loop. Still Heaven also guards against exposure.')],
 'breath-divine':['Origin Bellows','Breath of Creation',0,32,breath('First Inhalation',16,22,120,'Restore stamina from Vital Force. The mature bellows protect against environmental exposure and magical pressure.')],
 'tendon-legendary':['Thunder Coil','Thunder Return',8,0,sinew('Snap the Coil',8,3,2,'Prime one proven strike for better control at reduced expenditure. The return primes a second.')],
 'tendon-heavenly':['Skythread','Heavenly Bowstring',12,0,sinew('Draw the Sky',12,4,4,'Prime a strike or a reinforcement. The completed bowstring also carries a projection and grants a second release.')]
};
function lineage(l,k){
 if(!l?.mc01||!l.aptitudes||!Object.hasOwn(l.traits,k)||!k.startsWith('heritage-'))return;
 const [,branch,grade,extra]=k.split('-'),t=l.traits[k];
 if(extra!==undefined||!Object.hasOwn(tissueOf,branch)||!Object.hasOwn(weights,grade)||t.requires?.length!==1||t.requires[0]!==tissueOf[branch]||!t.specialties||t.gift)return;
 return {branch,grade,tissue:t.requires[0],line:lines[k.slice(9)]};
}
export function martialLineageDetail(l,k){
 const f=lineage(l,k);if(!f)return;
 const {tissue,grade}=f,strength=weights[grade],signature=martialGift(l,k);
 return {tissue,learning:Math.max(1,Math.ceil(strength/2)),control:Math.ceil(strength/3),awakening:'Prove '+tissue+' and successfully awaken the constitution.',
  ...(strength>=3?{passive:passives[f.branch]}:{}),...(signature?{signature}:{})};
}
export function nativeTissue(s,c,l){
 const d=s.inheritanceCatalog?.[c.id];
 if(c.origin!=='inherited'||c.nativeLaw!=='martial-v1'||d?.nativeLaw!==c.nativeLaw||c.lineage!==d.lineage||c.id!==d.lineage+'-'+d.grade)return;
 return martialLineageDetail(l,c.id);
}
export function lineageArchitecture(l,k){
 const original=l?.traits?.[k]?.architecture,f=lineage(l,k);
 if(!f?.line||original&&(original.stages?.length!==1||original.stages[0].name!==f.line[0]))return original;
 const [first,last,hp,reserve]=f.line,route='meridian-'+organs[f.branch]+'-1',root='meridian-primary-1';
 if(!l.depth?.refinement?.[root]||!l.depth.refinement[route])return original;
 const stage=(name,realm,cost,hp,reserve,refined,chambers)=>({name,realm,cost,hp,reserve,refined,chambers,extraChambers:0});
 const start=original?.stages[0]??stage(first,7,10,hp,reserve,[root],[]);
 const end=stage(last,Math.max(10,start.realm+1),20,Math.ceil(hp/2),reserve,[root,route],['lower']);
 return {...original,stages:[start,end]};
}
export function martialGift(l,k){
 const existing=l?.traits?.[k]?.gift;if(existing)return existing;
 const f=lineage(l,k);if(!f?.line)return;
 const d=lineageArchitecture(l,k);
 if(d?.stages?.[1]?.name!==f.line[1])return;
 return {...f.line[4],realm:d.stages[0].realm,requiresStage:1};
}
const matured=(m,k)=>m.architecture?.[k]>=2;
const shielding=g=>g.kind==='load-bearing'||g.kind==='second-wind'&&g.cost>=12;
const charges=(g,m,k)=>g.kind==='blood-renewal'?0:g.kind==='second-wind'?(matured(m,k)&&shielding(g)?1:0):(g.charges??1)+Number(matured(m,k));
export function validLineageGift(m,k,g,v,time){
 const keys=g.cooldown?['readyAt']:['until','remaining'];
 if(g.cooldown&&shielding(g)&&v?.until!==undefined)keys.push('until','remaining');
 if(!v||!Number.isSafeInteger(m.architecture?.[k])||m.architecture[k]<g.requiresStage||Object.keys(v).length!==keys.length)return false;
 return keys.every(key=>Object.hasOwn(v,key)&&Number.isSafeInteger(v[key])&&
  (key==='remaining'?v[key]>=0&&v[key]<=charges(g,m,k):v[key]>0&&v[key]-time<=(key==='until'?g.duration??45:g.cooldown)));
}
export function prepareLineageGift(s,a,m,k,g,p){
 if(!(m.architecture?.[k]>=g.requiresStage))return {reason:'martial-capability'};
 const v=m.gifts?.[k],h=s.actors[a].living.health;
 if(v?.readyAt>s.time)return {reason:'gift-recovering'};
 if(v?.remaining&&v.until>s.time)return {reason:'gift-active'};
 if(!h.hp||g.kind==='blood-renewal'&&h.hp===h.maxHp||g.kind==='second-wind'&&!(h.stamina<h.maxStamina))return {reason:'no-recovery-needed'};
 if(s.time>Number.MAX_SAFE_INTEGER-p.seconds-(g.cooldown??g.duration))return {reason:'overflow'};
 return null;
}
export function applyLineageGift(s,a,m,k,g){
 const v={},result={constitution:k,name:g.name},h=s.actors[a].living.health,full=matured(m,k);
 if(g.cooldown){
  v.readyAt=s.time+Math.ceil(g.cooldown*(full?0.75:1));
  const n=g.percent+(full?4:0);
  if(g.kind==='blood-renewal'){
   result.hpDelta=Math.min(h.maxHp-h.hp,Math.ceil(h.maxHp*(n/100)));
   h.hp+=result.hpDelta;
  }
  if((g.kind==='second-wind'||full)&&h.stamina<h.maxStamina){
   result.staminaDelta=Math.min(h.maxStamina-h.stamina,Math.ceil(h.maxStamina*(n/100)));
   h.stamina+=result.staminaDelta;
  }
 }
 const remaining=charges(g,m,k);
 if(!g.cooldown||remaining){v.remaining=remaining;v.until=s.time+(g.duration??45);}
 (m.gifts??={})[k]=v;
 return {...result,...v};
}
// Called during the actual health settlement, after ordinary physical heritage.
// Only one compatible prepaid brace is expended per damaging channel.
export function interceptLoad(s,a,e,damage){
 const m=s.martial?.[a];if(!damage||!m?.gifts)return;
 for(const k of Object.keys(m.gifts).sort()){
  const v=m.gifts[k];if(!v.remaining||v.until<=s.time)continue;
  const g=martialGift(s.martialLaws[m.law],k);
  if(!g?.requiresStage||!shielding(g))continue;
  const full=matured(m,k),wind=g.kind==='second-wind';
  if(wind?e.damageKind!=='environment'&&!(g.cost===16&&e.damageKind==='magical'):!g.channels.includes(e.damageKind))continue;
  const fraction=wind?0.3:(g.percent+(full?10:0))/100;
  const absorbed=Math.min(damage,Math.ceil(damage*fraction),Math.ceil(s.actors[a].living.health.maxHp*fraction));
  v.remaining--;
  const guarded=full&&!e.fatal&&damage-absorbed<s.actors[a].living.health.hp&&
    (k==='heritage-bone-heavenly'&&v.remaining===0||k==='heritage-bone-divine');
  return {absorbed,guarded};
 }
}
export function elasticRelease(s,a,m,application,seconds){
 for(const k of Object.keys(m.gifts??{}).sort()){
  const v=m.gifts[k];if(!v.remaining||v.until<=s.time+seconds)continue;
  const g=martialGift(s.martialLaws[m.law],k);if(g?.kind!=='elastic-release')continue;
  if(application==='strike'||k==='heritage-tendon-heavenly'&&(application==='reinforcement'||matured(m,k)&&application==='projection'))
   return {constitution:k,control:g.control,discount:g.discount};
 }
}

// Use only the best expressed member of each family, even with mixed ancestry.
export function expressedStrength(s,a,l,branch){
 let best=0;
 for(const c of s.actors[a]?.living?.development?.constitutions??[]){
  if(c.nativeLaw!=='martial-v1'||c.expression!=='expressed'||!c.id.startsWith('heritage-'+branch+'-'))continue;
  const f=lineage(l,c.id);
  if(f&&weights[f.grade]>=3){
   // A wider network has an explicit grade limit. Leave that access alone.
   const growth=branch==='channels'?0:responseGrowth(s,a,'martial',c);
   best=Math.max(best,weights[f.grade]+growth);
  }
 }
 return best;
}
export function borrowedPractice(s,a,l,m,k){
 const method=s.martialTechniques?.[k];
 if(!method||method.personalBlade||!expressedStrength(s,a,l,'focus'))return 0;
 const shares=Object.entries(m.depth?.techniques??{}).some(([id,v])=>v.proven&&id!==k&&
  s.martialTechniques[id].applications.some(x=>method.applications.includes(x)));
 return shares?Math.ceil(method.benchmark/20):0;
}
