// Two different things live here: a private reconstruction from the engine's
// records and the much narrower history a person can preserve in public.
import {createHash} from 'node:crypto';
import {isDeepStrictEqual} from 'node:util';
import {present} from './homeland-belonging.mjs';
import {openTerritory} from './homeland-registry.mjs';
import {ownerAt,opposingSides} from './military-territory.mjs';
import {olderWars} from './legacy-records.mjs';

const own=(o,k)=>!!o&&Object.hasOwn(o,k);
const fires=['fact-windholm-three-fires','fact-era-polity-authority-lineage'];
const labels={war:'Declaration',occupation:'Occupation',recapture:'Recapture',return:'Restoration',
 concession:'Concession',withdrawal:'Withdrawal',truce:'Truce'};
const day=86400,window=3*day;
const prices={pair:[720,2],second:[480,2],withdraw:[30,0],hear:[180,1]};
const fail=()=>{throw Error('invalid war remembrance')};
const empty=()=>({proposals:{},memorials:{},readers:{}});
const code=(site,sources)=>'fact-culture-memorial-'+createHash('sha256')
 .update(JSON.stringify([site,sources])).digest('hex').slice(0,32);
const ordinary=f=>f?.discovery==='narrative'&&['fact','belief'].includes(f.kind)&&
 Object.keys(f).every(k=>['text','revision','entityId','discovery','kind'].includes(k));
const dated=s=>Object.entries(s.geopolitics?.annals??{}).filter(([,e])=>own(labels,e.kind))
 .sort(([,a],[,b])=>a.revision-b.revision);
const sameSides=(a,b)=>a.from===b.from&&a.to===b.to||a.from===b.to&&a.to===b.from;
function threeFires(s){
 const [accord,house]=fires.map(k=>s.world?.facts?.[k]);
 return ordinary(accord)&&ordinary(house)&&accord.entityId==='era-polity'&&house.entityId==='era-polity-authority';
}
function reserve(s,key,site){
 if(!key.startsWith('fact-')||!key.endsWith('-era-formation'))return false;
 const f=s.world.facts[key],t=s.targets?.[key.slice(5)+'-notice'],c=t?.context;
 return ordinary(f)&&f.kind==='fact'&&t?.location===site&&!t.secret&&!t.opportunity&&c?.publicNotice===true&&
  !c.actorId&&!c.check&&!c.method&&!c.requiresKnowledge?.length&&!c.requirements&&c.successFacts.includes(key)&&
  s.militaryCampaigns?.['era-frontier-conflict']?.sides.includes(f.entityId);
}
function district(s,site){
 const [settlement,c]=Object.entries(s.civilianSettlements??{}).find(([,x])=>x.location===site)??[];
 if(c&&(c.displaced||c.deceased))return {settlement,displaced:c.displaced,deceased:c.deceased??0};
}

