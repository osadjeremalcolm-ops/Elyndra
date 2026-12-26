// GM proposal only. Ordinary world registration owns identities, lifecycle,
// map links, permissions, actions, attack geometry and the local census.
import {otherworldOrigins,validOtherworldProfile} from './otherworld-origins.mjs';
import {regionAt,worldAnnihilated,hasWorldScopeCapacity} from './world-scope.mjs';
import {fieldProfile} from './wildlife-field-guide.mjs';
import {validSpeciesEvolution} from './biological-evolution.mjs';
import {installBeastPowers} from './beast-power-authoring.mjs';
import {YEAR} from './species.mjs';

const own=(o,k)=>!!o&&Object.hasOwn(o,k);
const record=x=>!!x&&typeof x==='object'&&!Array.isArray(x);
const text=(x,n)=>typeof x==='string'&&!!x.trim()&&x.length<=n;
const number=(x,min,max)=>Number.isSafeInteger(x)&&x>=min&&x<=max;
const identity=x=>typeof x==='string'&&/^[a-zA-Z0-9_-]{1,45}$/.test(x)&&!['constructor','prototype','__proto__'].includes(x);
const fact=(entityId,text)=>({entityId,text,kind:'fact',discovery:'narrative'});
const entity=(kind,name,summary,refs)=>({kind,name,summary,links:refs.map(id=>({kind:'entity',id}))});
const traits=['ambition','diligence','caution','compassion','sociability'];
const route=(location,to,seconds)=>({location,progress:0,travel:{to,cost:0,seconds,requires:['walk']}});
// Provisional effects, paid in the actor's own mana. Existing natural
// combat handles readiness, injury, typed guards and action interruption.
const powers={
 djinn:[24,5,18],ifrit:[36,9,42],angel:[34,10,60],devil:[27,6,36],demon:[40,12,50],
 ghost:[16,3,15],undead:[30,8,40],monster:[32,7,25],elemental:[28,7,35],spirit:[25,7,35]
};

// Short local names are expanded once. The same species definitions, proof
// checks and parent receipts then govern every generation of this people.
function development(species,definition,first,{growth,potential}){
 const qualify=name=>{
  if(!identity(name))throw Error('invalid growth identity');
  return species+'--'+name;
 };
 if(growth!==undefined){
  if(!first||!record(growth)||Object.keys(growth).some(k=>!['forms','groups'].includes(k))||
     !record(growth.forms)||!record(growth.groups))throw Error('invalid arrival growth');
  const forms={},groups={};
  for(const [id,f] of Object.entries(growth.forms)){
   if(!record(f)||own(f,'species')||!record(f.ability))throw Error('invalid arrival form');
   const row=structuredClone(f);
   row.species=species;
   if(own(row,'parent'))row.parent=qualify(row.parent);
   if(!own(row.ability,'part'))row.ability.part=definition.naturalAbility.part;
   forms[qualify(id)]=row;
  }
  for(const [id,roots] of Object.entries(growth.groups)){
   if(!Array.isArray(roots))throw Error('invalid arrival group');
   groups[qualify(id)]={species,forms:roots.map(qualify)};
  }
  Object.assign(definition,{evolutionForms:forms,potentialGroups:groups});
  if(!validSpeciesEvolution(species,definition))throw Error('invalid arrival evolution');
 }
 if(!definition.potentialGroups&&potential===undefined)return;
 const group=qualify(potential);
 if(!own(definition.potentialGroups,group))throw Error('invalid arrival potential');
 return group;
}

