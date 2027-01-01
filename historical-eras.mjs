import {earlierApplications} from './resource-biography.mjs';
// WG-02: fresh-world historical authorship. Existing native, calendar,
// goods and civilian owners receive ordinary definitions, not global buffs.
import {shapeSpecialist} from './personal-pursuits.mjs';
import {martialProductionFoundation} from './world-martial-law.mjs';
import {heritageFoundation} from './starting-world-heritage.mjs';
import {soulFoundation} from './world-native-integration.mjs';
import {drawPopulation,drawPopulationPotential,populationNamer} from './population.mjs';
import {regionalExpression} from './historical-expression.mjs';
import {regionAt,scopeContains} from './world-scope.mjs';
import {mortalBody,racialProfile,YEAR} from './species.mjs';
import {meridians,gates,meridianRefinementBenchmark,realms,tissueProofRequired} from './martial-mc01.mjs';
import {anatomyBands,embodimentStages} from './martial-embodiment.mjs';
import {apexAnatomyMinima,apexStages} from './martial-apex.mjs';
import {tissuePractice,martialRefinementProfiles,martialPreparationLearning,martialInternalPractice} from './martial-refinement.mjs';
import {arcaneBaseLearning,arcanePreparationLearning,arcaneStudyThroughput,spellPracticeRequired} from './arcane.mjs';
import {soulBaseLearning,soulPreparationLearning,soulStudyThroughput,soulFoundationStructures,soulTransformationKinds} from './soul.mjs';
import {nativePreparationSeconds} from './native-development.mjs';
import {withCovenantProgressionDifficulty,covenantBaseLearning,covenantPreparationLearning,covenantStudyThroughput,covenantFoundationStructures,covenantStudyPrinciples} from './covenant.mjs';
import {currentAptitudeProfile as covenantAptitudes,covenantFamily} from './covenant-identity.mjs';
import {withMysticismProgressionDifficulty,mysticismBaseLearning,mysticismPreparationLearning,mysticismStudyThroughput,mysticismNames} from './mysticism.mjs';
import {currentAptitudeProfile as mysticismAptitudes} from './mysticism-identity.mjs';
import {soulRefinementRequired,soulStudyAt,soulStudyForStage} from './soul-refinement.mjs';
import {runicBaseLearning,patternPracticeRequired,runicPreparationLearning,runicOrderStudy,runicStudyThroughput} from './runic-refinement.mjs';
import {withDimensionalProgressionDifficulty,dimensionalBaseLearning,dimensionalPreparationLearning,dimensionalStudyThroughput,dimensionalFoundationStructures} from './dimensional.mjs';
import {withGenesisProgressionDifficulty,genesisBaseLearning,genesisPreparationLearning,genesisStudyThroughput,genesisFoundationStructures} from './transmutation.mjs';
import {currentAptitudeProfile as martialAptitudes} from './martial-identity.mjs';
import {currentAptitudeProfile as arcaneAptitudes,arcaneFamily} from './arcane-identity.mjs';
import {currentAptitudeProfile as soulAptitudes,soulFamily} from './soul-identity.mjs';
import {currentAptitudeProfile as runicAptitudes} from './runic-identity.mjs';
import {currentAptitudeProfile as dimensionalAptitudes} from './dimensional-identity.mjs';
import {currentAptitudeProfile as genesisAptitudes,genesisFamily} from './transmutation-identity.mjs';
const own=(o,k)=>Object.hasOwn(o,k);
const levels=['scarce','ordinary','abundant'];
const defaults={aether:'ordinary',spiritual:'ordinary',technical:'ordinary',provisions:'ordinary',talent:'ordinary',masters:'ordinary',education:'ordinary',conflict:'ordinary',vitality:'ordinary',spatial:'ordinary',ecology:'ordinary',devotion:'ordinary',culture:'concord'};
// Cultural patterns describe institutions and common pressures, not universal
// morality, innate racial traits or a prescribed player personality.
export const eraCultures={
 concord:{value:'negotiated duties, trade and civic service',customs:['witness public agreements','honour dependable public service','debate local obligations'],pressures:['conflicting obligations to family and public office','access to stable employment'],motives:['duty','social','growth']},
 cultivation:{value:'personal mastery, lineages of instruction and spiritual achievement',customs:['exchange accounts of breakthroughs','honour founding teachers','hold public demonstrations of learned arts'],pressures:['competition for distinguished mentors','expectations of family attainment'],motives:['growth','growth','duty','social']},
 withering:{value:'preservation, resource stewardship and contested access to fading traditions',customs:['recite preserved teachings','record the use of scarce supplies','share or petition for reserve provisions'],pressures:['scarce supplies and inaccessible instruction','disagreement over preserving or sharing lost methods'],motives:['survival','duty','aid','growth']},
 enlightenment:{value:'invention, empirical scholarship, craftsmanship and public infrastructure',customs:['exhibit new designs','debate practical discoveries','recognise excellent craftsmanship'],pressures:['competition for workshop access','disagreement over control of inventions'],motives:['growth','social','duty','aid']},
 geniuses:{value:'innovation, individual distinction and intense competition for recognition',customs:['compare original methods','recognise unusual discoveries','debate assessments of ability'],pressures:['comparison with unusually accomplished peers','expectations of early distinction'],motives:['growth','growth','social','survival']},
 war:{value:'security, discipline, loyalty and contested allegiances',customs:['remember absent soldiers','hold household provisioning assemblies','debate obligations to local protectors'],pressures:['the cost of defence and insecurity of travel','divided loyalties between communities'],motives:['survival','duty','aid','growth']},
 beasts:{value:'knowledge of powerful creatures, territorial customs and negotiated coexistence',customs:['record seasonal creature movements','maintain boundary observances','honour successful wildlife stewardship'],pressures:['dangerous creature territories','disputes over hunting and habitat access'],motives:['survival','growth','duty','aid']},
 divine:{value:'competing sacred traditions, ancestry, patronage and independent obligations',customs:['honour ancestral services','debate rival sacred interpretations','commemorate contested religious histories'],pressures:['competing obligations to patrons and kin','disagreement over religious authority'],motives:['duty','growth','social','survival']},
 heroes:{value:'remarkable public achievements, exploration and disputed ideals of heroism',customs:['retell accounts of public feats','recognise local service','debate the obligations of the powerful'],pressures:['expectations of personal sacrifice','rival accounts of celebrated achievements'],motives:['aid','growth','duty','social']},
 brutal:{value:'survival, contested authority and the tension between coercion and mutual aid',customs:['remember households lost to hardship','negotiate mutual protection','record debts and obligations'],pressures:['insecurity and exploitation','conflicts between self-preservation and solidarity'],motives:['survival','survival','growth','aid']}
};
export function eraCulture(era){return era?.customCulture??eraCultures[era?.culture]??eraCultures.concord;}
const textValue=(v,max=400)=>typeof v==='string'&&v.trim().length>0&&v.length<=max;
const textList=(v,min=1,max=12)=>Array.isArray(v)&&v.length>=min&&v.length<=max&&v.every(x=>textValue(x));
export function validCustomCulture(c,{polity=false}={}){
 // Earlier polities recorded only values, pressures and motives. A missing
 // local practice is no invitation to fill it from a different society.
 const limit=polity?300:400;
 return c&&typeof c==='object'&&!Array.isArray(c)&&Object.keys(c).every(k=>['value','customs','pressures','motives'].includes(k))&&
  textValue(c.value,limit)&&(polity&&!own(c,'customs')||textList(c.customs))&&
  Array.isArray(c.pressures)&&c.pressures.length>=2&&(polity||c.pressures.length<=12)&&c.pressures.every(x=>textValue(x,limit))&&
  Array.isArray(c.motives)&&c.motives.length>0&&(polity||c.motives.length<=12)&&c.motives.every(m=>['growth','survival','duty','aid','social'].includes(m));
}
const profiles={
 concord:{name:'Concord Era',year:742,...defaults},
 cultivation:{name:'Golden Age of Cultivation',year:316,...defaults,aether:'abundant',spiritual:'abundant',provisions:'abundant',vitality:'abundant',spatial:'abundant',masters:'abundant',education:'abundant',culture:'cultivation'},
 withering:{name:'Age of Withering',year:187,...defaults,aether:'scarce',spiritual:'scarce',provisions:'scarce',vitality:'scarce',spatial:'scarce',masters:'scarce',education:'scarce',culture:'withering'},
 enlightenment:{name:'Age of Enlightenment',year:224,...defaults,technical:'abundant',spatial:'abundant',provisions:'abundant',education:'abundant',culture:'enlightenment'},
 geniuses:{name:'Age of Geniuses',year:93,...defaults,talent:'abundant',education:'abundant',culture:'geniuses'},
 war:{name:'Age of Endless War',year:81,...defaults,conflict:'abundant',provisions:'scarce',education:'scarce',culture:'war'},
 beasts:{name:'Age of Beast Supremacy',year:462,...defaults,conflict:'abundant',ecology:'abundant',vitality:'abundant',culture:'beasts'},
 divine:{name:'Age of Divine Wars',year:133,...defaults,conflict:'abundant',spiritual:'abundant',devotion:'abundant',culture:'divine'},
 heroes:{name:'Age of Heroes',year:207,...defaults,masters:'abundant',culture:'heroes'},
 brutal:{name:'Age of Brutality',year:56,...defaults,conflict:'abundant',provisions:'scarce',education:'scarce',culture:'brutal'}
};
export function chooseHistoricalEra(seed,choice){
 if(choice===undefined)return null; // legacy fixtures retain exact foundations
 if(choice==='random'){const rng={rng:Math.imul(seed^0xc1785739,0x9e3779b1)>>>0};choice=Object.keys(profiles)[drawPopulation(rng,Object.keys(profiles).length)];}
 if(typeof choice==='string'){if(!own(profiles,choice))throw Error('unknown historical era');return {...profiles[choice]};}
 if(!choice||typeof choice!=='object'||Array.isArray(choice)||Object.keys(choice).some(k=>!['name','year','customCulture','civilisations','histories','localEras','transitions','originRecords','industryTrade',...Object.keys(defaults)].includes(k))||typeof choice.name!=='string'||!choice.name.trim()||choice.name.length>100||!Number.isSafeInteger(choice.year)||choice.year<1||choice.year>1000000000)throw Error('invalid authored historical era');
 const out={...defaults,...choice};
 if(Object.keys(defaults).some(k=>k==='culture'?!own(eraCultures,out[k]):!levels.includes(out[k])))throw Error('invalid historical conditions');
 if(out.customCulture!==undefined&&!validCustomCulture(out.customCulture))throw Error('invalid authored culture');
 if(out.civilisations!==undefined&&(!Array.isArray(out.civilisations)||out.civilisations.length>8))throw Error('invalid authored civilisation list');
 if(out.industryTrade!==undefined&&(!Array.isArray(out.industryTrade)||out.industryTrade.length>12||!Array.isArray(out.civilisations)))throw Error('invalid historical industry trade');
 if(out.transitions!==undefined&&(!Array.isArray(out.transitions)||out.transitions.length>8||!Array.isArray(out.civilisations)))throw Error('invalid authored civilisation transitions');
 if(out.histories!==undefined&&(!out.histories||typeof out.histories!=='object'||Array.isArray(out.histories)||Object.values(out.histories).some(h=>!h||typeof h!=='object'||Object.keys(h).some(k=>!['era','year','periods','traditions'].includes(k))||!textList(h.periods,1)||!textList(h.traditions,1)||h.era!==undefined&&!textValue(h.era,100)||h.year!==undefined&&(!Number.isSafeInteger(h.year)||h.year<1||h.year>1000000000))))throw Error('invalid authored historical annals');
 if(out.originRecords!==undefined){
  const key=v=>typeof v==='string'&&/^[a-z][a-z0-9-]{0,55}$/.test(v),rec=v=>v&&typeof v==='object'&&!Array.isArray(v);
  if(!Array.isArray(out.originRecords)||out.originRecords.length>32)throw Error('invalid historical origin records');
  const seen=new Set();
  for(const r of out.originRecords){
   if(!rec(r)||Object.keys(r).some(k=>!['id','scope','name','account','kind','subjects','location','evidence','ancestralSpecies','witness','lineage','habitat','anchor','receptions'].includes(k))||!key(r.id)||seen.has(r.id)||!key(r.scope)||!textValue(r.name,100)||!textValue(r.account,1500)||!['fact','belief','rumour'].includes(r.kind)||r.subjects!==undefined&&(!Array.isArray(r.subjects)||r.subjects.length>12||new Set(r.subjects).size!==r.subjects.length||r.subjects.some(k=>!key(k)||k===r.scope))||r.location!==undefined&&!key(r.location))throw Error('invalid historical origin record');
   const x=r.evidence;if(x!==undefined&&(!rec(x)||Object.keys(x).some(k=>!['location','text','dc','seconds','relic'].includes(k))||!key(x.location)||!textValue(x.text,1500)||!Number.isSafeInteger(x.dc)||x.dc<1||x.dc>1000||!Number.isSafeInteger(x.seconds)||x.seconds<1||x.seconds>86400))throw Error('invalid historical origin evidence');
   const relic=x?.relic;
   if(relic!==undefined&&(!rec(relic)||Object.keys(relic).some(k=>!['name','quantity'].includes(k))||!textValue(relic.name,100)||!Number.isSafeInteger(relic.quantity)||relic.quantity<1||relic.quantity>10000))throw Error('invalid origin relic');
   const sp=r.ancestralSpecies;
   if(sp!==undefined&&(!rec(sp)||Object.keys(sp).some(k=>!['name','history','family'].includes(k))||!textValue(sp.name,100)||!textValue(sp.history,1500)||!key(sp.family)))throw Error('invalid ancestral species');
   const v=r.witness,integer=(n,min,max)=>Number.isSafeInteger(n)&&n>=min&&n<=max;
   if(v!==undefined&&(!rec(v)||Object.keys(v).some(k=>!['name','history','age','location','race','wildlife','spirit','divine','personality','native','talent'].includes(k))||!textValue(v.name,100)||!textValue(v.history,1500)||!integer(v.age,1,1000000)||!key(v.location)||!Array.isArray(v.personality)||v.personality.length!==5||!v.personality.every(n=>integer(n,0,100))||['race','wildlife','spirit','divine'].filter(k=>v[k]!==undefined).length!==1||v.race!==undefined&&!key(v.race)||v.native!==undefined&&(!rec(v.native)||Object.keys(v.native).length<1||Object.keys(v.native).length>8||Object.keys(v.native).some(k=>!['martial','arcane','soul','runic','dimensional','transmutation','covenant','mysticism','godhood'].includes(k)))||v.talent!==undefined&&(!v.native||!['F','E','D','C','B','A','S','SS'].includes(v.talent))))throw Error('invalid ancient witness');
   if(v?.wildlife!==undefined){const a=v.wildlife;if(!rec(a)||Object.keys(a).some(k=>!['species','anatomy','hp','mana','attribute','guarded'].includes(k))||!key(a.species)||!Array.isArray(a.anatomy)||!a.anatomy.length||a.anatomy.length>20||new Set(a.anatomy).size!==a.anatomy.length||!a.anatomy.every(key)||!integer(a.hp,1,1000000)||!integer(a.mana,0,1000000)||!integer(a.attribute,1,1000000)||a.guarded!==undefined&&typeof a.guarded!=='boolean')throw Error('invalid ancient wildlife witness');}
   if(v?.spirit!==undefined&&(!rec(v.spirit)||Object.keys(v.spirit).some(k=>!['axis','nature'].includes(k))||!integer(v.spirit.axis,1,8)||!key(v.spirit.nature)))throw Error('invalid ancient spirit witness');
   if(v?.divine!==undefined&&v.divine!==true||v?.native&&(own(v.native,'godhood')!==(v.divine===true)))throw Error('invalid ancient divine witness');
   const habitat=r.habitat;
   if(habitat!==undefined&&(!r.ancestralSpecies||!rec(habitat)||Object.keys(habitat).some(k=>!['name','history','approach','travel','capacity','population'].includes(k))||!textValue(habitat.name,100)||!textValue(habitat.history,1500)||!key(habitat.approach)||!integer(habitat.travel,60,86400)||!integer(habitat.capacity,1,1000000000)||!integer(habitat.population,1,habitat.capacity)))throw Error('invalid primordial habitat');
   const anchor=r.anchor;if(anchor!==undefined&&(!rec(anchor)||Object.keys(anchor).some(k=>!['name','history','location','attuned'].includes(k))||!textValue(anchor.name,100)||!textValue(anchor.history,1500)||!key(anchor.location)||anchor.attuned!==undefined&&typeof anchor.attuned!=='boolean'||anchor.attuned&&(!v?.native?.dimensional||v.location!==anchor.location)))throw Error('invalid primordial anchor');
   if(v?.wildlife?.guarded&&(!x||x.location!==v.location||!r.location))throw Error('guarded origin requires a local survey and public warning');
   const receptions=r.receptions;
   if(receptions!==undefined&&(!Array.isArray(receptions)||receptions.length>8||new Set(receptions.map(y=>y?.location)).size!==receptions.length||receptions.some(y=>!rec(y)||Object.keys(y).some(k=>!['location','subject','account','kind','sourceKnown'].includes(k))||!key(y.location)||!key(y.subject)||!textValue(y.account,1500)||!['fact','belief','rumour'].includes(y.kind)||y.sourceKnown!==undefined&&typeof y.sourceKnown!=='boolean')))throw Error('invalid historical reception');
   const f=r.lineage;
   if(f!==undefined&&(!v?.race||!rec(f)||Object.keys(f).some(k=>!['name','history','constitution','chance','descendants'].includes(k))||!textValue(f.name,100)||!textValue(f.history,1500)||!key(f.constitution)||f.chance!==undefined&&!integer(f.chance,1,9999)||!Array.isArray(f.descendants)||!f.descendants.length||f.descendants.length>4||f.descendants.some((d,i)=>!rec(d)||Object.keys(d).some(k=>!['name','age','location','history','personality'].includes(k))||!textValue(d.name,100)||!integer(d.age,1,1000000)||!key(d.location)||!textValue(d.history,1500)||!Array.isArray(d.personality)||d.personality.length!==5||!d.personality.every(n=>integer(n,0,100))||d.age>=(i?f.descendants[i-1].age:v.age))))throw Error('invalid primordial lineage');
   seen.add(r.id);
  }
 }
 if(out.localEras!==undefined){
  if(!out.localEras||typeof out.localEras!=='object'||Array.isArray(out.localEras)||Object.keys(out.localEras).length>12)throw Error('invalid local era definitions');
  for(const [key,value] of Object.entries(out.localEras)){
   if(!/^[a-z][a-z0-9-]{0,55}$/.test(key)||key==='elyndra-world'||value===undefined||value===null||typeof value==='object'&&Object.keys(value).some(k=>['localEras','civilisations','histories','transitions','originRecords','industryTrade'].includes(k)))throw Error('invalid local era');
   chooseHistoricalEra(seed,value);
  }
 }
 return structuredClone(out);
}
// A single deterministic context selection serves material authoring and annals.
export function scopedEra(main,seed,scope,world='elyndra-world'){
 if(!main)return null;
 const local=main.localEras?.[scope]??main.localEras?.[world];
 let h=seed^0x64fe2781;for(const c of world)h=Math.imul(h^c.charCodeAt(0),16777619);
 return local!==undefined?chooseHistoricalEra(h>>>0,local):world==='elyndra-world'?main:chooseHistoricalEra(h>>>0,'random');
}
export function regionalEra(s,seed,main,scope){
 return scopedEra(main,seed,scope,s.worldScopes?.[scope]?.kind==='world'?scope:s.worldScopes?.[scope]?.parent??'elyndra-world');
}
export function eraAt(s,seed,main,location){return regionalEra(s,seed,main,regionAt(s,location));}
// Only newly authored definitions; travel, trade and resources remain owned
// by their ordinary laws. A batch can contain multiple local opportunities.
export function applyLocalEraDefinitions(s,batch,seed,main,options={}){
 if(!main)return batch;
 const scopes={...s.worldScopes,...batch.worldScopes},at=loc=>Object.keys(scopes).find(k=>scopes[k].kind==='region'&&scopes[k].locations.includes(loc));
 const local=loc=>{const r=at(loc);return scopedEra(main,seed,r,scopes[r]?.parent??'elyndra-world');};
 for(const [id,t] of Object.entries(batch.targets??{}))applyEraDefinitions({targets:{[id]:t}},local(t.location),options);
 const location=id=>batch.civilianSettlements?.[id]?.location??s.civilianSettlements?.[id]?.location??(batch.entities?.[id]?.links??s.world?.entities?.[id]?.links??[]).find(l=>l.kind==='entity'&&at(l.id))?.id??Object.values(batch.targets??{}).find(t=>t.goods?.vendor===id)?.location;
 for(const [id,stock] of Object.entries(batch.stocks??{})){
  const c=batch.civilianSettlements?.[id],entities=batch.entities?.[id]?{[id]:batch.entities[id]}:{};
  applyEraDefinitions({entities,actors:batch.actors,stocks:{[id]:stock},...(c?{civilianSettlements:{[id]:c}}:{})},local(location(id)),options);
 }
 for(const [id,c] of Object.entries(batch.civilianSettlements??{}))if(!Object.hasOwn(batch.stocks??{},id))applyEraDefinitions({civilianSettlements:{[id]:c}},local(c.location),options);
 for(const [id,v] of Object.entries(batch.divineEssenceSources??{}))applyEraDefinitions({divineEssenceSources:{[id]:v}},local(v.location??Object.values(batch.actors??{})[0]?.location),options);
 return batch;
}
export function eraTalent(rng,era){
 if(!era||era.talent==='ordinary')return drawPopulationPotential(rng);
 // Provisional grouped potential distribution, not a rank or entitlement.
 const weights=era.talent==='abundant'?[250,225,190,145,100,60,25,5]:[530,250,120,60,25,12,2,1];
 let n=drawPopulation(rng,1000);
 for(const [i,w] of weights.entries()){if(n<w)return ['F','E','D','C','B','A','S','SS'][i];n-=w;}
 throw Error('invalid historical talent distribution');
}
// Fresh-character construction only. No native enrolment, proof, rank or
// constitution is granted here; future enrolment consumes these same bases.
export function initialEraPotential(s,living,seed,main,upbringing,opening){
 if(!main)return;
 const region=['region','world'].includes(s.worldScopes?.[upbringing]?.kind)?upbringing:regionAt(s,upbringing)??regionAt(s,opening);
 const conditions=regionalEra(s,seed,main,region);
 if(conditions.talent==='ordinary')return;
 let salt=seed^0x287a5cf1;for(const c of region??opening)salt=Math.imul(salt^c.charCodeAt(0),16777619);
 const rng={rng:salt>>>0},dev=living.development??={ancestry:{lineages:[]},constitutions:[],potential:[]};
 for(const system of ['martial','arcane','soul','runic','dimensional','transmutation','covenant','mysticism']){
  if(dev.potential.some(p=>p.disciplines.includes(system)))continue;
  dev.potential.push({group:system==='mysticism'?'sacred':system,disciplines:[system],profile:eraTalent(rng,conditions)});
 }
}
const scale=(n,level,hi=5,lo=.2)=>Math.max(1,Math.round(n*(level==='abundant'?hi:level==='scarce'?lo:1)));
const duration=(n,level)=>scale(n,level,.2,5);
// Only alter newly authored definitions before registration. No changes to
// live actors, native thresholds, evidence, combat, finite use accounting or
// personal reserve capacity. Named institutions and actual resources remain.
export function applyEraDefinitions(batch,era,{inheritedCurriculum=false}={}){
 if(!era)return batch;
 for(const t of Object.values(batch.targets??{})){
  const a=t.arcane;if(!inheritedCurriculum&&a&&['study-principle','circulate'].includes(a.kind))a.seconds=duration(a.seconds,era.aether);
  const soul=t.soul;if(!inheritedCurriculum&&soul&&['study-perception','study-resonance','study-refinement','meditate'].includes(soul.kind))soul.seconds=duration(soul.seconds,era.spiritual);
  const r=t.runic;if(!inheritedCurriculum&&r&&r.kind==='study-glyph')r.seconds=Math.max(r.effort===undefined?1:30*r.effort,duration(r.seconds,era.technical));
  // Personal exercises use the appropriate local conditions; no proof,
  // spell casting, divine assent, battle or paid material cost is changed.
  if(!inheritedCurriculum){
   const exercises=[['martial',['condition','circulate'],era.vitality],['dimensional',['study','recover','stabilize'],era.spatial],['transmutation',['study','regulate'],era.vitality],['covenant',['study','resonate','regulate'],era.spiritual],['mysticism',['prepare-rite'],era.devotion],['godhood',['draw-essence','stabilize-circulation'],era.devotion]];
   for(const [system,kinds,condition] of exercises){const q=t[system];if(q&&kinds.includes(q.kind))q.seconds=Math.max(q.effort??1,system==='covenant'&&['resonate','regulate'].includes(q.kind)?2*(q.amount??1):system==='mysticism'?(q.amount??1):1,Math.min(3600,duration(q.seconds,condition)));}
  }
  const p=t.profession;if(p?.kind==='apprentice'&&p.profession==='scholarship')p.seconds=duration(p.seconds,era.technical);
 }
 for(const [owner,stock] of Object.entries(batch.stocks??{})){
  if(!batch.entities?.[owner]||batch.actors?.[owner])continue;
  if(stock['genesis-nutrient-fruit'])stock['genesis-nutrient-fruit']=scale(stock['genesis-nutrient-fruit'],era.provisions);
  if(stock['highmere-grain'])stock['highmere-grain']=scale(stock['highmere-grain'],era.provisions);
 }
 for(const source of Object.values(batch.divineEssenceSources??{}))source.capacity=scale(source.capacity,era.devotion,5,.2);
 for(const [id,c] of Object.entries(batch.civilianSettlements??{})){
  c.productivity=Math.min(100,scale(scale(c.productivity,era.technical,3,.4),era.provisions,2,.35));
  if(batch.stocks?.[id]?.[c.food])batch.stocks[id][c.food]=Math.min(c.storage,batch.stocks[id][c.food]);
 }
 return batch;
}
const ancient=[
 ['Age of Root and Stone','Old traditions describe immense living forests and stone-bodied wanderers; scholars dispute whether the accounts concern distinct species or manifestations.'],
 ['Age of the Deep','Coastal and cavern traditions speak of ancient leviathans and buried settlements; their dates and relationship remain uncertain.'],
 ['Age of First Light','Early religious traditions describe independent luminous spirits and primordial sanctuaries; no universal origin is established.'],
 ['Age of the Lost Artificers','Fragmentary traditions attribute ancient structures to vanished engineers and nonmortal constructs; the makers remain disputed.'],
 ['Age of the Old Beasts','Early accounts remember powerful native beasts and forgotten mortal communities; no single species is known to have ruled every world.'],
 ['Age of the Long Migration','Oral histories recount ancestral migrations, abandoned settlements and encounters with unfamiliar peoples; the earliest chronology remains incomplete.']
];
function culturalAccount(name,culture){
 // The fact establishes what the annals record. A myth's truth and a
 // particular person's allegiance remain separate questions.
 const list=lines=>new Intl.ListFormat('en').format(lines.map(line=>'“'+line+'”'));
 const practices=culture.customs?' Among local practices the chroniclers record '+list(culture.customs)+'.':'';
 return 'The annals of '+name+' emphasise “'+culture.value+'”.'+practices+' They describe tensions over '+list(culture.pressures)+'. Households may dispute whose customs these accounts represent.';
}
export function historicalWorldBatch(s,seed,main,{authoredOnly=false}={}){
 const b={entities:{},facts:{},calendars:{},targets:{}};
 if(!main)return b;
 const rng={rng:(seed^0x64fe2781)>>>0},calendar=s.calendars?.common;
 for(const [id,h] of Object.entries(main.histories??{}))if(!['region','world'].includes(s.worldScopes?.[id]?.kind)||id==='elyndra-world'&&(h.era!==undefined&&h.era!==main.name||h.year!==undefined&&h.year!==main.year))throw Error('invalid authored history world or main calendar');
 for(const key of Object.keys(main.localEras??{}))if(!['region','world'].includes(s.worldScopes?.[key]?.kind))throw Error('unknown local era scope '+key);
 // A polity's public founding history does not require an independent calendar.
 const polityAt=k=>{if(!k.startsWith('era-polity-')||!k.endsWith('-region'))return undefined;const p=k.slice(0,-7);return s.world.entities[p]?.kind==='kingdom'&&s.world.facts['fact-'+p]?p:undefined;};
 const explicit=k=>Object.hasOwn(main.localEras??{},k)||Object.hasOwn(main.histories??{},k)||k==='elyndra-world'&&!!main.customCulture;
 for(const [world,w] of Object.entries(s.worldScopes??{}).filter(([k,w])=>(!authoredOnly&&w.kind==='world')||['world','region'].includes(w.kind)&&(explicit(k)||polityAt(k))).sort(([a],[b])=>a.localeCompare(b))){
  const authored=main.histories?.[world],era={...regionalEra(s,seed,main,world)},polity=polityAt(world),profile=main.civilisations?.find(c=>'era-polity-'+c.id===polity),culture=profile?.culture??eraCulture(era);
  const reckoning=authored??(w.kind==='region'&&!explicit(world)?main.histories?.[w.parent]:undefined);
  if(reckoning&&world!=='elyndra-world'){era.name=reckoning.era??era.name;era.year=reckoning.year??era.year;}
  const pool=[...ancient],past=!authoredOnly&&(!polity||explicit(world))?Array.from({length:3},()=>pool.splice(drawPopulation(rng,pool.length),1)[0]):[],id='era-history-'+world,name=s.world.entities[world].name;
  const founding=polity?s.world.facts['fact-'+polity].text:undefined;
  const earlier=authored?'Earlier local traditions refer to '+authored.periods.join('; ')+'. Their earliest chronology is disputed.':founding?founding+' Earlier chronology remains incomplete.':past.length?'Earlier local traditions refer to '+past.map(x=>x[0]).join('; ')+'. Their earliest chronology is disputed.':'No earlier chronology has been authored.';
  b.entities[id]={kind:'archive',name:name+' Historical Annals',summary:'Local chronological traditions and the presently recognised period.',links:[{kind:'entity',id:world},...Object.entries(s.world.entities).filter(([k,x])=>k.startsWith('origin-')&&x.kind==='archive'&&x.links.some(l=>l.kind==='entity'&&l.id===world)).map(([id])=>({kind:'entity',id}))]};
  b.facts['fact-'+id]={entityId:id,kind:'fact',discovery:'narrative',text:name+(calendar?' at campaign opening uses the '+era.name+' calendar; its opening year is '+era.year+'. ':' records the opening period as '+era.name+', year '+era.year+'. ')+earlier};
  b.facts['fact-'+id+'-tradition']={entityId:id,kind:'belief',discovery:'narrative',text:authored?authored.traditions.join(' '):founding?'Local accounts differ about events preceding the recorded foundation. No complete earlier chronology is established.':past.length?past.map(x=>x[1]).join(' '):'No earlier tradition has been authored.'};
  b.facts['fact-'+id+'-culture']={entityId:id,kind:'fact',discovery:'narrative',text:culturalAccount(name,culture)};
  b.facts['fact-'+id+'-conditions']={entityId:id,kind:'fact',discovery:'narrative',text:'Current regional conditions: Arcane study and circulation '+era.aether+'; spiritual study and recovery '+era.spiritual+'; technical instruction '+era.technical+'; provisions '+era.provisions+'; embodied conditions '+era.vitality+'; spatial conditions '+era.spatial+'; ecological abundance '+era.ecology+'; divine resources '+era.devotion+'. These describe local material conditions and teaching, not universal native laws or guaranteed attainment.'};
  if(calendar&&world!=='elyndra-world'&&(w.kind==='world'||explicit(world)))b.calendars[id]={...structuredClone(calendar),name:name+' calendar',era:era.name,year:era.year};
  if(polity){
   const records=['fact-'+id,'fact-'+id+'-culture','fact-'+id+'-conditions','fact-'+polity,'fact-'+polity+'-authority','fact-'+polity+'-service'].filter(k=>Object.hasOwn(b.facts,k)||Object.hasOwn(s.world.facts,k));
   for(const suffix of ['capital','village']){const location=polity+'-'+suffix;if(!w.locations.includes(location))continue;
    b.targets[id+'-read-'+suffix]={location,progress:0,context:{publicNotice:true,description:'Read the local founding, civic and historical records.',dc:1,cost:0,seconds:60,uses:1,requiresKnowledge:[],successFacts:records}};
   }
  }
 }
 if(!Object.keys(b.calendars).length)delete b.calendars;
 return b;
}
// World-specific origins are ordinary historical records, not a compulsory
// creation myth or a source of native powers. An account may remain disputed
// even when a separate material finding is established by an actual survey.
export function historicalOriginBatches(s,main,h){
 return (main?.originRecords??[]).map(r=>{
  if(!['world','region'].includes(s.worldScopes?.[r.scope]?.kind)||!s.world.entities[r.scope]||(r.subjects??[]).some(k=>!s.world.entities[k]))throw Error('unknown historical origin scope or subject');
  const id='origin-'+r.id,notice='fact-'+id,account=notice+'-account',finding=notice+'-finding',site=id+'-site',habitatRegion=id+'-region';
  if(r.habitat&&(s.worldScopes[r.scope].kind!=='world'||!scopeContains(s,r.scope,r.habitat.approach)||!s.world.entities[r.habitat.approach]))throw Error('invalid primordial habitat approach');
  for(const loc of [r.location,r.evidence?.location,r.witness?.location,r.anchor?.location].filter(Boolean))if(!(r.habitat&&loc===site)&&!scopeContains(s,r.scope,loc))throw Error('historical origin location outside its scope');
  const b={entities:{[id]:{kind:'archive',name:r.name,summary:'A local record of early existence and its historical interpretation.',links:[...new Set([r.scope,...(r.subjects??[]),...[r.location,r.evidence?.location].filter(Boolean)])].map(id=>({kind:'entity',id}))}},facts:{
   [notice]:{entityId:id,kind:'fact',discovery:'narrative',text:r.name+' preserves '+(r.kind==='fact'?'an established historical account':r.kind==='belief'?'a local belief':'an unverified report')+'. '+r.account},
   [account]:{entityId:id,kind:r.kind,discovery:'narrative',text:r.account}
  },targets:{}};
  // A documented extinct or otherwise unrepresented species is a normal
  // taxonomy entry. Its registration creates no current population.
  if(r.ancestralSpecies){
   const x=r.ancestralSpecies,species=id+'-species',f='fact-'+species;
   b.entities[species]={kind:'species',name:x.name,summary:x.history,links:[{kind:'entity',id:r.scope}]};
   b.facts[f]={entityId:species,kind:'fact',discovery:'narrative',text:x.history};
   b.wildSpecies={[species]:{fact:f,family:x.family}};
   b.entities[id].links.push({kind:'entity',id:species});
  }
  // A surviving population may occupy an independently authored refuge,
  // rather than requiring a modern polity. Existing habitats are untouched.
  if(r.habitat){
   const x=r.habitat,species=id+'-species',rf='fact-'+habitatRegion;
   b.entities[habitatRegion]=h.entity('region',x.name,x.history,[h.link('entity',r.scope),h.link('entity',site)]);
   b.entities[site]=h.entity('wilderness',x.name+' refuge',x.history,[h.link('entity',habitatRegion)]);
   b.facts[rf]=h.fact(habitatRegion,x.history);
   b.worldScopes={[habitatRegion]:{kind:'region',parent:r.scope,locations:[site],fact:rf,resistance:3}};
   b.biospheres={[habitatRegion]:{capacity:x.capacity,populations:{[species]:x.population},abstract:true}};
   b.targets[id+'-approach']={location:x.approach,progress:0,travel:{to:site,cost:0,seconds:x.travel,requires:['walk'],knowledge:notice}};
   b.targets[id+'-return']={location:site,progress:0,travel:{to:x.approach,cost:0,seconds:x.travel,requires:['walk']}};
   b.entities[id].links.push(h.link('entity',habitatRegion));
  }
  const anchor=id+'-anchor',anchorFact='fact-'+anchor;
  if(r.anchor){
   const x=r.anchor;
   b.entities[anchor]=h.entity('site',x.name,x.history,[h.link('entity',id),h.link('entity',x.location)]);
   b.facts[anchorFact]=h.fact(anchor,x.history);
   b.dimensionalAnchors={[anchor]:{law:'foundation-dimensional',location:x.location,fact:anchorFact}};
   b.targets[anchor+'-attune']={location:x.location,progress:0,dimensional:{law:'foundation-dimensional',kind:'attune-anchor',subject:anchor,seconds:60,dc:8}};
  }
  if(r.witness){
   const v=r.witness,who=id+'-witness',personal=h.batch();
   const bio=h.person(personal,{id:who,name:v.name,location:v.location,age:v.age,story:v.history,traits:v.personality,share:[notice,account]});
   const a=personal.actors[who];
   if(v.race){const p=racialProfile(v.race,s);if(!p||v.age<p.adultYears)throw Error('invalid ancient witness race or age');a.living=mortalBody(v.name,v.race,undefined,undefined,s);}
   else if(v.spirit){a.living.origin='spirit';personal.spirits={[who]:{fact:bio,axis:v.spirit.axis,nature:v.spirit.nature}};}
   else if(v.divine){a.living.origin='divine';personal.divinities={[who]:{origin:'traditional'}};}
   else{
    const x=v.wildlife,region=r.habitat&&v.location===site?habitatRegion:regionAt(s,v.location);
    if(!(b.wildSpecies?.[x.species]??s.wildSpecies?.[x.species])||!((b.biospheres?.[region]??s.biospheres?.[region])?.populations[x.species]>0))throw Error('ancient witness needs a living species population');
    a.living={name:v.name,origin:'wildlife',health:{hp:x.hp,maxHp:x.hp,injuries:[]}};
    a.wildlife={species:x.species,region,anatomy:[...x.anatomy],aggressive:false};a.mana=x.mana;a.attribute=x.attribute;
   }
   personal.backgrounds[who]={events:[{fact:bio,ageSeconds:Math.floor(v.age/2)*YEAR}],careers:{},proofs:[]};
   if(r.lineage){
    const f=r.lineage,house=id+'-house',genealogy='fact-'+house,trait=s.inheritanceCatalog?.[f.constitution],p=racialProfile(v.race,s);
    if(!trait||trait.nativeLaw==='godhood-v1')throw Error('unknown mortal primordial inheritance');
    personal.entities[house]=h.entity('house',f.name,f.history,[h.link('entity',id),h.link('entity',v.location)]);
    personal.facts[genealogy]=h.fact(house,f.history+' The recorded descendants inherit only through the household law, not through historical reputation.');
    personal.families[house]={law:[{constitution:f.constitution,lineage:trait.lineage,nativeLaw:trait.nativeLaw,parentExpression:'any',transmission:f.chance===undefined?'certain':'chance',...(f.chance!==undefined?{chance:f.chance}:{})}]};
    personal.kinship[who]={houses:[house],parents:[],birthOrder:1,legitimacy:'recognised',fact:bio};
    a.living.development={ancestry:{lineages:[trait.lineage]},constitutions:[{id:f.constitution,nativeLaw:trait.nativeLaw,origin:'inherited',lineage:trait.lineage,expression:'dormant'}],potential:[]};
    a.knowledge.push(genealogy);a.agency.shareable.push(genealogy);
    let parent=who,age=v.age;
    for(const [i,d] of f.descendants.entries()){
     if(d.age<p.adultYears||age-d.age<p.adultYears||!regionAt(s,d.location)||!s.world.entities[d.location])throw Error('invalid primordial descendant chronology or location');
     const child=id+'-descendant-'+(i+1),df=h.person(personal,{id:child,name:d.name,location:d.location,age:d.age,story:d.history,traits:d.personality,share:[genealogy]});
     personal.actors[child].living=mortalBody(d.name,v.race,undefined,undefined,s);
     personal.kinship[child]={houses:[house],parents:[parent],birthOrder:1,legitimacy:'recognised',fact:df};
     h.relation(personal,parent,child,50,50);
     parent=child;age=d.age;
    }
    b.entities[id].links.push(h.link('entity',house));
   }
   for(const [k,values] of Object.entries(personal))if(Array.isArray(values))b[k]=[...(b[k]??[]),...values];else b[k]={...(b[k]??{}),...values};
   b.entities[id].links.push({kind:'actor',id:who});
   b.targets[id+'-ask']={location:v.location,progress:0,social:{npc:who,kind:'request-knowledge',topic:account,seconds:120}};
   if(v.native){const native=structuredClone(v.native),profile=v.talent??'A';for(const system of Object.keys(native)){const law='foundation-'+system;b[system==='godhood'?'divineFirmamentEnroll':system+'Enroll']={[who]:system==='runic'?{law,talent:profile}:{law,talent:{group:system==='mysticism'?'sacred':system==='godhood'?'divine':system,disciplines:[system],profile}}};}
    if(r.anchor?.attuned){a.knowledge.push(anchorFact);const anchors=native.dimensional.anchors??=[];if(anchors.includes(anchor))throw Error('duplicate primordial anchor');anchors.push(anchor);}
    b.historicalAttainment={[who]:{fact:bio,native}};
   }
  }
  if(r.location)b.targets[id+'-read']={location:r.location,progress:0,context:{publicNotice:true,description:'Read '+r.name+'.',dc:1,cost:0,seconds:60,uses:1,requiresKnowledge:[],successFacts:r.kind==='fact'?[notice,account]:[notice]}};
  if(r.anchor&&!r.evidence&&r.location)b.targets[id+'-read'].context.successFacts.push(anchorFact);
  if(r.evidence){
   const x=r.evidence;b.facts[finding]={entityId:id,kind:'fact',discovery:'resolved',text:x.text};
   b.targets[id+'-survey']={location:x.location,progress:0,context:{sharedSurvey:true,description:'Investigate the surviving evidence associated with '+r.name+'.',dc:x.dc,cost:1,seconds:x.seconds,uses:1,requiresKnowledge:[notice],successFacts:[finding]}};
   if(r.anchor&&r.anchor.location===x.location&&r.witness?.wildlife?.guarded)b.targets[id+'-survey'].context.successFacts.push(anchorFact);
   else if(r.anchor&&r.location)b.targets[id+'-read'].context.successFacts.push(anchorFact);
   if(r.witness?.wildlife?.guarded){
    const who=id+'-witness',region=r.habitat&&x.location===site?habitatRegion:regionAt(s,x.location),rf=(b.worldScopes?.[region]??s.worldScopes[region]).fact,warning=notice+'-warning',permission=notice+'-permission',request=id+'-pass';
    b.facts[warning]=h.fact(id,r.witness.name+' independently watches over these remains. Visitors must obtain permission to survey.');
    b.facts[permission]=h.fact(id,r.witness.name+' may personally grant temporary permission to examine the remains.');
    b.actors[who].knowledge.push(warning,permission);b.actors[who].agency.shareable.push(warning,permission);
    b.targets[id+'-read'].context.successFacts.push(warning);
    b.targets[request]={location:x.location,progress:0,social:{npc:who,kind:'request-knowledge',topic:permission,seconds:60}};
    Object.assign(b.targets[id+'-survey'].context,{siteSurvey:region,requiresKnowledge:[notice,warning,permission],successFacts:[rf,...b.targets[id+'-survey'].context.successFacts]});
    b.creatureTerritories={[who]:{location:x.location,warning,permission,request,peaceful:true,survey:id+'-survey',grace:300,duration:7200}};
   }
   if(x.relic){
    const item=id+'-relic';
    b.items={[item]:{name:x.relic.name,kind:'material'}};
    b.stocks={...(b.stocks??{}),[id]:{[item]:x.relic.quantity}};
    b.targets[id+'-recover']={location:x.location,progress:0,goods:{kind:'gather',vendor:id,item,quantity:1,price:0,cost:1,seconds:120,dc:0,uses:x.relic.quantity,requiresKnowledge:[finding]}};
   }
  }
  // Later societies can remember the same origin differently. Their
  // locally public account is a fact about a tradition, not proof of it.
  for(const [i,x] of (r.receptions??[]).entries()){
   const subject=s.world.entities[x.subject],local=s.world.entities[x.location],region=regionAt(s,x.location);
   if(!subject||!['kingdom','organisation','house','archive','region','world','city','town','village','settlement'].includes(subject.kind)||!local||!['city','town','village','settlement','estate'].includes(local.kind)||!region)throw Error('invalid later historical reception location or subject');
   // Connect to an actual local community; no inferred jurisdiction or
   // permission, and no requirement that the source and reader share a world.
   const links=[...new Set([id,x.subject,x.location])],archive=id+'-reception-'+(i+1),f='fact-'+archive,interpretation=f+'-account';
   b.entities[archive]=h.entity('archive',local.name+' account of '+r.name,'A later interpretation of an earlier historical tradition.',links.map(k=>h.link('entity',k)));
   b.facts[f]=h.fact(archive,subject.name+' preserves '+(x.kind==='fact'?'an established account':x.kind==='belief'?'a local belief':'an unverified report')+'. '+x.account);
   b.facts[interpretation]={entityId:archive,kind:x.kind,discovery:'narrative',text:x.account};
   b.targets[archive+'-read']={location:x.location,progress:0,context:{publicNotice:true,description:'Read the local historical interpretation.',dc:1,cost:0,seconds:60,uses:1,requiresKnowledge:[],successFacts:[f,...(x.kind==='fact'?[interpretation]:[]),...(x.sourceKnown?[notice]:[])]}};
  }
  return b;
 });
}
export function localHistoricalFacts(s,location){
 const r=s.worldScopes?.[location]?.kind==='region'?location:regionAt(s,location),world=s.worldScopes?.[r]?.parent??(s.worldScopes?.[location]?.kind==='world'?location:'elyndra-world'),local='fact-era-history-'+r,parent='fact-era-history-'+world;
 const ids=s.world.facts[local]?[local,parent]:[parent];
 return [...new Set(ids.flatMap(id=>[id,id+'-conditions',id+'-culture']))].filter(k=>s.world?.facts[k]?.kind==='fact');
}

