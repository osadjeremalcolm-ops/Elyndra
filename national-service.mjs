// A public comparison checks the transcription, never a right to rule.
// Two readers must have studied the same source independently. A copy
// carries the checked edition and cannot grow another chain of originals.
import {createHash} from 'node:crypto';
import {isDeepStrictEqual} from 'node:util';
import {knownSources} from './national-sources.mjs';
import {jurisdictionAt} from './political-geography.mjs';
import {openTerritory} from './homeland-registry.mjs';
import {nativeAttainments} from './ancestry-evidence.mjs';
import {allowsPersonalPath} from './species.mjs';
import {present} from './civilisation-service.mjs';

const week=7*86400;
const own=(o,k)=>!!o&&Object.hasOwn(o,k);
const empty=()=>({drafts:{},editions:{},copies:{},readers:{}});
const invalid=()=>{throw Error('invalid national archive')};
const editionId=k=>'fact-culture-edition-'+createHash('sha256').update(k).digest('hex').slice(0,32);
const edit='archive-edit',check='archive-check',withdraw='archive-withdraw',read='archive-read',carry='archive-carry';
// Material form determines setup, comparison, reading and copying costs.
// Every form is unpowered. Blank entries mark omissions in the source.
const forms={
 ordinary:[[1500,3],[1080,2],[360,1],[960,3],'Clerk’s register',
  'A narrow column beside the text lists the offices named in each passage.'],
 martial:[[1980,6],[900,3],[180,1],[1500,5],'Steps of office',
  'The steps of a guard drill mark changes of command. A gap in the line marks an uncertain handover.'],
 arcane:[[2220,4],[780,2],[240,1],[1200,3],'Light folio',
  'Two translucent leaves let the reader see which titles and personal names the source actually joins.'],
 soul:[[1860,3],[960,2],[420,1],[660,2],'Witness score',
  'Breath marks distinguish a speaker’s words from what a later writer says about them.'],
 runic:[[2520,5],[660,2],[300,1],[540,2],'Seal rubbing',
  'An uncharged border indexes named seals. A blank square keeps the place of an unattested seal.'],
 dimensional:[[2040,5],[1140,2],[240,1],[600,3],'Folded circuit',
  'The same passage can be opened at the place of service or at the seat that issued the order.'],
 transmutation:[[1920,4],[720,2],[300,1],[840,3],'Graft book',
  'Separate strips identify descent, adoption and service. The strips meet only where the account connects them.'],
 covenant:[[1800,4],[840,2],[480,1],[720,2],'Answering cords',
  'A pair of cords separates an offer of service from an answer. Unanswered offers have a loose end.'],
 mysticism:[[2160,3],[960,2],[300,1],[780,2],'Votive diptych',
  'One leaf marks invocations and dedications. The other marks recorded acts of government.']
};
function deskAt(s,site){
 if(!openTerritory(s,site))return;
 const e=s.world.entities[site],j=jurisdictionAt(s,site);
 if(e.kind==='archive'&&!e.links?.some(l=>l.kind==='actor'))return site;
 if(e.kind==='academy'&&own(s.organisations,site))return site;
 const institution=j?.seat===site?j.administration:j?.civic;
 if(own(s.world.entities,institution)&&own(s.organisations,institution))return institution;
}
function publicSource(s,k){
 const f=s.world.facts[k];
 if(f?.kind!=='fact'||f.discovery!=='narrative'||k.startsWith('fact-culture-edition-')||
    !Object.keys(f).every(v=>['entityId','kind','discovery','revision','text'].includes(v)))return;
 return true;
}
function available(s,id){
 return ['ordinary',...nativeAttainments(s,id).filter(t=>t.stage>0&&
  allowsPersonalPath(s.actors[id].living,t.path,s)).map(t=>t.path)];
}
function quote(rows,x,start){
 const {kind,actorId:id,subject:k,path,location:site,desk,unmetered}=x;
 const draft=rows.drafts[k],book=rows.editions[k],fact=editionId(k);
 if(typeof unmetered!=='boolean'||!Number.isSafeInteger(start)||start<0||(kind===edit)!==own(x,'path'))return;
 let form,rate;
 if(kind===edit){
  if(book||draft?.until>start||!own(forms,path))return;
  form=path;rate=forms[path][0];
 }else if(kind===check||kind===withdraw){
  if(book||draft?.location!==site||draft.desk!==desk||draft.at>start||
     (kind===withdraw)!==(draft.editor===id))return;
  form=draft.form;rate=kind===check?forms[form][1]:[60,0];
  if(start+rate[0]>=draft.until)return;
 }else if(kind===read||kind===carry){
  if(!book||book.at>start)return;
  const copy=rows.copies[site]?.[k],reader=rows.readers[id]?.[k];
  if(copy?.at>start)return;
  const here=book.location===site||!!copy;
  if(kind===read?(!here||reader):here||!reader||reader.at>start)return;
  form=book.form;rate=forms[form][kind===read?2:3];
 }else return;
 if(!Number.isSafeInteger(start+rate[0]+week))return;
 return {form,seconds:rate[0],stamina:unmetered?0:rate[1],cost:0,fact};
}
function edition(s,k,b){
 const f=s.world.facts[k],[,,,,name,guide]=forms[b.form];
 return {entityId:b.location,kind:'fact',discovery:'narrative',revision:b.revision,
  text:name+' · Checked against the public copy at '+s.world.entities[b.location].name+'. '+guide+' '+f.text};
}
function choices(s,id,start,settling){
 const options=[],out={options},a=s.actors?.[id];
 if(!a||!present(s,id))return out;
 const rows=s.nationalArchives??empty(),sources=knownSources(s,id);
 if(!sources.length&&!s.nationalArchives)return out;
 const location=a.location,desk=deskAt(s,location);
 if(!desk)return out;
 const health=a.living.health,unmetered=!own(health,'stamina');
 function add(kind,subject,verb,path){
  const o={kind,actorId:id,subject,location,desk,unmetered,...(path?{path}:{})};
  const price=quote(rows,o,start);
  if(!price||!settling&&price.stamina>health.stamina)return;
  const known=a.knowledge.includes(price.fact);
  // A listener can know the words already. Only visiting an actual
  // exhibit permits depositing its copy at a different desk.
  if(kind!==read&&kind!==carry&&known||kind===carry&&!known||
     (kind===edit||kind===check)&&own(s.world.facts,price.fact))return;
  const description=(verb+' · '+forms[price.form][4]+' · '+s.world.entities[desk].name).slice(0,540);
  options.push({...o,...price,description});
 }
 for(const {fact:k,site,title} of sources){
  if(site!==location||rows.editions[k]||!publicSource(s,k))continue;
  const draft=rows.drafts[k];
  if(draft?.until>start){
   if(draft.editor===id)add(withdraw,k,'Withdraw the draft of '+title);
   else add(check,k,'Check the transcription against '+title);
  }else for(const path of available(s,id))add(edit,k,'Prepare a public reading of '+title,path);
 }
 for(const [k,b] of Object.entries(rows.editions)){
  const local=b.location===location||own(rows.copies[location],k);
  if(local){
   (out.exhibits??=[]).push({title:b.title,form:b.form,origin:b.location,checked:b.at,
    ...(a.knowledge.includes(b.fact)?{fact:b.fact}:{})});
   add(read,k,'Read the checked edition of '+b.title);
  }else if(own(rows.readers[id],k))add(carry,k,'Lodge an attributed copy of '+b.title);
 }
 return out;
}
export function nationalService(s,id){
 return choices(s,id,s.time,false);
}
function record(s,rows,x,revision,cost){
 const {actorId:id,location,desk,kind,subject:k,at,form,fact}=x;
 const p=quote(rows,x,at-cost.seconds);
 if(own(x,'heard')&&(x.heard!==true||kind!==read||!s.actors[id].knowledge.includes(fact)))invalid();
 if(!p||p.form!==form||p.fact!==fact||cost.seconds!==p.seconds||cost.stamina!==p.stamina||
    !own(s.world.entities,desk)||!own(s.world.entities,location))invalid();
 if(kind===edit||kind===check){
  const v=publicSource(s,k)&&knownSources(s,id).find(t=>t.fact===k);
  if(!v||v.site!==location||v.at>at-cost.seconds||v.revision>=revision||
     s.world.facts[k].revision>v.revision)invalid();
  if(kind===edit){
   rows.drafts[k]={form,editor:id,location,desk,at,revision,until:at+week};
   return [];
  }
  const d=rows.drafts[k];
  rows.editions[k]={form,fact,editor:d.editor,edited:d.revision,checker:id,org:v.org,title:v.title,location,desk,at,revision};
  delete rows.drafts[k];
 }else if(kind===withdraw){
  delete rows.drafts[k];return [];
 }else if(kind===carry){
  (rows.copies[location]??={})[k]={carrier:id,desk,at,revision};
  return [];
 }
 (rows.readers[id]??={})[k]={location,at,revision};
 return x.heard?[]:[fact];
}
export function settleNational(s,o){
 const {actorId:id,kind,subject:k,path,form,location,desk,fact,unmetered}=o;
 const expected=choices(s,id,s.time-o.seconds,true).options.find(t=>t.kind===kind&&t.subject===k&&t.path===path);
 if(!expected||Object.keys(expected).some(key=>o[key]!==expected[key]))invalid();
 const rows=s.nationalArchives??empty(),x={location,desk,form,fact,unmetered};
 if(kind===read&&s.actors[id].knowledge.includes(fact))x.heard=true;
 x.learned=record(s,rows,{...o,...x,at:s.time},s.revision,o);
 if(kind===check)s.world.facts[fact]=edition(s,k,rows.editions[k]);
 s.actors[id].knowledge.push(...x.learned);
 s.nationalArchives=rows;
 return x;
}
export function validateNational(s,results){
 const rows=empty();
 let found=false;
 for(const r of results){
  const x=r.civic;
  if(!x?.kind?.startsWith('archive-'))continue;
  const {actorId:id,location,subject:k,targetId,at}=x;
  if(!r.success||r.roll!==null||r.manaDelta!==0||!own(s.actors,id)||!own(s.world.facts,k)||
     s.targets[targetId]?.location!==location||!Number.isSafeInteger(at)||at>s.time)invalid();
  const learned=record(s,rows,x,r.revision,{seconds:r.elapsed,stamina:-(r.staminaDelta??0)});
  if(!isDeepStrictEqual(learned,x.learned)||!isDeepStrictEqual(learned,r.discovery?.learned??[])||
     !learned.every(f=>s.actors[id].knowledge.includes(f)))invalid();
  found=true;
 }
 for(const [k,b] of Object.entries(rows.editions)){
  if(!isDeepStrictEqual(s.world.facts[b.fact],edition(s,k,b)))invalid();
 }
 if(found?!isDeepStrictEqual(rows,s.nationalArchives):own(s,'nationalArchives'))invalid();
}
