// Named generations are reconstructed from the life clock and recorded
// family edges. The settlement roll has its own headcount. An oral account
// has a chain of speakers, never the standing of a first-hand study.
import {createHash} from 'node:crypto';
import {isDeepStrictEqual as same} from 'node:util';
import {YEAR,raceOf,racialProfile,racialAdultYears,allowsPersonalPath} from './species.mjs';
import {embodiedVitality} from './native-durability.mjs';
import {nativeAttainments} from './ancestry-evidence.mjs';
import {mentorships} from './professions.mjs';
import {present,willing} from './homeland-belonging.mjs';
import {openTerritory} from './homeland-registry.mjs';

const own=(v,k)=>!!v&&Object.hasOwn(v,k);
const empty=()=>({requests:{},heard:{}});
const invalid=()=>{throw Error('invalid generational account')};
const term=3*86400;
const key=(student,teller,source)=>'fact-telling-'+createHash('sha256')
 .update(JSON.stringify([student,teller,source])).digest('hex').slice(0,32);
const rates={ask:[90,1],decline:[30,0],cancel:[30,0],withdraw:[30,0],refuse:[30,0],
 hear:[480,1],compare:[720,2]};
// A storyteller can draw on an attained discipline without invoking it.
// The listener needs no corresponding rank and receives no training proof.
const forms={
 ordinary:[900,2,'Place the events in order with counting stones'],
 martial:[780,4,'Pace out the route and pause at each change of footing'],
 arcane:[960,3,'Turn a lantern to show which details depend on the light'],
 soul:[1020,2,'Change the cadence to distinguish each remembered voice'],
 runic:[1140,3,'Chalk a separate sign for every hand that made a copy'],
 dimensional:[1080,3,'Fold a sheet to set distant places side by side'],
 transmutation:[960,3,'Order the seasons by the growth rings in a piece of wood'],
 covenant:[840,2,'Use a call and an answering refrain to distinguish promises'],
 mysticism:[1080,2,'Separate the words of the dedication from later observances']
};
function age(s,id,time){
 const l=s.lifecycles?.[id];
 if(!l||time<l.registeredAt)return;
 return BigInt(l.ageSeconds)+BigInt((l.death?.time??time)-l.registeredAt);
}
function timeline(s,id){
 const a=s.actors[id],l=s.lifecycles?.[id],k=s.kinship?.[id],body=a.living;
 const status=l?.death?'deceased':s.reincarnations?.[id]?'reincarnated':s.otherworld?.[id]?.released?
  'released':body?.health?.hp?'living':'incapacitated';
 const race=raceOf(body),p=racialProfile(race,s),duration=age(s,id,s.time);
 const years=duration===undefined?undefined:Number(duration/BigInt(YEAR));
 const row={id,site:a.location,status,parents:[...k?.parents??[]],caregivers:Object.keys(k?.caregivers??{}),
  children:[],wards:[],houses:[...k?.houses??[]],paths:nativeAttainments(s,id).filter(x=>x.stage>0).map(x=>x.path)};
 if(years!==undefined)row.years=years;
 if(p){
  row.race=race;
  row.adultYears=p.adultYears;
  if(years!==undefined)row.adult=years>=p.adultYears;
  // Expectancy can increase through cultivation. It is never a date of death.
  if(status==='living')row.typicalYears=p.typicalLifespan*embodiedVitality(s,id).longevityFactor;
 }
 const origin=s.populationOrigins?.[id];
 if(origin)row.origin={kind:origin.kind,site:origin.location,at:origin.time};
 return row;
}
export function generationAtlas(s){
 const people=Object.keys(s.actors).map(id=>timeline(s,id)),byId=new Map(people.map(p=>[p.id,p]));
 const totals={named:people.length,living:0,deceased:0,incapacitated:0,released:0,reincarnated:0,
  children:0,adults:0,unclassified:0,births:0,arrivals:0};
 for(const p of people){
  totals[p.status]++;
  if(p.status==='living')totals[p.adult===undefined?'unclassified':p.adult?'adults':'children']++;
  if(p.origin?.kind==='birth')totals.births++;
  if(p.origin?.kind==='arrival')totals.arrivals++;
  for(const parent of p.parents)byId.get(parent)?.children.push(p.id);
  for(const carer of p.caregivers)byId.get(carer)?.wards.push(p.id);
 }
 const transmissions=Object.values(s.generationLines?.heard??{}).flatMap(v=>Object.values(v).map(r=>({...r})))
  .sort((a,b)=>a.revision-b.revision);
 return {people,totals,transmissions};
}

