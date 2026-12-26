// One voluntary civic home per named participant. An entry is a public
// connection with a place, not a census unit, legal title or free movement.
import {createHash} from 'node:crypto';
import {isDeepStrictEqual} from 'node:util';
import {jurisdictionAt} from './political-geography.mjs';
import {annihilatedLocation,regionAt,terrainCondition} from './world-scope.mjs';
import {nativeAttainments} from './ancestry-evidence.mjs';
import {allowsPersonalPath} from './species.mjs';
import {feralRush} from './ancestral-gifts.mjs';
import {artifactSpiritActive} from './runic-host.mjs';
import {populationCanConverse} from './population.mjs';
import {speakingBeast} from './beast-speech.mjs';

const day=86400,own=(v,k)=>!!v&&Object.hasOwn(v,k);
const hash=(...v)=>createHash('sha256').update(JSON.stringify(v)).digest('hex').slice(0,30);
const roll=site=>'fact-culture-hearth-'+hash(site);
const table=(from,site)=>'visiting-house-'+hash(from,site);
const trace=k=>'fact-culture-'+k;
const fresh=()=>({homes:{},firsts:{},entries:{},offers:{},welcomes:{},proposals:{},houses:{}});
const invalid=()=>{throw Error('invalid civic home')};
const labels={
 'Windholm Ward':['Three Fires','A shelter mark, a teaching mark and a passage mark share one line. A fourth mark is left blank for a craft the next visitor brings.'],
 'Stoneridge Crossing':['The Ford Table','The ford keeper sets out two slates. A traveller may draw a road on one without telling the keeper where the journey began.'],
 'Highmere':['Bread Ferry','At the last landing a pair of bread boats is divided between a returning family and a party still looking for rooms.'],
 'Luminspire':['Unfinished Dawn','The glassworkers leave one plain window for the names of people who arrived after the annual portraits were hung.'],
 'Ironwatch':['The Second Roll','Behind the muster clerk a second reader calls for households who came through the pass without a banner.'],
 'Tidehaven':['The Returning Bowl','An empty bowl faces the harbour until a guest turns it inland to ask for a place at the table.'],
 'Silvergrove':['The Second Canopy','Grove tenders leave the lowest stair unrooted so a new household can choose its own way up.']
};
const settlements=new Set(['village','city','town','settlement','district','port','estate','camp']);
function town(s,site){
 const e=s.world?.entities?.[site];
 if(!e||annihilatedLocation(s,site)||terrainCondition(s,regionAt(s,site))===0)return;
 if(!settlements.has(e.kind)&&!Object.values(s.civilianSettlements??{}).some(x=>
   x.location===site&&(x.resident||x.displaced)))return;
 return e;
}
function available(s,id,site){
 const a=s.actors[id];
 return !!a?.location&&a.location===site&&a.living?.health.hp>0&&!a.possession&&!s.lifecycles?.[id]?.death&&
  !s.reincarnations?.[id]&&!s.otherworld?.[id]?.released&&!feralRush(s,id)&&
  populationCanConverse(s,id)&&artifactSpiritActive(s,id)&&(!a.wildlife||speakingBeast(s,id));
}
function custom(s,site,revision){
 const e=s.world.entities[site];
 // A settled location can carry a GM-authored public guest custom.
 const note=s.world.facts['fact-hearth-'+site];
 if(note?.entityId===site&&note.revision<revision&&Object.values(s.targets).some(t=>
   t.location===site&&t.context?.publicNotice===true&&!t.secret&&!t.opportunity&&!t.context.actorId&&
   !t.context.requiresKnowledge?.length&&t.context.successFacts?.includes('fact-hearth-'+site))&&note.kind==='fact'&&note.discovery==='narrative'&&!note.method&&
   Object.keys(note).every(k=>['kind','entityId','discovery','revision','text'].includes(k)))
  return [e.name+' Guest Roll',note.text];
 if(own(labels,e.name))return labels[e.name];
 const name=e.name;
 if(e.kind==='port'||e.kind==='village')return [name+' Wayside Table','The first arrival marks the safe approach on a board and the last caller checks it at dusk.'];
 return [name+' Guest Roll','A newcomer can leave a mark beside a household willing to explain the local rounds.'];
}
function account(s,site,revision){
 const [name,text]=custom(s,site,revision);
 return {entityId:site,kind:'fact',discovery:'narrative',revision,text:name+' · '+text};
}
function charter(s,p){
 const {from,site,revision}=p,origin=s.world.entities[from].name,here=s.world.entities[site].name;
 const name=origin+' Table in '+here;
 const text='Visitors from '+origin+' and hosts in '+here+' opened a common table. The visiting custom is recorded in its own words. '+s.world.facts[roll(from)].text;
 return {entity:{name,kind:'community',summary:'A guest association connecting '+here+' and '+origin+'.',
  links:[{kind:'entity',id:from},{kind:'entity',id:site}],revision},
  fact:{entityId:site,text,kind:'fact',discovery:'narrative',revision}};
}
const costs={read:[120,1],sign:[300,1],move:[600,2],leave:[60,0],host:[300,3],close:[20,0],
 visit:[180,1],propose:[600,3],cancel:[20,0],decline:[30,0],second:[600,3],learn:[180,1]};
