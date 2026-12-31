import {awarenessGuide} from './lineage-awareness.mjs';
import {lineageWonder} from './lineage-wonders.mjs';
import {inheritedScale} from './inherited-might.mjs';
// Trusted projection only. Even a completed assessment may leave a dormant
// inheritance unknown to its owner. The normal view publishes expression.
import {awakeningEvidence,awakenKinds} from './lineage-awakening.mjs';
import {lineageArchitecture,martialLineageDetail} from './martial-lineage.mjs';
import {learnedLineageGuide} from './learned-lineages.mjs';
import {lineageSignature} from './native-lineage-effects.mjs';
import {supremeMartialFlow,innateMartialGift} from './martial-identity.mjs';
import {inheritanceGrades} from './inheritance.mjs';

export function lineageGuide(s,a){
 if(typeof a!=='string'||!Object.hasOwn(s.actors,a)||!s.actors[a].living)throw Error('invalid lineage subject');
 const out=[];
 for(const c of s.actors[a].living.development?.constitutions??[]){
  const key=c.nativeLaw.replace(/-v1$/,''),r=s.inheritanceCatalog?.[c.id];
  if(!Object.hasOwn(awakenKinds,key)||r?.nativeLaw!==c.nativeLaw)continue;
  const m=s[key==='soul'?'souls':key]?.[a],l=s[key+'Laws']?.[m?.law],t=(l?.identity?.traits??l?.traits)?.[c.id];
  const entry={system:key,name:r.name,grade:r.grade,origin:c.origin,expression:c.expression};
  if(c.origin==='inherited'){
   entry.trait=c.id;
   entry.awareness=awarenessGuide(s,a,c);
   if(c.expression==='dormant')entry.routes=['natural','stimulated','deliberate'];
  }
  out.push(entry);
  if(!t){entry.enrolled=false;continue;}
  const scaling=inheritedScale(s,a,key,c),wonder=lineageWonder(s,a,key,c);
  if(scaling)entry.scaling=scaling;
  if(wonder)entry.wonder=wonder;
  const route=key==='martial'?lineageArchitecture(l,c.id):t.architecture??t;
  const earned=m.architecture?.[c.id]??m.evolutions?.[c.id]??0;
  const stage=Array.isArray(earned)?earned.length:earned;
  if(c.expression==='dormant')entry.personalAwakening=awakeningEvidence(s,a,c);
  if(route?.stages)entry.evolution={earned:stage,stages:route.stages};
  if(t.gift)entry.nativeGift=t.gift;
  if(t.resistance)entry.resistance=t.resistance;
  if(t.specialties)entry.specialties=t.specialties;
  if(key==='martial'&&c.id==='thousandfold-heavenly-meridian'&&innateMartialGift(s,a,l,c.id)){
   const flow=supremeMartialFlow(s,a,l,m);
   entry.effects={innate:'Parallel meridians',linkedLimit:flow.batch,refinementFactor:flow.factor,
    first:'Unlock the first four branches for training.',second:'Unlock the remaining eight branches for training.'};
  }
  if(c.origin!=='inherited')continue;
  const signature=lineageSignature(key,t.family);
  if(signature){
   const rank=inheritanceGrades.indexOf(r.grade);
   entry.effects={family:t.family,actions:signature.actions,innate:signature.innate,
    ...(rank>=2?{expression:signature.expressed}:{}),
    ...(route?.stages?.length?{first:signature.first,second:signature.second}:{})};
  }else{
   const effects=key==='martial'?martialLineageDetail(l,c.id):learnedLineageGuide(s,a,c.id);
   if(effects)entry.effects=effects;
  }
 }
 return structuredClone({actorId:a,inheritances:out,limits:'Private. Natural achievements and external catalysts can awaken an unaware bearer. Deliberate attempts need personal instruction. Identification and control each need their own evidence. The native planner still checks costs and access. Apply only earned stages. Preserve the knowledge of each witness.'});
}
