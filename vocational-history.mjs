// A proposal for a GM filling gaps in an NPC's earlier life. No registration,
// draws, title changes, stage awards or simulated practice happen on a read.
import {nativeAttainments} from './ancestry-evidence.mjs';
import {racialAdultYears,unpersonified,YEAR} from './species.mjs';
import {beastBand} from './beast-ranks.mjs';
import {learningRate,professionalMasteryCost,skillDegree,skillDegrees} from './professions.mjs';

const clamp=(x,lo,hi)=>Math.min(hi,Math.max(lo,Math.round(x)));
// Two equally qualified colleagues can favour different aspects of the same
// trade. Key each small tie-break separately so adding a job changes no draws.
function variation(id,key,radius){
 let n=2166136261;
 for(const c of id+'|'+key)n=Math.imul(n^c.charCodeAt(0),16777619);
 return (n>>>0)%(2*radius+1)-radius;
}

// Transfer to ordinary checks only. A profession's actual skills and any
// required credentials still belong to that profession.
const transfer={
 administration:['administration','recall','investigation'],diplomacy:['negotiation','persuasion','insight'],
 research:['investigation','recall','concentration'],instruction:['persuasion','insight','recall'],
 assessment:['observation','insight','investigation'],patrol:['tracking','endurance','observation'],
 accounting:['investigation','negotiation','recall'],survey:['observation','balance','survival'],
 inspection:['observation','investigation','concentration'],relief:['insight','endurance','persuasion'],
 ritual:['concentration','recall','resistance'],interpretation:['recall','investigation','insight'],
 fieldcraft:['survival','tracking','stealth'],'monster-lore':['recall','tracking','observation'],
 handling:['insight','observation','balance'],forging:['lifting','endurance','concentration'],
 enchantment:['magical-theory','concentration','investigation'],preparation:['concentration','observation','recall'],
 'method-comparison':['investigation','insight','recall']
};
const disciplines={
 martial:['footwork','balance','endurance'],arcane:['magical-theory','concentration'],
 soul:['resistance','insight'],runic:['concentration','observation'],dimensional:['balance','observation'],
 transmutation:['endurance','concentration'],covenant:['insight','concentration'],mysticism:['resistance','concentration']
};
const faculties={
 strength:['lifting','wrestling','athletics','axes','blunt-weapons'],
 dexterity:['balance','footwork','stealth','riding','archery','swordsmanship','polearms','unarmed'],
 constitution:['endurance','swimming'],intelligence:['administration','investigation','tactics','recall','magical-theory'],
 wisdom:['insight','healing','survival'],willpower:['concentration','resistance'],
 perception:['observation','tracking','perception'],presence:['leadership','persuasion','negotiation','intimidation','deception'],luck:[]
};
// Read only the person's own recorded work and formative events. A rumour,
// passing mention in a notice or a place's reputation isn't a background.
function biography(s,id,a){
 const facts=new Set(s.backgrounds?.[id]?.events.map(x=>x.fact));
 if(a.knowledge?.[0])facts.add(a.knowledge[0]);
 const lines=[];
 for(const key of facts){
  const f=s.world?.facts?.[key],e=s.world?.entities?.[f?.entityId];
  if(f?.kind!=='fact'||f.discovery!=='narrative'||!a.knowledge?.includes(key)||!e?.links?.some(x=>x.kind==='actor'&&x.id===id))continue;
  if(e.kind==='person')lines.push(e.summary);
  lines.push(f.text);
 }
 return lines.join(' ').toLowerCase().replaceAll(a.living.name.toLowerCase(),'');
}
const trades=[
 [/\b(?:accounts?|tariffs?|customs|licensing|patents?|insurance|contracts?)\b/,['investigation','negotiation']],
 [/\b(?:convoy|military|quartermaster|logistics|organising (?:harbour )?provisions|tactics|path-stone|strategist)\b/,['tactics']],
 [/\b(?:stablehand|horse breeding|rider|cavalry)\b/,['riding']],
 [/\b(?:guard|warden|scout|lamp keeper|watchman|lookout)\b/,['observation','endurance']],
 [/\b(?:messenger|runner|courier)\b/,['athletics','endurance']],
 [/\b(?:mason|porter|riveter|crane operator|bell founder|salt raker|smith)\b/,['lifting','endurance']],
 [/\b(?:rigger|ferry hand|lock tender|sailor|boatman|diver)\b/,['balance','swimming']],
 [/\b(?:scribe|copyist|translator|archivist|records? keeper|family history)\b/,['recall','concentration']],
 [/\b(?:gardener|herder|orchardist|apiarist|garden hand|forester|shepherd)\b/,['survival','observation']],
 [/\b(?:grader|carver|maker|potter|cutter|cook|mender|splicer|reed worker)\b/,['concentration','observation']],
 [/\b(?:physician|herbalist|healer|surgeon|midwife)\b/,['healing','insight']],
 [/\b(?:negotiator|arbitrator|ambassador|envoy|diplomat)\b/,['negotiation','persuasion']],
 [/\b(?:teacher|instructor|teaches|taught|professor|tutor)\b/,['insight','persuasion']],
 [/\b(?:founder|convenor|commands|presides|captain)\b/,['leadership']]
];
const weapons=[
 [/\b(?:spear|glaive|halberd|staff) (?:thrust|drills?|teachings|form|disciple|training)|\bspearman\b/,'polearms'],
 [/\b(?:swordsman|swordswoman|swordplay|swordsmanship|sword drills?)\b/,'swordsmanship'],
 [/\b(?:punch|kick|open hand|unarmed|boxer)\b/,'unarmed'],
 [/\b(?:wrestler|wrestling|grappling)\b/,'wrestling'],
 [/\b(?:archer|bowman|archery)\b/,'archery']
];