// Learned ways of guiding a visitor. The host spends the work. No
// personal techniques, bloodlines, secrets, vows or stage points move.
const lessons={
 martial:[240,4,'Take a loaded turn','Carriers turn with the inside shoulder free so someone smaller can pass without stepping off the raised walk.'],
 arcane:[300,2,'Read lantern shadows','The length of a lantern shadow shows which alleys still have an unbroken line of sight to the square.'],
 soul:[300,2,'Rehearse the witness exchange','A witness gives their own account before hearing what the previous visitor thought they saw.'],
 runic:[360,2,'Copy the open border','An open edge on the wayboard marks an unfinished public route. It carries no active inscription.'],
 dimensional:[240,3,'Pace the return','Guides measure the walk home separately. Seeing a gate from one side proves nothing about the way back.'],
 transmutation:[300,3,'Fit the carrier frame','The frame is laid beside the next carrier and the straps adjusted to their reach before a basket is loaded.'],
 covenant:[240,2,'Learn the unanswered call','The guide waits for an answering call before leading anyone past a spirit dwelling. A quiet doorway stays closed.'],
 mysticism:[360,2,'Distinguish shelter and devotion','The keeper shows first where a stranger may sleep, then where worshippers gather. Neither invitation commits the guest to the other.']
};
const active=(e,site,at)=>e?.site===site&&e.until>=at;
function guided(rows,id,site,at){
 const w=rows.welcomes[id];
 return active(w,site,at)&&rows.homes[w.host]?.site===site&&w;
}
function mayHelp(s,host,guest){
 const agency=s.actors[host].agency;
 if(!agency)return true;
 const r=agency.relationships?.[guest];
 const m=agency.memory?.findLast(x=>x.actorId===guest&&['attacked-hit','attacked-miss','accepted-apology'].includes(x.outcome));
 return (!m||m.outcome==='accepted-apology')&&(r?.fear??0)<50&&(r?.resentment??0)<60;
}
export function civicHomes(s,id){
 const options=[],a=s.actors[id],site=a?.location,rows=s.civilHomes??fresh(),home=rows.homes[id];
 const out={options,...(home?{home:{...home}}:{})};
 if(!available(s,id,site))return out;
 const h=a.living.health;
 function add(verb,subject,description,path){
  const [seconds,n]=path?lessons[path]:costs[verb],stamina=own(h,'stamina')?n:0;
  if(!Number.isSafeInteger(s.time+seconds+day)||stamina&&(h.stamina<n||h.injuries?.some(i=>i.blocks.includes('exertion'))))return;
  options.push({kind:'hearth-'+verb,subject,...(path?{path}:{}),description:description.slice(0,540),cost:0,seconds,stamina});
 }
 const p=rows.proposals[id];
 if(home)add('leave',home.site,'Leave the civic roll of '+s.world.entities[home.site].name);
 if(rows.offers[id]?.until>s.time)add('close',rows.offers[id].site,'Withdraw the offer to guide a visitor');
 if(p?.until>s.time)add('cancel',p.site,'Withdraw the proposal for a visiting table');
 const e=town(s,site);
 if(!e)return out;
 const here=home?.site===site,j=jurisdictionAt(s,site),known=a.knowledge.includes(roll(site));
 const open=!j?.occupied,guide=guided(rows,id,site,s.time+1);
 const hosted=guide&&available(s,guide.host,site);
 out.roll={site,open,registered:here,known,...(known?{fact:roll(site)}:{}),...(hosted?{welcomeUntil:guide.until}:{})};
 if(!known&&(rows.entries[site]||!own(s.world.facts,roll(site))))add('read',site,'Learn the public custom at the guest roll in '+e.name);
 if(!open)return out;
 if(!home&&known&&(!rows.firsts[id]||rows.firsts[id]===site))add('sign',site,'Choose '+e.name+' as my civic home');
 if(here){
  if(!(rows.offers[id]?.until>s.time)){
   add('host',site,'Offer one visitor a guided introduction for the next day');
   for(const {path,stage} of nativeAttainments(s,id))if(stage>0&&own(lessons,path)&&allowsPersonalPath(a.living,path,s))
    add('host',site,'Offer one visitor a demonstration · '+lessons[path][2],path);
  }
  for(const [guest,q] of Object.entries(rows.proposals)){
   if(q.host!==id||!active(q,site,s.time+30)||!available(s,guest,site)||rows.homes[guest]?.site!==q.from)continue;
   add('decline',guest,'Decline the visiting table from '+s.world.entities[q.from].name);
   if(active(q,site,s.time+600)&&mayHelp(s,id,guest)&&!own(rows.houses,table(q.from,site)))
    add('second',guest,'Co-found the visiting table with '+s.actors[guest].living.name);
  }
 }else if(hosted){
  if(guide.until>=s.time+600&&(home||rows.firsts[id]&&rows.firsts[id]!==site)&&known)add('move',site,'Transfer my civic home to '+e.name+' and retain my first registration');
  if(guide.until>=s.time+600&&home&&known&&!(p?.until>s.time)&&!own(s.world.entities,table(home.site,site))&&!own(s.world.facts,trace(table(home.site,site))))
   add('propose',guide.host,'Ask my host to open a visiting table for '+s.world.entities[home.site].name);
 }else for(const [host,v] of Object.entries(rows.offers)){
  if(id!==host&&active(v,site,s.time+180)&&rows.homes[host]?.site===site&&available(s,host,site)&&mayHelp(s,host,id))
   add('visit',host,'Accept a local introduction from '+s.actors[host].living.name+(v.path?' · '+lessons[v.path][2]:''));
 }
 for(const [k,v] of Object.entries(rows.houses)){
  if(v.site!==site)continue;
  const knownHere=a.knowledge.includes(trace(k)),name=s.world.entities[k].name;
  (out.tables??=[]).push({id:k,name,...(knownHere?{fact:trace(k)}:{})});
  if(!knownHere)add('learn',k,'Learn the visiting custom at '+name);
 }
 return out;
}