// Historical specialists are new people, not upgrades to live characters.
// One represented survivor remains possible in a diminished era; the wider
// population is abstract. No era imposes a ceiling on individual attainment.
// This is a lower bound on conventional paid preparation, not a live
// advancement requirement or a promise of a successful breakthrough.
// Use the same native gain and marginal-depth functions as actual training.
// Estimate ordinary practice with the same correlated aptitude vector
// that will actually be enrolled. An omitted focus preserves the
// broad-grade reference comparison; no new talent is drawn or authored.
function historicalAptitude(l,profile,focus,spec,family){
 if(!l.groupedAptitude||focus===undefined)return profile;
 const grades=['F','E','D','C','B','A','S','SS'],b=grades.indexOf(profile);
 const prefix=spec.discipline==='transmutation'?'genesis':spec.discipline;
 const i=spec.families.indexOf(prefix+'-'+family),j=spec.families.indexOf(prefix+'-'+focus);
 if(b<0||i<0||j<0)throw Error('unknown historical native aptitude');
 return spec.grade(b,i,j);
}
// Dedicated historical practice is limited by livelihood, access and
// the local era. This is biography estimation, not live eligibility.
export function historicalPracticeHours(years,conditions,diligence=100){
 const annual=conditions?.masters==='abundant'?480:conditions?.masters==='scarce'?180:300;
 const access=(conditions?.education==='scarce'?0.75:1)*(conditions?.provisions==='scarce'?0.75:1)*(conditions?.conflict==='abundant'?0.75:1);
 return Math.max(0,years)*annual*access*(50+diligence/2)/100;
}
export function conventionalMartialPreparationHours(l,profile,focus,techniques={}){
 const learning=family=>martialPreparationLearning(l,(martialRefinementProfiles[historicalAptitude(l,profile,focus,martialAptitudes,family)]??martialRefinementProfiles.F)[3]);
 const conditioning=learning('physical-architecture'),internal=learning('vital-regulation');
 const result=[0],formed=new Set(),depth=new Map();let hours=0;
 const open=k=>{if(formed.has(k))return;for(const dep of l.pathways[k].requires)open(dep);formed.add(k);hours+=30/3600;};
 const session=studySeconds('martial',l,'condition',12);
 let integration=0;
 for(const k of ['flesh','tendon','bone','marrow','organ']){
  const yieldPerSession=tissuePractice(l,k,12*conditioning);
  const first=Math.ceil(tissueProofRequired(l,k)/yieldPerSession);
  hours+=(first*session+60)/3600;
  // A full final session can carry past the local proof threshold.
  integration+=Math.ceil(l.benchmarks[k]/yieldPerSession)-first;
  result.push(hours);
 }
 hours+=(integration*session+120)/3600;result.push(hours);
 // Successful preparation through the actual native anatomy, including every
 // higher refinement threshold and required chamber. An estimate cannot
 // grant a personal technique proof or adaptation to an unvisited world.
 const max=l.mc01.apex?24:l.mc01.embodiment?18:13,proven=new Set();
 for(let rank=7;rank<=max;rank++){
  const net=l.mc01.network[Math.min(3,rank-6)-1],emb=Math.max(0,Math.min(5,rank-13)),apex=Math.max(0,rank-18);
  const band=emb?anatomyBands[emb-1]:[0,0,0],upper=apex?apexAnatomyMinima[apex-1]:[0,0];
  const minimum=Math.max(rank===24?216:net.refined,rank<=9?net.refined:rank<=11?l.mc01.foundationRefinementMinima?.[rank-10]??0:l.mc01.refinementMinima?.[rank-12]??0);
  for(const k of meridians.slice(0,Math.max(net.meridians,band[0],upper[0])))open(k);
  for(const k of gates.slice(0,Math.max(net.gates,band[2],upper[1])))open(k);
  const required=new Map(meridians.slice(0,minimum).map(k=>[k,meridianRefinementBenchmark(l,k,rank)]));
  const chambers=['lower','middle','upper'].filter((_,i)=>rank>=[10,14,17][i]);
  for(const k of [...chambers.flatMap(k=>l.mc01.chambers[k].requires),...(rank>=11?l.depth.dantian.requires:[])])required.set(k,Math.max(required.get(k)??0,meridianRefinementBenchmark(l,k,7)));
  const gain=Math.max(1,Math.floor(12*martialInternalPractice(l,internal,rank-1)));
  for(const [k,need] of required){open(k);const old=depth.get(k)??0;if(need>old){hours+=Math.ceil((need-old)/gain)*studySeconds('martial',l,'refine-pathway',12)/3600;depth.set(k,need);}}
  const stage=apex?l.mc01.apex[apexStages[apex-1]]:emb?l.mc01.embodiment[embodimentStages[emb-1]]:null,id=stage?.technique,technique=techniques[id];
  if(technique&&!proven.has(id)){
   for(const k of technique.pathways)open(k);
   const practice=Math.max(1,Math.floor(12*martialInternalPractice(l,learning('motor-coordination'),rank-1)));
   hours+=(Math.ceil(technique.benchmark/practice)*studySeconds('martial',l,'study-technique',12)+30)/3600;proven.add(id);
  }
  hours+=30/3600;result.push(hours);
 }
 return result;
}
export function historicalGuildMartialRealm(l,profile,practiceHours,requested=Infinity,focus,techniques){
 const workloads=conventionalMartialPreparationHours(l,profile,focus,techniques);
 let attained=0;
 for(let rank=1;rank<=Math.min(requested,workloads.length-1);rank++){
  if(workloads[rank]>practiceHours)break;
  attained=rank;
 }
 return attained;
}
// A local practitioner may develop a separate conventional repertoire
// only from the successful preparation budget remaining after anatomy.
// Ordinary guild curricula stop at their taught route; an explicitly
// advanced biography may use actual known local embodiment/apex arts.
// The final Worldborne steps require an independently established world
// adaptation, not a larger practice budget.
export function historicalMartialSpecialist(s,profile,practiceHours,focus,advancedBiography=false){
 return martialRepertoire(s,profile,practiceHours,focus,advancedBiography)?.native??null;
}
function martialRepertoire(s,profile,practiceHours,focus,advancedBiography){
 const l=s.martialLaws['foundation-martial'],techniques=s.martialTechniques,workloads=conventionalMartialPreparationHours(l,profile,focus,techniques);
 const reserved=new Set([...Object.values(l.mc01.embodiment??{}),...Object.values(l.mc01.apex??{})].map(x=>x.technique).filter(Boolean));
 let ceiling=13;
 if(advancedBiography){
  for(let rank=14;rank<=Math.min(22,workloads.length-1);rank++){
   const stage=rank<=18?l.mc01.embodiment?.[embodimentStages[rank-14]]:l.mc01.apex?.[apexStages[rank-19]],t=techniques[stage?.technique];
   if(!stage||stage.technique&&(!t||t.knowledge||t.personalBlade||t.law!=='foundation-martial'))break;
   ceiling=rank;
  }
 }
 const realm=historicalGuildMartialRealm(l,profile,practiceHours,ceiling,focus,techniques);
 if(!realm)return null;
 const learnedTechniques=[],learning=martialPreparationLearning(l,(martialRefinementProfiles[historicalAptitude(l,profile,focus,martialAptitudes,'motor-coordination')]??martialRefinementProfiles.F)[3]);
 let remaining=practiceHours-workloads[realm];
 if(realm>=6)for(const [id,t] of Object.entries(techniques).sort(([a],[b])=>a.localeCompare(b))){
  if(t.law!=='foundation-martial'||reserved.has(id)||t.personalBlade||t.knowledge||t.sea&&realm<11||t.pathways.some(k=>l.pathways[k]?.trait))continue;
  const gain=Math.max(1,Math.floor(12*martialInternalPractice(l,learning,realm)));
  const cost=(Math.ceil(t.benchmark/gain)*studySeconds('martial',l,'study-technique',12)+(1+t.pathways.length)*30)/3600;
  if(cost>remaining)continue;
  learnedTechniques.push(id);remaining-=cost;
 }
 return {remaining,native:{realm,vital:0,...(learnedTechniques.length?{learnedTechniques}:{})}};
}
// Conventional local curricula use the actual native preparation owners.
// Hours below are successful preparation only: failed proofs, materials,
// instruction, reserve restoration and personal discovery are additional.
// This estimates generated prehistory, never eligibility for a live action.
// Study cadence is the existing native action's minimum, not a separate historical rate.
const studySeconds=(system,l,kind,effort)=>nativePreparationSeconds(system,l,{kind,effort,seconds:system==='martial'?120:system==='arcane'?120:30*effort});
const guildArcaneSpells=['academy-flame-lance','academy-focused-lance','academy-extended-lance','academy-shaped-lance','academy-stable-lance'];
// A conventional spatial passage needs two real surveyed endpoints and
// an existing ordinary route. Do not infer a landmark from a job title.
export function historicalSpatialRoute(s,location){
 const local=Object.entries(s.dimensionalAnchors??{}).filter(([,x])=>x.law==='foundation-dimensional'&&x.location===location&&!x.emergence).map(([k])=>k).sort();
 if(!local.length)return null;
 const routes=Object.values(s.targets??{}).filter(t=>t.location===location&&t.travel&&!t.secret&&!t.travel.knowledge).sort((a,b)=>a.travel.seconds-b.travel.seconds);
 for(const t of routes){const remote=Object.entries(s.dimensionalAnchors??{}).filter(([,x])=>x.law==='foundation-dimensional'&&x.location===t.travel.to&&!x.emergence).map(([k])=>k).sort();if(remote.length)return {anchors:[local[0],remote[0]],journeySeconds:t.travel.seconds};}
 return {anchors:[local[0]],journeySeconds:0};
}
export function conventionalGuildCurriculum(s,system,profile,focus,spatialRoute=null){
 const law='foundation-'+system,entries=[];
 let hours=0;const learned=new Set(),work=(units,rate,seconds)=>Math.ceil(units/Math.max(1,Math.floor(rate)))*seconds/3600;
 if(system==='arcane'){
  const l=s.arcaneLaws[law],spells=[];
  const lessons=new Map();
  for(const t of Object.values(s.targets??{})){
   const p=t.arcane;if(p?.law!==law||t.secret||t.opportunity)continue;
   const key=JSON.stringify([p.kind,p.subject??null]),seconds=nativePreparationSeconds('arcane',l,p);
   if(!lessons.has(key)||seconds<lessons.get(key))lessons.set(key,seconds);
  }
  const action=(kind,subject,minimum=1)=>Math.max(minimum,lessons.get(JSON.stringify([kind,subject??null]))??minimum)/3600;
  hours+=action('ignite');
  entries.push({hours,native:{circle:0,learnedSpells:[]}});
  // The academy's middle and advanced formula repertoire is a genuine
  // historical training route, not a free rank for an instructor. Realm
  // binding and personal law beyond Circle XV still need distinct facts.
  const curriculum=[...guildArcaneSpells,...(l.middle?Array.from({length:l.advanced?10:5},(_,i)=>'academy-circuit-'+(i+6)):[])];
  const milestones={};
  for(const [i,id] of curriculum.entries()){
   const p=s.arcaneSpells[id],m={circle:i,open:['core']};
   if(!p)break;
   const rate=action=>{
    const aptitude=arcaneBaseLearning(historicalAptitude(l,profile,focus,arcaneAptitudes,arcaneFamily(l,action)));
    return 6*arcanePreparationLearning(l,aptitude,aptitude,i)*arcaneStudyThroughput(s,l,m);
   };
   for(const k of p.components)if(!learned.has(k)){hours+=work(l.principles[k].study,rate({kind:'study-principle',subject:k}),studySeconds('arcane',l,'study-principle',6));learned.add(k);}
   hours+=work(spellPracticeRequired(l,p),rate({kind:'practice-spell',subject:id}),Math.max(p.seconds,studySeconds('arcane',l,'practice-spell',6)));
   // Successful formula work alone does not open the five next-circuit
   // structures, weave the spell, demonstrate it or integrate the Circle.
   for(const family of ['channel','node','junction','affinity','formation'])hours+=action('open-structure',family+'-'+(i+1));
   hours+=action('weave-spell',id)+action('prove-spell',id,p.seconds)+action('advance-circle',i+1);
   const circle=i+1;
   if(circle===6)hours+=action('attune-field',null,3);
   if(circle===8)hours+=action('sustain-spell',id,p.seconds);
   if(circle>=9)hours+=action('refine-spell',id);
   if(circle>=11)hours+=action('integrate-circuit',id);
   if(circle===13||circle===14)hours+=action('raise-release',id,3);
   if(circle===15)hours+=action('raise-domain',id,3);
   if([6,8,9,10,11,13,14,15].includes(circle))milestones[circle]=id;
   if(circle>=8)hours+=p.seconds/3600; // witnessed application as well as formula proof
   spells.push(id);entries.push({hours,native:{circle,learnedSpells:[...spells],...(circle>=6?{milestones:{...milestones}}:{})}});
  }
 }else if(system==='soul'){
  const l=s.soulLaws[law],lessons=new Map();
  // Count real formation work and transformations in addition to study.
  // Use the quickest existing ordinary native target for each operation
  // as a conservative successful-work estimate, not a live age gate.
  for(const t of Object.values(s.targets??{})){
   const p=t.soul;if(p?.law!==law||t.secret||t.opportunity)continue;
   const key=p.kind==='open-structure'?p.subject:p.kind,seconds=nativePreparationSeconds('soul',l,p);
   if(!lessons.has(key)||seconds<lessons.get(key))lessons.set(key,seconds);
  }
  for(let stage=1;stage<=8;stage++){
   for(const structure of soulFoundationStructures(l,stage)){
    if(structure==='seed-1'||learned.has(structure))continue;
    hours+=(lessons.get(structure)??120)/3600;learned.add(structure);
   }
   hours+=(lessons.get(soulTransformationKinds[stage-1])??3)/3600;
   const subject=soulStudyForStage(l,stage);
   if(subject){
    const m={proofs:Array(stage-1).fill('attained')};
    const aptitude=soulBaseLearning(historicalAptitude(l,profile,focus,soulAptitudes,soulFamily({kind:'study-'+subject})));
    const rate=6*soulPreparationLearning(l,aptitude,0,stage-1,subject)*soulStudyThroughput(s,l,m,subject);
    hours+=work(soulStudyAt(l,subject,stage)-soulStudyAt(l,subject,stage-1),rate,studySeconds('soul',l,'study-'+subject,6));
   }
   entries.push({hours,native:{stage,su:0,essence:0}});
  }
  if(l.manifestation&&l.refinementRequirements){
   const anchors=soulFoundationStructures(l,8).filter(k=>k.startsWith('anchor-'));
   const forms=['projection','incarnation','split','domain'],trials=['project-soul','incarnate-soul','split-soul','raise-soul-domain'],manifestationAnchors={};
   hours+=(lessons.get('veil-1')??120)/3600;
   for(let stage=9;stage<=12;stage++){
    const i=stage-9;if(i<3){if(!anchors[i])break;manifestationAnchors[forms[i]]=anchors[i];}
    const m={proofs:Array(stage-1).fill('attained')},aptitude=soulBaseLearning(historicalAptitude(l,profile,focus,soulAptitudes,soulFamily({kind:'study-refinement'})));
    const rate=6*soulPreparationLearning(l,aptitude,0,stage-1,'refinement')*soulStudyThroughput(s,l,m,'refinement');
    hours+=work(soulRefinementRequired(l,stage)-soulRefinementRequired(l,stage-1),rate,studySeconds('soul',l,'study-refinement',6));
    hours+=(lessons.get(trials[i])??3)/3600+(lessons.get(soulTransformationKinds[stage-1])??3)/3600;
    entries.push({hours,native:{stage,manifestationAnchors:{...manifestationAnchors}}});
   }
  }
 }else if(system==='runic'){
  const l=s.runicLaws[law],patterns=[];
  const aptitude=family=>runicBaseLearning(historicalAptitude(l,profile,focus,runicAptitudes,family));
  const lessons=new Map();
  for(const t of Object.values(s.targets??{})){
   const p=t.runic;if(p?.law!==law||t.secret||t.opportunity)continue;
   const subject=p.kind==='inscribe'?s.runicSites?.[p.subject]?.pattern:p.subject;
   const key=JSON.stringify([p.kind,subject]),seconds=nativePreparationSeconds('runic',l,p);
   if(!lessons.has(key)||seconds<lessons.get(key))lessons.set(key,seconds);
  }
  const action=(kind,subject,minimum=1)=>(lessons.get(JSON.stringify([kind,subject]))??minimum)/3600;
  entries.push({hours,native:{order:0,learnedPatterns:[],learnedGlyphs:[]}});
  for(let order=1;order<=5;order++){
   const id='continental-warm-pattern-'+order,p=s.runicPatterns[id];
   if(!p)break;
   const prior=order-1,rate=family=>4*runicPreparationLearning(l,aptitude(family),1,0,prior)*runicStudyThroughput({runic:{historical:{order:prior}}},'historical',l);
   for(const k of p.glyphs)if(!learned.has(k)){hours+=work(l.glyphs[k].study,rate('glyph-comprehension'),studySeconds('runic',l,'study-glyph',4));learned.add(k);}
   hours+=work(patternPracticeRequired(l,p),rate('inscription-control'),studySeconds('runic',l,'practice-pattern',4));
   // The conventional proof requires a real historical inscription and
   // activation, not merely memorising a diagram. These are successful
   // work estimates; no present artifact, stock or permission is granted.
   hours+=action('draft-pattern',id)+action('inscribe',id)+2/3600+action('advance-order',order);
   patterns.push(id);
   // A historical order records completed work in the biography, not
   // ownership of an artifact or permission to spend its charge today.
   entries.push({hours,native:{order,learnedPatterns:[...patterns],learnedGlyphs:[...learned]}});
  }
  // Middle Orders are historical craft achievements, not current
  // ownership of a transferred artifact, live network or stored charge.
  // The distinct apex infrastructure proofs remain outside this local route.
  for(let order=6;order<=Math.min(10,l.maxOrder);order++){
   const glyph=runicOrderStudy(l,order),prior=order-1;
   const rate=family=>4*runicPreparationLearning(l,aptitude(family),1,0,prior)*runicStudyThroughput({runic:{historical:{order:prior}}},'historical',l);
   if(glyph&&!learned.has(glyph)){hours+=work(l.glyphs[glyph].study,rate('glyph-comprehension'),studySeconds('runic',l,'study-glyph',4));learned.add(glyph);}
   const pattern=order===9?'continental-runic-pattern-extended':order===10?'continental-runic-pattern-expanded':null;
   if(pattern){
    const p=s.runicPatterns[pattern];if(!p)break;
    for(const k of p.glyphs)if(!learned.has(k)){hours+=work(l.glyphs[k].study,rate('glyph-comprehension'),studySeconds('runic',l,'study-glyph',4));learned.add(k);}
    hours+=work(patternPracticeRequired(l,p),rate('inscription-control'),studySeconds('runic',l,'practice-pattern',4))+action('draft-pattern',pattern)+action('inscribe',pattern);patterns.push(pattern);
   }
   const proof=[['repair-artifact','continental-inscription-bench-1'],['offer-artifact','continental-runic-site-portable'],['link-core','continental-inscription-bench-5'],['advance-order',9],['link-core','continental-runic-site-expanded']][order-6];
   hours+=action(proof[0],proof[1],120)+action('advance-order',order)+2/3600;
   if(order===7)hours+=action('inscribe','continental-warm-pattern-4')+action('charge-core','continental-runic-site-portable')+action('accept-artifact','continental-runic-site-portable');
   if(order===8||order===10)hours+=action('transfer-charge',proof[1],120);
   if(order===9){const road=s.targets['road-runic-annex']?.travel?.seconds??0;hours+=2*road/3600;}
   if(order===10)hours+=action('charge-core','continental-runic-site-expanded');
   entries.push({hours,native:{order,learnedPatterns:[...patterns],learnedGlyphs:[...learned]}});
  }
 }else if(system==='dimensional'||system==='transmutation'){
  const spatial=system==='dimensional',l=spatial?s.dimensionalLaws[law]:s.transmutationLaws[law];
  const aptitude=subject=>(spatial?dimensionalBaseLearning:genesisBaseLearning)(historicalAptitude(l,profile,focus,spatial?dimensionalAptitudes:genesisAptitudes,spatial?'perception':genesisFamily('study',{subject})));
  const prep=spatial?dimensionalPreparationLearning:genesisPreparationLearning,throughput=spatial?dimensionalStudyThroughput:genesisStudyThroughput;
  const anchors=spatialRoute?.anchors??[];
  const native=rank=>spatial?{attainment:rank,sru:0,...(rank>=3?{anchors:anchors.slice(0,rank>=6?2:1)}:{})}:{stage:rank,gcu:0,metabolic:0,...(rank>=5?{organ:'brain'}:{}),...(rank>=6?{modifications:rank>=7?['brain','immune']:['brain']}:{}),...(rank>=7?{integrated:['brain','immune']}:{}),...(rank>=8?{adaptationProof:'magical'}:{}),...(rank>=9?{refinement:'regulation'}:{})};
  const structures=rank=>spatial?dimensionalFoundationStructures(l,rank,native(rank).anchors?.length??0):genesisFoundationStructures(l,rank,native(rank));
  const lessons=new Map();
  for(const t of Object.values(s.targets??{})){
   const p=t[system];if(p?.law!==law||t.secret||t.opportunity)continue;
   const key=p.kind==='open-position'?p.subject:p.kind;
   const seconds=nativePreparationSeconds(system,l,p);
   if(!lessons.has(key)||seconds<lessons.get(key))lessons.set(key,seconds);
  }
  // A seed is formed by the first native proof, not by a zero-hour gift.
  hours+=(lessons.get(spatial?'awaken':'perceive')??1)/3600;
  entries.push({hours,native:native(1)});
  // Local spatial surveyors can attain through Boundary only with actual
  // previously surveyed endpoints; no pocket, rift or owned world is implied.
  // Genesis uses a specific personally developed organ pair and the same
  // prerequisite-closed anatomy as the historical authoring owner.
  const limit=spatial?Math.min(l.maxAttainment,anchors.length>=2?7:anchors.length?5:2):Math.min(l.maxStage,9);
  const proofSeconds=(kind,fallback)=>lessons.get(kind)??fallback;
  for(const [i,[subject,required]] of Object.entries(l.studyRequirements??{}).slice(0,limit-1).entries()){
   const rank=i+1,next=rank+1,open=structures(rank),m={open,proofs:Array(rank).fill('attained')};
   hours+=work(required,4*prep(l,aptitude(subject),0,rank)*throughput(s,l,m),studySeconds(system,l,'study',4));
   for(const k of structures(next))if(!open.includes(k))hours+=(lessons.get(k)??30)/3600;
   if(spatial){
    const proof=['orient','attune-anchor','weave','fold','traverse','raise-boundary'][rank-1];
    hours+=proofSeconds(proof,4)/3600;
    if(next===6)hours+=(spatialRoute.journeySeconds+proofSeconds('attune-anchor',30))/3600;
   }else{
    const proof=['attune','cellular','tissue','restore-organ','modify-organ','integrate-systems','activate-adaptation','refine-constitution'][rank-1];
    hours+=proofSeconds(proof,6)/3600;
    if(next===7)hours+=proofSeconds('modify-organ',6)/3600; // the second actual organ
   }
   entries.push({hours,native:native(next)});
  }
 }else throw Error('unknown guild curriculum');
 return entries;
}
// Historical communion and a closed pact require independently authored
// participants. Workload by itself never confers a partner or permission.
export function conventionalCovenantCurriculum(s,profile,focus,axis=1,completedAgreement=false,preparationOnly=false){
 const law='foundation-covenant',l=s.covenantLaws[law],entries=[],lessons=new Map();
 for(const t of Object.values(s.targets??{})){
  const p=t.covenant;if(p?.law!==law||t.secret||t.opportunity)continue;
  const k=p.kind==='open-position'?p.subject:p.kind,seconds=nativePreparationSeconds('covenant',l,p);
  if(!lessons.has(k)||seconds<lessons.get(k))lessons.set(k,seconds);
 }
 const action=(k,fallback=30)=>(lessons.get(k)??fallback)/3600;
 let hours=action('perceive-spirit'),open=covenantFoundationStructures(l,1,axis);
 entries.push({hours,grade:1});
 const subjects=covenantStudyPrinciples;
 // Advanced entries price personal preparation only, conditional on all
 // earlier proofs. No invented spirit, network, manifestation or world.
 for(let n=2;n<=Math.min(l.maxGrade,preparationOnly?15:completedAgreement?5:3);n++){
  const j=n-2,subject=subjects[j],prior=n-1,m={proofs:Array(prior).fill('attained'),open};
  const aptitude=covenantBaseLearning(historicalAptitude(l,profile,focus,covenantAptitudes,covenantFamily('study',{subject})));
  const seconds=nativePreparationSeconds('covenant',l,{kind:'study',effort:6,seconds:180});
  const gain=Math.max(1,Math.floor(6*covenantPreparationLearning(l,aptitude,0,prior)*covenantStudyThroughput(s,l,m)));
  hours+=Math.ceil((l.studyRequirements?.[subject]??l.study)/gain)*seconds/3600;
  const next=covenantFoundationStructures(l,n,axis);
  for(const k of next)if(!open.includes(k))hours+=action(k);
  if(n===2)hours+=action('offer-communion')+action('receive-communion');
  if(n===3)hours+=action('attune-spirit');
  if(n===4)hours+=action('offer-pact')+action('accept-pact')+action('seal-pact')+2*action('contribute-resonance');
  if(n===5)hours+=action('channel',4); // an actual shared application in the completed agreement
  if(n===6)hours+=action('propose-amendment')+action('accept-amendment')+action('seal-amendment');
  if(n===7)hours+=action('authorize-technique')+action('channel',4);
  open=next;entries.push({hours,grade:n,...(n>=6?{preparationOnly:true,requiredProof:subject,positions:open.length}:{})});
 }
 return entries;
}
// Sacred liturgy is a personal preparation estimate, not a completed
// petition, blessing, mission or patron's permission. Higher entries are
// conditional on actual prior consecrations and the corresponding rites.
export function conventionalMysticismCurriculum(s,profile,focus){
 const l=s.mysticismLaws?.['foundation-mysticism'];if(!l?.liturgyRequirements)return [];
 const grade=historicalAptitude(l,profile,focus,mysticismAptitudes,'liturgy');
 const aptitude=mysticismBaseLearning(l,grade),entries=[];
 const seconds=nativePreparationSeconds('mysticism',l,{kind:'study-liturgy',amount:6,seconds:180});
 let hours=0;
 for(const [i,required] of l.liturgyRequirements.entries()){
  // Current native flow comes from prior attained sacred anatomy. No
  // temple multiplier, inherited gift or blessing is assumed here.
  // Prior rites are conditional in this estimate even before geography
  // is authored; the throughput owner only needs the presence of a tie.
  const m={proofs:mysticismNames.slice(0,i),...(i?{patron:true}:{})};
  const gain=Math.max(1,Math.floor(6*mysticismPreparationLearning(l,aptitude,0,i)*mysticismStudyThroughput(s,l,m)));
  const studyHours=Math.ceil(required/gain)*seconds/3600;
  hours+=studyHours;
  entries.push({consecration:i+1,hours,studyHours,required,preparationOnly:true});
 }
 return entries;
}
export function historicalGuildCurriculum(s,system,profile,practiceHours,requested=Infinity,focus,spatialRoute=null){
 const rank=system==='arcane'?'circle':system==='runic'?'order':system==='dimensional'?'attainment':'stage';
 return conventionalGuildCurriculum(s,system,profile,focus,spatialRoute).filter(x=>x.hours<=practiceHours&&x.native[rank]<=requested).at(-1)?.native;
}
// A historical practitioner can spend time left after the school syllabus
// developing an individual expression. Keep this estimate out of live
// training. New creations still go through the actual native designers.
export function specialistStudy(s,system,profile,hours,focus,advanced=false,route=null){
 if(system==='martial')return martialRepertoire(s,profile,hours,focus,advanced);
 const study=conventionalGuildCurriculum(s,system,profile,focus,route).filter(x=>x.hours<=hours).at(-1);
 return study&&{native:study.native,remaining:hours-study.hours};
}
export function specialistBiography(s,b,id,fact,system,study,profile,focus){
 const actor=b.actors[id],native={...study.native},plan={fact,native:{[system]:native}};
 // The preparation estimate deliberately budgets no recovery. Its zero
 // placeholders are not a factual opening deficit in a generated life.
 if(s.embodiedAscension){
  for(const field of ['vital','su','gcu','metabolic','sru'])if(native[field]===0)delete native[field];
 }
 if(!s.embodiedAscension||!(study.remaining>0))return plan;
 // The private history has its own deterministic draw. The choice does
 // not advance the world's seed, and name/temperament affect the result.
 let salt=0x31753;
 for(const c of actor.living.name+fact)salt=Math.imul(salt^c.charCodeAt(0),16777619);
 const r={rng:salt>>>0},pick=xs=>xs[drawPopulation(r,xs.length)],p=actor.agency.personality;
 const exploration=(p.ambition+p.diligence)/200;
 const hours=study.remaining*exploration;
 const applied=earlierApplications(system,native,actor,study.remaining-hours);
 if(applied)plan.resourcePractice=applied;
 const tint=pick(['Copper','Ivory','Jade','Silver','Indigo','Crimson','Amber']);
 if(system==='martial'){
  const l=s.martialLaws['foundation-martial'];
  if(!l?.mc01?.refinementDepthPercent||native.realm<6)return plan;
  const aptitude=historicalAptitude(l,profile,focus,martialAptitudes,'motor-coordination');
  const rate=martialPreparationLearning(l,(martialRefinementProfiles[aptitude]??martialRefinementProfiles.F)[3]);
  const gain=Math.max(1,Math.floor(2*martialInternalPractice(l,rate,native.realm)));
  // Original body expressions require four practice units, a proof and
  // a first raising. Only the biography estimate includes this allowance.
  const seconds=Math.ceil(4/gain)*nativePreparationSeconds('martial',l,{kind:'study-technique',seconds:8,effort:2})+8+3;
  if(hours*3600<seconds)return plan;
  const guard=p.caution+p.compassion>p.ambition+p.sociability;
  const motif=guard?pick(['Tortoise','Rampart','Mountain','Willow']):pick(['Swallow','Gale','Falling Star','Hare']);
  const appearance=guard?tint+' lines knit into a moving image of a '+motif.toLowerCase()+' across the torso.':
   tint+' trails at the heels trace the outline of a '+motif.toLowerCase()+' with every stride.';
  const bodyForm={focus:guard?'guard':'stride',appearance};
  const trained=native.learnedTechniques?.some(k=>s.martialTechniques[k].applications.includes('reinforcement'));
  // Later forms require actual refinement and the relevant embodiment,
  // as well as a history of practising reinforcement.
  let stage='Emerging';
  if(trained&&native.realm>=11&&hours*3600>=seconds+12){
   stage='Stabilised';
   if(native.realm>=16&&hours*3600>=seconds+72)stage='Developed';
   if(native.realm>=17&&hours*3600>=seconds+132&&p.diligence>p.caution)stage='Mature';
  }
  plan.manifestations=[{system,stage,design:{name:tint+' '+motif,manifestation:'body',application:'strike',pathways:[],bodyForm}}];
 }else if(system==='arcane'){
  const l=s.arcaneLaws['foundation-arcane'],m={circle:native.circle,open:['core']};
  const studies=new Set(native.learnedSpells.flatMap(k=>s.arcaneSpells[k].components));
  if(!l?.middle||!l.refinementLaw||!studies.has('shape')||!studies.has('lance')||!studies.has('flame'))return plan;
  const aptitude=arcaneBaseLearning(historicalAptitude(l,profile,focus,arcaneAptitudes,'magical-control'));
  const gain=Math.max(1,Math.floor(6*arcanePreparationLearning(l,aptitude,aptitude,m.circle)*arcaneStudyThroughput(s,l,m)));
  const [name,motif]=pick([['Folding Sun','A many-sided sun turns inside out'],['Midnight Reed','A reed bends against the wind'],['Second Tide','A breaking wave curls back on itself'],['Threadneedle','A web of burning filaments winds itself onto a needle'],['Starling Wheel','A murmuration of starlings wheels in a tight spiral']]);
  const essence=studies.has('light')&&p.compassion>p.ambition?'light':'flame';
  const sustained=m.circle>=7&&studies.has('persist');
  const design={name,components:[essence,'lance','shape',...(sustained?['persist']:[])],...(sustained?{sustained:true}:{})};
  const seconds=Math.ceil(spellPracticeRequired(l,design)/gain)*studySeconds(system,l,'practice-spell',6)+24;
  if(hours*3600<seconds)return plan;
  plan.manifestations=[{system,stage:'Mastered',design,projection:{mode:sustained?'projection':'seed',name,
   appearance:motif+' in '+tint.toLowerCase()+' '+essence+'.'}}];
 }else if(system==='runic'){
  const l=s.runicLaws['foundation-runic'],material='continental-inscription-plate';
  if(native.order<2||!l?.materials[material]||!native.learnedGlyphs.includes('thermal-warm'))return plan;
  // The design uses glyphs already studied. Mastering a pattern supplies
  // neither the plate, an inscription nor a charge for immediate use.
  const lantern=native.learnedGlyphs.includes('light-illuminate')&&p.caution>=p.ambition;
  const glyphs=[lantern?'light-illuminate':'thermal-warm'];
  if(native.learnedGlyphs.includes('precision-1')&&p.diligence>p.sociability)glyphs.push('precision-1');
  const name=lantern?pick(['Winter Beacon','Lantern of Moths','Night Watch']):pick(['Hearth Knot','Ember Thread','Thawing Seal']);
  const design={name,glyphs,material,personal:true};
  const aptitude=runicBaseLearning(historicalAptitude(l,profile,focus,runicAptitudes,'inscription-control'));
  const rate=4*runicPreparationLearning(l,aptitude,1,0,native.order)*runicStudyThroughput({runic:{historical:{order:native.order}}},'historical',l);
  if(hours*3600<120+Math.ceil(patternPracticeRequired(l,design)/rate)*studySeconds(system,l,'practice-pattern',4))return plan;
  plan.manifestations=[{system,stage:'Mastered',design}];
 }else if(system==='dimensional'&&native.attainment>=7&&native.anchors?.length>=2&&hours*3600>=4){
  const [name,appearance]=pick([['Sundial','A shadow points to the place where the survey began.'],['Last Mooring','A translucent rope coils around the chosen point.'],['Chalk Meridian','Two chalk-white arcs cross at the point of return.']]);
  const design={id:'return-point',owner:id,name,appearance};
  plan.manifestations=[{system,kind:'spatial-mark',stage:'Developed',design}];
 }else if(system==='transmutation'&&native.refinement&&hours*3600>=6){
  const organs=native.integrated.filter(k=>native.modifications.includes(k));
  const organ=pick(organs),[name,appearance]=organ==='brain'?['Glass Nerve','Fine sparks branch across the temples and sink beneath the skin.']:['Briar Mantle','A mesh of pale, thorned strands grows beneath the skin.'];
  plan.manifestations=[{system,stage:'Developed',design:{id:'renewal',name,appearance,organs:[organ]}}];
 }else if(system==='soul'&&native.stage>=12&&native.manifestationAnchors?.split&&hours*3600>=12){
  const [name,appearance]=pick([['Rain Choir','A circle of voices swells and recedes like the sound of distant rain.'],['Third Bell','Three notes answer one another, each from a different direction.']]);
  plan.manifestations=[{system,kind:'chorus',stage:'Developed',design:{id:'chorus',owner:id,name,appearance}}];
 }else if(system==='soul'&&native.stage>=2&&hours*3600>=8){
  // A personal perception exercise is possible well before a full chorus.
  // The observation, its evidence and the SU payment belong to live play.
  const [name,principle,appearance]=p.caution>p.ambition?
   ['Still Pool','Separate the local spiritual echoes from the pulses of my own soul.','A dark disc ripples once for each breath.']:
   ['Answering Thread','Trace a single returning pulse through the local spiritual echoes.','A fine thread unwinds from the fingertips and curls back on itself.'];
  const invoke=id+'-read-echo',discovery='fact-'+invoke;
  b.facts[discovery]={entityId:'person-'+id,text:actor.living.name+' distinguished the return of their own spiritual pulse at this place.',kind:'fact',discovery:'resolved'};
  b.targets[invoke]={location:actor.location,progress:0,context:{actorId:id,description:principle,dc:8,cost:0,seconds:8,uses:1,requiresKnowledge:[fact],successFacts:[discovery]},soulAccess:{law:'foundation-soul',minimum:2,su:1}};
  const design={name,principle,appearance,responses:[{id:'listen',name:'Recognise the returning echo',invoke}]};
  plan.personalArts=[{discipline:system,design,maturity:'developing',mastered:['listen']}];
 }
 regionalExpression(s,b,id,plan,system);
 return plan;
}

