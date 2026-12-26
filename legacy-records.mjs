// Historic polities are catalogue entries, never new present-day landowners.
// Each account is a local citation. Its registration teaches nobody.
import {createHash} from 'node:crypto';
import {isDeepStrictEqual as same} from 'node:util';
import {territorySurveyAllowed} from './creature-territory.mjs';
import {ancientCivilisations,ancientTraces,ancientVoices} from './ancient-civilisations.mjs';
import {present} from './homeland-belonging.mjs';
import {openTerritory} from './homeland-registry.mjs';
const own=(o,k)=>!!o&&Object.hasOwn(o,k);
const only=(x,fields)=>x&&typeof x==='object'&&!Array.isArray(x)&&Object.keys(x).every(k=>fields.includes(k));
const clean=(x,n)=>typeof x==='string'&&x.length&&x.length<=n&&x.trim()===x;
const key=x=>clean(x,56)&&/^[a-z][a-z0-9-]*$/.test(x)&&!['constructor','prototype'].includes(x);
const code=(site,legacy,ref)=>'fact-culture-legacy-'+createHash('sha256').update(JSON.stringify([site,legacy,ref])).digest('hex').slice(0,32);
const invalid=()=>{throw Error('invalid legacy record')};
const ledger=()=>({readers:{}});
const types=['legacies','wars'];
const venues=['city','village','settlement','town','port','estate','academy','community'];
export const canStudyTrace=(s,id,trace,seconds)=>!trace.survey||territorySurveyAllowed(s,id,trace.survey,seconds);
function entries(s,type){
 return Object.entries(s.legacyRecords?.[type]??{}).map(([id,x])=>({
  id,...structuredClone(x),sites:[...new Set(x.accounts.map(a=>a.site))]}));
}
export const olderWars=s=>entries(s,'wars');
export const legacySurvey=s=>[...ancientCivilisations(s),...entries(s,'legacies')];
const factRow=(entityId,text,belief,revision)=>({entityId,text,kind:belief?'belief':'fact',discovery:'narrative',revision});
const accountRef=(index)=>'account-'+index;

export function validateLegacyRecords(s){
 if(!own(s,'legacyRecords'))return;
 const rows=s.legacyRecords;
 if(!only(rows,types)||!types.every(t=>rows[t]&&typeof rows[t]==='object'&&!Array.isArray(rows[t]))||
    !types.some(t=>Object.keys(rows[t]).length))invalid();
 const reserved=new Set([...ancientCivilisations(s).map(x=>x.id),'windholm-three-fires']);
 const organisation=k=>typeof k==='string'&&own(s.organisations,k)&&own(s.world.entities,k);
 for(const t of types)for(const [id,x] of Object.entries(rows[t])){
  const war=t==='wars',field=war?'sides':'successors';
  if(!key(id)||reserved.has(id)||own(s.world.entities,id)||own(s.militaryCampaigns,id)||
     !only(x,['name','period','accounts',field,'revision'])||!clean(x.name,100)||!clean(x.period,100)||
     !Number.isSafeInteger(x.revision)||x.revision<0||x.revision>s.revision||!Array.isArray(x.accounts)||
     x.accounts.length<(war?2:1)||x.accounts.length>12)invalid();
  if(war||own(x,field)){
   const a=x[field];
   if(!Array.isArray(a)||a.length<(war?2:1)||a.length>16||new Set(a).size!==a.length||
      a.some(k=>!organisation(k)&&!(war&&key(k)&&(own(rows.legacies,k)&&rows.legacies[k].revision<=x.revision||
       ['first-empire','astral-civilisation','iron-kings','serpent-dynasty','first-dragons'].includes(k)))))invalid();
  }
  reserved.add(id);
  const seen=new Set();
  for(const [i,a] of x.accounts.entries()){
   if(!only(a,['site','title','text','belief','fact'])||typeof a.site!=='string'||!venues.includes(s.world.entities[a.site]?.kind)||
      !clean(a.title,100)||!clean(a.text,750)||own(a,'belief')&&typeof a.belief!=='boolean'||
      seen.has(a.text)||a.fact!==code(a.site,id,accountRef(i))||
      !same(s.world.facts[a.fact],factRow(a.site,a.title+' · '+a.text,a.belief,x.revision)))invalid();
   seen.add(a.text);
  }
 }
}
export function registerLegacyRecords(s,input){
 if(!only(input,types))invalid();
 const rows=structuredClone(s.legacyRecords??{wars:{},legacies:{}}),facts={...s.world.facts},added=[];
 for(const t of types)if(own(input,t)){
  const bucket=input[t];
  if(!bucket||typeof bucket!=='object'||Array.isArray(bucket)||!Object.keys(bucket).length)invalid();
  for(const [id,x] of Object.entries(bucket)){
   if(!key(id)||own(rows[t],id)||!x||own(x,'revision')||!Array.isArray(x.accounts)||x.accounts.length>12)invalid();
   const row=rows[t][id]={...structuredClone(x),revision:s.revision};
   for(const [i,a] of row.accounts.entries()){
    if(!a||own(a,'fact')||!clean(a.site,80)||!own(s.world.entities,a.site)||!openTerritory(s,a.site))invalid();
    const k=a.fact=code(a.site,id,accountRef(i));
    if(own(facts,k))invalid();
    facts[k]=factRow(a.site,a.title+' · '+a.text,a.belief,s.revision);
   }
   added.push(id);
  }
 }
 if(!added.length||added.length>40)invalid();
 validateLegacyRecords({...s,legacyRecords:rows,world:{...s.world,facts}});
 s.legacyRecords=rows;
 s.world.facts=facts;
 return added;
}