function apply(s,rows,x,revision,write){
 const {actorId:id,kind,subject:k,location:site,at}=x,verb=kind.slice(7),home=rows.homes[id],h=rows.homes;
 if(x.path!==undefined&&(verb!=='host'||!own(lessons,x.path)))invalid();
 if(!own(costs,verb)||!own(s.actors,id)||!own(s.world.entities,site)||!Number.isSafeInteger(at+day))invalid();
 let learned;
 function clear(){
  delete rows.offers[id];delete rows.proposals[id];delete rows.welcomes[id];
  for(const [guest,w] of Object.entries(rows.welcomes))if(w.host===id)delete rows.welcomes[guest];
  for(const [guest,p] of Object.entries(rows.proposals))if(p.host===id)delete rows.proposals[guest];
 }
 if(verb==='read'){
  if(site!==k)invalid();
  learned=roll(site);
  if(!rows.entries[site]){
   const f=account(s,site,revision);
   if(write){
    if(own(s.world.facts,learned))invalid();
    s.world.facts[learned]=f;
   }
   if(!isDeepStrictEqual(s.world.facts[learned],f))invalid();
   rows.entries[site]=revision;
  }
 }else if(verb==='sign'||verb==='move'){
  if(site!==k||!rows.entries[site]||!s.actors[id].knowledge.includes(roll(site))||
   (verb==='move'?(!rows.firsts[id]||home?.site===site||!guided(rows,id,site,at)):
    !!home||!!rows.firsts[id]&&rows.firsts[id]!==site))invalid();
  clear();rows.firsts[id]??=site;h[id]={site,first:rows.firsts[id],revision,at};
 }else if(verb==='leave'){
  if(home?.site!==k)invalid();
  clear();delete h[id];
 }else if(verb==='host'){
  if(k!==site||home?.site!==site||rows.offers[id]?.until>at-(x.path?lessons[x.path]:costs.host)[0])invalid();
  rows.offers[id]={site,until:at+day,revision,at,...(x.path?{path:x.path}:{})};
 }else if(verb==='close'){
  if(rows.offers[id]?.site!==k)invalid();
  delete rows.offers[id];
 }else if(verb==='visit'){
  if(k===id||home?.site===site||h[k]?.site!==site||!active(rows.offers[k],site,at))invalid();
  const path=rows.offers[k].path;
  if(path){
   const fact='fact-culture-rounds-'+hash(site,path);
   const f=s.world.facts[fact];
   const text=s.world.entities[site].name+' · '+lessons[path][3];
   if(!f&&write)s.world.facts[fact]={entityId:site,kind:'fact',discovery:'narrative',text,revision};
   const rec=s.world.facts[fact];
   if(rec?.text!==text||rec.kind!=='fact'||rec.entityId!==site||rec.revision>revision)invalid();
   if(write?!s.actors[id].knowledge.includes(fact):!!x.learned)learned=fact;
  }
  delete rows.offers[k];
  rows.welcomes[id]={site,host:k,until:at+day,revision,at};
 }else if(verb==='propose'){
  const w=guided(rows,id,site,at);
  if(!w||w.host!==k||!home||home.site===site||!s.actors[id].knowledge.includes(roll(site))||
     rows.proposals[id]?.until>at-costs.propose[0]||rows.houses[table(home.site,site)])invalid();
  rows.proposals[id]={site,from:home.site,host:k,until:at+day,at,revision};
 }else if(verb==='cancel'){
  if(rows.proposals[id]?.site!==k)invalid();
  delete rows.proposals[id];
 }else if(verb==='second'||verb==='decline'){
  const p=rows.proposals[k];
  if(!active(p,site,at)||p.host!==id||home?.site!==site||h[k]?.site!==p.from)invalid();
  delete rows.proposals[k];
  if(verb==='second'){
   const key=table(p.from,site),entry={from:p.from,site,at,revision},v=charter(s,entry);
   if(own(rows.houses,key))invalid();
   if(write){
    if(own(s.world.entities,key)||own(s.world.facts,trace(key)))invalid();
    s.world.entities[key]=v.entity;
    s.world.facts[trace(key)]=v.fact;
   }
   if(!isDeepStrictEqual(v.entity,s.world.entities[key])||!isDeepStrictEqual(v.fact,s.world.facts[trace(key)]))invalid();
   rows.houses[key]=entry;
   learned=trace(key);
  }
 }else if(verb==='learn'){
  if(rows.houses[k]?.site!==site)invalid();
  learned=trace(k);
 }
 if(learned){
  const a=s.actors[id];
  if(write){if(a.knowledge.includes(learned))invalid();a.knowledge.push(learned);}
  if(!a.knowledge.includes(learned))invalid();
 }
 return learned?[learned]:[];
}
export function settleHome(s,o){
 const {actorId:id}=o,location=s.actors[id].location,rows=s.civilHomes??=fresh();
 const x={location,unmetered:!own(s.actors[id].living.health,'stamina')};
 const learned=apply(s,rows,{...o,...x,at:s.time},s.revision,true);
 if(learned.length)x.learned=learned;
 return x;
}
export function validateHomes(s,results){
 const rows=fresh();let found=false;
 for(const r of results){
  const x=r.civic;
  if(!x?.kind.startsWith('hearth-'))continue;
  found=true;
  const verb=x.kind.slice(7),price=x.path?lessons[x.path]:costs[verb];
  if(!price||typeof x.unmetered!=='boolean'||r.elapsed!==price[0]||r.manaDelta||
     (r.staminaDelta??0)!==-(x.unmetered?0:price[1])||s.targets[x.targetId].location!==x.location)invalid();
  const learned=apply(s,rows,x,r.revision,false);
  if(!isDeepStrictEqual(x.learned??[],learned)||!isDeepStrictEqual(r.discovery?.learned??[],learned))invalid();
 }
 if(found?!isDeepStrictEqual(s.civilHomes,rows):own(s,'civilHomes'))invalid();
}
