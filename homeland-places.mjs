// Cultural geography is a view. A people here has a place in the local
// story. This supplies neither population counts nor a test for belonging.
import {createHash} from 'node:crypto';
import {regionAt,realmAt} from './world-scope.mjs';
import {frontierCustomId,frontierMotif} from './frontier-customs.mjs';

const settlements=new Set(['city','village','town','settlement','district','port','estate','camp','community']);
const tradition=(id,name,peoples)=>({id,name,peoples});
const fires=tradition('three-fires','Three Fires',[]);
const ford=tradition('ford-table','The Ford Table',[]);
const ferry=tradition('bread-ferry','Bread Ferry',['beastfolk','human']);
const weights=tradition('orchard-weights','Orchard Weights',['halfling','human']);
const dawn=tradition('unfinished-dawn','Unfinished Dawn',['dwarf','human']);
const ledger=tradition('faceted-ledger','The Faceted Ledger',['builder']);
const roll=tradition('second-roll','The Second Roll',['orc','dwarf','human']);
const bowl=tradition('returning-bowl','The Returning Bowl',['goblin','human','halfling']);
const watch=tradition('breakwater-watch','Breakwater Watch',['dragonkin']);
const canopy=tradition('second-canopy','The Second Canopy',['elf']);
const causeway=tradition('causeway-reckoning','Causeway Reckoning',[]);
export const reservedHomelands=Object.freeze([fires,ford,ferry,weights,dawn,ledger,roll,bowl,watch,canopy,causeway].map(t=>t.id));

