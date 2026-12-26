// A witnessed practice can travel. It does not enrol the observer, identify a
// deity, make a household a believer, or put a missing priest back in a temple.
import {createHash} from 'node:crypto';
import {isDeepStrictEqual} from 'node:util';
import {localCalendarDate,calendarDate} from './immersion.mjs';
import {realmIdentityAt,regionAt,worldAnnihilated,terrainCondition} from './world-scope.mjs';
import {riftWindow} from './rift-window.mjs';
import {nativeAttainments} from './ancestry-evidence.mjs';
import {speakingBeast} from './beast-speech.mjs';
import {feralRush} from './ancestral-gifts.mjs';
import {artifactSpiritActive} from './runic-host.mjs';
import {populationCanConverse} from './population.mjs';
import {pilgrimWelcome} from './pantheon-affairs.mjs';

const own=(x,k)=>!!x&&Object.hasOwn(x,k);
const places=new Set(['city','settlement','village','town','district','estate','port','academy']);
const orders=new Set(['church','religious-order','ancestral-order','spirit-order']);
const work={
 ordinary:[300,4,15,0,'Set out the benches and leave a clear passage for late arrivals.'],
 martial:[240,5,30,1,'Rehearse a safe change of bearers for the long procession poles.'],
 arcane:[300,3,45,0,'Test the lantern spacing against the shadows cast by the screens.'],
 soul:[240,3,15,1,'Rehearse a slower response for mourners who need to sit between verses.'],
 runic:[360,3,60,0,'Copy the turns of the procession in a legible, uncharged border.'],
 dimensional:[300,4,45,1,'Pace the folded route and mark a shorter return for the crowd.'],
 transmutation:[360,5,15,2,'Refit the shoulder pads for bearers with different frames.'],
 covenant:[180,2,30,0,'Teach the answering call and a second signal that means leave me in peace.'],
 mysticism:[300,3,30,1,'Lead a seated rehearsal, separating the public response from the vows.']
};
// Local accounts describe observable customs. A separate belief remains a
// belief even after all the households at the festival have heard it.
const customs={
 'power-hearth':['The Guest’s Coal','A visitor receives the warm side of the bench before the household asks for a name.','In Highmere the last household to arrive takes the firepan round to those who could not come.'],
 'power-stars':['The Unlit Place','Asterian readers leave one point of the star cloth bare for a question no observer can answer.','At the Seven Lights procession, two readers exchange cloths and publicly compare where the missing point should lie.'],
 'power-tides':['The Returning Bowl','In Lythria a family turns a bowl towards the harbour for someone still at sea.','Mariners carry the bowls inland and the people who waited decide which songs welcome them home.'],
 'power-ancestors':['The Second Roll','In Dravaryn a company pauses after the roll so that households can supply names the officers omitted.','On the second reading a young apprentice walks beside the oldest mourner. Either may ask for another name.'],
 'power-roots':['Room for an Answer','In Elaris the last bench faces the grove. A silent grove is allowed to stay silent.','At the root walk the singers step away from the path after each call. No keeper can answer for a spirit.'],
 windholm:['The Carter’s Empty Chair','At a Windholm supper one chair is kept for the traveller whose name the road has lost.','Neighbours in Windholm pass the light along the row from their own lamps.'],
 crossing:['The Keeper’s Cord','A household at Stoneridge Crossing knots a red cord for each winter the ford stayed open.','A crossing keeper hands a new cord to someone who has never belonged to a keeper’s family.'],
 wayfare:['The Stranger’s Knot','Travellers tie a loose thread before setting out. Some address the road itself, others the memory of a guide.','The first traveller home unties a thread for anyone still on the road.'],
 school:['The First Mistake','At a school table a senior pupil leaves room beside a first, mistaken solution. A visitor may add a correction without offering a name.','Teachers bring out the first work they ever had to do over. The youngest pupil chooses which mistake the company will reenact.'],
 glassreach:['The Long Return','In the shelter at Glassreach Basin, a survey party leaves a piece of quartz on each empty bed until its occupant returns.','At the count of the stones, those still waiting choose which names to speak. A stone may stay in place through many counts.'],
 heavens:['The Place Beyond the Seat','In the Divine Heavens the last place at the table belongs to a guest who has never held a domain.','At the turning of the seats, visitors pass around a little clay stool. Anyone too grand to sit on it has to carry it home.'],
 ascent:['The Two Names','At a gathering with a god who once lived as a mortal, the caller leaves a pause for the name they used before. The god may let the pause stand.','At the feast the empty line is read as a measure of silence. No relative, priest or herald may fill it on the guest’s behalf.'],
 threshold:['The Paired Bells','A bell by the crossing is answered from the same bank. The second voice speaks for those who stayed behind.','Those waiting at the crossing exchange their places with the guides. A tolling bell proves no safe passage.']
};
const localDay=(s,site,time,calendar)=>{
 const d=calendar===undefined?localCalendarDate(s,site,time):calendar&&calendarDate(s,calendar,time);
 return {stamp:d?time-d.hour*3600-d.minute*60-d.second:time-time%86400,
  day:d?.day??0,calendar:d?.calendar??null};
};
const digest=(...parts)=>createHash('sha256').update(JSON.stringify(parts)).digest('hex').slice(0,32);
const entry=(rows,site,subject,stamp)=>{
 const g=rows?.gatherings?.[digest(site,subject)];
 return g?.stamp===stamp?g:undefined;
};
const live=(s,id)=>!!s.actors[id]?.living?.health.hp&&!s.lifecycles?.[id]?.death&&!s.otherworld?.[id]?.released&&!s.reincarnations?.[id];
function scene(s,id,site){
 const realm=realmIdentityAt(s,site),stratum=s.worldScopes?.[realm]?.realmProfile?.stratum;
 const known=s.actors[id].knowledge;
 let openRifts=0,openUntil=0;
 for(const r of Object.values(s.dimensionalRifts??{})){
  if(!known.includes(r.fact))continue;
  const window=riftWindow(r,s.time);
  if(window.schedule!=='open')continue;
  if([r.from,r.to].some(k=>s.dimensionalAnchors?.[k]?.location===site&&known.includes(s.dimensionalAnchors[k].fact))){
   openRifts++;openUntil=Math.max(openUntil,window.windowClosesAt);
  }
 }
 const divinities=Object.keys(s.divinities??{}).filter(k=>live(s,k)&&s.actors[k].location===site);
 const ascended=divinities.filter(k=>s.divinities[k].origin!=='traditional').length;
 const visibility=divinities.length?'present':openRifts?'crossing':stratum&&stratum!=='mortal'?'otherworld':'indirect';
 return {visibility,openRifts,...(openRifts?{openUntil}:{}),...(stratum?{stratum}:{}),present:divinities.length,ascended};
}
function traditions(s,location,climate,stamp){
 const e=s.world?.entities?.[location],list=new Map();
 if(!e)return list;
 function add(subject,visibility,host,temple){
  const name=customs[subject]?.[0]??s.world.entities[subject]?.name;
  if(name)list.set(subject,{subject,location,name,visibility,...(host?{host}:{}),...(temple?{temple}:{})});
 }
 if(e.name==='Windholm Ward'&&s.world.facts?.['fact-culture-windholm-gods-at-supper']?.entityId===location)add('windholm','household');
 if(e.name==='Stoneridge Crossing'&&s.world.facts?.['fact-culture-windholm-red-cord']?.entityId===location)add('crossing','household');
 for(const [k,v] of Object.entries(s.organisations??{})){
  const org=s.world.entities[k];
  if(!v.entryFact&&orders.has(org?.kind)&&org.links.some(x=>x.kind==='entity'&&x.id===location))add(k,'public');
 }
 for(const [key,site] of Object.entries(s.mysticismSites??{})){
  if(site.location!==location)continue;
  const temple=s.mysticismTemples?.[key],p=s.patronages?.[site.patron];
  const built=s.patronageShrines?.[key]?.status==='built';
  if(temple?.charter&&!temple.charter.active)continue;
  if(!temple&&!built&&p?.location!==location)continue;
  const institution=temple?.organisation??p?.organisation;
  if(!institution||s.organisations?.[institution]?.entryFact)continue;
  if(s.patronageShrines?.[key]&&!built)continue;
  add(institution,temple||built?'temple':'public',p?.status==='recognised'&&live(s,site.patron)?site.patron:null,key);
 }
 if(e.kind==='academy')add('school','public');
 if(e.kind==='divine-realm')add('heavens','public');
 if(location==='glassreach-basin'&&e.kind==='realm')add('glassreach','household');
 if(e.kind==='wilderness'&&e.links?.some(x=>x.kind==='entity'))add('wayfare','household');
 if(climate.ascended)add('ascent','presence');
 if(climate.openRifts)add('threshold','crossing');
 if(!list.size&&places.has(e.kind))add('wayfare','household');
 for(const g of Object.values(s.riteLife?.gatherings??{})){
  if(g.location===location&&g.stamp===stamp&&g.carrier&&!list.has(g.subject))add(g.subject,'visiting');
 }
 return list;
}
function assistance(g){
 let saved=0,effort=0;
 for(const k of new Set(Object.values(g?.workers??{}))){
  saved+=work[k][2];effort+=work[k][3];
 }
 return {time:Math.min(90,saved),effort:Math.min(2,effort),volunteers:Object.keys(g?.workers??{}).length};
}
export function livedFaith(s,id){
 const a=s.actors[id],local=[],options=[],out={local,options};
 if(!a||!live(s,id)||a.possession||feralRush(s,id)||!artifactSpiritActive(s,id)||!populationCanConverse(s,id)||
    a.wildlife&&!speakingBeast(s,id))return out;
 const site=a.location,h=a.living.health;
 if(!s.world?.entities?.[site]||worldAnnihilated(s,regionAt(s,site))||terrainCondition(s,regionAt(s,site))===0)return out;
 const {stamp,day}=localDay(s,site,s.time);
 const climate=scene(s,id,site),list=traditions(s,site,climate,stamp);
 out.climate=climate;
 const add=(kind,subject,seconds,stamina,description,details={})=>{
  if(!Number.isSafeInteger(s.time+seconds)||localDay(s,site,s.time+seconds).stamp!==stamp||
    subject==='threshold'&&s.time+seconds>climate.openUntil||
    stamina&&(h.stamina<stamina||h.injuries?.some(i=>i.blocks?.includes('exertion'))))return;
  // Some spirits and older residents have no tracked stamina pool.
  if(!own(h,'stamina'))stamina=0;
  options.push({kind,subject,seconds,stamina,cost:0,description,...details});
 };
 for(const item of list.values()){
  const {subject,name,host}=item,g=entry(s.riteLife,site,subject,stamp),help=assistance(g);
  const festival=day===1||day===15||help.volunteers>=2;
  const attended=!!g?.attendees[id],served=!!g?.workers[id];
  const welcome=!!host&&pilgrimWelcome(s,id,host,Math.max(60,120-help.time));
  local.push({...item,festival,attended,served,welcome,service:help});
  if(!attended){
   add('rite-attend',subject,Math.max(60,180-help.time-(welcome?60:0)),Math.max(0,2-help.effort-(welcome?1:0)),
    'Attend '+name+' as a guest',{welcome});
   continue;
  }
  if(!served){
   for(const {path} of [{path:'ordinary'},...nativeAttainments(s,id).filter(x=>x.stage>0)]){
    const [seconds,stamina,,,text]=work[path];
    add('rite-service',subject,seconds,stamina,text+' · '+name,{path});
   }
  }
  if(festival&&!g.festival[id])add('rite-festival',subject,420-help.time,3-help.effort,'Join the festival of '+name);
 }
 if(places.has(s.world.entities[site].kind)){
  for(const [subject,origin] of Object.entries(s.riteLife?.witnesses?.[id]??{})){
   if(origin===site||list.has(subject)||['threshold','ascent'].includes(subject))continue;
   const name=customs[subject]?.[0]??s.world.entities[subject]?.name;
   if(name)add('rite-carry',subject,600,4,'Host a travelling observance of '+name);
  }
 }
 return out;
}