// A reserve, an unpressed claim and an ultimatum do not establish a war.
// Keep live rolls separate from wartime movement. Only a direct military
// receipt can attribute displacement to that action, even if the attack failed.
export function warHistory(s){
 const annals=dated(s).map(([fact,e])=>({fact,...e})),claims=[],campaigns=[],preparedness=[];
 const records=new Map(),earlier=olderWars(s);
 if(threeFires(s))earlier.push({id:'windholm-three-fires',name:'Hill feuds before the Three Fires accords',
  sites:['era-polity-capital'],accounts:fires.map(fact=>({site:'era-polity-capital',fact}))});
 for(const [id,w] of Object.entries(s.conquest?.wars??{})){
  const status=w.declared!==undefined?'declared':w.cancelled!==undefined?'cancelled':w.expires<=s.time?
   'expired':w.sent!==undefined?'warning':'filed';
  const row={id,status,from:w.from,to:w.to,home:w.home,target:w.target,filed:w.filed,expires:w.expires};
  for(const k of ['sent','arrives','declared','cancelled'])if(own(w,k))row[k]=w[k];
  claims.push(row);
 }
 for(const [id,c] of Object.entries(s.militaryCampaigns??{})){
  const fronts=[];
  for(const [front,f] of Object.entries(s.militaryFronts??{}))if(f.campaign===id){
   const roll=district(s,f.location);
   fronts.push({front,site:f.location,controller:ownerAt(s,f.location),occupations:f.occupations??[],
    ...(roll?{currentRoll:{...roll,at:s.time}}:{})});
  }
  const row={id,name:c.name,sides:c.sides,status:c.status,fronts};
  if(c.status==='planned'){
   preparedness.push(row);
   if(id==='era-frontier-conflict')row.notices=fronts.flatMap(({site})=>{
    const k='fact-'+site.replace(/-town$/,'')+'-era-formation';
    return reserve(s,k,site)?[k]:[];
   });
   continue;
  }
  const w=s.conquest?.wars?.[id];
  if(w)for(const k of ['declared','closed','outcome','returned'])if(own(w,k))row[k]=w[k];
  if(c.coalitions)Object.assign(row,{coalitions:c.coalitions,joined:c.joined??[]});
  Object.assign(row,{annals:[],displacements:[]});
  campaigns.push(row);
  records.set(id,row);
 }
 const events=new Map();
 if(records.size)for(const {result:r} of Object.values(s.history??{})){
  if(r?.status!=='committed')continue;
  const m=r.military,id=m?.campaign??s.militaryFronts?.[m?.front]?.campaign??r.finance?.war,row=records.get(id);
  if(!row)continue;
  if(r.success)events.set(r.revision,id);
  const v=m?.civilian;
  if(v?.displaced>0&&own(s.civilianSettlements,v.settlement))
   row.displacements.push({revision:r.revision,settlement:v.settlement,displaced:v.displaced});
 }
 for(const e of annals){
  if(e.kind==='truce'){
   for(const row of campaigns){
    const c=s.militaryCampaigns[row.id];
    if(c.status==='ended'&&c.revision===e.revision&&opposingSides(c,e.from,e.to)){
     row.annals.push(e.fact);
     row.ceasefire={fact:e.fact,at:e.at};
    }
   }
  }else{
   const row=records.get(events.get(e.revision));
   if(row){
    row.annals.push(e.fact);
    if(e.kind==='war')row.declared=e.at;
   }
  }
 }
 return structuredClone({claims,campaigns,preparedness,annals,earlier,memorials:s.warMemories?.memorials??{}});
}

