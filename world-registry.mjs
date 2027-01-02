import {growthView,validateLearning} from './growth.mjs';
import {nativeOpportunity} from './native-opportunities.mjs';
import {scenePortrayal,focusedPortrayal,validateReactions,witnessedFact} from './npc-portrayal.mjs';
import {validatePersonalNames,checkNameRegistration} from './family-names.mjs';
import {registerFortunes,wealthContext} from './economic-history.mjs';
import {nativeQuote} from './native-economy.mjs';
import {storyHints,worldbuildingContext} from './contextual-world.mjs';
import {validateRanking} from './ranking-lists.mjs';
import {validateIdentity} from './story-subjects.mjs';
import {validPublicDate} from './public-life.mjs';
import {eraContext,developmentEra} from './era-context.mjs';
import {validateAetherWork} from './aether-works.mjs';
import {architectureView} from './architecture.mjs';
import {facilityOwner} from './facility-title.mjs';
import {spendEquipmentWear} from './crafted-equipment.mjs';
import {effectiveFacilityProperty} from './material-creation.mjs';
import {companyProfile} from './company-practice.mjs';
import {practiceContexts} from './practice-context.mjs';
import {resourceSkills,resourceHistory} from './resource-mastery.mjs';
import {resourcePracticeBudget} from './resource-biography.mjs';
import {resourceView} from './technique-requirements.mjs';
import {localSource} from './world-source.mjs';
import {privateDirection} from './personal-pursuits.mjs';
import {registerCommunities} from './community-rolls.mjs';
import {populationSurvey} from './population-survey.mjs';
import {livingHistory} from './living-history.mjs';
import {validateLegacyRecords,registerLegacyRecords,legacySurvey} from './legacy-records.mjs';
import {warHistory} from './historical-wars.mjs';
import {validateChronicles,registerChronicles,nationalSurvey} from './national-chronicles.mjs';
import {validateHomelands,registerHomelands,homelandMap} from './homeland-registry.mjs';
import {civilisationContext} from './civilisation.mjs';
import {faithContext} from './faith.mjs';
import {seedProposal} from './seed-proposal.mjs';
import {otherworldOrigin} from './otherworld-origins.mjs';
import {otherworldArrival} from './otherworld-arrival.mjs';
import {otherworldEncounters} from './otherworld-exchanges.mjs';
import {otherworldDecision} from './otherworld-society.mjs';
import {beastDevelopment} from './beast-advancement.mjs';
import {registerGeopolitics} from './geopolitics.mjs';
import {registerConquest} from './conquest.mjs';
import {registerDefence} from './territorial-defence.mjs';
import {registerDiplomacy} from './sovereign-diplomacy.mjs';
import {registerGovernment} from './court-government.mjs';
import {registerEstates} from './estate-charters.mjs';
import {installEstateSuccession} from './politics.mjs';
import {installDevelopment,settlementProfile} from './settlement-development.mjs';
import {registerGeography,jurisdictionAt} from './political-geography.mjs';
import {installPolitics} from './political-economy.mjs';
import {installMobility} from './economic-mobility.mjs';
import {expandVentures,installVentures} from './enterprise-ventures.mjs';
import {installCareers} from './career-mobility.mjs';
import {installProcurement} from './production-networks.mjs';
import {installNetworks} from './standing-production.mjs';
import {installGovernance,governed} from './business-resolution.mjs';
import {installTestaments} from './testament-options.mjs';
import {installEnterprises} from './enterprise-finance.mjs';
import {installProduction} from './business-production.mjs';
import {installRoutes} from './commercial-freight.mjs';
import {installCirculation} from './economic-circulation.mjs';
import {previewAppraisal} from './creation-grades.mjs';
import {sceneMemory,gmGuide,narrationGrounding,subjectTerms} from './scene-memory.mjs';
import {localFantasy} from './lived-world.mjs';
import {culturalRecord,localTraditions,culturalVoices} from './cultural-life.mjs';
import {combatDirection,combatPassages} from './combat-timing.mjs';
import {targetEntries,targetValues,targetsAt} from './validation-targets.mjs';
import {validStage,stageReached,validFormList} from './personal-manifestations.mjs';
import {archiveRights,validArchiveTask,validReference,distinctReferences} from './manifestation-archive.mjs';
import {ordinaryHuman} from './living-actor.mjs';
import {validateAgency} from './npc-agency.mjs';
import {validateMethod,validateMethodCheck} from './authored-methods.mjs';
import {prepareCheck,rehearsalBasis,prepareRehearsal,validateRoutine,validateCheck,validateCheckProfiles,ordinarySkillView,skillContext} from './contextual-checks.mjs';
import {commissionedNative} from './native-commission.mjs';
import {attitudes,audienceReputationView} from './audience-reputation.mjs';
export {audienceReputationView};
import {registerPresentations,validatePresentations,presentationView} from './character-presentation.mjs';
import {registerCreatureTerritories} from './creature-territory.mjs';
import {registerWarfare} from './warfare.mjs';
import {nativeAchievement} from './military-strategy.mjs';
import {sharedCivicOrder,finiteCivicConvoy} from './civilian-economy.mjs';
import {registerPatronage} from './patronage.mjs';
import {registerGodhood,godhoodView} from './godhood.mjs';
import {registerMysticism,mysticismView} from './mysticism.mjs';
import {registerCovenant,covenantView} from './covenant.mjs';
import {repeatableGuardian} from './covenant-middle.mjs';
import {registerTransmutation,transmutationView} from './transmutation.mjs';
import {registerDimensional,dimensionalView} from './dimensional.mjs';
import {canCrossRift} from './rift-window.mjs';
import {validateEmergences} from './rift-emergence.mjs';
import {registerRunic,runicView} from './runic.mjs';
import {registerArcane,arcaneView} from './arcane.mjs';
import {registerSoul,soulView} from './soul.mjs';
import {equipmentView} from './crafted-equipment.mjs';
import {registerInheritance,validateInheritance,inheritanceView} from './inheritance.mjs';
import {inheritanceTrainingTargets} from './inheritance-training.mjs';
import {registerSupremeBirths,validateSupremeBirths} from './supreme-birth.mjs';
import {registerHigh} from './martial-high.mjs';
import {registerTechniques} from './martial-depth.mjs';
import {registerMartial,martialView} from './martial.mjs';
import {registerImmersion,localCalendarDate} from './immersion.mjs';
import {registerBackgrounds} from './character-history.mjs';
import {registerDivinities} from './divine-identity.mjs';
import {registerLifecycles,deceased,prepareLifecycleBirthdays,completeBirthdays,birthDate} from './lifecycle.mjs';
import {populationCanConverse} from './population.mjs';
import {ancestralDevelopment} from './ancestral-development.mjs';
import {cultureContext,cultureEncounter,culturePractice,cultureLesson,validateCultureLesson,cultureLessonBarrier,applyCultureLesson} from './people-cultures.mjs';
import {patternPracticeRequired} from './runic-refinement.mjs';
import {embodiedCapability,intrinsicDurability} from './native-durability.mjs';
import {personalManifestations} from './personal-manifestations.mjs';
import {biologicalBeast,evolutionView} from './biological-evolution.mjs';
import {divineSeed,seedProfile,personalPaths} from './people-origins.mjs';
import {unpersonified,raceOf,naturalCapabilities,peopleProfile,beastAncestry,raceView} from './species.mjs';
import {registerFamilies,restrictedTitle} from './families.mjs';
import {expandHistoricalHousehold} from './contextual-household.mjs';
import {registerOrganisations,validateOrganisationFounders} from './organisations.mjs';
import {registerCircleContests} from './academy-circle-contests.mjs';
import {registerSponsorships} from './academy-sponsorship.mjs';
import {registerArenaMatches} from './academy-arena.mjs';
import {registerEvents} from './world-events.mjs';
import {registerJustice,sharedJusticeKinds,judicialNotice,validJudicialSighting} from './justice.mjs';
import {registerGoods,applyRecipeBatch,preparePracticeBatch,applyPracticeBatch} from './goods.mjs';
import {masteryPoints} from './martial-mastery.mjs';
import {skillDegree,validateCredential,hasCredential,validLanguageRequirement,languageReady,validResearchPractice,prepareResearchPractice,applyResearchPractice} from './professions.mjs';
import {repeatableBeastManifestation} from './beast-utility.mjs';
import {registerRegionalLocations,regionAt} from './world-scope.mjs';
// GM authors world definitions; only the shared resolver commits consequential actions.
const rec=x=>x!==null&&typeof x==='object'&&!Array.isArray(x)&&[Object.prototype,null].includes(Object.getPrototypeOf(x));
const id=x=>typeof x==='string'&&/^[a-zA-Z0-9_-]{1,80}$/.test(x)&&!['__proto__','constructor','prototype'].includes(x);
const factId=x=>id(x)&&x.startsWith('fact-')&&x.length>5;
const text=x=>typeof x==='string'&&x.trim().length>0;
const uint=x=>Number.isSafeInteger(x)&&x>=0;
const own=(o,k)=>!!o&&Object.hasOwn(o,k);
const only=(o,keys)=>rec(o)&&Object.keys(o).every(k=>keys.includes(k));
const list=(xs,check)=>Array.isArray(xs)&&xs.every(check)&&new Set(xs).size===xs.length;
const json=(x,d=0)=>d<=30&&(x===null||typeof x==='string'||typeof x==='boolean'||typeof x==='number'&&Number.isFinite(x)||Array.isArray(x)&&x.every(v=>json(v,d+1))||rec(x)&&Object.entries(x).every(([k,v])=>!['__proto__','constructor','prototype'].includes(k)&&json(v,d+1)));
export const emptyWorld=gm=>({gm,entities:{},facts:{}});
export const gmAuthorized=(s,principal)=>id(principal)&&s.world?.gm===principal;
const catalog=(s,kind)=>({entity:s.world?.entities,actor:s.actors,target:s.targets,profession:s.economy?.professions})[kind];
function linkExists(s,l){return only(l,['kind','id'])&&['entity','actor','target','profession'].includes(l.kind)&&id(l.id)&&own(catalog(s,l.kind),l.id);}
// Exceptional skill attainment is a resolved world fact tied to an actual
// personal feat. Cultural recognition is a separate narrative world fact.
function skillReady(s,x){
 const a=s.actors[x.actor];
 if(x.profession!==undefined)return a?.career?.[x.profession]?.skills.includes(x.skill)&&skillDegree(a.career[x.profession].mastery?.[x.skill]??10)?.name==='Pinnacle';
 return masteryPoints(s.martial?.[x.actor]?.appliedMastery?.[x.technique]?.[x.application])>=60;
}
function earnedSkill(s,id){
 const x=s.world?.facts[id]?.skillAttainment;
 if(!x||s.targets[x.target]?.progress!==1)return false;
 return Object.values(s.history).some(h=>{const r=h.result,v=r?.discovery?.skillAttainment;return r?.success===true&&v?.fact===id&&v.actor===x.actor&&v.target===x.target;});
}
function validateSkillFact(s,k,f){
 if(own(f,'skillAttainment')){
  const x=f.skillAttainment,t=s.targets[x?.target],c=t?.context;
  const ordinary=own(x,'profession'),native=own(x,'technique');
  if(f.kind!=='fact'||f.discovery!=='resolved'||own(f,'epithet')||!only(x,['actor','target','skill','profession','technique','application','witnesses'])||!id(x.actor)||!s.actors[x.actor]?.living||!id(x.target)||!id(x.skill)||ordinary===native||c?.actorId!==x.actor||!c.successFacts.includes(k)||c.sharedSurvey||c.sharedJustice||c.publicNotice||t.combat?.repeatable||targetValues(s).some(v=>v!==t&&v.context?.successFacts.includes(k))||Object.keys(s.world.facts).some(id=>id!==k&&s.world.facts[id].skillAttainment?.target===x.target)||x.witnesses!==undefined&&(!list(x.witnesses,id)||x.witnesses.length>16||x.witnesses.some(a=>a===x.actor||!s.actors[a]?.agency)))throw Error('invalid exceptional skill feat');
  if(ordinary?(!s.economy?.professions[x.profession]?.skills.includes(x.skill)||own(x,'application')):(!s.martialTechniques?.[x.technique]?.applications.includes(x.application)||t.martialUse?.technique!==x.technique||t.martialUse.application!==x.application||x.skill!==x.technique))throw Error('invalid exceptional skill discipline');
  if(t.progress>0&&!earnedSkill(s,k))throw Error('invalid exceptional skill evidence');
 }
 if(own(f,'epithet')){
  const x=f.epithet,achievement=s.world.facts[x?.attainment]?.skillAttainment;
  if(f.kind!=='fact'||f.discovery!=='narrative'||!only(x,['attainment','title','community','recognizer'])||!achievement||!earnedSkill(s,x.attainment)||!text(x.title)||x.title.length>120||!own(s.world.entities,x.community)||x.recognizer===achievement.actor||!s.actors[x.recognizer]?.agency||!s.actors[x.recognizer].knowledge.includes(x.attainment)||!s.world.entities[f.entityId].links.some(l=>l.kind==='actor'&&l.id===achievement.actor))throw Error('invalid cultural skill recognition');
 }
}
function skillFeat(s,t){
 return t.context?.successFacts.map(k=>[k,s.world.facts[k]?.skillAttainment]).find(([,x])=>x);
}
export function skillRecognitionView(s,actorId){
 const a=s.actors[actorId],attainments=[],epithets=[];
 for(const k of a.knowledge){
  const f=s.world?.facts[k],x=f?.skillAttainment,y=f?.epithet;
  if(x?.actor===actorId&&earnedSkill(s,k))attainments.push({fact:k,skill:x.skill,...(x.profession?{profession:x.profession}:{technique:x.technique,application:x.application})});
  if(y){const achievement=s.world.facts[y.attainment].skillAttainment;epithets.push({fact:k,actor:achievement.actor,skill:achievement.skill,title:y.title,community:s.world.entities[y.community].name});}
 }
 return {...(attainments.length?{skillAttainments:attainments}:{}),...(epithets.length?{skillEpithets:epithets}:{})};
}
function validatePassage(s,k,f){
 const p=f.passage,e=s.world.entities[f.entityId];
 if(!only(f,['entityId','text','kind','discovery','revision','passage'])||f.discovery!=='narrative'||
    !only(p,['number','leaves','title','kind','buildsOn','location'])||
    !uint(p.number)||p.number<1||p.number>32||k!=='fact-'+f.entityId+'-part-'+p.number||
    !uint(p.leaves)||p.leaves<Math.ceil(f.text.length/800)||p.leaves>1440||
    !text(p.title)||p.title.length>80||!['record','instruction','observation','experiment','hypothesis','question'].includes(p.kind)||
    own(p,'buildsOn')&&(!list(p.buildsOn,v=>uint(v)&&v>0&&v<p.number)||!p.buildsOn.length)||
    e.revision!==f.revision||!['desk-draft','shelf-work'].includes(e.kind)||
    (e.kind==='shelf-work'?!id(p.location):own(p,'location')||e.links.length!==1||e.links[0].kind!=='actor'))
  throw Error('invalid manuscript passage');
 if(p.number>1){
  const prior=s.world.facts['fact-'+f.entityId+'-part-'+(p.number-1)]?.passage;
  if(!prior||prior.location!==p.location)throw Error('invalid manuscript order');
 }
}
export function validateRegistry(s){
 validateHomelands(s);
 validateChronicles(s);
 validateLegacyRecords(s);
 validateSupremeBirths(s);validateInheritance(s);validatePresentations(s);
 if(!own(s,'world')){if(own(s,'checkProfiles')||targetValues(s).some(t=>own(t,'context')))throw Error('context requires GM world');return 0;}
 const w=s.world;
 if(!only(w,['gm','entities','facts'])||!id(w.gm)||!rec(w.entities)||!rec(w.facts)||Object.values(s.actors).some(a=>a.controller===w.gm))throw Error('invalid GM world authority');
 for(const [k,e] of Object.entries(w.entities)){
  if(!id(k)||!only(e,['kind','name','summary','links','revision'])||!id(e.kind)||!text(e.name)||!text(e.summary)||!uint(e.revision)||e.revision>s.revision||!Array.isArray(e.links)||!e.links.every(l=>linkExists(s,l))||new Set(e.links.map(l=>JSON.stringify([l.kind,l.id]))).size!==e.links.length)throw Error('invalid world entity');
  if(e.kind==='identity-record')validateIdentity(s,k,e);
 }
 const appraisals=new Set(),rankings=new Set();
 for(const [k,f] of Object.entries(w.facts)){
  if(own(f,'ranking'))validateRanking(s,f,rankings);
  if(own(f,'publicDate')&&!validPublicDate(s,f))throw Error('invalid public date');
  if(!factId(k)||!only(f,['entityId','text','kind','discovery','revision','sceneAt','publicDate','ranking','method','finding','creationAppraisal','skillAttainment','epithet','nativeAchievement','audienceReputation','judicialNotice','judicialSighting','passage','names','reactions','learning'])||!id(f.entityId)||!own(w.entities,f.entityId)||!text(f.text)||!['fact','rumour','belief'].includes(f.kind)||!['narrative','resolved'].includes(f.discovery)||!uint(f.revision)||f.revision>s.revision)throw Error('invalid world fact');
  if(own(f,'learning'))validateLearning(s,f,k);
  if(own(f,'passage'))validatePassage(s,k,f);
  if(own(f,'names'))validatePersonalNames(s,f);
  if(own(f,'reactions'))validateReactions(s,f);
  if(own(f,'sceneAt')&&(!only(f,['entityId','text','kind','discovery','revision','sceneAt','names','reactions','learning'])||
     f.kind!=='fact'||f.discovery!=='narrative'||!uint(f.sceneAt)||f.sceneAt>s.time))
   throw Error('invalid scene observation');
  if(own(f,'creationAppraisal')){
   const x=f.creationAppraisal;
   if(!only(f,['entityId','text','kind','discovery','revision','creationAppraisal'])||
      f.kind!=='fact'||f.discovery!=='narrative')throw Error('invalid appraisal fact');
   previewAppraisal(s,x,f.revision);
   const subject=JSON.stringify([f.revision,x.item,x.design,x.work]);
   if(appraisals.has(subject))throw Error('ambiguous creation appraisal');
   appraisals.add(subject);
  }
  if(own(f,'finding')){
   const x=f.finding;
   if(!only(f,['entityId','text','kind','discovery','revision','finding'])||f.kind!=='fact'||f.discovery!=='resolved'||
      !only(x,['claim','verdict'])||!factId(x.claim)||!own(w.facts,x.claim)||w.facts[x.claim].revision>=f.revision||
      !['supports','refutes'].includes(x.verdict))throw Error('invalid research finding');
  }
  if(own(f,'method')){
   if(!only(f,['entityId','text','kind','discovery','revision','method']))throw Error('mixed method evidence');
   validateMethod(s,f);
  }
  if(own(f,'audienceReputation')){
   const x=f.audienceReputation;
   if(!only(x,['actor','audience','attitude'])||!id(x.actor)||!own(s.actors,x.actor)||!id(x.audience)||!own(w.entities,x.audience)||!own(attitudes,x.attitude)||!w.entities[f.entityId].links.some(l=>l.kind==='actor'&&l.id===x.actor)||f.discovery!=='narrative'||own(f,'skillAttainment')||own(f,'epithet')||own(f,'nativeAchievement')||own(f,'judicialNotice'))throw Error('invalid audience reputation');
  }
  if(own(f,'judicialSighting')&&(!validJudicialSighting(s,f)||['skillAttainment','epithet','nativeAchievement','audienceReputation','judicialNotice'].some(k=>own(f,k))))throw Error('invalid judicial sighting');
  if(own(f,'judicialNotice')){
   if(!judicialNotice(s,f)||f.kind!=='fact'||f.discovery!=='narrative'||own(f,'skillAttainment')||own(f,'epithet')||own(f,'nativeAchievement')||own(f,'audienceReputation'))throw Error('invalid judicial notice');
  }
  if(own(f,'skillAttainment')||own(f,'epithet'))validateSkillFact(s,k,f);
  if(own(f,'nativeAchievement')){
   const x=nativeAchievement(s,f);
   if(f.kind!=='fact'||f.discovery!=='narrative'||own(f,'skillAttainment')||own(f,'epithet')||!only(f.nativeAchievement,['receipt'])||!id(f.nativeAchievement.receipt)||!x||!w.entities[f.entityId].links.some(l=>l.kind==='actor'&&l.id===x.actor)||s.history[f.nativeAchievement.receipt].result.revision>=f.revision)throw Error('invalid native achievement evidence');
  }
 }
 validateCheckProfiles(s);
 validateEmergences(s);
 let used=0;
 for(const t of targetValues(s))if(own(t,'context')){
  validateContext(s,t);
  if((t.context.check||t.context.rehearsal)&&!t.context.uses)used++;
 }
 return used;
}
// Additive, atomic registration. Existing mechanical values are never patched here.
export function applyRegistration(s,inputs,{foundation=false}={}){
 if(own(inputs,'household')||own(inputs,'characters')){if(!json(inputs))throw Error('invalid household registration');inputs=expandHistoricalHousehold(s,inputs);}
 if(own(inputs,'ventureOffers'))inputs=expandVentures(s,inputs);
 if(!only(inputs,['nameDistinctions','economicHistory','communityRolls','legacyRecords','dynasticChronicles','culturalHomelands','geopolitics','conquest','territorialDefence','diplomacy','courtGovernment','estateCharters','settlementDevelopment','politicalGeography','economicPolitics','economicMobility','ventureOffers','economicExpansion','supplyOrders','enterpriseExpansion','enterpriseGovernance','enterpriseNetworks','standingProduction','procurementOrders','refreshTestaments','creditRequests','businessTerms','tradeRoutes','productionOrders','entities','facts','actors','checkProfiles','targets','professions','professionExtensions','accounts','accountEndowments','items','recipes','stocks','organisations','families','kinship','kinshipParents','kinshipCaregivers','lifecycles','birthdays','divinities','backgrounds','calendars','calendarSuccessions','personas','appearanceProfiles','martialLaws','martialEnroll','martialTechniques','martialHigh','supremeInheritances','birthRegions','inheritanceCatalog','inheritancePools','inheritanceGenerate','soulLaws','soulEnroll','arcaneLaws','arcaneSpells','arcaneEnroll','runicLaws','runicPatterns','runicSites','runicEnroll','dimensionalLaws','dimensionalAnchors','dimensionalEnroll','dimensionalPockets','dimensionalRifts','dimensionalWorldSeeds','dimensionalGates','transmutationLaws','transmutationEnroll','genesisSites','worldScopes','regionalLocations','wildSpecies','biospheres','mortalSpecies','mortalSubtypes','covenantLaws','covenantEnroll','spirits','covenantPacts','covenantNetworks','covenantSites','covenantServices','mysticismLaws','mysticismSites','mysticismEnroll','mysticismTemples','mysticismServices','divineFirmamentLaws','divineFirmamentEnroll','divineEssenceSources','divineDomains','patronages','patronageShrines','patronageAchievements','patronageInvestments','patronageSanctuaries','patronageCare','seaRegions','seaEntries','seaBodies','seaCandidates','divineTerritorialPolicies','divineTerritories','divinePantheons','divineWorlds','militaryUnits','militaryCampaigns','militaryFronts','militaryDepots','civilianSettlements','arenaMatches','academySponsorships','circleContests','justiceLaws','justiceActions','worldEventLaws','creatureTerritories'])||!json(inputs))throw Error('invalid registration');
 const maps=['communityRolls',...['ventureOffers','standingProduction','procurementOrders','creditRequests','businessTerms','tradeRoutes','productionOrders'].filter(k=>own(inputs,k)),...(own(inputs,'supplyOrders')?['supplyOrders']:[]),'entities','facts','actors',...(own(inputs,'checkProfiles')?['checkProfiles']:[]),'targets','professions',...(own(inputs,'professionExtensions')?['professionExtensions']:[]),'accountEndowments','items','recipes','stocks','organisations','families','kinship','kinshipParents','kinshipCaregivers','lifecycles','birthdays','divinities','backgrounds','calendars','calendarSuccessions','personas','appearanceProfiles','martialLaws','martialEnroll','martialTechniques','martialHigh','supremeInheritances','birthRegions','inheritanceCatalog','inheritancePools','inheritanceGenerate','soulLaws','soulEnroll','arcaneLaws','arcaneSpells','arcaneEnroll','runicLaws','runicPatterns','runicSites','runicEnroll','dimensionalLaws','dimensionalAnchors','dimensionalEnroll','dimensionalPockets','dimensionalRifts','dimensionalWorldSeeds','dimensionalGates','transmutationLaws','transmutationEnroll','genesisSites','worldScopes','regionalLocations','wildSpecies','biospheres','mortalSpecies','mortalSubtypes','covenantLaws','covenantEnroll','spirits','covenantPacts','covenantNetworks','covenantSites','covenantServices','mysticismLaws','mysticismSites','mysticismEnroll','mysticismTemples','mysticismServices','divineFirmamentLaws','divineFirmamentEnroll','divineEssenceSources','divineDomains','patronages','patronageShrines','patronageAchievements','patronageInvestments','patronageSanctuaries','patronageCare','seaRegions','seaEntries','seaBodies','seaCandidates','divineTerritorialPolicies','divineTerritories','divinePantheons','divineWorlds','militaryUnits','militaryCampaigns','militaryFronts','militaryDepots','civilianSettlements','arenaMatches','academySponsorships','circleContests','justiceLaws','justiceActions','worldEventLaws','creatureTerritories'];
 let count=Number(own(inputs,'economicHistory'))+Number(own(inputs,'legacyRecords'))+Number(own(inputs,'dynasticChronicles'))+Number(own(inputs,'culturalHomelands'))+Number(own(inputs,'geopolitics'))+Number(own(inputs,'conquest'))+Number(own(inputs,'territorialDefence'))+Number(own(inputs,'diplomacy'))+Number(own(inputs,'courtGovernment'))+Number(own(inputs,'estateCharters'))+Number(own(inputs,'settlementDevelopment'))+Number(own(inputs,'politicalGeography'))+Number(own(inputs,'economicPolitics'))+Number(own(inputs,'economicExpansion'))+Number(own(inputs,'enterpriseExpansion'))+Number(own(inputs,'enterpriseGovernance'))+Number(own(inputs,'economicMobility'))+Number(own(inputs,'enterpriseNetworks'))+Number(own(inputs,'refreshTestaments'));
 for(const k of maps)if(own(inputs,k)){if(!rec(inputs[k]))throw Error('invalid registration map');count+=Object.keys(inputs[k]).length;}
 if(own(inputs,'accounts')){if(!list(inputs.accounts,id))throw Error('invalid accounts');count+=inputs.accounts.length;}
 if(!count||count>100)throw Error('invalid registration size');
 if(!foundation)checkNameRegistration(s,inputs);
 const add=(dest,entries,transform)=>{for(const [k,v] of Object.entries(entries??{})){if(!id(k)||own(dest,k))throw Error('duplicate or invalid identity');dest[k]=transform(v,k);}};
 const copy=v=>structuredClone(v);
 add(s.world.entities,inputs.entities,(v)=>{if(!rec(v)||own(v,'revision'))throw Error('invalid new entity');return {...copy(v),revision:s.revision};});
 registerRegionalLocations(s,inputs);
 // Registration's existing actor knowledge cannot change until after all
 // facts are added. Index it once for this batch, not once per new fact.
 if(inputs.facts&&Object.keys(inputs.facts).length){
  const known=new Set(Object.values(s.actors).flatMap(a=>a.knowledge));
  add(s.world.facts,inputs.facts,(v,k)=>{
   if(!factId(k)||!rec(v)||own(v,'revision')||own(v,'sceneAt')||known.has(k))throw Error('invalid new fact');
   const f={...copy(v),revision:s.revision};
   if(own(v,'scene')){
    if(v.scene!==true)throw Error('invalid scene observation');
    delete f.scene;f.sceneAt=s.time;
   }
   if(own(f,'reactions'))validateReactions(s,f,true);
   return f;
  });
 }
 if(own(inputs,'professions')||own(inputs,'accounts'))s.economy??={balances:{},professions:{}};
 if(inputs.professions)add(s.economy.professions,inputs.professions,copy);
 // Extend an existing field as a craft evolves. No change to a person's
 // knowledge, skills or standing is made by declaring a skill or method.
 for(const [key,ext] of Object.entries(inputs.professionExtensions??{})){
  if(!id(key)||!own(s.economy?.professions,key)||!only(ext,['skills','qualifications','talent','roles','techniques','specialisations','recognitions']))throw Error('invalid profession extension');
  const d=s.economy.professions[key];
  let size=0;
  for(const k of ['skills','qualifications'])if(own(ext,k)){
   if(!list(ext[k],id)||ext[k].some(x=>d[k].includes(x)))throw Error('duplicate or invalid professional subject');
   size+=ext[k].length;
   d[k].push(...ext[k]);
  }
  for(const k of ['talent','roles','techniques','specialisations','recognitions'])if(own(ext,k)){
   if(!rec(ext[k])||(['talent','roles','techniques'].includes(k)&&Object.keys(ext[k]).some(x=>!ext.skills?.includes(x))))throw Error('invalid professional method');
   size+=Object.keys(ext[k]).length;
   add(d[k]??={},ext[k],copy);
  }
  if(!size||size>100)throw Error('invalid profession extension size');
 }
 if(own(inputs.mortalSpecies,'builder'))throw Error('reserved mortal species');
 for(const k of ['mortalSpecies','mortalSubtypes'])if(own(inputs,k))add(s[k]??={},inputs[k],copy);
 add(s.actors,inputs.actors,v=>{
  if(!rec(v)||!v.agency||!v.living||own(v,'career')||own(v,'possession')||own(v,'combatGuard')||own(v,'combatRecovery')||own(v,'combatTeam')||own(v,'combatPosition')||v.living.evidence?.length||v.living.practiceRewards?.length||v.agency.memory?.length||v.agency.consents?.length||v.agency.goals?.some(g=>g.done)||v.knowledge?.some(k=>factId(k)&&!own(s.world.facts,k)))throw Error('invalid new NPC');
  return copy(v);
 });
 // Already learnt arts and innate beast abilities keep their own owners.
 // Only fresh personal enrolments require this voluntary change of body.
 for(const path of personalPaths)for(const actor of Object.keys(inputs[path+'Enroll']??{})){
  if(unpersonified(s.actors[actor])&&biologicalBeast(s,actor))
   throw Error('personal enrolment requires personification');
 }
 if(inputs.checkProfiles)add(s.checkProfiles??={},inputs.checkProfiles,copy);
 add(s.targets,inputs.targets,v=>{if(!rec(v)||v.progress!==0||v.context&&(finiteCivicConvoy(v)?!uint(v.context.uses)||v.context.uses<1||v.context.uses>100:v.context.uses!==1)||v.healthCare?.patient!==undefined&&!own(s.actors,v.healthCare.patient))throw Error('invalid new target');return copy(v);});
 for(const k of inputs.accounts??[]){if(own(s.economy.balances,k)||!own(s.actors,k)&&!own(s.world.entities,k))throw Error('invalid new account');s.economy.balances[k]=0;}
 // Historical capital is authored once, not earned or transferred during play.
 // An immediately preceding unfunded registration can be completed only
 // before any subsequent gameplay resolution; the original receipt proves
 // the identity and the normal history prevents repeated capitalization.
 for(const [k,e] of Object.entries(inputs.accountEndowments??{})){
  const f=inputs.facts?.[e?.fact];
  if(!id(k)||!only(e,['coins','fact'])||!uint(e.coins)||e.coins===0||!factId(e.fact)||f?.entityId!==k||f.kind!=='fact'||f.discovery!=='narrative'||!own(s.world.entities,k)||own(s.actors,k)||s.economy?.balances[k]!==0)throw Error('invalid historical account endowment');
  if(!(inputs.accounts??[]).includes(k)){
   const history=Object.values(s.history).map(h=>h.result),creation=history.find(r=>r.world?.accounts?.includes(k)&&r.world.registered?.entities?.includes(k));
   if(!creation||history.some(r=>r.world?.accountEndowments?.[k]||r.revision>creation.revision&&(!r.world||r.elapsed!==0)))throw Error('historical account no longer open for authoring');
  }
  s.economy.balances[k]=e.coins;
 }

 if(own(inputs,'lifecycles'))inputs={...inputs,lifecycles:{...inputs.lifecycles}};
 prepareLifecycleBirthdays(s,inputs);
 registerGoods(s,inputs);registerOrganisations(s,inputs);const wildlifeBirths=registerFamilies(s,inputs);registerInheritance(s,inputs);registerLifecycles(s,inputs);completeBirthdays(s,inputs);registerDivinities(s,inputs);registerBackgrounds(s,inputs);registerImmersion(s,inputs);registerMartial(s,inputs);registerTechniques(s,inputs);registerHigh(s,inputs);registerSoul(s,inputs);registerArcane(s,inputs);registerRunic(s,inputs);registerDimensional(s,inputs);registerTransmutation(s,inputs);registerCovenant(s,inputs);registerMysticism(s,inputs);registerGodhood(s,inputs);registerPatronage(s,inputs);registerWarfare(s,inputs);registerJustice(s,inputs);registerEvents(s,inputs);registerCreatureTerritories(s,inputs);
 validateOrganisationFounders(s,inputs);
 registerArenaMatches(s,inputs);registerSponsorships(s,inputs);registerCircleContests(s,inputs);registerPresentations(s,inputs);
 const births=registerSupremeBirths(s,inputs);
 const training=inheritanceTrainingTargets(s,Object.keys(inputs.actors??{}));
 add(s.targets,training,copy);
 const commercial=inputs.economicExpansion!==undefined||inputs.supplyOrders!==undefined||
  s.economy?.circulation&&(inputs.accounts||inputs.stocks||Object.values(inputs.targets??{}).some(t=>t.goods||t.profession));
 const postings=commercial?installCirculation(s,inputs.economicExpansion,inputs.supplyOrders):[];
 if(commercial||inputs.enterpriseExpansion!==undefined||inputs.businessTerms!==undefined)
  postings.push(...installEnterprises(s,inputs.enterpriseExpansion,inputs.businessTerms));
 installGovernance(s,inputs.enterpriseGovernance,inputs.creditRequests);
 if(own(inputs,'refreshTestaments')&&(inputs.refreshTestaments!==true||!governed(s)))throw Error('invalid testament refresh');
 if(inputs.enterpriseGovernance||inputs.refreshTestaments||governed(s)&&(inputs.actors||inputs.kinship||inputs.lifecycles))
  postings.push(...installTestaments(s));
 installProduction(s,inputs.productionOrders);
 postings.push(...installRoutes(s,inputs.tradeRoutes));
 installNetworks(s,inputs);
 postings.push(...installProcurement(s,inputs.procurementOrders));
 if(inputs.economicMobility!==undefined||commercial||inputs.actors||inputs.lifecycles)
  postings.push(...installMobility(s,inputs.economicMobility));
 installVentures(s,inputs.ventureOffers);
 if(inputs.economicMobility||commercial||inputs.productionOrders)postings.push(...installCareers(s));
 if(inputs.economicPolitics!==undefined||inputs.civilianSettlements)installPolitics(s,inputs.economicPolitics);
 const geography=own(inputs,'politicalGeography')?registerGeography(s,inputs.politicalGeography):undefined;
 const development=installDevelopment(s,inputs);
 const estates=own(inputs,'estateCharters')?registerEstates(s,inputs.estateCharters):undefined;
 if(s.estateCharters&&(estates||inputs.kinship||inputs.families||inputs.organisations))installEstateSuccession(s);
 const government=own(inputs,'courtGovernment')?registerGovernment(s,inputs.courtGovernment):undefined;
 const diplomacy=own(inputs,'diplomacy')?registerDiplomacy(s,inputs.diplomacy):undefined;
 const defence=own(inputs,'territorialDefence')?registerDefence(s,inputs.territorialDefence):undefined;
 const conquest=own(inputs,'conquest')?registerConquest(s,inputs.conquest):undefined;
 const geopolitics=own(inputs,'geopolitics')?registerGeopolitics(s,inputs.geopolitics):undefined;
 const rolls=own(inputs,'communityRolls')?registerCommunities(s,inputs.communityRolls):undefined;
 const homelands=own(inputs,'culturalHomelands')?registerHomelands(s,inputs.culturalHomelands):undefined;
 const chronicles=own(inputs,'dynasticChronicles')?registerChronicles(s,inputs.dynasticChronicles):undefined;
 const records=own(inputs,'legacyRecords')?registerLegacyRecords(s,inputs.legacyRecords):undefined;
 const economicHistory=own(inputs,'economicHistory')?registerFortunes(s,inputs.economicHistory):undefined;
 return {...(economicHistory?{economicHistory}:{}),...(rolls?{communityRolls:rolls}:{}),...(records?{legacyRecords:records}:{}),...(chronicles?{dynasticChronicles:chronicles}:{}),...(homelands?{culturalHomelands:homelands}:{}),...(geopolitics?{geopolitics}:{}),...(conquest?{conquest}:{}),...(defence?{territorialDefence:defence}:{}),...(diplomacy?{diplomacy}:{}),...(government?{courtGovernment:government}:{}),...(estates?{estateCharters:estates}:{}),...(development?{settlementDevelopment:development}:{}),...(geography?{politicalGeography:geography}:{}),...(inputs.economicPolitics?{economicPolitics:1}:{}),...(inputs.economicMobility?{economicMobility:1}:{}),...(inputs.enterpriseNetworks?{enterpriseNetworks:1}:{}),...(inputs.enterpriseGovernance?{enterpriseGovernance:1}:{}),...(inputs.enterpriseExpansion?{enterpriseExpansion:1}:{}),...(inputs.economicExpansion?{economicExpansion:1}:{}),...(births.length?{births}:{}),...(wildlifeBirths.length?{wildlifeBirths}:{}),registered:Object.fromEntries(maps.map(k=>[k,(k==='targets'?[...Object.keys(inputs[k]??{}),...Object.keys(training),...postings]:Object.keys(inputs[k]??{}))])),accounts:[...(inputs.accounts??[])],...(own(inputs,'accountEndowments')?{accountEndowments:copy(inputs.accountEndowments)}:{})};
}
// Narratively established observations only; not an alternative to resolving uncertainty.
export function applyReveal(s,inputs){
 if(deceased(s,inputs.actorId)||!only(inputs,['actorId','facts'])||!id(inputs.actorId)||!own(s.actors,inputs.actorId)||!list(inputs.facts,factId)||!inputs.facts.length||inputs.facts.some(k=>!own(s.world.facts,k)||s.world.facts[k].discovery!=='narrative'))throw Error('invalid revelation');
 if(inputs.facts.some(k=>s.world.facts[k].learning&&s.world.facts[k].learning.actor!==inputs.actorId))
  throw Error('private learning');
 const a=s.actors[inputs.actorId],learned=inputs.facts.filter(k=>!a.knowledge.includes(k));
 if(!learned.length)throw Error('already known');a.knowledge.push(...learned);
 if(governed(s))installTestaments(s,new Set([inputs.actorId]));
 return {actorId:inputs.actorId,learned};
}
export function registryView(s,principal,actorId){
 if(gmAuthorized(s,principal)&&actorId===undefined)return structuredClone({revision:s.revision,time:s.time,world:s.world,actors:s.actors,targets:s.targets,economy:s.economy,goods:s.goods,organisations:s.organisations,politics:s.politics,militaryUnits:s.militaryUnits,militaryCampaigns:s.militaryCampaigns,militaryFronts:s.militaryFronts,militaryDepots:s.militaryDepots,civilianSettlements:s.civilianSettlements,families:s.families,kinship:s.kinship,lifecycles:s.lifecycles,populationOrigins:s.populationOrigins,mortalSpecies:s.mortalSpecies,mortalSubtypes:s.mortalSubtypes,biologicalForms:s.biologicalForms,evolvedAbilities:s.evolvedAbilities,creatureTerritories:s.creatureTerritories,creaturePassages:s.creaturePassages,creatureBreaths:s.creatureBreaths,expandedSettlements:s.expandedSettlements,divinities:s.divinities,backgrounds:s.backgrounds,academicAssessments:s.academicAssessments,arenaMatches:s.arenaMatches,academySponsorships:s.academySponsorships,circleContests:s.circleContests,justiceLaws:s.justiceLaws,justiceActions:s.justiceActions,justiceCases:s.justiceCases,worldEventLaws:s.worldEventLaws,worldEvents:s.worldEvents,calendars:s.calendars,personas:s.personas,martialLaws:s.martialLaws,martial:s.martial,martialTechniques:s.martialTechniques,martialHigh:s.martialHigh,supremeInheritances:s.supremeInheritances,birthRegions:s.birthRegions,supremeBirths:s.supremeBirths,inheritanceCatalog:s.inheritanceCatalog,inheritancePools:s.inheritancePools,inheritanceDraws:s.inheritanceDraws,soulLaws:s.soulLaws,souls:s.souls,arcaneLaws:s.arcaneLaws,arcaneSpells:s.arcaneSpells,arcane:s.arcane,runicLaws:s.runicLaws,runicPatterns:s.runicPatterns,runicSites:s.runicSites,runic:s.runic,runicArtifacts:s.runicArtifacts,dimensionalLaws:s.dimensionalLaws,dimensionalAnchors:s.dimensionalAnchors,dimensional:s.dimensional,dimensionalPockets:s.dimensionalPockets,dimensionalRifts:s.dimensionalRifts,dimensionalWorldSeeds:s.dimensionalWorldSeeds,dimensionalGates:s.dimensionalGates,transmutationLaws:s.transmutationLaws,transmutation:s.transmutation,genesisSites:s.genesisSites,worldScopes:s.worldScopes,wildSpecies:s.wildSpecies,biospheres:s.biospheres,lifeDominions:s.lifeDominions,genesisCare:s.genesisCare,genesisSanctuaries:s.genesisSanctuaries,genesisEnterprises:s.genesisEnterprises,covenantLaws:s.covenantLaws,covenant:s.covenant,spirits:s.spirits,covenantPacts:s.covenantPacts,spiritMessages:s.spiritMessages,covenantNetworks:s.covenantNetworks,covenantFields:s.covenantFields,covenantSovereignPermissions:s.covenantSovereignPermissions,covenantContinuity:s.covenantContinuity,covenantEchoes:s.covenantEchoes,covenantSites:s.covenantSites,covenantServices:s.covenantServices,mysticismLaws:s.mysticismLaws,mysticismSites:s.mysticismSites,mysticism:s.mysticism,mysticismRequests:s.mysticismRequests,mysticismBlessings:s.mysticismBlessings,mysticismTemples:s.mysticismTemples,mysticismServices:s.mysticismServices,divineFirmamentLaws:s.divineFirmamentLaws,divineFirmaments:s.divineFirmaments,divineEssenceSources:s.divineEssenceSources,divineDomains:s.divineDomains,patronages:s.patronages,patronageShrines:s.patronageShrines,patronageAchievements:s.patronageAchievements,patronageFaith:s.patronageFaith,patronageAwards:s.patronageAwards,patronageWarnings:s.patronageWarnings,patronageBlessings:s.patronageBlessings,patronageInvestments:s.patronageInvestments,patronageSanctuaries:s.patronageSanctuaries,patronageCare:s.patronageCare,patronageSmites:s.patronageSmites,seaRegions:s.seaRegions,seaEntries:s.seaEntries,seaSearches:s.seaSearches,seaTransitions:s.seaTransitions,seaMaterialMoves:s.seaMaterialMoves,seaBodies:s.seaBodies,reincarnations:s.reincarnations,seaCandidates:s.seaCandidates,seaMentorships:s.seaMentorships,seaPreservationOffers:s.seaPreservationOffers,seaPreservations:s.seaPreservations,divineTerritorialPolicies:s.divineTerritorialPolicies,divineTerritories:s.divineTerritories,divinePantheons:s.divinePantheons,divineInvitations:s.divineInvitations,divineAidOffers:s.divineAidOffers,divineWorlds:s.divineWorlds,divineResidenceOffers:s.divineResidenceOffers,divineWorldSupplies:s.divineWorldSupplies});
 if(!id(actorId)||!own(s.actors,actorId)||s.actors[actorId].controller!==principal)throw Error('unauthorized');
 const facts=s.actors[actorId].knowledge.filter(k=>own(s.world?.facts,k)).map(k=>witnessedFact(k,s.world.facts[k]));
 return structuredClone({revision:s.revision,time:s.time,facts,...(s.calendars?{date:localCalendarDate(s,s.actors[actorId]?.location)}:{})});
}
// Private working context for the narrative GM. Read the existing owners;
// this is neither a player scene nor a second world or generation system.
// Compact, private GM reference to the native owners. No universal rank or
// power score: enrolment, proof and potential remain distinct.
function gmNativeAttainments(s,a,combat=false,selected){
 const result={};
 for(const [system,registry,project,field] of [
  ['martial','martial',martialView,'realm'],['arcane','arcane',arcaneView,'circle'],
  ['soul','souls',soulView,'transformation'],['runic','runic',runicView,'order'],
  ['dimensional','dimensional',dimensionalView,'attainment'],['transmutation','transmutation',transmutationView,'stage'],
  ['covenant','covenant',covenantView,'grade'],['mysticism','mysticism',mysticismView,'consecration'],
  ['godhood','divineFirmaments',godhoodView,'rank']
 ]){
  if(selected&&!selected.includes(system))continue;
  const state=s[registry]?.[a];if(!state)continue;
  const v=project(s,a)[system],attainment=v?.[field];
  const repertoire=[];
  if(combat){
   const source=system==='martial'?state.depth?.techniques:system==='arcane'?state.spells:system==='runic'?state.patterns:null,registry=system==='martial'?s.martialTechniques:system==='arcane'?s.arcaneSpells:s.runicPatterns;
   for(const [id,proof] of Object.entries(source??{}))if(registry?.[id]&&(system==='runic'?proof>=patternPracticeRequired(s.runicLaws[state.law],registry[id]):proof?.proven===true)&&(!registry[id].knowledge||s.actors[a].knowledge.includes(registry[id].knowledge))&&(!registry[id].manual||s.actors[a].knowledge.includes(registry[id].manual))){
    const definition=registry[id];repertoire.push({id,name:definition.name,...(system==='runic'?{glyphs:definition.glyphs}:{}),...(definition.applications?{applications:definition.applications}:{}),...(definition.components?{components:definition.components}:{}),...(definition.personalBlade?{personalManifestation:true}:{}),...(definition.bodyForm?{bodyForm:definition.bodyForm}:{}),...(definition.bladeConcept?{concept:definition.bladeConcept}:{}),...(definition.sustained?{sustained:true}:{}),...(proof.bladeDevelopment?{maturity:proof.bladeDevelopment}:{})});
   }
  }
  if(combat){
   // The remaining disciplines record personal methods through their
   // disclosed manual and proof. Knowing a method never implies permission
   // to use it, a ready pact, a valid target or sufficient reserves.
   const prefix=({soul:'soul',dimensional:'spatial',transmutation:'genesis',covenant:'covenant',mysticism:'mystic',godhood:'divine'})[system];
   if(prefix)for(const fact of s.actors[a].knowledge){
    if(!fact.startsWith('fact-original-'+prefix+'-')||!fact.endsWith('-proven'))continue;
    const id=fact.slice(5,-7),definition=s.world.entities[id];
    if(definition?.kind==='manual'&&s.world.facts[fact]?.entityId===id)repertoire.push({id,name:definition.name,proof:fact});
   }
  }
  result[system]={law:state.law,...(attainment?{[field]:attainment}:{}),...(state.proofs?{proofs:[...state.proofs]}:{}),...(system==='martial'&&!attainment?{awake:state.awake===true}:{}),...(system==='arcane'?{provenSpells:Object.keys(state.spells).filter(k=>state.spells[k].proven)}:{}),...(combat?{details:v,...(repertoire.length?{repertoire}:{})}: {})};
 }
 return result;
}
// The profile supplies possibilities, culture supplies this individual's
// recorded knowledge. A GM query cannot assign either one to a listener.
function peopleContext(s,actorId){
 const actor=s.actors[actorId],l=actor.living,race=raceOf(l),seed=divineSeed(s,actorId);
 const beast=beastAncestry(l,s),origin=otherworldOrigin(s,actorId);
 return {id:actorId,origin:l?.origin,faith:faithContext(s,actorId),civilisation:civilisationContext(s,actorId),...(race?raceView(l,s):{}),
  ...(origin?{otherworld:{...origin,restored:!!s.otherworld?.[actorId]?.restored,released:!!s.otherworld?.[actorId]?.released}}:{}),
  ...(beast?{beastAncestry:beast}:{}),...(actor.wildlife?{species:actor.wildlife.species,...(biologicalBeast(s,actorId)?{beast:beastDevelopment(s,actorId)}:{})}:{}),
  ...(seed?{divineSeed:seed}:{}),culture:cultureContext(s,actorId),ancestry:ancestralDevelopment(s,actorId)};
}
// GM-authored interpretation belongs beside the individual's history. It
// conveys no knowledge, decision or capability to the subject or observer.
// Require a real person link even for a correctly named narrative fact.
function privatePortrayal(s,actor){
 const portrayal={};
 for(const part of ['motive','beyond','expression']){
  const f=s.world.facts['fact-'+part+'-'+actor];
  if(f?.kind!=='fact'||f.discovery!=='narrative')continue;
  const e=s.world.entities[f.entityId];
  if(e?.kind==='person'&&e.links.some(l=>l.kind==='actor'&&l.id===actor))portrayal[part]=f.text;
 }
 if(Object.keys(portrayal).length)return portrayal;
}

