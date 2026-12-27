import {housingCapacity} from './architecture-district.mjs';
// The survey is private. A local reading contains only the country's
// traditional practice in the voice of the place where it was heard.
// Neither a delegation nor a school is proof of an individual allegiance.
import {jurisdictionAt} from './political-geography.mjs';
import {binding,forms} from './court-government.mjs';
import {openTerritory,homelandSites} from './homeland-registry.mjs';
import {civilisationAt} from './civilisation-atlas.mjs';
import {annihilatedLocation,regionAt} from './world-scope.mjs';
import {targetValues} from './validation-targets.mjs';
import {personalPaths} from './people-origins.mjs';
import {isNativePreparation} from './native-development.mjs';
import {frontierMotif} from './frontier-customs.mjs';

const accounts={
 valedorn:{
  court:'At Highmere the old tournament rolls give a ferry pilot a place beside the champion. A crown could call the river houses to service. To bring the horses across a spring flood it still needed the pilots. A title alone never earned the champion’s licence.',
  school:'A Highmere teaching board shows an empty saddle and a laden ferry. The pupil must say who commands the escort, who can fight under licence and who can refuse a crossing in flood.',
  'aurevane-estate':'On the Sunward account of a crossing, the bridge begins in the grain field. The first names belong to the households that fed the masons. March heralds read those names when they argue for the right to maintain the arches.',
  'thornefield-estate':'Briarford keeps a horse’s bridle beside the toll book. At a public reckoning the keeper passes it over the open page, counting the teams led through the water before the first arch went up.'},
 asteria:{
  court:'Luminspire remembers the long bargain between tower and Crown in a window of two colours. The royal pane bears the name of a patron. The other carries the test a candidate had to pass before the tower would put a dangerous working in their hands.',
  school:'At Luminspire a pupil can copy an old royal grant on glass and lay a working diagram over it. The seals line up perfectly. The final stroke has to be demonstrated before the examining bench.',
  'veyr-estate':'Starwater keeps a plain pane beside its grand survey windows. Apprentices mark every night the tower stairs were closed for repairs. A patron reading the survey has to look through that second calendar too.',
  'ardent-estate':'Emberglass workshop songs name the hands that blew a lens before the house that licensed it. At the last verse the children have to decide whose name goes on the first copy.'},
 dravaryn:{
  court:'Ironwatch has two accounts of a winter march. The officers’ roll ends at the pass. In the kitchen telling, the last verse belongs to the household that opened a door for a stranger coming home without a banner.',
  school:'At Ironwatch a recruit can inherit a place in the chain of command and still face the same test of personal control as a company hunter. A winter exercise begins by finding room for the column’s wounded.',
  'dravenhart-estate':'Frostgate drivers measure a winter road by the number of sleds that can turn on it. A heroic march in the fort records can fill three pages in the drivers’ book with journeys made to bring the column back.',
  'kestrel-estate':'Stonepine remembers a levy with a bundle of timber tied round a packet of medicine. Children undo the knots in the order of the shelters along the route. They ask which door a requisition would leave bare.'},
 lythria:{
  court:'Tidehaven opens its old shipping pageant with a cart wearing a sail. Merchant councillors read the charter on the quay. Inland carriers keep the play going until somebody has paid to get the cargo over the last hill.',
  school:'At Tidehaven the students who draw a sea passage have to cost the road home from the quay. A harbour charter can divide the risk among merchants. It cannot promise the captain a calm sea.',
  'solmere-estate':'Pearlwater clerks once learnt their letters by copying the same cargo claim at two different ports. The sums change under each schedule of dues. Insurance houses bring the two pages to arguments for a common rate.',
  'velmar-estate':'Saltwind apprentices read harbour history from the underside of a hull. Each patch names a yard and a season. At the launch feast the repairers ask how many of their names made it into the banker’s copy.'},
 elaris:{
  court:'Silvergrove petitioners leave a stool at the edge of the clearing. It remembers the old bargain between Crown and grove councils. A royal audience can hear a claim to the forest while the sanctuary keeps its own counsel.',
  school:'In Silvergrove a student draws the path of the walking orchard from a gardener’s song, then goes out to find the shade. The two drawings seldom agree. The grove keeper asks where a visitor would seek leave to gather today.',
  'moonveil-estate':'At Moonbough the stool for a forest visitor stands outside the hearing circle. Keepers tell petitioners that a seat left empty gives no answer to a request to enter sacred woodland.',
  'greenward-estate':'Ferncross gardeners set a basket of cultivated herbs by the stool for a forest visitor. In their telling of the grove bargain a border garden lets a sick household ask for help without opening every sanctuary to traders.'}
};
const frontier={
 'Silver Cuff':'Flood marks on the old ferry rolls run beside the names of the households that kept grain above water.',
 'Blue Seat':'In an old ferry account the blank seat stands for a day of work clearing the landing. Dredgers ask whether the day was paid.',
 'Last Frond':'The older harvest accounts put a fern wreath beside every bed left to seed. The smallest wreath can mark the largest reserve.',
 'Bark Rubbing':'The commons books carry charcoal prints where a merchant would put the name of a herb bed. An apothecary can recognise a harvest without giving away the path to the last roots.',
 'Borrowed Rain':'In the shelter rolls a piece of awning stands for the room a caravan family made for a stranger in bad weather.',
 'Mended Road':'A repaired patch in a caravan screen stands for a night the passes were closed. Keepers ask whose stores got the travellers through it.',
 'Storm Glass':'In the shore reckoning a bead of storm glass can stand for the crew that hauled a wreck ashore. Owners count boats on the facing page.',
 'Table Tide':'The tide watches kept their landing hours in beats. When a boat was late, a child at the common store could tap the hour that another meal fell due.'
};
const government={
 assembly:'In the old assembly exercise, each household brings a measure to the table. When the hands go up for a common store, the clerk must still record the votes against it.',
 confederacy:'The old council exercise begins with a single council seal. Each delegation then sets its mark beside the obligations its own people agreed to carry.',
 crown:'In a court lesson a child carries a letter bearing the royal seal. At every stop a different reader has to explain which duty the letter asks of the household.',
 house:'In the house account the keeper draws the boundary of a field twice. One line follows the family holding. The other follows the reach of the public levy.',
 council:'A council lesson begins with a full measure of grain. The clerk copies the account again after the road closes and another household asks to draw on the store.'
};
const realmAccounts={
 'luminous-forest':'Grove keepers shade a lamp over the old market tally. A line remains visible by the light of the wood alone. It counts households that stayed behind when the crossing closed.',
 'twilight-caverns':'The watch in the twilight caverns tells its history in echoes. The last answer belongs to the settlement beyond the turn, where households kept their own count of the days between crossings.',
 'dense-matter':'In the realm surveyors’ lesson a carrier lays a pack on the scale at each end of a crossing. Merchants keep both readings when they reckon a journey’s cost.'
};
const venues=new Set(['city','town','district','settlement','camp','village','estate','port','academy','community','archive','fort']);
const own=(o,k)=>!!o&&Object.hasOwn(o,k);
function reading(s,site,j,voice,form){
 const e=s.world.entities[site],org=j.sovereign;
 if(org==='era-polity-authority'&&s.world.entities['era-polity']?.name==='Windholm Lineage Confederacy'){
  if(site==='era-polity-capital')return 'The Three Fires accords settled feuds over the roads and the right to teach. In Windholm the regent can hear a quarrel over a common store. A pupil seeking a family art still has to knock at the master’s own door.';
  if(site==='era-polity-village')return 'At Stoneridge the old accords begin with a cart stuck halfway across the ford. Every hill house owed hands to the road. Which child could learn the carter’s private method of balancing a load was still the carter’s decision.';
 }
 if(own(accounts,org)){
  const country=accounts[org];
  if(own(country,site)&&site.endsWith('-estate'))return country[site];
  if(site===org+'-capital')return country.court;
  if(site===org+'-academy')return country.school;
 }
 const region=regionAt(s,site),world=s.worldScopes?.[region]?.parent,realm=s.worldScopes?.[world]?.parent;
 const motif=region&&frontierMotif(s,region)?.name;
 if(own(frontier,motif)){
  const side=org===region+'-council'?'At the common granary':voice==='school'?'At the outlying school':'In the village';
  return side+' the story is told under the sign of '+motif+'. '+frontier[motif];
 }
 const category=s.worldScopes?.[realm]?.realmProfile?.category;
 if(own(realmAccounts,category))return realmAccounts[category];
 const body=government[form]??'On the local roll one column records what the settlement promised and another what the travellers carried away.';
 return e.name+' · '+body+(voice==='court'?'':' Outside the seat, the household keeps a copy of its own.');
}
// No visits through a closed parent city. A neighbourhood can carry the
// city's history without being registered as a second province.
export function nationalVoices(s,site){
 const entities=s.world?.entities;
 if(!own(entities,site)||!openTerritory(s,site))return [];
 const e=entities[site],at=jurisdictionAt(s,site);
 if(!venues.has(e.kind)&&!at?.district)return [];
 const city=e.kind==='community'&&e.links?.find(l=>l.kind==='entity'&&entities[l.id]?.kind==='city')?.id;
 const j=at||(city&&jurisdictionAt(s,city));
 if(!j||j.occupied||!own(entities,j.sovereign))return [];
 const form=s.courtGovernment?.seats?.[j.province]?.form;
 const voice=e.kind==='academy'?'school':j.kind==='estate'?'estate':
  j.seat===site&&form?'court':'settlement';
 const institution=voice==='court'?e.name+' · '+forms[form]:e.name;
 return [{org:j.sovereign,name:entities[j.sovereign].name,institution,site,province:j.province,voice,
  text:reading(s,site,j,voice,form)}];
}

