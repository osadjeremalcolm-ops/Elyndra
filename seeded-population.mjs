import {earlierApplications} from './resource-biography.mjs';
import {priorHarmony} from './historical-devotions.mjs';
import {installSpiritLineage} from './spirit-lineage-authoring.mjs';
// WGEN-01: generation into existing native, history, population and faith owners.
// Established personal attainment is authored from biography; contracts,
// permissions and divine favour still require their independent owners.
import {drawPopulation,populationNamer,addPersonalOutlook} from './population.mjs';
import {eraTalent,eraCulture,eraAt,historicalGuildMartialRealm,historicalPracticeHours,historicalSpatialRoute,conventionalCovenantCurriculum,conventionalMysticismCurriculum,specialistStudy,specialistBiography} from './historical-eras.mjs';
import {racialAdultYears} from './species.mjs';
import {attachDivineTradition} from './starting-world-divine.mjs';
import {nativePool} from './world-inheritance.mjs';
import {arcaneView} from './arcane.mjs';
import {runicView} from './runic.mjs';
const races=[['human'],['elf'],['dwarf','highland-dwarf'],['beastfolk','river-beastfolk'],['halfling','marsh-halfling'],['orc'],['goblin'],['dragonkin','ridge-dragonkin']];
const paths=[
 ['martial','field-service','patrol','physical-architecture'],
 ['soul','scholarship','research','spiritual-perception'],
 ['arcane','scholarship','research','comprehension'],
 ['runic','workshop-service','inspection','glyph-comprehension'],
 ['dimensional','surveying','survey','perception'],
 ['transmutation','civil-service','relief','regulation'],
 ['covenant','archive-service','interpretation','communication']
];
export function seededPopulationBatches(s,seed,h,era){
 const cast=populationNamer(s);
 const rng={rng:(seed^0x734f210b)>>>0},draw=n=>drawPopulation(rng,n),pool=races.map(x=>[...x]),{batch,entity,link,fact,person,career,institution,leaderRoles,relation,work}=h;
 const towns=Object.keys(s.worldScopes).filter(k=>k.startsWith('seeded-frontier-')).sort().map(k=>k+'-town');
 const out=[],year=365*86400,realm='divine-heavens';
 const aptitude=loc=>eraTalent(rng,eraAt(s,seed,era,loc));
 const traits=()=>Array.from({length:5},()=>2*draw(51));
 const origin=()=>pool.splice(draw(pool.length),1)[0];
 const nativeGoal=(b,a,system,targetId,priority,repeat=false)=>b.actors[a].agency.goals.push({id:targetId,intent:'cultivate-'+system,targetId,motive:'growth',priority,repeat,done:false,...(repeat?{cooldown:3600}:{})});
 // Copy the existing, validated native action payload only; no existing
 // site's affiliation, target progress, stock depletion or actor access.
 function native(b,a,system,loc,suffix,kind,extra={},priority=80,repeat=false){
  const id=a+'-'+suffix,law='foundation-'+system;
  b.targets[id]={location:loc,progress:0,[system]:{law,kind,seconds:300,dc:8,...extra}};
  nativeGoal(b,a,system,id,priority,repeat);return id;
 }
 function fromExisting(b,a,system,loc,suffix,kind,match=()=>true,priority=80,repeat=false){
  const t=Object.values(s.targets).find(t=>t[system]?.law==='foundation-'+system&&t[system].kind===kind&&match(t[system]));
  if(!t)throw Error('missing native generation template '+system+' '+kind);
  const id=a+'-'+suffix;b.targets[id]={location:loc,progress:0,[system]:structuredClone(t[system])};nativeGoal(b,a,system,id,priority,repeat);return id;
 }
 function history(b,a,loc,bio,job,age){
  // Independent local context stream leaves earlier region, racial and
  // inheritance generation intact. No profession dictates gender or motive.
  let hash=seed^0xb745ca21;for(const c of a)hash=Math.imul(hash^c.charCodeAt(0),16777619);
  const localRng={rng:hash>>>0},d=n=>drawPopulation(localRng,n),actor=b.actors[a],name=actor.living.name,region=loc.slice(0,-5),local=s.world.entities[region].summary,place=s.world.entities[loc].name;
  const issue=local.includes('river marsh')?'seasonal flooding and ferry traffic':local.includes('upland woodland')?'competing commons and harvest claims':local.includes('windswept plateau')?'exposed trade routes and winter provision':'storms and harbour supplies';
  const origins=['grew up in '+place+' among households affected by '+issue,'settled in '+place+' after moving from another community for work','came to '+place+' through an earlier local apprenticeship','returned to '+place+' after working elsewhere'];
  const paths=['learned through a local mentor','began with ordinary paid assignments','learned alongside household duties','sought instruction to improve independent prospects'];
  const motives=[
   ['duty','wants to make a dependable living and fulfil local obligations'],
   ['growth','seeks greater professional independence and technical skill'],
   ['aid','hopes to help households dealing with '+issue],
   ['social','values working with others and becoming trusted locally']
  ];
  const origin=d(origins.length),path=d(paths.length),[motive,ambition]=motives[d(motives.length)],g=d(100);
  const localEra=eraAt(s,seed,era,loc),culture=eraCulture(localEra),influenced=localEra&&(localEra.culture!=='concord'||localEra.customCulture)&&d(4)!==0;
  const preferred=influenced?culture.motives[d(culture.motives.length)]:motive;
  if(influenced){
   const pressure=culture.pressures[d(culture.pressures.length)];
   b.facts[bio].text+=' Their upbringing was affected by '+pressure+'. Their own response is shaped by personal priorities rather than a universal cultural obligation.';
  }
  actor.living.gender=g<49?'woman':g<98?'man':'nonbinary';
  const f='fact-'+a+'-arrival',begin='fact-'+a+'-apprenticeship',adult=racialAdultYears(actor.living,s),elapsed=age-adult;
  const start=adult+d(Math.max(1,elapsed-2)),settled=origin===0?0:origin===2?start:adult+d(Math.max(1,elapsed));
  b.facts[f]=fact('person-'+a,name+' '+origins[origin]+'.');
  b.facts[begin]=fact('person-'+a,name+' '+paths[path]+' in '+job.replaceAll('-',' ')+'.');
  b.facts[bio].text+=' '+name+' '+ambition+'.';
  b.entities['person-'+a].summary=b.facts[bio].text;
  actor.knowledge.push(f,begin);actor.agency.shareable.push(f,begin);
  b.backgrounds[a].events=[{fact:begin,ageSeconds:start*year},{fact:f,ageSeconds:settled*year},{fact:bio,ageSeconds:age*year}].sort((x,y)=>x.ageSeconds-y.ageSeconds);
  b.backgrounds[a].careers[job].fact=begin;
  addPersonalOutlook(b,a,seed);
  return {motive:preferred,priority:65+d(26)};
 }
 for(const [i,[system,job,skill,focus]] of paths.entries()){
  const loc=towns[i%towns.length],id='seeded-native-'+system,[race,subtype]=origin(),name=cast.draw(rng,loc),age=racialAdultYears({race})+6+draw(24),b=batch(),profile=aptitude(loc),guild=loc.slice(0,-5)+'-guild',guildFact='fact-'+guild;
  const bio=person(b,{id,name,location:loc,age,race,subtype,story:name+' is an independent '+job+' worker pursuing '+system+' training outside hereditary political office.',traits:traits(),job:career(job,[skill],2+draw(8),2+draw(7)),share:[guildFact,'fact-'+loc.slice(0,-5)]});
  const motivation=history(b,id,loc,bio,job,age);
  const assignment=id+'-livelihood';work(b,assignment,loc,guild,job,skill,['member']);
  b.actors[id].agency.goals.push({id:'earn-livelihood',intent:'work',targetId:assignment,motive:motivation.motive,priority:motivation.priority,repeat:true,done:false,cooldown:86400});
  // Existing historical membership owner grants only a permissionless role.
  b.backgrounds[id].memberships={[guild]:{fact:bio,role:'member',standing:1}};
  // Ordinary professional introductions are separate from personal history.
  const contact='fact-'+id+'-guild-contact';
  b.facts[contact]=fact('person-'+id,name+' works with '+s.world.entities[guild].name+' as a '+job.replaceAll('-',' ')+' practitioner.');
  b.actors[id].knowledge.push(contact);b.actors[id].agency.shareable.push(contact);
  const law='foundation-'+system;
  b[system+'Enroll']={[id]:system==='runic'?{law,talent:profile,focus}:{law,talent:{group:system,disciplines:[system],profile},focus}};
  b.inheritanceGenerate={[id]:[nativePool(system)]};
  // Experienced local specialists retain their own pre-play capabilities.
  // Earlier-stage peers are still learners. No live permissions or external
  // spatial/biological constructs follow from this personal attainment.
  const steepPersonal=system==='martial'?!!s.martialLaws[law]?.mc01?.refinementDepthPercent:system==='arcane'?!!s.arcaneLaws[law]?.masteryGrowth:system==='soul'?!!s.soulLaws[law]?.refinementRequirements:system==='runic'?!!s.runicLaws[law]?.masteryGrowth:false;
  if(steepPersonal){
   const actor=b.actors[id],key='fact-'+id+'-native-history',apprenticeship=b.backgrounds[id].events.find(x=>x.fact==='fact-'+id+'-apprenticeship').ageSeconds/year,recordAge=Math.max(apprenticeship,age-2),conditions=eraAt(s,seed,era,loc);
   // Livelihood and individual diligence limit available ordinary practice.
   // This is a biography budget, not a requirement on live advancement.
   const hours=historicalPracticeHours(recordAge-apprenticeship,conditions,actor.agency.personality.diligence);
   const realm=system==='martial'?historicalGuildMartialRealm(s.martialLaws[law],profile,hours,13,focus,s.martialTechniques):0;
   const practice=specialistStudy(s,system,profile,hours,focus),native=practice?.native;
   const attainment=native?(system==='martial'?'Martial Realm '+realm:system==='arcane'?'Arcane Circle '+native.circle:system==='soul'?'Soul Stage '+native.stage:'Runic Order '+native.order):null;
   b.facts[key]=fact('person-'+id,name+(attainment?' attained '+attainment+' through independent practice during their earlier working life.':' began foundational '+system+' study during their earlier working life.')+' They continue to pursue their own development alongside their livelihood.');
   actor.knowledge.push(key);actor.agency.shareable.push(key);
   b.backgrounds[id].events.push({fact:key,ageSeconds:recordAge*year});b.backgrounds[id].events.sort((a,b)=>a.ageSeconds-b.ageSeconds);
   const manuals=(system==='arcane'?(native?.learnedSpells??[]).map(k=>s.arcaneSpells[k]?.manual):system==='runic'?(native?.learnedPatterns??[]).map(k=>s.runicPatterns[k]?.manual):[]).filter(Boolean);
   actor.knowledge=[...new Set([...actor.knowledge,...manuals])];
   if(native)b.historicalAttainment={[id]:specialistBiography(s,b,id,key,system,practice,profile,focus)};
  }
  if(system==='dimensional'||system==='transmutation'){
   const key='fact-'+id+'-native-history',actor=b.actors[id],years=age-racialAdultYears(actor.living,s);
   const spatial=system==='dimensional',steep=spatial?s.dimensionalLaws[law].studyRequirements:s.transmutationLaws[law].studyRequirements;
   const apprenticeship=b.backgrounds[id].events.find(x=>x.fact==='fact-'+id+'-apprenticeship').ageSeconds/year;
   const recordAge=Math.max(apprenticeship,age-2),conditions=eraAt(s,seed,era,loc);
   const hours=historicalPracticeHours(recordAge-apprenticeship,conditions,actor.agency.personality.diligence);
   // Two actual local landmarks support a historical survey and passage;
   // their personal facts are learned only if the biography earns them.
   let route=null;
   if(spatial&&steep){
    const village=loc.slice(0,-5)+'-satellite';b.dimensionalAnchors={};
    for(const [i,place] of [loc,village].entries()){
     if(!s.world.entities[place])continue;
     const landmark=id+'-survey-anchor-'+(i+1),f='fact-'+landmark;
     b.entities[landmark]=entity('object','Survey landmark '+(i+1),'A stable local spatial reference available for actual attunement.',[link('entity',place)]);
     b.facts[f]=fact(landmark,'The surveyed position is a stable local lattice reference.');
     b.dimensionalAnchors[landmark]={law,location:place,fact:f};
    }
    route=historicalSpatialRoute({...s,dimensionalAnchors:{...s.dimensionalAnchors,...b.dimensionalAnchors}},loc);
   }
   const practice=steep?specialistStudy(s,system,profile,hours,focus,false,route):null;
   const native=steep?practice?.native:spatial?{attainment:2}:{stage:years>=15?3:2};
   const landmarks=native?.anchors??[];
   actor.knowledge.push(...landmarks.map(k=>(b.dimensionalAnchors?.[k]??s.dimensionalAnchors[k]).fact));
   const experience=!native?'began ordinary personal study alongside their apprenticeship':spatial?(native.attainment>=3?'attained Spatial Attainment '+native.attainment+' through earlier survey, personal lattice work and attunement to '+landmarks.map(k=>(b.entities[k]??s.world.entities[k]).name).join(' and '):native.attainment===2?'developed spatial orientation during earlier survey work, learning to sense and orient their own lattice':'awakened personal spatial perception during earlier survey work'):native.stage>=5?'attained Genesis Stage '+native.stage+' through earlier personal organ and biological architecture work':native.stage===4?'integrated personal tissue control through earlier Genesis work':native.stage===3?'developed cellular control through earlier personal Genesis practice':native.stage===2?'established personal Genesis attunement through earlier biological practice':'awakened personal Genesis perception through earlier biological practice';
   b.facts[key]=fact('person-'+id,name+' '+experience+'. They continue to develop their own capabilities; no authority over other people follows from this history.');
   actor.knowledge.push(key);actor.agency.shareable.push(key);
   b.backgrounds[id].events.push({fact:key,ageSeconds:(steep?recordAge:age-2)*year});b.backgrounds[id].events.sort((a,b)=>a.ageSeconds-b.ageSeconds);
   if(native)b.historicalAttainment={[id]:practice?specialistBiography(s,b,id,key,system,practice,profile,focus):{fact:key,native:{[system]:native}}};
  }
  if(system==='martial'){
   fromExisting(b,id,system,loc,'assess','assess',()=>true,99);
   for(const [j,subject] of ['flesh','tendon','bone','marrow','organ'].entries()){
    fromExisting(b,id,system,loc,'condition-'+subject,'condition',p=>p.subject===subject,90-j*2,true);
    fromExisting(b,id,system,loc,'prove-'+subject,'prove',p=>p.subject===subject,91-j*2);
   }
   fromExisting(b,id,system,loc,'awaken','awaken-vital',()=>true,98);
  }else if(system==='soul'){
   for(const [j,[kind,suffix,repeat]] of [['assess','assess',false],['awaken','awaken',false],['meditate','meditate',true],['study-perception','perception',true],['perceive','perceive',false],['fortify','fortify',false]].entries())fromExisting(b,id,system,loc,suffix,kind,()=>true,99-j*2,repeat);
  }else if(system==='arcane'){
   for(const [j,[kind,extra,repeat]] of [['ignite',{},false],['study-principle',{subject:'light',effort:1},true],['study-principle',{subject:'lance',effort:1},true],['weave-spell',{subject:'academy-luminous-lance'},false],['practice-spell',{subject:'academy-luminous-lance',effort:1},true],['prove-spell',{subject:'academy-luminous-lance'},false],['circulate',{effort:3},true]].entries())native(b,id,system,loc,'step-'+j,kind,extra,99-j*2,repeat);
  }else if(system==='runic'){
   for(const [j,subject] of ['structure-bind','light-illuminate'].entries())native(b,id,system,loc,'glyph-'+j,'study-glyph',{subject},99-j,true);
  }else if(system==='dimensional'){
   for(const [j,[kind,extra,repeat]] of [['assess',{},false],['awaken',{},false],['recover',{effort:6},true],['stabilize',{effort:6},true]].entries())native(b,id,system,loc,'step-'+j,kind,extra,99-j*2,repeat);
  }else if(system==='transmutation'){
   const market='market-'+id,item='genesis-nutrient-fruit',buy=id+'-buy-food';
   b.entities[market]=entity('market','Local Genesis supply','A finite stock of existing compatible nutrient material.',[link('entity',loc)]);
   b.accounts.push(market);b.stocks[market]={[item]:20+draw(21)};
   b.targets[buy]={location:loc,progress:0,goods:{kind:'buy',item,vendor:market,quantity:4,price:2,cost:0,seconds:60,dc:0,uses:10}};
   b.actors[id].agency.goals.push({id:'buy-nutrients',intent:'buy',targetId:buy,motive:'growth',priority:76,repeat:true,done:false,cooldown:86400});
   for(const [j,[kind,extra,repeat]] of [['assess',{},false],['nourish',{amount:4},true],['generate-charge',{amount:2},true],['regulate',{amount:2},true],['open-position',{subject:'cellular-axis'},false]].entries())native(b,id,system,loc,'step-'+j,kind,extra,99-j*2,repeat);
   const t=structuredClone(s.targets['genesis-perceive']);t.location=loc;t.context.actorId=id;b.targets[id+'-perceive']=t;
   b.actors[id].agency.goals.push({id:'perceive',intent:'attempt',targetId:id+'-perceive',motive:'growth',priority:98,repeat:false,done:false});
  }else if(system==='covenant'){
   const spirit='seeded-local-spirit',spiritEntity='spirit-'+spirit,info='fact-'+spirit,song='fact-'+spirit+'-memory',name=cast.draw(rng,loc)+' of the Crossing';
   person(b,{id:spirit,name,location:loc,age:48,story:name+' is a manifested local spirit with its own wishes and recollections. Earlier independent practice taught it to interpret crossing records; it is considering paid archive work with the local guild.',traits:traits(),job:career(job,[skill],0,2),share:[guildFact]});
   // The spirit knows a real open guild and the same finite archive work
   // as its mortal neighbour. It starts outside membership, with its own
   // ordinary savings goal; neither communion nor a pact is employment.
   b.actors[spirit].agency.livelihood={coinReserve:12,stock:{},opportunities:{[guild+'-join']:guildFact,[assignment]:guildFact}};
   b.entities[spiritEntity]=entity('spirit',name,'An independent spirit presence.',[link('actor',spirit),link('entity',loc)]);
   b.facts[info]=fact(spiritEntity,'An independent local presence. Awareness does not grant consent.');
   b.facts[song]=fact(spiritEntity,'A remembered encounter at the local crossing.');
   b.actors[spirit].knowledge.push(info,song);b.actors[spirit].agency.shareable.push(song);
   b.spirits={[spirit]:{fact:info,axis:1,nature:'rootwater'}};
   b.covenantEnroll[spirit]={law,talent:{group:'spiritual',disciplines:['covenant'],profile:aptitude(loc)},focus:'communication'};
   // The earlier acquaintance is a fact of these two new biographies.
   // A completed historical agreement is closed, never current consent.
   if(s.covenantLaws[law].studyRequirements){
    const actor=b.actors[id],other=b.actors[spirit],key='fact-'+id+'-native-history',apprenticeship=b.backgrounds[id].events.find(x=>x.fact==='fact-'+id+'-apprenticeship').ageSeconds/year;
    const recordAge=Math.max(apprenticeship,age-2),conditions=eraAt(s,seed,era,loc),hours=historicalPracticeHours(recordAge-apprenticeship,conditions,actor.agency.personality.diligence);
    // Mutual past cooperation is an independently authored relationship:
    // neither talent nor the practitioner's intention determines the spirit.
    const formerAgreement=actor.agency.personality.sociability>=45&&other.agency.personality.sociability>=45&&other.agency.personality.compassion>=45;
    // The existing local agreement can support a completed amendment
    // and a locally demonstrated coordinated art, but only if both
    // individuals' authored histories support continued cooperation.
    // No remote projection, embodiment or network is invented.
    const continued=formerAgreement&&actor.agency.personality.diligence>=55&&other.agency.personality.diligence>=55;
    const coordinated=continued&&other.agency.personality.caution>=40&&actor.agency.personality.sociability>=55;
    const ceiling=coordinated?7:continued?6:formerAgreement?5:3;
    const course=conventionalCovenantCurriculum(s,profile,focus,1,formerAgreement,continued).filter(x=>x.grade<=ceiling&&x.hours<=hours).at(-1);
    const attained=course?.grade??0;
    b.facts[key]=fact('person-'+id,actor.living.name+(attained?' attained Covenant Grade '+attained+' through earlier nexus practice and acquaintance with '+other.living.name+'.':' began personal Covenant studies alongside archive work.')+' No present cooperation is owed.');
    actor.knowledge.push(key);actor.agency.shareable.push(key);
    b.backgrounds[id].events.push({fact:key,ageSeconds:recordAge*year});b.backgrounds[id].events.sort((a,b)=>a.ageSeconds-b.ageSeconds);
    if(attained){
     actor.knowledge.push(info);const native={grade:attained,spirit,strain:0};
     if(attained>=2){actor.knowledge.push(song);native.communionFact=song;}
     b.historicalAttainment={[id]:{fact:key,native:{covenant:native}}};
     const applied=s.embodiedAscension&&earlierApplications('covenant',native,actor,hours-course.hours);
     if(applied)b.historicalAttainment[id].resourcePractice=applied;
     if(attained>=4){
      const pact=id+'-past-pact',f='fact-'+pact;
      b.entities[pact]=entity('covenant','Closed crossing agreement','An earlier mutually fulfilled agreement to interpret crossing records; neither party owes further service.',[link('actor',id),link('actor',spirit)]);
      b.facts[f]=fact(pact,'Both participants agreed to exchange and contribute resonance to interpret crossing records. They fulfilled their obligations and ended the agreement before the current story.');
      actor.knowledge.push(f);other.knowledge.push(f);native.completedPact=pact;
      b.covenantPacts={[pact]:{law,initiator:id,spirit,fact:f,duration:3600,terms:{initiator:3,spirit:3}}};
      if(attained>=6){
       native.completedMilestones={};
       const past={refinement:'Both participants proposed and accepted a specific extension to finish the archive interpretation. They sealed that amended agreement and later closed it.',coordination:'For a separately authorized local demonstration, both participants coordinated their resonance to identify a damaged crossing record without destroying it. They completed that shared technique and retained no continuing permission.'};
       for(const stage of (attained>=7?['refinement','coordination']:['refinement'])){
        const evidence=f+'-'+stage;b.facts[evidence]=fact(pact,past[stage]);
        actor.knowledge.push(evidence);other.knowledge.push(evidence);native.completedMilestones[stage]=evidence;
        actor.agency.shareable.push(evidence);other.agency.shareable.push(evidence);
       }
      }
      // The independent spirit had its own perception and resonance
      // before accepting the former agreement; no new live reserve.
      const spiritBio='fact-'+spirit+'-prior-perception';
      b.facts[spiritBio]=fact('person-'+spirit,other.living.name+' established independent spiritual perception before agreeing to the former archive cooperation.');
      other.knowledge.push(spiritBio);other.agency.shareable.push(spiritBio);
      b.backgrounds[spirit].events.push({fact:spiritBio,ageSeconds:46*year});b.backgrounds[spirit].events.sort((a,b)=>a.ageSeconds-b.ageSeconds);
      b.historicalAttainment[spirit]={fact:spiritBio,native:{covenant:{grade:1,spirit,strain:0}}};
      priorHarmony(s,b,id);
     }
    }
   }
   native(b,id,system,loc,'perceive','perceive-spirit',{subject:spirit},99);
   native(b,spirit,system,loc,'perceive','perceive-spirit',{subject:spirit},99);
   installSpiritLineage(b,{actor:spirit,law,place:loc,nature:b.spirits[spirit].nature,seed:(seed^0x581b22c3)>>>0});
   native(b,spirit,system,loc,'offer','offer-communion',{subject:id,fact:song},98,true);
   native(b,id,system,loc,'receive','receive-communion',{subject:spirit},98);
   native(b,id,system,loc,'study','study',{subject:'communication',effort:6},90,true);
   native(b,id,system,loc,'resonate','resonate',{amount:2},89,true);
   native(b,id,system,loc,'regulate','regulate',{amount:2},88,true);
  }
  out.push(b);
 }
 // New traditional divine inhabitants are genuinely separate from mortal
 // ancestry. No historical ascension or family relationship is fabricated.
 // The existing divine tradition authoring owns both sides of the relation.
 const sacredTowns=Object.keys(era?.localEras??{}).length?towns.filter(loc=>eraAt(s,seed,era,loc)?.culture==='divine'):[];
 const expanded=era?.culture==='divine'||sacredTowns.length>0;
 for(let j=0;j<(expanded?3:1);j++){
 const loc=sacredTowns.length?sacredTowns[j%sacredTowns.length]:towns[draw(towns.length)],slug=j?'seeded-tradition-'+(j+1):'seeded-tradition',org='power-'+slug,god='deity-'+slug,leader=org+'-leader',worker=org+'-worker',b=batch(),[race,subtype]=j?races[draw(races.length)]:origin(),age=racialAdultYears({race})+6+draw(25),[name,aspect,concept,custodian]=[
  ['Elariseth','Safe crossings and returning travellers','crossings','Aven of the Threshold'],
  ['Veylora','Remembrance and careful stewardship','remembrance','Iren of the Quiet Archive'],
  ['Mareth','Hearths and winter provisions','provision','Saren of the Granary']
 ][expanded?j:draw(3)];
 b.entities[org]=entity('organisation',name+' Fellowship','An independent mortal tradition whose members decide whether to recognise patronage.',[link('entity',loc)]);
 b.facts['fact-'+org]=fact(org,'A voluntary tradition associated with '+aspect+'. Its proposed patronage grants no automatic blessings.');
 const headName=cast.draw(rng,loc),workerName=cast.draw(rng,loc),bio=person(b,{id:leader,name:headName,location:loc,age:38+draw(10),story:headName+' maintains the fellowship and evaluates proposed divine ties.',traits:traits(),job:career('ritual-service',['ritual'],7,8),org,share:['fact-'+org]});
 const workerBio=person(b,{id:worker,name:workerName,location:loc,age,race,subtype,story:workerName+' studies sacred rites and independently chooses whether to profess faith.',traits:traits(),job:career('ritual-service',['ritual'],2,3),org,share:['fact-'+org]});
 const motivation=history(b,worker,loc,workerBio,'ritual-service',age);
 const assignment=worker+'-livelihood';work(b,assignment,loc,org,'ritual-service','ritual',['member']);
 b.actors[worker].agency.goals.push({id:'earn-livelihood',intent:'work',targetId:assignment,motive:motivation.motive,priority:motivation.priority,repeat:true,done:false,cooldown:86400});
 b.accounts.push(org);b.stocks[org]={};b.organisations[org]=institution(leaderRoles('Fellowship steward','Attendant'),[[leader,'leader'],[worker,'member']]);b.organisations[org].open=true;b.organisations[org].entryFact='fact-'+org;
 const divineProfile=aptitude(loc),mysticProfile=aptitude(loc),steep=s.mysticismLaws?.['foundation-mysticism']?.liturgyRequirements?.[0]>=3600;
 attachDivineTradition(b,[slug,'unused'],h,{location:loc,tradition:[name,aspect,concept,custodian,divineProfile],focus:'legacy',mysticProfile,...(steep?{progressionDifficulty:'high'}:{})});
 if(steep){
  const actor=b.actors[worker],deity=b.actors[god],site='sacred-site-'+slug,siteFact='fact-'+site;
  const apprenticeship=b.backgrounds[worker].events.find(x=>x.fact==='fact-'+worker+'-apprenticeship').ageSeconds/year;
  const recordAge=Math.max(apprenticeship,age-2),conditions=eraAt(s,seed,era,loc);
  const hours=historicalPracticeHours(recordAge-apprenticeship,conditions,actor.agency.personality.diligence);
  // Author closed historical rites only for a plausible independently
  // willing practitioner and patron. Study by itself confers no assent.
  const formerCommunion=actor.agency.personality.sociability>=45&&actor.agency.personality.diligence>=45&&deity.agency.personality.compassion>=55;
  const formerBenediction=formerCommunion&&actor.agency.personality.diligence>=60&&deity.agency.personality.caution<=70;
  const ceiling=formerBenediction?3:formerCommunion?2:0;
  // Include the actual 30-second petition, response and completed rite
  // in addition to personal liturgy. No current blessing is authored.
  const riteHours=x=>x.hours+({1:90,2:120,3:210}[x.consecration])/3600;
  const course=conventionalMysticismCurriculum(s,mysticProfile,'liturgy').filter(x=>x.consecration<=ceiling&&riteHours(x)<=hours).at(-1);
  const attained=course?.consecration??0;
  if(attained){
   const key='fact-'+worker+'-native-history';
   b.facts[key]=fact('person-'+worker,workerName+' and '+name+' previously agreed to and completed communion.'+(attained>=2?' The practitioner subsequently consecrated their own vessel.':'')+(attained>=3?' The deity later answered a separate petition for a benediction, which was used and exhausted.':'')+' These past rites impose no present duty, permission or blessing.');
   actor.knowledge.push(key);actor.agency.shareable.push(key);deity.knowledge.push(key);deity.agency.shareable.push(key);
   b.backgrounds[worker].events.push({fact:key,ageSeconds:recordAge*year});b.backgrounds[worker].events.sort((a,b)=>a.ageSeconds-b.ageSeconds);
   const native={consecration:attained,site};
   b.historicalAttainment={[worker]:{fact:key,native:{mysticism:native}}};
   const applied=s.embodiedAscension&&earlierApplications('mysticism',native,actor,hours-riteHours(course));
   if(applied)b.historicalAttainment[worker].resourcePractice=applied;
  }
 }
 b.inheritanceGenerate={[worker]:[nativePool('mysticism')],[god]:[nativePool('godhood')]};
 // Separate public actions fit the existing atomic registration limit;
 // no NPC goals reference these optional player-facing targets yet.
 const publicTargets={
  [slug+'-notice']:{location:loc,progress:0,context:{publicNotice:true,description:'Read the fellowship charter',dc:1,cost:0,seconds:60,uses:1,requiresKnowledge:[],successFacts:['fact-'+org]}},
  [slug+'-join']:{location:loc,progress:0,organisation:{id:org,kind:'join',seconds:120,cost:0,uses:30}}
 };
 for(const id of ['read-'+god,'read-sacred-site-'+slug,slug+'-assess-sacred',slug+'-prepare-rite',slug+'-petition-benediction',slug+'-benediction']){
  publicTargets[id]=b.targets[id];delete b.targets[id];
 }
 out.push(b,{targets:publicTargets});
 }
 return out;
}

