// A learned exercise can travel. Reading about a place, reviewing its
// traces or comparing a telling with the original only helps there.
// The receipt names a prior source revision, never the words of a story.
import {isDeepStrictEqual} from 'node:util';
import {workshopIssue} from './homeland-practice.mjs';

export function lessonAt(s,id,site,issue,path,start=s.time,before=Infinity,pupils=s.homelandWorkshops?.pupils?.[id]){
 const known=s.actors[id]?.knowledge;
 if(!known?.length)return;
 const prior=(at,r)=>at<=start&&r<before;
 let best;
 // Use one illustration. The newest matching source breaks ties without
 // giving a hybrid, a prolific reader or a larger family extra places.
 function use(kind,revision,fact){
  if(revision<before&&(!best||revision>best.revision)&&known.includes(fact))best={kind,revision};
 }
 for(const methods of Object.values(pupils??{}))for(const [form,fact] of Object.entries(methods)){
  if(workshopIssue(form)!==issue)continue;
  const o=s.homelandWorkshops.originals[fact];
  if(o?.path===form)use('workshop',o.revision,fact);
 }
 const books=s.nationalArchives;
 for(const [source,v] of Object.entries(books?.readers?.[id]??{})){
  const b=books.editions[source];
  if(v.location===site&&b?.form===path&&prior(v.at,v.revision))use('archive',v.revision,b.fact);
 }
 for(const v of Object.values(s.legacyInquiry?.studies?.[id]??{})){
  if(v.site===site&&v.path===path&&v.checkedBy&&prior(v.checkedAt,v.checkedRevision))
   use('inquiry',v.checkedRevision,v.fact);
 }
 for(const v of Object.values(s.generationLines?.heard?.[id]??{})){
  if(v.origin===site&&prior(v.checkedAt,v.checkedRevision)&&s.world.facts[v.source]?.kind==='fact'&&known.includes(v.source))
   use('story',v.checkedRevision,v.fact);
 }
 return best;
}

export function validateLessons(s,results){
 if(!s.livingRecovery)return;
 // The latest pupil exercise per tradition can change after a move.
 // Reconstruct those pointers in order. Other records retain their dates.
 const pupils={};
 for(const r of results){
  const x=r.civic,id=x.actorId;
  if(x.kind==='workshop-attend'){
   const byKey=pupils[id]??={};
   (byKey[x.subject]??={})[x.path]=x.fact;
  }else if(x.kind==='recovery-prepare'){
   const expected=lessonAt(s,id,x.location,x.issue,x.path,x.at-r.elapsed,r.revision,pupils[id]??{});
   if(!isDeepStrictEqual(x.lesson,expected))throw Error('invalid shelter lesson');
  }
 }
}