// Early foundations abbreviated conventional practice to a few hours.
// Price a generated life against the current native curriculum even when
// reading an older school definition. Never install that law into the world,
// teach unavailable arts, or reinterpret an explicit GM history.
function currentSchool(s,system){
 const law=s[system+'Laws']?.['foundation-'+system];
 if(system==='martial')return !!law?.mc01?.refinementDepthPercent;
 if(system==='arcane'||system==='runic')return !!law?.masteryGrowth;
 if(system==='soul')return !!law?.refinementRequirements;
 if(system==='mysticism')return !!law?.liturgyRequirements;
 return !!law?.studyRequirements;
}
export function pricedSchool(s,system){
 if(currentSchool(s,system))return s;
 const high={progressionDifficulty:'high'},key=system+'Laws',id='foundation-'+system,law=s[key]?.[id];
 if(!law)return s;
 const price=definition=>({...s,[key]:{...s[key],[id]:definition}});
 if(system==='martial'){
  const {martialLaws,martialTechniques}=martialProductionFoundation(high);
  const techniques=Object.fromEntries(Object.entries(s.martialTechniques??{}).map(([k,t])=>
   [k,{...t,benchmark:Math.max(t.benchmark,martialTechniques[k]?.benchmark??0)}]));
  return {...price(martialLaws[id]),martialTechniques:techniques};
 }
 if(system==='soul')return price(soulFoundation(high)[1].soulLaws[id]);
 if(system==='arcane'||system==='runic')return price(heritageFoundation(high)[key][id]);
 if(system==='dimensional')return price(withDimensionalProgressionDifficulty(law,'high'));
 if(system==='transmutation')return price(withGenesisProgressionDifficulty(law,'high'));
 if(system==='covenant')return price(withCovenantProgressionDifficulty(law,'high'));
 if(system==='mysticism')return price(withMysticismProgressionDifficulty(law,'high'));
 return s;
}
const specialistFocus={martial:'physical-architecture',arcane:'comprehension',soul:'spiritual-perception',
 runic:'glyph-comprehension',dimensional:'perception',transmutation:'regulation'};