// A place of study is counted once for a path even when there are many
// exercises, stages or entry conditions. No targets, credentials or
// techniques are returned. Availability to a particular pupil is a
// different question answered by the native owner.
function teaching(s,sites){
 const venues=new Map(personalPaths.map(path=>[path,new Set()]));
 for(const t of s.targets?targetValues(s):[]){
  if(!sites.has(t.location)||t.secret)continue;
  const o=t.opportunity;
  if(o&&(!o.uses||s.time<o.opensAt||s.time>=o.closesAt))continue;
  for(const [path,places] of venues)if(t[path]&&isNativePreparation(path,t[path].kind))places.add(t.location);
 }
 return Object.fromEntries([...venues].map(([path,v])=>[path,[...v]]));
}
// Only the GM sees the source references. A disputed tradition stays a
// belief even if many districts preserve it.
function sources(s,org,sites,bodies,regions){
 const origins=new Set([org,...sites,...bodies,...regions]);
 for(const k of regions)if(s.worldScopes?.[k]?.parent)origins.add(s.worldScopes[k].parent);
 for(const [id,d] of Object.entries(s.civilianSettlements??{}))if(sites.has(d.location))origins.add(id);
 if(org==='era-polity-authority')origins.add('era-polity');
 const list=[];
 for(const [id,f] of Object.entries(s.world.facts??{})){
  if(f.discovery!=='narrative'||!['fact','belief','rumour'].includes(f.kind))continue;
  const archived=id.startsWith('fact-era-history-')&&
    s.world.entities[f.entityId]?.links?.some(l=>l.kind==='entity'&&origins.has(l.id));
  if(!archived&&(!origins.has(f.entityId)||
     !(/-(?:history|lineage|three-fires|charter|public)$/.test(id)||id==='fact-era-polity')))continue;
  list.push({fact:id,kind:f.kind,source:f.entityId,revision:f.revision});
 }
 return list;
}
export function nationalSociety(s,org){
 const E=s.world?.entities;
 if(!own(E,org))return;
 const provinces=[],territory=new Set(),regions=new Set(),active=new Set(),bodies=new Map();
 const traditions=new Map(),peoples=new Set();
 // A community weight is evidence of a local people without prescribing
 // the ancestry of passers-by or the membership of a governing family.
 const declared=new Map();
 for(const [id,t] of [...Object.entries(s.mortalSpecies??{}),...Object.entries(s.mortalSubtypes??{})]){
  for(const [site,n] of Object.entries(t.settlements??{}))if(n>0){
   if(!declared.has(site))declared.set(site,new Set());
   declared.get(site).add(t.race??id);
  }
 }
 function institution(id,site,role){
  if(!own(E,id))return;
  if(!bodies.has(id))bodies.set(id,{id,name:E[id].name,kind:E[id].kind,sites:[],roles:[]});
  const body=bodies.get(id);
  if(!body.sites.includes(site))body.sites.push(site);
  if(!body.roles.includes(role))body.roles.push(role);
 }
 for(const [id,p] of Object.entries(s.politicalGeography?.provinces??{})){
  if(p.sovereign!==org)continue;
  const c=s.courtGovernment?.seats?.[id],administration=p.administration??org;
  const province={id,name:p.name,seat:p.seat,administration,kind:p.kind??'province',sites:[]};
  institution(administration,p.seat,'administration');
  if(c){
   province.form=c.form;
   province.bindingDelegations=binding(c);
   province.delegations=[...(c.delegations??[])];
   for(const delegate of province.delegations)institution(delegate,p.seat,'delegation');
  }
  for(const site of p.locations){
   const j=jurisdictionAt(s,site),region=regionAt(s,site),e=E[site];
   const place={site,name:e?.name,kind:e?.kind};
   if(region){
    const world=s.worldScopes[region].parent,realm=s.worldScopes[world]?.parent;
    Object.assign(place,{region,world,realm});
    regions.add(region);
   }
   territory.add(site);province.sites.push(place);
   if(annihilatedLocation(s,site)){place.annihilated=true;continue;}
   place.controller=j.controller;place.occupied=j.occupied;
   if(openTerritory(s,site))active.add(site);
   if(j.civic)institution(j.civic,site,j.occupied?'occupation':'civil');
   if(declared.has(site)){
    place.communities=[...declared.get(site)];
    for(const race of place.communities)peoples.add(race);
   }
   if(e?.kind==='academy')institution(site,site,'school');
   for(const t of homelandSites(s,site)){
    if(!traditions.has(t.id))traditions.set(t.id,{id:t.id,name:t.name,places:[]});
    const tradition=traditions.get(t.id);
    tradition.places.push({site,role:t.role,institution:t.institution,tension:t.tension});
    for(const k of t.peoples)peoples.add(k);
   }
  }
  provinces.push(province);
 }
 if(!provinces.length)return;
 for(const id of Object.keys(s.organisations??{})){
  for(const link of E[id]?.links??[])if(link.kind==='entity'&&territory.has(link.id)&&!annihilatedLocation(s,link.id))
   institution(id,link.id,E[id].kind==='academy'?'school':'local');
 }
 for(const [id,b] of Object.entries(s.civilHomes?.houses??{}))if(active.has(b.site))institution(id,b.site,'visiting-table');
 const livelihoods=[];
 for(const [district,d] of Object.entries(s.civilianSettlements??{})){
  if(!territory.has(d.location)||annihilatedLocation(s,d.location))continue;
  livelihoods.push({district,site:d.location,food:d.food,shortageDays:d.shortageDays,
   infrastructure:d.infrastructure,stability:d.stability,grievances:d.governance?.grievances,
   ...(d.development?{capacity:housingCapacity(s,d),prosperity:d.development.prosperity}:{})});
 }
 const survey=civilisationAt(s,provinces[0].seat)?.polity;
 return {...survey,org,name:E[org].name,provinces,institutions:[...bodies.values()],
  livelihoods,traditions:[...traditions.values()],peoples:[...peoples],teaching:teaching(s,active),
  legacy:sources(s,org,territory,bodies.keys(),regions)};
}
