// Read-only scene evidence. Locality comes from the world graph. The words
// below rank the viewer's records, never decide whether a power can be used.
import {culturalPlaces,culturalRecord} from './cultural-life.mjs';
import {localHistoricalFacts} from './historical-eras.mjs';
import {regionAt,realmIdentityAt} from './world-scope.mjs';
import {riftWindow} from './rift-window.mjs';
import {infrastructureView} from './runic-infrastructure.mjs';

const marks=/\b(?:aether|arcane|magic(?:al)?|illusions?|spells?|mana|soulcraft|souls?|runes?|runic|glyphs?|inscriptions?|inscribers?|dimensional|spatial|portals?|rifts?|realms?|transmutation|genesis|spirits?|covenants?|mysticism|mystics?|sacred|divine|divinities|deities|gods?|manifestations?|meridians?|dantians?|cultivators?|flesh tempering|vital (?:force|awakening)|external force|artificers?|enchanted|dragon\w*|beasts?|primordials?)\b/i;
const surroundings=/\b(?:streets?|houses?|roads?|markets?|shops?|schools?|guilds?|temples?|shrines?|neighbours?|villag\w*|famil\w*|households?|traders?|merchants?|travellers?|festivals?|perform\w+|craft\w*|farms?|children|carriers?|workers?|healers?|crews?|ferr\w+|courts?|forests?|rivers?)\b/i;
const purpose=/\b(?:wants?|hopes?|prefers?|refus\w*|protect\w*|objects?|demand\w*|wish\w*|disagree\w*|disput\w*|needs?|avoids?|insists?|seeks?|loves?|worr\w+|fear\w*)\b/i;
const stories=/\b(?:legend\w*|folklore|ballads?|tales?|hymns?|songs?|myths?|fables?|puppets?|shadow plays?)\b/i;
const witnessed=/\b(?:observed|witnessed|watched|saw|heard|visible|felt)\b/i;
const display=/\b(?:demonstrat\w*|perform\w*|display\w*|exhibit\w*|public)\b/i;
// Connect the activity to a local use even when a visitor and a resident
// describe it differently. These labels are search facets, never events.
const activities={
 performance:/\b(?:theatres?|stages?|puppets?|puppeteers?|plays?|troupes?|audiences?|performances?|performers?|benches|tales?)\b/i,
 travel:/\b(?:travel|journey|ride|transport|carriers?|carts?|caravans?|boats?|ferr(?:y|ies)|roads?|streets?|ports?|bridges?|portals?)\b/i,
 craft:/\b(?:craft\w*|workshops?|artificers?|tools?|forges?|forging|metal\w*|smith\w*|inscrib\w*|inscriptions?|weaving|weave|anvils?|iron|kilns?|looms?)\b/i,
 study:/\b(?:acade\w+|libraries|library|books?|lessons?|students?|copyists?|manuscripts?|reading|teachers?|tutors?)\b/i,
 training:/\b(?:practice|practis\w+|training|drills?|workouts?|conditioning|footwork|courtyards?|cultivation|forms?)\b/i,
 wilds:/\b(?:hunting|hunt|prey|herds?|graz\w+|nests?|forest\w*|woodlands?|tracks?|habitats?)\b/i,
 trade:/\b(?:markets?|traders?|merchants?|shops?|stalls?|buy|sell|goods)\b/i,
 household:/\b(?:homes?|households?|parents?|meals?|supper|dinner|kitchens?|breakfast|lunch|food)\b/i,
 worship:/\b(?:ancestors?|shrines?|temples?|prayers?|worship|devotion|memorials?|rites?|gods?)\b/i,
 contest:/\b(?:spar(?:ring)?|contests?|tournament\w*|bouts?|duels?|competi\w*)\b/i
};
const noise=new Set(('this that these those have which there their them then from into what where when about with '+
 'after before will would could should were being said asked does your first other still more than only they some want '+
 'the for and her him his has was can had you its are but she how not day use too learn take did '+
 'good one yes yeah sure just right master well again really okay laugh grin now come say see nice new around').split(' '));
const terms=text=>new Set((text.toLowerCase().match(/[\p{L}\p{M}]{3,}/gu)??[]).map(w=>w.length>4&&w.endsWith('s')&&!w.endsWith('ss')?w.slice(0,-1):w).filter(w=>!noise.has(w)));
const institutions=new Set(['guild','academy','temple','market','organisation','faction','order','sect','settlement','noble-house','religious-order','church','cultivation-order','spirit-order','ancestral-order']);
const distinct=new Set(['rift','sacred-site','spirit','cultivation-order','spirit-order','divine-domain','divine-source']);
const landscape=new Set(['species','ruin','wilderness']);
const locations=new Set(['city','kingdom','region','world','realm']);
const venues=new Set([...institutions,'site','school','place','shop','house','workshop','troupe','archive']);