function relation(s,student,teller,at,mentors){
 if(student===teller)return;
 const young=age(s,student,at),older=age(s,teller,at),k=s.kinship?.[student];
 const adult=BigInt(racialAdultYears(s.actors[teller].living,s))*BigInt(YEAR);
 if(young===undefined||older===undefined||young<3n*BigInt(YEAR)||older<adult||older<=young)return;
 if(k?.parents?.includes(teller))return 'parent';
 if(own(k?.caregivers,teller))return 'caregiver';
 if(mentors.some(v=>v.student===student&&v.mentor===teller&&v.status==='completed'))return 'teacher';
 if(older-young>=adult)return 'elder';
}
function firstHand(s,id,start,revision){
 const readings=new Map(),known=new Set(s.actors[id].knowledge);
 function add(source,v,origin){
  const f=s.world.facts[source];
  if(!known.has(source)||!v||v.at>start||v.revision>=revision||!own(s.world.entities,origin)||
     f?.discovery!=='narrative'||!['fact','belief'].includes(f.kind)||f.revision>v.revision||
     readings.has(source))return;
  readings.set(source,{source,origin,depth:0});
 }
 for(const [k,v] of Object.entries(s.civilMemory?.studies?.[id]??{}))add(k,v,v.origin);
 for(const [k,v] of Object.entries(s.legacyStudies?.readers?.[id]??{}))add(k,v,v.site);
 for(const [k,v] of Object.entries(s.nationalStudies?.readers?.[id]??{}))if(v.kind==='country')add(k,v,v.site);
 return readings;
}
function pool(s,rows,teller,start,revision){
 const options=firstHand(s,teller,start,revision);
 // An earlier telling remains attributed, even after the reader later
 // visits the source and compares the two accounts.
 for(const [source,x] of Object.entries(rows.heard[teller]??{})){
  if(x.at>start||x.revision>=revision||!s.actors[teller].knowledge.includes(x.fact))continue;
  options.set(source,{source,origin:x.origin,via:x.fact,depth:x.depth,checked:!!x.checkedRevision});
 }
 return options;
}
function fee(verb,path,checked){
 if(verb==='tell')return own(forms,path)?[forms[path][0]-(checked?180:0),forms[path][1]]:undefined;
 return own(rates,verb)&&path===undefined?rates[verb]:undefined;
}
const earlier=(p,start)=>p&&p.at<=start&&p.until>start;
function choices(s,id,start,settling){
 const options=[],out={options},rows=s.generationLines??empty(),a=s.actors[id],site=a?.location;
 if(!s.civilMemory&&!s.legacyStudies&&!s.nationalStudies&&!s.generationLines)return out;
 if(!present(s,id,site)||!openTerritory(s,site))return out;
 const h=a.living.health,revision=settling?s.revision:s.revision+1;
 const mine=rows.heard[id],request=rows.requests[id];
 const who=k=>s.actors[k].living.name??k;
 const hear=(v,student)=>!own(rows.heard[student],v.source)&&
  !own(s.world.facts,key(student,id,v.source))&&!s.actors[student].knowledge.includes(v.source);
 function add(verb,subject,student,teller,description,extra={},deadline){
  const [seconds,n]=fee(verb,extra.path,extra.checked),stamina=own(h,'stamina')?n:0;
  if(!Number.isSafeInteger(start+seconds+term)||deadline!==undefined&&start+seconds>deadline||
     stamina&&(h.injuries?.some(i=>i.blocks?.includes('exertion'))||!settling&&h.stamina<stamina))return;
  options.push({kind:'generation-'+verb,subject,student,teller,...extra,description:description.slice(0,540),
   seconds,stamina,cost:0});
 }
 if(mine){
  const original=firstHand(s,id,start,revision);
  out.retellings=Object.values(mine).map(({fact,teller,at,path,depth,checkedAt})=>({fact,teller,at,path,depth,
   ...(checkedAt!==undefined?{checkedAt}:{})}));
  for(const [source,v] of Object.entries(mine))
   if(v.origin===site&&!v.checkedRevision&&original.get(source)?.origin===site)
    add('compare',source,id,v.teller,'Check the remembered account against the local record');
 }
 if(earlier(request,start)){
  const {teller,until}=request;
  if(!request.fact)add('cancel',teller,id,teller,'Withdraw the request',{},until);
  else{
   add('refuse',teller,id,teller,'Decline the telling',{},until);
   if(request.site===site&&present(s,teller,site)&&willing(s,id,teller,true)&&willing(s,teller,id,true)&&
      !own(s.world.facts,request.fact)&&!a.knowledge.includes(request.source))
    add('hear',teller,id,teller,'Listen to '+who(teller)+' · '+forms[request.path][2],{},until);
  }
 }else{
  const mentors=mentorships(s,id);
  for(const [teller,v] of Object.entries(s.actors)){
   if(v.location!==site||!present(s,teller,site))continue;
   const tie=relation(s,id,teller,start,mentors);
   if(!tie||!willing(s,id,teller,tie!=='elder'))continue;
   const stories=pool(s,rows,teller,start,revision);
   if(![...stories.values()].some(t=>!own(mine,t.source)&&!a.knowledge.includes(t.source)&&
      !own(s.world.facts,key(id,teller,t.source))))continue;
   add('ask',teller,id,teller,'Ask '+who(teller)+' for a remembered local account',{tie});
  }
 }
 for(const [student,r] of Object.entries(rows.requests)){
  if(r.teller!==id||!earlier(r,start))continue;
  if(r.fact){add('withdraw',student,student,id,'Withdraw the offered telling',{},r.until);continue;}
  add('decline',student,student,id,'Decline the request from '+who(student),{},r.until);
  if(r.site!==site||!present(s,student,site)||!willing(s,id,student,r.tie!=='elder'))continue;
  const paths=['ordinary',...nativeAttainments(s,id).filter(t=>t.stage>0&&allowsPersonalPath(a.living,t.path,s)).map(t=>t.path)];
  for(const v of pool(s,rows,id,start,revision).values())if(hear(v,student)){
   for(const path of paths)add('tell',key(student,id,v.source),student,id,
    forms[path][2]+' for '+who(student)+' · '+s.world.facts[v.source].text,{source:v.source,path,...(v.checked?{checked:true}:{})},r.until);
  }
 }
 return out;
}
export function generationView(s,id){
 return choices(s,id,s.time,false);
}
function version(s,p,revision){
 const f=s.world.facts[p.source];
 return {entityId:p.site,kind:f.kind,discovery:'narrative',revision,
  text:(f.kind==='belief'?'Disputed tradition':'Retelling')+' · '+forms[p.path][2]+' · '+f.text};
}
function record(s,rows,x,revision,paid,write){
 const {actorId:id,kind,student,teller,subject,location:site,path,at,unmetered}=x;
 const verb=kind.slice('generation-'.length),r=rows.requests[student],start=at-paid.seconds;
 const voice=verb==='tell'?pool(s,rows,teller,start,revision).get(x.source):undefined;
 const price=fee(verb,path,voice?.checked);
 if(!price||typeof unmetered!=='boolean'||!own(s.actors,student)||!own(s.actors,teller)||student===teller||
    !own(s.world.entities,site)||!Number.isSafeInteger(at+term)||start<0||paid.seconds!==price[0]||
    paid.stamina!==(unmetered?0:price[1])||
    id!==(['tell','decline','withdraw'].includes(verb)?teller:student))invalid();
 if(verb==='ask'){
  // Later changes of household, body or office cannot undo the meeting.
  // The speaker still needs a real earlier reading or received account.
  const prior=pool(s,rows,teller,start,revision);
  if(subject!==teller||r?.until>start||!['parent','caregiver','teacher','elder'].includes(x.tie)||
     age(s,student,start)===undefined||age(s,teller,start)===undefined||
     ![...prior.keys()].some(k=>!own(rows.heard[student],k)))invalid();
  rows.requests[student]={site,teller,tie:x.tie,at,until:at+term,revision};
 }else if(verb==='compare'){
  const v=rows.heard[id]?.[subject];
  if(!v||v.teller!==teller||v.origin!==site||v.at>start||v.checkedRevision||
     firstHand(s,id,start,revision).get(subject)?.origin!==site)invalid();
  v.checkedAt=at;v.checkedRevision=revision;
 }else{
  if(!earlier(r,start)||r.until<at||r.teller!==teller||r.revision>=revision)invalid();
  if(verb==='tell'){
   if(r.fact||!voice||site!==r.site||subject!==key(student,id,x.source)||s.world.facts[subject]?.revision<=revision||
      own(rows.heard[student],x.source))invalid();
   rows.requests[student]={...r,at,until:at+term,revision,fact:subject,source:x.source,path,
    depth:voice.depth+1,origin:voice.origin,...(voice.via?{via:voice.via}:{})};
   return [];
  }
  if(subject!==(['decline','withdraw'].includes(verb)?student:teller)||
     !!r.fact!==['hear','withdraw','refuse'].includes(verb))invalid();
  delete rows.requests[student];
  if(verb==='hear'){
   const {fact,source,depth,origin,tie,path,via}=r;
   if(r.site!==site||own(rows.heard[id],source))invalid();
   const f=version(s,r,revision);
   if(write){
    if(own(s.world.facts,fact)||s.actors[id].knowledge.includes(fact))invalid();
    s.world.facts[fact]=f;
    s.actors[id].knowledge.push(fact);
   }
   if(!same(s.world.facts[fact],f)||!s.actors[id].knowledge.includes(fact))invalid();
   (rows.heard[id]??={})[source]={student,teller,site,source,fact,origin,path,depth,tie,at,revision,...(via?{via}:{})};
   return [fact];
  }
 }
 return [];
}
export function settleGeneration(s,o){
 const {actorId:id,kind,subject,path,student,teller,source,tie}=o;
 const selected=choices(s,id,s.time-o.seconds,true).options.find(v=>v.kind===kind&&v.subject===subject&&v.path===path);
 if(!selected||Object.keys(selected).some(k=>o[k]!==selected[k]))invalid();
 const a=s.actors[id],x={location:a.location,student,teller,...(source?{source}:{}),...(tie?{tie}:{}),
  unmetered:!own(a.living.health,'stamina')};
 x.learned=record(s,s.generationLines??=empty(),{...o,...x,at:s.time},s.revision,o,true);
 return x;
}
export function validateGeneration(s,results){
 const rows=empty();
 let found=false;
 for(const r of results){
  const x=r.civic;
  if(!x?.kind?.startsWith('generation-'))continue;
  if(!r.success||r.roll!==null||r.manaDelta!==0||!own(s.actors,x.actorId)||
     s.targets[x.targetId]?.location!==x.location||x.at>s.time||!Number.isSafeInteger(x.at)||
     own(x,'tie')!==(x.kind==='generation-ask')||own(x,'source')!==(x.kind==='generation-tell'))invalid();
  const learned=record(s,rows,x,r.revision,{seconds:r.elapsed,stamina:-(r.staminaDelta??0)},false);
  if(!same(learned,x.learned)||!same(learned,r.discovery?.learned??[]))invalid();
  found=true;
 }
 if(found?!same(rows,s.generationLines):own(s,'generationLines'))invalid();
}
