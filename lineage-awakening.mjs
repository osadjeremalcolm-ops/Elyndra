import {lineageWonder} from './lineage-wonders.mjs';
import {methodKnown} from './lineage-awareness.mjs';
// Physical readiness is shared. Deliberate initiation also needs a learned method.
import {inheritanceGrades} from './inheritance.mjs';
import {nativeTissue} from './martial-lineage.mjs';
import {targetsAt} from './validation-targets.mjs';

export const awakenKinds=Object.freeze({martial:'awaken-trait',soul:'awaken-trait',arcane:'awaken-arcane-trait',
 runic:'awaken-runic-trait',dimensional:'awaken-dimensional-trait',transmutation:'awaken-genesis-trait',
 covenant:'awaken-covenant-trait',mysticism:'awaken-mysticism-trait'});
const study={
 dimensional:{perception:'orientation',lattice:'fabric',resonance:'folding',anchoring:'anchoring',boundary:'boundary',realmwalking:'navigation',worldmaking:'containment',authority:'passage'},
 transmutation:{perception:'vital',architecture:'cellular',regulation:'tissue',regeneration:'organ',adaptation:'adaptation',heredity:'heredity',innovation:'modification',integration:'integration',authority:'refinement'},
 covenant:{perception:'communication',communication:'communication',flexibility:'resonance',architecture:'reciprocity',conduit:'harmony',manifestation:'projection',coordination:'coordination',integration:'integration',network:'network',environment:'specificity',creativity:'transformation',sovereignty:'sovereignty',resilience:'harmony'}
};
const sacred={vessel:0,liturgy:0,mercy:2,manifestation:5,sanctuary:1,concord:3};
const practice=(label,value,required)=>({label,current:value??0,required,met:(value??0)>=required});
const proof=(label,value)=>({label,met:!!value});
function evidence(key,m,l,d){
 const f=d.family??Object.keys(d.specialties??{})[0]??d.gift?.kind??d.gift;
 if(study[key]){
  const topic=study[key][f],amount=l.studyRequirements?.[topic];
  return amount?practice('Complete '+topic+' study',m.study?.[topic],amount):proof('Demonstrate '+topic,m.proofs.includes(topic));
 }
 if(key==='mysticism'){
  const i=sacred[f]??0,amount=l.liturgyRequirements?.[i];
  return amount?practice('Practise liturgy '+(i+1),m.liturgy?.[i],amount):proof('Demonstrate sacred rite '+(i+1),m.proofs.length>i);
 }
 if(key==='soul'){
  const topic=['spiritual-perception','cognitive-integration','minds','eyes','archive','dream-sovereign'].includes(f)?'perception':
   ['resonance-control','spiritual-adaptation','spiritual-innovation','resonance-heart','myriad-incarnation'].includes(f)?'resonance':
   ['spiritual-independence','authority-potential','boundless-astral','first-spirit'].includes(f)?'refinement':null;
  return topic?practice('Cultivate '+topic,m[topic],l[topic]||1):proof('Open a soul facet',m.open?.some(x=>x.startsWith('facet-')));
 }
 if(key==='arcane'){
  if(['mana-architecture','heart','core','circulation','circuit'].includes(f))return proof('Open a mana channel',m.open.some(x=>x.startsWith('channel-')));
  if(['innovation','resilience'].includes(f))return proof('Prove a spell',Object.values(m.spells).some(x=>x.proven));
  const kind=['affinity','elements'].includes(f)?'essence':['magical-control'].includes(f)?'modifier':'form';
  return proof('Master a principle of '+kind,Object.entries(m.study).some(([k,n])=>l.principles[k]?.kind===kind&&n>=l.principles[k].study));
 }
 if(key==='runic'){
  if(['glyph-comprehension','codex','material-resonance','material'].includes(f))return proof('Master a root glyph',Object.entries(m.study).some(([k,n])=>l.glyphs[k]?.kind==='root'&&n>=l.glyphs[k].study));
  return proof('Practise a pattern',Object.values(m.patterns).some(n=>n>0));
 }
}
// Assessment and a demonstrated native foundation are alternative sources
// of insight. Neither can waive a single mandatory proof, fee or reserve.
export function awakeningEvidence(s,a,c){
 const key=c.nativeLaw.replace(/-v1$/,''),record=s.inheritanceCatalog?.[c.id];
 if(!Object.hasOwn(awakenKinds,key)||!record||record.nativeLaw!==c.nativeLaw||c.origin!=='inherited'||record.lineage!==c.lineage)return;
 const m=s[key==='soul'?'souls':key]?.[a],l=s[key+'Laws']?.[m?.law],d=(l?.identity?.traits??l?.traits)?.[c.id];
 if(!d||!l.groupedAptitude)return;
 const grade=inheritanceGrades.indexOf(record.grade);
 const rank=m.proofs?.length??m.order??m.circle;
 const conditions=key==='martial'?d.requires.map(x=>proof('Prove '+x,m.proofs.includes(x))):[practice('Native attainment',rank,d.minimum)];
 if(key==='martial'&&!nativeTissue(s,c,l))conditions.push(proof('Awaken Vital Force',m.awake));
 const affinity=key==='martial'?null:evidence(key,m,l,d);
 const insight=!!m.assessed, experience=key==='martial'?m.awake:rank>d.minimum;
 const wonder=lineageWonder(s,a,key,c);
 if(wonder)conditions.push(proof(wonder.condition,wonder.met));
 const ready=conditions.every(x=>x.met)&&(!!wonder||!affinity||affinity.met||insight||experience);
 const support=Number(insight)+Number(!!affinity?.met)+Number(experience);
 const dc=Math.max(5,8+Math.floor(grade/2)-support);
 return {key,canAttempt:ready&&methodKnown(s,a,c.id),conditions,...(affinity?{affinity}:{}),assessed:insight,beyondMinimum:experience,ready,dc};
}
export function personalAwakeningCandidates(s,a){
 const actor=s.actors[a],out=[];
 if(!actor?.living?.health.hp)return out;
 for(const c of actor.living.development?.constitutions??[]){
  if(c.expression!=='dormant')continue;
  const e=awakeningEvidence(s,a,c);
  if(!e?.canAttempt)continue;
  const {key,dc}=e,kind=awakenKinds[key],law=s[key==='soul'?'souls':key][a].law;
  // Keep an existing local initiation, including its specific restrictions.
  if(targetsAt(s,actor.location,key).some(([,t])=>t[key]?.law===law&&t[key].kind===kind&&t[key].subject===c.id))continue;
  const fields=key==='martial'?{cost:0,vitalCost:0}:key==='soul'?{cost:0,su:0}:{};
  out.push({key,target:{location:actor.location,progress:0,[key]:{law,kind,subject:c.id,seconds:60,dc,...fields}}});
 }
 return out;
}