function account(s,subject,festival){
 const sample=customs[subject],org=s.world.entities[subject];
 const text=sample?.[festival?2:1]??(festival?
  'At the festival of '+org.name+' the closing verse is sung twice. Visitors may answer the second time.':
  'At '+org.name+' a keeper sets a lamp in the doorway for the guest who does not wish to take a vow.');
 return {key:'fact-culture-rite-'+digest(subject,festival),text};
}
function lesson(s,subject,site,festival){
 const {key,text}=account(s,subject,festival),links=[key];
 if(!own(s.world.facts,key))s.world.facts[key]={entityId:site,kind:'fact',discovery:'narrative',text,revision:s.revision};
 const local=subject==='windholm'?festival?['living-wick']:['gods-at-supper','third-ladle']:
  subject==='crossing'&&!festival?['red-cord']:[];
 for(const suffix of local){
  const k='fact-culture-windholm-'+suffix,f=s.world.facts[k];
  if(f?.entityId===site&&f.discovery==='narrative'&&['fact','belief'].includes(f.kind))links.push(k);
 }
 return links;
}
function invalid(){throw Error('invalid lived faith');}
function record(s,rows,x,price){
 const {kind,actorId:id,subject,location,stamp,path}=x;
 if(!own(s.actors,id)||!own(s.world.entities,location)||!own(customs,subject)&&!own(s.world.entities,subject))invalid();
 if(x.calendar!==null&&!own(s.calendars,x.calendar)||kind!=='rite-service'&&path!==undefined)invalid();
 const k=digest(location,subject);
 let g=entry(rows,location,subject,stamp);
 if(!g)g=rows.gatherings[k]={subject,location,stamp,attendees:{},workers:{},festival:{}};
 const help=assistance(g);
 let seconds,stamina;
 if(kind==='rite-attend'){
  if(g.attendees[id]||typeof x.welcome!=='boolean')invalid();
  seconds=Math.max(60,180-help.time-(x.welcome?60:0));stamina=Math.max(0,2-help.effort-(x.welcome?1:0));
  g.attendees[id]=true;
  (rows.witnesses[id]??={})[subject]??=location;
 }else if(kind==='rite-service'){
  if(!g.attendees[id]||g.workers[id]||!own(work,path))invalid();
  [seconds,stamina]=work[path];g.workers[id]=path;
 }else if(kind==='rite-festival'){
  const {day}=localDay(s,location,x.at,x.calendar);
  if(!g.attendees[id]||g.festival[id]||day!==1&&day!==15&&help.volunteers<2)invalid();
  seconds=420-help.time;stamina=3-help.effort;g.festival[id]=true;
 }else if(kind==='rite-carry'){
  const origin=rows.witnesses[id]?.[subject];
  if(!origin||origin===location||g.carrier||['threshold','ascent'].includes(subject)||!places.has(s.world.entities[location].kind))invalid();
  seconds=600;stamina=4;g.carrier=id;g.attendees[id]=true;
 }else invalid();
 if(x.unmetered===true)stamina=0;
 if(price.seconds!==seconds||price.stamina!==stamina||price.cost!==0||
    localDay(s,location,x.at,x.calendar).stamp!==stamp||localDay(s,location,x.at-seconds,x.calendar).stamp!==stamp)invalid();
}
export function settleRite(s,o){
 const {actorId:id,subject,kind}=o,location=s.actors[id].location;
 const {stamp,calendar}=localDay(s,location,s.time);
 const x={location,stamp,calendar};
 if(!own(s.actors[id].living.health,'stamina'))x.unmetered=true;
 if(kind==='rite-attend')x.welcome=!!o.welcome;
 const rows=s.riteLife??={gatherings:{},witnesses:{}};
 record(s,rows,{...o,...x,at:s.time},o);
 if(kind==='rite-attend'||kind==='rite-festival'){
  const a=s.actors[id],facts=lesson(s,subject,location,kind==='rite-festival');
  x.learned=facts.filter(k=>!a.knowledge.includes(k));a.knowledge.push(...x.learned);
 }
 return x;
}
export function validateRites(s,results){
 const rows={gatherings:{},witnesses:{}};
 let found=false;
 for(const r of results){
  const x=r.faith;
  if(!x?.kind?.startsWith('rite-')||!r.success)continue;
  found=true;
  if(s.targets[x.targetId]?.location!==x.location)invalid();
  record(s,rows,x,{seconds:r.elapsed,stamina:-(r.staminaDelta??0),cost:-r.manaDelta});
  const a=s.actors[x.actorId];
  if(x.kind==='rite-attend'||x.kind==='rite-festival'){
   const {key,text}=account(s,x.subject,x.kind==='rite-festival'),f=s.world.facts[key];
   if(!Array.isArray(x.learned)||!a.knowledge.includes(key)||f?.kind!=='fact'||f.discovery!=='narrative'||f.text!==text||
      f.revision>r.revision||x.learned.some(k=>!a.knowledge.includes(k)||!r.discovery?.learned?.includes(k)))invalid();
  }
 }
 if(found?!isDeepStrictEqual(rows,s.riteLife):own(s,'riteLife'))invalid();
}