// A copied account is not a citation. A resolved field record is usable
// at its original venue, including a remnant with its own survey terms.
export function knownTraces(s,id){
 const a=s.actors[id],known=new Set(a?.knowledge),rows=[];
 for(const [fact,row] of Object.entries(s.legacyStudies?.readers?.[id]??{}))
  if(known.has(fact)&&s.world.facts[fact]?.kind==='fact')rows.push({fact,...row});
 const fires='fact-windholm-three-fires',reading=s.civilMemory?.studies?.[id]?.[fires];
 if(reading&&known.has(fires)&&s.world.facts[fires]?.kind==='fact')
  rows.push({fact:fires,site:reading.origin,title:'The Three Fires accords',id:'three-fires',kind:'war',
   legacy:'windholm-three-fires',at:reading.at,revision:reading.revision});
 // A dated inscription is another source in its own right. Hearing it
 // locally never adds either of its underlying records to the listener.
 for(const [fact,m] of Object.entries(s.warMemories?.memorials??{})){
  const direct=s.warMemories.readers?.[id]?.[fact],local=s.civilMemory?.studies?.[id]?.[fact];
  const r=direct??(local?.origin===m.site?local:undefined);
  if(r&&known.has(fact)&&s.world.facts[fact]?.kind==='fact')
   rows.push({fact,site:m.site,title:m.title,id:fact,kind:'war',legacy:fact,at:r.at,revision:r.revision});
 }
 if(known.size)for(const t of ancientTraces(s))if(known.has(t.fact)&&s.world.facts[t.fact]?.kind==='fact')
  rows.push({...t,revision:s.world.facts[t.fact].revision,at:0});
 return rows;
}
const prices={'legacy-read':[480,1],'legacy-account':[600,2],'legacy-compare':[900,2]};
function localAccounts(s,site){
 const out=[];
 for(const t of types)for(const [legacy,row] of Object.entries(s.legacyRecords?.[t]??{})){
  for(const [i,a] of row.accounts.entries())if(a.site===site)
   out.push({...a,legacy,id:accountRef(i),kind:t==='wars'?'war':'legacy'});
 }
 return out;
}
function paired(s,site,studies,refs){
 if(!Array.isArray(refs)||refs.length!==2||refs[0]>=refs[1]||
    refs.some(k=>!own(studies,k)||studies[k].pair||studies[k].kind==='war'||s.world.facts[k]?.kind!=='fact'))return;
 const [a,b]=refs.map(k=>studies[k]);
 if(a.site===b.site||a.legacy!==b.legacy||![a.site,b.site].includes(site)||
    [a.site,b.site].some(p=>own(studies,code(p,a.legacy,refs))))return;
 return {id:refs,site,legacy:a.legacy,kind:'legacy',title:a.title+' / '+b.title,
  text:refs.map(k=>s.world.facts[k].text).join(' / ')};
}
export function legacyReading(s,id){
 const options=[],out={options},a=s.actors?.[id],site=a?.location;
 if(!present(s,id,site)||!openTerritory(s,site))return out;
 const studies=s.legacyStudies?.readers?.[id]??{},h=a.living.health;
 function add(kind,v){
  if(!v)return;
  const {legacy,id:ref,title,kind:form,text}=v,subject=code(site,legacy,ref);
  const [seconds,n]=prices[kind],stamina=own(h,'stamina')?n:0,belief=!!v.belief,account=title+' · '+text;
  const f=s.world.facts[subject];
  if(own(studies,subject)||!Number.isSafeInteger(s.time+seconds)||stamina&&(h.stamina<n||
     h.injuries?.some(i=>i.blocks?.includes('exertion')))||f&&!same(f,factRow(site,account,belief,f.revision)))return;
  options.push({kind,subject,legacy,form,ref,title,account,belief,seconds,stamina,cost:0,
   description:(belief?'Listen to a disputed tradition':Array.isArray(ref)?'Compare two local readings':'Consult the record')+' · '+title});
 }
 for(const v of ancientVoices(s,site))add('legacy-read',v);
 for(const v of localAccounts(s,site))add('legacy-account',v);
 const keys=Object.keys(studies).filter(k=>a.knowledge.includes(k)&&!studies[k].pair);
 for(const k of keys)if(studies[k].site===site)for(const j of keys)if(studies[j].site!==site)
  add('legacy-compare',paired(s,site,studies,[j,k].sort()));
 return out;
}
function record(s,rows,x,revision,write){
 const {actorId:id,location:site,kind,subject:k,form,legacy,ref,title,account,heard,belief,at}=x;
 const a=s.actors[id],studies=rows.readers[id]??={};
 if(!a||!own(s.world.entities,site)||!own(prices,kind)||!['legacy','war','remnant'].includes(form)||
    !clean(legacy,100)||!clean(title,240)||!clean(account,2200)||!account.startsWith(title+' · ')||
    k!==code(site,legacy,ref)||own(studies,k)||typeof heard!=='boolean'||typeof belief!=='boolean')invalid();
 if(kind==='legacy-read'){
  if(!clean(ref,120)||form==='war')invalid();
 }else{
  const v=kind==='legacy-account'?localAccounts(s,site).find(t=>t.fact===k):paired(s,site,studies,ref);
  if(!v||v.title!==title||v.kind!==form||v.legacy!==legacy||!!v.belief!==belief||v.title+' · '+v.text!==account||
     kind==='legacy-account'&&s.world.facts[k].revision>=revision)invalid();
 }
 if(write&&!own(s.world.facts,k))s.world.facts[k]=factRow(site,account,belief,revision);
 const f=s.world.facts[k];
 if(!f||f.revision>revision||heard&&f.revision===revision||!same(f,factRow(site,account,belief,f.revision)))invalid();
 studies[k]={id:Array.isArray(ref)?k:ref,site,title,legacy,kind:form,revision,at,...(Array.isArray(ref)?{pair:ref}:{})};
 if(write&&!heard)a.knowledge.push(k);
 if(!a.knowledge.includes(k))invalid();
 return heard?[]:[k];
}
export function settleLegacy(s,o){
 const {actorId:id,subject,legacy,ref,title,account,form,belief}=o,a=s.actors[id],location=a.location;
 if(!present(s,id,location)||!openTerritory(s,location))invalid();
 const x={location,legacy,ref,title,account,form,belief,heard:a.knowledge.includes(subject),unmetered:!own(a.living.health,'stamina')};
 x.learned=record(s,s.legacyStudies??=ledger(),{...o,...x,at:s.time},s.revision,true);
 return x;
}
export function validateLegacy(s,results){
 const rows=ledger();
 for(const r of results){
  const x=r.civic;
  if(!x.kind.startsWith('legacy-'))continue;
  const p=prices[x.kind];
  if(!p||r.elapsed!==p[0]||typeof x.unmetered!=='boolean'||(r.staminaDelta??0)!==-(x.unmetered?0:p[1])||
     s.targets[x.targetId]?.location!==x.location||x.path!==undefined)invalid();
  const learned=record(s,rows,x,r.revision,false);
  if(!same(x.learned,learned)||!same(r.discovery?.learned??[],learned))invalid();
 }
 if(Object.keys(rows.readers).length?!same(rows,s.legacyStudies):own(s,'legacyStudies'))invalid();
}
