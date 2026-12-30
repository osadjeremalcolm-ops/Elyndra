import {calendarPlaces} from './campaign-history.mjs';
import {equipmentCondition} from './crafted-equipment.mjs';
// Political jurisdiction overlaps physical regions. It cannot alter terrain,
// a family's title, a district's purse, or a creature's range. Provinces
// describe civil law. Effective control remains with the territorial front.
import {ownerAt} from './military-territory.mjs';
import {annihilatedLocation,regionAt} from './world-scope.mjs';
import {targetValues} from './validation-targets.mjs';
const own=(o,k)=>!!o&&Object.hasOwn(o,k);
const record=x=>!!x&&typeof x==='object'&&!Array.isArray(x);
const only=(o,keys)=>record(o)&&Object.keys(o).every(k=>keys.includes(k));
const key=k=>typeof k==='string'&&/^[a-zA-Z0-9_-]{1,80}$/.test(k)&&!['__proto__','constructor','prototype'].includes(k);
const names=['province','district','estate','city-state','frontier'];
const label=(s,k)=>s.world.entities[k]?.name??'Local authority';
const authority=(s,k)=>key(k)&&own(s.organisations,k)&&own(s.world?.entities,k);
// World catalogues permit custom kinds. Accept a named place or a site
// actually used by geography, including academies that also have organisational accounts.
const placeKinds=new Set(['place','location','site','city','town','village','settlement','wilderness','ruin','ruin-chamber','estate','academy','divine-realm','realm','fort','port','camp']);
function site(s,k){
 if(!key(k)||!own(s.world?.entities,k)||own(s.actors,k))return false;
 const kind=s.world.entities[k].kind;
 if(['person','actor'].includes(kind))return false;
 return placeKinds.has(kind)||!!regionAt(s,k)||Object.values(s.civilianSettlements??{}).some(c=>c.location===k)||
  targetValues(s).some(t=>t.location===k||t.travel?.to===k);
}