// The two readers must independently satisfy the same requirements. A
// delivered annal still needs personal knowledge and a live proposal never
// advertises an unread source. Re-check delivery as of the start of the work.
function comparison(s,id,site,keys,at,rev){
 if(!Array.isArray(keys)||keys.length!==2||keys[0]===keys[1])return;
 const [a,b]=keys,fs=keys.map(k=>s.world.facts[k]),actor=s.actors[id];
 if(!actor||!keys.every((k,i)=>typeof k==='string'&&actor.knowledge.includes(k)&&fs[i]?.revision<rev))return;
 const studied=v=>v&&v.revision<rev&&v.at<=at;
 if(threeFires(s)&&isDeepStrictEqual(keys,fires)&&site==='era-polity-capital'&&
    keys.every(k=>studied(s.civilMemory?.studies?.[id]?.[k])))
  return 'Three Fires · Teaching rights and protection of the hill roads';
 const entries=s.geopolitics?.annals??{};
 const delivered=(k,e)=>own(labels,e?.kind)&&e.revision<rev&&e.at<=at&&s.world.facts[k].kind==='fact'&&
  (e.location===site||e.copies?.[site]<=at);
 const x=entries[a],y=entries[b];
 if(delivered(b,y)){
  if(delivered(a,x)&&x.revision<y.revision&&sameSides(x,y))
   return labels[x.kind]+' (day '+(1+Math.floor(x.at/day))+') and '+labels[y.kind].toLowerCase()+
    ' (day '+(1+Math.floor(y.at/day))+')';
  if(y.kind==='war'&&reserve(s,a,site)&&[y.from,y.to].includes(fs[0].entityId)&&fs[0].revision<y.revision&&
     s.militaryCampaigns['era-frontier-conflict'].sides.every(o=>[y.from,y.to].includes(o)))
   return 'Frontier defence · The reserve notice and the declaration';
 }
 if(!fs.every(ordinary)||!keys.every(k=>studied(s.legacyStudies?.readers?.[id]?.[k])))return;
 for(const w of olderWars(s)){
  const i=w.accounts.findIndex(t=>t.fact===a),j=w.accounts.findIndex(t=>t.fact===b);
  if(i>=0&&i<j&&w.revision<rev&&[w.accounts[i].site,w.accounts[j].site].includes(site)&&
     fs[0].entityId===w.accounts[i].site&&fs[1].entityId===w.accounts[j].site)
   return w.name+' · '+w.period+' · '+w.accounts[i].title+' / '+w.accounts[j].title;
 }
}
function candidates(s,id,site){
 const pairs=[],last=new Map(),a=s.actors[id],known=new Set(a.knowledge);
 if(known.has(fires[0]))pairs.push(fires);
 for(const w of olderWars(s)){
  if(!w.sites.includes(site))continue;
  const rows=w.accounts.filter(x=>known.has(x.fact));
  for(let i=0;i<rows.length;i++)for(const v of rows.slice(i+1))pairs.push([rows[i].fact,v.fact]);
 }
 for(const [key,e] of dated(s)){
  if(!known.has(key)||!(e.location===site||e.copies?.[site]<=s.time))continue;
  const parties=JSON.stringify([e.from,e.to].sort());
  if(last.has(parties))pairs.push([last.get(parties),key]);
  if(e.kind==='war')for(const k of known)if(reserve(s,k,site))pairs.push([k,key]);
  last.set(parties,key);
 }
 return pairs;
}
export function warMemory(s,id){
 const options=[],out={options},a=s.actors?.[id],site=a?.location;
 if(!present(s,id,site)||!openTerritory(s,site))return out;
 const h=a.living.health,rows=s.warMemories??empty(),seen=new Set();
 function add(kind,subject,description,sources){
  const [seconds,n]=prices[kind],stamina=own(h,'stamina')?n:0;
  if(!Number.isSafeInteger(s.time+seconds+window)||stamina&&(h.stamina<stamina||
     h.injuries?.some(i=>i.blocks?.includes('exertion'))))return;
  options.push({kind:'remembrance-'+kind,subject,seconds,stamina,cost:0,description:description.slice(0,540),
   ...(sources?{sources:[...sources]}:{})});
 }
 for(const [k,v] of Object.entries(rows.memorials)){
  if(v.site!==site)continue;
  if(a.knowledge.includes(k))(out.readings??=[]).push({fact:k,title:v.title,at:v.at});
  else add('hear',k,'Hear the two public accounts · '+v.title);
 }
 for(const [k,v] of Object.entries(rows.proposals)){
  if(v.site!==site||v.until<=s.time)continue;
  seen.add(k);
  if(v.proposer===id){
   if(s.time+prices.withdraw[0]<=v.until)add('withdraw',k,'Withdraw the proposed memorial · '+v.title);
  }else if(s.time+prices.second[0]<=v.until&&comparison(s,id,site,v.sources,s.time,s.revision+1))
   add('second',k,'Check both sources and preserve the accounts · '+v.title,v.sources);
 }
 for(const keys of candidates(s,id,site)){
  const title=comparison(s,id,site,keys,s.time,s.revision+1);
  if(!title)continue;
  const k=code(site,keys);
  if(seen.has(k)||own(s.world.facts,k))continue;
  seen.add(k);
  add('pair',k,'Compare accounts and propose a local memorial · '+title,keys);
 }
 return out;
}