export function otherworldArrival(s,request){
 if(!record(request))throw Error('invalid arrival');
 const {actorId,id,name,kind,loyalty,ally,age=30,seconds=900,aggressive=false,
        power={},personality={},profile={},hp=110,mana=100}=request;
 const from=s.actors?.[actorId]?.location,parent=s.worldScopes?.[regionAt(s,from)]?.parent??'elyndra-world';
 if(typeof actorId!=='string'||!own(s.actors,actorId)||!s.actors[actorId].living||!s.world?.entities[from]||s.worldScopes?.[parent]?.kind!=='world'||
    worldAnnihilated(s,parent)||!identity(id)||own(s.actors,id)||!text(name,120)||!record(profile)||
    !number(age,1,100000)||!number(seconds,1,86400)||typeof aggressive!=='boolean'||
    !number(hp,1,1000000)||!number(mana,1,1000000)||loyalty!==undefined&&!text(loyalty,600)||
    ally!==undefined&&(typeof ally!=='string'||!own(s.actors,ally)))throw Error('invalid arrival identity or location');
 const first=request.species===undefined,region='range-'+id,site='haven-'+id,person='person-'+id;
 const species=first?'species-'+id:request.species;
 if(!hasWorldScopeCapacity(s,1,first?1:0)||first&&(own(s.wildSpecies,species)||typeof kind!=='string'||!own(otherworldOrigins,kind))||
    !first&&(typeof species!=='string'||!own(s.wildSpecies,species)||!s.wildSpecies[species].otherworld||!s.wildSpecies[species].naturalAbility||
     Object.keys(profile).length||!record(power)||Object.keys(power).length||kind&&kind!==s.wildSpecies[species].otherworld.kind))
  throw Error('invalid arrival species');
 const p=first?{...otherworldOrigins[kind],...structuredClone(profile)}:structuredClone(s.wildSpecies[species].otherworld);
 if(!validOtherworldProfile(p)||first&&p.kind!==kind)throw Error('invalid otherworld profile');
 const siteName=request.siteName??'The refuge of '+name;
 const [damage,cost,recovery]=powers[p.kind];
 const naturalAbility=first?{name:p.ability,channel:p.channel,part:'focus',damage,cost,recovery,...power}:s.wildSpecies[species].naturalAbility;
 if(!text(siteName,160)||!record(power)||Object.keys(power).some(k=>!['damage','cost','recovery'].includes(k))||
    !number(naturalAbility.cost,1,mana)||!number(naturalAbility.damage,1,1000000)||!number(naturalAbility.recovery,1,86400)||
    !record(personality)||Object.keys(personality).some(k=>!traits.includes(k)||!number(personality[k],0,100)))
  throw Error('invalid arrival power or disposition');
 const account='fact-culture-'+id,home='fact-'+region,biography='fact-'+id+'-biography',vow='fact-'+id+'-loyalty';
 const study=first?'fact-'+species:s.wildSpecies[species].fact;
 const facts={[home]:fact(region,p.sign),[account]:fact(site,p.custom),[biography]:fact(person,p.society)};
 if(loyalty)facts[vow]=fact(person,loyalty);
 const entities={
  [region]:entity('region',siteName,p.sign,[parent,site]),
  [site]:entity('wilderness',siteName,p.sign,[region,from]),
  [person]:entity('person',name,p.society,[site,species])
 };
 entities[person].links.push({kind:'actor',id});
 const b={entities,facts,targets:{},accounts:[id],stocks:{[id]:{}},lifecycles:{[id]:{ageSeconds:age*YEAR,generatedBirthday:true}},
  worldScopes:{[region]:{kind:'region',parent,locations:[site],fact:home,resistance:3}},
  biospheres:{[region]:{capacity:12,populations:{[species]:1},abstract:true}}};
 if(first){
  entities[species]=entity('species',p.name,p.origin,[region]);
  facts[study]=fact(species,p.origin);
  const family=['elemental','ifrit'].includes(p.kind)?'elemental':['ghost','undead'].includes(p.kind)?p.kind:'spirit';
  b.wildSpecies={[species]:{family,fact:study,otherworld:p,naturalAbility,
   fieldProfile:fieldProfile('territorial','variable',Math.min(8,Math.ceil(naturalAbility.damage/9)),3,4,aggressive?5:1,3)}};
 }
 const definition=first?b.wildSpecies[species]:s.wildSpecies[species];
 const potential=development(species,definition,first,request);
 const anatomy=[...new Set([naturalAbility.part,...Object.values(definition.evolutionForms??{}).map(x=>x.ability.part)])];
 const relationships={};
 if(ally)relationships[ally]={trust:25,respect:20,affection:5,fear:0,resentment:0,loyalty:65,dependence:0,compatibility:15};
 const temperament={ambition:50,diligence:65,caution:55,compassion:50,sociability:55,...personality};
 b.actors={[id]:{controller:'world',location:site,mana,attribute:23,proficiency:4,
  living:{name,origin:'wildlife',health:{hp,maxHp:hp,injuries:[],stamina:100,maxStamina:100}},
  wildlife:{region,species,anatomy,aggressive},
  knowledge:[biography,account,study,home,...(loyalty?[vow]:[])],
  agency:{personality:temperament,goals:[],relationships,memory:[],consents:[],carePolicy:'trusted',
   shareable:p.voice?[biography,account]:[],routine:{interval:3600,nextAt:s.time}}}};
 const road='road-'+site,back=road+'-return';
 b.targets[road]=route(from,site,seconds);b.targets[back]=route(site,from,seconds);
 if(p.voice)b.targets['greet-'+id]={location:site,progress:0,social:{npc:id,kind:'greet',seconds:60}};
 const attack=(actorId,opponent,damage)=>({location:site,progress:0,context:{actorId,description:p.ability,dc:1,cost:1,
  seconds:5,uses:1,requiresKnowledge:[],successFacts:[]},combat:{kind:'strike',opponent,damage,damageKind:p.channel,fatal:false,repeatable:true}});
 // Reference an existing lineage for authoring only. Its definition and
 // the older individual's relationships never enter a new registration.
 const batch=first?b:{...b,wildSpecies:{[species]:s.wildSpecies[species]}};
 installBeastPowers(batch,{actor:id,species,scope:site,place:site,opponents:[actorId],attack,potential});
 for(const target of Object.values(b.targets)){
  const f=definition.evolutionForms?.[target.combat?.naturalForm];
  if(f)target.context.description=f.ability.name;
 }
 const entries=Object.values(b).reduce((sum,section)=>sum+Object.keys(section).length,0);
 if(Object.keys(b.targets).some(k=>k.length>80)||entries>100)
  throw Error('arrival exceeds the world registration bounds');
 for(const [section,map] of Object.entries({entities:s.world.entities,facts:s.world.facts,targets:s.targets,worldScopes:s.worldScopes}))
  if(Object.keys(b[section]).some(k=>own(map,k)))throw Error('duplicate arrival identifier');
 return {intent:'gm-register',inputs:b,site,region,species,actorId:id,custom:account,
  approach:{actorId,intent:'move',targetId:road},departure:{actorId,intent:'move',targetId:back}};
}