export function eraMasterStudy(s,{seed,id,system,profile,location,age,race,traits,conditions,focus=specialistFocus[system]}){
 const adult=racialProfile(race,s).adultYears,recordAge=age-2,span=Math.max(0,recordAge-adult);
 // The date of entering a school belongs to the individual. Ambitious
 // applicants tend to seek instruction earlier. A rare advanced placement
 // offers further teaching, never the proofs or the time to complete them.
 let salt=seed^0x7416e23;for(const c of id)salt=Math.imul(salt^c.charCodeAt(0),16777619);
 const life={rng:salt>>>0},placement=drawPopulation(life,8)===0;
 const special=system==='martial'&&conditions.masters==='abundant'&&placement;
 const [ambition,diligence]=traits;
 const entryFraction=drawPopulation(life,10000)/10000;
 const delay=Math.floor(span*entryFraction*(100-ambition)/100);
 const startAge=adult+delay,years=Math.max(0,recordAge-startAge);
 // Scarcity slows the underlying local exercises. Abundance cannot shorten
 // the native preparation minimum. Teachers, livelihood and provisions are
 // already accounted for by historicalPracticeHours.
 const resource={martial:'vitality',arcane:'aether',soul:'spiritual',runic:'technical',dimensional:'spatial',transmutation:'vitality'}[system];
 const timeCost=Math.max(1,duration(120,conditions[resource])/120);
 const studyHours=historicalPracticeHours(years,conditions,diligence)/timeCost;
 const estimate={startAge,years,studyHours,special};
 if(!studyHours)return estimate;
 const school=pricedSchool(s,system);
 const route=system==='dimensional'?historicalSpatialRoute(s,location):null;
 let practice=specialistStudy(school,system,profile,studyHours,focus,special,route);
 if(school!==s&&['runic','arcane','soul'].includes(system)&&practice){
  // A legacy school's actual formulae, glyphs and anchors can be a subset
  // of the priced school. Intersect them by attainment, never by array offset.
  const rank=system==='arcane'?'circle':system==='runic'?'order':'stage';
  const limit=practice.native[rank];
  const available=historicalGuildCurriculum(s,system,profile,studyHours,limit,focus,route);
  practice=available?{native:available,remaining:0}:null;
 }
 return {...estimate,practice};
}