// A city is not everywhere in its kingdom. A person remembered in a city
// may have left. Use a disclosed local link as provenance, never attendance.
function scope(e,f,places,location,cast){
 const actors=e.links.filter(l=>l.kind==='actor');
 const individual=e.kind==='person'||e.kind==='spirit';
 if(individual&&actors.length===1&&cast.has(actors[0].id))return 'cast';
 if(places.has(f.entityId))return f.entityId===location?'local':'regional';
 if(locations.has(e.kind))return;
 if(e.links.some(l=>l.kind==='entity'&&l.id===location))return 'local';
 if(landscape.has(e.kind)&&e.links.some(l=>l.kind==='entity'&&places.has(l.id)))return 'regional';
}

export function livedWorld(s,viewer,{known,people,topic,recent,include}){
 if(!known.length)return;
 const location=s.actors[viewer].location,places=culturalPlaces(s,location);
 const cast=new Set(people.filter(p=>!p.location||p.location===location).map(p=>p.id)),visible=new Set(known.map(f=>f.id));
 const prompt=[topic??''].flat().join(' '),focus=terms(prompt);
 const business=Object.keys(activities).filter(key=>activities[key].test(prompt));
 const background=terms(recent.map(f=>f.text).join(' '));
 const personal=terms(s.actors[viewer].living?.name??'');
 for(const word of personal){focus.delete(word);background.delete(word);}
 const names=terms(people.map(p=>p.name).join(' '));
 // An exchange as short as a laugh still has a setting. Use the last
 // marked observation, even after learning older accounts out of order.
 let last;
 for(const f of known)if(f.kind==='fact'&&f.sceneAt!==undefined&&(!last||f.revision>=last.revision))last=f;
 const site=last&&s.world.entities[last.entityId];
 const here=site&&scope(site,last,places,location,cast)==='local'&&
  (last.entityId===location||venues.has(site.kind));
 const venue=here&&last.entityId!==location?last.entityId:undefined;
 const ongoing=here?Object.keys(activities).filter(k=>activities[k].test(last.text)):[];
 const rows=[];
 for(const f of known){
  if(f.kind!=='fact'||f.sceneAt!==undefined)continue;
  const e=s.world.entities[f.entityId];
  if(!e)continue;
  const origin=scope(e,f,places,location,cast);
  if(!origin)continue;
  const spirit=e.kind==='spirit',institution=institutions.has(e.kind);
  if(spirit&&e.links.some(l=>l.kind==='actor'&&s.spirits?.[l.id]&&!visible.has(s.spirits[l.id].fact)))continue;
  // Let ordinary recall handle personal discoveries and textbook material.
  // A discovered native site or a spirit can itself be part of local life.
  if(f.discovery==='resolved'&&!distinct.has(e.kind)&&!landscape.has(e.kind))continue;
  const custom=culturalRecord(f.id),social=surroundings.test(f.text);
  const material=marks.test(f.text);
  // A workshop, ordinary market or playhouse is evidence in its own
  // right. Require a subject match to avoid padding the street with lore.
  const ordinary=!distinct.has(e.kind)&&!material&&
   !((institution||social&&/\b(?:trade|goods|lineage|perform\w*|demonstrat\w*)\b/i.test(f.text))&&/\b(?:cultivation|martial)\b/i.test(f.text));
  if(ordinary&&(e.kind==='person'||!['local','regional'].includes(origin)))continue;
  // The actor's entire journal can be linked to their home town. It is
  // personal history, not evidence about what happens in the street.
  if(e.kind==='person'&&e.links.some(l=>l.kind==='actor'&&l.id===viewer))continue;
  if(['family','manual'].includes(e.kind)&&!custom)continue;
  const interest=purpose.test(f.text),atVenue=f.entityId===venue;
  const witness=material&&e.kind!=='person'&&witnessed.test(f.text)&&display.test(f.text);
  const facet=spirit?'spirit':witness?'witnessed':stories.test(f.text)?'telling':
   origin==='cast'?'person':institution?'institution':
   e.kind==='person'?'account':custom||social?'daily life':'place';
  const words=terms(f.text),personalAccount=[...personal].some(w=>words.has(w));
  // A bystander named in a memory cannot pull that other person's career
  // into this scene. Prefer records *about* the cast over references to it.
  const matches=[...focus].filter(w=>words.has(w)&&!names.has(w));
  const named=origin==='cast'&&people.some(p=>e.links.some(l=>l.kind==='actor'&&l.id===p.id)&&
   [...terms(p.name??'')].some(w=>focus.has(w)&&words.has(w)));
  // A former occupation in a biography is weak evidence for a street
  // scene. Ask what this place does with the activity instead.
  const activity=e.kind==='person'?undefined:business.find(key=>
   (facet!=='telling'||key==='performance')&&activities[key].test(f.text));
  const uses=activity?Math.min(2,[...words].filter(w=>activities[activity].test(w)).length):0;
  if(ordinary&&!activity&&matches.length<2&&!(focus.size===1&&matches.length))continue;
  if(facet==='account'&&matches.length<2)continue;
  if(personalAccount&&!custom&&!spirit&&!witness){
   if(places.has(f.entityId)||!matches.length)continue;
   if(e.kind==='person'&&!named&&matches.length<2)continue;
  }
  let nearby=0;
  for(const w of background)if(words.has(w)&&!focus.has(w))nearby++;
  // A resident's practice can matter even if nobody says "magic". A
  // remembered show or biography cannot fill a quiet street by default.
  const ambient=(material||distinct.has(e.kind))&&!witness&&!personalAccount&&e.kind!=='person'&&origin!=='cast'&&
   (atVenue||social||institution||distinct.has(e.kind)||custom||landscape.has(e.kind));
  const echo=ambient&&ongoing.find(k=>activities[k].test(f.text));
  if(!ambient&&!distinct.has(e.kind)&&facet==='place'&&places.has(f.entityId)&&!matches.length&&!interest&&!/\b(?:rifts?|realms?|portals?|forests?|beasts?)\b/i.test(f.text))continue;
  // A topic change can outrank the previous conversation. The independent
  // second strand below need not intersect the player's present business.
  const score=(named?36:matches.length||activity?12:0)+uses*10+8*Math.min(matches.length,4)+Math.min(nearby,4)+
   (origin==='cast'?4:origin==='local'?2:0)+(interest?2:0)+
   (distinct.has(e.kind)?5:0)+(custom?2:0)+(social?2:0)+(institution?2:0)+
   (witness?Math.min(nearby,5)*2:personalAccount?-8:0)+(material?3:0);
  rows.push({f,facet,origin,score,matches,words,activity,uses,ambient,echo,atVenue,
   fantastic:material||distinct.has(e.kind)});
 }
 // Keep subject recall first. Retain one independent source for everyday
 // fantasy, favouring the actual venue over a general regional account.
 const backgroundRows=rows.filter(x=>x.ambient);
 backgroundRows.sort((a,b)=>Number(!!b.activity)-Number(!!a.activity)||b.atVenue-a.atVenue||
  Number(!!b.echo)-Number(!!a.echo)||Number(b.origin==='local')-Number(a.origin==='local')||
  Number(a.facet==='telling')-Number(b.facet==='telling')||b.score-a.score||
  b.f.revision-a.f.revision||a.f.id.localeCompare(b.f.id));
 if(recent.length){
  const pairs=text=>{
   const keys=[...terms(text)].filter(k=>!personal.has(k)&&!names.has(k));
   return keys.slice(1).map((w,i)=>keys[i]+' '+w);
  };
  const at=new Set(pairs(recent[0].text));
  const subject=terms(recent[0].text);
  const asksAboutCast=!business.length&&[...focus].some(k=>names.has(k)&&subject.has(k));
  const details=[...subject].filter(k=>!names.has(k)&&!personal.has(k));
  for(let i=rows.length-1;i>=0;i--){
   const row=rows[i];
   // A witnessed bow and its arrows remain the subject if the question
   // names a spectator. Do not pull the display along on a new errand.
   if(row.facet==='witnessed'&&asksAboutCast&&details.filter(k=>row.words.has(k)).length>=2)continue;
   if(!row.matches.length&&!row.activity&&row.origin!=='cast'&&
      !pairs(row.f.text).some(k=>at.has(k)))rows.splice(i,1);
  }
 }
 if(!rows.length&&!backgroundRows.length)return;
 rows.sort((a,b)=>b.score-a.score||b.matches.length-a.matches.length||b.f.revision-a.f.revision||a.f.id.localeCompare(b.f.id));
 const first=rows[0]??backgroundRows[0];
 // Prefer a second, independent record that shares something concrete
 // with the first, e.g. the same ferry in a spirit account and a guild rule.
 const related=rows.filter(x=>x!==first&&x.origin!=='cast'&&
  (x.facet!==first.facet||x.activity&&x.f.entityId!==first.f.entityId)&&
  (!first.matches.length&&!first.activity||first.origin==='cast'||x.matches.length||x.uses>1));
 for(const row of related){
  const overlap=[...row.words].filter(w=>w.length>4&&first.words.has(w)&&!focus.has(w));
  row.score+=Math.min(3,overlap.length)*2+(row.f.entityId!==first.f.entityId?1:0);
 }
 let second=related.sort((a,b)=>b.score-a.score)[0];
 const setting=backgroundRows.find(x=>x!==first&&x.f.text!==first.f.text);
 if(setting&&!first.fantastic&&(!second?.fantastic||setting.activity&&!second.activity))second=setting;
 else if(!second&&setting&&(setting.atVenue||setting.echo)&&!business.length)second=setting;
 const context=(second?[first,second]:[first]).map(row=>{
  const {f,facet,origin,matches,activity}=row;
  include(f);
  return {fact:f.id,facet,origin,...(activity?{activity}:{}),...(matches.length?{overlap:matches.slice(0,3)}:{}),
   ...(!rows.includes(row)?{background:row.atVenue?'venue':row.echo||origin}:{})};
 });
 return {context,limits:'Known accounts only. Preserve who wanted, witnessed or imagined what. No present encounter, power use or service is established by recall.'};
}