// Only the trusted GM can read another practitioner's own evidence.
// Keep private biographies distinct from what a pupil has learned.
function developmentContext(s,viewer,request){
 const fresh=request?.newCharacter===true;
 if(!only(request,fresh?['newCharacter','discipline','location']:['actorId','discipline'])||
    fresh&&own(request,'location')&&(!id(request.location)||!regionAt(s,request.location))||
    !fresh&&(!id(request.actorId)||!own(s.actors,request.actorId))||
    own(request,'discipline')&&(!id(request.discipline)||!own(resourceSkills,request.discipline)))
  throw Error('invalid character development selection');
 const systems=request.discipline?[request.discipline]:Object.keys(resourceSkills);
 const practice='Use resourcePractice by discipline and skill in whole hours of effective applied work. Do not write ranks or count the same hours twice.';
 if(fresh)return {newCharacter:true,wealth:wealthContext(s,{newKind:'person'}),connections:storyHints(s,request.location??s.actors[viewer].location,[],undefined,viewer),...developmentEra(s,viewer,request.discipline,request.location),disciplines:Object.fromEntries(systems.map(k=>[k,resourceSkills[k]])),
  guide:'For a new practitioner establish the native path and actual access. Use historicalAttainment only for a supported biography. '+practice+' Distinguish regular work, specialised instruction and personal proof. For a beginner omit prior practice. Recheck the registered actor before play.'};
 const subject=request.actorId,a=s.actors[subject],history=[];
 let anchor;
 for(const [from,{result:r}] of Object.entries(s.history)){
  if(r.status!=='committed'||!r.world)continue;
  for(const kind of ['historicalAttainment','historicalTraining','priorExpertise','priorPractice','npcDevelopment']){
   const row=r.world[kind]?.[subject];
   if(!row)continue;
   if(kind==='npcDevelopment'&&(!anchor||r.revision>anchor.revision))
    anchor={from,revision:r.revision,time:row.time,elapsed:s.time-row.time,fact:row.fact};
   const paths=[...(Array.isArray(row.systems)?row.systems:Object.keys(row.systems??{})),...Object.keys(row.resourcePractice??{})];
   if(paths.length&&!paths.some(k=>systems.includes(k)))continue;
   const fact=row.fact,f=s.world.facts[fact],known=a.knowledge.includes(fact);
   history.push({kind,revision:r.revision,fact,knownToSubject:known,knownToViewer:s.actors[viewer].knowledge.includes(fact),
    ...(known&&f?.kind==='fact'&&f.discovery==='narrative'?{text:f.text}:{})});
  }
 }
 const native=gmNativeAttainments(s,subject,false,systems);
 const profiles=resourceView(s,subject).resourceMastery??[];
 const resources=systems.filter(k=>request.discipline||native[k]).map(system=>{
  const p=profiles.find(x=>x.system===system);
  if(!p)return {system,active:false,enrolled:!!native[system]};
  const practiceSource=resourceHistory(s,subject,system);
  return {active:true,...p,...(practiceSource?{practiceSource}:{})};
 });
 const comparison=practiceContexts(s,[subject])[subject]?.filter(x=>systems.includes(x.path));
 const portrayal=privatePortrayal(s,subject),direction=privateDirection(s,subject);
 const npc=a.controller==='world'&&a.agency;
 return {wealth:wealthContext(s,{ids:[subject]}),connections:storyHints(s,a.location,[],subject),actorId:subject,name:a.living?.name,location:a.location,deceased:deceased(s,subject),
  ...localSource(s,a.location),...developmentEra(s,subject,request.discipline),native,resources,history:history.sort((x,y)=>x.revision-y.revision),
  ...(npc&&s.embodiedAscension&&s.lifecycles?.[subject]&&!deceased(s,subject)&&!s.reincarnations?.[subject]?
   {remainingPriorHours:resourcePracticeBudget(s,subject)}:{}),
  ...(anchor?{anchor}:{}),...(comparison?.length?{practiceContext:comparison}:{}),
  ...(portrayal?{portrayal}:{}),...(direction?{direction}:{}),
  ...(a.career?{career:a.career}:{}),
  ...(npc?{personality:npc.personality,goals:npc.goals.filter(g=>!g.done&&(!g.requiresKnowledge||a.knowledge.includes(g.requiresKnowledge)))}:{}),
  guide:npc?'Keep private evidence separate from witnessed facts. '+practice+' Use priorExpertise for an omitted discipline and priorPractice once for omitted study on an established path. Remaining hours are a shared ceiling across disciplines. Documented earlier study replaces a provisional estimate. For off-screen work use npcDevelopment with a valid anchor and at most one sixth of unaccounted time. Check motives, access, costs and permission before actual use.':
   'Use this practitioner’s earned record. Keep choices with the player and resolve training through actual offers.'};
}