function wildlife(s,id,a,add,adjust){
 const field=s.wildSpecies?.[a.wildlife.species]?.fieldProfile,h=field?.hazards??{};
 const body=a.wildlife.anatomy??[],rank=beastBand(s,id);
 const force=h.force??0,mobility=h.mobility??0,special=h.special??0;
 Object.assign(adjust,{strength:force*2-4,constitution:force+rank-2,dexterity:mobility*2-4,
  perception:mobility+1,willpower:special+rank-2,presence:force+rank-3,
  intelligence:special-5+rank,wisdom:special-2});
 add('survival',4);
 if(field?.niche==='predator'){add('tracking',7);add('stealth',4);}
 if(field?.niche==='grazer')add('observation',6);
 if(field?.niche==='territorial')add('intimidation',force+1);
 if(body.includes('fins'))add('swimming',8);
 if(body.includes('wings')||body.includes('legs')&&mobility>2)add('balance',6);
 if(force>=4)add('endurance',5);
 if(special>=4)add('resistance',5);
}

// Only propose missing mastery for established work in a personal history.
// Use age at registration, never elapsed campaign time or legacy points.
// Existing mastery, earned experience and applications stay untouched.
function earlierMastery(s,a,path,c,skill,years,fit,offset){
 if(c.mastery?.[skill]!==undefined||!years)return;
 // A recorded aptitude can improve the return on earlier work. A private
 // history read must never roll a latent aptitude or convert it into a job.
 const rate=learningRate(a,s.economy?.professions?.[path],skill);
 const ordinary=learningRate(undefined,undefined,skill);
 const exposure=Math.min(53,Math.sqrt(years)*9)+Math.min(years,30)/3;
 const score=10+exposure*(1+Math.log2(rate/ordinary)/10)+fit+offset;
 const proposed=clamp(score,10,89);
 const d=skillDegree(proposed),cost=professionalMasteryCost(proposed,s.economy?.masteryCurve===2);
 const capacity=cost*(skillDegrees[d.degree].minimum-proposed);
 const earned=c.masteryExperience?.[skill]??0;
 if(s.economy?.masteryCurve===2&&(earned>capacity||earned===capacity&&c.masteryRemainder?.[skill]))return;
 return proposed;
}

// Sharing a check (e.g. concentration for both copyists and smiths)
// does not establish a second career. Use a linked record or direct work.
const practiced={
 diplomacy:/\bnegotiat(?:e|es|ed|ing)\b/,administration:/\badminister(?:s|ed|ing)?\b/,
 forging:/\b(?:forges|forged|blacksmith|smith)\b/,instruction:/\b(?:teaches|taught|instructor|tutor)\b/,
 research:/\b(?:researches|researched|researcher)\b/,accounting:/\b(?:accountant|keeps accounts)\b/
};
function documented(s,id,path,skill,bio){
 if(s.backgrounds?.[id]?.careers?.[path])return true;
 return Object.hasOwn(practiced,skill)&&practiced[skill].test(bio);
}