// A neighbourhood has its own local voice. The capital can present all of
// its neighbourhoods together. A ledger is evidence of a remembered home,
// never evidence that a Builder lives there or joined a particular sect.
const wards=[
 ['valedorn-capital','highmere-reedwalk',ferry,'heartland','power-bridgewardens',
  'Reedwalk crews carve two bread boats at the last landing. One goes to a returning family. The other passes from hand to hand until a newcomer has a bed.',
  'Boat families move a flood mark when the channel shifts. Bridge clerks still use the old line to decide which houses owe a landing toll.'],
 ['valedorn-capital','highmere-orchard-row',weights,'shared','power-graincompact',
  'In Orchard Row a child sings the apple names while a baker divides a disputed measure. Both halves bake on the same stone.',
  'Granary clerks want a single dry weight. The courtyards keep a rain measure for fruit that ripens in a flood.'],
 ['asteria-capital','luminspire-stonecourt',dawn,'heartland','power-glassleague',
  'Stonecourt leaves a window plain for late arrivals. A ridge mason cuts the sill rough so a new apprentice can read the grain before signing it.',
  'The old workshop chimes name the survey crews. Glass patrons want the names of those who paid for the climb etched first.'],
 ['asteria-capital','luminspire-stonecourt',ledger,'lost-seat','power-glassleague',
  'A Stonecourt rubbing shows a Builder reading room folding into a travelling case. At the place where its home address should be, the facets turn inward.',
  'One reading mourns a library lost on the ridge. Another calls the missing address a promise to protect a library still on the move.'],
 ['dravaryn-capital','ironwatch-hearthward',roll,'diaspora','power-passkeepers',
  'At Hearthward a second reader calls households who crossed the pass without a banner. A cook ties a travelling hall knot above each new winter table.',
  'In the old challenge recalling Darijjk and the war with the elves, some stop at the raised fist. Kitchen players turn the hand and offer the first cut of meat.'],
 ['lythria-capital','tidehaven-lanternquay',bowl,'shared','power-tidecompact',
  'Lantern Quay porters turn a bowl inland to ask for a seat. On night shifts a shard sewn into a raised cuff gives the same signal across the water.',
  'The warehouse books count the crew at the high door. Families coming home through the low passage want their watch hours counted too.'],
 ['lythria-capital','tidehaven-breakwater',watch,'heartland','power-chartkeepers',
  'A Breakwater observer cuts a season of storms into one shell. A neighbour roofs the chart table low enough to leave the horizon clear.',
  'Chart sellers price a shell by the number of lines. Families who cut a blank for a missing boat refuse to let anyone fill that gap.'],
 ['elaris-capital','silvergrove-open-grove',canopy,'heartland','power-grovekeepers',
  'Open Grove tenders train the upper stair into living wood and leave the bottom step loose. The next household chooses where its path will meet the roots.',
  'In the story of the orchard that fled the war, the trees are still walking. Old keepers defend the first trail. New neighbours follow the shade.']
];
const estates={
 'aurevane-estate':[ferry,'shared','house-aurevane',
  'Sunward millers cut a bridge arch into a loaf before it leaves for the river.',
  'March riders count the mark as a promise of bridge upkeep. Briarford boatmen ask who paid to carry grain before the arches stood.'],
 'thornefield-estate':[ferry,'shared','house-thornefield',
  'Briarford stablehands float a bread boat below the first ford a young horse crosses.',
  'The toll household wants crossings entered by rider. Ferry crews keep the names of the hands who led the horses.'],
 'veyr-estate':[dawn,'shared','house-veyr',
  'Starwater observers leave a clear pane for the first sky of the new survey.',
  'Tower patrons would sell a dedication on each pane. Night crews want the repairers named before another winter.'],
 'ardent-estate':[dawn,'shared','house-ardent',
  'Emberglass apprentices bring a failed pane to the public bench and turn it until the crowd can see the fault.',
  'Licence holders fear a rival will learn their tempering method. Free artisans call the broken panes a public school.'],
 'dravenhart-estate':[roll,'frontier','house-dravenhart',
  'Frostgate drivers call a second roll at the head of the pass for sleds still climbing.',
  'The fort marks the road clear when the supply train arrives. Drivers wait for the last hired sled.'],
 'kestrel-estate':[roll,'shared','house-kestrel',
  'Stonepine carriers tie a short kitchen knot on bundles set aside for a winter shelter.',
  'Requisition officers count every bundle at the gate. Healers count the shelters left without medicine.'],
 'solmere-estate':[watch,'shared','house-solmere',
  'At Pearlwater the witness to a storm turns a shell over before giving a ship’s name.',
  'Insurers want the first sighting entered once across all ports. Lookouts keep separate marks for a vessel seen drifting twice.'],
 'velmar-estate':[bowl,'shared','house-velmar',
  'Saltwind shipwrights set a bowl of salt at each empty bench on launch day.',
  'The yard keeps a roll of builders. Lease workers ask who kept the timber dry while the slip stood empty.'],
 'moonveil-estate':[canopy,'heartland','house-moonveil',
  'At Moonbough the host lays shoots in an orchard spiral and leaves a break facing the sanctuary. A grove visitor may take the empty place or pass by.',
  'Some stewards keep the break open all night for a spirit. Gatherers dispute whether silence can ever open a sacred path to trade.'],
 'greenward-estate':[canopy,'frontier','house-greenward',
  'Ferncross gardeners move the lowest stair each season to spare a recovering bed. A harvest party retraces its route with a basket of cuttings.',
  'Gardeners remember a border garden rescued by trade. Sanctuary keepers say the same carts carried the oldest seedlings away.']
};
const wardSeat=[
 [fires,'heartland','era-polity-service',
  'At Windholm Ward a copyist puts shelter, teaching and passage on one line. A fourth space waits for a craft the next guest might bring.',
  'The winter roll names both donor and carrier. Some lineage readers want the teaching mark reserved for a recognised house. Independent teachers keep two copies.']
];
const crossing=[
 [ford,'heartland','era-polity-civilian-village',
  'At Stoneridge the keeper sets out two slates. A carrier can draw the safe ford on one without naming the house the journey began in.',
  'The crossing song leaves an empty beat for a missed weight. Toll readers want a name on the second slate. Some carriers wash it clean.'],
 [fires,'shared','era-polity-service',
  'At the crossing, shelter and teaching wait until the last cart clears the ford. Children sing the passage mark first and give the fourth beat to the stranger.',
  'The Ward keeps the marks in the order of the old protection agreements. Ford families say the first promise was to bring one another home.']
];
const haven=[
 [causeway,'frontier','glassreach-lattice-workshop',
  'At Glassreach Haven surveyors lay quartz slivers along the sheltered causeway in pairs. One records a departure and the other a witnessed return.',
  'Quarry merchants count the season by the rift window. Families who winter here keep a longer reckoning that includes the months between crossings.'],
 [ledger,'diaspora','glassreach-lattice-workshop',
  'In a Glassreach copy of the Builder ledger a reader turns the quartz page edge on. Its shelves form a staircase remarkably like the one in the Stonecourt rubbing.',
  'Some copyists call this a branch of the lost reading room. Others say a travelling library has as many homes as it has readers.']
];