// Trusted GM read only. Look through the existing local graph in both
// directions. A street may have been registered before the shop on it.
// This is a source lookup, never a declaration of presence or availability.
function playContext(s,actorId,selection){
 const {grounding}=narrationGrounding(s,actorId,selection);
 const viewer=s.actors[actorId],location=viewer.location,known=new Set(viewer.knowledge);
 const {entities,facts}=s.world,rows=grounding?.facts??[];
 const latest=rows.filter(f=>f.sceneAt!==undefined).sort((a,b)=>b.revision-a.revision)[0];
 const explicit=[selection.exchange,...(selection.topics??[])].filter(Boolean);
 const names=subjectTerms([viewer.living?.name??'',...(grounding?.people??[]).map(p=>p.name)]);
 const query=subjectTerms(explicit),recent=subjectTerms([latest?.text??rows.at(-1)?.text??'']);
 for(const name of names)recent.delete(name);
 const overlap=(keys,words)=>keys.filter(w=>words.has(w)).length;
 const cast=new Map((grounding?.people??[]).map(p=>[p.id,'account']));
 // An atmospheric reference cannot put the viewpoint at that venue.
 const background=new Set(grounding?.world?.context.filter(x=>x.background).map(x=>x.fact));
 const local=new Map(),references=new Set(rows.filter(f=>!background.has(f.id)).map(f=>f.entityId));
 const latestTerms=rows.filter(f=>grounding.earlierTerms?.includes(f.id));
 const recalled=subjectTerms(latestTerms.map(f=>f.text));
 const targets=new Set();
 for(const [key,e] of Object.entries(entities)){
  if(key===location||e.kind==='person'||e.kind==='spirit'||!e.links.some(l=>l.kind==='entity'&&l.id===location))continue;
  const words=[...subjectTerms([e.name])],matches=overlap(words,query),near=overlap(words,recent);
  const score=(matches>=2||matches&&words.length===1?100+matches:0)+
   (near>=2||near&&words.length===1?30+near:0)+(references.has(key)?5:0)+
   (query.size&&overlap(words,recalled)>=2?45:0);
  local.set(key,{key,e,score});
 }
 const rank=(a,b)=>b.score-a.score||a.key.localeCompare(b.key);
 const ranked=[...local.values()].filter(x=>x.score).sort(rank);
 const primary=ranked.filter(x=>x.score>=Math.min(45,ranked[0]?.score??0)).slice(0,3);
 const first=new Set(primary.map(x=>x.key));
 const related=new Set(primary.flatMap(x=>x.e.links.filter(l=>l.kind==='entity').map(l=>l.id)));
 const neighbours=[...local.values()].filter(x=>!first.has(x.key)&&(related.has(x.key)||
  x.e.links.some(l=>l.kind==='entity'&&first.has(l.id)))).sort(rank).slice(0,3);
 const places=[...primary,...neighbours].map(({key,e})=>{
  for(const l of e.links){
   if(l.kind==='target')targets.add(l.id);
   const link=l.kind==='actor'?l.id:l.kind==='entity'&&entities[l.id]?.kind==='person'?
    entities[l.id].links.find(t=>t.kind==='actor')?.id:null;
   if(link&&link!==actorId&&s.actors[link]?.location===location&&!cast.has(link)&&cast.size<8)cast.set(link,key);
  }
  return {id:key,name:e.name,summary:e.summary,via:first.has(key)?'subject':'linked'};
 });
 const sites=new Set([location,...places.map(p=>p.id)]),notes=[];
 for(const [key,f] of Object.entries(facts)){
  if(f.kind!=='fact'||f.discovery!=='narrative'||!sites.has(f.entityId)||f.sceneAt!==undefined)continue;
  const words=[...subjectTerms([f.text])];
  const direct=overlap(words,query),near=overlap(words,recent);
  if(f.entityId===location&&!direct&&(places.length||near<2))continue;
  const score=direct*10+Math.min(6,near)+(f.entityId===location?0:first.has(f.entityId)?5:4);
  notes.push({key,score,f});
 }
 const people=[];
 for(const [id,via] of cast){
  const a=s.actors[id],agency=a.agency;
  if(!agency||s.lifecycles?.[id]?.death)continue;
  const goals=agency.goals.filter(g=>!g.done&&(!g.requiresKnowledge||a.knowledge.includes(g.requiresKnowledge)))
   .sort((x,y)=>y.priority-x.priority).slice(0,2)
   .map(g=>({targetId:g.targetId,intent:g.intent,motive:g.motive,...(g.nextAt!==undefined?{nextAt:g.nextAt}:{})}));
  people.push({id,via,name:a.living?.name,portrayal:privatePortrayal(s,id),
   voice:a.living?.presentation?.profile.voice,work:Object.keys(a.career??{}),goals,
   shared:rows.filter(f=>a.knowledge.includes(f.id)).map(f=>f.id)});
 }
 // Keep the source and the actual owner. Do not describe a reward,
 // hidden result, reserved shift or unavailable path as a public offer.
 const leads=[];
 for(const [id,t] of Object.entries(s.targets)){
  if(t.location!==location||own(t,'secret'))continue;
  const c=t.context;
  if(c?.actorId&&c.actorId!==actorId||c?.uses===0||t.profession?.uses===0)continue;
  const text=c?.description??'';
  if(!targets.has(id)&&!text)continue;
  const words=[...subjectTerms([text])],direct=overlap(words,query),near=overlap(words,recent);
  const localWork=!query.size&&!places.length&&(c?.publicNotice||c?.sharedSurvey);
  if(!targets.has(id)&&!direct&&!localWork&&(query.size||near<3))continue;
  if((c?.publicNotice||c?.sharedSurvey)&&c.successFacts.length&&c.successFacts.every(k=>known.has(k)))continue;
  const score=direct*10+(targets.has(id)?12:0)+Math.min(5,near);
  const needs=[...(c?.requiresKnowledge??[]),...(t.profession?.requiresKnowledge??[]),t.opportunity?.knowledge].filter(Boolean);
  leads.push({key:id,score,text,missing:[...new Set(needs.filter(k=>!known.has(k)))]});
 }
 const events=[];
 for(const [key,event] of Object.entries(s.worldEvents??{})){
  const law=s.worldEventLaws?.[key];
  if(law?.location===location&&event.status==='open'&&event.closesAt>s.time)
   events.push({id:key,name:law.name,secondsLeft:event.closesAt-s.time,source:law.fact,sourceKnown:known.has(law.fact)});
 }
 const settlements=Object.values(s.civilianSettlements??{}).filter(v=>v.location===location)
  .map(({name,displaced,shortageDays,stability})=>({name,displaced,shortageDays,stability}));
 const surroundings=localFantasy(s,actorId,new Set([...query,...recent]),local);
 const era=eraContext(s,actorId,{query:explicit});
 const connections=storyHints(s,location,explicit,undefined,actorId);
 return {location,setting:entities[location]?.summary,...(s.calendars?{date:localCalendarDate(s,location)}:{}),
  ...(connections?{connections}:{}),...(surroundings?{surroundings}:{}),...(era?{era}:{}),
  ...(events.length?{events}:{}),...(settlements.length?{settlements}:{}),
  ...(latest?{lastObservation:{fact:latest.id,secondsAgo:s.time-latest.sceneAt}}:{}),
  grounding,places,people,
  portrayal:scenePortrayal(s,actorId,(grounding?.people??[]).map(p=>p.id),selection.interaction,privatePortrayal,!!grounding?.learning),
  ...(grounding?.learning?{developmentGuide:'Read gm-context with development.actorId for each teacher or pupil, or development.newCharacter true before introducing one. Keep their records separate.'}:{}),
  sources:notes.sort(rank).slice(0,4).map(({key,f})=>({fact:key,entityId:f.entityId,text:f.text,
   knownBy:[actorId,...cast.keys()].filter(id=>s.actors[id].knowledge.includes(key))})),
  leads:leads.sort(rank).slice(0,5).map(({key,text,missing})=>({targetId:key,...(text?{description:text}:{}),missing})),
  limits:'Private GM leads. A link, goal or old agreement establishes neither presence nor consent. Confirm dates and changes. Check the live action and its conditions. Decide missing local details, register durable additions once, and keep discoveries and decisions open.'};
}

