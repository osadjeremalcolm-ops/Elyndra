// A public reading gives a particular person a citation, not citizenship,
// authority or private court intelligence. Distinguish later study of a
// familiar document from first learning the words from another speaker.
import {createHash} from 'node:crypto';
import {isDeepStrictEqual} from 'node:util';
import {nationalVoices} from './national-societies.mjs';
import {knownSources,familySources} from './national-sources.mjs';
import {present} from './homeland-belonging.mjs';
import {openTerritory} from './homeland-registry.mjs';
import {jurisdictionAt} from './political-geography.mjs';

const own=(o,k)=>!!o&&Object.hasOwn(o,k);
const prices={lineage:[600,2],country:[360,1],law:[480,1],chronicle:[660,2],transition:[300,1],compare:[900,2]};
const invalid=()=>{throw Error('invalid national study')};
const code=(site,org,kind,ref)=>'fact-culture-country-'+createHash('sha256').update(
 JSON.stringify([site,org,kind,ref])).digest('hex').slice(0,32);
const title=(s,org)=>s.world.entities[org].name;
const empty=()=>({readers:{}});
function law(s,h,f){
 const rule=f.succession,parts=[];
 if(rule.legitimacy)parts.push('The register admits these standings under its descent rule — '+rule.legitimacy.join(', ')+'.');
 if(rule.descendantOf)parts.push('The house checks the line of descent before a name can go forward.');
 if(rule.vacancy==='seniority')parts.push('When the office falls vacant, the nearer generation has precedence. Birth order breaks a tie within that generation. An equal claim stays unsettled.');
 else parts.push('The roll gives no automatic order of succession on a vacancy.');
 parts.push('A nomination still needs the candidate’s own answer.');
 return {org:f.organisation,kind:'law',ref:h,title:title(s,h)+' · Succession roll',text:parts.join(' ')};
}
function sources(s,id,site){
 const out=[],j=jurisdictionAt(s,site),a=s.actors[id],known=new Set(a.knowledge);
 for(const v of nationalVoices(s,site)){
  out.push({org:v.org,title:v.name+' · '+v.institution,kind:'country',ref:v.province,text:v.text});
 }
 // Only the actual seat publishes the law for its own jurisdiction.
 // No biographies, bloodline probabilities or claimant lists are read out.
 if(j?.seat===site&&!j.occupied)for(const [h,f] of Object.entries(s.families??{})){
  if(!f.succession||f.organisation!==j.administration||!own(s.world.entities,h))continue;
  const row=law(s,h,f);
  out.push(row);
  const roll=code(site,row.org,'law',h);
  if(own(s.nationalStudies?.readers[id],roll))for(const ref of familySources(s,row.org)){
   const f=s.world.facts[ref];
   if(!known.has(ref))continue;
   const study=s.civilMemory?.studies?.[id]?.[ref];
   // A published court custom can be compared after it has been learned.
   // Other evidence needs the public history desk's original citation.
   if(!study&&ref!=='fact-culture-'+row.org+'-court')continue;
   out.push({org:row.org,ref,kind:'lineage',title:title(s,h)+' · House record',
    text:f.text+' / '+s.world.facts[roll].text});
  }
 }
 for(const [ref,x] of Object.entries(s.dynasticChronicles??{})){
  if(x.site!==site)continue;
  const prior=x.disputes??x.after;
  if(prior){
   const y=s.dynasticChronicles[prior];
   if(!known.has(code(y.site,y.org,'chronicle',prior)))continue;
  }
  const heading=[x.period,x.holder,x.house&&title(s,x.house)].filter(Boolean).join(' · ');
  out.push({org:x.org,kind:'chronicle',ref,title:x.title,text:heading+' · '+x.account,
   ...(x.kind==='tradition'?{belief:true}:{})});
 }
 // A publicly delivered annal and personal knowledge are both necessary.
 // This cannot release news from a private handover or a remote office.
 for(const [ref,e] of Object.entries(s.geopolitics?.annals??{})){
  if(e.kind!=='succession'||!known.has(ref)||!(e.location===site||e.copies?.[site]<=s.time))continue;
  const org=e.from,notice=s.world.facts[ref];
  if(!notice||!own(s.world.entities,org))continue;
  out.push({org,kind:'transition',ref,title:title(s,org)+' · Transfer of office',text:notice.text});
 }
 return out;
}
export function nationalReading(s,id){
 const options=[],out={options},a=s.actors?.[id],site=a?.location;
 if(!present(s,id,site)||!openTerritory(s,site))return out;
 const studies=s.nationalStudies?.readers[id]??{},h=a.living.health;
 const records=knownSources(s,id);
 if(records.length)out.studies=records;
 function add({org,kind,title,ref,text,belief=false}){
  const subject=code(site,org,kind,ref),[seconds,n]=prices[kind],stamina=own(h,'stamina')?n:0;
  if(own(studies,subject)||!Number.isSafeInteger(s.time+seconds)||stamina&&(h.stamina<n||
     h.injuries?.some(i=>i.blocks?.includes('exertion'))))return;
  const account=title+' · '+text,existing=s.world.facts[subject];
  if(existing&&(existing.entityId!==site||existing.text!==account||existing.kind!==(belief?'belief':'fact')||existing.discovery!=='narrative'))return;
  options.push({kind:'nation-'+kind,subject,seconds,stamina,cost:0,description:(kind==='compare'?
    'Compare the two local accounts of ':belief?'Hear a disputed account · ':'Consult ')+title,
    org,ref,title,account,belief});
 }
 for(const x of sources(s,id,site))add(x);
 // The local reader can identify how an account differs elsewhere only
 // after personally consulting both. Each unordered pair yields one folio.
 const countries=records.filter(v=>v.kind==='country');
 for(const here of countries)if(here.site===site)for(const away of countries){
  if(away.site===site||here.org!==away.org)continue;
  const pair=[here.fact,away.fact].sort();
  if(own(studies,code(away.site,here.org,'compare',pair)))continue;
  add({org:here.org,kind:'compare',ref:pair,title:title(s,here.org)+' · '+title(s,site)+' and '+title(s,away.site),
   text:pair.map(f=>s.world.facts[f].text).join(' / ')});
 }
 return out;
}
function record(s,rows,x,revision,write){
 const {actorId:id,subject:k,location:site,org,ref,title,account,belief,at,heard}=x;
 const kind=x.kind.slice(7),a=s.actors[id],ledger=rows.readers[id]??={};
 if(!a||!own(s.world.entities,site)||!own(s.world.entities,org)||!own(prices,kind)||
    typeof title!=='string'||!title||typeof account!=='string'||!account.startsWith(title+' · ')||
    k!==code(site,org,kind,ref)||own(ledger,k)||typeof heard!=='boolean'||typeof belief!=='boolean')invalid();
 if(kind==='chronicle'){
  const d=s.dynasticChronicles?.[ref];
  if(d?.org!==org||d.site!==site||d.revision>=revision||d.title!==title||!account.endsWith(' · '+d.account)||
     (d.kind==='tradition')!==belief)invalid();
 }else if(belief)invalid();
 if(kind==='compare'){
  if(!Array.isArray(ref)||ref.length!==2||ref[0]>=ref[1]||ref.some(f=>ledger[f]?.kind!=='country'||ledger[f].org!==org)||
     ledger[ref[0]].site===ledger[ref[1]].site||!ref.some(f=>ledger[f].site===site)||
     own(ledger,code(ledger[ref[0]].site,org,kind,ref))||own(ledger,code(ledger[ref[1]].site,org,kind,ref))||
     account!==title+' · '+ref.map(f=>s.world.facts[f].text).join(' / '))invalid();
 }else if(typeof ref!=='string')invalid();
 if(kind==='lineage'){
  const f=s.world.facts[ref],law=Object.keys(ledger).find(k=>ledger[k].kind==='law'&&ledger[k].site===site&&ledger[k].org===org);
  const study=s.civilMemory?.studies?.[id]?.[ref];
  if(!familySources(s,org).includes(ref)||!law||!a.knowledge.includes(ref)||f.revision>=revision||
     ref!=='fact-culture-'+org+'-court'&&(!study||study.revision>=revision)||
     account!==title+' · '+f.text+' / '+s.world.facts[law].text)invalid();
 }
 if(kind==='transition'){
  const e=s.geopolitics?.annals?.[ref];
  if(e?.kind!=='succession'||e.from!==org||e.revision>=revision||!a.knowledge.includes(ref)||
     e.location!==site&&!(e.copies?.[site]<=at)||account!==title+' · '+s.world.facts[ref].text)invalid();
 }
 const existing=s.world.facts[k];
 if(write&&!existing)s.world.facts[k]={entityId:site,text:account,kind:belief?'belief':'fact',discovery:'narrative',revision};
 const f=s.world.facts[k];
 if(!f||f.revision>revision||heard&&f.revision===revision||
    !isDeepStrictEqual(f,{entityId:site,text:account,kind:belief?'belief':'fact',discovery:'narrative',revision:f.revision}))invalid();
 ledger[k]={org,site,kind,title,at,revision};
 if(write&&!heard)a.knowledge.push(k);
 if(!a.knowledge.includes(k))invalid();
 return heard?[]:[k];
}
export function settleReading(s,o){
 const {actorId:id,org,ref,title,account,belief,subject}=o,a=s.actors[id],location=a.location;
 if(!present(s,id,location)||!openTerritory(s,location))invalid();
 const x={location,org,ref,title,account,belief,heard:a.knowledge.includes(subject),unmetered:!own(a.living.health,'stamina')};
 x.learned=record(s,s.nationalStudies??=empty(),{...o,...x,at:s.time},s.revision,true);
 return x;
}
export function validateReadings(s,results){
 const rows=empty();let found=false;
 for(const r of results){
  const x=r.civic;
  if(!x.kind.startsWith('nation-'))continue;
  const p=prices[x.kind.slice(7)];
  if(!p||r.elapsed!==p[0]||typeof x.unmetered!=='boolean'||(r.staminaDelta??0)!==-(x.unmetered?0:p[1])||
     s.targets[x.targetId]?.location!==x.location||x.path!==undefined)invalid();
  const learned=record(s,rows,x,r.revision,false);
  if(!isDeepStrictEqual(x.learned,learned)||!isDeepStrictEqual(r.discovery?.learned??[],learned))invalid();
  found=true;
 }
 if(found?!isDeepStrictEqual(rows,s.nationalStudies):own(s,'nationalStudies'))invalid();
}