const nameAt=(s,id)=>s.world.entities[id]?.name;
function declaredPeoples(s,site){
 // Species and subtype settlement weights describe authored communities.
 // The ordinary birth distribution also counts passers-by, so avoid it here.
 const people=new Set();
 for(const [id,p] of Object.entries(s.mortalSpecies??{}))if(p.settlements?.[site]>0)people.add(id);
 for(const p of Object.values(s.mortalSubtypes??{}))if(p.settlements?.[site]>0)people.add(p.race);
 return [...people].sort();
}
function frontier(s,site,region){
 const fact=frontierCustomId(s,region);
 const text=fact&&s.world.facts[fact].text;
 const name=nameAt(s,region),town=region+'-town',village=region+'-satellite';
 const main=site===town;
 const seat=main?region+'-council':village+'-authority';
 const label=frontierMotif(s,region)?.name??'Common Measure';
 // The published charter can still be a proposal. A dispute over sharing
 // stores supplies a question for play without concluding an agreement.
 const base=tradition(region,label+' of '+name,declaredPeoples(s,site));
 const parts=text?.split(' '+nameAt(s,village)+' — ');
 const local=parts?.length===2?(main?parts[0]:nameAt(s,village)+' — '+parts[1]):text;
 const tension=main?
  'After earlier lean seasons the granary kept a common measure. Should a household across the road draw on it before its own stores run out?':
  'Households ask whether a promise to send grain in a shortage should also give the larger town a voice in the village store.';
 return [base,'frontier',seat,local??(main?
  'Each new grain measure is checked against a bowl kept from the first common store.':
  'The village sends an empty basket to the common weighing so the keepers must measure the basket too.'),tension];
}
function localSeat(s,site,place,region,district){
 const realm=realmAt(s,site),profile=s.worldScopes?.[realm]?.realmProfile;
 const key='place-'+createHash('sha256').update(site).digest('hex').slice(0,24);
 const name=place.name,people=declaredPeoples(s,site);
 if(profile&&realm!=='elyndra-realm'){
  const council=region.replace(/-region$/,'-council');
  const light=profile.category==='luminous-forest';
  const title=light?'Shaded Lamp':'Two Horizons';
  return [tradition(key,name+' '+title,people),'frontier',district?.founder??council,
   light?'In '+name+' a host shades a lantern with both hands. Guests wait until they can see the light of the forest between the fingers.':
    'In '+name+' a guest sketches two horizons on a board. One faces the road home and the other faces the sky of '+nameAt(s,realm)+'.',
   'Visitors date their stories by the day they crossed. Local households remember the work that continued when the way home stood closed.'];
 }
 const office=place.links?.find(l=>l.kind==='entity'&&['guild','organisation','house','noble-house'].includes(s.world.entities[l.id]?.kind))?.id;
 const port=['port','village'].includes(place.kind);
 return [tradition(key,name+(port?' Wayside Table':' Guest Roll'),people),'shared',district?.founder??office,
  port?'The first arrival marks the safe approach on a board and the last caller checks it at dusk.':
   'A newcomer can leave a mark beside a household willing to explain the local rounds.',
  port?'Waykeepers disagree about which old crossings are still safe to show to strangers.':
   'Some households count a season of service. Others ask who was there when the roll was first drawn up.'];
}

// No actor lookup, polity transfer, knowledge unlock or new persistent store.
// District registers resolve to their actual town. A neighbourhood resolves
// only to its own traditions, never every other custom in its capital.
export function homelandPlaces(s,location){
 const entities=s.world?.entities;
 if(!entities||!Object.hasOwn(entities,location))return [];
 const site=s.civilianSettlements?.[location]?.location??location;
 const place=entities[site];
 if(!place)return [];
 // Keep the historical coordinate after terrain loss. The live registry
 // suspends every seat at a closed site, including the authored ones.
 const region=regionAt(s,site);
 const rows=[];
 function add([way,role,office,custom,tension],anchor=site){
  const institution=(office&&nameAt(s,office))??nameAt(s,anchor)??place.name;
  // Historical polities can use the same names in very different eras.
  const peoples=(way===fires||way===ford)?declaredPeoples(s,site):[...way.peoples];
  rows.push({...way,peoples,site,role,institution,custom,tension,anchor});
 }
 for(const [city,ward,...record] of wards){
  const community=entities[ward];
  if((site===city||site===ward)&&community?.kind==='community'&&
    community.links?.some(l=>l.kind==='entity'&&l.id===city))add(record,ward);
 }
 if(place.kind==='estate'&&Object.hasOwn(estates,site))add(estates[site]);
 if(place.kind==='city'&&place.name==='Windholm Ward')for(const record of wardSeat)add(record);
 if(place.kind==='village'&&place.name==='Stoneridge Crossing')for(const record of crossing)add(record);
 if(site==='glassreach-haven'&&place.kind==='city')for(const record of haven)add(record);
 if(rows.length)return rows;
 if(/^seeded-frontier-\d+$/.test(region)&&(site===region+'-town'||site===region+'-satellite')){
  add(frontier(s,site,region),region);
  return rows;
 }
 const district=Object.values(s.civilianSettlements??{}).find(d=>d.location===site);
 if(settlements.has(place.kind)||district)add(localSeat(s,site,place,region,district));
 return rows;
}