// A marker preserves the two texts with their original standing. A local
// roll may accompany it when both readers observed the same numbers. A roll
// records conditions on that day, never a death toll inferred for a war.
function inscription(s,m){
 const texts=m.sources.map(k=>{
  const f=s.world.facts[k],label=f.kind==='belief'?'Disputed account':'Public record';
  return label+' · '+f.text;
 });
 const belief=m.sources.some(k=>s.world.facts[k].kind==='belief');
 const v=m.roll;
 if(v)texts.push('Local register at the second reading, day '+(Math.floor(m.at/day)+1)+' · '+
  v.displaced+' displaced, '+v.deceased+' deceased. The register does not give a cause.');
 return {entityId:m.site,kind:belief?'belief':'fact',discovery:'narrative',revision:m.revision,
  text:[m.title,...texts].join(' / ')};
}
function record(s,rows,x,revision,write){
 const {actorId:id,subject:k,location:site,at,sources,roll}=x,a=s.actors?.[id];
 const kind=x.kind.slice('remembrance-'.length),price=prices[kind],proposal=rows.proposals[k];
 if(!own(prices,kind)||!a||!own(s.world.entities,site)||x.path!==undefined||typeof k!=='string'||
    !Number.isSafeInteger(at)||at>s.time||at<price[0])fail();
 const start=at-price[0],active=proposal&&proposal.site===site&&proposal.at<=start&&at<=proposal.until;
 if(kind==='hear'){
  const m=rows.memorials[k];
  if(sources||roll||!m||m.site!==site||m.at>start||m.revision>=revision||own(rows.readers[id],k)||
     !isDeepStrictEqual(inscription(s,m),s.world.facts[k]))fail();
  if(write){
   if(a.knowledge.includes(k))fail();
   a.knowledge.push(k);
  }
  if(!a.knowledge.includes(k))fail();
  (rows.readers[id]??={})[k]={revision,at};
  return [k];
 }
 if(kind==='withdraw'){
  if(sources||roll||!active||proposal.proposer!==id)fail();
  delete rows.proposals[k];
  return [];
 }
 const title=comparison(s,id,site,sources,start,revision);
 if(!title||k!==code(site,sources)||own(rows.memorials,k))fail();
 if(roll){
  const {settlement,displaced,deceased}=roll,c=s.civilianSettlements?.[settlement];
  if(!c||c.location!==site||![displaced,deceased].every(n=>Number.isSafeInteger(n)&&n>=0)||
     !(displaced||deceased)||!isDeepStrictEqual(roll,{settlement,displaced,deceased}))fail();
 }
 if(kind==='pair'){
  if(proposal&&proposal.until>start||s.world.facts[k]?.revision<=revision||!Number.isSafeInteger(at+window))fail();
  rows.proposals[k]={site,title,sources:[...sources],proposer:id,at,revision,until:at+window,...(roll?{roll:{...roll}}:{})};
 }else{
  if(!active||proposal.proposer===id||proposal.revision>=revision||proposal.title!==title||
     !isDeepStrictEqual(sources,proposal.sources))fail();
  const marker={site,title,sources:[...sources],proposer:proposal.proposer,proposed:proposal.revision,second:id,
   at,revision,...(roll&&isDeepStrictEqual(roll,proposal.roll)?{roll:{...roll}}:{})};
  const f=inscription(s,marker);
  if(write){
   if(own(s.world.facts,k))fail();
   s.world.facts[k]=f;
  }
  if(!isDeepStrictEqual(s.world.facts[k],f))fail();
  rows.memorials[k]=marker;
  delete rows.proposals[k];
 }
 return [];
}
export function settleWarMemory(s,o){
 const {actorId:id,sources}=o,a=s.actors[id],location=a.location;
 if(!present(s,id,location)||!openTerritory(s,location))fail();
 const roll=sources&&district(s,location);
 const x={location,unmetered:!own(a.living.health,'stamina'),...(sources?{sources:[...sources]}:{}),...(roll?{roll}:{})};
 x.learned=record(s,s.warMemories??=empty(),{...o,...x,at:s.time},s.revision,true);
 return x;
}
export function validateWarMemory(s,results){
 const rows=empty();let found=false;
 for(const r of results){
  const x=r.civic;
  if(!x?.kind?.startsWith('remembrance-'))continue;
  const price=prices[x.kind.slice('remembrance-'.length)];
  if(!price||r.elapsed!==price[0]||typeof x.unmetered!=='boolean'||(r.staminaDelta??0)!==-(x.unmetered?0:price[1])||
     s.targets[x.targetId]?.location!==x.location)fail();
  const learned=record(s,rows,x,r.revision,false);
  if(!isDeepStrictEqual(x.learned,learned)||!isDeepStrictEqual(r.discovery?.learned??[],learned))fail();
  found=true;
 }
 if(found?!isDeepStrictEqual(rows,s.warMemories):own(s,'warMemories'))fail();
}