export function provinceAt(s,location){
 const p=s?.politicalGeography?.provinces;
 if(!p||!location)return;
 const places=calendarPlaces(s)?.provinces,prior=places?.get(location);
 if(prior!==undefined&&p[prior]?.locations.includes(location))return prior;
 for(const k in p)if(p[k].locations.includes(location)){places?.set(location,k);return k;}
}
export function jurisdictionAt(s,location){
 const province=provinceAt(s,location);
 if(!province)return;
 const p=s.politicalGeography.provinces[province],{sovereign,seat,name,administration=sovereign}=p;
 // Provinces and districts each have unique locations. Never cache an
 // absence or a political conclusion: the holder can change at any cut.
 const places=calendarPlaces(s)?.districts;
 let district=places?.get(location);
 if(district===undefined||s.civilianSettlements?.[district]?.location!==location){
  district=Object.keys(s.civilianSettlements??{}).find(k=>s.civilianSettlements[k].location===location);
  if(district!==undefined)places?.set(location,district);
 }
 const local=district&&s.civilianSettlements[district].founder;
 const holder=ownerAt(s,location);
 const occupied=!!holder&&![sovereign,administration,local].includes(holder);
 return {province,name,seat,kind:p.kind??'province',sovereign,administration,occupied,
  controller:occupied?holder:sovereign,...(district?{district,civic:holder??local}:{})};
}
// Adjacency is directed and derived from the road network. Neither a
// concealed path nor a dimensional crossing publishes a frontier road.
export function publicBorderRoad(s,t){
 const p=t?.travel;
 return !!s?.politicalGeography&&!!p&&(!p.builtRoad||!!equipmentCondition(s,p.builtRoad)?.remaining)&&!!t.location&&!!p.to&&p.to!==t.location&&
  !t.secret&&!t.opportunity&&!t.dimensionalGateAccess&&!t.treatyAccess&&!t.beastUtility&&!t.wildlifeInstinct&&
  !t.martialAccess&&!p.knowledge&&!p.rift&&!p.natural&&!p.requiresCompletion&&!p.concealed;
}
export function borderNeighbours(s,province){
 const g=s.politicalGeography;
 if(!g||!own(g.provinces,province))return [];
 const dest=g.provinces[province],result=new Set();
 for(const t of targetValues(s,'travel')){
  if(!publicBorderRoad(s,t)||!dest.locations.includes(t.travel.to))continue;
  const from=provinceAt(s,t.location);
  if(from&&from!==province&&g.provinces[from].sovereign!==dest.sovereign)result.add(from);
 }
 return [...result].sort();
}
export function crossingView(s,from,to){
 if(!s?.politicalGeography||from===to)return;
 const a=jurisdictionAt(s,from),b=jurisdictionAt(s,to);
 if(!a&&!b)return;
 const kind=!a||!b?'frontier':a.controller!==b.controller?(a.occupied||b.occupied?'occupation':'international'):
  a.province===b.province?'domestic':'provincial';
 return {kind,from:a?.name??'Unassigned territory',to:b?.name??'Unassigned territory'};
}
// Only the current jurisdiction and public authorities are shown. No
// remote settlements, personal allegiances, treaties or private aims.
export function jurisdictionView(s,id){
 const location=s.actors[id]?.location;
 if(!s.politicalGeography||!location||annihilatedLocation(s,location))return;
 const x=jurisdictionAt(s,location);
 if(!x)return s.politicalGeography.unclaimed.includes(location)?{kind:'unassigned'}:undefined;
 const v={name:x.name,kind:x.kind,sovereign:label(s,x.sovereign),administration:label(s,x.administration),
  seat:x.seat===location,occupied:x.occupied};
 if(x.occupied)v.controller=label(s,x.controller);
 if(x.district){
  v.district=s.civilianSettlements[x.district].name;v.civic=label(s,x.civic);
 }
 // An established legal code is known only after its own discovery.
 const laws=Object.values(s.justiceLaws??{}).filter(l=>l.location===location&&s.actors[id].knowledge.includes(l.fact));
 if(laws.length)v.courts=[...new Set(laws.map(l=>label(s,l.jurisdiction)))];
 return v;
}
export function validateGeography(s){
 if(!own(s,'politicalGeography'))return;
 const g=s.politicalGeography;
 if(!only(g,['version','provinces','unclaimed','orders'])||g.version!==1||!record(g.provinces)||
    !record(g.orders)||!Object.keys(g.provinces).length||!Array.isArray(g.unclaimed))throw Error('invalid political geography');
 const places=new Set();
 function assign(k){
  if(!site(s,k)||places.has(k))throw Error('conflicting territorial assignment');
  places.add(k);
 }
 for(const [k,p] of Object.entries(g.provinces)){
  if(!key(k)||!only(p,['name','kind','sovereign','administration','seat','locations'])||
     typeof p.name!=='string'||!p.name.trim()||p.name.length>120||own(p,'kind')&&!names.includes(p.kind)||
     !authority(s,p.sovereign)||own(p,'administration')&&!authority(s,p.administration)||
     !Array.isArray(p.locations)||!p.locations.includes(p.seat))throw Error('invalid province');
  const worlds=new Set();
  for(const location of p.locations){
   assign(location);
   const r=regionAt(s,location);
   if(r)worlds.add(s.worldScopes[r].parent);
  }
  if(worlds.size>1)throw Error('province crosses physical worlds');
 }
 for(const loc of g.unclaimed)assign(loc);
}
// GM registration adds new jurisdictions or explicitly surveys more sites.
// No second installation, silent reassignment or arbitrary jurisdiction edit.
export function registerGeography(s,x){
 if(!only(x,['version','provinces','unclaimed','extend'])||x.version!==1||
    own(x,'provinces')&&!record(x.provinces)||own(x,'unclaimed')&&!Array.isArray(x.unclaimed)||
    own(x,'extend')&&!record(x.extend))throw Error('invalid political geography');
 const g=s.politicalGeography??={version:1,provinces:{},unclaimed:[],orders:{}};
 const added=Object.keys(x.provinces??{}),survey=new Set();
 if(!added.length&&!Object.keys(x.extend??{}).length&&!x.unclaimed?.length)throw Error('empty political geography');
 for(const [k,locations] of Object.entries(x.extend??{})){
  if(!own(g.provinces,k)||!Array.isArray(locations)||!locations.length)throw Error('unknown province');
  for(const loc of locations){g.provinces[k].locations.push(loc);survey.add(loc);}
 }
 for(const k of added){
  if(!key(k)||own(g.provinces,k)||!Array.isArray(x.provinces[k]?.locations))throw Error('duplicate or invalid province');
  g.provinces[k]=structuredClone(x.provinces[k]);
  for(const loc of g.provinces[k].locations)survey.add(loc);
 }
 g.unclaimed=g.unclaimed.filter(k=>!survey.has(k)).concat(x.unclaimed??[]);
 validateGeography(s);
 return {provinces:added.length,locations:survey.size,unassigned:x.unclaimed?.length??0};
}
