// The named grade describes a creation in its setting. It never feeds back
// into the material grade, evidence review, price, mastery or native laws.
export const creationGradeNames=Object.freeze(['Common','Uncommon','Rare','Epic','Legendary','Mythic','Divine','Primordial']);
const name=n=>creationGradeNames[n-1];
const tier=x=>Number.isInteger(x)&&x>=1&&x<=creationGradeNames.length;
const ceiling=d=>d?.gradeCeiling?creationGradeNames.indexOf(d.gradeCeiling)+1:8;
const workmanship=q=>1+[40,50,60,70,80,90,95].filter(min=>q>=min).length;
const subjects=['item','design','work'];

// One GM judgement for a particular copy, a repeatable design, or an
// established account of an intangible creation (including oral games).
// Only the private preview may explore an idea without a registered subject.
export function previewAppraisal(s,x,revision=Infinity){
 const keys=Object.keys(x??{}),refs=subjects.filter(k=>keys.includes(k));
 const named=keys.includes('title');
 if(!tier(x?.merit)||!tier(x?.significance)||!keys.every(k=>subjects.includes(k)||['title','merit','significance'].includes(k))||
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

function assessedGrade({merit,significance},d,record){
 // Exceptional reach can lift a modest execution by at most one tier.
 const combined=Math.min(merit+1,Math.floor((merit+significance)/2));
 const value=Math.min(combined,ceiling(d));
 const level=record?Math.min(value,workmanship(record.quality)):value;
 return {gradeName:name(level),merit,significance,...(level<value?{limitedBy:'workmanship',designGrade:name(value)}:value<combined?{limitedBy:'design ceiling'}:{})};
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

// Design previews have no workmanship yet. An evidence score alone cannot
// establish historical significance, even for a fully documented manual.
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
 if(f){
  const {gradeName,...assessment}=assessedGrade(f.creationAppraisal,d,record);
  return {gradeName,appraisal:{...assessment,reason:f.text}};
 }
 // Conservative estimate for unappraised work. Raw inputs and a long
 // bibliography alone cannot establish exceptional impact.
 const functional=d.manuscript||d.equipment||d.medicine||d.serving||d.facility||d.mechanism||d.native?.length;
 const limit=record.residue?1:d.gradeCeiling?ceiling(d):functional?3:record.quality>=90?2:1;
 const gradeName=name(Math.min(record.grade,limit,workmanship(record.quality)));
 return {gradeName,provisional:true};
}