// The wider setting is for GM authorship only. Consult real conditions
// beyond the viewer's memories without adding a witness or discovery.
export function localFantasy(s,viewer,subject,places){
 const {location,knowledge}=s.actors[viewer],known=new Set(knowledge);
 const {entities,facts}=s.world,region=regionAt(s,location),realm=realmIdentityAt(s,location);
 const profile=realm&&s.worldScopes?.[realm]?.realmProfile;
 const annals=localHistoricalFacts(s,location).filter(id=>!id.endsWith('-culture')).slice(0,2)
  .map(id=>({fact:id,text:facts[id].text,sourceKnown:known.has(id)}));
 const rank=(a,b)=>b.score-a.score||a.id.localeCompare(b.id);
 const score=text=>[...terms(text)].filter(w=>subject.has(w)).length;
 const choose=list=>list.sort(rank).slice(0,2).map(({score,...row})=>row);
 const habitat=[];
 for(const [id,n] of Object.entries(region&&s.biospheres?.[region]?.populations||{})){
  const species=s.wildSpecies?.[id],e=entities[id];
  if(n<=0||!species||!e)continue;
  habitat.push({id,name:e.name,summary:e.summary,fact:species.fact,sourceKnown:known.has(species.fact),
   ...(species.naturalAbility?{ability:species.naturalAbility.name}:{}),
   score:score(e.name+' '+e.summary)*2+Number(!!species.naturalAbility)});
 }
 const local=[];
 function add(id,kind,details={},weight=0){
  const e=entities[id];
  if(!e)return;
  local.push({id,kind,name:e.name,summary:e.summary,...details,score:score(e.name+' '+e.summary)*5+weight});
 }
 for(const [id,{e}] of places){
  if(!institutions.has(e.kind))continue;
  const description=e.name+' '+e.summary;
  if(distinct.has(e.kind)||marks.test(description)||/\b(?:martial|cultivation|cellular regeneration|regenerative)\b/i.test(description))add(id,e.kind);
 }
 for(const [id,site] of Object.entries(s.mysticismSites??{}))if(site.location===location)
  add(id,'sacred-site',{fact:site.fact,sourceKnown:known.has(site.fact)},1);
 for(const u of infrastructureView(s,viewer).publicUtilities??[])
  add(u.site,'runic-utility',{application:u.application,available:u.available},2);
 for(const [id,r] of Object.entries(s.dimensionalRifts??{})){
  const from=s.dimensionalAnchors?.[r.from],to=s.dimensionalAnchors?.[r.to];
  if(from?.location!==location&&to?.location!==location)continue;
  const {schedule}=riftWindow(r,s.time);
  add(id,'rift',{fact:r.fact,sourceKnown:known.has(r.fact),schedule,
   direction:from?.location===location?'outbound':'inbound'},schedule==='open'?3:1);
 }
 if(!annals.length&&!profile&&!habitat.length&&!local.length)return;
 return {...(annals.length?{annals}:{}),...(profile?{realm:{id:realm,...profile}}:{}),
  ...(habitat.length?{region,habitat:choose(habitat)}:{}),...(local.length?{local:choose(local)}:{}),
  limits:'Private setting. Annals describe their period. Regional life can shape materials and livelihoods. Verify any sighting, active effect, access or individual knowledge separately.'};
}