// Keep the seeded population stream separate from training decisions.
// Changes to a curriculum cannot rename the next worker or reroll talent.
export function eraSpecialistRoster(s,seed,era){
 const cast=populationNamer(s);
 if(!era)return [];
 const rng={rng:Math.imul(seed^0x17cf58a9,0x9e3779b1)>>>0},d=n=>drawPopulation(rng,n);
 const paths=['martial','arcane','soul','runic',...(s.dimensionalLaws?.['foundation-dimensional']?.studyRequirements&&s.transmutationLaws?.['foundation-transmutation']?.studyRequirements?['dimensional','transmutation']:[])],cohorts=[];
 // The existing specialist occupations are anchor points, not a cap on
 // GM-authored masters. Each local region supplies its own conditions.
 if(!Object.keys(era.localEras??{}).length){
  const count=era.masters==='abundant'?12+d(7):era.masters==='scarce'?1:0;
  for(let i=0;i<count;i++)cohorts.push({system:paths[(i+(seed>>>0)%paths.length)%paths.length],conditions:era,rng});
 }else{
  const locations=[...new Set(paths.map(system=>s.actors['seeded-native-'+system]?.location).filter(Boolean))].sort();
  for(const loc of locations){
   const conditions=eraAt(s,seed,era,loc),localPaths=paths.filter(system=>s.actors['seeded-native-'+system]?.location===loc);
   let salt=seed^0x17cf58a9;for(const c of loc)salt=Math.imul(salt^c.charCodeAt(0),16777619);
   const localRng={rng:salt>>>0},count=conditions.masters==='abundant'?localPaths.length*3+drawPopulation(localRng,localPaths.length+1):conditions.masters==='scarce'?1:0;
   for(let i=0;i<count;i++)cohorts.push({system:localPaths[i%localPaths.length],conditions,rng:localRng});
  }
 }
 return cohorts.map(({system,conditions,rng},i)=>{
  const d=n=>drawPopulation(rng,n),id='era-master-'+(i+1),name=cast.draw(rng,s.actors?.['seeded-native-'+system]?.location);
  const race=d(2)?'elf':'human',age=race==='elf'?65+d(116):28+d(49),profile=eraTalent(rng,conditions);
  // The old four-discipline cohort consumed a roll for each Martial or
  // Arcane rank. Preserve its place in the stream, discard its outcome.
  if(!currentSchool(s,system)){
   if(system==='martial')d(3);
   if(system==='arcane')d(2);
  }
  const traits=Array.from({length:5},()=>30+d(61));
  return {id,system,conditions,name,race,age,profile,traits,cp:12+d(14),reputation:14+d(16)};
 });
}