// Ordinary local commissions are disclosed by the existing guild charter,
// not a new career or an automatic grant of reserves. Select an actual
// established practitioner for each available service. Work which needs a
// live artifact or another participant's permission is not pre-authorized.
export function seededNativeCommissions(s){
 const facts={},targets={},entities={},runicSites={},accounts=[],stocks={};
 const candidates=Object.keys(s.actors).filter(id=>id.startsWith('seeded-native-')||id.startsWith('era-master-')||id.startsWith('power-seeded-tradition')&&id.endsWith('-worker'));
 for(const system of ['arcane','soul','dimensional','transmutation','martial','runic','mysticism']){
  for(const id of candidates){
   const actor=s.actors[id],location=actor.location;
   const duty=actor.agency.goals.find(g=>g.intent==='work'&&s.targets[g.targetId]?.profession);
   const guild=s.targets[duty?.targetId]?.profession?.employer,org=s.organisations[guild],notice=org?.entryFact??'fact-'+guild;
   if(!org?.members[id]||!actor.knowledge.includes(notice)||!s.world.facts[notice]||s.economy.balances[guild]<3)continue;
   let application,description,outcome,seconds=30,knowledge=[notice],preparation;
   if(system==='arcane'&&s.arcane[id]){
    const spell=Object.entries(arcaneView(s,id).arcane.spells).find(([k,v])=>v.proven&&!s.arcaneSpells[k].sustained&&v.applications.some(x=>['heat','illuminate'].includes(x)));
    if(spell){
     const mode=spell[1].applications.includes('heat')?'heat':'illuminate';
     application={arcaneUse:{spell:spell[0],application:mode}};
     seconds=Math.max(seconds,s.arcaneSpells[spell[0]].seconds);
     description=mode==='heat'?'Apply controlled heat to a guild workshop test piece.':'Illuminate the guild archive for a supervised inspection.';
     outcome=mode==='heat'?'The guild workshop test piece has undergone its controlled heating inspection.':'The guild archive illumination inspection has been completed.';
    }
   }else if(system==='soul'&&s.souls[id]?.proofs.length>=2){
    application={soulAccess:{law:s.souls[id].law,minimum:2,su:2}};
    description='Conduct the guild’s spiritual examination of its local records.';
    outcome='The requested spiritual examination of the guild records has been completed.';
   }else if(system==='dimensional'&&s.dimensional[id]?.proofs.length>=4){
    const m=s.dimensional[id],anchor=m.anchors.find(k=>s.dimensionalAnchors[k]?.location===location&&actor.knowledge.includes(s.dimensionalAnchors[k].fact));
    if(anchor){
     application={dimensionalUse:{law:m.law,application:'weave',anchor}};knowledge.push(s.dimensionalAnchors[anchor].fact);
     description='Weave a controlled spatial reference at the guild’s known survey landmark.';
     outcome='The guild landmark has undergone its local spatial weaving survey.';
    }
   }else if(system==='martial'&&s.martial[id]?.awake){
    const m=s.martial[id],art=Object.entries(m.depth?.techniques??{}).find(([k,v])=>{
     const tech=s.martialTechniques[k];return v.proven&&tech?.law===m.law&&!tech.personalBlade&&(!tech.knowledge||actor.knowledge.includes(tech.knowledge))&&tech.applications.includes('reinforcement');
    });
    if(art){
     application={martialUse:{law:m.law,technique:art[0],application:'reinforcement'}};
     description='Demonstrate the learned reinforcement technique for the guild’s load-handling competency inspection.';
     outcome='The guild has recorded completion of the practical reinforcement inspection.';
    }
   }else if(system==='runic'&&s.runic[id]){
    const m=s.runic[id],patterns=runicView(s,id).runic.patterns;
    // Prior Order and learned diagrams do not imply a present artifact.
    // Start from an actual mastered ordinary non-core heating pattern.
    const selected=Object.entries(patterns).find(([k,v])=>v.practice===v.requiredPractice&&v.applications.includes('warm')&&!s.runicPatterns[k].core&&!s.runicPatterns[k].personal&&s.goods?.items[s.runicPatterns[k].material]&&(!s.runicPatterns[k].manual||actor.knowledge.includes(s.runicPatterns[k].manual)));
    if(selected){
     const pattern=selected[0],material=s.runicPatterns[pattern].material,site='guild-runic-workpiece',vendor='guild-runic-material-supply';
     application={runicUse:{site,application:'warm'}};
     description='Activate the newly inscribed warming workpiece for the guild’s inspection.';
     outcome='The guild has witnessed a functioning warming inscription.';
     preparation={site,vendor,pattern,material,law:m.law};
    }
   }else if(system==='mysticism'&&s.mysticism[id]?.proofs.length>=2){
    const m=s.mysticism[id],entry=Object.entries(s.mysticismSites).find(([k,v])=>v.law===m.law&&v.patron===m.patron&&v.location===location&&actor.knowledge.includes(v.fact));
    if(entry){
     const [site,shrine]=entry;
     application={mysticismUse:{law:m.law,site}};
     knowledge.push(shrine.fact);
     description='Perform the fellowship’s sacred observation using an independently granted benediction.';
     outcome='The fellowship has recorded completion of the sacred observation.';
     seconds=5;
     preparation={sacred:true,site,law:m.law,patron:shrine.patron};
    }
   }else if(system==='transmutation'&&s.transmutation[id]?.proofs.length>=3){
    application={transmutationUse:{law:s.transmutation[id].law,application:'cellular'}};
    description='Demonstrate controlled cellular regulation for the guild’s biological inspection.';
    outcome='The guild has recorded completion of the requested cellular regulation demonstration.';
   }
   if(!application)continue;
   const target='guild-native-commission-'+system,result='fact-'+target,offer='fact-'+target+'-offer';
   // A specific offered assignment is disclosed to its named recipient
   // during world registration, independently of the public guild charter.
   facts[offer]={entityId:guild,text:description+' The guild offers three copper for successful completion.',kind:'fact',discovery:'narrative'};
   knowledge.push(offer);
   if(preparation?.sacred){
    const {site,law,patron}=preparation;
    // Separate response knowledge. The addressed patron can choose whether
    // to respond; a commission never creates an approved petition.
    const response=offer+'-response';
    facts[response]={entityId:site,text:'The fellowship invites the patron to consider a new benediction petition from '+actor.living.name+'. No response is owed.',kind:'fact',discovery:'narrative'};
    const opportunity=(priority,notice=offer,motive='duty',uses=1)=>({intent:'cultivate-mysticism',motive,priority,knowledge:notice,opensAt:s.time,closesAt:s.time+30*86400,uses});
    const rite=(key,kind,extra,priority,loc=location,notice=offer,motive='duty',uses=1)=>targets['guild-sacred-prep-'+key]={location:loc,progress:0,mysticism:{law,site,kind,seconds:Math.max(5,extra.amount??1),dc:1,...extra},opportunity:opportunity(priority,notice,motive,uses)};
    rite('charge','prepare-rite',{amount:6},82,location,offer,'duty',3);
    rite('petition','petition',{purpose:'benediction'},90);
    rite('answer','answer',{subject:id},85,s.actors[patron].location,response,'aid');
    rite('blessing','benediction',{},95);
   }else if(preparation){
    const {site,vendor,pattern,material,law}=preparation;
    entities[site]={kind:'object',name:'Guild warming workpiece',summary:'An empty local substrate station for a contracted inscription.',links:[{kind:'entity',id:location},{kind:'entity',id:guild}]};
    entities[vendor]={kind:'shop',name:'Guild inscription supplier',summary:'A local supplier with two ordinary inscription materials available.',links:[{kind:'entity',id:location},{kind:'entity',id:guild}]};
    runicSites[site]={location,pattern};accounts.push(vendor);stocks[vendor]={[material]:2};
    const opportunity=(intent,priority)=>({intent,motive:'duty',priority,knowledge:offer,opensAt:s.time,closesAt:s.time+30*86400,uses:1});
    targets['guild-runic-prep-purchase']={location,progress:0,goods:{kind:'buy',item:material,vendor,quantity:2,price:1,cost:0,seconds:60,dc:0,uses:1},opportunity:opportunity('buy',78)};
    targets['guild-runic-prep-inscribe']={location,progress:0,runic:{law,kind:'inscribe',subject:site,seconds:120,dc:8},opportunity:opportunity('cultivate-runic',82)};
   }
   facts[result]={entityId:guild,text:outcome,kind:'fact',discovery:'resolved'};
   targets[target]={location,progress:0,context:{actorId:id,description,dc:8,cost:0,seconds,uses:1,requiresKnowledge:[...new Set(knowledge)],successFacts:[result],reward:{payer:guild,coins:3}},opportunity:{intent:'attempt',motive:'duty',priority:85,knowledge:offer,opensAt:s.time,closesAt:s.time+30*86400,uses:1},affiliation:{id:guild,roles:[org.members[id].role],standing:1},...application};
   break;
  }
 }
 return {facts,targets,entities,runicSites,accounts,stocks};
}