export function vocationalHistory(s,id){
 const a=s.actors?.[id];
 if(a?.controller!=='world'||!a.living?.name)throw Error('named NPC required');
 const p=a.agency?.personality??{},life=s.lifecycles?.[id],animal=unpersonified(a);
 const age=life?Math.floor((life.ageSeconds+(s.time??0)-(life.registeredAt??0))/YEAR):0;
 const adult=racialAdultYears(a.living,s),years=Math.max(0,age-adult);
 const tendency=k=>((p[k]??50)-50)/20;
 const diligence=tendency('diligence'),social=tendency('sociability'),care=tendency('compassion'),
  caution=tendency('caution'),drive=tendency('ambition');
 const adjust={presence:social,wisdom:care,perception:caution,intelligence:diligence,willpower:drive};
 const interests=new Map(),career={};
 const add=(k,n)=>interests.set(k,(interests.get(k)??0)+n);
 if(animal)wildlife(s,id,a,add,adjust);
 else{
  const bio=biography(s,id,a);
  for(const [match,skills] of trades)if(match.test(bio))for(const skill of skills)add(skill,5);
  // Each trade draws on the same working life. Related
  // skills share more practice within a trade than across different ones.
  const work=Object.entries(a.career??{}).map(([path,c])=>
   [path,c,c.skills.filter(skill=>documented(s,id,path,skill,bio))]);
  const tradesHeld=work.filter(([,,skills])=>skills.length).length;
  const earlierYears=Math.max(0,Math.floor((life?.ageSeconds??0)/YEAR)-adult);
  for(const [path,c,recorded] of work){
   const years=earlierYears/(1+Math.max(0,tradesHeld-1)/2+Math.max(0,recorded.length-1)/4);
   const mastery={};
   for(const skill of c.skills){
    const uses=transfer[skill]??(path==='linguistics'?['recall','concentration']:[]);
    const socialSkill=['instruction','diplomacy','handling','relief'].includes(skill);
    const fit=socialSkill?social+care:diligence+caution;
    const points=recorded.includes(skill)?earlierMastery(s,a,path,c,skill,years,fit,variation(id,path+'/'+skill,6)):undefined;
    if(points!==undefined)mastery[skill]=points;
    const weight=skillDegree(c.mastery?.[skill]??points??10).degree;
    for(const [i,k] of uses.entries())add(k,3+weight/2-i);
   }
   if(Object.keys(mastery).length)career[path]={mastery};
  }
  const trained=nativeAttainments(s,id).filter(x=>x.stage>0);
  for(const {path,stage} of trained)for(const k of disciplines[path])add(k,3+Math.min(stage,8)/2);
  // Real introductory exercise can predate the first proof. A dormant
  // enrolment, inheritance or interest alone contributes nothing.
  const bodyTraining=trained.find(x=>x.path==='martial')?.stage??0;
  if(bodyTraining){
   const conditioning=Math.min(9,bodyTraining);
   adjust.strength=conditioning;
   adjust.dexterity=adjust.constitution=conditioning/2;
   adjust.willpower+=conditioning/3;
  }else if(s.martial?.[id]?.training?.flesh>0){
   add('balance',3);add('endurance',3);
  }
  if(bodyTraining||a.career?.['field-service']||a.career?.adventuring)
   for(const [match,k] of weapons)if(match.test(bio))add(k,11);
  if(a.living.origin==='divine'){add('resistance',5);add('insight',4);}
  if(s.spirits?.[id]){add('observation',5);add('concentration',4);}
  if(years>=15)adjust.wisdom+=Math.min(3,years/15);
 }
 const affinity={leadership:drive,persuasion:social,negotiation:social,insight:care,concentration:diligence,
  observation:caution,investigation:caution,athletics:drive,resistance:drive,stealth:caution};
 const scores=[...interests].map(([k,n])=>[k,n+(affinity[k]??0)+variation(id,'apt-'+k,2)])
  .sort(([a,x],[b,y])=>y-x||a.localeCompare(b));
 const breadth=1+Number((a.proficiency??0)>1||years>5||scores[1]?.[1]>=6)+Number(scores[2]?.[1]>=5)+Number(scores[3]?.[1]>=7);
 const specialties=scores.slice(0,breadth).map(([k])=>k);
 const attributes={};
 for(const [attr,skills] of Object.entries(faculties)){
  const relevant=Math.max(0,...skills.map(k=>interests.get(k)??0));
  const base=attr==='luck'?10:10+((a.attribute??10)-10)/3;
  attributes[attr]=clamp(base+(adjust[attr]??0)+Math.min(relevant/2,6)+variation(id,attr,2),1,30);
 }
 const traits=[];
 if(attributes.perception>=19&&specialties.some(k=>['tracking','observation','archery'].includes(k)))traits.push('sharp-eyes');
 if(attributes.willpower>=19&&diligence>=1)traits.push('iron-will');
 if(attributes.constitution>=20&&specialties.includes('endurance'))traits.push('strong-constitution');
 if(!animal&&attributes.presence>=18&&specialties.includes('leadership'))traits.push('natural-leader');
 if(!animal&&attributes.intelligence>=20&&specialties.includes('recall'))traits.push('exceptional-memory');
 if(caution<-1.5&&drive>1)traits.push('reckless');
 const current=structuredClone(s.checkProfiles?.[id]??{});
 return {profile:{specialties,traits,...current,attributes:{...attributes,...current.attributes}},career};
}