export function gmContext(s,principal,actorId,selection={}){
 if(!gmAuthorized(s,principal)||!id(actorId)||!own(s.actors,actorId))throw Error('unauthorized');
 if(only(selection,['nativeOpportunity','growth'])&&Object.keys(selection).length)
  return structuredClone({campaignId:s.campaignId,actorId,revision:s.revision,time:s.time,rulesVersion:s.rulesVersion,gmGuide,
   ...(own(selection,'nativeOpportunity')?{nativeOpportunity:nativeOpportunity(s,actorId,selection.nativeOpportunity)}:{}),
   ...(own(selection,'growth')?{growth:growthView(s,actorId,selection.growth)}:{})});
 if(only(selection,['wealth','nativeQuote'])&&(own(selection,'wealth')||own(selection,'nativeQuote'))){
  const history=own(selection,'wealth')?{wealth:wealthContext(s,selection.wealth)}:{};
  if(own(selection,'nativeQuote')){
   if(!rec(selection.nativeQuote))throw Error('invalid economic quote');
   history.nativeQuote=nativeQuote(s,{actorId,...selection.nativeQuote});
  }
  return structuredClone({campaignId:s.campaignId,actorId,revision:s.revision,time:s.time,rulesVersion:s.rulesVersion,gmGuide,...history});
 }
 if(only(selection,['worldbuilding'])&&own(selection,'worldbuilding')){
  const worldbuilding=worldbuildingContext(s,actorId,selection.worldbuilding,gmNativeAttainments);
  return structuredClone({campaignId:s.campaignId,actorId,revision:s.revision,time:s.time,rulesVersion:s.rulesVersion,gmGuide,worldbuilding});
 }
 if(only(selection,['era'])&&own(selection,'era')){
  const x=selection.era;
  if(!only(x,['query','limit'])||own(x,'query')&&(typeof x.query!=='string'||x.query.length>600)||
     own(x,'limit')&&(!Number.isSafeInteger(x.limit)||x.limit<1||x.limit>40))throw Error('invalid era selection');
  const era=eraContext(s,actorId,{query:x.query,limit:x.limit??8,full:true});
  return structuredClone({campaignId:s.campaignId,actorId,revision:s.revision,time:s.time,rulesVersion:s.rulesVersion,gmGuide,era:era??null});
 }
 if(only(selection,['development'])&&own(selection,'development')){
  const development=developmentContext(s,actorId,selection.development);
  return structuredClone({campaignId:s.campaignId,actorId,revision:s.revision,time:s.time,rulesVersion:s.rulesVersion,gmGuide,development});
 }
 if(own(selection,'portrayal')){
  if(!only(selection,['portrayal'])||s.actors[actorId].agency)throw Error('invalid portrayal selection');
  const portrayal=focusedPortrayal(s,actorId,selection.portrayal,privatePortrayal);
  return structuredClone({campaignId:s.campaignId,actorId,revision:s.revision,time:s.time,rulesVersion:s.rulesVersion,gmGuide,portrayal});
 }
 if(own(selection,'play')){
  if(!only(selection,['play'])||!only(selection.play,['exchange','topics','actorIds','learning','interaction']))throw Error('invalid play selection');
  return structuredClone({campaignId:s.campaignId,actorId,revision:s.revision,time:s.time,rulesVersion:s.rulesVersion,gmGuide,
   play:playContext(s,actorId,selection.play)});
 }
 if(only(selection,['peoples'])&&own(selection,'peoples')){
  const x=selection.peoples;
  if(!only(x,['history','population','legacies','nations','homelands','actorIds','tradition','rehearsal','lesson','arrival','seed'])||!list(x.actorIds??[],k=>id(k)&&own(s.actors,k))||
     own(x,'history')&&x.history!==true&&x.history!=='local'||
     own(x,'population')&&x.population!==true||own(x,'legacies')&&x.legacies!==true||own(x,'nations')&&x.nations!==true||own(x,'homelands')&&x.homelands!==true||
     (x.actorIds??[]).length>20||['tradition','rehearsal','lesson','arrival','seed'].filter(k=>own(x,k)).length>1||
     own(x,'rehearsal')&&!only(x.rehearsal,['fact','discipline'])||
     own(x,'lesson')&&!only(x.lesson,['teacher','student','fact','discipline']))throw Error('invalid peoples selection');
  const people=[...new Set([actorId,...(x.actorIds??[])])].map(k=>peopleContext(s,k));
  for(const p of people){
   const portrayal=privatePortrayal(s,p.id);
   if(portrayal)p.portrayal=portrayal;
  }
  const profiles=Object.fromEntries([...new Set(people.flatMap(p=>[p.race?.id,p.race?.mixedHeritage?.race]).filter(Boolean))]
   .map(k=>[k,peopleProfile(k,s)]));
  const encounters=otherworldEncounters(s,actorId);
  for(const p of people)if(p.otherworld&&p.id!==actorId)p.otherworld.decision=otherworldDecision(s,p.id,actorId);
  const proposal=own(x,'seed')?seedProposal(s,actorId,x.seed):
   own(x,'arrival')?otherworldArrival(s,{...x.arrival,actorId}):
   own(x,'lesson')?cultureLesson(s,{...x.lesson,actorId}):
   own(x,'tradition')?cultureEncounter(s,{actorId,tradition:x.tradition}):
   own(x,'rehearsal')?culturePractice(s,{...x.rehearsal,actorId}):undefined;
  return structuredClone({campaignId:s.campaignId,actorId,revision:s.revision,time:s.time,rulesVersion:s.rulesVersion,gmGuide,
   location:s.actors[actorId].location,peoples:{people,profiles,...(x.history?{history:livingHistory(s,x.history==='local'?s.actors[actorId].location:undefined)}:{}),...(x.population?{population:populationSurvey(s)}:{}),...(x.legacies?{legacies:{civilisations:legacySurvey(s),wars:warHistory(s)}}:{}),...(x.nations?{nations:nationalSurvey(s)}:{}),...(x.homelands?{homelands:homelandMap(s)}:{}),demigod:seedProfile(),...(encounters.length?{encounters}:{}),...(proposal?{proposal}:{})}});
 }
 if(only(selection,['recall'])&&own(selection,'recall')){
  const x=selection.recall;
  if(!only(x,['actorIds','topics','since','learning'])||own(x,'actorIds')&&(!list(x.actorIds,k=>id(k)&&own(s.actors,k))||x.actorIds.length>20)||
     own(x,'since')&&(!uint(x.since)||x.since>s.revision))throw Error('invalid scene recall');
  // Keep GM interpretation separate from what the viewpoint can recall.
  const portrayals=Object.fromEntries((x.actorIds??[]).flatMap(id=>{
   const p=privatePortrayal(s,id);
   return p?[[id,p]]:[];
  }));
  return structuredClone({campaignId:s.campaignId,actorId,revision:s.revision,time:s.time,rulesVersion:s.rulesVersion,gmGuide,
   location:s.actors[actorId].location,recall:sceneMemory(s,actorId,x),...(Object.keys(portrayals).length?{portrayals}:{})});
 }
 if(only(selection,['creation'])&&own(selection,'creation')){
  const creation=previewAppraisal(s,selection.creation);
  return {campaignId:s.campaignId,actorId,revision:s.revision,time:s.time,rulesVersion:s.rulesVersion,gmGuide,creation};
 }
 if(only(selection,['checks'])&&own(selection,'checks')){
  const checks=skillContext(s,actorId,selection.checks);
  return structuredClone({campaignId:s.campaignId,revision:s.revision,time:s.time,rulesVersion:s.rulesVersion,gmGuide,actorId,location:s.actors[actorId].location,checks});
 }
 if(!only(selection,['location','actorIds','entityIds','contextual','combat','pacing'])||own(selection,'pacing')&&selection.combat!==true||selection.combat!==undefined&&typeof selection.combat!=='boolean'||selection.contextual!==undefined&&typeof selection.contextual!=='boolean'||selection.location!==undefined&&(!id(selection.location)||!own(s.world.entities,selection.location))||!list(selection.actorIds??[],k=>id(k)&&own(s.actors,k))||!list(selection.entityIds??[],k=>id(k)&&own(s.world.entities,k))||(selection.actorIds??[]).length>20||(selection.entityIds??[]).length>20)throw Error('invalid GM context selection');
 const combatGuide=selection.combat?{...combatDirection,...(own(selection,'pacing')?combatPassages(s,[actorId,...(selection.actorIds??[])],selection.pacing):{})}:undefined;
 const player=s.actors[actorId],location=selection.location??player.location,region=regionAt(s,location),known=new Set(player.knowledge);
 const localIds=Object.keys(s.actors).filter(k=>s.actors[k].location===location&&!deceased(s,k));
 const actors=[...new Set([actorId,...localIds,...(selection.actorIds??[])])],actorSet=new Set(actors),entities=new Set([location,...(selection.entityIds??[])]);
 for(let k=region;k;k=s.worldScopes[k]?.parent)entities.add(k);
 const jurisdiction=jurisdictionAt(s,location),community=settlementProfile(s,location);
 if(jurisdiction)for(const k of [jurisdiction.sovereign,jurisdiction.administration,jurisdiction.controller,jurisdiction.civic])if(k)entities.add(k);
 // Local and explicitly requested people, their institutions and actual
 // households. Other distant people remain available by explicit selection.
 const organisations=Object.fromEntries(Object.entries(s.organisations??{}).filter(([k,o])=>entities.has(k)||s.world.entities[k]?.links.some(l=>l.kind==='entity'&&l.id===location)||Object.keys(o.members).some(a=>actorSet.has(a))));
 for(const k of Object.keys(organisations))entities.add(k);
 const familyIds=new Set(actors.flatMap(k=>s.kinship?.[k]?.houses??[]));for(const k of familyIds)entities.add(k);
 for(const [k,e] of Object.entries(s.world.entities))if(e.links.some(l=>l.kind==='entity'&&l.id===location||l.kind==='actor'&&actorSet.has(l.id)))entities.add(k);
 const tasks=selection.contextual?Object.entries(s.targets).filter(([,t])=>t.location===location&&t.context&&only(t,['location','progress','context','physical','opportunity','affiliation','secret'])).map(([id,t])=>({id,...t})):undefined;
 const factIds=new Set(actors.flatMap(k=>[...(s.backgrounds?.[k]?.events??[]).map(e=>e.fact),...(s.kinship?.[k]?.fact?[s.kinship[k].fact]:[]),...Object.values(s.kinship?.[k]?.parentFacts??{}),...Object.values(s.kinship?.[k]?.caregivers??{}).map(r=>r.fact)]));
 // Contextual dialogue needs the information a present speaker can
 // actually share, including knowledge acquired outside the local region.
 // Keep these private GM records distinct from player-visible facts.
 for(const id of actors)for(const k of s.actors[id].agency?.shareable??[])if(s.actors[id].knowledge.includes(k))factIds.add(k);
 const dialogue=Object.values(s.history??{}).flatMap(h=>{
  const r=h.result,d=r?.social?.dialogue;
  return d&&actorSet.has(d.speaker)&&actorSet.has(d.npc)?[{revision:r.revision,...d,outcome:r.social.outcome}]:[];
 }).sort((x,y)=>x.revision-y.revision).slice(-24);
 if(tasks)for(const t of tasks)for(const k of [...t.context.requiresKnowledge,...t.context.successFacts])factIds.add(k);
 // Memories travel with their holders. An archive or a neighbourhood need
 // not be a selectable actor or the current physical location.
 const local=localTraditions(s,location);
 for(const a of actors)for(const k of s.actors[a].knowledge)if(culturalRecord(k))factIds.add(k);
 const facts=Object.entries(s.world.facts).filter(([k,f])=>entities.has(f.entityId)||factIds.has(k)||culturalRecord(k)&&local.has(f.entityId)).map(([id,f])=>({id,...f,knownToPlayer:known.has(id)}));
 const practice=practiceContexts(s,selection.actorIds);
 const people=actors.map(id=>{
  const a=s.actors[id],n=a.agency;
  const direction=selection.actorIds?.includes(id)?privateDirection(s,id):undefined;
  const selectedCombat=selection.combat===true&&(selection.actorIds??[]).includes(id);
  const readiness=selectedCombat&&a.living?{cultivationRestricted:restrictedTitle(s,id),attribute:a.attribute,proficiency:a.proficiency,body:embodiedCapability(s,id),guards:intrinsicDurability(s,id),manifestations:restrictedTitle(s,id)?[]:personalManifestations(s,id),...evolutionView(s,id)}:{};
  const company=selection.actorIds?.includes(id)?companyProfile(s,id,readiness.manifestations):undefined;
  const portrayal=privatePortrayal(s,id);
  return {id,...(portrayal?{portrayal}:{}),...(company?{company}:{}),...(direction?{direction}:{}),...(practice[id]?{practiceContext:practice[id]}:{}),...(tasks||selectedCombat?{...ordinarySkillView(s,id),...(s.checkProfiles?.[id]?{checkProfile:s.checkProfiles[id]}:{})}:{}),name:a.living?.name,...presentationView(a.living),...(a.living?.presentation?{presentationBasis:a.living.presentation.profile.basis}:{}),location:a.location,gender:a.living?.gender,race:raceOf(a.living),ageSeconds:s.lifecycles?.[id]?s.lifecycles[id].ageSeconds+((s.lifecycles[id].death?.time??s.time)-s.lifecycles[id].registeredAt):undefined,birthDate:birthDate(s,id)??undefined,deceased:deceased(s,id),knowledge:a.knowledge,career:a.career,background:s.backgrounds?.[id],kinship:s.kinship?.[id],native:gmNativeAttainments(s,id,selectedCombat),...(selectedCombat?{combat:{...readiness,style:n?.combatStyle,coordinates:a.combatCoordinates,health:a.living?.health,mana:a.mana,...equipmentView(s,id),...inheritanceView(s,id),...(a.living?{naturalCapabilities:naturalCapabilities(a.living,s)}:{})}}:{}),...(a.living?.development?{development:a.living.development}:{}),...(s.divinities?.[id]?{divinity:s.divinities[id]}:{}),...(s.economy?.balances&&own(s.economy.balances,id)?{coins:s.economy.balances[id]}:{}),...(n?{personality:n.personality,relationships:n.relationships,goals:n.goals,shareable:n.shareable,carePolicy:n.carePolicy,recentMemory:n.memory.filter(m=>actorSet.has(m.actorId)).slice(-12)}:{}),memberships:Object.entries(organisations).filter(([,o])=>own(o.members,id)).map(([org,o])=>({org,...o.members[id]}))};
 });
 const culture=culturalVoices(s,local,facts,people);
 const routes=Object.entries(s.targets).filter(([,t])=>t.travel&&(t.location===location||t.travel.to===location)).map(([id,t])=>({id,from:t.location,...t.travel}));
 const civic=Object.fromEntries(Object.entries(s.civilianSettlements??{}).filter(([,c])=>c.location===location));
 const relatedPolitics={treaties:Object.fromEntries(Object.entries(s.politics?.treaties??{}).filter(([,t])=>own(organisations,t.from)||own(organisations,t.to))),rivalries:(s.politics?.rivalries??[]).filter(t=>own(organisations,t.from)||own(organisations,t.to))};
 const architecture=architectureView(s,actorId);
 return structuredClone({campaignId:s.campaignId,actorId,revision:s.revision,time:s.time,rulesVersion:s.rulesVersion,gmGuide,...(!Object.keys(selection).length?{play:playContext(s,actorId,{})}:{}),...(architecture.length?{architecture}:{}),location,region,entities:Object.fromEntries([...entities].filter(k=>own(s.world.entities,k)).map(k=>[k,s.world.entities[k]])),facts,people,organisations,treasuries:Object.fromEntries(Object.keys(organisations).filter(k=>own(s.economy?.balances,k)).map(k=>[k,s.economy.balances[k]])),families:Object.fromEntries([...familyIds].filter(k=>own(s.families,k)).map(k=>[k,s.families[k]])),civic,...(jurisdiction?{jurisdiction}:{}),...(community?{community}:{}),politics:relatedPolitics,routes,recentDialogue:dialogue,...(culture?{culture}:{}),...(combatGuide?{combatGuide}:{}),...(tasks?{contextualTasks:tasks}:{}),...(s.calendars?{date:localCalendarDate(s,location)}:{})});
}
// Context-specific attempts use the original hybrid d20 owner, not a generic power law.
// Finite contextual work uses the ordinary opportunity capacity rather than
// a second completion counter. A personal attempt keeps its original limit.
// Ordinary local work can depend on another completed task. Follow the
// existing target references at authoring time to reject circular dependencies.
function validContextCompletion(s,t){
 const seen=new Set([t]);let next=t;
 while(own(next.context,'requiresCompletion')){
  const k=next.context.requiresCompletion,source=s.targets[k],c=source?.context;
  if(!id(k)||!c||seen.has(source)||source.location!==t.location||source.secret||c.sharedSurvey||c.sharedJustice||c.research||c.publicNotice||!only(source,['location','progress','context','physical','opportunity','affiliation',...commissionedNative(s,source)]))return false;
  seen.add(source);next=source;
 }
 return true;
}
const sharedContextWork=t=>!!t.opportunity&&!own(t.context,'actorId')&&!!(t.context.requirements||t.context.reward||t.context.requiresCompletion||t.affiliation);
const foundationId=x=>id(x)&&/^personal-[0-9a-f]{32}$/.test(x);
const offering=x=>['share','pass','bequeath','embody','summon'].includes(x?.kind);
// Only the GM can register a birth. An invocation cannot supply a controller,
// accomplishments, pre-existing relationships, memories or a second purse.
export function manifestationBody(t,now){
 const {body:b}=t.context.manifestationLink;
 const living=ordinaryHuman(b.name);living.origin='manifestation';
 return {controller:'world',living,location:t.location,attribute:b.attribute,proficiency:b.proficiency,
  mana:b.mana,knowledge:[...t.context.requiresKnowledge],agency:{
   personality:structuredClone(b.personality),goals:structuredClone(b.goals),relationships:{},memory:[],consents:[],
   shareable:[],carePolicy:'trusted',routine:{interval:b.interval,nextAt:now}
  }};
}
function validBirth(s,t,c,x){
 const b=x.body;
 if(!only(b,['name','attribute','proficiency','mana','personality','goals','interval'])||!text(b.name)||b.name.length>100||
    !uint(b.attribute)||!uint(b.proficiency)||!uint(b.mana)||b.mana>c.cost||!uint(b.interval)||!b.interval||
    !only(b.personality,['ambition','diligence','caution','compassion','sociability'])||
    !Array.isArray(b.goals)||b.goals.some(g=>!only(g,['id','intent','targetId','motive','priority','repeat','done','requiresKnowledge','cooldown'])||g.done!==false))return false;
 if(t.progress)return s.actors[x.to]?.controller==='world'&&s.actors[x.to].living?.origin==='manifestation'&&!!s.actors[x.to].agency;
 // A failed one-use invocation creates nothing and releases the name.
 if(!c.uses)return true;
 if(own(s.actors,x.to)||targetValues(s).some(other=>other!==t&&other.context?.uses&&other.context.manifestationLink?.kind==='summon'&&other.context.manifestationLink.to===x.to))return false;
 const actor=manifestationBody(t,s.time);
 validateAgency({...s,actors:{...s.actors,[x.to]:actor}},x.to);
 return true;
}
// Bodily commands have to refer to an actual physical action of the
// original bearer. No rewards, extra applications or chains of commands.
function bodyTarget(t,owner,site){
 const c=t?.context;
 return only(t,['location','progress','context','combat'])&&t.location===site&&
  only(c,['actorId','description','dc','cost','seconds','uses','requiresKnowledge','successFacts'])&&
  c.actorId===owner&&c.successFacts?.length===0;
}
function plainMotion(t,owner,site){
 const p=t?.combat;
 return bodyTarget(t,owner,site)&&only(p,['kind','from','to','requires','repeatable'])&&p.kind==='reposition'&&Array.isArray(p.requires)&&p.requires.includes('movement');
}
function possessionTarget(t,owner,site,director){
 const p=t?.combat;
 if(!p||!bodyTarget(t,owner,site))return false;
 if(p.kind==='reposition')return plainMotion(t,owner,site);
 if(p.kind==='guard')return p.mode!=='counter'&&only(p,['kind','mode','requires','repeatable']);
 // Repeatable contacts use the engine's ordinary early response window.
 return p.kind==='strike'&&p.repeatable===true&&p.damageKind==='kinetic'&&!p.fatal&&
  p.opponent!==director&&p.opponent!==owner&&Array.isArray(p.requires)&&p.requires.includes('movement')&&p.requires.includes('grip')&&
  only(p,['kind','opponent','damage','damageKind','requires','tempo','reach','repeatable','fatal']);
}
const growthGate=x=>(!own(x,'stage')||validStage(x.stage))&&
 (!own(x,'mastered')||list(x.mastered,id)&&x.mastered.length>0);
