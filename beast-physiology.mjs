// A beast's frame is built from its species anatomy and the tissue it
// actually grew. Size is a class, not a mass guessed from mutable max HP.
// These are candidate game coefficients, not a conversion of threat rank.
import {beastBand} from './beast-ranks.mjs';
import {formSpec,potentialSpec} from './beast-lineage.mjs';
import {heritageDefinition} from './beast-heritage.mjs';

// Each pair prices a stage's lightest frame and the extra leverage a fully
// developed great body can exert. Early forms stay local. A smaller beast
// can close much of the gap by developing beyond Mythic.
const stages=[
 [1,0],[4,4],[36,220],[960,3648],[13312,15360],
 [32768,6144],[45056,4096],[56320,3584],[69632,3072]
];
const sizes=['compact','medium','large','massive','colossal'];
function bodyFrame(w,minimum){
 const has=part=>w.anatomy?.includes(part);
 const winged=has('wings'),rooted=has('roots')&&has('trunk');
 const size=minimum>=200?4:minimum>=120||rooted||winged&&has('breath-organ')&&has('scales')?3:
  minimum>=75||winged||has('antlers')?2:minimum>=50||has('torso')?1:0;
 return {size,motion:winged?'winged':rooted?'rooted':has('fins')?'aquatic':'ground'};
}
export function beastPhysiology(s,id){
 const a=s.actors[id],w=a?.wildlife;
 if(!w||a.living?.origin!=='wildlife')return;
 const band=beastBand(s,id),current=s.biologicalForms?.[id],species=s.wildSpecies?.[w.species];
 // Native and locally authored lineages use the same registered form laws.
 // Only the chain already embodied counts. Siblings and possible descendants
 // contribute nothing. Ignore the passage of time, titles and public danger.
 let depth=0,tissue=0,minimum=species?.mount?.minimumHp??0,root;
 for(let x=current;x&&depth<24;x=x.prior){
  const f=formSpec(x.form,s);
  if(!f||f.species!==w.species)break;
  depth++;root=x.form;tissue+=f.hp;minimum=Math.max(minimum,f.minimumHp);
 }
 const {size,motion}=bodyFrame(w,minimum);
 const potential=potentialSpec(w.potential,s);
 const compatible=potential&&potential.species===w.species&&potential.forms.includes(root);
 // A narrow aptitude specialises in its realised branch. A broad one
 // preserves more choices. Heritage remains a single inherited package.
 const focus=compatible?Math.ceil(12/potential.forms.length):0;
 const gift=heritageDefinition(w.heritage,s);
 const talent=gift&&gift.species===w.species?gift.talent:0;
 // A lineage without separate morphs can instead mature by earning its
 // natural body at Elder. Neither route requires a court or human shape.
 const native=!current&&s.beastAscents?.[id]?.form===w.species;
 const development=Math.min(2,native?band:depth);
 const frame=12*size,structure=Math.min(24,Math.floor(tissue/8)+Math.floor(minimum/64));
 const maturity=6*development,inheritance=Math.min(12,2*talent);
 const points=Math.min(96,frame+structure+maturity+focus+inheritance);
 const [base,span]=stages[band]??stages[0];
 const active=s.embodiedAscension===true&&!!(current?.form||native);
 return {family:species?.family,size:sizes[size],motion,depth,tissue,
  ...(root?{form:current.form}:{}),...(compatible?{potential:w.potential}:{}),
  ...(talent?{talent}:{}),development:development===2?'mature':development?'developing':'unexpressed',
  scale:active?base+Math.floor(span*points/96):1};
}