export function eraMasterBatches(s,seed,era,h){
 if(!era)return [];
 const {batch,person,career}=h,out=[],used=new Set();
 for(const {id,system,conditions,name,race,age,profile,traits,cp,reputation} of eraSpecialistRoster(s,seed,era)){
  const source='seeded-native-'+system,peer=s.actors[source],target=s.targets[source+'-livelihood'];
  if(!peer||!target?.profession)throw Error('missing historical specialist context');
  const b=batch(),loc=peer.location,job=target.profession,org=job.employer,law='foundation-'+system;
  const focus=specialistFocus[system],current=currentSchool(s,system);
  const {startAge,years,studyHours,special,practice}=eraMasterStudy(s,{seed,id,system,profile,focus,location:loc,age,race,traits,conditions});
  const native=practice?.native,realm=native?.realm??0;
  const attainment=system==='martial'?(realm>0?'personal '+realms[realm-1]+' practice':'ordinary Martial exercises'):!native?'ordinary '+system+' exercises':system==='arcane'?'a Circle '+native.circle+' Arcane repertoire':system==='soul'?'personal Soul Stage '+native.stage+' practice':system==='dimensional'?'personal Spatial Attainment '+native.attainment:system==='transmutation'?'personal Genesis Stage '+native.stage:'personal Order '+native.order+' Runic practice';
  const survey=native?.anchors?.length?' Their earlier survey work established personal attunement to '+native.anchors.map(k=>s.world.entities[k].name).join(' and ')+'.':'';
  const repertoire=native?.learnedTechniques?.length?' Their earlier repertoire includes '+native.learnedTechniques.map(k=>s.martialTechniques[k].name).join(', ')+'.':'';
  const story='The guild record notes '+attainment+'.'+(special?' Advanced instruction continued outside the guild.':'')+repertoire+survey;
  const bio=person(b,{id,name,location:loc,age,race,story,traits,job:career(job.profession,[job.requiresSkills[0]],cp,reputation),org,goal:source+'-livelihood',share:[...peer.knowledge.filter(k=>s.world.facts[k]?.entityId===org)]});
  // The local guild acquaintance identifies the worker, not their private
  // historical attainment. The reciprocal introduction is revealed at genesis.
  const contact='fact-'+id+'-guild-contact',peerContact='fact-'+source+'-guild-contact';
  b.facts[contact]={entityId:'person-'+id,text:name+' works alongside other practitioners in '+s.world.entities[org].name+'.',kind:'fact',discovery:'narrative'};
  b.actors[id].knowledge.push(contact);b.actors[id].agency.shareable.push(contact);
  if(peer.knowledge.includes(peerContact)){b.actors[id].knowledge.push(peerContact);b.actors[id].agency.shareable.push(peerContact);}
  // An attained formula or pattern was learned during this biography. Its
  // actual manual is known to the practitioner, not automatically public.
  const manuals=(system==='arcane'?(native?.learnedSpells??[]).map(k=>s.arcaneSpells[k]?.manual):system==='runic'?(native?.learnedPatterns??[]).map(k=>s.runicPatterns[k]?.manual):[]).filter(Boolean);
  b.actors[id].knowledge=[...new Set([...b.actors[id].knowledge,...manuals,...(native?.anchors??[]).map(k=>s.dimensionalAnchors[k].fact)])];
  b.backgrounds[id].memberships={[org]:{fact:bio,role:'member',standing:2}};
  b[system+'Enroll']={[id]:system==='runic'?{law,talent:profile,focus}:{law,talent:{group:system,disciplines:[system],profile},focus}};
  if(native)b.historicalAttainment={[id]:current?specialistBiography(s,b,id,bio,system,practice,profile,focus):{fact:bio,native:{[system]:native}}};
  shapeSpecialist(s,b,id,system,{seed,age,profile,startAge,years,studyHours,used});
  out.push(b);
 }
 return out;
}