function validControl(x){
 if(!x.bodily||!Array.isArray(x.control)||!x.control.length)return false;
 let total=0;
 for(const rule of x.control){
  if(!only(rule,['stage','mastered','bonus','protect','steady'])||!growthGate(rule)||!rule.stage&&!rule.mastered||
     !['bonus','protect','steady'].some(k=>own(rule,k)))return false;
  if(own(rule,'bonus')){
   if(!uint(rule.bonus)||!rule.bonus||!uint(total+rule.bonus))return false;
   total+=rule.bonus;
  }
  if(own(rule,'steady')&&rule.steady!==true)return false;
  if(own(rule,'protect')&&(!list(rule.protect,id)||!rule.protect.length||
     !rule.protect.every(k=>x.possession?.actions.includes(k))))return false;
 }
 return true;
}
function validGrowth(t,c,b){
 if(!growthGate(b))return false;
 if(own(b,'ease')){
  const x=b.ease;
  if(!only(x,['stage','mastered','stamina'])||!growthGate(x)||!x.stage&&!x.mastered||
     !uint(x.stamina)||!x.stamina||!b.stamina||x.stamina>b.stamina||b.grant)return false;
 }
 if(!own(b,'growth'))return true;
 // A trial consumes one ordinary opportunity. Neither a shared privilege,
 // a native activation nor an item purchase can award the owner's mastery.
 if(b.grant||b.supplyMana||b.ease||!only(t,['location','progress','context'])||
    !only(c,['actorId','description','dc','cost','seconds','uses','requiresKnowledge','minimumAttribute',
     'successFacts','requirements','requiresCompletion','manifestation'])||
    c.successFacts.length||c.uses+t.progress>1)return false;
 const x=b.growth;
 if(only(x,['stage','appearance']))return validStage(x.stage)&&!stageReached(b.stage,x.stage)&&
  (!own(x,'appearance')||text(x.appearance)&&x.appearance===x.appearance.trim()&&x.appearance.length<=500);
 return only(x,['master','uses'])&&id(x.master)&&b.proven.includes(x.master)&&
  !b.mastered?.includes(x.master)&&(!own(x,'uses')||uint(x.uses)&&x.uses>0);
}
// A registered choice can change one part of a manifestation. No player
// declaration sets the pool, supply or duration of a maintained effect.
function validFormBinding(s,t,c,b){
 const keys=['sustain','draw','release','store','reclaim','forge','anchor','archive'].filter(k=>own(b,k));
 if(own(b,'refill')&&(!validFormList([b.refill])||!b.draw||b.grant||b.supplyMana||c.successFacts.length||
    !only(t,['location','progress','context'])))return false;
 if(!keys.length)return true;
 if(keys.length!==1||b.fusion||b.growth||c.uses+t.progress>1||t.covenantUse?.guardian||
    !only(c,['actorId','description','dc','cost','seconds','uses','requiresKnowledge','minimumAttribute',
     'successFacts','requirements','requiresCompletion','manifestation']))return false;
 if(keys[0]==='archive')return only(t,['location','progress','context'])&&validArchiveTask(s,c,b);
 if(keys[0]==='draw'){
  if(!validFormList(b.draw,true)||b.refill&&b.draw.some(d=>d.slot===b.refill.slot))return false;
  if(!own(t,'combat'))return true;
  // Keep one-shot physical contacts under the ordinary combat planner.
  const p=t.combat;
  return only(t,['location','progress','context','combat'])&&!b.grant&&!b.supplyMana&&!c.successFacts.length&&
   Array.isArray(p?.requires)&&p.requires.includes('movement')&&(
    p.kind==='reposition'&&only(p,['kind','from','to','requires'])||
    p.kind==='guard'&&['brace','evade'].includes(p.mode)&&only(p,['kind','mode','requires'])||
    p.kind==='strike'&&p.damageKind==='kinetic'&&p.requires.includes('grip')&&
     only(p,['kind','opponent','damage','damageKind','requires','reach','tempo']));
 }
 if(b.grant||b.supplyMana||c.successFacts.length||!only(t,['location','progress','context']))return false;
 if(keys[0]==='release')return id(b.release);
 if(keys[0]==='forge'){
  const x=b.forge;
  return !c.requirements&&only(x,['name','items','surrender'])&&x.surrender===true&&
   text(x.name)&&x.name.trim()===x.name&&x.name.length<=100&&list(x.items,id)&&x.items.length>1&&
   x.items.every(k=>own(s.goods?.items,k));
 }
 if(keys[0]==='anchor'){
  const x=b.anchor;
  return !c.requirements&&only(x,['item','backlash'])&&id(x.item)&&
   s.goods?.items[x.item]?.creationRecord?.facility?.location===t.location&&
   (!own(x,'backlash')||uint(x.backlash)&&x.backlash>0);
 }
 if(keys[0]==='store'||keys[0]==='reclaim'){
  const item=b[keys[0]];
  return !c.requirements&&id(item)&&own(s.goods?.items,item);
 }
 const p=b.sustain;
 return only(p,['slot','forms','seconds','uses','local','decay','refillable','reference'])&&id(p.slot)&&
  (!own(p,'reference')||validReference(s,p.reference)||distinctReferences(s,p.reference))&&
  (!own(p,'refillable')||p.refillable===true&&!!p.uses)&&
  ['seconds','uses','decay'].every(k=>!own(p,k)||uint(p[k])&&p[k]>0)&&(!p.decay||!!p.uses)&&
  (!own(p,'local')||p.local===true)&&Array.isArray(p.forms)&&p.forms.length>0&&
  p.forms.every(x=>only(x,['id','name','appearance','item'])&&
    (!own(x,'item')||!p.refillable&&id(x.item)&&own(s.goods?.items,x.item)&&!!p.seconds&&!c.requirements)&&id(x.id)&&text(x.name)&&x.name.trim()===x.name&&x.name.length<=100&&
    (!own(x,'appearance')||text(x.appearance)&&x.appearance.length<=500))&&
  new Set(p.forms.map(x=>x.id)).size===p.forms.length&&
  list(p.forms.filter(x=>x.item).map(x=>x.item),id);
}
// Fusion parts are one-use workings. Their one shared check can open
// several discoveries and dependencies, never chain a second reward,
// attack, permission, proof of a skill or independent actor's decision.
function validFusionPart(s,t,c,b){
 const p=t.combat;
 if(own(t,'combat')&&(!p||b.supplyMana||b.ease||c.successFacts.length||!Array.isArray(p.requires)||!p.requires.includes('movement')||
   !(p.kind==='reposition'&&only(p,['kind','from','to','requires'])||
     p.kind==='guard'&&['brace','evade'].includes(p.mode)&&only(p,['kind','mode','requires']))))return false;
 return b.fusion===true&&b.proven.length===1&&!b.grant&&!b.growth&&c.uses+t.progress<=1&&
  only(t,['location','progress','context','combat'])&&
  only(c,['actorId','description','dc','cost','seconds','uses','requiresKnowledge','minimumAttribute',
   'successFacts','requiresCompletion','manifestation'])&&
  c.successFacts.every(k=>s.world.facts[k].kind==='fact'&&!s.world.facts[k].skillAttainment);
}
function validArtDecision(s,t,c,x){
 if(s.embodiedAscension!==true||!only(t,['location','progress','context'])||
    !only(c,['actorId','description','dc','cost','seconds','uses','requiresKnowledge','successFacts','manifestationLink'])||
    !c.requiresKnowledge.length||!own(c,'actorId')||!s.actors[c.actorId].living||c.uses+t.progress>1)return false;
 if(offering(x)){
  if(!foundationId(x.foundation)||!list(x.proven,id)||!x.proven.length||!id(x.to)||x.to===c.actorId)return false;
  const fields=['kind','to','foundation','proven'];
  if(x.kind==='share'&&own(x,'archive')){
   if(!list(x.archive,k=>archiveRights.includes(k))||!x.archive.length)return false;
   fields.push('archive');
   if(own(x,'works')){
    if(!list(x.works,k=>validReference(s,k))||!x.works.length)return false;
    fields.push('works');
   }
  }
  if(x.kind!=='embody'&&x.kind!=='summon')return !!s.actors[x.to]?.living&&only(x,fields);
  if(own(x,'bodily')&&x.bodily!==true||!(!own(x,'contest')&&!own(x,'reach')||x.contest==='soul'&&uint(x.reach)&&x.reach>0))return false;
  if(own(x,'possession')){
   const p=x.possession;
   if(!x.bodily||!only(p,['seconds','actions'])||!uint(p.seconds)||!p.seconds||!list(p.actions,id)||!p.actions.length||
      !p.actions.every(k=>possessionTarget(s.targets[k],c.actorId,t.location,x.to)))return false;
  }
  if(own(x,'control')&&!validControl(x))return false;
  if(own(x,'backlash')&&(!uint(x.backlash)||!x.backlash))return false;
  if(own(x,'voluntary')&&(x.kind!=='embody'||x.voluntary!==true))return false;
  fields.push('contest','reach','bodily','possession','control','backlash','voluntary');
  if(x.kind==='summon')return only(x,[...fields,'body'])&&validBirth(s,t,c,x);
  const actor=s.actors[x.to];
  return actor?.controller==='world'&&!!actor.living&&!!actor.agency&&only(x,fields);
 }
 if(!rec(x)||!id(x.offer))return false;
 const target=s.targets[x.offer],source=target?.context,terms=source?.manifestationLink;
 if(!offering(terms))return false;
 const aspect=terms.kind==='embody'||terms.kind==='summon';
 if(x.kind==='channel'&&x.takeover===true){
  return aspect&&!!terms.possession&&only(x,['kind','offer','takeover'])&&source.actorId===c.actorId&&target.location===t.location;
 }
 if(['possess','resist','relinquish'].includes(x.kind)){
  return aspect&&!!terms.possession&&only(x,['kind','offer'])&&target.location===t.location&&
   (x.kind!=='possess'||terms.contest==='soul')&&c.actorId===(x.kind==='resist'?source.actorId:terms.to);
 }
 if(x.kind==='compel'||x.kind==='channel'){
  return aspect&&terms.bodily===true&&only(x,['kind','offer','route'])&&id(x.route)&&
   plainMotion(s.targets[x.route],source.actorId,t.location)&&
   (x.kind==='compel'?terms.contest==='soul'&&terms.to===c.actorId:source.actorId===c.actorId);
 }
 if(!only(x,['kind','offer']))return false;
 if(x.kind==='dismiss'||x.kind==='recall')return terms.kind==='summon'&&source.actorId===c.actorId&&target.location===t.location;
 if(x.kind==='release'&&terms.voluntary)return terms.kind==='embody'&&c.actorId===terms.to;
 if(['suppress','restore','liberate','usurp'].includes(x.kind)){
  if(!aspect)return false;
  return x.kind==='usurp'?terms.contest==='soul'&&c.actorId===terms.to:c.actorId===source.actorId;
 }
 return terms.kind!=='summon'&&['accept','decline','withdraw','release'].includes(x.kind)&&target.location===t.location&&
  (x.kind!=='release'||terms.kind==='share')&&c.actorId===(x.kind==='withdraw'?source.actorId:terms.to);
}
// The partner authorises only the disclosed applications of the same
// foundation. A supporter never grants power to a different borrower.
function validSupport(s,c,b){
 const terms=s.targets[b.support]?.context,x=terms?.manifestationLink;
 return id(b.support)&&!b.grant&&!b.fusion&&!b.store&&!b.reclaim&&!b.forge&&!b.anchor&&!b.release&&
  terms?.actorId===c.actorId&&x?.kind==='embody'&&x.voluntary===true&&x.foundation===b.foundation&&
  Array.isArray(x.proven)&&b.proven.every(k=>x.proven.includes(k));
}
function validArtGrant(s,t,b){
 const origin=s.targets[b.grant],terms=origin?.context?.manifestationLink;
 return id(b.grant)&&offering(terms)&&origin.location===t.location&&terms.to===t.context.actorId&&
  !!terms.archive===!!b.archive&&b.foundation===terms.foundation&&Array.isArray(terms.proven)&&b.proven.every(k=>terms.proven.includes(k));
}
// A named, finite commission can require one ordinary native delivery.
 // The native owner still validates and pays its own application; contextual
 // work owns payroll, credentials, supplies and the disclosed outcome.
 // No combat, geographical release, personal manifestation, or implicit
 // shared access to another actor's instrument or cooperative permission.
 export function validateContext(s,t){
 const c=t.context;
 if(!only(c,['actorId','description','dc','check','method','rehearsal','cost','seconds','uses','requiresKnowledge','minimumAttribute','successFacts','riftSurvey','sharedSurvey','siteSurvey','sharedJustice','research','publicNotice','requirements','reward','requiresCompletion','manifestation','manifestationLink','culturalLesson','aetherWork'])||(!((sharedContextWork(t)||c.sharedSurvey===true||c.sharedJustice===true||c.publicNotice===true||own(c,'research')||sharedCivicOrder(t))&&!own(c,'actorId'))&&(!id(c.actorId)||!own(s.actors,c.actorId)))||!text(c.description)||!own(c,'check')&&own(c,'dc')&&(!uint(c.dc)||!c.dc)||!uint(c.cost)||!uint(c.seconds)||!c.seconds||(finiteCivicConvoy(t)?!uint(c.uses)||c.uses>100:![0,1].includes(c.uses))||!list(c.requiresKnowledge,factId)||!list(c.successFacts,factId)||[...c.requiresKnowledge,...c.successFacts].some(k=>!own(s.world.facts,k))||c.minimumAttribute!==undefined&&!uint(c.minimumAttribute)||['profession','travel','social','healthCare','nativePractice','nativeChallenge','goods','organisation','political'].some(k=>own(t,k)))throw Error('invalid contextual attempt');
 if(own(c,'culturalLesson'))validateCultureLesson(s,t);
 if(own(c,'aetherWork'))validateAetherWork(s,t);
 if(own(c,'manifestationLink')&&!validArtDecision(s,t,c,c.manifestationLink))throw Error('invalid manifestation decision');
 // Only a task registered in the world may draw on a personal source.
 // Bind the actor, place and knowledge as tightly as a local experiment.
 if(own(c,'manifestation')){
  const b=c.manifestation;
  if(!own(c,'actorId')||!c.requiresKnowledge.length||
     !only(b,['foundation','proven','within','supplyMana','stamina','grant','support','growth','stage','mastered','ease','fusion','sustain','draw','refill','release','store','reclaim','forge','anchor','archive'])||!foundationId(b.foundation)||
     !list(b.proven,id)||!b.proven.length||!validGrowth(t,c,b)||!validFormBinding(s,t,c,b)||own(b,'support')&&!validSupport(s,c,b)||
     own(b,'fusion')&&!validFusionPart(s,t,c,b)||own(b,'grant')&&!validArtGrant(s,t,b)||own(b,'within')&&(!uint(b.within)||!b.within)||
     own(b,'supplyMana')&&b.supplyMana!==true||own(b,'stamina')&&(!uint(b.stamina)||!b.stamina)||
     !only(t,['location','progress','context','physical','arcaneUse','runicUse','martialUse','soulAccess','dimensionalUse','transmutationUse','covenantUse','mysticismUse',...(b.fusion||b.draw?['combat']:[])])||
     b.supplyMana&&(t.physical?.feat||!t.arcaneUse&&!t.runicUse&&!c.cost))
   throw Error('invalid manifestation access');
 }
 if(own(c,'check'))validateCheck(s,t);
 else if(!own(c,'dc'))validateRoutine(s,t);
 if(own(c,'method'))validateMethodCheck(s,t);
 if(own(c,'rehearsal'))rehearsalBasis(s,t);
 const commission=commissionedNative(s,t);
 if(own(t,'opportunity')&&(!only(t,['location','progress','context','physical','opportunity','affiliation',...commission])||t.opportunity.intent!=='attempt'||!own(s.world.facts,t.opportunity.knowledge)||!c.requiresKnowledge.includes(t.opportunity.knowledge)||c.publicNotice||c.sharedJustice||c.research||c.riftSurvey||c.siteSurvey))throw Error('invalid contextual opportunity');
 if(own(c,'requiresCompletion')&&(!only(t,['location','progress','context','physical','opportunity','affiliation'])||c.publicNotice||c.sharedJustice||c.sharedSurvey||c.research||c.riftSurvey||c.siteSurvey||!validContextCompletion(s,t)))throw Error('invalid contextual dependency');
 if(own(c,'reward')){
  const x=c.reward;
  if(!t.opportunity||t.opportunity.uses>1||!only(x,['payer','coins'])||!id(x.payer)||own(s.actors,x.payer)||!own(s.economy?.balances,x.payer)||!uint(x.coins)||!x.coins||t.affiliation&&t.affiliation.id!==x.payer||c.successFacts.some(k=>s.world.facts[k].discovery!=='resolved'||c.requiresKnowledge.includes(k)))throw Error('invalid contextual reward');
 }
 if(t.opportunity&&t.affiliation&&t.opportunity.uses>1)throw Error('invalid contextual institutional contribution');
 // Ordinary contextual work may require real equipment, consumables and
 // existing professional credentials. Shared work requires a finite offer.
 if(own(c,'requirements')){
  const x=c.requirements,stockMap=m=>rec(m)&&Object.keys(m).length<=16&&Object.entries(m).every(([k,n])=>own(s.goods?.items,k)&&Number.isSafeInteger(n)&&n>0&&!s.goods.items[k].creationRecord);
  if(!only(x,['tools','supplies','credential','facility'])||!stockMap(x.tools)||!stockMap(x.supplies)||!Object.keys(x.tools).length&&!Object.keys(x.supplies).length&&!own(x,'credential')&&!own(x,'facility')||!only(t,['location','progress','context','physical','opportunity','affiliation',...commission])||c.publicNotice||c.sharedJustice||c.research||c.siteSurvey||c.riftSurvey||!own(c,'actorId')&&!t.opportunity||c.successFacts.some(k=>s.world.facts[k].discovery!=='resolved'||c.requiresKnowledge.includes(k)))throw Error('invalid contextual requirements');
  if(own(x,'credential'))validateCredential(s,x.credential);
  if(own(x,'facility')){
   const u=x.facility,b=s.goods?.items[u?.item]?.creationRecord;
   if(!only(u,['item','property','minimum'])||!id(u.item)||b?.facility?.location!==t.location||
      !s.goods.recipes[b.design].creation.facility.durability||!id(u.property)||!own(b.properties,u.property)||
      !Number.isSafeInteger(u.minimum)||u.minimum<1||c.culturalLesson)throw Error('invalid facility requirement');
  }
 }
 if(own(c,'publicNotice')&&(c.publicNotice!==true||!only(t,['location','progress','context'])||!only(c,['publicNotice','description','dc','cost','seconds','uses','requiresKnowledge','successFacts'])||c.dc!==1||c.cost!==0||c.uses!==1||c.requiresKnowledge.length||!c.successFacts.length||c.successFacts.some(k=>s.world.facts[k].discovery!=='narrative'||s.world.facts[k].kind!=='fact')))throw Error('invalid public notice');
 if(own(c,'research')){
  const x=c.research,stockMap=m=>rec(m)&&Object.keys(m).length<=16&&Object.entries(m).every(([k,n])=>own(s.goods?.items,k)&&Number.isSafeInteger(n)&&n>0);
  // Research can require one ordinary personal native application. The
  // native owner still checks mastery, materials/charge and paid output;
  // the research owner retains samples, tools and private discoveries.
  const nativeKeys=['arcaneUse','martialUse','runicUse','soulAccess','dimensionalUse','transmutationUse','mysticismUse','godhoodUse','covenantUse'],native=nativeKeys.filter(k=>own(t,k));
  const personal=native.length===1&&own(c,'actorId')&&(
   native[0]==='arcaneUse'?only(t.arcaneUse,['spell','application'])&&!s.arcaneSpells?.[t.arcaneUse.spell]?.sustained:
   native[0]==='martialUse'?only(t.martialUse,['law','technique','application']):
   native[0]==='runicUse'?only(t.runicUse,['site','application'])&&!s.runicSites?.[t.runicUse.site]?.host:
   native[0]==='soulAccess'?only(t.soulAccess,['law','minimum','su','focus']):
   native[0]==='dimensionalUse'?only(t.dimensionalUse,['law','application','anchor','routing'])&&['weave','fold'].includes(t.dimensionalUse.application):
   native[0]==='transmutationUse'?only(t.transmutationUse,['law','application','coupling'])&&t.transmutationUse.application==='cellular':
   native[0]==='mysticismUse'?only(t.mysticismUse,['law','site','mode','focus'])&&t.mysticismUse.mode==='manifestation':
   native[0]==='covenantUse'?only(t.covenantUse,['law','pact','mode','method','focus'])&&t.covenantUse.mode==='cooperative':
   only(t.godhoodUse,['law','domain','mode','shaping'])&&t.godhoodUse.mode==='anchor'
  );
  if(!only(x,['tools','samples','language','practice'])||own(x,'practice')&&(!(c.dc>0)||c.check||!validResearchPractice(s,x.practice))||x.language!==undefined&&!validLanguageRequirement(s,x.language)||!stockMap(x.tools)||!stockMap(x.samples)||c.uses!==1||!c.successFacts.length||!c.requiresKnowledge.length||c.successFacts.some(k=>s.world.facts[k].discovery!=='resolved'||c.requiresKnowledge.includes(k))||own(c,'sharedSurvey')||own(c,'sharedJustice')||own(c,'siteSurvey')||own(c,'riftSurvey')||!only(t,['location','progress','context','physical',...(personal?native:[])]))throw Error('invalid contextual research');
 }
 if(own(c,'sharedJustice')&&(c.sharedJustice!==true||own(c,'actorId')||c.uses!==1||c.successFacts.length||!only(t,['location','progress','context'])||own(c,'sharedSurvey')||own(c,'siteSurvey')||own(c,'riftSurvey')||!Object.entries(s.justiceActions??{}).some(([k,p])=>s.targets[k]===t&&sharedJusticeKinds.includes(p.kind)&&!own(p,'offense'))))throw Error('invalid shared justice procedure');
 // A shared observation can concern an ordinary local mystery, not only a
 // formally mapped region or a spatial aperture. The GM establishes the
 // facts first; only a successful, personally funded survey discloses them.
 if(own(c,'sharedSurvey')&&(c.sharedSurvey!==true||own(c,'actorId')||c.uses!==1||own(c,'riftSurvey')&&own(c,'siteSurvey')||!only(t,['location','progress','context','physical','opportunity'])||!c.successFacts.length||!own(c,'riftSurvey')&&!own(c,'siteSurvey')&&c.successFacts.some(k=>s.world.facts[k].discovery!=='resolved'||c.requiresKnowledge.includes(k))))throw Error('invalid shared survey');
 if(own(c,'siteSurvey')){const region=s.worldScopes?.[c.siteSurvey];if(c.sharedSurvey!==true||region?.kind!=='region'||!region.locations.includes(t.location)||!c.successFacts.includes(region.fact))throw Error('invalid site survey');}
 // A survey must be tied to an actual directed aperture at its origin and
 // reveal its resolved-only fact, rather than handing out native proof.
 if(own(c,'riftSurvey')){const r=s.dimensionalRifts?.[c.riftSurvey];if(!id(c.riftSurvey)||!r||s.dimensionalAnchors?.[r.from]?.location!==t.location||!c.successFacts.includes(r.fact)||s.world.facts[r.fact]?.discovery!=='resolved')throw Error('invalid rift survey');}
}
export function prepareContext(a,t,q,s){
 const c=t.context;if(!c||(c.research?own(c,'actorId')&&c.actorId!==q.actorId:c.sharedSurvey!==true&&c.sharedJustice!==true&&c.publicNotice!==true&&!sharedContextWork(t)&&!sharedCivicOrder(t)&&c.actorId!==q.actorId))return {reason:'unsupported'};
 if(c.publicNotice===true&&c.successFacts.every(k=>a.knowledge.includes(k)))return {reason:'already-known'};
 if(c.sharedSurvey===true&&c.successFacts.every(k=>a.knowledge.includes(k)))return {reason:'already-surveyed'};
 if(c.research&&c.successFacts.every(k=>a.knowledge.includes(k)))return {reason:'already-researched'};
 if(!c.uses)return {reason:'attempt-exhausted'};
 if(c.culturalLesson){
  const x=c.culturalLesson;
  if(!populationCanConverse(s,x.teacher)||!populationCanConverse(s,x.student))return {reason:'cultural-participant-unavailable'};
  const reason=cultureLessonBarrier(s,t);
  if(reason)return {reason};
 }
 if(c.riftSurvey!==undefined&&!canCrossRift(s.dimensionalRifts[c.riftSurvey],s.time,c.seconds))return {reason:'rift-unavailable'};
 if(c.requiresKnowledge.some(k=>!a.knowledge.includes(k))||!c.check&&a.attribute<(c.minimumAttribute??0))return {reason:'capability'};
 if(c.requiresCompletion&&s.targets[c.requiresCompletion].progress<1)return {reason:'contextual-prerequisite'};
 const feat=skillFeat(s,t);
 if(feat&&!skillReady(s,feat[1]))return {reason:'skill-mastery'};
 const reward=c.reward;
 if(reward){const balances=s.economy?.balances;if(!own(balances,q.actorId)||balances[reward.payer]<reward.coins)return {reason:'funds'};if(balances[q.actorId]>Number.MAX_SAFE_INTEGER-reward.coins)return {reason:'overflow'};}
 const requirements=c.requirements;
 // Open-ended local functions still require a particular physical work,
 // a real material property and current access. A description grants none.
 const use=requirements?.facility;
 if(use){
  const v=s.goods.items[use.item],f=s.goods.recipes[v.creationRecord.design].creation.facility,owner=facilityOwner(v);
  if(f.access!=='public'&&owner!==q.actorId&&!own(s.organisations?.[owner]?.members,q.actorId)||
     effectiveFacilityProperty(s,use.item,use.property)<use.minimum)return {reason:'facility-unavailable'};
 }
 if(requirements?.credential&&!hasCredential(a,requirements.credential))return {reason:'professional-capability'};
 if(requirements){const stock=s.goods?.stocks[q.actorId]??{};for(const k of new Set([...Object.keys(requirements.tools),...Object.keys(requirements.supplies)]))if((stock[k]??0)-(requirements.supplies[k]??0)<(requirements.tools[k]??0))return {reason:'contextual-materials'};}
 const x=c.research;
 if(x&&!languageReady(a,x.language))return {reason:'language-comprehension'};
 const practice=x?.practice?prepareResearchPractice(s,q.actorId,x.practice):null;
 if(practice?.reason)return practice;
 if(x){const stock=s.goods?.stocks[q.actorId]??{};for(const k of new Set([...Object.keys(x.tools),...Object.keys(x.samples)]))if((stock[k]??0)-(x.samples[k]??0)<(x.tools[k]??0))return {reason:'research-materials'};}
 // Professional experiments use the same reserves and wear as lessons.
 // Their supplies are already priced here, never as a second action.
 const batch=practice&&(Object.keys(x.tools).length||Object.keys(x.samples).length)?preparePracticeBatch(s,q.actorId,x):null;
 if(batch?.reason)return {reason:'research-materials'};
 const rehearsal=c.rehearsal?prepareRehearsal(s,t):null;
 if(rehearsal?.reason)return rehearsal;
 const check=c.check?prepareCheck(s,t):null;
 if(check?.reason)return check;
 return {action:{cost:c.cost,seconds:c.seconds,dc:c.dc??null},...(rehearsal?{rehearsal:rehearsal.skill}:{}),...(check?{check}:!own(c,'dc')?{routine:true}:{}),successFacts:c.successFacts,...(practice?{practice}:{}),...(batch?{batch}:x?{samples:Object.fromEntries(Object.entries(x.samples).map(([k,n])=>[k,-n]))}:{}),...(use?{facility:use.item}:{}),...(requirements?{supplies:Object.fromEntries(Object.entries(requirements.supplies).map(([k,n])=>[k,-n]))}:{}),...(reward?{reward}:{})};
}
export function applyContext(s,q,plan,success,resolution={}){
 if(!sharedContextWork(s.targets[q.targetId])&&!s.targets[q.targetId].context.research&&s.targets[q.targetId].context.sharedSurvey!==true&&s.targets[q.targetId].context.sharedJustice!==true&&s.targets[q.targetId].context.publicNotice!==true&&!(s.targets[q.targetId].warfare&&s.targets[q.targetId].militaryRoutine===true)&&s.targets[q.targetId].combat?.repeatable!==true&&!repeatableBeastManifestation(s.targets[q.targetId],s)&&!repeatableGuardian(s,s.targets[q.targetId])&&s.targets[q.targetId].martialTrial?.training!==true&&s.targets[q.targetId].wildlifeInstinct?.kind!=='feed'&&(!s.targets[q.targetId].biologicalEvolution||success))s.targets[q.targetId].context.uses--;
 const source=s.targets[q.targetId].covenantUse?.source;
 if(source){const original=s.targets[source];if(!original?.context.uses)throw Error('cooperative source exhausted');original.context.uses--;if(success)original.progress++;}
 const a=s.actors[q.actorId],learned=success?plan.successFacts.filter(k=>!a.knowledge.includes(k)):[];
 a.knowledge.push(...learned);
 if(success&&s.targets[q.targetId].context.culturalLesson)return applyCultureLesson(s,q);
 const spent=plan.batch?applyPracticeBatch(s,q.actorId,plan.batch,success):null;
 const samples=spent?spent.materials:plan.samples&&Object.keys(plan.samples).length?applyRecipeBatch(s,q.actorId,{success:plan.samples,failure:plan.samples},success):null;
 const supplies=plan.supplies&&Object.keys(plan.supplies).length?applyRecipeBatch(s,q.actorId,{success:plan.supplies,failure:plan.supplies},success):null;
 const reward=success&&plan.reward?{...plan.reward}:null;
 if(reward){s.economy.balances[reward.payer]-=reward.coins;s.economy.balances[q.actorId]+=reward.coins;}
 const feat=skillFeat(s,s.targets[q.targetId]);
 let skillAttainment;
 if(success&&feat){
  const [fact,x]=feat;
  const witnesses=(x.witnesses??[]).filter(id=>{const b=s.actors[id];return b.location===a.location&&b.living.health.hp>0&&!deceased(s,id);});
  for(const id of witnesses)if(!s.actors[id].knowledge.includes(fact))s.actors[id].knowledge.push(fact);
  skillAttainment={fact,actor:q.actorId,target:q.targetId,witnesses};
 }
 const item=plan.facility,building=item&&s.goods.items[item];
 const facility=building&&{name:building.name,...spendEquipmentWear(s,{item,wear:s.goods.recipes[building.creationRecord.design].creation.facility.durability.wear})};
 if(plan.routine&&!supplies&&!facility)return null;
 const practice=plan.practice?applyResearchPractice(s,q,plan.practice,success,resolution):null;
 return {learned,...(practice?{practice}:{}),...(spent?.toolWear?{toolWear:spent.toolWear}:{}),...(facility?{facility}:{}),...(samples?{samples}:{}),...(supplies?{supplies}:{}),...(reward?{reward}:{}),...(skillAttainment?{skillAttainment}:{}),...(success&&s.targets[q.targetId].context.sharedSurvey===true?{survey:{actor:q.actorId,target:q.targetId}}:{})};
}
// Local known methods only: outcome facts remain private until resolved.
export function researchOptions(s,actorId){
 const a=s.actors[actorId];if(!a?.living?.health.hp)return [];
 return targetsAt(s,a.location,'context').filter(([,t])=>t.context.research&&(!own(t.context,'actorId')||t.context.actorId===actorId)&&t.context.requiresKnowledge.every(k=>a.knowledge.includes(k))&&t.context.successFacts.some(k=>!a.knowledge.includes(k))).map(([targetId,t])=>{
  const c=t.context,p=c.research.practice;
  const knownSkill=k=>{const x=s.economy.professions[p.profession].techniques?.[k];return !x||a.knowledge.includes(x.source);};
  const training=p?{practice:{profession:p.profession,skills:p.skills.filter(knownSkill),challenge:p.challenge},
   practiceReady:!prepareResearchPractice(s,actorId,p).reason}:{};
  return {targetId,intent:'attempt',description:c.description,seconds:c.seconds,cost:c.cost,...training,tools:{...c.research.tools},samples:{...c.research.samples},...(c.research.language?{language:structuredClone(c.research.language),languageReady:languageReady(a,c.research.language)}:{})};});
}
