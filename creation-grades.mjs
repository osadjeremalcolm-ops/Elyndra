// Both scales describe a creation. Only its actual mechanics grant effects.
// These anchors are available in private GM context even without the book.
const effects=Object.freeze({
 Common:'Performs a familiar everyday task.',
 Uncommon:'Gives a useful advantage or teaches a distinct skill in a narrow situation.',
 Rare:'Solves a difficult specialist problem or enables a distinctive new tactic.',
 Exceptional:'Overcomes a serious limit of established professional practice.',
 Heroic:'Makes an extraordinary feat possible under demanding conditions.',
 Epic:'Changes the outcome of a campaign or transforms a field of practice.',
 Legendary:'Redefines what a tradition, nation or discipline can achieve.',
 Mythic:'Opens a possibility long beyond the reach of ordinary civilisations.',
 Ascendant:'Overcomes a fundamental mortal limit in a specific application.',
 Transcendent:'Surpasses a natural constraint across a sustained or far-reaching application.',
 Sovereign:'Establishes lasting control over a domain or its governing conditions.',
 Divine:'Shapes a world or exercises authority comparable to a divine miracle.',
 Primordial:'Creates or rewrites a foundational law of a world or realm.',
 Supreme:'Changes the foundations shared by multiple independent realms.'
});
export const creationGradeNames=Object.freeze(Object.keys(effects));
const quality=['Flawed','Rough','Sound','Excellent','Masterwork'];
const workmanship=q=>1+[50,65,80,95].filter(min=>q>=min).length;
const subjects=['item','design','work'];

// One GM judgement for a particular copy, a repeatable design, or an
// established account of an intangible creation (including oral games).
// Only the private preview may explore an idea without a registered subject.
export function previewAppraisal(s,x,revision=Infinity){
 const keys=Object.keys(x??{}),refs=subjects.filter(k=>keys.includes(k));
 if(revision===Infinity&&x&&typeof x==='object'&&!Array.isArray(x)&&!keys.length)
  return {qualityGrades:[...quality],effectRanks:{...effects}};
 const named=keys.includes('title'),q=x?.qualityGrade;
 // A finished lot already has measured workmanship. The GM judges the
 // execution of a design or intangible work, never a replacement lot score.
 if(!creationGradeNames.includes(x?.effectRank)||
    (refs[0]==='item'?keys.includes('qualityGrade'):!Number.isInteger(q)||q<1||q>quality.length)||
    !keys.every(k=>subjects.includes(k)||['title','qualityGrade','effectRank'].includes(k))||
    named&&(!x.work||typeof x.title!=='string'||!x.title.trim()||x.title.length>80)||
    refs.length>1||(!refs.length&&revision!==Infinity))throw Error('invalid creation appraisal');
 const ref=refs[0],id=x[ref];
 if(ref){
  const obj=ref==='item'?s.goods?.items:ref==='design'?s.goods?.recipes:s.world?.facts;
  const target=typeof id==='string'&&obj&&Object.hasOwn(obj,id)&&obj[id];
  if(!target||(ref==='item'?!target.creationRecord||target.creationRecord.revision>=revision:
     ref==='design'?!target.creation:target.kind!=='fact'||target.creationAppraisal||target.revision>=revision))
   throw Error('invalid appraisal subject');
 }
 const record=ref==='item'?s.goods.items[id].creationRecord:undefined;
 const design=record?.design??x.design;
 return assessedGrade(x,design&&s.goods.recipes[design].creation,record);
}

function assessedGrade({effectRank,qualityGrade},d,record){
 const cap=d?.gradeCeiling;
 const limited=cap&&creationGradeNames.indexOf(effectRank)>creationGradeNames.indexOf(cap);
 return {qualityGrade:record?workmanship(record.quality):qualityGrade,
  gradeName:limited?cap:effectRank,...(limited?{limitedBy:'design ceiling'}:{})};
}

// A newly learned older opinion cannot supersede a newer one. The caller
// decides who knows each assessment through the ordinary fact system.
export function knownAppraisals(s,actor){
 const known=new Map();
 for(const id of s.actors[actor]?.knowledge??[]){
  const f=s.world?.facts[id],x=f?.creationAppraisal;
  if(!x)continue;
  const ref=subjects.find(k=>Object.hasOwn(x,k)),key=ref+':'+x[ref];
  if((known.get(key)?.revision??-1)<f.revision)known.set(key,f);
 }
 return known;
}

export function knownWorkGrades(s,actor,known){
 const grades=[];
 for(const f of known.values()){
  const x=f.creationAppraisal;
  if(!x.work||!s.actors[actor].knowledge.includes(x.work))continue;
  const w=s.world.facts[x.work];
  grades.push({work:x.work,name:w.method?.name??x.title??s.world.entities[w.entityId].name,
   ...assessedGrade(x),reason:f.text});
 }
 return grades.length?{workGrades:grades}:{};
}

export function workGrade(s,actor,work){
 const f=knownAppraisals(s,actor).get('work:'+work);
 return f&&s.actors[actor].knowledge.includes(work)?{...assessedGrade(f.creationAppraisal),reason:f.text}:{};
}

// A design can be judged before a particular copy has been made.
export function designGrade(s,actor,design){
 const d=s.goods.recipes[design].creation;
 const f=knownAppraisals(s,actor).get('design:'+design);
 if(f)return {grading:{...assessedGrade(f.creationAppraisal,d),reason:f.text}};
 return {grading:{pending:true,...(d.gradeCeiling?{ceiling:d.gradeCeiling}:{})}};
}

export function finishedGradeView(s,record,known){
 const d=s.goods.recipes[record.design].creation;
 const item='crafted-'+record.revision+(record.residue?'-residue':'');
 // A batch's by-product is a different creation from the main output.
 const f=known?.get('item:'+item)??(!record.residue&&known?.get('design:'+record.design));
 if(f)return {...assessedGrade(f.creationAppraisal,d,record),appraisal:{reason:f.text}};
 // A provisional estimate uses the established technical bands only for
 // functional outputs. Inserted effect ranks never renumber those bands.
 // Manuscript evidence, prestige and workmanship alone carry no effect rank.
 const functional=d.equipment||d.medicine||d.serving||d.facility||d.mechanism||d.native?.length;
 const band=record.residue||d.manuscript||!functional?1:Math.min(record.grade,d.gradeCeiling?4:3);
 const effectRank=['Common','Uncommon','Rare','Epic'][band-1];
 return {...assessedGrade({effectRank},d,record),provisional:true};
}
