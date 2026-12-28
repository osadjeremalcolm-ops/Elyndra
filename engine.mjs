import {registerArchitecture,architectureView,validateArchitecture} from './architecture.mjs';
import {companyProfile,registerCompanyPractice,shrineApproach} from './company-practice.mjs';
import {recordPriorInscriptions,runicHandOff} from './company-runic.mjs';
import {registerSpiritLineages} from './company-devotions.mjs';
import {historicalReserves,nativeCapacity,reserveFields} from './personal-reserves.mjs';
import {reconcileReadiness} from './readiness-reconciliation.mjs';
import {authoredPursuits} from './authored-pursuits.mjs';
import {fieldPlan,fieldTarget} from './legacy-expeditions.mjs';
import {officePlan,officeTarget,officeResponses,validateAccession} from './national-succession.mjs';
import {pressureReports} from './living-recovery.mjs';
import {civicPlan,civicResponses,civicTarget,settleCivic,validateCivic} from './civilisation.mjs';
export {civilisationContext} from './civilisation.mjs';
import {faithPlan,faithTarget,settleFaith,validateFaith} from './faith.mjs';
import {seedAllows,clearSeedHolds} from './seed-influence.mjs';
export {faithContext} from './faith.mjs';
import {otherworldPlan,otherworldEncounters,otherworldBarrier,settleOtherworld,validateOtherworld} from './otherworld-exchanges.mjs';
import {otherworldAccord} from './otherworld-society.mjs';
export {otherworldEncounters};
export {otherworldArrival} from './otherworld-arrival.mjs';
import {expertiseRegistration,priorExpertise} from './prior-expertise.mjs';
import {beastDevelopment,beastPlan,settleBeast,validateBeastDevelopment,independentBeastAction,applyBeastHistory,denCareTarget} from './beast-advancement.mjs';
export {beastDevelopment};
import {ancestralDevelopment,giftStatus,giftPlan,combatGiftPlan,settleGift,validateGifts} from './ancestral-development.mjs';
export {ancestralDevelopment} from './ancestral-development.mjs';
export {cultureEncounter,culturePractice,cultureContext,cultureLesson} from './people-cultures.mjs';
export {peopleProfile} from './species.mjs';
import {fightingDevelopment,practiceOptions,covenantMovement} from './fighting-development.mjs';
import {combinationReference,combinationMode,combinationChoices,combatOpenings,validLink,validateCombinations} from './combat-combinations.mjs';
import {closeTraining,contactSkill} from './close-combat.mjs';
import {covenantContactId,withinContact,bodilyImpact,contactChoice,carrierChoice,attachCarrier,contactChoices} from './native-imbuement.mjs';
import {validSettlementInputs,nextSettlementBoundary,settlementNotice} from './territorial-settlement.mjs';
import {validateGeopolitics} from './geopolitics.mjs';
import {recordAnnals,nextAnnalsBoundary} from './political-annals.mjs';
import {validateConquest,settleWarnings} from './conquest.mjs';
import {nextWarBoundary,warNotice,validWarInputs} from './war-actions.mjs';
import {validateDefence} from './territorial-defence.mjs';
import {nextDefenceBoundary,defenceNotice,validDefenceInputs} from './defence-actions.mjs';
import {validateDiplomacy} from './sovereign-diplomacy.mjs';
import {nextDiplomaticBoundary,diplomaticNotice,validDiplomaticInputs} from './diplomatic-actions.mjs';
import {reservedByCourt,validateGovernment} from './court-government.mjs';
import {courtNotice,nextCourtBoundary,validCourtInputs} from './court-actions.mjs';
import {pauseEstates} from './estate-charters.mjs';
import {nextEstateBoundary,validateEstateActions} from './estate-actions.mjs';
import {validateDevelopment} from './settlement-development.mjs';
import {validateProjects} from './settlement-projects.mjs';
import {validateGeography} from './political-geography.mjs';
import {validateBorderPolicy} from './border-policy.mjs';
import {settleMobility,initializePurseHistory} from './economic-mobility.mjs';
import {careerLabel} from './career-mobility.mjs';
import {disclosedName} from './character-presentation.mjs';
import {updateTestamentContacts} from './testament-options.mjs';
import {validEnterpriseInputs,prepareEnterprise,applyEnterprise,businessChoices} from './enterprise-finance.mjs';
import {validateCirculation,settleCirculation} from './economic-circulation.mjs';
import {knownAppraisals,knownWorkGrades,finishedGradeView,designGrade} from './creation-grades.mjs';
import {fundedPersonalPreparation} from './npc-fold.mjs';
import {styleChoices,stylePreference,collectStyleHistory,validateStyleHistory,styleReference,validStyleTarget,fightingStyleView} from './fighting-styles.mjs';
import {contested} from './skill-practice.mjs';
import {historyView,hasSkillReceipt,collectRelationships,actionDraft,planningDraft,withParsedHistory} from './campaign-history.mjs';
import {medicalResponder,attendingClinics,localClinics,validationView,targetEntries,targetValues,historyIds} from './validation-targets.mjs';
import {inspectMethod,reviewDraft,workAssessment,draftMethod} from './authored-methods.mjs';
import {checkPreview,checkReceipt,drawD20,drawIndex,interpretationOnly,needsSkill,ordinarySkillView,physicalTask,recordPractice,validateCheckHistory} from './contextual-checks.mjs';
import {currentPotentialValidator} from './aptitude-profiles.mjs';
import {currentAptitudeProfile as martialCurrentAptitude} from './martial-identity.mjs';
import {currentAptitudeProfile as soulCurrentAptitude} from './soul-identity.mjs';
import {currentAptitudeProfile as arcaneCurrentAptitude} from './arcane-identity.mjs';
import {currentAptitudeProfile as runicCurrentAptitude} from './runic-identity.mjs';
import {currentAptitudeProfile as dimensionalCurrentAptitude} from './dimensional-identity.mjs';
import {currentAptitudeProfile as transmutationCurrentAptitude} from './transmutation-identity.mjs';
import {currentAptitudeProfile as covenantCurrentAptitude,remoteCovenantNetwork} from './covenant-identity.mjs';
import {currentAptitudeProfile as mysticismCurrentAptitude} from './mysticism-identity.mjs';
import {currentAptitudeProfile as godhoodCurrentAptitude} from './godhood-identity.mjs';
import {spiritEncounterAttacks} from './spirit-evolution.mjs';
import {releaseExpiredProjects} from './economic-funding.mjs';
import {validCultivationAid,prepareCultivationAid,applyCultivationAid,cultivationAidCandidates} from './cultivation-aids.mjs';
import {historicalRunic,interruptedRunicUse,interruptedRunicPreparation} from './runic.mjs';
import {historicalDimensional,developHistoricalSpatialMark,developEstablishedDimensional} from './dimensional.mjs';
import {historicalRift,historicalSpatialAuthority} from './dimensional-advanced.mjs';
import {historicalGenesis,developEstablishedGenesis} from './transmutation.mjs';
import {developHistoricalGenesisForm} from './transmutation-advanced.mjs';
import {genesisMethodProven} from './transmutation-apex.mjs';
import {historicalCovenant,prepareHistoricalCovenant} from './covenant.mjs';
import {historicalMysticism,developHistoricalMysticism} from './mysticism.mjs';
import {historicalGodhood,developEstablishedGodhood} from './godhood.mjs';
import {developHistoricalEdict} from './godhood-advanced.mjs';
import {divineMethodProven} from './godhood-apex.mjs';
import {historicalMC01,nextConditioning,mcCompletionCandidates,mcRealm,meridians,meridianPracticeCap} from './martial-mc01.mjs';
import {historicalArcane,developHistoricalArcane,matureHistoricalArcane,developHistoricalArcaneExpression} from './arcane.mjs';
import {historicalSoul,soulMethodProven,developHistoricalSoul,developHistoricalSoulVessel} from './soul.mjs';
import {developHistoricalChorus} from './soul-manifestation.mjs';
import {chorusEchoRecipients} from './soul-manifestation.mjs';
import {recordInstitutionalContract,contractContributionAllowed,nextContractBoundary} from './institutional-contracts.mjs';
import {freightGoals,medicalFreightNeeds,medicineInboundLots,matchesSupply} from './institutional-freight.mjs';
import {expressionUses,historicalArt,deriveManifestation,personalManifestations,manifestationForms,npcDeployments,openDesign,authoredArts,manifestationAccess,formWorking,prepareForm,formReceipt,installForging,settleAnchors,settleHeldItems,coversResponse,growthReceipt,planManifestationLink,settleManifestations,startPossession,possessionAllows,absentBody,absentSite,hiddenSite,returnReleasedBodies,choosePersonalResponse,practisedResponses,demonstrated} from './personal-manifestations.mjs';
import {cooperativeLoad,sameGuardianPolicy,guardianRenewals,covenantMethodProven,naturalProjection,validGuardianUse,guardianEligible} from './covenant-middle.mjs';
import {networkAuthorizationMember} from './covenant-advanced.mjs';
import {protectCovenantExposure,protectRegionalResonance,prepareCovenantPassage,consumeCovenantPassage} from './covenant-apex.mjs';
import {prepareCreationArcane,prepareCreationRunic,prepareCreationPrecision,validConvergence,nativeCreationReady,contributorDesign,covenantCalibrationTarget} from './creation-convergence.mjs';
import {prepareEvacuationJourney,knownLocalRoute,localNaturalRoutes,prepareManifestedTravel,applyJourney,journeyOptions,journeyProvisionGoals} from './travel-law.mjs';
import {consumeSacredTraversal,sacredRadiance,vesselAt} from './mysticism-middle.mjs';
import {canCrossRift} from './rift-window.mjs';
import {tempoProfile} from './combat-timing.mjs';
import {validInvestment,covenantInvestmentLimit} from './combat-investment.mjs';
import {validateInstincts,prepareInstinct,applyInstinct,instinctView,wildlifeDefenceOpponents} from './wildlife-instincts.mjs';
import {validateCreatureTerritories,prepareCreatureTerritory,applyCreatureTerritory,creatureTerritoryView} from './creature-territory.mjs';
import {fieldGuideView} from './wildlife-field-guide.mjs';
import {beastTalent} from './beast-heritage.mjs';
import {beastPreferences} from './beast-tactics.mjs';
import {beastMethods,methodTarget} from './beast-techniques.mjs';
import {beastCareTarget,beastUtilityChoices} from './beast-utility.mjs';
import {biologicalBeast,validateEvolution,prepareEvolution,applyEvolution,evolutionView,applyEvolvedAbility,evolvedProtection,naturalEncounterAttacks} from './biological-evolution.mjs';
import {feralRush} from './ancestral-gifts.mjs';
import {naturalCapabilities,isPersonified,unpersonified,ancestralGift,racialProtection,validateMortalSpecies,racialAdultYears,allowsPersonalPath} from './species.mjs';
import {validateAcademicAssessments,assessmentView} from './academy-assessments.mjs';
import {validateCircleContests,prepareCirclePrize,applyCirclePrize,recordCircleFinish,circleContestView} from './academy-circle-contests.mjs';
import {circleView} from './academy-circles.mjs';
import {validateSponsoredTraining,prepareSponsoredTraining,sponsoredTrainingUntil,validateSponsorships,prepareSponsorship,applySponsorship,sponsorshipView} from './academy-sponsorship.mjs';
import {isArenaTarget,validateArenaMatches,prepareArena,applyArena,arenaView,arenaBlocksTraining} from './academy-arena.mjs';
import {publishedRegisters} from './starting-world-registers.mjs';
import {applyArchitectureTrauma,architectureWoundView,nativeWound} from './native-trauma.mjs';
import {strategicAdjustment} from './military-strategy.mjs';
import {applyBattlefield,unmakeMilitaryResidents} from './military-native.mjs';
import {advanceMilitary} from './military-logistics.mjs';
import {validateWarfare,prepareWarfare,applyWarfare,settleMilitaryTruces,warfareView} from './warfare.mjs';
import {civicOptions,civilianView,civilianPressureAt,unmakeCivilianResidents,civicJusticeImpact} from './civilian-economy.mjs';
import {applyIntrinsicDurability,intrinsicDurability,embodiedCapability,steepEmbodiedLaw} from './native-durability.mjs';
import {nativeEvasion} from './native-combat-delivery.mjs';
import {spiritualConcealment} from './combat-team.mjs';
import {inheritanceTrainingView,personalGiftCandidates,personalEvolutionCandidates} from './inheritance-training.mjs';
import {combatCatalogue,combatExpenditure,combatDelivery} from './combat-options.mjs';
import {peacefulReadiness,readinessSessions} from './peaceful-readiness.mjs';
import {combatShortfall,remainingReleases,recoveryCatalogue,recoveryDefinition,recoveryUrgency,observedCombatApplication,observedProtectivePreparation,fundingCeiling,isCombatFundingFailure,isCombatConditionFailure,blockedRecoveryPrerequisites} from './combat-endurance.mjs';
import {canRaisePactOffer,priceCombatDischarge} from './combat-discharge.mjs';
import {prepareInvestment} from './combat-investment.mjs';
import {ancestralWard} from './combat-ancestry.mjs';
import {manifestationResistance,validateCombat,prepareCombat,applyCombatGuard,incomingCombat,combatView,applyReposition,applySustainedReinforcement,activeControl,activeSurrender,surrenderOffers,controlProfile,applyControl,reconcileControl,applyMartialTerrain,activeCombatGuard,spendCombatGuard,displacementPath} from './combat.mjs';
import {counterAbsorption} from './combat-defense.mjs';
import {commitTempo,activeRecovery} from './combat-timing.mjs';
import {applyGroup,groupView,rescueRoutes,abandonWithdrawal,positionResponses,clearGroupMovement,withdrawalSupport,interceptionSupport,companionResponses,recentTeamContact,alliedContact,publicPartyStrike} from './combat-team.mjs';
import {observeDeparture,observePursuitArrival,applyTracking} from './combat-pursuit.mjs';
import {freeToTend,observeCombat,observePartyDeparture,observePartyAftermath,aftermathCare,rememberQuarter} from './npc-agency.mjs';
import {evacuationMounts,clinicConsent,evacuationClinic,fieldAidAgreement,fieldAidPartners,evacuationAgreement,evacuationPartners,prepareMountedTravel,prepareBondedRelocation,partyAgreements,ordinaryPartyPerson,canWitnessParty,partyAttack} from './adventurer-contracts.mjs';
import {firmamentTrainingOptions,godhoodIntent,validateGodhood,prepareGodhood,applyGodhood,godhoodView} from './godhood.mjs';
import {retainCovenantSpirit,disembodiedCovenantAction} from './covenant-infrastructure.mjs';
import {mysticismIntent,validateMysticism,prepareMysticism,applyMysticism,mysticismView} from './mysticism.mjs';
import {templeActionDisclosed} from './mysticism-infrastructure.mjs';
import {refinedStore as divineStoreCapacity} from './godhood-refinement.mjs';
import {divineNetworkCapacity} from './godhood-identity.mjs';
import {protectSacredExposure,protectVotiveContact} from './mysticism-apex.mjs';
import {protectDivineManifestation} from './godhood-middle.mjs';
import {covenantIntent,validateCovenant,prepareCovenant,applyCovenant,covenantView,covenantStudyPrinciples} from './covenant.mjs';
import {prepareBiologicalProtection,applyBiologicalProtection,earnedAdaptationChannels,fundedAdaptation} from './transmutation-middle.mjs';
import {replaceInjuredOrgan,protectiveCarapace} from './transmutation-advanced.mjs';
import {transmutationIntent,validateTransmutation,prepareTransmutation,applyTransmutation,transmutationView,genesisRestorationOptions,genesisStudyPrinciples} from './transmutation.mjs';
import {prepareGateTravel,applyGateTravel,gateView} from './dimensional-infrastructure.mjs';
import {spatialTravelAllowed} from './dimensional-apex.mjs';
import {prepareDimensionalWard,applyDimensionalWard,historicalPocket,historicalNavigation,developHistoricalPocketForm} from './dimensional-middle.mjs';
import {dimensionalIntent,validateDimensional,prepareDimensional,spatialMarkDestination,applyDimensional,dimensionalView,dimensionalStudyPrinciples} from './dimensional.mjs';
import {prepareNativeSupport,supportReport} from './runic-cross-support.mjs';
import {applyGrandAccess} from './runic-grand.mjs';
import {prepareUtilityAccess,applyUtilityAccess} from './runic-infrastructure.mjs';
import {prepareRunicTrial,applyRunicTrial,runicOrderStudy,patternPracticeRequired} from './runic-refinement.mjs';
import {machineryView} from './runic-machinery.mjs';
import {runicCombatPreparation,runicIntent,validateRunic,prepareRunic,applyRunic,prepareRunicUse,applyRunicUse,runicView,prepareRunicFormationAccess,advanceRunicMachinery,originalRunicPattern,personalPortableRunic,personalLatticeAccess,runicRoutineRelevant,runicEvolutionCandidates,portableChargeCandidates,portableMaintenanceCandidates,contextualRunicOrder,prepareMobileRunicTravel,mobileChargeForTravel} from './runic.mjs';
import {remoteArcaneAction} from './arcane-apex.mjs';
import {applyMiddle,activeSustainedCircuits,projectionLimits,seedFormula,historicalProjection} from './arcane-middle.mjs';
import {arcaneLayer,arcaneLayerOverwriter} from './arcane-world-layer.mjs';
import {applyManaBarrier} from './arcane-refinement.mjs';
import {refractDomainContact,deployedRelayPoints,rotatedOutlets} from './arcane-advanced.mjs';
import {prepareArcaneExperiment,applyExperiment,arcaneCirclePrinciple} from './arcane.mjs';
import {arcaneIntent,validateArcane,prepareArcane,applyArcane,prepareArcaneUse,applyArcaneUse,arcaneView,originalFormula,contextualCircleTransition} from './arcane.mjs';
import {expressionRetainedAction} from './soul-expressions.mjs';
import {cycleRenewalAllowed} from './soul-origin.mjs';
import {engraveDiscovery} from './soul-architecture.mjs';
import {retainSoul,disembodiedAction,remoteSoulAction} from './soul-apex.mjs';
import {spatialMethodProven} from './dimensional-apex.mjs';
import {applySpiritualWard,soulWardChannel,soulStudyRequired,soulStudyForStage} from './soul-refinement.mjs';
import {latticeBatchLimit} from './dimensional-refinement.mjs';
import {genesisBatchLimit} from './transmutation-refinement.mjs';
import {nexusBatchLimit} from './covenant-refinement.mjs';
import {prepareAppliedSoulInsight,applySoulInsight} from './soul.mjs';
import {vesselRestorationSU,soulIntent,validateSoul,prepareSoul,applySoul,prepareSoulAccess,applySoulAccess,soulAfter,soulView,contextualSoulTransformation,soulTransformationKinds} from './soul.mjs';
import {inheritanceView,generateInitialInheritance} from './inheritance.mjs';
import {heritageProtection} from './martial-heritage.mjs';
import {supremeProtection,supremeAfter,prepareSupremeUse} from './martial-supreme.mjs';
import {integrityProtection} from './martial-identity.mjs';
import {apexProtection,martialRealmAt} from './martial-apex.mjs';
import {bodyProtection} from './martial-embodiment.mjs';
import {prepareHighUse,shieldPhysical} from './martial-high.mjs';
import {prepareTechniqueUse,applyTechniqueUse,bladeApplication,bladeConceptAllows,bladeConceptReady,witnessBladeConcept,validBodyForm,bodyEvolutionReady,turnBodyForm,bladeConceptEffects,bladeConceptCost,validBladeForm,captureBladeForce,bladeDeployment,bladeExpressions,bladeOccupied} from './martial-depth.mjs';
import {prepareMartialConditioning,applyMartialFeat,prepareMartialTrial,applyMasteryTrial} from './martial.mjs';
import {martialCapacity,devourVital,martialIntent,validateMartial,prepareMartial,martialLinkedCandidates,applyMartial,martialView,prepareMartialAccess,initializeHistoricalMartialHealth,martialAttainedHealth} from './martial.mjs';
import {validateImmersion,calendarAllows,reflect,immersionView} from './immersion.mjs';
import {validateBackgrounds,backgroundView,extendNpcBackground} from './character-history.mjs';
import {seaSoulAction,completeSeaAscension} from './sea-of-souls.mjs';
import {registerPatronage,patronageIntent,validatePatronage,preparePatronage,applyPatronage,advancePatronage,awardPatronage,patronageView,patronageGoals,seaContinuityGoals,preparePatronageEffect,applyPatronageEffect} from './patronage.mjs';
import {divineIntents,validateDivinities,prepareAscension,applyAscension,divineView} from './divine-identity.mjs';
import {deceased,estateIntents,validateLifecycles,prepareEstate,applyEstate,recordDeath,lifecycleView,estateGoals} from './lifecycle.mjs';
import {validateFamilies,prepareKinship,familyView,restrictedTitle} from './families.mjs';
import {politicalIntents,validatePolitics,preparePolitics,applyPolitics,prepareTreatyAccess,politicsView,installEstateSuccession,publishHouseVacancies,houseSuccessionGoals,recognitionGoals,recognitionPetitionReady,institutionalContractGoals} from './politics.mjs';
import {validateOrganisations,prepareOrganisation,applyOrganisation,prepareAffiliation,applyAffiliation,organisationView,institutionalOptions,organisationAdministration,validOrganisationInputs,organisationIntents,recruitmentGoals,institutionalDutyGoals} from './organisations.mjs';
import {advanceNaturalEcology,removeWildDeath,reconcileWildScope,finishWildUnmaking,scopeContains,annihilatedLocation,scopeTotals,collapseHabitat,reservedWildlife,realmAtlasView,riftAtlasView,damageHabitatCapacity,applyWildlifeRelocation} from './world-scope.mjs';
import {advanceRiftEmergence,localSurveyOptions,localPassageOptions,frontierOptions,advanceFrontierEncounters,frontierEncounters} from './rift-emergence.mjs';
import {expandSettlement,validateSettlements,settlementView} from './settlement-expansion.mjs';
import {populationInputs,validatePopulation,populationAdult} from './population.mjs';
import {validateEvents,prepareEvent,advanceEvents,eventView,localEventBoundary,nextWorldEventBoundary} from './world-events.mjs';
import {validateJustice,prepareJustice,applyJustice,justiceView,justiceOptions,activeJudicialCustody,nextJudicialDeadline,recordCustodyDeparture,custodyRouteAllowed,judicialApprehension,judicialPursuitGoals} from './justice.mjs';
import {deliverArchive} from './manifestation-archive.mjs';
import {institutionalMedicineOptions,clinicalSupplyOptions,validateGoods,prepareGoods,applyGoods,applyReading,goodsView} from './goods.mjs';
import {validStorageInputs,contextualStorage,storageOptions,carriedTravel,evacuationLoad} from './storage-items.mjs';
import {chooseNpcCreationMaterials,resolveCreationMaterials,isAidProperty,manuscriptSections,personalCopy,writingCapacity,manuscriptLayout,validMechanism,assembleMechanism,mechanismView} from './material-creation.mjs';
import {weaponDelivery,reconcileEquipment,spendEquipmentWear,spendEquipmentActivation,equipmentView,contextualFitting,trainingResistance,spendOrdinaryUse} from './crafted-equipment.mjs';
import {reconcileRunicHosts,hostSound,artifactSpiritActive,reconcileArtifactSpirits,portableSpiritUse,mobileArtifact,runicCombatApplication} from './runic-host.mjs';
import {validInscriptionMaterials} from './runic-materials.mjs';
import {validateRegistry,gmAuthorized,applyRegistration,manifestationBody,applyReveal,registryView,prepareContext,applyContext,researchOptions,skillRecognitionView,audienceReputationView} from './world-registry.mjs';
import {validateProfessions,prepareProfession,applyProfession,careerView,validateCredential,mentorships,prepareNativeMentorship,nativeTransmissionPriority,missingDemonstrations,professionalGoalDependency,professionalQualificationNeeded,professionalPrerequisites,professionalTerms} from './professions.mjs';
import {validateWorldTarget,targetLocation,opportunityIntent,opportunityAvailable,prepareTravel,routeToward,achieved,due,routineFits} from './world-routines.mjs';
import {spiritServiceFunding,spiritSupportPermission,constructServicePermission,speechOnly,validDialogue,dialogueView,socialObligations,contextualDialogue,validContextualCare,contextualConversations} from './dialogue.mjs';
import {validateAgencies,validateSocial,rankedGoals,goalScore,finishGoal,prepareInteraction,applyInteraction,completeSocialCommitment,developNpcDisposition} from './npc-agency.mjs';
import {repeatedPressure,responseOpponents,practisedPreference,setbacks,closingPoints,surrenderResponses,holdResponses,reactiveNativeGoal,combatAwareness,personalDefender,threatPriority,tacticalAllowed,tacticalAdjustment,arcaneTacticalForm,witnessedCombatObstruction,preparedCombatAlternative} from './npc-combat.mjs';
import {validateFieldItem,portableFieldAction,fieldItemView,craftedMedicine,fieldRemedy,contextualConsumption,contextualReading,inspectWrittenWork} from './field-items.mjs';
import {wardCapacity,validateWardReceipt,clinicalStockOwner,validatePhysical,validateCare,preparePhysical,applyPhysical,prepareCare,applyCare,preparePhysicalExertion,prepareEmbodiedFeat,growEndurance,growEmbodiedHealth,naturalRecovery,ordinaryTask,prepareTaskEffort,prepareShiftEffort,spendExertion,restoreStamina} from './physical-health.mjs';
import {validateChallenge,prepareChallenge,applyChallenge} from './development-challenge.mjs';
import {studyQuote,singleStudy,finishStudy,validatePracticeLoad,nextPracticeRecovery} from './practice-recovery.mjs';
import {recordPursuit,validatePursuits} from './pursuit-learning.mjs';
import {validateNativeTarget,prepareNative,applyNative,nativePreparationSeconds,isNativePreparation,nativePreparationYield} from './native-development.mjs';
import {validateLiving,livingView} from './living-actor.mjs';
import { spawnSync } from 'node:child_process';
import { dirname } from 'node:path';
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync, renameSync, openSync, closeSync, unlinkSync, fsyncSync } from 'node:fs';
const validId = x => typeof x==='string' && /^[a-zA-Z0-9_-]{1,80}$/.test(x) && !['__proto__','constructor','prototype'].includes(x);
const record = x => x !== null && typeof x === "object" && !Array.isArray(x);
const uint = x => Number.isSafeInteger(x) && x>=0;
const actions = Object.freeze({practice:{cost:10,seconds:6,dc:12}});
// Ordinary waiting shares the clock and receipt owner. A bounded interval
// is a transport/interaction limit, not an in-world limit on free time.
export function waitDuration(q){
 if(q.intent!=='wait'||q.inputs!==undefined||typeof q.targetId!=='string')return null;
 const m=/^wait-(period-)?([1-9][0-9]{0,6})$/.exec(q.targetId);if(!m)return null;
 const seconds=Number(m[2]);return m[1]?(seconds>3600&&seconds<=30*86400?seconds:null):seconds<=3600?seconds:null;
}
function localOpportunityBoundary(s,a,end){
 const actor=s.actors[a],known=new Set(actor.knowledge);
 let first=Infinity;
 for(const t of targetValues(s)){
  const o=t.opportunity;
  if(!o?.uses||t.secret||t.location!==actor.location||!known.has(o.knowledge))continue;
  if(o.opensAt>s.time&&o.opensAt<=end)first=Math.min(first,o.opensAt);
  if(o.closesAt>s.time&&o.closesAt<=end)first=Math.min(first,o.closesAt);
 }
 return first;
}
// Explicit quiet calendar intervals use the same waiting action. Bound a
// coarse interval at disclosed local opportunities and existing personal
// deadlines; hidden facts are never exposed by this query. Passive world
// owners still receive the actual elapsed duration, not fictional actions.
function quietPeriod(s,a,seconds,{encounter=false}={}){
 const actor=s.actors[a],end=s.time+seconds;
 // A live surrender is a pending encounter decision, not quiet passage.
 // Do not assume a response or let a calendar action erase the opportunity.
 // Concurrent encounter settlement retains its own contact checks.
 if(!encounter&&(activeSurrender(s,a)||surrenderOffers(s,a).length))return {reason:'period-not-quiet'};
 let boundary=Infinity;
 const consider=t=>{if(Number.isSafeInteger(t)&&t>s.time&&t<=end)boundary=Math.min(boundary,t);};
 consider(nextJudicialDeadline(s,a));
 consider(nextContractBoundary(s,a));
 consider(nextEstateBoundary(s,a));
 consider(nextCourtBoundary(s,a));
 consider(nextDiplomaticBoundary(s,a));
 consider(nextDefenceBoundary(s,a));
 consider(nextWarBoundary(s,a));
 consider(nextSettlementBoundary(s,a));
 consider(localOpportunityBoundary(s,a,end));
 for(const e of eventView(s,a).worldEvents??[])if(e.location===actor.location&&e.status==='open')consider(e.closesAt);
 consider(localEventBoundary(s,a,end));
 for(const o of socialObligations(s,a))if(o.status==='outstanding')consider(o.due+1);
 const family=familyView(s,a);
 for(const b of family.personalBonds??[])if(b.status==='proposed')consider(b.until+1);
 // The family owner's disclosed dependency records determine which
 // maturations matter. Use the same racial adulthood and lifecycle clock.
 for(const d of family.familyDependents??[]){const l=s.lifecycles[d.child],age=BigInt(racialAdultYears(s.actors[d.child].living,s))*31536000n+BigInt(l.registeredAt)-BigInt(l.ageSeconds);if(age<=BigInt(Number.MAX_SAFE_INTEGER))consider(Number(age));}
 for(const m of mentorships(s,a))if(m.status==='active')consider(m.until);
 // A disclosed machine cycle is a material local operational deadline;
 // do not jump past a player's own managed production/maintenance cycle.
 for(const m of machineryView(s,a).runicMachinery??[])if(m.location===actor.location){if(m.nextAt<=s.time)return {reason:'period-not-quiet'};consider(m.nextAt);}
 const petition=s.mysticismRequests?.[a];if(['pending','approved'].includes(petition?.status))consider(petition.until);
 const until=Math.min(end,boundary);
 if(!encounter&&exposedInterval(s,a,until,true))return {reason:'period-not-quiet'};
 return {seconds:until-s.time,boundary:Number.isFinite(boundary)};
}
// A routine cannot cross the start of a pending local assault. Re-evaluate
// each step against the live state so splitting an interval buys no time.
// Do not project an assailant's identity or resolve a future hit here.
function wildlifeWillStrike(s,id,opponent){
 const n=s.actors[id];
 if(s.otherworld&&(s.otherworld[id]?.released||s.otherworld[opponent]?.released||
    otherworldAccord(s,id,opponent)||otherworldAccord(s,opponent,id)))return false;
 return s.actors[opponent]?.location===n.location&&(unpersonified(n)&&n.wildlife.aggressive&&!s.otherworld?.[id]?.restored||
  wildlifeDefenceOpponents(s,id).includes(opponent));
}
function exposedInterval(s,a,end,inclusive=false){
 const actor=s.actors[a],inside=t=>inclusive?t<=end:t<end;
 if(end<=s.time)return false;
 if(activeSurrender(s,a)||surrenderOffers(s,a).length)return true;
 // Only an observer with a present companion can be interrupted on
 // their behalf. Keep ordinary solo checks independent of party history.
 let present;
 const companions=()=>present??=new Set(!actor.agency&&canWitnessParty(s,a)?partyAgreements(s,a)
  .filter(p=>p.leader===a&&s.actors[p.companion].location===actor.location).map(p=>p.companion):[]);
 for(const [id,n] of Object.entries(s.actors)){
  if(id===a||!n.agency||n.possession||!n.living?.health.hp||n.location!==actor.location||!populationAdult(s,id))continue;
  if(n.agency.combatTactics||recentAssault(s,id)&&personalDefender(s,id)){
   const threats=combatAwareness(s,id).threats;
   if(threats.has(a)||threats.size&&[...companions()].some(b=>threats.has(b)))return true;
  }
  if(!inside(n.agency.routine?.nextAt??s.time))continue;
  for(const g of n.agency.goals){
   const t=s.targets[g.targetId],c=t?.combat;
   if(g.done||!inside(g.nextAt??s.time)||t?.location!==actor.location||!c||t.context?.uses===0&&!c.repeatable)continue;
   if(g.requiresKnowledge&&!n.knowledge.includes(g.requiresKnowledge))continue;
   if(!arenaBlocksTraining(s,g.targetId))continue;
   const threatened=b=>b===a||partyAttack(c)&&companions().has(b);
   if(c.opponents?.some(threatened)||c.opponent&&threatened(c.opponent)&&
      (!n.wildlife||c.kind!=='strike'||wildlifeWillStrike(s,id,c.opponent)))return true;
  }
 }
 return false;
}
// Explicit consolidated sessions use the original native preparation's
// gain, resource cost and cap. Only pure certain linear study is eligible.
// This is one coarse calendar action, not a claim of per-session NPC turns.
export function validSustained(q){
 return ['cultivate-martial','cultivate-arcane','cultivate-soul','cultivate-runic','cultivate-dimensional','cultivate-transmutation','cultivate-covenant','cultivate-mysticism','cultivate-godhood'].includes(q.intent)&&record(q.inputs)&&Object.keys(q.inputs).length===1&&Number.isSafeInteger(q.inputs.sustainedSessions)&&q.inputs.sustainedSessions>=2;
}
function sustainPrepared(s,q,p,completeBy,allowReaction,carried=0,startedAt=s.time-carried){
 const key=q.intent.slice(10),native=p[key],requested=q.inputs.sustainedSessions,a=s.actors[q.actorId];
 const gainField=native?.sustainedGainField??(['transmutation','covenant'].includes(key)?'studyGain':'gain'),unitGain=native?.[gainField];
 if(completeBy===undefined||!allowReaction)return {reason:'sustained-budget'};
 // An academy study may aggregate only a nonnegative standing award, never
 // institutional objectives, finite opportunities or borrowed effects.
 const affiliation=p.affiliation,academy=affiliation&&s.organisations?.[affiliation.id]?.academy&&!affiliation.objective&&(affiliation.standing??0)>=0;
 const sponsorUntil=sponsoredTrainingUntil(s,q.actorId,p.t),sponsored=academy&&Number.isSafeInteger(sponsorUntil);
 const aid=p.cultivationAid;
 // Stable ordinary preparations may repeat using real inventory. A
 // changing facility, household privilege, lesson, or special absorption
 // retains its individual resolution; no discount or proof is repeated.
 const repeatableAid=aid&&!aid.mode&&!aid.intensive&&!aid.protection&&!aid.wear&&aid.owner===q.actorId&&['material','medicine','food','treasure'].includes(aid.kind)&&!p.t.cultivationAid?.lesson;
 if(native?.trainingResistance?.wearItems?.length||p.trainingMentorship||aid&&!repeatableAid||!p.certain||!native?.sustainedRemaining||!Number.isSafeInteger(unitGain)||unitGain<=0||!Object.keys(p.t).every(k=>['location','progress',key].includes(k)||k==='affiliation'&&academy||k==='sponsorshipAccess'&&sponsored||k==='cultivationAid'&&repeatableAid)||p.exertion.cost&&!p.exertion.repeatablePractice||activeRecovery(s,q.actorId))return {reason:'sustained-not-safe'};
 // Use the same quiet-period boundaries and hostility checks as waiting.
 const unit=p.action.seconds,limit=Math.min(30*86400,completeBy-s.time,Number.MAX_SAFE_INTEGER-s.time),mana=p.action.cost,stamina=p.exertion.cost;
 // Each native owner supplies the ordinary prepared expenditure. Only
 // pure study with unchanged secondary strain/consumption is eligible.
 const costs={martial:['vital-force','vital',native.p.vitalCost],soul:['soul-units','su',native.p.su],dimensional:['spatial-resonance','sru',native.sru],transmutation:['genesis-charge','gcu',native.gcu],covenant:['covenant-resonance','cru',native.cru],godhood:['divine-essence','deu',native.deu]};
 const nativeCost=costs[key],cost=nativeCost?.[2]??0;
 const reserve=nativeCost?s[trainingOwners[key]][q.actorId][nativeCost[1]]:0;
 // Only the explicitly prepared native replenishment actions may accumulate
 // secondary strain or metabolic expenditure. No arbitrary action can use
 // these exceptions: the native planner supplies the bound on this state.
 const secondary=key==='transmutation'&&['generate-charge','regulate'].includes(native.p.kind)||key==='covenant'&&native.p.kind==='resonate';
 const extraBounds=[];
 // Stop at the first opportunity to attempt a proof. Keep the full paid
 // session, including any work that carries forward toward awakening.
 const quote=studyQuote(s,q,p,startedAt);
 const priced=quote?.(Math.min(requested,Math.max(1,Math.floor(30*86400/unit))));
 if(!quote&&native.proofRemaining>0)extraBounds.push(['proof-ready',Math.ceil(native.proofRemaining/unitGain)]);
 if(repeatableAid&&aid.amount){
  const available=(s.goods?.stocks[aid.owner]?.[aid.item]??0)-(a.agency?.livelihood?.stock?.[aid.item]??0);
  extraBounds.push(['cultivation-material',Math.floor(available/aid.amount)]);
 }
 if(secondary){
  const m=s[trainingOwners[key]][q.actorId],l=s[key+'Laws'][m.law];
  if(native.strain)extraBounds.push([key==='transmutation'?'regulatory-strain':'covenant-strain',Math.floor(((key==='transmutation'?l.strain:l.maxStrain)-m.strain)/native.strain)]);
  if(native.metabolic)extraBounds.push(['metabolic-reserve',Math.floor(m.metabolic/native.metabolic)]);
 }
 if(!Number.isSafeInteger(cost)||cost<0||(!secondary&&(native.strain||native.metabolic))||native.consume?.length||native.consume?.amount||native.charge)return {reason:'sustained-not-safe'};
 const bounds=[['requested',requested],[priced?.stop??native.sustainedStop??'benchmark-ready',priced?(priced.stop?priced.sessions:Infinity):Math.ceil(native.sustainedRemaining/unitGain)],...extraBounds,['resource',mana?Math.floor(a.mana/mana):Number.MAX_SAFE_INTEGER],...(cost?[[nativeCost[0],Math.floor(reserve/cost)]]:[]),...(stamina?[['stamina',Math.floor(a.living.health.stamina/stamina)]]:[]),...(sponsored?[['sponsorship-end',Math.floor((sponsorUntil-s.time)/unit)]]:[]),['time-limit',Math.floor(limit/unit)],['overflow',Number.MAX_SAFE_INTEGER-p.t.progress]];
 let sessions=Math.min(...bounds.map(x=>x[1]));if(sessions<1)return {reason:bounds.find(x=>x[1]===sessions)[0]};
 // A class can finish a unit begun in the preceding verified window.
 // Do not ask the quiet-period planner about time beyond this interval.
 const period=quietPeriod(s,q.actorId,sessions*unit-carried);if(period.reason)return period;
 const beforeBoundary=Math.floor((period.seconds+carried)/unit);if(beforeBoundary<1)return {reason:'period-boundary'};
 sessions=Math.min(sessions,beforeBoundary);
 const stop=period.boundary?'period-boundary':bounds.find(x=>x[1]===sessions)?.[0]??'time-limit';
 const practice=quote?.(sessions);
 const gross=BigInt(sessions)*BigInt(unitGain),remaining=BigInt(native.sustainedRemaining),gain=practice?.gain??Number(gross>remaining?remaining:gross);
 const action={...p.action,seconds:unit*sessions,cost:mana*sessions,sustained:{requested,sessions,stop}};
 const resistance=native.trainingResistance;
 const weighted=resistance?{trainingResistance:{...resistance,extraStamina:resistance.extraStamina*sessions,extraConditioning:practice?.weighted??Math.max(0,gain-Number([remaining,BigInt(unitGain-resistance.extraConditioning)*BigInt(sessions)].reduce((a,b)=>a<b?a:b)))}}:{};
 const paid=key==='martial'?{p:{...native.p,vitalCost:cost*sessions}}:key==='soul'?{p:{...native.p,su:cost*sessions}}:nativeCost?{[nativeCost[1]]:cost*sessions}:{};
 return {...p,action,...(practice?{practice}:{}),...(repeatableAid?{cultivationAid:{...aid,...(aid.amount?{amount:aid.amount*sessions}:{}),sessions}}:{}),exertion:{...p.exertion,cost:stamina*sessions,mana:action.cost},...(academy?{affiliation:{...affiliation,standing:Math.min(200,(affiliation.standing??0)*sessions)}}:{}),[key]:{...native,[gainField]:gain,...paid,...weighted,...(secondary?{strain:(native.strain??0)*sessions,...(key==='transmutation'?{metabolic:(native.metabolic??0)*sessions}:{})}:{})}};
}
export function validate(s){checkState(s);}
// A checked read can keep the small receipt groups from this same pass.
// Ordinary validation returns no state or reusable validation token.
function checkState(s,reading=false){
 if(!s || s.schema!==2 || s.rulesVersion!=='b02b' || !validId(s.campaignId) || !uint(s.revision) || !uint(s.time) || !uint(s.rng) || s.rng>4294967295 || !record(s.actors) || !record(s.targets) || !record(s.history)) throw Error('invalid save');
 if(Object.hasOwn(s,'embodiedAscension')&&s.embodiedAscension!==true)throw Error('invalid embodied rule');
 for(const [id,a] of Object.entries(s.actors)) if(!record(a)||!validId(id)||!validId(a.controller)||!validId(a.location)||!uint(a.mana)||!uint(a.attribute)||!uint(a.proficiency)||!Array.isArray(a.knowledge)||!a.knowledge.every(x=>typeof x==='string')) throw Error('invalid actor');
 validateMortalSpecies(s);
 validatePracticeLoad(s);
 for(const [id,a] of Object.entries(s.actors))if(Object.hasOwn(a,'living')){
  const l=a.living;validateLiving(l,s);
  if(Object.hasOwn(l,'beastOrigin')&&(!isPersonified(a)||!s.ancestralGifts?.[id]?.personified))throw Error('unearned personification');
  if(l.evidence?.some(e=>e.revision>s.revision))throw Error('future developmental evidence');
  for(const rows of [l.evidence,l.competence,l.practiceRewards])
   if(rows?.some(row=>pathBlocked(s,l,row.discipline)))throw Error('incompatible personal practice');
 }
 // Covers both historical and live enrollments, including hybrid owners.
 // An inherited potential or a book about a path is not an enrollment.
 for(const [key,owner] of personalOwners)for(const id of Object.keys(s[owner]??{}))
  if(!allowsPersonalPath(s.actors[id]?.living,key,s))throw Error('incompatible personal discipline');
 s=validationView(s);
 for(const [id,t] of targetEntries(s)) if(!record(t)||!validId(id)||!validId(t.location)||!uint(t.progress)) throw Error('invalid target');
 const clinicalWards=new Map();
 for(const t of targetValues(s)){if(Object.hasOwn(t,"nativePractice"))validateNativeTarget(t);if(Object.hasOwn(t,"nativeChallenge"))validateChallenge(t);if(Object.hasOwn(t,"physical"))validatePhysical(t);if(Object.hasOwn(t,"healthCare"))validateCare(t,s,clinicalWards);validateWorldTarget(t,s);validateFieldItem(s,t);if(t.cultivationAid!==undefined&&!validCultivationAid(s,t))throw Error('invalid cultivation aid');}
 validateProfessions(s);validateAcademicAssessments(s);validateGoods(s);validateArchitecture(s,hash);validateCirculation(s);validateGeography(s);validateBorderPolicy(s);validateEstateActions(s);validateGovernment(s);
 validateDiplomacy(s);
 validateConquest(s);
 validateGeopolitics(s);
 validateDefence(s);validateDevelopment(s);if(s.settlementDevelopment)validateProjects(s);validateJustice(s);validateEvents(s);validateOrganisations(s);validatePolitics(s);validateFamilies(s);validateLifecycles(s);validatePopulation(s);validateEvolution(s);validateCreatureTerritories(s);validateInstincts(s);validateSettlements(s);validateDivinities(s);validateBackgrounds(s);validateImmersion(s);validateMartial(s);validateSoul(s);validateArcane(s);validateRunic(s);validateDimensional(s);validateTransmutation(s);validateCovenant(s);validateMysticism(s);validateGodhood(s);validatePatronage(s);validateCombat(s);validateArenaMatches(s);validateSponsorships(s);validateSponsoredTraining(s);validateCircleContests(s);validateWarfare(s);
 for(const t of targetValues(s))if(t.healthCare&&Object.hasOwn(t.healthCare,'credential')){if(t.healthCare.kind!=='treat')throw Error('invalid credential requirement');validateCredential(s,t.healthCare.credential);}
 validateAgencies(s);
 let completedLinks=0,completedGrowth=0,spentParts=0,formActions=0;
 for(const t of targetValues(s)){
  if(Object.hasOwn(t,'social'))validateSocial(s,t);
  if(absentSite(t.location)||absentSite(t.travel?.to))throw Error('invalid manifestation location');
  if(t.context?.manifestationLink&&t.progress)completedLinks++;
  if(t.context?.manifestation?.growth&&t.progress)completedGrowth++;
  if(t.context?.manifestation?.fusion&&!t.context.uses)spentParts++;
  if(formWorking(t.context?.manifestation)&&!t.context.uses)formActions++;
 }
 const usedChecks=validateRegistry(s);
 const civicChanges=[],incidents=[],faithChanges=[],otherworldChanges=[],beastChanges=[],ancestral=[],arts=[],checks=[],pursuits=[],links=[],styleRows=[],rows=historyView(s,arts,checks,reading);
 let invalidSpan=false;
 for(const id of historyIds(s)){
  const h=s.history[id];
  if(!record(h)||!validId(id)||typeof h.fingerprint!=='string'||! /^[a-f0-9]{64}$/.test(h.fingerprint)||!h.result||h.result.status!=='committed'||!uint(h.result.revision)||h.result.revision>s.revision) throw Error('invalid history');
  const r=h.result,p=r.gameplaySpan;
  if(r.health?.clinic?.ward!==undefined||r.health?.clinic&&s.targets[h.encounterAction?.targetId]?.healthCare?.clinic?.ward)
   validateWardReceipt(s,h);
  if(Object.hasOwn(r,'ancestry'))ancestral.push(r);
  if(Object.hasOwn(r,'beastRise')||Object.hasOwn(r.world??{},'beastHistory'))beastChanges.push(r);
  if(Object.hasOwn(r,'civic'))civicChanges.push(r);
  if(r.military?.civilian||r.techniqueUse?.terrainEffect||r.arcaneCultivation?.terrainEffect)
   for(const hit of pressureReports(r))if(hit.shelter)incidents.push({revision:r.revision,hit});
  if(r.political?.kind==='accept-succession')validateAccession(s,r);
  if(Object.hasOwn(r,'faith')||r.possessedAction?.seed===true)faithChanges.push(r);
  if(Object.hasOwn(r,'otherworld'))otherworldChanges.push(r);
  if(r.pursuit||r.pursuitTransfer)pursuits.push([id,h]);
  if(p!==undefined&&(!record(p)||Object.keys(p).length!==2||!uint(p.worldTurns)||p.worldTurns>5||!uint(p.endRevision)||p.endRevision<r.revision||p.endRevision>s.revision||r.gameplayActivity!==undefined))invalidSpan=true;
  if(hasSkillReceipt(h))checks.push(h);
  collectStyleHistory(s,h,styleRows);
  if(r.combat){
   const c=s.targets[h.encounterAction?.targetId]?.combat;
   if(r.combat.combination||c?.combination||c?.followUp)links.push(h);
  }
  if(rows)collectRelationships(rows,id,h);
  const decision=Object.hasOwn(h.result,'manifestationLink');
  if(decision)completedLinks--;
  const growth=Object.hasOwn(h.result,'manifestationGrowth');
  if(growth)completedGrowth--;
  const fusion=Object.hasOwn(h.result,'fusion');
  if(fusion)spentParts-=h.result.fusion?.parts?.length;
  if(h.result.personalExpression?.origins&&!h.personalArt?.design?.origins)throw Error('missing manifestation origins');
  const form=Object.hasOwn(h.result,'manifestationForm');
  if(form)formActions--;
  if(r.world?.personalArts||form||fusion||growth||decision||Object.hasOwn(h,'manifestationBacklash')||Object.hasOwn(h,'manifestationFractures')||Object.hasOwn(h,'manifestationReturns')||Object.hasOwn(h,'personalArt')||Object.hasOwn(h,'manifestationChanges')||
     Object.hasOwn(h.result,'bodyControl')||Object.hasOwn(h.result,'possessedAction')||Object.hasOwn(h,'possessionEnds'))arts.push(h);
 }
 if(completedLinks!==0)throw Error('missing manifestation link');
 if(completedGrowth!==0)throw Error('missing manifestation growth');
 if(formActions!==0)throw Error('missing sustained working');
 if(spentParts!==0)throw Error('missing fusion components');
 const absent=new Set(Object.keys(s.actors).filter(k=>absentBody(s.actors[k])));
 if(arts.length||Object.values(s.actors).some(a=>Object.hasOwn(a,'possession')))for(const v of authoredArts(s,undefined,hash,arts)){
  if(!v.summoned)continue;
  const a=s.actors[v.owner];
  if(v.dismissed){
   if(!absent.delete(v.owner)||a.location!==hiddenSite(v.foundation.id)||a.combatCoordinates||a.combatGuard)throw Error('invalid dismissed body');
  }else if(absent.has(v.owner))throw Error('invalid embodied actor');
 }
 validateOtherworld(s,otherworldChanges,absent);
 validateFaith(s,faithChanges);
 validateCivic(s,civicChanges,incidents);
 if(absent.size)throw Error('missing dismissed body');
 validateGifts(s,ancestral);
 validateBeastDevelopment(s,beastChanges);
 validatePursuits(s,pursuits);
 validateCheckHistory(s,usedChecks,hash);
 validateStyleHistory(s,styleRows);
 validateCombinations(s,links);
 if(invalidSpan)throw Error('invalid gameplay receipt span');
 if(reading)return s;
}
const hash = x => createHash('sha256').update(JSON.stringify(x)).digest('hex');
export function fixture(id='disposable') {
 return {schema:2,rulesVersion:'b02b',campaignId:id,revision:0,time:0,rng:123456789,actors:{a:{controller:'player',location:'yard',mana:100,attribute:14,proficiency:2,knowledge:[]}},targets:{stone:{location:'yard',progress:0,secret:'hidden'}},history:{}};
}
// Current construction never starts on the historical stamina-only rule.
// The old fixture remains only for explicit low-level compatibility tests.
export function currentFixture(id='disposable'){return {...fixture(id),embodiedAscension:true};}
// The live boundary accepts only current native laws, even if a legacy law
// is registered but not yet used. Never upgrade an existing save in place.
// The grouped model and native progression requirements are current rules,
// not an optional difficulty. A flag alone must not admit a hybrid law.
const currentNativeProgression={
 martialLaws:l=>Array.isArray(l.mc01?.refinementMinima),
 arcaneLaws:l=>l.mastery>=720,
 soulLaws:l=>Array.isArray(l.foundationAnatomy),
 runicLaws:l=>l.mastery>=960,
 dimensionalLaws:l=>!!l.studyRequirements&&Array.isArray(l.latticeRequirements),
 transmutationLaws:l=>!!l.studyRequirements&&Array.isArray(l.foundationMatrix),
 covenantLaws:l=>!!l.studyRequirements&&Array.isArray(l.foundationNexus),
 mysticismLaws:l=>Array.isArray(l.liturgyRequirements)&&Array.isArray(l.breakthroughChargePercent),
 divineFirmamentLaws:l=>Array.isArray(l.alignmentRequirements)&&Array.isArray(l.openingMultipliers)
};
function retiredNativeLaw(definitions){
 return Object.entries(currentNativeProgression).some(([key,current])=>Object.values(definitions?.[key]??{}).some(l=>l?.refinementLaw?.version!==1||l.groupedAptitude!==true||!current(l)));
}
const validCurrentPotential=currentPotentialValidator([martialCurrentAptitude,soulCurrentAptitude,arcaneCurrentAptitude,runicCurrentAptitude,dimensionalCurrentAptitude,transmutationCurrentAptitude,covenantCurrentAptitude,mysticismCurrentAptitude,godhoodCurrentAptitude]);
function invalidCurrentPotential(actors){
 return Object.values(actors??{}).some(a=>a?.living?.development!==undefined&&!validCurrentPotential(a.living.development?.potential));
}
export function currentRulesReason(s){
 if(s?.embodiedAscension!==true)return 'legacy-embodiment';
 if(retiredNativeLaw(s))return 'legacy-native-law';
 return invalidCurrentPotential(s.actors)?'invalid-native-aptitude':null;
}
// Only conventional self-training may be made available contextually.
// A registered local training opportunity establishes a suitable place.
// Do not copy finite essence sources, named opponents, gifts, consent,
// secret techniques, or world-specific advancement proofs between places.
const conventionalTraining={
 martial:new Set(['condition','prove','assess','awaken-vital','circulate','reinforce','open-pathway','open-gate','open-linked-pathways','refine-pathway','prove-network','form-chamber','form-dantian','condense-vital','form-vital-core','advance-embodiment','advance-apex','express-gift','study-technique','prove-technique','restore-meridian','evolve-constitution','raise-personal-blades','refine-personal-blades','develop-personal-blades','mature-personal-blades']),
 soul:new Set([...soulTransformationKinds,'assess','meditate','stabilize','open-structure','study-perception','study-resonance','study-refinement','perceive','fortify','resonate','condense','core','palace','refine','lotus-renewal','devour-essence','parallel-contemplation','engrave-memory','prepare-supreme-origin','attune-resonance-ward','discharge-resonance','raise-soul-ward','lower-soul-ward','release-soul-chorus','manifest-soul-vessel','restore-soul-vessel','restore-soul-anchor','evolve-soul-constitution']),
 arcane:new Set(['ignite','assess','open-structure','study-principle','circulate','stabilize','weave-spell','practice-spell','prove-spell','advance-circle','refine-spell','integrate-circuit','attune-field','sustain-spell','raise-release','raise-domain','develop-application','mature-manifestation','raise-world','dismiss-world','dismiss-release','dismiss-domain','dismiss-sustained','trace-astral','bind-realm','forge-personal-law','unify-law','form-mana-barrier','dismiss-mana-barrier','renew-manifestation','develop-projection','guide-projection','coordinate-projection','temper-projection','restore-projection-outlet','develop-domain-screen','restore-release-outlet','guide-release-outlet','resist-world-layer','lower-domain-screen','release-world-layer','transmit-circuit','study-constellation','read-formula','reclaim-field','recenter-origin','flow-study','attune-essence','restore-circuit','evolve-arcane-trait']),
 runic:new Set(['advance-order','charge-core','assess-runic','study-glyph','study-codex','draft-pattern','practice-pattern','evolve-runic-trait','study-manual-glyph','interpret-codex','imprint-pattern','bridge-charge','renew-authority','raise-foundry','foundry-repair','foundry-inscribe','raise-personal-lattice','develop-personal-lattice','evolve-personal-lattice','develop-lattice-reserve','activate-formation','suspend-formation','maintain-formation','counter-inscription']),
 dimensional:new Set(['awaken','assess','open-position','open-lattice-batch','study','recover','stabilize','attune-anchor','harmonize-resonance','raise-boundary','release-boundary','establish-sanctuary','release-sanctuary','assert-spatial-authority','release-spatial-authority','establish-dominion','align-lattice-pair','renew-spatial-authority','replenish-sanctuary','echo-attune','restore-lattice','evolve-dimensional-trait','manifest-spatial-mark','dismiss-spatial-mark','shape-pocket-aperture','dismiss-pocket-aperture','store-pocket','retrieve-pocket','enter-inner-world','leave-inner-world','enter-genesis','leave-genesis','raise-world-boundary','cross-world-corridor','rejoin-rift']),
 transmutation:new Set(['assess','open-position','open-genesis-batch','study','attune','integrate-systems','nourish','generate-charge','convert-vital','regulate','reconstruct-tissue','renew-tissue','activate-adaptation','activate-metamorphosis','grow-renewal-form','shape-living-nursery','discard-genesis-reserve','dismiss-personal-form','replace-organ','regrow-organ','use-personal-form','align-genesis-pair','restore-genesis-core','evolve-genesis-trait','restore-habitat','form-genesis-sanctuary','renew-sanctuary-ward','restore-sanctuary-life','dispatch-genesis-stock']),
 covenant:new Set(['perceive-spirit','receive-communion','attune-spirit','assess','open-position','open-nexus-batch','study','resonate','regulate','restore-nexus','propose-renewal','accept-renewal','reject-renewal','seal-renewal','align-nexus-pair','evolve-covenant-trait','commission-covenant-site','offer-spirit-service','accept-spirit-service','cancel-spirit-service','perform-spirit-service']),
 mysticism:new Set(['petition','commune','consecrate','benediction','offer-intercession','assess','prepare-rite','restore-sacred-vessel','study-liturgy','discern-sanctum','manifest','sanctify','establish-domain','incarnate','dismiss-manifestation','dismiss-incarnation','evolve-mysticism-trait','contribute-temple']),
 godhood:new Set(['assess','draw-essence','refine-firmament','ignite-spark','open-position','open-constellation','open-firmament-batch','stabilize-circulation','restore-firmament','petition-domain','anchor-existence','open-inherited-anatomy','discern-jurisdiction','manifest-authority','fortify-manifestation','dismiss-authority','withdraw-domain','withdraw-network','deposit-domain','deposit-network','route-essence','evolve-divine-trait','manifest-personal-edict','invoke-personal-edict','restore-edict-rule','dismiss-personal-edict'])
};
const trainingOwners={martial:'martial',soul:'souls',arcane:'arcane',runic:'runic',dimensional:'dimensional',transmutation:'transmutation',covenant:'covenant',mysticism:'mysticism',godhood:'divineFirmaments'};
const personalOwners=Object.entries(trainingOwners).filter(([key])=>key!=='godhood');
const pathBlocked=(s,l,key)=>key!=='godhood'&&Object.hasOwn(trainingOwners,key)&&!allowsPersonalPath(l,key,s);
const plainTraining=(t,key)=>!!t?.[key]&&Object.keys(t).every(k=>['location','progress',key].includes(k))&&conventionalTraining[key].has(t[key].kind);
const manualPractice={
 arcane:{definitions:'arcaneSpells',fact:'manual',kinds:['weave-spell','practice-spell','prove-spell'],prefix:'original-spell-'},
 martial:{definitions:'martialTechniques',fact:'knowledge',kinds:['study-technique','prove-technique'],prefix:'original-technique-'},
 runic:{definitions:'runicPatterns',fact:'manual',kinds:['draft-pattern','practice-pattern']}
};
// The original formula's existing manual entity records its actual author.
// Personal preparation is not conferred by learning a borrowed formula.
function personalArcaneFormula(s,a,subject){
 const m=s.arcane?.[a],p=s.arcaneSpells?.[subject];
 return typeof subject==='string'&&subject.startsWith('original-spell-')&&m?.spells[subject]?.proven===true&&p?.law===m.law&&s.actors[a].knowledge.includes(p.manual)&&s.world?.entities?.[subject]?.links.some(x=>x.kind==='actor'&&x.id===a);
}
function knownManualPractice(s,a,key,t){
 const rule=manualPractice[key],m=s[trainingOwners[key]]?.[a],p=t[key],d=s[rule?.definitions]?.[p?.subject];
 return !!(rule&&m&&p?.law===m.law&&rule.kinds.includes(p.kind)&&plainTraining(t,key)&&d?.law===m.law&&d[rule.fact]&&s.actors[a].knowledge.includes(d[rule.fact])&&(s.embodiedAscension===true||rule.prefix&&p.subject.startsWith(rule.prefix)));
}
// A disclosed, time-limited local lesson uses the same conventional
// training definition and exact opportunity owner. Do not remove its
// restrictions from the real target, or copy it between locations.
function scheduledNativeTraining(s,a,key,t){
 if(!t?.opportunity||!opportunityAvailable(s,s.actors[a],t)||!opportunityIntent(t,'cultivate-'+key))return false;
 const {opportunity,...practice}=t;
 if(manualPractice[key]?.kinds.includes(practice[key]?.kind))return knownManualPractice(s,a,key,practice);
 return plainTraining(practice,key);
}
// Institution-bound training is not portable self-study. The academy must
// be disclosed and the actor must have a real local membership; the ordinary
// action planner still owns the specific affiliation and capability checks.
// Finite Soul sources and location-bound apex trials are discoverable
// only as existing local registered actions, never copied to a new site.
const soulPresenceKinds=['project-soul','incarnate-soul','split-soul','raise-soul-domain'];
const earnedSoulPresence=(m,index)=>index>=0&&m?.proofs.length>=9+index&&!!m.manifestations?.trials[index];
const soulApexTrialKinds=['integrate-identity','anchor-existence','prove-sovereignty','bind-world','trace-astral','unify-origin'];
const registeredSoulKinds=new Set(['gather-essence','manifest-soul-chorus','develop-soul-chorus',...soulPresenceKinds,...soulApexTrialKinds,'mend-identity']);
function registeredSoulTraining(s,a,t){
 const p=t.soul,m=s.souls?.[a],actor=s.actors[a];
 return !!(m&&p?.law===m.law&&t.location===actor.location&&registeredSoulKinds.has(p.kind)&&Object.keys(t).every(k=>['location','progress','soul'].includes(k))&&(p.kind!=='trace-astral'||actor.knowledge.includes(p.subject)));
}
// Later rites are existing local opportunities, not portable self-study.
const sacredProgressKinds=new Set(['form-vessel','offer-miracle','perform-miracle','establish-domain','offer-restoration','restore-injury','incarnate','link-sanctum','offer-concord','commission-temple','offer-temple-service','deliver-temple-service']);
const firmamentProgressKinds=new Set(['form-reservoir','deposit-domain','withdraw-domain','oppose-manifestation','petition-jurisdiction','form-network','deposit-network','withdraw-network','route-essence','found-kingdom','bind-continuity','deposit-continuity','restore-continuity','restore-essence-source','offer-accord','deliver-accord','integrate-sovereignty']);
const sacredProgressModes=new Set(['legate','sanctified','domain','mandate','incarnation','sovereign','sanctum','concord','theophany']);
const firmamentProgressModes=new Set(['domain','authority','manifestation','jurisdiction','personal-law']);
function registeredDivineTraining(s,a,key,t){
 const actor=s.actors[a],p=t[key],m=s[trainingOwners[key]]?.[a];
 if(!m||p?.law!==m.law||t.location!==actor.location||!Object.keys(t).every(k=>['location','progress',key].includes(k)))return false;
 if(key==='mysticism'){
  const site=s.mysticismSites?.[p.site];
  return sacredProgressKinds.has(p.kind)&&site?.patron===m.patron&&actor.knowledge.includes(site.fact);
 }
 const d=s.divineDomains?.[p.subject];
 return firmamentProgressKinds.has(p.kind)&&d?.location===actor.location&&actor.knowledge.includes(d.fact);
}
function registeredDivineProof(s,a,t,key){
 const actor=s.actors[a],p=t[key+'Use'],m=s[trainingOwners[key]]?.[a],d=key==='mysticism'?s.mysticismSites?.[p?.site]:p?.mode==='spark'?s.divineEssenceSources?.[p.source]:s.divineDomains?.[p?.domain];
 return !!(m&&p?.law===m.law&&d&&actor.knowledge.includes(d.fact)&&t.location===actor.location&&t.context?.actorId===a&&t.context.uses>0&&!t.context.requiresKnowledge.some(k=>!actor.knowledge.includes(k))&&Object.keys(t).every(k=>['location','progress','context',key+'Use'].includes(k))&&(p.personal?.owner===a&&(key==='mysticism'?!p.mode:p.mode==='spark')||(key==='mysticism'?sacredProgressModes:firmamentProgressModes).has(p.mode)));
}
const registeredRunicKinds=new Set(['draft-pattern','practice-pattern','inscribe','charge-core','advance-order','repair-artifact','calibrate-artifact']);
function registeredRunicTraining(s,a,t,targetId){
 const p=t.runic,m=s.runic?.[a];if(!p||!m||m.law!==p.law||!registeredRunicKinds.has(p.kind)||Object.keys(t).some(k=>!['location','progress','runic','affiliation'].includes(k)))return false;
 if(t.affiliation){const o=s.organisations?.[t.affiliation.id];if(!o?.academy||!o.members[a]||!s.actors[a].knowledge.includes('fact-'+t.affiliation.id))return false;}
 if(p.kind==='advance-order')return true;
 const site=['inscribe','charge-core','repair-artifact','calibrate-artifact'].includes(p.kind)?s.runicSites?.[p.subject]:null;
 const pattern=s.runicPatterns?.[site?.pattern??p.subject];
 // Do not advertise a concealed manual, a foreign workpiece, or an
 // unowned hosted/portable inscription. Local public fixed benches use
 // the original native preparation and material checks.
 if(!pattern||pattern.manual&&!s.actors[a].knowledge.includes(pattern.manual))return false;
 if(p.kind==='inscribe'&&(site?.portable||site?.host))return false;
 if(['charge-core','repair-artifact','calibrate-artifact'].includes(p.kind)&&s.runicArtifacts?.[p.subject]?.owner!==a&&!constructServicePermission(s,{actorId:a,targetId},t))return false;
 return true;
}
function institutionalTraining(s,a,t,key){
 const f=t.affiliation,o=s.organisations?.[f?.id],actor=s.actors[a],p=t[key],law=s[key==='godhood'?'divineFirmamentLaws':key+'Laws']?.[p?.law];
 return !!o&&!!p&&!!law&&conventionalTraining[key].has(p.kind)&&Object.keys(t).every(k=>['location','progress',key,'affiliation','opportunity','sponsorshipAccess'].includes(k))&&!prepareSponsoredTraining(s,a,t,nativePreparationSeconds(key,law,p))?.reason&&actor.location===t.location&&actor.knowledge.includes(o.entryFact??'fact-'+f.id)&&(!t.opportunity||opportunityAvailable(s,actor,t)&&opportunityIntent(t,'cultivate-'+key))&&!prepareAffiliation(s,t,a)?.reason;
}
// First native study is an explicit action, not a new rank or a background
// edit. The ordinary native registration owner assigns any missing aptitude
// exactly once, on the committed copy, with the same action RNG and proof law.
// Genesis perception is already an actor-bound ordinary contextual proof.
function genesisIntroduction(t,a){
 return t?.transmutationUse?.application==='perceive'&&t.context?.actorId===a&&
 Object.keys(t).every(k=>['location','progress','context','transmutationUse'].includes(k))&&
 Object.keys(t.transmutationUse).every(k=>['law','application'].includes(k));
}
// A response opportunity can be offered only by a spirit/patron already
// authored to consider that kind of response. No approval is made here.
// Reuse its actual goal priority, motive and native action, not a new policy.
function nativeResponseOpportunities(s,a,t,key){
 const p=t[key],peer=key==='covenant'?p.subject:s.mysticismSites?.[p.site]?.patron;
 const agency=s.actors[peer]?.agency;
 if(!agency)return;
 const targets={},goals=[];
 for(const g of agency.goals){
  const source=s.targets[g.targetId],x=source?.[key];
  if(!x||x.law!==p.law||x.subject===a||source.secret||source.opportunity)continue;
  if(key==='covenant'?(x.kind!=='offer-communion'||source.location!==t.location):(!['answer','decline'].includes(x.kind)||x.site!==p.site))continue;
  if(Object.values(s.targets).some(y=>y[key]?.kind===x.kind&&y[key]?.subject===a&&y[key]?.law===x.law&&(key==='covenant'?y[key]?.fact===x.fact&&y.location===source.location:y[key]?.site===x.site)))continue;
  const id='native-response-'+hash([peer,a,key,x.kind,x.site??x.fact,source.location]).slice(0,32);
  if(s.targets[id]||targets[id])continue;
  targets[id]={location:source.location,progress:0,[key]:{...x,subject:a}};
  goals.push({id,targetId:id,intent:g.intent,motive:g.motive,priority:g.priority,repeat:g.repeat,done:false,...(g.cooldown!==undefined?{cooldown:g.cooldown}:{}),...(g.requiresKnowledge!==undefined?{requiresKnowledge:g.requiresKnowledge}:{})});
 }
 if(goals.length){applyRegistration(s,{targets});agency.goals.push(...goals);}
}
function nativeStudyEnrollment(s,a,t,key){
 const genesis=key==='transmutation'&&genesisIntroduction(t,a),p=genesis?t.transmutationUse:t?.[key];
 if(!p||s[trainingOwners[key]]?.[a]||p.law!=='foundation-'+key)return null;
 const actor=s.actors[a];
 if(pathBlocked(s,actor?.living,key))return null;
 if(actor?.living?.origin!=='mortal'&&!isPersonified(actor)||!actor.living.health.hp||!populationAdult(s,a)||actor.location!==t.location)return null;
 const institutional=institutionalTraining(s,a,t,key),academic=institutional&&!!s.organisations[t.affiliation.id].academy;
 if(key==='arcane'||key==='runic'){
  if(!institutional)return null;
  if(academic){
   const o=s.organisations[t.affiliation.id],c=actor.career?.scholarship;
   if(o.members[a].standing<3||!c?.skills.includes('research')||(c.mastery?.research??10)<20)return null;
  }
  if(key==='arcane'?p.kind!=='ignite':p.kind!=='study-glyph'||s.runicLaws?.[p.law]?.glyphs[p.subject]?.minimum!==0)return null;
 }else{
  // A known institutional curriculum and ordinary local introductions use
  // the same first proof. Neither grants access beyond its real target.
  if(!genesis&&(!(institutional||plainTraining(t,key)||scheduledNativeTraining(s,a,key,t))||!(key==='martial'?p.kind==='condition':key==='soul'||key==='dimensional'?p.kind==='awaken':key==='covenant'?p.kind==='perceive-spirit':key==='mysticism'&&p.kind==='petition'&&p.purpose==='communion')))return null;
 }
 const n=planningDraft(s),enroll={law:p.law};
 if(key!=='runic'&&!actor.living.development?.potential.some(x=>x.disciplines.includes(key)))enroll.talent={group:key,disciplines:[key]};
 try{applyRegistration(n,{[key+'Enroll']:{[a]:enroll}});if(key==='covenant'||key==='mysticism')nativeResponseOpportunities(n,a,t,key);validate(n);return {state:n,receipt:{discipline:key,...(academic?{academy:t.affiliation.id}:{location:t.location})},source:academic?'academic-enrollment':'local-enrollment'};}catch{return null;}
}
const internalTraining={
  martial:{recovery:'circulate',kinds:['open-pathway','open-gate','refine-pathway','open-linked-pathways']},
  soul:{recovery:'meditate',kinds:['open-structure']},
  arcane:{recovery:'circulate',kinds:['open-structure']},
  dimensional:{recovery:'recover',kinds:['open-position']},
  transmutation:{recovery:'generate-charge',kinds:['open-position']},
  covenant:{recovery:'resonate',kinds:['open-position']}
 };
// These native studies are internal preparation, not external proofs.
// The persisted first-study floor identifies the current steep laws.
const personalNativeStudy=[
 ['dimensional','orientation',43200,prepareDimensional,'spatial-resonance',dimensionalStudyPrinciples],
 ['transmutation','vital',57600,prepareTransmutation,'genesis-charge',genesisStudyPrinciples],
 ['covenant','communication',28800,prepareCovenant,'covenant-resonance',covenantStudyPrinciples]
];
// A known formula/diagram or the attained architecture's next native
// grammar supplies a reason for paid internal study. Neither grants
// comprehension, advancement, a manual, a pattern or an external proof.
function nativeGrammarSubjects(s,a,key){
 const m=s[trainingOwners[key]]?.[a],l=s[key+'Laws']?.[m?.law],arcane=key==='arcane';
 if(!l?.masteryGrowth||(arcane?m.circle<0:m.order<0))return [];
 const grammar=arcane?l.principles:l.glyphs,rank=arcane?m.circle:m.order,known=new Set(s.actors[a].knowledge),out=new Set();
 const next=arcane?arcaneCirclePrinciple(l,rank+1):runicOrderStudy(l,rank+1);
 if(next&&grammar[next]?.minimum<=rank&&(m.study[next]??0)<grammar[next].study)out.add(next);
 for(const [id,p] of Object.entries(s[manualPractice[key].definitions]??{})){
  if(p.law!==m.law||!p.manual||!known.has(p.manual)||p.personal&&p.personal!==a||p.adapted)continue;
  if(arcane?m.spells[id]?.proven:Object.hasOwn(m.patterns,id))continue;
  const parts=arcane?p.components:p.glyphs;
  if(parts.some(k=>grammar[k].minimum>rank))continue;
  for(const k of parts)if((m.study[k]??0)<grammar[k].study)out.add(k);
 }
 return [...out];
}
// Current Soul laws require three distinct internal competencies. Only
// offer the one needed for the next transformation, not arbitrary study.
function pendingSoulStudy(l,m){
 if(!l?.refinementRequirements||!m)return null;
 const r=m.proofs.length,k=r<18?soulStudyForStage(l,r+1):null;
 return k&&m[k]<soulStudyRequired(l,m,k)?k:null;
}
function contextualTraining(s,actorId,includeUnfundedRecovery=false){
 const actor=s.actors[actorId],result={};
 if(!actor?.living?.health.hp)return result;
 const combatReady=actor.agency?.combatTactics||recentAssault(s,actorId)&&personalDefender(s,actorId);
 const add=(key,target)=>{
  const id='native-training-'+hash([key,target]).slice(0,32);
  if(!Object.hasOwn(s.targets,id))result[id]={key,target};
 };
 // Established infrastructure is operated through its actual native
 // transaction. No new building, affiliation, contract or permission is
 // manufactured by exposing these choices. Preserve authored restrictions.
 const serviceAction=(key,m,kind,fields,seconds,prepare)=>{
  if(targetValues(s).some(t=>t.location===actor.location&&t[key]?.law===m.law&&t[key].kind===kind&&Object.entries(fields).every(([k,v])=>t[key][k]===v)))return;
  const target={location:actor.location,progress:0,[key]:{law:m.law,kind,seconds,dc:8,...fields}};
  if(!prepare(s,{actorId,intent:'cultivate-'+key},target).reason)add(key,target);
 };
 const engineer=s.runic?.[actorId],engineeringLaw=s.runicLaws?.[engineer?.law];
 if(engineeringLaw?.grandFormations)for(const [subject,v] of Object.entries(s.runicArtifacts??{})){
  const site=s.runicSites[subject],pattern=s.runicPatterns[site?.pattern],org=s.organisations?.[v.enterprise?.organisation];
  if(!v.formation||site?.location!==actor.location||pattern?.law!==engineer.law||pattern.manual&&!actor.knowledge.includes(pattern.manual)||!org?.members?.[actorId])continue;
  for(const kind of ['activate-formation','suspend-formation','maintain-formation',...(engineeringLaw.formationWarfare?['counter-inscription']:[])])serviceAction('runic',engineer,kind,{subject},4,prepareRunic);
 }
 const gardener=s.transmutation?.[actorId],gardenLaw=s.transmutationLaws?.[gardener?.law];
 if(gardenLaw?.infrastructure)for(const [subject,site] of Object.entries(s.genesisSites??{})){
  if(site.owner!==actorId||site.law!==gardener.law||site.location!==actor.location||!actor.knowledge.includes(site.fact))continue;
  for(const kind of ['form-genesis-sanctuary','renew-sanctuary-ward'])serviceAction('transmutation',gardener,kind,{subject},8,prepareTransmutation);
  if(s.genesisSanctuaries?.[subject])for(const [species,def] of Object.entries(s.wildSpecies??{}))if(actor.knowledge.includes(def.fact))serviceAction('transmutation',gardener,'restore-sanctuary-life',{subject,species},8,prepareTransmutation);
  const org=s.genesisEnterprises?.[subject]?.organisation,stock=s.goods?.stocks[subject]?.[site.output]??0;
  if(org&&stock>0){
   for(const amount of new Set([1,Math.min(24,stock)]))serviceAction('transmutation',gardener,'dispatch-genesis-stock',{subject,amount},8,prepareTransmutation);
   for(const [depot,d] of Object.entries(s.militaryDepots??{})){
    if(d.org!==org||d.location!==actor.location)continue;
    const space=d.capacity-Object.values(s.goods?.stocks[depot]??{}).reduce((n,x)=>n+x,0);
    if(space>0)for(const amount of new Set([1,Math.min(24,stock,space)]))serviceAction('transmutation',gardener,'dispatch-genesis-stock',{subject,depot,amount},8,prepareTransmutation);
   }
  }
 }
 const practitioner=s.covenant?.[actorId],pactLaw=s.covenantLaws?.[practitioner?.law];
 if(pactLaw?.infrastructure){
  for(const [subject,site] of Object.entries(s.covenantSites??{}))if(site.law===practitioner.law&&site.location===actor.location&&actor.knowledge.includes(site.fact))serviceAction('covenant',practitioner,'commission-covenant-site',{subject},8,prepareCovenant);
  for(const [subject,service] of Object.entries(s.covenantServices??{})){
   const site=s.covenantSites?.[service.site];
   if(!site?.commissioned||site.law!==practitioner.law||site.location!==actor.location||![service.recipient,service.spirit].includes(actorId)||!actor.knowledge.includes(site.fact)||!actor.knowledge.includes(service.fact))continue;
   for(const kind of ['offer-spirit-service','accept-spirit-service','cancel-spirit-service','perform-spirit-service'])serviceAction('covenant',practitioner,kind,{subject},4,prepareCovenant);
  }
 }
 // Priests can contribute their own actual sacred charge to a known
 // charter. Patient offers and patron-approved missions keep their
 // original registered identity and are never recreated here.
 const priest=s.mysticism?.[actorId];
 if(s.mysticismLaws?.[priest?.law]?.infrastructure)for(const [site,temple] of Object.entries(s.mysticismTemples??{})){
  const d=s.mysticismSites[site];
  if(d?.location!==actor.location||d.law!==priest.law||d.patron!==priest.patron||!actor.knowledge.includes(d.fact)||!temple.charter?.active)continue;
  const amount=Math.min(18,priest.charge,temple.capacity-temple.charter.reserve);
  if(amount>0)for(const n of new Set([1,amount]))serviceAction('mysticism',priest,'contribute-temple',{site,amount:n},4,prepareMysticism);
 }
 // Personal divine stores remain separate from DP and institutional
 // treasuries. Reuse their actual native capacities and transfer owners.
 const deity=s.divineFirmaments?.[actorId],firm=s.divineFirmamentLaws?.[deity?.law];
 if(deity?.reservoir&&firm?.middle){
  const root=s.divineDomains[deity.domain],cap=divineStoreCapacity(s,actorId,firm,deity,'reservoir',firm.middle.reserveCapacity),room=cap-deity.reservoir.balance;
  if(root?.location===actor.location&&actor.knowledge.includes(root.fact)){
   const amount=Math.min(1000000,deity.deu,room);
   if(amount>0)serviceAction('godhood',deity,'deposit-domain',{subject:deity.domain,amount},5,prepareGodhood);
  }
  const remote=s.divineDomains[deity.satellite];
  if(deity.network&&firm.advanced&&remote?.location===actor.location&&actor.knowledge.includes(remote.fact)){
   const capacity=divineStoreCapacity(s,actorId,firm,deity,'network',divineNetworkCapacity(deity,firm.advanced.networkCapacity,s,actorId)),amount=Math.min(100000000,deity.deu,capacity-deity.network.balance);
   if(amount>0)serviceAction('godhood',deity,'deposit-network',{subject:deity.satellite,amount},5,prepareGodhood);
   const route=Math.min(100000000,deity.network.balance,room);
   if(route>0)serviceAction('godhood',deity,'route-essence',{subject:deity.satellite,amount:route},5,prepareGodhood);
  }
 }
 // Basic personal recovery and ordinary Arcane barrier formation are
 // internal capabilities, not dependent on an authored practice venue.
 // Keep the candidate modest and time-consuming; existing native
 // planners own capacity, learned architecture, costs and conditions.
 if(s.embodiedAscension===true){
  // Recipient-owned anatomy can be discarded without cultivation or donor proximity.
  const implanted=s.genesisImplants?.[actorId],origin=s.targets[implanted?.target]?.transmutation;
  if(implanted?.status==='active'&&origin){
   const fields={law:origin.law,kind:'discard-genesis-reserve',subject:implanted.target,healer:implanted.healer,seconds:2,dc:0};
   if(!targetValues(s).some(t=>t.location===actor.location&&t.transmutation?.kind===fields.kind&&t.transmutation.subject===fields.subject&&t.transmutation.healer===fields.healer))add('transmutation',{location:actor.location,progress:0,transmutation:fields});
  }
  const offer=(key,kind,fields,seconds=30)=>{
   const m=s[trainingOwners[key]]?.[actorId];if(!m)return;
   // A previously grown personal anatomy may need substrate or be a
   // graft nursery. Its record cannot replace the ordinary combat body.
   if(targetValues(s).some(t=>t.location===actor.location&&plainTraining(t,key)&&t[key].law===m.law&&t[key].kind===kind&&
    (kind!=='activate-metamorphosis'||!t[key].expression)&&(fields.subject===undefined||t[key].subject===fields.subject)&&(fields.site===undefined||t[key].site===fields.site)))return;
   add(key,{location:actor.location,progress:0,[key]:{law:m.law,kind,seconds,dc:8,...fields}});
  };
  // Contextual completion of a real local dependency. An existing
  // authored target (including its restrictions) always takes precedence.
  const established=(key,kind,fields,seconds)=>{
   const m=s[trainingOwners[key]]?.[actorId];if(!m)return;
   if(targetEntries(s).some(([id,t])=>!expressionReceipt(id)&&t.location===actor.location&&t[key]?.law===m.law&&t[key].kind===kind&&t[key].reserve===fields.reserve&&Object.entries(fields).every(([k,v])=>k==='expression'?!!t[key].expression&&hash(t[key].expression)===hash(v):t[key][k]===v)))return;
   add(key,{location:actor.location,progress:0,[key]:{law:m.law,kind,seconds,dc:8,...fields}});
  };
  // Reconstruction is a personal action on an existing exact wound.
  // Native planners still check all attained capabilities and costs.
  for(const injury of actor.living.health.injuries){
   for(const [key,kind,fields] of [
    ['martial','restore-meridian',{cost:4,vitalCost:12}],
    ['soul','restore-soul-anchor',{cost:4,su:12}],
    ['arcane','restore-circuit',{}],
    ['dimensional','restore-lattice',{}],
    ['transmutation','restore-genesis-core',{}],
    ['covenant','restore-nexus',{}],
    ['mysticism','restore-sacred-vessel',{}],
    ['godhood','restore-firmament',{}]
   ]){
    if(nativeWound(s,actorId,key,injury.id))established(key,kind,{subject:injury.id,...fields},60);
   }
  }
  const arc=s.arcane?.[actorId],martial=s.martial?.[actorId],soul=s.souls?.[actorId];
  const order=contextualRunicOrder(s,actorId);if(order)add('runic',order);
  const rune=s.runic?.[actorId];
  if(rune&&personalLatticeAccess(s,actorId,s.runicLaws[rune.law])){
   const local=Object.entries(s.runicArtifacts??{}).filter(([id,v])=>{const z=s.runicSites[id],p=s.runicPatterns[z.pattern];return v.owner===actorId&&v.creator===actorId&&v.proven&&v.integrity>0&&z.location===actor.location&&!z.portable&&!z.host&&p.law===rune.law&&p.core;});
   for(const [subject,v] of local){
    if(s.runicPatterns[s.runicSites[subject].pattern].personal!==actorId)continue;
    const options=[{kind:'raise-personal-lattice',subject},...local.filter(([other])=>other!==subject&&!v.personalLattice?.members.includes(other)).map(([other])=>({kind:'develop-personal-lattice',subject,other})),...(v.personalLattice?.demonstrated?.length&&!v.personalLattice.conduit?[{kind:'evolve-personal-lattice',subject}]:[]),...(v.personalLattice?.conduit?Object.keys(v.personalLattice.witnessedApplications??{}).filter(other=>other!==v.personalLattice.reserve).map(other=>({kind:'develop-lattice-reserve',subject,other})):[])];
    for(const {kind,...fields} of options){
     const target={location:actor.location,progress:0,runic:{law:rune.law,kind,seconds:4,dc:8,...fields}};
     if(!prepareRunic(s,{actorId},target).reason)established('runic',kind,fields,4);
    }
   }
  }
  const breakthrough=contextualCircleTransition(s,actorId);if(breakthrough)add('arcane',breakthrough);
  if(arc?.circle>=0&&arc.open.includes('core')){
   offer('arcane','circulate',{effort:10});offer('arcane','stabilize',{effort:10});
   if(arc.circle>=2&&s.arcaneLaws[arc.law].refinementLaw)offer('arcane','form-mana-barrier',{},5);
   // Restore already learned ordinary sustained circuits in an open fight.
   // Do not replace a personal projection with a different expression.
   if(combatReady&&!actor.agency.goals.some(g=>!g.done&&s.targets[g.targetId]?.combat))for(const [subject,proof] of Object.entries(arc.spells)){
    const spell=s.arcaneSpells[subject];if(!proof.proven||!spell?.sustained||arc.middle?.personalProjections?.[subject])continue;
    const seconds=Math.max(8,spell.seconds),target={location:actor.location,progress:0,arcane:{law:arc.law,kind:'sustain-spell',subject,seconds,dc:8}};
    if(arcaneTacticalForm(s,actorId,target)&&!prepareArcane(s,{actorId},target).reason)established('arcane','sustain-spell',{subject},seconds);
   }
   // Restore conventional attained manifestations through their own
   // native rules; personal expressions retain their original identity.
   if(combatReady&&!actor.agency.goals.some(g=>!g.done&&s.targets[g.targetId]?.combat))for(const [kind,proofs,personal] of [
    ['raise-release',arc.advanced?.releaseProofs,arc.advanced?.personalReleases],
    ['raise-domain',arc.advanced?.domainProofs,arc.advanced?.personalDomains],
    ['raise-world',arc.apex?.worldProofs,arc.apex?.personalWorlds]
   ])for(const subject of proofs??[]){
    if(personal?.[subject]||personalArcaneFormula(s,actorId,subject))continue;
    const seconds=3,target={location:actor.location,progress:0,arcane:{law:arc.law,kind,subject,seconds,dc:8}};
    if(arcaneTacticalForm(s,actorId,target)&&!prepareArcane(s,{actorId},target).reason)established('arcane',kind,{subject},seconds);
   }
   // A personal proven formula should not require a separately scripted
   // academy target to be refined, integrated and expressed. The existing
   // Arcane law still checks complexity, anatomy, time, costs and location.
   for(const [parent,x] of Object.entries(arc.middle?.personalProjections??{}))if(x.division){
    const expression={outlet:1},target={location:actor.location,progress:0,arcane:{law:arc.law,kind:'restore-projection-outlet',subject:parent,expression,seconds:6,dc:8}};
    if(!prepareArcane(s,{actorId},target).reason)established('arcane','restore-projection-outlet',{subject:parent,expression},6);
   }
   for(const [subject,x] of Object.entries(arc.middle?.personalProjections??{}))if(x.uses&&Object.values(x.applications??{}).some(n=>n>0))for(const focus of ['reach','guidance'])if(!x.tempering?.includes(focus)){
    const expression={focus},target={location:actor.location,progress:0,arcane:{law:arc.law,kind:'temper-projection',subject,expression,seconds:8,dc:8}};
    if(!prepareArcane(s,{actorId},target).reason)established('arcane','temper-projection',{subject,expression},8);
   }
   for(const [parent,x] of Object.entries(arc.middle?.personalProjections??{}))if(x.uses>0){
    for(const subject of Object.keys(arc.spells)){
     if(subject===parent||!arc.spells[subject].proven||Object.hasOwn(x.applications??{},subject))continue;
     const expression={parent},target={location:actor.location,progress:0,arcane:{law:arc.law,kind:'develop-projection',subject,expression,seconds:6,dc:8}};
     if(!prepareArcane(s,{actorId},target).reason)established('arcane','develop-projection',{subject,expression},6);
    }
   }
   for(const subject of Object.keys(arc.spells))if(personalArcaneFormula(s,actorId,subject)){
    const spell=s.arcaneSpells[subject],projection=arc.middle?.personalProjections?.[subject];
    // Previously acquired projected figures can be reconstructed without
    // the original venue. Independent tactical practitioners can also
    // propose a first expression of their own shaped sustained formula.
    const earlySeed=arc.circle>=2&&arc.circle<7&&seedFormula(subject,spell);
    if((projection?.mode==='seed'||earlySeed||arc.circle>=7&&spell.sustained&&spell.components.includes('shape')&&spell.components.includes('persist'))&&(projection||combatReady&&actor.combatCoordinates?.location===actor.location)){
     const seconds=Math.max(8,spell.seconds),expression=projection?{mode:projection.mode,name:projection.name,appearance:projection.appearance,...(projection.evolves?{evolves:projection.evolves}:{})}:{mode:earlySeed?'seed':'projection',name:spell.name.slice(0,80),appearance:'A shaped magical figure expressing '+spell.name.slice(0,160)};
     const target={location:actor.location,progress:0,arcane:{law:arc.law,kind:'sustain-spell',subject,expression,seconds,dc:8}};
     if(!prepareArcane(s,{actorId},target).reason)established('arcane','sustain-spell',{subject,expression},seconds);
    }
    if(arc.circle>=8&&!arc.middle?.refined?.includes(subject))established('arcane','refine-spell',{subject},30);
    if(arc.circle>=10&&arc.middle?.refined?.includes(subject)&&!arc.advanced?.integrated?.includes(subject))established('arcane','integrate-circuit',{subject},30);
    if(arc.advanced?.integrated?.includes(subject)){
     if(arc.circle>=12)established('arcane','raise-release',{subject},3);
     if(arc.circle>=14)established('arcane','raise-domain',{subject},3);
     // An independent practitioner may choose a first personal expression
     // of their own proven grammar. A peaceful routine never activates it
     // simply to obtain a label; the tactical planner considers the cost.
     if(combatReady){
      const propose=(kind,expression)=>{
       const target={location:actor.location,progress:0,arcane:{law:arc.law,kind,subject,expression,seconds:3,dc:8}};
       if(!prepareArcane(s,{actorId},target).reason)established('arcane',kind,{subject,expression},3);
      };
      if(!arc.advanced.personalReleases?.[subject]){
       propose('raise-release',{mode:'mantle'});
       // A deliberate spatial style is an alternative, not a required
       // upgrade. The caster's own position and studied shape own it.
       if(actor.agency.personality.caution>actor.agency.personality.ambition&&actor.combatCoordinates?.location===actor.location&&s.arcaneSpells[subject].components.includes('shape')){
        const distance=Math.min(12,arc.circle),form=(s.arcaneSpells[subject].name+' · twin apertures').slice(0,160);
        propose('raise-release',{mode:'relay',form,anchors:[{x:distance,y:0},{x:-distance,y:0}]});
       }
      }
      if(!arc.advanced.personalDomains?.[subject]&&arc.circle>=14)for(const secondary of arc.advanced.integrated){
       if(secondary===subject||!personalArcaneFormula(s,actorId,secondary))continue;
       const expression={mode:'lattice',secondary},target={location:actor.location,progress:0,arcane:{law:arc.law,kind:'raise-domain',subject,expression,seconds:3,dc:8}};
       if(!prepareArcane(s,{actorId},target).reason){propose('raise-domain',expression);break;}
      }
     }
     for(const [form,records] of [['release',arc.advanced.personalReleases],['domain',arc.advanced.personalDomains]]){
      for(const [parent,x] of Object.entries(records??{})){
       if(parent===subject||x.secondary===subject||!x.witnessed.includes(parent)||x.applications?.includes(subject))continue;
       const expression={mode:'application',form,parent},target={location:actor.location,progress:0,arcane:{law:arc.law,kind:'develop-application',subject,expression,seconds:3,dc:8}};
       if(!prepareArcane(s,{actorId},target).reason)established('arcane','develop-application',{subject,expression},3);
      }
     }
     if(arc.circle>=15){
      const prior=arc.apex?.personalWorlds?.[subject],domain=arc.advanced?.domain?.signature;
      if(!prior)established('arcane','raise-world',{subject},3);
      if(prior||domain&&arc.advanced.personalDomains?.[domain]?.witnessed.includes(domain))established('arcane','raise-world',{subject,expression:{mode:'world',domain:prior?.domain??domain}},3);
      for(const [parent,x] of Object.entries(arc.apex?.personalWorlds??{}))if(parent!==subject&&x.witnessed.includes(parent)&&!x.applications?.includes(subject))established('arcane','develop-application',{subject,expression:{mode:'application',form:'world',parent}},3);
     }
    }
   }
  }
  if(arc)for(const [form,records] of [['release',arc.advanced?.personalReleases],['domain',arc.advanced?.personalDomains],['world',arc.apex?.personalWorlds]])for(const [subject,x] of Object.entries(records??{}))if(x.witnessed.includes(subject))for(const focus of ['endurance','efficiency'])if(!x.maturation?.includes(focus))established('arcane','mature-manifestation',{subject,expression:{form,focus}},8);
  // Previously learned defensive geometry and damaged relay outlets
  // are portable personal actions, not new authored practice venues.
  if(arc){
   const domain=arc.advanced?.domain,subject=domain?.signature,screen=arc.advanced?.personalDomains?.[subject]?.screen;
   if(domain?.screenOrigin&&subject)established('arcane','lower-domain-screen',{subject},3);
   if(arc.apex?.world?.overwritten&&arc.apex.world.signature)established('arcane','release-world-layer',{subject:arc.apex.world.signature},3);
   if(screen){
    const {name,appearance,from,to,enclosure}=screen,expression={name,appearance,from,to,...(enclosure?{enclosure}:{})},target={location:actor.location,progress:0,arcane:{law:arc.law,kind:'develop-domain-screen',subject,expression,seconds:6,dc:8}};
    if(!prepareArcane(s,{actorId},target).reason)established('arcane','develop-domain-screen',{subject,expression},6);
   }
   // Only a known World that is actually suppressing this practitioner's
   // own funded layer can furnish a portable resistance exercise.
   for(const [owner,other] of Object.entries(s.arcane??{})){
    const w=other.apex?.world,x=w?.overwritten,foundation=w?.signature;
    if(x?.owner!==actorId||!foundation||!actor.knowledge.includes(s.arcaneSpells[foundation]?.manual)||!knownCombatActor(s,actorId,owner))continue;
    const v=arcaneLayer(s,actorId,x.form,x.spell,7);
    if(!arcaneLayerOverwriter(s,actorId,x.form,v,owner,6))continue;
    for(const subject of arc.advanced?.integrated??[]){
     const expression={owner,foundation,form:x.form,spell:x.spell},target={location:actor.location,progress:0,arcane:{law:arc.law,kind:'resist-world-layer',subject,expression,seconds:6,dc:8}};
     if(!prepareArcane(s,{actorId},target).reason)established('arcane','resist-world-layer',{subject,expression},6);
    }
   }
   const release=arc.advanced?.release;
   if(release?.signature&&release.until>s.time&&arc.advanced.personalReleases?.[release.signature]?.mode==='relay'){
    for(const turn of ['left','right']){
     const subject=release.signature,expression={turn},target={location:actor.location,progress:0,arcane:{law:arc.law,kind:'guide-release-outlet',subject,expression,seconds:6,dc:8}};
     if(!prepareArcane(s,{actorId},target).reason)established('arcane','guide-release-outlet',{subject,expression},6);
    }
   }
   for(const index of release?.disabledOutlets??[]){
    const subject=release.signature,expression={index},target={location:actor.location,progress:0,arcane:{law:arc.law,kind:'restore-release-outlet',subject,expression,seconds:6,dc:8}};
    if(!prepareArcane(s,{actorId},target).reason)established('arcane','restore-release-outlet',{subject,expression},6);
   }
  }
  if(arc?.apex?.world?.signature&&arc.apex.world.until>s.time)established('arcane','dismiss-world',{subject:arc.apex.world.signature},3);
  for(const form of ['release','domain']){const v=arc?.advanced?.[form];if(v?.signature&&v.until>s.time)established('arcane','dismiss-'+form,{subject:v.signature},3);}
  for(const v of [arc?.middle?.sustained,arc?.middle?.parallelSustained])if(v?.until>s.time)established('arcane','dismiss-sustained',{subject:v.spell},3);
  const martialLaw=s.martialLaws?.[martial?.law];
  // Conventional body conditioning and the next paid tissue proof require
  // neither a cultivation hall nor a teacher. Existing public exercises
  // take precedence; institutional tuition is a separate opportunity.
  if(martial&&!martial.awake&&martialLaw?.mc01?.refinementDepthPercent){
   const step=nextConditioning(martialLaw,martial),subject=step?.tissue;
   if(step&&step.current<step.required)offer('martial','condition',{subject,cost:0,vitalCost:0,effort:12},120);
   else if(subject)offer('martial','prove',{subject,cost:0,vitalCost:0},60);
   else offer('martial','awaken-vital',{cost:0,vitalCost:0},120);
  }
  if(martial?.awake){
   offer('martial','circulate',{cost:0,vitalCost:0,effort:10});
   // Already opened conventional meridians are personal anatomy. Reuse
   // the authored twelve-effort/three-Vital exercise and expose a missing
   // local option without constructing or opening any new pathway.
   if(martialLaw?.mc01?.refinementDepthPercent&&mcRealm(martial)<24){
    const subject=meridians.find(k=>martial.open.includes(k)&&(martial.depth?.refined[k]??0)<meridianPracticeCap(martialLaw,martial,k));
    if(subject)offer('martial','refine-pathway',{subject,cost:0,vitalCost:3,effort:12},120);
   }
   const domain=s.martialLaws[martial.law].mc01?.apex?.domain;
   if(domain&&martial.mc01?.apex?.completed.includes('domain')&&martial.depth?.techniques[domain.technique]?.proven)established('martial','raise-domain',{cost:0,vitalCost:domain.activationCost},3);
   for(const [subject,proof] of Object.entries(martial.depth?.techniques??{}))if(proof.proven&&s.martialTechniques[subject]?.personalBlade===actorId){
    if(s.martialTechniques[subject].bladeConcept?.shared)continue;
    established('martial','raise-personal-blades',{subject,cost:0,vitalCost:10},3);
    if(s.martialTechniques[subject].bladeConcept)continue;
    if(!proof.bladeRefined)established('martial','refine-personal-blades',{subject,cost:0,vitalCost:6},12);
    if(!proof.bladeDevelopment)established('martial','develop-personal-blades',{subject,cost:0,vitalCost:200},60);
    if(proof.bladeDevelopment==='developed')established('martial','mature-personal-blades',{subject,cost:0,vitalCost:160},60);
   }
   for(const p of mcCompletionCandidates(s,actorId)){
    if(targetValues(s).some(t=>t.location===actor.location&&t.martial?.law===martial.law&&t.martial.kind===p.kind&&t.martial.subject===p.subject))continue;
    const target={location:actor.location,progress:0,martial:{law:martial.law,seconds:30,dc:8,cost:0,...p}};
    const plan=prepareMartial(s,{actorId},target);
    // Preserve a real but temporarily unfunded completion for independent
    // decision making. Player discovery still uses the ordinary planner.
    if(!plan.reason||actor.agency&&s.martialLaws[martial.law].mc01?.refinementDepthPercent&&plan.reason==='vital-force'&&p.vitalCost<=martialCapacity(s,actorId))add('martial',target);
   }
  }
  const transformation=contextualSoulTransformation(s,actorId);if(transformation)add('soul',transformation);
  if(soul?.proofs.length){
   offer('soul','meditate',{cost:0,su:0,effort:10});offer('soul','stabilize',{cost:0,su:2,effort:10});
   // Internal perception, resonance and refinement can be practised
   // outside a school once their native foundation is attained. Existing
   // ordinary local self-study takes precedence. Restricted instruction
   // remains a separate opportunity and cannot forbid personal practice.
   const soulLaw=s.soulLaws[soul.law],study=pendingSoulStudy(soulLaw,soul);
   if(study&&!targetValues(s).some(t=>t.location===actor.location&&plainTraining(t,'soul')&&t.soul.law===soul.law&&t.soul.kind==='study-'+study)){
    const target={location:actor.location,progress:0,soul:{law:soul.law,kind:'study-'+study,seconds:120,dc:8,cost:0,su:1,effort:4}};
    const plan=prepareSoul(s,{actorId},target);
    // An unfunded internal exercise may motivate an independent actor to
    // replenish first. Player discovery still filters through planAction.
    if(!plan.reason||actor.agency&&plan.reason==='soul-units')add('soul',target);
   }
   if(soul.proofs.length>=3&&s.soulLaws[soul.law].refinementLaw)offer('soul','raise-soul-ward',{cost:0,su:10},5);
   // Re-establish learned local Soul presences; never make a new stage
   // trial or an unowned anchor into a tactical shortcut.
   if(!actor.agency||combatReady&&!actor.agency.goals.some(g=>!g.done&&s.targets[g.targetId]?.combat)){
    const law=s.soulLaws[soul.law];
    for(const [i,kind] of soulPresenceKinds.entries()){
     if(!earnedSoulPresence(soul,i))continue;
     const prior=soul.manifestations?.[['projection','incarnation','split','domain'][i]],subjects=i===3?[undefined]:[...new Set([prior?.anchor,...soul.open.filter(k=>k.startsWith('anchor-'))].filter(Boolean))];
     for(const subject of subjects){
      const fields={cost:0,su:law.manifestation.costs[i],...(subject?{subject}:{})},target={location:actor.location,progress:0,soul:{law:soul.law,kind,seconds:3,dc:8,...fields}};
      if(!prepareSoul(s,{actorId},target).reason){established('soul',kind,fields,3);break;}
     }
    }
   }
   for(const vessel of [soul.manifestations?.vessel,soul.manifestations?.parallelVessel])if(vessel?.remaining&&(vessel.embodied||vessel.location===actor.location)&&vessel.until>s.time){
    const fields={subject:vessel.method,cost:0,su:6},target={location:actor.location,progress:0,soul:{law:soul.law,kind:'restore-soul-vessel',seconds:6,dc:8,...fields}};
    if(!prepareSoul(s,{actorId},target).reason)established('soul','restore-soul-vessel',fields,6);
   }
   for(const [subject,x] of Object.entries(soul.manifestations?.personalVessels??{}))for(const mode of [undefined,'embodied']){
    const fields={subject,cost:0,su:mode?20:16,expression:{name:x.name,appearance:x.appearance,...(mode?{mode}:{})}},target={location:actor.location,progress:0,soul:{law:soul.law,kind:'manifest-soul-vessel',seconds:6,dc:8,...fields}};
    if(!prepareSoul(s,{actorId},target).reason)established('soul','manifest-soul-vessel',fields,6);
   }
   // An established chorus travels as a learned design. Its domain and
   // every hostile link must be established again at the new location.
   for(const [id,{name,appearance}] of Object.entries(soul.manifestations?.personalChoruses??{})){
    const expression={id,owner:actorId,name,appearance},fields={cost:0,su:18,expression};
    const target={location:actor.location,progress:0,soul:{law:soul.law,kind:'manifest-soul-chorus',seconds:3,dc:8,...fields}};
    if(!prepareSoul(s,{actorId},target).reason)established('soul','manifest-soul-chorus',fields,3);
   }
   const chorus=soul.manifestations?.chorus;
   if(chorus?.location===actor.location&&chorus.until>s.time){
    for(const link of [undefined,...chorus.links]){
     const expression={id:chorus.id,owner:actorId,...(link?{link}:{})};
     if(targetValues(s).some(t=>t.location===actor.location&&t.soul?.kind==='release-soul-chorus'&&t.soul.law===soul.law&&t.soul.expression?.id===chorus.id&&t.soul.expression?.owner===actorId&&t.soul.expression?.link===link))continue;
     const target={location:actor.location,progress:0,soul:{law:soul.law,kind:'release-soul-chorus',seconds:3,dc:1,cost:0,su:2,expression}};
     if(!prepareSoul(s,{actorId},target).reason)add('soul',target);
    }
   }
  }
  const space=s.dimensional?.[actorId];
  if(space?.proofs.length){offer('dimensional','recover',{effort:4});offer('dimensional','stabilize',{effort:4});
   if(space.proofs.length>=2)for(const [subject,anchor] of Object.entries(s.dimensionalAnchors??{}))if(anchor.law===space.law&&anchor.location===actor.location&&actor.knowledge.includes(anchor.fact)&&!space.anchors.includes(subject))established('dimensional','attune-anchor',{subject},8);
   if(space.personalMarks){
    for(const mark of [space.spatialMark,space.parallelSpatialMark])if(mark?.location===actor.location&&mark.remaining&&mark.until>s.time)established('dimensional','dismiss-spatial-mark',{subject:mark.anchor,mark:mark.id},4);
    for(const [id,design] of Object.entries(space.personalMarks))for(const subject of space.anchors){
     if(s.dimensionalAnchors[subject]?.location!==actor.location)continue;
     const expression={id,owner:actorId,name:design.name,appearance:design.appearance},target={location:actor.location,progress:0,dimensional:{law:space.law,kind:'manifest-spatial-mark',subject,expression,seconds:4,dc:8}};
     if(!prepareDimensional(s,{actorId},target).reason)established('dimensional','manifest-spatial-mark',{subject,expression},4);
    }
   }
   if(space.pocketForm){
    const f=space.pocketForm,base={name:f.name,appearance:f.appearance,method:f.method};
    const propose=(kind,fields,seconds)=>{
     const target={location:actor.location,progress:0,dimensional:{law:space.law,kind,seconds,dc:8,...fields}};
     if(!prepareDimensional(s,{actorId},target).reason)established('dimensional',kind,fields,seconds);
    };
    for(const anchor of space.anchors)if(s.dimensionalAnchors[anchor]?.location===actor.location)propose('shape-pocket-aperture',{subject:space.pocket,anchor,expression:{...base,mode:'mobile'}},4);
    propose('shape-pocket-aperture',{subject:space.pocket,expression:{...base,mode:'interior'}},4);
    propose('dismiss-pocket-aperture',{subject:space.pocket},2);
    if(space.pocketAperture?.remaining&&space.pocketAperture.until>s.time)for(const [kind,stock] of [['store-pocket',s.goods?.stocks[actorId]],['retrieve-pocket',s.goods?.stocks[space.pocket]]])for(const [item,amount] of Object.entries(stock??{})){
     if(amount>0)propose(kind,{subject:space.pocket,aperture:true,item,amount:1},2);
    }
   }
   // An attained personal world is a usable place, not a quest-specific
   // doorway. The same native travel and ward owners decide every action.
   if(space.inner&&s.dimensionalLaws[space.law].refinementLaw){
    const i=space.inner,subject=i.seed;
    const propose=(kind,fields,seconds)=>{
     const target={location:actor.location,progress:0,dimensional:{law:space.law,kind,seconds,dc:8,...fields}};
     if(!prepareDimensional(s,{actorId},target).reason)established('dimensional',kind,fields,seconds);
    };
    for(const kind of ['enter-inner-world','leave-inner-world','enter-genesis','leave-genesis','raise-world-boundary'])propose(kind,{subject},6);
    for(const c of [i.corridor,i.alternate])if(c)propose('cross-world-corridor',{subject,rift:c.rift,anchor:c.anchor},6);
   }
   // Repair a known existing connection with earned Primordial Space or a
   // personally demonstrated fold. Never create a new rift or offer hostile
   // severance as routine maintenance.
   if(space.proofs.length>=12&&s.dimensionalLaws[space.law].maxAttainment===19){
    const methods=actor.knowledge.filter(f=>/^fact-original-spatial-[a-f0-9]{32}$/.test(f)).map(f=>f.slice(5)).filter(id=>s.targets[id+'-prove']?.dimensionalUse?.personal===actorId&&s.targets[id+'-prove']?.dimensionalUse?.application==='fold'&&spatialMethodProven(s,actorId,id));
    for(const [subject,r] of Object.entries(s.dimensionalRifts??{})){
     if(r.law!==space.law||!Object.hasOwn(r,'severedAt')||!actor.knowledge.includes(r.fact)||![r.from,r.to].some(k=>s.dimensionalAnchors[k]?.location===actor.location))continue;
     for(const method of [...(space.proofs.length>=19?[null]:[]),...methods]){
      const fields={subject,...(method?{method}:{})},target={location:actor.location,progress:0,dimensional:{law:space.law,kind:'rejoin-rift',seconds:12,dc:8,...fields}};
      if(!prepareDimensional(s,{actorId},target).reason)established('dimensional','rejoin-rift',fields,12);
     }
    }
   }
   if(space.proofs.includes('boundary')&&s.dimensionalLaws[space.law].refinementLaw){
    const localAnchors=space.anchors.filter(subject=>{const anchor=s.dimensionalAnchors[subject];return anchor?.location===actor.location&&actor.knowledge.includes(anchor.fact);});
    for(const subject of localAnchors){
     offer('dimensional','raise-boundary',{subject},5);
     if(space.boundary?.anchor===subject)offer('dimensional','release-boundary',{subject},2);
     if(space.proofs.includes('sanctuary')){
      offer('dimensional','establish-sanctuary',{subject},4);
      if(space.sanctuary?.anchor===subject){offer('dimensional','release-sanctuary',{subject},2);offer('dimensional','replenish-sanctuary',{subject,amount:1},4);}
     }
     if(space.proofs.includes('sovereign')){
      offer('dimensional','assert-spatial-authority',{subject},4);
      if(space.authority?.anchor===subject){offer('dimensional','release-spatial-authority',{subject},2);offer('dimensional','renew-spatial-authority',{subject},4);}
     }
     if(space.proofs.includes('dominion')&&space.sanctuary?.anchor===subject&&space.authority?.anchor===subject)for(const other of localAnchors.filter(id=>id!==subject))established('dimensional','establish-dominion',{subject,other},6);
    }
   }
  }
  const genesis=s.transmutation?.[actorId];
  if(genesis?.proofs.length){offer('transmutation','generate-charge',{amount:2});offer('transmutation','regulate',{amount:2});
   if(genesis.proofs.length===1)established('transmutation','attune',{},8);
   if(genesis.proofs.length===6&&!genesis.integrated&&s.transmutationLaws[genesis.law].maxStage>=9){
    const organs=genesis.modifications??[];
    for(let i=0;i<organs.length;i++)for(let j=i+1;j<organs.length;j++)established('transmutation','integrate-systems',{subject:organs[i],other:organs[j]},12);
   }
   const law=s.transmutationLaws[genesis.law],nutrient=law.nutrient;
   // Tissue repair is an attained personal action; the existing native
   // planner decides actual healing, substrate and regulatory expenditure.
   if(actor.living.health.hp<actor.living.health.maxHp&&(s.goods?.stocks[actorId]?.[law.substrate]??0)>0){
    if(genesis.proofs.includes('tissue'))established('transmutation','reconstruct-tissue',{amount:1},8);
    if(law.identity?.traits['heart-of-unending-renewal']&&actor.living.development?.constitutions?.some(c=>c.id==='heart-of-unending-renewal'))established('transmutation','renew-tissue',{subject:'heart-of-unending-renewal',amount:1},8);
   }
   if((s.goods?.stocks[actorId]?.[nutrient]??0)>0)offer('transmutation','nourish',{amount:1});
   for(const subject of earnedAdaptationChannels(s,actorId))offer('transmutation','activate-adaptation',{subject},6);
   if(genesis.proofs.includes('metamorphosis'))offer('transmutation','activate-metamorphosis',{subject:genesis.refinement},6);
   for(const [subject,site] of Object.entries(s.genesisSites??{})){
    if(site.owner!==actorId||site.location!==actor.location||!site.nursery)continue;
    const {foundation,name,appearance}=site.nursery,fields={subject,expression:{foundation,name,appearance}},target={location:actor.location,progress:0,transmutation:{law:genesis.law,kind:'shape-living-nursery',seconds:8,dc:8,...fields}};
    if(!prepareTransmutation(s,{actorId},target).reason)established('transmutation','shape-living-nursery',fields,8);
   }
   // Reuse the practitioner's actually proven metamorphic expression to
   // restore damaged local habitat. No population or terrain is invented.
   if(genesis.proofs.length>=12&&law.maxStage===17&&genesis.form?.remaining){
    const methods=actor.knowledge.filter(f=>/^fact-original-genesis-[a-f0-9]{32}$/.test(f)).map(f=>f.slice(5)).filter(id=>s.targets[id+'-prove']?.transmutationUse?.personal===actorId&&s.targets[id+'-prove']?.transmutationUse?.application==='metamorphic'&&genesisMethodProven(s,actorId,id));
    for(const [subject,region] of Object.entries(s.worldScopes??{})){
     const habitat=s.biospheres?.[subject];
     if(region.kind!=='region'||!region.locations.includes(actor.location)||!actor.knowledge.includes(region.fact)||!habitat||!(habitat.habitatMaximum>habitat.capacity))continue;
     for(const method of methods)for(const amount of [1,4]){
      const fields={subject,method,amount},target={location:actor.location,progress:0,transmutation:{law:genesis.law,kind:'restore-habitat',seconds:12,dc:8,...fields}};
      if(!prepareTransmutation(s,{actorId},target).reason)established('transmutation','restore-habitat',fields,12);
     }
    }
   }
   const body=genesis.form;
   for(const [id,form] of Object.entries(genesis.personalForms??{})){
    const {owner,name,appearance,organs,evolves,response}=form,expression={id,owner,name,appearance,organs:[...organs],...(evolves?{evolves}:{}),...(response?{response}:{})};
    // Use the actual saved expression and native planner; do not invent
    // new organ anatomy, materials or a recipient's consent.
    const propose=(kind,fields,seconds=6)=>{
     const target={location:actor.location,progress:0,transmutation:{law:genesis.law,kind,seconds,dc:8,...fields}};
     if(!prepareTransmutation(s,{actorId},target).reason)established('transmutation',kind,fields,seconds);
    };
    const choices=response==='ablative'&&form.witnessed?.includes('bone')?[{}, {reserve:'critical'}]:[{}];
    for(const policy of choices){
     if(genesis.proofs.length>=12)propose('activate-metamorphosis',{subject:genesis.refinement,expression,...policy});
     if(!evolves&&organs.length===1)propose('grow-renewal-form',{subject:'renewal-seed',expression,...policy});
    }
    if(body?.signature!==id||body.until<=s.time)continue;
    propose('dismiss-personal-form',{subject:id});
    for(const organ of new Set(organs)){
     propose('replace-organ',{subject:id,organ});
     propose('regrow-organ',{subject:id,organ});
    }
    for(const method of Object.keys(form.applications??{}))propose('use-personal-form',{subject:id,method});
   }
  }
  const spiritLaw=s.covenant?.[actorId];
  if(spiritLaw?.proofs.length){
   offer('covenant','resonate',{amount:2});offer('covenant','regulate',{amount:2});
   // A known fulfilled pact supplies its own exact terms. Renewal never
   // synthesizes the other participant's acceptance or a technique grant.
   if(s.covenantLaws[spiritLaw.law].maxGrade>=9)for(const [subject,pact] of Object.entries(s.covenantPacts??{})){
    const peer=pact.initiator===actorId?pact.spirit:pact.spirit===actorId?pact.initiator:null,c=pact.state;
    if(!peer||pact.law!==spiritLaw.law||!actor.knowledge.includes(pact.fact)||s.actors[peer]?.location!==actor.location||c?.status!=='fulfilled'||!c.channeled||c.until<=s.time)continue;
    for(const kind of ['propose-renewal','accept-renewal','reject-renewal','seal-renewal'])established('covenant',kind,{subject},4);
   }
   // A guardian's partner may independently consider an exact proposal
   // or dismiss their existing expression even across projection distance.
   for(const [subject,b] of Object.entries(s.covenantPacts??{})){
    if(b.law!==spiritLaw.law||!actor.knowledge.includes(b.fact)||![b.initiator,b.spirit].includes(actorId))continue;
    if(b.state?.guardian)established('covenant','dismiss-guardian',{subject},4);
    if(b.spirit!==actorId)continue;
    for(const [target,t] of targetEntries(s)){
     if(!t.covenantUse?.guardian||t.covenantUse.pact!==subject||!t.context.uses)continue;
     const kind=t.covenantUse.mode==='projection'?'project-spirit':'authorize-technique';
     established('covenant',kind,{subject,target},4);
     if(s.targets[target+'-decline']?.covenant?.kind==='decline-guardian')established('covenant','decline-guardian',{subject,target},4);
    }
   }
   const subject=spiritLaw.perceived,peer=s.actors[subject],message=s.spiritMessages?.[actorId];
   if(peer?.location===actor.location&&peer.living?.health.hp&&actor.knowledge.includes(s.spirits?.[subject]?.fact)){
    if(spiritLaw.proofs.length===1&&message?.spirit===subject&&message.until>=s.time+8)established('covenant','receive-communion',{subject},8);
    if(spiritLaw.proofs.length===2)established('covenant','attune-spirit',{subject},8);
   }
  }
  const divine=s.divineFirmaments?.[actorId],domain=s.divineDomains?.[divine?.domain];
  const firmamentLaw=s.divineFirmamentLaws?.[divine?.law],alignment=firmamentLaw?.alignmentRequirements;
  if(alignment?.[0]>=4800&&(divine.alignment?.[divine.proofs.length]??0)<alignment[divine.proofs.length]){
   // Firmament alignment is owned internal preparation; no claimed domain
   // or externally scripted lesson is required. Its native cost still applies.
   // If an established personal exercise cannot be paid in full, a
   // smaller native exercise is still meaningful. Do not replace a
   // registered lesson or its restrictions. Keep the normal blocked
   // candidate when even one unit is unfunded, for recovery planning.
   if(!targetEntries(s).some(([id,t])=>!id.startsWith('native-training-')&&t.location===actor.location&&t.godhood?.law===divine.law&&t.godhood.kind==='refine-firmament')){
    let chosen;
    for(let amount=4;amount>=1;amount--){
     const target={location:actor.location,progress:0,godhood:{law:divine.law,kind:'refine-firmament',amount,seconds:30*amount,dc:8}};
     const p=prepareGodhood(s,{actorId},target);
     if(amount===4||!p.reason)chosen=target;
     if(!p.reason||p.reason!=='divine-essence')break;
    }
    if(chosen)add('godhood',chosen);
   }
   // A known finite local source can be drawn through its native owner.
   // Do not copy a remote source or bypass an existing authored restriction.
   for(const [subject,z] of Object.entries(s.divineEssenceSources??{})){
    if(z.law!==divine.law||z.location!==actor.location||!z.remaining||!actor.knowledge.includes(z.fact)||targetValues(s).some(t=>t.location===actor.location&&t.godhood?.kind==='draw-essence'&&t.godhood.subject===subject))continue;
    const fields={subject,amount:Math.min(100000,firmamentLaw.sourceDrawMax,z.remaining)},target={location:actor.location,progress:0,godhood:{law:divine.law,kind:'draw-essence',seconds:30,dc:8,...fields}};
    if(!prepareGodhood(s,{actorId},target).reason)established('godhood','draw-essence',fields,30);
   }
  }
  if(divine?.proofs.length>=7&&domain?.location===actor.location&&actor.knowledge.includes(domain.fact)){
   offer('godhood','manifest-authority',{subject:divine.domain},5);offer('godhood','fortify-manifestation',{subject:divine.domain},3);
   if(divine.manifestation)established('godhood','dismiss-authority',{subject:divine.domain},3);
  }
  if(divine?.personalEdicts){
   const propose=(kind,fields)=>{
    const target={location:actor.location,progress:0,godhood:{law:divine.law,kind,seconds:4,dc:8,...fields}};
    if(!prepareGodhood(s,{actorId},target).reason)established('godhood',kind,fields,4);
   };
   for(const subject of new Set([divine.domain,divine.satellite].filter(Boolean))){
    if(s.divineDomains[subject]?.location!==actor.location)continue;
    for(const [id,x] of Object.entries(divine.personalEdicts)){
     propose('manifest-personal-edict',{subject,expression:{id,name:x.name,appearance:x.appearance,channels:[...x.channels]}});
    }
    if(divine.edict?.domain!==subject)continue;
    propose('dismiss-personal-edict',{subject});
    propose('restore-edict-rule',{subject});
    for(const expression of Object.keys(divine.personalEdicts[divine.edict.id]?.applications??{}))propose('invoke-personal-edict',{subject,expression});
   }
  }
  if(divine?.reservoir?.balance>0&&domain?.location===actor.location&&actor.knowledge.includes(domain.fact)&&divine.proofs.length>=5){
   const cap=godhoodView(s,actorId).godhood.essence.capacity,amount=Math.min(1000000,divine.reservoir.balance,cap-divine.deu);
   if(amount>0&&!targetValues(s).some(t=>t.location===actor.location&&t.godhood?.law===divine.law&&t.godhood.kind==='withdraw-domain'&&t.godhood.subject===divine.domain))established('godhood','withdraw-domain',{subject:divine.domain,amount},5);
  }
  // A previously formed network is a personal finite store. It is
  // accessible at its actual satellite, not wherever the deity travels.
  // Only the already earned network is offered; routing and recognition
  // remain independent native proofs.
  const satellite=s.divineDomains?.[divine?.satellite];
  if(firmamentLaw?.alignmentRequirements?.[0]>=4800&&divine?.proofs.length>=9&&divine.network?.balance>0&&satellite?.location===actor.location&&actor.knowledge.includes(satellite.fact)){
   const cap=godhoodView(s,actorId).godhood.essence.capacity,amount=Math.min(100000000,divine.network.balance,cap-divine.deu);
   if(amount>0&&!targetValues(s).some(t=>t.location===actor.location&&t.godhood?.law===divine.law&&t.godhood.kind==='withdraw-network'&&t.godhood.subject===divine.satellite)){
    const fields={subject:divine.satellite,amount};
    const target={location:actor.location,progress:0,godhood:{law:divine.law,kind:'withdraw-network',seconds:5,dc:8,...fields}};
    if(!prepareGodhood(s,{actorId},target).reason)established('godhood','withdraw-network',fields,5);
   }
  }
  const sacred=s.mysticism?.[actorId],req=s.mysticismRequests?.[actorId],site=s.mysticismSites?.[req?.site];
  if(sacred)for(const [kind,field] of [['dismiss-manifestation','manifestation'],['dismiss-incarnation','incarnation']]){
   const subject=sacred[field]?.site,d=s.mysticismSites?.[subject];
   if(d?.location===actor.location&&d.patron===sacred.patron&&actor.knowledge.includes(d.fact))established('mysticism',kind,{site:subject},3);
  }
  if(s.mysticismLaws?.[sacred?.law]?.liturgyRequirements)for(const [site,d] of Object.entries(s.mysticismSites??{}))if(d.law===sacred.law&&(!sacred.patron||d.patron===sacred.patron)&&d.location===actor.location&&actor.knowledge.includes(d.fact)){
   const law=s.mysticismLaws[sacred.law];
   if(law.liturgyRequirements[0]<3600){offer('mysticism','study-liturgy',{site,amount:6},300);continue;}
   if(targetEntries(s).some(([id,t])=>!id.startsWith('native-training-')&&t.location===actor.location&&plainTraining(t,'mysticism')&&t.mysticism.law===sacred.law&&t.mysticism.kind==='study-liturgy'&&t.mysticism.site===site))continue;
   const amount=actor.mana>=2?Math.min(6,Math.floor(actor.mana/2)):6;
   // Preserve the ordinary 300-second six-unit lesson; a shortened
   // personal exercise pays the same per-unit interval and native cost.
   add('mysticism',{location:actor.location,progress:0,mysticism:{law:sacred.law,kind:'study-liturgy',site,amount,seconds:50*amount,dc:8}});
  }
  if(sacred?.proofs.length>=2)for(const [site,d] of Object.entries(s.mysticismSites??{}))if(d.law===sacred.law&&d.patron===sacred.patron&&d.location===actor.location&&actor.knowledge.includes(d.fact))offer('mysticism','prepare-rite',{site,amount:2},10);
  if(sacred?.proofs.length===1)for(const [site,d] of Object.entries(s.mysticismSites??{}))if(d.law===sacred.law&&d.patron===sacred.patron&&d.location===actor.location&&actor.knowledge.includes(d.fact))established('mysticism','consecrate',{site},8);
  if(sacred&&req?.status==='approved'&&site?.law===sacred.law&&site.location===actor.location&&actor.knowledge.includes(site.fact)){
   if(!sacred.proofs.length&&req.purpose==='communion')established('mysticism','commune',{site:req.site},8);
   if(sacred.patron===site.patron&&req.purpose==='benediction')established('mysticism','benediction',{site:req.site},8);
   if(sacred.patron===site.patron&&req.purpose==='intercession')established('mysticism','offer-intercession',{site:req.site},8);
  }
  if(sacred?.proofs.length>=6&&s.mysticismLaws[sacred.law]?.liturgyRequirements?.[0]>=3600&&req?.status==='spent'&&req.purpose==='manifestation'&&!req.mission&&site?.location===actor.location&&sacred.patron===site.patron&&actor.knowledge.includes(site.fact)&&!(sacred.manifestation?.remaining>0&&sacred.manifestation.until>s.time)){
   established('mysticism','petition',{site:req.site,purpose:'manifestation'},8);
  }
  if(req?.status==='approved'&&site?.location===actor.location&&actor.knowledge.includes(site.fact)&&sacred?.patron===site.patron){
   if(sacred.proofs.length>=6&&req.purpose==='manifestation'&&!req.mission)offer('mysticism','manifest',{site:req.site},5);
   if(sacred.proofs.length>=8&&req.purpose==='sanctification')offer('mysticism','sanctify',{site:req.site},5);
   if(sacred.proofs.length>=10&&req.purpose==='domain')established('mysticism','establish-domain',{site:req.site},5);
   if(sacred.proofs.length>=14&&req.purpose==='incarnation')established('mysticism','incarnate',{site:req.site},5);
  }
 }
 // Only conventional internal anatomy travels with the practitioner.
 // A local native recovery exercise establishes a suitable practice site;
 // external proofs, anchors, partners and instructors stay where authored.

 for(const [key,{recovery,kinds}] of Object.entries(internalTraining)){
  const m=s[trainingOwners[key]]?.[actorId];if(!m)continue;
  if(m.law!=='foundation-'+key)continue;
  const local=targetValues(s).filter(t=>plainTraining(t,key)&&t[key].law===m.law&&t.location===actor.location);
  if(!local.some(t=>t[key].kind===recovery))continue;
  const portable=new Set(kinds);
  const known=new Set(local.map(t=>JSON.stringify(t[key])));
  for(const t of targetValues(s)){
   if(!plainTraining(t,key)||t[key].law!==m.law||!portable.has(t[key].kind)||known.has(JSON.stringify(t[key])))continue;
   // Conventional anatomy only. Inherited routes retain their own disclosure.
   const p=t[key];
   if(key==='martial'&&(!/^(meridian|gate)-[a-z]+-[0-9]+$/.test(p.subject)||s.martialLaws[m.law].pathways[p.subject]?.trait))continue;
   if(key==='soul'&&!/^(facet|channel|node|anchor|veil)-[0-9]+$/.test(p.subject))continue;
   if(key==='arcane'&&(!/^(channel|node|junction|affinity|formation)-[0-9]+$/.test(p.subject)||m.open.includes(p.subject)))continue;
   if(['dimensional','transmutation','covenant'].includes(key)){
    const d=s[key+'Laws'][m.law].positions[p.subject];
    if(!d||m.open.includes(p.subject)||d.minimum>m.proofs.length||!d.requires.every(k=>m.open.includes(k))||['sanctuary-seed','sovereignty'].includes(p.subject))continue;
   }
   const target={location:actor.location,progress:0,[key]:structuredClone(p)};
   add(key,target);known.add(JSON.stringify(p));
  }
 }
 // Ordinary personal theory can travel with an initiated practitioner.
 // The native law owns eligibility; no secret lesson, named spirit,
 // external proof or institutional advantage is conveyed.
 if(s.embodiedAscension===true)for(const [key,first,floor,prepare,reserveReason,principles] of personalNativeStudy){
  const m=s[trainingOwners[key]]?.[actorId],l=s[key+'Laws']?.[m?.law];
  if(!m?.proofs.length||!(l?.studyRequirements?.[first]>=floor))continue;
  // The next attained native principle belongs to the practitioner. Its
  // modest exercise is defined by the law, not by copying a remote lesson
  // or requiring membership in a nearby academy. Earlier eligible
  // incomplete principles remain discoverable for unusual histories.
  const local=new Set(targetValues(s).filter(t=>t.location===actor.location&&plainTraining(t,key)&&t[key].law===m.law&&t[key].kind==='study').map(t=>t[key].subject));
  for(const subject of principles.slice(0,m.proofs.length)){
   if(local.has(subject)||!((m.study[subject]??0)<l.studyRequirements[subject]))continue;
   const target={location:actor.location,progress:0,[key]:{law:m.law,kind:'study',subject,effort:4,seconds:120,dc:8}};
   const plan=prepare(s,{actorId},target);
   if(!plan.reason||plan.reason===reserveReason||plan.reason==='dimensional-strain'){
    add(key,target);break;
   }
  }
 }
 // A genuinely known manual is portable personal knowledge. An ordinary
 // local self-practice definition avoids redundant generation; an academy
 // lesson, private invitation or restricted exercise is a separate option.
 // Never copy those restrictions or benefits to a personal exercise.
 for(const [key,{kinds}] of Object.entries(manualPractice)){
  const m=s[trainingOwners[key]]?.[actorId];if(!m)continue;
  const signature=p=>JSON.stringify([p.kind,p.subject]);
  const local=new Set(targetValues(s).filter(t=>t.location===actor.location&&t[key]?.law===m.law&&kinds.includes(t[key].kind)&&plainTraining(t,key)).map(t=>signature(t[key])));
  for(const t of targetValues(s)){
   if(!knownManualPractice(s,actorId,key,t)||local.has(signature(t[key])))continue;
   add(key,{location:actor.location,progress:0,[key]:structuredClone(t[key])});
   local.add(signature(t[key]));
  }
 }
 // Personally comprehending a known manual or the next attained native
 // grammar is portable. Keep ordinary local exercises and separate
 // restricted tuition; qualitative world and inscription proofs are separate.
 if(s.embodiedAscension===true)for(const key of ['arcane','runic']){
  const m=s[trainingOwners[key]]?.[actorId],kind=key==='arcane'?'study-principle':'study-glyph',subjects=nativeGrammarSubjects(s,actorId,key);
  for(const subject of subjects){
   if(targetValues(s).some(t=>t.location===actor.location&&plainTraining(t,key)&&t[key].law===m.law&&t[key].kind===kind&&t[key].subject===subject))continue;
   add(key,{location:actor.location,progress:0,[key]:{law:m.law,kind,subject,effort:4,seconds:120,dc:8}});
  }
 }
 // Hybrid self-practice is a native conversion, not a shared reserve.
 // A local Genesis charge exercise establishes a suitable practice context.
 // Its existing duration, difficulty and amount also bound the conversion.
 const genesis=s.transmutation?.[actorId];
 if(genesis?.proofs.includes('perception')&&s.martial?.[actorId]?.awake){
  const local=targetValues(s).filter(t=>t.location===actor.location&&plainTraining(t,'transmutation')&&t.transmutation.law===genesis.law);
  for(const t of local){
   const p=t.transmutation;
   if(p.kind!=='generate-charge'||local.some(x=>x.transmutation.kind==='convert-vital'&&x.transmutation.amount===p.amount))continue;
   add('transmutation',{location:actor.location,progress:0,transmutation:{...p,kind:'convert-vital'}});
  }
 }
 // Native independent batch discovery uses only already eligible anatomy.
 // Offer the largest payable same-family batch, never a future prerequisite.
 for(const [key,owner,registry,kind,group,prepare,batchLimit] of [
  ['dimensional','dimensional','dimensionalLaws','open-lattice-batch','group',prepareDimensional,latticeBatchLimit],
  ['transmutation','transmutation','transmutationLaws','open-genesis-batch','axis',prepareTransmutation,genesisBatchLimit],
  ['covenant','covenant','covenantLaws','open-nexus-batch','group',prepareCovenant,nexusBatchLimit]
 ]){
  const m=s[owner]?.[actorId],l=s[registry]?.[m?.law];if(!l?.groupedAptitude||!m.proofs.length)continue;
  const open=new Set(m.open),groups={};
  for(const [id,p] of Object.entries(l.positions))if(!open.has(id)&&p.minimum<=m.proofs.length&&p.requires.every(k=>open.has(k))&&!['core','nucleus','authority','sovereignty'].includes(p[group]))(groups[p[group]]??=[]).push(id);
  for(const positions of Object.values(groups))for(let n=Math.min(batchLimit(s,actorId,l,m),positions.length);n>=2;n--){
   const target={location:actor.location,progress:0,[key]:{law:m.law,kind,positions:positions.slice(0,n),seconds:Math.max(30,2*n),dc:8}};
   const plan=prepare(s,{actorId},target);if(plan.reason||plan.action.cost>actor.mana)continue;
   add(key,target);break;
  }
 }
 // Public intrinsic next-realm arts can be studied at a real local
 // circulation site. Never copy secret or knowledge-restricted manuals.
 const mc=s.martial?.[actorId],ml=s.martialLaws?.[mc?.law];
 if(mc?.awake&&ml?.mc01&&(targetValues(s).some(t=>t.location===actor.location&&plainTraining(t,'martial')&&t.martial.law===mc.law&&t.martial.kind==='circulate')||ml.mc01.refinementDepthPercent&&Object.values(result).some(x=>x.key==='martial'&&x.target.martial.kind==='circulate'))){
  const next=mcCompletionCandidates(s,actorId).find(p=>p.kind==='advance-embodiment'||p.kind==='advance-apex');
  const art=next&&(ml.mc01.embodiment?.[next.subject]??ml.mc01.apex?.[next.subject])?.technique;
  if(art&&s.martialTechniques?.[art]&&!s.martialTechniques[art].knowledge){
   for(const kind of ['study-technique','prove-technique']){
    const matches=t=>plainTraining(t,'martial')&&t.martial.law===mc.law&&t.martial.kind===kind&&t.martial.subject===art;
    if(targetValues(s).some(t=>t.location===actor.location&&(ml.mc01.refinementDepthPercent?t.martial?.law===mc.law&&t.martial.kind===kind&&t.martial.subject===art:matches(t))))continue;
    const source=targetValues(s).find(matches);
    if(source)add('martial',{location:actor.location,progress:0,martial:structuredClone(source.martial)});
   }
  }
 }
 for(const target of martialLinkedCandidates(s,actorId))add('martial',target);
 for(const x of firmamentTrainingOptions(s,actorId))add('godhood',x.target);
 for(const x of runicEvolutionCandidates(s,actorId))add('runic',x);
 for(const x of portableChargeCandidates(s,actorId,includeUnfundedRecovery))add('runic',x);
 for(const x of portableMaintenanceCandidates(s,actorId))add('runic',x);
 for(const {key,target} of personalGiftCandidates(s,actorId))add(key,target);
 for(const {key,target} of personalEvolutionCandidates(s,actorId))add(key,target);
 for(const {key,target} of cultivationAidCandidates(s,actorId,Object.values(result).map(x=>x.target),mentorships(s,actorId)))add(key,target);
 return result;
}
// A trusted activity host may inspect the exact contextual training target
// without making a new target or bypassing the existing execution planner.
export function contextualRoutineTarget(s,q){
 if(typeof q.targetId!=='string'||!q.targetId.startsWith('native-training-')||typeof q.intent!=='string'||!q.intent.startsWith('cultivate-')||q.inputs!==undefined&&!validSustained(q))return null;
 const x=contextualTraining(s,q.actorId)[q.targetId];
 return x&&q.intent==='cultivate-'+x.key?x.target:null;
}
function nativeTrainingExpenditure(key,p,plan,soulLaw){
 const expenditure=combatExpenditure(plan);
 if(plan.cultivationAid?.amount)expenditure.push({resource:plan.cultivationAid.kind,amount:plan.cultivationAid.amount,owner:plan.cultivationAid.item});
 if(plan.cultivationAid?.protection)expenditure.push({resource:plan.cultivationAid.protection.kind??'medicine',amount:plan.cultivationAid.protection.amount,owner:plan.cultivationAid.protection.item});
 const addCost=(resource,amount,owner='actor')=>{if(Number.isSafeInteger(amount)&&amount>0)expenditure.push({resource,amount,owner});};
 // These two cultivation plans debit their native target parameters,
 // unlike the corresponding combat-use plans.
 if(key==='martial')addCost('vital',plan.martial.p.vitalCost);
 if(key==='soul'){
  addCost('SU',plan.soul.p.su);
  addCost('soul-essence',plan.soul.vesselWork?.essence);
  addCost('soul-essence',plan.soul.restoration?.essence);
  const stage=soulTransformationKinds.indexOf(p.kind);
  if(stage>=0)addCost('soul-essence',soulLaw?.essenceCosts[stage]);
 }
 if(key==='runic'){
  const use=plan.runic.thresholdUse??plan.runic.formationUse;
  if(use){
   addCost('charge',use.charge,use.site);addCost('integrity',use.wear,use.site);
   if(use.donor){addCost('charge',use.donorCharge,use.donor);addCost('integrity',1,use.donor);}
   if(use.latticeSupply){addCost('charge',use.latticeSupply.charge,use.latticeSupply.site);addCost('integrity',1,use.latticeSupply.site);}
  }
 }
 if(key==='runic'&&plan.runic.latticeDebit){addCost('charge',plan.runic.latticeDebit.charge,p.subject);addCost('integrity',plan.runic.latticeDebit.wear,p.subject);}
 if(key==='runic'&&['activate-formation','counter-inscription'].includes(p.kind))for(const node of plan.runic.costs??[]){addCost('charge',node.charge,node.site);addCost('integrity',node.wear,node.site);}
 if(key==='runic'&&p.kind==='maintain-formation')for(const node of plan.runic.materials??[])addCost('material',1,node.site+':'+node.item);
 if(key==='covenant'&&plan.covenant.serviceTransfer)addCost('coin',plan.covenant.serviceTransfer.fee,plan.covenant.serviceTransfer.organisation);
 if(key==='transmutation'&&plan.transmutation.consume)addCost('material',plan.transmutation.consume.amount,plan.transmutation.consume.item);
 if(key==='runic'&&registeredRunicKinds.has(p.kind)&&Array.isArray(plan.runic.consume)){
  const counts={};for(const item of plan.runic.consume)counts[item]=(counts[item]??0)+1;
  for(const [item,amount] of Object.entries(counts))addCost('material',amount,item);
 }
 return expenditure;
}
// A read-only, actor-authorized view of presently feasible self-training.
// Use the exact same planner as execution. No hidden traits, approvals,
// other actors' plans, raw definitions or speculative rolls are returned.
export function nativeProgressionOptions(s,actorId,principal){
 return nativeProgressionOptionsPrepared(checkState(s,true),actorId,principal);
}
export function nativeProgressionReport(s,actorId,principal){
 const options=nativeProgressionOptions(s,actorId,principal);
 const allowed=gmNativePractitioner(s,actorId,principal)||!s.actors[actorId].agency&&!restrictedTitle(s,actorId);
 const manifestations=allowed?personalManifestations(s,actorId):[];
 return {revision:s.revision,time:s.time,options,...(manifestations.length?{manifestations}:{})};
}
function nativeProgressionOptionsPrepared(s,actorId,principal){
 const npc=gmNativePractitioner(s,actorId,principal);
 if(!npc&&!authorized(s,principal,actorId))throw Error('unauthorized');
 if(!npc&&(s.actors[actorId].agency||restrictedTitle(s,actorId)))return [];
 const actor=s.actors[actorId],generated=contextualTraining(s,actorId),options=[],runicProofs=runicEvolutionCandidates(s,actorId);
 const inspect=(id,key,t,source)=>{
  // A patron may answer without being a student of their own mystery.
  // Expose only the petition they can decide, bound to the exact mission.
  if(key==='mysticism'&&['answer','decline'].includes(t.mysticism.kind)&&!Object.hasOwn(t,'secret')&&actor.location===t.location){
   const p=t.mysticism,request=s.mysticismRequests?.[p.subject],mission=request?.mission,x=s.targets[mission]?.mysticism?.expression;
   if(request?.purpose==='manifestation'&&x?.owner===p.subject&&s.mysticismSites[p.site]?.patron===actorId){
    const intent=mysticismIntent,plan=planAction(s,{actorId,targetId:id,intent},principal);
    if(!plan.reason)options.push({targetId:id,intent,kind:p.kind,site:p.site,subject:p.subject,mission,expression:structuredClone(x),seconds:plan.action.seconds,manaCost:plan.action.cost,source});
   }
   return;
  }
  const guardianAction=key==='covenant'&&(t.covenant?.kind==='dismiss-guardian'||['authorize-technique','project-spirit','decline-guardian'].includes(t.covenant?.kind)&&s.targets[t.covenant.target]?.covenantUse?.guardian)&&Object.keys(t).every(k=>['location','progress','covenant'].includes(k));
  if(Object.hasOwn(t,'secret')||t.location!==actor.location||!guardianAction&&!t.cultivationAid&&!plainTraining(t,key)&&!institutionalTraining(s,actorId,t,key)&&!(key==='runic'&&registeredRunicTraining(s,actorId,t,id)||key==='soul'&&registeredSoulTraining(s,actorId,t)||source==='registered'&&(['mysticism','godhood'].includes(key)&&registeredDivineTraining(s,actorId,key,t)||scheduledNativeTraining(s,actorId,key,t))))return;
  if(source==='registered'&&key==='runic'&&t.runic.kind==='charge-core'&&!registeredRunicTraining(s,actorId,t,id))return;
  const m=s[trainingOwners[key]]?.[actorId],discard=key==='transmutation'&&t.transmutation.kind==='discard-genesis-reserve',enrollment=!npc&&!m&&!discard&&source==='registered'?nativeStudyEnrollment(s,actorId,t,key):null;if(!discard&&(!m&&!enrollment||m&&t[key].law!==m.law))return;
  const p=t[key];
  if(key==='runic'&&p.kind==='evolve-runic-trait'&&!runicProofs.some(x=>x.runic.subject===p.subject&&x.runic.other===p.other&&x.runic.amount===p.amount))return;
  if(key==='martial'&&p.subject&&s.martialLaws[p.law].pathways[p.subject]?.trait)return;
  const state=enrollment?.state??(source==='contextual'?{...s,targets:{...s.targets,[id]:t}}:s);
  const intent='cultivate-'+key,plan=planAction(state,{actorId,targetId:id,intent},principal);
  if(plan.reason)return;
  const expenditure=nativeTrainingExpenditure(key,p,plan,key==='soul'?s.soulLaws[p.law]:undefined),preparation=nativePreparationYield(key,p.kind,singleStudy(state,{actorId,intent},plan,state.time)[key]);
  options.push({targetId:id,intent,kind:p.kind,...(guardianAction&&p.target?{applicationId:p.target,guardian:structuredClone(s.targets[p.target].covenantUse.guardian)}:{}),...(key==='soul'&&p.expression?{expression:structuredClone(p.expression)}:{}),...(key==='soul'&&p.expression?.id?{subject:p.expression.id,...(p.expression.link?{link:p.expression.link}:{})}:{}),...(key==='arcane'&&p.expression&&(['world','application'].includes(p.expression.mode)||['develop-projection','mature-manifestation','sustain-spell','restore-projection-outlet','temper-projection','develop-domain-screen','restore-release-outlet','guide-release-outlet','resist-world-layer'].includes(p.kind))||key==='dimensional'&&['manifest-spatial-mark','shape-pocket-aperture'].includes(p.kind)?{expression:structuredClone(p.expression)}:{}),...(key==='dimensional'&&p.kind==='dismiss-spatial-mark'?{mark:p.mark}:{}),...(key==='dimensional'&&p.aperture?{aperture:true,item:p.item}:{}),...(key==='transmutation'&&['activate-metamorphosis','grow-renewal-form'].includes(p.kind)&&p.expression?{expression:structuredClone(p.expression)}:{}),...(key==='transmutation'&&p.reserve?{reserve:p.reserve}:{}),...(key==='transmutation'&&p.organ?{organ:p.organ}:{}),...(['transmutation','dimensional'].includes(key)&&p.method?{method:p.method}:{}),...(key==='dimensional'&&p.rift?{rift:p.rift,anchor:p.anchor}:{}),...(key==='dimensional'&&plan.dimensional?.travel?{destination:plan.dimensional.travel.to}:{}),...(key==='godhood'&&['manifest-personal-edict','invoke-personal-edict'].includes(p.kind)?{expression:structuredClone(p.expression)}:{}),...(p.subject!==undefined&&!['perceive-spirit','discern-jurisdiction'].includes(p.kind)?{subject:p.subject}:{}),...(['mysticism','godhood'].includes(key)&&p.site?{site:p.site}:{}),...(p.purpose!==undefined?{purpose:p.purpose}:{}),...(p.mission!==undefined?{mission:p.mission}:{}),...(key==='mysticism'&&p.kind==='manifest'&&p.expression?{expression:structuredClone(p.expression)}:{}),...(p.amount!==undefined?{amount:p.amount}:{}),...(p.species!==undefined?{species:p.species}:{}),...(p.depot!==undefined?{depot:p.depot}:{}),...(p.group!==undefined?{group:p.group}:{}),...(p.kind.startsWith('evolve-')&&p.step!==undefined?{step:p.step}:{}),...(p.kind.startsWith('evolve-')&&p.stage!==undefined?{stage:p.stage}:{}),...(Array.isArray(p.positions)?{positions:[...p.positions]}:{}),...(key==='martial'&&Array.isArray(p.pathways)?{pathways:[...p.pathways]}:{}),...(p.fact!==undefined&&actor.knowledge.includes(p.fact)?{fact:p.fact}:{}),...(key==='runic'&&p.kind==='evolve-runic-trait'?{artifact:p.other}:{}),...(['integrate-systems','establish-dominion','align-lattice-pair','align-genesis-pair','align-nexus-pair','echo-attune','study-manual-glyph','imprint-pattern','bridge-charge','foundry-repair','foundry-inscribe','develop-personal-lattice','develop-lattice-reserve'].includes(p.kind)?{other:p.other}:{}),...((['transmit-circuit','flow-study'].includes(p.kind)||p.kind==='renew-manifestation'&&p.source)?{from:p.source}:{}),seconds:plan.action.seconds,manaCost:plan.action.cost,source:enrollment?.source??source,...(preparation?{preparation}:{}),...(plan.cultivationAid?{cultivationAid:plan.cultivationAid}:{}),...(plan.trainingMentorship?{trainingMentorship:plan.trainingMentorship}:{}),...(t.opportunity?{closesAt:t.opportunity.closesAt,uses:t.opportunity.uses}:{}),...(expenditure.length?{expenditure}:{}),...(key==='godhood'?{deuCost:plan.godhood.deu,...(plan.godhood.gain?{deuGain:plan.godhood.gain}:{})}:{}),...(key==='transmutation'&&p.kind==='convert-vital'?{possibleChargeGain:plan.transmutation.chargeGain}:{}),...(enrollment?{discipline:key}:{})});
 };
 for(const [id,t] of targetEntries(s)){
  if(t.context?.manifestation?.growth&&t.context.actorId===actorId&&t.location===actor.location){
   const p=planAction(s,{actorId,targetId:id,intent:'attempt'},principal);
   if(!p.reason)options.push({targetId:id,intent:'attempt',kind:'manifestation-growth',source:'registered',
    name:t.context.description,discipline:p.context.manifestationAccess.discipline,seconds:p.action.seconds,...accessQuote(p)});
   continue;
  }
  for(const key of Object.keys(conventionalTraining))if(t[key])inspect(id,key,t,'registered');
  if(t.covenantUse?.guardian&&t.context.actorId===actorId&&!t.secret&&t.location===actor.location&&s.covenantPacts[t.covenantUse.pact]?.state?.permission?.target===id){
   const intent='attempt',plan=planAction(s,{actorId,targetId:id,intent},principal);
   if(!plan.reason)options.push({targetId:id,intent,discipline:'covenant',kind:'form-guardian',subject:t.covenantUse.pact,guardian:structuredClone(t.covenantUse.guardian),source:'registered',seconds:plan.action.seconds,manaCost:plan.action.cost,expenditure:combatExpenditure(plan)});
  }
  for(const key of ['mysticism','godhood'])if(!Object.hasOwn(t,'secret')&&registeredDivineProof(s,actorId,t,key)){
   const plan=planAction(s,{actorId,targetId:id,intent:'attempt'},principal);
   if(plan.reason)continue;
   const p=t[key+'Use'],expenditure=combatExpenditure(plan);
   options.push({targetId:id,intent:'attempt',discipline:key,kind:plan[key].kind,source:'registered',...(key==='mysticism'?{site:p.site}:{subject:p.source??p.domain,deuCost:plan.godhood.deu}),...(p.personal?{label:p.personal.name}:{}),seconds:plan.action.seconds,manaCost:plan.action.cost,...(expenditure.length?{expenditure}:{})});
  }
  // Some native milestones are actor-bound demonstrations resolved as
  // attempts. Show only the next proof that the ordinary planner can fund.
  if(!npc&&t.context?.actorId===actorId&&t.context.uses&&t.location===actor.location&&
     (t.transmutationUse||t.dimensionalUse)&&!Object.hasOwn(t,'secret')){
   const key=t.transmutationUse?'transmutation':'dimensional',use=t[key+'Use'];
   if(!(key==='transmutation'?ordinaryGenesisApplication(t,true):ordinarySpatialApplication(t,true)))continue;
   // Research and compound work have separate costs and disclosure rules.
   if(!Object.keys(t.context).every(k=>['actorId','description','dc','cost','seconds','uses','requiresKnowledge','minimumAttribute','successFacts'].includes(k)))continue;
   const practitioner=s[key]?.[actorId];
   const enrollment=!practitioner&&genesisIntroduction(t,actorId)?nativeStudyEnrollment(s,actorId,t,key):null;
   if(!enrollment&&practitioner?.law!==use.law)continue;
   const plan=planAction(enrollment?.state??s,{actorId,targetId:id,intent:'attempt'},principal);
   if(plan.reason||!plan[key]?.proof)continue;
   const expenditure=combatExpenditure(plan);
   options.push({targetId:id,intent:'attempt',kind:use.application,discipline:key,uses:t.context.uses,source:enrollment?.source??'registered',
    seconds:plan.action.seconds,manaCost:plan.action.cost,...(expenditure.length?{expenditure}:{})});
  }
 }
 for(const [id,{key,target}] of Object.entries(generated))inspect(id,key,target,'contextual');
 // A constitutional exercise can also be a registered evolution. Retain
 // one executable choice and never use a dormant identity as its label.
 const plans=new Map();
 const heritage=inheritanceTrainingView(s,actorId,(targetId,intent)=>{
  const plan=planAction(s,{actorId,targetId,intent},principal);
  if(!plan.reason)plans.set(targetId,plan);
  return plan;
 });
 for(const {targetId,intent,kind,label,system} of heritage){
  const existing=options.find(x=>x.targetId===targetId&&x.intent===intent);
  if(existing){existing.label=label;continue;}
  const plan=plans.get(targetId),p=s.targets[targetId][system];
  const expenditure=nativeTrainingExpenditure(system,p,plan);
  options.push({targetId,intent,kind,label,source:'inheritance',seconds:plan.action.seconds,manaCost:plan.action.cost,
   ...(expenditure.length?{expenditure}:{})});
 }
 return nameTrainingOptions(options);
}
// A local teacher may offer entry to another discipline alongside the
// student's ordinary exercises. Label the choices before either host
// presents them, using only the terms already disclosed by the planner.
function nameTrainingOptions(options){
 const counts=new Map(),ordinals=new Map();
 for(const x of options){
  const discipline=x.discipline??x.intent.slice('cultivate-'.length);
  const title=discipline[0].toUpperCase()+discipline.slice(1);
  const method=x.kind.replaceAll('-',' '),subject=x.subject===undefined?'':' · '+String(x.subject).replaceAll('-',' ');
  const name=x.kind==='guide-release-outlet'&&x.expression?.turn?'Turn relay '+x.expression.turn+subject:
   x.reserve==='critical'?'Reserve '+x.expression.name+' for a disabling hit':method[0].toUpperCase()+method.slice(1)+subject;
  x.name??=title+' · '+(x.label??name);
  counts.set(x.name,(counts.get(x.name)??0)+1);
 }
 // Different sources can quote identical terms. Keep their target IDs
 // distinct without exposing internal identifiers as player-facing names.
 const seen=new Map();
 for(const x of options)if(counts.get(x.name)>1){
  x.name+=' · '+x.seconds+'s'+(x.manaCost?' · '+x.manaCost+' mana':'');
  ordinals.set(x.name,(ordinals.get(x.name)??0)+1);
 }
 for(const x of options)if(ordinals.get(x.name)>1){
  const n=(seen.get(x.name)??0)+1;seen.set(x.name,n);x.name+=' · '+n;
 }
 return options;
}

// Original formulae and reusable contextual combat applications keep
// native grammar, proven capabilities and ordinary action ownership.
// Original manuscripts compile genuinely known facts using an available
// ordinary writing method. A prototype is an ordinary paid craft, not
// a free registration of an item or an assertion of new world truth.
function manuscriptReference(x){
 return validId(x)||record(x)&&Object.keys(x).length===1&&record(x.method)||
  record(x)&&Object.keys(x).length===2&&validId(x.source)&&
  typeof x.excerpt==='string'&&x.excerpt.trim().length>0;
}
function validManuscriptDesign(x,outline=false){
 if(!record(x)||typeof x.name!=='string'||!x.name.trim()||x.name.length>80)return false;
 if(outline)return Object.keys(x).length===2&&!!manuscriptSections(x.sections,manuscriptReference);
 if(!Object.keys(x).every(k=>['workshop','stationery','name','facts','sections','parent'].includes(k))||
   Object.hasOwn(x,'workshop')===Object.hasOwn(x,'stationery')||!validId(x.workshop??x.stationery)||
   Object.hasOwn(x,'parent')&&(!validId(x.parent)||!/^original-manuscript-[a-f0-9]{32}$/.test(x.parent)))return false;
 if(Object.hasOwn(x,'sections'))return !Object.hasOwn(x,'facts')&&!!manuscriptSections(x.sections,manuscriptReference);
 return !x.stationery&&Array.isArray(x.facts)&&x.facts.length>=1&&x.facts.length<=32&&x.facts.every(validId)&&new Set(x.facts).size===x.facts.length;
}
function validDesignMaterials(x){
 return record(x)&&Object.keys(x).length>0&&Object.keys(x).length<=32&&Object.entries(x).every(([k,v])=>validId(k)&&validId(v));
}
// Both written and physical inventions use the same persistent workshop
// registration and paid prototype route. No standalone invention ledger.
function registerOriginalWorkshop(s,a,workshop,id,name,recipe,seconds,parent,excerpts={}){
 const actor=s.actors[a],portable=!!recipe.creation.manuscript?.stationery;
 const source=portable?{location:actor.location,progress:0,goods:{kind:'craft',cost:0,dc:1}}:s.targets[workshop];
 const p=source.goods,manual='fact-'+id,targetId=id+'-write',n=planningDraft(s);
 const template=portable?{kind:'manuscript'}:s.goods.items[Object.keys(s.goods.recipes[p.recipe].outputs)[0]];
 if(!Object.hasOwn(n.goods.recipes,id)){
  const target={...structuredClone(source),progress:0,goods:{...p,recipe:id,seconds,uses:1,...(parent?{dc:Math.max(p.dc,parent.target.goods.dc),cost:Math.max(p.cost,parent.target.goods.cost),requiresKnowledge:[...new Set([...(p.requiresKnowledge??[]),...(parent.target.goods.requiresKnowledge??[]),'fact-'+parent.id])]}:{})}};
  const passages=Object.fromEntries(Object.entries(excerpts).map(([key,f])=>[key,{...f,entityId:id}]));
  recipe.outputs={[id]:1};recipe.creation.knowledge=[...new Set([...(recipe.creation.knowledge??[]),manual])];
  try{
   applyRegistration(n,{entities:{[id]:{kind:'manual',name,summary:(portable?'Manuscript by ':'Original workshop design by ')+actor.living.name+'.',links:[{kind:'actor',id:a},...(portable?[]:[{kind:'target',id:workshop}]),...(parent?[{kind:'entity',id:parent.id}]:[])]}},facts:{...passages,[manual]:{entityId:id,kind:'fact',discovery:'narrative',text:(portable?'Manuscript draft: ':'Original workshop design: ')+name+'.'}},items:{[id]:{name,kind:template.kind}},recipes:{[id]:recipe},targets:{[targetId]:target}});
   applyReveal(n,{actorId:a,facts:[manual,...Object.keys(passages)]});
  }catch{return null;}
 }else{
  if(!actor.knowledge.includes(manual)||!n.targets[targetId]||n.targets[targetId].goods.recipe!==id)return null;
  n.targets[targetId].goods.uses=1;
  if(portable)n.targets[targetId].location=actor.location;
 }
 if(!portable)n.targets[workshop].goods.uses--;
 try{validate(n);}catch{return null;}
 return {id,targetId,state:n};
}
function manuscriptContents(s,a,x){
 const actor=s.actors[a],known=k=>actor.knowledge.includes(k);
 if(!s.world||!actor?.living?.health.hp)return null;
 // A notebook entry can contain several private observations. Materialise
 // only exact quoted passages from a known source. The reader never needs
 // the source ID or its discovery, achievement or permission metadata.
 const excerpts={};
 function passage(ref){
  if(typeof ref==='string')return known(ref)&&Object.hasOwn(s.world.facts,ref)?ref:null;
  if(ref.method){
   const draft=draftMethod(s,a,ref.method,hash);
   if(!draft)return null;
   if(draft.entry)excerpts[draft.id]=draft.entry;
   return draft.id;
  }
  if(!known(ref.source))return null;
  const source=s.world.facts[ref.source],text=ref.excerpt.trim();
  if(!source?.text.includes(text))return null;
  const id='fact-excerpt-'+hash([a,ref.source,text]).slice(0,32);
  const existing=s.world.facts[id],quote='“'+text+'”';
  if(existing)return known(id)&&existing.text===quote&&existing.kind===source.kind&&existing.discovery==='narrative'?id:null;
  excerpts[id]={kind:source.kind,discovery:'narrative',text:quote};
  return id;
 }
 const sections=x.sections?.map(({kind,title,facts,buildsOn})=>({kind,title:title.trim(),facts:facts.map(passage),...(buildsOn?{buildsOn:[...buildsOn]}:{})}));
 const facts=sections?manuscriptSections(sections):[...x.facts].sort();
 if(!facts||facts.some(k=>!Object.hasOwn(excerpts,k)&&(!Object.hasOwn(s.world.facts,k)||!known(k))))return null;
 return {sections,facts,excerpts};
}
function originalManuscriptPlan(s,a,x){
 if(!validManuscriptDesign(x)||!s.goods)return null;
 const contents=manuscriptContents(s,a,x);
 if(!contents)return null;
 const actor=s.actors[a],known=k=>actor.knowledge.includes(k),name=x.name.trim();
 const {sections,facts,excerpts}=contents;
 let parent,edition=1;
 if(x.parent){
  const entity=s.world.entities[x.parent],target=s.targets[x.parent+'-write'],b=s.goods.recipes[x.parent]?.creation?.manuscript;
  // Editing a work needs its author's completed copy. Owning another
  // person's book, a guessed id or a failed prototype is insufficient.
  if(!known('fact-'+x.parent)||!b||target?.goods?.recipe!==x.parent||
     !entity?.links.some(l=>l.kind==='actor'&&l.id===a)||
     !Object.values(s.goods.items).some(i=>i.creationRecord?.maker===a&&i.creationRecord.design===x.parent)||
     !facts.some(k=>b.facts.includes(k))||facts.length===b.facts.length&&facts.every(k=>b.facts.includes(k)))return null;
  if(b.stationery?!x.stationery:!entity.links.some(l=>l.kind==='target'&&l.id===x.workshop))return null;
  parent={id:x.parent,target};edition=(b.edition??1)+1;
 }
 const changes={...(sections?{sections}:{}),...(parent?{parent:x.parent,edition}:{})};
 const evaluated=sections?reviewDraft(s,sections,a,excerpts):null;
 const assessment=evaluated?.assessment,review=evaluated?{review:evaluated.review}:{};
 if(x.stationery){
  if(!(s.goods.stocks[a]?.[x.stationery]>0)||!writingCapacity(s,a,x.stationery))return null;
  const copy=personalCopy(s,x.stationery,facts,excerpts);
  if(!copy||copy.study>86400)return null;
  const id='original-manuscript-'+hash([a,'personal',x.stationery,name,sections,x.parent??null]).slice(0,32);
  const recipe={inputs:{[x.stationery]:copy.bundles},tools:{},failure:{},creation:{
   skills:['writing'],properties:{},challenge:1,manuscript:{stationery:x.stationery,
    facts,requiresKnowledge:[],subjectGrade:assessment.subjectGrade,seconds:copy.study,...changes,...review}}};
  return registerOriginalWorkshop(s,a,undefined,id,name,recipe,copy.seconds,parent,excerpts);
 }
 const source=s.targets[x.workshop],p=source?.goods,r=s.goods.recipes[p?.recipe],d=r?.creation,b=d?.manuscript;
 if(!b||b.stationery||p.kind!=='craft'||!p.uses||x.workshop.startsWith('original-')||x.workshop.startsWith('reproduce-')||source.location!==actor.location||Object.keys(source).some(k=>!['location','progress','goods','physical'].includes(k))||Object.keys(p).some(k=>!['kind','recipe','cost','seconds','dc','uses','requiresKnowledge'].includes(k))||d.native||d.contributors||d.distinction||d.insight)return null;
 if([...b.requiresKnowledge,...(d.knowledge??[]),...(p.requiresKnowledge??[]),...b.facts].some(k=>!known(k))||facts.some(k=>b.requiresKnowledge.includes(k)))return null;
 if(facts.length===b.facts.length&&facts.every(k=>b.facts.includes(k)))return null;
 // Keep existing flat design IDs byte-for-byte stable.
 const id='original-manuscript-'+hash([a,x.workshop,name,facts,...(parent||sections?[changes]:[])]).slice(0,32);
 const subjectGrade=Math.max(assessment?.subjectGrade??1,b.facts.every(k=>facts.includes(k))?b.subjectGrade:1);
 const scale=Math.max(1,Math.ceil(facts.length/b.facts.length)),seconds=p.seconds*scale,reading=b.seconds*scale;
 if(!Number.isSafeInteger(seconds)||reading>86400)return null;
 const recipe=structuredClone(r),{sections:oldSections,parent:oldParent,edition:oldEdition,review:oldReview,...basis}=b;
 recipe.creation.manuscript={...basis,facts,subjectGrade,seconds:reading,...changes,...review};
 return registerOriginalWorkshop(s,a,x.workshop,id,name,recipe,seconds,parent,excerpts);
}
function validPhysicalComponent(x){
 if(record(x)&&Object.hasOwn(x,'slot')){
  const r=x.requirements;
  return Object.keys(x).every(k=>['slot','property','quantity','requirements','contributor'].includes(k))&&['slot','property','quantity','requirements'].every(k=>Object.hasOwn(x,k))&&(!Object.hasOwn(x,'contributor')||record(x.contributor)&&Object.keys(x.contributor).length===2&&validId(x.contributor.design)&&Number.isSafeInteger(x.contributor.minimumQuality)&&x.contributor.minimumQuality>=1&&x.contributor.minimumQuality<=100)&&validId(x.slot)&&validId(x.property)&&Number.isSafeInteger(x.quantity)&&x.quantity>=1&&record(r)&&(r.component===true?x.quantity===1&&Object.keys(r).every(k=>['component','minimumGrade','properties'].includes(k)):Object.keys(r).every(k=>['unit','category','form','minimumGrade','minimumPurity','minimumCondition','traits','properties'].includes(k))&&validId(r.unit))&&record(r.properties)&&Object.hasOwn(r.properties,x.property)&&Number.isSafeInteger(r.properties[x.property])&&r.properties[x.property]>=1;
 }
 return record(x)&&Object.keys(x).every(k=>['material','property','quantity','interchangeable'].includes(k))&&validId(x.material)&&validId(x.property)&&Number.isSafeInteger(x.quantity)&&x.quantity>=1&&(!Object.hasOwn(x,'interchangeable')||x.interchangeable===true);
}
function physicalComponents(x){
 return x.components??(Object.hasOwn(x,'material')?[{material:x.material,property:x.property,quantity:x.quantity,...(x.interchangeable?{interchangeable:true}:{})}]:[]);
}
function validPhysicalNative(n){
 return record(n)&&Object.keys(n).every(k=>['system','subject','minimum','application','manifestation'].includes(k))&&(!Object.hasOwn(n,'manifestation')||validId(n.manifestation))&&['system','subject','minimum','application'].every(k=>Object.hasOwn(n,k))&&validId(n.system)&&validId(n.subject)&&validId(n.application)&&Number.isSafeInteger(n.minimum)&&n.minimum>=0;
}
function physicalNative(x){return x.native===undefined?[]:Array.isArray(x.native)?x.native:[x.native];}
function validPhysicalDesign(x){
 if(!record(x)||!Object.keys(x).every(k=>['workshop','name','material','property','quantity','parent','native','interchangeable','components','substitutions','mechanism'].includes(k)))return false;
 const single=['material','property','quantity','interchangeable'].some(k=>Object.hasOwn(x,k));
 if(Object.hasOwn(x,'components')){
  if(single||!Array.isArray(x.components)||!x.components.length||x.components.length>8||!x.components.every(validPhysicalComponent)||new Set(x.components.map(c=>c.property)).size!==x.components.length)return false;
 }else if(single&&!validPhysicalComponent({material:x.material,property:x.property,quantity:x.quantity,...(Object.hasOwn(x,'interchangeable')?{interchangeable:x.interchangeable}:{})}))return false;
 const native=physicalNative(x);
 if(Object.hasOwn(x,'native')&&(!native.length||native.length>8||!native.every(validPhysicalNative)||new Set(native.map(n=>n.system)).size!==native.length))return false;
 const substitutions=x.substitutions??[];
 if(Object.hasOwn(x,'substitutions')&&(!Array.isArray(substitutions)||!substitutions.length||substitutions.length>8||!substitutions.every(v=>record(v)&&Object.keys(v).length===2&&validId(v.slot)&&record(v.requirements)&&Object.keys(v.requirements).every(k=>['unit','category','form','minimumGrade','minimumPurity','minimumCondition','traits','properties'].includes(k))&&validId(v.requirements.unit)&&record(v.requirements.properties))||new Set(substitutions.map(v=>v.slot)).size!==substitutions.length))return false;
 if(Object.hasOwn(x,'mechanism')&&!validMechanism(x.mechanism))return false;
 if(!physicalComponents(x).length&&!native.length&&!substitutions.length&&!x.mechanism)return false;
 return (!Object.hasOwn(x,'parent')||typeof x.parent==='string'&&/^original-physical-[a-f0-9]{32}$/.test(x.parent))&&validId(x.workshop)&&typeof x.name==='string'&&!!x.name.trim()&&x.name.length<=80;
}
function physicalMethod(d,kind){
 if(!d||d.facility?.architecture||d.process||d.manuscript||d.distinction||d.insight&&!d.medicine&&!d.serving)return false;
 return !!(d.facility||d.serving||kind==='medicine'&&d.medicine||
  kind==='food'&&Object.hasOwn(d.properties??{},'consume-seconds')||
  ['tool','weapon','armor','armour','component','clothing','accessory','container','storage'].includes(kind));
}
function originalPhysicalPlan(s,a,x){
 if(!validPhysicalDesign(x)||!s.world)return null;
 const actor=s.actors[a],source=s.targets[x.workshop],p=source?.goods,base=s.goods?.recipes[p?.recipe];
 let parent;
 if(x.parent){
  const entity=s.world.entities[x.parent],root=s.targets[entity?.links?.find(l=>l.kind==='target')?.id],target=s.targets[x.parent+'-write'];
  if(!actor?.knowledge.includes('fact-'+x.parent)||entity?.kind!=='manual'||root?.goods?.recipe!==p?.recipe||target?.goods?.recipe!==x.parent||JSON.stringify(target.physical??null)!==JSON.stringify(source?.physical??null))return null;
  parent={id:x.parent,target};
 }
 const r=parent?s.goods?.recipes[parent.id]:base,d=r?.creation,kind=s.goods?.items[Object.keys(r?.outputs??{})[0]]?.kind;
 // Preserve the demonstrated design. A new process can stand on its own;
 // new material properties derive only from actual compatible stock.
 if(!actor?.living?.health.hp||!physicalMethod(d,kind)||p.kind!=='craft'||!p.uses||x.workshop.startsWith('original-')||source.location!==actor.location||Object.keys(source).some(k=>!['location','progress','goods','physical'].includes(k))||Object.keys(p).some(k=>!['kind','recipe','cost','seconds','dc','uses','requiresKnowledge'].includes(k)))return null;
 const known=k=>actor.knowledge.includes(k);
 if([...(d.knowledge??[]),...(p.requiresKnowledge??[]),...(d.insight?[d.insight]:[])].some(k=>!known(k)))return null;
 if(!Object.values(s.goods.items).some(i=>i.creationRecord?.maker===a&&i.creationRecord.design===(parent?.id??p.recipe)))return null;
 // Preserve the preparation, dose and healing law of a proven formula.
 // Each new function must be paid for with a matching material or component.
 if(['medicine','food'].includes(kind)&&physicalComponents(x).some(c=>
    !isAidProperty(c.property)&&!(kind==='food'&&c.property==='food-stamina')))return null;
 if(['clothing','accessory'].includes(kind)&&
    [...Object.keys(d.properties),...physicalComponents(x).map(c=>c.property)].filter(k=>k.startsWith('wear-slot-')).length>1)return null;
 const recipe=structuredClone(r);
 if((d.medicine||d.serving)&&d.insight){
  recipe.creation.knowledge=[...new Set([...(d.knowledge??[]),d.insight])];
  delete recipe.creation.insight;
 }
 for(const {slot,requirements} of x.substitutions??[]){
  // Refactor an existing fixed material into a property-defined slot.
  // Preserve quantity, unit, material class, form and every functional
  // dependency; never relax a named contributor or an existing rule.
  const item=s.goods.items[slot],m=item?.material;
  if(!Object.hasOwn(r.inputs,slot)||Object.hasOwn(d.alternatives??{},slot)||Object.hasOwn(d.contributors??{},slot)||!m||item.kind!=='material'||!m.unit||requirements.unit!==m.unit||requirements.form!==m.form||m.category&&requirements.category!==m.category||Object.values(item.appraisal??{}).some(k=>!known(k)))return null;
  const properties=Object.entries(d.properties??{}).filter(([,slots])=>slots.includes(slot)).map(([property])=>property);
  if(!properties.length||properties.some(k=>!Number.isSafeInteger(requirements.properties[k])||requirements.properties[k]<1))return null;
  recipe.creation.alternatives={...(recipe.creation.alternatives??{}),[slot]:structuredClone(requirements)};
 }
 for(const component of physicalComponents(x)){
  if(Object.hasOwn(component,'slot')){
   const {slot,property,quantity,requirements}=component;
   // Property-defined additions need no named exemplar. Their actual
   // qualifying lot, knowledge and expenditure are resolved by crafting.
   if(Object.hasOwn(recipe.inputs,slot)||Object.hasOwn(recipe.creation.properties,property))return null;
   recipe.inputs[slot]=quantity;
   recipe.creation.alternatives={...(recipe.creation.alternatives??{}),[slot]:structuredClone(requirements)};
   recipe.creation.properties[property]=[slot];
   if(component.contributor){
    const c=component.contributor,process=s.goods.recipes[c.design]?.creation;
    // A contributed material is not another actor's borrowed attainment.
    // Require actual independent workmanship through the existing selector
    // and provenance owner. Do not disclose a private process's knowledge.
    if(!contributorDesign(s,c.design,requirements.component===true)||(process.knowledge??[]).some(k=>!known(k)))return null;
    recipe.creation.contributors={...(recipe.creation.contributors??{}),[slot]:structuredClone(c)};
   }
   continue;
  }
  const {material,property,quantity:amount,interchangeable}=component,item=s.goods.items[material],m=item?.material;
  if(!m||item.kind!=='material'||Object.hasOwn(recipe.creation.properties,property)||!Object.hasOwn(m.properties,property)||m.properties[property]<=0||Object.values(item.appraisal??{}).some(k=>!known(k)))return null;
  if(Object.hasOwn(recipe.creation.alternatives??{},material))return null;
  const quantity=(recipe.inputs[material]??0)+amount;
  if(!Number.isSafeInteger(quantity))return null;
  if(interchangeable){
   if(!m.unit||Object.hasOwn(recipe.inputs,material))return null;
   recipe.creation.alternatives={...(recipe.creation.alternatives??{}),[material]:{unit:m.unit,form:m.form,...(m.category?{category:m.category}:{}),properties:{[property]:1}}};
  }
  recipe.inputs[material]=quantity;recipe.creation.properties[property]=[material];
 }
 // Multiple independent native processes can be combined in one paid
 // prototype. The existing convergence owner validates each requirement
 // and settles each resource exactly once through the ordinary craft.
 const native=physicalNative(x);
 if(native.length){
  if(native.some(p=>(d.native??[]).some(n=>n.system===p.system&&(n.subject===p.subject||n.application))))return null;
  recipe.creation.native=[...(d.native??[]),...structuredClone(native)];
  if(!validConvergence(s,recipe)||!nativeCreationReady(s,a,recipe.creation))return null;
 }
 if(!validConvergence(s,recipe))return null;
 if(x.mechanism&&!assembleMechanism(s,recipe,kind,x.mechanism))return null;
 const complexity=Math.max(1,physicalComponents(x).length+(x.substitutions?.length??0)+(x.mechanism?.stages.length??0),native.length);
 recipe.creation.challenge=Math.min(100,d.challenge+10*complexity);
 const seconds=Math.max(p.seconds,parent?.target.goods.seconds??0)*(1+complexity);if(!Number.isSafeInteger(seconds))return null;
 const nativeIdentity=native.map(n=>[n.system,n.subject,n.minimum,n.application,...(n.manifestation?['manifestation',n.manifestation]:[])]);
 const id='original-physical-'+hash([a,x.workshop,x.name.trim(),x.material,x.property,x.quantity,...(parent?[parent.id]:[]),...(native.length>1?['native-processes',nativeIdentity]:nativeIdentity),...(x.interchangeable?['interchangeable']:[]),...(x.components?['components',x.components.map(c=>Object.hasOwn(c,'slot')?['slot',c.slot,c.property,c.quantity,c.requirements,...(c.contributor?['contributor',c.contributor.design,c.contributor.minimumQuality]:[])]:[c.material,c.property,c.quantity,!!c.interchangeable])]:[]),...(x.substitutions?['substitutions',x.substitutions.map(v=>[v.slot,v.requirements])]:[]),...(x.mechanism?['mechanism',x.mechanism.property,x.mechanism.stages]:[])]).slice(0,32);
 return registerOriginalWorkshop(s,a,x.workshop,id,x.name.trim(),recipe,seconds,parent);
}
// Both established workshops and original designs report the same native
// expenditures from the authoritative craft plan; this is inspection only.
function workshopNativeQuote(s,recipe,p){
 const mechanism=recipe?.creation?.mechanism?{mechanism:mechanismView(s,recipe,p.goods.creation.selection)}:{};
 return recipe?.creation?.native?.some(n=>n.application)?{...mechanism,nativeWork:{...(p.technique?{vital:p.technique.cost}:{}),...(p.soulAccess?{su:p.soulAccess.su}:{}),...(p.arcaneUse?{arcaneMana:p.arcaneUse.cost}:{}),...(p.runicUse?{runicMana:p.runicUse.cost,charge:p.runicUse.charge,wear:p.runicUse.wear}:{}),...(p.dimensional?{sru:p.dimensional.sru,spatialStrain:p.dimensional.strain}:{}),...(p.transmutation?{gcu:p.transmutation.gcu,metabolic:p.transmutation.metabolic,regulatoryStrain:p.transmutation.strain}:{}),...(p.covenant?{cru:p.covenant.cru,covenantStrain:p.covenant.strain}:{}),...(p.mysticism?{sacredCharge:p.mysticism.charge,manifestationUses:1}:{}),...(p.godhood?{deu:p.godhood.deu}:{})}}:mechanism;
}
export function inspectOriginalPhysical(s,actorId,principal,design,materials){
 validate(s);if(!gmNativePractitioner(s,actorId,principal)&&(!authorized(s,principal,actorId)||s.actors[actorId].agency))throw Error('unauthorized');
 if(materials!==undefined&&!validDesignMaterials(materials))return {ready:false,reason:'material-selection'};
 const x=originalPhysicalPlan(s,actorId,design);if(!x)return {ready:false,reason:'physical-design-capability'};
 const recipe=x.state.goods.recipes[x.id];
 // Complete unselected abstract slots from the actor's known owned stock,
 // while retaining explicitly chosen lots. The returned inputs are the
 // exact selection that the ordinary crafting transaction will consume.
 if(Object.entries(recipe.creation.alternatives??{}).some(([slot,r])=>(Object.hasOwn(r,'unit')||r.component===true)&&!Object.hasOwn(materials??{},slot))){
  const selected=chooseNpcCreationMaterials(x.state,recipe,actorId,actorId,{fixed:materials??{}});
  if(selected===null)return {ready:false,reason:'materials-or-tools'};
  materials={...(materials??{}),...selected};
 }
 const inputs={physicalDesign:structuredClone(design),...(materials===undefined?{}:{materials:structuredClone(materials)})},q={actorId,targetId:x.targetId,intent:'craft',inputs},p=planAction(x.state,q,principal);
 return p.reason?{ready:false,reason:p.reason}:{ready:true,designId:x.id,targetId:x.targetId,intent:'craft',inputs,seconds:p.action.seconds,manaCost:p.action.cost,...designGrade(x.state,actorId,x.id),...workshopNativeQuote(x.state,recipe,p)};
}

export function inspectOriginalManuscript(s,actorId,principal,design,materials){
 validate(s);if(!gmNativePractitioner(s,actorId,principal)&&(!authorized(s,principal,actorId)||s.actors[actorId].agency))throw Error('unauthorized');
 if(materials!==undefined&&!validDesignMaterials(materials))return {ready:false,reason:'material-selection'};
 if(record(design)&&Object.keys(design).every(k=>['method','after'].includes(k))&&validId(design.method)&&materials===undefined)
  return inspectMethod(s,actorId,design.method,design.after);
 if(record(design)&&Object.keys(design).length===1&&validId(design.item)&&materials===undefined)
  return inspectWrittenWork(s,actorId,design.item);
 // An outline can be costed before the author has access to a stationer.
 // Deliberately return no target or inputs capable of committing a craft.
 if(materials===undefined&&validManuscriptDesign(design,true)){
  const contents=manuscriptContents(s,actorId,design);
  if(!contents)return {ready:false,reason:'manuscript-design-capability'};
  const layout=manuscriptLayout(s,contents.facts,contents.excerpts);
  return {ready:false,reason:layout.study>86400?'manuscript-length':'stationery-required',
   assessment:reviewDraft(s,contents.sections,actorId,contents.excerpts).assessment,grading:{pending:true},
   outline:{title:design.name.trim(),sections:contents.sections.length,passages:contents.facts.length,
    leaves:layout.leaves,seconds:layout.seconds,readingSeconds:layout.study}};
 }
 const x=originalManuscriptPlan(s,actorId,design);if(!x)return {ready:false,reason:'manuscript-design-capability'};
 const inputs={manuscriptDesign:structuredClone(design),...(materials===undefined?{}:{materials:structuredClone(materials)})},q={actorId,targetId:x.targetId,intent:'craft',inputs},p=planAction(x.state,q,principal);
 if(p.reason)return {ready:false,reason:p.reason};
 const recipe=x.state.goods.recipes[x.id],b=recipe.creation.manuscript;
 return {ready:true,designId:x.id,targetId:x.targetId,intent:'craft',inputs,seconds:p.action.seconds,manaCost:p.action.cost,
  ...designGrade(x.state,actorId,x.id),subjectGrade:b.subjectGrade,...(b.review?{assessment:workAssessment(x.state,b)}:{}),...(b.sections||b.parent?{edition:b.edition??1,readingSeconds:b.seconds,
   passages:b.facts.length,...(b.stationery?{supplies:{...recipe.inputs}}:{})}:{})};
}
// Reproduction is a paid ordinary craft at a compatible local workshop.
// The inventor's registered manual and successful prototype are authoritative;
// the recipient does not need to invent it again or know a hidden design.
function validReproduction(x){return record(x)&&Object.keys(x).length===2&&validId(x.design)&&validId(x.workshop);}
function reproductionPlan(s,a,x,preview=false){
 if(!validReproduction(x)||!/^original-(physical|manuscript)-[a-f0-9]{32}$/.test(x.design))return null;
 const actor=s.actors[a],manual='fact-'+x.design,entity=s.world?.entities[x.design],recipe=s.goods?.recipes[x.design],original=s.targets[x.design+'-write'],origin=s.targets[entity?.links?.find(l=>l.kind==='target')?.id],source=s.targets[x.workshop],p=source?.goods;
 if(!actor?.living?.health.hp||!actor.knowledge.includes(manual)||entity?.kind!=='manual'||s.world.facts[manual]?.entityId!==x.design||!recipe?.creation?.knowledge?.includes(manual)||original?.goods?.recipe!==x.design||!origin?.goods||!p||p.kind!=='craft'||!p.uses||p.recipe!==origin.goods.recipe||source.secret||source.location!==actor.location||[...(p.requiresKnowledge??[]),...(original.goods.requiresKnowledge??[]),...(recipe.creation.knowledge??[])].some(k=>!actor.knowledge.includes(k))||x.workshop.startsWith('original-')||x.workshop.startsWith('reproduce-')||Object.keys(source).some(k=>!['location','progress','goods','physical'].includes(k))||Object.keys(p).some(k=>!['kind','recipe','cost','seconds','dc','uses','requiresKnowledge'].includes(k)))return null;
 if(!Object.values(s.goods.items).some(i=>i.creationRecord?.design===x.design))return null;
 // Do not replace a physical restriction with a less demanding workshop.
 if(JSON.stringify(original.physical??null)!==JSON.stringify(source.physical??null))return null;
 const targetId='reproduce-'+hash([x.design,x.workshop]).slice(0,32);if(preview)return {id:x.design,targetId};
 const n=planningDraft(s),target={...structuredClone(source),progress:0,goods:{...p,recipe:x.design,uses:1,seconds:Math.max(p.seconds,original.goods.seconds),dc:Math.max(p.dc,original.goods.dc),cost:Math.max(p.cost,original.goods.cost),requiresKnowledge:[...new Set([manual,...(p.requiresKnowledge??[]),...(original.goods.requiresKnowledge??[])])]}};
 if(n.targets[targetId]){
  if(n.targets[targetId].goods.recipe!==x.design||n.targets[targetId].location!==source.location)return null;
  target.progress=n.targets[targetId].progress;n.targets[targetId]=target;
 }else try{applyRegistration(n,{targets:{[targetId]:target}});}catch{return null;}
 n.targets[x.workshop].goods.uses--;
 try{validate(n);}catch{return null;}
 return {id:x.design,targetId,state:n};
}
function localReproductions(s,a){
 const known=s.actors[a].knowledge.filter(k=>/^fact-original-(physical|manuscript)-[a-f0-9]{32}$/.test(k));
 return known.flatMap(k=>{
  const design=k.slice(5),entity=s.world?.entities[design],source=s.targets[entity?.links?.find(l=>l.kind==='target')?.id],recipe=source?.goods?.recipe;
  if(!recipe)return [];
  return Object.entries(s.targets).filter(([id,t])=>!id.startsWith('original-')&&!id.startsWith('reproduce-')&&t.goods?.recipe===recipe&&t.location===s.actors[a].location&&t.goods.uses).flatMap(([workshop])=>{
   const x={design,workshop},p=reproductionPlan(s,a,x,true);return p?[{...p,inputs:{reproduceDesign:x}}]:[];
  });
 });
}
function validOriginalFormula(x){return record(x)&&Object.keys(x).every(k=>['name','components','evolves','sustained'].includes(k))&&(!Object.hasOwn(x,'sustained')||x.sustained===true)&&(!Object.hasOwn(x,'evolves')||validId(x.evolves)&&x.evolves.startsWith('original-spell-'))&&typeof x.name==='string'&&x.name.length<=80&&Array.isArray(x.components)&&x.components.length>=2&&x.components.length<=24&&x.components.every(validId);}
function originalFormulaPlan(s,actorId,x){
 if(!validOriginalFormula(x)||!s.world||!s.actors[actorId]?.living?.health.hp)return null;
 const formula=originalFormula(s,actorId,x.name,x.components,x.sustained===true);if(!formula)return null;
 // Evolve personally proven and actually used grammar into a new native application or sustained circuit.
 if(x.evolves){const parent=s.arcaneSpells?.[x.evolves],entity=s.world.entities[x.evolves];if(!parent||parent.law!==formula.law||!entity?.links.some(k=>k.kind==='actor'&&k.id===actorId)||!s.arcane[actorId].spells[x.evolves]?.proven||!Object.values(s.history).some(({result:r})=>r.success&&r.spellUse?.spell===x.evolves&&r.spellUse.actorId===actorId))return null;formula.evolves=x.evolves;}
 const id='original-spell-'+hash([actorId,formula.law,formula.name,formula.components,...(formula.sustained?['sustained']:[]),...(x.evolves?['evolves',x.evolves]:[])]).slice(0,32),manual='fact-'+id,targetId=id+'-weave';
 if(s.arcaneSpells?.[id]){
  if(!s.actors[actorId].knowledge.includes(manual)||!s.targets[targetId])return null;
  return {id,targetId,state:s};
 }
 // A new name alone is not new magic. Independent rediscovery of an
 // unknown formulation remains possible; already known grammar does not.
 const m=s.arcane[actorId],known=s.actors[actorId].knowledge;
 if(Object.entries(s.arcaneSpells??{}).some(([k,p])=>p.law===formula.law&&(m.spells[k]||p.manual&&known.includes(p.manual))&&!!p.sustained===!!formula.sustained&&JSON.stringify([...p.components].sort())===JSON.stringify(formula.components)))return null;
 const n=planningDraft(s),targets={};formula.manual=manual;
 for(const kind of ['weave','practice','prove'])targets[id+'-'+kind]={location:s.actors[actorId].location,progress:0,arcane:{law:formula.law,kind:kind+'-spell',subject:id,seconds:Math.max(formula.seconds,8),dc:8,...(kind==='practice'?{effort:6}:{})}};
 if(formula.sustained)targets[id+'-sustain']={location:s.actors[actorId].location,progress:0,arcane:{law:formula.law,kind:'sustain-spell',subject:id,seconds:Math.max(formula.seconds,8),dc:8}};
 try{applyRegistration(n,{entities:{[id]:{kind:'manual',name:formula.name,summary:'Original Arcane formula devised by '+s.actors[actorId].living.name+'.',links:[{kind:'actor',id:actorId},...(x.evolves?[{kind:'entity',id:x.evolves}]:[])]}},facts:{[manual]:{entityId:id,kind:'fact',discovery:'narrative',text:'Original formula '+formula.name+': '+formula.components.join(', ')+'.'}},arcaneSpells:{[id]:formula},targets});applyReveal(n,{actorId,facts:[manual]});validateArcane(n);validateRegistry(n);}catch{return null;}
 return {id,targetId,state:n};
}
export function inspectOriginalFormula(s,actorId,principal,formula){
 validate(s);if(!gmNativePractitioner(s,actorId,principal)&&(!authorized(s,principal,actorId)||s.actors[actorId].agency))throw Error('unauthorized');
 const x=originalFormulaPlan(s,actorId,formula);if(!x)return {ready:false,reason:'formula-capability'};
 const p=planAction(x.state,{actorId,targetId:x.targetId,intent:'cultivate-arcane'},principal);
 return p.reason?{ready:false,reason:p.reason}:{ready:true,spellId:x.id,targetId:x.targetId,intent:'cultivate-arcane',inputs:{formula:structuredClone(formula)},seconds:p.action.seconds,manaCost:p.action.cost};
}
// A manifestation design is a proposed native action, not a registered
// power grant. The player/GM chooses only the identity and geometry;
// the existing native validators and transaction derive all mechanics.
const arcaneExpressionSeconds={'sustain-spell':8,'guide-projection':3,'coordinate-projection':4,'temper-projection':8,'divide-projection':8,'develop-projection':6,'sever-projection':3,'restore-projection-outlet':6,'raise-release':3,'evolve-release':8,'raise-domain':3,'evolve-domain':8,'raise-world':3,'evolve-world-horizon':8,'develop-application':3,'develop-domain-screen':6,'sever-domain-screen':6,'sever-release-outlet':6,'restore-release-outlet':6,'guide-release-outlet':6,'inscribe-world-layer':6,'overwrite-world-layer':6,'resist-world-layer':6,'forge-personal-law':8,'fracture-terrain':12,'reconstruct-terrain':12,'annihilate-world':12,'mature-manifestation':8};
function validArcaneExpression(x){
 return record(x)&&Object.keys(x).length===3&&Object.keys(x).every(k=>['kind','subject','expression'].includes(k))&&typeof x.kind==='string'&&Object.hasOwn(arcaneExpressionSeconds,x.kind)&&validId(x.subject)&&record(x.expression)&&JSON.stringify(x.expression).length<=1500;
}
// Apex expressions reuse the exact existing native target fields. Do
// not accept proposed costs, output, resistance, geography or duration.
function arcaneExpressionFields(x){
 const v=x.expression;
 if(x.kind==='forge-personal-law'){
  if(!Object.keys(v).every(k=>['application','condition'].includes(k))||!validId(v.application)||Object.hasOwn(v,'condition')&&!record(v.condition))return null;
  return {application:v.application,...(v.condition?{condition:structuredClone(v.condition)}:{})};
 }
 if(['fracture-terrain','reconstruct-terrain','annihilate-world'].includes(x.kind)){
  if(!Object.keys(v).every(k=>['scope','application','manifestation'].includes(k))||!validId(v.scope)||!validId(v.application)||Object.hasOwn(v,'manifestation')&&!['domain','world'].includes(v.manifestation))return null;
  return {scope:v.scope,application:v.application,...(v.manifestation?{manifestation:v.manifestation}:{})};
 }
 return {expression:structuredClone(v)};
}
// Author only the native design. The selected discipline owns the target
// grammar, earned capabilities, costs, duration, proof and resulting state.
// Spirit and patron permissions still require their separate transactions.
const nativeExpressions={
 runic:{intent:runicIntent,input:'runicExpression',validate:validateRunic,seconds:{'inscribe-personal-threshold':4,'arm-personal-formation':4}},
 mysticism:{intent:mysticismIntent,input:'mysticExpression',validate:validateMysticism,seconds:{'petition-manifestation':4}},
 covenant:{intent:'attempt',input:'guardianExpression',validate:validateCovenant,seconds:{'propose-guardian':4}},
 arcane:{intent:arcaneIntent,input:'arcaneExpression',validate:validateArcane,seconds:arcaneExpressionSeconds},
 soul:{intent:soulIntent,input:'soulExpression',validate:validateSoul,seconds:{'manifest-soul-chorus':3,'develop-soul-chorus':3,'manifest-soul-vessel':6}},
 dimensional:{intent:dimensionalIntent,input:'spatialExpression',validate:validateDimensional,seconds:{'manifest-spatial-mark':4,'develop-spatial-mark':4,'shape-pocket-aperture':4}},
 transmutation:{intent:transmutationIntent,input:'genesisExpression',validate:validateTransmutation,seconds:{'grow-renewal-form':6,'activate-metamorphosis':6,'develop-personal-form':6}}
};
const expressionReceipt=id=>id.startsWith('arcane-expression-')||/^(soul|dimensional|transmutation|runic)-expression-[a-f0-9]{32}$/.test(id);
function expressionDiscipline(q){
 if(!record(q.inputs)||Object.keys(q.inputs).length!==1)return null;
 const key=Object.keys(nativeExpressions).find(k=>nativeExpressions[k].intent===q.intent);
 if(!key)return null;
 const spec=nativeExpressions[key],x=q.inputs[spec.input];
 if(key==='arcane')return validArcaneExpression(x)?key:null;
 if(!record(x)||typeof x.kind!=='string'||!Object.hasOwn(spec.seconds,x.kind)||!record(x.expression)||JSON.stringify(x.expression).length>1500)return null;
 const chorus=key==='soul'&&x.kind!=='manifest-soul-vessel';
 const mobile=x.kind==='shape-pocket-aperture'&&x.expression.mode==='mobile';
 if(!Object.keys(x).every(k=>k==='kind'||k==='expression'||!chorus&&k==='subject'||mobile&&k==='anchor')||
    !chorus&&!validId(x.subject)||mobile&&!validId(x.anchor))return null;
 return key;
}
function expressionTarget(s,actorId,q,key){
 const actor=s.actors[actorId];
 if(!key||key==='covenant'||key==='mysticism'||s.embodiedAscension!==true||!actor?.living?.health.hp)return null;
 const spec=nativeExpressions[key],x=q.inputs[spec.input],m=s[trainingOwners[key]]?.[actorId];
 if(!m||!s[key+'Laws']?.[m.law]?.refinementLaw)return null;
 const {kind,subject,anchor}=x;
 const p={law:m.law,kind,...(subject?{subject}:{}),...(anchor?{anchor}:{})};
 let seconds=spec.seconds[kind];
 if(key==='arcane'){
  const spell=s.arcaneSpells?.[subject],fields=arcaneExpressionFields(x);
  if(!fields||spell?.law!==m.law)return null;
  if(kind==='sustain-spell')seconds=Math.max(seconds,spell.seconds);
  Object.assign(p,fields);
 }else if(key==='runic'){
  const threshold=kind==='inscribe-personal-threshold',e=x.expression;
  const allowed=threshold?['amount','appearance','direction','mode','relay']:['amount','fact','application'];
  if(!Object.keys(e).every(k=>allowed.includes(k)))return null;
  Object.assign(p,structuredClone(e));
  if(threshold){
   const pos=actor.combatCoordinates;
   if(pos?.location!==actor.location)return null;
   p.point={x:pos.x,y:pos.y};
  }
 }else{
  const e=p.expression=structuredClone(x.expression);
  if(key==='transmutation'&&['grow-renewal-form','activate-metamorphosis'].includes(kind)&&Object.hasOwn(e,'reserve')){
   p.reserve=e.reserve;delete e.reserve;
  }
  if(['manifest-soul-chorus','develop-soul-chorus','manifest-spatial-mark','grow-renewal-form','activate-metamorphosis'].includes(kind)){
   if(Object.hasOwn(e,'owner')&&e.owner!==actorId)return null;
   e.owner=actorId;
  }
  if(key==='soul'){
   p.cost=0;
   p.su=kind==='manifest-soul-chorus'?18:kind==='develop-soul-chorus'?8:e.mode==='embodied'?20:16;
  }
 }
 // Preserve the original Arcane receipt's serialised field order.
 return {location:actor.location,progress:0,[key]:{...p,seconds,dc:8}};
}
// A paid draft and the proposed action share one transaction. Only a
// later, independent action by the other participant can grant permission.
function registerProposal(s,key,targets,targetId,proposal){
 const additions={};
 for(const [id,t] of Object.entries(targets)){
  const prior=s.targets[id];
  if(!prior)additions[id]=t;
  else if(hash({...prior,progress:0})!==hash(t))return null;
 }
 const n=planningDraft(s);
 try{
  if(Object.keys(additions).length)applyRegistration(n,{targets:additions});
  nativeExpressions[key].validate(n);validateRegistry(n);
 }catch{return null;}
 return {state:n,targetId,proposal};
}
function guardianProposal(s,a,x){
 const actor=s.actors[a],m=s.covenant?.[a],b=s.covenantPacts?.[x.subject],c=b?.state,spirit=s.actors[b?.spirit];
 const {mode,...guardian}=structuredClone(x.expression),remote=mode==='projection';
 if(!m||!actor?.living?.health.hp||b?.initiator!==a||b.law!==m.law||!actor.knowledge.includes(b.fact)||!spirit?.living?.health.hp||
    c?.status!=='fulfilled'||!c.channeled||!c.extended||c.permission?.until>s.time||c.until<=s.time+12||remote===(spirit.location===actor.location))return null;
 const applicationId='covenant-combat-'+hash([a,'guardian',x,s.revision]).slice(0,32),targetId=applicationId+'-prepare',authorizationId=applicationId+'-authorize';
 const context={actorId:a,dc:8,cost:1,seconds:4,uses:1,requiresKnowledge:[b.fact],successFacts:[]};
 const target={location:actor.location,progress:0,context:{...context,description:'Form a pact guardian'},covenantUse:{law:m.law,pact:x.subject,mode,guardian}};
 if(!validGuardianUse(s,target)||!guardianEligible(s,a,s.covenantLaws[m.law],m,c,target))return null;
 const draft={location:actor.location,progress:0,context:{...context,description:'Prepare a guardian request',dc:1,cost:2}};
 const response={location:spirit.location,progress:0,covenant:{law:m.law,kind:remote?'project-spirit':'authorize-technique',subject:x.subject,target:applicationId,seconds:4,dc:8}};
 const declineId=applicationId+'-decline',decline={...response,covenant:{...response.covenant,kind:'decline-guardian'}};
 return registerProposal(s,'covenant',{[applicationId]:target,[targetId]:draft,[authorizationId]:response,[declineId]:decline},targetId,{applicationId,authorizationId,declineId,requires:'spirit'});
}
function sacredProposal(s,a,x){
 const actor=s.actors[a],m=s.mysticism?.[a],site=x.subject,z=s.mysticismSites?.[site],patron=s.actors[m?.patron];
 if(!m||!actor?.living?.health.hp||!patron?.living?.health.hp||z?.patron!==m.patron||z.law!==m.law||actor.location!==z.location||
    !actor.knowledge.includes(z.fact)||!vesselAt(s,a,s.mysticismLaws[m.law],m,site)||Object.hasOwn(x.expression,'owner')&&x.expression.owner!==a)return null;
 const expression={...structuredClone(x.expression),owner:a},law=m.law;
 const missionId='sacred-design-'+hash([a,law,site,expression]).slice(0,32),targetId=missionId+'-petition';
 const answerId=missionId+'-answer',declineId=missionId+'-decline';
 const mission={location:z.location,progress:0,mysticism:{kind:'manifest',law,site,seconds:5,dc:8,expression}};
 const petition={location:z.location,progress:0,mysticism:{kind:'petition',law,site,purpose:'manifestation',mission:missionId,seconds:4,dc:8}};
 const response=kind=>({location:patron.location,progress:0,mysticism:{kind,law,site,subject:a,seconds:4,dc:8}});
 return registerProposal(s,'mysticism',{[missionId]:mission,[targetId]:petition,[answerId]:response('answer'),[declineId]:response('decline')},targetId,{missionId,answerId,declineId,requires:'patron'});
}
function expressionPlan(s,actorId,q){
 const key=expressionDiscipline(q);
 if(key==='covenant')return guardianProposal(s,actorId,q.inputs.guardianExpression);
 if(key==='mysticism')return sacredProposal(s,actorId,q.inputs.mysticExpression);
 const target=expressionTarget(s,actorId,q,key);if(!target)return null;
 const targetId=key+'-expression-'+hash([actorId,target]).slice(0,32);
 const existing=s.targets[targetId];
 if(existing&&hash({...existing,progress:0})!==hash(target))return null;
 const state=existing?s:{...s,targets:{...s.targets,[targetId]:target}};
 try{nativeExpressions[key].validate(state);}catch{return null;}
 return {targetId,state,expressionTarget:existing??target};
}
// Form is open to authorship. Each selected behaviour goes through a real
// planner and the ordinary request, including hostile reactions and consent.
// A plain local working may be a new use of one established art. Require
// the GM's exact action and that same foundation even if renamed.
const localArtTask=t=>!!t?.context?.manifestation&&Object.keys(t).every(k=>['location','progress','context'].includes(k)||
 k==='combat'&&!!t.context.manifestation.draw);
function accessQuote(p){
 if(!p.context?.manifestationAccess)return {};
 // Reveal a changed appearance only on success. The attempt quotes its
 // requirements and cost without spoiling a discovery.
 const {appearance,...trial}=p.t.context.manifestation.growth??{};
 return {manifestationAccess:p.context.manifestationAccess,staminaCost:p.exertion.cost,manaCost:p.action.cost,
  ...(p.context.form?{form:p.context.form.quote,dc:p.action.dc}:{}),
  ...(trial.stage||trial.master?{growth:trial}:{})};
}
function registeredExpression(s,a,principal,key,id,targetId,foundation){
 const t=s.targets[id],candidate=s.targets[targetId??id],use=expressionUses[key];
 // Bind later grants to the same working. A new target still needs its own
 // permission. Neither a petition nor a partner's answer is a demonstration.
 const sacred=key==='mysticism'&&t?.mysticism?.kind==='manifest';
 const field=sacred?key:key==='martial'&&t?.martialIntentUse?'martialIntentUse':use;
 // A dedicated trial cannot also demonstrate a new response.
 if([t,candidate].some(y=>{const b=y?.context?.manifestation;return b?.growth||b?.refill||formWorking(b)&&!b.draw;}))return null;
 const local=localArtTask(t);
 if(t?.context?.manifestation&&!t.context.manifestation.grant&&t.context.manifestation.foundation!==foundation)return null;
 if((local?t!==candidate:!t?.[field]||!candidate?.[field])||Object.hasOwn(t,'secret')||Object.hasOwn(candidate,'secret')||
    hash(t.context?.manifestation??null)!==hash(candidate.context?.manifestation??null)||
    t.combat?.kind!==candidate.combat?.kind||t.combat?.mode!==candidate.combat?.mode||!local&&hash(t[field])!==hash(candidate[field])||
    (sacred?t[field].expression?.owner!==a:t.context?.actorId!==a||candidate.context?.actorId!==a))return null;
 const q={actorId:a,targetId:targetId??id,intent:sacred?mysticismIntent:'attempt'};
 if(gmNativePractitioner(s,a,principal)&&!contextualInstitution(s,q,principal))return null;
 const p=planAction(s,q,principal);
 if(p.reason)return {ready:false,reason:p.reason};
 return {ready:true,targetId:q.targetId,intent:q.intent,seconds:p.action.seconds,manaCost:p.action.cost,
  ...accessQuote(p),
  expenditure:sacred?nativeTrainingExpenditure(key,candidate[key],p):combatExpenditure(p)};
}
// Quote the whole working against a single unchanged state. A component
// cannot use a fact another component would discover on this very roll.
// The longest simultaneous part owns the interval, the hardest the check.
function prepareFusion(s,a,principal,ids){
 const plans=[],parts=[];
 let cost=0,stamina=0,seconds=0,dc=0;
 for(const targetId of ids){
  const q={actorId:a,targetId,intent:'attempt'};
  const p=planAction(s,q,principal,undefined,undefined,true);
  if(p.reason)return {reason:p.reason};
  if(!p.t.context?.manifestation?.fusion||plans.length&&p.modifier!==plans[0].modifier)return {reason:'incompatible-fusion'};
  cost+=p.action.cost;stamina+=p.exertion.cost;
  seconds=Math.max(seconds,p.action.seconds);dc=Math.max(dc,p.action.dc);
  parts.push({targetId,name:p.t.context.description,manaCost:p.action.cost,staminaCost:p.exertion.cost,seconds:p.action.seconds});
  plans.push(p);
 }
 const first=plans[0],actor=first.a;
 let arrivalGuard;
 if(plans.some(p=>p.combat)){
  // A real step into a stance. Movement sets the interval so no prepaid
  // speed or short-lived presence can be extended by the second part.
  if(plans.length!==2||first.combat?.kind!=='reposition'||plans[1].combat?.kind!=='guard'||
     first.action.seconds!==seconds||!uint(actor.living.health.stamina))return {reason:'incompatible-fusion'};
  arrivalGuard=prepareCombat(s,{actorId:a,targetId:ids[1],intent:'attempt'},plans[1].t,seconds);
  if(arrivalGuard.reason)return arrivalGuard;
 }
 if(!uint(cost)||!uint(stamina))return {reason:'overflow'};
 if(actor.mana<cost)return {reason:'resource'};
 if(stamina&&!(actor.living.health.stamina>=stamina))return {reason:'stamina'};
 for(const p of plans)if(!calendarAllows(s,p.t,seconds))return {reason:'calendar-closed'};
 const prepared={...first,action:{cost,seconds,dc},exertion:{cost:stamina,mana:cost},certain:plans.every(p=>p.certain),
  contexts:plans.map(p=>p.context),parts,arrivalGuard};
 const action={ready:true,intent:'attempt',targetId:ids[0],seconds,dc,manaCost:cost,staminaCost:stamina,fusion:{parts,
  ...(arrivalGuard?{from:first.combat.from,to:first.combat.to,guard:arrivalGuard.mode}:{})}};
 return {action,prepared};
}
function preparePersonalArt(s,a,principal,key,d){
 if(!s.embodiedAscension||!record(d)||!Object.hasOwn(expressionUses,key)||!s[trainingOwners[key]]?.[a]||
    !s.actors[a]?.living?.health.hp||restrictedTitle(s,a))return null;
 let distance;
 if(Object.hasOwn(d,'opponent')){
  if(!validId(d.opponent)||!disclosedCombatOpponent(s,a,d.opponent))return null;
  const p=s.actors[a].combatCoordinates,z=s.actors[d.opponent].combatCoordinates;
  if(p&&z&&p.location===s.actors[a].location&&p.location===z.location)distance=Math.hypot(p.x-z.x,p.y-z.y);
 }
 const art=choosePersonalResponse(s,a,key,d,hash,distance);
 if(!art)return null;
 const x=art.response;
 let action,joint;
 if(x.combine){
  if(d.targetId||d.opponent)return null;
  const pair=prepareFusion(s,a,principal,d.parts??x.combine);
  if(pair.reason)return {ready:false,reason:pair.reason};
  action=pair.action;joint=pair.prepared;
 }else if(x.composition){
  if(d.targetId||x.composition.covenantCombat)return null;
  const cast=structuredClone(x.composition),op=Object.hasOwn(cast,'template')?cast:cast[Object.keys(cast).find(k=>k!=='style')];
  if(op?.opponent==='$opponent'){
   if(!d.opponent)return null;
   op.opponent=d.opponent;
  }else if(d.opponent&&op?.opponent&&d.opponent!==op.opponent)return null;
  if(!validComposition(cast))return null;
  const made=composeCombat(s,a,cast);
  if(!made?.target[expressionUses[key]]||d.opponent&&made.target.combat?.opponent&&made.target.combat.opponent!==d.opponent)return null;
  action=previewComposedAction(s,a,principal,cast,made);
 }else if(x.shape){
  if(d.targetId||openDesign(x.shape))return null;
  action=inspectNativeManifestation(s,a,principal,key,x.shape);
  // A proposal or a newly written technique still needs a real use.
  if(action?.requires||action?.techniqueId)return null;
 }else if(x.invoke){
  action=registeredExpression(s,a,principal,key,x.invoke,d.targetId,art.id);
 }else{
  const inspect={arcane:inspectSpellApplication,martial:inspectTechniqueApplication,runic:inspectRunicApplication,soul:inspectSoulMethodApplication,
   dimensional:inspectSpatialMethodApplication,transmutation:inspectGenesisMethodApplication,mysticism:inspectMysticMethodApplication}[key];
  if(!inspect||!d.targetId)return null;
  action=inspect(s,a,principal,d.targetId,x.method);
 }
 if(!action?.ready)return action;
 if(action.manifestationAccess&&action.manifestationAccess.foundation!==art.id)return null;
 if(!coversResponse(s,art,action.seconds))return {ready:false,reason:'manifestation-expiring'};
 const opponent=s.targets[action.targetId]?.combat?.opponent;
 if(d.opponent&&opponent&&opponent!==d.opponent)return null;
 const expression={id:art.id,discipline:key,name:art.name,response:x.id,application:x.name,...(x.variation?{variation:structuredClone(x.variation)}:{})};
 const inputs={personalExpression:{discipline:key,design:structuredClone(d)}};
 const targetId='personal-use-'+hash([a,inputs,action.targetId,action.intent,x.id]).slice(0,32);
 return {ready:true,action,art,expression,joint,preview:{...action,targetId,inputs,
  personalExpression:{...expression,...(art.origins?{origins:art.origins}:{}),...(art.replaces?{replaces:art.replaces}:{}),...(art.appearance?{appearance:art.appearance}:{}),principle:art.principle,...x.variation},nativeTarget:action.targetId}};
}
// Keep the outer fingerprint for replay. No nested action can be supplied
// by the caller. Rebuild the selected target from current character state.
function resolvePersonalArt(s,q,principal,allowReaction,completeBy,currentOnly){
 const reject=reason=>({state:s,result:{status:'rejected',reason}});
 const {actorId:a,inputs}=q,outer=inputs.personalExpression;
 if(!uint(q.expectedRevision)||!validId(a)||!validId(q.targetId)||!validId(q.intent)||Object.keys(inputs).length!==1||!record(outer)||
    Object.keys(outer).length!==2||!record(outer.design)||!openDesign(outer.design)||!validId(outer.discipline))return reject('request');
 if(q.campaignId!==s.campaignId||q.rulesVersion!==s.rulesVersion)return reject('scope');
 if(!gmNativePractitioner(s,a,principal)&&(!authorized(s,principal,a)||s.actors[a].agency))return reject('unauthorized');
 const fingerprint=hash([principal,q.campaignId,q.expectedRevision,a,q.intent,q.targetId,q.rulesVersion,inputs]),old=s.history[q.requestId];
 if(Object.hasOwn(s.history,q.requestId))return old.fingerprint===fingerprint?{state:s,result:old.result}:reject('conflict');
 if(q.expectedRevision!==s.revision)return reject('revision');
 const plan=preparePersonalArt(s,a,principal,outer.discipline,outer.design);
 if(!plan?.ready||plan.preview.targetId!==q.targetId||plan.action.intent!==q.intent)return reject(plan?.reason??'personal-expression-capability');
 const {art,expression,action}=plan;
 const native={...q,targetId:action.targetId};
 if(action.inputs)native.inputs=action.inputs;else delete native.inputs;
 const out=resolveAction(s,native,principal,allowReaction,undefined,true,completeBy,undefined,undefined,false,currentOnly,plan.joint,art);
 if(out.result.status!=='committed')return out;
 const h=out.state.history[q.requestId];
 h.fingerprint=fingerprint;
 // An unsuccessful first attempt earns nothing. An unsuccessful later
 // action breaks a sequence and never proves an unlearned response.
 const earned=demonstrated(out.result);
 h.result.personalExpression={...expression,...(art.replaces&&earned?{replaced:art.replaces}:{}),
  ...(art.origins&&earned?{origins:art.origins}:{})};
 if(earned||!art.design){
  h.personalArt={owner:a,discipline:outer.discipline,id:art.id,response:art.response.id,at:out.state.time,
    ...(art.response.when?.active?{site:s.actors[a].location}:{}),
    ...(art.design?{design:structuredClone(art.design)}:{}),...(art.develop?{develop:structuredClone(art.develop)}:{})};
  if(earned&&(art.replaces||art.origins?.some(x=>x.surrender))){
   settleHeldItems(s,out.state,h,a,true);
   returnReleasedBodies(out.state);
  }
 }
 return out;
}

export function inspectArcaneManifestation(s,actorId,principal,expression){
 return inspectNativeManifestation(s,actorId,principal,'arcane',expression);
}
export function inspectNativeManifestation(s,actorId,principal,key,expression){
 validate(s);if(!gmNativePractitioner(s,actorId,principal)&&(!authorized(s,principal,actorId)||s.actors[actorId].agency))throw Error('unauthorized');
 const unavailable={ready:false,reason:'manifestation-design-capability'};
 if(!record(expression)||typeof key!=='string'||key!=='martial'&&!Object.hasOwn(nativeExpressions,key))return unavailable;
 if(openDesign(expression)){
  const plan=preparePersonalArt(s,actorId,principal,key,expression);
  return plan?.ready?plan.preview:plan??unavailable;
 }
 if(Object.hasOwn(expression,'from')){
  expression=deriveManifestation(s,actorId,key,expression);
  if(!expression)return unavailable;
 }
 if(key==='martial'){
  const {kind,subject,expression:e}=expression;
  if(!record(e)||!Object.keys(expression).every(k=>['subject','expression','kind'].includes(k)))return unavailable;
  let design;
  if(kind==='evolve-body'&&validId(subject)&&Object.keys(e).every(k=>['name','appearance','minimumAbsorption'].includes(k))){
   design={name:e.name,manifestation:'body',application:'strike',pathways:[],bodyForm:{focus:'guard',appearance:e.appearance,evolves:subject,response:'stride',...(Object.hasOwn(e,'minimumAbsorption')?{minimumAbsorption:e.minimumAbsorption}:{})}};
  }else if(kind==='develop-blade-application'&&validId(subject)&&Object.keys(e).every(k=>['name','appearance','application'].includes(k))){
   design={...e,manifestation:'application',template:subject};
  }else if(kind==='manifest-body'&&!Object.hasOwn(expression,'subject')&&Object.keys(e).every(k=>['name','appearance','focus'].includes(k))){
   design={name:e.name,manifestation:'body',application:'strike',pathways:[],bodyForm:{focus:e.focus,appearance:e.appearance}};
  }else if(kind==='manifest-blade'&&!Object.hasOwn(expression,'subject')&&Object.keys(e).length===1&&Object.hasOwn(e,'name')){
   design={name:e.name,manifestation:'blade',application:'strike',pathways:[]};
  }
  return design&&validTechniqueDesign(design)?inspectOriginalTechnique(s,actorId,principal,design):unavailable;
 }
 const {intent,input}=nativeExpressions[key],inputs={[input]:structuredClone(expression)};
 const x=expressionPlan(s,actorId,{intent,inputs});if(!x)return unavailable;
 const q={actorId,targetId:x.targetId,intent,inputs},p=planAction(x.state,q,principal);
 if(p.reason)return {ready:false,reason:p.reason};
 if(!s.actors[actorId].agency&&!contestedNative(s,q,p)&&exposedInterval(s,actorId,s.time+p.action.seconds))return {ready:false,reason:'period-not-quiet'};
 const expenditure=key==='covenant'?combatExpenditure(p):nativeTrainingExpenditure(key,p.t[key],p);
 // The scope list contains only actual surveyed eligible regions. This
 // is a planned release, not guaranteed terrain change or enemy damage.
 const g=p.arcane?.geography;
 return {ready:true,targetId:x.targetId,intent,inputs,...x.proposal,seconds:p.action.seconds,manaCost:p.action.cost,dc:p.action.dc,expenditure,...(g?{geography:{scope:g.scope,regions:[...g.regions],repair:g.repair,annihilation:g.annihilation===true,preparedOutputPerRegion:g.output,...(g.manifestation?{manifestation:g.manifestation}:{}),...(g.personalWorld?{personalWorld:g.personalWorld}:{}),...(g.horizon?{horizon:g.horizon}:{}),...(g.personalDomain?{personalDomain:g.personalDomain}:{}),...(g.presence?{presence:structuredClone(g.presence)}:{})}}:{})};
}
// Personal Martial adaptations use the same technique definition and
// native study/proof owner. Extend a genuinely known routing through one's
// own completely refined additional pathways; no user-authored damage,
// arbitrary modifier, free mastery or reserved advancement technique.
function validTechniqueDesign(x){
 if(!record(x)||typeof x.name!=='string'||!x.name.trim()||x.name.length>80||!validId(x.application))return false;
 if(x.manifestation==='application')return (Object.keys(x).length===4&&!Object.hasOwn(x,'appearance')||Object.keys(x).length===5&&typeof x.appearance==='string'&&x.appearance.trim().length>0&&x.appearance.length<=240)&&validId(x.template)&&bladeConceptEffects.includes(x.application);
 if(x.manifestation==='concept')return Object.keys(x).length===4&&validId(x.template)&&bladeConceptEffects.includes(x.application);
 if(x.manifestation==='fusion')return (Object.keys(x).length===5&&!Object.hasOwn(x,'form')||Object.keys(x).length===6&&record(x.form)&&Object.keys(x.form).length===2&&x.form.kind==='reliquary'&&typeof x.form.appearance==='string'&&x.form.appearance.trim().length>0&&x.form.appearance.length<=240)&&validId(x.template)&&x.application==='concord'&&Array.isArray(x.components)&&x.components.length>=2&&x.components.length<=bladeConceptEffects.length&&x.components.every(validId)&&new Set(x.components).size===x.components.length;
 if(x.manifestation==='body')return Object.keys(x).length===5&&x.application==='strike'&&Array.isArray(x.pathways)&&x.pathways.length===0&&validBodyForm(x.bodyForm);
 if(Object.hasOwn(x,'manifestation'))return Object.keys(x).length===4&&x.manifestation==='blade'&&x.application==='strike'&&Array.isArray(x.pathways)&&x.pathways.length===0;
 const routing=Object.hasOwn(x,'pathways'),p=routing?x.pathways:x.additionalPathways;
 return (routing?Object.keys(x).length===3&&['reinforcement','projection','focus'].includes(x.application):Object.keys(x).length===4&&validId(x.template))&&Array.isArray(p)&&p.length>=1&&p.length<=4&&p.every(validId)&&new Set(p).size===p.length;
}
function originalTechniquePlan(s,a,x){
 if(!validTechniqueDesign(x)||!s.world||!s.actors[a]?.living?.health.hp)return null;
 const actor=s.actors[a],m=s.martial?.[a],l=s.martialLaws?.[m?.law],source=s.martialTechniques?.[x.template];
 const conceptual=['concept','fusion','application'].includes(x.manifestation),personal=['blade','body'].includes(x.manifestation)||conceptual;
 if(!l?.depth||!m.awake||(!m.depth&&!personal)||personal&&(!s.embodiedAscension||!l.refinementLaw||!m.mc01))return null;
 const independent=Object.hasOwn(x,'pathways'),routed=conceptual?[]:independent?x.pathways:x.additionalPathways;
 if(routed.some(k=>!m.open.includes(k)||!Object.hasOwn(l.depth.refinement,k)||(m.depth.refined[k]??0)<l.depth.refinement[k]))return null;
 let technique,pathways;
 if(conceptual){
  if(source?.personalBlade!==a||source.bladeConcept||m.depth?.techniques[x.template]?.bladeDevelopment!=='mature'||!Object.values(s.history).some(({result:r})=>r.techniqueUse?.technique===x.template&&r.techniqueUse.personalManifestation?.stage==='Mature'&&r.techniqueUse.personalManifestation.application==='intent'&&r.combat?.hit===true))return null;
  const bladeConcept={parent:x.template,effect:x.application,...(x.manifestation==='application'?{shared:true,...(x.appearance?{appearance:x.appearance.trim()}:{})}:{}),...(x.components?{components:[...x.components].sort()}: {}),...(x.form?{form:structuredClone(x.form)}:{})};
  pathways=[];technique={law:m.law,name:x.name.trim(),pathways,sea:false,benchmark:8,vitalCost:12,modifier:1,applications:['projection','intent'],personalBlade:a,bladeConcept};technique.vitalCost=bladeConceptCost(s,technique);
  if(!bladeConceptReady(s,a,technique)||x.form&&!validBladeForm(s,bladeConcept)||x.components&&(!x.components.every(k=>s.martialTechniques[k]?.personalBlade===a&&s.martialTechniques[k].bladeConcept?.parent===x.template&&bladeConceptEffects.includes(s.martialTechniques[k].bladeConcept.effect))||new Set(x.components.map(k=>s.martialTechniques[k].bladeConcept.effect)).size!==x.components.length))return null;
 }else if(personal){
  // Vital Awakening permits shaping force at the body, not independent flight.
  // The personal expression must be separately proven, raised and funded.
  if(x.bodyForm?.evolves&&(!bodyEvolutionReady(s,a,x.bodyForm)||!Object.values(s.history).some(({result:r})=>r.combat?.hit===true&&r.combat.opponent===a&&r.combat.intrinsicProtection?.manifestation?.foundation===x.bodyForm.evolves&&r.combat.intrinsicProtection.absorbed>0&&(!x.bodyForm.minimumAbsorption||r.combat.intrinsicProtection.manifestation.extraAbsorbed>=x.bodyForm.minimumAbsorption))))return null;
  pathways=[];technique={law:m.law,name:x.name.trim(),pathways,sea:false,benchmark:4,vitalCost:2,modifier:1,applications:['strike'],personalBlade:a,...(x.bodyForm?{bodyForm:structuredClone(x.bodyForm)}:{})};
 }else if(independent){
  // Foundational techniques arise from integrated anatomy and intended
  // application, not obligatory possession of someone else's technique.
  // These conservative candidate costs use the same native mastery law.
  if(x.application==='projection'&&!m.depth.sea)return null;
  pathways=[...routed].sort();
  technique={law:m.law,name:x.name.trim(),pathways,sea:x.application==='projection',benchmark:2+2*pathways.length,vitalCost:2+pathways.length,modifier:1+pathways.length,applications:[x.application]};
 }else{
  if(source?.personalBlade||!m.depth.techniques[x.template]?.proven||source?.law!==m.law||!source.applications.includes(x.application)||source.knowledge&&!actor.knowledge.includes(source.knowledge))return null;
  if([...Object.values(l.mc01?.embodiment??{}),...Object.values(l.mc01?.apex??{})].some(z=>z.technique===x.template)||routed.some(k=>source.pathways.includes(k)))return null;
  pathways=[...source.pathways,...routed].sort();
  const extra=routed.length;
  technique={law:m.law,name:x.name.trim(),pathways,sea:source.sea,benchmark:source.benchmark+2*extra,vitalCost:source.vitalCost+extra,modifier:Math.min(100,source.modifier+extra),applications:[x.application]};
 }
 const id='original-technique-'+hash([a,technique.law,technique.name,pathways,x.application,...(x.bodyForm?[x.bodyForm]:[]),...(x.form?[x.form]:[]),...(x.manifestation==='application'?['shared',x.template]:[])]).slice(0,32),manual='fact-'+id,targetId=id+'-study';
 if(s.martialTechniques?.[id])return actor.knowledge.includes(manual)&&s.targets[targetId]&&(!conceptual||JSON.stringify(s.martialTechniques[id].bladeConcept)===JSON.stringify(technique.bladeConcept))?{id,targetId,state:s}:null;
 if(Object.entries(s.martialTechniques??{}).some(([k,p])=>conceptual?p.personalBlade===a&&p.bladeConcept?.parent===x.template&&p.bladeConcept.effect===x.application&&!!p.bladeConcept.shared===(x.manifestation==='application')&&(x.application!=='concord'||JSON.stringify(p.bladeConcept.components)===JSON.stringify([...x.components].sort())&&p.bladeConcept.form?.kind===x.form?.kind):personal?p.personalBlade===a&&!p.bladeConcept&&p.bodyForm?.focus===x.bodyForm?.focus&&p.bodyForm?.evolves===x.bodyForm?.evolves:p.law===m.law&&(m.depth?.techniques[k]||p.knowledge&&actor.knowledge.includes(p.knowledge))&&p.applications.includes(x.application)&&JSON.stringify([...p.pathways].sort())===JSON.stringify(pathways)))return null;
 const n=planningDraft(s),targets={};technique.knowledge=manual;
 for(const kind of ['study','prove'])targets[id+'-'+kind]={location:actor.location,progress:0,martial:{law:m.law,kind:kind+'-technique',subject:id,seconds:8,cost:0,dc:8,vitalCost:technique.vitalCost,...(kind==='study'?{effort:2}:{})}};
 try{
  applyRegistration(n,{entities:{[id]:{kind:'manual',name:technique.name,summary:(personal?'Personal Martial manifestation foundation developed by ':'Personal Martial routing developed by ')+actor.living.name+'.',links:[{kind:'actor',id:a}]}},facts:{[manual]:{entityId:id,kind:'fact',discovery:'narrative',text:(personal?'Personal blade manifestation foundation ':'Personal technique ')+technique.name+': '+(conceptual?(x.manifestation==='application'?'developed application ':'conceptual ')+x.application+' of '+source.name:personal?'contact-bound Vital Force shaping':pathways.join(', '))+'; '+x.application+'.'}},martialTechniques:{[id]:technique},targets});
  applyReveal(n,{actorId:a,facts:[manual]});validateMartial(n);validateRegistry(n);
 }catch{return null;}
 return {id,targetId,state:n};
}
function gmMartialDesign(s,a,principal,design){return gmAuthorized(s,principal)&&s.actors[a]?.controller==='world'&&!!s.actors[a].agency&&validTechniqueDesign(design);}
export function inspectOriginalTechnique(s,actorId,principal,design){
 validate(s);if(!gmMartialDesign(s,actorId,principal,design)&&(!authorized(s,principal,actorId)||s.actors[actorId].agency))throw Error('unauthorized');
 const x=originalTechniquePlan(s,actorId,design);if(!x)return {ready:false,reason:'technique-design-capability'};
 const p=planAction(x.state,{actorId,targetId:x.targetId,intent:'cultivate-martial'},principal);
 return p.reason?{ready:false,reason:p.reason}:{ready:true,techniqueId:x.id,targetId:x.targetId,intent:'cultivate-martial',inputs:{techniqueDesign:structuredClone(design)},seconds:p.action.seconds,vitalCost:p.martial.p.vitalCost};
}
// A Soul practitioner can devise a focused perception method from an
// observation they actually resolved. The method routes two additional
// opened facets for finer control, paying extra SU through the Soul owner.
const soulPresenceMinimum={projection:9,incarnation:10,split:11,domain:12,astral:17};
function validSoulMethod(x){return record(x)&&Object.keys(x).every(k=>['name','template','facets','personal','evolves','form'].includes(k))&&(!Object.hasOwn(x,'form')||x.personal===true&&Object.hasOwn(soulPresenceMinimum,x.form))&&(!Object.hasOwn(x,'evolves')||x.personal===true&&validId(x.evolves)&&x.evolves.startsWith('original-soul-'))&&(!Object.hasOwn(x,'personal')||x.personal===true)&&typeof x.name==='string'&&!!x.name.trim()&&x.name.length<=80&&validId(x.template)&&Array.isArray(x.facets)&&(x.personal?x.facets.length>=1&&x.facets.length<=4:x.facets.length===2)&&new Set(x.facets).size===x.facets.length&&x.facets.every(k=>typeof k==='string'&&(x.personal?/^facet-(?:[1-9]|1[012])$/:/^facet-(?:[3-9]|1[012])$/).test(k));}
function ordinarySoulObservation(t,astral=false){return !!t?.context&&!!t.soulAccess&&Object.keys(t).every(k=>['location','progress','context','soulAccess'].includes(k))&&Object.keys(t.soulAccess).every(k=>['law','minimum','su',...(astral?['form']:[])].includes(k))&&(astral?t.soulAccess.form==='astral'&&!t.context.cost:!t.soulAccess.form)&&t.context.requiresKnowledge.length>0&&t.context.successFacts.length>0;}
// Practical use needs a disclosed task, not a new advancement proof or fact.
// A specified presence must still match the practitioner's proven method.
function ordinarySoulApplication(t,form){
 return !!t?.context&&!!t.soulAccess&&Object.keys(t).every(k=>['location','progress','context','soulAccess'].includes(k))&&Object.keys(t.soulAccess).every(k=>['law','minimum','su','form'].includes(k))&&
 (t.soulAccess.form?form===t.soulAccess.form:form!=='astral')&&
 (form!=='astral'||!t.context.cost)&&t.context.requiresKnowledge.length>0;
}
function soulSignatureEvolution(s,a,parent,focus,form){
 const t=s.targets[parent+'-prove'],old=t?.soulAccess?.focus;
 return t?.soulAccess?.personal===a&&!!old&&old.every(k=>focus.includes(k))&&(focus.length>old.length&&form===t.soulAccess.form||!!form&&!t.soulAccess.form||form==='astral'&&t.soulAccess.form!=='astral'||({incarnation:'projection',split:'incarnation',domain:'split'})[form]===t.soulAccess.form&&!!t.soulAccess.form)&&soulMethodProven(s,a,parent)&&Object.values(s.history).some(({result:r})=>r.success&&r.personalExpression?.actorId===a&&r.personalExpression.method===parent&&r.personalExpression.practical);
}
function originalSoulMethodPlan(s,a,x){
 if(!validSoulMethod(x)||!s.world)return null;
 const actor=s.actors[a],m=s.souls?.[a],source=s.targets[x.template];
 if(!actor?.living?.health.hp||!m||m.proofs.length<(x.personal?2:3)||!ordinarySoulObservation(source,x.form==='astral')||source.context.actorId!==a||(x.form==='astral'?!remoteSoulAction(s,{actorId:a,intent:'attempt'},source):source.location!==actor.location)||source.soulAccess.law!==m.law||source.progress<1||source.context.uses!==0||[...source.context.requiresKnowledge,...source.context.successFacts].some(k=>!actor.knowledge.includes(k))||x.facets.some(k=>!m.open.includes(k)))return null;
 const focus=[...x.facets].sort();
 if(x.evolves&&(!soulSignatureEvolution(s,a,x.evolves,focus,x.form)||!source.context.successFacts.some(k=>!s.targets[x.evolves+'-prove'].context.requiresKnowledge.includes(k))))return null;
 const id='original-soul-'+hash([a,m.law,x.name.trim(),focus,...(x.form?['presence',x.form]:[]),...(x.personal?['personal']:[]),...(x.evolves?['evolves',x.evolves]:[])]).slice(0,32),manual='fact-'+id,proof='fact-'+id+'-proven',first=id+'-prove';
 if(actor.knowledge.includes(proof))return null;
 const existing=s.targets[first];
 if(!existing&&Object.entries(s.targets).some(([k,t])=>k.startsWith('original-soul-')&&k.endsWith('-prove')&&t.context?.actorId===a&&t.soulAccess?.law===m.law&&!!t.soulAccess.personal===!!x.personal&&t.soulAccess.form===x.form&&JSON.stringify(t.soulAccess.focus)===JSON.stringify(focus)))return null;
 const targetId=existing?(existing.context.uses?first:id+'-retry-'+s.revision):first;
 if(s.targets[targetId])return {id,targetId,state:s};
 const target=existing?{...structuredClone(existing),progress:0,context:{...existing.context,uses:1}}:{location:source.location,progress:0,context:{actorId:a,description:'Demonstrate '+x.name.trim()+' through a focused spiritual observation',dc:Math.max(8,source.context.dc),cost:source.context.cost,seconds:Math.max(8,source.context.seconds),uses:1,requiresKnowledge:[...new Set([...source.context.requiresKnowledge,...source.context.successFacts,manual])],successFacts:[proof]},soulAccess:{...source.soulAccess,minimum:Math.max(x.personal?2:3,source.soulAccess.minimum,soulPresenceMinimum[x.form]??0),focus,...(x.personal?{personal:a}:{}),...(x.form?{form:x.form}:{})}};
 const n=planningDraft(s);
 try{
  if(!existing){applyRegistration(n,{entities:{[id]:{kind:'manual',name:x.name.trim(),summary:'Personal Soul perception method devised by '+actor.living.name+'.',links:[{kind:'actor',id:a},...(x.evolves?[{kind:'entity',id:x.evolves}]:[])]}},facts:{[manual]:{entityId:id,text:'Focus spiritual perception through '+focus.join(' and ')+'.',kind:'fact',discovery:'narrative'},[proof]:{entityId:id,text:'The focused perception method has been demonstrated.',kind:'fact',discovery:'resolved'}},targets:{[targetId]:target}});applyReveal(n,{actorId:a,facts:[manual]});}
  else applyRegistration(n,{targets:{[targetId]:target}});
  validateSoul(n);validateRegistry(n);
 }catch{return null;}
 return {id,targetId,state:n};
}
function mayDirect(s,id,principal,offer){
 if(gmNativePractitioner(s,id,principal))return true;
 const p=s.targets[offer]?.patronage;
 return p?.kind==='offer-seed'&&p.patron===id&&principal!=='world'&&authorized(s,principal,id);
}
function gmNativePractitioner(s,a,principal){return gmAuthorized(s,principal)&&s.actors[a]?.controller==='world'&&!!s.actors[a].agency;}
export function inspectSoulMethod(s,actorId,principal,design){
 validate(s);if(!gmNativePractitioner(s,actorId,principal)&&(!authorized(s,principal,actorId)||s.actors[actorId].agency))throw Error('unauthorized');
 const x=originalSoulMethodPlan(s,actorId,design);if(!x)return {ready:false,reason:'soul-method-capability'};
 const p=planAction(x.state,{actorId,targetId:x.targetId,intent:'attempt'},principal);
 return p.reason?{ready:false,reason:p.reason}:{ready:true,methodId:x.id,targetId:x.targetId,intent:'attempt',inputs:{soulMethod:structuredClone(design)},seconds:p.action.seconds,suCost:p.soulAccess.su};
}
// A received manual describes the method; only a successful personal
// demonstration establishes capability. A fact alone is not a proof.

function validSoulStudy(x){return record(x)&&Object.keys(x).length===2&&validId(x.method)&&x.method.startsWith('original-soul-')&&validId(x.template);}
function soulStudyPlan(s,a,x){
 if(!validSoulStudy(x))return null;
 const actor=s.actors[a],m=s.souls?.[a],source=s.targets[x.template],id=x.method,method=s.targets[id+'-prove'],manual='fact-'+id,proof='fact-'+id+'-proven';
 if(!actor?.living?.health.hp||!m||!method?.soulAccess?.focus||method.soulAccess.personal||!soulMethodProven(s,method.context.actorId,id)||!actor.knowledge.includes(manual)||soulMethodProven(s,a,id)||!ordinarySoulObservation(source)||source.context.actorId!==a||source.location!==actor.location||source.soulAccess.law!==m.law||method.soulAccess.law!==m.law||source.progress<1||source.context.uses!==0||[...source.context.requiresKnowledge,...source.context.successFacts].some(k=>!actor.knowledge.includes(k))||m.proofs.length<method.soulAccess.minimum||method.soulAccess.focus.some(k=>!m.open.includes(k)))return null;
 const targetId=id+'-learn-'+hash([a,s.revision]).slice(0,20);
 const target={location:actor.location,progress:0,context:{actorId:a,description:'Personally demonstrate the received Soul method',dc:Math.max(8,source.context.dc),cost:source.context.cost,seconds:Math.max(8,source.context.seconds),uses:1,requiresKnowledge:[...new Set([...source.context.requiresKnowledge,...source.context.successFacts,manual])],successFacts:[proof]},soulAccess:{...source.soulAccess,minimum:Math.max(source.soulAccess.minimum,method.soulAccess.minimum),focus:[...method.soulAccess.focus]}};
 const n=planningDraft(s);
 try{applyRegistration(n,{targets:{[targetId]:target}});validateSoul(n);validateRegistry(n);}catch{return null;}
 return {id,targetId,state:n};
}
export function inspectSoulStudy(s,actorId,principal,study){
 validate(s);if(!gmNativePractitioner(s,actorId,principal)&&(!authorized(s,principal,actorId)||s.actors[actorId].agency))throw Error('unauthorized');
 const x=soulStudyPlan(s,actorId,study);if(!x)return {ready:false,reason:'soul-method-capability'};
 const p=planAction(x.state,{actorId,targetId:x.targetId,intent:'attempt'},principal);
 return p.reason?{ready:false,reason:p.reason}:{ready:true,methodId:x.id,targetId:x.targetId,intent:'attempt',inputs:{soulStudy:structuredClone(study)},seconds:p.action.seconds,suCost:p.soulAccess.su};
}
function planSoulMethodApplication(s,q,principal){
 const a=q.actorId,id=q.inputs?.soulMethodApplication,actor=s.actors[a],t=s.targets[q.targetId],method=s.targets[id+'-prove'],bad={reason:'soul-method-capability'};
 if(!validId(id)||!id.startsWith('original-soul-')||!actor?.living?.health.hp||!practicalNativeTask(t,x=>ordinarySoulApplication(x,method?.soulAccess?.form))||t.context.actorId!==a||(method?.soulAccess?.form==='astral'?!remoteSoulAction(s,{actorId:a,intent:'attempt'},t):t.location!==actor.location)||!method?.soulAccess?.focus||method.soulAccess.law!==t.soulAccess.law||!soulMethodProven(s,a,id))return bad;
 const target={...t,soulAccess:{...t.soulAccess,minimum:Math.max(t.soulAccess.minimum,method.soulAccess.minimum),focus:[...method.soulAccess.focus],...(method.soulAccess.personal?{personal:method.soulAccess.personal}:{}),...(method.soulAccess.form?{form:method.soulAccess.form}:{})}},planning={...s,targets:{...s.targets,[q.targetId]:target}};
 try{validateSoul(planning);}catch{return bad;}
 const p=planAction(planning,q,principal);if(p.reason)return p;
 return p.utility||p.support||p.grand||p.patronageEffect||p.sponsorship||p.circlePrize||p.arena?bad:p;
}
export function inspectSoulMethodApplication(s,actorId,principal,targetId,methodId){
 validate(s);if(!gmNativePractitioner(s,actorId,principal)&&(!authorized(s,principal,actorId)||s.actors[actorId].agency))throw Error('unauthorized');
 if(!validId(targetId)||!validId(methodId))return {ready:false,reason:'soul-method-capability'};
 const inputs={soulMethodApplication:methodId},p=planSoulMethodApplication(s,{actorId,targetId,intent:'attempt',inputs},principal);
 return p.reason?{ready:false,reason:p.reason}:{ready:true,targetId,intent:'attempt',inputs,seconds:p.action.seconds,...accessQuote(p),suCost:p.soulAccess.su};
}
// An evolved signature must carry forward a personally demonstrated,
 // practically applied expression. Native proof and anatomy still gate the
 // new operation. A change of name or additional numerical output is not evolution.
function signatureParent(s,a,id,field,from){
 const t=s.targets[id+'-prove'];
 return !!t&&t[field]?.personal===a&&t[field].application===from&&
 (field==='dimensionalUse'?spatialMethodProven(s,a,id):genesisMethodProven(s,a,id))&&
 Object.values(s.history).some(({result:r})=>r.success&&r.personalExpression?.actorId===a&&r.personalExpression.method===id&&r.personalExpression.practical);
}
// Personal spatial routing is an adaptation of an already mastered
// anchored application. The native lattice and anchor own feasibility.
function validSpatialMethod(x){return record(x)&&Object.keys(x).every(k=>['name','template','junctions','personal','evolves'].includes(k))&&(!Object.hasOwn(x,'evolves')||x.personal===true&&validId(x.evolves)&&x.evolves.startsWith('original-spatial-'))&&(!Object.hasOwn(x,'personal')||x.personal===true)&&typeof x.name==='string'&&!!x.name.trim()&&x.name.length<=80&&validId(x.template)&&Array.isArray(x.junctions)&&(x.junctions.length===2||x.personal===true&&x.junctions.length===3)&&new Set(x.junctions).size===x.junctions.length&&x.junctions.every(k=>typeof k==='string'&&(/^junction-[0-9]+$/.test(k)||x.personal&&/^axis-[1-6]$/.test(k)));}
function ordinarySpatialApplication(t,personal=false){return !!t?.context&&!!t.dimensionalUse&&Object.keys(t).every(k=>['location','progress','context','dimensionalUse'].includes(k))&&Object.keys(t.dimensionalUse).every(k=>['law','application','anchor'].includes(k))&&(personal?['orient','weave','fold']:['weave','fold']).includes(t.dimensionalUse.application);}
// Evolving the same operation into a redundant route is a distinct control
// capability: the native owner must fund it and actually buffer strain/wear.
function spatialSignatureEvolution(s,a,parent,application,routing){
 const previous=s.targets[parent+'-prove']?.dimensionalUse;
 if(previous?.application===application)return routing.length>previous.routing?.length&&previous.routing.every(k=>routing.includes(k))&&signatureParent(s,a,parent,'dimensionalUse',application);
 return signatureParent(s,a,parent,'dimensionalUse',application==='weave'?'orient':application==='fold'?'weave':null);
}
function originalSpatialMethodPlan(s,a,x){
 if(!validSpatialMethod(x)||!s.world)return null;
 const actor=s.actors[a],m=s.dimensional?.[a],source=s.targets[x.template];
 if(!actor?.living?.health.hp||!m||!ordinarySpatialApplication(source,x.personal===true)||source.context.actorId!==a||source.location!==actor.location||source.progress<1||source.context.uses!==0||source.dimensionalUse.law!==m.law||!m.proofs.includes(source.dimensionalUse.application)||x.junctions.some(k=>!m.open.includes(k))||[...source.context.requiresKnowledge,...source.context.successFacts].some(k=>!actor.knowledge.includes(k)))return null;
 const routing=[...x.junctions].sort(),application=source.dimensionalUse.application;if(routing.some(k=>!(application==='orient'?/^axis-[1-6]$/:/^junction-[0-9]+$/).test(k)))return null;
 if(x.evolves&&!spatialSignatureEvolution(s,a,x.evolves,application,routing))return null;
 const id='original-spatial-'+hash([a,m.law,application,x.name.trim(),routing,...(x.personal?['personal']:[]),...(x.evolves?['evolves',x.evolves]:[])]).slice(0,32),manual='fact-'+id,proof=manual+'-proven',first=id+'-prove';
 if(actor.knowledge.includes(proof))return null;
 const existing=s.targets[first];
 if(!existing&&Object.entries(s.targets).some(([k,t])=>k.startsWith('original-spatial-')&&k.endsWith('-prove')&&t.context?.actorId===a&&t.dimensionalUse?.law===m.law&&t.dimensionalUse.application===application&&!!t.dimensionalUse.personal===!!x.personal&&JSON.stringify(t.dimensionalUse.routing)===JSON.stringify(routing)))return null;
 const targetId=existing?(existing.context.uses?first:id+'-retry-'+s.revision):first;
 if(s.targets[targetId])return {id,targetId,state:s};
 const target={location:actor.location,progress:0,context:{actorId:a,description:'Demonstrate '+x.name.trim()+' through an attuned spatial anchor',dc:Math.max(8,source.context.dc),cost:source.context.cost,seconds:Math.max(8,source.context.seconds),uses:1,requiresKnowledge:[...new Set([...source.context.requiresKnowledge,...source.context.successFacts,manual])],successFacts:[proof]},dimensionalUse:{...source.dimensionalUse,routing,...(x.personal?{personal:a}:{})}};
 const n=planningDraft(s);
 try{
  if(!existing){applyRegistration(n,{entities:{[id]:{kind:'manual',name:x.name.trim(),summary:'Personal spatial routing devised by '+actor.living.name+'.',links:[{kind:'actor',id:a},...(x.evolves?[{kind:'entity',id:x.evolves}]:[])]}},facts:{[manual]:{entityId:id,text:'Route '+application+' through '+routing.join(' and ')+'.',kind:'fact',discovery:'narrative'},[proof]:{entityId:id,text:'The spatial routing method has been demonstrated.',kind:'fact',discovery:'resolved'}},targets:{[targetId]:target}});applyReveal(n,{actorId:a,facts:[manual]});}
  else applyRegistration(n,{targets:{[targetId]:target}});
  validateDimensional(n);validateRegistry(n);
 }catch{return null;}
 return {id,targetId,state:n};
}
export function inspectSpatialMethod(s,actorId,principal,design){
 validate(s);if(!gmNativePractitioner(s,actorId,principal)&&(!authorized(s,principal,actorId)||s.actors[actorId].agency))throw Error('unauthorized');
 const x=originalSpatialMethodPlan(s,actorId,design);if(!x)return {ready:false,reason:'spatial-method-capability'};
 const p=planAction(x.state,{actorId,targetId:x.targetId,intent:'attempt'},principal);
 return p.reason?{ready:false,reason:p.reason}:{ready:true,methodId:x.id,targetId:x.targetId,intent:'attempt',inputs:{spatialMethod:structuredClone(design)},seconds:p.action.seconds,sruCost:p.dimensional.sru,strain:p.dimensional.strain};
}

function validSpatialStudy(x){return record(x)&&Object.keys(x).length===2&&validId(x.method)&&x.method.startsWith('original-spatial-')&&validId(x.template);}
function spatialStudyPlan(s,a,x){
 if(!validSpatialStudy(x))return null;
 const actor=s.actors[a],m=s.dimensional?.[a],source=s.targets[x.template],id=x.method,method=s.targets[id+'-prove'],manual='fact-'+id,proof=manual+'-proven';
 if(!actor?.living?.health.hp||!m||!method?.dimensionalUse?.routing||method.dimensionalUse.personal||!spatialMethodProven(s,method.context.actorId,id)||!actor.knowledge.includes(manual)||spatialMethodProven(s,a,id)||!ordinarySpatialApplication(source)||source.context.actorId!==a||source.location!==actor.location||source.progress<1||source.context.uses!==0||source.dimensionalUse.law!==m.law||method.dimensionalUse.law!==m.law||source.dimensionalUse.application!==method.dimensionalUse.application||!m.proofs.includes(source.dimensionalUse.application)||method.dimensionalUse.routing.some(k=>!m.open.includes(k))||[...source.context.requiresKnowledge,...source.context.successFacts].some(k=>!actor.knowledge.includes(k)))return null;
 const targetId=id+'-learn-'+hash([a,s.revision]).slice(0,20);
 const target={location:actor.location,progress:0,context:{actorId:a,description:'Personally demonstrate the received spatial routing',dc:Math.max(8,source.context.dc),cost:source.context.cost,seconds:Math.max(8,source.context.seconds),uses:1,requiresKnowledge:[...new Set([...source.context.requiresKnowledge,...source.context.successFacts,manual])],successFacts:[proof]},dimensionalUse:{...source.dimensionalUse,routing:[...method.dimensionalUse.routing]}};
 const n=planningDraft(s);
 try{applyRegistration(n,{targets:{[targetId]:target}});validateDimensional(n);validateRegistry(n);}catch{return null;}
 return {id,targetId,state:n};
}
export function inspectSpatialStudy(s,actorId,principal,study){
 validate(s);if(!gmNativePractitioner(s,actorId,principal)&&(!authorized(s,principal,actorId)||s.actors[actorId].agency))throw Error('unauthorized');
 const x=spatialStudyPlan(s,actorId,study);if(!x)return {ready:false,reason:'spatial-method-capability'};
 const p=planAction(x.state,{actorId,targetId:x.targetId,intent:'attempt'},principal);
 return p.reason?{ready:false,reason:p.reason}:{ready:true,methodId:x.id,targetId:x.targetId,intent:'attempt',inputs:{spatialStudy:structuredClone(study)},seconds:p.action.seconds,sruCost:p.dimensional.sru,strain:p.dimensional.strain};
}
function planSpatialMethodApplication(s,q,principal){
 const a=q.actorId,id=q.inputs?.spatialMethodApplication,actor=s.actors[a],t=s.targets[q.targetId],method=s.targets[id+'-prove'],bad={reason:'spatial-method-capability'};
 if(!validId(id)||!id.startsWith('original-spatial-')||!actor?.living?.health.hp||!practicalNativeTask(t,x=>ordinarySpatialApplication(x,!!method?.dimensionalUse?.personal))||t.context.actorId!==a||t.location!==actor.location||!method?.dimensionalUse?.routing||method.dimensionalUse.law!==t.dimensionalUse.law||method.dimensionalUse.application!==t.dimensionalUse.application||!spatialMethodProven(s,a,id))return bad;
 const target={...t,dimensionalUse:{...t.dimensionalUse,routing:[...method.dimensionalUse.routing],...(method.dimensionalUse.personal?{personal:method.dimensionalUse.personal}:{})}},planning={...s,targets:{...s.targets,[q.targetId]:target}};
 try{validateDimensional(planning);}catch{return bad;}
 const p=planAction(planning,q,principal);if(p.reason)return p;
 return p.utility||p.support||p.grand||p.patronageEffect||p.sponsorship||p.circlePrize||p.arena?bad:p;
}
export function inspectSpatialMethodApplication(s,actorId,principal,targetId,methodId){
 validate(s);if(!gmNativePractitioner(s,actorId,principal)&&(!authorized(s,principal,actorId)||s.actors[actorId].agency))throw Error('unauthorized');
 if(!validId(targetId)||!validId(methodId))return {ready:false,reason:'spatial-method-capability'};
 const inputs={spatialMethodApplication:methodId},p=planSpatialMethodApplication(s,{actorId,targetId,intent:'attempt',inputs},principal);
 return p.reason?{ready:false,reason:p.reason}:{ready:true,targetId,intent:'attempt',inputs,seconds:p.action.seconds,...accessQuote(p),sruCost:p.dimensional.sru,strain:p.dimensional.strain};
}
// Genesis methods couple independently opened biological structures rather
// than borrowing a spell grammar or spatial lattice.
function validGenesisMethod(x){return record(x)&&Object.keys(x).every(k=>['name','template','node','channel','personal','evolves'].includes(k))&&(!Object.hasOwn(x,'evolves')||x.personal===true&&validId(x.evolves)&&x.evolves.startsWith('original-genesis-'))&&(!Object.hasOwn(x,'personal')||x.personal===true)&&typeof x.name==='string'&&!!x.name.trim()&&x.name.length<=80&&validId(x.template)&&typeof x.node==='string'&&/^cellular-node-[0-9]+$/.test(x.node)&&typeof x.channel==='string'&&/^metabolic-channel-[0-9]+$/.test(x.channel);}
function ordinaryGenesisApplication(t,personal=false){return !!t?.context&&(personal?['perceive','cellular','metamorphic'].includes(t.transmutationUse?.application):t.transmutationUse?.application==='cellular')&&Object.keys(t).every(k=>['location','progress','context','transmutationUse'].includes(k))&&Object.keys(t.transmutationUse).every(k=>['law','application'].includes(k));}
function originalGenesisMethodPlan(s,a,x){
 if(!validGenesisMethod(x)||!s.world)return null;
 const actor=s.actors[a],m=s.transmutation?.[a],source=s.targets[x.template];
 if(!actor?.living?.health.hp||!m||!ordinaryGenesisApplication(source,x.personal===true)||source.context.actorId!==a||source.location!==actor.location||source.progress<1||source.context.uses!==0||source.transmutationUse.law!==m.law||!m.proofs.includes({perceive:'attunement',cellular:'cellular',metamorphic:'metamorphosis'}[source.transmutationUse.application])||![x.node,x.channel].every(k=>m.open.includes(k))||[...source.context.requiresKnowledge,...source.context.successFacts].some(k=>!actor.knowledge.includes(k)))return null;
 const application=source.transmutationUse.application,previous=application==='cellular'?'perceive':application==='metamorphic'?'cellular':null;
 if(application==='metamorphic'&&!x.evolves)return null;
 if(x.evolves&&(!previous||!signatureParent(s,a,x.evolves,'transmutationUse',previous)))return null;
 // Transform the already demonstrated personal coupling into a controlled
 // expression of the actual, separately activated metamorphic form.
 if(application==='metamorphic'){const parent=s.targets[x.evolves+'-prove'].transmutationUse.coupling;if(parent.node!==x.node||parent.channel!==x.channel)return null;}
 const coupling={node:x.node,channel:x.channel},id='original-genesis-'+hash([a,m.law,x.name.trim(),coupling,...(x.personal?['personal',source.transmutationUse.application]:[]),...(x.evolves?['evolves',x.evolves]:[])]).slice(0,32),manual='fact-'+id,proof=manual+'-proven',first=id+'-prove';
 if(actor.knowledge.includes(proof))return null;
 const existing=s.targets[first];
 if(!existing&&Object.entries(s.targets).some(([k,t])=>k.startsWith('original-genesis-')&&k.endsWith('-prove')&&t.context?.actorId===a&&t.transmutationUse?.law===m.law&&t.transmutationUse.application===source.transmutationUse.application&&!!t.transmutationUse.personal===!!x.personal&&t.transmutationUse.coupling?.node===x.node&&t.transmutationUse.coupling?.channel===x.channel))return null;
 const targetId=existing?(existing.context.uses?first:id+'-retry-'+s.revision):first;
 if(s.targets[targetId])return {id,targetId,state:s};
 const target={location:actor.location,progress:0,context:{actorId:a,description:'Demonstrate '+x.name.trim()+(source.transmutationUse.application==='perceive'?' through focused vital perception':source.transmutationUse.application==='metamorphic'?' through active metamorphic regulation':' through controlled cellular manipulation'),dc:Math.max(8,source.context.dc),cost:source.context.cost,seconds:Math.max(8,source.context.seconds),uses:1,requiresKnowledge:[...new Set([...source.context.requiresKnowledge,...source.context.successFacts,manual])],successFacts:[proof]},transmutationUse:{...source.transmutationUse,coupling,...(x.personal?{personal:a}:{})}};
 const n=planningDraft(s);
 try{
  if(!existing){applyRegistration(n,{entities:{[id]:{kind:'manual',name:x.name.trim(),summary:'Personal cellular method devised by '+actor.living.name+'.',links:[{kind:'actor',id:a},...(x.evolves?[{kind:'entity',id:x.evolves}]:[])]}},facts:{[manual]:{entityId:id,text:'Couple '+x.node+' with '+x.channel+'.',kind:'fact',discovery:'narrative'},[proof]:{entityId:id,text:'The cellular coupling has been demonstrated.',kind:'fact',discovery:'resolved'}},targets:{[targetId]:target}});applyReveal(n,{actorId:a,facts:[manual]});}
  else applyRegistration(n,{targets:{[targetId]:target}});
  validateTransmutation(n);validateRegistry(n);
 }catch{return null;}
 return {id,targetId,state:n};
}
export function inspectGenesisMethod(s,actorId,principal,design){
 validate(s);if(!gmNativePractitioner(s,actorId,principal)&&(!authorized(s,principal,actorId)||s.actors[actorId].agency))throw Error('unauthorized');
 const x=originalGenesisMethodPlan(s,actorId,design);if(!x)return {ready:false,reason:'genesis-method-capability'};
 const p=planAction(x.state,{actorId,targetId:x.targetId,intent:'attempt'},principal);
 return p.reason?{ready:false,reason:p.reason}:{ready:true,methodId:x.id,targetId:x.targetId,intent:'attempt',inputs:{genesisMethod:structuredClone(design)},seconds:p.action.seconds,gcuCost:p.transmutation.gcu,metabolicCost:p.transmutation.metabolic,strain:p.transmutation.strain};
}

function validGenesisStudy(x){return record(x)&&Object.keys(x).length===2&&validId(x.method)&&x.method.startsWith('original-genesis-')&&validId(x.template);}
function genesisStudyPlan(s,a,x){
 if(!validGenesisStudy(x))return null;
 const actor=s.actors[a],m=s.transmutation?.[a],source=s.targets[x.template],id=x.method,method=s.targets[id+'-prove'],manual='fact-'+id,proof=manual+'-proven',coupling=method?.transmutationUse?.coupling;
 if(!actor?.living?.health.hp||!m||!coupling||method.transmutationUse.personal||!genesisMethodProven(s,method.context.actorId,id)||!actor.knowledge.includes(manual)||genesisMethodProven(s,a,id)||!ordinaryGenesisApplication(source)||source.context.actorId!==a||source.location!==actor.location||source.progress<1||source.context.uses!==0||source.transmutationUse.law!==m.law||method.transmutationUse.law!==m.law||!m.proofs.includes('cellular')||![coupling.node,coupling.channel].every(k=>m.open.includes(k))||[...source.context.requiresKnowledge,...source.context.successFacts].some(k=>!actor.knowledge.includes(k)))return null;
 const targetId=id+'-learn-'+hash([a,s.revision]).slice(0,20);
 const target={location:actor.location,progress:0,context:{actorId:a,description:'Personally demonstrate the received cellular coupling',dc:Math.max(8,source.context.dc),cost:source.context.cost,seconds:Math.max(8,source.context.seconds),uses:1,requiresKnowledge:[...new Set([...source.context.requiresKnowledge,...source.context.successFacts,manual])],successFacts:[proof]},transmutationUse:{...source.transmutationUse,coupling:{...coupling}}};
 const n=planningDraft(s);
 try{applyRegistration(n,{targets:{[targetId]:target}});validateTransmutation(n);validateRegistry(n);}catch{return null;}
 return {id,targetId,state:n};
}
export function inspectGenesisStudy(s,actorId,principal,study){
 validate(s);if(!gmNativePractitioner(s,actorId,principal)&&(!authorized(s,principal,actorId)||s.actors[actorId].agency))throw Error('unauthorized');
 const x=genesisStudyPlan(s,actorId,study);if(!x)return {ready:false,reason:'genesis-method-capability'};
 const p=planAction(x.state,{actorId,targetId:x.targetId,intent:'attempt'},principal);
 return p.reason?{ready:false,reason:p.reason}:{ready:true,methodId:x.id,targetId:x.targetId,intent:'attempt',inputs:{genesisStudy:structuredClone(study)},seconds:p.action.seconds,gcuCost:p.transmutation.gcu,metabolicCost:p.transmutation.metabolic,strain:p.transmutation.strain};
}
function planGenesisMethodApplication(s,q,principal){
 const a=q.actorId,id=q.inputs?.genesisMethodApplication,actor=s.actors[a],t=s.targets[q.targetId],method=s.targets[id+'-prove'],bad={reason:'genesis-method-capability'};
 if(!validId(id)||!id.startsWith('original-genesis-')||!actor?.living?.health.hp||!practicalNativeTask(t,x=>ordinaryGenesisApplication(x,!!method?.transmutationUse?.personal))||t.context.actorId!==a||t.location!==actor.location||!method?.transmutationUse?.coupling||method.transmutationUse.law!==t.transmutationUse.law||method.transmutationUse.application!==t.transmutationUse.application||!genesisMethodProven(s,a,id))return bad;
 const target={...t,transmutationUse:{...t.transmutationUse,coupling:{...method.transmutationUse.coupling},...(method.transmutationUse.personal?{personal:method.transmutationUse.personal}:{})}},planning={...s,targets:{...s.targets,[q.targetId]:target}};
 try{validateTransmutation(planning);}catch{return bad;}
 const p=planAction(planning,q,principal);if(p.reason)return p;
 return p.utility||p.support||p.grand||p.patronageEffect||p.sponsorship||p.circlePrize||p.arena?bad:p;
}
export function inspectGenesisMethodApplication(s,actorId,principal,targetId,methodId){
 validate(s);if(!gmNativePractitioner(s,actorId,principal)&&(!authorized(s,principal,actorId)||s.actors[actorId].agency))throw Error('unauthorized');
 if(!validId(targetId)||!validId(methodId))return {ready:false,reason:'genesis-method-capability'};
 const inputs={genesisMethodApplication:methodId},p=planGenesisMethodApplication(s,{actorId,targetId,intent:'attempt',inputs},principal);
 return p.reason?{ready:false,reason:p.reason}:{ready:true,targetId,intent:'attempt',inputs,seconds:p.action.seconds,...accessQuote(p),gcuCost:p.transmutation.gcu,metabolicCost:p.transmutation.metabolic,strain:p.transmutation.strain};
}
// A personal sacred manifestation shapes already granted authority. It never
// manufactures a new patron grant, advances Consecration, or targets another actor.
function validMysticMethod(x){return record(x)&&Object.keys(x).length===3&&typeof x.name==='string'&&!!x.name.trim()&&x.name.length<=80&&validId(x.template)&&Number.isSafeInteger(x.focus)&&x.focus>=1&&x.focus<=3;}
function ordinaryMysticApplication(t){return !!t?.context&&t.mysticismUse?.mode==='manifestation'&&Object.keys(t).every(k=>['location','progress','context','mysticismUse'].includes(k))&&Object.keys(t.mysticismUse).every(k=>['law','site','mode'].includes(k));}
function validMysticEvolution(x){return validMysticMethod(x)||record(x)&&Object.keys(x).length===4&&validId(x.evolves)&&validMysticMethod({name:x.name,template:x.template,focus:x.focus});}
function originalMysticMethodPlan(s,a,x){
 if(!validMysticEvolution(x)||!s.world)return null;
 const actor=s.actors[a],m=s.mysticism?.[a],source=s.targets[x.template];
 if(!actor?.living?.health.hp||!m||!ordinaryMysticApplication(source)||source.context.actorId!==a||source.location!==actor.location||source.progress<1||source.context.uses!==0||source.mysticismUse.law!==m.law||!m.proofs.includes('Divine Manifestation')||[...source.context.requiresKnowledge,...source.context.successFacts].some(k=>!actor.knowledge.includes(k)))return null;
 const h=x.evolves?s.history[x.evolves]?.result:null,early=h?.mysticism?.personalBenediction;
 if(x.evolves&&(!h?.success||early?.owner!==a||early.patron!==m.patron||early.site!==source.mysticismUse.site||early.focus!==x.focus))return null;
 const id='original-mystic-'+hash([a,m.law,source.mysticismUse.site,x.name.trim(),x.focus,...(x.evolves?[x.evolves]:[])]).slice(0,32),manual='fact-'+id,proof=manual+'-proven',first=id+'-prove';
 if(actor.knowledge.includes(proof))return null;
 const existing=s.targets[first];
 if(!existing&&Object.entries(s.targets).some(([k,t])=>k.startsWith('original-mystic-')&&k.endsWith('-prove')&&t.context?.actorId===a&&t.mysticismUse?.law===m.law&&t.mysticismUse.site===source.mysticismUse.site&&t.mysticismUse.focus===x.focus))return null;
 const targetId=existing?(existing.context.uses?first:id+'-retry-'+s.revision):first;
 if(s.targets[targetId])return {id,targetId,state:s};
 const target={location:actor.location,progress:0,context:{actorId:a,description:'Demonstrate '+x.name.trim()+' by concentrating an active sacred manifestation',dc:Math.max(8,source.context.dc),cost:source.context.cost,seconds:Math.max(8,source.context.seconds),uses:1,requiresKnowledge:[...new Set([...source.context.requiresKnowledge,...source.context.successFacts,manual])],successFacts:[proof]},mysticismUse:{...source.mysticismUse,focus:x.focus}};
 const n=planningDraft(s);
 try{
  if(!existing){applyRegistration(n,{entities:{[id]:{kind:'manual',name:x.name.trim(),summary:'Personal sacred manifestation devised by '+actor.living.name+'.'+(early?' Evolved from the demonstrated benediction '+early.name+' under the same patron.':''),links:[{kind:'actor',id:a}]}},facts:{[manual]:{entityId:id,text:'Concentrate '+x.focus+' units of sacred charge into an independently granted manifestation.',kind:'fact',discovery:'narrative'},[proof]:{entityId:id,text:'The personal sacred manifestation has been demonstrated.',kind:'fact',discovery:'resolved'}},targets:{[targetId]:target}});applyReveal(n,{actorId:a,facts:[manual]});}
  else applyRegistration(n,{targets:{[targetId]:target}});
  validateMysticism(n);validateRegistry(n);
 }catch{return null;}
 return {id,targetId,state:n};
}
export function inspectMysticMethod(s,actorId,principal,design){
 validate(s);if(!gmNativePractitioner(s,actorId,principal)&&(!authorized(s,principal,actorId)||s.actors[actorId].agency))throw Error('unauthorized');
 const x=originalMysticMethodPlan(s,actorId,design);if(!x)return {ready:false,reason:'mystic-method-capability'};
 const p=planAction(x.state,{actorId,targetId:x.targetId,intent:'attempt'},principal);
 return p.reason?{ready:false,reason:p.reason}:{ready:true,methodId:x.id,targetId:x.targetId,intent:'attempt',inputs:{mysticMethod:structuredClone(design)},seconds:p.action.seconds,chargeCost:p.mysticism.charge};
}
function mysticMethodProven(s,a,id){
 const actor=s.actors[a],proof='fact-'+id+'-proven',method=s.targets[id+'-prove'],focus=method?.mysticismUse?.focus;
 return Number.isSafeInteger(focus)&&!!actor?.knowledge.includes('fact-'+id)&&actor.knowledge.includes(proof)&&Object.entries(s.targets).some(([k,t])=>k.startsWith(id+'-')&&t.context?.actorId===a&&t.progress>0&&t.context.successFacts.includes(proof)&&t.mysticismUse?.law===method.mysticismUse.law&&t.mysticismUse.site===method.mysticismUse.site&&t.mysticismUse.mode==='manifestation'&&t.mysticismUse.focus===focus);
}
function validMysticStudy(x){return record(x)&&Object.keys(x).length===2&&validId(x.method)&&x.method.startsWith('original-mystic-')&&validId(x.template);}
function mysticStudyPlan(s,a,x){
 if(!validMysticStudy(x))return null;
 const actor=s.actors[a],m=s.mysticism?.[a],source=s.targets[x.template],id=x.method,method=s.targets[id+'-prove'],manual='fact-'+id,proof=manual+'-proven',focus=method?.mysticismUse?.focus;
 if(!actor?.living?.health.hp||!m||!Number.isSafeInteger(focus)||!mysticMethodProven(s,method.context.actorId,id)||!actor.knowledge.includes(manual)||mysticMethodProven(s,a,id)||!ordinaryMysticApplication(source)||source.context.actorId!==a||source.location!==actor.location||source.progress<1||source.context.uses!==0||source.mysticismUse.law!==m.law||method.mysticismUse.law!==m.law||source.mysticismUse.site!==method.mysticismUse.site||!m.proofs.includes('Divine Manifestation')||[...source.context.requiresKnowledge,...source.context.successFacts].some(k=>!actor.knowledge.includes(k)))return null;
 const targetId=id+'-learn-'+hash([a,s.revision]).slice(0,20);
 const target={location:actor.location,progress:0,context:{actorId:a,description:'Personally demonstrate the received sacred concentration',dc:Math.max(8,source.context.dc),cost:source.context.cost,seconds:Math.max(8,source.context.seconds),uses:1,requiresKnowledge:[...new Set([...source.context.requiresKnowledge,...source.context.successFacts,manual])],successFacts:[proof]},mysticismUse:{...source.mysticismUse,focus}};
 const n=planningDraft(s);
 try{applyRegistration(n,{targets:{[targetId]:target}});validateMysticism(n);validateRegistry(n);}catch{return null;}
 return {id,targetId,state:n};
}
export function inspectMysticStudy(s,actorId,principal,study){
 validate(s);if(!gmNativePractitioner(s,actorId,principal)&&(!authorized(s,principal,actorId)||s.actors[actorId].agency))throw Error('unauthorized');
 const x=mysticStudyPlan(s,actorId,study);if(!x)return {ready:false,reason:'mystic-method-capability'};
 const p=planAction(x.state,{actorId,targetId:x.targetId,intent:'attempt'},principal);
 return p.reason?{ready:false,reason:p.reason}:{ready:true,methodId:x.id,targetId:x.targetId,intent:'attempt',inputs:{mysticStudy:structuredClone(study)},seconds:p.action.seconds,chargeCost:p.mysticism.charge};
}
function planMysticMethodApplication(s,q,principal){
 const a=q.actorId,id=q.inputs?.mysticMethodApplication,actor=s.actors[a],t=s.targets[q.targetId],method=s.targets[id+'-prove'],bad={reason:'mystic-method-capability'};
 if(!validId(id)||!id.startsWith('original-mystic-')||!actor?.living?.health.hp||!practicalNativeTask(t,x=>ordinaryMysticApplication(x)||x.mysticismUse?.mode==='incarnation'&&Object.keys(x).every(k=>['location','progress','context','mysticismUse'].includes(k))&&Object.keys(x.mysticismUse).every(k=>['law','site','mode'].includes(k)))||t.context.actorId!==a||t.location!==actor.location||!method?.mysticismUse?.focus||method.mysticismUse.law!==t.mysticismUse.law||method.mysticismUse.site!==t.mysticismUse.site||!mysticMethodProven(s,a,id))return bad;
 const target={...t,mysticismUse:{...t.mysticismUse,focus:method.mysticismUse.focus}},planning={...s,targets:{...s.targets,[q.targetId]:target}};
 try{validateMysticism(planning);}catch{return bad;}
 const p=planAction(planning,q,principal);if(p.reason)return p;
 return p.utility||p.support||p.grand||p.patronageEffect||p.sponsorship||p.circlePrize||p.arena?bad:p;
}
export function inspectMysticMethodApplication(s,actorId,principal,targetId,methodId){
 validate(s);if(!gmNativePractitioner(s,actorId,principal)&&(!authorized(s,principal,actorId)||s.actors[actorId].agency))throw Error('unauthorized');
 if(!validId(targetId)||!validId(methodId))return {ready:false,reason:'mystic-method-capability'};
 const inputs={mysticMethodApplication:methodId},p=planMysticMethodApplication(s,{actorId,targetId,intent:'attempt',inputs},principal);
 return p.reason?{ready:false,reason:p.reason}:{ready:true,targetId,intent:'attempt',inputs,seconds:p.action.seconds,...accessQuote(p),chargeCost:p.mysticism.charge};
}
// Cooperative invention has a paid ordinary drafting action followed by a
// separate spirit-owned authorization and native demonstration. No approval
// or proof is issued by registering the draft.
function ordinaryCovenantApplication(t){return !!t?.context&&['cooperative','projection','embodiment'].includes(t.covenantUse?.mode)&&Object.keys(t).every(k=>['location','progress','context','covenantUse'].includes(k))&&Object.keys(t.covenantUse).every(k=>['law','pact','mode'].includes(k));}
function validCovenantDesign(x){
 return validMysticMethod(x)||record(x)&&Object.keys(x).length===4&&((validId(x.source)&&x.source.startsWith('original-covenant-'))||(validId(x.evolves)&&x.evolves.startsWith('original-covenant-')))&&!(Object.hasOwn(x,'source')&&Object.hasOwn(x,'evolves'))&&Object.keys(x).every(k=>['name','template','focus','source','evolves'].includes(k))&&validMysticMethod({name:x.name,template:x.template,focus:x.focus});
}
// Conventional delivery requires its actual attained proof; congenital
// projection may be developed after a real earlier inherited application.
function covenantMethodDelivery(s,a,m,p,b){
 if(!m||!p||!b||!s.actors[b.spirit]?.living?.health.hp)return false;
 const local=s.actors[a].location===s.actors[b.spirit].location;
 const proof={cooperative:'coordination',projection:'projection',embodiment:'embodiment'}[p.mode];
 return (p.mode==='projection'?!local:local)&&(m.proofs.includes(proof)||p.mode==='projection'&&naturalProjection(s,a,s.covenantLaws[m.law],m))&&(p.mode!=='embodiment'||b.state?.embodied);
}
function originalCovenantMethodPlan(s,a,x){
 if(!validCovenantDesign(x)||!s.world)return null;
 const actor=s.actors[a],m=s.covenant?.[a],source=s.targets[x.template],p=source?.covenantUse,b=s.covenantPacts?.[p?.pact];
 if(!actor?.living?.health.hp||!covenantMethodDelivery(s,a,m,p,b)||!ordinaryCovenantApplication(source)||source.context.actorId!==a||source.location!==actor.location||source.progress<1||source.context.uses!==0||p.law!==m.law||b?.initiator!==a||b.state?.status!=='fulfilled'||!b.state.channeled||!b.state.extended||b.state.until<=s.time||[b.fact,...source.context.requiresKnowledge,...source.context.successFacts].some(k=>!actor.knowledge.includes(k)))return null;
 // A transmitted design is an intellectual precedent only. Adapt it
 // to the learner's own demonstrated pact, and earn a separate proof.
 const parent=x.source?s.targets[x.source+'-prove']:null;
 if(x.source&&(!parent||parent.context.actorId===a||parent.covenantUse.law!==p.law||parent.covenantUse.mode!==p.mode||parent.covenantUse.focus!==x.focus||!actor.knowledge.includes('fact-'+x.source)||!covenantMethodProven(s,parent.context.actorId,x.source)))return null;
 const earlier=x.evolves?s.targets[x.evolves+'-prove']:null;
 if(x.evolves&&(!earlier||earlier.context.actorId!==a||earlier.covenantUse.pact!==p.pact||earlier.covenantUse.focus!==x.focus||earlier.covenantUse.mode!==({projection:'cooperative',embodiment:'projection'})[p.mode]||!covenantMethodProven(s,a,x.evolves)))return null;
 const id='original-covenant-'+hash([a,p.law,p.pact,x.name.trim(),x.focus,...(p.mode==='cooperative'?[]:[p.mode]),...(x.source?[x.source]:[]),...(x.evolves?['evolves',x.evolves]:[])]).slice(0,32),manual='fact-'+id,proof=manual+'-proven',first=id+'-prove';
 if(actor.knowledge.includes(proof))return null;
 const existing=s.targets[first],pending=Object.entries(s.targets).find(([k,t])=>k.startsWith(id+'-')&&t.covenantUse?.method===id&&t.context.uses===1);
 if(existing&&pending&&actor.knowledge.includes(manual))return null;
 if(!existing&&Object.entries(s.targets).some(([k,t])=>k.startsWith('original-covenant-')&&k.endsWith('-prove')&&t.context?.actorId===a&&t.covenantUse?.pact===p.pact&&t.covenantUse.mode===p.mode&&t.covenantUse.focus===x.focus))return null;
 const suffix=existing?'-'+s.revision:'',targetId=id+'-draft'+suffix,prototypeId=pending?.[0]??(existing?id+'-retry'+suffix:first),authorizationId=prototypeId+'-authorize';
 const requirements=[...new Set([b.fact,...source.context.requiresKnowledge,...source.context.successFacts,...(x.source?['fact-'+x.source]:[]),...(x.evolves?['fact-'+x.evolves,'fact-'+x.evolves+'-proven']:[])])];
 const draft={location:actor.location,progress:0,context:{actorId:a,description:'Design '+x.name.trim()+' for '+p.mode+' manifestation',dc:8,cost:2,seconds:Math.max(8,source.context.seconds),uses:1,requiresKnowledge:requirements,successFacts:[manual]}};
 const targets={[targetId]:draft};
 if(!pending){
  targets[prototypeId]={location:actor.location,progress:0,context:{actorId:a,description:'Demonstrate '+x.name.trim()+' with independent spirit permission',dc:Math.max(8,source.context.dc),cost:source.context.cost,seconds:Math.max(8,source.context.seconds),uses:1,requiresKnowledge:[...requirements,manual],successFacts:[proof]},covenantUse:{...p,method:id,focus:x.focus}};
  targets[authorizationId]={location:s.actors[b.spirit].location,progress:0,covenant:{law:p.law,kind:p.mode==='projection'?'project-spirit':'authorize-technique',subject:p.pact,target:prototypeId,seconds:4,dc:8}};
 }
 const n=planningDraft(s);
 try{
  const additions={targets};
  if(!existing){additions.entities={[id]:{kind:'manual',name:x.name.trim(),summary:'Cooperative manifestation design by '+actor.living.name+'. Requires independent agreement from '+s.actors[b.spirit].living.name+'.',links:[{kind:'actor',id:a},{kind:'actor',id:b.spirit},...(x.source?[{kind:'entity',id:x.source}]:[]),...(x.evolves?[{kind:'entity',id:x.evolves}]:[])]}};additions.facts={[manual]:{entityId:id,text:'A cooperative concentration of '+x.focus+' investments; each use requires specific spirit consent.',kind:'fact',discovery:'resolved'},[proof]:{entityId:id,text:'The cooperative design has been successfully demonstrated.',kind:'fact',discovery:'resolved'}};}
  applyRegistration(n,additions);validateCovenant(n);validateRegistry(n);
 }catch{return null;}
 return {id,targetId,prototypeId,authorizationId,state:n};
}
export function inspectCovenantMethod(s,actorId,principal,design){
 validate(s);if(!gmNativePractitioner(s,actorId,principal)&&(!authorized(s,principal,actorId)||s.actors[actorId].agency))throw Error('unauthorized');
 const x=originalCovenantMethodPlan(s,actorId,design);if(!x)return {ready:false,reason:'covenant-method-capability'};
 const p=planAction(x.state,{actorId,targetId:x.targetId,intent:'attempt'},principal);
 return p.reason?{ready:false,reason:p.reason}:{ready:true,methodId:x.id,targetId:x.targetId,prototypeId:x.prototypeId,authorizationId:x.authorizationId,intent:'attempt',inputs:{covenantMethod:structuredClone(design)},seconds:p.action.seconds,manaCost:p.action.cost,requiresIndependentPermission:true};
}
// A proven cooperative method is prepared against a genuine unused
// ordinary application. The preparation consumes only the practitioner's
// time and mana; the spirit must independently authorize the exact alias.
function validCovenantReuse(x){return record(x)&&Object.keys(x).length===2&&validId(x.method)&&x.method.startsWith('original-covenant-')&&validId(x.template);}
function covenantReusePlan(s,a,x){
 if(!validCovenantReuse(x))return null;
 const actor=s.actors[a],m=s.covenant?.[a],source=s.targets[x.template],root=s.targets[x.method+'-prove'],p=root?.covenantUse,b=s.covenantPacts?.[p?.pact],manual='fact-'+x.method,proof=manual+'-proven';
 if(!actor?.living?.health.hp||!covenantMethodDelivery(s,a,m,p,b)||!ordinaryCovenantApplication(source)||source.context.actorId!==a||source.location!==actor.location||source.context.uses!==1||!Object.keys(source.context).every(k=>['actorId','description','dc','cost','seconds','uses','requiresKnowledge','minimumAttribute','successFacts'].includes(k))||p?.method!==x.method||root.context.actorId!==a||source.covenantUse.law!==p.law||source.covenantUse.pact!==p.pact||source.covenantUse.mode!==p.mode||b?.initiator!==a||b.state?.status!=='fulfilled'||b.state.until<=s.time||[b.fact,manual,proof,...source.context.requiresKnowledge].some(k=>!actor.knowledge.includes(k))||!Object.entries(s.targets).some(([id,t])=>id.startsWith(x.method+'-')&&t.covenantUse?.method===x.method&&t.context.actorId===a&&t.context.successFacts.includes(proof)&&t.progress>0&&t.context.uses===0))return null;
 const prior=Object.entries(s.targets).find(([id,t])=>t.covenantUse?.source===x.template&&t.context.uses&&s.targets[id+'-prepare']?.progress>0);
 if(prior)return null;
 const applicationId='cooperative-use-'+hash([a,x.method,x.template,s.revision]).slice(0,32),targetId=applicationId+'-prepare',authorizationId=applicationId+'-authorize';
 const requirements=[...new Set([...source.context.requiresKnowledge,manual,proof])];
 const target={...structuredClone(source),context:{...source.context,requiresKnowledge:requirements},covenantUse:{...source.covenantUse,method:x.method,focus:p.focus,source:x.template}};
 const draft={location:actor.location,progress:0,context:{actorId:a,description:'Prepare '+s.world.entities[x.method].name+' for '+source.context.description,dc:1,cost:2,seconds:4,uses:1,requiresKnowledge:requirements,successFacts:[]}};
 const n=planningDraft(s);
 try{applyRegistration(n,{targets:{[applicationId]:target,[targetId]:draft,[authorizationId]:{location:s.actors[b.spirit].location,progress:0,covenant:{law:p.law,kind:p.mode==='projection'?'project-spirit':'authorize-technique',subject:p.pact,target:applicationId,seconds:4,dc:8}}}});validateCovenant(n);validateRegistry(n);}catch{return null;}
 return {state:n,targetId,applicationId,authorizationId};
}
export function inspectCovenantReuse(s,actorId,principal,design){
 validate(s);if(!gmNativePractitioner(s,actorId,principal)&&(!authorized(s,principal,actorId)||s.actors[actorId].agency))throw Error('unauthorized');
 const x=covenantReusePlan(s,actorId,design);if(!x)return {ready:false,reason:'covenant-method-capability'};
 const p=planAction(x.state,{actorId,targetId:x.targetId,intent:'attempt'},principal);
 return p.reason?{ready:false,reason:p.reason}:{ready:true,targetId:x.targetId,applicationId:x.applicationId,authorizationId:x.authorizationId,intent:'attempt',inputs:{covenantReuse:structuredClone(design)},seconds:p.action.seconds,manaCost:p.action.cost,requiresIndependentPermission:true};
}
// Original divine expressions are bound to the god's own earned existence anchor.
function validDivineMethod(x){return record(x)&&Object.keys(x).every(k=>['name','template','shaping','source','evolves'].includes(k))&&typeof x.name==='string'&&!!x.name.trim()&&x.name.length<=80&&validId(x.template)&&Number.isSafeInteger(x.shaping)&&x.shaping>=1&&x.shaping<=3&&(!Object.hasOwn(x,'source')||validId(x.source)&&x.source.startsWith('original-divine-'))&&(!Object.hasOwn(x,'evolves')||validId(x.evolves)&&!Object.hasOwn(x,'source'));}
function ordinaryDivineApplication(t){return !!t?.context&&t.godhoodUse?.mode==='anchor'&&Object.keys(t).every(k=>['location','progress','context','godhoodUse'].includes(k))&&Object.keys(t.godhoodUse).every(k=>['law','domain','mode'].includes(k));}
function originalDivineMethodPlan(s,a,x){
 if(!validDivineMethod(x)||!s.world)return null;
 const actor=s.actors[a],m=s.divineFirmaments?.[a],source=s.targets[x.template];
 if(!actor?.living?.health.hp||!m||!ordinaryDivineApplication(source)||source.context.actorId!==a||source.location!==actor.location||source.progress<1||source.context.uses!==0||source.godhoodUse.law!==m.law||!m.proofs.includes('Established Divinity')||m.domain!==source.godhoodUse.domain||m.anchor?.domain!==m.domain||[...source.context.requiresKnowledge,...source.context.successFacts].some(k=>!actor.knowledge.includes(k)))return null;
 // An offered manuscript describes a shaping investment, never its
 // creator's jurisdiction or permission. A learner proves a new expression
 // under their own actual anchor and the same native law.
 const parent=x.source?s.targets[x.source+'-prove']:null;
 if(x.source&&(!parent?.godhoodUse||parent.context.actorId===a||parent.godhoodUse.law!==m.law||parent.godhoodUse.shaping!==x.shaping||!actor.knowledge.includes('fact-'+x.source)||!divineMethodProven(s,parent.context.actorId,x.source)))return null;
 const h=x.evolves?s.history[x.evolves]?.result:null,early=h?.godhood?.personalResonance;
 if(x.evolves&&(!h?.success||early?.owner!==a||early.investment!==x.shaping||s.divineEssenceSources[early.source]?.law!==m.law))return null;
 const id='original-divine-'+hash([a,m.law,source.godhoodUse.domain,x.name.trim(),x.shaping,...(x.source?[x.source]:[]),...(x.evolves?[x.evolves]:[])]).slice(0,32),manual='fact-'+id,proof=manual+'-proven',first=id+'-prove';
 if(actor.knowledge.includes(proof))return null;
 const existing=s.targets[first];
 if(!existing&&Object.entries(s.targets).some(([k,t])=>k.startsWith('original-divine-')&&k.endsWith('-prove')&&t.context?.actorId===a&&t.godhoodUse?.law===m.law&&t.godhoodUse.domain===source.godhoodUse.domain&&t.godhoodUse.shaping===x.shaping))return null;
 const targetId=existing?(existing.context.uses?first:id+'-retry-'+s.revision):first;
 if(s.targets[targetId])return {id,targetId,state:s};
 const target={location:actor.location,progress:0,context:{actorId:a,description:'Demonstrate '+x.name.trim()+' through an attained existence anchor',dc:Math.max(8,source.context.dc),cost:source.context.cost,seconds:Math.max(8,source.context.seconds),uses:1,requiresKnowledge:[...new Set([...source.context.requiresKnowledge,...source.context.successFacts,manual,...(x.source?['fact-'+x.source]:[])])],successFacts:[proof]},godhoodUse:{...source.godhoodUse,shaping:x.shaping}};
 const n=planningDraft(s);
 try{
  if(!existing){applyRegistration(n,{entities:{[id]:{kind:'manual',name:x.name.trim(),summary:'Personal anchored divine expression devised by '+actor.living.name+'.'+(early?' Evolved from the demonstrated resonance '+early.name+' through an independently attained anchor.':''),links:[{kind:'actor',id:a},...(x.source?[{kind:'entity',id:x.source}]:[])]}},facts:{[manual]:{entityId:id,text:'Shape an owned existence anchor with investment '+x.shaping+'; extra divine essence is required.',kind:'fact',discovery:'narrative'},[proof]:{entityId:id,text:'The personal anchored divine expression has been demonstrated.',kind:'fact',discovery:'resolved'}},targets:{[targetId]:target}});applyReveal(n,{actorId:a,facts:[manual]});}
  else applyRegistration(n,{targets:{[targetId]:target}});
  validateGodhood(n);validateRegistry(n);
 }catch{return null;}
 return {id,targetId,state:n};
}
export function inspectDivineMethod(s,actorId,principal,design){
 validate(s);if(!gmNativePractitioner(s,actorId,principal)&&(!authorized(s,principal,actorId)||s.actors[actorId].agency))throw Error('unauthorized');
 const x=originalDivineMethodPlan(s,actorId,design);if(!x)return {ready:false,reason:'divine-method-capability'};
 const p=planAction(x.state,{actorId,targetId:x.targetId,intent:'attempt'},principal);
 return p.reason?{ready:false,reason:p.reason}:{ready:true,methodId:x.id,targetId:x.targetId,intent:'attempt',inputs:{divineMethod:structuredClone(design)},seconds:p.action.seconds,deuCost:p.godhood.deu};
}

function planDivineMethodApplication(s,q,principal){
 const a=q.actorId,id=q.inputs?.divineMethodApplication,actor=s.actors[a],t=s.targets[q.targetId],method=s.targets[id+'-prove'],bad={reason:'divine-method-capability'};
 if(!validId(id)||!id.startsWith('original-divine-')||!actor?.living?.health.hp||!practicalNativeTask(t,ordinaryDivineApplication)||t.context.actorId!==a||t.location!==actor.location||!method?.godhoodUse?.shaping||method.godhoodUse.law!==t.godhoodUse.law||method.godhoodUse.domain!==t.godhoodUse.domain||!divineMethodProven(s,a,id))return bad;
 const target={...t,godhoodUse:{...t.godhoodUse,shaping:method.godhoodUse.shaping}},planning={...s,targets:{...s.targets,[q.targetId]:target}};
 try{validateGodhood(planning);}catch{return bad;}
 const p=planAction(planning,q,principal);if(p.reason)return p;
 return p.utility||p.support||p.grand||p.patronageEffect||p.sponsorship||p.circlePrize||p.arena?bad:p;
}
export function inspectDivineMethodApplication(s,actorId,principal,targetId,methodId){
 validate(s);if(!gmNativePractitioner(s,actorId,principal)&&(!authorized(s,principal,actorId)||s.actors[actorId].agency))throw Error('unauthorized');
 if(!validId(targetId)||!validId(methodId))return {ready:false,reason:'divine-method-capability'};
 const inputs={divineMethodApplication:methodId},p=planDivineMethodApplication(s,{actorId,targetId,intent:'attempt',inputs},principal);
 return p.reason?{ready:false,reason:p.reason}:{ready:true,targetId,intent:'attempt',inputs,seconds:p.action.seconds,deuCost:p.godhood.deu};
}
// A new inscription design is an actual native pattern and local workpiece.
// Draft, practice, material expenditure, charge and proof remain ordinary
// Runic actions. No fabricated artifact or new invention resource.
function validRunicDesign(x){
 return record(x)&&Object.keys(x).every(k=>['name','glyphs','material','core','host','components','portable','personal','adapted','evolves'].includes(k))&&typeof x.name==='string'&&!!x.name.trim()&&x.name.length<=80&&Array.isArray(x.glyphs)&&x.glyphs.length>=1&&x.glyphs.length<=12&&x.glyphs.every(validId)&&new Set(x.glyphs).size===x.glyphs.length&&validId(x.material)&&(!Object.hasOwn(x,'personal')||x.personal===true&&!x.host)&&(!Object.hasOwn(x,'evolves')||x.personal===true&&validId(x.evolves))&&(!Object.hasOwn(x,'adapted')||x.adapted===true||x.adapted===2)&&(!Object.hasOwn(x,'core')||validId(x.core))&&(!Object.hasOwn(x,'portable')||x.portable===true&&!Object.hasOwn(x,'host')&&(Object.hasOwn(x,'core')||x.personal===true))&&(!Object.hasOwn(x,'host')||record(x.host)&&Object.keys(x.host).length===3&&validId(x.host.item)&&validId(x.host.property)&&Number.isSafeInteger(x.host.minimum)&&x.host.minimum>0);
}
function originalRunicPlan(s,a,x){
 if(!validRunicDesign(x)||!s.world||!s.actors[a]?.living?.health.hp)return null;
 const actor=s.actors[a],m=s.runic?.[a],design=originalRunicPattern(s,a,x);if(!design)return null;
 const {pattern,applications,charge}=design;
 if(x.evolves&&!s.world.entities[x.evolves])return null;
 if(s.goods?.items[pattern.material]?.kind!=='material'||pattern.core&&!['core','material'].includes(s.goods?.items[pattern.core]?.kind))return null;
 if(x.host&&(m.order<6||!hostSound(s,a,{host:x.host})))return null;
 if(x.portable&&!(m.order>=6&&pattern.core)&&!personalPortableRunic(s,a,s.runicLaws[m.law],m,pattern))return null;
 // The grammar is still native; the workpiece can specify compatible measured lots.
 const components=Object.hasOwn(x,'components')?x.components:undefined;
 if(Object.hasOwn(x,'components')&&(!record(components)||!validInscriptionMaterials({...s,runicPatterns:{preview:pattern}},{pattern:'preview',components})))return null;
 const materialIdentity=components?['components',...['substrate','core'].filter(k=>Object.hasOwn(components,k)).map(k=>{const b=components[k];return [k,b.item,b.quantity,b.unit,Object.entries(b.properties).sort(([a],[b])=>a.localeCompare(b))];})]:[];
 const id='original-pattern-'+hash([a,pattern.law,pattern.name,pattern.glyphs,pattern.material,pattern.core??null,...(x.host?['host',x.host.item,x.host.property,x.host.minimum]:x.portable?['portable']:[]),...materialIdentity,...(x.personal?['personal']:[]),...(x.adapted?['adapted',x.adapted]:[]),...(x.evolves?['evolves',x.evolves]:[])]).slice(0,32),site=id+'-site',manual='fact-'+id,targetId=id+'-draft';
 if(s.runicPatterns?.[id])return actor.knowledge.includes(manual)&&s.targets[targetId]?{id,site,targetId,state:s}:null;
 if(Object.entries(s.runicPatterns??{}).some(([k,p])=>p.law===m.law&&(Object.hasOwn(m.patterns,k)||p.manual&&actor.knowledge.includes(p.manual))&&p.material===pattern.material&&p.core===pattern.core&&p.personal===pattern.personal&&p.adapted===pattern.adapted&&JSON.stringify([...p.glyphs].sort())===JSON.stringify([...pattern.glyphs].sort())))return null;
 const n=planningDraft(s),targets={},location=actor.location;
 pattern.manual=manual;
 const native=(kind,subject,extra={})=>({location,progress:0,runic:{law:m.law,kind,subject,seconds:8,dc:8,...extra}});
 targets[targetId]=native('draft-pattern',id);targets[id+'-practice']=native('practice-pattern',id);
 targets[id+'-inscribe']=native('inscribe',site);
 if(x.personal&&s.runicLaws[m.law].refinementLaw)targets[id+'-calibrate']=native('calibrate-artifact',site);
 if(charge)targets[id+'-charge']=native('charge-core',site,{amount:charge});
 // Each actual root application is separately demonstrated on the local
 // workpiece, not a claim of new remote targets or unlimited utility.
 for(let i=0;i<applications.length;i++)targets[id+'-use-'+i]={location,progress:0,context:{actorId:a,description:'Demonstrate '+applications[i]+' using '+pattern.name,dc:8,cost:0,seconds:2,uses:1,requiresKnowledge:[manual],successFacts:[]},runicUse:{site,application:applications[i]}};
 try{
  applyRegistration(n,{entities:{[id]:{kind:'manual',name:pattern.name,summary:'Original Runic design by '+actor.living.name+'.',links:[{kind:'actor',id:a},...(x.evolves?[{kind:'entity',id:x.evolves}]:[])]},[site]:{kind:'object',name:pattern.name+' workpiece',summary:'Local inscription workpiece; not yet constructed.',links:[]}},facts:{[manual]:{entityId:id,kind:'fact',discovery:'narrative',text:'Original pattern '+pattern.name+': '+pattern.glyphs.join(', ')+'.'}},runicPatterns:{[id]:pattern},runicSites:{[site]:{location,pattern:id,...(x.host?{portable:true,host:structuredClone(x.host)}:x.portable?{portable:true}:{}),...(components?{components:structuredClone(components)}:{})}},targets});
  applyReveal(n,{actorId:a,facts:[manual]});validateRunic(n);validateRegistry(n);
 }catch{return null;}
 return {id,site,targetId,state:n};
}
export function inspectOriginalRunic(s,actorId,principal,design){
 validate(s);if(!gmNativePractitioner(s,actorId,principal)&&(!authorized(s,principal,actorId)||s.actors[actorId].agency))throw Error('unauthorized');
 const x=originalRunicPlan(s,actorId,design);if(!x)return {ready:false,reason:'pattern-design-capability'};
 const p=planAction(x.state,{actorId,targetId:x.targetId,intent:'cultivate-runic'},principal);
 return p.reason?{ready:false,reason:p.reason}:{ready:true,patternId:x.id,siteId:x.site,targetId:x.targetId,intent:'cultivate-runic',inputs:{runicDesign:structuredClone(design)},seconds:p.action.seconds,manaCost:p.action.cost};
}
// A manuscript offer and its independent reading are ordinary contextual
// actions. Neither knowledge nor a woven/proven circuit is transferred on
// the teacher's action. Only a proven, known original may be offered.
function validFormulaShare(x){return record(x)&&Object.keys(x).length===2&&validId(x.recipient)&&(validId(x.spell)||validId(x.pattern)||validId(x.technique)||validId(x.method));}
function formulaSharePlan(s,a,x){
 if(!validFormulaShare(x)||x.recipient===a)return null;
 const divine=Object.hasOwn(x,'method')&&x.method.startsWith('original-divine-'),cooperative=Object.hasOwn(x,'method')&&x.method.startsWith('original-covenant-'),mystic=Object.hasOwn(x,'method')&&x.method.startsWith('original-mystic-'),genesis=Object.hasOwn(x,'method')&&x.method.startsWith('original-genesis-'),spatial=Object.hasOwn(x,'method')&&x.method.startsWith('original-spatial-'),soul=Object.hasOwn(x,'method')&&!spatial&&!genesis&&!mystic&&!cooperative&&!divine,martial=Object.hasOwn(x,'technique'),runic=Object.hasOwn(x,'pattern'),subject=soul||spatial||genesis||mystic||cooperative||divine?x.method:martial?x.technique:runic?x.pattern:x.spell;
 if(!subject.startsWith(divine?'original-divine-':cooperative?'original-covenant-':mystic?'original-mystic-':genesis?'original-genesis-':spatial?'original-spatial-':soul?'original-soul-':martial?'original-technique-':runic?'original-pattern-':'original-spell-'))return null;
 const teacher=s.actors[a],learner=s.actors[x.recipient],spell=soul||spatial||genesis||mystic||cooperative||divine?s.world?.entities[subject]:martial?s.martialTechniques?.[subject]:runic?s.runicPatterns?.[subject]:s.arcaneSpells?.[subject],manual=soul||spatial||genesis||mystic||cooperative||divine?'fact-'+subject:martial?spell?.knowledge:spell?.manual;
 const proven=divine?divineMethodProven(s,a,subject):cooperative?covenantMethodProven(s,a,subject):mystic?mysticMethodProven(s,a,subject):genesis?genesisMethodProven(s,a,subject):spatial?spatialMethodProven(s,a,subject):soul?!!s.targets[subject+'-prove']&&soulMethodProven(s,a,subject):martial?s.martial?.[a]?.depth?.techniques[subject]?.proven:runic?Object.entries(s.runicArtifacts??{}).some(([site,v])=>s.runicSites[site]?.pattern===subject&&(v.creator??v.owner)===a&&v.proven):s.arcane?.[a]?.spells?.[subject]?.proven;
 if(martial&&spell?.personalBlade||runic&&spell?.personal||soul&&s.targets[subject+'-prove']?.soulAccess?.personal||spatial&&s.targets[subject+'-prove']?.dimensionalUse?.personal||genesis&&s.targets[subject+'-prove']?.transmutationUse?.personal)return null;
 if(!teacher?.living?.health.hp||!learner?.living?.health.hp||teacher.location!==learner.location||!manual||!teacher.knowledge.includes(manual)||!proven||learner.knowledge.includes(manual))return null;
 // Require an already disclosed local actor, rather than probing hidden IDs.
 const disclosed=teacher.controller===learner.controller&&!teacher.agency&&!learner.agency||Object.values(s.targets).some(t=>t.location===teacher.location&&!t.secret&&(t.social?.npc===x.recipient||t.context?.actorId===a&&t.combat?.opponent===x.recipient&&t.context.requiresKnowledge.every(k=>teacher.knowledge.includes(k))))||teacher.knowledge.some(k=>s.world?.entities[s.world.facts[k]?.entityId]?.links.some(z=>z.kind==='actor'&&z.id===x.recipient));
 if(!disclosed)return null;
 const key=hash([a,x.recipient,subject,teacher.location]).slice(0,32),readId='formula-read-'+key,id='formula-share-'+key;
 if(s.targets[readId]||s.targets[id])return null;
 const context=(actorId,description,seconds,requiresKnowledge,successFacts)=>({actorId,description,dc:1,cost:0,seconds,uses:1,requiresKnowledge,successFacts});
 return {id,readId,target:{location:teacher.location,progress:0,context:context(a,'Prepare a manuscript of '+spell.name,20,[manual],[])},readTarget:{location:teacher.location,progress:0,context:context(x.recipient,divine?'Study the offered anchored divine expression':cooperative?'Study the offered cooperative concentration':mystic?'Study the offered sacred concentration':genesis?'Study the offered cellular coupling':spatial?'Study the offered spatial routing':soul?'Study the offered Soul method':martial?'Study the offered Martial manual':runic?'Study the offered inscription design':'Study the offered formula manuscript',12,[],[manual])}};
}
export function inspectFormulaShare(s,actorId,principal,share){
 validate(s);if(!gmNativePractitioner(s,actorId,principal)&&(!authorized(s,principal,actorId)||s.actors[actorId].agency))throw Error('unauthorized');
 const x=formulaSharePlan(s,actorId,share);if(!x)return {ready:false,reason:'formula-share-capability'};
 const planning={...s,targets:{...s.targets,[x.id]:x.target}},p=planAction(planning,{actorId,targetId:x.id,intent:'attempt'},principal);
 return p.reason?{ready:false,reason:p.reason}:{ready:true,targetId:x.id,intent:'attempt',inputs:{formulaShare:structuredClone(share)},seconds:p.action.seconds};
}
function availableFormulaOffer(s,actorId,targetId,t){
 const actor=s.actors[actorId];
 return targetId.startsWith('formula-read-')&&t?.context?.actorId===actorId&&t.location===actor.location&&!Object.hasOwn(t,'secret')&&t.context.uses>0&&t.context.successFacts.some(k=>!actor.knowledge.includes(k));
}
export function inspectFormulaOffers(s,actorId,principal){
 validate(s);if(!gmNativePractitioner(s,actorId,principal)&&(!authorized(s,principal,actorId)||s.actors[actorId].agency))throw Error('unauthorized');
 const options=[];
 for(const [targetId,t] of Object.entries(s.targets)){
  if(!availableFormulaOffer(s,actorId,targetId,t))continue;
  const p=planAction(s,{actorId,targetId,intent:'attempt'},principal);
  if(!p.reason)options.push({targetId,intent:'attempt',description:t.context.description,seconds:p.action.seconds});
 }
 return options;
}
// Use a different personally mastered formula for an established local
// noncombat application. The original target owns the difficulty, effects
// and finite use; no duplicate quest, permission or learned fact is minted.
// Practical substitution changes only the native method, never the
// task's physical requirements, hazard, result facts or ownership.
// Invention templates remain ordinary nonhazardous demonstrations.
// A commission can use an ordinary equivalent delivery without changing
 // its owner, duration requirements, credentials, funding or opportunity.
 // Do not extend the personal manifestation/composition planners here.
 function practicalCommission(t,key){
  if(!t?.context?.actorId||!t.context.reward||!t.opportunity||t.secret||t.physical)return false;
  return Object.keys(t).every(k=>['location','progress','context','opportunity','affiliation',key].includes(k));
 }
 function practicalNativeTask(t,ordinary){
 if(!t||Object.hasOwn(t,'secret')||t.physical?.feat)return false;
 const {physical,...task}=t;return ordinary(task);
}
// A manifestation is a way to perform an existing task, not another
// task or a new source of permissions. Keep the legacy spell-id input.
const validSpellApplication=x=>validId(x)||record(x)&&validId(x.spell)&&(
 ['release','domain','world'].includes(x.manifestation)&&Object.keys(x).every(k=>['spell','manifestation','relay'].includes(k))&&(!Object.hasOwn(x,'relay')||x.manifestation==='release'&&Number.isInteger(x.relay)&&x.relay>=0&&x.relay<=5)||
 Object.keys(x).every(k=>['spell','projection','outlet'].includes(k))&&(x.projection===true||validId(x.projection))&&(!Object.hasOwn(x,'outlet')||x.outlet===1)
);
const applicationSpell=x=>typeof x==='string'?x:x.spell;
function spellApplicationMethods(s,a,id){
 const m=s.arcane?.[a],options=[id];
 for(const manifestation of ['release','domain','world']){
  const v=manifestation==='world'?m?.apex?.world:m?.advanced?.[manifestation],records=manifestation==='world'?m?.apex?.personalWorlds:manifestation==='release'?m?.advanced?.personalReleases:m?.advanced?.personalDomains,x=records?.[v?.signature];
  if(x&&v.until>s.time&&(v.signature===id||x.secondary===id||x.applications?.includes(id))){
   options.push({spell:id,manifestation});
   if(manifestation==='release'&&x.mode==='relay')for(let relay=0;relay<x.anchors.length;relay++)if(!v.disabledOutlets?.includes(relay))options.push({spell:id,manifestation,relay});
  }
 }
 for(const v of activeSustainedCircuits(s,a,m??{})){
  const x=m?.middle?.personalProjections?.[v.spell];
  if(!v.projection||!x||v.spell!==id&&!Object.hasOwn(x.applications??{},id))continue;
  const choice={spell:id,projection:v.spell===id?true:v.spell};options.push(choice);if(v.echo)options.push({...choice,outlet:1});
 }
 return options;
}
function planSpellApplication(s,q,principal){
 const selection=q.inputs?.spellApplication;
 if(!validSpellApplication(selection))return {reason:'spell-application-capability'};
 const a=q.actorId,spell=applicationSpell(selection),actor=s.actors[a],t=s.targets[q.targetId],m=s.arcane?.[a],p=s.arcaneSpells?.[spell],bad={reason:'spell-application-capability'};
 if(!validId(spell)||!actor?.living?.health.hp||!t?.context||t.context.actorId!==a||t.location!==actor.location||!t.arcaneUse||!(practicalNativeTask(t,x=>Object.keys(x).every(k=>['location','progress','context','arcaneUse'].includes(k)))||practicalCommission(t,'arcaneUse')&&typeof selection==='string'&&!p?.sustained)||!Object.keys(t.arcaneUse).every(k=>['spell','application','manifestation','point'].includes(k))||s.arcaneSpells[t.arcaneUse.spell]?.sustained&&!p?.sustained||p?.law!==m?.law||!m?.spells?.[spell]?.proven||t.context.requiresKnowledge.some(k=>!actor.knowledge.includes(k)))return bad;
 const manifestation=typeof selection==='string'?undefined:selection.manifestation,projection=typeof selection==='string'?undefined:selection.projection,relay=typeof selection==='string'?undefined:selection.relay,outlet=typeof selection==='string'?undefined:selection.outlet;
 if((projection||relay!==undefined)&&(!t.arcaneUse.point||t.physical||projection&&t.arcaneUse.manifestation))return bad;
 // An authored manifestation requirement is not optional. A chosen
 // personal mode may supplement an ordinary disclosed task only.
 if(manifestation){
  if(t.arcaneUse.manifestation&&t.arcaneUse.manifestation!==manifestation||!t.context.requiresKnowledge.length||t.physical)return bad;
  const v=manifestation==='world'?m.apex?.world:m.advanced?.[manifestation],records=manifestation==='world'?m.apex?.personalWorlds:manifestation==='release'?m.advanced?.personalReleases:m.advanced?.personalDomains;
  if(!v?.signature||!records?.[v.signature])return bad;
 }
 const target={...t,context:{...t.context,seconds:Math.max(t.context.seconds,p.seconds)},arcaneUse:{...t.arcaneUse,spell,...(manifestation?{manifestation}:{}),...(projection?{projection}:{}),...(relay!==undefined?{relay}:{}),...(outlet!==undefined?{outlet}:{})}};
 const planning={...s,targets:{...s.targets,[q.targetId]:target}};
 try{validateArcane(planning);}catch{return bad;}
 const planned=planAction(planning,q,principal);
 if(planned.reason)return planned;
 // Public utility, granted authority and grand formations can have
 // permissions tied to the original application. Leave those native routes
 // unchanged rather than accidentally replacing a promised performance.
 return planned.utility||planned.support||planned.grand||planned.patronageEffect||planned.sponsorship||planned.circlePrize||planned.arena?bad:planned;
}
export function inspectSpellApplication(s,actorId,principal,targetId,spell){
 validate(s);if(!gmNativePractitioner(s,actorId,principal)&&(!authorized(s,principal,actorId)||s.actors[actorId].agency))throw Error('unauthorized');
 if(!validId(targetId)||!validSpellApplication(spell))return {ready:false,reason:'spell-application-capability'};
 const inputs={spellApplication:spell},p=planSpellApplication(s,{actorId,targetId,intent:'attempt',inputs},principal);
 return p.reason?{ready:false,reason:p.reason}:{ready:true,targetId,intent:'attempt',inputs,seconds:p.action.seconds,manaCost:p.action.cost,
  ...accessQuote(p)};
}
// Discover ordinary local applications only when the actor has the contextual
// knowledge and the chosen spell is personally proven. Reuse the exact same
// planner as explicit application inspection and resolution.
export function inspectSpellApplications(s,actorId,principal){
 validate(s);if(!gmNativePractitioner(s,actorId,principal)&&(!authorized(s,principal,actorId)||s.actors[actorId].agency))throw Error('unauthorized');
 const actor=s.actors[actorId],options=[];
 const spells=Object.entries(s.arcane?.[actorId]?.spells??{}).filter(([,v])=>v.proven).map(([id])=>id);
 for(const [targetId,t] of Object.entries(s.targets)){
  if(Object.hasOwn(t,'secret')||!t.arcaneUse||t.context?.actorId!==actorId||t.location!==actor.location||!t.context.uses||!t.context.requiresKnowledge.length||!t.context.requiresKnowledge.every(k=>actor.knowledge.includes(k)))continue;
  for(const spell of spells)for(const selection of spellApplicationMethods(s,actorId,spell)){
   if(typeof selection!=='string'&&selection.manifestation&&t.arcaneUse.manifestation===selection.manifestation&&selection.relay===undefined)continue;
   const inputs={spellApplication:selection},p=planSpellApplication(s,{actorId,targetId,intent:'attempt',inputs},principal);
   if(p.reason)continue;
   options.push({targetId,intent:'attempt',inputs,description:t.context.description,spell:s.arcaneSpells[spell].name,application:t.arcaneUse.application,seconds:p.action.seconds,manaCost:p.action.cost,...(typeof selection!=='string'?{...(selection.manifestation?{manifestation:selection.manifestation}:{}),...(selection.projection?{projection:selection.projection}:{}),...(selection.relay!==undefined?{relay:selection.relay}:{}),...(selection.outlet!==undefined?{outlet:selection.outlet}:{})}:{})});
  }
 }
 return {revision:s.revision,time:s.time,options};
}
// A personally proven technique can perform a compatible known ordinary
// application without duplicating its registered mission or success fact.
function planTechniqueApplication(s,q,principal){
 const a=q.actorId,id=q.inputs?.techniqueApplication,actor=s.actors[a],t=s.targets[q.targetId],m=s.martial?.[a],tech=s.martialTechniques?.[id],bad={reason:'technique-application-capability'};
 if(!validId(id)||!actor?.living?.health.hp||!t?.context||t.context.actorId!==a||t.location!==actor.location||!t.martialUse||!(practicalNativeTask(t,x=>Object.keys(x).every(k=>['location','progress','context','martialUse'].includes(k)))||practicalCommission(t,'martialUse')&&!tech?.personalBlade)||!m?.depth?.techniques[id]?.proven||tech?.law!==m.law||tech.law!==t.martialUse.law||!tech.applications.includes(t.martialUse.application)||tech.knowledge&&!actor.knowledge.includes(tech.knowledge)||t.context.requiresKnowledge.some(k=>!actor.knowledge.includes(k)))return bad;
 const target={...t,martialUse:{...t.martialUse,technique:id}},planning={...s,targets:{...s.targets,[q.targetId]:target}};
 try{validateMartial(planning);}catch{return bad;}
 const planned=planAction(planning,q,principal);
 if(planned.reason)return planned;
 return planned.utility||planned.support||planned.grand||planned.patronageEffect||planned.sponsorship||planned.circlePrize||planned.arena?bad:planned;
}
export function inspectTechniqueApplication(s,actorId,principal,targetId,techniqueId){
 validate(s);const npc=gmAuthorized(s,principal)&&s.actors[actorId]?.controller==='world'&&!!s.actors[actorId].agency;
 if(!npc&&(!authorized(s,principal,actorId)||s.actors[actorId].agency))throw Error('unauthorized');
 if(!validId(targetId)||!validId(techniqueId))return {ready:false,reason:'technique-application-capability'};
 const inputs={techniqueApplication:techniqueId},p=planTechniqueApplication(s,{actorId,targetId,intent:'attempt',inputs},principal);
 return p.reason?{ready:false,reason:p.reason}:{ready:true,targetId,intent:'attempt',inputs,seconds:p.action.seconds,...accessQuote(p),manaCost:p.action.cost,vitalCost:p.technique.cost};
}
// A proven, actually held inscription may substitute for the original
// direct application, not for its mission, site access, or required facts.
function planRunicApplication(s,q,principal){
 const a=q.actorId,id=q.inputs?.runicApplication,actor=s.actors[a],t=s.targets[q.targetId],site=s.runicSites?.[id],v=s.runicArtifacts?.[id],p=site&&s.runicPatterns[site.pattern],bad={reason:'runic-application-capability'};
 if(!validId(id)||!actor?.living?.health.hp||!t?.context||t.context.actorId!==a||t.location!==actor.location||!t.runicUse||t.secret||!(practicalNativeTask(t,x=>Object.keys(x).every(k=>['location','progress','context','runicUse'].includes(k)))||practicalCommission(t,'runicUse')&&!site?.host)||!Object.keys(t.runicUse).every(k=>['site','application','network'].includes(k))||!site||site.host&&t.runicUse.network||!p||!v?.proven||v.owner!==a||!site.portable&&site.location!==t.location||p.manual&&!actor.knowledge.includes(p.manual)||t.context.requiresKnowledge.some(k=>!actor.knowledge.includes(k)))return bad;
 const target={...t,runicUse:{...t.runicUse,site:id}},planning={...s,targets:{...s.targets,[q.targetId]:target}};
 try{validateRunic(planning);}catch{return bad;}
 const planned=planAction(planning,q,principal);
 if(planned.reason)return planned;
 return planned.utility||planned.support||planned.grand||planned.patronageEffect||planned.sponsorship||planned.circlePrize||planned.arena?bad:planned;
}
export function inspectRunicApplication(s,actorId,principal,targetId,siteId){
 validate(s);if(!gmNativePractitioner(s,actorId,principal)&&(!authorized(s,principal,actorId)||s.actors[actorId].agency))throw Error('unauthorized');
 if(!validId(targetId)||!validId(siteId))return {ready:false,reason:'runic-application-capability'};
 const inputs={runicApplication:siteId},p=planRunicApplication(s,{actorId,targetId,intent:'attempt',inputs},principal);
 return p.reason?{ready:false,reason:p.reason}:{ready:true,targetId,intent:'attempt',inputs,seconds:p.action.seconds,...accessQuote(p),manaCost:p.action.cost,chargeCost:p.runicUse.charge,integrityCost:p.runicUse.wear,...(p.runicUse.latticeSupply?{latticeSupply:{...p.runicUse.latticeSupply,wear:1}}:{})};
}
// A practitioner can discover personally mastered local alternatives without
// knowing a hidden target or guessing an internal method identifier. Every
// candidate still goes through the specific native planner and native costs.
export function inspectNativeApplications(s,actorId,principal){
 validate(s);if(!gmNativePractitioner(s,actorId,principal)&&(!authorized(s,principal,actorId)||s.actors[actorId].agency))throw Error('unauthorized');
 const actor=s.actors[actorId],known=new Set(actor.knowledge),options=[];
 const manuals=prefix=>actor.knowledge.filter(k=>k.startsWith('fact-original-'+prefix+'-')&&k.endsWith('-proven')).map(k=>k.slice(5,-7));
 const definitions=[
  ['arcane','arcaneUse','spellApplication',Object.entries(s.arcane?.[actorId]?.spells??{}).filter(([,v])=>v.proven).map(([id])=>id),planSpellApplication,id=>s.arcaneSpells[id].name,p=>({manaCost:p.action.cost})],
  ['martial','martialUse','techniqueApplication',Object.entries(s.martial?.[actorId]?.depth?.techniques??{}).filter(([,v])=>v.proven).map(([id])=>id),planTechniqueApplication,id=>s.martialTechniques[id].name,p=>({manaCost:p.action.cost,vitalCost:p.technique.cost})],
  ['runic','runicUse','runicApplication',Object.entries(s.runicArtifacts??{}).filter(([,v])=>v.proven&&v.owner===actorId).map(([id])=>id),planRunicApplication,id=>s.runicPatterns[s.runicSites[id].pattern].name,p=>({manaCost:p.action.cost,chargeCost:p.runicUse.charge,integrityCost:p.runicUse.wear,...(p.runicUse.latticeSupply?{latticeSupply:{...p.runicUse.latticeSupply,wear:1}}:{})})],
  ['soul','soulAccess','soulMethodApplication',manuals('soul'),planSoulMethodApplication,id=>s.world?.entities?.[id]?.name??id,p=>({suCost:p.soulAccess.su})],
  ['dimensional','dimensionalUse','spatialMethodApplication',manuals('spatial'),planSpatialMethodApplication,id=>s.world?.entities?.[id]?.name??id,p=>({sruCost:p.dimensional.sru,strain:p.dimensional.strain})],
  ['transmutation','transmutationUse','genesisMethodApplication',manuals('genesis'),planGenesisMethodApplication,id=>s.world?.entities?.[id]?.name??id,p=>({gcuCost:p.transmutation.gcu,metabolicCost:p.transmutation.metabolic,strain:p.transmutation.strain})],
  ['mysticism','mysticismUse','mysticMethodApplication',manuals('mystic'),planMysticMethodApplication,id=>s.world?.entities?.[id]?.name??id,p=>({chargeCost:p.mysticism.charge})],
  ['godhood','godhoodUse','divineMethodApplication',manuals('divine'),planDivineMethodApplication,id=>s.world?.entities?.[id]?.name??id,p=>({deuCost:p.godhood.deu})]
 ];
 for(const [targetId,t] of Object.entries(s.targets)){
  if(Object.hasOwn(t,'secret')||t.context?.actorId!==actorId||!t.context.uses||t.context.requiresKnowledge.some(k=>!known.has(k)))continue;
   // An active astral form can perceive an already known remote task; the
   // Soul planner still validates the specific form, reach and expenditure.
   if(t.location!==actor.location&&!remoteSoulAction(s,{actorId,intent:'attempt'},t))continue;
  // Exclude undisclosed, unmarked opportunities. A plain context with no
  // prerequisite is discoverable only if it actually has a local observation.
  if(!t.context.requiresKnowledge.length&&!t.context.successFacts.length)continue;
  if(localArtTask(t)){
   const p=planAction(s,{actorId,targetId,intent:'attempt'},principal);
   if(!p.reason){
    const source=p.context.manifestationAccess;
    options.push({discipline:source.discipline,targetId,intent:'attempt',name:source.name,description:t.context.description,
     seconds:p.action.seconds,manaCost:p.action.cost,...accessQuote(p)});
   }
   continue;
  }
  // Covenant alternatives are proposals, not immediately executable uses.
  // Reuse the paid preparation planner; the spirit still owns the grant.
  if(t.location===actor.location&&ordinaryCovenantApplication(t)){
   for(const method of manuals('covenant')){
    const design={method,template:targetId},x=covenantReusePlan(s,actorId,design);
    if(!x)continue;
    const inputs={covenantReuse:design},p=planAction(x.state,{actorId,targetId:x.targetId,intent:'attempt',inputs},principal);
    if(p.reason)continue;
    options.push({discipline:'covenant',targetId:x.targetId,sourceTargetId:targetId,applicationId:x.applicationId,authorizationId:x.authorizationId,intent:'attempt',inputs,name:s.world.entities[method].name,description:t.context.description,seconds:p.action.seconds,manaCost:p.action.cost,requiresIndependentPermission:true});
   }
  }
  for(const [discipline,key,input,ids,plan,name,cost] of definitions){
   if(!t[key]||t.location!==actor.location&&discipline!=='soul')continue;
   for(const id of ids)for(const selection of discipline==='arcane'?spellApplicationMethods(s,actorId,id):[id]){
    if(discipline==='arcane'&&typeof selection!=='string'&&selection.manifestation&&t.arcaneUse.manifestation===selection.manifestation&&selection.relay===undefined)continue;
    const inputs={[input]:selection},p=plan(s,{actorId,targetId,intent:'attempt',inputs},principal);
    if(p.reason)continue;
    options.push({discipline,targetId,intent:'attempt',inputs,name:name(id)??id,description:t.context.description,seconds:p.action.seconds,...cost(p),...accessQuote(p),...(discipline==='arcane'&&typeof selection!=='string'?{...(selection.manifestation?{manifestation:selection.manifestation}:{}),...(selection.projection?{projection:selection.projection}:{}),...(selection.relay!==undefined?{relay:selection.relay}:{}),...(selection.outlet!==undefined?{outlet:selection.outlet}:{})}:{})});
   }
  }
 }
 return {revision:s.revision,time:s.time,options};
}
const areaOpponents=x=>Array.isArray(x)&&x.length>=2&&x.length<=12&&x.every(validId)&&new Set(x).size===x.length;
function validCovenantCombat(x){
 if(record(x)&&Object.hasOwn(x,'imbue')){
  const {imbue,style,followUp,...base}=x;
  if(Object.hasOwn(x,'followUp')&&(!combinationMode(followUp)||base.investment!==1||
     base.tempo!==(followUp==='finish'?'committed':'quick')))return false;
  return carrierChoice(imbue)&&(!Object.hasOwn(x,'style')||styleReference(style))&&
   ['cooperative','embodiment'].includes(base.mode)&&validId(base.opponent)&&
   !['outputCap','bodily','opponents','allocation','replace'].some(k=>Object.hasOwn(base,k))&&validCovenantCombat(base);
 }
 if(record(x)&&Object.hasOwn(x,'replace')&&!Object.hasOwn(x,'allocation')){const {replace,...base}=x;return replace===true&&!['opponent','opponents','tempo','outputCap','bodily'].some(k=>Object.hasOwn(base,k))&&validCovenantCombat(base);}if(record(x)&&Object.hasOwn(x,'opponents')){const {opponents,...single}=x;return x.mode==='network'&&!Object.hasOwn(x,'opponent')&&areaOpponents(opponents)&&(!Object.hasOwn(x,'outputCap')||Number.isSafeInteger(x.outputCap)&&x.outputCap>=opponents.length)&&['committed','heavy'].includes(x.tempo)&&validCovenantCombat({...single,opponent:opponents[0]});}if(record(x)&&x.mode==='network'&&Object.hasOwn(x,'allocation'))return Object.keys(x).every(k=>['network','mode','investment','allocation','replace'].includes(k))&&(!Object.hasOwn(x,'replace')||x.replace===true)&&validId(x.network)&&x.investment===1&&record(x.allocation)&&Object.keys(x.allocation).length===3&&['balanced','offense','defense'].includes(x.allocation.focus)&&Number.isSafeInteger(x.allocation.output)&&x.allocation.output>=1&&x.allocation.output<=4&&Number.isSafeInteger(x.allocation.seconds)&&x.allocation.seconds>=12&&x.allocation.seconds<=108&&x.allocation.seconds%12===0;if(record(x)&&x.mode==='network'&&!Object.hasOwn(x,'outputCap'))return Object.keys(x).every(k=>['network','mode','opponent','tempo','investment'].includes(k))&&validId(x.network)&&Number.isSafeInteger(x.investment)&&x.investment>=1&&x.investment<=4&&(Object.hasOwn(x,'opponent')||Object.hasOwn(x,'tempo')?validId(x.opponent)&&['quick','committed','heavy'].includes(x.tempo):true);if(record(x)&&Object.hasOwn(x,'outputCap')){const {outputCap,...base}=x;return Number.isSafeInteger(outputCap)&&outputCap>=1&&validId(base.opponent)&&!base.bodily&&!base.allocation&&validCovenantCombat(base);}return record(x)&&Object.keys(x).every(k=>['pact','mode','opponent','tempo','investment','bodily','allocation','replace'].includes(k)&&(!Object.hasOwn(x,'replace')||x.replace===true&&Object.hasOwn(x,'allocation'))&&(!Object.hasOwn(x,'allocation')||record(x.allocation)&&Object.keys(x.allocation).length===3&&['balanced','offense','defense'].includes(x.allocation.focus)&&Number.isSafeInteger(x.allocation.output)&&x.allocation.output>=1&&x.allocation.output<=4&&Number.isSafeInteger(x.allocation.seconds)&&x.allocation.seconds>=12&&x.allocation.seconds<=108&&x.allocation.seconds%12===0&&x.mode==='embodiment'&&x.investment===1&&!Object.hasOwn(x,'opponent')&&!Object.hasOwn(x,'tempo')&&!Object.hasOwn(x,'bodily')))&&(!Object.hasOwn(x,'bodily')||x.bodily===true&&x.mode==='embodiment'&&validId(x.opponent)&&x.investment===1)&&validId(x.pact)&&['cooperative','projection','embodiment'].includes(x.mode)&&Number.isSafeInteger(x.investment)&&x.investment>=1&&x.investment<=4&&(Object.hasOwn(x,'opponent')||Object.hasOwn(x,'tempo')?validId(x.opponent)&&['quick','committed','heavy'].includes(x.tempo):true);}
// Compose an integrated network mission using the existing consent owner.
 // Both members receive separate requests at their actual locations. The
 // draft does not spend, grant, or reserve their independent consent.
function covenantNetworkCombatPlan(s,a,x){
 const actor=s.actors[a],m=s.covenant?.[a],n=s.covenantNetworks?.[x.network],v=n?.state,area=x.opponents,reinforce=!!x.allocation,guard=x.opponent===undefined&&!area&&!reinforce;
 if(!actor?.living?.health.hp||!m?.proofs.includes('integration')||m.integration!==x.network||n?.owner!==a||n.law!==m.law||!v?.formed||!v.uses||actor.location!==n.location||!actor.knowledge.includes(n.fact)||!guard&&!reinforce&&!(area??[x.opponent]).every(b=>disclosedCombatOpponent(s,a,b)))return null;
 const members=n.pacts.map(k=>({pact:k,actorId:s.covenantPacts[k]?.spirit,state:s.covenantPacts[k]?.state}));
 const remote=remoteCovenantNetwork(s,a);
 if(members.some(z=>!v.joined[z.pact]||z.state?.status!=='fulfilled'||!z.state.channeled||z.state.until<=s.time||!s.actors[z.actorId]?.living?.health.hp||!remote&&s.actors[z.actorId].location!==actor.location))return null;
 const applicationId='covenant-combat-'+hash([a,x,s.revision]).slice(0,32),targetId=applicationId+'-prepare';
 const context={actorId:a,description:'Integrated Covenant · '+(reinforce?'sustained harmonic reinforcement':guard?'spiritual interception':x.tempo+(area?' spiritual area release':' spiritual strike')),dc:1,cost:1,seconds:Math.max(4,guard||reinforce?4:tempoProfile(x.tempo).seconds),uses:1,requiresKnowledge:[n.fact],successFacts:[]};
 const target={location:actor.location,progress:0,context,covenantUse:{law:m.law,mode:'network',network:x.network},combat:reinforce?{kind:'reinforce',reinforcement:true,requires:['movement','reinforcement'],repeatable:true,allocation:{...x.allocation},...(x.replace?{replace:true}:{})}:{...(guard?{kind:'guard',mode:'counter',against:'spiritual'}:area?{kind:'area',opponents:[...area].sort(),damage:area.length,damageKind:'spiritual',tempo:x.tempo}:{kind:'strike',opponent:x.opponent,damage:1,damageKind:'spiritual',tempo:x.tempo}),scaling:'native',...(x.investment>1?{investment:x.investment}:{}),...(Object.hasOwn(x,'outputCap')?{outputCap:x.outputCap}:{})}};
 if(!validInvestment(s,target))return null;
 if(guard&&x.replace)target.combat.replace=true;
 const draft={location:actor.location,progress:0,context:{...context,description:'Prepare a specific network combat request',cost:2,seconds:4}};
 const targets={[applicationId]:target,[targetId]:draft},authorizations=members.map((z,i)=>{
  const id=applicationId+'-authorize-'+(i+1);
  targets[id]={location:s.actors[z.actorId].location,progress:0,covenant:{law:m.law,kind:'authorize-network',subject:x.network,target:applicationId,seconds:4,dc:8}};
  return {actorId:z.actorId,targetId:id};
 });
 const next=planningDraft(s);
 try{applyRegistration(next,{targets});validateCovenant(next);validateRegistry(next);validateCombat(next);}catch{return null;}
 return {state:next,targetId,applicationId,authorizations};
}
function covenantCombatPlan(s,a,x){
 if(!validCovenantCombat(x))return null;
 if(x.mode==='network')return covenantNetworkCombatPlan(s,a,x);
 const actor=s.actors[a],m=s.covenant?.[a],p=s.covenantPacts?.[x.pact],c=p?.state,spirit=s.actors[p?.spirit],minimum=({cooperative:'coordination',projection:'projection',embodiment:'embodiment'})[x.mode];
 if(!actor?.living?.health.hp||!m?.proofs.includes(minimum)||p?.initiator!==a||p.law!==m.law||c?.status!=='fulfilled'||!c.extended||c.until<=s.time||!actor.knowledge.includes(p.fact)||!spirit?.living?.health.hp||(x.mode==='projection')===(spirit.location===actor.location)||x.mode==='embodiment'&&!c.embodied)return null;
 const reinforce=!!x.allocation,guard=x.opponent===undefined&&!reinforce;if(!guard&&!reinforce&&!disclosedCombatOpponent(s,a,x.opponent))return null;
 const target={location:actor.location,progress:0,context:{actorId:a,description:x.mode+' · '+(reinforce?'sustained spiritual union':guard?'spiritual interception':x.tempo+(x.bodily?' embodied strike':' spiritual strike')),dc:1,cost:1,seconds:Math.max(4,guard||reinforce?4:tempoProfile(x.tempo).seconds),uses:1,requiresKnowledge:[p.fact],successFacts:[]},covenantUse:{law:m.law,pact:x.pact,mode:x.mode},combat:reinforce?{kind:'reinforce',reinforcement:true,requires:['movement','reinforcement'],repeatable:true,allocation:{...x.allocation},...(x.replace?{replace:true}:{})}:{...(guard?{kind:'guard',mode:'counter',against:'spiritual'}:{kind:'strike',opponent:x.opponent,damage:x.bodily?bodilyImpact(x.tempo):1,damageKind:x.bodily?'kinetic':'spiritual',tempo:x.tempo}),...(x.bodily?{reinforcement:true}:{scaling:'native'}),...(x.investment>1?{investment:x.investment}:{})}};
 if(Object.hasOwn(x,'outputCap'))target.combat.outputCap=x.outputCap;
 if(guard&&x.replace)target.combat.replace=true;
 if(x.imbue){
  if(!attachCarrier(s,a,target,x.imbue)||!withinContact(s,a,x.opponent)||
     x.investment>1&&(!s.covenantLaws[m.law].refinementLaw||x.investment>covenantInvestmentLimit(m)))return null;
  const c=target.combat;
  if(x.followUp)c.followUp=x.followUp;
  if(c.weapon&&weaponDelivery(s,a,{combat:{weapon:true,damageKind:'kinetic',damage:bodilyImpact(c.tempo)}},null,target.context.seconds)?.reason)return null;
  if(x.style){
   const school=fightingStyleView(s,a).fightingStyles?.find(v=>v.fact===x.style.fact);
   const move=school?.moves.find(v=>v.move===x.style.move);
   if(!move?.proven||move.system&&move.system!=='covenant'||move.skill!==contactSkill(s,target,c.boundWeapon))return null;
   target.combat.style={...x.style};
   if(!target.context.requiresKnowledge.includes(x.style.fact))target.context.requiresKnowledge.push(x.style.fact);
   if(!validStyleTarget(s,target))return null;
  }
 }
 if(!validInvestment(s,target))return null;
 const applicationId=x.imbue?covenantContactId(target,s.revision):'covenant-combat-'+hash([a,x,s.revision]).slice(0,32);
 const targetId=applicationId+'-prepare',authorizationId=applicationId+'-authorize';
 const draft={location:actor.location,progress:0,context:{actorId:a,description:'Prepare a specific cooperative combat request',dc:1,cost:2,seconds:4,uses:1,requiresKnowledge:[p.fact],successFacts:[]}},n=planningDraft(s);
 try{applyRegistration(n,{targets:{[applicationId]:target,[targetId]:draft,[authorizationId]:{location:spirit.location,progress:0,covenant:{law:m.law,kind:x.mode==='projection'?'project-spirit':'authorize-technique',subject:x.pact,target:applicationId,seconds:4,dc:8}}}});validateCovenant(n);validateRegistry(n);validateCombat(n);}catch{return null;}
 return {state:n,targetId,applicationId,authorizationId};
}
// Only local, proven single-target releases can deliberately withhold
// output. Covenant's separately registered application includes its cap
// in the exact request to which the spirit must independently assent.
const controlledNativeCompositions=new Set(['martialStrike','arcaneCast','soulCast','runicCast','spatialCast','genesisCombat','sacredCast']);
const replaceableNativeCounters=new Set(['martialCounter','arcaneCast','soulCast','runicCast','spatialCast','genesisCombat','sacredCast']);
// The existing area owner divides one native release across its footprint.
// Specialized single-contact laws (weapons, links and outlets) retain
// their own restrictions. Proven compatible personal arts may shape the
// same paid area release; native method validation still owns eligibility.
const areaNativeCompositions=new Set(['arcaneCast','soulCast','runicCast','spatialCast','genesisCombat','sacredCast']);
function nativeAreaChoice(key,v){if(!areaNativeCompositions.has(key)||!record(v)||!Object.hasOwn(v,'opponents'))return null;const {opponents,...single}=v;if(!areaOpponents(opponents)||!['committed','heavy'].includes(v.tempo)||['opponent','weapon','powered','projection','outlet','relay','chorus','chorusApplication','embodiment','embodiedWard'].some(k=>Object.hasOwn(v,k))||Object.hasOwn(v,'outputCap')&&(!Number.isSafeInteger(v.outputCap)||v.outputCap<opponents.length))return null;return {opponents:[...opponents].sort(),single:{[key]:{...single,opponent:opponents[0]}}};}
function validComposition(x){
 if(record(x)&&Object.hasOwn(x,'withdrawalCall')){
  const v=x.withdrawalCall;
  return Object.keys(x).length===1&&record(v)&&Object.keys(v).length===2&&validId(v.companion)&&validId(v.route);
 }
 if(record(x)&&Object.hasOwn(x,'combination')){
  const {combination,...base}=x;
  return !!combinationReference(combination)&&!base.covenantCombat&&
   (base.unarmed||base.weapon||base.imbue||base.martialStrike||base.genesisCombat)?validComposition(base):false;
 }
 if(record(x)&&Object.hasOwn(x,'feint')){
  const v=x.feint;
  return Object.keys(x).length===1&&record(v)&&Object.keys(v).length===2&&validId(v.opponent)&&carrierChoice(v.carrier);
 }
 if(record(x)&&Object.hasOwn(x,'style')){
  const {style,...base}=x;
  if(base.imbue)return styleReference(style)&&validComposition(base);
  return styleReference(style)&&Object.keys(base).length===1&&
   ['unarmed','weapon','control','stance','martialStrike','genesisCombat'].includes(Object.keys(base)[0])&&validComposition(base);
 }
 if(record(x)&&Object.hasOwn(x,'imbue')){
  const {imbue,...base}=x;
  return contactChoice(base,imbue)&&validComposition(base);
 }
 if(record(x)&&Object.keys(x).length===1){
  const key=Object.keys(x)[0],v=x[key];
  if(replaceableNativeCounters.has(key)&&record(v)&&Object.hasOwn(v,'replace')){
   const {replace,...base}=v;
   return replace===true&&!['opponent','opponents','tempo','outputCap'].some(k=>Object.hasOwn(base,k))&&validComposition({[key]:base});
  }
  if(areaNativeCompositions.has(key)&&record(v)&&Object.hasOwn(v,'opponents')){const area=nativeAreaChoice(key,v);return !!area&&validComposition(area.single);}
  if(controlledNativeCompositions.has(key)&&record(v)&&Object.hasOwn(v,'outputCap')){
   const {outputCap,...base}=v;
   return Number.isSafeInteger(outputCap)&&outputCap>=1&&validId(base.opponent)&&!base.weapon&&validComposition({[key]:base});
  }
 }
 if(record(x)&&Object.hasOwn(x,'martialTerrain')){const v=x.martialTerrain;return Object.keys(x).length===1&&record(v)&&Object.keys(v).every(k=>['scope','application','mode','against'].includes(k))&&validId(v.scope)&&['worldborne','primordial'].includes(v.application)&&['release','intercept','annihilate'].includes(v.mode)&&(!Object.hasOwn(v,'against')||v.mode==='intercept'&&['kinetic','magical'].includes(v.against));}
 if(record(x)&&Object.hasOwn(x,'covenantCombat'))return Object.keys(x).length===1&&validCovenantCombat(x.covenantCombat);
 if(record(x)&&Object.hasOwn(x,'control'))return Object.keys(x).length===1&&record(x.control)&&Object.keys(x.control).length===2&&validId(x.control.opponent)&&['grapple','escape','release','disarm','maintain','pin','capture','surrender','spare'].includes(x.control.mode);
 if(record(x)&&(Object.hasOwn(x,'weapon')||Object.hasOwn(x,'unarmed'))){
  const armed=Object.hasOwn(x,'weapon'),v=armed?x.weapon:x.unarmed;
  const methods=['technique','spell','nativeApplication'],options=[...methods,armed?'powered':'forceCap'];
  return Object.keys(x).length===1&&record(v)&&Object.keys(v).every(k=>['opponent','tempo',...options].includes(k))&&
   options.filter(k=>Object.hasOwn(v,k)).length<=1&&methods.every(k=>!Object.hasOwn(v,k)||validId(v[k]))&&
   validId(v.opponent)&&['quick','committed','heavy'].includes(v.tempo)&&
   (!Object.hasOwn(v,'powered')||v.powered===true)&&(!Object.hasOwn(v,'forceCap')||Number.isSafeInteger(v.forceCap)&&v.forceCap>=1);
 }
 // Direct proven Arcane formula: strike a disclosed opponent or prepare a
 // single magical interception. Never infer an application from its name.
 // Direct sacred or anchored divine delivery shares composition, not native law.
 if(record(x)&&(Object.hasOwn(x,'sacredCast')||Object.hasOwn(x,'divineCast'))){
  const sacred=Object.hasOwn(x,'sacredCast'),v=x[sacred?'sacredCast':'divineCast'],anchor=sacred?'site':'domain';
  return Object.keys(x).length===1&&record(v)&&Object.keys(v).every(k=>[anchor,'opponent','tempo','against','damageKind','investment','mode','method',...(sacred?['embodiment','embodiedWard']:[])].includes(k))&&(!Object.hasOwn(v,'embodiedWard')||sacred&&v.embodiedWard===true&&v.opponent===undefined&&v.investment===1&&(!v.mode||v.mode==='manifestation'))&&(!Object.hasOwn(v,'embodiment')||sacred&&validId(v.embodiment)&&validId(v.opponent)&&!v.method&&(!v.mode||v.mode==='manifestation'))&&(!Object.hasOwn(v,'method')||validId(v.method))&&(!Object.hasOwn(v,'mode')||(sacred?['manifestation','domain','incarnation','sanctum']:['domain','anchor','authority','manifestation']).includes(v.mode)&&(!sacred||v.mode!=='sanctum'||v.investment===1))&&validId(v[anchor])&&Number.isSafeInteger(v.investment)&&v.investment>=1&&v.investment<=4&&(Object.hasOwn(v,'opponent')||Object.hasOwn(v,'tempo')?validId(v.opponent)&&['quick','committed','heavy'].includes(v.tempo)&&['magical','spiritual'].includes(v.damageKind)&&!Object.hasOwn(v,'against'):!Object.hasOwn(v,'damageKind')&&(sacred?['magical','spiritual']:['kinetic','magical','spiritual']).includes(v.against));
 }
 if(record(x)&&Object.hasOwn(x,'genesisCombat')){const v=x.genesisCombat;return Object.keys(x).length===1&&record(v)&&Object.keys(v).every(k=>['opponent','tempo','investment','method'].includes(k))&&(!Object.hasOwn(v,'method')||validId(v.method))&&Number.isSafeInteger(v.investment)&&v.investment>=1&&v.investment<=4&&(Object.hasOwn(v,'opponent')||Object.hasOwn(v,'tempo')?validId(v.opponent)&&['quick','committed','heavy'].includes(v.tempo):true);}
 if(record(x)&&Object.hasOwn(x,'spatialCast')){const v=x.spatialCast;return Object.keys(x).length===1&&record(v)&&Object.keys(v).every(k=>['anchor','application','opponent','tempo','against','investment','authority','method'].includes(k))&&(!Object.hasOwn(v,'method')||validId(v.method)&&!v.authority)&&(!Object.hasOwn(v,'authority')||v.authority===true)&&validId(v.anchor)&&['weave','fold'].includes(v.application)&&Number.isSafeInteger(v.investment)&&v.investment>=1&&v.investment<=4&&(Object.hasOwn(v,'opponent')||Object.hasOwn(v,'tempo')?validId(v.opponent)&&['quick','committed','heavy'].includes(v.tempo)&&!Object.hasOwn(v,'against'):['kinetic','magical'].includes(v.against));}
 if(record(x)&&Object.hasOwn(x,'soulCast')){const v=x.soulCast;return Object.keys(x).length===1&&record(v)&&Object.keys(v).every(k=>['form','opponent','tempo','investment','method','chorus','chorusApplication'].includes(k))&&(!Object.hasOwn(v,'chorusApplication')||validId(v.chorusApplication)&&validId(v.chorus))&&(!Object.hasOwn(v,'chorus')||validId(v.chorus)&&v.form==='domain'&&validId(v.opponent)&&v.investment===1&&!Object.hasOwn(v,'method'))&&(!Object.hasOwn(v,'method')||validId(v.method))&&['projection','incarnation','split','domain','world','primordial'].includes(v.form)&&Number.isSafeInteger(v.investment)&&v.investment>=1&&v.investment<=4&&(Object.hasOwn(v,'opponent')||Object.hasOwn(v,'tempo')?validId(v.opponent)&&['quick','committed','heavy'].includes(v.tempo):true);}
 if(record(x)&&Object.hasOwn(x,'runicCast')){const v=x.runicCast;return Object.keys(x).length===1&&record(v)&&Object.keys(v).every(k=>['site','application','opponent','tempo','against','investment','embodiedWard','network','array','authority'].includes(k))&&['network','array','authority'].every(k=>!Object.hasOwn(v,k)||v[k]===true)&&!(v.network&&(v.array||v.authority))&&(!Object.hasOwn(v,'embodiedWard')||v.embodiedWard===true&&v.opponent===undefined&&v.investment===1&&v.application==='brace'&&v.against==='kinetic')&&validId(v.site)&&validId(v.application)&&Number.isSafeInteger(v.investment)&&v.investment>=1&&v.investment<=4&&(Object.hasOwn(v,'opponent')||Object.hasOwn(v,'tempo')?validId(v.opponent)&&['quick','committed','heavy'].includes(v.tempo)&&!Object.hasOwn(v,'against'):['kinetic','magical'].includes(v.against));}
 if(record(x)&&Object.hasOwn(x,'arcaneCast')){const v=x.arcaneCast;return Object.keys(x).length===1&&record(v)&&Object.keys(v).every(k=>['spell','application','opponent','tempo','investment','weapon','powered','manifestation','relay','projection','outlet','field'].includes(k))&&(!Object.hasOwn(v,'field')||v.field===true&&v.investment===1&&!v.weapon&&!v.manifestation&&!v.projection&&v.relay===undefined)&&(!Object.hasOwn(v,'outlet')||Object.hasOwn(v,'projection')&&v.outlet===1)&&(!Object.hasOwn(v,'projection')||(v.projection===true||validId(v.projection))&&validId(v.opponent)&&v.investment===1&&!v.weapon&&!v.manifestation&&v.relay===undefined)&&(!Object.hasOwn(v,'relay')||Number.isSafeInteger(v.relay)&&v.relay>=0&&v.relay<6&&v.manifestation==='release'&&validId(v.opponent))&&(!Object.hasOwn(v,'manifestation')||['release','domain','world','personal'].includes(v.manifestation)&&v.investment===1&&!v.weapon)&&(!Object.hasOwn(v,'weapon')||v.weapon===true&&validId(v.opponent))&&(!Object.hasOwn(v,'powered')||v.powered===true&&v.weapon===true)&&validId(v.spell)&&['heat','move'].includes(v.application)&&Number.isSafeInteger(v.investment)&&v.investment>=1&&v.investment<=4&&(Object.hasOwn(v,'opponent')||Object.hasOwn(v,'tempo')?validId(v.opponent)&&['quick','committed','heavy'].includes(v.tempo):true);}
 // Contact techniques use their own proven application, never a utility
 // technique relabelled as damage, an invented range or a free advancement.
 if(record(x)&&Object.hasOwn(x,'martialDisplace')){const v=x.martialDisplace;return Object.keys(x).length===1&&record(v)&&Object.keys(v).length===4&&validId(v.technique)&&validId(v.opponent)&&validId(v.route)&&['push','pull'].includes(v.direction);}
 if(record(x)&&(Object.hasOwn(x,'martialSever')||Object.hasOwn(x,'martialDevour')||Object.hasOwn(x,'martialBind'))){const v=x.martialSever??x.martialDevour??x.martialBind;return Object.keys(x).length===1&&record(v)&&Object.keys(v).length===2&&validId(v.technique)&&validId(v.opponent);}
 if(record(x)&&Object.hasOwn(x,'martialSweep')){const v=x.martialSweep;return Object.keys(x).length===1&&record(v)&&Object.keys(v).every(k=>['technique','opponents','tempo','outputCap'].includes(k))&&validId(v.technique)&&Array.isArray(v.opponents)&&v.opponents.length>=2&&v.opponents.length<=3&&(!Object.hasOwn(v,'outputCap')||Number.isSafeInteger(v.outputCap)&&v.outputCap>=v.opponents.length)&&v.opponents.every(validId)&&new Set(v.opponents).size===v.opponents.length&&['committed','heavy'].includes(v.tempo);}
 if(record(x)&&Object.hasOwn(x,'martialStrike')){const v=x.martialStrike;return Object.keys(x).length===1&&record(v)&&Object.keys(v).every(k=>['technique','application','opponent','tempo','investment','weapon'].includes(k))&&(!Object.hasOwn(v,'weapon')||v.weapon===true&&['strike','cut','thrust'].includes(v.application))&&(!['cut','thrust'].includes(v.application)||v.weapon===true)&&validId(v.technique)&&['strike','punch','kick','cut','thrust','projection','intent','manifestation','domain','soul','heavenly','sovereignty','worldborne','primordial'].includes(v.application)&&validId(v.opponent)&&['quick','committed','heavy'].includes(v.tempo)&&Number.isSafeInteger(v.investment)&&v.investment>=1&&v.investment<=4;}
 // A mastered native bodily counter can be prepared directly, without a
 // separately authored defensive encounter. Its own law still owns power.
 if(record(x)&&Object.hasOwn(x,'martialCounter')){
  const v=x.martialCounter;return Object.keys(x).length===1&&record(v)&&Object.keys(v).every(k=>['technique','against','investment','redirect'].includes(k))&&(!Object.hasOwn(v,'redirect')||v.redirect===true&&v.against==='kinetic'&&(v.investment??1)===1)&&validId(v.technique)&&['kinetic','magical'].includes(v.against)&&(!Object.hasOwn(v,'investment')||Number.isSafeInteger(v.investment)&&v.investment>=1&&v.investment<=4&&(v.against==='kinetic'||v.investment===1));
 }
 // Ordinary bodily defence does not need a learned supernatural template.
 if(record(x)&&Object.hasOwn(x,'reinforce')){
  const v=x.reinforce;
  if(Object.keys(x).length!==1)return false;if(validId(v))return true;if(!record(v))return false;
  const keys=['technique','spell','nativeApplication','soul','genesis','spatial','sacred','runic'],kind=keys.filter(k=>Object.hasOwn(v,k));
  if(kind.length!==1||Object.keys(v).some(k=>![...keys,'focus','output','seconds','method','replace'].includes(k)))return false;
  const k=kind[0],native=k==='soul'?v.soul==='incarnation':k==='genesis'?v.genesis===true:k==='spatial'?record(v.spatial)&&Object.keys(v.spatial).length===2&&validId(v.spatial.anchor)&&['weave','fold'].includes(v.spatial.application):validId(v[k]);
  return native&&(!Object.hasOwn(v,'replace')||v.replace===true)&&(!Object.hasOwn(v,'method')||['soul','genesis','spatial'].includes(k)&&validId(v.method))&&(k==='runic'?v.focus==='defense':['balanced','offense','defense'].includes(v.focus))&&Number.isSafeInteger(v.output)&&v.output>=1&&v.output<=4&&Number.isSafeInteger(v.seconds)&&v.seconds>=12&&v.seconds<=120&&v.seconds%12===0;
 }
 if(record(x)&&Object.hasOwn(x,'stance'))return Object.keys(x).length===1&&['brace','evade','hold'].includes(x.stance);
 if(record(x)&&Object.hasOwn(x,'spatialExchange'))return Object.keys(x).length===1&&(validId(x.spatialExchange)||record(x.spatialExchange)&&Object.keys(x.spatialExchange).length===2&&validId(x.spatialExchange.mark)&&validId(x.spatialExchange.application));
 if(record(x)&&Object.hasOwn(x,'movement'))return Object.keys(x).length===1&&record(x.movement)&&Object.keys(x.movement).every(k=>['template','to','technique','spell','nativeApplication','method'].includes(k))&&(!Object.hasOwn(x.movement,'method')||validId(x.movement.method)&&validId(x.movement.nativeApplication))&&['technique','spell','nativeApplication'].filter(k=>Object.hasOwn(x.movement,k)).length<=1&&['technique','spell','nativeApplication'].every(k=>!Object.hasOwn(x.movement,k)||validId(x.movement[k]))&&validId(x.movement.template)&&record(x.movement.to)&&Object.keys(x.movement.to).length===2&&['x','y'].every(k=>Number.isSafeInteger(x.movement.to[k])&&Math.abs(x.movement.to[k])<=1000000);
 return record(x)&&Object.keys(x).every(k=>['template','opponent','tempo','investment','spell','technique','inscription'].includes(k))&&['spell','technique','inscription'].filter(k=>Object.hasOwn(x,k)).length<=1&&['spell','technique','inscription'].every(k=>!Object.hasOwn(x,k)||validId(x[k]))&&validId(x.template)&&Number.isSafeInteger(x.investment)&&x.investment>=1&&x.investment<=4&&
  (Object.hasOwn(x,'opponent')||Object.hasOwn(x,'tempo')?validId(x.opponent)&&['quick','committed','heavy'].includes(x.tempo):true);
}
// Shared local disclosure, not an enumeration of private actor identities.
function knownCombatActor(s,a,opponent){
 return s.actors[a].knowledge.some(k=>s.world?.entities[s.world.facts[k]?.entityId]?.links.some(z=>z.kind==='actor'&&z.id===opponent));
}
function disclosedCombatOpponent(s,a,opponent,awareness){
 const actor=s.actors[a],b=s.actors[opponent];
 if(a===opponent||!b?.living?.health.hp||b.location!==actor.location)return false;
 return knownCombatActor(s,a,opponent)||
  Object.values(s.targets).some(t=>t.location===actor.location&&!t.secret&&(t.social?.npc===opponent||t.context?.actorId===a&&t.combat?.opponent===opponent&&!t.combat.fatal&&t.context.requiresKnowledge.every(k=>actor.knowledge.includes(k))))||
  personalDefender(s,a)&&(awareness??combatAwareness(s,a)).threats.has(opponent);
}
// The caller can see only openings involving the current actor and
// someone they can already identify. Never enumerate strangers as targets.
function openingView(s,a){
 const actor=s.actors[a];
 if(!s.embodiedAscension||!actor?.living?.health.stamina||activeSurrender(s,a)||activeControl(s,a))return {};
 const ids=new Set();
 const self=activeRecovery(s,a);
 if(self)ids.add(s.history[self.receipt]?.result.combat?.opponent);
 else for(const [id,b] of Object.entries(s.actors)){
  const r=b.combatRecovery;
  if(r?.until>s.time&&s.history[r.receipt]?.result.combat?.opponent===a)ids.add(id);
 }
 const openings=[];
 for(const b of ids)if(b&&disclosedCombatOpponent(s,a,b)&&!activeControl(s,b)&&!activeSurrender(s,b))
  openings.push(...combatOpenings(s,a,b));
 return openings.length?{combatOpenings:openings}:{};
}
function knownMartialReinforcement(s,a,id){
 const m=s.martial?.[a],method=s.martialTechniques?.[id];
 return m?.depth?.techniques[id]?.proven&&method?.law===m.law&&method.applications.includes('reinforcement')&&(!method.knowledge||s.actors[a].knowledge.includes(method.knowledge))?{law:m.law,technique:id,application:'reinforcement'}:null;
}
function knownArcaneReinforcement(s,a,id){
 const m=s.arcane?.[a],p=s.arcaneSpells?.[id],law=s.arcaneLaws?.[m?.law];
 return m?.spells?.[id]?.proven&&p?.law===m.law&&law&&p.components.some(k=>law.principles[k]?.kind==='essence'&&law.principles[k].applications.includes('bodily-enchantment'))&&(!p.manual||s.actors[a].knowledge.includes(p.manual))?p:null;
}
// A manifestation-bound task cannot teach a free-standing combat
// template. The new contact would otherwise lose its access conditions.
function knownBodilyNative(s,a,id){
 const source=s.targets[id],actor=s.actors[a],sc=source?.context;
 if(id.startsWith('composed-combat-')||source?.secret||source?.location!==actor.location||sc?.manifestation||sc?.actorId!==a||sc.requiresKnowledge.some(k=>!actor.knowledge.includes(k))||source.combat&&(!['strike','reposition'].includes(source.combat.kind)||!source.combat.reinforcement||source.combat.fatal||source.combat.injury))return null;
 const key=source.transmutationUse?'transmutationUse':source.soulAccess?'soulAccess':null,use=source[key];
 if(!key||!Object.keys(source).every(k=>['location','progress','context','combat',key].includes(k)))return null;
 if(key==='transmutationUse'){
  if(!Object.keys(use).every(k=>['law','application'].includes(k))||use.application!=='metamorphic'||s.transmutation?.[a]?.law!==use.law||s.transmutation[a].proofs.length<12)return null;
 }else{
  // Incarnation is an individually established, paid consciousness
  // effect, not a transfer of spiritual authority or a first proof.
  if(!Object.keys(use).every(k=>['law','minimum','su','form'].includes(k))||use.form!=='incarnation'||s.souls?.[a]?.law!==use.law||!s.souls[a].manifestations?.incarnation)return null;
 }
 return {source,key};
}
function composeCombat(s,a,x,awareness){
 if(!validComposition(x))return null;
 if(x.withdrawalCall){
  const {companion:ally,route:mission}=x.withdrawalCall;
  return composedTarget(s,a,'withdrawal-call',{location:s.actors[a].location,progress:0,
   context:{actorId:a,description:'Signal a companion to cover the indicated exit.',dc:1,cost:1,seconds:3,uses:1,requiresKnowledge:[],successFacts:[]},
   combat:{kind:'team',mode:'withdrawal-call',ally,mission,requires:['movement'],repeatable:true}});
 }
 if(x.combination){
  const {combination,...base}=x,ordinary=composeCombat(s,a,base,awareness);
  if(!ordinary?.target.combat)return null;
  const target=structuredClone(ordinary.target);
  target.progress=0;
  target.combat.combination={from:combination.from,mode:combination.mode};
  if(!validLink(target))return null;
  return composedTarget(s,a,'close-combination',target);
 }
 if(x.feint){
  const {opponent,carrier}=x.feint;
  if(!disclosedCombatOpponent(s,a,opponent,awareness))return null;
  const p=controlProfile('feint'),actor=s.actors[a];
  const target={location:actor.location,progress:0,context:{actorId:a,description:'Feint · '+carrier,dc:1,
   cost:p.cost,seconds:p.seconds,uses:1,requiresKnowledge:[],successFacts:[]},
   combat:{kind:'control',mode:'feint',opponent,carrier,requires:p.requires,repeatable:true}};
  return composedTarget(s,a,'close-feint',target);
 }
 if(x.style){
  const {style,...base}=x;
  if(!s.actors[a]?.knowledge.includes(style.fact))return null;
  const original=composeCombat(s,a,base,awareness);
  if(!original?.target.combat)return null;
  const target=structuredClone(original.target);
  target.progress=0;
  target.combat.style={fact:style.fact,move:style.move};
  if(!target.context.requiresKnowledge.includes(style.fact))target.context.requiresKnowledge.push(style.fact);
  if(!validStyleTarget(s,target))return null;
  return composedTarget(s,a,'learned-contact',target);
 }
 if(x.imbue){
  const {imbue,...base}=x,original=composeCombat(s,a,base,awareness);
  if(!original)return null;
  const target=structuredClone(original.target);
  target.progress=0;
  if(!attachCarrier(s,a,target,imbue))return null;
  return composedTarget(s,a,'imbued-contact',target);
 }
 const key=Object.keys(x)[0],v=x[key];
 if(replaceableNativeCounters.has(key)&&Object.hasOwn(v,'replace')){
  const {replace,...base}=v,ordinary=composeCombat(s,a,{[key]:base},awareness);
  if(!ordinary||ordinary.target.combat?.kind!=='guard'||ordinary.target.combat.mode!=='counter')return null;
  const target=structuredClone(ordinary.target);target.progress=0;target.combat.replace=true;
  return composedTarget(s,a,'replace-native-counter',target);
 }
 if(areaNativeCompositions.has(key)&&Object.hasOwn(v,'opponents')){
  const area=nativeAreaChoice(key,v);if(!area||!area.opponents.every(b=>disclosedCombatOpponent(s,a,b,awareness)))return null;
  const source=composeCombat(s,a,area.single,awareness),c=source?.target.combat;
  if(c?.kind!=='strike'||c.scaling!=='native'||c.weapon||c.reinforcement||source.target.runicUse&&s.runicSites[source.target.runicUse.site]?.host)return null;
  const target=structuredClone(source.target);target.progress=0;target.context.description+=' · divided area release';
  const {opponent,...rest}=c;target.combat={...rest,kind:'area',opponents:area.opponents,damage:area.opponents.length};
  const composed=composedTarget(s,a,'native-area',target);if(!composed)return null;
  const proposal={...s,targets:{...s.targets,[composed.id]:composed.target}};
  try{validateCombat(proposal);validateArcane(proposal);validateSoul(proposal);validateRunic(proposal);validateDimensional(proposal);validateTransmutation(proposal);validateMysticism(proposal);}catch{return null;}
  return composed;
 }
 if(controlledNativeCompositions.has(key)&&Object.hasOwn(v,'outputCap')){
  const {outputCap,...base}=v,ordinary=composeCombat(s,a,{[key]:base},awareness);
  if(!ordinary||ordinary.target.combat?.kind!=='strike'||ordinary.target.combat.scaling!=='native'||ordinary.target.combat.weapon)return null;
  const target=structuredClone(ordinary.target);target.progress=0;target.combat.outputCap=outputCap;
  return composedTarget(s,a,'controlled-native-output',target);
 }
 const actor=s.actors[a];
 if(x.martialTerrain){
  const {scope:scopeId,application,mode,against='kinetic'}=x.martialTerrain,m=s.martial?.[a],scope=s.worldScopes?.[scopeId],technique=s.martialLaws?.[m?.law]?.mc01?.apex?.[application]?.technique;
  // A GM selects an attained geographic application, not an arbitrary
  // damage value. Both the scope and the existing art must be known.
  if(!actor.living?.health.hp||!scope||!['region','world'].includes(scope.kind)||!scopeContains(s,scopeId,actor.location)||!actor.knowledge.includes(scope.fact)||!technique||!m.depth?.techniques[technique]?.proven||!m.mc01?.apex?.completed.includes(application))return null;
  if(scope.kind==='world'&&application!=='primordial'||mode==='intercept'&&scope.kind!=='region'||mode==='annihilate'&&(scope.kind!=='world'||application!=='primordial'))return null;
  const target={location:actor.location,progress:0,context:{actorId:a,description:s.martialTechniques[technique].name+' · '+mode+' · '+s.world.entities[scopeId].name,dc:1,cost:1,seconds:12,uses:1,requiresKnowledge:[scope.fact],successFacts:[]},martialUse:{law:m.law,technique,application,scope:scopeId,...(mode==='annihilate'?{annihilate:true}:{})},...(mode==='intercept'?{combat:{kind:'guard',mode:'counter',against,scaling:'native'}}:{})};
  // Geographic contacts are finite, individually committed applications.
  return composedTarget(s,a,'martial-terrain-'+s.revision,target);
 }
 if(x.control){
  const {opponent,mode}=x.control,hold=activeControl(s,a);
  if(!actor.living?.health.hp||!Object.hasOwn(actor.living.health,'stamina')||!s.actors[opponent]?.living?.health.hp||opponent===a||s.actors[opponent].location!==actor.location)return null;
  if(mode==='escape'||mode==='release'){if(!hold||(mode==='escape'?hold.role!=='held'||hold.holder!==opponent:hold.role!=='holder'||hold.victim!==opponent))return null;}
  else if(!disclosedCombatOpponent(s,a,opponent,awareness)&&!(hold?.role==='holder'&&hold.victim===opponent)&&!(mode==='surrender'&&hold?.role==='held'&&hold.holder===opponent)&&!(['capture','spare'].includes(mode)&&activeSurrender(s,opponent)?.recipient===a))return null;
  const p=controlProfile(mode),target={location:actor.location,progress:0,context:{actorId:a,description:mode==='spare'?'Accept surrender and let them go':'Physical '+mode,dc:1,cost:p.cost,seconds:p.seconds,uses:1,requiresKnowledge:[],successFacts:[]},combat:{kind:'control',mode,opponent,requires:p.requires,repeatable:true}};
  return composedTarget(s,a,'ordinary-control',target);
 }
 if(x.unarmed||x.weapon){
  const armed=!!x.weapon,{opponent,tempo,forceCap,powered,technique,spell,nativeApplication}=x.weapon??x.unarmed,b=s.actors[opponent],h=actor.living?.health;
  if(!h?.hp||!Object.hasOwn(h,'stamina')||a===opponent||!b?.living?.health.hp||b.location!==actor.location||unpersonified(actor))return null;
  // Same local disclosure boundary as other contextual interactions.
  // An independently observed attacker also becomes an eligible opponent
  // for tactical NPCs. Never search private targets to disclose an actor.
  if(!disclosedCombatOpponent(s,a,opponent,awareness))return null;
  // Candidate ordinary impact values; attained force, actual opposing
  // protection and the shared exertion/tempo law determine delivered harm.
  const damage=bodilyImpact(tempo);
  const target={location:actor.location,progress:0,context:{actorId:a,description:(armed?'Equipped weapon ':'Unarmed ')+tempo+' strike',dc:1,cost:1,seconds:tempoProfile(tempo).seconds,uses:1,requiresKnowledge:[],successFacts:[]},combat:{kind:'strike',opponent,damage,damageKind:'kinetic',requires:['grip','movement'],tempo,repeatable:true,...(armed?{weapon:true,...(powered?{weaponPower:true}:{})}:{}),...(forceCap!==undefined?{forceCap}:{})}};
  if(technique){
   const use=knownMartialReinforcement(s,a,technique);if(!use)return null;
   target.context.description=s.martialTechniques[technique].name+' · '+tempo+' strike';
   target.martialUse=use;target.context.cost=0;
   target.combat.reinforcement=true;
  }
  if(spell){
   const p=knownArcaneReinforcement(s,a,spell);if(!p)return null;
   target.arcaneUse={spell,application:'bodily-enchantment'};target.context.cost=0;
   target.context.seconds=Math.max(target.context.seconds,p.seconds);target.combat.reinforcement=true;
  }
  if(nativeApplication){
   const native=knownBodilyNative(s,a,nativeApplication);if(!native)return null;
   const {source,key}=native;target[key]=structuredClone(source[key]);target.combat.reinforcement=true;
   target.context.cost=source.context.cost;
   target.context.seconds=Math.max(target.context.seconds,source.context.seconds);
   target.context.requiresKnowledge=[...source.context.requiresKnowledge];
  }
  const composed=composedTarget(s,a,technique||spell||nativeApplication?'personal-reinforcement':armed?'ordinary-weapon':'ordinary-unarmed',target);
  if(composed&&nativeApplication)try{const proposal={...s,targets:{...s.targets,[composed.id]:composed.target}};validateCombat(proposal);validateSoul(proposal);validateTransmutation(proposal);validateDimensional(proposal);}catch{return null;}
  return composed;
 }
 if(x.sacredCast||x.divineCast){
  const sacred=!!x.sacredCast,v=x.sacredCast??x.divineCast,{opponent,tempo,against,damageKind,investment}=v,guard=opponent===undefined;
  if(!actor.living?.health.hp||!guard&&!disclosedCombatOpponent(s,a,opponent,awareness))return null;
  const m=sacred?s.mysticism?.[a]:s.divineFirmaments?.[a],def=sacred?s.mysticismSites?.[v.site]:s.divineDomains?.[v.domain];
  if(!m||!def||def.law!==m.law||!actor.knowledge.includes(def.fact))return null;
  const mode=v.mode??(sacred?'manifestation':'anchor');
  const radiance=sacred&&v.embodiment?sacredRadiance(s,a,v.embodiment):null;
  if(v.embodiment&&(!radiance||radiance.site!==v.site||radiance.channel!==damageKind||guard)||def.location!==actor.location&&!radiance&&!(sacred&&mode==='incarnation'))return null;
  if(sacred){
   // Linked sanctums and public domains already have a finite native
   // grant owner. A guest may request that application without owning
   // the source, but cannot multiply it or appropriate personal charge.
   if(def.patron!==m.patron)return null;
   if(['domain','sanctum'].includes(mode)){if(m.proofs.length<2||v.method)return null;}
   else if(m.proofs.length<({manifestation:6,incarnation:14}[mode])||m[mode]?.site!==v.site||m[mode].remaining<=0||m[mode].until<=s.time)return null;
  }else if(m.domain!==v.domain||m.proofs.length<({domain:3,anchor:4,authority:6,manifestation:7}[mode])||mode!=='domain'&&(m.anchor?.domain!==v.domain||m.anchor.location!==actor.location))return null;
  // Reuse the paid manifestation/anchor transaction. No petition, DP,
  // borrowed authority, free replenishment or advancement is supplied here.
  const target={location:actor.location,progress:0,context:{actorId:a,description:(radiance?radiance.name:sacred?'Sacred '+mode:mode==='anchor'?'Anchored divinity':'Divine '+mode)+' · '+(guard?against+' interception':damageKind+' '+tempo+' release'),dc:1,cost:2,seconds:Math.max(5,guard?5:tempoProfile(tempo).seconds),uses:1,requiresKnowledge:[def.fact],successFacts:[]},...(sacred?{mysticismUse:{law:m.law,site:v.site,mode,...(radiance?{embodiment:radiance.mission}:{})}}:{godhoodUse:{law:m.law,domain:v.domain,mode}}),combat:{...(guard?{kind:'guard',mode:'counter',against}:{kind:'strike',opponent,damage:1,damageKind,tempo,...(radiance?{reach:radiance.reach}:{})}),scaling:'native',repeatable:true,...(v.embodiedWard?{embodiedWard:true}:{}),...(investment>1?{investment}:{})}};
  if(!combatMethod(s,a,target,v.method)||!validInvestment(s,target))return null;
  const composed=composedTarget(s,a,sacred?'direct-sacred-cast':'direct-divine-cast',target);
  if(composed)try{(sacred?validateMysticism:validateGodhood)({...s,targets:{...s.targets,[composed.id]:composed.target}});}catch{return null;}
  return composed;
 }
 if(x.genesisCombat){
  const {opponent,tempo,investment}=x.genesisCombat,m=s.transmutation?.[a];
  if(!actor.living?.health.hp||!m?.proofs.includes('metamorphosis')||!['resilience','endurance'].includes(m.form?.kind))return null;
  const guard=opponent===undefined;if(!guard&&!disclosedCombatOpponent(s,a,opponent,awareness))return null;
  // Only the practitioner's existing active body form is applied. No
  // alterations of the opponent's biology, free transformation or proof.
  const target={location:actor.location,progress:0,context:{actorId:a,description:m.form.kind+' · '+(guard?'kinetic interception':tempo+' metamorphic strike'),dc:1,cost:0,seconds:guard?2:Math.max(2,tempoProfile(tempo).seconds),uses:1,requiresKnowledge:[],successFacts:[]},transmutationUse:{law:m.law,application:'metamorphic'},combat:{...(guard?{kind:'guard',mode:'counter',against:'kinetic'}:{kind:'strike',opponent,damage:bodilyImpact(tempo),damageKind:'kinetic',tempo}),scaling:'native',repeatable:true,...(investment>1?{investment}:{})}};
  if(!combatMethod(s,a,target,x.genesisCombat.method)||!validInvestment(s,target))return null;const composed=composedTarget(s,a,'direct-genesis-combat',target);if(composed)try{validateTransmutation({...s,targets:{...s.targets,[composed.id]:composed.target}});}catch{return null;}return composed;
 }
 if(x.spatialCast){
  const {anchor,application,opponent,tempo,against,investment,authority}=x.spatialCast,m=s.dimensional?.[a],def=s.dimensionalAnchors?.[anchor];
  if(!actor.living?.health.hp||!m?.proofs.includes(application)||!m.anchors.includes(anchor)||def?.law!==m.law||def.location!==actor.location||!actor.knowledge.includes(def.fact))return null;
  const guard=opponent===undefined;if(!guard&&!disclosedCombatOpponent(s,a,opponent,awareness))return null;
  const minimum=application==='fold'?4:3,target={location:actor.location,progress:0,context:{actorId:a,description:'Spatial '+application+(authority?' · authority':'')+(guard?' · '+against+' interception':' · '+tempo+' release'),dc:1,cost:1,seconds:Math.max(minimum,guard?minimum:tempoProfile(tempo).seconds),uses:1,requiresKnowledge:[def.fact],successFacts:[]},dimensionalUse:{law:m.law,application,anchor,...(authority?{authority:true}:{})},combat:{...(guard?{kind:'guard',mode:'counter',against}:{kind:'strike',opponent,damage:1,damageKind:'magical',tempo}),scaling:'native',repeatable:true,...(investment>1?{investment}:{})}};
  if(!combatMethod(s,a,target,x.spatialCast.method)||!validInvestment(s,target))return null;const composed=composedTarget(s,a,'direct-spatial-cast',target);if(composed)try{validateDimensional({...s,targets:{...s.targets,[composed.id]:composed.target}});}catch{return null;}return composed;
 }
 if(x.soulCast){
  const {form,opponent,tempo,investment,chorus,chorusApplication}=x.soulCast,m=s.souls?.[a],l=s.soulLaws?.[m?.law],minimum={projection:9,incarnation:10,split:11,domain:12,world:16,primordial:18}[form];
  if(!actor.living?.health.hp||!m||!l||m.proofs.length<minimum)return null;
  // Use a bounded native-law-derived delivery cost, not arbitrary SU input.
  // The ordinary access planner still owns active presence, realm binding,
  // identity, coherence and funded amplification.
  const nativeCost=minimum<=12?l.manifestation?.costs[minimum-9]:l.apex?.costs[minimum-13];if(!Number.isSafeInteger(nativeCost)||nativeCost<=0)return null;
  const guard=opponent===undefined;if(!guard&&!disclosedCombatOpponent(s,a,opponent,awareness))return null;
  const target={location:actor.location,progress:0,context:{actorId:a,description:form+' · '+(guard?'spiritual interception':'spiritual release'),dc:1,cost:0,seconds:guard?2:tempoProfile(tempo).seconds,uses:1,requiresKnowledge:[],successFacts:[]},soulAccess:{law:m.law,minimum,su:Math.ceil(nativeCost/2),form,...(chorus?{chorus}:{}) ,...(chorusApplication?{chorusApplication}:{})},combat:{...(guard?{kind:'guard',mode:'counter',against:'spiritual'}:{kind:'strike',opponent,damage:1,damageKind:'spiritual',tempo}),scaling:'native',repeatable:true,...(investment>1?{investment}:{})}};
  if(!combatMethod(s,a,target,x.soulCast.method)||!validInvestment(s,target))return null;const composed=composedTarget(s,a,'direct-soul-cast',target);
  if(composed)try{validateSoul({...s,targets:{...s.targets,[composed.id]:composed.target}});}catch{return null;}return composed;
 }
 if(x.runicCast){
  const {site:id,application,opponent,tempo,against,investment,network,array,authority}=x.runicCast,site=s.runicSites?.[id],v=s.runicArtifacts?.[id],p=site&&s.runicPatterns[site.pattern],l=p&&s.runicLaws[p.law];
  if(!actor.living?.health.hp||!site||!v?.proven||v.owner!==a||!site.portable&&site.location!==actor.location||!p||!l||p.manual&&!actor.knowledge.includes(p.manual))return null;
  // Advanced circuits must be local, fixed and core-backed. Their native
  // owner checks earned qualification, exact linked nodes and funded duration.
  if((network||array||authority)&&(site.portable||site.host||!p.core||network&&l.maxOrder<10||(array||authority)&&l.maxOrder!==16))return null;
  // The native use planner owns operator qualification: a portable artifact
  // can be operated by its lawful recipient without personal Runic attainment.
  // A bound inscription is delivered only by its actual equipped host.
  // The shared weapon and Runic planners still check damage channel,
  // integrity, charge, grip, duration and all native expenditure.
  if(site.host&&(opponent===undefined||!hostSound(s,a,site)||s.goods.equipment?.[a]?.weapon!==site.host.item))return null;
  // Only roots whose actual application can deliver harm or an opposing
  // force. Utility, life and sensory inscriptions are not generic weapons.
  const guard=opponent===undefined,compatible=runicCombatApplication(p,l,application,guard,against);
  if(!compatible||!guard&&!disclosedCombatOpponent(s,a,opponent,awareness))return null;
  const target={location:actor.location,progress:0,context:{actorId:a,description:p.name+' · '+application+(network?' · linked core':'')+(array?' · array':'')+(authority?' · authority':'')+(guard?' interception':' discharge'),dc:1,cost:0,seconds:guard?2:tempoProfile(tempo).seconds,uses:1,requiresKnowledge:p.manual?[p.manual]:[],successFacts:[]},runicUse:{site:id,application,...(network?{network:true}:{}),...(array?{array:true}:{}),...(authority?{authority:true}:{})},combat:{...(guard?{kind:'guard',mode:'counter',against}:{kind:'strike',opponent,damage:1,damageKind:'magical',tempo,...(site.host?{weapon:true,requires:['grip']}: {})}),scaling:'native',repeatable:true,...(x.runicCast.embodiedWard?{embodiedWard:true}:{}),...(investment>1?{investment}:{})}};
  if(!validInvestment(s,target))return null;return composedTarget(s,a,'direct-runic-cast',target);
 }
 if(x.arcaneCast){
  const {spell,application,opponent,tempo,investment,weapon,powered,manifestation,relay,projection,outlet,field}=x.arcaneCast,m=s.arcane?.[a],p=s.arcaneSpells?.[spell],l=s.arcaneLaws?.[m?.law];
  if(!actor.living?.health.hp||!m?.spells?.[spell]?.proven||p?.law!==m.law||!l||p.manual&&!actor.knowledge.includes(p.manual)||!p.components.some(k=>l.principles[k]?.kind==='essence'&&l.principles[k].applications.includes(application)))return null;
  const guard=opponent===undefined;if(!guard&&!disclosedCombatOpponent(s,a,opponent,awareness))return null;
  const seconds=Math.max(p.seconds,guard?2:tempoProfile(tempo).seconds),target={location:actor.location,progress:0,context:{actorId:a,description:p.name+(field?' · attuned field':'')+(manifestation?' · '+manifestation:'')+(relay!==undefined?' · outlet '+(relay+1):'')+(projection?' · projected figure':'')+(guard?' · magical interception':' · '+tempo+' cast'),dc:1,cost:0,seconds,uses:1,requiresKnowledge:p.manual?[p.manual]:[],successFacts:[]},arcaneUse:{spell,application,...(field?{field:true}:{}),...(manifestation?{manifestation}:{}),...(relay!==undefined?{relay}:{}),...(projection?{projection}:{}) ,...(outlet===1?{outlet}: {})},combat:{...(guard?{kind:'guard',mode:'counter',against:'magical'}:{kind:'strike',opponent,damage:1,damageKind:'magical',tempo,...(weapon?{weapon:true,requires:['grip'],...(powered?{weaponPower:true}:{})}:{})}),scaling:'native',repeatable:true,...(investment>1?{investment}:{})}};
  if(!validInvestment(s,target))return null;
  return composedTarget(s,a,'direct-arcane-cast',target);
 }
 if(x.martialDisplace){
  const {technique,opponent,route,direction}=x.martialDisplace,m=s.martial?.[a],method=s.martialTechniques?.[technique];
  if(!actor.living?.health.hp||method?.personalBlade!==a||!bladeConceptAllows(s,method,'displacement')||!bladeConceptReady(s,a,method)||!m.depth?.techniques[technique]?.proven||!actor.knowledge.includes(method.knowledge)||!disclosedCombatOpponent(s,a,opponent,awareness)||!displacementPath(s,a,opponent,route,direction))return null;
  const p=controlProfile('displace-intent'),target={location:actor.location,progress:0,context:{actorId:a,description:method.name+' · '+(direction==='push'?'repel':'draw')+' through manifested intent',dc:1,cost:p.cost,seconds:p.seconds,uses:1,requiresKnowledge:[...new Set([method.knowledge,...s.targets[route].context.requiresKnowledge])],successFacts:[]},martialUse:{law:m.law,technique,application:'intent'},combat:{kind:'control',mode:'displace-intent',opponent,route,direction,requires:p.requires,repeatable:true}};return composedTarget(s,a,'personal-concept-displacement',target);
 }
 if(x.martialSever||x.martialDevour||x.martialBind){
  const {technique,opponent}=x.martialSever??x.martialDevour??x.martialBind,m=s.martial?.[a],method=s.martialTechniques?.[technique],sever=!!x.martialSever,bind=!!x.martialBind,mode=sever?'sever-guard':bind?'bind-intent':'devour-vital';
  if(!actor.living?.health.hp||method?.personalBlade!==a||!bladeConceptAllows(s,method,sever?'sever':bind?'binding':'hunger')||!bladeConceptReady(s,a,method)||!m.depth?.techniques[technique]?.proven||!actor.knowledge.includes(method.knowledge)||!disclosedCombatOpponent(s,a,opponent,awareness))return null;
  const p=controlProfile(mode),target={location:actor.location,progress:0,context:{actorId:a,description:method.name+' · '+(sever?'sever the prepared guard':bind?'bind with sovereign intent':'devour manifested Vital Force'),dc:1,cost:p.cost,seconds:p.seconds,uses:1,requiresKnowledge:[method.knowledge],successFacts:[]},martialUse:{law:m.law,technique,application:'intent'},combat:{kind:'control',mode,opponent,requires:p.requires,repeatable:true}};return composedTarget(s,a,sever?'personal-concept-sever':bind?'personal-concept-binding':'personal-concept-hunger',target);
 }
 if(x.martialSweep){
  const {technique,opponents,tempo,outputCap}=x.martialSweep,m=s.martial?.[a],method=s.martialTechniques?.[technique];
  if(!actor.living?.health.hp||method?.personalBlade!==a||!bladeConceptAllows(s,method,'sweep')||!bladeConceptReady(s,a,method)||!m.depth?.techniques[technique]?.proven||!actor.knowledge.includes(method.knowledge)||!opponents.every(b=>disclosedCombatOpponent(s,a,b,awareness)))return null;
  const target={location:actor.location,progress:0,context:{actorId:a,description:method.name+' · sweeping release',dc:1,cost:0,seconds:Math.max(3,tempoProfile(tempo).seconds),uses:1,requiresKnowledge:[method.knowledge],successFacts:[]},martialUse:{law:m.law,technique,application:'intent'},combat:{kind:'area',opponents:[...opponents].sort(),damage:opponents.length,damageKind:'kinetic',scaling:'native',reach:15,tempo,repeatable:true,requires:['grip','movement'],...(outputCap!==undefined?{outputCap}:{})}};return composedTarget(s,a,'personal-concept-sweep',target);
 }
 if(x.martialStrike){
  const {technique,application,opponent,tempo,investment,weapon}=x.martialStrike,m=s.martial?.[a],method=s.martialTechniques?.[technique],l=s.martialLaws?.[m?.law];
  if(!actor.living?.health.hp||!m?.depth?.techniques[technique]?.proven||method?.law!==m.law||(!method.applications.includes(application)&&!bladeApplication(s,a,technique,application))||method.knowledge&&!actor.knowledge.includes(method.knowledge)||!disclosedCombatOpponent(s,a,opponent,awareness))return null;
  const apexArt=['domain','soul','heavenly','sovereignty','worldborne','primordial'].includes(application);
  if(apexArt&&(l?.mc01?.apex?.[application]?.technique!==technique||!m.mc01?.apex?.completed.includes(application)))return null;
  if(method.personalBlade&&(!bladeApplication(s,a,technique,application)||weapon||investment!==1))return null;
  const projected=['projection','intent','manifestation'].includes(application);
  if(projected){
   const stage=application==='projection'?'external':application;
   // Attainment grants the capability to use any personally proven compatible
   // projection, not just the named breakthrough technique. Native use still
   // checks the method's pathways, knowledge and actual reserve.
   if(!l?.mc01?.embodiment||!m.mc01?.embodiment?.includes(stage))return null;
  }
  // A proven external-force release has a bounded local reach. It is
  // paid native output rather than the force of a physically landed blow.
  const target={location:actor.location,progress:0,context:{actorId:a,description:method.name+' · '+tempo+(projected?' projection':' contact'),dc:1,cost:0,seconds:Math.max(tempoProfile(tempo).seconds,apexArt||application==='manifestation'?5:2),uses:1,requiresKnowledge:method.knowledge?[method.knowledge]:[],successFacts:[]},martialUse:{law:m.law,technique,application},combat:{kind:'strike',opponent,damage:s.embodiedAscension===true&&!projected&&!weapon?bodilyImpact(tempo):1,damageKind:'kinetic',scaling:'native',reach:projected?(method.personalBlade&&application==='intent'?15:10):2,tempo,repeatable:true,...(weapon?{weapon:true}:{}),requires:application==='kick'?['movement']:['grip','movement'],...(investment>1?{investment}:{})}};
  if(!validInvestment(s,target))return null;
  return composedTarget(s,a,'direct-martial-strike',target);
 }
 if(x.martialCounter){
  const {technique,against,investment=1,redirect=false}=x.martialCounter,m=s.martial?.[a],l=s.martialLaws?.[m?.law],method=s.martialTechniques?.[technique],h=actor.living?.health;
  // Sovereignty can meet a local kinetic release through its own active
  // domain. The native technique owner still requires domain, proof and funding.
  const apex=(against==='kinetic'?['sovereignty','worldborne','primordial']:['worldborne','primordial']).find(k=>l?.mc01?.apex?.[k]?.technique===technique&&m.mc01?.apex?.completed.includes(k)&&method?.applications.includes(k));
  const personal=against==='kinetic'&&investment===1&&(m?.depth?.techniques[technique]?.bladeDevelopment&&bladeApplication(s,a,technique,'projection')||method?.personalBlade===a&&bladeConceptAllows(s,method,redirect?'redirection':'ward')&&bladeConceptReady(s,a,method));
  if(redirect&&!(method?.personalBlade===a&&personal&&bladeConceptAllows(s,method,'redirection')))return null;
  const stage=personal?'external':against==='kinetic'&&['external','intent','manifestation'].find(k=>l?.mc01?.embodiment?.[k]?.technique===technique&&m.mc01?.embodiment?.includes(k)&&method?.applications.includes(k==='external'?'projection':k));
  const application=apex||(stage==='external'?'projection':stage);
  if(s.embodiedAscension!==true||!h?.hp||!Number.isSafeInteger(h.stamina)||!application||!m.depth?.techniques[technique]?.proven||method.law!==m.law||method.knowledge&&!actor.knowledge.includes(method.knowledge))return null;
  // Interpose an already mastered local force/intent instead of preparing
  // a complete outward attack. Intact supernatural reflexes are required
  // for the short response; all native funding and guard gates still apply.
  if(stage&&(!l.refinementLaw||(embodiedCapability(s,a).reflexes??0)<8||h.injuries.some(i=>i.blocks?.some(k=>['movement','reflexes'].includes(k)))))return null;
  const seconds=stage?(stage==='manifestation'?2:1)+(investment>=3?1:0):5;
  const target={location:actor.location,progress:0,context:{actorId:a,description:method.name+' · '+(redirect?'return intercepted force':against+' interception'),dc:1,cost:0,seconds,uses:1,requiresKnowledge:method.knowledge?[method.knowledge]:[],successFacts:[]},martialUse:{law:m.law,technique,application},combat:{kind:'guard',mode:'counter',against,scaling:'native',repeatable:true,...(redirect?{redirect:true}:{}),...(investment>1?{investment}:{}),...(against==='magical'?{embodiedWard:true}:{})}};
  if(!validInvestment(s,target))return null;
  return composedTarget(s,a,'personal-martial-counter',target);
 }
 if(x.reinforce){
  const v=x.reinforce,technique=typeof v==='string'?v:v.technique;
  const target={location:actor.location,progress:0,context:{actorId:a,description:'Sustain native reinforcement',dc:1,cost:1,seconds:2,uses:1,requiresKnowledge:[],successFacts:[]},combat:{kind:'reinforce',reinforcement:true,requires:['movement','reinforcement'],repeatable:true,...(typeof v==='string'?{}:{allocation:{focus:v.focus,output:v.output,seconds:v.seconds},...(v.replace?{replace:true}:{})})}};
  if(technique){
   const use=knownMartialReinforcement(s,a,technique);if(!use)return null;
   target.martialUse=use;target.context.cost=0;target.context.description='Sustain '+s.martialTechniques[technique].name;
  }else if(v.spell){
   const p=knownArcaneReinforcement(s,a,v.spell);if(!p?.sustained)return null;
   target.arcaneUse={spell:v.spell,application:'bodily-enchantment'};target.context.description='Sustain '+p.name;target.context.cost=0;target.context.seconds=Math.max(2,p.seconds);
  }else if(v.soul){
   const m=s.souls?.[a],l=s.soulLaws?.[m?.law],cost=l?.manifestation?.costs[1];
   if(!m?.proofs.includes('incarnation')||!Number.isSafeInteger(cost)||cost<=0)return null;
   target.soulAccess={law:m.law,minimum:10,su:Math.ceil(cost/2),form:'incarnation'};
   target.context.cost=0;target.context.description='Concentrate incarnated consciousness';
  }else if(v.genesis){
   const m=s.transmutation?.[a];if(!m?.proofs.includes('metamorphosis'))return null;
   target.transmutationUse={law:m.law,application:'metamorphic'};
   target.context.cost=0;target.context.description='Sustain metamorphic reinforcement';
  }else if(v.runic){
   const site=s.runicSites?.[v.runic],artifact=s.runicArtifacts?.[v.runic],p=s.runicPatterns?.[site?.pattern],l=s.runicLaws?.[p?.law];
   if(!site?.portable||site.host||artifact?.owner!==a||!artifact.proven||!p?.core||!runicCombatApplication(p,l,'brace',true,'kinetic')||p.manual&&!actor.knowledge.includes(p.manual))return null;
   target.runicUse={site:v.runic,application:'brace'};target.context.cost=0;target.context.description='Sustain '+p.name+' brace';target.context.requiresKnowledge=p.manual?[p.manual]:[];
  }else if(v.sacred){
   const m=s.mysticism?.[a],d=s.mysticismSites?.[v.sacred];
   if(!m||m.proofs.length<6||m.manifestation?.site!==v.sacred||d?.law!==m.law||d.patron!==m.patron||d.location!==actor.location||!actor.knowledge.includes(d.fact))return null;
   target.mysticismUse={law:m.law,site:v.sacred,mode:'manifestation',focus:1};target.context.seconds=5;target.context.requiresKnowledge=[d.fact];target.context.description='Concentrate sacred vessel reinforcement';
  }else if(v.spatial){
   const {anchor,application}=v.spatial,m=s.dimensional?.[a],d=s.dimensionalAnchors?.[anchor];
   if(!m?.proofs.includes(application)||!m.anchors.includes(anchor)||d?.law!==m.law||d.location!==actor.location||!actor.knowledge.includes(d.fact))return null;
   target.dimensionalUse={law:m.law,application,anchor};target.context.seconds=application==='fold'?4:3;target.context.requiresKnowledge=[d.fact];
   target.context.description='Concentrate '+application+' within an anchored boundary';
  }else{
   const known=knownBodilyNative(s,a,v.nativeApplication);if(!known)return null;
   const {source,key}=known;target[key]=structuredClone(source[key]);target.context.cost=source.context.cost;target.context.seconds=Math.max(2,source.context.seconds);target.context.requiresKnowledge=[...source.context.requiresKnowledge];
   target.context.description=key==='soulAccess'?'Concentrate incarnated consciousness':'Sustain metamorphic reinforcement';
  }
  if(!combatMethod(s,a,target,v.method))return null;
  const composed=composedTarget(s,a,'personal-sustained-reinforcement',target);
  if(composed&&!technique)try{const proposal={...s,targets:{...s.targets,[composed.id]:composed.target}};validateCombat(proposal);validateArcane(proposal);validateSoul(proposal);validateDimensional(proposal);validateTransmutation(proposal);validateMysticism(proposal);validateRunic(proposal);}catch{return null;}
  return composed;
 }
 if(x.stance){
  // The stamina-enabled bodily pilot owns the cost; no free legacy mana
  // conversion, special technique, coordinate write, or granted permission.
  if(!actor.living?.health.hp||!Object.hasOwn(actor.living.health,'stamina'))return null;
  const hold=x.stance==='hold';
  if(hold&&(!s.embodiedAscension||unpersonified(actor)))return null;
  const target={location:actor.location,progress:0,context:{actorId:a,description:hold?'Brace for two impacts':x.stance==='brace'?'Brace for impact':'Ready an evasive stance',dc:1,cost:hold?10:1,seconds:hold?4:2,uses:1,requiresKnowledge:[],successFacts:[]},
   combat:{kind:'guard',mode:hold?'brace':x.stance,...(hold?{hold:true}:{}),requires:['movement'],repeatable:true}};
  return composedTarget(s,a,'ordinary-stance',target);
 }
 if(x.spatialExchange){const input=x.spatialExchange,mark=spatialMarkDestination(s,a,typeof input==='string'?input:input.mark,4,input.application),m=s.dimensional?.[a];if(!mark)return null;const target={location:actor.location,progress:0,context:{actorId:a,description:mark.name??('Exchange positions with '+m.personalMarks[mark.id].name),dc:1,cost:1,seconds:4,uses:1,requiresKnowledge:[s.dimensionalAnchors[mark.anchor].fact],successFacts:[]},dimensionalUse:{law:m.law,application:'fold',anchor:mark.anchor,returnMark:mark.id,...(mark.application?{markApplication:mark.application}:{})},combat:{kind:'reposition',from:mark.from,to:mark.to,requires:['movement','focus'],repeatable:true}};return composedTarget(s,a,'personal-spatial-exchange',target);}
 if(x.movement){
  // Compose a portion of a known, registered local movement corridor.
  // This is not permission to invent a passage through unknown terrain.
  const h=actor.living?.health,pos=actor.combatCoordinates,{template,to}=x.movement,t=s.targets[template],c=t?.combat,ctx=t?.context;
  if(!h?.hp||!Object.hasOwn(h,'stamina')||pos?.location!==actor.location||template.startsWith('composed-combat-')||t?.secret||t?.location!==actor.location||ctx?.actorId!==a||c?.kind!=='reposition'||!c.repeatable||ctx.requiresKnowledge.some(k=>!actor.knowledge.includes(k))||ctx.successFacts.length||!Object.keys(t).every(k=>['location','progress','context','combat',...exchangeNative].includes(k)))return null;
  const native=exchangeNative.filter(k=>Object.hasOwn(t,k));
  if(native.length&&(native.length!==1||!c.reinforcement||x.movement.technique||x.movement.spell||x.movement.nativeApplication))return null;
  const dx=c.to.x-c.from.x,dy=c.to.y-c.from.y,length=Math.hypot(dx,dy);
  const onSegment=p=>{
   const px=p.x-c.from.x,py=p.y-c.from.y,dot=px*dx+py*dy;
   return px*dy===py*dx&&dot>=0&&dot<=dx*dx+dy*dy;
  };
  // Preserve the authored direction; a return route must be known too.
  const forward=(to.x-pos.x)*dx+(to.y-pos.y)*dy;
  if(!onSegment(pos)||!onSegment(to)||forward<=0)return null;
  const ratio=Math.hypot(to.x-pos.x,to.y-pos.y)/length;
  const target={location:actor.location,progress:0,context:{...ctx,description:'Move along known local route',seconds:native.length?ctx.seconds:Math.max(1,Math.ceil(ctx.seconds*ratio)),cost:native.length?ctx.cost:Math.max(1,Math.ceil(ctx.cost*ratio)),uses:1},combat:{kind:'reposition',from:{x:pos.x,y:pos.y},to:{...to},requires:[...new Set([...(c.requires??[]),'movement'])],repeatable:true}};
  // A shortened powered route still activates the original technique in
  // full. A native-only corridor cannot become a free ordinary route.
  if(native.length){target[native[0]]=structuredClone(t[native[0]]);target.combat.reinforcement=true;}
  // On an ordinary corridor the context amount is a physical effort
  // floor. Adding a technique must not also bill that effort as mana.
  // A route already bound to a native application keeps its own price.
  if(!native.length&&(x.movement.technique||x.movement.spell||x.movement.nativeApplication)){
   if(target.context.cost>1)target.combat.routeEffort=target.context.cost;
   target.context.cost=0;
  }
  if(x.movement.technique){
   const use=knownMartialReinforcement(s,a,x.movement.technique);
   if(!use||exchangeNative.some(k=>Object.hasOwn(t,k)))return null;
   target.martialUse=use;target.combat.reinforcement=true;
  }
  if(x.movement.spell){
   const id=x.movement.spell,p=knownArcaneReinforcement(s,a,id);
   if(native.length||!p)return null;
   target.arcaneUse={spell:id,application:'bodily-enchantment'};target.combat.reinforcement=true;
   // Arcane owns the activation expenditure. Preserve the route's
   // geometrical travel time and the spell's minimum casting duration.
   target.context.seconds=Math.max(target.context.seconds,p.seconds);
  }
  if(x.movement.nativeApplication){
   // Reuse a known local application of the practitioner's own discipline.
   // The route supplies geometry; the native example supplies only the
   // application, minimum action duration and access requirements.
   const id=x.movement.nativeApplication,source=s.targets[id],sc=source?.context;
   if(native.length||id.startsWith('composed-combat-')||source?.secret||source?.location!==actor.location||sc?.manifestation||sc?.actorId!==a||sc.requiresKnowledge.some(k=>!actor.knowledge.includes(k)))return null;
   const key=source.dimensionalUse?'dimensionalUse':source.transmutationUse?'transmutationUse':null;
   if(!key||!Object.keys(source).every(k=>['location','progress','context','combat',key].includes(k))||source.combat&&(source.combat.kind!=='reposition'||!source.combat.reinforcement))return null;
   const use=source[key],valid=key==='dimensionalUse'?Object.keys(use).every(k=>['law','application','anchor'].includes(k))&&['weave','fold'].includes(use.application)&&s.dimensional?.[a]?.law===use.law&&s.dimensional[a].proofs.includes(use.application):Object.keys(use).every(k=>['law','application'].includes(k))&&use.application==='metamorphic'&&s.transmutation?.[a]?.law===use.law&&s.transmutation[a].proofs.length>=12;
   if(!valid)return null;
   target[key]=structuredClone(use);target.combat.reinforcement=true;
   target.context.seconds=Math.max(target.context.seconds,sc.seconds);
   target.context.cost=sc.cost;
   target.context.requiresKnowledge=[...new Set([...target.context.requiresKnowledge,...sc.requiresKnowledge])];
   // A named locomotor expression shapes this already known native application.
   // The corridor still owns geometry, and the native planner owns every cost.
   if(!combatMethod(s,a,target,x.movement.method))return null;
  }
  const composed=composedTarget(s,a,template,target);
  if(composed&&(native.length||x.movement.nativeApplication))try{const proposal={...s,targets:{...s.targets,[composed.id]:composed.target}};validateCombat(proposal);validateDimensional(proposal);validateTransmutation(proposal);validateArcane(proposal);validateMartial(proposal);}catch{return null;}
  return composed;
 }
 if(x.template.startsWith('composed-combat-'))return null;
 const t=s.targets[x.template],p=t?.combat,context=t?.context;
 const known=t=>t?.location===actor.location&&!t.secret&&t.context?.actorId===a&&t.context.requiresKnowledge.every(k=>actor.knowledge.includes(k));
 if(!actor.living?.health.hp||!known(t)||p?.repeatable!==true||context.successFacts.length)return null;
 const guard=!Object.hasOwn(x,'opponent');
 if(guard){
  // A known native counter establishes how a formula may intercept an
  // actual channel. A new spell must pass that same native application.
  if(p.kind!=='guard'||p.mode!=='counter'||p.scaling!=='native')return null;
 }else{
  const b=s.actors[x.opponent];
  if(p.kind!=='strike'||!b?.living?.health.hp||b.location!==actor.location||x.opponent===a)return null;
 }
 if(t.beastUtility||p.hunterKit||p.naturalForm||p.scaling==='patronage'||t.covenantUse||t.mysticismUse||t.godhoodUse||t.arcaneUse?.origin||t.soulAccess?.trait||t.dimensionalUse?.authority||t.runicUse&&['network','array','construct','relay','authority'].some(k=>Object.hasOwn(t.runicUse,k)))return null;
 // A target must already be locally disclosed by a known encounter; never
 // enumerate hidden actors or grant lethal authority against another foe.
 if(!guard&&x.opponent!==p.opponent&&(p.fatal||p.injury||!disclosedCombatOpponent(s,a,x.opponent,awareness)))return null;
 const target=structuredClone(t);target.progress=0;target.context.uses=1;
 if(!guard)target.context.seconds=Math.max(context.seconds,tempoProfile(x.tempo).seconds);
 if(x.spell){const m=s.arcane?.[a],spell=s.arcaneSpells?.[x.spell];if(!t.arcaneUse||Object.keys(t.arcaneUse).some(k=>!['spell','application'].includes(k))||!m?.spells?.[x.spell]?.proven||spell?.law!==m.law)return null;target.arcaneUse.spell=x.spell;target.context.seconds=Math.max(target.context.seconds,spell.seconds);}
 if(x.technique){
  const m=s.martial?.[a],tech=s.martialTechniques?.[x.technique];
  if(!target.martialUse||!m?.depth?.techniques[x.technique]?.proven||tech?.law!==m.law||!tech.applications.includes(target.martialUse.application))return null;
  target.martialUse.technique=x.technique;
 }
 if(x.inscription){
  // A replacement is a personally owned, demonstrated local instrument.
  // The source supplies the already established offensive/counter use;
  // the actual replacement supplies its own grammar, cost, wear and charge.
  const id=x.inscription,site=s.runicSites?.[id],v=s.runicArtifacts?.[id],pattern=site&&s.runicPatterns[site.pattern],law=pattern&&s.runicLaws[pattern.law];
  if(!target.runicUse||!Object.keys(target.runicUse).every(k=>['site','application'].includes(k))||!site||site.host||!v?.proven||v.owner!==a||!site.portable&&site.location!==actor.location||!pattern||!law||s.runic?.[a]?.law!==pattern.law||pattern.manual&&!actor.knowledge.includes(pattern.manual)||!pattern.glyphs.some(k=>law.glyphs[k]?.kind==='root'&&law.glyphs[k].application===target.runicUse.application))return null;
  target.runicUse.site=id;
 }
 if(!guard){target.combat.opponent=x.opponent;target.combat.tempo=x.tempo;}
 if(x.investment===1)delete target.combat.investment;else target.combat.investment=x.investment;
 if(!validInvestment(s,target))return null;
 const composed=composedTarget(s,a,x.template,target);
 if(composed&&x.inscription)try{validateRunic({...s,targets:{...s.targets,[composed.id]:composed.target}});}catch{return null;}
 return composed;
}
// Bind a proven native expression to its compatible ordinary combat delivery.
function combatMethod(s,a,target,method){
 if(method===undefined)return true;
 const root=s.targets[method+'-prove'],actor=s.actors[a];
 if(!root||!actor?.knowledge.includes('fact-'+method)||!actor.knowledge.includes('fact-'+method+'-proven'))return false;
 if(target.soulAccess){
  const p=root.soulAccess,r=target.soulAccess;
  if(!method.startsWith('original-soul-')||p?.personal!==a||!p.form||p.form!==r.form||p.law!==r.law||!soulMethodProven(s,a,method))return false;
  Object.assign(r,{focus:[...p.focus],personal:a,minimum:Math.max(r.minimum,p.minimum)});
 }else if(target.dimensionalUse){
  const p=root.dimensionalUse,r=target.dimensionalUse;
  if(!method.startsWith('original-spatial-')||!p?.routing||p.personal&&p.personal!==a||p.law!==r.law||p.application!==r.application||r.authority||!spatialMethodProven(s,a,method))return false;
  // An independently demonstrated transferable weave retains its original
  // routing without becoming the student's personal manifestation.
  Object.assign(r,{routing:[...p.routing],...(p.personal?{personal:a}:{})});
 }else if(target.transmutationUse){
  const p=root.transmutationUse,r=target.transmutationUse;
  if(!method.startsWith('original-genesis-')||p?.personal!==a||p.law!==r.law||p.application!==r.application||!genesisMethodProven(s,a,method))return false;
  Object.assign(r,{coupling:{...p.coupling},personal:a});
 }else if(target.mysticismUse){
  const p=root.mysticismUse,r=target.mysticismUse;
  if(!method.startsWith('original-mystic-')||p?.law!==r.law||p.site!==r.site||r.mode!=='manifestation'||!mysticMethodProven(s,a,method))return false;
  r.focus=p.focus;
 }else if(target.godhoodUse){
  const p=root.godhoodUse,r=target.godhoodUse;
  if(!method.startsWith('original-divine-')||p?.law!==r.law||p.domain!==r.domain||r.mode!=='anchor'||!divineMethodProven(s,a,method))return false;
  r.shaping=p.shaping;
 }else return false;
 target.context.requiresKnowledge=[...new Set([...target.context.requiresKnowledge,'fact-'+method,'fact-'+method+'-proven'])];
 target.context.description=s.world.entities[method].name+' · '+target.context.description;
 return true;
}
function composedTarget(s,a,template,target){
 const id='composed-combat-'+hash([a,template,target]).slice(0,32);
 if(s.targets[id]){
  const original=structuredClone(s.targets[id]);original.progress=0;
  if(hash(original)!==hash(target))return null;
  return {id,target:s.targets[id]};
 }
 return {id,target};
}
// Offer personally known direct applications to the same tactical planner.
// No permission is generated, and no opponent's private reserves or
// capabilities enter the choices. Composition still validates each use.
// Select real projected outlets and learned applications, including a
// separately funded secondary outlet. Projected casts remain single-stream.
function projectionAttacks(s,a,arc,awareness,root){
 const result=[],opponents=responseOpponents(s,a,awareness);
 for(const v of activeSustainedCircuits(s,a,arc)){
  const design=arc.middle?.personalProjections?.[v.spell];
  if(!v.projection||!design||root&&root!==v.spell)continue;
  for(const spell of [v.spell,...Object.keys(design.applications??{})]){
   const def=s.arcaneSpells[spell];
   if(!arc.spells[spell]?.proven||!def||def.manual&&!s.actors[a].knowledge.includes(def.manual))continue;
   for(const application of ['heat','move']){
    if(!def.components.some(k=>s.arcaneLaws[arc.law].principles[k]?.kind==='essence'&&s.arcaneLaws[arc.law].principles[k].applications.includes(application)))continue;
    for(const opponent of opponents){
     const cast={spell,application,opponent,tempo:'quick',investment:1,projection:v.spell===spell?true:v.spell};
     result.push({arcaneCast:cast});
     if(v.echo)result.push({arcaneCast:{...cast,outlet:1}});
    }
   }
  }
 }
 return result;
}
// Associate a practised response with its precise underlying action.
// The normal NPC planner still checks availability, expenditure, range,
// deadlines and target-specific permissions. Only its winning action runs.
function personalCombatOptions(s,a,seen,options){
 const offers=new Map();let signatures;
 if(restrictedTitle(s,a))return offers;
 const responders=responseOpponents(s,a,seen);
 for(const {record:v,response:r} of practisedResponses(s,a)){
  const key=v.discipline,field=expressionUses[key];
  if(!s[trainingOwners[key]]?.[a]||!field)continue;
  for(const foe of requiresOpponent(r)?responders:[undefined]){
   let cast,id,t;
   if(r.composition){
    cast=structuredClone(r.composition);
    if(cast.covenantCombat)continue; // Requests are never granted by a recipe.
    const input=Object.hasOwn(cast,'template')?cast:cast[Object.keys(cast)[0]];
    if(foe)input.opponent=foe;
    if(!validComposition(cast))continue;
    const x=composeCombat(s,a,cast,seen);if(!x)continue;
    id=x.id;t=x.target;
   }else{
    id=r.invoke;t=s.targets[id];
    if(!t||t.context?.actorId!==a||t.secret||t.opportunity||t.context.manifestation)continue;
   }
   const c=t.combat;
   if(!t[field]||!c||offers.has(id)||c.forceCap!==undefined||c.outputCap!==undefined||c.fatal||c.injury)continue;
   if(c.kind==='strike'){
    if(!responders.includes(c.opponent)||foe&&foe!==c.opponent)continue;
   }else if(c.kind==='guard'&&c.mode==='counter'||c.kind==='reinforce'){
    if(![...seen.threats.values()].some(x=>x.kind===(c.against??'kinetic')))continue;
   }else continue;
   const target=s.actors[c.opponent],pos=s.actors[a].combatCoordinates,other=target?.combatCoordinates;
   const distance=pos&&other&&pos.location===other.location?Math.hypot(pos.x-other.x,pos.y-other.y):undefined;
   const design={from:v.foundation,response:r.id,...(c.opponent?{opponent:c.opponent}:{})};
   const art=choosePersonalResponse(s,a,key,design,hash,distance,v);
   if(!art||!coversResponse(s,art,t.context.seconds))continue;
   const expression={id:art.id,discipline:key,name:art.name,response:r.id,application:r.name,...(r.variation?{variation:structuredClone(r.variation)}:{})};
   offers.set(id,{art,expression});
   if(cast){
    signatures??=new Set(options.map(hash));
    const signature=hash(cast);
    if(!signatures.has(signature)){options.push(cast);signatures.add(signature);}
   }
  }
 }
 return offers;
}
function nativeCombatChoices(s,a,awareness){
 const actor=s.actors[a],choices=[],channels=new Set([...awareness.threats.values()].map(x=>x.kind)),responders=responseOpponents(s,a,awareness),retaliate=responders.length>0;
 const offer=(key,fields,against,explicit=false,damageKinds=[undefined])=>{
  for(const channel of against)if(channels.has(channel))choices.push({[key]:{...fields,investment:1,...(explicit?{against:channel}:{})}});
  if(retaliate)for(const opponent of responders)for(const damageKind of damageKinds)for(const tempo of s.embodiedAscension===true&&key!=='divineCast'?['quick','committed','heavy']:['quick'])choices.push({[key]:{...fields,investment:1,opponent,tempo,...(damageKind?{damageKind}:{})}});
 };
 // The same attained bodily counter available to the player is also
 // available to an independent practitioner. Composition checks the
 // completed technique, actual force, stamina and typed opposition.
 const martial=s.martial?.[a],ml=s.martialLaws?.[martial?.law];
 for(const application of ['worldborne','primordial']){
  const technique=ml?.mc01?.apex?.[application]?.technique;
  if(!technique||!martial.mc01?.apex?.completed.includes(application)||!martial.depth?.techniques[technique]?.proven)continue;
  for(const against of ['kinetic','magical'])if(channels.has(against))choices.push({martialCounter:{technique,against}});
 }
 // A readied projected interception is a deliberate response to visible
 // native pressure, not an unsolicited permanent guard or generic shield.
 const cues=[...awareness.threats.values()].filter(x=>x.martialPreparation);
 if(s.embodiedAscension===true&&cues.length)for(const stage of ['external','intent','manifestation']){
  const technique=ml?.mc01?.embodiment?.[stage]?.technique;
  if(!technique||!martial.mc01?.embodiment?.includes(stage)||!martial.depth?.techniques[technique]?.proven)continue;
  choices.push({martialCounter:{technique,against:'kinetic'}});
  if(cues.some(x=>x.concentrated))for(const investment of [2,3,4])choices.push({martialCounter:{technique,against:'kinetic',investment}});
 }
 if(retaliate)for(const [technique,proof] of Object.entries(martial?.depth?.techniques??{})){
  const method=s.martialTechniques[technique];if(!proof.proven||!method)continue;
  if(method.bladeConcept){const opponents=responders.slice(0,3);if(opponents.length>=2&&bladeConceptAllows(s,method,'sweep'))choices.push({martialSweep:{technique,opponents,tempo:'committed'}});if(bladeConceptAllows(s,method,'sever'))for(const opponent of responders)if(activeCombatGuard(s,opponent))choices.push({martialSever:{technique,opponent}});if(bladeConceptAllows(s,method,'hunger'))for(const opponent of responders)if(awareness.threats.get(opponent).martial||awareness.threats.get(opponent).martialPreparation)choices.push({martialDevour:{technique,opponent}});if(bladeConceptAllows(s,method,'binding'))for(const opponent of responders)choices.push({martialBind:{technique,opponent}});if(bladeConceptAllows(s,method,'displacement'))for(const opponent of responders)for(const route of Object.keys(s.targets))if(displacementPath(s,a,opponent,route,'push'))choices.push({martialDisplace:{technique,opponent,route,direction:'push'}});continue;}
  for(const application of [...method.applications,...(method.personalBlade?['projection','intent'].filter(k=>bladeApplication(s,a,technique,k)):[])]){
   const apexArt=!!ml?.mc01?.apex?.[application]&&ml.mc01.apex[application].technique===technique&&martial.mc01?.apex?.completed.includes(application);
   if(!apexArt&&!['strike','punch','kick','projection','intent','manifestation'].includes(application)){
    // A practitioner can know a thrust without possessing a native focus.
    // Offer only the close weapon delivery for a weapon-specific action.
    if(retaliate&&s.embodiedAscension&&['cut','thrust'].includes(application)&&s.goods?.equipment?.[a]?.weapon)
     for(const opponent of responders)if(withinContact(s,a,opponent))
      choices.push({martialStrike:{technique,application,opponent,tempo:'quick',investment:1},imbue:'weapon'});
    continue;
   }
   for(const opponent of responders){
    const tempos=s.embodiedAscension===true&&(apexArt||['strike','punch','kick'].includes(application))?['quick','committed','heavy']:['quick'];
    for(const tempo of tempos)choices.push({martialStrike:{technique,application,opponent,tempo,investment:1}});
    // When an independently witnessed contact fails against protection,
    // an attained apex art can concentrate more of its real reserve.
    // Eligibility, cost, range and reaction exposure remain native checks.
    if(apexArt&&ml.mc01.refinementDepthPercent&&witnessedCombatObstruction(awareness))for(const investment of [2,4])choices.push({martialStrike:{technique,application,opponent,tempo:'heavy',investment}});
   }
  }
 }
 for(const [technique,proof] of Object.entries(martial?.depth?.techniques??{}))if(proof.proven&&channels.has('kinetic')){const method=s.martialTechniques[technique];if(proof.bladeDevelopment&&bladeApplication(s,a,technique,'projection')||bladeConceptAllows(s,method,'ward'))choices.push({martialCounter:{technique,against:'kinetic'}});if(bladeConceptAllows(s,method,'redirection'))choices.push({martialCounter:{technique,against:'kinetic',redirect:true}});}
 const equipped=equipmentView(s,a).equipment?.weapon;
 if(retaliate&&equipped?.system==='martial'&&equipped.channel==='kinetic')for(const [technique,proof] of Object.entries(martial?.depth?.techniques??{})){
  const method=s.martialTechniques[technique];if(!proof.proven||!method)continue;
  for(const application of method.applications)if(['strike','cut','thrust'].includes(application))for(const opponent of responders)choices.push({martialStrike:{technique,application,opponent,tempo:'quick',investment:1,weapon:true}});
 }
 const arc=s.arcane?.[a],al=s.arcaneLaws?.[arc?.law];
 for(const [spell,proof] of Object.entries(arc?.spells??{})){
  const def=s.arcaneSpells[spell];if(!proof.proven||!def||def.manual&&!actor.knowledge.includes(def.manual))continue;
  // Prepared sustained circuits use the same native locality, expiry and
  // funding checks as player casts. Do not offer unprepared circuits.
  if(def.sustained&&!activeSustainedCircuits(s,a,arc).some(v=>v.spell===spell))continue;
  for(const application of ['heat','move'])if(def.components.some(k=>al.principles[k]?.kind==='essence'&&al.principles[k].applications.includes(application))){
   offer('arcaneCast',{spell,application},['magical']);
   if(arc.circle>=6&&arc.middle?.field?.location===actor.location&&arc.middle.field.until>s.time)offer('arcaneCast',{spell,application,field:true},['magical']);
   // An already raised local expression is a separate lawful response.
   // Native use rechecks the exact circuit, application, expiry and funding.
   for(const manifestation of ['release','domain','world','personal']){
    const apex=manifestation==='world'||manifestation==='personal',active=apex?arc.apex?.world:arc.advanced?.[manifestation],mobile=manifestation==='release'&&arc.advanced?.personalReleases?.[active?.signature]?.mobile;
    if(active&&(active.location===actor.location||mobile)&&active.until>s.time&&arc.advanced?.integrated?.includes(spell)&&(manifestation!=='personal'||arc.apex?.personal?.application===application))offer('arcaneCast',{spell,application,manifestation},['magical']);
   }
   const release=arc.advanced?.release,array=arc.advanced?.personalReleases?.[release?.signature];if(retaliate&&array?.mode==='relay'&&(release.signature===spell||array.applications?.includes(spell))&&release.location===actor.location&&release.until>s.time)for(let relay=0;relay<array.anchors.length;relay++)for(const opponent of responders)choices.push({arcaneCast:{spell,application,opponent,tempo:'quick',investment:1,manifestation:'release',relay}});
   if(retaliate&&equipped?.system==='arcane'&&equipped.channel==='magical')for(const opponent of responders)choices.push({arcaneCast:{spell,application,opponent,tempo:'quick',investment:1,weapon:true}});
  }
 }
 if(retaliate&&arc)choices.push(...projectionAttacks(s,a,arc,awareness));
 const soul=s.souls?.[a];
 for(const [form,rank] of Object.entries({projection:9,incarnation:10,split:11,domain:12,world:16,primordial:18}))if((soul?.proofs.length??0)>=rank)offer('soulCast',{form},['spiritual']);
 const chorus=soul?.manifestations?.chorus;if(retaliate&&chorus?.until>s.time&&chorus.location===actor.location)for(const opponent of responders){choices.push({soulCast:{form:'domain',opponent,tempo:'quick',investment:1,chorus:chorus.id}});for(const chorusApplication of Object.keys(soul.manifestations.personalChoruses?.[chorus.id]?.applications??{}))choices.push({soulCast:{form:'domain',opponent,tempo:'quick',investment:1,chorus:chorus.id,chorusApplication}});}
 const space=s.dimensional?.[a];
 for(const anchor of space?.anchors??[])if(s.dimensionalAnchors[anchor]?.location===actor.location)for(const application of ['weave','fold'])if(space.proofs.includes(application)){
  offer('spatialCast',{anchor,application},['kinetic','magical'],true);
  // A locally maintained authority may enhance a paid release; the native
  // planner rechecks duration, actual reserves and strain for every action.
  if(space.authority?.anchor===anchor&&space.authority.until>s.time)offer('spatialCast',{anchor,application,authority:true},['kinetic','magical'],true);
 }
 if(s.transmutation?.[a]?.form?.remaining>0)offer('genesisCombat',{},['kinetic']);
 for(const mode of ['manifestation','domain','incarnation']){const sacred=s.mysticism?.[a]?.[mode];if(sacred?.remaining>0&&sacred.until>s.time)offer('sacredCast',{site:sacred.site,...(mode==='manifestation'?{}:{mode})},['magical','spiritual'],true,['magical','spiritual']);}
 const radiant=sacredRadiance(s,a,s.mysticism?.[a]?.manifestation?.mission);
 if(retaliate&&radiant)for(const opponent of responders)choices.push({sacredCast:{site:radiant.site,embodiment:radiant.mission,opponent,tempo:'quick',damageKind:radiant.channel,investment:1}});
 const firmament=s.divineFirmaments?.[a],divine=firmament?.anchor;
 if(firmament?.proofs.length>=3&&s.divineDomains[firmament.domain]?.location===actor.location)offer('divineCast',{domain:firmament.domain,mode:'domain'},['kinetic','magical','spiritual'],true,['magical','spiritual']);
 if(divine?.location===actor.location){
  offer('divineCast',{domain:divine.domain},['kinetic','magical','spiritual'],true,['magical','spiritual']);
  const m=s.divineFirmaments[a];if(m.proofs.length>=6)offer('divineCast',{domain:divine.domain,mode:'authority'},['kinetic','magical','spiritual'],true,['magical','spiritual']);if(m.proofs.length>=7&&m.manifestation?.remaining>0&&m.manifestation.until>s.time)offer('divineCast',{domain:divine.domain,mode:'manifestation'},['kinetic','magical','spiritual'],true,['magical','spiritual']);
 }
 for(const [site,artifact] of Object.entries(s.runicArtifacts??{})){
  const def=s.runicSites[site];if(artifact.owner!==a||!artifact.proven||!def.portable&&def.location!==actor.location||def.host&&(!hostSound(s,a,def)||equipped?.item!==def.host.item))continue;
  const pattern=s.runicPatterns[def.pattern],law=s.runicLaws[pattern.law];
  for(const application of new Set(pattern.glyphs.filter(k=>law.glyphs[k]?.kind==='root').map(k=>law.glyphs[k].application))){
   const fields={site,application},against=def.host?[]:['kinetic','magical'];
   offer('runicCast',fields,against,true);
   if(def.portable||def.host||!pattern.core)continue;
   const m=s.runic?.[a],linked=artifact.donor&&s.runicArtifacts[artifact.donor]?.owner===a;
   if(linked&&m?.order>=7&&law.maxOrder>=10)offer('runicCast',{...fields,network:true},against,true);
   if(law.maxOrder!==16)continue;
   const array=linked&&m?.order>=11,authority=artifact.apex?.authority?.application===application&&artifact.apex.authority.until>s.time;
   if(array)offer('runicCast',{...fields,array:true},against,true);
   if(authority)offer('runicCast',{...fields,authority:true},against,true);
   if(array&&authority)offer('runicCast',{...fields,array:true,authority:true},against,true);
  }
 }
 // Offer proven personal variants of compatible native deliveries, not a
 // separate decision tree or an automatic activation. Actual cost and
 // tactical suitability remain with the existing NPC combat planner.
 for(const choice of [...choices]){
  const key=Object.keys(choice)[0],v=choice[key],prefix={soulCast:'soul',spatialCast:'spatial',genesisCombat:'genesis',sacredCast:'mystic',divineCast:'divine'}[key];
  if(!prefix)continue;
  for(const fact of actor.knowledge)if(fact.startsWith('fact-original-'+prefix+'-')&&fact.endsWith('-proven')){
   const method=fact.slice(5,-7),candidate={[key]:{...v,method}};
   if(composeCombat(s,a,candidate,awareness))choices.push(candidate);
  }
 }
 // Covenant's independent exact permission is not a fallback capability.
 // Its existing authorised target remains eligible through ordinary NPC goals.
 // Observed resistance may justify spending more on a personally known
 // direct attack. Retain the ordinary alternatives; the existing tactical
 // ranking, investment ceiling and planner decide whether the extra cost
 // is worthwhile and feasible. No hidden defence values or new permissions.
 const stronger=[],pressure=new Map();
 for(const option of choices){
  const [key,fields]=Object.entries(option)[0];
  if(key==='martialCounter'&&fields.against==='kinetic'&&!fields.redirect&&!fields.investment&&s.embodiedAscension&&
     !actor.agency.goals.some(g=>!g.done&&s.targets[g.targetId]?.combat)&&repeatedPressure(s,awareness,'kinetic').hits>=2&&
     !choices.some(x=>x.martialCounter?.technique===fields.technique&&x.martialCounter.investment===2))
    stronger.push({martialCounter:{...fields,investment:2}});
  if(fields.investment!==1||fields.chorus)continue;
  // A penetrated paid interception justifies a stronger owned counter.
  // The existing native investment planner owns its cost, attainment,
  // channel and remaining apparatus; no defence is created by preview.
  if(fields.opponent===undefined){
   if(s.embodiedAscension!==true||key==='divineCast'||key==='martialCounter'||actor.agency.goals.some(g=>!g.done&&s.targets[g.targetId]?.combat))continue;
   const channel=fields.against??({arcaneCast:'magical',soulCast:'spiritual',genesisCombat:'kinetic'})[key];
   const penetrated=awareness.defences.filter(d=>d.mode==='counter'&&d.kind===channel&&d.damage>0&&awareness.threats.has(d.opponent)).slice(0,3);
   if(!pressure.has(channel))pressure.set(channel,repeatedPressure(s,awareness,channel).hits);
   const streams=Math.min(4,Math.max(1+penetrated.length,pressure.get(channel)));
   for(let investment=2;investment<=streams;investment++)stronger.push({[key]:{...fields,investment}});
   continue;
  }
  const stopped=setbacks(awareness,fields.opponent)
   .filter(e=>['combat-countered','combat-suppressed'].includes(e.outcome));
  const projected=s.embodiedAscension===true&&key==='martialStrike'&&['projection','intent','manifestation'].includes(fields.application);
  // Do not forget the intensity of an actual failed release just because
  // the next response missed or the practitioner switched techniques.
  // Successful contact without a decisive finish also establishes a real
  // engagement. A serious combatant can concentrate a known release even
  // if the weaker version landed. Native funding and form gates still apply.
  const engaged=s.embodiedAscension===true&&key!=='divineCast'&&actor.agency.personality.ambition>actor.agency.personality.caution?awareness.history.filter(e=>e.opponent===fields.opponent&&['combat-hit','combat-staggered'].includes(e.outcome)).slice(0,3).length:0;
  const ceiling=s.embodiedAscension===true?Math.min(4,Math.max(1+stopped.length,1+engaged,...stopped.map(e=>(e.investment??1)+1))):1+stopped.length;
  for(let investment=2;investment<=ceiling;investment++){
   stronger.push({...option,[key]:{...fields,investment}});
   if(projected&&stopped.length>=2)stronger.push({[key]:{...fields,investment,tempo:'committed'}},{[key]:{...fields,investment,tempo:'heavy'}});
  }
 }
 return choices.concat(stronger);
}
// A brief recovery action is an ordinary physical capability, not a
// site-specific technique. Earned physiological healing uses the health owner; no mana or native reserve recovery.
function contextualBreathing(s,a){
 const actor=s.actors[a],h=actor.living?.health,recovery=activeRecovery(s,a);
 if(!h?.hp||!recovery&&(!Object.hasOwn(h,'stamina')||h.stamina>=h.maxStamina)&&!naturalRecovery(s,a,10,true))return null;
 // An independently fighting actor can recover only for the remaining
 // physical opening, rather than always losing ten seconds to a rest.
 // Ordinary stamina restoration and explicit player breathing are unchanged.
 // An exhausted actor retains the established longer stamina-restoration
 // option. A short physical opening alone grants no extra restoration.
 const lowStamina=Number.isSafeInteger(h.stamina)&&h.stamina<=Math.floor(h.maxStamina/4);
 const natural=actor.wildlife&&s.embodiedAscension?s.evolvedAbilities?.[a]?.readyAt:undefined;
 const seconds=recovery&&personalDefender(s,a)&&!lowStamina?Math.min(10,recovery.until-s.time):
  natural>s.time&&!lowStamina?Math.min(10,natural-s.time):10;
 const target={location:actor.location,progress:0,context:{actorId:a,description:'Catch your breath',dc:1,cost:0,seconds,uses:1,requiresKnowledge:[],successFacts:[]},combat:{kind:'recover',repeatable:true}};
 const id='combat-breath-'+hash([a,target]).slice(0,32);
 return {id,target:s.targets[id]??target};
}
// Optional practice is visible only to its owner or to the GM for a
// world-controlled actor. Asking for an option never allocates a target.
export function inspectFightingDevelopment(s,actorId,principal){
 s=checkState(s,true);
 if(!gmNativePractitioner(s,actorId,principal)&&(!authorized(s,principal,actorId)||s.actors[actorId].agency))throw Error('unauthorized');
 return {revision:s.revision,time:s.time,options:practiceQuotes(s,actorId,principal)};
}
function practiceQuotes(s,actorId,principal){
 const options=[];
 for(const {targetId,target,skill,item,tradition} of practiceOptions(s,actorId,hash)){
  const intent='attempt',planning={...s,targets:{...s.targets,[targetId]:target}};
  const p=planAction(planning,{actorId,targetId,intent},principal);
  if(p.reason)continue;
  const c=target.context;
  options.push({targetId,intent,skill,description:c.description,seconds:p.action.seconds,stamina:p.exertion.cost,
   effort:c.check.effort,dc:c.dc,...(tradition?{tradition}:{}),...(item?{item}:{}),...(c.method?{method:{...c.method}}:{})});
 }
 return options;
}
export function inspectCombatComposition(s,actorId,principal,composition){
 validate(s);
 const npc=contextualNpcCombat(s,{actorId,intent:'attempt',inputs:{composition}},principal);
 if(!npc&&(!authorized(s,principal,actorId)||s.actors[actorId].agency))throw Error('unauthorized');
 return previewComposition(s,actorId,principal,composition);
}
function previewComposition(s,actorId,principal,composition,named=false){
 if(validComposition(composition)&&composition.covenantCombat){const x=covenantCombatPlan(s,actorId,composition.covenantCombat);if(!x)return {ready:false,reason:'composition-capability'};const p=planAction(x.state,{actorId,targetId:x.targetId,intent:'attempt'},principal);return p.reason?{ready:false,reason:p.reason}:{ready:true,targetId:x.targetId,applicationId:x.applicationId,...(x.authorizations?{authorizations:x.authorizations}:{authorizationId:x.authorizationId}),intent:'attempt',inputs:{composition:structuredClone(composition)},seconds:p.action.seconds,expenditure:combatExpenditure(p),requiresIndependentPermission:true};}
 const x=composeCombat(s,actorId,composition);if(!x)return {ready:false,reason:'composition-capability'};
 const p=previewComposedAction(s,actorId,principal,composition,x);
 return named&&p.ready?{...p,description:x.target.context.description}:p;
}
function previewComposedAction(s,actorId,principal,composition,x){
 const planning={...s,targets:{...s.targets,[x.id]:x.target}};
 // Check existing combat registration and the actual execution planner.
 try{validateCombat(planning);validateArcane(planning);validateMartial(planning);validateRunic(planning);}catch{return {ready:false,reason:'composition-capability'};}
 const p=planAction(planning,{actorId,targetId:x.id,intent:'attempt'},principal);
 const funding=!p.reason&&!p.combat?.combination&&x.target.combat?.repeatable?fundingCeiling(planning,actorId,p):null;
 return p.reason?{ready:false,reason:p.reason}:{ready:true,targetId:x.id,intent:'attempt',inputs:{composition:structuredClone(composition)},seconds:p.action.seconds,expenditure:combatExpenditure(p),...(p.combat?.combination?{combination:{...p.combat.combination}}:{}),...(p.combat?.feint?{feint:{...p.combat.feint}}:{}),...(p.combat?.imbuement?{imbuement:{...p.combat.imbuement}}:{}),...(p.combat?.fighting?{fighting:{...p.combat.fighting}}:{}),...(p.combat?.style?{style:{...p.combat.style}}:{}),...(funding?{funding}:{}),...(p.combat?.kind==='strike'&&p.combat.offense?{preparedDelivery:{system:p.combat.offense.system,channel:x.target.combat.damageKind,output:p.combat.physical.onSuccess.damage}}:{}),...(p.combat?.kind==='area'&&p.combat.offense?{preparedArea:{system:p.combat.offense.system,channel:x.target.combat.damageKind,output:p.combat.controlledOutput?.output??p.combat.offense.potentialDamage,contacts:p.combat.impacts.map(i=>({opponent:i.opponent,output:i.physical.onSuccess.damage}))}}:{}),...(p.combat?.interceptions?{interceptions:p.combat.interceptions}:{}),...(p.combat?.kind==='guard'&&p.combat.counter?{preparedCounter:{...p.combat.counter}}:{}),...(p.combat?.controlledOutput?{controlledOutput:{...p.combat.controlledOutput}}:{}),...(p.combat?.controlledForce?{controlledForce:{...p.combat.controlledForce,output:p.combat.bodilyOutput}}:{}),...(p.technique?.geography?{geography:{scope:p.technique.geography.scope,regions:[...p.technique.geography.regions],mode:p.technique.geography.guard?'intercept':p.technique.geography.annihilation?'annihilate':'release',preparedOutputPerRegion:p.technique.geography.output}}:{})};
}

// The gameplay host may allow one already-aware opponent to finish an
// independently selected, shorter local action during preparation.
// Both actions still enter the same resolver and shared clock.
// In-memory mechanical resolution is also used by isolated historical tests.
// All durable or live GM authoring enters the current-only resolver below.
export function resolve(s,q,principal){return resolveAction(s,q,principal,false);}
export function resolveCurrent(s,q,principal){
 return currentAction(s,q,principal,false);
}
function currentAction(s,q,principal,validated){
 const obsolete=currentRulesReason(s);if(obsolete)return {state:s,result:{status:'rejected',reason:obsolete}};
 const out=resolveAction(s,q,principal,false,undefined,validated,undefined,undefined,undefined,false,true);
 const invalid=currentRulesReason(out.state);
 return invalid?{state:s,result:{status:'rejected',reason:invalid}}:out;
}
export function resolveEncounter(s,q,principal){return resolveAction(s,q,principal,true);}

// Use the ordinary resolver's actual prepared duration before any reaction,
// RNG draw or payment. The gameplay owner has already restricted the request
// to an explicitly authorised routine; the clock ceiling is not a new law.
export function resolveWithinTime(s,q,principal,completeBy,allowReaction=false,calendar=false){
 if(!uint(completeBy))throw Error('invalid time ceiling');
 return resolveAction(s,q,principal,allowReaction,undefined,false,completeBy,undefined,undefined,false,false,undefined,undefined,calendar===true);
}
// Repeatable local applications already validated by the native owners.
// The earlier action completes normally, including its own finite costs.
// Preparation interruption currently supports mundane strikes and direct
// Arcane casting, whose failure expenditure is already defined.
const exchangeNative=['martialUse','martialIntentUse','arcaneUse','runicUse','soulAccess','dimensionalUse','transmutationUse','covenantUse','mysticismUse','godhoodUse'];
function localExchange(p){
 const t=p.t,c=t.combat;
 // A specific granted Covenant contact is deliberately single-use.
 // Its inability to recur does not make its preparation instantaneous.
 const grantedContact=c?.kind==='strike'&&c.scaling==='native'&&p.covenant?.consumePermission&&!p.covenant.proof&&!p.covenant.networkUse&&['cooperative','projection','embodiment'].includes(t.covenantUse?.mode)&&t.context?.uses===1&&t.context.successFacts.length===0;
 // Linked core applications are also valid single-use registered
 // contacts; do not override the native prohibition on repeatability.
 const linkedContact=c?.kind==='strike'&&c.scaling==='native'&&t.runicUse?.network===true&&!!p.runicUse?.donor&&!p.runicUse.apex&&t.context?.uses===1&&t.context.successFacts.length===0;
 // Spending a last use doesn't remove the opponent's chance to react.
 const drawnContact=c?.kind==='strike'&&t.context?.manifestation?.draw&&t.context.uses===1;
 return (c?.repeatable===true||grantedContact||linkedContact||drawnContact)&&(['strike','guard','reposition','reinforce'].includes(c.kind)||c.kind==='control'&&['grapple','disarm','escape','maintain','pin','capture'].includes(c.mode))&&Object.keys(t).every(k=>['location','progress','context','combat',...exchangeNative].includes(k))&&
  !p.arena&&!p.sponsorship&&!p.circlePrize&&!p.patronageEffect&&!p.utility&&!p.grand&&!p.support&&!p.travel;
}
// Close native bodily delivery has an observable physical carrier. A
// projection or remote native effect does not become visible merely
// because its damage channel is kinetic.
function closeNativeContact(s,p){
 const t=p.t,c=t.combat;
 return s.embodiedAscension===true&&c?.kind==='strike'&&c.scaling==='native'&&c.damageKind==='kinetic'&&(c.reach??2)<=2&&
  (!!p.technique&&!!t.martialUse&&!t.martialUse.scope&&!['projection','intent','manifestation'].includes(t.martialUse.application)||
   t.transmutationUse?.application==='metamorphic'&&!!p.transmutation?.metamorph&&!p.transmutation.proof&&!p.transmutation.consume&&!p.transmutation.vital);
}
// Local, already manifested personal circuits have the same preparation
// interval as direct spells. The paid native planner has established their
// exact active identity; do not exempt them from an observed response.
function personalArcaneContact(s,p){
 const u=p.t.arcaneUse,v=p.arcaneUse;
 return !!(s.embodiedAscension===true&&u&&v&&['release','domain'].includes(u.manifestation)&&v.manifestation===u.manifestation&&(v.personalRelease||v.personalDomain)&&
  Object.keys(u).every(k=>['spell','application','manifestation'].includes(k))&&!v.origin&&!v.field&&!v.sustained&&!s.arcaneSpells[u.spell]?.sustained);
}
// A paid local projected figure or relay delivers through an exact
// native origin. Earlier responses can recheck that origin; witnessed
// owner-bound outlets may also settle independently committed contacts.
function projectedArcaneContact(s,p){
 const u=p.t.arcaneUse,v=p.arcaneUse;
 return !!(s.embodiedAscension===true&&u&&v?.relay&&!v.origin&&!v.field&&(v.personalProjection&&u.projection||v.personalRelease&&u.manifestation==='release'&&Object.hasOwn(u,'relay')));
}
// No new proof or independently owned donor is created at common contact.
function witnessedArcaneOutlet(s,p){
 if(!projectedArcaneContact(s,p))return false;
 const v=p.arcaneUse,m=s.arcane?.[p.t.context.actorId],x=m?.middle?.personalProjections?.[v.personalProjection],r=m?.advanced?.personalReleases?.[v.personalRelease];
 return x?x.uses>0&&x.outletWitnesses?.includes(v.relay.index)&&(v.spell===v.personalProjection||x.applications?.[v.spell]>0):!!r?.witnessed.includes(v.spell)&&r.relayWitnesses?.includes(v.relay.index);
}
function runicContactSites(p){
 const u=p.runicUse;
 return u?[...new Set([u.site,u.donor,u.latticeSupply?.site].filter(Boolean))]:[];
}
function ownedRunicContact(s,p){
 const t=p.t,u=p.runicUse,a=t.context.actorId;
 if(!u||u.apex||!Object.keys(t.runicUse).every(k=>['site','application','network'].includes(k)))return false;
 if(u.donor&&(!t.runicUse.network||!s.runicArtifacts?.[u.site]?.networked))return false;
 return runicContactSites(p).every(id=>{
  const site=s.runicSites?.[id],v=s.runicArtifacts?.[id];
  return !!site&&!site.host&&(site.portable||site.location===t.location)&&v?.owner===a&&v.proven;
 });
}
// An attained independent spirit pays its own resonance, with no pact,
// grant, donor, proof or sustained shared manifestation to settle.
function independentSpiritContact(p){
 const t=p.t,c=t.combat,v=p.covenant;
 return t.covenantUse?.mode==='spirit-form'&&c?.kind==='strike'&&!c.scaling&&!c.weapon&&!c.fatal&&v?.kind==='spirit-attack'&&v.cru>0&&!v.consumePermission&&!v.proof&&!v.networkUse&&!v.presence;
}
function preparableStrike(s,p){
 const t=p.t,c=t.combat;
 if(!localExchange(p)||c.kind!=='strike'||c.naturalForm||c.hunterKit)return false;
 // A readied ordinary or direct Arcane weapon is a real planned delivery.
 // Its preparation cost includes activation mana; contact alone starts
 // the item cooldown and spends wear. No activation on interruption.
 if(c.weapon){
  if(!p.combat.weapon||c.reinforcement&&!p.combat.fighting)return false;
  if(!exchangeNative.some(k=>Object.hasOwn(t,k)))return !c.scaling&&c.damageKind==='kinetic';
  if(!c.imbue&&!c.reinforcement&&!t.arcaneUse&&!closeNativeContact(s,p))return false;
 }
 if(!exchangeNative.some(k=>Object.hasOwn(t,k)))return !c.scaling&&c.damageKind==='kinetic';
 if(c.reinforcement===true&&t.martialUse)return c.damageKind==='kinetic'&&!!p.technique;
 if(c.reinforcement===true&&t.transmutationUse)return c.damageKind==='kinetic'&&p.transmutation?.metamorph&&!p.transmutation.proof&&!p.transmutation.consume&&!p.transmutation.vital;
 // These funded bodily applications already have interruption settlement
 // through their native owners. No first proofs or delegated permissions.
 if(c.reinforcement===true&&t.arcaneUse)return c.damageKind==='kinetic'&&p.arcaneUse?.sustained&&t.arcaneUse.application==='bodily-enchantment';
 if(c.reinforcement===true&&t.soulAccess)return c.damageKind==='kinetic'&&t.soulAccess.form==='incarnation'&&!!p.soulAccess&&!p.soulAccess.consume;
 if(c.reinforcement===true&&t.covenantUse)return c.damageKind==='kinetic'&&p.covenant?.consumePermission&&!p.covenant.proof&&!p.covenant.networkUse;
 if(independentSpiritContact(p))return true;
 if(c.scaling!=='native')return false;
 if(t.arcaneUse)return c.damageKind==='magical'&&(Object.keys(t.arcaneUse).every(k=>['spell','application'].includes(k))&&!s.arcaneSpells[t.arcaneUse.spell]?.sustained||!c.weapon&&(personalArcaneContact(s,p)||projectedArcaneContact(s,p)));
 if(t.martialUse||t.martialIntentUse)return c.damageKind==='kinetic'&&!!p.technique;
 if(t.soulAccess)return c.damageKind==='spiritual'&&!!p.soulAccess&&!p.soulAccess.consume;
 if(t.dimensionalUse)return c.damageKind==='magical'&&!!p.dimensional&&!p.dimensional.proof&&!p.dimensional.authorityUsed&&!p.dimensional.travel;
 if(t.runicUse){
  return c.damageKind==='magical'&&ownedRunicContact(s,p);
 }
 if(t.transmutationUse)return c.damageKind==='kinetic'&&p.transmutation?.metamorph&&!p.transmutation.proof&&!p.transmutation.consume&&!p.transmutation.vital;
 // Single-pact consent is bound to this exact registered application.
 // Network authorizations, first advancement proofs and delegated sources
 // are deliberately excluded until their shared permissions can be settled.
 if(t.covenantUse)return !!p.covenant?.consumePermission&&!p.covenant.proof&&!p.covenant.networkUse;
 if(t.mysticismUse)return p.mysticism?.kind==='use-manifestation'&&!p.mysticism.source&&!!s.mysticism?.[t.context.actorId]?.manifestation;
 if(t.godhoodUse)return ['domain','anchor'].includes(t.godhoodUse.mode)&&(s.divineFirmaments?.[t.context.actorId]?.proofs.length??0)>=3&&!!p.godhood?.deu&&!p.godhood.source;
 return false;
}
// Equal-time reciprocal contact is already feasible at commitment.
// Allow ordinary strikes and direct Arcane casts without stateful protection.
// Direct refined Arcane pairs can also reserve their already committed
// casting cost against their own mana barrier. Other protection owners
// still require separate joint expenditure arbitration.
// Contact eligibility follows independent actor-owned settlement, not a
// matrix of attacker/defender discipline combinations. Retain exclusions
// for currently unarbitrated shared or state-changing native effects.
function independentContact(s,plan,incoming){
 const t=plan.t,c=t.combat,p=plan.combat,a=t.context.actorId,x=s.actors[a],m=s.arcane?.[a],z=s.souls?.[a],v=s.martial?.[a];
 // A personal blade strike spends only the committed actor's Vital
 // Force and exact deployed contacts. Ordinary native bodily defence
 // cannot spend those contacts; counter/trait effects remain excluded.
 const directBlade=!!(s.embodiedAscension===true&&v?.awake&&t.martialUse&&!t.martialUse.scope&&c.damageKind==='kinetic'&&!c.weapon&&plan.technique?.personalBlade&&!plan.technique.geography&&!plan.technique.capturedForce&&!s.martialTechniques[t.martialUse.technique]?.bladeConcept);
 // These personal manifestations consume only the prepared SU, with no
 // origin use, shared authority grant or apex identity expenditure.
 const projection=['projection','incarnation','split','domain','world','primordial'].includes(t.soulAccess?.form)&&c.damageKind==='spiritual'&&plan.soulAccess?.su>0&&!plan.soulAccess.coherence&&!plan.soulAccess.consume&&!t.soulAccess.chorus;
 // Local established networks can spend their own physically separate
 // cores at contact. A foreign/delegated source remains excluded.
 const directRunic=!!(t.runicUse&&c.damageKind==='magical'&&!c.weapon&&ownedRunicContact(s,plan));
 // A previously attained local spatial weave/fold settles only the
 // practitioner's own SRU, strain and failure wear. Personal boundaries
 // can spend only uncommitted resonance; shared sanctuaries stay excluded.
 const directSpatial=!!(s.dimensional?.[a]&&t.dimensionalUse&&['weave','fold'].includes(t.dimensionalUse.application)&&c.damageKind==='magical'&&!c.weapon&&plan.dimensional?.sru>0&&!plan.dimensional.proof&&!plan.dimensional.authorityUsed&&!plan.dimensional.travel&&!t.dimensionalUse.authority);
 const directGenesis=!!(s.transmutation?.[a]&&t.transmutationUse?.application==='metamorphic'&&c.damageKind==='kinetic'&&(c.reinforcement===true||s.embodiedAscension===true&&c.scaling==='native')&&!c.weapon&&plan.transmutation?.metamorph&&!plan.transmutation.proof&&!plan.transmutation.consume&&!plan.transmutation.vital&&!plan.transmutation.sanctuaryWards?.length);
 // Established local divine expressions spend only the holder's DEU,
 // not a first claim, borrowed domain, source or patronage reserve.
 const directDivine=!!(s.divineFirmaments?.[a]?.proofs.length>=4&&t.godhoodUse?.mode==='anchor'&&c.damageKind==='magical'&&!c.weapon&&plan.godhood?.kind==='use-anchor'&&plan.godhood.deu>0&&!plan.godhood.source);
 // Personal prepaid manifestations are finite, separate from patron DP
 // and shared sanctified or domain authority. Only the holder's established
 // local manifestation is eligible; its live patron must not be a combatant.
 const sacred=s.mysticism?.[a],manifest=sacred?.manifestation;
 const directSacred=!!(sacred?.proofs.length>=6&&t.mysticismUse?.mode==='manifestation'&&['magical','spiritual'].includes(c.damageKind)&&!c.weapon&&plan.mysticism?.kind==='use-manifestation'&&!plan.mysticism.source&&manifest?.site===t.mysticismUse.site&&manifest.remaining>=(plan.mysticism.combatUses??1)&&sacred.patron!==incoming.t.context.actorId);
 // Independently authorized single-pact contacts may be local or
 // projected. The spirit must remain distinct from both combatants;
 // native preparation has already bound the exact source and mission.
 const cv=s.covenant?.[a],cp=plan.covenant,pact=s.covenantPacts?.[cp?.pactId],mode=t.covenantUse?.mode,grant=pact?.state?.permission;
 const directSpirit=independentSpiritContact(plan);
 const directCovenant=!!(cv?.proofs.length>=({cooperative:7,projection:8,embodiment:9}[mode]??Infinity)&&['magical','spiritual'].includes(c.damageKind)&&!c.weapon&&cp?.consumePermission&&!cp.proof&&!cp.networkUse&&cp.cru>0&&pact?.initiator===a&&pact.spirit!==incoming.t.context.actorId&&grant?.mode===mode&&s.actors[pact.spirit]?.location===grant.source&&(mode==='projection'?grant.source!==t.location:grant.source===t.location));
 if(!preparableStrike(s,plan)||c.fatal||c.scaling&&!t.arcaneUse&&!directBlade&&!projection&&!directRunic&&!directSpatial&&!directGenesis&&!directDivine&&!directSacred&&!directCovenant||(p.ward&&(p.ward.worldBoundary||p.ward.sanctuary))||p.group?.opening||p.group?.cover||p.guard==='counter')return false;
 // Ordinary prepaid brace/evade and positional adjustments belong to
 // distinct participants. Neither consumes another actor's resource.
 // Direct personal Arcane casts have no shared grant or donor. Their mana
 // barrier already reserves the committed cast cost at the common instant.
 // Advanced attainment and the mana-heart/circuit inheritances do not
 // themselves create another reactive resource owner. Keep other traits,
 // weapon activation, delegated and state-changing effects outside this path.
 const directArcane=!!(m&&t.arcaneUse&&c.damageKind==='magical'&&!c.weapon&&
  (Object.keys(t.arcaneUse).every(k=>['spell','application'].includes(k))&&!plan.arcaneUse?.manifestation||personalArcaneContact(s,plan)||witnessedArcaneOutlet(s,plan))&&
  !plan.arcaneUse?.origin&&!plan.arcaneUse?.field&&(!plan.arcaneUse?.sustained||witnessedArcaneOutlet(s,plan))&&m.stability>=2);
 const traits=x.living.development?.constitutions??[];
 const personalArcaneTraits=directArcane&&traits.every(k=>k.nativeLaw==='arcane-v1'&&['infinite-astral-mana-heart','heavens-perfect-circuit'].includes(k.id));
 const personalGenesisTraits=directGenesis&&traits.every(k=>k.nativeLaw==='transmutation-v1'&&k.origin==='acquired'&&k.id==='genesis-imprint-'+s.transmutation[a].refinement);
 // Seraphic embodiment increases the separately funded sacred reserve;
 // it introduces no additional contact owner for a personal radiance.
 // Retain the veto for other inherited active gifts and votive rescue.
 const personalSacredTraits=directSacred&&!!plan.mysticism.radiance&&!sacred.votive&&traits.every(k=>k.nativeLaw==='mysticism-v1'&&k.origin==='inherited'&&k.id==='seraphic-incarnation-bloodline');
 if(x.wildlife||traits.length&&!personalArcaneTraits&&!personalGenesisTraits&&!personalSacredTraits||x.living.race||s.goods?.equipment?.[a]?.weapon&&s.goods.equipment[a].weapon!==p.weapon?.item)return false;
 if(s.runic?.[a]&&!directRunic||s.dimensional?.[a]&&!directSpatial||s.transmutation?.[a]&&!directGenesis||s.divineFirmaments?.[a]&&!directDivine||sacred&&!directSacred||cv&&!directCovenant&&!directSpirit||s.patronages?.[a]||s.lifecycles?.[a]&&(!projection||!z?.apex||s.lifecycles[a].death||s.reincarnations?.[a]))return false;
 if((m||z||v||directRunic||directSpatial||directGenesis||directDivine||directSacred||directCovenant||directSpirit)&&(c.injury||incoming.t.combat.injury))return false;
 if(v&&(!v.awake||Object.keys(v.gifts??{}).length||t.martialIntentUse||t.martialUse&&!(directBlade||c.reinforcement===true&&plan.technique)||c.damageKind!=='kinetic'))return false;
 // Direct cast reserves MU; an early unrefined passive Arcane enrollee
 // has no funded barrier and no competing Arcane state to settle.
 if(m&&!(directArcane||t.arcaneUse&&m.circle<8&&m.stability>=2&&!m.middle?.field&&!m.middle?.sustained||!m.barrier&&m.circle<3&&!s.arcaneLaws[m.law]?.refinementLaw&&(t.arcaneUse||incoming.t.arcaneUse)))return false;
 if(z&&!(projection&&z.proofs.length>=9&&!z.resonanceWard&&!z.architecture&&!z.origins&&z.coherence>0&&z.integrity>0&&z.consciousness>0&&!z.apex?.survival))return false;
 return true;
}
function simultaneousStrikes(s,p,other){
 if(!independentContact(s,p,other)||!independentContact(s,other,p))return false;
 const items=[p,other].flatMap(x=>Object.values(s.goods?.equipment?.[x.t.context.actorId]??{}));
 const inscriptions=[p,other].flatMap(runicContactSites);
 return new Set(items).size===items.length&&new Set(inscriptions).size===inscriptions.length;
}
// First-contact cues are local observations, not knowledge of a target
// definition, incoming damage, reserves or an undisclosed assailant.
// Reuse the actual sensory/architecture condition and existing reaction window.
function preparationCue(s,q,p,b){
 const a=q.actorId,x=s.actors[a],y=s.actors[b],t=p.t,c=t.combat;
 if(t.secret||p.action.seconds<=1||!knownCombatActor(s,b,a)||projectedArcaneContact(s,p))return null;
 const position=combatView(s,a).combatPosition;
 // A flanking position is an established relation to one opponent, not
 // an invisibility effect against every other nearby observer.
 const concealed=position?.mode==='sheltered'||position?.mode==='flanking'&&position.opponent===b;
 // Ordinary cover obstructs sight, not a Soul practitioner's local spiritual
 // perception. A native projection is still a specific prepared channel;
 // do not extend this to remote, secret or unrelated spiritual effects.
 const spiritualProjection=c.damageKind==='spiritual'&&t.soulAccess?.form==='projection';
 if(concealed&&!spiritualProjection)return null;
 const from=x.combatCoordinates,to=y.combatCoordinates;
 if(from.location!==to.location)return null;
 const distance=Math.hypot(from.x-to.x,from.y-to.y);
 const blocked=y.living.health.injuries.some(i=>i.blocks?.some(k=>['sight','vision','perception'].includes(k)));
 // An enhanced bodily strike still has a recognizable physical motion.
 const body=embodiedCapability(s,b),fast=p.action.seconds===2;
 const impairedReflex=y.living.health.injuries.some(i=>i.blocks?.some(k=>['movement','reflexes'].includes(k)));
 // A two-second preparation requires earned intact reflexes to notice
 // ordinary motion quickly enough; normal actors keep their old window.
 if((c.imbue||c.damageKind==='kinetic'&&(!c.scaling&&!exchangeNative.some(k=>Object.hasOwn(t,k))||c.reinforcement===true||closeNativeContact(s,p)))&&!blocked&&distance<=2+(body.perception??0)&&(!fast||s.embodiedAscension===true&&!impairedReflex&&(body.reflexes??0)>=2))return 'visible-preparation';
 // Only direct already-preparable applications, not generic magic detection.
 // Eyes/formed circuits and spiritual perception use their own native laws.
 // The existing channel-specific evasion score bounds the candidate sensing
 // range; neither a full reserve nor an unrelated cultivation path suffices.
 if(s.embodiedAscension!==true)return null;
 let score=0;
 // A visible concentration of already attained Martial force is readable
 // by another developed Martial body. No exact energy or hidden technique
 // definition is passed to the observer's tactical choice.
 const martial=s.martial?.[b],ml=s.martialLaws?.[martial?.law],stage=t.martialUse?.application;
 if(c.damageKind==='kinetic'&&['projection','intent','manifestation'].includes(stage)&&!blocked&&!impairedReflex&&ml?.refinementLaw&&martial.mc01?.embodiment?.includes('external')&&(body.reflexes??0)>=8&&distance<=2+nativeEvasion(s,b,'kinetic'))
  return 'martial-preparation';
 if(c.damageKind==='magical'&&t.arcaneUse&&!blocked&&s.arcane?.[b]?.circle>=1)
  score=nativeEvasion(s,b,'magical');
 if(spiritualProjection){
  const soul=s.souls?.[b],law=s.soulLaws?.[soul?.law];
  if(law?.refinementLaw&&soul.proofs.includes('perceive')&&soul.perception===law.perception&&!y.living.health.injuries.some(i=>i.blocks?.includes('perception')))
   score=Math.max(0,nativeEvasion(s,b,'spiritual')-spiritualConcealment(s,a));
 }
 // Strong native sensory control can identify a short manifestation;
 // the existing scheduler still requires a separately feasible earlier
 // action, and the first encounter never receives an equal-time strike.
 return score>=(fast?4:2)&&distance<=2+score?'native-preparation':null;
}
// Personal replenishment and attained protection are exposed intervals.
// Do not open this failure settlement for other patients, borrowed reserves,
// first advancement proofs or externally negotiated rites.
function contestedNative(s,q,p){
 if(s.embodiedAscension!==true||q.inputs!=null&&!expressionDiscipline(q)||p.combat)return false;
 const a=q.actorId,t=p.t,d=recoveryDefinition(s,a,t);
 if(q.intent==='cultivate-transmutation'&&p.transmutation&&Object.keys(t).every(k=>['location','progress','transmutation'].includes(k))&&protectiveCarapace(s,a,t))return true;
 // A jointly authorised guardian is deliberate protection, not an
 // instantaneous shield. Only the already prepared, exact registered
 // manifestation is eligible; the spirit's independent grant remains
 // the native owner's one-use permission even on interruption.
 if(q.intent==='attempt'&&p.covenant?.guardian&&p.covenant.consumePermission&&
  t.covenantUse?.guardian&&Object.keys(t).every(k=>['location','progress','context','covenantUse'].includes(k)))return true;
 // An actual spatial reference also takes time to form. The prepared
 // native mark (not a travel or transport request) owns resonance,
 // strain and failure wear; no reference or exchange on interruption.
 if(q.intent==='cultivate-dimensional'&&t.dimensional?.kind==='manifest-spatial-mark'&&p.dimensional?.spatialMark&&
  Object.keys(t).every(k=>['location','progress','dimensional'].includes(k)))return true;
 // An earned Soul presence and a previously shaped chorus may be
 // re-established under fire. A first transformation trial or a new
 // chorus design still needs a quiet interval.
 if(q.intent===soulIntent&&p.soul&&Object.keys(t).every(k=>['location','progress','soul'].includes(k))){
  const m=s.souls[a],x=t.soul,i=soulPresenceKinds.indexOf(x.kind);
  if(earnedSoulPresence(m,i))return true;
  if(x.kind==='manifest-soul-chorus'&&Object.hasOwn(m.manifestations?.personalChoruses??{},x.expression.id))return true;
  if(['manifest-soul-vessel','restore-soul-vessel'].includes(x.kind)&&p.soul.vesselWork)return true;
 }
 // A previously witnessed personal Arcane architecture is not immune to
 // combat while it is being formed again. The native owner decides the
 // actual cost, feasibility and failure stability; no first proof is added.
 if(q.intent==='cultivate-arcane'&&p.arcane&&Object.keys(t).every(k=>['location','progress','arcane'].includes(k))){
  const x=t.arcane,m=s.arcane?.[a],kind=x.kind,root=x.subject;
  const established=kind==='sustain-spell'?m?.middle?.personalProjections?.[root]?.uses>0:
   kind==='raise-release'?m?.advanced?.personalReleases?.[root]?.witnessed.includes(root):
   kind==='raise-domain'?m?.advanced?.personalDomains?.[root]?.witnessed.includes(root):
   kind==='raise-world'?m?.apex?.personalWorlds?.[root]?.witnessed.includes(root):false;
  if(established)return true;
 }
 // Actual proved personal Runic deployments are local, paid preparations.
 // The native failure owner retains the exact committed core and donors.
 if(q.intent==='cultivate-runic'&&p.runic&&Object.keys(t).every(k=>['location','progress','runic'].includes(k))&&
  ['raise-personal-lattice','inscribe-personal-threshold','arm-personal-formation'].includes(t.runic?.kind)){
  const site=s.runicSites?.[t.runic.subject],v=s.runicArtifacts?.[t.runic.subject];
  if(site&&!site.portable&&!site.host&&site.location===s.actors[a].location&&v?.owner===a&&v.proven&&
   (p.runic.latticeDebit||p.runic.thresholdUse||p.runic.formationUse))return true;
 }
 // Newly attained contextual recovery uses the same native failure owner
 // as the existing local action. Only the actor's own resources and
 // unhosted proved workpiece are involved; no service grant is consumed.
 if(d&&q.intent===d.intent&&Object.keys(t).every(k=>['location','progress',d.system].includes(k))){
  if(d.system==='runic'&&['charge-core','repair-artifact'].includes(d.kind)&&p.runic&&!p.runic.patient){
   const site=s.runicSites?.[d.site],v=s.runicArtifacts?.[d.site];
   if(site&&!site.host&&v?.proven&&v.owner===a&&(site.portable||site.location===s.actors[a].location))return true;
  }
  if(d.system==='transmutation'&&d.resource==='HP'&&p.transmutation&&!p.transmutation.proof&&!p.transmutation.treatment&&s.transmutation[a].proofs.includes('tissue'))return true;
  if(d.system==='godhood'&&p.godhood&&(d.kind==='withdraw-domain'&&s.divineFirmaments[a].proofs.length>=5||d.kind==='withdraw-network'&&s.divineFirmaments[a].proofs.length>=9))return true;
 }
 for(const [key,kinds] of Object.entries({arcane:['circulate','stabilize','form-mana-barrier'],martial:['circulate'],soul:['meditate','stabilize','raise-soul-ward'],runic:['charge-core'],dimensional:['recover','stabilize','raise-boundary'],transmutation:['generate-charge','regulate','nourish','convert-vital','activate-adaptation','activate-metamorphosis'],covenant:['resonate','regulate'],mysticism:['prepare-rite','manifest','sanctify'],godhood:['draw-essence','manifest-authority','fortify-manifestation']})){
  if(q.intent==='cultivate-'+key&&plainTraining(p.t,key)&&kinds.includes(p.t[key].kind)&&p[key]&&
     (key!=='martial'||p.t.martial.cost===0&&p.t.martial.vitalCost===0)&&
     (key!=='runic'||s.runicSites?.[p.t.runic.subject]?.portable&&!s.runicSites[p.t.runic.subject].host&&s.runicArtifacts?.[p.t.runic.subject]?.owner===q.actorId)&&
     (key!=='mysticism'||p.t.mysticism.kind==='prepare-rite'||s.mysticism[q.actorId]?.proofs.length>=(p.t.mysticism.kind==='manifest'?6:8))&&
     (key!=='godhood'||p.t.godhood.kind==='draw-essence'||s.divineFirmaments[q.actorId]?.proofs.length>=7)&&
     (key!=='transmutation'||!['activate-adaptation','activate-metamorphosis'].includes(p.t.transmutation.kind)||s.transmutation[q.actorId].proofs.includes(p.t.transmutation.kind==='activate-adaptation'?'adaptation':'metamorphosis'))&&
     (key!=='dimensional'||p.t.dimensional.kind!=='raise-boundary'||!p.dimensional.proof&&s.dimensional[q.actorId].proofs.includes('boundary'))&&
     (key!=='soul'||p.t.soul.cost===0&&(p.t.soul.kind==='meditate'?p.t.soul.su===0:p.soul.p.su>0)))return true;
 }
 return false;
}
function planEarlyReaction(s,q,p,echoDefender,restDefender){
 // A held person has direct knowledge of their own restraint. They may
 // independently finish a feasible escape before its planned renewal or
 // escalation; voluntary surrender acceptance is not a contested hold.
 const restraint=p.combat?.kind==='control'&&['maintain','pin','capture'].includes(p.combat.mode)&&!p.combat.acceptedSurrender;
 // Recovery is an exposed interval, not protected downtime. Reuse a
 // single ordinary earlier-response window in an observed local fight.
 // A pure personal native replenishment or ward formation is likewise
 // exposed, but its native owner still handles success and expenditure.
 const nativeRest=contestedNative(s,q,p);
 const lifting=!!p.travel?.evacuation;
 if(lifting&&p.screen)return null;
 const resting=lifting||!!p.care?.fieldAid||nativeRest||s.embodiedAscension===true&&p.combat?.kind==='recover'&&p.t.combat.repeatable===true&&
  Object.keys(p.t).every(k=>['location','progress','context','combat'].includes(k));
 if(!lifting&&!p.care?.fieldAid&&!nativeRest&&(q.intent!=='attempt'||q.inputs!=null&&!q.inputs.composition)||!(restraint||resting||preparableStrike(s,p))||s.revision>Number.MAX_SAFE_INTEGER-2)return null;
 let b=echoDefender??p.combat?.opponent;
 if(resting){
  const actor=s.actors[q.actorId];
  if(!actor.combatCoordinates)return null;
  const ownThreats=personalDefender(s,q.actorId)?combatAwareness(s,q.actorId).threats:null;
  const defenders=Object.keys(s.actors).filter(id=>id!==q.actorId&&s.actors[id].location===actor.location&&s.actors[id].combatCoordinates&&s.actors[id].controller==='world'&&personalDefender(s,id)&&s.actors[id].agency.routine&&s.actors[id].living?.health.hp&&(!ownThreats||ownThreats.has(id))&&combatAwareness(s,id).threats.has(q.actorId))
   .sort((x,y)=>combatAwareness(s,y).threats.get(q.actorId).time-combatAwareness(s,x).threats.get(q.actorId).time||(x<y?-1:x>y?1:0));
  if(!restDefender){
   const candidates=defenders.map(id=>planEarlyReaction(s,q,p,undefined,id)).filter(Boolean);
   return candidates.sort((x,y)=>x.seconds-y.seconds)[0]??null;
  }
  if(!defenders.includes(restDefender))return null;
  b=restDefender;
 }
 const foe=s.actors[b];
 // Ordinary routine cadence is not an inability to react to a perceived
 // immediate attack. Only this private local response window can interrupt
 // it; physical recovery, injury, resources, consent and normal selection
 // still apply. Ordinary scheduled turns continue to require due().
 if(!s.actors[q.actorId].combatCoordinates||!foe?.combatCoordinates||foe.controller!=='world'||!personalDefender(s,b)||!foe.agency.routine)return null;
 if(!foe.agency.combatTactics&&(p.t.combat?.forceCap!==undefined||p.t.combat?.outputCap!==undefined))return null;
 const awareness=combatAwareness(s,b),first=!awareness.threats.has(q.actorId);
 // Preserve the legacy first-contact surprise window without preventing
 // a combatant who already knows the threat from responding urgently.
 if(first&&!restraint&&s.embodiedAscension!==true&&!due(foe,s.time))return null;
 const held=restraint&&activeControl(s,b);
 if(restraint&&!(held?.role==='held'&&held.holder===q.actorId))return null;
 const cue=restraint||resting||echoDefender?null:preparationCue(s,q,p,b);
 if(!restraint&&first&&!cue)return null;
 if(cue){
  // Ephemeral observation for this deliberation only. No fabricated attack
  // receipt, relationship change, or durable memory before actual contact.
  awareness.threats.set(q.actorId,{actorId:q.actorId,kind:p.t.combat.damageKind,time:s.time,hit:false,preparing:true,...(cue==='martial-preparation'?{martialPreparation:true,concentrated:(p.t.combat.investment??1)>=2||p.t.combat.tempo==='heavy'}:{})});
 }
 const requestId='reaction-'+hash([q.requestId,s.revision,b]).slice(0,32);
 if(Object.hasOwn(s.history,requestId)||requestId===q.requestId)return null;
 const turn={requestId,campaignId:s.campaignId,expectedRevision:s.revision,actorId:b,intent:'npc-turn',targetId:b,rulesVersion:s.rulesVersion};
 // Rank only actions that can genuinely complete in the available
 // reaction window. A preferred but too-slow action must not suppress a
 // feasible defence; the NPC still chooses using its normal motives.
 const chosen=selectNpc(s,turn,'world',candidate=>{
  if(candidate.traveling||candidate.creationState)return false;
  const x=candidate.planned;
  // A response cannot spend the very same opening as the attack that
  // created this reaction window. A normal guard or retreat still can.
  if(p.combat?.combination&&p.combat.combination.from===x.combat?.combination?.from)return false;
  // A qualified rival may independently spend the existing native action
  // on a previously observed projection, before another release completes.
  // No private current outlet position is supplied to tactical selection.
  if(!echoDefender&&!restraint&&!resting&&!first&&projectedArcaneContact(s,p)&&candidate.goal.tactic==='projection-severance'&&x.t.arcane?.kind==='sever-projection'&&x.t.arcane.expression.owner===q.actorId)
   return x.action.seconds<p.action.seconds;
  // A witnessed spiritual assault can justify a real earlier personal
  // ward. In particular the existing Soul owner severs hostile chorus
  // links when formation succeeds. The choice uses the prior observed
  // channel, never a private list of current linked recipients.
  if(!restraint&&!resting&&!first&&p.t.soulAccess?.chorus&&
   s.souls?.[q.actorId]?.manifestations?.chorus?.links.includes(b)&&
   awareness.threats.get(q.actorId)?.kind==='spiritual'&&
   x.t.soul?.kind==='raise-soul-ward'&&x.soul&&Object.keys(x.t).every(k=>['location','progress','soul'].includes(k)))
   return x.action.seconds<p.action.seconds;
  // A secondary defender may protect their own witnessed link, not
  // interrupt an unrelated fight with an additional attack or guard.
  // A realm-bound Soul can independently form its paid local kinetic ward
  // against a witnessed threat, provided it completes before contact.
  if(!echoDefender&&!restraint&&!resting&&p.t.combat?.damageKind==='kinetic'&&awareness.threats.get(q.actorId)?.kind==='kinetic'&&soulWardChannel(s,b,'kinetic')&&x.t.soul?.kind==='raise-soul-ward'&&x.soul&&Object.keys(x.t).every(k=>['location','progress','soul'].includes(k)))return x.action.seconds<p.action.seconds;
  if(echoDefender||!localExchange(x))return false;
  if(restraint)return x.combat?.kind==='control'&&['escape','surrender'].includes(x.combat.mode)&&x.combat.opponent===q.actorId&&x.action.seconds<p.action.seconds;
  if(resting)return x.combat?.kind==='strike'&&x.combat.opponent===q.actorId&&
   x.action.seconds<(lifting?liftSeconds:p.action.seconds)&&preparableStrike(s,x);
  // An ordinary contextual strike is the same paid kinetic contact as a
  // registered strike. Allow its first use in the reaction window as well
  // as later uses; keep all native preparation and simultaneous gates.
  if(candidate.contextualTarget&&!candidate.q.targetId.startsWith('composed-combat-'))return false;
  if(candidate.q.targetId.startsWith('composed-combat-')&&!['guard','reposition','control'].includes(x.combat.kind)&&!preparableStrike(s,x))return false;
  if(x.action.seconds>p.action.seconds||['strike','control'].includes(x.combat.kind)&&x.combat.opponent!==q.actorId)return false;
  // A newly recognized channel is actual knowledge, unlike the private
  // incoming definition. Do not commit a mismatched typed counter against
  // that cue merely because its authored priority exceeds other responses.
  if(cue&&x.combat.kind==='guard'&&x.combat.mode==='counter'&&x.combat.counter?.against!==p.t.combat.damageKind)return false;
  // Disarm responds to a real readied weapon, not a guessed hidden item.
  if(x.combat.kind==='control'&&x.combat.mode==='disarm'&&!p.t.combat.weapon)return false;
  if(x.combat.kind==='control'&&!['grapple','disarm'].includes(x.combat.mode))return false;
  return x.action.seconds<p.action.seconds||!first&&simultaneousStrikes(s,p,x);
 },awareness);
 if(!chosen)return null;
 const simultaneous=chosen.planned.action.seconds===p.action.seconds;
 // Commit exactly the independently ranked feasible response. Re-selecting
 // an unrestricted routine here would execute a different, slower action.
 // Reserve the player's exact already feasible spell expenditure while
 // resolving the first journal entry. No deduction yet: the original
 // resolver pays that cost once, after the shared contact instant.
 const selected=simultaneous?{...chosen,planned:{...chosen.planned,combat:{...chosen.planned.combat,committedContactMana:p.action.cost,committedContactSU:p.soulAccess?.su??0,...(p.technique?.personalBlade?{committedBlade:{root:p.technique.bladeRoot,uses:p.technique.bladeUses}}:{}),committedContactCRU:p.covenant?.cru??0,committedContactCovenantStrain:p.covenant?.strain??0,committedContactSacredUses:(p.mysticism?.source===q.actorId&&['use-domain','use-mandate','use-sanctum'].includes(p.mysticism.kind)||['use-incarnation','use-sovereign'].includes(p.mysticism?.kind))?(p.mysticism.combatUses??1):0,committedContactSanctificationUses:p.mysticism?.kind==='use-sanctified'&&p.mysticism.source===q.actorId?(p.mysticism.combatUses??1):0,committedContactDivineUses:p.godhood?.kind==='use-manifestation'?(p.godhood.combatUses??1):0,...(chosen.planned.combat.ward&&p.dimensional?{ward:{...chosen.planned.combat.ward,committedSru:p.dimensional.sru,committedStrain:p.dimensional.strain}}:{}),...(chosen.planned.combat.biological&&p.transmutation?{biological:{...chosen.planned.combat.biological,committedGcu:p.transmutation.gcu,committedMetabolic:p.transmutation.metabolic,committedStrain:p.transmutation.strain}}:{})}}}:chosen;
 // Deliberate without committing. Competing defenders are compared by
 // actual feasible completion time, and only the selected response settles.
 const independentWard=!simultaneous&&chosen.planned.t.soul?.kind==='raise-soul-ward'&&!!chosen.planned.soul&&Object.keys(chosen.planned.t).every(k=>['location','progress','soul'].includes(k));
 return {actorId:b,seconds:chosen.planned.action.seconds,independentWard,settle:(current=s,parallelStart)=>{
 // Equal-time wards of distinct recipients use the existing concurrent
 // settlement path. Recheck the exact chosen personal preparation at
 // the common instant; never substitute a new action or re-rank it.
 let committed=selected,request=turn;
 if(current!==s){
  if(!independentWard||parallelStart===undefined||current.time!==parallelStart+chosen.planned.action.seconds||current.revision>=Number.MAX_SAFE_INTEGER-1)return null;
  request={...turn,expectedRevision:current.revision};
  const q={...selected.q,expectedRevision:current.revision},planning=selected.contextualTarget?{...current,targets:{...current.targets,[q.targetId]:selected.contextualTarget}}:current;
  const prepared=planAction(planning,q,'world');
  if(prepared.reason||prepared.action.seconds!==chosen.planned.action.seconds||prepared.action.cost!==chosen.planned.action.cost||prepared.soul?.p.su!==chosen.planned.soul.p.su||prepared.exertion.cost!==chosen.planned.exertion.cost)return null;
  committed={...selected,q,planned:prepared};
 }
 const out=resolveAction(current,request,'world',false,{...committed,immediateResponse:true},false,undefined,parallelStart,parallelStart===undefined?undefined:current.time);
 if(out.state===current||out.result.status!=='committed')return null;
 const c=out.result.combat,before=current.actors[q.actorId],after=out.state.actors[q.actorId],manaDelta=after.mana-before.mana;
 if(!c&&chosen.goal.tactic==='projection-severance')return {state:out.state,simultaneous:false,report:{actorId:b,kind:'projection-severance',at:out.state.time,established:out.result.success,damage:0}};
 if(!c&&chosen.planned.t.soul?.kind==='raise-soul-ward')return {state:out.state,simultaneous:false,report:{actorId:b,kind:'soul-ward',at:out.state.time,established:out.result.success,damage:0}};
 const staminaDelta=(after.living.health.stamina??0)-(before.living.health.stamina??0);
 // Only the player's actual resource changes and visible response are
 // projected, not the opponent's reserve, roll or undisclosed capability.
 return {state:out.state,simultaneous,report:{actorId:b,kind:c.kind,at:out.state.time,...(cue==='visible-preparation'?{awareness:cue}:{}),...(manaDelta?{ownManaDelta:manaDelta}:{}),...(staminaDelta?{ownStaminaDelta:staminaDelta}:{}),...((after&&out.state.souls?.[q.actorId]?.su)!==s.souls?.[q.actorId]?.su?{ownSoulDelta:out.state.souls[q.actorId].su-s.souls[q.actorId].su}:{}),...(c.kind==='strike'?{hit:c.hit,damage:c.damage,...(c.armor?{ownArmor:c.armor}:{})}:['guard','control'].includes(c.kind)?{mode:c.mode,established:c.established,...(c.disarmed?{disarmed:c.disarmed}:{})}:c.kind==='reinforce'?{established:c.established,...(c.established?{until:c.until}:{})}:{moved:c.moved,...(c.moved?{to:c.to,...(c.spatialExchange?{spatialExchange:c.spatialExchange}:{})}:{})})}};
 }};
}
function earlyReaction(s,q,p){
 const candidates=[planEarlyReaction(s,q,p)].filter(Boolean),chorus=p.t.soulAccess;
 if(chorus?.chorus&&preparableStrike(s,p)){
  for(const peer of chorusEchoRecipients(s,q.actorId,p.combat.opponent,chorus.chorus,chorus.chorusApplication,p.action.seconds)){
   const candidate=planEarlyReaction(s,q,p,peer);
   if(candidate)candidates.push(candidate);
  }
 }
 // Stable order retains primary priority only for genuinely tied times.
 // Distinct pure Soul wards chosen for the same earlier instant can all
 // settle. They neither damage a combatant nor spend another ward's SU.
 // Other shared or state-changing contact combinations remain excluded.
 const ordered=candidates.sort((x,y)=>x.seconds-y.seconds);
 for(const candidate of ordered){
  const reaction=candidate.settle();if(!reaction)continue;
  if(chorus?.chorus&&candidate.independentWard){
   const responses=[reaction.report],actors=new Set([candidate.actorId]);
   for(const peer of ordered){
    if(peer.seconds!==candidate.seconds||!peer.independentWard||actors.has(peer.actorId))continue;
    const next=peer.settle(reaction.state,s.time);
    if(next){reaction.state=next.state;responses.push(next.report);actors.add(peer.actorId);}
   }
   if(responses.length>1)reaction.reports=responses;
  }
  return reaction;
 }
 return null;
}
// In-scene NPC institutional responses reuse the same registered actions and owners.
// Only the trusted GM can select these responses; autonomous scheduling is unchanged.
const contextualInstitutionSources={'accept-recruitment':'recruitment','decline-recruitment':'recruitment','accept-freight':'freight','decline-freight':'freight','grant-recognition':'recognition','refuse-recognition':'recognition','propose-treaty':'recognition','ratify-treaty':'recognition','reject-treaty':'recognition','end-treaty':'recognition','accept-succession':'house-succession','reject-succession':'house-succession','enter-institutional-contract':'institutional-contract'};
// Generic native intents are limited to explicit registered voluntary response kinds.
const contextualPatronageKinds=new Set(['offer-seed','accept-seed','decline-seed','revoke-seed','offer-patronage','recognise-patronage','end-patronage','profess-faith','renounce-faith','receive-warning','decline-warning','receive-dream','decline-dream','accept-blessing','decline-blessing','recognise-territory','reject-territory','ratify-pantheon','accept-pantheon','decline-pantheon','accept-pantheon-aid','decline-pantheon-aid','accept-world-anchor','decline-world-anchor','recognise-kingdom-domain','reject-kingdom-domain','accept-world-residence','decline-world-residence','receive-world-supply','decline-world-supply','accept-kingdom-care','cancel-kingdom-care']);
const contextualSacredKinds=new Set(['answer','decline','accept-intercession','decline-intercession','accept-miracle','refuse-miracle','approve-ministry','accept-restoration','refuse-restoration','accept-temple-service','cancel-temple-service','fund-temple-service','suspend-temple','accept-concord','withdraw-concord','seal-theophany','revoke-sanctum','revoke-domain','revoke-authority']);
const contextualFirmamentResponses=new Set(['acknowledge-domain','decline-domain','acknowledge-jurisdiction','decline-jurisdiction','accept-delegation','decline-delegation','revoke-delegation','accept-accord','decline-accord','revoke-accord','revoke-kingdom']);
// An authenticated GM may select a feasible composed action for an
// independently portrayed NPC in a scene. No player may choose it, and
// the autonomous scheduler remains unchanged. Covenant design preparation
// is not an immediate combat action and retains its separate owner.
export function contextualNpcCombat(s,q,principal){
 const a=s.actors[q?.actorId],x=q?.inputs?.composition;
 return gmAuthorized(s,principal)&&a?.controller==='world'&&!!a.agency&&q.intent==='attempt'&&record(q.inputs)&&Object.keys(q.inputs).length===1&&validComposition(x);
}
// The narrator may choose a native action for a world-controlled actor.
// No permission, knowledge, power, cost or proof is assigned by this choice.
function nativeNpcDesign(q){
 if(!record(q.inputs)||Object.keys(q.inputs).length!==1)return null;
 const x=q.inputs;
 if(q.intent==='cultivate-arcane'&&validOriginalFormula(x.formula))return [originalFormulaPlan,x.formula];
 if(expressionDiscipline(q))return [expressionPlan,q];
 if(q.intent==='cultivate-runic'&&validRunicDesign(x.runicDesign))return [originalRunicPlan,x.runicDesign];
 if(q.intent!=='attempt')return null;
 // A taught method is not a personal inheritance: the learner must
 // independently demonstrate it through their own native architecture.
 if(validSoulStudy(x.soulStudy))return [soulStudyPlan,x.soulStudy];
 if(validSpatialStudy(x.spatialStudy))return [spatialStudyPlan,x.spatialStudy];
 if(validGenesisStudy(x.genesisStudy))return [genesisStudyPlan,x.genesisStudy];
 if(validMysticStudy(x.mysticStudy))return [mysticStudyPlan,x.mysticStudy];
 if(validSoulMethod(x.soulMethod))return [originalSoulMethodPlan,x.soulMethod];
 if(validSpatialMethod(x.spatialMethod))return [originalSpatialMethodPlan,x.spatialMethod];
 if(validGenesisMethod(x.genesisMethod))return [originalGenesisMethodPlan,x.genesisMethod];
 if(validMysticEvolution(x.mysticMethod))return [originalMysticMethodPlan,x.mysticMethod];
 if(validCovenantDesign(x.covenantMethod))return [originalCovenantMethodPlan,x.covenantMethod];
 if(validCovenantReuse(x.covenantReuse))return [covenantReusePlan,x.covenantReuse];
 if(validDivineMethod(x.divineMethod))return [originalDivineMethodPlan,x.divineMethod];
 return null;
}
function nativeApplicationPlanner(q){
 const x=q.inputs;if(q.intent!=='attempt'||!record(x)||Object.keys(x).length!==1)return null;
 if(validId(x.techniqueApplication))return planTechniqueApplication;
 if(validSpellApplication(x.spellApplication))return planSpellApplication;
 if(validId(x.runicApplication))return planRunicApplication;
 if(validId(x.soulMethodApplication))return planSoulMethodApplication;
 if(validId(x.spatialMethodApplication))return planSpatialMethodApplication;
 if(validId(x.genesisMethodApplication))return planGenesisMethodApplication;
 if(validId(x.mysticMethodApplication))return planMysticMethodApplication;
 if(validId(x.divineMethodApplication))return planDivineMethodApplication;
 return null;
}
function localNpcNativeApplication(s,a,t){
 if(!t?.context||t.location!==s.actors[a].location||Object.hasOwn(t,'secret')||t.context.actorId!==a||!t.context.uses||t.context.requiresKnowledge.some(k=>!s.actors[a].knowledge.includes(k)))return false;
 // A willing recipient may spend another person's accepted blessing.
 // Native planning still checks site, duration and consumption.
 const blessing=s.mysticismBlessings?.[a];
 if(t.mysticismUse&&blessing?.source&&blessing.source!==a&&blessing.status==='ready'&&blessing.site===t.mysticismUse.site&&
    Object.keys(t.mysticismUse).every(k=>['law','site'].includes(k))&&
    Object.keys(t).every(k=>['location','progress','context','mysticismUse'].includes(k)))return true;
 if(ordinarySoulObservation(t)||ordinarySpatialApplication(t,true)||ordinaryGenesisApplication(t,true))return true;
 if(['spirit-sense','spirit-work','spirit-ward','spirit-restoration'].includes(t.covenantUse?.mode)&&Object.keys(t).every(k=>['location','progress','context','covenantUse'].includes(k)))return true;
 if((ordinaryCovenantApplication(t)||t.covenantUse?.guardian)&&s.covenantPacts?.[t.covenantUse.pact]?.initiator===a)return true;
 if(t.arcaneUse&&Object.keys(t).every(k=>['location','progress','context','arcaneUse'].includes(k))&&Object.keys(t.arcaneUse).every(k=>['spell','application','point'].includes(k)))return true;
 if(t.runicUse&&Object.keys(t).every(k=>['location','progress','context','runicUse'].includes(k))&&Object.keys(t.runicUse).every(k=>['site','application'].includes(k))&&s.runicArtifacts?.[t.runicUse.site]?.owner===a)return true;
 return false;
}
// GM portrayal may choose an actual registered native action that the
// practitioner can perform. Autonomous training remains its deliberately
// narrower catalogue; this is not a change to consent, roll or cost law.
function registeredNpcNativeAction(s,a,intent,t){
 if(intent==='cultivate-runic'&&runicHandOff(s,a,t))return true;
 // A patron is an independent decision owner, not necessarily a personal
 // Mysticism practitioner. The GM may portray its response to a real
 // petition through the ordinary native owner. No answer is bundled with
 // the petitioner, and the planner still checks site, status and expiry.
 const rite=t.mysticism,site=s.mysticismSites?.[rite?.site];
 if(intent==='cultivate-mysticism'&&['answer','decline'].includes(rite?.kind)&&site?.patron===a&&site.law===rite.law&&Object.keys(t).every(k=>['location','progress','mysticism'].includes(k)))return true;
 for(const [key,owner] of Object.entries(trainingOwners)){
  const m=s[owner]?.[a],p=t[key];
  if(intent==='cultivate-'+key&&m&&p?.law===m.law&&Object.keys(t).every(k=>['location','progress',key].includes(k)))return true;
 }
 if(intent!=='attempt'||t.context?.actorId!==a||!t.context.uses)return false;
 const owners={martialUse:'martial',martialIntentUse:'martial',arcaneUse:'arcane',soulAccess:'soul',runicUse:'runic',dimensionalUse:'dimensional',transmutationUse:'transmutation',covenantUse:'covenant',mysticismUse:'mysticism',godhoodUse:'godhood'};
 for(const [key,system] of Object.entries(owners)){
  const m=s[trainingOwners[system]]?.[a],p=t[key];
  if(m&&p&&(!Object.hasOwn(p,'law')||p.law===m.law)&&Object.keys(t).every(k=>['location','progress','context',key].includes(k)))return true;
 }
 return false;
}
// Deliberate GM-portrayed invention uses the same paid workshop and
// provenance owners as ordinary creation. It is not historical stock.
function npcWorkshopDesign(q){
 const x=q.inputs;if(q.intent!=='craft'||!record(x)||Object.keys(x).some(k=>!['physicalDesign','manuscriptDesign','reproduceDesign','materials'].includes(k)))return null;
 const choices=[['physicalDesign',validPhysicalDesign,originalPhysicalPlan],['manuscriptDesign',validManuscriptDesign,originalManuscriptPlan],['reproduceDesign',validReproduction,reproductionPlan]].filter(([k])=>Object.hasOwn(x,k));
 if(choices.length!==1||!choices[0][1](x[choices[0][0]])||Object.hasOwn(x,'materials')&&!validDesignMaterials(x.materials))return null;
 return [choices[0][2],x[choices[0][0]]];
}
// The exact same portable native preparations and breathing actions
// available to the player and autonomous planner can be chosen by the GM.
// A preview carries no new target or success into the persistent state.
// Deliberate choices and independent defence use the same prices and
// target IDs. Only an already disclosed local opponent can be selected.
// A beast with a local, ordinary physical defence can also meet a
// different assailant with that limb. The original lethal target stays
// bound to its opponent. No borrowed wound, quest, spell or permission.
// This is bodily contact at arm's reach, never a second natural release.
function beastBodyReplies(s,id,opponents,follow){
 const actor=s.actors[id],n=actor.agency,offers=[];
 if(!s.embodiedAscension||!unpersonified(actor)||!opponents.size||n.combatTactics===false||
    n.militaryStrategy||activeRecovery(s,id))return offers;
 const seen=combatAwareness(s,id);
 for(const g of n.goals){
  const t=s.targets[g.targetId],c=t?.combat,x=t?.context;
  if(g.done||g.intent!=='attempt'||g.motive!=='survival'||!g.repeat||g.requiresKnowledge&&!actor.knowledge.includes(g.requiresKnowledge)||
     g.nextAt>s.time||g.cooldown>tempoProfile('committed').recovery||t?.location!==actor.location||
     c?.kind!=='strike'||c.damageKind!=='kinetic'||!c.repeatable||!c.requires?.length||
     !c.requires.every(k=>actor.wildlife.anatomy.includes(k))||x?.actorId!==id||x.successFacts.length||
     x.requiresKnowledge.some(k=>!actor.knowledge.includes(k))||x.seconds<tempoProfile('committed').seconds||
     !Object.keys(t).every(k=>['context','combat','location','progress'].includes(k))||
     !Object.keys(x).every(k=>['actorId','description','dc','cost','seconds','uses','requiresKnowledge','successFacts'].includes(k))||
     !Object.keys(c).every(k=>['kind','opponent','damageKind','damage','requires','repeatable','fatal'].includes(k)))continue;
  for(const opponent of opponents){
   const contact=seen.incoming.get(opponent)?.[0];
   if((!contact&&follow?.opponent!==opponent)||contact?.controlled||opponent===c.opponent||!wildlifeWillStrike(s,id,opponent))continue;
   // Do not bypass a dedicated action or its own cooldown.
   if(n.goals.some(other=>s.targets[other.targetId]?.combat?.opponent===opponent&&
     s.targets[other.targetId]?.combat?.damageKind==='kinetic'))continue;
   const name='Close defence · '+c.requires.join(' / ');
   const target={location:actor.location,progress:0,context:{...x,description:name,uses:1,requiresKnowledge:[...x.requiresKnowledge],successFacts:[]},
    combat:{kind:'strike',damageKind:'kinetic',opponent,damage:c.damage,requires:[...c.requires],tempo:'committed',fatal:false,repeatable:true}};
   offers.push({target,opponent,name,priority:Math.min(90,g.priority)});
  }
 }
 return offers;
}
function beastStrikes(s,a,defenceOnly=false,follow){
 const actor=s.actors[a];
 if(!actor?.agency||!biologicalBeast(s,a)||!actor.living.health.hp||actor.possession)return [];
 const methods=beastMethods(s,a);
 const opponents=new Set(wildlifeDefenceOpponents(s,a)),out=[];
 const offers=beastBodyReplies(s,a,opponents,follow);
 if(!methods.length&&!offers.length)return out;
 if(!defenceOnly)for(const [id,b] of Object.entries(s.actors)){
  if(b.location===actor.location&&disclosedCombatOpponent(s,a,id))opponents.add(id);
 }
 for(const id of opponents)for(const method of methods)
  offers.push({target:methodTarget(s,a,id,method),method:method.key,name:method.ability.name,opponent:id});
 for(const {target,...offer} of offers){
  const targetId='beast-strike-'+hash(target).slice(0,32);
  const old=s.targets[targetId];
  if(old){
   const prior={...old,progress:0,context:{...old.context,uses:1}};
   if(hash(prior)!==hash(target))continue;
  }
  out.push({targetId,target:old??target,intent:'attempt',...offer});
 }
 return out;
}
function npcPortablePreparation(s,q){
 if(q.inputs!=null)return null;
 if(q.intent==='attempt'&&q.targetId.startsWith('beast-strike-'))return beastStrikes(s,q.actorId).find(x=>x.targetId===q.targetId)?.target??null;
 if(q.targetId.startsWith('beast-skill-')||s.targets[q.targetId]?.beastUtility?.actor===q.actorId)
  return beastUtilityChoices(s,q.actorId,true).find(x=>x.targetId===q.targetId&&x.intent===q.intent)?.target??null;
 if(q.intent==='attempt'&&q.targetId.startsWith('fighting-practice-')&&!s.targets[q.targetId])
  return practiceOptions(s,q.actorId,hash).find(x=>x.targetId===q.targetId)?.target??null;
 if(q.intent==='read'&&q.targetId.startsWith('read-')){
  const item=q.targetId.slice(5),t=s.targets[q.targetId];
  if(!(s.goods?.stocks[q.actorId]?.[item]>0))return null;
  if(t)return t.portableItem&&t.goods?.kind==='read'&&t.goods.item===item?t:null;
  return contextualReading(s,q.actorId,item)?.target??null;
 }
 if(q.targetId.startsWith('combat-breath-')&&q.intent==='attempt'){
  const x=contextualBreathing(s,q.actorId);return x?.id===q.targetId?x.target:null;
 }
 if(q.targetId.startsWith('native-training-')&&!s.targets[q.targetId]){
  const x=contextualTraining(s,q.actorId)[q.targetId];
  return x&&q.intent==='cultivate-'+x.key?x.target:null;
 }
 return null;
}
// Registered native and ordinary combat actions belong to the same local
// independent actor. The GM chooses an existing intention, not its result.
// Composed contacts still require their original composition inputs.
function registeredNpcCombatAction(s,a,targetId){
 const t=s.targets[targetId],actor=s.actors[a],c=t?.combat,x=t?.context;
 if(!c||!x||x.actorId!==a||t.location!==actor.location||Object.hasOwn(t,'secret')||t.opportunity||targetId.startsWith('composed-combat-')||targetId.startsWith('beast-strike-')||!x.uses&&!c.repeatable||x.requiresKnowledge.some(k=>!actor.knowledge.includes(k)))return false;
 if(targetId.startsWith('covenant-combat-'))return (t.covenantUse?.mode==='network'?s.covenantNetworks?.[t.covenantUse.network]?.owner===a:s.covenantPacts?.[t.covenantUse?.pact]?.initiator===a)&&s.targets[targetId+'-prepare']?.progress>0;
 return true;
}
// The same local self-rest available in ordinary life may be deliberately
// chosen after an encounter. Treatment of another patient remains governed
// by the separate care and consent owner.
function registeredNpcRest(s,a,targetId){
 const t=s.targets[targetId],actor=s.actors[a],c=t?.healthCare;
 return !!(c?.kind==='rest'&&t.location===actor.location&&!Object.hasOwn(t,'secret')&&!t.opportunity&&(!c.knowledge||actor.knowledge.includes(c.knowledge))&&actor.living?.health.hp);
}
// Private GM context for an independent actor already in contact. Use
// the real selector without advancing the schedule or manufacturing an
// incoming cue. Report only owned quotes and observed opponents. Never
// serialize plans, DCs, rolls, private rival data or speculative targets.
function inspectTactics(s,a){
 const actor=s.actors[a],agency=actor.agency;
 const wild=actor.wildlife&&wildlifeDefenceOpponents(s,a).length>0;
 const support=recentTeamContact(s,a)||rescueCues(s,a).length>0;
 if(!s.embodiedAscension||agency.militaryStrategy||!actor.living?.health.hp||
   !support&&!wild&&(!personalDefender(s,a)||unpersonified(actor)))return;
 const awareness=combatAwareness(s,a);
 if(!support&&!wild&&!awareness.threats.size&&!awareness.released&&!activeControl(s,a)&&!surrenderOffers(s,a).length)return;
 const candidates=[];
 const waiting=!due(actor,s.time),reply=waiting?urgentResponse(s,a):undefined;
 // Preview the same turn that could actually be submitted. A future
 // routine is not a second response to one already answered contact.
 if(waiting&&!reply)return;
 const choice=selectNpc(s,{actorId:a,intent:'npc-turn',targetId:a,campaignId:s.campaignId,rulesVersion:s.rulesVersion,expectedRevision:s.revision},'world',reply,undefined,
  (candidate,score)=>{if(candidate.goal.source==='combat'||candidate.planned.combat||candidate.goal.source==='justice'||aftermathCare(s,a,candidate,a))candidates.push({candidate,score});});
 if(!choice)return;
 if(!candidates.some(x=>x.candidate===choice)&&choice.goal.source!=='combat'&&!choice.planned.combat&&!aftermathCare(s,a,choice,a))return;
 const quote=({planned:p,goal,reserveChoice,creationState,practised})=>{
  const t=p.t,c=t.combat,key=goal.intent.startsWith('cultivate-')?goal.intent.slice(10):null;
  const native=key&&t[key],kind=goal.tactic??(p.care?.fieldAid?'field-aid':p.travel?.evacuation?'evacuate':undefined)??t.beastUtility?.key??c?.kind??native?.kind??s.justiceActions?.[goal.targetId]?.kind??(p.covenant?.guardian?'form-guardian':goal.intent);
  const expenditure=native?nativeTrainingExpenditure(key,native,p,s.soulLaws?.[s.souls?.[a]?.law]):combatExpenditure(p);
  const delivery=combatDelivery(p),funding=!p.combat?.combination&&c?.repeatable?fundingCeiling(s,a,p):null;
  const draft=goal.tactic==='cooperative-request'&&creationState?.targets[goal.targetId.slice(0,-8)];
  return {kind,...(goal[rescueApproach]?{ally:goal[rescueApproach].ally}:{}),...(goal[alliedReply]?{ally:goal[alliedReply].ally,following:goal[alliedReply].revision}:{}),...(practised?{personalExpression:{...practised.expression}}:{}),...(draft?.combat?{proposal:{mode:draft.covenantUse.mode,investment:draft.combat.investment??1,
    ...(draft.combat.opponent?{opponent:draft.combat.opponent}:{}),requiresIndependentPermission:true}}:{}),...(t.context?.description?{method:t.context.description}:{}),...(native?{system:key,...(native.subject?{subject:native.subject}:{})}:{}),
   ...(p.combat?.interceptions?{interceptions:p.combat.interceptions}:{}),
   ...(c?.mode==='counter'?{against:c.against}:{}),
   ...(c?.kind==='team'?{ally:p.combat.ally,...(p.combat.against?{against:p.combat.against}:{}),
     ...(p.combat.mission?{mission:p.combat.mission}:{}),...(p.combat.opponent?{opponent:p.combat.opponent}:{}),
     ...(p.combat.bodilyForce?{capacity:bodilyImpact('committed')*p.combat.bodilyForce}:{})}:{}),
   ...(p.care?.fieldAid?{ally:p.care.patientId,medicine:p.care.medicine.item}:{}),
   ...(p.travel?{to:p.travel.to}:{}),...(p.travel?.evacuation?{ally:p.travel.evacuation.patient,mission:goal.targetId}:{}),...(c?.opponent?{opponent:c.opponent}:{}),...(c?.mode?{mode:c.mode}:native?.expression?.mode?{mode:native.expression.mode}:{}),...(c?.tempo?{tempo:c.tempo}:{}),
   ...(c?.kind==='strike'||c?.mode==='counter'?{investment:c.investment??1}:{}),
   ...(c?.to?{to:structuredClone(c.to)}:{}),seconds:p.action.seconds,expenditure,
   ...(delivery?{delivery}:{}),...(p.combat?.combination?{combination:{...p.combat.combination}}:{}),...(funding?{funding}:{}),...(reserveChoice?{ordinaryReleasesRemaining:reserveChoice}:{})};
 };
 const preferred=quote(choice),alternatives=[];
 // A second limb offering the same defence should not crowd a
 // different response out of the three places in a beast's preview.
 const signature=x=>{
  if(x.kind==='team')return [x.kind,x.ally,x.mode,x.against,x.mission,x.opponent].join('|');
  if(!wild)return x.kind;
  if(x.kind==='strike')return [x.kind,x.method,x.opponent].join('|');
  return x.mode==='brace'||x.mode==='evade'?x.mode:x.kind;
 };
 const seen=new Set([signature(preferred)]);
 for(const {candidate} of candidates.sort((x,y)=>y.score-x.score)){
  const alternative=quote(candidate);
  const key=signature(alternative);
  if(seen.has(key))continue;
  seen.add(key);alternatives.push(alternative);
  if(alternatives.length===3)break;
 }
 // Report the choice and observable cues, never a rival's sheet or a
 // speculative damage roll. Use the same evidence as the live chooser.
 const opponent=preferred.opponent,focus=threatPriority(s,a,awareness,opponent);
 const recent=opponent&&awareness.history.find(x=>x.opponent===opponent&&x.strikeContact);
 const evidence=[...(choice.planned.combat?.requested?['withdrawal-requested']:[]),...(preferred.following?['ally-broke-through']:[]),...(preferred.kind==='field-aid'?['authorised-field-aid']:choice.planned.combat?.extractionCall||preferred.kind==='evacuate'?['ally-needs-transport']:preferred.ally&&support?['witnessed-attack-on-ally']:[]),
  ...(choice.planned.combat?.group?.opening?['ally-created-opening']:[]),...(focus?['wounded-by-this-opponent']:[]),
  ...(recent?.strikeContact.delivered===0?['last-contact-stopped']:[]),
  ...(preferred.ordinaryReleasesRemaining?.afterThis===1?['one-ordinary-release']:[])];
 return {scope:'ordinary-turn-preview',preferred,alternatives,...(evidence.length?{evidence}:{})};
}
export function inspectNpcCombatPreparation(s,actorId,principal){
 validate(s);if(!gmNativePractitioner(s,actorId,principal))throw Error('unauthorized');
 const actor=s.actors[actorId],options=[],candidates=new Map();
 const preparedForms=new Set(['guide-projection','divide-projection','coordinate-projection','develop-projection','temper-projection','develop-personal-lattice','evolve-personal-lattice','develop-lattice-reserve','inscribe-personal-threshold','arm-personal-formation','develop-soul-chorus','manifest','sanctify','incarnate','establish-domain','consecrate-votive','assert-spirit-domain']);
 const relevant=(key,t)=>recoveryDefinition(s,actorId,t)||preparedForms.has(t[key]?.kind)||/^(raise-|project-|incarnate-|split-|sustain-|manifest-|activate-|dismiss-|lower-|restore-|attune-field|release-|assert-spatial-authority|establish-sanctuary|establish-dominion|renew-spatial-authority|replenish-sanctuary|shape-pocket-aperture|shape-living-nursery|grow-renewal-form|replace-organ|regrow-organ|use-personal-form|renew-tissue|fortify-manifestation)/.test(t[key]?.kind??'');
 for(const [targetId,t] of Object.entries(s.targets)){
  if(t.location!==actor.location||t.secret||t.opportunity)continue;
  if(t.covenantUse?.guardian&&localNpcNativeApplication(s,actorId,t)&&s.covenantPacts[t.covenantUse.pact]?.state?.permission?.target===targetId){
   const intent='attempt',plan=planAction(s,{actorId,targetId,intent},principal);
   if(!plan.reason)options.push({targetId,intent,system:'covenant',kind:'form-guardian',subject:t.covenantUse.pact,seconds:plan.action.seconds,expenditure:combatExpenditure(plan)});
  }
  for(const key of Object.keys(trainingOwners))if(t[key]&&relevant(key,t)&&registeredNpcNativeAction(s,actorId,'cultivate-'+key,t))candidates.set(targetId,{target:t,key});
 }
 for(const [targetId,{key,target}] of Object.entries(contextualTraining(s,actorId)))if(relevant(key,target))candidates.set(targetId,{target,key});
 const breath=contextualBreathing(s,actorId);if(breath)candidates.set(breath.id,{target:breath.target,key:null});
 for(const [targetId,{key,target}] of candidates){
  const intent=key?'cultivate-'+key:'attempt',planning=s.targets[targetId]?s:{...s,targets:{...s.targets,[targetId]:target}};
  const p=planAction(planning,{actorId,targetId,intent},principal);
  if(p.reason)continue;
  // A raised lattice may spend core charge and wear, a living form can
  // consume tissue. Quote the same preparation the native owner will pay.
  const expenditure=key?nativeTrainingExpenditure(key,target[key],p,s.soulLaws?.[s.souls?.[actorId]?.law]):combatExpenditure(p);
  options.push({targetId,intent,system:key??'physical',kind:key?target[key].kind:'recover',...(key&&target[key].subject!==undefined?{subject:target[key].subject}:{}),...(key?{parameters:Object.fromEntries(Object.entries(target[key]).filter(([k])=>['expression','signature','method','form','application','anchor','other','site','amount','target','route','mark'].includes(k)).map(([k,v])=>[k,structuredClone(v)]))}:{}),seconds:p.action.seconds,expenditure});
 }
 // The same catalogue now exposes deliberate registered combat choices,
 // including advanced network/manifestation actions without a freeform
 // composition. Native planners still decide whether each is feasible.
 const combatOptions=combatCatalogue(s,actorId,targetId=>registeredNpcCombatAction(s,actorId,targetId)?planAction(s,{actorId,targetId,intent:'attempt'},principal):{reason:'unauthorized'}).filter(x=>registeredNpcCombatAction(s,actorId,x.targetId));
 const beastOptions=[];
 for(const x of [...beastStrikes(s,actorId),...(actor.wildlife?beastUtilityChoices(s,actorId,true):[])]){
  const {targetId,intent,target,method,name,opponent}=x;
  const planning=s.targets[targetId]?s:{...s,targets:{...s.targets,[targetId]:target}};
  const p=planAction(planning,{actorId,targetId,intent},principal);
  if(p.reason)continue;
  const delivery=combatDelivery(p);
  beastOptions.push({targetId,intent,name:name??target.context?.description??target.beastUtility.key,
   ...(method?{method}:{}),...(opponent?{opponent}:{}),seconds:p.action.seconds,expenditure:combatExpenditure(p),
   ...(p.combat?.interceptions?{interceptions:p.combat.interceptions}:{}),...(delivery?{delivery}:{}),...(target.combat?.damageKind?{channel:target.combat.damageKind}:{})});
 }
 const travelOptions=Object.entries(s.targets).flatMap(([targetId,t])=>{
  if(!knownLocalRoute(s,actorId,targetId))return [];
  const p=planAction(s,{actorId,targetId,intent:'move'},principal);
  return p.reason?[]:[{targetId,intent:'move',to:p.travel.to,seconds:p.action.seconds,expenditure:combatExpenditure(p)}];
 });
 const restOptions=Object.keys(s.targets).flatMap(targetId=>{
  if(!registeredNpcRest(s,actorId,targetId))return [];
  const p=planAction(s,{actorId,targetId,intent:'rest'},principal);
  return p.reason?[]:[{targetId,intent:'rest',seconds:p.action.seconds,expenditure:combatExpenditure(p),recovery:{hp:p.care.hp,mana:p.care.manaGain??0,stamina:p.care.staminaGain??0}}];
 });
 const {combatHold,combatSurrender,combatSurrenderOffers}=combatView(s,actorId);
 const contact={...(combatHold?{combatHold}:{}),...(combatSurrender?{combatSurrender}:{}),...(combatSurrenderOffers?{combatSurrenderOffers}:{})};
 if(combatHold||combatSurrenderOffers)controlResponses(s,actorId,principal,contact,combatOptions);
 const tactics=inspectTactics(s,actorId);
 // The three clocks overlap. An exhausted natural ability need not
 // prevent an ordinary bodily action. No preview advances any clock.
 const recovery={},physical=activeRecovery(s,actorId);
 if(physical)recovery.physical={until:physical.until,remaining:physical.until-s.time,cause:physical.cause};
 for(const [key,clock] of [['natural',s.evolvedAbilities?.[actorId]],['breath',s.creatureBreaths?.[actorId]]])
  if(clock?.readyAt>s.time)recovery[key]={until:clock.readyAt,remaining:clock.readyAt-s.time};
 const practice=practiceQuotes(s,actorId,principal);
 const prepared={revision:s.revision,time:s.time,options,combatOptions,travelOptions,restOptions,...nonemptyView('evacuationOptions',evacuationOptions(s,actorId,principal)),...nonemptyView('fieldAidOptions',fieldAidOptions(s,actorId,principal)),...clinicalView(s,actorId,principal),...nonemptyView('medicalSupply',medicalSupply(s,actorId,principal)),...(Object.keys(recovery).length?{recovery}:{}),...(beastOptions.length?{beastOptions}:{}),...(practice.length?{fightingPractice:practice}:{}),...contact,...openingView(s,actorId),...(tactics?{tactics}:{}),...npcManifestationContext(s,actorId,principal)};
 const company=companyProfile(s,actorId,prepared.manifestations,prepared);
 if(company){
  prepared.company=company;
  // A future invitation is a lead. Recheck its owner, party, time,
  // consent and remaining uses on each GM read. Never execute it here.
  for(const step of company.plans??[]){
   const t=s.targets[step.targetId],q={actorId,intent:step.intent,targetId:step.targetId};
   const permitted=t?.location===actor.location&&contextualInstitution(s,q,principal);
   const p=permitted?planAction(s,q,principal):null;
   if(!permitted&&step.initiative==='npc-turn')continue;
   if(!p||p.reason){step.ready=false;step.reason=p?.reason??(t?.location!==actor.location?'location':'unavailable');continue;}
   step.ready=true;step.seconds=p.action.seconds;
   if(t.context)step.description=t.context.description;
   const key=step.intent.startsWith('cultivate-')?step.intent.slice(10):null;
   if(key&&t[key])step.expenditure=nativeTrainingExpenditure(key,t[key],p,s.soulLaws?.[s.souls?.[actorId]?.law]);
   else step.expenditure=combatExpenditure(p);
  }
 }
 return prepared;
}
// The private GM brief distinguishes an undeveloped biography from the
// temporary absence of a paid form. An empty record is not a rank veto.
function npcManifestationContext(s,a,principal){
 if(!s.embodiedAscension||restrictedTitle(s,a))return {};
 const manifestations=personalManifestations(s,a),deployments=npcDeployments(s,a,manifestations);
 const review=[],manifestationOptions=[],dormant=[];
 const current=manifestationForms(manifestations).filter(x=>!x.retiredBy&&!x.sacrificedFor&&!x.passedOn&&!x.dismissed&&!x.usurped);
 // A learned personal pattern survives sale or loss of the workpiece.
 // It supplies no usable item and grants no charge.
 const runes=s.runic?.[a];
 for(const [id,n] of Object.entries(runes?.patterns??{})){
  const p=s.runicPatterns[id];
  if(p.personal!==a||current.some(x=>x.discipline==='runic'&&x.pattern===id)||
     n<patternPracticeRequired(s.runicLaws[runes.law],p))continue;
  dormant.push({discipline:'runic',pattern:id,name:p.name,requires:'proven inscription'});
 }
 for(const key of Object.keys(expressionUses)){
  const m=s[trainingOwners[key]]?.[a];
  if(!m||current.some(x=>x.discipline===key)||dormant.some(x=>x.discipline===key))continue;
  const attainment=key==='martial'?m.mc01&&mcRealm(m):key==='arcane'?m.circle:key==='runic'?m.order:m.proofs?.length;
  if(!(attainment>0))continue;
  review.push({discipline:key,attainment,
   ...(key==='martial'&&m.awake?{foundation:'awakened-body'}:{}),
   ...(key==='arcane'&&m.circle>=2?{foundation:m.circle>=7?'personal-projection':'personal-seed'}:{}),
   ...(key==='covenant'?{requires:'independent spirit permission'}:key==='mysticism'?{requires:'patron decision'}:{})});
 }
 // Give the GM the actual ready request or the current obstacle. Never
 // select another actor as the target of a discretionary attack.
 for(const art of current)if(art.foundation.form==='personal')for(const response of art.responses){
  const design={from:art.foundation,response:response.id};
  const required=requiresOpponent(response)?'opponent':response.method?'targetId':null;
  const p=required?null:preparePersonalArt(s,a,principal,art.discipline,design);
  manifestationOptions.push({discipline:art.discipline,...design,...(p?.ready?p.preview:
   {ready:false,...(required?{requires:required}:{reason:p?.reason??'personal-expression-capability'})})});
 }
 return {...(deployments.length?{deployments}:{}),...(manifestations.length?{manifestations}:{}),...(review.length?{manifestationReview:review}:{}),
  ...(dormant.length?{dormantManifestations:dormant}:{}),
  ...(manifestationOptions.length?{manifestationOptions}:{})};
}
// Registered professional work and public personal trade are ordinary
// livelihood decisions. The actual planners retain all qualifications,
// opportunity limits, employer funds, stock, price and ownership checks.
function registeredNpcLivelihood(s,a,intent,t){
 if(!t||t.location!==s.actors[a].location||Object.hasOwn(t,'secret'))return false;
 if(['work','apprentice','qualify'].includes(intent))return t.profession?.kind===intent;
 if(intent==='attempt')return !!(t.context?.reward&&t.opportunity?.intent==='attempt'&&!t.combat&&!t.warfare&&(!Object.hasOwn(t.context,'actorId')||t.context.actorId===a));
 return ['buy','sell'].includes(intent)&&t.goods?.kind===intent&&!t.goods.institution&&!t.goods.theft;
}
// Scope GM dialogue between independent actors to local agreements.
// Existing social owners still check willingness, terms and fulfilment.
function npcAgreement(s,q,t){
 const p=q.inputs,other=t?.social?.npc,a=q.actorId;
 if(q.intent!=='interact'||t?.social?.kind!=='greet'||t.secret||t.opportunity||
    s.actors[other]?.controller!=='world'||!s.actors[other].agency||
    !p)return false;
 // Either traveller can end this exact agreement. The companion's
 // own greeting is the original handle, as in autonomous withdrawal.
 if(p.purpose==='request-mount'&&p.patient&&p.agreement&&t.location===s.actors[a].location)
  return partyAgreements(s,a).some(x=>x.beastBond&&x.leader===a&&x.companion===other&&x.targetId===q.targetId);
 if(p.purpose==='request-evacuation')return partyAgreements(s,a).some(x=>
  x.id===p.agreement&&x.targetId===q.targetId&&x.leader===a&&x.companion===other&&
  s.actors[a].location===s.actors[other].location);
 if(p.purpose==='leave-party')return partyAgreements(s,a).some(x=>
  x.id===p.agreement&&x.targetId===q.targetId&&x.companion===other&&
  s.actors[x.leader]?.controller==='world'&&!x.beastBond&&s.actors[x.leader].location===s.actors[other].location);
 if(other===a||t.location!==s.actors[a].location)return false;
 if(p.purpose==='invite-party')return ordinaryPartyPerson(s,a)&&ordinaryPartyPerson(s,other);
 // A spirit can offer a specific service or respond to a request.
 // A promise and the paid application remain different turns.
 const asking=['request-service','release-promise'].includes(p.purpose);
 if(!asking&&!['promise-service','withdraw-promise'].includes(p.purpose))return false;
 const promisor=asking?other:q.actorId,beneficiary=asking?q.actorId:other;
 const prior=p.promise?s.history[p.promise]?.result?.social?.commitment:null;
 if(p.promise&&(prior?.kind!=='promised'||prior.id!==p.promise||
    prior.promisor!==promisor||prior.beneficiary!==beneficiary))return false;
 const task=s.targets[prior?.target??p.target],use=task?.covenantUse;
 return !!task&&!task.secret&&task.context?.actorId===promisor&&
  ['spirit-ward','spirit-restoration'].includes(use?.mode)&&use.recipient===beneficiary;
}
function contextualInstitution(s,q,principal,portable){
 const a=s.actors[q.actorId],t=s.targets[q.targetId];
 if(!gmAuthorized(s,principal)||a?.controller!=='world'||!a.agency)return null;
 if(validEnterpriseInputs(q)&&t?.enterprise&&t.location===a.location)return 'livelihood';
 if(q.inputs==null&&t?.estate?.kind===q.intent&&q.targetId.startsWith('testament-')&&
    s.economy?.circulation?.enterprises?.governance?.version===1&&!Object.hasOwn(t,'secret')&&t.location===a.location&&
    (q.intent==='bequeath'?t.estate.owner:t.estate.beneficiary)===q.actorId)return 'estate-continuity';
 if(portable?.political)return 'house-succession';
 if(portable&&(civicTarget(q.targetId)||faithTarget(q.targetId)))return 'research';
 if(portable&&q.targetId.startsWith('otherworld-'))return 'research';
 if(portable&&(q.targetId.startsWith('ancestry-')||q.targetId.startsWith('beast-rise-')))return 'native-development';
 if(portable)return portable.context?.check?'research':q.intent==='attempt'?'combat':q.intent==='read'?'research':'native-development';
 if(npcAgreement(s,q,t))return 'social-obligation';
 if(evacuationInput(q)&&knownLocalRoute(s,q.actorId,q.targetId))return 'combat';
 if(q.inputs==null&&t?.healthCare?.clinic?.healer===q.actorId&&['request-care','treat'].includes(q.intent))return 'rehabilitation';
 if(q.inputs==null&&['buy','craft','gather'].includes(q.intent)&&t?.goods?.institution&&t.goods.kind===q.intent&&
    medicalSupply(s,q.actorId,principal).some(x=>x.option?.targetId===q.targetId&&x.option.intent===q.intent))return 'rehabilitation';
 if(q.inputs==null&&['craft','gather'].includes(q.intent)&&t?.goods?.kind===q.intent&&
    clinicSteps(s,q.actorId,principal).some(x=>x.targetId===q.targetId&&x.intent===q.intent))return 'rehabilitation';
 if(fieldAidInput(q)&&t?.portableItem&&t.healthCare?.kind==='treat')return 'rehabilitation';
 if(q.intent==='interact'&&q.inputs?.npcDecision===true&&['leave-household','withdraw-family-plan'].includes(q.inputs.purpose)&&t?.social?.kind==='greet'&&t.social.npc===q.actorId)return 'social-obligation';
 if(q.intent==='attempt'&&t?.location===a.location&&!t.secret&&t.context?.sharedJustice===true&&record(q.inputs)&&Object.keys(q.inputs).length===1&&validId(q.inputs.justiceCase)&&['adjudicate','pardon','grant-relief','deny-relief'].includes(s.justiceActions?.[q.targetId]?.kind))return 'justice';
 if(q.intent==='cultivate-martial'&&record(q.inputs)&&Object.keys(q.inputs).length===1&&gmMartialDesign(s,q.actorId,principal,q.inputs.techniqueDesign))return 'native-development';
 if(nativeApplicationPlanner(q)&&registeredNpcLivelihood(s,q.actorId,q.intent,t))return 'livelihood';
 if(nativeNpcDesign(q)||nativeApplicationPlanner(q))return 'native-development';
 // Teaching and study are separate voluntary GM-selected actions.
 if(q.intent==='attempt'&&record(q.inputs)&&Object.keys(q.inputs).length===1&&validFormulaShare(q.inputs.formulaShare))return 'native-development';
 if(q.intent==='attempt'&&q.inputs==null&&availableFormulaOffer(s,q.actorId,q.targetId,t))return 'native-development';
 if(npcWorkshopDesign(q))return 'native-development';
 if(q.intent==='craft'&&t?.location===a.location&&!Object.hasOwn(t,'secret')&&t.goods?.kind==='craft'&&s.goods?.recipes?.[t.goods.recipe]?.creation&&!q.targetId.startsWith('original-')&&!q.targetId.startsWith('reproduce-')&&Object.keys(t).every(k=>['location','progress','goods','physical'].includes(k))&&Object.keys(t.goods).every(k=>['kind','recipe','cost','seconds','dc','uses','requiresKnowledge'].includes(k))&&(q.inputs==null||record(q.inputs)&&Object.keys(q.inputs).length===1&&validDesignMaterials(q.inputs.materials)))return 'native-development';
 if(q.inputs!=null)return null;
 if(t?.location===a.location&&!t.secret){
  // Public notices have a closed, validated schema. The local reader
  // learns only the posted narrative facts and pays the ordinary time.
  if(q.intent==='attempt'&&t.context?.publicNotice===true)return 'research';
  if(q.intent==='attempt'&&t.context?.riftSurvey&&t.context.sharedSurvey===true&&
     localSurveyOptions(s,q.actorId).some(x=>x.targetId===q.targetId))return 'rift-survey';
  if(shrineApproach(s,q,t))return 'research';
  if(q.intent==='attempt'&&q.targetId===a.agency.companyPractice?.field&&t.context?.actorId===q.actorId&&
     t.context.uses>0&&t.context.check&&t.context.requiresKnowledge.includes(a.agency.companyPractice.source)&&Object.keys(t).every(k=>['location','context','progress'].includes(k)))return 'research';
  // A present NPC can choose a real, actor-bound drill without disguising it as research.
  if(q.intent==='attempt'&&t.context?.actorId===q.actorId&&physicalTask(t))return 'native-development';
  if(q.intent==='attempt'&&t.context?.actorId===q.actorId&&(t.context.manifestationLink||t.context.manifestation?.fusion||localArtTask(t)))return 'native-development';
  if(q.intent==='attempt'&&t.context?.research&&!t.combat&&!t.warfare)return 'research';
  if(['apprentice','qualify'].includes(q.intent)&&t.profession?.kind===q.intent)return 'social-obligation';
  if(registeredNpcLivelihood(s,q.actorId,q.intent,t))return ['buy','sell'].includes(q.intent)?'commerce':'livelihood';
  if(Object.keys(trainingOwners).some(key=>q.intent==='cultivate-'+key&&plainTraining(t,key)))return 'native-development';
  if(registeredNpcNativeAction(s,q.actorId,q.intent,t))return 'native-development';
  // A GM may select a disclosed, properly authorised institutional study
  // for an independent student, just as the existing NPC planner can.
  // Only preparation is covered here: no proof, agreement, or rite is granted.
  const studyKey=q.intent.startsWith('cultivate-')?q.intent.slice(10):null;
  if(Object.hasOwn(trainingOwners,studyKey)&&['condition','refine-pathway','study-technique','study-perception','study-resonance','study-refinement','study-principle','practice-spell','study-glyph','practice-pattern','study','study-liturgy'].includes(t[studyKey]?.kind)&&s[trainingOwners[studyKey]]?.[q.actorId]?.law===t[studyKey]?.law&&institutionalTraining(s,q.actorId,t,studyKey))return 'native-development';
  if(q.intent==='cultivate-runic'&&registeredRunicTraining(s,q.actorId,t,q.targetId))return 'native-development';
  if(q.intent==='cultivate-covenant'&&['authorize-technique','project-spirit','revoke-technique','dismiss-guardian','decline-guardian','authorize-network'].includes(t.covenant?.kind)&&Object.keys(t).every(k=>['location','progress','covenant'].includes(k)))return 'native-development';
  if(q.intent==='attempt'&&registeredNpcCombatAction(s,q.actorId,q.targetId))return 'combat';
  if(q.intent==='move'&&knownLocalRoute(s,q.actorId,q.targetId))return 'combat';
  if(q.intent==='rest'&&registeredNpcRest(s,q.actorId,q.targetId))return 'rehabilitation';
  if(q.intent==='attempt'&&localNpcNativeApplication(s,q.actorId,t))return 'native-development';
  if(q.intent==='attempt'&&t.context?.actorId===q.actorId&&t.context.uses>0&&(t.runicUse&&s.runicArtifacts?.[t.runicUse.site]?.owner===q.actorId&&s.runicPatterns[s.runicSites[t.runicUse.site].pattern]?.personal===q.actorId||t.covenantUse?.method&&s.covenantPacts?.[t.covenantUse.pact]?.initiator===q.actorId))return 'native-development';
  // A GM-portrayed practitioner may choose an existing native progression
  // opportunity in a scene. The actual planner owns all consent, cost,
  // identity, finite context and proof checks; no new action is composed.
  for(const key of ['mysticism','godhood']){
   if(q.intent==='cultivate-'+key&&registeredDivineTraining(s,q.actorId,key,t)||q.intent==='attempt'&&registeredDivineProof(s,q.actorId,t,key))return 'native-development';
  }
 }
 if(Object.hasOwn(contextualInstitutionSources,q.intent)&&(t?.organisation?.kind===q.intent||t?.political?.kind===q.intent))return contextualInstitutionSources[q.intent];
 if(q.intent===patronageIntent&&contextualPatronageKinds.has(t?.patronage?.kind))return 'patronage-strategy';
 if(q.intent===mysticismIntent&&contextualSacredKinds.has(t?.mysticism?.kind))return 'rehabilitation';
 if(q.intent===godhoodIntent&&contextualFirmamentResponses.has(t?.godhood?.kind))return 'native-development';
 return null;
}
function resolveAction(s,q,principal,allowReaction,selectedReaction,validated=false,completeBy,parallelStart,parallelEnd,historical=false,currentOnly=false,joint,personalArt,calendar) {
 if(!validated)validate(s);
 const reject=reason=>({state:s,result:{status:'rejected',reason}});
 if (!record(q) || typeof q.requestId!=='string' || !/^[a-zA-Z0-9_-]{1,80}$/.test(q.requestId) || ['__proto__','constructor','prototype'].includes(q.requestId)) return reject('request');
 if(['gm-register','gm-reveal','gm-populate','gm-expand','persona-reflect'].includes(q.intent))return resolveGM(s,q,principal,reject,false,currentOnly);
 if(Object.keys(q).some(k=>!["requestId","campaignId","expectedRevision","actorId","intent","targetId","rulesVersion","inputs"].includes(k))) return reject("request");
 if(record(q.inputs)&&Object.hasOwn(q.inputs,'personalExpression'))return resolvePersonalArt(s,q,principal,allowReaction,completeBy,currentOnly);
 const driven=q.intent==='attempt'&&record(q.inputs)&&Object.keys(q.inputs).length===1&&validId(q.inputs.possession);
 if(record(q.inputs)&&Object.hasOwn(q.inputs,'possession')&&(!driven||historical||!mayDirect(s,q.actorId,principal,q.inputs.possession)))return reject('unauthorized');
 if(!uint(q.expectedRevision)||!validId(q.actorId)||!validId(q.targetId)||!validId(q.intent)||q.inputs!=null&&!driven&&!validEnterpriseInputs(q)&&!validStorageInputs(q)&&!validSustained(q)&&!validOrganisationInputs(q.intent,q.inputs)&&!(q.intent==='cultivate-arcane'&&record(q.inputs)&&Object.keys(q.inputs).length===1&&validOriginalFormula(q.inputs.formula))&&!expressionDiscipline(q)&&!(q.intent==='cultivate-martial'&&record(q.inputs)&&Object.keys(q.inputs).length===1&&validTechniqueDesign(q.inputs.techniqueDesign))&&!(q.intent==='cultivate-runic'&&record(q.inputs)&&Object.keys(q.inputs).length===1&&validRunicDesign(q.inputs.runicDesign))&&!(q.intent==='attempt'&&record(q.inputs)&&Object.keys(q.inputs).length===1&&validComposition(q.inputs.composition))&&!(q.intent==='attempt'&&record(q.inputs)&&Object.keys(q.inputs).length===1&&(validSoulMethod(q.inputs.soulMethod)||validSoulStudy(q.inputs.soulStudy)||validSpatialMethod(q.inputs.spatialMethod)||validSpatialStudy(q.inputs.spatialStudy)||validGenesisMethod(q.inputs.genesisMethod)||validGenesisStudy(q.inputs.genesisStudy)||validMysticEvolution(q.inputs.mysticMethod)||validMysticStudy(q.inputs.mysticStudy)||validCovenantDesign(q.inputs.covenantMethod)||validCovenantReuse(q.inputs.covenantReuse)||validDivineMethod(q.inputs.divineMethod)))&&!(q.intent==='attempt'&&record(q.inputs)&&Object.keys(q.inputs).length===1&&validFormulaShare(q.inputs.formulaShare))&&!(q.intent==='attempt'&&record(q.inputs)&&Object.keys(q.inputs).length===1&&(validSpellApplication(q.inputs.spellApplication)||validId(q.inputs.runicApplication)||validId(q.inputs.techniqueApplication)||validId(q.inputs.soulMethodApplication)||validId(q.inputs.spatialMethodApplication)||validId(q.inputs.genesisMethodApplication)||validId(q.inputs.mysticMethodApplication)||validId(q.inputs.divineMethodApplication)))&&!(q.intent==='attempt'&&record(q.inputs)&&Object.keys(q.inputs).length===1&&validId(q.inputs.justiceCase))&&!evacuationInput(q)&&!fieldAidInput(q)&&!(['move','attempt'].includes(q.intent)&&record(q.inputs)&&Object.keys(q.inputs).length===1&&validId(q.inputs.mount))&&!(q.intent==='interact'&&validDialogue(q.inputs))&&!validContextualCare(q)&&!(q.intent==='craft'&&record(q.inputs)&&Object.keys(q.inputs).every(k=>['reproduceDesign','materials'].includes(k))&&validReproduction(q.inputs.reproduceDesign)&&(!Object.hasOwn(q.inputs,'materials')||validDesignMaterials(q.inputs.materials)))&&!(q.intent==='craft'&&record(q.inputs)&&Object.keys(q.inputs).every(k=>['physicalDesign','materials'].includes(k))&&validPhysicalDesign(q.inputs.physicalDesign)&&(!Object.hasOwn(q.inputs,'materials')||validDesignMaterials(q.inputs.materials)))&&!(q.intent==='craft'&&record(q.inputs)&&Object.keys(q.inputs).every(k=>['manuscriptDesign','materials'].includes(k))&&validManuscriptDesign(q.inputs.manuscriptDesign)&&(!Object.hasOwn(q.inputs,'materials')||validDesignMaterials(q.inputs.materials)))&&!(q.intent==='craft'&&record(q.inputs)&&Object.keys(q.inputs).length===1&&record(q.inputs.materials)&&Object.keys(q.inputs.materials).length>0&&Object.keys(q.inputs.materials).length<=32&&Object.entries(q.inputs.materials).every(([k,v])=>validId(k)&&validId(v)))) return reject('request');
 if(q.campaignId!==s.campaignId || q.rulesVersion!==s.rulesVersion) return reject('scope');
 const fingerprint=hash([principal,q.campaignId,q.expectedRevision,q.actorId,q.intent,q.targetId,q.rulesVersion,q.inputs??null]);
 const old=!historical&&Object.hasOwn(s.history,q.requestId)?s.history[q.requestId]:null;
 // An authenticated GM's exact committed NPC decision is historical.
 // Later changes of location do not invalidate its receipt; new or altered
 // requests still pass every current contextual authorisation check.
 if(old?.result.npcAction&&gmAuthorized(s,principal)&&old.fingerprint===fingerprint)return {state:s,result:old.result};
 // A prior transient offer is never itself a standing task. Exact retries
 // above and below still reconcile against the recorded request.
 const field=fieldPlan(s,q),succession=officePlan(s,q);
 let civicLife=civicPlan(s,q);
 const faith=faithPlan(s,q);
 let encounter=civicLife??faith??otherworldPlan(s,q);
 let beast=beastPlan(s,q),ancestry=giftPlan(s,q);
 const portable=gmNativePractitioner(s,q.actorId,principal)?field?.target??succession?.target??encounter?.target??beast?.target??ancestry?.target??npcPortablePreparation(s,q):null;
 const contextual=contextualDialogue(s,q,principal),institutionalDecision=(field||succession)&&gmNativePractitioner(s,q.actorId,principal)?
  (field?'research':'house-succession'):contextualInstitution(s,q,principal,portable),npcComposition=contextualNpcCombat(s,q,principal);
 if(q.inputs?.npcDecision!==undefined&&!contextual&&!institutionalDecision||!authorized(s,principal,q.actorId)&&!contextual&&!institutionalDecision&&!npcComposition&&!historical&&!driven) return reject('unauthorized');
 if(old) return old.fingerprint===fingerprint?{state:s,result:old.result}:reject('conflict');
 if(q.expectedRevision!==s.revision) return reject('revision');
 if(absentBody(s.actors[q.actorId]))return reject('body-absent');
 if(fieldTarget(q.targetId)&&(!field?.target||historical||parallelStart!==undefined))return reject('field-study-unavailable');
 if(officeTarget(q.targetId)&&(!succession?.target||historical||parallelStart!==undefined))return reject('succession-unavailable');
 if(civicTarget(q.targetId)&&!civicLife)return reject('civic-unavailable');
 if(faithTarget(q.targetId)&&!faith)return reject('faith-unavailable');
 if(q.targetId.startsWith('otherworld-')&&!encounter)return reject('encounter-unavailable');
 if(q.targetId.startsWith('beast-rise-')&&!beast)return reject('beast-unavailable');
 const npc=s.actors[q.actorId].agency,waiting=q.intent==='wait';
 let goal,planned,traveling=false,contextualTarget,creationState,formulaShare,nativeEnrollment,direction,practised;
 if(joint){
  // Private plan from this very request. No client-supplied prepared
  // actions, nested responses, extra NPC turns or independent clocks.
  planned=joint;
  if(npc){
   if(!institutionalDecision||!gmNativePractitioner(s,q.actorId,principal))return reject('unauthorized');
   goal={id:q.targetId,targetId:q.targetId,intent:q.intent,source:institutionalDecision,motive:'growth',priority:60,repeat:false,done:false};
   if(!routineFits(s.actors[q.actorId],goal,s.time+planned.action.seconds,false))return reject('overflow');
  }
 }else if(driven){
  // Authenticate and fingerprint the director. Plan and settle the actual
  // contact once, with the body's equipment, injuries and action budget.
  const director=q.actorId,offer=q.inputs.possession,seed=s.targets[offer]?.patronage?.kind==='offer-seed';
  const body=seed?s.targets[offer].patronage.recipient:s.targets[offer]?.context?.actorId;
  if(!body||!(seed?seedAllows:possessionAllows)(s,body,director,offer,q.targetId)||!populationAdult(s,director))return reject('possession-access');
  direction={director,body,offer,...(seed?{seed:true,action:q.targetId}:{})};
  q={...q,actorId:body};delete q.inputs;
  planned=planAction(s,q,principal,undefined,direction);
  if(planned.reason)return reject(planned.reason);
  goal={id:q.targetId,targetId:q.targetId,intent:q.intent,source:'combat',motive:'survival',priority:60,repeat:false,done:false};
  if(!s.actors[director].agency)goal=undefined;
  else if(!routineFits(s.actors[director],goal,s.time+planned.action.seconds,false))return reject('overflow');
  allowReaction=true;
 }else if(q.intent==='npc-turn'){
  if(s.actors[q.actorId].possession)return reject('body-controlled');
  if(!npc||q.targetId!==q.actorId)return reject('unsupported');
  if(!populationAdult(s,q.actorId))return reject('population-minor');
  const interrupt=!due(s.actors[q.actorId],s.time)&&!selectedReaction?.immediateResponse;
  const reply=interrupt?urgentResponse(s,q.actorId):undefined;
  if(interrupt&&!reply)return reject('routine-not-due');
  const selected=selectedReaction??selectNpc(s,q,principal,reply);
  if(interrupt&&!reply(selected))return reject('routine-not-due');
  if(!selected)return reject('no-feasible-goal');
  ({goal,planned,traveling,q,contextualTarget,creationState,formulaShare,nativeEnrollment,ancestry,beast,practised}=selected);
  if(practised)personalArt=practised.art;
  if(civicTarget(q.targetId)){
   civicLife=civicPlan(s,q);
   if(!civicLife||!contextualTarget||JSON.stringify(civicLife.target)!==JSON.stringify(contextualTarget))return reject('civic-unavailable');
   encounter=civicLife;contextualTarget=civicLife.target;
  }
 }else if(historical){
  // Private registration-only path: the caller has restricted the actor,
  // chronology and target to self-contained historical training.
  planned=planAction(s,q,principal);if(planned.reason)return reject(planned.reason);
 }else if(npcComposition){
  // Preparing a Covenant request is only a paid proposal. Its partner
  // still decides and funds the exact authorization in a separate action.
  if(q.inputs.composition.covenantCombat){
   const x=covenantCombatPlan(s,q.actorId,q.inputs.composition.covenantCombat);
   if(!x||x.targetId!==q.targetId)return reject('composition-capability');
   creationState=x.state;
   planned=planAction(creationState,q,principal);
  }else{
   const x=composeCombat(s,q.actorId,q.inputs.composition);
   if(!x||x.id!==q.targetId)return reject('composition-capability');
   contextualTarget=s.targets[x.id]?undefined:x.target;
   const planning=contextualTarget?{...s,targets:{...s.targets,[x.id]:x.target}}:s;
   try{validateCombat(planning);validateArcane(planning);validateMartial(planning);validateRunic(planning);}catch{return reject('composition-capability');}
   planned=planAction(planning,q,principal);
  }
  if(planned.reason)return reject(planned.reason);
  goal={id:q.targetId,targetId:q.targetId,intent:q.intent,source:'combat',motive:'survival',priority:60,repeat:false,done:false};
  if(!routineFits(s.actors[q.actorId],goal,s.time+planned.action.seconds,false))return reject('overflow');
 }else if(institutionalDecision){
  if(!populationAdult(s,q.actorId))return reject('population-minor');
  goal={id:q.targetId,targetId:q.targetId,intent:q.intent,source:institutionalDecision,motive:institutionalDecision==='combat'?'survival':['research','native-development'].includes(institutionalDecision)?'growth':'duty',priority:60,repeat:false,done:false};
  if(q.inputs?.techniqueDesign){const x=originalTechniquePlan(s,q.actorId,q.inputs.techniqueDesign);if(!x||x.targetId!==q.targetId)return reject('technique-design-capability');creationState=x.state;}
  const design=nativeNpcDesign(q);
  if(design){
   const x=design[0](s,q.actorId,design[1]);if(!x||x.targetId!==q.targetId)return reject('personal-method-capability');
   if(x.expressionTarget)contextualTarget=x.expressionTarget;
   else creationState=x.state;
  }
  if(q.inputs?.formulaShare){const x=formulaSharePlan(s,q.actorId,q.inputs.formulaShare);if(!x||x.id!==q.targetId)return reject('formula-share-capability');formulaShare=x;contextualTarget=x.target;}
  const workshop=npcWorkshopDesign(q);
  if(workshop){const x=workshop[0](s,q.actorId,workshop[1]);if(!x||x.targetId!==q.targetId)return reject('workshop-design-capability');creationState=x.state;}
  const application=nativeApplicationPlanner(q);
  if(portable&&!s.targets[q.targetId])contextualTarget=portable;
  const planning=creationState??(contextualTarget?{...s,targets:{...s.targets,[q.targetId]:contextualTarget}}:s);
  planned=application?application(s,q,principal):planAction(planning,q,principal);if(planned.reason)return reject(planned.reason);
  if(!routineFits(s.actors[q.actorId],goal,s.time+planned.action.seconds,false))return reject('overflow');
 }else{
  if(npc)return reject('npc-autonomous');
  if(['store-item','retrieve-item'].includes(q.intent)){const x=contextualStorage(s,q);if(!x||x.targetId!==q.targetId)return reject('storage-capability');contextualTarget=x.target;}
  if(['equip','unequip'].includes(q.intent)&&!Object.hasOwn(s.targets,q.targetId)&&q.targetId.startsWith(q.intent+'-')){
   const option=contextualFitting(s,q.actorId,q.targetId.slice(q.intent.length+1),q.intent);
   if(!option||option.targetId!==q.targetId)return reject('equipment-unavailable');
   contextualTarget=option.target;
  }
  if(!Object.hasOwn(s.targets,q.targetId)&&['eat','treat'].includes(q.intent)&&q.targetId.startsWith(q.intent==='eat'?'eat-':'use-')){
   const option=contextualConsumption(s,q.actorId,q.targetId.slice(4),q.intent);if(!option||option.targetId!==q.targetId)return reject('consumable-unavailable');contextualTarget=option.target;
  }
  if(q.intent==='read'&&!Object.hasOwn(s.targets,q.targetId)&&q.targetId.startsWith('read-')){
   const option=contextualReading(s,q.actorId,q.targetId.slice(5));if(!option||option.targetId!==q.targetId)return reject('manuscript-unavailable');contextualTarget=option.target;
  }
  if(q.targetId.startsWith('contextual-greet-')){
   const option=contextualConversations(s,q.actorId).find(x=>x.targetId===q.targetId);
   if(!option||q.intent!=='interact')return reject('unsupported');
   if(!Object.hasOwn(s.targets,q.targetId))contextualTarget=option.target;
  }
  if(!Object.hasOwn(s.targets,q.targetId)&&q.targetId.startsWith('native-training-')){
   const option=contextualTraining(s,q.actorId)[q.targetId];
   if(!option||q.intent!=='cultivate-'+option.key||q.inputs!=null&&!validSustained(q))return reject('unsupported');
   contextualTarget=option.target;
  }
  if(ancestry)contextualTarget=ancestry.target;
  if(beast)contextualTarget=beast.target;
  if(field?.target)contextualTarget=field.target;
  if(succession?.target)contextualTarget=succession.target;
  if(encounter)contextualTarget=encounter.target;
  if(q.targetId.startsWith('fighting-practice-')&&!Object.hasOwn(s.targets,q.targetId)){
   const option=practiceOptions(s,q.actorId,hash).find(x=>x.targetId===q.targetId);
   if(!option||q.intent!=='attempt'||q.inputs!=null)return reject('unsupported');
   contextualTarget=option.target;
  }
  if(q.targetId.startsWith('combat-breath-')&&!Object.hasOwn(s.targets,q.targetId)){
   const x=contextualBreathing(s,q.actorId);if(!x||x.id!==q.targetId||q.intent!=='attempt'||q.inputs!=null)return reject('unsupported');contextualTarget=x.target;
  }
  if(q.inputs?.composition?.covenantCombat){const x=covenantCombatPlan(s,q.actorId,q.inputs.composition.covenantCombat);if(!x||x.targetId!==q.targetId)return reject('composition-capability');creationState=x.state;}
  else if(q.inputs?.composition){
   const x=composeCombat(s,q.actorId,q.inputs.composition);if(!x||x.id!==q.targetId)return reject('composition-capability');
   if(!s.targets[x.id]){contextualTarget=x.target;try{const proposal={...s,targets:{...s.targets,[x.id]:x.target}};validateCombat(proposal);validateArcane(proposal);validateMartial(proposal);validateRunic(proposal);}catch{return reject('composition-capability');}}
  }else if(q.targetId.startsWith('composed-combat-'))return reject('composition-capability');
  if(q.inputs?.formulaShare){const x=formulaSharePlan(s,q.actorId,q.inputs.formulaShare);if(!x||x.id!==q.targetId)return reject('formula-share-capability');formulaShare=x;contextualTarget=x.target;}
  else if(q.targetId.startsWith('formula-share-'))return reject('formula-share-capability');
  if(q.inputs?.reproduceDesign){const x=reproductionPlan(s,q.actorId,q.inputs.reproduceDesign);if(!x||x.targetId!==q.targetId)return reject('design-reproduction');creationState=x.state;}
  else if(q.targetId.startsWith('reproduce-'))return reject('design-reproduction');
  if(q.inputs?.physicalDesign){const x=originalPhysicalPlan(s,q.actorId,q.inputs.physicalDesign);if(!x||x.targetId!==q.targetId)return reject('physical-design-capability');creationState=x.state;}
  else if(q.targetId.startsWith('original-physical-'))return reject('physical-design-capability');
  if(q.inputs?.manuscriptDesign){const x=originalManuscriptPlan(s,q.actorId,q.inputs.manuscriptDesign);if(!x||x.targetId!==q.targetId)return reject('manuscript-design-capability');creationState=x.state;}
  else if(q.targetId.startsWith('original-manuscript-'))return reject('manuscript-design-capability');
  if(q.inputs?.formula){const x=originalFormulaPlan(s,q.actorId,q.inputs.formula);if(!x||x.targetId!==q.targetId)return reject('formula-capability');creationState=x.state;}
  if(expressionDiscipline(q)){
   const x=expressionPlan(s,q.actorId,q);if(!x||x.targetId!==q.targetId)return reject('manifestation-design-capability');
   // Direct expressions add one contextual action. Joint expressions
   // register the exact proposal and its independent response together.
   if(x.expressionTarget)contextualTarget=x.expressionTarget;
   else creationState=x.state;
  }
  if(q.inputs?.techniqueDesign){const x=originalTechniquePlan(s,q.actorId,q.inputs.techniqueDesign);if(!x||x.targetId!==q.targetId)return reject('technique-design-capability');creationState=x.state;}
  if(q.inputs?.soulMethod){const x=originalSoulMethodPlan(s,q.actorId,q.inputs.soulMethod);if(!x||x.targetId!==q.targetId)return reject('soul-method-capability');creationState=x.state;}
  else if(q.inputs?.soulStudy){const x=soulStudyPlan(s,q.actorId,q.inputs.soulStudy);if(!x||x.targetId!==q.targetId)return reject('soul-method-capability');creationState=x.state;}
  else if(q.targetId.startsWith('original-soul-'))return reject('soul-method-capability');
  if(q.inputs?.spatialMethod){const x=originalSpatialMethodPlan(s,q.actorId,q.inputs.spatialMethod);if(!x||x.targetId!==q.targetId)return reject('spatial-method-capability');creationState=x.state;}
  else if(q.inputs?.spatialStudy){const x=spatialStudyPlan(s,q.actorId,q.inputs.spatialStudy);if(!x||x.targetId!==q.targetId)return reject('spatial-method-capability');creationState=x.state;}
  else if(q.targetId.startsWith('original-spatial-'))return reject('spatial-method-capability');
  if(q.inputs?.genesisMethod){const x=originalGenesisMethodPlan(s,q.actorId,q.inputs.genesisMethod);if(!x||x.targetId!==q.targetId)return reject('genesis-method-capability');creationState=x.state;}
  else if(q.inputs?.genesisStudy){const x=genesisStudyPlan(s,q.actorId,q.inputs.genesisStudy);if(!x||x.targetId!==q.targetId)return reject('genesis-method-capability');creationState=x.state;}
  else if(q.targetId.startsWith('original-genesis-'))return reject('genesis-method-capability');
  if(q.inputs?.mysticMethod){const x=originalMysticMethodPlan(s,q.actorId,q.inputs.mysticMethod);if(!x||x.targetId!==q.targetId)return reject('mystic-method-capability');creationState=x.state;}
  else if(q.inputs?.mysticStudy){const x=mysticStudyPlan(s,q.actorId,q.inputs.mysticStudy);if(!x||x.targetId!==q.targetId)return reject('mystic-method-capability');creationState=x.state;}
  else if(q.targetId.startsWith('original-mystic-'))return reject('mystic-method-capability');
  if(q.inputs?.covenantMethod){const x=originalCovenantMethodPlan(s,q.actorId,q.inputs.covenantMethod);if(!x||x.targetId!==q.targetId)return reject('covenant-method-capability');creationState=x.state;}
  if(q.inputs?.covenantReuse){const x=covenantReusePlan(s,q.actorId,q.inputs.covenantReuse);if(!x||x.targetId!==q.targetId)return reject('covenant-method-capability');creationState=x.state;}
  if(q.inputs?.divineMethod){const x=originalDivineMethodPlan(s,q.actorId,q.inputs.divineMethod);if(!x||x.targetId!==q.targetId)return reject('divine-method-capability');creationState=x.state;}
  else if(q.targetId.startsWith('original-divine-'))return reject('divine-method-capability');
  if(q.inputs?.runicDesign){const x=originalRunicPlan(s,q.actorId,q.inputs.runicDesign);if(!x||x.targetId!==q.targetId)return reject('pattern-design-capability');creationState=x.state;}
  if(!creationState&&!contextualTarget&&q.inputs==null){
   const target=s.targets[q.targetId],key=q.intent==='attempt'&&genesisIntroduction(target,q.actorId)?'transmutation':q.intent.startsWith('cultivate-')?q.intent.slice(10):null;
   if(['arcane','runic','martial','soul','dimensional','transmutation','covenant','mysticism'].includes(key)&&!s[trainingOwners[key]]?.[q.actorId]){
    const candidate=nativeStudyEnrollment(s,q.actorId,target,key);
    if(candidate){creationState=candidate.state;nativeEnrollment=candidate.receipt;}
   }
  }
  const planning=creationState??(contextualTarget?{...s,targets:{...s.targets,[q.targetId]:contextualTarget}}:s);
  planned=q.inputs?.techniqueApplication?planTechniqueApplication(s,q,principal):nativeApplicationPlanner(q)?nativeApplicationPlanner(q)(s,q,principal):planAction(planning,q,principal);if(planned.reason)return reject(planned.reason);
 }
 if(encounter){
  const o=encounter.option;
  if(contextualTarget!==encounter.target||o.actorId!==q.actorId||o.targetId!==q.targetId||
     historical||parallelStart!==undefined||planned.action.seconds!==o.seconds||planned.action.cost||s.actors[q.actorId].mana<o.cost||
     planned.exertion.cost&&planned.exertion.cost!==o.stamina||
     (s.actors[o.actorId].living.health.stamina??0)<o.stamina)return reject('encounter-unavailable');
  // Price only the authenticated ability. An ordinary authored task
  // cannot charge magical resources or hand out a discovery.
  planned.action={...planned.action,cost:o.cost};
  planned.exertion={...planned.exertion,cost:o.stamina,mana:o.cost};
 }
 if(beast){
  const o=beast.option;
  if(contextualTarget!==beast.target||q.actorId!==o.actorId||q.intent!==o.intent||
     q.targetId!==o.targetId||historical||planned.action.seconds!==o.seconds||
     parallelStart!==undefined&&!(o.kind==='den-rest'&&calendar?.continuing&&parallelEnd===s.time&&parallelEnd-parallelStart===o.seconds)||
     planned.action.cost!==o.cost||planned.exertion.cost&&planned.exertion.cost!==o.stamina||
     (s.actors[o.actorId].living.health.stamina??0)<o.stamina)return reject('beast-unavailable');
  planned.exertion.cost=o.stamina;
 }
 if(ancestry){
  // Only an exact, freshly quoted, actor-owned attempt can buy a gift.
  // Physical barriers, encounter priority and shared elapsed time still apply.
  if(contextualTarget!==ancestry.target||!planned.context?.routine||parallelStart!==undefined||historical||
     (planned.exertion.cost&&planned.exertion.cost!==ancestry.option.stamina)||!Number.isSafeInteger(s.actors[q.actorId].living.health.stamina))return reject('ancestry-unavailable');
  planned.exertion.cost=ancestry.option.stamina;
 }
 if(planned.context?.form&&(historical||parallelStart!==undefined||validSustained(q)))return reject('manifestation-access');
 if(validSustained(q)){planned=sustainPrepared(s,q,planned,completeBy,allowReaction);if(planned.reason)return reject(planned.reason);}
 // A schedule of small waits should also see a known local opening.
 // Keep the interactive encounter checks before marking the boundary.
 let shortBoundary=false;
 if(waiting&&completeBy!==undefined&&!planned.action.period){
  const window=quietPeriod(s,q.actorId,planned.action.seconds,{encounter:true});
  if(window.boundary){planned.action.seconds=window.seconds;shortBoundary=true;}
 }
 if(completeBy!==undefined&&planned.action.seconds>completeBy-s.time)return reject('time-limit');
 // A committed combat preparation has its own paid response window below.
 // Ordinary rest, training and waiting cannot erase a pending encounter.
 let requiresEncounter=false;
 // Isolated resolve() is also used to assemble a historical comparison
 // before its duel. Only live, bounded or durable turns own the scheduler.
 if((allowReaction||currentOnly||completeBy!==undefined)&&!npc&&!historical&&!planned.combat&&!planned.action.period&&!planned.action.sustained&&
    (waiting||['rest','practice','work','apprentice','qualify','demonstrate','awaken'].includes(q.intent)||q.intent.startsWith('cultivate-'))&&
    !contestedNative(s,q,planned)&&exposedInterval(s,q.actorId,s.time+planned.action.seconds)){
  // The smallest interactive pause can hand the scene directly to a due
  // grappler, attacker or surrendering opponent. Never bank a free second.
  if(!waiting||!allowReaction||planned.action.seconds!==1||activeSurrender(s,q.actorId)||surrenderOffers(s,q.actorId).length)return reject('period-not-quiet');
  requiresEncounter=true;
 }
 if(shortBoundary&&!requiresEncounter)planned.action.period={requested:waitDuration(q),boundary:true};
 const formStart=planned.context?.form?s:undefined;
 let exchange,interrupted=planned.travel?.evacuation&&planned.interception?'interception':undefined;
 // Quote the full trip without revealing a hidden interception. Settle
 // only the lift on contact, before road time or road costs are paid.
 if(interrupted==='interception')planned={...planned,action:{...planned.action,cost:0,seconds:liftSeconds},
  exertion:{...planned.exertion,cost:planned.travel.evacuation.stamina,mana:0}};
 // Local NPC-initiated encounters use the same paid response window as
 // player-initiated encounters. A selected reaction cannot recurse, and
 // contextual NPC attacks are already owned and validated by selectNpc.
 if(allowReaction&&!interrupted&&!creationState&&(direction||!npc||planned.travel?.evacuation||planned.care?.fieldAid||personalDefender(s,q.actorId))&&(!contextualTarget||q.inputs?.composition||npc&&q.targetId.startsWith('composed-combat-')||planned.combat?.kind==='recover'||contestedNative(s,q,planned))){
  const reaction=earlyReaction(s,q,planned);
  if(reaction){
   const startedAt=s.time,scheduledAt=startedAt+planned.action.seconds;
   s=reaction.state;
   exchange={startedAt,scheduledAt,reaction:reaction.report,...(reaction.reports?{reactions:reaction.reports}:{}),...(reaction.simultaneous?{simultaneous:true}:{})};
   const remaining=scheduledAt-s.time,contactState=contextualTarget?{...s,targets:{...s.targets,[q.targetId]:contextualTarget}}:s;
   // A simultaneous contact is already committed from the initial feasible
   // plan. Earlier journal order must not turn its wound into an earlier
   // interruption. Ordinary actions cannot drain each other's reserves.
   if(reaction.simultaneous){
    planned={...planned,a:s.actors[q.actorId],action:{...planned.action,seconds:0},combat:{...planned.combat,physical:{...planned.combat.physical,id:'wound-'+(s.revision+1)+'-'+q.targetId}}};
   }else{
   // An actual damaging contact breaks deliberate recovery. A miss or
   // fully absorbed contact leaves only the unspent interval to recover.
   // The previous response has already paid and advanced the world clock.
   const nativeRest=contestedNative(contactState,q,planned);
   const rechecked=planned.care?.fieldAid&&reaction.report.damage>0?{reason:'field-aid-interrupted'}:
    planned.travel?.evacuation&&reaction.report.damage>0?{reason:'evacuation-interrupted'}:
    personalArt&&!coversResponse(contactState,personalArt,remaining)?{reason:'manifestation-expiring'}:
    (planned.combat?.kind==='recover'||nativeRest)&&reaction.report.damage>0?{reason:nativeRest?'native-preparation-interrupted':'combat-recovery-interrupted'}:
    planned.combat?.combination&&reaction.report.damage>0?{reason:'combat-combination-broken'}:
    planAction(contactState,q,principal,remaining,direction,false,planned.combat?.combination);
   if(rechecked.reason){
    // Committed preparation uses each native owner's existing failure
    // expenditure, bounded by reserves/condition after the earlier impact.
    // No release, success proof, stale permission or second roll.
    interrupted=rechecked.reason;
    const id=q.actorId,a=s.actors[id],cost=planned.travel?.evacuation?0:Math.min(a.mana,planned.action.cost),stamina=Math.min(a.living.health.stamina??0,planned.travel?.evacuation?.stamina??planned.exertion.cost);
    const arcaneUse=planned.arcaneUse&&s.arcane?.[id]?{...planned.arcaneUse,cost}:null;
    let technique=planned.technique&&s.martial?.[id]?{...planned.technique,cost:Math.min(planned.technique.cost,s.martial[id].vital)}:null;
    if(technique?.personalBlade){const b=bladeDeployment(s,s.martial[id],technique.technique);if(!b)technique=null;else{technique.bladeUses=Math.min(technique.bladeUses,b.remaining);if(technique.capturedForce)technique.capturedForce=Math.min(technique.capturedForce,b.captured??0);}}
    const soul=s.souls?.[id],soulAccess=planned.soulAccess&&soul?{...planned.soulAccess,su:Math.min(planned.soulAccess.su,soul.su),coherence:Math.min(planned.soulAccess.coherence,soul.coherence)}:null;
    let soulTraining=planned.soul&&soul?{...planned.soul,p:{...planned.soul.p,su:Math.min(planned.soul.p.su,soul.su)}}:planned.soul;
    if(soulTraining?.vesselWork){
     const work=soulTraining.vesselWork,v=soul.manifestations?.[work.slot];
     // Failure never forms an imprint, and only the exact committed
     // restoration may spend its existing contact. Do not switch slots.
     soulTraining={...soulTraining,vesselWork:work.forming?{...work,essence:Math.min(work.essence,soul.essence)}:v?.method===soulTraining.p.subject&&v.remaining?work:undefined};
    }
    const spatial=s.dimensional?.[id],law=spatial&&s.dimensionalLaws[spatial.law],dimensional=planned.dimensional&&law?{...planned.dimensional,sru:Math.min(planned.dimensional.sru,spatial.sru),strain:Math.min(planned.dimensional.strain,Math.max(0,law.strain-spatial.strain))}:null;
    const runicUse=planned.runicUse?interruptedRunicUse(s,id,planned.runicUse,cost,portableSpiritUse(s,id,planned.t)):null;
    const runic=planned.runic?interruptedRunicPreparation(s,id,planned.runic,cost):null;
    const genesis=s.transmutation?.[id],genesisLaw=genesis&&s.transmutationLaws[genesis.law];
    const transmutation=planned.transmutation&&genesisLaw?{...planned.transmutation,gcu:Math.min(genesis.gcu,planned.transmutation.gcu),metabolic:Math.min(genesis.metabolic,planned.transmutation.metabolic),strain:Math.min(planned.transmutation.strain,Math.max(0,genesisLaw.strain-genesis.strain)),metamorph:!!planned.transmutation.metamorph&&!!genesis.form?.remaining}:null;
    // Interruption never resurrects a revoked grant or spends a different
    // spirit's permission. Personal committed resonance remains payable.
    const cv=s.covenant?.[id],cvLaw=cv&&s.covenantLaws[cv.law],cp=planned.covenant;
    const pact=cp&&s.covenantPacts?.[cp.pactId],permission=pact?.state?.permission;
    const consent=permission?.target===q.targetId&&permission.mode===planned.t.covenantUse?.mode&&permission.until>=s.time&&pact.state.until>=s.time&&s.actors[pact.spirit]?.living?.health.hp>0&&s.actors[pact.spirit].location===permission.source;
    const covenant=cp&&cvLaw?{...cp,cru:Math.min(cv.cru,cp.cru),strain:Math.min(cp.strain,Math.max(0,cvLaw.maxStrain-cv.strain)),consumePermission:!!cp.consumePermission&&!!consent}:null;
    const sacred=s.mysticism?.[id],mp=planned.mysticism,uses=mp?.combatUses??1;
    const sacredRite=mp&&['prepare-rite','manifest','sanctify'].includes(mp.kind);
    const availableManifestation=mp&&sacred?.manifestation?.site===mp.p.site&&sacred.manifestation.until>=s.time?Math.min(uses,sacred.manifestation.remaining):0;
    const mysticism=mp&&sacred&&(sacredRite||availableManifestation>=uses)?{...mp,charge:Math.min(mp.charge,sacred.charge),...(mp.kind==='sanctify'?{combatUses:availableManifestation}:{})}:null;
    const divine=s.divineFirmaments?.[id],godhood=planned.godhood&&divine?{...planned.godhood,deu:Math.min(divine.deu,planned.godhood.deu)}:null;
    // Interrupted field work consumes only the actual interval of
    // effort. The dose stays sealed until the treatment completes.
    const effort=planned.care?.fieldAid?prepareShiftEffort(s,id,{effort:'moderate'},{seconds:s.time-startedAt,cost:0}):null;
    planned={...planned,a,arcaneUse,technique,soul:soulTraining,soulAccess,dimensional,runic,runicUse,transmutation,covenant,mysticism,godhood,action:{...planned.action,cost,seconds:0},exertion:effort?(effort.reason?{cost:0,mana:0}:effort):{...planned.exertion,cost:stamina,mana:cost},certain:false};
   }else planned=rechecked;
   }
  }
 }
 if(waiting&&allowReaction&&completeBy!==undefined&&!requiresEncounter){
  // A one-second wait can complete the last second of a pending drill,
  // reading or shift. Keep the ordinary instant encounter path otherwise.
  if(calendar===true&&(waitDuration(q)>1||Object.values(s.actors).some(a=>a.agency?.routine?.pending?.through===s.time)))
   return runCalendar(s,q,principal,planned.action,completeBy);
  if(calendar?.until<s.time+planned.action.seconds){
   planned.action.seconds=calendar.until-s.time;
   if(planned.action.period)planned.action.period.boundary=false;
  }
 }
 const studyStart=parallelStart??s.time;
 if(!planned.practice&&!historical&&!interrupted)planned=singleStudy(s,q,planned,studyStart);
 const {a,t,action,care,physical,native,social,travel,enterprise,enterpriseIntent,profession,goods,goodsIntent,organisation,organisationIntent,politics,politicsIntent,estate,estateIntent,ascension,ascensionIntent,martial,martialAction,martialFeat,martialTrial,soul,soulAction,soulAccess,soulInsight,arcane,arcaneAction,arcaneUse,arcaneExperiment,runic,runicAction,runicUse,runicTrial,dimensional,dimensionalAction,transmutation,transmutationAction,covenant,covenantAction,mysticism,mysticismAction,godhood,godhoodAction,patronage,patronageAction,patronageEffect,technique,affiliation,context,contextIntent,professionIntent,challengeIntent,careIntent,socialIntent,moveIntent,modifier,certain,utility,grand,support,dimensionalWard,gateTravel,biologicalProtection,combat,warfare,screen,interception,arena,sponsorship,circlePrize,exertion}=planned;
 const n=historical?planningDraft(s):actionDraft(creationState??s,q.requestId,
  calendar?.continuing?{actorId:q.actorId,targetId:q.targetId,partner:social?.npcId??care?.patientId}:undefined);
 // A voluntary surrender is revocable by the actor's next consequential
 // non-surrender action, not an irrevocable promise or automatic consent.
 if(!direction&&combat?.mode!=='surrender'&&!socialIntent&&q.intent!=='rest')delete n.actors[q.actorId].combatSurrender;
 if(contextualTarget)n.targets[q.targetId]=structuredClone(contextualTarget);
 const opponent=context?.check?.opponent;
 const resistance=opponent?{...opponent,roll:null,total:null}:null;
 let roll=null,total=null;
 if(!certain&&!interrupted){
  roll=drawD20(n,!!opponent);total=roll+modifier;
  if(resistance){
   resistance.roll=drawD20(n,true);
   resistance.total=resistance.roll+resistance.modifier;
  }
 }
 const success=!interrupted&&(Boolean(certain)||(resistance?total>resistance.total:total>=action.dc));
 n.actors[q.actorId].mana-=action.cost;
 spendExertion(n.actors[q.actorId],exertion);
 if(exertion.other){
  spendExertion(n.actors[exertion.other.actorId],exertion.other);
  if(resistance&&exertion.other.cost)resistance.staminaDelta=-exertion.other.cost;
 }
 if(!historical){n.time+=parallelStart===undefined?action.seconds:0; n.revision++; advancePatronage(s,n); pauseEstates(s,n); advanceMilitary(s,n);}
 // Ordinary first study can enrol a player without GM registration. Draw
 // only on this action's committed draft, never in the option preview.
 if(!historical&&nativeEnrollment)firstPlayerInheritance(s,n,nativeEnrollment.discipline,q.actorId);
 if(success&&!waiting&&(!historical||contextIntent)){n.targets[q.targetId].progress+=action.sustained?.sessions??1; if(!challengeIntent&&!careIntent&&!socialIntent&&!moveIntent&&!enterpriseIntent&&!professionIntent&&!goodsIntent&&!organisationIntent&&!politicsIntent&&!estateIntent&&!ascensionIntent&&!martialAction&&!soulAction&&!arcaneAction&&!runicAction&&!dimensionalAction&&!transmutationAction&&!covenantAction&&!mysticismAction&&!godhoodAction&&!patronageAction&&!contextIntent&&!n.actors[q.actorId].knowledge.includes('practice-success')) n.actors[q.actorId].knowledge.push('practice-success');}
 const development=success&&native?(challengeIntent?applyChallenge(n.actors[q.actorId],native,q.targetId,n.revision):applyNative(n.actors[q.actorId],native)):null;
 const dimensionalResult=dimensional?applyDimensional(n,q,dimensional,success):null;
 const transmutationResult=transmutation?applyTransmutation(n,q,transmutation,success):null;
 if(transmutationResult?.scopeEffect)reconcileWildScope(n,transmutationResult.scopeEffect,q.targetId);
 const covenantResult=covenant?applyCovenant(n,q,covenant,success):null;
 const mysticismResult=mysticism?applyMysticism(n,q,mysticism,success):null;
 const godhoodResult=godhood?applyGodhood(n,q,godhood,success):null;
 const patronageResult=patronage?applyPatronage(n,q,patronage,success):null;
 const arcaneCultivation=arcane?applyArcane(n,q,arcane,success):null;
 const scopeRecipients=new Set();
 // Shared regional contact path: terrain carries residual local hazards;
 // a spiritual release divides the funded output of each leaf among its
 // actual inhabitants, rather than multiplying power by their headcount.
 const scopeExposure=(effect,terrain=false)=>{if(!effect)return;effect.inhabitants=[];const genesis=effect.kind==='unmake-biosphere',lethalWorld=genesis||effect.annihilated===true;
  for(const contact of effect.contacts??[]){
   const change=terrain?effect.changes.find(x=>x.region===contact.region):null,remote={region:contact.region,exposed:0,incapacitated:0,deceased:0};
   const residents=Object.entries(n.actors).filter(([id,actor])=>id!==q.actorId&&actor.living?.health.hp&&!deceased(n,id)&&!n.reincarnations?.[id]&&scopeContains(n,contact.region,actor.location)).sort(([a],[b])=>a.localeCompare(b));
   // A spiritual shelter only expends energy for actual inhabited contacts.
   if(!terrain&&!genesis&&contact.damageKind==='spiritual'&&residents.length){const screened=protectRegionalResonance(n,q.actorId,contact.region,contact.damage);if(screened.report){contact.damage=screened.output;(effect.defences??=[]).push(screened.report);}}
   const share=terrain||genesis?contact.damage:Math.floor(contact.damage/Math.max(1,residents.length)),remainder=terrain||genesis?0:contact.damage%Math.max(1,residents.length);
   for(const [index,[id,actor]] of residents.entries()){
    const damage=share+(index<remainder?1:0);if(!damage)continue;
    const guard=activeCombatGuard(n,id),absorbed=counterAbsorption(guard?.counter,damage,contact.damageKind);
    if(absorbed>0)spendCombatGuard(n,id,absorbed);
    const scene={location:actor.location,combatImpact:true},physical={onSuccess:{damage:damage-absorbed,damageKind:contact.damageKind,fatal:(genesis||!!change&&change.after===0)&&Object.hasOwn(n.lifecycles??{},id)}};
    const dimensionalWard=prepareDimensionalWard(n,id,scene,0),biologicalProtection=prepareBiologicalProtection(n,id,scene,0);
    const health=resolveIncomingDamage(n,id,scene,physical,true,{dimensionalWard,biologicalProtection,targetId:q.targetId}).health;
    scopeRecipients.add(id);
    const death=recordDeath(n,id,q.targetId,health);if(death){removeWildDeath(n,id);const soul=retainSoul(n,id,death);retainCovenantSpirit(n,id,death,soul);delete actor.combatGuard;delete actor.combatRecovery;}
    if(actor.location===n.actors[q.actorId].location)effect.inhabitants.push({actor:id,region:contact.region,output:damage,...(absorbed?{counter:{system:guard.counter.system,absorbed}}:{}),damage:Math.max(0,-health.hpDelta),health,...(death?{death}:{})});
    else {remote.exposed++;if(health.incapacitated)remote.incapacitated++;if(death)remote.deceased++;}
   }
   if(remote.exposed)effect.inhabitants.push(remote);
   if(lethalWorld){const observer=n.actors[q.actorId].location,civilian=unmakeCivilianResidents(n,contact.region,contact.damage,observer),military=unmakeMilitaryResidents(n,contact.region,contact.damage,observer);if(civilian.length)(effect.civilianCasualties??=[]).push(...civilian);if(military.length)(effect.militaryCasualties??=[]).push(...military);}
  }
 };
 const terrainConsequences=effect=>{if(!effect)return;effect.civilian=[];effect.habitat=[];
  if(effect.annihilated){const before=scopeTotals(n,effect.scope),reserved=reservedWildlife(n,effect.regions),capacities=effect.regions.map(region=>({region,before:n.biospheres[region].capacity}));effect.populationBefore=before.population;effect.habitatCapacityBefore=before.capacity;
   for(const {region} of capacities)collapseHabitat(n.biospheres[region],reserved.get(region));scopeExposure(effect,true);finishWildUnmaking(n,effect);
   for(const x of capacities){const after=n.biospheres[x.region].capacity;if(after!==x.before)effect.habitat.push({...x,after,loss:x.before-after});for(const loc of n.worldScopes[x.region].locations){const report=civilianPressureAt(n,loc,100);if(report)effect.civilian.push(report);}}return;
  }
  for(const x of effect.changes)if(x.change<0){const habitat=damageHabitatCapacity(n,x.region,-x.change);if(habitat)effect.habitat.push(habitat);for(const loc of n.worldScopes[x.region].locations){const report=civilianPressureAt(n,loc,-x.change);if(report)effect.civilian.push(report);}}
  scopeExposure(effect,true);
 };
 terrainConsequences(arcaneCultivation?.terrainEffect);
 if(transmutationResult?.scopeEffect?.contacts){scopeExposure(transmutationResult.scopeEffect);finishWildUnmaking(n,transmutationResult.scopeEffect);}
 const runicCultivation=runic?applyRunic(n,q,runic,success):null;
 const runeUse=runicUse?applyRunicUse(n,runicUse,success):null;
 const spellUse=arcaneUse?applyArcaneUse(n,q,arcaneUse,success):null;
 const soulCultivation=soul?applySoul(n,q,soul,success):null;
 scopeExposure(soulCultivation?.spiritualEffect);
 const soulUse=soulAccess?applySoulAccess(n,q,soulAccess):null;
 const cultivation=martial?applyMartial(n,q,martial,success):null;
 const techniqueUse=technique?applyTechniqueUse(n,q,technique):null;
 if(success&&technique?.geography&&!technique.geography.guard){techniqueUse.terrainEffect=applyMartialTerrain(n,q.actorId,technique.geography);terrainConsequences(techniqueUse.terrainEffect);}
 // Legacy campaign pilot follows its original cultivation-only growth
 // path. New campaigns compare actual before/after proofs after all
 // application, protection and other native effects have resolved.
 const bodilyAttainment=success&&(martial||transmutation||arcane||soul||runic||dimensional||covenant||mysticism||godhood);
 let maxStaminaDelta=!s.embodiedAscension&&bodilyAttainment?growEndurance(s,n,q.actorId):0;
 let maxHpDelta=!s.embodiedAscension&&bodilyAttainment?growEmbodiedHealth(s,n,q.actorId):0;
 const {health,formationEffect,divineProtection}=resolveIncomingDamage(n,q.actorId,t,physical,success,{grand,dimensionalWard,biologicalProtection,patronageEffect,care:interrupted?null:care,targetId:q.targetId});
 // Defensive adaptation belongs to the victim. Preserve its actual
 // debit for the GM without publishing private reserves to the attacker.
 const biologicalCosts=[];
 const recordAdaptation=(actor,harm)=>{
  const b=harm?.biologicalProtection;
  if(b?.gcuDelta||b?.metabolicDelta||b?.strainDelta)
   biologicalCosts.push({actor,gcuDelta:b.gcuDelta,metabolicDelta:b.metabolicDelta,strainDelta:b.strainDelta});
 };
 let combatResult;
 if(interrupted&&combat)combatResult=combat.kind==='recover'?{kind:'recover',remaining:Math.max(0,(activeRecovery(n,q.actorId)?.until??n.time)-n.time),interrupted}:combat.kind==='control'?{...applyControl(n,q,combat,false),interrupted}:{kind:'strike',opponent:combat.opponent,hit:false,damage:0,interrupted};
 else if(combat?.kind==='control'){
  combatResult=applyControl(n,q,combat,success);
  if(combat.feint)Object.assign(combatResult,commitTempo(n,q,combat));
  if(combatResult.severedGuard&&t.martialUse)witnessBladeConcept(n,q.actorId,t.martialUse.technique,'sever');
  if(combat.mode==='devour-vital'&&combatResult.established){const transfer=devourVital(n,q.actorId,combat.opponent);combatResult={...combatResult,established:transfer.drained>0,vitalTransfer:transfer};if(transfer.absorbed>0)witnessBladeConcept(n,q.actorId,t.martialUse.technique,'hunger');}
  if(combat.mode==='bind-intent'&&combatResult.established&&combatResult.phase==='bound'&&t.martialUse)witnessBladeConcept(n,q.actorId,t.martialUse.technique,'binding');
  if(combatResult.displacement&&t.martialUse)witnessBladeConcept(n,q.actorId,t.martialUse.technique,'displacement');
  if(['feint','grapple','disarm','maintain','pin','capture','sever-guard','devour-vital','bind-intent','displace-intent'].includes(combat.mode)&&!combat.acceptedSurrender)observeCombat(n,combat.opponent,q.actorId,q.targetId,combatResult.established,null);
 }
 else if(combat?.kind==='reinforce')combatResult=applySustainedReinforcement(n,q,combat,success);
 else if(combat?.kind==='guard')combatResult=applyCombatGuard(n,q,combat,success);
 else if(combat&&['team','position'].includes(combat.kind))combatResult=applyGroup(n,q,combat,success);
 else if(combat?.kind==='track')combatResult=applyTracking(s,n,q,combat,success);
 else if(combat?.kind==='reposition'){
  combatResult=applyReposition(n,q,combat,success);
  if(joint?.arrivalGuard)combatResult.guard=applyCombatGuard(n,{...q,targetId:joint.parts[1].targetId},joint.arrivalGuard,success);
 }
 else if(combat?.kind==='recover'){const pending=activeRecovery(n,q.actorId);if(!pending)delete n.actors[q.actorId].combatRecovery;if(combat.staminaGain)restoreStamina(n.actors[q.actorId].living.health,combat.staminaGain);if(combat.hpGain)n.actors[q.actorId].living.health.hp+=combat.hpGain;combatResult={kind:'recover',remaining:pending?pending.until-n.time:0,...(combat.staminaGain?{staminaGain:combat.staminaGain}:{}),...(combat.hpGain?{hpGain:combat.hpGain}:{})};}
 else if(combat?.kind==='battlefield')combatResult=applyBattlefield(n,q,combat,success);
 else if(combat?.kind==='strike'){
  const {report,harm}=resolveCombatImpact(n,q,t,combat,success);
  recordAdaptation(report.opponent,harm);
  const timing=commitTempo(n,q,combat,harm);
  combatResult={...report,...(timing??{}),...(combat.offense?{offense:combat.offense}:{})};
 }else if(combat?.kind==='area'){
  const impacts=[],recovery=[];
  // One casting roll; individual opposed defence outcomes and each victim's
  // own protection/health/lifecycle. Apply all prepared impacts once.
  for(const p of combat.impacts){
   const hit=total>=p.dc,{report,harm}=resolveCombatImpact(n,q,t,p,hit);
   recordAdaptation(report.opponent,harm);
   const timing=commitTempo(n,q,{...p,tempo:combat.tempo},harm);
   recovery.push(...(timing?.recovery??[]));
   const {kind,...impact}=report;impacts.push({...impact,...(timing?.staggered?{staggered:true}:{})});
  }
  if(impacts.filter(x=>x.hit&&x.damage>0).length>=2&&t.martialUse)witnessBladeConcept(n,q.actorId,t.martialUse.technique,'sweep');
  combatResult={kind:'area',targetId:q.targetId,tempo:combat.tempo.tempo,offense:combat.offense,...(combat.controlledOutput?{controlledOutput:combat.controlledOutput}:{}),...(combat.reinforcedControl?{reinforcedControl:combat.reinforcedControl}:{}),...(combat.bodilyForce?{bodilyForce:combat.bodilyForce}:{}),impacts,recovery};
 }
 if(combatResult&&combat.combination)combatResult.combination={...combat.combination};
 if(exchange&&combatResult)combatResult.exchange={...exchange,endedAt:n.time};
 if(combatResult&&(t.combat.repeatable||t.combat.investment||combat.combination))combatResult.execution={investment:t.combat.investment??1,repeatable:t.combat.repeatable===true&&!combat.combination,expenditure:combatExpenditure(planned).filter(x=>(!x.onSuccess||success)&&(!interrupted||x.resource!=='equipment-integrity')).map(({onSuccess,...x})=>x)};
 const interaction=social?applyInteraction(n,q,parallelStart===undefined?social:settledSocialPlan(social,action.seconds)):null;
 if(interrupted==='interception')delete n.actors[interception.provider].combatPosition;
 const movement=travel&&!interrupted&&(!(dimensional?.travel||covenant?.travel)||success)?{from:a.location,to:travel.to,...(travel.crossing?{crossing:travel.crossing}:{}),...(travel.inspectionSeconds?{inspectionSeconds:travel.inspectionSeconds}:{}),...(moveIntent&&travel.roadSecondsSaved?{roadSecondsSaved:travel.roadSecondsSaved}:{})}:null;
 const withdrawal=movement&&moveIntent?screen:null;
 const departure=movement&&moveIntent?{actorId:q.actorId,targetId:q.targetId,time:n.time,screened:!!withdrawal}:null;
 if(movement&&travel.burden&&success)movement.carriedLoad=travel.burden;
 if(movement&&travel.journey&&success)movement.journey=applyJourney(n,q.actorId,travel.journey);
 if(movement){
  if(moveIntent){
   observeDeparture(s,n,q.actorId,q.targetId,withdrawal,!goal||!!direction);
   observePartyDeparture(s,n,q.actorId,q.targetId);
  }else observeDeparture(s,n,q.actorId);
  if(travel.mount)observeDeparture(s,n,travel.mount.beast);
  if(travel.evacuation){
   const patient=travel.evacuation.patient,b=n.actors[patient];
   observeDeparture(s,n,patient,undefined,undefined,false);
   b.location=movement.to;
   // Calendar credit for an unfinished job is not a restraint. Departure
   // interrupts that work without granting a session at the destination.
   if(b.agency?.routine){delete b.agency.routine.pending;delete b.agency.routine.study;}
   delete b.combatCoordinates;delete b.combatGuard;clearGroupMovement(n,patient);
   if(b.agency)b.agency.memory.push({revision:n.revision,time:n.time,actorId:patient,targetId:patient,
    intent:'move',outcome:'evacuated'});
   movement.evacuation={...travel.evacuation};
   // Reaching the destination and being received are different events.
   // Only a present worker can observe the handover. Arrival grants no HP.
   const ward=travel.evacuation.clinic;
   if(ward){
    const healer=n.targets[ward].healthCare.clinic.healer,worker=n.actors[healer];
    if(worker.location!==movement.to||!canWitnessParty(n,healer)||worker.possession||
       absentBody(worker)||activeControl(n,healer)||n.lifecycles?.[healer]?.death){
     delete movement.evacuation.clinic;
     movement.evacuation.handover='unavailable';
    }else{
     movement.evacuation.handover='received';
     worker.agency?.memory.push({revision:n.revision,time:n.time,actorId:patient,targetId:ward,intent:'move',outcome:'clinic-arrival'});
    }
   }
  }
  n.actors[q.actorId].location=movement.to;if(travel.covenantPassage)movement.covenantPassage=consumeCovenantPassage(n,travel.covenantPassage);if(travel.sacredTraversal)movement.sacredTraversal=consumeSacredTraversal(n,q.actorId,travel.sacredTraversal);if(travel.relocation){applyWildlifeRelocation(n,q.actorId,travel.relocation);movement.relocation=travel.relocation;}delete n.actors[q.actorId].combatCoordinates;delete n.actors[q.actorId].combatGuard;clearGroupMovement(n,q.actorId);if(moveIntent)observePursuitArrival(s,n,q.actorId,q.targetId);if(travel.mount){const m=travel.mount,b=n.actors[m.beast];b.mana-=m.cost;b.location=movement.to;if(m.relocation){applyWildlifeRelocation(n,m.beast,m.relocation);movement.relocation=m.relocation;}delete b.combatCoordinates;delete b.combatGuard;clearGroupMovement(n,m.beast);movement.mount={beast:m.beast,agreement:m.agreement,permission:m.permission,manaDelta:-m.cost,...(m.cargo?{cargo:m.cargo}:{})};}}

 const transit=movement&&gateTravel?applyGateTravel(n,q.actorId,gateTravel):null;
 const finance=enterprise&&success?applyEnterprise(n,q,enterprise):null;
 const occupation=profession?applyProfession(n,q,profession,success,{total,dc:action.dc,interrupted}):null;
 const discovery=context?applyContext(n,q,context,success,{total,dc:action.dc,interrupted}):null;
 if(joint)for(let i=1;i<joint.parts.length;i++){
  const {targetId}=joint.parts[i];
  if(success)n.targets[targetId].progress++;
  const extra=applyContext(n,{...q,targetId},joint.contexts[i],success);
  discovery.learned.push(...extra.learned);
 }
 // Publication is earned by the writing action; the recipient still needs
 // their own local reading action and all ordinary Arcane training gates.
 if(formulaShare&&success)applyRegistration(n,{targets:{[formulaShare.readId]:formulaShare.readTarget}});
 const arenaResult=applyArena(n,q,arena,combatResult,success);
 const sponsorshipResult=applySponsorship(n,q,sponsorship,success);
 const formulaInsight=applyExperiment(n,q,arcaneExperiment,success,{total,dc:action.dc,interrupted});
 const glyphInsight=applyRunicTrial(n,q,runicTrial,success,{total,dc:action.dc,interrupted});
 if(soulUse&&discovery?.learned.length){const imprint=engraveDiscovery(n,q.actorId,discovery.learned);if(imprint){soulUse.imprint=imprint;soulUse.suDelta+=imprint.suDelta;}}
 const publicService=utility?applyUtilityAccess(n,q,utility):null;
 if(publicService&&support)publicService.nativeSupport=supportReport(support);
 const creationApplications=goods?.creation?n.goods.recipes[goods.creation.recipe]?.creation?.native?.filter(x=>x.application)??[]:[];
 if(creationApplications.some(x=>x.system==='runic')&&runeUse)runeUse.manaDelta=runicUse.cost?-runicUse.cost:0;
 const works=creationApplications.map(x=>x.system==='martial'&&techniqueUse?{receipt:q.requestId,application:x.application,technique:techniqueUse.technique,vital:-techniqueUse.vitalDelta}:x.system==='soul'&&soulUse?{receipt:q.requestId,application:x.application,su:-soulUse.suDelta}:x.system==='dimensional'&&dimensionalResult?{receipt:q.requestId,application:x.application,sru:-dimensionalResult.sruDelta,strain:dimensionalResult.strainDelta}:x.system==='transmutation'&&transmutationResult?{receipt:q.requestId,application:x.application,gcu:-transmutationResult.gcuDelta,metabolic:-transmutationResult.metabolicDelta,strain:transmutationResult.strainDelta}:x.system==='covenant'&&covenantResult?(x.application==='spirit-refine'?{receipt:q.requestId,application:x.application,law:x.subject,form:covenantResult.spiritRefinement?.form,cru:-covenantResult.cruDelta}:{receipt:q.requestId,application:x.application,pact:x.subject,cru:-covenantResult.cruDelta}):x.system==='mysticism'&&mysticismResult?{receipt:q.requestId,application:x.application,site:x.subject,charge:mysticismResult.chargeSpent}:x.system==='godhood'&&godhoodResult?{receipt:q.requestId,application:x.application,domain:x.subject,deu:godhoodResult.deuSpent}:x.system==='arcane'&&spellUse?{receipt:q.requestId,spell:spellUse.spell,application:x.application,mana:-spellUse.manaDelta,...(x.manifestation?{manifestation:spellUse.manifestation}:{})}:x.system==='runic'&&runeUse?{receipt:q.requestId,site:runeUse.site,application:x.application,mana:runicUse.cost,charge:Math.abs(runeUse.chargeDelta),wear:Math.abs(runeUse.integrityDelta),...(x.manifestation==='network'?{donor:runeUse.donor,donorCharge:-runeUse.donorChargeDelta,donorWear:-runeUse.donorIntegrityDelta}:{})}:undefined);
 const nativeWork=works.length===1?works[0]:works.length?works:undefined;
 const inventory=goods?applyGoods(n,q,goods,success,{total,dc:action.dc,modifier,nativeWork,interrupted}):
  context?.form?.study?applyReading(n,q.actorId,t.context.manifestation.archive.item,success,context.form.study):null;
 const partyReward=success?settlePartyProceeds(s,n,q,t,occupation,inventory):null,partyExpense=success?recordPartyExpense(s,q,t,inventory):null;
 const institution=organisation?applyOrganisation(n,q,organisation):null;
 const political=politics?applyPolitics(n,q,politics):null;
 const military=warfare?applyWarfare(n,q,warfare,success):null;
 const treatyDecision=political??(finance?.kind==='accept-accord'&&n.politics?.treaties?.[finance.treaty]?.kind==='truce'?finance:null);
 const endedWars=treatyDecision?settleMilitaryTruces(n):[];
 if(treatyDecision&&n.conquest)settleWarnings(n);
 if(endedWars.length)treatyDecision.endedWars=endedWars;
 const legacy=estate&&success?applyEstate(n,q,estate):null;
 const divine=ascension?applyAscension(n,q,ascension):null;
 if(divine){completeSeaAscension(n,q);if(ascension.p.legacy)registerPatronage(n,{patronages:{[divine.divineId]:ascension.p.legacy}});}
 const death=recordDeath(n,q.actorId,q.targetId,health);if(death)removeWildDeath(n,q.actorId);
 const martialConditioning=applyMartialFeat(n,q,martialFeat,success);
 const martialMastery=applyMasteryTrial(n,q,martialTrial,success,{total,dc:action.dc,interrupted});
 const spiritualInsight=applySoulInsight(n,q,soulInsight,success);
 const survivingSoul=retainSoul(n,q.actorId,death);
 const survivingSpirit=retainCovenantSpirit(n,q.actorId,death,survivingSoul);
 if(s.embodiedAscension){
  // Advancement belongs to the practitioner whose evidence changed, not
  // necessarily the actor who supplied independent consent.
  const affected=new Set([q.actorId,...scopeRecipients,...(combat?.kind==='strike'?[combat.opponent]:combat?.kind==='area'?combat.impacts.map(p=>p.opponent):[])]);
  if(success&&mysticism?.kind==='accept-intercession')affected.add(mysticism.source);
  for(const id of affected){
   if(!s.actors[id]?.living?.health||!n.actors[id]?.living?.health?.hp)continue;
   const stamina=growEndurance(s,n,id),hp=growEmbodiedHealth(s,n,id);
   if(id===q.actorId){maxStaminaDelta=stamina;maxHpDelta=hp;}
   else if(stamina||hp){
    const report=combatResult?.kind==='area'?combatResult.impacts.find(x=>x.opponent===id):combatResult;
    const growth={...(stamina?{maxStaminaDelta:stamina}:{}),...(hp?{maxHpDelta:hp}:{})};
    if(report)report.embodiedGrowth=growth;
    else if(mysticismResult?.kind==='accept-intercession'&&id===mysticism.source)mysticismResult.embodiedGrowth={actorId:id,...growth};
   }
  }
 }
 const trainingEnvironment=[martial,soul,arcane,runic,dimensional,transmutation,covenant,mysticism,godhood].find(x=>x?.trainingEnvironment)?.trainingEnvironment;
 const result={status:'committed',revision:n.revision,roll,total,dc:action.dc,success,...(trainingEnvironment?{trainingEnvironment}:{}),...(martial?.trainingResistance?{trainingResistance:{...martial.trainingResistance,extraConditioning:success?martial.trainingResistance.extraConditioning:0}}:{}),manaDelta:n.actors[q.actorId].mana-a.mana,...(maxStaminaDelta?{maxStaminaDelta}:{}),...(maxHpDelta?{maxHpDelta}:{}),...(exertion.cost||care?.staminaGain||combat?.staminaGain?{staminaDelta:n.actors[q.actorId].living.health.stamina-a.living.health.stamina}:{}),elapsed:action.seconds,...(parallelStart!==undefined?{concurrent:{startedAt:parallelStart,completedAt:parallelEnd??n.time,worldElapsed:0,...(parallelEnd!==undefined&&parallelEnd!==n.time?{settledAt:n.time}:{})}}:{}),observedProgress:success&&!waiting?(action.sustained?.sessions??1):0,...(action.sustained?{sustained:action.sustained}:{}),...(waiting?{waiting:{seconds:action.seconds,...(action.period?{period:action.period}: {})}}:{}),...(nativeEnrollment?{nativeEnrollment}:{}),...(certain?{resolution:'certain'}:{}),...(development?{development}:{}),...(health?{health}:{}),...(physical?.feat?{embodiedFeat:{...physical.feat,success}}:{}),...(combatResult?{combat:combatResult}:{}),...(exchange&&!combatResult?{nativeExchange:{...exchange,endedAt:n.time,...(interrupted?{interrupted}:{})}}:{}),...(arenaResult?{arena:arenaResult}:{}),...(sponsorshipResult?{sponsorship:sponsorshipResult}:{}),...(interaction?{social:interaction}:{}),...(movement?{movement}:{}),...(departure?{departure}:{}),...((movement||interrupted==='interception')&&interception?{interception}:{}),...(interrupted&&care?.fieldAid?{fieldAid:{patient:care.patientId,interrupted}}:{}),...(interrupted&&travel?.evacuation?{evacuation:{patient:travel.evacuation.patient,agreement:travel.evacuation.agreement,interrupted}}:{}),...(withdrawal?{withdrawal:{provider:withdrawal.provider}}:{}),...(transit?{transit}:{}),...(finance?{finance}:{}),...(occupation?{occupation}:{}),...(discovery?{discovery}:{}),...(formulaShare&&success?{formulaShare:{offered:true}}:{}),...(inventory?{inventory}:{}),...(partyReward?{partyReward}:{}),...(partyExpense?{partyExpense}:{}),...(publicService?{publicService}:{}),...(formationEffect?.report?{formation:formationEffect.report}:{}),...(institution?{institution}:{}),...(political?{political}:{}),...(military?{military}:{}),...(legacy?{legacy}:{}),...(death?{death}:{}),...(survivingSoul?{survivingSoul}:{}),...(survivingSpirit?{survivingSpirit}:{}),...(divine?{divine}:{}),...(cultivation?{cultivation}:{}),...(martialConditioning?{martialConditioning}:{}),...(martialMastery?{martialMastery}:{}),...(arcaneCultivation?{arcaneCultivation}:{}),...(spellUse?{spellUse}:{}),...(formulaInsight?{formulaInsight}:{}),...(runicCultivation?{runicCultivation}:{}),...(dimensionalResult?{dimensional:dimensionalResult}:{}),...(transmutationResult?{transmutation:transmutationResult}:{}),...(covenantResult?{covenant:covenantResult}:{}),...(mysticismResult?{mysticism:mysticismResult}:{}),...(godhoodResult?{godhood:godhoodResult}:{}),...(patronageResult?{patronage:patronageResult}:{}),...(divineProtection.report?{patronageEffect:divineProtection.report}:{}),...(runeUse?{runeUse}:{}),...(glyphInsight?{glyphInsight}:{}),...(soulCultivation?{soulCultivation}:{}),...(spiritualInsight?{spiritualInsight}:{}),...(soulUse?{soulUse}:{}),...(techniqueUse?{techniqueUse}:{}),...(goal?{npcAction:{intent:q.intent,targetId:q.targetId}}:{})};
 if(ancestry&&success)result.ancestry=settleGift(n,ancestry.option);
 if(beast)result.beastRise=settleBeast(s,n,beast.option,result);
 if(civicLife)result.civic=settleCivic(n,civicLife.option,result);
 else if(faith)result.faith=settleFaith(n,faith.option,result);
 else if(encounter)result.otherworld=settleOtherworld(n,encounter.option,result);
 if(combat?.style&&!interrupted)result.combat.style={...combat.style};
 if(combat?.fighting&&!interrupted){
  const side=result.combat.fighting={...combat.fighting};
  if(contested(result))recordPractice(s,side,success);
 }
 if(context?.check){
  result.check=checkReceipt(context.check,q,modifier,roll,total,action.dc,resistance,success);
  if(roll!==null){
   recordPractice(s,result.check,success);
   if(resistance)recordPractice(s,resistance,result.check.outcome==='loss');
  }
 }
 if(direction)result.possessedAction=direction.seed?{...direction,at:n.time}:direction;
 if(joint)result.fusion={parts:joint.parts};
 else if(context?.manifestationAccess){
  result.manifestationAccess=context.manifestationAccess;
  if(context.form){
   const choices=t.context.manifestation.sustain?.forms.length;
   const selection=success&&choices>1?drawIndex(n,choices):0;
   // An earlier interruption shortens the time available for passive
   // decay. The commitment itself still spends the declared amount.
   const form=interrupted?prepareForm(formStart,t,n.time-formStart.time):context.form;
   result.manifestationForm=formReceipt(t,q.targetId,form,n.time,success,selection,n.revision,inventory);
   if(success&&result.manifestationForm.archive)deliverArchive(n,t.context,form,result.manifestationForm.archive);
   if(result.manifestationForm.forged)installForging(n,q.actorId,form.output,result.manifestationForm.forged.item);
  }
  if(t.context.manifestation.growth&&success)
   result.manifestationGrowth=growthReceipt(context.manifestationAccess,q.targetId,t.context.manifestation.growth);
 }
 if(context?.manifestationLink)applyManifestationChoice(n,q,context,result,interrupted);
 // Historical sessions have actual personal costs and outcomes but are not
 // current actions, NPC turns, patron rewards, events or world time.
 if(t.soulAccess?.personal||t.dimensionalUse?.personal||t.transmutationUse?.personal){const native=t.soulAccess?'soul':t.dimensionalUse?'dimensional':'transmutation',composition=q.inputs?.composition,appliedMethod=q.inputs?.soulMethodApplication??q.inputs?.spatialMethodApplication??q.inputs?.genesisMethodApplication??composition?.reinforce?.method??composition?.movement?.method??composition?.soulCast?.method??composition?.spatialCast?.method??composition?.genesisCombat?.method,method=appliedMethod??Object.keys(n.targets).find(id=>id.endsWith('-prove')&&q.targetId.startsWith(id.slice(0,-6)+'-')&&n.targets[id].context?.actorId===q.actorId&&!!(n.targets[id].soulAccess?.personal||n.targets[id].dimensionalUse?.personal||n.targets[id].transmutationUse?.personal))?.slice(0,-6);if(method)result.personalExpression={system:native,method,actorId:q.actorId,targetId:q.targetId,practical:!!appliedMethod};}
 if(martial?.trainingResistance?.wearItems?.length)result.trainingResistance.condition=martial.trainingResistance.wearItems.map(item=>spendOrdinaryUse(n,item)).filter(Boolean);
 if(planned.cultivationAid)result.cultivationAid=applyCultivationAid(n,planned.cultivationAid,success);
 if(historical)return {state:n,result};
 finishStudy(s,n,q,planned,result,studyStart,parallelEnd??(studyStart+action.seconds));
 // Keep breaches observable to the actor and GM. Only an actual local
 // justice action may establish an offence, witnesses, or a penalty.
 if(q.intent.startsWith('cultivate-')&&restrictedTitle(s,q.actorId))result.cultivationCustom='restricted';
 if(planned.trainingMentorship){const lesson=planned.trainingMentorship;result.trainingMentorship=lesson;const teacher=n.actors[lesson.mentor].agency;teacher.memory.push({revision:n.revision,time:n.time,actorId:q.actorId,targetId:q.targetId,intent:q.intent,outcome:success?'lesson-taught':'lesson-attempted'});if(teacher.routine){delete teacher.routine.pending;delete teacher.routine.study;teacher.routine.nextAt=Math.max(teacher.routine.nextAt,n.time+1);}}
 recordHuntContribution(s,q,t,result);
 if(affiliation&&q.intent!=='request-care'&&achieved(result))result.affiliation=applyAffiliation(n,q.actorId,affiliation);
 const circleContest=applyCirclePrize(n,q,circlePrize,success)??recordCircleFinish(n,q,result);if(circleContest)result.circleContest=circleContest;
 if(t.opportunity&&q.intent===t.opportunity.intent&&achieved(result))n.targets[q.targetId].opportunity.uses--;
 if(goal?.[rescueApproach]&&result.npcAction&&combatResult?.moved&&withinContact(n,q.actorId,goal[rescueApproach].ally))
  result.npcAction.approach={ally:goal[rescueApproach].ally,revision:goal[rescueApproach].revision};
 if(goal?.source==='combat'&&goal[alliedReply]&&result.npcAction)result.npcAction.follow={ally:goal[alliedReply].ally,revision:goal[alliedReply].revision};
 if(goal)finishGoal(n,direction?.director??q.actorId,goal,q.targetId,q.intent,direction?{success:result.success}:result,traveling);
 if(parallelStart!==undefined){
  const participant=profession?.mentorship?profession.p.mentor.actor:care&&care.patientId!==q.actorId?care.patientId:social?.npcId;
  const routine=n.actors[participant]?.agency?.routine;
  if(routine){delete routine.pending;delete routine.study;routine.nextAt=Math.max(routine.nextAt,n.time+1);}
 }
 applyCreatureTerritory(n,q,result);applyEvolvedAbility(n,q,t,result);applyInstinct(n,q,t,result);
 const evolved=applyEvolution(n,q,t,success);if(evolved)result.evolution=evolved;
 const justiceResult=applyJustice(n,q,result);if(justiceResult){
  result.justice=justiceResult;
  const c=n.justiceCases[justiceResult.caseId],offense=n.justiceActions[c.offenseTarget??justiceResult.caseId];
  if(offense.publicSettlement){const civic=civicJusticeImpact(n,offense.publicSettlement,n.justiceLaws[offense.law].jurisdiction,justiceResult.kind);if(civic)justiceResult.civic=civic;}
 }
 const institutionalContract=recordInstitutionalContract(n,q,result);if(institutionalContract)result.institutionalContract=institutionalContract;
 const custodyDeparture=recordCustodyDeparture(n,q,result);if(custodyDeparture)result.justiceCustody=custodyDeparture;
 const commitment=completeSocialCommitment(n,q,result);if(commitment)result.commitment=commitment;
 awardPatronage(n,q,result);
 advanceNaturalEcology(n,s.time);
 advanceRiftEmergence(n,applyRegistration);
 advanceFrontierEncounters(n,q.actorId,applyRegistration);
 const machinery=advanceRunicMachinery(n,s.time,q.actorId);if(machinery.length)result.machinery=machinery;
 reconcileEquipment(n);reconcileRunicHosts(n);reconcileArtifactSpirits(n);reconcileControl(n);
 const changedEvents=advanceEvents(n,q,result).filter(x=>n.actors[q.actorId].knowledge.includes(n.worldEventLaws[x.id].fact));if(changedEvents.length)result.worldEvents=changedEvents;
 releaseExpiredProjects(n);
 if(!historical){
  const batch=settleCirculation(s,n,q,t,success,inventory);
  if(batch&&result.occupation)result.occupation.produced=batch;
  updateTestamentContacts(s,n);
 }
 if(n.estateCharters&&(institution||political?.kind==='accept-succession'))installEstateSuccession(n);
 publishHouseVacancies(n,s.revision);
 if(n.economy?.currencyUnit)result.currencyUnit=n.economy.currencyUnit;
 // Opposing details belong to the private transaction, never a player's receipt.
 rememberQuarter(s,n,q,result.combat);
 if(combatResult&&['strike','area'].includes(combatResult.kind)&&!combatResult.interrupted&&!t.secret)
  abandonWithdrawal(n,q.actorId);
 observePartyAftermath(s,n,q,result);
 if(!interrupted&&!direction)recordPursuit(n,q,t,result);
 n.history[q.requestId]={fingerprint,result,...(resistance?{resistance}:{})};
 const entry=n.history[q.requestId];
 if(movement&&!departure)entry.traveller=q.actorId;
 if(practised){
  const {art,expression}=practised;
  result.personalExpression=expression;
  entry.personalArt={owner:q.actorId,discipline:expression.discipline,id:art.id,response:art.response.id,at:n.time,
   ...(art.response.when?.active?{site:s.actors[q.actorId].location}:{})};
 }
 if(combat?.defence&&!interrupted)entry.styleDefence=combat.defence.revision;
 if(!resistance&&exertion.other?.cost)entry.partner={actorId:exertion.other.actorId,staminaDelta:-exertion.other.cost};
 // Contextual and shared preparation targets may have no actor field.
 // Keep the authenticated payer after NPC memories rotate and for PCs.
 const retreat=goal?.tactic==='retreat'&&q.intent==='move';
 if(combat||retreat||['request-care','treat'].includes(q.intent)||t?.covenantUse?.guardian||q.intent.startsWith('cultivate-')&&Object.hasOwn(trainingOwners,q.intent.slice(10))){
  entry.encounterAction={actorId:q.actorId,targetId:q.targetId,intent:q.intent,...(retreat?{retreat:true}:{})};
  if(biologicalCosts.length)entry.biologicalCosts=biologicalCosts;
 }
 const backlash=(id,damage)=>applyPhysical(n.actors[id],{onSuccess:{damage,damageKind:'backlash'}},true);
 // All three checks observe the same registered targets at settlement.
 const definitions=Object.values(n.targets);
 settleManifestations(n,entry,backlash,definitions);
 settleAnchors(n,entry,q.actorId,backlash,definitions);
 if(entry.manifestationBacklash||entry.manifestationFractures)reconcileControl(n);
 if(entry.manifestationBacklash){
  // Only report the acting character's own harm on their public turn.
  const own=entry.manifestationBacklash.filter(x=>x.actorId===q.actorId);
  if(own.length){
   const {hp,incapacitated}=own.at(-1);
   result.manifestationBacklash={hp,incapacitated,damage:own.reduce((n,x)=>n+x.damage,0),hpDelta:own.reduce((n,x)=>n+x.hpDelta,0)};
  }
 }
 settleHeldItems(s,n,entry,q.actorId,false,definitions);
 clearSeedHolds(n,result.possessedAction);
 if(!historical)settleMobility(s,n,q,result);
 if(n.geopolitics)recordAnnals(s,n,q,result);
 return {state:n,result,...(requiresEncounter?{requiresEncounter:true}:{}),...(exchange?{worldTurnsUsed:exchange.reactions?.length??1}:{})};
}
// Historic native development is restricted to newly introduced mortal NPCs
// and local personal practice targets. No rank input, future
// timestamps, extra journal, player actions, shared works or external consent.
const historicalKinds={
 martial:new Set(['condition','prove','assess','awaken-vital','circulate','open-pathway','open-gate','refine-pathway','prove-network','form-chamber','form-dantian','condense-vital','form-vital-core','advance-embodiment','study-technique','prove-technique']),
 arcane:new Set(['ignite','assess','open-structure','study-principle','circulate','stabilize','weave-spell','practice-spell','prove-spell','advance-circle']),
 soul:new Set(['awaken','perceive','fortify','resonate','condense','core','palace','refine','open-structure','meditate','gather-essence','study-perception','study-resonance','study-refinement','assess','awaken-trait','stabilize']),
 dimensional:new Set(['awaken','assess','open-position','open-lattice-batch','study','attune-anchor','recover','stabilize']),
 runic:new Set(['study-glyph','draft-pattern','practice-pattern','inscribe','charge-core','advance-order']),
 transmutation:new Set(['assess','open-position','open-genesis-batch','study','nourish','generate-charge','convert-vital','regulate','attune','reconstruct-tissue','restore-organ','restore-genesis-core']),
 covenant:new Set(['assess','perceive-spirit','resonate','regulate','open-position','open-nexus-batch','study']),
 mysticism:new Set(['assess']),
 godhood:new Set(['assess','draw-essence','ignite-spark','open-position','open-firmament-batch','stabilize-circulation'])
};

 // Pre-character local curriculum: the same native personal training
// vocabulary, with no shared-source consumption, artifact manufacture or
// third-party proof. This is discovery, not a grant or a new resolver.
export function registeredOpeningTraining(s,location,discipline,law){
 const result=[];
 for(const [targetId,t] of Object.entries(s.targets)){
  if(t.location!==location||Object.hasOwn(t,'secret'))continue;
  for(const [key,kinds] of Object.entries(historicalKinds)){
   if(key==='godhood'||discipline&&key!==discipline)continue;
   const p=t[key];
   if(!p||law&&p.law!==law||!kinds.has(p.kind)||['gather-essence','draw-essence','inscribe','charge-core','perceive-spirit','attune-anchor'].includes(p.kind)||!Object.keys(t).every(k=>['location','progress',key,'affiliation','kinshipAccess','opportunity'].includes(k)))continue;
   result.push({targetId,discipline:key,law:p.law,kind:p.kind,seconds:p.seconds,...(p.subject!==undefined?{subject:p.subject}:{}),...(t.affiliation?{institution:t.affiliation.id}:{}),...(t.kinshipAccess?{family:t.kinshipAccess.family}:{}),...(t.opportunity?{requiresKnowledge:t.opportunity.knowledge}:{})});
  }
 }
 return result;
}
export function openingTrainingReady(s,actorId,targetId,discipline,law,principal){
 if(!authorized(s,principal,actorId)||s.actors[actorId].agency)return false;
 const t=registeredOpeningTraining({targets:{[targetId]:s.targets[targetId]??{}}},s.actors[actorId].location,discipline,law)[0];
 return !!t&&!planAction(s,{actorId,targetId,intent:'cultivate-'+discipline},principal).reason;
}

// A shared exercise may affect only independently authored participants,
 // opportunities and institutions in the same historical registration.
function historicalSharedIntent(s,a,t,targetId,scope,response){
 if(!scope.newTargets.has(targetId))return null;
 const cohort=x=>scope.actors.has(x),other=x=>x!==a&&cohort(x);
 const plain=key=>Object.keys(t).every(k=>['location','progress',key].includes(k));
 const m=t.mysticism,c=t.covenant,g=t.godhood;
 if(c&&plain('covenant')&&s.covenant?.[a]?.law===c.law){
  if(response&&c.kind==='offer-communion'&&other(c.subject)&&scope.newSpirits.has(a))return 'cultivate-covenant';
  if(!response&&['receive-communion','attune-spirit'].includes(c.kind)&&other(c.subject)&&scope.newSpirits.has(c.subject))return 'cultivate-covenant';
  const b=s.covenantPacts?.[c.subject];
  if(b&&scope.newPacts.has(c.subject)&&cohort(b.initiator)&&cohort(b.spirit)){
   if(response&&a===b.spirit&&['accept-pact','contribute-resonance','withdraw-pact'].includes(c.kind)||!response&&a===b.initiator&&['offer-pact','seal-pact','contribute-resonance','withdraw-pact','settle-pact'].includes(c.kind))return 'cultivate-covenant';
  }
 }
 if(m&&plain('mysticism')&&scope.newShrines.has(m.site)){
  const site=s.mysticismSites[m.site];
  if(cohort(site.patron)){
   if(response&&a===site.patron&&other(m.subject)&&['answer','decline'].includes(m.kind))return 'cultivate-mysticism';
   if(response&&['accept-intercession','decline-intercession'].includes(m.kind)&&other(s.mysticismBlessings?.[a]?.source))return 'cultivate-mysticism';
   if(!response&&s.mysticism?.[a]?.law===m.law&&a!==site.patron&&(['commune','consecrate','prepare-rite','benediction','offer-intercession'].includes(m.kind)&&(!['offer-intercession'].includes(m.kind)||other(s.mysticismRequests?.[a]?.beneficiary))||m.kind==='petition'&&['communion','benediction','intercession'].includes(m.purpose)&&(m.purpose==='intercession'?other(m.beneficiary):!m.beneficiary||m.beneficiary===a)))return 'cultivate-mysticism';
  }
 }
 if(g&&plain('godhood')&&scope.newDomains.has(g.subject)){
  const domain=s.divineDomains[g.subject];
  if(response&&a===domain.custodian&&other(g.claimant)&&['acknowledge-domain','decline-domain'].includes(g.kind))return 'cultivate-godhood';
  if(!response&&other(domain.custodian)&&s.divineFirmaments?.[a]?.law===g.law&&['petition-domain','anchor-existence'].includes(g.kind))return 'cultivate-godhood';
 }
 const ctx=t.context;
 if(response||ctx?.actorId!==a||ctx.uses!==1||ctx.successFacts.length||!Object.keys(ctx).every(k=>['actorId','description','dc','cost','seconds','uses','requiresKnowledge','successFacts'].includes(k)))return null;
 const u=t.covenantUse,v=t.godhoodUse;
 if(u&&scope.newPacts.has(u.pact)&&Object.keys(u).every(k=>['law','pact'].includes(k))&&Object.keys(t).every(k=>['location','progress','context','covenantUse'].includes(k))){const b=s.covenantPacts[u.pact];if(b.initiator===a&&other(b.spirit))return 'attempt';}
 if(v&&v.mode==='domain'&&scope.newDomains.has(v.domain)&&other(s.divineDomains[v.domain].custodian)&&Object.keys(v).every(k=>['law','domain','mode'].includes(k))&&Object.keys(t).every(k=>['location','progress','context','godhoodUse'].includes(k)))return 'attempt';
 return null;
}
// Historical exercises share an elapsed-duration ordering but not the live
// clock. Age only new participants' temporary native permissions; permanent
// proofs and native ownership remain in their ordinary stores.
function ageHistoricalPermissions(before,after,scope,q,r){
 const kind=before.targets[q.targetId]?.covenant?.kind??before.targets[q.targetId]?.mysticism?.kind??before.targets[q.targetId]?.godhood?.kind;
 const now=after.time,seconds=r.elapsed,a=q.actorId;
 for(const id of scope.actors){
  for(const key of ['spiritMessages','mysticismRequests','mysticismBlessings']){
   const v=after[key]?.[id];if(!v)continue;
   const old=before[key]?.[id],fresh=r.success&&(key==='spiritMessages'&&kind==='offer-communion'&&before.targets[q.targetId].covenant.subject===id||key==='mysticismRequests'&&kind==='petition'&&id===a||key==='mysticismBlessings'&&['benediction','offer-intercession'].includes(kind)&&v.source===a);
   if(old&&!fresh||fresh&&key==='spiritMessages')v.until-=seconds;
   if(v.until<=now)delete after[key][id];
  }
  const claim=after.divineFirmaments?.[id]?.claim;
  if(claim){
   if(before.divineFirmaments?.[id]?.claim&&!(r.success&&kind==='petition-domain'&&id===a))claim.until-=seconds;
   if(claim.until<=now){if(claim.status==='spent')claim.until=Math.max(1,now);else delete after.divineFirmaments[id].claim;}
  }
 }
 for(const id of scope.newPacts){
  const p=after.covenantPacts[id],v=p?.state;
  if(v?.until===undefined)continue;
  // Expired at the present boundary, including epoch zero. The ordinary
  // settlement action still decides closed versus breached; no free renewal.
  v.until=Math.max(now,v.until-seconds);
 }
}
function historicalIntent(s,a,targetId,scope,shared=false,response=false){
 const {newTargets,newSites,newSources,newSpirits}=scope;
 const t=s.targets[targetId];if(!t||t.location!==s.actors[a].location)return null;
 if(shared){const intent=historicalSharedIntent(s,a,t,targetId,scope,response);if(intent)return intent;}
 if(response)return null;
 for(const [key,kinds] of Object.entries(historicalKinds)){
  const m=s[key==='soul'?'souls':key==='godhood'?'divineFirmaments':key]?.[a],p=t[key];
  if(m&&p?.law===m.law&&kinds.has(p.kind)&&Object.keys(t).every(k=>['location','progress',key].includes(k))&&(p.kind!=='gather-essence'||newTargets.has(targetId))&&(key!=='godhood'||p.kind!=='draw-essence'||newSources.has(p.subject))&&(key!=='covenant'||p.kind!=='perceive-spirit'||newSpirits.has(p.subject))&&(key!=='runic'||!['inscribe','charge-core'].includes(p.kind)||newSites.has(p.subject)&&!s.runicSites[p.subject].host&&!s.runicSites[p.subject].portable&&(!s.runicArtifacts?.[p.subject]||s.runicArtifacts[p.subject].owner===a)))return 'cultivate-'+key;
 }
 // Actor-specific historical demonstrations consume the newly authored
 // one-use opportunity; never borrow a live public exercise or site effect.
 const ctx=t.context;
 if(newTargets.has(targetId)&&ctx?.actorId===a&&Object.keys(ctx).every(k=>['actorId','description','dc','cost','seconds','uses','requiresKnowledge','successFacts'].includes(k))&&!ctx.successFacts.length){
  const u=t.dimensionalUse,r=t.runicUse,g=t.transmutationUse;
  if(g&&s.transmutation?.[a]?.law===g.law&&['perceive','cellular'].includes(g.application)&&Object.keys(g).every(k=>['law','application','coupling'].includes(k))&&Object.keys(t).every(k=>['location','progress','context','transmutationUse'].includes(k)))return 'attempt';
  if(u&&s.dimensional?.[a]?.law===u.law&&['orient','weave','fold'].includes(u.application)&&Object.keys(u).every(k=>['law','application','anchor'].includes(k))&&Object.keys(t).every(k=>['location','progress','context','dimensionalUse'].includes(k)))return 'attempt';
  if(r&&newSites.has(r.site)&&(!s.runicArtifacts?.[r.site]||s.runicArtifacts[r.site].owner===a)&&!s.runicSites[r.site].host&&!s.runicSites[r.site].portable&&Object.keys(r).every(k=>['site','application'].includes(k))&&Object.keys(t).every(k=>['location','progress','context','runicUse'].includes(k)))return 'attempt';
 }
 const c=t.healthCare;
 if(c?.kind==='rest'&&c.manaRecovery&&Object.keys(t).every(k=>['location','progress','healthCare'].includes(k))&&Object.keys(c).every(k=>['kind','hp','cost','seconds','uses','manaRecovery'].includes(k)))return 'rest';
 return null;
}
function applyHistoricalTraining(existingActors,state,plans,world,principal){
 if(!record(plans)||!Object.keys(plans).length||Object.keys(plans).length>10)throw Error('invalid historical training');
 const records={},budgets={},queue=[],scope={actors:new Set(Object.keys(plans)),newTargets:new Set(world.registered.targets),newSites:new Set(world.registered.runicSites),newSources:new Set(world.registered.divineEssenceSources),newSpirits:new Set(world.registered.spirits),newPacts:new Set(world.registered.covenantPacts),newShrines:new Set(world.registered.mysticismSites),newDomains:new Set(world.registered.divineDomains)};let total=0;
 for(const [a,p] of Object.entries(plans)){
  const actor=state.actors[a],life=state.lifecycles?.[a],f=state.world.facts[p?.fact];
  if(!validId(a)||existingActors.has(a)||!world.registered.actors.includes(a)||actor?.controller!=='world'||!actor.agency||!(actor.living?.origin==='mortal'||actor.living?.origin==='divine'&&world.registered.divinities.includes(a))||!life||life.death||!record(p)||Object.keys(p).some(k=>!['fact','steps','materials'].includes(k))||!f||f.kind!=='fact'||f.discovery!=='narrative'||f.revision!==state.revision||!actor.knowledge.includes(p.fact)||!state.world.entities[f.entityId]?.links.some(l=>l.kind==='actor'&&l.id===a)||!Array.isArray(p.steps)||!p.steps.length||p.steps.length>1024)throw Error('invalid historical training actor');
  const budget=life.ageSeconds-(actor.living.origin==='mortal'?racialAdultYears(actor.living,state)*31536000:0);
  if(budget<=0)throw Error('invalid historical training chronology');
  if(p.materials!==undefined){
   const genesis=state.transmutationLaws?.[state.transmutation?.[a]?.law];
   const allowed=k=>state.runic?.[a]&&['material','core'].includes(state.goods?.items[k]?.kind)||genesis&&[genesis.nutrient,genesis.substrate].includes(k)&&!!state.goods?.items[k];
   if(!record(p.materials)||!Object.keys(p.materials).length||Object.keys(p.materials).length>32||Object.keys(state.goods?.stocks[a]??{}).length||Object.entries(p.materials).some(([k,v])=>!validId(k)||k.startsWith('crafted-')||!allowed(k)||!uint(v)||v<1))throw Error('invalid historical materials');
   state.goods.stocks[a]=structuredClone(p.materials);
  }
  budgets[a]=budget;records[a]={fact:p.fact,seconds:0,sessions:[],...(p.materials?{materials:structuredClone(p.materials)}:{})};
  let previous=0;
  for(const step of p.steps){
   if(!record(step)||Object.keys(step).some(k=>!['targetId','attempts','phase','respond'].includes(k))||!uint(step.attempts)||step.attempts<1||step.attempts>1024||(total+=step.attempts)>4096||step.phase!==undefined&&(!uint(step.phase)||step.phase<previous)||step.respond!==undefined&&(step.respond!==true||step.phase===undefined||step.targetId!==undefined||step.attempts!==1)||!step.respond&&(!validId(step.targetId)||!Object.hasOwn(state.targets,step.targetId)))throw Error('invalid historical training steps');
   previous=step.phase??previous;queue.push({a,step,phase:previous,sequence:total});
  }
 }
 queue.sort((x,y)=>x.phase-y.phase||x.sequence-y.sequence);
 for(const {a,step,sequence} of queue){
   const rec=records[a];let targetId=step.targetId,goal,intent;
   if(step.respond){
    // A response slot does not name the desired outcome. Only the new
    // actor's own known, ranked, feasible response goals can be chosen.
    for(const candidate of rankedGoals(state,a)){
     if(!state.actors[a].agency.goals.includes(candidate))continue;
     const option=historicalIntent(state,a,candidate.targetId,scope,true,true);
     if(!option||option!==candidate.intent)continue;
     const trial={actorId:a,targetId:candidate.targetId,intent:option};
     if(planAction(state,trial,principal).reason)continue;
     goal=candidate;targetId=candidate.targetId;intent=option;break;
    }
    if(!goal){rec.sessions.push({reason:'no-feasible-response',phase:step.phase});continue;}
   }else intent=historicalIntent(state,a,targetId,scope,step.phase!==undefined);
   if(!intent)throw Error('invalid historical training target');
   for(let i=0;i<step.attempts;i++){
    const t=state.targets[targetId],duration=t[intent==='rest'?'healthCare':intent==='attempt'?'context':intent.slice(10)].seconds;
    if(!uint(duration)||duration===0||rec.seconds+duration>budgets[a])throw Error('historical training exceeds lifetime');
    const q={requestId:'historical-session-'+sequence+'-'+i,campaignId:state.campaignId,expectedRevision:state.revision,rulesVersion:state.rulesVersion,actorId:a,intent,targetId};
    // Internal calls are not ordinary history entries: their compact results
    // belong to the single atomic registration receipt below.
    const out=resolveAction(state,q,principal,false,undefined,true,undefined,undefined,undefined,true),r=out.result;
    if(r.status!=='committed'){rec.sessions.push({targetId,reason:r.reason});break;}
    if(rec.seconds+r.elapsed>budgets[a])throw Error('historical training exceeds lifetime');
    ageHistoricalPermissions(state,out.state,scope,q,r);state=out.state;rec.seconds+=r.elapsed;
    if(goal&&r.success&&!goal.repeat)state.actors[a].agency.goals.find(g=>g.id===goal.id).done=true;
    rec.sessions.push({targetId,...(step.phase!==undefined?{phase:step.phase}:{}),...(goal?{responseGoal:goal.id}:{}),success:r.success,roll:r.roll,total:r.total,dc:r.dc,seconds:r.elapsed,manaDelta:r.manaDelta,...(r.staminaDelta!==undefined?{staminaDelta:r.staminaDelta}:{}),...(r.soulCultivation?{suDelta:r.soulCultivation.suDelta,essenceDelta:r.soulCultivation.essenceDelta}:{}),...(r.dimensional?{sruDelta:r.dimensional.sruDelta,strainDelta:r.dimensional.strainDelta,...(r.dimensional.proof?{proof:r.dimensional.proof}:{})}:{}),...(r.runicCultivation?{order:r.runicCultivation.order,consumed:r.runicCultivation.consumed??[]}:{}),...(r.runeUse?{runeUse:r.runeUse}:{}),...(r.transmutation?{transmutation:r.transmutation}:{}),...(r.covenant?{covenant:r.covenant}:{}),...(r.mysticism?{mysticism:r.mysticism}:{}),...(r.godhood?{godhood:r.godhood}:{})});
   }
 }
 // Short-lived grants belong to the history, not a free present-day blessing.
 for(const id of scope.actors){if(state.spiritMessages)delete state.spiritMessages[id];if(state.mysticismRequests)delete state.mysticismRequests[id];if(state.mysticismBlessings)delete state.mysticismBlessings[id];const f=state.divineFirmaments?.[id];if(f?.claim&&f.claim.status!=='spent')delete f.claim;}
 return {state,records};
}
// Trusted authoring uses the same revision, journal and persistence boundary.
// Creation is distinct from play. Register only a new person's own
// historical native records; normal enrollment retains generated aptitude
// and inheritance, and normal validators retain the native prerequisites.
// No training rolls, live actions, borrowed permissions or edits to an
// existing native record. A previously omitted path can be established
// once via priorExpertise, exclusively on a fresh, checked enrollment.
function applyHistoricalAttainment(s,plans,world,existingActors,genesisPlayer=false,firstEnrollment=false,generated=false){
 if(!record(plans)||!Object.keys(plans).length)throw Error('invalid historical attainment');
 const records={},beforeByActor={},owners={martial:'martial',arcane:'arcane',soul:'souls',runic:'runic',dimensional:'dimensional',transmutation:'transmutation',covenant:'covenant',mysticism:'mysticism',godhood:'divineFirmaments'};
 // These personal initialization fields are durable attainment only.
 // External artifacts, pacts, domains, approvals and active manifestations
 // remain owned by their respective registries and live action laws.
 const allowed={
  martial:['training','proofs','awake','open','vital','assessed','depth','mc01','high','architecture','appliedMastery'],
  arcane:['circle','open','study','spells','stability','assessed','middle','advanced','apex','architecture','attunedEssence'],
  soul:['proofs','open','su','essence','perception','resonance','refinement','coherence','integrity','consciousness','authority','assessed','architecture','manifestations'],
  runic:['order','study','patterns','assessed','architecture','foundry','historicalOrder'],
  dimensional:['proofs','open','study','anchors','sru','strain','integrity','assessed','architecture','pocket','riftHistory','sanctuary','authority','inner'],
  transmutation:['proofs','open','study','gcu','metabolic','strain','assessed','modifications','integrated','adaptation','adaptationProof','refinement','architectureProof','hereditary','symbioticProof','metamorphicProof','speciesProof','dominionProof','genesisProof','primordialProof'],
  covenant:['proofs','open','study','cru','strain','assessed','perceived','communion','attuned','binding','harmony','refinement','coordination'],
  mysticism:['proofs','assessed','charge','patron','site','vessel','manifestation','legate','sanctification','miracle','liturgy'],
  godhood:['proofs','open','deu','assessed','claim','domain','anchor','reservoir','authority','manifestation','opposition','jurisdiction','satellite','network','kingdom','personalLaw','continuity','primordial','reciprocity','sovereigntyProof','alignment']
 };
 for(const [id,p] of Object.entries(plans)){
  const actor=s.actors[id],life=s.lifecycles?.[id],f=s.world.facts[p?.fact];
  const newNpc=(firstEnrollment||!existingActors.has(id)&&world.registered.actors.includes(id))&&actor?.controller==='world'&&!!actor.agency;
  const newPlayer=genesisPlayer&&id==='a'&&actor?.controller==='player'&&!actor.agency;
  if(!validId(id)||!(newNpc||newPlayer)||!actor.living||!life||life.death||!record(p)||Object.keys(p).some(k=>!['fact','native','mana','stock','coins','career'].includes(k)&&!(newNpc&&['manifestations','personalArts'].includes(k)))||!f||f.kind!=='fact'||f.discovery!=='narrative'||!actor.knowledge.includes(p.fact)||!s.world.entities[f.entityId]?.links.some(l=>l.kind==='actor'&&l.id===id)||p.native!==undefined&&!record(p.native)||!Object.keys(p.native??{}).length&&p.stock===undefined&&p.coins===undefined&&p.career===undefined||p.career!==undefined&&(!newNpc||!record(p.career)||!Object.keys(p.career).length||Object.hasOwn(actor,'career')||!world.accounts.includes(id)||Object.values(p.career).some(c=>!record(c)||Object.keys(c).some(k=>!['cp','skills','qualifications','reputation','mastery'].includes(k)))))throw Error('invalid historical attainment actor');
  const before={...s,actors:{...s.actors,[id]:structuredClone(actor)}};
  for(const [system,input] of Object.entries(p.native??{})){
   let patch=input;
   if(!Object.hasOwn(owners,system)||!s[owners[system]]?.[id])throw Error('historical native enrollment required');
   if(system==='martial'&&Object.hasOwn(input,'realm'))patch=historicalMC01(s,id,input);
   if(system==='arcane'&&Object.hasOwn(input,'learnedSpells')){
    if(Object.hasOwn(input,'milestones')){
     // Reuse retrospective native proof authoring for a new biography.
     // Keep the enrolled state untouched until the whole batch is applied.
     const draft={...s,arcane:{...s.arcane,[id]:structuredClone(s.arcane[id])}};
     developHistoricalArcane(draft,id,input);const {law,...state}=draft.arcane[id];patch=state;
    }else patch=historicalArcane(s,id,input);
   }
   if(system==='soul'&&Object.hasOwn(input,'stage')){
    if(Object.hasOwn(input,'manifestationAnchors')){
     if(input.stage<9||input.stage>12)throw Error('historical Soul manifestation requires local attained stages');
     const base=historicalSoul(s,id,{stage:8}),draft={...s,souls:{...s.souls,[id]:base}};
     developHistoricalSoul(draft,id,input);const {law,...state}=draft.souls[id];patch=state;
    }else{const {law,...state}=historicalSoul(s,id,input);patch=state;}
   }
   if(system==='soul'&&!Object.hasOwn(input,'manifestationAnchors')&&Object.hasOwn(patch,'manifestations'))throw Error('historical Soul manifestation requires native authoring');
   if(system==='runic'&&Object.hasOwn(input,'learnedPatterns'))patch=historicalRunic(s,id,input,world,p.fact);
   if(system==='dimensional'&&Object.hasOwn(input,'attainment'))patch=historicalDimensional(s,id,input);
   if(system==='transmutation'&&Object.hasOwn(input,'stage'))patch=historicalGenesis(s,id,input,world);
   if(system==='covenant'&&Object.hasOwn(input,'grade'))patch=historicalCovenant(s,id,input,world);
   if(system==='covenant'&&!Object.hasOwn(input,'grade')&&['refinement','coordination'].some(k=>Object.hasOwn(patch,k)))throw Error('historical intermediate Covenant requires shared milestone evidence');
   if(system==='mysticism'&&Object.hasOwn(input,'consecration'))patch=historicalMysticism(s,id,input,world);
   if(system==='godhood'&&Object.hasOwn(input,'rank'))patch=historicalGodhood(s,id,input,world);
   if(!Object.hasOwn(owners,system)||!record(patch)||!Object.keys(patch).length||Object.keys(patch).some(k=>!allowed[system].includes(k)))throw Error('invalid historical native fields');
   if(system==='transmutation'&&!Object.hasOwn(input,'stage')&&['hereditary','symbioticProof','metamorphicProof','speciesProof','dominionProof','genesisProof','primordialProof'].some(k=>Object.hasOwn(patch,k)))throw Error('historical advanced Genesis requires native authoring');
   if(system==='mysticism'&&!Object.hasOwn(input,'consecration')&&['vessel','manifestation','legate','sanctification','miracle','liturgy'].some(k=>Object.hasOwn(patch,k)))throw Error('historical advanced Mysticism requires native authoring');
   if(system==='runic'&&!Object.hasOwn(input,'learnedPatterns')&&Object.hasOwn(patch,'historicalOrder'))throw Error('historical Runic order requires native authoring');
   if(system==='godhood'&&!Object.hasOwn(input,'rank')&&['claim','domain','anchor','reservoir','authority','manifestation','opposition','jurisdiction','satellite','network','kingdom','personalLaw','continuity','primordial','reciprocity','sovereigntyProof','alignment'].some(k=>Object.hasOwn(patch,k)))throw Error('historical divine recognition requires native authoring');
   const owner=owners[system],current=s[owner]?.[id];
   if(!current)throw Error('historical native enrollment required');
   before[owner]={...s[owner],[id]:structuredClone(current)};
   s[owner][id]={...current,...structuredClone(patch)};
   if(newNpc&&s.embodiedAscension===true)historicalReserves(s,id,system,input,
    {existing:firstEnrollment&&!generated,mana:p.mana,generated});
  }
  if(p.mana!==undefined){if(!uint(p.mana)||!s.arcane?.[id]||!Object.hasOwn(p.native,'arcane'))throw Error('invalid historical mana');actor.mana=p.mana;}
  // No opening stock grants to existing actors, no fabricated crafted item.
  if(p.stock!==undefined){
   if(!record(p.stock)||!s.goods?.stocks[id]||Object.keys(s.goods.stocks[id]).length||Object.entries(p.stock).some(([k,v])=>!validId(k)||!Object.hasOwn(s.goods.items,k)||k.startsWith('crafted-')||s.goods.items[k].transcriptOf||!uint(v)||v<1))throw Error('invalid historical possessions');
   s.goods.stocks[id]=structuredClone(p.stock);
  }
  if(p.coins!==undefined){
   if(!uint(p.coins)||!Object.hasOwn(s.economy?.balances??{},id)||!newPlayer&&(!world.accounts.includes(id)||s.economy.balances[id]!==0))throw Error('invalid historical personal wealth');
   s.economy.balances[id]=p.coins;
   initializePurseHistory(s,id);
  }
  // Only a newly authored historical person may establish a retrospective
  // professional record. The ordinary career owner validates each credential
  // and mastery; no invented completed jobs, awards or live wages.
  if(p.career!==undefined)actor.career=structuredClone(p.career);
  beforeByActor[id]=before;
  records[id]={fact:p.fact,systems:Object.keys(p.native??{}),...(s.embodiedAscension&&newNpc&&p.native?{openingRecorded:true}:{}),...(p.career?{career:structuredClone(p.career)}:{}),...(p.stock?{stock:structuredClone(p.stock)}:{}),...(p.coins!==undefined?{coins:p.coins}:{})};
 }
 for(const p of Object.values(plans)){const x=p.native?.transmutation;if(x?.stage>=11&&(!plans[x.legacy.partner]?.native?.transmutation||!s.transmutation[x.legacy.partner]?.proofs.length))throw Error('historical symbiosis partner requires independently attained Genesis proof');}
 // Install original techniques after all newly authored native capacities
 // are in place. The normal designers bind knowledge to each NPC alone.
 for(const [id,p] of Object.entries(plans))if(Object.hasOwn(p,'manifestations')){
  if(s.embodiedAscension!==true||p.manifestations===undefined)throw Error('invalid historical manifestations');
  records[id].manifestations=historicalManifestations(s,id,p,world,true);
 }
 // Check the whole newly authored batch once with the actual native owners.
 // A later actor's own state can be referenced without ordering artefacts.
 validateMartial(s);validateArcane(s);validateSoul(s);validateRunic(s);validateDimensional(s);validateTransmutation(s);validateCovenant(s);validateMysticism(s);validateGodhood(s);validateProfessions(s);
 for(const [id,p] of Object.entries(plans)){
  if(Object.hasOwn(p.native??{},'martial'))initializeHistoricalMartialHealth(s,id);
  growEndurance(beforeByActor[id],s,id);growEmbodiedHealth(beforeByActor[id],s,id);
  // Historical registration describes an already attained new person,
  // rather than a live breakthrough with spent stamina. Preserve any
  // explicitly authored opening deficit; never refill an existing actor.
  if(s.embodiedAscension===true){
   const health=s.actors[id].living.health,base=beforeByActor[id].actors[id].living.health;
   if(Number.isSafeInteger(health.stamina)&&Number.isSafeInteger(health.maxStamina)){
    const deficit=Number.isSafeInteger(base.stamina)?base.maxStamina-base.stamina:0;
    health.stamina=Math.max(0,health.maxStamina-deficit);
   }
  }
 }
 return records;
}
// Internal constructor only, after the reserved slot has received its
// biography and enrollment, before any playable campaign is published.
// This is not a GM action and cannot be invoked through gameplay commands.
export function initializeGenesisHistoricalAttainment(s,plan){
 const a=s.actors.a,fact='fact-player-native-attainment';
 if(!a||a.controller!=='player'||a.agency||!s.backgrounds?.a?.events.some(e=>e.fact===fact)||!a.knowledge.includes(fact)||!record(plan)||Object.keys(plan).some(k=>!['native','mana','stock','coins'].includes(k))||plan.native!==undefined&&(!record(plan.native)||Object.keys(plan.native).length!==1||Object.hasOwn(plan.native,'godhood'))||plan.native===undefined&&(plan.mana!==undefined||plan.stock===undefined&&plan.coins===undefined))throw Error('invalid historical player attainment');
 // Existing third-party artifacts and pacts are not newly authored by
 // character finalization. Their native owners continue to reject them.
 applyHistoricalAttainment(s,{a:{...plan,fact}},{registered:{actors:[],entities:[],runicSites:[],covenantPacts:[]},accounts:[]},new Set(Object.keys(s.actors)),true);
}
// Newly registered practitioners and elapsed off-screen development share
// one native route. Historical knowledge never pays for a live activation.
const mergeHistoricalNumbers=(a,b)=>{const n={...a};for(const [k,v] of Object.entries(b))n[k]=Math.max(n[k]??0,v);return n;};
const mergeHistoricalPractice=(a,b)=>{const n={...a};for(const [k,v] of Object.entries(b))n[k]={...v,...n[k],practice:Math.max(n[k]?.practice??0,v.practice),proven:!!(n[k]?.proven||v.proven)};return n;};
// WG-03: the GM authors off-screen development, not synthetic live receipts.
// A narrative registration serves as the elapsed-world-time anchor; no new
// clock, save schema, scheduler, rank ladder or mutable historical events.
function applyNpcDevelopment(before,s,plans,world){
 if(!record(plans)||!Object.keys(plans).length||Object.keys(plans).length>10||s.embodiedAscension!==true)throw Error('invalid NPC development');
 const records={},add=(a,b)=>[...new Set([...a,...b])];
 const numbers=mergeHistoricalNumbers,learned=mergeHistoricalPractice;
 const players=Object.entries(before.actors).filter(([,a])=>a.controller!=='world').map(([id])=>id);
 for(const [id,p] of Object.entries(plans)){
  const a=before.actors[id],life=before.lifecycles?.[id],f=s.world.facts[p?.fact];
  if(!validId(id)||a?.controller!=='world'||!a.agency||a.possession||absentBody(a)||!['mortal','divine'].includes(a.living?.origin)||a.living.origin==='divine'&&!before.divinities?.[id]||!a.living.health.hp||!life||life.death||a.combatCoordinates||a.combatHold?.until>before.time||players.some(k=>before.actors[k].location===a.location)||partyAgreements(before,id).some(x=>players.includes(x.leader)||players.includes(x.companion))||!record(p)||Object.keys(p).some(k=>!['fact','from','native','career','disposition','manifestations','personalArts'].includes(k))||!f||f.kind!=='fact'||f.discovery!=='narrative'||!world.registered.facts.includes(p.fact)||!s.world.entities[f.entityId]?.links.some(l=>l.kind==='actor'&&l.id===id))throw Error('invalid off-screen NPC development actor');
  const prior=Object.entries(before.history).filter(([,h])=>h.result.world?.npcDevelopment?.[id]).sort((x,y)=>y[1].result.revision-x[1].result.revision)[0];
  if(p.from===undefined){
   if(['native','career','disposition','manifestations','personalArts'].some(k=>Object.hasOwn(p,k)))throw Error('NPC development needs elapsed anchor');
   records[id]={fact:p.fact,time:s.time,kind:'anchor'};
   applyReveal(s,{actorId:id,facts:[p.fact]});continue;
  }
  const anchor=prior?.[1].result.world.npcDevelopment[id];
  if(!validId(p.from)||prior?.[0]!==p.from||!anchor||!uint(anchor.time)||anchor.time>=s.time||a.agency.memory.some(m=>m.revision>prior[1].result.revision&&players.includes(m.actorId))||p.native!==undefined&&(!record(p.native)||!Object.keys(p.native).length))throw Error('invalid NPC development interval');
  const allowed=(x,keys)=>record(x)&&Object.keys(x).every(k=>keys.includes(k));
  const mergeProgress=(a,b)=>Object.assign([...a],b.map((v,i)=>Math.max(a[i]??0,v)));
  const changes={};
  applyReveal(s,{actorId:id,facts:[p.fact]});
  for(const [system,input] of Object.entries(p.native??{})){
   if(!record(input))throw Error('invalid retrospective native plan');
   if(system==='martial'){
    const m=s.martial?.[id],l=s.martialLaws?.[m?.law];
    // Worldborne adaptation must be to the NPC's actual registered realm;
    // a previously earned adaptation is permanent and cannot be swapped.
    const old=m?mcRealm(m):0,adapted=m?.mc01?.apex?.adaptedRealm;
    if(!m?.mc01||!l?.refinementLaw||!uint(input.realm)||input.realm<old||input.realm>24||Object.keys(input).some(k=>!['realm','meridians','gates','refined','preparedRefined','learnedTechniques','adaptedRealm'].includes(k))||(input.learnedTechniques??[]).some(k=>s.martialTechniques?.[k]?.personalBlade&&!m.depth?.techniques[k]?.proven)||input.realm<23&&input.adaptedRealm!==undefined||input.realm>=23&&(adapted?input.adaptedRealm!==undefined&&input.adaptedRealm!==adapted:!input.adaptedRealm||input.adaptedRealm!==martialRealmAt(s,a.location)))throw Error('invalid retrospective Martial development');
    const v=historicalMC01(s,id,{...input,...(adapted?{adaptedRealm:adapted}:{})});
    m.training=numbers(m.training,v.training);m.proofs=add(m.proofs,v.proofs);m.awake=m.awake||v.awake;m.open=add(m.open,v.open);
    m.mc01={...m.mc01,...v.mc01,chambers:add(m.mc01.chambers,v.mc01.chambers),...(v.mc01.apex?{apex:{...m.mc01.apex,...v.mc01.apex}}:{})};
    if(v.depth)m.depth={...m.depth,sea:!!(m.depth?.sea||v.depth.sea),refined:numbers(m.depth?.refined??{},v.depth.refined),techniques:learned(m.depth?.techniques??{},v.depth.techniques)};
    if(mcRealm(m)!==input.realm)throw Error('retrospective Martial attainment mismatch');
    const gain=martialAttainedHealth(s,id)-martialAttainedHealth(before,id),h=s.actors[id].living.health;
    if(gain<0||!uint(h.maxHp+gain))throw Error('invalid retrospective Martial health');
    h.maxHp+=gain;h.hp+=gain;
    changes.martial={before:old,after:mcRealm(m),...(Object.hasOwn(input,'preparedRefined')?{preparedRefined:input.preparedRefined}:{})};
   }else if(system==='arcane'){
    const m=s.arcane?.[id];
    if(!m)throw Error('invalid retrospective Arcane development');
    changes.arcane=developHistoricalArcane(s,id,input);
   }else if(system==='soul'){
    const m=s.souls?.[id];
    if(!m)throw Error('invalid retrospective Soul development');
    changes.soul=developHistoricalSoul(s,id,input);
   }else if(system==='dimensional'){
    const m=s.dimensional?.[id];
    const old=m?.proofs.length,n=input.attainment;
    if(old>=14||old>=1&&n===old&&input.prepareNext===true){changes.dimensional=developEstablishedDimensional(s,id,input);continue;}
    if(!m||!s.dimensionalLaws[m.law]?.refinementLaw||!uint(n)||n<old||n>Math.max(old,14)||!allowed(input,['attainment','pocket','navigation','rift','authority','prepareNext'])||Object.hasOwn(input,'prepareNext')&&input.prepareNext!==true||Object.hasOwn(input,'pocket')!==(old<8&&n>=8)||Object.hasOwn(input,'navigation')!==(old<9&&n>=9)||Object.hasOwn(input,'rift')!==(old<10&&n>=10)||Object.hasOwn(input,'authority')!==(old<n&&n>=11&&old<14))throw Error('invalid retrospective Dimensional development');
    const v=historicalDimensional(s,id,{attainment:n,anchors:m.anchors});
    m.proofs=add(m.proofs,v.proofs);m.open=add(m.open,v.open);m.study=numbers(m.study,v.study);
    if(input.pocket!==undefined){
     if(!allowed(input.pocket,['id','anchor'])||!validId(input.pocket.id)||!validId(input.pocket.anchor))throw Error('invalid retrospective pocket plan');
     historicalPocket(s,id,m,input.pocket.id,input.pocket.anchor);
    }
    if(input.navigation!==undefined)historicalNavigation(s,id,m,input.navigation);
    if(input.rift!==undefined){
     if(!before.dimensionalRifts?.[input.rift?.id])throw Error('retrospective rift must already exist');
     historicalRift(s,id,m,input.rift,anchor.time);
    }
    if(input.authority!==undefined)historicalSpatialAuthority(s,id,m,old,n,input.authority);
    if(input.prepareNext)developEstablishedDimensional(s,id,{attainment:n,prepareNext:true});
    changes.dimensional={before:old,after:m.proofs.length};
   }else if(system==='runic'){
    const m=s.runic?.[id],l=s.runicLaws?.[m?.law];
    if(!l?.refinementLaw||!allowed(input,['order','learnedPatterns','learnedGlyphs'])||!uint(input.order)||input.order<m.order||input.order>l.maxOrder||!Array.isArray(input.learnedPatterns)||input.learnedPatterns.some(k=>s.runicPatterns?.[k]?.personal&&s.runicPatterns[k].personal!==id))throw Error('invalid retrospective Runic development');
    const old=m.order,v=historicalRunic(s,id,input,world,p.fact);
    m.order=v.order;m.study=numbers(m.study,v.study);m.patterns=numbers(m.patterns,v.patterns);
    // Attainment is historical authorship, not a fabricated current artifact.
    // Any newly raised order is supported by the same historical-order owner.
    if(m.order>old)m.historicalOrder=v.historicalOrder;
    changes.runic={before:old,after:m.order};
   }else if(system==='transmutation'){
    const m=s.transmutation?.[id],l=s.transmutationLaws?.[m?.law];
    if(m?.proofs.length>=10){changes.transmutation=developEstablishedGenesis(s,id,input);continue;}
    if(!l?.refinementLaw||!allowed(input,['stage','organ','modifications','integrated','adaptationProof','refinement'])||!uint(input.stage)||input.stage<m.proofs.length||input.stage>10||m.proofs.length>=10)throw Error('invalid retrospective Genesis development');
    const old=m.proofs.length,v=historicalGenesis(s,id,{...input,...(m.modifications?{modifications:add(m.modifications,input.modifications??[])}:{}),...(m.integrated?{integrated:add(m.integrated,input.integrated??[])}:{}),...(m.adaptationProof?{adaptationProof:m.adaptationProof}:{}),...(m.refinement?{refinement:m.refinement}:{}),...(input.stage===10?{legacy:{fact:p.fact}}:{})},world);
    // The personal hereditary breakthrough uses the existing native
    // constructor and its acquired constitution. No partner or site proof.
    m.proofs=add(m.proofs,v.proofs);m.open=add(m.open,v.open);m.study=numbers(m.study,v.study);
    for(const k of ['modifications','integrated'])if(v[k])m[k]=add(m[k]??[],v[k]);
    for(const k of ['adaptationProof','refinement','hereditary'])if(v[k]!==undefined)m[k]=v[k];
    changes.transmutation={before:old,after:m.proofs.length};
   }else if(system==='covenant'){
    const m=s.covenant?.[id],l=s.covenantLaws?.[m?.law],old=m?.proofs.length;
    if(m&&(input.grade===old||old===4&&input.grade===5||old===9&&input.grade===10)){changes.covenant=prepareHistoricalCovenant(s,id,input,anchor.time);continue;}
    // Personal attunement may follow an already established communion.
    // Never create a spirit's assent, a paid pact or a live permission.
    if(!l?.refinementLaw||!allowed(input,['grade','spirit'])||!uint(input.grade)||input.grade<old||input.grade>3||old<2&&input.grade>=2||m.perceived&&input.spirit!==undefined&&input.spirit!==m.perceived)throw Error('invalid retrospective Covenant development');
    const v=historicalCovenant(s,id,{grade:input.grade,spirit:input.spirit??m.perceived,...(m.communion?{communionFact:m.communion.fact}:{})},world);
    m.proofs=add(m.proofs,v.proofs);m.open=add(m.open,v.open);m.study=numbers(m.study,v.study);
    for(const k of ['perceived','communion','attuned'])if(v[k]!==undefined)m[k]=v[k];
    changes.covenant={before:old,after:m.proofs.length};
   }else if(system==='mysticism'){
    changes.mysticism=developHistoricalMysticism(s,id,input);
   }else if(system==='godhood'){
    const m=s.divineFirmaments?.[id],l=s.divineFirmamentLaws?.[m?.law],old=m?.proofs.length;
    if(old>=3){changes.godhood=developEstablishedGodhood(s,id,input);continue;}
    // Formation of one's own firmament is distinct from another deity's
    // recognition of jurisdiction. No source is drawn or domain seized.
    if(!s.divinities?.[id]||!l?.refinementLaw||!allowed(input,['rank','prepareAlignment'])||!uint(input.rank)||input.rank<old||input.rank>Math.max(old,2)||input.prepareAlignment!==undefined&&input.prepareAlignment!==true)throw Error('invalid retrospective Godhood development');
    if(input.rank>old){const v=historicalGodhood(s,id,{rank:input.rank},world);m.proofs=add(m.proofs,v.proofs);m.open=add(m.open,v.open);if(v.alignment)m.alignment=mergeProgress(m.alignment??[],v.alignment);}
    if(input.prepareAlignment){const required=l.alignmentRequirements?.[m.proofs.length];if(!required)throw Error('no next firmament alignment');(m.alignment??=[])[m.proofs.length]=required;}
    changes.godhood={before:old,after:m.proofs.length};
   }else throw Error('retrospective native owner not supported');
  }
  const manifestations=historicalManifestations(s,id,p,world);
  const careers=extendNpcBackground(s,id,p.fact,p.career);
  const disposition=p.disposition===undefined?[]:developNpcDisposition(s,id,p.disposition);
  // Do not refill mana, Vital Force, soul units, spatial reserves, stamina
  // or other finite pools. The ordinary health owner preserves wounds.
  growEndurance(before,s,id);growEmbodiedHealth(before,s,id);
  records[id]={fact:p.fact,from:p.from,time:s.time,seconds:s.time-anchor.time,kind:'authored',systems:changes,...(manifestations.length?{manifestations}:{}),...(Object.keys(careers).length?{careers}:{}),...(disposition.length?{disposition}:{})};
 }
 return records;
}

function historicalManifestations(s,id,p,world,opening=false){
  const numbers=mergeHistoricalNumbers,learned=mergeHistoricalPractice;
  const allowed=(x,keys)=>record(x)&&Object.keys(x).every(k=>keys.includes(k));
  const manifestations=[];
  if(p.manifestations!==undefined){
   if(!Array.isArray(p.manifestations)||!p.manifestations.length||p.manifestations.length>(opening?8:4))throw Error('invalid retrospective manifestations');
   for(const entry of p.manifestations){
    if(opening&&(!record(entry)||entry.system==='godhood'||!Object.hasOwn(p.native??{},entry.system??'martial')))throw Error('historical personal discipline required');
    if(record(entry)&&entry.system==='arcane'&&entry.stage==='Emerging'){
     if(!allowed(entry,['system','stage','spell','projection'])||!validId(entry.spell))throw Error('invalid retrospective Arcane projection');
     historicalProjection(s,id,entry.spell,entry.projection);
     manifestations.push({id:entry.spell,system:'arcane',stage:entry.stage,kind:entry.projection.mode});
     continue;
    }
    if(record(entry)&&entry.system==='godhood'&&['Developed','Evolved'].includes(entry.stage)){
     if(!allowed(entry,['system','stage','design','foundation'])||!record(entry.design)||Object.hasOwn(entry,'foundation')!==(entry.stage==='Evolved')||entry.stage==='Evolved'&&!validId(entry.foundation))throw Error('invalid retrospective divine edict');
     const edict=developHistoricalEdict(s,id,entry.stage==='Developed'?'design':'application',entry.design,entry.foundation);
     manifestations.push({id:edict,system:'godhood',stage:entry.stage,...(entry.foundation?{application:entry.design.id}:{})});
     continue;
    }
    if(record(entry)&&entry.system==='transmutation'&&['Developed','Evolved'].includes(entry.stage)){
     if(!allowed(entry,['system','stage','design'])||!record(entry.design)||Object.hasOwn(entry.design,'evolves')!==(entry.stage==='Evolved'))throw Error('invalid retrospective Genesis manifestation');
     const form=developHistoricalGenesisForm(s,id,entry.design);
     manifestations.push({id:form,system:'transmutation',stage:entry.stage});
     continue;
    }
    if(record(entry)&&entry.system==='soul'&&entry.kind==='chorus'){
     if(!allowed(entry,['system','stage','kind','design'])||!['Developed','Evolved'].includes(entry.stage)||!record(entry.design))throw Error('invalid retrospective Soul chorus');
     const chorus=developHistoricalChorus(s,id,entry.design,entry.stage==='Evolved');
     manifestations.push({id:chorus,system:'soul',stage:entry.stage,kind:entry.kind,...(entry.stage==='Evolved'?{application:entry.design.application.id}:{})});
     continue;
    }
    if(record(entry)&&entry.system==='soul'&&['Developed','Evolved'].includes(entry.stage)){
     if(!allowed(entry,['system','stage','method','design'])||!validId(entry.method)||!record(entry.design)||Object.hasOwn(entry.design,'mode')!==(entry.stage==='Evolved')||entry.stage==='Evolved'&&entry.design.mode!=='embodied')throw Error('invalid retrospective Soul vessel');
     const method=developHistoricalSoulVessel(s,id,entry.method,entry.design);
     manifestations.push({id:method,system:'soul',stage:entry.stage});
     continue;
    }
    if(record(entry)&&entry.system==='dimensional'&&entry.kind==='spatial-mark'){
     if(!allowed(entry,['system','stage','kind','design','foundation'])||!['Developed','Evolved'].includes(entry.stage)||!record(entry.design)||Object.hasOwn(entry,'foundation')!==(entry.stage==='Evolved')||entry.stage==='Evolved'&&!validId(entry.foundation))throw Error('invalid retrospective spatial mark');
     const mark=developHistoricalSpatialMark(s,id,entry.design,entry.foundation);
     manifestations.push({id:mark,system:'dimensional',stage:entry.stage,kind:entry.kind,...(entry.foundation?{application:entry.design.id}:{})});
     continue;
    }
    if(record(entry)&&entry.system==='dimensional'&&['Developed','Evolved'].includes(entry.stage)){
     if(!allowed(entry,['system','stage','design'])||!record(entry.design)||entry.design.mode!==(entry.stage==='Evolved'?'interior':'mobile'))throw Error('invalid retrospective pocket manifestation');
     developHistoricalPocketForm(s,id,entry.design);
     manifestations.push({id:s.dimensional[id].pocket,system:'dimensional',stage:entry.stage,method:entry.design.method});
     continue;
    }
    if(record(entry)&&entry.system==='arcane'&&['Developed','Evolved'].includes(entry.stage)){
     if(!allowed(entry,['system','stage','spell','kind','expression'])||!validId(entry.spell)||entry.stage==='Developed'&&!['develop-application','inscribe-world-layer'].includes(entry.kind)||entry.stage==='Evolved'&&!['evolve-world-horizon','evolve-release','evolve-domain'].includes(entry.kind))throw Error('invalid retrospective Arcane expression');
     developHistoricalArcaneExpression(s,id,entry.spell,entry.kind,entry.expression);
     manifestations.push({id:entry.spell,system:'arcane',stage:entry.stage,kind:entry.kind,expression:structuredClone(entry.expression)});
     continue;
    }
    if(record(entry)&&entry.system==='arcane'&&entry.stage==='Mature'){
     if(!allowed(entry,['system','stage','spell','expression'])||!validId(entry.spell))throw Error('invalid retrospective Arcane maturation');
     matureHistoricalArcane(s,id,entry.spell,entry.expression);
     manifestations.push({id:entry.spell,system:'arcane',stage:entry.stage,expression:structuredClone(entry.expression)});
     continue;
    }
    if(record(entry)&&entry.system!==undefined&&entry.system!=='martial'){
     const projection=entry.system==='arcane'&&entry.stage==='Mastered'&&Object.hasOwn(entry,'projection');
     if(!allowed(entry,projection?['system','design','stage','projection']:['system','design','stage'])||!record(entry.design))throw Error('invalid retrospective personal design');
     const system=entry.system,design=entry.design;
     // An intellectual foundation is not an activated manifestation. The
     // existing designers own grammar, witnessed source applications and
     // required permissions; only Arcane spell and Runic pattern mastery
     // can be established as personal attainment without a live proof.
     const designers={arcane:originalFormulaPlan,runic:originalRunicPlan,soul:originalSoulMethodPlan,dimensional:originalSpatialMethodPlan,transmutation:originalGenesisMethodPlan,covenant:originalCovenantMethodPlan,mysticism:originalMysticMethodPlan,godhood:originalDivineMethodPlan};
     if(!Object.hasOwn(designers,system)||!['Foundation','Mastered'].includes(entry.stage)||entry.stage==='Mastered'&&!['arcane','runic'].includes(system)||['soul','dimensional','transmutation','runic'].includes(system)&&design.personal!==true)throw Error('invalid retrospective personal design stage');
     const plan=designers[system](s,id,design);
     if(!plan)throw Error('invalid retrospective native design');
     Object.assign(s,plan.state);
     if(entry.stage==='Mastered'&&system==='arcane'){
      const m=s.arcane[id],v=historicalArcane(s,id,{circle:m.circle,learnedSpells:[plan.id]});
      m.study=numbers(m.study,v.study);m.spells=learned(m.spells,v.spells);
      if(projection)historicalProjection(s,id,plan.id,entry.projection);
     }else if(entry.stage==='Mastered'&&system==='runic'){
      const m=s.runic[id],v=historicalRunic(s,id,{order:m.order,learnedPatterns:[plan.id]},world,p.fact);
      m.study=numbers(m.study,v.study);m.patterns=numbers(m.patterns,v.patterns);
     }
     manifestations.push({id:plan.id,system,stage:entry.stage,...(projection?{kind:entry.projection.mode}:{})});
     continue;
    }
    if(!allowed(entry,['system','design','technique','stage'])||!['Foundation','Emerging','Stabilised','Developed','Mature'].includes(entry.stage)||!!entry.design===!!entry.technique)throw Error('invalid retrospective manifestation plan');
    let k=entry.technique;
    if(entry.design){
     // Use the actual original-technique designer and native registry.
     // No conceptual combination or evolved form without its real witness.
     const advanced=['concept','fusion','application'].includes(entry.design.manifestation)||!!entry.design.bodyForm?.evolves;
     if(!['blade','body','concept','fusion','application'].includes(entry.design.manifestation)||advanced&&entry.stage!=='Foundation')throw Error('unsupported retrospective manifestation form');
     const plan=originalTechniquePlan(s,id,entry.design);
     if(!plan)throw Error('invalid retrospective manifestation design');
     Object.assign(s,plan.state);k=plan.id;
    }
    const m=s.martial?.[id],l=s.martialLaws?.[m?.law],method=s.martialTechniques?.[k];
    if(!m?.awake||!l?.refinementLaw||method?.personalBlade!==id||!s.actors[id].knowledge.includes(method.knowledge)||bladeExpressions(m).some(b=>bladeOccupied(s,id,b)))throw Error('invalid retrospective personal manifestation');
    if(entry.stage==='Foundation'){
     // Native designers already require actual mature-parent witnesses for
     // advanced expressions. Author their design, not the new live proof.
     if(m.depth?.techniques[k]?.proven)throw Error('cannot regress a proven manifestation');
     manifestations.push({id:k,stage:entry.stage});continue;
    }
    if(method.bladeConcept||method.bodyForm?.evolves)throw Error('advanced manifestation requires native proof');
    const v=m.depth.techniques[k]??={practice:method.benchmark,proven:true};
    v.practice=method.benchmark;v.proven=true;
    const requested=['Emerging','Stabilised','Developed','Mature'].indexOf(entry.stage),existing=v.bladeDevelopment==='mature'?3:v.bladeDevelopment==='developed'?2:v.bladeRefined?1:0;
    if(requested<existing||requested>=1&&!Object.entries(m.depth.refined).some(([key,n])=>n>=l.depth.refinement[key])||requested>=2&&!m.mc01.embodiment?.includes('external')||requested>=3&&!m.mc01.embodiment?.includes('intent'))throw Error('invalid retrospective manifestation maturity');
    if(requested>=1)v.bladeRefined=true;
    if(requested>=2)v.bladeDevelopment=requested===3?'mature':'developed';
    manifestations.push({id:k,stage:entry.stage});
   }
  }
  return manifestations;
}

// Translate a previously documented personal art into a missing native
// form. Require the actor's own historical design, never a borrowed,
// evolved or live-only technique. Keep every existing motion and reserve.
function priorExpression(s,id,x,world,principal){
 if(!record(x)||Object.keys(x).some(k=>!['source','stage','design'].includes(k))||!validId(x.source)||
    !record(x.design)||!['body','blade'].includes(x.design.manifestation)||x.design.bodyForm?.evolves||
    !['Emerging','Stabilised','Developed','Mature'].includes(x.stage))throw Error('invalid native expression');
 const a=s.actors[id],m=s.martial?.[id],forms=manifestationForms(personalManifestations(s,id));
 const art=forms.find(z=>z.discipline==='martial'&&z.foundation.form==='personal'&&z.foundation.id===x.source);
 if(!s.embodiedAscension||!gmNativePractitioner(s,id,principal)||restrictedTitle(s,id)||!m?.awake||
    a.combatCoordinates||a.combatHold?.until>s.time||!art?.mastered?.length||
    !['developing','mature','true'].includes(art.maturity)||x.stage==='Mature'&&art.maturity==='developing'||
    art.retiredBy||art.sacrificedFor||art.passedOn||art.dismissed||art.usurped||art.suppressed||
    Object.values(s.martialTechniques??{}).some(t=>t.personalBlade===id)||
    !Object.values(s.history).some(h=>h.result.world?.personalArts?.some(r=>r.owner===id&&r.id===x.source&&r.design)))
   throw Error('unavailable native expression');
 const row=world.personalPursuits[id];
 const plan={fact:row.fact,native:{martial:true},manifestations:[{system:'martial',stage:x.stage,design:x.design}]};
 const [form]=historicalManifestations(s,id,plan,world,true);
 row.expression={source:x.source,...form};
}

// An older campaign can have a complete native record and no personal
// repertoire. Fill only gaps reported by the same private brief the GM sees.
function recordPriorPractice(s,plans,world,principal){
 if(!record(plans)||!Object.keys(plans).length)throw Error('missing prior practice');
 world.priorPractice={};
 for(const [id,p] of Object.entries(plans)){
  const a=s.actors[id],f=s.world.facts[p?.fact];
  if(!validId(id)||!gmNativePractitioner(s,id,principal)||!a.living?.health.hp||s.lifecycles?.[id]?.death||
     a.combatCoordinates||a.combatHold?.until>s.time||a.possession||absentBody(a)||
     !record(p)||Object.keys(p).some(k=>!['fact','personalArts','manifestations'].includes(k))||
     !world.registered.facts.includes(p.fact)||f?.kind!=='fact'||f.discovery!=='narrative'||
     !s.world.entities[f.entityId]?.links.some(l=>l.kind==='actor'&&l.id===id))throw Error('invalid prior practice owner');
  const review=npcManifestationContext(s,id,principal).manifestationReview??[];
  const systems=[...new Set([...(p.personalArts??[]).map(x=>x.discipline),...(p.manifestations??[]).map(x=>x.system??'martial')])];
  if(!systems.length||systems.some(k=>!review.some(x=>x.discipline===k))||
     Object.values(s.history).some(h=>h.result.world?.priorPractice?.[id]?.systems.some(k=>systems.includes(k)))||
     personalManifestations(s,id).some(x=>systems.includes(x.discipline))||
     p.manifestations?.some(x=>x.technique||x.foundation||x.stage==='Evolved'))throw Error('prior practice requires an undocumented discipline');
  const prior={...p,native:Object.fromEntries(systems.map(k=>[k,true]))};
  if(!a.knowledge.includes(p.fact))a.knowledge.push(p.fact);
  const manifestations=historicalManifestations(s,id,prior,world,true);
  world.priorPractice[id]={fact:p.fact,systems,...(manifestations.length?{manifestations}:{})};
  if(p.personalArts!==undefined)(world.personalArts??=[]).push(...prepareHistoricalArts(s,id,prior,principal));
 }
}

// Only an actual biography or anchored absence can carry prior practice.
// Check the underlying native operation, without throwing dice or spending
// anything. The first live use still needs a new quote at the point of use.
function requiresOpponent({composition:c}){
 return !!c&&(c.opponent==='$opponent'||Object.values(c).some(x=>x?.opponent==='$opponent'));
}
function prepareHistoricalArts(s,a,p,principal){
 if(!s.embodiedAscension||!gmNativePractitioner(s,a,principal)||!Array.isArray(p.personalArts)||
    !p.personalArts.length||p.personalArts.length>8)throw Error('invalid historical personal repertoire');
 return p.personalArts.map(input=>{
  const {opponent,...entry}=input;
  const x=historicalArt(a,entry,hash),key=x.discipline;
  if(!s[trainingOwners[key]]?.[a]||!p.from&&!Object.hasOwn(p.native??{},key))throw Error('personal biography requires native attainment');
  if(!x.design){
   if(!p.from||opponent!==undefined)throw Error('historical development needs existing practitioner');
   return x;
  }
  // Check each underlying motion in isolation. Its conditional timing,
  // combinations and mastery still apply when the NPC actually performs it.
  for(const {when,...response} of x.design.responses){
   if(response.invoke&&s.targets[response.invoke]?.context?.manifestation)throw Error('historical art cannot borrow another foundation');
   const design={name:x.design.name,principle:x.design.principle,responses:[response],...(requiresOpponent(response)?{opponent}:{})};
   // Check a partner-dependent motion at arm's reach if the scene has no
   // positions. This is a preview only. Never relocate a live participant.
   const actor=s.actors[a],partner=s.actors[design.opponent];
   let preview=s;
   if(design.opponent&&partner?.agency&&partner.location===actor.location&&!actor.combatCoordinates&&!partner.combatCoordinates){
    const at=(v,x)=>({...v,combatCoordinates:{location:v.location,x,y:0}});
    preview={...s,actors:{...s.actors,[a]:at(actor,0),[design.opponent]:at(partner,1)}};
   }
   const plan=preparePersonalArt(preview,a,principal,key,design);
   if(plan?.ready)continue;
   // Prior practice may predate today's depleted reserve. Re-quote against
   // the actual practitioner's ceiling on a read-only copy. A technique
   // that still fails any native gate cannot enter their biography.
   let reserve;
   if(key==='soul'&&plan?.reason==='soul-units')reserve={su:soulView(s,a).soul.capacity};
   if(key==='martial'&&plan?.reason==='vital-force')reserve={vital:martialCapacity(s,a)};
   if(key==='dimensional'&&plan?.reason==='spatial-resonance')reserve={sru:dimensionalView(s,a).dimensional.resonance.capacity};
   if(key==='transmutation'&&['genesis-charge','metabolic-reserve'].includes(plan?.reason)){
    const v=transmutationView(s,a).transmutation;
    reserve={gcu:v.charge.capacity,metabolic:v.metabolic.capacity};
   }
   if(reserve){
    const field=trainingOwners[key],rested={...preview,[field]:{...s[field],[a]:{...s[field][a],...reserve}}};
    if(preparePersonalArt(rested,a,principal,key,design)?.ready)continue;
   }
   // Earlier shared practice is not a present grant. Keep only an exact
   // actor-bound working under an established pact or sacred relationship.
   const t=s.targets[response.invoke];
   if(t&&t.location===actor.location&&registeredNpcNativeAction(s,a,'attempt',t)&&
      t.context.requiresKnowledge.every(k=>actor.knowledge.includes(k))){
    const pact=s.covenantPacts?.[t.covenantUse?.pact],m=s.covenant?.[a],rite=s.mysticism?.[a];
    if(key==='covenant'&&pact?.initiator===a&&m.harmony&&pact.law===m.law&&
       s.covenantPacts[m.harmony]?.spirit===pact.spirit&&actor.knowledge.includes(pact.fact)&&
       Object.keys(t.covenantUse).every(k=>['law','pact'].includes(k)))continue;
    if(key==='mysticism'&&rite.manifestation&&t.mysticismUse?.site===rite.site&&t.mysticismUse.mode==='manifestation'&&
       Object.keys(t.mysticismUse).every(k=>['law','site','mode'].includes(k)))continue;
   }
   throw Error('unavailable historical manifestation response');
  }
  return x;
 });
}

// A player who started without a discipline missed the opening draw.
// Only the first later enrolment can supply it. Never retry an ordinary
// outcome or let a new pool in this request select its own beneficiaries.
function firstPlayerInheritance(before,state,key,id){
 const a=before.actors[id],pool='continental-'+key;
 if(key==='godhood'||!a||a.agency||a.controller==='world'||a.living?.origin!=='mortal'||!state[trainingOwners[key]]?.[id]||
    !before.inheritancePools?.[pool]||state.inheritanceDraws?.[id]||
    Object.values(trainingOwners).some(k=>before[k]?.[id]))return;
 generateInitialInheritance(state,id,[pool]);
}
function deferredPlayerInheritance(before,state,inputs){
 for(const key of Object.keys(trainingOwners))for(const id of Object.keys(inputs[key+'Enroll']??{})){
  firstPlayerInheritance(before,state,key,id);
 }
}
function resolveGM(s,q,principal,reject,unpublished=false,currentOnly=false){
 const reflection=q.intent==='persona-reflect';
 if(reflection?(!authorized(s,principal,q.actorId)||s.actors[q.actorId].agency):!gmAuthorized(s,principal))return reject('unauthorized');
 if(Object.keys(q).some(k=>!['requestId','campaignId','expectedRevision','rulesVersion','intent','inputs',...(reflection?['actorId']:[])].includes(k))||!uint(q.expectedRevision)||!record(q.inputs))return reject('request');
 if(q.campaignId!==s.campaignId||q.rulesVersion!==s.rulesVersion)return reject('scope');
 let fingerprint;try{fingerprint=hash([principal,reflection?q.actorId:'gm',q.campaignId,q.expectedRevision,q.intent,q.rulesVersion,q.inputs]);}catch{return reject('request');}
 const old=Object.hasOwn(s.history,q.requestId)?s.history[q.requestId]:null;
 if(old)return old.fingerprint===fingerprint?{state:s,result:old.result}:reject('conflict');
 if(q.expectedRevision!==s.revision)return reject('revision');
 if(reflection&&deceased(s,q.actorId))return reject('deceased');
 if(s.revision===Number.MAX_SAFE_INTEGER)return reject('overflow');
 // Refuse superseded definitions before applying registration or historical
 // training. A current world never temporarily executes an obsolete law.
 if(q.intent==='gm-register'&&currentOnly&&retiredNativeLaw(q.inputs))return reject('legacy-native-law');
 if(q.intent==='gm-register'&&currentOnly&&invalidCurrentPotential(q.inputs.actors))return reject('invalid-native-aptitude');
 if(q.intent==='gm-register'&&currentOnly&&!unpublished&&Object.values(q.inputs.targets??{}).some(needsSkill))return reject('skill-required');
 // Enrollment can add aptitude groups after the incoming actor definitions
 // have passed inspection. Check the actual registered result before any
 // historical practice or direct attainment may use it. The same law
 // applies to an unpublished genesis; historical compatibility stays local.
 const register=(state,inputs)=>{
  const world=applyRegistration(state,inputs),reason=currentOnly?currentRulesReason(state):null;
  if(reason)throw Error(reason);
  return world;
 };
 try{
  let n=unpublished?s:actionDraft(s,q.requestId);n.revision++;
  let world;
  if(q.intent==='gm-populate'){const p=populationInputs(n,q.inputs);world=applyRegistration(n,p.batch);Object.assign(n.populationOrigins??={},p.records);world.population=Object.keys(p.records);for(const [child,origin] of Object.entries(p.records))if(origin.plan){const k=n.kinship[child];for(const parent of k.parents)if(!n.actors[parent].knowledge.includes(k.fact))n.actors[parent].knowledge.push(k.fact);}}
  else if(q.intent==='gm-expand')world=expandSettlement(n,q.inputs,applyRegistration);
  else if(q.intent==='gm-register'&&Object.hasOwn(q.inputs,'architecture')){
   if(unpublished||Object.keys(q.inputs).length!==1)throw Error('separate site plan required');
   world=registerArchitecture(n,q.inputs.architecture,register,hash);
  }
  else if(q.intent==='gm-register'&&Object.hasOwn(q.inputs,'reconcileReadiness')){
   if(unpublished||Object.keys(q.inputs).length!==1)throw Error('readiness correction requires a separate GM action');
   world=reconcileReadiness(n,q.inputs.reconcileReadiness);
  }
  else if(q.intent==='gm-register'&&Object.hasOwn(q.inputs,'personalPursuits')){
   if(unpublished||Object.keys(q.inputs).length!==1)throw Error('private pursuits only');
   world=authoredPursuits(n,q.inputs.personalPursuits,register);
   const plans={};
   for(const [id,p] of Object.entries(q.inputs.personalPursuits)){
    if(p.practice)plans[id]={...p.practice,fact:world.personalPursuits[id].fact};
    if(Object.hasOwn(p,'expression'))priorExpression(n,id,p.expression,world,principal);
   }
   if(Object.keys(plans).length)recordPriorPractice(n,plans,world,principal);
  }else if(q.intent==='gm-register'&&Object.hasOwn(q.inputs,'spiritLineages')){
   if(Object.keys(q.inputs).length!==1)throw Error('spirit lineage requires a separate biography');
   world={registered:{facts:[],targets:[]},spiritLineages:registerSpiritLineages(n,q.inputs.spiritLineages)};
  }else if(q.intent==='gm-register'&&Object.hasOwn(q.inputs,'priorInscriptions')){
   const {priorInscriptions:plans,...inputs}=q.inputs;
   world=register(n,inputs);world.priorInscriptions=recordPriorInscriptions(n,plans,world,inputs);
  }else if(q.intent==='gm-register'&&Object.hasOwn(q.inputs,'companyPractice')){
   if(Object.keys(q.inputs).length!==1)throw Error('company practice is separate');
   world=registerCompanyPractice(n,q.inputs.companyPractice,register,developNpcDisposition);
  }else if(q.intent==='gm-register'&&Object.hasOwn(q.inputs,'priorExpertise')){
   const {priorExpertise:plans,...inputs}=q.inputs;
   expertiseRegistration(inputs);
   world=register(n,inputs);
   world.priorExpertise=priorExpertise(n,plans,world,
    records=>applyHistoricalAttainment(n,records,world,new Set(Object.keys(s.actors)),false,true,unpublished));
  }else if(q.intent==='gm-register'&&Object.hasOwn(q.inputs,'priorPractice')){
   const {priorPractice,facts,...extra}=q.inputs;
   if(unpublished||Object.keys(extra).length)throw Error('prior practice only accepts private facts');
   world=register(n,{facts});recordPriorPractice(n,priorPractice,world,principal);
  }else if(q.intent==='gm-register'&&Object.hasOwn(q.inputs,'beastHistory')){
   const {beastHistory,...inputs}=q.inputs;
   if(Object.keys(inputs).some(k=>k!=='facts'))throw Error('beast history only accepts private facts');
   world=register(n,inputs);world.beastHistory=applyBeastHistory(n,beastHistory,q.requestId);
  }else if(q.intent==='gm-register'&&Object.hasOwn(q.inputs,'npcDevelopment')){
   const {npcDevelopment,...inputs}=q.inputs;
   if(unpublished||Object.keys(inputs).some(k=>!['facts','entities'].includes(k)))throw Error('invalid NPC development registration');
   world=register(n,inputs);world.npcDevelopment=applyNpcDevelopment(s,n,npcDevelopment,world);
  }else if(q.intent==='gm-register'&&Object.hasOwn(q.inputs,'historicalTraining')){
   const {historicalTraining,...inputs}=q.inputs,existingActors=new Set(Object.keys(s.actors));world=register(n,inputs);validate(n);
   const trained=applyHistoricalTraining(existingActors,n,historicalTraining,world,principal);n=trained.state;world.historicalTraining=trained.records;
  }else if(q.intent==='gm-register'&&Object.hasOwn(q.inputs,'historicalAttainment')){
   const {historicalAttainment,...inputs}=q.inputs,existingActors=new Set(Object.keys(s.actors));
   world=register(n,inputs);world.historicalAttainment=applyHistoricalAttainment(n,historicalAttainment,world,existingActors,false,false,unpublished);
  }else world=reflection?reflect(n,q.actorId,q.inputs):q.intent==='gm-register'?register(n,q.inputs):applyReveal(n,q.inputs);
  if(!unpublished&&q.intent==='gm-register')deferredPlayerInheritance(s,n,q.inputs);
  const invalid=currentOnly?currentRulesReason(n):null;if(invalid)return reject(invalid);
  if(world.historicalAttainment||world.npcDevelopment||world.priorExpertise){
   const declarations=q.inputs.historicalAttainment??q.inputs.npcDevelopment??q.inputs.priorExpertise;
   for(const [actorId,p] of Object.entries(declarations))if(Object.hasOwn(p,'personalArts')){
    const entries=prepareHistoricalArts(n,actorId,p,principal);
    (world.personalArts??=[]).push(...entries);
   }
  }
  const result={status:'committed',revision:n.revision,elapsed:0,world};
  n.history[q.requestId]={fingerprint,result};
  if(!unpublished){
   validate(n);
   if(currentOnly&&q.intent==='gm-register'&&interpretationOnly(n,world.registered.targets))return reject('interpretation-only');
  }
  return {state:n,result};
 }catch(e){if(unpublished)throw e;if(currentOnly&&['legacy-embodiment','legacy-native-law','invalid-native-aptitude'].includes(e.message))return reject(e.message);return {state:s,result:{status:'rejected',reason:'world-definition',detail:e.message}};}
}
// Internal fresh-world authoring only: the constructor exclusively owns this
// unpublished state and discards it on any error. Preserve ordinary request
// checks, registration laws and receipt identities; validate before actual
// actions and once at publication. Never expose this path through a gateway.
export function resolveGenesisDefinition(s,q,principal){
 if(!record(q)||!validId(q.requestId)||!['gm-register','gm-reveal'].includes(q.intent)||!gmAuthorized(s,principal))throw Error('invalid genesis definition');
 const obsolete=currentRulesReason(s);if(obsolete)throw Error(obsolete);
 const out=resolveGM(s,q,principal,reason=>{throw Error('genesis definition: '+reason);},true,true);
 if(out.result.status!=='committed')throw Error('genesis definition rejected');
 return out;
}
export function worldView(s,principal,actorId){validate(s);return registryView(s,principal,actorId);}
// A pure feasibility planner shared by player actions and independent NPC selection.
// A link can move one body along an already registered ordinary route.
// The caller supplies neither an action nor its costs. Plan the body with
// its real health, reserves, current position and knowledge before rolling.
function linkedMotion(s,q,t,principal){
 const c=t.context,x=c.manifestationLink,body=s.targets[x.offer].context.actorId;
 const corridor=s.targets[x.route],person=s.actors[body],p=person.combatCoordinates;
 if(!p||p.location!==t.location||activeControl(s,body)||activeJudicialCustody(s,body)||
    corridor.combat?.kind!=='reposition'||corridor.context?.manifestationLink)return null;
 if(!corridor.context.requiresKnowledge.every(k=>s.actors[q.actorId].knowledge.includes(k)))return null;
 const request={actorId:body,targetId:x.route,intent:'attempt'};
 const plan=planAction(s,request,principal);
 if(plan.reason||plan.combat?.kind!=='reposition'||plan.action.seconds>c.seconds||
    plan.action.cost>person.mana-(body===q.actorId?c.cost:0))return null;
 return {body,request,plan};
}
function applyLinkedMotion(n,{body,request,plan}){
 const actor=n.actors[body],manaCost=plan.action.cost,staminaCost=plan.exertion.cost;
 actor.mana-=manaCost;
 if(staminaCost)actor.living.health.stamina-=staminaCost;
 n.targets[request.targetId].progress++;
 applyContext(n,request,plan.context,true);
 return {body,manaCost,staminaCost,movement:applyReposition(n,request,plan.combat,true)};
}
function applyManifestationChoice(n,q,context,result,interrupted){
 const t=n.targets[q.targetId],c=t.context,x=c.manifestationLink;
 if(!interrupted&&(x.kind==='possess'&&result.success||x.takeover===true&&!result.success))startPossession(n,q,x,result);
 if(context.linkedMotion&&!interrupted&&result.success===(x.kind==='compel')){
  result.possession=applyLinkedMotion(n,context.linkedMotion);
 }
 if(!result.success)return;
 const receipt=context.manifestationLink.result;
 if(x.kind==='summon'){
  applyRegistration(n,{actors:{[x.to]:manifestationBody(t,n.time)},lifecycles:{[x.to]:{ageSeconds:0}}});
 }else if(x.kind==='dismiss'||x.kind==='recall'){
  const source=n.targets[x.offer],id=source.context.manifestationLink.to,actor=n.actors[id];
  actor.location=x.kind==='dismiss'?hiddenSite(context.manifestationLink.bodyId):source.location;
  delete actor.combatCoordinates;
  delete actor.combatGuard;
  clearGroupMovement(n,id);
 }
 result.manifestationLink=receipt;
}
// One move owns the whole trip. A ride needs its own named permission.
// The client supplies neither a price nor an exemption from route law.
function evacuationInput(q){
 const x=q.inputs?.evacuate;
 return q.intent==='move'&&record(q.inputs)&&
  (Object.keys(q.inputs).length===1||Object.keys(q.inputs).length===2&&validId(q.inputs.mount))&&
  record(x)&&Object.keys(x).length===2&&validId(x.patient)&&validId(x.agreement);
}
// A portable dose keeps its ordinary timing, inventory and potency.
// The treatment grant identifies one recipient. A carry alone grants none.
function fieldAidInput(q){
 const x=q.inputs?.fieldAid;
 return q.intent==='treat'&&record(q.inputs)&&Object.keys(q.inputs).length===1&&
  record(x)&&Object.keys(x).length===2&&validId(x.patient)&&validId(x.agreement);
}
function planFieldAid(s,q,t,principal,remaining){
 if(!s.embodiedAscension||!fieldAidInput(q))return {reason:'field-aid-unavailable'};
 const {patient,agreement}=q.inputs.fieldAid,id=q.actorId,actor=s.actors[id];
 const grant=fieldAidAgreement(s,id,patient,agreement,q.targetId,remaining);
 if(!grant)return {reason:'field-aid-agreement'};
 if(!withinContact(s,id,patient)||!canWitnessParty(s,id))return {reason:'field-aid-reach'};
 if(absentBody(s.actors[patient])||activeControl(s,patient)||activeRecovery(s,id)||activeSurrender(s,id)||
    feralRush(s,id)||actor.living.health.injuries.some(i=>i.blocks?.some(k=>k==='grip'||k==='exertion')))
  return {reason:'field-aid-unavailable'};
 return prepareCare(s,actor,t,q,principal,grant);
}
function fieldAidOptions(s,actorId,principal){
 const out=[];
 for(const {patient,agreement,medicine:targetId} of fieldAidPartners(s,actorId)){
  const inputs={fieldAid:{patient,agreement}},intent='treat';
  const p=planAction(s,{actorId,targetId,intent,inputs},principal);
  if(p.reason)continue;
  out.push({targetId,intent,inputs,seconds:p.action.seconds,expenditure:combatExpenditure(p),
   medicine:p.care.medicine.item,patient,urgency:casualtyUrgency(s,patient)});
 }
 return out.sort((a,b)=>acuity[b.urgency]-acuity[a.urgency]);
}
const liftSeconds=3;
function prepareEvacuation(s,q,t,travel,gateTravel,remaining){
 const {patient,agreement}=q.inputs.evacuate,id=q.actorId,carrier=s.actors[id],ally=s.actors[patient];
 const {mount,journey,covenantPassage,sacredTraversal}=travel;
 const explicit=!!(mount||journey||gateTravel||t.travel.rift||covenantPassage||sacredTraversal);
 if(!evacuationAgreement(s,id,patient,agreement,q.targetId,{explicit}))return {reason:'evacuation-agreement'};
 if(!withinContact(s,id,patient)||!canWitnessParty(s,id))return {reason:'evacuation-reach'};
 const h=carrier.living.health;
 if(!Number.isSafeInteger(h.stamina)||h.injuries.some(i=>i.blocks?.some(k=>['grip','walk','movement','exertion'].includes(k)))||
    activeRecovery(s,id)||activeControl(s,patient)||activeSurrender(s,id)||activeSurrender(s,patient)||
    absentBody(ally))return {reason:'evacuation-unavailable'};
 // Carrying replaces locomotion. It cannot confer membership or a personal right of entry.
 if(!knownLocalRoute(s,id,q.targetId)||travel.to===carrier.location||
    t.travel.natural?.includes('compact-frame')&&!naturalCapabilities(ally.living,s).includes('compact-frame')||
    prepareTreatyAccess(s,t,patient)?.reason||prepareMartialAccess(s,t,patient)?.reason||
    prepareKinship(s,t,patient)?.reason||prepareAffiliation(s,t,patient)?.reason||
    mobileArtifact(s,patient)||mobileArtifact(s,id)||!spatialTravelAllowed(s,patient,ally.location,travel.to)||
    otherworldBarrier(s,{actorId:patient,targetId:q.targetId,intent:'move'},t)||
    unpersonified(ally)&&!scopeContains(s,ally.wildlife.region,travel.to))return {reason:'evacuation-route'};
 // A collapse cannot be used to carry a captive out of legal custody.
 if(Object.values(s.justiceCases??{}).some(c=>c.suspect===patient&&c.custody&&!c.custody.departure&&
    c.custody.location===ally.location&&c.custody.until>s.time))return {reason:'judicial-custody'};
 if(mount){
  const beast=mount.beast,animal=s.actors[beast];
  if(!withinContact(s,id,beast)||absentBody(animal)||activeControl(s,beast)||activeSurrender(s,beast)||
     activeRecovery(s,beast)||!custodyRouteAllowed(s,beast,q.targetId)||
     otherworldBarrier(s,{actorId:beast,targetId:q.targetId,intent:'move'},t)||
     prepareTreatyAccess(s,t,beast)?.reason||prepareMartialAccess(s,t,beast)?.reason||
     prepareKinship(s,t,beast)?.reason||prepareAffiliation(s,t,beast)?.reason)return {reason:'mount-route'};
 }
 if(journey){
  const provisioned=prepareEvacuationJourney(s,id,patient,t,journey,mount);
  if(provisioned.reason)return provisioned;
  travel={...travel,journey:provisioned};
 }
 // The rider lifts the patient. Only the mount bears the combined baggage on the road.
 const inspection=travel.inspectionSeconds??0;
 const load=mount?evacuationLoad(s,id,patient,0,liftSeconds):
  evacuationLoad(s,id,patient,travel.action.seconds-inspection,liftSeconds+inspection);
 if(load.reason)return load;
 const seconds=travel.action.seconds+load.extraSeconds+liftSeconds;
 // Both bodies cross a spatial threshold. The carrier supplies the mana.
 const cost=travel.action.cost*(t.travel.rift||gateTravel?2:1);
 if(!Number.isSafeInteger(seconds)||!Number.isSafeInteger(cost))return {reason:'overflow'};
 const duration=remaining??seconds;
 if(covenantPassage){
  const paired=prepareCovenantPassage(s,id,q.targetId,t,duration,2);
  if(!paired)return {reason:'covenant-passage-unavailable'};
  travel={...travel,covenantPassage:paired.covenantPassage};
 }
 if(sacredTraversal&&s.mysticism[sacredTraversal.source??id].manifestation.until-s.time<duration)
  return {reason:'manifestation-expiring'};
 const {bodyKg,frame,capacityKg,unknownUnits,extraSeconds,stamina}=load;
 const clinic=evacuationClinic(s,id,patient,agreement,q.targetId);
 return {...travel,action:{...travel.action,seconds,cost},
  evacuation:{patient,agreement,...(t.travel.rift?{rift:t.travel.rift}:{}),bodyKg,frame,capacityKg,unknownUnits,extraSeconds,stamina,liftSeconds,...(clinic?{clinic}:{})}};
}
function rescueInputs(s,id,patient,agreement,targetId,route){
 const evacuate={patient,agreement};
 const rides=route?evacuationMounts(s,id,patient,agreement,targetId):[];
 return [...rides.map(mount=>({evacuate,mount})),{evacuate}];
}
function evacuationOptions(s,actorId,principal){
 const out=[];
 for(const {patient,agreement,route} of evacuationPartners(s,actorId)){
  for(const targetId of route?[route]:Object.keys(s.targets)){
   if(!knownLocalRoute(s,actorId,targetId))continue;
   for(const inputs of rescueInputs(s,actorId,patient,agreement,targetId,route)){
    const p=planAction(s,{actorId,targetId,intent:'move',inputs},principal);
    if(p.reason)continue;
    const {to,evacuation,journey,mount,sacredTraversal,covenantPassage}=p.travel;
    out.push({targetId,intent:'move',inputs,to,seconds:p.action.seconds,expenditure:combatExpenditure(p),evacuation,urgency:casualtyUrgency(s,patient),
     ...(journey?{journey:{supplies:journey.supplies,fatigue:journey.fatigue,exposure:journey.exposure,
      passengerExposure:journey.passenger.exposure,sheltered:journey.sheltered}}:{}),
     ...(mount?{mount:{beast:mount.beast,cost:mount.cost,cargo:mount.cargo,
      ...(mount.leg?{stamina:mount.leg.fatigue,exposure:mount.leg.exposure}:{})}}:{}),
     ...(p.gateTravel?{gate:{fee:p.gateTravel.fee,travellers:p.gateTravel.travellers}}:{}),
     ...(covenantPassage?{covenantPassage}:{}),...(sacredTraversal?{sacredTraversal}:{})});
   }
  }
 }
 return out.sort((a,b)=>acuity[b.urgency]-acuity[a.urgency]);
}
function planAction(s,q,principal,remaining,direction,combining=false,committedCombination){
 const fail=reason=>({reason});
 const waiting=q.intent==='wait',waitSeconds=waiting?waitDuration(q):null,longPeriod=waiting&&waitSeconds>3600;
 const challengeIntent=['demonstrate','awaken'].includes(q.intent),careIntent=['rest','treat','eat'].includes(q.intent),socialIntent=['interact','request-care'].includes(q.intent),moveIntent=q.intent==='move',enterpriseIntent=q.intent==='enterprise',professionIntent=['work','qualify','apprentice'].includes(q.intent),contextIntent=q.intent==='attempt',goodsIntent=['craft','buy','sell','gather','appraise','equip','unequip','repair','commission','cancel-commission','certify','read','store-item','retrieve-item'].includes(q.intent),organisationIntent=organisationIntents.includes(q.intent),politicsIntent=politicalIntents().includes(q.intent),estateIntent=estateIntents.includes(q.intent),ascensionIntent=divineIntents.includes(q.intent),martialAction=q.intent===martialIntent,soulAction=q.intent===soulIntent,arcaneAction=q.intent===arcaneIntent,runicAction=q.intent===runicIntent,dimensionalAction=q.intent===dimensionalIntent,transmutationAction=q.intent===transmutationIntent,covenantAction=q.intent===covenantIntent,mysticismAction=q.intent===mysticismIntent,godhoodAction=q.intent===godhoodIntent,patronageAction=q.intent===patronageIntent;
 if(!Object.hasOwn(s.actors,q.actorId)||(!waiting&&!Object.hasOwn(s.targets,q.targetId))||(!waiting&&!Object.hasOwn(actions,q.intent)&&!challengeIntent&&!careIntent&&!socialIntent&&!moveIntent&&!enterpriseIntent&&!professionIntent&&!contextIntent&&!goodsIntent&&!organisationIntent&&!politicsIntent&&!estateIntent&&!ascensionIntent&&!martialAction&&!soulAction&&!arcaneAction&&!runicAction&&!dimensionalAction&&!transmutationAction&&!covenantAction&&!mysticismAction&&!godhoodAction&&!patronageAction)) return fail('unsupported');
 const a=s.actors[q.actorId],t=waiting?{location:a.location,progress:0}:s.targets[q.targetId];
 if(absentBody(a)||absentBody(s.actors[t.combat?.opponent]))return fail('body-absent');
 const boundary=otherworldBarrier(s,q,t);
 if(boundary)return fail(boundary);
 const decision=t.context?.manifestationLink;
 if(q.targetId.startsWith('seed-guard-')&&!direction?.seed)return fail('possession-access');
 const resisting=a.possession&&q.intent==='attempt'&&(decision?.kind==='resist'&&decision.offer===a.possession.offer||
  q.targetId.startsWith('faith-resist-')&&s.targets[a.possession.offer]?.patronage?.kind==='offer-seed');
 if(direction){
  if(direction.body!==q.actorId||!(direction.seed?seedAllows:possessionAllows)(s,q.actorId,direction.director,direction.offer,q.targetId)||
     !mayDirect(s,direction.director,principal,direction.offer)||activeSurrender(s,q.actorId)||activeJudicialCustody(s,q.actorId)||
     !t.context.requiresKnowledge.every(f=>s.actors[direction.director].knowledge.includes(f))||
     t.combat.opponent&&![q.actorId,direction.director].every(k=>knownCombatActor(s,k,t.combat.opponent)))return fail('possession-access');
 }else if(a.possession&&!waiting&&!resisting&&!speechOnly(t,q))return fail('body-controlled');
 // Composed manifestation receipts cannot be adopted by other actors,
 // repeated without their design, or reused from another location.
 if(expressionReceipt(q.targetId)){
  const key=expressionDiscipline(q),target=expressionTarget(s,q.actorId,q,key);
  if(!target||q.targetId!==key+'-expression-'+hash([q.actorId,target]).slice(0,32)||hash({...t,progress:0})!==hash(target))return fail('manifestation-design-capability');
 }
 // A tethered spirit may converse and make its own spiritual decisions,
 // but cannot walk off with the host or perform ordinary bodily work.
 const artifactBinding=s.spirits?.[q.actorId]?.artifact;
 if(artifactBinding&&(!artifactSpiritActive(s,q.actorId)||!['interact','cultivate-covenant'].includes(q.intent)&&!(artifactBinding.mobile===true&&(q.intent==='move'||q.intent==='cultivate-runic'&&t.runic?.kind==='charge-core'&&t.runic.subject===artifactBinding.site))&&!(q.intent==='attempt'&&(t.runicUse?.construct===true&&t.runicUse.site===artifactBinding.site&&!s.runicSites[artifactBinding.site].portable||portableSpiritUse(s,q.actorId,t)))))return fail('artifact-spirit-bound');
 if(t.combat?.opponent&&!artifactSpiritActive(s,t.combat.opponent))return fail('artifact-spirit-bound');
 // Personal practice and restricted local instruction remain independent.
 // Each selected target is checked against its own native and access laws.
 // No registered target, progression, recovery or knowledge reward is
 // created by waiting. Never let a wait identifier shadow a real target.
 if(waiting&&(!waitSeconds||Object.hasOwn(s.targets,q.targetId)||a.agency||!a.living?.health.hp))return fail('invalid-wait');
 if(waiting&&a.possession&&waitSeconds>a.possession.until-s.time)return fail('possession-expiring');
 if(waiting&&activeRecovery(s,q.actorId)&&!a.possession)return fail('combat-recovery');
 if(longPeriod&&s.time>Number.MAX_SAFE_INTEGER-waitSeconds)return fail('overflow');
 const period=longPeriod?quietPeriod(s,q.actorId,waitSeconds):null;if(period?.reason)return fail(period.reason);
 if(q.inputs?.mount&&contextIntent&&t.combat?.kind!=='reposition')return fail('mount-combat-route');
 const lostSite=s.runicSites?.[t.runic?.subject??t.runicUse?.site??t.utilityAccess?.site],genesisSite=s.genesisSites?.[t.transmutation?.subject];
 if(annihilatedLocation(s,t.location)&&(t.enterprise||t.profession||t.warfare||t.organisation?.kind==='found'||t.goods&&!['equip','unequip','read','appraise','store-item','retrieve-item'].includes(t.goods.kind)||lostSite&&!lostSite.portable||genesisSite))return fail('world-annihilated');
 const hold=activeControl(s,q.actorId);
 // Both participants are physically occupied. A held person retains
 // speech, ordinary recovery and explicit escape; no movement or equipping
 // via another action owner while contact persists.
 const staying=waiting&&waitSeconds===1&&hold?.role==='held'&&hold.acceptedSurrender;
 if(hold&&!socialIntent&&q.intent!=='rest'&&!resisting&&!(waiting&&a.possession)&&!staying&&!(contextIntent&&(['control','recover'].includes(t.combat?.kind)||s.justiceActions?.[q.targetId]?.kind==='admit-custody')))return fail('combat-held');
 // The original full preparation was already feasible. Timed native
 // manifestations must cover the remaining interval, not a second full
 // preparation starting after the opponent's completed action.
 const nativeTarget=remaining===undefined?t:{...t,context:{...t.context,seconds:remaining}};
 if(!populationAdult(s,q.actorId))return fail('population-minor');
 const instinct=prepareInstinct(s,q,t);if(instinct?.reason)return fail(instinct.reason);
 const territory=prepareCreatureTerritory(s,q,t);if(territory?.reason)return fail(territory.reason);
 const evolution=prepareEvolution(s,q,t);if(evolution?.reason)return fail(evolution.reason);
 const justice=prepareJustice(s,q);if(justice?.reason)return fail(justice.reason);
 const event=prepareEvent(s,q);if(event?.reason)return fail(event.reason);
 if(s.reincarnations?.[q.actorId])return fail('reincarnated');
 const remoteSoul=remoteSoulAction(s,q,t),disembodied=disembodiedAction(s,q,t)||cycleRenewalAllowed(s,q,t)||expressionRetainedAction(s,q,t)||disembodiedCovenantAction(s,q,t)||seaSoulAction(s,q,t);
 if(a.location!==targetLocation(s,t)&&!portableFieldAction(t)&&!remoteSoul&&!remoteArcaneAction(s,q,t)) return fail('access');
 if(deceased(s,q.actorId)&&!ascensionIntent&&!disembodied)return fail('deceased');
 if(a.living?.health.hp===0&&!(ascensionIntent&&deceased(s,q.actorId))&&!disembodied)return fail('incapacitated');
 // Check only personal cultivation and guided native proofs. Fighting,
 // ordinary study, professions and help from other people remain available.
 const personalPath=q.intent.startsWith('cultivate-')?q.intent.slice(10):challengeIntent?t.nativeChallenge?.discipline:
  t.transmutationUse&&genesisIntroduction(t,q.actorId)?'transmutation':t.nativePractice?.discipline;
 // A surge costs precision, never an invented decision, enemy or attack.
 // A deliberate breath, ordinary motion, withdrawal, rest and speech remain.
 if(feralRush(s,q.actorId)&&(personalPath||exchangeNative.some(k=>t[k])||
    t.context?.form||t.context?.culturalLesson||t.combat?.style||t.combat?.combination||
    t.combat?.reinforcement||t.combat?.imbue||t.combat?.forceCap!==undefined))return fail('beast-control');
 if(personalPath&&pathBlocked(s,a.living,personalPath))return fail('discipline-unavailable');
 if(!!t.ascension!==ascensionIntent)return fail('unsupported');
 const ascension=ascensionIntent?prepareAscension(s,q,t):null;if(ascension?.reason)return fail(ascension.reason);
 if(!!t.estate!==estateIntent)return fail('unsupported');
 const estate=estateIntent?prepareEstate(s,q,t):null;if(estate?.reason)return fail(estate.reason);
 if([t.physical?.onSuccess,t.physical?.onFailure].some(e=>e?.fatal)&&!Object.hasOwn(s.lifecycles??{},q.actorId))return fail('lifecycle-required');
 if(!!t.martial!==martialAction)return fail('unsupported');
 if(!!t.soul!==soulAction)return fail('unsupported');
 // Generated targets persist after a turn. Recheck earned presence on
 // every use so a local renewal never becomes another actor's first trial.
 if(soulAction&&q.targetId.startsWith('native-training-')){
  const i=soulPresenceKinds.indexOf(t.soul.kind);
  if(i>=0&&!earnedSoulPresence(s.souls?.[q.actorId],i))return fail('soul-capability');
 }
 if(!!t.arcane!==arcaneAction)return fail('unsupported');
 if(!!t.runic!==runicAction||!!t.dimensional!==dimensionalAction)return fail('unsupported');
 if(!!t.patronage!==patronageAction)return fail('unsupported');
 const patronage=patronageAction?preparePatronage(s,q,t):null;if(patronage?.reason)return fail(patronage.reason);
 if(!!t.godhood!==godhoodAction)return fail('unsupported');
 let godhood=prepareGodhood(s,q,nativeTarget);if(godhood?.reason)return fail(godhood.reason);
 if(!!t.mysticism!==mysticismAction)return fail('unsupported');
 let mysticism=prepareMysticism(s,q,nativeTarget);if(mysticism?.reason)return mysticism.fundingNeed?mysticism:fail(mysticism.reason);
 if(!!t.covenant!==covenantAction)return fail('unsupported');
 if(['spirit-ward','spirit-restoration'].includes(t.covenantUse?.mode)&&!spiritSupportPermission(s,q,t))return fail(t.covenantUse.mode+'-consent');
 if(t.covenantUse?.mode?.startsWith('spirit-')&&!spiritServiceFunding(s,q))return fail('service-funds');
 let covenant=prepareCovenant(s,q,nativeTarget);if(covenant?.reason)return covenant.fundingNeed?covenant:fail(covenant.reason);
 if(!!t.transmutation!==transmutationAction)return fail('unsupported');
 let transmutation=prepareTransmutation(s,q,nativeTarget);if(transmutation?.reason)return fail(transmutation.reason);
 let dimensional=prepareDimensional(s,q,nativeTarget);if(dimensional?.reason)return fail(dimensional.reason);
 const runic=runicAction?prepareRunic(s,q,t):null;if(runic?.reason)return fail(runic.reason);
 const cooperativeCalibration=runic&&t.runic.kind==='calibrate-artifact'&&Object.hasOwn(t.runic,'pact');
 if(cooperativeCalibration){const work=covenantCalibrationTarget(s,t);if(!work||work.context.actorId!==q.actorId||work.context.uses!==1)return fail('covenant-capability');covenant=prepareCovenant(s,q,work);if(!covenant||covenant.reason)return fail(covenant?.reason??'covenant-capability');}
 let runicUse=prepareRunicUse(s,q,t);if(runicUse?.reason)return runicUse.fundingNeed?runicUse:fail(runicUse.reason);
 const arcane=arcaneAction?prepareArcane(s,q,t):null;if(arcane?.reason)return fail(arcane.reason);
 let arcaneUse=prepareArcaneUse(s,q,nativeTarget);if(arcaneUse?.reason)return fail(arcaneUse.reason);
 const arcaneExperiment=prepareArcaneExperiment(s,q,t);if(arcaneExperiment?.reason)return fail(arcaneExperiment.reason);
 const runicTrial=prepareRunicTrial(s,q,t);if(runicTrial?.reason)return fail(runicTrial.reason);
 const soul=soulAction?prepareSoul(s,q,t):null;if(soul?.reason)return fail(soul.reason);
 let soulAccess=prepareSoulAccess(s,q,nativeTarget);if(soulAccess?.reason)return fail(soulAccess.reason);
 const martial=martialAction?prepareMartial(s,q,t):null;if(martial?.reason)return fail(martial.reason);
 let technique=prepareTechniqueUse(s,q,nativeTarget)??prepareHighUse(s,q,nativeTarget)??prepareSupremeUse(s,q,nativeTarget);if(technique?.reason)return fail(technique.reason);
 const soulInsight=prepareAppliedSoulInsight(s,q,t);if(soulInsight?.reason)return fail(soulInsight.reason);
 const martialTrial=prepareMartialTrial(s,q,t);if(martialTrial?.reason)return fail(martialTrial.reason);
 const martialFeat=prepareMartialConditioning(s,q,t);if(martialFeat?.reason)return fail(martialFeat.reason);
 const martialAccess=prepareMartialAccess(s,t,q.actorId);if(martialAccess?.reason)return fail(martialAccess.reason);
 const kinship=prepareKinship(s,t,q.actorId);if(kinship?.reason)return fail(kinship.reason);
 const access=prepareTreatyAccess(s,t,q.actorId);if(access?.reason)return fail(access.reason);
 if(!!t.political!==politicsIntent)return fail('unsupported');
 const politics=politicsIntent?preparePolitics(s,a,t,q):null;if(politics?.reason)return fail(politics.reason);
 const affiliation=prepareAffiliation(s,t,q.actorId);if(affiliation?.reason)return fail(affiliation.reason);
 const trainingMentorship=prepareNativeMentorship(s,q,t,{martial,soul,arcane,runic,dimensional,transmutation,covenant,mysticism,godhood});if(trainingMentorship?.reason)return fail(trainingMentorship.reason);
 if(trainingMentorship&&(activeControl(s,trainingMentorship.mentor)||activeRecovery(s,trainingMentorship.mentor)))return fail('mentorship-unavailable');
 const cultivationAid=prepareCultivationAid(s,q,t,{martial,soul,arcane,runic,dimensional,transmutation,covenant,mysticism,godhood});if(cultivationAid?.reason)return fail(cultivationAid.reason);
 if(!!t.organisation!==organisationIntent)return fail('unsupported');
 const organisation=organisationIntent?prepareOrganisation(s,a,t,q):null;if(organisation?.reason)return fail(organisation.reason);
 if(!!t.goods!==goodsIntent)return fail('unsupported');
 const goods=goodsIntent?prepareGoods(s,a,t,q):null;
 if(goods?.reason)return fail(goods.reason);
 const creationArcane=goods?.creation?prepareCreationArcane(s,q,t,goods.creation,prepareArcaneUse):null;if(creationArcane?.reason)return fail(creationArcane.reason);if(creationArcane)arcaneUse=creationArcane;
 const creationRunic=goods?.creation?prepareCreationRunic(s,q,t,goods.creation,prepareRunicUse):null;if(creationRunic?.reason)return fail(creationRunic.reason);if(creationRunic)runicUse=creationRunic;
 const precision=goods?.creation?prepareCreationPrecision(s,q,t,goods.creation,{prepareSoulAccess,prepareDimensional,prepareTransmutation,prepareTechniqueUse,prepareMysticism,prepareGodhood,prepareCovenant}):null;if(precision?.reason)return fail(precision.reason);if(precision?.covenant)covenant=precision.covenant;if(precision?.mysticism)mysticism=precision.mysticism;if(precision?.godhood)godhood=precision.godhood;if(precision?.soulAccess)soulAccess=precision.soulAccess;if(precision?.dimensional)dimensional=precision.dimensional;if(precision?.transmutation)transmutation=precision.transmutation;if(precision?.technique){if(technique)return fail('creation-native-capability');technique=precision.technique;}
 if(!!t.context!==contextIntent)return fail('unsupported');
 const context=contextIntent?prepareContext(a,t,q,s):null;
 if(context?.reason)return fail(context.reason);
 if(t.context?.manifestationLink||t.context?.manifestation){
  if(a.location!==t.location)return fail('access');
  const eligible=k=>s.actors[k]?.living?.health.hp>0&&!absentBody(s.actors[k])&&!deceased(s,k)&&!s.reincarnations?.[k]&&!restrictedTitle(s,k);
  if(t.context.manifestationLink){
   // Generated activities and routines cannot make a voluntary decision.
   if(a.agency&&!gmAuthorized(s,principal))return fail('access');
   if(q.inputs!=null)return fail('request');
   context.manifestationLink=planManifestationLink(s,q.targetId,hash,eligible,knownCombatActor);
   if(!context.manifestationLink)return fail('manifestation-access');
   const x=t.context.manifestationLink;
   if(x.kind==='dismiss'){
    const id=s.targets[x.offer].context.manifestationLink.to;
    if(activeControl(s,id)||activeJudicialCustody(s,id)||activeRecovery(s,id))return fail('body-engaged');
   }
   const terms=context.manifestationLink.result;
   if(terms.controlState==='steady')context.action.dc=0;
   else if(terms.controlBonus)context.action.dc=Math.max(1,context.action.dc-terms.controlBonus);
   if(x.kind==='compel'||x.kind==='channel'&&!x.takeover&&terms.controlState!=='steady'){
    context.linkedMotion=linkedMotion(s,q,t,principal);
    if(!context.linkedMotion)return fail('body-motion');
   }
  }else{
   if(!eligible(q.actorId))return fail('access');
   if(!!t.context.manifestation.fusion!==combining)return fail('manifestation-access');
   const b=t.context.manifestation;
   if((b.growth||b.refill||formWorking(b)&&!b.draw)&&q.inputs!=null)return fail('request');
   if(formWorking(b)&&a.agency&&!gmAuthorized(s,principal))return fail('access');
   context.manifestationAccess=manifestationAccess(s,q.actorId,t.context.manifestation,eligible);
   if(!context.manifestationAccess)return fail('manifestation-access');
  }
 }
 if(context?.check&&q.targetId.startsWith('fighting-practice-')&&
    (exposedInterval(s,q.actorId,s.time+t.context.seconds)||a.agency&&combatAwareness(s,q.actorId).threats.size))return fail('period-not-quiet');
 if(context?.check||context?.routine){
  const partner=(t.context.check?.partner??t.physical?.partner)?.actorId,rival=context.check?.opponent?.actorId??partner;
  if(activeRecovery(s,q.actorId))return fail('combat-recovery');
  if(partner&&(s.actors[partner].location!==a.location||!s.actors[partner].living?.health.hp||deceased(s,partner)))return fail('partner-unavailable');
  if(rival&&(absentBody(s.actors[rival])||activeControl(s,rival)||activeRecovery(s,rival)||s.spirits?.[rival]?.artifact))return fail(partner?'partner-unavailable':'opponent-unavailable');
 }
 if(t.warfare?.kind==='fund-settlement'&&reservedByCourt(s,t.warfare))return fail('court-pending');
 const warfare=prepareWarfare(s,q,t);if(warfare?.reason)return fail(warfare.reason);
 if(!!t.enterprise!==enterpriseIntent)return fail('unsupported');
 const enterprise=enterpriseIntent?prepareEnterprise(s,q,t):null;
 if(enterprise?.reason)return fail(enterprise.reason);
 if(!!t.profession!==professionIntent)return fail('unsupported');
 const profession=professionIntent?prepareProfession(s,a,t,q):null;
 if(profession?.reason)return fail(profession.reason);
 if(t.travel&&!moveIntent||moveIntent&&!t.travel)return fail('unsupported');
 if(t.opportunity&&(!opportunityAvailable(s,a,t)||!opportunityIntent(t,q.intent)))return fail('opportunity-unavailable');
 let gateTravel=moveIntent?prepareGateTravel(s,q.actorId,t):null;if(gateTravel?.reason)return fail(gateTravel.reason);
 let travel=moveIntent?prepareManifestedTravel(a,t,s,q.inputs?.evacuate):warfare?.travel??covenant?.travel??dimensional?.travel??runic?.travel??null;
 if(moveIntent&&travel?.reason==='route-obstructed')travel=prepareCovenantPassage(s,q.actorId,q.targetId,t)??travel;
 if(travel?.reason)return fail(travel.reason);
 // A carrier or practitioner taking a registered route leaves by the same
 // road as a direct move. On a chain only the first leg exits custody.
 if(travel){
  const route=moveIntent?q.targetId:warfare?.p?.route??runic?.p?.route??covenant?.p?.route??dimensional?.p?.route??dimensional?.p?.routes?.[0];
  if(route&&!custodyRouteAllowed(s,q.actorId,route))return fail('judicial-custody');
 }
 const mount=moveIntent?prepareMountedTravel(s,q):null;if(mount?.reason)return fail(mount.reason);
 if(mount&&(travel.covenantPassage||travel.sacredTraversal||travel.journey&&!q.inputs?.evacuate))return fail('mount-route');
 if(mount){if(!spatialTravelAllowed(s,mount.beast,a.location,travel.to))return fail('mount-route');travel={...travel,action:{...travel.action,seconds:mount.seconds},mount};delete travel.roadSecondsSaved;}
 if(q.inputs?.evacuate){
  if(!evacuationInput(q)||!s.embodiedAscension)return fail('evacuation-unavailable');
  travel=prepareEvacuation(s,q,t,travel,gateTravel,remaining);if(travel.reason)return fail(travel.reason);
 }else if(moveIntent&&a.living?.health.hp&&!mount&&!t.travel.rift&&!t.dimensionalGateAccess&&!gateTravel&&!travel.covenantPassage&&!travel.sacredTraversal){
  const burden=carriedTravel(s,q.actorId,travel.action.seconds-(travel.inspectionSeconds??0));if(burden?.reason)return fail(burden.reason);
  if(burden){travel={...travel,burden,action:{...travel.action,seconds:travel.action.seconds+burden.extraSeconds}};}
 }
 if(travel&&annihilatedLocation(s,travel.to))return fail('world-annihilated');
 if(travel&&unpersonified(a)&&!scopeContains(s,a.wildlife.region,travel.to)){
  if(!moveIntent)return fail('wildlife-region');
  const relocation=prepareBondedRelocation(s,q,t);if(!relocation||relocation.reason)return fail(relocation?.reason??'wildlife-region');
  travel={...travel,relocation};
 }
 const screen=moveIntent?withdrawalSupport(s,q.actorId,q.targetId,travel.action.seconds,travel.evacuation):null;
 const interception=moveIntent&&!screen?interceptionSupport(s,q.actorId,q.targetId,travel.action.seconds):null;
 if(travel?.mount&&(screen||interception))return fail('mount-contested');
 if(interception&&!travel.evacuation){if(travel.action.seconds>Number.MAX_SAFE_INTEGER-interception.delay)return fail('overflow');travel={...travel,action:{...travel.action,seconds:travel.action.seconds+interception.delay}};}
 if(travel?.covenantPassage&&(screen||interception||travel.relocation||mobileArtifact(s,q.actorId)))return fail('covenant-passage-contested');
 if(travel?.sacredTraversal&&(screen||interception||travel.relocation||mobileArtifact(s,q.actorId)))return fail('sacred-traversal-contested');
 if(moveIntent&&mobileArtifact(s,q.actorId)){if(travel.mount)return fail('artifact-spirit-bound');runicUse=prepareMobileRunicTravel(s,q.actorId,travel.action.seconds);if(runicUse.reason)return fail(runicUse.reason);}
 if(moveIntent&&t.travel.rift&&!canCrossRift(s.dimensionalRifts[t.travel.rift],s.time,remaining??travel.action.seconds))return fail('rift-closed');
 if(gateTravel){
  gateTravel=prepareGateTravel(s,q.actorId,t,remaining??travel.action.seconds,travel.evacuation?.patient);
  if(gateTravel.reason)return fail(gateTravel.reason);
 }
 if(travel&&!spatialTravelAllowed(s,q.actorId,a.location,travel.to,dimensional))return fail('dimensional-access');
 if(!socialIntent&&t.social||!careIntent&&!socialIntent&&(t.healthCare||!challengeIntent&&t.nativeChallenge&&!t.nativePractice))return fail('unsupported');
 const clinic=t.healthCare?.clinic;
 if(clinic){
  if(clinic.healer!==q.actorId)return fail('clinic-healer');
  if(activeRecovery(s,q.actorId)||activeControl(s,t.healthCare.patient)||activeSurrender(s,q.actorId)||
     absentBody(s.actors[t.healthCare.patient])||a.agency&&!freeToTend(s,q.actorId)||
     !withinContact(s,q.actorId,t.healthCare.patient))return fail('clinic-unavailable');
 }
 const handover=clinic&&q.intent==='treat'?clinicConsent(s,q.actorId,q.targetId):undefined;
 const care=q.inputs?.fieldAid?planFieldAid(s,q,t,principal,remaining):
  careIntent?prepareCare(s,a,denCareTarget(s,q,beastCareTarget(s,t)),q,principal,undefined,handover):null;
 if(care?.reason)return fail(care.reason);
 const social=socialIntent?prepareInteraction(s,a,t,q):null;
 if(social?.reason)return fail(social.reason);
 const physical=careIntent||socialIntent||moveIntent?null:preparePhysical(a,t,s.revision,q.targetId,s);
 if(physical?.reason)return fail(physical.reason);
 const embodiedFeat=prepareEmbodiedFeat(s,q,t,martial);if(embodiedFeat?.reason)return fail(embodiedFeat.reason);
 if(embodiedFeat&&physical)physical.feat=embodiedFeat;
 const native=careIntent||socialIntent||moveIntent?null:challengeIntent?prepareChallenge(a,t,q.intent):prepareNative(a,t,q.targetId);
 if(native?.reason)return fail(native.reason);
 // Keep short waits interactive (including encounter checks), but do
 // not step past a personal deadline or a disclosed local work window.
 const pause=waiting?(period?.seconds??Math.min(waitSeconds,nextJudicialDeadline(s,q.actorId)-s.time,nextContractBoundary(s,q.actorId)-s.time,nextEstateBoundary(s,q.actorId)-s.time,nextCourtBoundary(s,q.actorId)-s.time,nextDiplomaticBoundary(s,q.actorId)-s.time,nextDefenceBoundary(s,q.actorId)-s.time,nextWarBoundary(s,q.actorId)-s.time,nextSettlementBoundary(s,q.actorId)-s.time)):0;
 let action=waiting?{cost:0,seconds:pause,dc:0,...(period?{period:{requested:waitSeconds,boundary:period.boundary}}:{})}:patronage?patronage.action:godhood&&!precision?.godhood?godhood.action:mysticism&&!precision?.mysticism?mysticism.action:covenant&&!precision?.covenant&&!cooperativeCalibration?covenant.action:transmutation&&!precision?.transmutation?transmutation.action:dimensional&&!precision?.dimensional?dimensional.action:runicAction?runic.action:arcaneAction?arcane.action:soulAction?soul.action:martialAction?martial.action:ascensionIntent?ascension.action:estateIntent?estate.action:politicsIntent?politics.action:organisationIntent?organisation.action:goodsIntent?goods.action:contextIntent?context.action:enterpriseIntent?enterprise.action:professionIntent?profession.action:moveIntent?travel.action:socialIntent?social.action:careIntent?care.action:challengeIntent?native.action:actions[q.intent];
 if(warfare)action={...action,seconds:action.seconds+(warfare.travel?.inspectionSeconds??0),dc:warfare.certain?0:Math.max(action.dc,warfare.dc)};
 const nativePlans={technique,arcaneUse,soulAccess,runicUse,dimensional,transmutation,covenant,mysticism,godhood};
 const investment=prepareInvestment(s,q,t,nativePlans);if(investment.reason)return investment.fundingNeed?investment:fail(investment.reason);nativePlans.investment=investment.factor;
 if(runicUse){const cost=runicUse.cost+(creationRunic||moveIntent?action.cost:0);if(!Number.isSafeInteger(cost))return fail('overflow');action={...action,cost};}
 if(arcaneUse){const cost=arcaneUse.cost+(creationArcane?action.cost:0);if(!Number.isSafeInteger(cost))return fail('overflow');action={...action,cost};}
 const preparationSeconds=remaining===undefined?action.seconds:t.context?.seconds??action.seconds;
 if(remaining!==undefined)action={...action,seconds:remaining};
 const patronageEffect=preparePatronageEffect(s,q,t,action.seconds);
 const carrierCost=action.cost-(arcaneUse?.cost??0)-(runicUse?.cost??0);
 let nativeOutput=0n;
 const combat=prepareCombat(s,q,t,action.seconds,{...nativePlans,committedCombination,measureRelease:output=>{nativeOutput=output;},patronageEffect,...(remaining!==undefined?{preparationSeconds}:{})});if(combat?.reason)return fail(combat.reason);
 const discharge=priceCombatDischarge(s,q.actorId,t,combat,nativePlans,nativeOutput);
 if(discharge.reason)return discharge.fundingNeed?discharge:fail(discharge.reason);
 if(combat&&(arcaneUse||runicUse)){
  const cost=carrierCost+(arcaneUse?.cost??0)+(runicUse?.cost??0);
  if(!Number.isSafeInteger(cost)||cost<0)return fail('overflow');
  action={...action,cost};
 }
 if(combat?.kind==='reposition')action={...action,seconds:combat.seconds,dc:0};
 const arena=prepareArena(s,q,t,combat,action.seconds);if(arena?.reason)return fail(arena.reason);
 const sponsoredTraining=prepareSponsoredTraining(s,q.actorId,t,action.seconds);if(sponsoredTraining?.reason)return fail(sponsoredTraining.reason);
 const sponsorship=prepareSponsorship(s,q,action.seconds);if(sponsorship?.reason)return fail(sponsorship.reason);
 const circlePrize=prepareCirclePrize(s,q);if(circlePrize?.reason)return fail(circlePrize.reason);
 if(combat?.kind==='recover')action={...action,dc:0};
 if(combat?.kind==='control')action={...action,dc:combat.dc};
 if(combat?.kind==='battlefield'||combat?.mode==='intercept')action={...action,dc:Math.max(action.dc,combat.dc)};
 if(['strike','area'].includes(combat?.kind)){
  const impacts=combat.kind==='area'?combat.impacts:[combat];
  for(const p of impacts){p.ward=prepareDimensionalWard(s,p.opponent,{location:t.location},action.seconds);p.biological=prepareBiologicalProtection(s,p.opponent,{location:t.location},action.seconds);if(combat.kind==='area')p.dc=Math.max(action.dc,p.dc);}
  action={...action,dc:Math.max(action.dc,combat.dc)};
 }
 const biologicalProtection=physical?prepareBiologicalProtection(s,q.actorId,t,action.seconds):null;
 const dimensionalWard=physical?prepareDimensionalWard(s,q.actorId,t,action.seconds):null;
 const utility=prepareUtilityAccess(s,q,t,action.seconds);if(utility?.reason)return fail(utility.reason);
 const support=prepareNativeSupport(s,q,t,utility,{arcaneUse,technique,soulAccess,profession,goods});if(support?.reason)return fail(support.reason);
 if(support?.arcaneCost!==undefined){arcaneUse.cost=support.arcaneCost;action={...action,cost:support.arcaneCost};}
 if(support?.techniqueCost!==undefined)technique.cost=support.techniqueCost;
 const grand=prepareRunicFormationAccess(s,q,t,action.seconds);if(grand?.reason)return fail(grand.reason);
 // Local supply pays this task's mana only after the native preparation
 // has checked its method and other costs. Nothing enters the actor's pool.
 if(context?.manifestationAccess&&t.context.manifestation.supplyMana){
  context.manifestationAccess.suppliedMana=action.cost;
  action={...action,cost:0};
  if(arcaneUse)arcaneUse.cost=0;
  if(runicUse)runicUse.cost=0;
 }
 if(combat?.weapon?.activation){const cost=action.cost+combat.weapon.activation.mana;if(!Number.isSafeInteger(cost))return fail('overflow');action={...action,cost};}
 const exertion=care?.fieldAid||care?.clinic?prepareShiftEffort(s,q.actorId,{effort:'moderate'},care.action):
  enterprise?.effort?prepareShiftEffort(s,q.actorId,enterprise,action):profession?.p.supportFor?prepareShiftEffort(s,q.actorId,profession.p,action):ordinaryTask(t)?prepareTaskEffort(s,q.actorId,t,action,context?.check):
  preparePhysicalExertion(a,t,combat,action,technique,s.martialLaws?.[t.martial?.law]);
 if(exertion.reason)return fail(exertion.reason);
 if(context?.manifestationAccess&&t.context.manifestation.stamina){
  const extra=t.context.manifestation.stamina-(context.manifestationAccess.savedStamina??0);
  if(!Number.isSafeInteger(exertion.cost+extra)||extra>0&&!(a.living?.health.stamina>=exertion.cost+extra))return fail('stamina');
  context.manifestationAccess.stamina=extra;
  exertion.cost+=extra;
 }
 const resistance=martial&&trainingResistance(s,q.actorId,t,cultivationAid);
 if(resistance?.reason)return fail(resistance.reason);
 if(resistance){
  const base=Math.max(1,exertion.cost),extra=resistance.loadPercent?Math.max(1,Math.ceil(base*resistance.loadPercent/100)):0;
  if(!Number.isSafeInteger(base+extra))return fail('overflow');
  if(!(a.living.health.stamina>=base+extra))return fail('stamina');
  exertion.cost=base+extra;
  const bonus=resistance.stimulusPercent?Math.max(1,Number(BigInt(martial.gain)*BigInt(resistance.stimulusPercent)/100n)):0;
  const room=s.martialLaws[t.martial.law].benchmarks[t.martial.subject]-s.martial[q.actorId].training[t.martial.subject];
  const added=Math.min(Math.max(0,room-martial.gain),bonus);
  martial.gain+=added;
  martial.trainingResistance={...resistance,extraStamina:extra,extraConditioning:added};
 }
 if(travel?.evacuation){
  if(a.living.health.stamina-exertion.cost<travel.evacuation.stamina)return fail('stamina');
  exertion.cost+=travel.evacuation.stamina;
 }
 if(travel?.burden?.stamina&&Object.hasOwn(a.living.health,'stamina')){if(a.living.health.stamina-exertion.cost<travel.burden.stamina)return fail('stamina');exertion.cost+=travel.burden.stamina;}
 if(travel?.journey?.fatigue){if(a.living.health.stamina-exertion.cost<travel.journey.fatigue)return fail('stamina');exertion.cost+=travel.journey.fatigue;}
 if(exertion.mana!==action.cost)action={...action,cost:exertion.mana};
 if(direction&&(remaining??action.seconds)>a.possession.until-s.time)return fail('possession-expiring');
 if(formWorking(t.context?.manifestation)){
  context.form=prepareForm(s,t,action.seconds);
  if(!context.form)return fail('manifestation-inactive');
  if(context.form.paper)context.supplies=context.form.paper;
 }
 if(!calendarAllows(s,t,action.seconds))return fail('calendar-closed');
 if(!contractContributionAllowed(s,affiliation,action.seconds,q.actorId,q.targetId))return fail('contract-window');
 if(a.mana<action.cost) return fail('resource');
 if(t.opportunity&&action.seconds>t.opportunity.closesAt-s.time)return fail('opportunity-unavailable');
 if(s.revision===Number.MAX_SAFE_INTEGER || s.time>Number.MAX_SAFE_INTEGER-action.seconds || t.progress===Number.MAX_SAFE_INTEGER || a.proficiency>Number.MAX_SAFE_INTEGER-Math.floor(a.attribute/2)-20) return fail("overflow");
 const modifier=context?.routine?0:warfare&&!warfare.certain?warfare.modifier:(context?.check?.actor.modifier??goods?.creation?.personalModifier??(Math.floor((a.attribute-10)/2)+a.proficiency))+(martial?.modifier??0)+(soul?.modifier??0)+(arcane?.modifier??0)+(arcaneUse?.modifier??0)+(runic?.modifier??0)+(runicUse?.modifier??0)+(soulAccess?.modifier??0)+(technique?.modifier??0)+(grand?.modifier??0)+(support?.modifier??0)+(dimensional?.modifier??0)+(transmutation?.modifier??0)+(covenant?.modifier??0)+(mysticism?.modifier??0)+(godhood?.modifier??0)+(patronageEffect?.modifier??0)+(patronage?.modifier??0)+(combat?.precision??0)+(combat?.fighting?.bonus??0)+(profession?.modifier??0)+(context?.practice?.modifier??0)+beastTalent(s,q.actorId,t)+beastConditioningBonus(s,q.actorId,t)+(goods?.creation?.adjustment??0)+(goods?.appraisal?.adjustment??0)+(goods?.repair?.adjustment??0)+(goods?.certification?.adjustment??0);
 if(!Number.isSafeInteger(modifier+20))return fail('overflow');
 // Do not consume rare materials or wear a facility for an already certain proof.
 if(cultivationAid?.mode==='breakthrough'&&modifier-cultivationAid.proofModifier+1>=action.dc)return fail('cultivation-aid');
 if((challengeIntent||professionIntent||contextIntent||goodsIntent||martialAction||soulAction||arcaneAction||runicAction||dimensionalAction||transmutationAction||covenantAction||mysticismAction||godhoodAction)&&action.dc!==0&&action.dc!==null&&!warfare&&modifier+20<((['strike','area','battlefield'].includes(combat?.kind)||combat?.mode==='intercept')?t.context.dc:action.dc))return fail('capability');
 const opponent=context?.check?.opponent;
 if(opponent&&modifier+20<opponent.modifier+1)return fail('capability');
 const certain=opponent?modifier+1>opponent.modifier+20:waiting||enterpriseIntent||!!profession?.p.supportFor&&action.dc===0||context?.routine||context?.manifestationLink?.result.controlState==='steady'||combat?.kind!=='area'&&(t.context?.publicNotice===true||Boolean(circlePrize)||sponsorship||combat?.kind==='reposition'||arena&&arena.kind!=='strike'||warfare?.certain||combat?.kind==='recover'||patronageAction&&action.dc===0||ascensionIntent||estateIntent||politicsIntent||organisationIntent||(runicAction||dimensionalAction||transmutationAction||covenantAction||mysticismAction||godhoodAction)&&action.dc===0||goodsIntent&&action.dc===0||moveIntent||socialIntent||careIntent||(challengeIntent||professionIntent||contextIntent||goodsIntent||martialAction||soulAction||arcaneAction||runicAction||dimensionalAction||transmutationAction||covenantAction||mysticismAction||godhoodAction||patronageAction)&&modifier+1>=action.dc);
 return {a,t,action,care,physical,native,social,travel,enterprise,enterpriseIntent,profession,goods,goodsIntent,organisation,organisationIntent,politics,politicsIntent,estate,estateIntent,ascension,ascensionIntent,martial,martialAction,martialFeat,martialTrial,soul,soulAction,soulAccess,soulInsight,arcane,arcaneAction,arcaneUse,arcaneExperiment,runic,runicAction,runicUse,runicTrial,dimensional,dimensionalAction,transmutation,transmutationAction,covenant,covenantAction,mysticism,mysticismAction,godhood,godhoodAction,patronage,patronageAction,patronageEffect,technique,affiliation,context,contextIntent,professionIntent,challengeIntent,careIntent,socialIntent,moveIntent,modifier,certain,utility,grand,support,dimensionalWard,gateTravel,biologicalProtection,combat,warfare,screen,interception,arena,sponsorship,circlePrize,exertion,trainingMentorship,cultivationAid};
}
// Shared selection for explicit turns and the trusted scheduling query.
// Contextual growth is an ordinary local NPC goal, not a separate scheduler.
// Feasible development competes by motive and priority; no extra turn or automatic gift.
// One plausible self-directed experiment competes with existing NPC goals.
// Recombine actually mastered grammar and a studied modifier, without
// peeking at another practitioner's secret formulas or granting mastery.
function npcOriginalFormula(s,a){
 const actor=s.actors[a],m=s.arcane?.[a],law=s.arcaneLaws?.[m?.law];
 if(!law)return null;
 const known=actor.knowledge;
 if(Object.entries(s.arcaneSpells??{}).some(([id,p])=>id.startsWith('original-spell-')&&p.law===m.law&&known.includes(p.manual)&&!m.spells[id]?.proven))return null;
 const modifiers=Object.keys(law.principles).filter(k=>law.principles[k].kind==='modifier'&&m.study[k]===law.principles[k].study).sort();
 // An established personal formula can acquire a genuinely different
 // application or persist as a paid native circuit. The same invention
 // planner requires the actor's own successful casting receipt.
 const essences=Object.keys(law.principles).filter(k=>law.principles[k].kind==='essence'&&m.study[k]===law.principles[k].study).sort();
 for(const id of Object.keys(m.spells).sort()){
  const p=s.arcaneSpells[id];if(!id.startsWith('original-spell-')||!m.spells[id].proven||!s.world?.entities[id]?.links.some(x=>x.kind==='actor'&&x.id===a))continue;
  if(!p.sustained&&modifiers.includes('persist')&&!p.components.includes('persist')){
   const plan=originalFormulaPlan(s,a,{name:(p.name+' · enduring').slice(0,80),components:[...p.components,'persist'],sustained:true,evolves:id});
   if(plan&&plan.state!==s)return plan;
  }
  for(const k of essences){if(p.components.includes(k))continue;const plan=originalFormulaPlan(s,a,{name:(p.name+' · '+k).slice(0,80),components:[...p.components,k],...(p.sustained?{sustained:true}:{}),evolves:id});if(plan&&plan.state!==s)return plan;}
 }
 for(const id of Object.keys(m.spells).sort()){
  const p=s.arcaneSpells[id];if(!m.spells[id].proven)continue;
  for(const k of modifiers){
   if(p.components.includes(k))continue;
   const components=[...p.components,k],name=('Personal '+components.join(' ')).slice(0,80);
   const plan=originalFormulaPlan(s,a,{name,components});
   if(plan&&plan.state!==s)return plan;
  }
 }
 return null;
}
// Original Runic invention competes with normal autonomous development.
// Start from a personally demonstrated pattern and studied modifier;
// existing grammar, materials and native planning remain authoritative.
function runicSignatureComplete(s,site){
 const v=s.runicArtifacts?.[site],p=s.runicPatterns?.[s.runicSites?.[site]?.pattern],l=s.runicLaws?.[p?.law];
 return !!v?.proven&&!!p&&(!p.personal||p.glyphs.filter(k=>l.glyphs[k].kind==='root').every(k=>v.personalApplications?.includes(l.glyphs[k].application)));
}
function npcOriginalRunic(s,a){
 const m=s.runic?.[a],l=s.runicLaws?.[m?.law];
 if(!l)return null;
 const ownPattern=id=>s.world?.entities[id]?.links.some(x=>x.kind==='actor'&&x.id===a);
 const demonstrated=id=>Object.entries(s.runicArtifacts??{}).some(([site,v])=>s.runicSites[site]?.pattern===id&&(v.creator??v.owner)===a&&runicSignatureComplete(s,site));
 if(Object.keys(s.runicPatterns??{}).some(id=>id.startsWith('original-pattern-')&&ownPattern(id)&&!demonstrated(id)))return null;
 for(const id of Object.keys(m.patterns).sort()){
  if(!demonstrated(id))continue;
  const p=s.runicPatterns[id];
  if(p.personal===a&&s.goods?.stocks[a]?.[p.material]>0){
   const base={glyphs:[...p.glyphs],material:p.material,personal:true,evolves:id,...(p.adapted?{adapted:p.adapted}:{})};
   if(!p.core)for(const core of Object.keys(l.cores).sort()){
    if(!s.goods.stocks[a][core])continue;const x=originalRunicPlan(s,a,{...base,name:(p.name+' · stored').slice(0,80),core});if(x&&x.state!==s)return x;
   }
   for(const k of Object.keys(l.glyphs).sort()){
    if(l.glyphs[k].kind!=='root'||m.study[k]!==l.glyphs[k].study||p.glyphs.includes(k)||p.core&&!s.goods.stocks[a][p.core])continue;
    const glyphs=[...p.glyphs.filter(k=>l.glyphs[k].kind==='root'),k,...p.glyphs.filter(k=>l.glyphs[k].kind==='modifier')];
    const x=originalRunicPlan(s,a,{...base,name:(p.name+' · '+k).slice(0,80),glyphs,...(p.core?{core:p.core}:{})});if(x&&x.state!==s)return x;
   }
  }
  for(const k of Object.keys(l.glyphs).sort()){
   if(l.glyphs[k].kind!=='modifier'||m.study[k]!==l.glyphs[k].study||p.glyphs.includes(k))continue;
   const design={name:('Personal '+[...p.glyphs,k].join(' ')).slice(0,80),glyphs:[...p.glyphs,k],material:p.material,...(p.core?{core:p.core}:{}),...(s.embodiedAscension===true&&m.order>=2&&!Object.values(s.runicPatterns).some(p=>p.personal===a)?{personal:true}:{}),...(p.adapted?{adapted:p.adapted}:{})};
   const x=originalRunicPlan(s,a,design);
   if(x&&x.state!==s)return x;
  }
 }
 return null;
}
function npcOriginalMartial(s,a){
 const m=s.martial?.[a],l=s.martialLaws?.[m?.law];
 if(!l?.depth||!m.depth)return null;
 if(Object.entries(s.martialTechniques??{}).some(([id,t])=>id.startsWith('original-technique-')&&t.law===m.law&&s.world?.entities[id]?.links.some(x=>x.kind==='actor'&&x.id===a)&&!m.depth.techniques[id]?.proven))return null;
 for(const id of Object.keys(m.depth.techniques).sort()){
  if(!m.depth.techniques[id].proven)continue;
  const source=s.martialTechniques[id];
  for(const k of Object.keys(m.depth.refined).sort()){
   if(source.pathways.includes(k)||(m.depth.refined[k]??0)<l.depth.refinement[k])continue;
   for(const application of source.applications){
    const design={name:('Personal '+source.name+' '+k).slice(0,80),template:id,application,additionalPathways:[k]};
    const x=originalTechniquePlan(s,a,design);
    if(x&&x.state!==s)return x;
   }
  }
 }
 // An inventor without a predecessor may explore one refined route.
 if(!Object.values(m.depth.techniques).some(t=>t.proven))for(const k of Object.keys(m.depth.refined).sort()){
  const x=originalTechniquePlan(s,a,{name:('Personal circulation '+k).slice(0,80),application:'reinforcement',pathways:[k]});
  if(x&&x.state!==s)return x;
 }
 return null;
}
function npcOriginalSoul(s,a,principal){
 const m=s.souls?.[a],actor=s.actors[a];
 if(!m||m.proofs.length<2)return null;
 const sources=Object.entries(s.targets).filter(([,t])=>t.context?.actorId===a&&t.progress>0&&t.context.uses===0&&(ordinarySoulObservation(t)&&t.location===actor.location||ordinarySoulObservation(t,true)&&remoteSoulAction(s,{actorId:a,intent:'attempt'},t)));
 if(!sources.length)return null;
 const feasible=x=>x&&!planAction(x.state,{actorId:a,targetId:x.targetId,intent:'attempt'},principal).reason;
 const known=Object.keys(s.targets).filter(k=>k.startsWith('original-soul-')&&k.endsWith('-prove')).map(k=>k.slice(0,-6)).filter(id=>actor.knowledge.includes('fact-'+id)&&!soulMethodProven(s,a,id));
 for(const id of known)for(const [template] of sources){
  const x=soulStudyPlan(s,a,{method:id,template});if(feasible(x))return x;
  const first=s.targets[id+'-prove'];
  if(first.context.actorId===a){
   const x=originalSoulMethodPlan(s,a,{name:s.world.entities[id].name,template,facets:first.soulAccess.focus,...(first.soulAccess.personal?{personal:true}:{}),...(first.soulAccess.form?{form:first.soulAccess.form}:{}),...((s.world.entities[id].links.find(k=>k.kind==='entity'&&k.id.startsWith('original-soul-')))?.id?{evolves:s.world.entities[id].links.find(k=>k.kind==='entity'&&k.id.startsWith('original-soul-')).id}:{})});if(feasible(x))return x;
  }
 }
 // Do not abandon an unfinished known method to mint more designs.
 if(known.length)return null;
 for(const parent of Object.keys(s.targets).filter(k=>k.startsWith('original-soul-')&&k.endsWith('-prove')).map(k=>k.slice(0,-6))){
  const old=s.targets[parent+'-prove'].soulAccess;if(old.personal!==a)continue;
  for(const [template,source] of sources){const forms=source.soulAccess.form==='astral'?['astral']:['projection','incarnation','split','domain'];for(const form of forms){if(form===old.form||!soulSignatureEvolution(s,a,parent,old.focus,form))continue;const x=originalSoulMethodPlan(s,a,{name:(s.world.entities[parent].name+' · '+form).slice(0,80),template,facets:old.focus,personal:true,evolves:parent,form});if(feasible(x))return x;}}
  for(const facet of m.open.filter(k=>/^facet-/.test(k)&&!old.focus.includes(k))){
   const facets=[...old.focus,facet];if(!soulSignatureEvolution(s,a,parent,facets,old.form))continue;
   for(const [template] of sources){const x=originalSoulMethodPlan(s,a,{name:(s.world.entities[parent].name+' · '+facet).slice(0,80),template,facets,personal:true,evolves:parent,...(old.form?{form:old.form}:{})});if(feasible(x))return x;}
  }
 }
 if(m.proofs.length===2){if(Object.values(s.targets).some(t=>t.soulAccess?.personal===a))return null;for(const [template] of sources){const x=originalSoulMethodPlan(s,a,{name:'Personal echo perception',template,facets:m.open.filter(k=>/^facet-/.test(k)).slice(0,2),personal:true});if(feasible(x))return x;}return null;}
 const facets=m.open.filter(k=>/^facet-(?:[3-9]|1[012])$/.test(k)).sort();
 for(const [template] of sources)for(let i=0;i<facets.length;i++)for(let j=i+1;j<facets.length;j++){
  const pair=[facets[i],facets[j]],x=originalSoulMethodPlan(s,a,{name:'Personal perception '+pair.join(' '),template,facets:pair});if(feasible(x))return x;
 }
 return null;
}
function npcOriginalSpatial(s,a,principal){
 const m=s.dimensional?.[a],actor=s.actors[a];
 if(!m||m.proofs.length<2)return null;
 const sources=Object.entries(s.targets).filter(([,t])=>ordinarySpatialApplication(t,true)&&t.context.actorId===a&&t.location===actor.location&&t.progress>0&&t.context.uses===0&&m.proofs.includes(t.dimensionalUse.application));
 if(!sources.length)return null;
 const feasible=x=>x&&!planAction(x.state,{actorId:a,targetId:x.targetId,intent:'attempt'},principal).reason;
 const known=Object.keys(s.targets).filter(k=>k.startsWith('original-spatial-')&&k.endsWith('-prove')).map(k=>k.slice(0,-6)).filter(id=>actor.knowledge.includes('fact-'+id)&&!spatialMethodProven(s,a,id));
 for(const id of known)for(const [template] of sources){
  const x=spatialStudyPlan(s,a,{method:id,template});if(feasible(x))return x;
  const first=s.targets[id+'-prove'];
  if(first.context.actorId===a&&s.targets[template].dimensionalUse.application===first.dimensionalUse.application){
   const x=originalSpatialMethodPlan(s,a,{name:s.world.entities[id].name,template,junctions:first.dimensionalUse.routing,...(first.dimensionalUse.personal?{personal:true}:{}),...((s.world.entities[id].links.find(k=>k.kind==='entity'&&k.id.startsWith('original-spatial-')))?.id?{evolves:s.world.entities[id].links.find(k=>k.kind==='entity'&&k.id.startsWith('original-spatial-')).id}:{})});if(feasible(x))return x;
  }
 }
 if(known.length)return null;
 for(const [template,source] of sources){
  const application=source.dimensionalUse.application,from=application==='fold'?'weave':application==='weave'?'orient':null;if(!from)continue;
  for(const parent of Object.keys(s.targets).filter(k=>k.startsWith('original-spatial-')&&k.endsWith('-prove')).map(k=>k.slice(0,-6))){
   if(!signatureParent(s,a,parent,'dimensionalUse',from))continue;
   const opened=m.open.filter(k=>/^junction-/.test(k));for(const count of [3,2]){
    if(opened.length<count)continue;const x=originalSpatialMethodPlan(s,a,{name:(s.world.entities[parent].name+' · '+application).slice(0,80),template,junctions:opened.slice(0,count),personal:true,evolves:parent});if(feasible(x))return x;
   }
  }
 }
 if(m.proofs.length<4){if(Object.values(s.targets).some(t=>t.dimensionalUse?.personal===a))return null;for(const [template] of sources){const x=originalSpatialMethodPlan(s,a,{name:'Personal axis orientation',template,junctions:m.open.filter(k=>/^axis-/.test(k)).slice(0,2),personal:true});if(feasible(x))return x;}return null;}
 const junctions=m.open.filter(k=>/^junction-[0-9]+$/.test(k)).sort();
 for(const [template] of sources)for(let i=1;i<Math.min(junctions.length,9);i++){
  const pair=[junctions[0],junctions[i]],x=originalSpatialMethodPlan(s,a,{name:'Personal routing '+pair.join(' '),template,junctions:pair});if(feasible(x))return x;
 }
 return null;
}
function npcOriginalGenesis(s,a,principal){
 const m=s.transmutation?.[a],actor=s.actors[a];
 if(!m?.proofs.includes('attunement'))return null;
 const sources=Object.entries(s.targets).filter(([,t])=>ordinaryGenesisApplication(t,true)&&t.context.actorId===a&&t.location===actor.location&&t.progress>0&&t.context.uses===0);
 if(!sources.length)return null;
 const feasible=x=>x&&!planAction(x.state,{actorId:a,targetId:x.targetId,intent:'attempt'},principal).reason;
 const known=Object.keys(s.targets).filter(k=>k.startsWith('original-genesis-')&&k.endsWith('-prove')).map(k=>k.slice(0,-6)).filter(id=>actor.knowledge.includes('fact-'+id)&&!genesisMethodProven(s,a,id));
 for(const id of known)for(const [template] of sources){
  const x=genesisStudyPlan(s,a,{method:id,template});if(feasible(x))return x;
  const first=s.targets[id+'-prove'];
  if(first.context.actorId===a&&s.targets[template].transmutationUse.application===first.transmutationUse.application){
   const x=originalGenesisMethodPlan(s,a,{name:s.world.entities[id].name,template,...first.transmutationUse.coupling,...(first.transmutationUse.personal?{personal:true}:{}),...((s.world.entities[id].links.find(k=>k.kind==='entity'&&k.id.startsWith('original-genesis-')))?.id?{evolves:s.world.entities[id].links.find(k=>k.kind==='entity'&&k.id.startsWith('original-genesis-')).id}:{})});if(feasible(x))return x;
  }
 }
 if(known.length)return null;
 for(const [template,source] of sources){
  const application=source.transmutationUse.application,from=application==='metamorphic'?'cellular':application==='cellular'?'perceive':null;if(!from)continue;
  for(const parent of Object.keys(s.targets).filter(k=>k.startsWith('original-genesis-')&&k.endsWith('-prove')).map(k=>k.slice(0,-6))){
   if(!signatureParent(s,a,parent,'transmutationUse',from))continue;
   const x=originalGenesisMethodPlan(s,a,{name:(s.world.entities[parent].name+' · '+application).slice(0,80),template,...s.targets[parent+'-prove'].transmutationUse.coupling,personal:true,evolves:parent});if(feasible(x))return x;
  }
 }
 const nodes=m.open.filter(k=>/^cellular-node-[0-9]+$/.test(k)).sort().slice(0,4),channels=m.open.filter(k=>/^metabolic-channel-[0-9]+$/.test(k)).sort().slice(0,2);
 if(!m.proofs.includes('cellular')&&Object.values(s.targets).some(t=>t.transmutationUse?.personal===a))return null;
 for(const [template,source] of sources)for(const node of nodes)for(const channel of channels){
  const early=source.transmutationUse.application==='perceive';if(early&&m.proofs.includes('cellular')||source.transmutationUse.application==='metamorphic')continue;const x=originalGenesisMethodPlan(s,a,{name:(early?'Personal vital perception ':'Personal cellular coupling ')+node+' '+channel,template,node,channel,...(early?{personal:true}:{})});if(feasible(x))return x;
 }
 return null;
}
function npcOriginalMystic(s,a,principal){
 const m=s.mysticism?.[a],actor=s.actors[a];
 if(!m?.proofs.includes('Divine Manifestation'))return null;
 const sources=Object.entries(s.targets).filter(([,t])=>ordinaryMysticApplication(t)&&t.context.actorId===a&&t.location===actor.location&&t.progress>0&&t.context.uses===0);
 if(!sources.length)return null;
 const feasible=x=>x&&!planAction(x.state,{actorId:a,targetId:x.targetId,intent:'attempt'},principal).reason;
 const known=Object.keys(s.targets).filter(k=>k.startsWith('original-mystic-')&&k.endsWith('-prove')).map(k=>k.slice(0,-6)).filter(id=>actor.knowledge.includes('fact-'+id)&&!mysticMethodProven(s,a,id));
 const benedictions=Object.entries(s.history).filter(([,h])=>h.result.success&&h.result.mysticism?.personalBenediction?.owner===a);
 for(const id of known)for(const [template,source] of sources){
  const first=s.targets[id+'-prove'];
  if(first.mysticismUse.site!==source.mysticismUse.site||first.mysticismUse.law!==source.mysticismUse.law)continue;
  const x=mysticStudyPlan(s,a,{method:id,template});if(feasible(x))return x;
  if(first.context.actorId===a){
   for(const [receipt] of benedictions){const retry=originalMysticMethodPlan(s,a,{name:s.world.entities[id].name,template,focus:first.mysticismUse.focus,evolves:receipt});if(retry?.id===id&&feasible(retry))return retry;}
   const retry=originalMysticMethodPlan(s,a,{name:s.world.entities[id].name,template,focus:first.mysticismUse.focus});if(retry?.id===id&&feasible(retry))return retry;
  }
 }
 if(known.length)return null;
 for(const [template] of sources)for(const [receipt,h] of benedictions){
  const prior=h.result.mysticism.personalBenediction,x=originalMysticMethodPlan(s,a,{name:(prior.name+' · manifestation').slice(0,80),template,focus:prior.focus,evolves:receipt});if(feasible(x))return x;
 }
 for(const [template,source] of sources)for(let focus=1;focus<=3;focus++){
  if(Object.entries(s.targets).some(([id,t])=>id.startsWith('original-mystic-')&&id.endsWith('-prove')&&t.mysticismUse?.site===source.mysticismUse.site&&t.mysticismUse.law===m.law&&t.mysticismUse.focus===focus&&mysticMethodProven(s,a,id.slice(0,-6))))continue;
  const x=originalMysticMethodPlan(s,a,{name:'Personal sacred concentration '+focus,template,focus});if(feasible(x))return x;
 }
 return null;
}
// A practitioner can originate or adapt one cooperative method through
// ordinary independent growth choices. A draft is not spirit assent.
function npcOriginalCovenant(s,a,principal){
 const m=s.covenant?.[a],actor=s.actors[a];
 if(!m?.proofs.includes('coordination')&&!naturalProjection(s,a,s.covenantLaws?.[m?.law],m))return null;
 const sources=Object.entries(s.targets).filter(([,t])=>ordinaryCovenantApplication(t)&&t.context.actorId===a&&t.location===actor.location&&t.progress>0&&t.context.uses===0);
 const roots=Object.entries(s.targets).filter(([id,t])=>id.startsWith('original-covenant-')&&id.endsWith('-prove')&&t.covenantUse?.method);
 const feasible=x=>x&&!planAction(x.state,{actorId:a,targetId:x.targetId,intent:'attempt'},principal).reason;
 const unfinished=roots.find(([,t])=>t.context.actorId===a&&!covenantMethodProven(s,a,t.covenantUse.method));
 if(unfinished){
  const [,t]=unfinished,id=t.covenantUse.method;
  const parent=s.world.entities[id].links.find(x=>x.kind==='entity'&&x.id.startsWith('original-covenant-'))?.id;
  for(const [template,source] of sources){
   if(source.covenantUse.pact!==t.covenantUse.pact||source.covenantUse.mode!==t.covenantUse.mode)continue;
   const x=originalCovenantMethodPlan(s,a,{name:s.world.entities[id].name,template,focus:t.covenantUse.focus,...(parent?(s.targets[parent+'-prove']?.context.actorId===a?{evolves:parent}:{source:parent}):{})});
   if(feasible(x))return x;
  }
  return null;
 }
 for(const [template,source] of sources){
  for(const [,t] of roots){const parent=t.covenantUse.method,mode=source.covenantUse.mode;
   if(t.context.actorId!==a||t.covenantUse.pact!==source.covenantUse.pact||t.covenantUse.mode!==({projection:'cooperative',embodiment:'projection'})[mode])continue;
   const x=originalCovenantMethodPlan(s,a,{name:('Evolved '+s.world.entities[parent].name).slice(0,80),template,focus:t.covenantUse.focus,evolves:parent});if(feasible(x))return x;
  }
  // Prefer adapting a known demonstrated precedent, not copying its proof.
  for(const [,t] of roots){
   const id=t.covenantUse.method,focus=t.covenantUse.focus;
   if(t.context.actorId===a||!actor.knowledge.includes('fact-'+id)||t.covenantUse.law!==m.law)continue;
   const x=originalCovenantMethodPlan(s,a,{name:('Adapted '+s.world.entities[id].name).slice(0,80),template,focus,source:id});
   if(feasible(x))return x;
  }
  for(let focus=1;focus<=3;focus++){
   if(roots.some(([,t])=>t.context.actorId===a&&t.covenantUse.pact===source.covenantUse.pact&&t.covenantUse.mode===source.covenantUse.mode&&t.covenantUse.focus===focus))continue;
   const x=originalCovenantMethodPlan(s,a,{name:'Personal cooperative concentration '+focus,template,focus});
   if(feasible(x))return x;
  }
 }
 return null;
}
// Divine invention is a personal exercise of an earned anchor, not an
// automatic domain grant. Select at most one unfinished/new expression.
function npcOriginalDivine(s,a,principal){
 const m=s.divineFirmaments?.[a],actor=s.actors[a];
 if(!m?.proofs.includes('Established Divinity'))return null;
 const sources=Object.entries(s.targets).filter(([,t])=>ordinaryDivineApplication(t)&&t.context.actorId===a&&t.location===actor.location&&t.progress>0&&t.context.uses===0&&t.godhoodUse.domain===m.domain);
 const roots=Object.entries(s.targets).filter(([id,t])=>id.startsWith('original-divine-')&&id.endsWith('-prove')&&t.godhoodUse?.shaping);
 const feasible=x=>x&&!planAction(x.state,{actorId:a,targetId:x.targetId,intent:'attempt'},principal).reason;
 const resonances=Object.entries(s.history).filter(([,h])=>h.result.success&&h.result.godhood?.personalResonance?.owner===a);
 const unfinished=roots.find(([id,t])=>t.context.actorId===a&&!divineMethodProven(s,a,id.slice(0,-6)));
 if(unfinished){
  const [id,t]=unfinished,manual=id.slice(0,-6),entity=s.world.entities[manual],parent=entity.links.find(x=>x.kind==='entity'&&x.id.startsWith('original-divine-'))?.id;
  for(const [template] of sources){
   if(!parent)for(const [receipt] of resonances){const x=originalDivineMethodPlan(s,a,{name:entity.name,template,shaping:t.godhoodUse.shaping,evolves:receipt});if(x?.id===manual&&feasible(x))return x;}
   const x=originalDivineMethodPlan(s,a,{name:entity.name,template,shaping:t.godhoodUse.shaping,...(parent?{source:parent}:{})});
   if(x?.id===manual&&feasible(x))return x;
  }
  return null;
 }
 for(const [template] of sources){
  for(const [receipt,h] of resonances){const prior=h.result.godhood.personalResonance,x=originalDivineMethodPlan(s,a,{name:(prior.name+' · anchored').slice(0,80),template,shaping:prior.investment,evolves:receipt});if(feasible(x))return x;}
  for(const [id,t] of roots){
   const parent=id.slice(0,-6),shaping=t.godhoodUse.shaping;
   if(t.context.actorId===a||!actor.knowledge.includes('fact-'+parent)||t.godhoodUse.law!==m.law)continue;
   const x=originalDivineMethodPlan(s,a,{name:('Adapted '+s.world.entities[parent].name).slice(0,80),template,shaping,source:parent});
   if(feasible(x))return x;
  }
  for(let shaping=1;shaping<=3;shaping++){
   if(roots.some(([,t])=>t.context.actorId===a&&t.godhoodUse.domain===m.domain&&t.godhoodUse.shaping===shaping))continue;
   const x=originalDivineMethodPlan(s,a,{name:'Personal anchored expression '+shaping,template,shaping});
   if(feasible(x))return x;
  }
 }
 return null;
}
// Discover personal manuscripts from this actor's actual knowledge. Each
// native proof and application planner remains authoritative.
function knownPersonalMethods(s,a){
 const types=[['original-technique-','martial','technique'],['original-spell-','arcane','spell'],['original-pattern-','runic','pattern'],['original-soul-','souls','method',planSoulMethodApplication,'soulMethodApplication',ordinarySoulObservation],['original-spatial-','dimensional','method',planSpatialMethodApplication,'spatialMethodApplication',t=>ordinarySpatialApplication(t,true)],['original-genesis-','transmutation','method',planGenesisMethodApplication,'genesisMethodApplication',t=>ordinaryGenesisApplication(t,true)],['original-mystic-','mysticism','method',planMysticMethodApplication,'mysticMethodApplication',ordinaryMysticApplication],['original-covenant-','covenant','method'],['original-divine-','divineFirmaments','method',planDivineMethodApplication,'divineMethodApplication',ordinaryDivineApplication]];
 return s.actors[a].knowledge.filter(k=>k.startsWith('fact-original-')&&s.world?.entities[k.slice(5)]?.kind==='manual').flatMap(k=>{
  const id=k.slice(5),type=types.find(([prefix])=>id.startsWith(prefix));if(!type)return [];
  const [,owner,key,plan,input,context]=type;
  return s[owner]?.[a]?[{id,owner,share:{[key]:id},plan,input,context}]:[];
 });
}
// Ordinary invention competes with existing goals and native development.
// Only demonstrated work, known local production needs and held materials
// can support an automatic candidate. The shared craft planner decides.
function npcWorkshopInvention(s,a,principal){
 const actor=s.actors[a],stock=s.goods?.stocks[a],reserve=actor.agency.livelihood?.stock??{};
 if(!stock||!actor.career||!s.world)return null;
 const known=k=>actor.knowledge.includes(k),recipes=s.goods.recipes,items=s.goods.items;
 const proofs=new Set(Object.values(items).filter(i=>i.creationRecord?.maker===a).map(i=>i.creationRecord.design));
 const local=Object.entries(s.targets).filter(([id,t])=>!id.startsWith('original-')&&!id.startsWith('reproduce-')&&t.location===actor.location&&!t.secret&&t.goods?.kind==='craft'&&t.goods.uses&&!t.goods.institution&&!t.opportunity&&!t.affiliation&&(t.goods.requiresKnowledge??[]).every(known)&&(recipes[t.goods.recipe]?.creation?.knowledge??[]).every(known));
 const materialSelection=r=>{
  const selection=chooseNpcCreationMaterials(s,r,a,a,{reserve}),selected=selection&&resolveCreationMaterials(s,r,selection);
  return selected&&Object.entries(selected.recipe.inputs).every(([k,n])=>(stock[k]??0)-n>=(reserve[k]??0))?selection:null;
 };
 const preserves=r=>materialSelection(r)!==null;
 const feasible=(x,inputs)=>{
  if(!x||proofs.has(x.id))return null;
  const selection=materialSelection(x.state.goods.recipes[x.id]);
  if(selection===null)return null;
  const actualInputs={...inputs,...(Object.keys(selection).length?{materials:selection}:{})};
  return planAction(x.state,{actorId:a,targetId:x.targetId,intent:'craft',inputs:actualInputs},principal).reason?null:{...x,inputs:actualInputs};
 };
 const needs=new Map();
 for(const [id,t] of local){
  const d=recipes[t.goods.recipe]?.creation;
  if(!d?.capabilities||!d.skills.every(k=>actor.career[d.profession]?.skills.includes(k)))continue;
  const selection=materialSelection(recipes[t.goods.recipe]);if(selection===null)continue;
  if(planAction(s,{actorId:a,targetId:id,intent:'craft',...(Object.keys(selection).length?{inputs:{materials:selection}}:{})},principal).reason!=='workshop-capability')continue;
  for(const [property,value] of Object.entries(d.capabilities))needs.set(property,Math.min(value,needs.get(property)??value));
 }
 for(const p of localReproductions(s,a)){
  const d=recipes[p.id].creation;if(!Object.entries(d.properties??{}).some(([property])=>needs.has(property)))continue;
  const plan=feasible(reproductionPlan(s,a,p.inputs.reproduceDesign),p.inputs);if(plan)return plan;
 }
 if(!proofs.size)return null;
 for(const [workshop,t] of local){
  const recipe=recipes[t.goods.recipe],d=recipe?.creation,kind=items[Object.keys(recipe?.outputs??{})[0]]?.kind;
  if(!d||!proofs.has(t.goods.recipe))continue;
  if(!preserves(recipe)){
   // A proven but currently unfunded design can motivate an original
   // substitution. Preserve the known exemplar's material standards
   // when the independent artisan has no reason to accept a downgrade.
   const substitutions=[];
   for(const [slot,quantity] of Object.entries(recipe.inputs)){
    if(Object.hasOwn(d.alternatives??{},slot)||(stock[slot]??0)-Math.max(recipe.tools[slot]??0,reserve[slot]??0)>=quantity)continue;
    const item=items[slot],m=item?.material;
    if(!m?.unit||item.kind!=='material'||Object.hasOwn(d.contributors??{},slot)||Object.values(item.appraisal??{}).some(k=>!known(k)))continue;
    const dependencies=Object.entries(d.properties??{}).filter(([,slots])=>slots.includes(slot)).map(([property])=>property);
    if(!dependencies.length||dependencies.some(k=>!Number.isSafeInteger(m.properties[k])||m.properties[k]<1))continue;
    substitutions.push({slot,requirements:{unit:m.unit,form:m.form,...(m.category?{category:m.category}:{}),minimumGrade:m.grade,minimumPurity:m.purity,minimumCondition:m.condition,...(m.traits.length?{traits:[...m.traits]}:{}),properties:Object.fromEntries(dependencies.map(k=>[k,m.properties[k]]))}});
   }
   if(substitutions.length&&substitutions.length<=8){
    const design={workshop,name:(items[Object.keys(recipe.outputs)[0]].name+' · local materials').slice(0,80),substitutions};
    const plan=feasible(originalPhysicalPlan(s,a,design),{physicalDesign:design});if(plan)return plan;
   }
   continue;
  }
  if(kind==='tool'||d.facility)for(const [property,minimum] of needs){
   if(Object.hasOwn(d.properties??{},property))continue;
   for(const [material,quantity] of Object.entries(stock)){
    const item=items[material],m=item?.material;
    if(!m||quantity-(reserve[material]??0)-(recipe.inputs[material]??0)<1||Object.values(item.appraisal??{}).some(k=>!known(k))||!Number.isSafeInteger(m.properties[property])||BigInt(m.properties[property])*BigInt(m.purity)*BigInt(m.condition)<BigInt(minimum)*10000n)continue;
    const design={workshop,name:(items[Object.keys(recipe.outputs)[0]].name+' · '+property).slice(0,80),material,property,quantity:1};
    const plan=feasible(originalPhysicalPlan(s,a,design),{physicalDesign:design});if(plan)return plan;
   }
  }
  const b=d.manuscript;if(!b||b.facts.length>=32||!b.facts.every(known))continue;
  const subjects=new Set(b.facts.map(k=>s.world.facts[k]?.entityId));
  for(const fact of actor.knowledge){
   if(b.facts.includes(fact)||b.requiresKnowledge.includes(fact)||!subjects.has(s.world.facts[fact]?.entityId))continue;
   const design={workshop,name:(items[Object.keys(recipe.outputs)[0]].name+' · collected findings').slice(0,80),facts:[...b.facts,fact]};
   const plan=feasible(originalManuscriptPlan(s,a,design),{manuscriptDesign:design});if(plan)return plan;
  }
 }
 return null;
}
// The same personally earned alternatives serve self-directed discoveries
// and already established independent goals. Do not grant a new context.
function npcApplicationMethods(s,actorId){
 const methods=knownPersonalMethods(s,actorId).filter(x=>x.plan);
 const direct=[
  ...Object.entries(s.arcane?.[actorId]?.spells??{}).filter(([,v])=>v.proven).flatMap(([id])=>spellApplicationMethods(s,actorId,id).map(selection=>({id:selection,fallbackOnly:true,input:'spellApplication',plan:planSpellApplication,context:t=>!!t.arcaneUse}))),
  ...Object.entries(s.martial?.[actorId]?.depth?.techniques??{}).filter(([,v])=>v.proven).map(([id])=>({id,fallbackOnly:true,input:'techniqueApplication',plan:planTechniqueApplication,context:t=>!!t.martialUse})),
  ...Object.entries(s.runicArtifacts??{}).filter(([,v])=>v.proven&&v.owner===actorId).map(([id])=>({id,fallbackOnly:true,input:'runicApplication',plan:planRunicApplication,context:t=>!!t.runicUse}))
 ];
 return [...methods,...direct];
}
function npcApplicationAlternative(s,actorId,targetId,principal,methods){
 const a=s.actors[actorId],t=s.targets[targetId];
 if(!t?.context||t.secret||t.context.actorId!==actorId||t.location!==a.location&&!remoteSoulAction(s,{actorId,intent:'attempt'},t)||!t.context.uses||t.context.requiresKnowledge.some(k=>!a.knowledge.includes(k)))return null;
 let ordinary;
 for(const method of methods??npcApplicationMethods(s,actorId)){
  if(!method.context(t))continue;
  // Learned ordinary alternatives rescue an otherwise blocked task.
  // They must not manufacture extra development goals for already
  // feasible ordinary work or displace original invention routines.
  if(method.fallbackOnly){
   ordinary??=planAction(s,{actorId,targetId,intent:'attempt'},principal);
   if(!ordinary.reason)continue;
  }
  const inputs={[method.input]:method.id},planned=method.plan(s,{actorId,targetId,intent:'attempt',inputs},principal);
  if(!planned.reason)return {inputs,planned,fallbackOnly:!!method.fallbackOnly};
 }
 return null;
}
// Reuse the exact existing consent preference in peaceful and threatened
// decisions. A preference is never a permission or an instruction to act.
// Match a previously chosen policy, not a general willingness to help.
// Network requests retain exact intensity, channel, targets and duration.
function networkAuthorizationPolicy(previous,use){
 const old=previous?.combat,c=use?.combat;
 if(previous?.covenantUse?.mode!=='network'||previous.covenantUse.network!==use.covenantUse.network||!old||!c||old.kind!==c.kind)return false;
 const canonical=x=>JSON.stringify(x??null);
 if((old.investment??1)!==(c.investment??1)||old.outputCap!==c.outputCap||old.tempo!==c.tempo)return false;
 if(c.kind==='strike')return old.opponent===c.opponent&&old.damageKind===c.damageKind;
 if(c.kind==='area')return old.damageKind===c.damageKind&&canonical([...old.opponents].sort())===canonical([...c.opponents].sort());
 if(c.kind==='guard')return old.mode===c.mode&&old.against===c.against;
 return c.kind==='reinforce'&&old.replace===c.replace&&old.allocation?.focus===c.allocation?.focus&&old.allocation?.output===c.allocation?.output&&old.allocation?.seconds===c.allocation?.seconds;
}
function authorizationPartner(s,actorId,p,targetId){
 if(p?.kind==='authorize-network'){
  const n=s.covenantNetworks?.[p.subject],key=networkAuthorizationMember(s,actorId,p,targetId);
  if(!key||!n.state?.formed||!n.state.joined[key]||!s.actors[actorId].knowledge.includes(n.fact))return null;
  return {pact:s.covenantPacts[key],deadline:Math.min(...n.pacts.map(k=>s.covenantPacts[k].state?.until??0)),network:n};
 }
 const b=s.covenantPacts?.[p?.subject];
 return ['authorize-technique','project-spirit'].includes(p?.kind)&&b?.spirit===actorId?{pact:b,deadline:b.state?.until??0}:null;
}
function cooperativeAuthorizationChoices(s,actorId){
 const a=s.actors[actorId],n=a.agency,choices=[],known=new Set(a.knowledge),authored=new Set(n.goals.filter(g=>!g.done).map(g=>g.targetId));
 if(!s.covenant?.[actorId]||!a.living?.health.hp)return choices;
 // Respect existing recurring cooperative authorization policies. A new
 // design supplies an eligible proposal, not a grant or a new motive.
 for(const [id,t] of Object.entries(s.targets)){
  const p=t.covenant,partner=authorizationPartner(s,actorId,p,id);if(!partner||t.location!==a.location||t.secret||t.opportunity)continue;
  const use=s.targets[p.target],b=partner.pact;
  if(!use?.covenantUse||partner.network&&use.covenantUse.network!==p.subject)continue;
  const method=!partner.network&&use.covenantUse.method&&s.actors[b.initiator].knowledge.includes('fact-'+use.covenantUse.method);
  // A successfully drafted combat request is visible to its own partner
  // through the same explicit recurring authorization policy. Such a
  // policy is a preference, not a grant: actual independent action,
  // reserve payment and exact permission are still required.
  const request=p.target.startsWith('covenant-combat-')&&s.targets[p.target+'-prepare']?.progress>0&&use.context.uses===1&&(use.covenantUse.guardian?use.progress===0:(partner.network?['strike','area','guard','reinforce']:['strike','guard']).includes(use.combat?.kind));
  if(!method&&!request)continue;
  const policy=n.goals.find(g=>{
   const original=s.targets[g.targetId]?.covenant,previous=s.targets[original?.target];
   if(!g.repeat||g.done||g.intent!=='cultivate-covenant'||(g.nextAt??0)>s.time||g.requiresKnowledge&&!known.has(g.requiresKnowledge)||original?.kind!==p.kind||original.subject!==p.subject)return false;
   // Permission to assist research or crafting is not permission to
   // attack. A recurring combat preference stays scoped to its prior
   // opponent or counter channel and the same cooperative mode.
   if(use.covenantUse.guardian||previous?.covenantUse?.guardian)return request&&!partner.network&&sameGuardianPolicy(previous,use);
   if(!request)return !previous?.combat;
   if(partner.network)return networkAuthorizationPolicy(previous,use);
   const c=use.combat,old=previous?.combat;
   return previous?.covenantUse?.mode===use.covenantUse.mode&&old?.kind===c.kind&&(c.kind==='strike'?old.opponent===c.opponent&&old.damageKind===c.damageKind&&old.imbue===c.imbue&&old.followUp===c.followUp&&(!c.imbue||old.investment===c.investment&&old.tempo===c.tempo)&&old.boundWeapon===c.boundWeapon&&old.style?.fact===c.style?.fact&&old.style?.move===c.style?.move:old.against===c.against);
  });
  if(!policy||authored.has(id))continue;
  choices.push({id,source:'native-development',targetId:id,intent:'cultivate-covenant',motive:policy.motive,priority:policy.priority,repeat:false,done:false});
 }
 return choices;
}
// A selected, otherwise legal authorization can motivate actual recovery
// by its own spirit. The same native planner determines the shortfall;
// no preview grants permission, changes the pact or moves either party.
function cooperativeAuthorizationRecovery(s,actorId,principal,goals){
 const a=s.actors[actorId],targets={},choices=[],m=s.covenant?.[actorId];
 if(!m)return {targets,choices};
 let options;
 for(const g of goals){
  const t=s.targets[g.targetId],p=t?.covenant,partner=authorizationPartner(s,actorId,p,g.targetId),use=s.targets[p?.target];
  if(!partner||!use?.context?.uses||!partner.pact.state||t.secret||t.opportunity||t.location!==a.location)continue;
  if(!g.source&&(g.done||(g.nextAt??0)>s.time||g.requiresKnowledge&&!a.knowledge.includes(g.requiresKnowledge)))continue;
  const native=prepareCovenant(s,{actorId,targetId:g.targetId},t);
  const reason=native.reason??(native.action?.cost>a.mana?'resource':null);
  if(!['covenant-resonance','covenant-strain','resource'].includes(reason))continue;
  const deadline=partner.deadline-p.seconds-use.context.seconds-(use.combat?.kind==='reinforce'?use.combat.allocation?.seconds??0:0);
  options??=[...Object.entries(s.targets),...Object.entries(contextualTraining(s,actorId)).map(([id,x])=>[id,x.target])];
  const candidates=[],blocked=new Set();
  const collect=need=>{
   for(const [id,x] of options){
    if(x.location!==a.location||x.secret||x.opportunity||id===g.targetId)continue;
    const d=recoveryDefinition(s,actorId,x),mana=need==='resource';
    const exact=mana?d?.resource==='mana'||!!x.healthCare?.manaRecovery:need==='covenant-resonance'?d?.resource==='CRU':d?.resource==='covenant-strain';
    if(!exact||d&&d.system!=='covenant'&&d.system!=='arcane')continue;
    const intent=d?.intent??'rest',planning=s.targets[id]?s:{...s,targets:{...s.targets,[id]:x}},plan=planAction(planning,{actorId,targetId:id,intent},principal);
    if(plan.reason){blocked.add(plan.reason);continue;}
    if(s.time+plan.action.seconds>deadline)continue;
    const gain=mana?plan.care?.manaGain??plan.arcane?.gain??0:need==='covenant-resonance'?plan.covenant?.gain??0:plan.covenant?.relief??0;
    if(gain<=0)continue;
    candidates.push({id,x,intent,score:gain/plan.action.seconds,seconds:plan.action.seconds});
   }
  };
  collect(reason);
  // A real blocked circulation may require strain relief or shared mana
  // first. Each of these remains a separately paid, competing action.
  if(!candidates.length&&reason==='covenant-resonance'&&blocked.has('covenant-strain'))collect('covenant-strain');
  if(!candidates.length&&reason!=='resource'&&blocked.has('resource'))collect('resource');
  candidates.sort((a,b)=>b.score-a.score||a.seconds-b.seconds||(a.id<b.id?-1:a.id>b.id?1:0));
  const best=candidates[0];if(!best||choices.some(x=>x.targetId===best.id))continue;
  if(!s.targets[best.id])targets[best.id]=best.x;
  choices.push({id:best.id,source:'native-development',targetId:best.id,intent:best.intent,motive:g.motive,priority:g.priority,repeat:false,done:false});
 }
 return {targets,choices};
}
// The native menu, research menu and NPC opportunities use the same live
// terms. An archived source or a spent opening cannot advertise a free task.
function currentResearchOptions(s,actorId,principal){
 return researchOptions(s,actorId).flatMap(option=>{
  const {targetId,intent}=option,t=s.targets[targetId];
  if(!t.context.manifestation)return [option];
  const p=planAction(s,{actorId,targetId,intent},principal);
  return p.reason?[]:[{...option,cost:p.action.cost,...accessQuote(p)}];
 });
}
function npcDevelopmentChoices(s,actorId,principal,applicationMethods,localTargets){
 const a=s.actors[actorId],n=a.agency,choices=[],targets={},shares={},applications={};
 if(!a.living?.health.hp)return {choices,targets,shares};
 const authored=new Set(n.goals.filter(g=>!g.done).map(g=>g.targetId)),known=new Set(a.knowledge);
 for(const option of currentResearchOptions(s,actorId,principal))if(!authored.has(option.targetId))choices.push({id:option.targetId,source:'research',targetId:option.targetId,intent:'attempt',motive:'growth',priority:30,repeat:false,done:false});
 // Teaching is a voluntary ordinary aid goal, not a forced transfer.
 // Limit to one locally known trusted compatible recipient per decision.
 if(n.personality.compassion>=50){
  const methods=knownPersonalMethods(s,actorId);
  offer: for(const [recipient,relation] of Object.entries(n.relationships).sort(([a],[b])=>a<b?-1:a>b?1:0)){
   if(relation.resentment>20||s.actors[recipient]?.location!==a.location)continue;
   for(const method of methods){
    const priority=nativeTransmissionPriority(s,actorId,recipient,method.owner);
    if(!priority)continue;
    const share=formulaSharePlan(s,actorId,{...method.share,recipient});if(!share)continue;
    targets[share.id]=share.target;shares[share.id]=share;
    choices.push({id:share.id,source:'native-development',targetId:share.id,intent:'attempt',motive:'aid',priority,repeat:false,done:false});
    break offer;
   }
  }
 }
 choices.push(...cooperativeAuthorizationChoices(s,actorId));
 // A chosen career may require learning, a credential and its own
 // prerequisite lesson before the original paid work is possible. Use
 // the ordinary planner for each individual decision. No queued chain,
 // invented admission, automatic wage or awarded mastery.
 if(s.economy?.professions&&n.goals.some(g=>!g.done&&s.targets[g.targetId]?.profession)){
  const disclosed=t=>t?.location===a.location&&t.profession?.uses&&!t.secret&&!t.opportunity&&!t.profession.requiresKnowledge?.some(k=>!known.has(k));
  const proofs=new Set(n.goals.filter(g=>!g.done).flatMap(g=>s.targets[g.targetId]?.profession?.recognition?.demonstrations??[]));
  const lessons=localTargets.filter(([id,t])=>{
   if(!disclosed(t))return false;
   if(proofs.has(id))return true;
   const p=t.profession;
   return ['apprentice','qualify'].includes(p.kind)||p.kind==='work'&&p.wage>p.fee&&Object.hasOwn(s.economy.professions[p.profession]?.techniques??{},p.skill);
  });
  const eligibleGoal=g=>!g.done&&(g.nextAt??0)<=s.time&&(!g.requiresKnowledge||known.has(g.requiresKnowledge))&&!g.inputs&&['work','apprentice','qualify'].includes(g.intent)&&disclosed(s.targets[g.targetId])&&s.targets[g.targetId].profession.kind===g.intent;
  // In this bounded read-only pass, assess funding only when the actual
  // planner reports a resource shortfall. Never commit the preview.
  let capacity,funded;
  const assess=(id,t,intent)=>{
   const request={actorId,targetId:id,intent},plan=planAction(s,request,principal);
   if(plan.reason!=='resource')return {reason:plan.reason};
   capacity??=s.arcane?.[actorId]?.circle>=0?arcaneView(s,actorId).arcane.capacity:0;
   funded??={...s,actors:{...s.actors,[actorId]:{...a,mana:Math.max(a.mana,100,capacity)}}};
   const preview=planAction(funded,request,principal);
   return preview.reason?{reason:preview.reason}:{reason:'resource',needed:preview.action.cost};
  };
  const add=(id,t,intent,goal)=>{
   if(authored.has(id))return false;
   const planning=s.targets[id]?s:{...s,targets:{...s.targets,[id]:t}};
   if(planAction(planning,{actorId,targetId:id,intent},principal).reason)return false;
   if(!s.targets[id])targets[id]=t;
   choices.push({id,source:'native-development',targetId:id,intent,motive:goal.motive,priority:goal.priority,repeat:false,done:false});return true;
  };
  const recover=(needed,goal)=>{
   if(!needed)return false;
   if(capacity>=needed){
    const candidates=[...localTargets,...Object.entries(contextualTraining(s,actorId)).filter(([,x])=>x.key==='arcane').map(([id,x])=>[id,x.target])];
    for(const [id,t] of candidates){
     const d=recoveryDefinition(s,actorId,t);
     if(d?.system==='arcane'&&d.resource==='mana'&&plainTraining(t,'arcane')&&add(id,t,d.intent,goal))return true;
    }
   }
   for(const [id,t] of localTargets)if(t.healthCare?.manaRecovery?.ceiling>=needed&&!t.secret&&!t.opportunity&&add(id,t,'rest',goal))return true;
   return false;
  };
  // Existing autonomous work may also need funding, but only an explicit
  // personal goal motivates a new course of study.
  if(localTargets.some(([,t])=>disclosed(t)&&professionalTerms(t.profession).cost>a.mana)){
   for(const g of rankedGoals(s,actorId)){
    if(!eligibleGoal(g))continue;
    const result=assess(g.targetId,s.targets[g.targetId],g.intent);
    if(result.reason==='resource'&&recover(result.needed,g))break;
   }
  }
  if(lessons.length){
   const capabilityBlocked=x=>['professional-capability','professional-recognition'].includes(x.reason);
   for(const goal of n.goals){
    if(!eligibleGoal(goal))continue;
    const target=s.targets[goal.targetId],p=professionalPrerequisites(s,target.profession);
    if(!capabilityBlocked(assess(goal.targetId,target,goal.intent)))continue;
    const career=a.career?.[p.profession];
    // Direct prerequisites take precedence. One required examination can
    // expose a further lesson requirement; it does not grant the exam.
    const requirements=[p],missing=missingDemonstrations(s,actorId,p.profession,p.recognition?.demonstrations);
    for(const [id,t] of lessons){
     if(id===goal.targetId||!missing.has(id)&&!professionalQualificationNeeded(career,t.profession,p))continue;
     if(capabilityBlocked(assess(id,t,t.profession.kind)))requirements.push(professionalPrerequisites(s,t.profession));
    }
    const candidates=lessons.filter(([id,t])=>id!==goal.targetId&&!authored.has(id)&&
     (missing.has(id)||requirements.some(required=>professionalGoalDependency(career,t.profession,required,s)))
    ).map(([id,t])=>({id,t,intent:t.profession.kind,result:assess(id,t,t.profession.kind)}));
    const ready=candidates.find(x=>!x.result.reason);
    if(ready&&add(ready.id,ready.t,ready.intent,goal))break;
    if(candidates.some(x=>x.result.reason==='resource'&&recover(x.result.needed,goal)))break;
    // A blocked lesson can motivate a request through mentorshipGoals.
    // The ordinary planner still refuses the lesson until consent exists.
    for(const x of candidates)if(x.intent==='apprentice'&&x.result.reason==='mentorship-consent')
     choices.push({id:x.id,source:'native-development',targetId:x.id,intent:x.intent,motive:goal.motive,priority:goal.priority,repeat:false,done:false});
   }
  }
 }
 // Avoid expensive native planning for actors with neither a native discipline nor a workshop career.
 // A mobile construct can fund its own intended journey without acquiring
 // a Runic discipline or a separately authored charging station. Only
 // attempt this when an existing local route goal fails for native power.
 const body=mobileArtifact(s,actorId);
 if(body&&body.v.integrity&&a.mana>0){
  for(const g of n.goals){
   const route=s.targets[g.targetId];
   if(g.done||g.intent!=='move'||!route?.travel||route.location!==a.location||g.nextAt>s.time||g.requiresKnowledge&&!known.has(g.requiresKnowledge))continue;
   const movement={actorId,intent:'move',targetId:g.targetId,...(g.inputs?{inputs:g.inputs}:{})};
   if(planAction(s,movement,principal).reason!=='runic-capability')continue;
   // Prepare the ordinary route with hypothetical charge, then calculate
   // its actual duration and mana cost. Only real affordable charging
   // actions are proposed; the hypothetical state is never committed.
   const funded={...s,runicArtifacts:{...s.runicArtifacts,[body.id]:{...body.v,charge:Math.min(Number.MAX_SAFE_INTEGER,body.v.charge+a.mana)}}};
   const routePlan=planAction(funded,movement,principal);if(routePlan.reason)continue;
   const candidates=mobileChargeForTravel(s,actorId,routePlan.action.seconds,routePlan.action.cost);
   if(!candidates)continue;
   for(const {targetId,target} of candidates){
    const id=targetId??'native-training-'+hash(['runic',target]).slice(0,32);
    const planning=s.targets[id]?s:{...s,targets:{...s.targets,[id]:target}};
    if(!authored.has(id)&&!planAction(planning,{actorId,intent:'cultivate-runic',targetId:id},principal).reason){if(!s.targets[id])targets[id]=target;choices.push({id,source:'native-development',targetId:id,intent:'cultivate-runic',motive:'survival',priority:45,repeat:false,done:false});}
   }
   if(choices.some(x=>x.intent==='cultivate-runic'&&x.motive==='survival'))break;
  }
 }
 if(!Object.values(trainingOwners).some(owner=>s[owner]?.[actorId])&&(!Object.keys(a.career??{}).length||!s.goods?.stocks[actorId]))return {choices,targets,shares,applications};
 // Personally authored practice competes with other duties. A real
 // growth trial can refine any of the eight paths. Do not choose a
 // sacrifice, revelation, shared grant or temporary activation to idle.
 for(const [id,t] of localTargets){
  const c=t.context,b=c?.manifestation;
  if(!b?.growth||b.growth.stage==='true'||b.grant||b.support||c.actorId!==actorId||t.secret||!c.uses||
     authored.has(id)||!localArtTask(t)||c.requiresKnowledge.some(k=>!known.has(k)))continue;
  if(!planAction(s,{actorId,targetId:id,intent:'attempt'},principal).reason)
   choices.push({id,source:'native-development',targetId:id,intent:'attempt',motive:'growth',priority:35,repeat:false,done:false});
 }
 // A spirit's explicit, already resolved grant may motivate the
 // practitioner's own optional growth. Never infer a new authorization
 // from a generic relationship or automatically charge either partner.
 for(const [id,t] of localTargets){
  const u=t.covenantUse,b=s.covenantPacts?.[u?.pact];
  if(!u?.guardian||b?.initiator!==actorId||b.state?.permission?.target!==id||authored.has(id))continue;
  if(!planAction(s,{actorId,targetId:id,intent:'attempt'},principal).reason)choices.push({id,source:'native-development',targetId:id,intent:'attempt',motive:'growth',priority:40,repeat:false,done:false});
 }
 // Actual useful tasks compete with invention. Select only a known local
 // unfinished observation with a genuine new finding; never fabricate a
 // context, reward, resource or result to exercise a personal method.
 // An existing draft can compete for an actual separately authorized
 // demonstration; never invent permission or compel the spirit to grant it.
 for(const [id,t] of localTargets){
  const method=t.covenantUse?.method;
  if(!method||t.context?.actorId!==actorId||t.location!==a.location||!t.context.uses||!t.context.successFacts.includes('fact-'+method+'-proven')||!known.has('fact-'+method)||authored.has(id))continue;
  if(!planAction(s,{actorId,targetId:id,intent:'attempt'},principal).reason)choices.push({id,source:'native-development',targetId:id,intent:'attempt',motive:'growth',priority:40,repeat:false,done:false});
 }
 for(const [id,t] of localTargets){if(authored.has(id)||t.secret||!(t.mysticismUse?.personal||t.godhoodUse?.personal))continue;if(!['mysticism','godhood'].some(k=>registeredDivineProof(s,actorId,t,k)))continue;if(!planAction(s,{actorId,targetId:id,intent:'attempt'},principal).reason)choices.push({id,source:'native-development',targetId:id,intent:'attempt',motive:'growth',priority:30,repeat:false,done:false});}
 const methods=applicationMethods();
 if(methods.length)for(const [id,t] of localTargets){
  if(t.secret||t.location!==a.location||t.context?.actorId!==actorId||!t.context.uses||!t.context.successFacts.some(k=>!known.has(k))||t.context.requiresKnowledge.some(k=>!known.has(k)))continue;
  if(authored.has(id))continue;
  const application=npcApplicationAlternative(s,actorId,id,principal,methods);
  // An opportunistic ordinary substitution is less urgent than an
  // already motivated invention (25) or unfinished native study (35).
  // Established duties retain their own authored priority in selectNpc.
  if(application){applications[id]=application;choices.push({id,source:'native-development',targetId:id,intent:'attempt',motive:'growth',priority:application.fallbackOnly?20:40,repeat:false,done:false});}
 }
 const add=(key,t,id='native-training-'+hash([key,t]).slice(0,32),motive='growth',priority=35)=>{
  if(authored.has(id))return;
  const actual=s.targets[id]??t;
  if(actual.location!==a.location)return;
  if(!s.targets[id])targets[id]=t;
  choices.push({id,source:'native-development',targetId:id,intent:'cultivate-'+key,motive,priority,repeat:false,done:false});
 };
 for(const x of inheritanceTrainingView(s,actorId,(targetId,intent)=>planAction(s,{actorId,targetId,intent},principal)))add(x.system,s.targets[x.targetId],x.targetId,'growth',45);
 for(const [id,t] of localTargets){
  if(id.startsWith('formula-read-')&&t.context?.actorId===actorId&&t.context.uses&&t.location===a.location&&t.context.successFacts.some(k=>!known.has(k)&&(k.startsWith('fact-original-divine-')?!!s.divineFirmaments?.[actorId]:k.startsWith('fact-original-covenant-')?!!s.covenant?.[actorId]:k.startsWith('fact-original-mystic-')?!!s.mysticism?.[actorId]:k.startsWith('fact-original-genesis-')?!!s.transmutation?.[actorId]:k.startsWith('fact-original-spatial-')?!!s.dimensional?.[actorId]:k.startsWith('fact-original-soul-')?!!s.souls?.[actorId]:k.startsWith('fact-original-technique-')?!!s.martial?.[actorId]:k.startsWith('fact-original-pattern-')?!!s.runic?.[actorId]:!!s.arcane?.[actorId]))&&!authored.has(id))choices.push({id,source:'native-development',targetId:id,intent:'attempt',motive:'growth',priority:35,repeat:false,done:false});
  if(knownManualPractice(s,actorId,'arcane',t)||t.arcane?.subject?.startsWith?.('original-spell-')&&plainTraining(t,'arcane')&&known.has(s.arcaneSpells?.[t.arcane.subject]?.manual)||t.arcane?.kind==='develop-application'&&personalArcaneFormula(s,actorId,t.arcane.subject))add('arcane',t,id);
  if(knownManualPractice(s,actorId,'martial',t)||t.martial?.subject?.startsWith?.('original-technique-')&&plainTraining(t,'martial')&&known.has(s.martialTechniques?.[t.martial.subject]?.knowledge))add('martial',t,id);
  const runic=t.runic,patternId=runic&&(['draft-pattern','practice-pattern'].includes(runic.kind)?runic.subject:s.runicSites?.[runic.subject]?.pattern);
  if(knownManualPractice(s,actorId,'runic',t))add('runic',t,id);
  else if(patternId?.startsWith('original-pattern-')&&known.has(s.runicPatterns?.[patternId]?.manual)){
   const creator=s.world?.entities[patternId]?.links.some(x=>x.kind==='actor'&&x.id===actorId);
   if(['draft-pattern','practice-pattern'].includes(runic.kind)||creator&&['inscribe','charge-core'].includes(runic.kind)&&runic.subject===patternId+'-site'&&!runicSignatureComplete(s,runic.subject))add('runic',t,id);
  }
  if(id.startsWith('original-pattern-')&&t.runicUse?.site&&t.context?.actorId===actorId&&t.location===a.location&&t.context.uses&&s.runicArtifacts?.[t.runicUse.site]?.owner===actorId&&!runicSignatureComplete(s,t.runicUse.site)&&!s.runicArtifacts[t.runicUse.site].personalApplications?.includes(t.runicUse.application)&&!authored.has(id))choices.push({id,source:'native-development',targetId:id,intent:'attempt',motive:'growth',priority:35,repeat:false,done:false});
 }
  // A dormant conduit may make an already chosen local duty feasible.
  // Preview only paid activation; actual selection and resolution still roll.
 const offerLatticeActivation=(id,target)=>{
   const subject=target.runic.subject,v=s.runicArtifacts?.[subject],field=v?.personalLattice;
   if(!field?.conduit||!plainTraining(target,'runic'))return;
   const planning={...s,targets:{...s.targets,[id]:target}};
   const activation=planAction(planning,{actorId,targetId:id,intent:'cultivate-runic'},principal);
   if(activation.reason)return;
   const end=s.time+activation.action.seconds,debit=activation.runic.latticeDebit;
   const preview={...s,time:end,actors:{...s.actors,[actorId]:{...a,mana:a.mana-activation.action.cost}},runicArtifacts:{...s.runicArtifacts,[subject]:{...v,charge:v.charge-debit.charge,integrity:v.integrity-debit.wear,personalLattice:{...field,until:end+120}}}};
   for(const goal of n.goals){
    const task=s.targets[goal.targetId];
    if(goal.done||goal.intent!=='attempt'||goal.inputs||task?.secret||task?.combat||task?.location!==a.location||task.context?.actorId!==actorId||!field.members.includes(task.runicUse?.site))continue;
    const request={actorId,targetId:goal.targetId,intent:'attempt'};
    if(!['runic-capability','runic-charge'].includes(planAction(s,request,principal).reason)||npcApplicationAlternative(s,actorId,goal.targetId,principal,applicationMethods())||planAction(preview,request,principal).reason)continue;
    add('runic',target,id,goal.motive,goal.priority);break;
   }
 };
 for(const [id,target] of localTargets)if(target.runic?.kind==='raise-personal-lattice')offerLatticeActivation(id,target);
 // A first personal vessel is an actual creative development choice.
 // A practitioner who has experienced spiritual injury may prepare for
 // future loss; a healthy or already established practitioner does not
 // repeatedly mint or raise temporary imprints while idle. Prefer an
 // authored personal expression; otherwise derive a plain individual
 // expression from a proved method, leaving its appearance open to GM authorship.
 const soul=s.souls?.[actorId],vessels=soul?.manifestations?.personalVessels;
 if(soul?.proofs.length>=9&&soul.integrity<100&&soul.integrity>0&&soul.consciousness>0){
  let offered=false;
  const offerFirstVessel=(id,target)=>{
   const p=target.soul;
   if(!plainTraining(target,'soul')||p.kind!=='manifest-soul-vessel'||vessels?.[p.subject]||p.expression?.mode||authored.has(id))return false;
   const planning=s.targets[id]?s:{...s,targets:{...s.targets,[id]:target}};
   if(planAction(planning,{actorId,targetId:id,intent:'cultivate-soul'},principal).reason)return false;
   add('soul',target,id,'growth',50);return true;
  };
  for(const [id,target] of localTargets)if(target.soul?.kind==='manifest-soul-vessel'&&offerFirstVessel(id,target)){offered=true;break;}
  if(!offered&&!Object.keys(vessels??{}).length)for(const [key,source] of targetEntries(s)){
   if(!key.startsWith('original-soul-')||!key.endsWith('-prove')||source.soulAccess?.personal!==actorId||!['projection','incarnation'].includes(source.soulAccess.form))continue;
   const subject=key.slice(0,-6),name=s.world?.entities[subject]?.name;
   if(!name||!soulMethodProven(s,actorId,subject))continue;
   const expression={name:(name+' · Identity vessel').slice(0,80),appearance:'An individually shaped spiritual imprint of '+a.living.name},target={location:a.location,progress:0,soul:{law:soul.law,kind:'manifest-soul-vessel',subject,expression,seconds:6,dc:8,cost:0,su:16}};
   const id='native-training-'+hash(['soul',target]).slice(0,32);
   if(offerFirstVessel(id,target))break;
  }
 }
 // A wounded independent practitioner may use its own paid imprint.
 // No idle activation or fabricated consent. It competes with other goals.
 const offerVesselRecovery=(id,target)=>{
  if(!plainTraining(target,'soul')||target.soul.kind!=='restore-soul-vessel')return;
  const planning=s.targets[id]?s:{...s,targets:{...s.targets,[id]:target}};
  if(!planAction(planning,{actorId,targetId:id,intent:'cultivate-soul'},principal).reason)add('soul',target,id,'survival',75);
 };
 for(const [id,target] of localTargets)if(target.soul?.kind==='restore-soul-vessel')offerVesselRecovery(id,target);
 // A purposeful inventory objective may motivate an independent spatial
 // artisan to originate or reopen a personal aperture. The target itself
 // establishes the intended goods and destination; no idle storage shuffle.
 const space=s.dimensional?.[actorId];
 if(space?.pocket&&s.embodiedAscension===true&&s.dimensionalLaws[space.law]?.refinementLaw){
  const f=space.pocketForm,live=space.pocketAperture?.remaining&&space.pocketAperture.until>s.time;
  if(!live)for(const goal of rankedGoals(s,actorId)){
   const task=s.targets[goal.targetId],p=task?.dimensional;
   if(goal.done||goal.intent!=='cultivate-dimensional'||goal.inputs||task?.secret||!p?.aperture||p.subject!==space.pocket||p.law!==space.law||!['store-pocket','retrieve-pocket'].includes(p.kind)||goal.requiresKnowledge&&!known.has(goal.requiresKnowledge))continue;
   const from=p.kind==='store-pocket'?actorId:space.pocket,to=from===actorId?space.pocket:actorId,stocks=s.goods?.stocks;
   if((stocks?.[from]?.[p.item]??0)<p.amount||!stocks?.[to])continue;
   if(task.location!==a.location&&!routeToward(s,a,task.location).length)continue;
   // Only a genuinely feasible paid formation is proposed. Preview the
   // outcome on a disposable copy, including costs and the intended contact.
   const offer=(id,target)=>{
    if(!plainTraining(target,'dimensional')||target.secret||target.dimensional.kind!=='shape-pocket-aperture'||authored.has(id))return false;
    const planning=s.targets[id]?s:{...s,targets:{...s.targets,[id]:target}};
    const start=planAction(planning,{actorId,targetId:id,intent:'cultivate-dimensional'},principal);if(start.reason)return false;
    const preview=planningDraft(s);preview.time+=start.action.seconds;preview.actors[actorId].mana-=start.action.cost;
    applyDimensional(preview,{actorId},start.dimensional,true);
    // Account for the ordinary routine's next due time after every
    // separate action. Follow the actual known route instead of assuming
    // arrival after the first leg. Restrict preview to plain travel; other
    // movement owners retain their own costs, consent and access rules.
    const actor=preview.actors[actorId],seen=new Set(),interval=n.routine?.interval??0;
    preview.time+=interval;
    while(task.location!==actor.location){
     if(seen.has(actor.location)||preview.time>=preview.dimensional[actorId].pocketAperture.until)return false;
     seen.add(actor.location);
     const legs=routeToward(preview,actor,task.location),id=legs[0],route=preview.targets[id];
     if(!route?.travel||Object.keys(route).some(k=>!['location','progress','travel'].includes(k)))return false;
     const leg=planAction(preview,{actorId,targetId:id,intent:'move'},principal);
     if(leg.reason||leg.travel?.to!==route.travel.to||leg.travel.journey||leg.travel.burden)return false;
     actor.location=leg.travel.to;actor.mana-=leg.action.cost;preview.time+=leg.action.seconds+interval;
    }
    if(prepareDimensional(preview,{actorId},task).reason)return false;
    add('dimensional',target,id,goal.motive,goal.priority);return true;
   };
   let offered=false;
   for(const [id,target] of localTargets)if(target.dimensional?.kind==='shape-pocket-aperture'&&offer(id,target)){offered=true;break;}
   if(offered)break;
   const candidates=f?[{name:f.name,appearance:f.appearance,method:f.method}]:targetEntries(s).flatMap(([id,t])=>{
    if(!id.startsWith('original-spatial-')||!id.endsWith('-prove')||t.dimensionalUse?.personal!==actorId||t.dimensionalUse.application!=='fold')return [];
    const method=id.slice(0,-6),name=s.world?.entities[method]?.name;
    return name&&spatialMethodProven(s,actorId,method)?[{name:(name+' · Pocket').slice(0,80),appearance:('An individually shaped spatial aperture of '+a.living.name).slice(0,240),method}]:[];
   });
   for(const expression of candidates){
    const forms=space.anchors.filter(k=>s.dimensionalAnchors[k]?.location===a.location).map(anchor=>({anchor,expression:{...expression,mode:'mobile'}}));
    if(f?.transfers)forms.push({expression:{...expression,mode:'interior'}});
    for(const fields of forms){
     const target={location:a.location,progress:0,dimensional:{law:space.law,kind:'shape-pocket-aperture',subject:space.pocket,seconds:4,dc:8,...fields}};
     if(offer('native-training-'+hash(['dimensional',target]).slice(0,32),target)){offered=true;break;}
    }
    if(offered)break;
   }
   if(offered)break;
  }
 }
 const portable=contextualTraining(s,actorId);
 // A personal reserve is part of being ready for a surprise encounter.
 // Use an ordinary, optional, local goal. Tactical decisions, restraints,
 // active incidents and urgent commitments retain their own priorities.
 if(s.embodiedAscension&&!a.wildlife&&personalOwners.some(([,owner])=>s[owner]?.[actorId])&&!activeControl(s,actorId)&&!activeRecovery(s,actorId)&&
    !n.goals.some(g=>!g.done&&(g.nextAt??0)<=s.time&&(s.targets[g.targetId]?.combat||g.priority>=80&&['survival','duty'].includes(g.motive)))&&
    (n.combatTactics||!n.memory.length||!combatAwareness(s,actorId).threats.size)){
  const offers=[...localTargets,...Object.entries(portable).map(([id,x])=>[id,x.target])];
  // A completely dry Runic core may have no currently payable route.
  // Its real maintenance quote can still motivate ordinary mana rest.
  if(!a.mana&&s.runic?.[actorId])for(const t of portableChargeCandidates(s,actorId,true))
   offers.push(['native-training-'+hash(['runic',t]).slice(0,32),t]);
  const candidates=offers.filter(([id,t])=>!authored.has(id)&&(t.healthCare?.manaRecovery?Object.keys(t).every(k=>['location','progress','healthCare'].includes(k)):personalOwners.some(([key])=>plainTraining(t,key))));
  const option=peacefulReadiness(s,actorId,candidates,(id,t,intent)=>planAction(s.targets[id]?s:{...s,targets:{...s.targets,[id]:t}},{actorId,targetId:id,intent},principal));
  if(option){
   const {id,t,intent,priority}=option;
   if(!s.targets[id])targets[id]=t;
   choices.push({id,source:'native-development',targetId:id,intent,motive:'growth',priority,repeat:false,done:false,readiness:true});
  }
 }
 // Actual self-restoration may motivate protective reserve anatomy.
 // Do not repeatedly grow temporary organs on quiet turns.
 const biology=s.transmutation?.[actorId];
 if(s.embodiedAscension===true&&biology?.proofs.length>=7&&s.transmutationLaws[biology.law]?.refinementLaw){
  const forms=biology.personalForms??{},body=biology.form,active=body?.signature&&body.until>s.time,health=a.living.health;
  const offer=(id,target,motive,priority)=>{
   if(authored.has(id)||!plainTraining(target,'transmutation')||target.secret)return false;
   const planning=s.targets[id]?s:{...s,targets:{...s.targets,[id]:target}};
   if(planAction(planning,{actorId,targetId:id,intent:'cultivate-transmutation'},principal).reason)return false;
   add('transmutation',target,id,motive,priority);return true;
  };
  // A known, explicitly chosen medical objective may justify cultivating
  // an outward personal nursery. Never request or infer patient assent.
  for(const goal of rankedGoals(s,actorId)){
   const task=s.targets[goal.targetId],p=task?.transmutation,c=s.genesisCare?.[p?.patient];
   if(goal.done||goal.intent!=='cultivate-transmutation'||goal.inputs||goal.requiresKnowledge&&!known.has(goal.requiresKnowledge)||task?.secret||task?.location!==a.location||!['implant-genesis-grafts','implant-genesis-reserve'].includes(p?.kind)||!p.site||p.law!==biology.law||c?.healer!==actorId||c.target!==goal.targetId||c.until<s.time+p.seconds)continue;
   const site=s.genesisSites?.[p.site],form=forms[p.subject],patient=s.actors[p.patient],prior=site?.nursery;
   if(site?.owner!==actorId||site.location!==a.location||!form?.evolves||!form.grafts||prior&&prior.foundation!==p.subject||patient?.location!==a.location||!patient.living?.health.hp)continue;
   const reserve=p.kind==='implant-genesis-reserve',needed=reserve?[p.organ]:p.injuries.map(x=>x.organ),available=[...(prior?.spares??[])],possible=[...form.organs];
   if(reserve?(s.genesisImplants?.[p.patient]?.status==='active'||patient.living.health.injuries.some(y=>y.site===p.organ)):!p.injuries.every(x=>patient.living.health.injuries.some(y=>y.id===x.id&&y.site===x.organ)))continue;
   if(!needed.every(k=>{const j=possible.indexOf(k);if(j<0)return false;possible.splice(j,1);return true;}))continue;
   if(needed.every(k=>{const j=available.indexOf(k);if(j<0)return false;available.splice(j,1);return true;}))continue;
   const expression=prior?{foundation:prior.foundation,name:prior.name,appearance:prior.appearance}:{foundation:p.subject,name:(form.name+' · Living nursery').slice(0,80),appearance:('Living architecture shaped from '+form.appearance).slice(0,240)};
   const candidates=localTargets.filter(([,t])=>t.transmutation?.kind==='shape-living-nursery'&&t.transmutation.subject===p.site&&t.transmutation.expression?.foundation===p.subject);
   const proposed={location:a.location,progress:0,transmutation:{law:biology.law,kind:'shape-living-nursery',subject:p.site,expression,seconds:8,dc:8}};
   candidates.push(['native-training-'+hash(['transmutation',proposed]).slice(0,32),proposed]);
   for(const [id,target] of candidates){
    if(authored.has(id)||!plainTraining(target,'transmutation')||target.secret)continue;
    const planning=s.targets[id]?s:{...s,targets:{...s.targets,[id]:target}},start=planAction(planning,{actorId,targetId:id,intent:'cultivate-transmutation'},principal);
    if(start.reason||!start.transmutation?.livingNursery||!routineFits(a,goal,s.time+start.action.seconds,false))continue;
    // Feasibility only: the actual scheduler resolves growth and treatment
    // separately, with their real costs and outcomes. Include the next
    // routine interval and never treat an expired permission as usable.
    const preview=planningDraft(planning);preview.time+=start.action.seconds;preview.actors[actorId].mana-=start.action.cost;
    applyTransmutation(preview,{actorId},start.transmutation,true);
    preview.time+=n.routine?.interval??0;
    const treatment=planAction(preview,{actorId,targetId:goal.targetId,intent:goal.intent},principal);
    if(treatment.reason||!routineFits(a,goal,preview.time+treatment.action.seconds,false))continue;
    add('transmutation',target,id,goal.motive,goal.priority);break;
   }
   break;
  }
  // A recalled actual harmful kinetic contact can inspire external
  // protection rather than a medical reserve. Only the actor's own
  // recorded action outcome supplies this motive; the GM can author a
  // richer design, and other goals retain independent priority.
  if(!active&&biology.integrated?.includes('bone')&&!Object.values(forms).some(x=>x.response==='ablative')){
   const harmful=n.memory.filter(x=>x.actorId===actorId&&x.intent==='attempt'&&x.outcome==='success'&&s.targets[x.targetId]?.physical?.onSuccess?.damageKind==='kinetic');
   if(harmful.length&&Object.values(s.history).some(({result:r})=>harmful.some(x=>x.revision===r.revision)&&r.success&&-(r.health?.hpDelta??0)>=Math.max(3,Math.ceil(health.maxHp/20)))){
    let offered=false;
    for(const [id,target] of localTargets){
     const p=target.transmutation,x=p?.expression;
     if(!['grow-renewal-form','activate-metamorphosis'].includes(p?.kind)||x?.owner!==actorId||x.response!=='ablative')continue;
     if(offer(id,target,'growth',50)){offered=true;break;}
    }
    if(!offered){
     const id='carapace-'+hash([actorId,biology.law,'ablative']).slice(0,32),expression={id,owner:actorId,name:(a.living.name+' · Living carapace').slice(0,80),appearance:('Individually shaped breakaway plates of cultivated bone around '+a.living.name).slice(0,240),organs:['bone'],response:'ablative'};
     const target={location:a.location,progress:0,transmutation:{law:biology.law,kind:'grow-renewal-form',subject:'renewal-seed',expression,seconds:6,dc:8}};
     offer('native-training-'+hash(['transmutation',target]).slice(0,32),target,'growth',50);
    }
   }
  }
  if(!Object.keys(forms).length&&!active){
   const organs=[...new Set(n.memory.filter(x=>x.actorId===actorId&&x.outcome==='success'&&x.intent==='cultivate-transmutation'&&s.targets[x.targetId]?.transmutation?.kind==='restore-organ').map(x=>s.targets[x.targetId].transmutation.organ))].filter(k=>biology.integrated?.includes(k));
   let offered=false;
   for(const [id,target] of localTargets){
    const p=target.transmutation,x=p?.expression;
    if(!['grow-renewal-form','activate-metamorphosis'].includes(p?.kind)||!x||x.owner!==actorId||x.evolves||x.response||!x.organs.every(k=>organs.includes(k)))continue;
    if(offer(id,target,'growth',50)){offered=true;break;}
   }
   if(!offered)for(const organ of organs){
    const id='renewal-'+hash([actorId,biology.law,organ]).slice(0,32),expression={id,owner:actorId,name:(a.living.name+' · '+organ+' of renewal').slice(0,80),appearance:('A cultivated spare '+organ+' formed within '+a.living.name+'’s living anatomy').slice(0,240),organs:[organ]};
    const target={location:a.location,progress:0,transmutation:{law:biology.law,kind:'grow-renewal-form',subject:'renewal-seed',expression,seconds:6,dc:8}};
    if(offer('native-training-'+hash(['transmutation',target]).slice(0,32),target,'growth',50))break;
   }
  }
  if(active&&forms[body.signature]&&!forms[body.signature].evolves){
   const design=forms[body.signature];
   const candidates=[...localTargets,...Object.entries(portable).filter(([,x])=>x.key==='transmutation').map(([id,x])=>[id,x.target])];
   for(const [id,target] of candidates){
    const p=target.transmutation;if(p?.subject!==body.signature)continue;
    if(p.kind==='replace-organ'&&health.injuries.some(x=>x.site===p.organ)){
     if(offer(id,target,'survival',80))break;
    }else if(p.kind==='regrow-organ'&&health.hp<health.maxHp&&design.witnessed.includes(p.organ)){
     if(offer(id,target,'survival',55))break;
    }
   }
  }
 }
 for(const [id,x] of Object.entries(portable)){
  if(x.key==='soul'&&x.target.soul.kind==='restore-soul-vessel'){offerVesselRecovery(id,x.target);continue;}
  if(knownManualPractice(s,actorId,x.key,x.target))add(x.key,x.target,id);
  else if(x.key==='runic'&&x.target.runic.kind==='raise-personal-lattice')offerLatticeActivation(id,x.target);
  // An independently developed conduit may designate its first witnessed reserve.
  // Do not repeatedly switch reserves or activate a timed lattice merely to idle.
  else if(x.key==='runic'&&x.target.runic.kind==='develop-lattice-reserve'&&!s.runicArtifacts[x.target.runic.subject]?.personalLattice?.reserve){
   const planning={...s,targets:{...s.targets,[id]:x.target}};
   if(!planAction(planning,{actorId,targetId:id,intent:'cultivate-runic'},principal).reason)add('runic',x.target,id,'growth',25);
  }
  // Only preparatory personal work competes with other independent growth
  // goals. A costly temporary manifestation is never raised just to idle.
  else if(x.key==='arcane'&&(['refine-spell','integrate-circuit','develop-application','mature-manifestation'].includes(x.target.arcane.kind)&&personalArcaneFormula(s,actorId,x.target.arcane.subject)||['develop-projection','temper-projection'].includes(x.target.arcane.kind))||x.key==='martial'&&['refine-personal-blades','develop-personal-blades','mature-personal-blades'].includes(x.target.martial.kind)&&s.martialTechniques[x.target.martial.subject]?.personalBlade===actorId){
   const planning={...s,targets:{...s.targets,[id]:x.target}};
   if(!planAction(planning,{actorId,targetId:id,intent:'cultivate-'+x.key},principal).reason)add(x.key,x.target,id,'growth',25);
  }
 }
 // Before Vital Awakening, paid tissue preparation and its own native
 // proof may compete with other independent duties. Neither a rank nor
 // a completed exercise is awarded by this choice.
 {
 const body=s.martial?.[actorId],bodyLaw=s.martialLaws?.[body?.law];
 if(body&&!body.awake&&bodyLaw?.mc01?.refinementDepthPercent){
  const step=nextConditioning(bodyLaw,body),subject=step?.tissue;
  const kind=step?step.current<step.required?'condition':'prove':'awaken-vital';
  for(const [id,t] of [...localTargets,...Object.entries(portable).filter(([,x])=>x.key==='martial').map(([id,x])=>[id,x.target])]){
   if(authored.has(id)||!plainTraining(t,'martial')||t.martial.law!==body.law||t.martial.kind!==kind||t.martial.subject!==subject)continue;
   const planning=s.targets[id]?s:{...s,targets:{...s.targets,[id]:t}};
   if(!planAction(planning,{actorId,targetId:id,intent:'cultivate-martial'},principal).reason){add('martial',t,id,'growth',15);break;}
  }
 }
 }
 // Self-practice is an optional low-priority growth activity, not a
 // mandatory routine or a substitute for advancement proofs. Reuse a
 // previously registered contextual exercise when another actor opened it.
 if(Object.values(trainingOwners).some(owner=>s[owner]?.[actorId])){
  // Recovery availability depends only on local definitions and the
  // actor's native law, so calculate it once per discipline.
  const nativeRules=Object.entries(internalTraining).flatMap(([key,rule])=>{
   const m=s[trainingOwners[key]]?.[actorId];if(m?.law!=='foundation-'+key)return [];
   return [{key,rule,law:m.law,recovery:localTargets.some(([,r])=>plainTraining(r,key)&&r[key].law===m.law&&r[key].kind===rule.recovery)}];
  });
  const local=localTargets.flatMap(([id,t])=>nativeRules.filter(({key,rule,law,recovery})=>plainTraining(t,key)&&t[key].law===law&&rule.kinds.includes(t[key].kind)&&(id.startsWith('native-training-')||recovery)).map(({key})=>[id,{key,target:t}]));
  const funding={resource:'mana','vital-force':'vital','soul-units':'SU','spatial-resonance':'SRU','dimensional-strain':'spatial-strain','genesis-charge':'GCU','metabolic-reserve':'metabolic','regulatory-strain':'regulatory-strain','covenant-resonance':'CRU','covenant-strain':'covenant-strain'};
  const blocked=[];let ready=false,preview;
  for(const [id,{key,target:t}] of [...local,...Object.entries(portable)]){
   if(!internalTraining[key]?.kinds.includes(t[key].kind)||authored.has(id))continue;
   // A candidate sees only its own portable target. Reuse a private
   // registry for this decision instead of copying the world per route.
   let planning=s;
   if(!s.targets[id]){
    planning=preview??={...s,targets:{...s.targets}};
    planning.targets[id]=t;
   }
   const p=planAction(planning,{actorId,targetId:id,intent:'cultivate-'+key},principal);
   if(planning===preview)delete preview.targets[id];
   if(!p.reason){add(key,t,id,'growth',10);ready=true;break;}
   if(funding[p.reason])blocked.push({key,resource:funding[p.reason]});
  }
  // A real funding failure justifies a local replenishment action, not
  // free regeneration. The existing native owner checks all other costs.
  if(!ready&&blocked.length)for(const [id,t] of [...localTargets,...Object.entries(portable).map(([id,x])=>[id,x.target])]){
   if(authored.has(id))continue;
   const d=recoveryDefinition(s,actorId,t);
   if(!d||!plainTraining(t,d.system)||!blocked.some(b=>b.resource===d.resource&&(b.key===d.system||d.resource==='mana')))continue;
   const planning=s.targets[id]?s:{...s,targets:{...s.targets,[id]:t}};
   if(planAction(planning,{actorId,targetId:id,intent:d.intent},principal).reason)continue;
   add(d.system,t,id,'growth',10);break;
  }
 }
 // Required personal study competes with optional anatomy and other duties.
 // Fund only an actually blocked eligible exercise, using the same ordinary
 // recovery actions. A failed replenishment may itself identify a missing
 // resource (e.g. Genesis nutrition or Covenant strain regulation).
 if(s.embodiedAscension===true)for(const [key,first,floor] of personalNativeStudy){
  const m=s[trainingOwners[key]]?.[actorId],l=s[key+'Laws']?.[m?.law];
  if(!m?.proofs.length||!(l?.studyRequirements?.[first]>=floor))continue;
  const candidates=[...localTargets,...Object.entries(portable).filter(([,x])=>x.key===key).map(([id,x])=>[id,x.target])];
  const plan=(id,t,intent='cultivate-'+key)=>planAction(s.targets[id]?s:{...s,targets:{...s.targets,[id]:t}},{actorId,targetId:id,intent},principal);
  const resources={'spatial-resonance':'SRU','dimensional-strain':'spatial-strain','genesis-charge':'GCU','metabolic-reserve':'metabolic','regulatory-strain':'regulatory-strain','covenant-resonance':'CRU','covenant-strain':'covenant-strain',resource:'mana'};
  const blocked=new Set();let ready=false;
  for(const [id,t] of candidates){
   if(authored.has(id)||!plainTraining(t,key)||t[key].law!==m.law||t[key].kind!=='study')continue;
   const p=plan(id,t);if(!p.reason){add(key,t,id,'growth',15);ready=true;break;}
   if(resources[p.reason])blocked.add(resources[p.reason]);
  }
  if(ready)continue;
  recovery:for(const resource of blocked){
   // A hybrid's shared mana can be replenished through its actually
   // attained Arcane circuit before resorting to ordinary settlement rest.
   // No spatial, biological or spirit reserve is transferred or created.
   if(resource==='mana'){
    const recovery=[...localTargets,...Object.entries(portable).filter(([,x])=>x.key==='arcane').map(([id,x])=>[id,x.target])].find(([id,t])=>{
     if(authored.has(id))return false;
     const d=recoveryDefinition(s,actorId,t);
     return d?.system==='arcane'&&d.resource==='mana'&&plainTraining(t,'arcane')&&!plan(id,t,d.intent).reason;
    });
    if(recovery){add('arcane',recovery[1],recovery[0],'growth',15);break recovery;}
   }
   // Nutrition is a real material input, not a regenerating reserve.
   // An eligible local personal purchase may unlock an otherwise blocked
   // Genesis study; honor actual vendor stock, price and livelihood funds.
   if(key==='transmutation'&&resource==='metabolic'&&!(s.goods?.stocks[actorId]?.[l.nutrient]>0)){
    const supply=localTargets.find(([id,t])=>{
     const g=t.goods;
     if(authored.has(id)||t.secret||t.opportunity||g?.kind!=='buy'||g.item!==l.nutrient||g.institution||g.creationSupply||g.medicineSupply)return false;
     const p=plan(id,t,'buy');
     return !p.reason&&(s.economy?.balances[actorId]??0)+(p.goods?.coin??0)>=(n.livelihood?.coinReserve??0);
    });
    if(supply){choices.push({id:supply[0],source:'native-development',targetId:supply[0],intent:'buy',motive:'growth',priority:15,repeat:false,done:false});break recovery;}
   }
   for(const [id,t] of candidates){
    if(authored.has(id))continue;
    if(resource==='mana'&&t.healthCare?.manaRecovery&&!t.secret&&!t.opportunity&&!plan(id,t,'rest').reason){
     choices.push({id,source:'native-development',targetId:id,intent:'rest',motive:'growth',priority:15,repeat:false,done:false});break recovery;
    }
    const d=recoveryDefinition(s,actorId,t);
    if(d?.system!==key||d.resource!==resource||!plainTraining(t,key))continue;
    const p=plan(id,t,d.intent);
    if(!p.reason){add(key,t,id,'growth',15);break recovery;}
    if(resources[p.reason])blocked.add(resources[p.reason]);
   }
  }
 }
 // Manual comprehension, weaving and pattern practice depend on actual
 // shared mana. Prefer a lawful local recovery when a known study is
 // blocked; never create an inscription bench, material or proof.
 if(s.embodiedAscension===true)for(const key of ['arcane','runic']){
  const m=s[trainingOwners[key]]?.[actorId],l=s[key+'Laws']?.[m?.law];if(!l?.masteryGrowth)continue;
  const kind=key==='arcane'?'study-principle':'study-glyph',subjects=new Set(nativeGrammarSubjects(s,actorId,key));
  const candidates=[...localTargets,...Object.entries(portable).filter(([,x])=>['arcane','runic'].includes(x.key)).map(([id,x])=>[id,x.target])];
  const plan=(id,t,intent='cultivate-'+key)=>planAction(s.targets[id]?s:{...s,targets:{...s.targets,[id]:t}},{actorId,targetId:id,intent},principal);
  let blocked=false,ready=false,unstable=false;
  for(const [id,t] of candidates){
   if(authored.has(id)||!plainTraining(t,key)||t[key].law!==m.law)continue;
   const study=t[key].kind===kind&&subjects.has(t[key].subject),manual=knownManualPractice(s,actorId,key,t);
   if(!study&&!manual)continue;
   const p=plan(id,t);
   if(!p.reason){if(study)add(key,t,id,'growth',15);ready=true;break;}
   if(p.reason==='resource')blocked=true;
   if(key==='arcane'&&m.circle>=0&&!m.stability)unstable=true;
  }
  if(ready||!blocked&&!unstable)continue;
  // Use personal circulation first, preserving scarce finite rest
  // opportunities for practitioners who cannot circulate their own mana.
  const recovery=candidates.find(([id,t])=>{
   if(authored.has(id))return false;
   const d=recoveryDefinition(s,actorId,t);
   return d?.system==='arcane'&&plainTraining(t,'arcane')&&(unstable?d.kind==='stabilize':d.resource==='mana')&&!plan(id,t,d.intent).reason;
  });
  if(recovery){add('arcane',recovery[1],recovery[0],'growth',15);continue;}
  if(!unstable){
   const rest=candidates.find(([id,t])=>!authored.has(id)&&t.healthCare?.manaRecovery&&!t.secret&&!t.opportunity&&!plan(id,t,'rest').reason);
   if(rest)choices.push({id:rest[0],source:'native-development',targetId:rest[0],intent:'rest',motive:'growth',priority:15,repeat:false,done:false});
  }
 }
 // Martial architecture advances only on earned native evidence and paid
 // Vital Force; no automatic acquisition of pathways or technique proofs.
 if(s.embodiedAscension===true&&s.martial?.[actorId]?.mc01){
  const m=s.martial[actorId],next=mcCompletionCandidates(s,actorId),l=s.martialLaws[m.law],steep=!!l.mc01?.refinementDepthPercent;
  const advancement=next.find(p=>p.kind==='advance-embodiment'||p.kind==='advance-apex'),art=steep&&advancement&&(l.mc01.embodiment?.[advancement.subject]??l.mc01.apex?.[advancement.subject])?.technique;
  const requiredArt=art&&s.martialTechniques[art],learned=art&&m.depth?.techniques[art];
  // A required art remains a native study and proof, never a free grant
  // from reaching the preceding realm. Private manuals still need knowledge.
  const artKind=requiredArt&&!learned?.proven?((learned?.practice??0)<requiredArt.benchmark?'study-technique':'prove-technique'):null;
  const matches=t=>plainTraining(t,'martial')&&t.martial.law===m.law&&(next.some(p=>p.kind===t.martial.kind&&p.subject===t.martial.subject)||artKind&&t.martial.kind===artKind&&t.martial.subject===art);
  const candidates=[...localTargets,...Object.entries(portable).filter(([,x])=>x.key==='martial').map(([id,x])=>[id,x.target])];
  const plan=(id,t,state=s)=>planAction(state.targets[id]?state:{...state,targets:{...state.targets,[id]:t}},{actorId,targetId:id,intent:'cultivate-martial'},principal);
  let ready=false,blocked=false;
  for(const [id,t] of candidates){
   if(!matches(t)||!steep&&authored.has(id))continue;
   const p=plan(id,t);
   if(!p.reason){if(!authored.has(id))add('martial',t,id,'growth',steep?40:10);ready=true;break;}
   if(steep&&p.reason==='vital-force'&&t.martial.vitalCost<=martialCapacity(s,actorId)){
    // Check the rest of the existing action constraints at actual capacity,
    // rather than recovering for an ineligible or impossible breakthrough.
    const funded={...s,martial:{...s.martial,[actorId]:{...m,vital:martialCapacity(s,actorId)}}};
    if(!plan(id,t,funded).reason)blocked=true;
   }
  }
  if(!ready&&blocked)for(const [id,t] of candidates){
   if(authored.has(id)||!plainTraining(t,'martial')||t.martial.law!==m.law||t.martial.kind!=='circulate'||plan(id,t).reason)continue;
   add('martial',t,id,'growth',30);break;
  }
 }
 // Runic Orders recognise the practitioner's actual proven inscriptions.
 if(s.embodiedAscension===true&&s.runic?.[actorId]){
  const m=s.runic[actorId],next=m.order+1;
  const matches=t=>plainTraining(t,'runic')&&t.runic.law===m.law&&t.runic.kind==='advance-order'&&t.runic.subject===next;
  const candidates=[...localTargets.filter(([,t])=>matches(t)),...Object.entries(portable).filter(([,x])=>x.key==='runic'&&matches(x.target)).map(([id,x])=>[id,x.target])];
  const steep=!!s.runicLaws[m.law].masteryGrowth;
  const plan=(id,t,intent='cultivate-runic')=>planAction(s.targets[id]?s:{...s,targets:{...s.targets,[id]:t}},{actorId,targetId:id,intent},principal);
  let needed=0,ready=false;
  for(const [id,t] of candidates){
   if(authored.has(id)&&!steep)continue;
   const p=plan(id,t);
   if(!p.reason){if(!authored.has(id))add('runic',t,id,'growth',steep?40:10);ready=true;break;}
   if(steep&&p.reason==='resource'){
    const native=prepareRunic(s,{actorId},t);
    if(!native.reason)needed=native.action.cost;
   }
  }
  // The next native Order's real glyph comprehension can be studied
  // locally or through the ordinary personal contextual action, independently
  // of the later construction proof. Native study and funding remain paid.
  const glyph=runicOrderStudy(s.runicLaws[m.law],next);
  if(!ready&&glyph&&(m.study[glyph]??0)<s.runicLaws[m.law].glyphs[glyph].study){
   const lessons=[...localTargets,...Object.entries(portable).filter(([,x])=>x.key==='runic').map(([id,x])=>[id,x.target])];
   for(const [id,t] of lessons){
    if(authored.has(id)||!plainTraining(t,'runic')||t.runic.law!==m.law||t.runic.kind!=='study-glyph'||t.runic.subject!==glyph)continue;
    const p=plan(id,t);
    if(!p.reason){add('runic',t,id,'growth',25);ready=true;break;}
    if(p.reason==='resource'){const native=prepareRunic(s,{actorId},t);if(!native.reason)needed=native.action.cost;}
   }
  }
  if(!ready&&needed){
   // Real known personal circulation or finite local rest, not free Mana
   // or a new inscription. The reachable recovery ceiling must fund the Order.
   const recovery=[...localTargets,...Object.entries(portable).filter(([,x])=>x.key==='arcane').map(([id,x])=>[id,x.target])];
   const capacity=s.arcane?.[actorId]?.circle>=0?arcaneView(s,actorId).arcane.capacity:0;
   const circulate=recovery.find(([id,t])=>!authored.has(id)&&capacity>=needed&&plainTraining(t,'arcane')&&recoveryDefinition(s,actorId,t)?.resource==='mana'&&!plan(id,t,'cultivate-arcane').reason);
   if(circulate)add('arcane',circulate[1],circulate[0],'growth',30);
   else {
    const rest=recovery.find(([id,t])=>!authored.has(id)&&!t.secret&&!t.opportunity&&t.healthCare?.manaRecovery?.ceiling>=needed&&!plan(id,t,'rest').reason);
    if(rest)choices.push({id:rest[0],source:'native-development',targetId:rest[0],intent:'rest',motive:'growth',priority:30,repeat:false,done:false});
   }
  }
 }
 // Earned internal breakthroughs remain independent growth choices.
 // Legacy advancement availability is unchanged. Steep native laws
 // also motivate necessary paid recovery and early transformations.
 for(const key of ['arcane','soul']){
  const m=s[trainingOwners[key]]?.[actorId],l=s[key+'Laws']?.[m?.law];
  const steep=key==='arcane'?!!l?.masteryGrowth:!!l?.refinementRequirements;
  if(!m||key==='arcane'&&(m.circle<0||!steep&&m.circle<5)||key==='soul'&&(s.embodiedAscension!==true||m.proofs.length<(steep?1:8)))continue;
  const kind=key==='arcane'?'advance-circle':soulTransformationKinds[m.proofs.length];
  if(!kind)continue;
  const candidates=[...localTargets,...Object.entries(portable).filter(([,x])=>x.key===key).map(([id,x])=>[id,x.target])];
  const plan=(id,t,state=s)=>planAction(state.targets[id]?state:{...state,targets:{...state.targets,[id]:t}},{actorId,targetId:id,intent:'cultivate-'+key},principal);
  const blocked=new Set();let ready=false;
  for(const [id,t] of candidates){
   if(!plainTraining(t,key)||t[key].law!==m.law||t[key].kind!==kind||key==='arcane'&&t.arcane.subject!==m.circle+1||!steep&&authored.has(id))continue;
   const p=plan(id,t);
   if(!p.reason){
    // Cautious practitioners may choose a genuinely useful stabilization
    // before an eligible uncertain breakthrough. Preview only the real
    // prepared gain; neither the preview nor the choice awards progress.
    if(steep&&!authored.has(id)&&!p.certain&&n.personality.caution>=50){
     const field=key==='arcane'?'stability':'coherence',owner=trainingOwners[key];
     const safer=candidates.find(([rid,rt])=>{
      if(authored.has(rid)||!plainTraining(rt,key)||rt[key].law!==m.law||rt[key].kind!=='stabilize')return false;
      const recovery=plan(rid,rt);
      if(recovery.reason||!recovery.certain||!recovery[key]?.gain)return false;
      const reserve=key==='soul'?{su:m.su-recovery.soul.p.su}:{};
      const after={...s,[owner]:{...s[owner],[actorId]:{...m,...reserve,[field]:m[field]+recovery[key].gain}},actors:{...s.actors,[actorId]:{...a,mana:a.mana-recovery.action.cost}}};
      const improved=plan(id,t,after);
      return !improved.reason&&improved.action.dc-improved.modifier<p.action.dc-p.modifier;
     });
     if(safer){add(key,safer[1],safer[0],'growth',40);ready=true;break;}
    }
    if(!authored.has(id))add(key,t,id,'growth',steep?40:10);ready=true;break;
   }
   if(!steep)continue;
   if(key==='arcane'&&p.reason==='resource'){
    const native=prepareArcane(s,{actorId},t);
    if(!native.reason&&native.action.cost<=arcaneView(s,actorId).arcane.capacity)blocked.add('circulate');
   }
   if(key==='soul'&&p.reason==='soul-units'&&t.soul.su<=soulView(s,actorId).soul.capacity)blocked.add('meditate');
   if(key==='soul'&&p.reason==='soul-essence'&&l.essenceCosts[m.proofs.length]<=soulView(s,actorId).soul.essenceCapacity)blocked.add('gather-essence');
  }
  if(ready||!blocked.size)continue;
  for(const [id,t] of candidates){
   const p=t[key];
   if(authored.has(id)||p?.law!==m.law||!blocked.has(p.kind)||!(plainTraining(t,key)||key==='soul'&&registeredSoulTraining(s,actorId,t))||plan(id,t).reason)continue;
   add(key,t,id,'growth',30);break;
  }
 }
 // An independent Soul practitioner can pursue the next existing
 // native trial rather than waiting for a separately authored NPC goal.
 // Only necessary local presences, exact apex evidence, and finite
 // Essence for the next transformation compete as ordinary growth.
 const spirit=s.souls?.[actorId],r=spirit?.proofs.length;
 if(s.embodiedAscension===true&&spirit){
  const study=pendingSoulStudy(s.soulLaws[spirit.law],spirit);
  // Foundational perception and resonance need the same independently
  // paid preparation as later cumulative refinement. Do not grant proofs.
  if(study){
   const candidates=[...localTargets,...Object.entries(portable).filter(([,x])=>x.key==='soul').map(([id,x])=>[id,x.target])];
   const planning=(id,t)=>s.targets[id]?s:{...s,targets:{...s.targets,[id]:t}};
   let unfunded=false,studying=false;
   for(const [id,t] of candidates){
    if(!plainTraining(t,'soul')||t.soul.law!==spirit.law||t.soul.kind!=='study-'+study)continue;
    const p=planAction(planning(id,t),{actorId,targetId:id,intent:'cultivate-soul'},principal);
    // Necessary study has a modest preference over incidental openings.
    // An existing goal already competes through the ordinary scheduler.
    if(!p.reason){if(!authored.has(id))add('soul',t,id,'growth',15);studying=true;break;}
    if(p.reason==='soul-units')unfunded=true;
   }
   if(!studying&&unfunded)for(const [id,t] of candidates){
    if(authored.has(id)||!plainTraining(t,'soul')||t.soul.law!==spirit.law||t.soul.kind!=='meditate')continue;
    if(!planAction(planning(id,t),{actorId,targetId:id,intent:'cultivate-soul'},principal).reason){add('soul',t,id,'growth',15);break;}
   }
  }
 }
 if(s.embodiedAscension===true&&r>=8&&r<18){
  const l=s.soulLaws[spirit.law],trial=r<12?soulPresenceKinds[r-8]:soulApexTrialKinds[r-12];
  const earned=r<12?(spirit.manifestations?.trials.length??0)>r-8:(spirit.apex?.trials.length??0)>r-12;
  const needed=spirit.essence<l.essenceCosts[r]?['gather-essence']:earned?[]:[trial,...(r<12?soulPresenceKinds.slice(0,r-8):[12,14].includes(r)?[...soulPresenceKinds].reverse():[])];
  for(const kind of needed){
   const next=localTargets.find(([id,t])=>!authored.has(id)&&registeredSoulTraining(s,actorId,t)&&t.soul.kind===kind&&!planAction(s,{actorId,targetId:id,intent:'cultivate-soul'},principal).reason);
   if(next){add('soul',next[1],next[0],'growth',10);break;}
  }
 }
 // Divine self-development competes with duties, invention and survival.
 // Reuse the local native planner for actual structural steps and finite
 // essence drawing; never generate another custodian's recognition.
 const firmament=s.divineFirmaments?.[actorId];
 if(firmament&&firmament.proofs.length<s.divineFirmamentLaws[firmament.law].maxRank){
  const structural=new Set(['refine-firmament','ignite-spark','open-position','open-constellation','open-firmament-batch','stabilize-circulation','petition-domain','anchor-existence']);
  const candidates=[...localTargets.filter(([,t])=>plainTraining(t,'godhood')&&t.godhood.law===firmament.law),...Object.entries(portable).filter(([,x])=>x.key==='godhood').map(([id,x])=>[id,x.target])];
  const plan=(id,t)=>planAction(s.targets[id]?s:{...s,targets:{...s.targets,[id]:t}},{actorId,targetId:id,intent:'cultivate-godhood'},principal);
  const feasible=(id,t)=>!authored.has(id)&&!plan(id,t).reason;
  const steep=s.divineFirmamentLaws[firmament.law].alignmentRequirements?.[0]>=4800;
  const blocked=steep&&candidates.some(([id,t])=>t.godhood.kind==='refine-firmament'&&plan(id,t).reason==='divine-essence');
  // An actual unfunded alignment can motivate withdrawal from an earned
  // personal reservoir, established network or a known finite draw.
  // Rank-IV withdrawal is a distinct breakthrough, not generic recovery.
  const funding=blocked&&(candidates.find(([id,t])=>(firmament.proofs.length>=5&&t.godhood.kind==='withdraw-domain'||firmament.proofs.length>=9&&t.godhood.kind==='withdraw-network')&&feasible(id,t))||candidates.find(([id,t])=>t.godhood.kind==='draw-essence'&&feasible(id,t)));
  const next=candidates.find(([id,t])=>t.godhood.kind==='refine-firmament'&&feasible(id,t));
  if(next)add('godhood',next[1],next[0],'growth',steep?15:10);
  else if(funding)add('godhood',funding[1],funding[0],'growth',15);
  else {
   const structure=candidates.find(([id,t])=>structural.has(t.godhood.kind)&&feasible(id,t));
   if(structure)add('godhood',structure[1],structure[0],'growth',10);
   else if(!firmament.claim||firmament.claim.until<=s.time||!['pending','acknowledged'].includes(firmament.claim.status)){
    const draw=candidates.find(([id,t])=>t.godhood.kind==='draw-essence'&&feasible(id,t));
    if(draw)add('godhood',draw[1],draw[0],'growth',10);
   }
  }
 }
 // Faithful autonomous practitioners can use the existing local
 // liturgy curriculum at a known site even without a bespoke goal.
 // The existing scheduler chooses it against all other motives.
 const sacredStudent=s.mysticism?.[actorId],sacredLaw=s.mysticismLaws?.[sacredStudent?.law];
 const sacredRequest=s.mysticismRequests?.[actorId],sacredDesign=s.targets[sacredRequest?.mission];
 if(sacredRequest?.status==='approved'&&sacredRequest.purpose==='manifestation'&&sacredDesign?.mysticism?.expression?.owner===actorId&&!authored.has(sacredRequest.mission)&&!planAction(s,{actorId,targetId:sacredRequest.mission,intent:'cultivate-mysticism'},principal).reason)add('mysticism',sacredDesign,sacredRequest.mission,'growth',45);
 // A known route that an independently chosen goal cannot traverse may
 // motivate an exact personal petition; a patron's answer remains separate.
 if(sacredStudent?.proofs.length>=5&&(!sacredRequest||['spent','declined'].includes(sacredRequest.status)||sacredRequest.until<=s.time)&&!(sacredStudent.manifestation?.remaining&&sacredStudent.manifestation.until>s.time)){
  for(const goal of rankedGoals(s,actorId)){
   const route=s.targets[goal.targetId],r=route?.travel;
   if(goal.intent!=='move'||route?.location!==a.location||!r?.knowledge||!known.has(r.knowledge)||route.secret)continue;
   const reason=planAction(s,{actorId,targetId:goal.targetId,intent:'move'},principal).reason;
   if(!['racial-capability','route-obstructed'].includes(reason))continue;
   const design=localTargets.find(([id,t])=>{const x=t.mysticism?.expression;return t.mysticism?.kind==='manifest'&&x?.owner===actorId&&t.mysticism.site===sacredStudent.vessel?.site&&(reason==='racial-capability'?r.natural?.includes(x.capability):x.capability==='bridge'&&x.route===goal.targetId);});
   if(!design)continue;
   const target={location:a.location,progress:0,mysticism:{law:sacredStudent.law,kind:'petition',purpose:'manifestation',site:design[1].mysticism.site,mission:design[0],seconds:4,dc:8}},id='native-training-'+hash(['mysticism',target]).slice(0,32);
   const planning=s.targets[id]?s:{...s,targets:{...s.targets,[id]:target}};
   if(!planAction(planning,{actorId,targetId:id,intent:'cultivate-mysticism'},principal).reason){add('mysticism',target,id,goal.motive,Math.min(100,goal.priority+5));break;}
  }
 }
 if(sacredLaw?.liturgyRequirements&&sacredStudent.proofs.length<sacredLaw.maxConsecration){
  const r=sacredStudent.proofs.length;
  const lessons=[...localTargets,...Object.entries(portable).filter(([,x])=>x.key==='mysticism').map(([id,x])=>[id,x.target])];
  const plan=(id,t,intent='cultivate-mysticism')=>planAction(s.targets[id]?s:{...s,targets:{...s.targets,[id]:t}},{actorId,targetId:id,intent},principal);
  const steep=sacredLaw.liturgyRequirements[0]>=3600,unfinished=(sacredStudent.liturgy?.[r]??0)<sacredLaw.liturgyRequirements[r];
  let needsMana=false;
  if(unfinished){
   for(const [id,t] of lessons){
    if(t.mysticism?.kind!=='study-liturgy'||t.mysticism.law!==sacredStudent.law||!plainTraining(t,'mysticism')||!steep&&authored.has(id))continue;
    const p=plan(id,t);
    if(!p.reason){if(!authored.has(id))add('mysticism',t,id,'growth',steep?15:10);needsMana=false;break;}
    if(steep&&p.reason==='resource')needsMana=true;
   }
  }else if(steep&&r===1){
   // Communion was already independently approved and earned. Ordinary
   // consecration still needs the complete liturgy and actual payment.
   for(const [id,t] of lessons){
    if(t.mysticism?.kind!=='consecrate'||t.mysticism.law!==sacredStudent.law||!plainTraining(t,'mysticism'))continue;
    const p=plan(id,t);
    if(!p.reason){if(!authored.has(id))add('mysticism',t,id,'growth',15);needsMana=false;break;}
    if(p.reason==='resource')needsMana=true;
   }
  }
  if(steep){
   // Recover charge only for a genuine blocked sacred action the actor
   // has chosen. Never invent a petition, assent or recipient permission.
   const chargeGoal=rankedGoals(s,actorId).find(g=>['cultivate-mysticism','attempt'].includes(g.intent)&&localTargets.some(([id,t])=>id===g.targetId&&(t.mysticism?.law===sacredStudent.law||t.mysticismUse?.law===sacredStudent.law)&&plan(id,t,g.intent).reason==='mysticism-charge'));
   if(chargeGoal)for(const [id,t] of lessons){
    if(t.mysticism?.kind!=='prepare-rite'||t.mysticism.law!==sacredStudent.law||!plainTraining(t,'mysticism'))continue;
    const p=plan(id,t);
    if(!p.reason){if(!authored.has(id))add('mysticism',t,id,chargeGoal.motive,Math.min(100,chargeGoal.priority));break;}
    if(p.reason==='resource')needsMana=true;
   }
   if(needsMana){
    // The shared mana balance can also be funded by an actually learned
    // Arcane circulation. Preserve finite ordinary rest for those who
    // cannot replenish their own mana by that existing native action.
    const recovery=[...localTargets,...Object.entries(portable).filter(([,x])=>x.key==='arcane').map(([id,x])=>[id,x.target])].find(([id,t])=>{
     if(authored.has(id))return false;
     const d=recoveryDefinition(s,actorId,t);
     return d?.system==='arcane'&&d.resource==='mana'&&plainTraining(t,'arcane')&&!plan(id,t,d.intent).reason;
    });
    if(recovery)add('arcane',recovery[1],recovery[0],'growth',15);
    else for(const [id,t] of localTargets){
     if(!authored.has(id)&&t.healthCare?.manaRecovery&&!t.secret&&!t.opportunity&&!plan(id,t,'rest').reason){choices.push({id,source:'native-development',targetId:id,intent:'rest',motive:'growth',priority:15,repeat:false,done:false});break;}
    }
   }
  }
 }
 // Replenish only when a known unfinished original technique needs the
 // reserve. Ordinary circulation remains a real competing action.
 const martial=s.martial?.[actorId];
 if(martial&&Object.entries(s.martialTechniques??{}).some(([id,t])=>id.startsWith('original-technique-')&&t.law===martial.law&&known.has(t.knowledge)&&!martial.depth?.techniques[id]?.proven&&martial.vital<t.vitalCost)){
  for(const [id,t] of localTargets)if(plainTraining(t,'martial')&&t.martial.law===martial.law&&t.martial.kind==='circulate')add('martial',t,id,'growth',35);
 }
 for(const t of runicEvolutionCandidates(s,actorId,{physical:false}))add('runic',t);
 for(const {key,target} of personalEvolutionCandidates(s,actorId))add(key,target,undefined,'growth',45);
 for(const {key,target:t} of personalGiftCandidates(s,actorId)){
  const kind=t[key].kind;
  if(kind==='express-gift'){
   const g=s.martialLaws[s.martial[actorId].law].traits[t.martial.subject].gift;
   if(g.kind!=='renewal'||a.living.health.hp===a.living.health.maxHp)continue;
  }
  // No pre-emptive activation of offensive/timed martial gifts in peaceful
  // routines; emergency recovery competes with other survival needs.
  if(kind==='harmonize-resonance'&&s.dimensional[actorId].strain<8)continue;
  // Do not autonomously burn a timed manifestation in a peaceful routine.
  if(['renew-manifestation','renew-spatial-authority','replenish-sanctuary','attune-essence','prepare-supreme-origin','attune-resonance-ward'].includes(kind))continue;
  // Peaceful conversion of a finite Soul essence reserve is optional
  // personal development, not a survival emergency merely because it
  // replenishes SU. Keep the native gift's actual costs and eligibility.
  const growth=['devour-essence','transmit-circuit','study-constellation','read-formula','study-codex','flow-study','align-lattice-pair','align-genesis-pair','align-nexus-pair','echo-attune','parallel-contemplation','engrave-memory','open-inherited-anatomy','discern-sanctum','discern-jurisdiction'].includes(kind);
  add(key,t,undefined,growth?'growth':'survival',growth?35:55);
 }
 const arcaneInvention=npcOriginalFormula(s,actorId),runicInvention=arcaneInvention?null:npcOriginalRunic(s,actorId),martialInvention=arcaneInvention||runicInvention?null:npcOriginalMartial(s,actorId),invention=arcaneInvention??runicInvention??martialInvention??npcOriginalSoul(s,actorId,principal)??npcOriginalSpatial(s,actorId,principal)??npcOriginalGenesis(s,actorId,principal)??npcOriginalMystic(s,actorId,principal)??npcOriginalCovenant(s,actorId,principal)??npcOriginalDivine(s,actorId,principal)??npcWorkshopInvention(s,actorId,principal);
 if(invention)choices.push({id:invention.targetId,source:'native-development',targetId:invention.targetId,intent:arcaneInvention?'cultivate-arcane':runicInvention?'cultivate-runic':martialInvention?'cultivate-martial':invention.inputs?'craft':'attempt',motive:'growth',priority:25,repeat:false,done:false});
 if(!invention&&s.souls?.[actorId]&&localTargets.some(([,t])=>ordinarySoulObservation(t)&&t.context.actorId===actorId&&t.location===a.location&&t.progress>0&&t.context.uses===0)&&s.souls[actorId].proofs.length>=3){
  for(const [id,t] of localTargets)if(plainTraining(t,'soul')&&t.soul.law===s.souls[actorId].law&&t.soul.kind==='meditate')add('soul',t,id,'growth',20);
 }
 if(!invention&&s.dimensional?.[actorId]?.proofs.length>=4&&localTargets.some(([,t])=>ordinarySpatialApplication(t)&&t.context.actorId===actorId&&t.location===a.location&&t.progress>0&&t.context.uses===0)){
  for(const [id,t] of localTargets)if(plainTraining(t,'dimensional')&&t.dimensional.law===s.dimensional[actorId].law&&['recover','stabilize'].includes(t.dimensional.kind))add('dimensional',t,id,'growth',20);
 }
 const genesis=s.transmutation?.[actorId];
 if(!invention&&genesis?.proofs.includes('cellular')&&localTargets.some(([,t])=>ordinaryGenesisApplication(t)&&t.context.actorId===actorId&&t.location===a.location&&t.progress>0&&t.context.uses===0)){
  // Only offer actual paid recovery when the personal method cannot
  // currently be funded. No automatic nutrition or material acquisition.
  for(const [id,t] of localTargets){
   if(!plainTraining(t,'transmutation')||t.transmutation.law!==genesis.law)continue;
   const k=t.transmutation.kind;
   if(k==='nourish'&&genesis.metabolic<4||k==='generate-charge'&&genesis.gcu<7||k==='convert-vital'&&genesis.gcu<7&&genesis.metabolic<4||k==='regulate'&&genesis.strain>=s.transmutationLaws[genesis.law].strain-1)add('transmutation',t,id,'growth',20);
  }
  if(genesis.gcu<7&&genesis.metabolic<4)for(const [id,x] of Object.entries(portable))if(x.key==='transmutation'&&x.target.transmutation.kind==='convert-vital')add(x.key,x.target,id,'growth',20);
 }
 return {choices,targets,invention,shares,applications};
}
// An independently chosen known combat objective can survive loss of its
// original delivery instrument. Only personally proven substitutions and
// observed opponents/channels qualify, using the same composition contract.
function npcSpatialExchanges(s,a){
 const m=s.dimensional?.[a],choices=[];
 for(const v of [m?.spatialMark,m?.parallelSpatialMark]){
  if(!v)continue;
  if(spatialMarkDestination(s,a,v.id,4))choices.push({spatialExchange:v.id});
  for(const application of Object.keys(m.personalMarks?.[v.id]?.applications??{}))if(spatialMarkDestination(s,a,v.id,4,application))choices.push({spatialExchange:{mark:v.id,application}});
 }
 return choices;
}
// A return objective may use an established reference at exactly the
// same destination. No copied rewards, new knowledge or exercise proof.
function npcSpatialReturn(s,q,goal,principal,ordinary){
 const a=q.actorId,t=s.targets[goal.targetId],c=t?.combat,ctx=t?.context;
 if(!['duty','survival'].includes(goal.motive)||goal.intent!=='attempt'||goal.inputs||t?.secret||c?.kind!=='reposition'||!c.repeatable||!ctx||ctx.actorId!==a||t.location!==s.actors[a].location||Object.keys(t).some(k=>!['location','progress','context','combat'].includes(k))||Object.keys(ctx).some(k=>!['actorId','description','dc','cost','seconds','uses','requiresKnowledge','successFacts'].includes(k))||ctx.successFacts.length||ctx.requiresKnowledge.some(k=>!s.actors[a].knowledge.includes(k))||c.requires.some(k=>!['movement','focus'].includes(k))||c.reinforcement||ordinary.reason)return null;
 let best=null;
 for(const option of npcSpatialExchanges(s,a)){
  const x=composeCombat(s,a,option);if(!x||x.target.combat.to.x!==c.to.x||x.target.combat.to.y!==c.to.y||x.target.combat.from.x!==c.from.x||x.target.combat.from.y!==c.from.y)continue;
  const contextualTarget=s.targets[x.id]?undefined:x.target,planning=contextualTarget?{...s,targets:{...s.targets,[x.id]:x.target}}:s;
  const selected={...q,targetId:x.id,intent:'attempt'},planned=planAction(planning,selected,principal);
  if(planned.reason||!routineFits(s.actors[a],goal,s.time+planned.action.seconds,false)||planned.action.seconds>=ordinary.action.seconds)continue;
  if(!best||planned.action.seconds<best.planned.action.seconds||planned.action.seconds===best.planned.action.seconds&&planned.dimensional.sru<best.planned.dimensional.sru)best={goal,planned,traveling:false,q:selected,contextualTarget};
 }
 return best;
}
function npcCombatAlternatives(s,q,goal,principal,awareness){
 const t=s.targets[goal.targetId],c=t?.combat,a=q.actorId;
 if(!c?.repeatable||c.fatal||c.injury||!t.context||!Object.keys(t).every(k=>['location','progress','context','combat',...exchangeNative].includes(k)))return [];
 if(c.kind==='strike'?!awareness.threats.has(c.opponent):c.kind!=='guard'||c.mode!=='counter'||![...awareness.threats.values()].some(v=>v.kind===c.against))return [];
 const delivery=t.arcaneUse?['spellApplication','spell',t.arcaneUse.spell]:t.martialUse?['techniqueApplication','technique',t.martialUse.technique]:t.runicUse?['runicApplication','inscription',t.runicUse.site]:null;
 if(!delivery)return [];
 const [input,key,original]=delivery,base={template:goal.targetId,investment:c.investment??1,...(c.kind==='strike'?{opponent:c.opponent,tempo:c.tempo??'quick'}:{})};
 const candidates=[];
 for(const method of npcApplicationMethods(s,a)){
  if(method.input!==input||typeof method.id!=='string'||method.id===original)continue;
  const x=composeCombat(s,a,{...base,[key]:method.id},awareness);if(!x)continue;
  const contextualTarget=s.targets[x.id]?undefined:x.target,planning=contextualTarget?{...s,targets:{...s.targets,[x.id]:x.target}}:s;
  try{validateCombat(planning);validateArcane(planning);validateMartial(planning);validateRunic(planning);}catch{continue;}
  const selected={...q,intent:'attempt',targetId:x.id},planned=planAction(planning,selected,principal);
  if(planned.reason||!routineFits(s.actors[a],goal,s.time+planned.action.seconds,false))continue;
  candidates.push({goal:{...goal,targetId:x.id},planned,traveling:false,q:selected,contextualTarget});
  if(candidates.length>=16)break;
 }
 return candidates;
}
// Use the same paid guidance planner for a figure on the field and a
// proposed deployment. In the latter case all three steps must fit
// the owner's mana and the lifetime of the projected circuit.
function* projectedGuidance(s,q,principal,awareness,nativeOptions,opening=false){
  const actorId=q.actorId,a=s.actors[actorId],m=s.arcane?.[actorId],seen=new Set();
  for(const option of nativeOptions){
   const c=option.arcaneCast;if(!c?.opponent)continue;
   const relay=c.manifestation==='release'&&Number.isInteger(c.relay);
   if(!relay&&!c.projection)continue;
   const root=relay?m?.advanced?.release?.signature:c.projection===true?c.spell:c.projection,field=c.outlet===1?'echo':'projection';
   const slot=relay?null:['sustained','parallelSustained'].find(k=>m?.middle?.[k]?.spell===root&&m.middle[k][field]);
   const v=relay?m?.advanced?.release:slot&&m.middle[slot],design=relay&&m?.advanced?.personalReleases?.[root];
   if(relay&&(!design?.relayWitnesses?.includes(c.relay)||v.disabledOutlets?.includes(c.relay)||!s.arcaneSpells[root]?.components.includes('motion')))continue;
   const points=relay?deployedRelayPoints(v,design):null,foe=s.actors[c.opponent],to=foe?.combatCoordinates,from=relay?points[c.relay]:v?.[field];
   if(!from||!to||foe.location!==a.location||to.location!==a.location||!awareness.threats.has(c.opponent))continue;
   const cast=composeCombat(s,actorId,option,awareness);if(!cast)continue;
   const castRequest={...q,targetId:cast.id,intent:'attempt'},castPlan=state=>planAction({...state,targets:{...state.targets,[cast.id]:cast.target}},castRequest,principal);
   if(castPlan(s).reason!=='combat-out-of-reach')continue;
   // A relay is tethered to the original array. Aim toward the observed
   // foe within that tether, rather than trying to move it past the edge.
   const reach=relay?2*m.circle:projectionLimits(s,actorId,root)?.guidance??0,origin=relay?v.origin:null;
   const radius=relay?Math.hypot(to.x-origin.x,to.y-origin.y):0;
   const goal=relay&&radius>reach?{x:origin.x+(to.x-origin.x)*(reach-1)/radius,y:origin.y+(to.y-origin.y)*(reach-1)/radius}:to;
   const length=Math.hypot(goal.x-from.x,goal.y-from.y);if(!length)continue;
   function* guidance(){
    for(let step=Math.min(Math.floor(length),reach);step>0;step--){
     const point={x:Math.round(from.x+(goal.x-from.x)*step/length),y:Math.round(from.y+(goal.y-from.y)*step/length)};
     yield {point,expression:relay?{index:c.relay,point}:{...point,...(field==='echo'?{outlet:1}:{})}};
    }
    // Only try the more expensive whole-array turn if no individual
    // guidance step could enable this cast against the observed threat.
    if(relay)for(const turn of ['left','right'])yield {expression:{turn}};
   }
   for(const {expression,point} of guidance()){
    const t={location:a.location,progress:0,arcane:{law:m.law,kind:relay?'guide-release-outlet':'guide-projection',subject:root,expression,seconds:relay?6:3,dc:8}};
    const id='native-training-'+hash(['arcane',t]).slice(0,32);
    if(seen.has(id))break;
    if(prepareArcane(s,{actorId},t).reason)continue;
    const planning={...s,targets:{...s.targets,[id]:t}},selected={...q,targetId:id,intent:'cultivate-arcane'},p=planAction(planning,selected,principal);
    if(p.reason)continue;
    // Preview geometry, mana and elapsed time only. Neither the planned
    // cast nor the guidance action has happened yet.
    const arcane=relay?{...m,advanced:{...m.advanced,release:{...v,outletPositions:expression.turn?rotatedOutlets(v,design,expression.turn):points.map((p,i)=>i===c.relay?point:p)}}}:{...m,middle:{...m.middle,[slot]:{...v,[field]:point}}};
    const preview={...s,time:s.time+p.action.seconds,actors:{...s.actors,[actorId]:{...a,mana:a.mana-p.action.cost}},arcane:{...s.arcane,[actorId]:arcane}};
    const shot=castPlan(preview);
    if(shot.reason||opening&&!preparedCombatAlternative(awareness,cast.target,shot))continue;
    seen.add(id);yield {id,t};break;
   }
  }
}
// A paid deployment is a useful offensive option only if the owner
// can still deliver from it. Project just the owner's post-formation
// record. No roll, pending action, memory or future recovery is created.
// Defensive bodies, conceptual workings and other passive benefits have
// their own purposes and do not require an affordable immediate strike.
function personalOpening(s,q,p,awareness,principal,nativeOptions){
 const a=q.actorId,actor=s.actors[a],t=p.t,spell=t.arcane?.subject,technique=t.martial?.subject;
 const projection=t.arcane?.kind==='sustain-spell'&&(t.arcane.expression||s.arcane[a].middle?.personalProjections?.[spell]);
 const blade=t.martial?.kind==='raise-personal-blades'&&s.martialTechniques[technique];
 // Personal anatomy may protect a wound even without another attack.
 // A plain combat body instead needs enough left for an ordinary use.
 const body=t.transmutation?.kind==='activate-metamorphosis'&&!t.transmutation.expression&&
  ['resilience','endurance'].includes(p.transmutation?.form?.kind);
 if(!projection&&!blade&&!body||blade?.bladeConcept)return;
 if(blade&&(blade.bodyForm?.focus==='stride'||[...awareness.threats.values()].some(x=>x.kind==='kinetic')&&
  (blade.bodyForm?.focus==='guard'||s.martial[a].depth.techniques[technique].bladeDevelopment)))return;
 const preview={...s,time:s.time+p.action.seconds,actors:{...s.actors,[a]:{...actor,mana:actor.mana-p.action.cost}}};
 let choices;
 if(body){
  const m=s.transmutation[a],x=p.transmutation;
  preview.transmutation={...s.transmutation,[a]:{...m,form:x.form,gcu:m.gcu-x.gcu,metabolic:m.metabolic-x.metabolic,strain:m.strain+x.strain}};
  choices=responseOpponents(s,a,awareness).map(opponent=>({genesisCombat:{opponent,tempo:'quick',investment:1}}));
  if([...awareness.threats.values()].some(x=>x.kind==='kinetic'))choices.push({genesisCombat:{investment:1}});
 }else if(projection){
  const m=structuredClone(s.arcane[a]);
  preview.arcane={...s.arcane,[a]:m};
  applyMiddle(preview,a,s.arcaneLaws[m.law],m,p.arcane.p,p.arcane.middleSlot);
  choices=projectionAttacks(preview,a,m,awareness,spell);
 }else{
  preview.martial={...s.martial,[a]:structuredClone(s.martial[a])};
  applyMartial(preview,{actorId:a},p.martial,true);
  choices=nativeOptions.filter(x=>x.martialStrike?.technique===technique&&x.martialStrike.investment===1);
 }
 for(const option of choices){
  const cast=composeCombat(preview,a,option,awareness);if(!cast)continue;
  const state=preview.targets[cast.id]?preview:{...preview,targets:{...preview.targets,[cast.id]:cast.target}};
  const shot=planAction(state,{...q,intent:'attempt',targetId:cast.id},principal);
  if(!shot.reason&&(body&&cast.target.combat.kind==='guard'||preparedCombatAlternative(awareness,cast.target,shot)))return true;
 }
 if(projection)return !projectedGuidance(preview,q,principal,awareness,choices,true).next().done;
 return false;
}
// A long occupation interval must not suppress a directly attacked
// defender for hours. Allow one response to the most recent assault. If
// the response was paid native preparation, consider one actual combat
// action next. Ordinary work, remote pursuit and new study remain gated.
function recentAssault(s,id){
 const rows=s.actors[id]?.agency?.memory;
 if(!rows)return false;
 for(let i=rows.length-1;i>=0&&s.time-rows[i].time<=90;i--)
  if(['attacked-hit','attacked-miss'].includes(rows[i].outcome))return true;
 return false;
}
// Only the current selector can mark an immediate joint attack. A
// stored goal or an authored target cannot supply a witnessed contact.
const alliedReply=Symbol('witnessed reply');
const rescueApproach=Symbol('approach an ally under attack');
// Deliberate only from a local, witnessed collapse or a direct request.
// A rescuer may have to approach first. A later turn rechecks the patient,
// the route, the carrier's condition and the original authority.
// One witness can have several simultaneous calls for help. Consider
// only real local observations with a still-valid pair and permission.
// A newer casualty does not erase the earlier one.
function rescueCues(s,id){
 const rows=s.actors[id].agency?.memory,seen=new Set(),cues=[];
 if(!rows?.length)return cues;
 let partners,doses;
 for(let i=rows.length-1;i>=0&&s.time-rows[i].time<120;i--){
  const e=rows[i],patient=e.actorId;
  if(patient===id&&!['party-approach','party-field-aid','party-rescue-mount'].includes(e.outcome))break;
  if(seen.has(patient)||!['party-collapse','evacuation-request'].includes(e.outcome))continue;
  seen.add(patient);
  partners??=evacuationPartners(s,id);
  doses??=fieldAidPartners(s,id);
  const partner=partners.find(p=>p.patient===patient),aid=doses.find(p=>p.patient===patient);
  if(partner||aid)cues.push({...(partner??aid),carry:!!partner,medicine:aid?.medicine,
   time:e.time,revision:e.revision,urgency:casualtyUrgency(s,patient)});
 }
 return cues.sort((a,b)=>acuity[b.urgency]-acuity[a.urgency]||a.time-b.time||a.revision-b.revision);
}
function rescueChoices(s,id,cue){
 if(!cue)return [];
 const {patient,agreement,route}=cue,a=s.actors[id],n=a.agency;
 if(!canWitnessParty(s,id)||n.combatTactics===false||n.militaryStrategy||
    !route&&(n.personality.compassion<40||a.living.health.hp*2<a.living.health.maxHp))return [];
 if(!withinContact(s,id,patient)){
  return rescueRoutes(s,id,patient,[{...cue,hit:true}]).map(x=>({id:x.targetId,source:'combat',targetId:x.targetId,
   intent:'attempt',motive:'survival',priority:x.priority,repeat:false,done:false,[rescueApproach]:x.approach}));
 }
 // An explicit decision can name one of several roads. Without it, do
 // not guess the destination or select a secret passage for an ally.
 const roads=route?[route]:Object.keys(s.targets).filter(k=>knownLocalRoute(s,id,k)&&!s.targets[k].travel.concealed);
 const choices=[],med=cue.medicine;
 // Use an explicitly entrusted dose before a long carry when the helper
 // can attend safely. A threatened rescuer can choose the exit first.
 // A spent dose never triggers another treatment or spends a travel grant.
 const underAttack=med&&combatAwareness(s,id).threats.size>0;
 const item=med&&s.targets[med].healthCare.medicine.item;
 if(med&&(s.goods.stocks[id]?.[item]??0)>(n.livelihood?.stock?.[item]??0))
  choices.push({id:med,source:'combat',targetId:med,intent:'treat',inputs:{fieldAid:{patient,agreement}},
   motive:'survival',priority:underAttack?50:100,repeat:false,done:false});
 if(cue.carry&&roads.length===1){
  for(const inputs of rescueInputs(s,id,patient,agreement,roads[0],route))
   choices.push({id:roads[0],source:'combat',targetId:roads[0],intent:'move',inputs,
    motive:'survival',priority:route?(med&&!underAttack?90:100):65+Math.floor(n.personality.compassion/3),repeat:false,done:false});
 }
 return choices;
}
// The receiving healer works from their own witnessed arrivals. The
// next purchase, production attempt or treatment is one ordinary action.
// Do not reserve stock, money, a future success or a second world clock.
const clinicalTask=Symbol('receiving clinic'),clinicalRank=Symbol('clinical order');
// A ward reports unmet doses, never its patient list. Rebuild against this
// decision's grants and holdings, so expiry, a sale, or a delivery changes
// the next choice without a separate order ledger or a second clock.
function localWardNeeds(s,org,location,wards){
 const cases=[],patients=new Set();
 let owner;
 for(const [ward,t] of wards){
  const c=t.healthCare,m=c.medicine,healer=c.clinic.healer;
  if(m.institution!==org||patients.has(c.patient))continue;
  owner??=clinicalStockOwner(s,t);
  if(!owner)continue;
  const x=clinicalCase(s,healer,ward,s.actors[healer].controller);
  if(!x?.canWait)continue;
  patients.add(c.patient);
  cases.push({m,healer,arrival:!!x.grant,careCost:c.cost,emergency:x.urgency==='critical',urgency:x.urgency,window:x.latestStart-s.time});
 }
 if(!cases.length)return [];
 // Allocate each physical or promised dose just once. Match scarce, high
 // potency requirements first, taking the weakest adequate lot.
 const strength=x=>craftedMedicine(s,x.item)?.hp??0;
 const lots=Object.entries(s.goods.stocks[owner]??{}).filter(([item])=>s.goods.items[item]?.kind==='medicine')
  .map(([item,quantity])=>({item,quantity,kind:'onHand'}))
  .concat(medicineInboundLots(s,org,location));
 const order={onHand:0,transit:1,pending:2};
 lots.sort((a,b)=>order[a.kind]-order[b.kind]||strength(a)-strength(b));
 const groups=new Map();
 cases.sort((a,b)=>(b.m.minimumPotency??0)-(a.m.minimumPotency??0)||acuity[b.urgency]-acuity[a.urgency]||a.window-b.window);
 for(const x of cases){
  const {item,design,minimumPotency}=x.m,key=JSON.stringify([item,design,minimumPotency]);
  if(!groups.has(key))groups.set(key,{source:'ward',institution:org,item,...(design?{design,minimumPotency}:{}),
   required:0,onHand:0,pending:0,transit:0,missing:0,waiting:[]});
  const group=groups.get(key),lot=lots.find(y=>y.quantity>0&&matchesSupply(s,x.m,y.item));
  group.required++;
  if(x.emergency)group.emergency=true;
  if(lot){lot.quantity--;group[lot.kind]++;}
  else {group.missing++;group.waiting.push(x);}
 }
 return [...groups.values()];
}
// Only a configured supply line carries a shortage report. Its actors
// receive counts, never the clinician's case, health or consent record.
function supplyPressure(s,org,o){
 const sites=new Set(),out=[];
 for(const x of Object.values(o.logistics?.supply??{})){
  if(s.goods.items[x.item].kind!=='medicine')continue;
  sites.add(o.offices[x.from].location);
  sites.add(o.offices[x.to].location);
 }
 for(const location of sites){
  const wards=localClinics(s,location);
  for(const {institution,item,design,minimumPotency,required,missing,emergency} of localWardNeeds(s,org,location,wards))
   out.push({institution,location,item,design,minimumPotency,required,missing,emergency:!!emergency});
 }
 return out;
}
function freightPressure(s,id){
 const out=[];
 for(const [org,o] of Object.entries(s.organisations??{})){
  const l=o.logistics;
  if(!l?.supply||!o.members[id]&&!Object.values(l.offers??{}).some(x=>x.status==='offered'&&x.courier===id)&&
     !Object.values(l.shipments).some(x=>x.status==='in-transit'&&x.carrier===id))continue;
  out.push(...supplyPressure(s,org,o));
 }
 return out;
}
function routeMedicineNeeds(s,org,location){
 const needs=[];
 for(const x of medicalFreightNeeds(s,org,location,supplyPressure(s,org,s.organisations[org]))){
  if(!x.shortage)continue;
  const required=x.required;
  const row={source:'route',route:x.route,institution:org,item:x.item,...(x.design?{design:x.design,minimumPotency:x.minimumPotency}:{}),
   required,onHand:x.source,pending:0,transit:0,missing:x.shortage,...(x.emergency?{emergency:true}:{}),...(x.wage?{courierWage:x.wage}:{})};
  for(const lot of medicineInboundLots(s,org,location))if(matchesSupply(s,x,lot.item))row[lot.kind]+=lot.quantity;
  needs.push(row);
 }
 return needs;
}
function supplyStep(s,id,principal,need){
 if(!need.missing)return;
 for(const x of need.waiting??[{emergency:need.emergency}]){
  const {item,design,minimumPotency,courierWage}=need;
  const request={item,design,minimumPotency,courierWage,amount:need.missing,healer:x.healer,careCost:x.careCost};
  for(const step of institutionalMedicineOptions(s,id,need.institution,request)){
   if(x.window!==undefined&&step.supplySeconds>x.window)continue;
   const p=planAction(s,{actorId:id,targetId:step.targetId,intent:step.intent},principal);
   if(!p.reason)return {...step,seconds:p.action.seconds,mana:p.action.cost,...(x.emergency?{emergency:true}:{}),...(x.urgency?{urgency:x.urgency}:{}),
    ...(p.goods?.coin?{coin:p.goods.coin}:{}),expenditure:combatExpenditure(p)};
  }
 }
}
function medicalSupply(s,id,principal,urgentOnly=false){
 const a=s.actors[id],out=[];
 if(!a.living?.health.hp||a.possession||!s.organisations||!s.goods)return out;
 const wards=localClinics(s,a.location);
 for(const [org,o] of Object.entries(s.organisations)){
  const member=o.members[id];
  if(!member||!wards.length&&!o.logistics?.supply)continue;
  const manager=o.roles[member.role].permissions.includes('treasury');
  const needs=localWardNeeds(s,org,a.location,wards).filter(x=>x.required>x.onHand);
  if(o.logistics?.supply)needs.push(...routeMedicineNeeds(s,org,a.location));
  for(const need of needs){
   if(urgentOnly&&need.source==='route'&&!need.emergency)continue;
   if(urgentOnly&&need.source==='ward'){
    need.waiting=need.waiting.filter(x=>x.emergency||x.healer===id&&x.arrival);
    if(!need.waiting.length)continue;
   }
   const option=supplyStep(s,id,principal,need),{waiting,...row}=need;
   // A brewer may see their authorised work. Named healers may see
   // their own ward's unmet needs, including an incoming shipment.
   if(manager||option||row.source==='ward'&&wards.some(([,t])=>t.healthCare.clinic.healer===id&&
     t.healthCare.medicine.institution===org&&t.healthCare.medicine.item===row.item&&!prepareAffiliation(s,t,id)?.reason))
    out.push({...row,...(option?{option}:{})});
  }
 }
 return out;
}
// Compare the effect on this body. A large reserve or a different anatomy
// cannot, by itself, move someone ahead of a fallen or immobilised patient.
const acuity={critical:100,urgent:94,serious:84,stable:75};
function casualtyUrgency(s,patient){
 const h=s.actors[patient].living.health;
 if(!h.hp)return 'critical';
 const blocks=h.injuries.flatMap(x=>x.blocks??[]);
 if(h.hp/h.maxHp<=0.25||blocks.some(x=>['walk','movement','exertion'].includes(x)))return 'urgent';
 return h.hp/h.maxHp<=0.5||blocks.length?'serious':'stable';
}
function triageOrder(a,b){
 return acuity[b.urgency]-acuity[a.urgency]||a.latestStart-b.latestStart||a.fraction-b.fraction||a.since-b.since;
}
function clinicalCase(s,id,ward,principal){
 const t=s.targets[ward],c=t?.healthCare,a=s.actors[id];
 if(c?.clinic?.healer!==id||!c.uses||t.location!==a.location)return;
 const patient=s.actors[c.patient];
 if(patient.location!==a.location||a.mana<c.cost)return;
 const grant=clinicConsent(s,id,ward),expiresAt=grant?.expiresAt??
  patient.agency?.consents.find(x=>x.targetId===ward&&x.actorId===id)?.expiresAt;
 if(!expiresAt||expiresAt-s.time<c.seconds)return;
 const plan=planAction(s,{actorId:id,targetId:ward,intent:'treat'},principal);
 if(plan.reason&&(!['medicine-stock','ward-full','ward-observation'].includes(plan.reason)||
    prepareShiftEffort(s,id,{effort:'moderate'},c).reason))return;
 const h=patient.living.health,capacity=wardCapacity(s,t),latestStart=expiresAt-c.seconds;
 const status=plan.reason??'ready';
 return {plan,grant,status,expiresAt,capacity,latestStart,urgency:casualtyUrgency(s,c.patient),
  since:grant?.arrival??expiresAt-c.consentWindow,fraction:h.hp/h.maxHp,
  canWait:status!=='ward-observation'&&(status!=='ward-full'||capacity.nextFreeAt<=latestStart)};
}
// An explicit grant identifies one attending healer. Only this clinician
// sees names, conditions and deadlines, including patients waiting for beds.
function clinicWork(s,id,principal){
 const a=s.actors[id],n=a.agency,options=[],queue=[],cases=[];
 const seen=n&&new Set(n.memory.filter(e=>e.outcome==='clinic-arrival'||
  e.actorId===id&&e.intent==='request-care'&&e.outcome==='accepted').map(e=>e.targetId));
 if(seen&&!seen.size)return {options,queue};
 for(const [ward,t] of attendingClinics(s,id)){
  if(seen&&!seen.has(ward))continue;
  const x=clinicalCase(s,id,ward,principal);
  if(x)cases.push({...x,ward,c:t.healthCare});
 }
 for(const x of cases.sort(triageOrder)){
  const {ward,c,plan,capacity,expiresAt,urgency,latestStart}=x;
  const common={clinic:ward,patient:c.patient,urgency,expiresAt};
  const entry={...common,targetId:ward,status:x.status,latestStart,seconds:c.seconds,
   ...(capacity?{capacity}:{}),...(!x.canWait?{canWait:false}:{})};
  queue.push(entry);
  if(!plan.reason){
   const m=plan.care.medicine;
   if(!m.owner&&(s.goods.stocks[id]?.[m.item]??0)-m.amount<(n?.livelihood?.stock?.[m.item]??0)){
    entry.status='protected-stock';continue;
   }
   options.push({...common,targetId:ward,intent:'treat',medicine:m.item,seconds:plan.action.seconds,
    mana:plan.action.cost,expenditure:combatExpenditure(plan)});
  }else if(x.canWait&&!c.medicine.institution){
   for(const step of clinicalSupplyOptions(s,id,ward)){
    if(step.supplySeconds>latestStart-s.time)continue;
    const p=planAction(s,{actorId:id,targetId:step.targetId,intent:step.intent},principal);
    if(p.reason)continue;
    options.push({...step,...common,seconds:p.action.seconds,mana:p.action.cost,
     ...(p.goods?.coin?{coin:p.goods.coin}:{}),expenditure:combatExpenditure(p)});
    break;
   }
  }
 }
 return {options,queue};
}
function clinicSteps(s,id,principal){return clinicWork(s,id,principal).options;}
function clinicalView(s,id,principal){
 const {options,queue}=clinicWork(s,id,principal);
 const wards=new Map();
 for(const [,t] of attendingClinics(s,id)){
  const c=t.healthCare;
  if(!c.clinic.ward||t.location!==s.actors[id].location||prepareAffiliation(s,t,id)?.reason||
     c.medicine.institution&&!clinicalStockOwner(s,t))continue;
  const key=JSON.stringify([c.medicine.institution,c.clinic.ward]);
  if(wards.has(key))continue;
  const {ward,beds,occupied,available,nextFreeAt}=wardCapacity(s,t);
  wards.set(key,{ward,beds,occupied,available,...(nextFreeAt?{nextFreeAt}:{}),
   ...(c.medicine.institution?{institution:c.medicine.institution}:{})});
 }
 return {...nonemptyView('clinicOptions',options),...nonemptyView('clinicWards',[...wards.values()]),
  ...nonemptyView('clinicQueue',queue.map(x=>({...x,name:disclosedName(s,id,x.patient)})))};
}
function willingClinician(n,patient){
 const r=n.relationships[patient];
 return (r?.fear??0)<=40&&(r?.trust??0)-(r?.resentment??0)>=-20;
}
function clinicChoices(s,id,principal,urgentOnly=false){
 const actor=s.actors[id],n=actor.agency;
 if(n.militaryStrategy||n.personality.compassion+n.personality.diligence<100)return [];
 const choices=clinicSteps(s,id,principal).flatMap((x,rank)=>{
  if(!willingClinician(n,x.patient))return [];
  return [{id:x.targetId,source:'rehabilitation',motive:'aid',targetId:x.targetId,intent:x.intent,
   priority:acuity[x.urgency],repeat:false,done:false,[clinicalTask]:x.clinic,[clinicalRank]:rank}];
 });
 const supply=medicalSupply(s,id,principal,urgentOnly);
 if(supply.length&&!activeRecovery(s,id)&&freeToTend(s,id))for(const {source,option:x} of supply){
  if(!x)continue;
  choices.push({id:x.targetId,source:'rehabilitation',motive:source==='ward'?'aid':'duty',targetId:x.targetId,intent:x.intent,
   priority:x.emergency?100:source==='ward'?acuity[x.urgency]-1:65,repeat:false,done:false,[clinicalTask]:x.targetId});
 }
 return choices;
}
function urgentResponse(s,id){
 const ordinary=urgentCombatResponse(s,id),n=s.actors[id]?.agency;
 // A patient at the door can interrupt a routine. A failed batch requires
 // a fresh decision at the next ordinary opportunity, never a retry loop.
 if(!n||n.memory.at(-1)?.actorId===id&&n.memory.at(-1).outcome==='failure')return ordinary;
 const arrived=n.memory.some(e=>e.outcome==='clinic-arrival'&&s.targets[e.targetId]?.location===s.actors[id].location);
 const network=medicalResponder(s,id);
 if(!arrived&&!network&&!attendingClinics(s,id).length&&!localClinics(s,s.actors[id].location).length)return ordinary;
 const work=clinicChoices(s,id,'world',true).filter(x=>arrived||x.priority===100);
 // Critical stock is still subject to authority, funding, travel and
 // the courier's own acceptance. Only a current call may interrupt.
 const rush=network&&!n.militaryStrategy&&freeToTend(s,id)&&freightGoals(s,id,freightPressure(s,id)).some(x=>x.emergency);
 if(!work.length&&!rush)return ordinary;
 return x=>!!x&&(!!ordinary?.(x)||rush&&x.goal.source==='freight'&&x.goal.emergency||
  work.some(g=>x.goal[clinicalTask]===g[clinicalTask]&&x.goal.targetId===g.targetId));
}
function urgentCombatResponse(s,id){
 const actor=s.actors[id],n=actor?.agency;
 if(!s.embodiedAscension||!n||n.combatTactics===false||n.militaryStrategy||!n.memory.length)return;
 const personal=personalReply(s,id,actor,n);
 const rescues=rescueCues(s,id);
 if(rescues.length)return x=>!!personal?.(x)||!!x&&rescues.some(({patient})=>
   x.planned.travel?.evacuation?.patient===patient||x.planned.care?.fieldAid?.patient===patient||
   x.goal[rescueApproach]?.ally===patient);
 // A witnessed assault can interrupt a companion's routine once for
 // local help. Only a subsequent allied reply can prompt a joint strike.
 if(!recentTeamContact(s,id)||!companionResponses(s,id).length&&!alliedContact(s,id))return personal;
 return x=>!!personal?.(x)||combatReply(x)&&x.goal.source==='combat'&&(x.planned.t.combat?.kind==='team'||!!x.goal[rescueApproach]||!!x.goal[alliedReply]);
}
function personalReply(s,id,actor,n){
 const relevant=x=>x.actorId===id||['attacked-hit','attacked-miss'].includes(x.outcome);
 let i=n.memory.findLastIndex(relevant);
 if(i<0||s.time-n.memory[i].time>90||!actor.living?.health.hp)return;
 const last=n.memory[i],prepared=last.actorId===id;
 let flank;
 if(prepared){
  if(last.outcome!=='success')return;
  if(last.intent==='attempt'&&s.targets[last.targetId]?.combat?.mode==='flanking'){
   const position=groupView(s,id).combatPosition;
   if(position?.mode!=='flanking'||actor.combatPosition.revision!==last.revision)return;
   flank=position;
  }else if(!last.intent.startsWith('cultivate-')||!last.targetId.startsWith('native-training-'))return;
  while(--i>=0&&!relevant(n.memory[i])){}
 }
 const e=n.memory[i];
 if(!e||e.actorId===id||s.time-e.time>90||s.actors[e.actorId]?.location!==actor.location)return;
 if(!actor.wildlife&&!personalDefender(s,id))return;
 const c=s.targets[e.targetId]?.combat;
 if(!c||c.forceCap!==undefined||c.outputCap!==undefined)return;
 const seen=combatAwareness(s,id);
 if(!seen.threats.has(e.actorId))return;
 return x=>{
  if(!combatReply(x))return false;
  const c=x.planned.t.combat;
  if(flank)return c?.kind==='strike'&&c.opponent===flank.opponent&&seen.threats.has(c.opponent)&&
    s.time+x.planned.action.seconds<=flank.until;
  if(!c)return !prepared&&x.goal.source==='combat';
  if(c.kind==='area')return c.opponents.every(b=>seen.threats.has(b));
  if(c.opponent)return seen.threats.has(c.opponent);
  return ['guard','recover','reposition','position','reinforce'].includes(c.kind);
 };
}
function combatReply(x){
 return !!x&&!x.traveling&&!x.creationState&&(x.goal.source==='combat'||!!x.planned.combat);
}
// A witness can choose one real follow-up against the assailant their
// ally just hurt. This local view serves only to identify a public target
// for offensive composition. No incoming damage, defence or pursuit cue
// is inserted into the observer's own history.
function companionStrike(s,q,principal,follow,choices,targets){
 const id=q.actorId,a=s.actors[id],{opponent,against,channel,until}=follow;
 const seen=combatAwareness(s,id);
 if(seen.threats.size||seen.released)return; // the fighter's own survival takes priority
 const read={...seen,threats:new Map([[opponent,{actorId:opponent,kind:against,time:follow.time}]])};
 const linked=c=>c?.kind==='strike'&&c.opponent===opponent;
 const stance=a.agency.personality;
 const eligible=t=>publicPartyStrike(t)&&linked(t.combat)&&!t.combat.injury&&t.context.actorId===id&&
  t.location===a.location&&t.context.seconds<=until-s.time&&!t.context.successFacts.length&&
  t.context.requiresKnowledge.every(k=>a.knowledge.includes(k));
 // A beast already has an independent list of defensive opponents and
 // a ranking of lawful motions. Keep that ranking and its anatomy checks.
 if(a.wildlife){
  for(const goal of choices){
   const t=targets[goal.targetId]??s.targets[goal.targetId];
   if(!eligible(t)||isArenaTarget(s,goal.targetId))continue;
   goal[alliedReply]=follow;
   if(t.combat.damageKind===channel)goal.priority+=Math.floor(stance.diligence/8);
  }
  return;
 }
 if(!personalDefender(s,id)||a.agency.goals.some(g=>!g.done&&s.targets[g.targetId]?.combat))return;
 const options=nativeCombatChoices(s,id,read);
 const known=personalCombatOptions(s,id,read,options);
 for(const tempo of ['quick','committed']){
  options.push({unarmed:{opponent,tempo}});
  if(s.goods?.equipment?.[id]?.weapon)options.push({weapon:{opponent,tempo}});
 }
 let best,highest=-Infinity;
 const checked=new Set();
 function offer(x){
  if(!x||checked.has(x.id)||!eligible(x.target)||isArenaTarget(s,x.id)||x.target.godhoodUse)return;
  checked.add(x.id);
  const t=x.target,local=s.targets[x.id]?s:{...s,targets:{...s.targets,[x.id]:t}};
  const goal={id:x.id,source:'combat',targetId:x.id,intent:'attempt',motive:'survival',repeat:!!t.combat.repeatable,
   done:false,priority:Math.min(100,60+Math.floor((stance.ambition+stance.diligence)/5)),[alliedReply]:follow};
  if(!tacticalAllowed(local,id,goal,read))return;
  const p=planAction(local,{...q,targetId:x.id,intent:'attempt'},principal);
  if(p.reason||!linked(p.t.combat)||s.time+p.action.seconds>until||
     !routineFits(a,goal,s.time+p.action.seconds,false)||!preparedCombatAlternative(read,t,p))return;
  const art=known.get(x.id),practised=art&&coversResponse(local,art.art,p.action.seconds)?art:undefined;
  // Exploit a proven channel when price and exposure are comparable.
  // No hidden resistance, roll or rival reserve enters this preference.
  const score=tacticalAdjustment(local,id,goal,p,read)+
   (practised?practisedPreference(local,id,read,p):0)+(t.combat.damageKind===channel?Math.floor(stance.diligence/8):0);
  const rank=score+stylePreference(a,p.combat.style);
  if(rank>highest){highest=rank;best={goal,t,practised,score};}
 }
 for(const option of styleChoices(s,id,options)){
  if(Object.values(option).some(x=>x?.opponent===opponent))offer(composeCombat(s,id,option,read));
 }
 // An approved Covenant contact still has to match the exact target.
 // No draft, new spirit decision, or retargeting of a pact is inferred.
 for(const [key,t] of targetEntries(s)){
  if(!linked(t.combat)||t.context?.actorId!==id)continue;
  if(known.has(key)||!key.startsWith('composed-combat-')&&observedCombatApplication(s,id,t,read.threats))
   offer({id:key,target:t});
 }
 if(best&&highest>=0){
  const {goal,t,practised,score}=best;
  if(!s.targets[goal.targetId])targets[goal.targetId]=t;
  choices.push(goal);
  return {practised,score};
 }
}
function selectNpc(s,q,principal,eligible=()=>true,contactAwareness,review,activeLesson){
 if(absentBody(s.actors[q.actorId])||s.actors[q.actorId].possession)return null;
 const a=s.actors[q.actorId],strategic=!!a.agency.militaryStrategy;
 const potential=a.agency.combatTactics===true||!!(contactAwareness||recentAssault(s,q.actorId))&&personalDefender(s,q.actorId);
 let awareness=potential?(contactAwareness??combatAwareness(s,q.actorId)):null;
 const tactical=a.agency.combatTactics===true||!!awareness?.threats.size;
 if(!tactical)awareness=null;
 const id=q.actorId,held=activeControl(s,id),apprehensions=judicialApprehension(s,id);
 const pending=activeSurrender(s,id);
 // Give the recipient a chance to respond. The submitter is still free
 // to act directly, and a fresh threat can interrupt this decision.
 if(pending&&(!awareness||![...awareness.threats.values()].some(x=>x.actorId!==pending.recipient||x.preparing)))return null;
 const chooseControl=(opponent,modes)=>{
  for(const option of styleChoices(s,id,modes.map(mode=>({control:{mode,opponent}})),true)){
   const x=composeCombat(s,id,option,awareness);if(!x)continue;
   const contextualTarget=s.targets[x.id]?undefined:x.target,planning=contextualTarget?{...s,targets:{...s.targets,[x.id]:x.target}}:s;
   const goal={id:x.id,source:'combat',targetId:x.id,intent:'attempt',motive:'survival',priority:20,repeat:true,done:false};
   const selected={...q,targetId:x.id,intent:'attempt'},planned=planAction(planning,selected,principal);
   const candidate={goal,planned,traveling:false,q:selected,contextualTarget};
   if(!planned.reason&&routineFits(a,goal,s.time+planned.action.seconds,false)&&eligible(candidate)){
    review?.(candidate,goal.priority);return candidate;
   }
  }
 };
 if(held?.role==='holder'&&held.phase==='captured'&&(a.agency.personality.diligence>=60||apprehensions.includes(held.victim))){
  for(const opt of justiceOptions(s,id).filter(x=>x.kind==='admit-custody')){
   const selected={...q,targetId:opt.targetId,intent:opt.intent,inputs:opt.inputs};
   const planned=planAction(s,selected,principal),goal={id:opt.targetId,source:'justice',targetId:opt.targetId,intent:opt.intent,inputs:opt.inputs,motive:'duty',priority:95,repeat:true,done:false};
   const candidate={goal,planned,traveling:false,q:selected};
   if(!planned.reason&&routineFits(a,goal,s.time+planned.action.seconds,false)&&eligible(candidate)){
    review?.(candidate,goal.priority);return candidate;
   }
  }
 }
 // Address only offers actually made to this person. Hostility, another
 // immediate threat or an assigned objective can still take precedence.
 if((tactical||held)&&!strategic&&!unpersonified(a)&&held?.role!=='held'){
  for(const {opponent} of surrenderOffers(s,id)){
   if(held&&held.victim!==opponent||awareness&&[...awareness.threats.values()].some(x=>x.actorId!==opponent||x.preparing))continue;
   if(a.agency.goals.some(g=>!g.done&&(g.nextAt??0)<=s.time&&s.targets[g.targetId]?.combat?.opponent===opponent))continue;
   const answer=chooseControl(opponent,surrenderResponses(s,id,opponent,apprehensions.includes(opponent)));
   if(answer)return answer;
  }
 }
 if(held){
  const modes=holdResponses(s,id,held,apprehensions.includes(held.victim));
  if(!modes.length&&held.acceptedSurrender)return null;
  const response=chooseControl(held.role==='held'?held.holder:held.victim,modes);
  if(response)return response;
 }
 // A direct learned application can justify replenishment before its
 // first use. Only temporarily compose it; never store a failed preview.
 // Current open encounters use one candidate ranking, not the earlier
 // fallback exceptions for whichever guard or recovery happened to win.
 const openCombat=s.embodiedAscension===true&&tactical&&!strategic&&!held&&!unpersonified(a)&&awareness.threats.size>0&&!a.agency.goals.some(g=>!g.done&&s.targets[g.targetId]?.combat);
 const nativeOptions=tactical&&(!unpersonified(a)||!biologicalBeast(s,id))&&awareness.threats.size?nativeCombatChoices(s,q.actorId,awareness):[];
 const responses=openCombat&&!pending?personalCombatOptions(s,id,awareness,nativeOptions):null;
 // Earned independent spirit forms are direct applications, not pact
 // spells. Their temporary targets must also inform the funding planner.
 const spiritOptions=tactical&&s.spirits?.[q.actorId]?.lineage?[...awareness.threats.keys()].flatMap(opponent=>spiritEncounterAttacks(s,q.actorId,opponent).map(target=>composedTarget(s,q.actorId,'spirit-encounter',target)).filter(Boolean)):[];
 if(nativeOptions.length||tactical&&!unpersonified(a)&&s.embodiedAscension===true&&awareness.threats.size){
  const blocked=[],recoveryBudgets=[];let ready=false;
  const sustained=openCombat&&steepEmbodiedLaw(s,q.actorId);
  // Retry only an actually failed local application, at most once per
  // ordinary target. No fabricated time, outcomes or borrowed reserves.
  const checked=new Set();
  const rememberFailure=(planning,targetId,t,p)=>{
   if(!isCombatFundingFailure(p.reason)||checked.has(targetId))return;
   checked.add(targetId);
   blocked.push(sustained?combatShortfall(planning,q.actorId,t,p,view=>
    planAction(view,{...q,targetId,intent:'attempt'},principal),nativeCapacity,reserveFields):
    {target:t,reason:p.reason,...(p.fundingNeed?{fundingNeed:p.fundingNeed}:{})});
  };
  const noteBudget=p=>{
   if(!sustained)return;
   const budget=fundingCeiling(s,q.actorId,p);
   if(budget?.uses>=1&&budget.uses<=2)recoveryBudgets.push(p);
  };
  const obstructed=sustained&&witnessedCombatObstruction(awareness);
  const rangedReplies=new Set();
  const useful=(t,p)=>{
   if(p.reason||obstructed&&!preparedCombatAlternative(awareness,t,p))return false;
   if(openCombat&&t.combat?.kind==='strike'&&p.combat?.contact?.reach>2)rangedReplies.add(t.combat.opponent);
   return true;
  };
  // Registered renewable attacks may also have costs supplied by their
  // native or equipment resolver. Preview them before ranking recovery,
  // without executing them or treating old composed receipts as choices.
  if(s.embodiedAscension===true)for(const [targetId,t] of targetEntries(s)){
   if(targetId.startsWith('composed-combat-')||!observedCombatApplication(s,q.actorId,t,awareness.threats))continue;
   const p=planAction(s,{...q,targetId,intent:'attempt'},principal);
   if(useful(t,p)){ready=true;noteBudget(p);if(!sustained)break;}
   if(p.reason)rememberFailure(s,targetId,t,p);
  }
  // A cheap registered fallback does not erase the funding condition of
  // a different learned method available through contextual composition.
  for(const option of ready&&!sustained?[]:nativeOptions){
   const x=composeCombat(s,q.actorId,option,awareness);if(!x)continue;
   const planning=s.targets[x.id]?s:{...s,targets:{...s.targets,[x.id]:x.target}};
   const p=planAction(planning,{...q,targetId:x.id,intent:'attempt'},principal);
   if(useful(x.target,p)){ready=true;noteBudget(p);if(!sustained)break;}
   if(p.reason)rememberFailure(planning,x.id,x.target,p);
  }
  for(const x of ready&&!sustained?[]:spiritOptions){
   const planning=s.targets[x.id]?s:{...s,targets:{...s.targets,[x.id]:x.target}};
   const p=planAction(planning,{...q,targetId:x.id,intent:'attempt'},principal);
   if(useful(x.target,p)){ready=true;noteBudget(p);if(!sustained)break;}
   if(p.reason)rememberFailure(planning,x.id,x.target,p);
  }
  // A viable strike does not solve an exhausted personal ward. Preview
  // only already earned local protection against a witnessed channel.
  // A successful preparation is not a renewable release budget: its
  // temporary lifetime and interception cost remain with the native owner.
  if(sustained){
   const targets=[...targetEntries(s),...Object.entries(contextualTraining(s,q.actorId)).map(([id,x])=>[id,x.target])];
   for(const [targetId,t] of targets){
    const intent=observedProtectivePreparation(s,q.actorId,t,awareness.threats);
    if(!intent)continue;
    const planning=s.targets[targetId]?s:{...s,targets:{...s.targets,[targetId]:t}};
    const p=planAction(planning,{...q,targetId,intent},principal);
    if(isCombatFundingFailure(p.reason))blocked.push({target:t,reason:p.reason,protective:true,...(p.fundingNeed?{fundingNeed:p.fundingNeed}:{})});
   }
  }
  // An actually viable alternative still prevents unnecessary recovery.
  // Only witnessed ineffective contact changes that readiness test; a
  // feasible guard/weak attack remains selectable in the final ranking.
  // Even a combatant with a cheap fallback can face a genuine native
  // shortfall. An interrupted recovery should not carry an extra bonus
  // for the very release that just failed to become affordable.
  const last=sustained&&a.agency.memory.findLast(e=>e.actorId===id);
  const failed=last?.outcome==='failure'&&[...awareness.threats.values()].some(x=>x.time>=last.time)
   ?recoveryDefinition(s,id,s.targets[last.targetId]):null;
  const unfunded=blocked.filter(x=>isCombatFundingFailure(x.reason)&&(!ready||x.protective||sustained&&
   (isCombatConditionFailure(x.reason)||x.reason==='runic-charge'||x.fundingNeed)));
  if(failed)for(const x of unfunded)if(x.release&&x.fundingNeed.resource===failed.resource&&x.fundingNeed.site===failed.site)
   x.interrupted=true;
  if(unfunded.length){
   let prerequisites=[];
   if(s.embodiedAscension===true&&steepEmbodiedLaw(s,q.actorId)){
    const candidates=[...targetEntries(s),...Object.entries(contextualTraining(s,q.actorId,true)).map(([id,x])=>[id,x.target])];
    prerequisites=blockedRecoveryPrerequisites(s,q.actorId,awareness.threats,unfunded,candidates,(id,t,intent)=>{
     const planning=s.targets[id]?s:{...s,targets:{...s.targets,[id]:t}};
     return planAction(planning,{actorId:q.actorId,targetId:id,intent},principal);
    });
   }
   awareness={...awareness,recoveryApplications:[...unfunded,...prerequisites]};
  }
  // A personally owned direct application is also evidence of a resource
  // need before depletion. Keep the ready candidates read-only.
  if(s.embodiedAscension===true)awareness={...awareness,nativeOptions,rangedReplies,...(recoveryBudgets.length?{recoveryBudgets}:{})};
 }
 // Combat training is not an occupation. Use ordinary decisions between
 // encounters, including for non-cultivators with chosen professional work.
 const professionalCommitment=!!s.economy?.professions&&a.agency.goals.some(g=>!g.done&&['work','apprentice','qualify'].includes(g.intent)&&s.targets[g.targetId]?.profession);
 const peacefulTactics=tactical&&!strategic&&!held&&!apprehensions.length&&!unpersonified(a)&&s.embodiedAscension===true&&(steepEmbodiedLaw(s,q.actorId)||professionalCommitment)&&!awareness.threats.size&&!awareness.trails.length&&!activeRecovery(s,q.actorId)&&!a.agency.goals.some(g=>!g.done&&s.targets[g.targetId]?.combat);
 const ordinaryDecision=!tactical||peacefulTactics;
 // A serious chosen survival or duty commitment takes precedence over
 // optional study when feasible; blocked goals still fall through.
 // A witnessed emergency calls on a willing healer's diligence as well
 // as compassion, including the work needed to obtain the dose.
 const commitmentPriority=g=>g.source==='combat'&&g[clinicalRank]>0?-Math.min(80,g[clinicalRank]*60):
  g[clinicalTask]&&g.priority===100?a.agency.personality.diligence:
  peacefulTactics&&!g.source&&g.priority>=80&&['survival','duty'].includes(g.motive)?60:0;
 let best=null,bestScore=-Infinity,wildPreferences,partnerChoice;
 const consider=(candidate,bonus=0)=>{
  if(!eligible(candidate))return;
  // A directly endangered practitioner can interrupt a long-standing
  // ambition. Avoid starting a civilian task during a live exchange.
  if(openCombat&&!a.agency.combatTactics&&!combatReply(candidate)&&
     !['survival','aid'].includes(candidate.goal.motive))return;
  const planning=candidate.creationState??(candidate.contextualTarget?{...s,targets:{...s.targets,[candidate.goal.targetId]:candidate.contextualTarget}}:s);
  if(openCombat&&candidate.goal.source==='combat'&&!fundedPersonalPreparation(planning,q.actorId,candidate.planned.t,candidate.planned,{prepareSoulAccess,vesselRestorationSU}))return;
  if(openCombat&&candidate.goal.source==='combat'&&personalOpening(planning,q,candidate.planned,awareness,principal,nativeOptions)===false)return;
  const response=candidate.goal.source==='combat'&&candidate.planned.combat&&responses?.get(candidate.goal.targetId);
  if(response&&coversResponse(planning,response.art,candidate.planned.action.seconds)){
   candidate.practised=response;
   bonus+=practisedPreference(planning,id,awareness,candidate.planned);
  }
  const preference=tactical&&!peacefulTactics?
   candidate.goal[alliedReply]&&partnerChoice?partnerChoice.score:tacticalAdjustment(planning,q.actorId,candidate.goal,candidate.planned,awareness):0;
  // A narrow reaction window need not be filled. A move the combatant
  // actively dislikes does not become desirable just because their other
  // options take longer. Preserve deliberate routes and authored duties.
  if(openCombat&&candidate.goal.source==='combat'&&candidate.planned.combat?.kind==='reposition'&&preference<0)return;
  // A reactive adaptation must leave enough for at least one contact.
  // Authored preparations may still plan to recover after activation.
  if(openCombat&&candidate.goal.source==='combat'&&candidate.planned.transmutation?.kind==='activate-adaptation'&&
    !fundedAdaptation(s.transmutation[q.actorId],s.transmutationLaws[s.transmutation[q.actorId].law],candidate.planned.transmutation))return;
  // A real, paid opening counts only when the ordinary planner can
  // actually complete that exact allied mission before it closes.
  const opening=candidate.planned.combat?.group?.opening?Math.floor(a.agency.personality.diligence/4):0;
  const score=goalScore(planning,q.actorId,candidate.goal)+commitmentPriority(candidate.goal)+preference+opening+strategicAdjustment(planning,q.actorId,candidate.goal,candidate.planned)+bonus+stylePreference(a,candidate.planned.combat?.style)+(wildPreferences?.get(candidate.goal.targetId)??0);
  if(review)review(candidate,score);
  if(score>bestScore){bestScore=score;best=candidate;}
 };
 let methods;
 const applicationMethods=()=>methods??=npcApplicationMethods(s,q.actorId);
 // Combat training is a capability, not a permanent occupation. An
 // unthreatened current-law practitioner may resume ordinary cultivation,
 // livelihood-linked learning and teaching between encounters. Do not
 // initiate peaceful study during recovery, pursuit or a live combat goal.
 // Both native study and physical learning use the same local offers.
 const localStudy=ordinaryDecision&&!strategic?targetEntries(s).filter(([,t])=>t.location===a.location):undefined;
 const growth=localStudy?npcDevelopmentChoices(s,q.actorId,principal,applicationMethods,localStudy):{choices:[],targets:{}};
 if(openCombat&&!pending&&!contactAwareness)
  growth.choices.push(...positionResponses(s,id,awareness,responseOpponents(s,id,awareness)));
 // Learning a physical skill does not require an aggressive combat policy.
 // Observed threats, current obligations and bodily strain still take priority.
 let study;
 if(!held&&!pending&&!strategic&&!contactAwareness&&!apprehensions.length){
  study=fightingDevelopment(s,id,hash,awareness,localStudy);
  growth.choices.push(...study.choices);
  Object.assign(growth.targets,study.targets);
  // An ordinary pupil with a proven guard can answer a witnessed attack
  // without adopting a permanent policy of attacking strangers.
  if(!tactical&&s.embodiedAscension&&!unpersonified(a)&&!activeCombatGuard(s,id)&&!activeRecovery(s,id)&&
     a.agency.memory.some(e=>e.outcome==='attacked-hit'||e.outcome==='attacked-miss')){
   const seen=combatAwareness(s,id);
   if(seen.threats.size){
    const reply=a.agency.memory.findLast(e=>e.actorId===id&&s.targets[e.targetId]?.combat?.kind==='guard');
    const last=a.agency.memory.findLast(e=>seen.threats.has(e.actorId)&&['attacked-hit','attacked-miss'].includes(e.outcome));
    if(last&&(!reply||reply.revision<last.revision)){
     for(const option of styleChoices(s,id,[{stance:'evade'},{stance:'brace'}])){
      if(!option.style)continue;
      const x=composeCombat(s,id,option,seen);
      if(!x)continue;
      if(!s.targets[x.id])growth.targets[x.id]=x.target;
      growth.choices.push({id:x.id,source:'combat',targetId:x.id,intent:'attempt',motive:'survival',priority:82,repeat:false,done:false});
     }
    }
   }
  }
 }
 // Assistance is an existing independent commitment even during a fight.
 // Only known matching recurring policies or already chosen authorizations
 // may motivate the associated recovery; no new consent is synthesized.
 if(!strategic&&!held&&!unpersonified(a)&&s.covenant?.[q.actorId]){
  const authorization=cooperativeAuthorizationChoices(s,q.actorId);
  if(!ordinaryDecision)growth.choices.push(...authorization);
  const explicit=a.agency.goals.filter(g=>!g.done&&g.intent==='cultivate-covenant'&&(g.nextAt??0)<=s.time);
  const funding=cooperativeAuthorizationRecovery(s,q.actorId,principal,[...authorization,...explicit]);
  Object.assign(growth.targets,funding.targets);
  for(const g of funding.choices)if(!growth.choices.some(x=>x.targetId===g.targetId&&x.priority>=g.priority))growth.choices.push(g);
 }
 // A combat-trained Arcanist remains a practitioner between encounters.
 // Permit only peaceful Arcane preparation, not costly idle activation
 // or a general change to tactical/strategic scheduling for other paths.
 if(tactical&&!strategic&&!unpersonified(a)&&!awareness.threats.size&&s.embodiedAscension===true&&s.arcane?.[q.actorId]){
  const authored=new Set(a.agency.goals.filter(g=>!g.done).map(g=>g.targetId));
  const allowed=t=>t?.arcane?.law===s.arcane[q.actorId].law&&t.location===a.location&&(['refine-spell','integrate-circuit','develop-application','mature-manifestation'].includes(t.arcane.kind)&&personalArcaneFormula(s,q.actorId,t.arcane.subject)||['develop-projection','temper-projection'].includes(t.arcane.kind));
  const offer=(id,t)=>{
   if(authored.has(id)||growth.choices.some(g=>g.targetId===id)||!allowed(t))return;
   const planning=s.targets[id]?s:{...s,targets:{...s.targets,[id]:t}};
   if(planAction(planning,{actorId:q.actorId,targetId:id,intent:'cultivate-arcane'},principal).reason)return;
   if(!s.targets[id])growth.targets[id]=t;
   growth.choices.push({id,source:'native-development',targetId:id,intent:'cultivate-arcane',motive:'growth',priority:25,repeat:false,done:false});
  };
  for(const [id,t] of targetEntries(s))if(allowed(t)&&plainTraining(t,'arcane'))offer(id,t);
  for(const [id,x] of Object.entries(contextualTraining(s,q.actorId)))if(x.key==='arcane')offer(id,x.target);
 }
 // Local observed assailants without an authored natural attack can be
 // answered using the very same species laws and action planner. Existing
 // authored encounter goals retain priority and no new target is stored until commit.
 let follow=!held&&!pending&&!strategic&&!contactAwareness&&recentTeamContact(s,id)&&alliedContact(s,id);
 if(follow&&(activeSurrender(s,follow.opponent)||activeSurrender(s,follow.ally)||activeControl(s,follow.opponent)||
    activeControl(s,follow.ally)||activeRecovery(s,id)||surrenderOffers(s,id).length))follow=null;
 if(a.wildlife){
  const opponents=wildlifeDefenceOpponents(s,q.actorId);
  const responding=s.embodiedAscension&&opponents.length>0;
  const options=beastStrikes(s,q.actorId,true,follow);
  if(responding&&!tactical&&!pending&&!held&&!strategic&&a.agency.combatTactics!==false){
   const seen=combatAwareness(s,id);
   growth.choices.push(...positionResponses(s,id,seen,opponents));
   // A basic swing can be available throughout a natural recovery.
   // After repeated failures a winded animal may instead catch its
   // breath. This never shortens or renews either ability clock.
   const until=s.evolvedAbilities?.[id]?.readyAt,body=a.living.health;
   const last=s.targets[a.agency.memory.findLast(e=>e.actorId===id)?.targetId]?.combat;
   // One restored breath may leave only a few seconds on the natural
   // clock. Only offer the short remainder while recovery is useful.
   const settling=last?.kind==='recover'&&until-s.time<=5&&body.stamina>Math.floor(body.maxStamina/4);
   if(until>s.time&&body.stamina<body.maxStamina&&seen.history.length>=2&&
      (last?.kind==='strike'||settling)&&
      opponents.some(b=>setbacks(seen,b).length>=2)){
    const breath=contextualBreathing(s,id);
    if(breath)options.push({targetId:breath.id,target:breath.target,intent:'attempt',
     priority:Math.min(94,65+Math.floor(a.agency.personality.caution/4))});
   }
  }
  for(const opponent of opponents)for(const target of naturalEncounterAttacks(s,q.actorId,opponent)){
   if(targetEntries(s).some(([id,t])=>!id.startsWith('composed-combat-')&&t.location===a.location&&t.context?.actorId===q.actorId&&t.combat?.opponent===opponent&&t.combat.naturalForm===target.combat.naturalForm))continue;
   const x=composedTarget(s,q.actorId,'natural-encounter',target);if(!x)continue;
   options.push({targetId:x.id,target:x.target,intent:'attempt'});
  }
  options.push(...beastUtilityChoices(s,q.actorId,responding?'combat':false));
  if(responding)wildPreferences=beastPreferences(s,q.actorId,opponents,options,awareness,({targetId,target,intent})=>{
   const state=s.targets[targetId]?s:{...s,targets:{...s.targets,[targetId]:target}};
   return planAction(state,{...q,targetId,intent},principal);
  },!tactical&&!pending&&!held&&!strategic&&a.agency.combatTactics!==false?()=>contextualBreathing(s,id):undefined);
  for(const {targetId,target,intent,priority=96,followThrough} of options){
   if(!s.targets[targetId])growth.targets[targetId]=target;
   growth.choices.push({id:targetId,source:'combat',targetId,intent,motive:'survival',priority,repeat:true,done:false,...(followThrough?{followThrough}:{})});
  }
 }
 for(const x of spiritOptions){
  if(!s.targets[x.id])growth.targets[x.id]=x.target;
  growth.choices.push({id:x.id,source:'combat',targetId:x.id,intent:'attempt',motive:'survival',priority:96,repeat:true,done:false});
 }
 if(!held&&!pending&&!strategic&&!contactAwareness&&s.embodiedAscension)
  for(const [rank,cue] of rescueCues(s,id).entries()){
   for(const goal of rescueChoices(s,id,cue)){
    // Within each casualty preserve existing cover, aid and exit choices.
    // The ordinary planner can fall through to another feasible rescue.
    goal[clinicalRank]=rank;
    growth.choices.push(goal);
   }
  }
 if(!held&&!pending&&!strategic&&!contactAwareness)
  growth.choices.push(...clinicChoices(s,id,principal));
 partnerChoice=follow&&companionStrike(s,q,principal,follow,growth.choices,growth.targets);
 if(!held&&!pending&&!strategic&&!contactAwareness)for(const offer of companionResponses(s,id)){
  const x=offer.target?composedTarget(s,id,'expedition-cover',offer.target):{id:offer.targetId,target:s.targets[offer.targetId]};
  if(!x)continue;
  if(!s.targets[x.id])growth.targets[x.id]=x.target;
  growth.choices.push({id:x.id,source:'combat',targetId:x.id,intent:'attempt',motive:'survival',priority:offer.priority,repeat:!!offer.target,done:false,...(offer.approach?{[rescueApproach]:offer.approach}:{})});
 }
 // Local officers may attempt ordinary control of a disclosed sentenced
 // offender, but only the existing composition and physical contest decide
 // feasibility. Do not synthesize surrender or an offensive damage bonus.
 if(!held)for(const opponent of apprehensions){
  const mode=activeSurrender(s,opponent)?.recipient===q.actorId?'capture':'grapple';
  const x=composeCombat(s,q.actorId,{control:{mode,opponent}},awareness);
  if(!x)continue;
  if(!s.targets[x.id])growth.targets[x.id]=x.target;
  growth.choices.push({id:x.id,source:'justice',targetId:x.id,intent:'attempt',motive:'duty',priority:95,repeat:true,done:false});
 }
 // A projected figure or personal Release aperture is a controlled
 // apparatus, not an extra actor. An independent caster may guide it
 // when that enables a currently unavailable cast on an observed foe.
 if(tactical&&!unpersonified(a)&&s.embodiedAscension===true&&awareness.threats.size){
  for(const {id,t} of projectedGuidance(s,q,principal,awareness,nativeOptions)){
   if(!s.targets[id])growth.targets[id]=t;
   growth.choices.push({id,source:'combat',targetId:id,intent:'cultivate-arcane',tactic:'projection-guidance',motive:'survival',priority:20,repeat:true,done:false});
  }
 }
 // A divided figure's missing echo is worth rebuilding only if it
 // restores a presently unavailable casting route on a known opponent.
 // The repair consumes its own turn and reserve; never grant an attack
 // or synthesize a successful roll in the preview.
 if(tactical&&!unpersonified(a)&&s.embodiedAscension===true&&awareness.threats.size&&!a.agency.goals.some(g=>!g.done&&s.targets[g.targetId]?.combat)){
  const actorId=q.actorId,m=s.arcane?.[actorId],seen=new Set();
  for(const option of nativeOptions){
   const c=option.arcaneCast;if(!c?.projection||c.outlet||!c.opponent||!awareness.threats.has(c.opponent))continue;
   const root=c.projection===true?c.spell:c.projection,slot=['sustained','parallelSustained'].find(k=>m?.middle?.[k]?.spell===root&&m.middle[k].echo===null);
   const v=slot&&m.middle[slot],division=m?.middle?.personalProjections?.[root]?.division,pos=a.combatCoordinates;
   if(!v||!division||!pos||pos.location!==a.location||seen.has(root))continue;
   const current=composeCombat(s,actorId,option,awareness),echo=composeCombat(s,actorId,{arcaneCast:{...c,outlet:1}},awareness);
   if(!current||!echo)continue;
   const check=(state,cast)=>planAction({...state,targets:{...state.targets,[cast.id]:cast.target}},{...q,targetId:cast.id,intent:'attempt'},principal);
   if(check(s,current).reason!=='combat-out-of-reach')continue;
   const t={location:a.location,progress:0,arcane:{law:m.law,kind:'restore-projection-outlet',subject:root,expression:{outlet:1},seconds:6,dc:8}};
   const id='native-training-'+hash(['arcane',t]).slice(0,32),planning={...s,targets:{...s.targets,[id]:t}};
   const p=planAction(planning,{...q,targetId:id,intent:'cultivate-arcane'},principal);if(p.reason)continue;
   const preview={...s,time:s.time+p.action.seconds,actors:{...s.actors,[actorId]:{...a,mana:a.mana-p.action.cost}},arcane:{...s.arcane,[actorId]:{...m,middle:{...m.middle,[slot]:{...v,echo:{x:pos.x+division.offset.x,y:pos.y+division.offset.y}}}}}};
   if(check(preview,echo).reason)continue;
   seen.add(root);if(!s.targets[id])growth.targets[id]=t;
   growth.choices.push({id,source:'combat',targetId:id,intent:'cultivate-arcane',tactic:'projection-restoration',motive:'survival',priority:20,repeat:true,done:false});
  }
 }
 // Release relay repairs are also tactical preparations, but unlike a
 // projected echo they restore a fixed aperture of the raised array.
 if(tactical&&!unpersonified(a)&&s.embodiedAscension===true&&awareness.threats.size&&!a.agency.goals.some(g=>!g.done&&s.targets[g.targetId]?.combat)){
  const actorId=q.actorId,m=s.arcane?.[actorId],v=m?.advanced?.release,root=v?.signature,seen=new Set();
  if(v?.disabledOutlets?.length&&m.advanced.personalReleases?.[root]?.mode==='relay'){
   for(const option of nativeOptions){
    const c=option.arcaneCast;
    if(c?.manifestation!=='release'||!v.disabledOutlets.includes(c.relay)||!c.opponent||!awareness.threats.has(c.opponent)||seen.has(c.relay))continue;
    const check=(state,cast)=>{const x=composeCombat(state,actorId,cast,awareness);return x?planAction({...state,targets:{...state.targets,[x.id]:x.target}},{...q,targetId:x.id,intent:'attempt'},principal):{reason:'combat-composition'};};
    // A usable body cast or surviving aperture does not justify repair
    // for this same spell/opponent merely to accumulate another option.
    const {relay,...direct}=c;
    if(!check(s,{arcaneCast:direct}).reason||nativeOptions.some(x=>x.arcaneCast?.spell===c.spell&&x.arcaneCast.application===c.application&&x.arcaneCast.opponent===c.opponent&&x.arcaneCast.manifestation==='release'&&Number.isInteger(x.arcaneCast.relay)&&!v.disabledOutlets.includes(x.arcaneCast.relay)&&!check(s,x).reason))continue;
    const t={location:a.location,progress:0,arcane:{law:m.law,kind:'restore-release-outlet',subject:root,expression:{index:relay},seconds:6,dc:8}};
    const id='native-training-'+hash(['arcane',t]).slice(0,32),planning={...s,targets:{...s.targets,[id]:t}},p=planAction(planning,{...q,targetId:id,intent:'cultivate-arcane'},principal);
    if(p.reason)continue;
    const restored={...v,disabledOutlets:v.disabledOutlets.filter(i=>i!==relay)};if(!restored.disabledOutlets.length)delete restored.disabledOutlets;
    const preview={...s,time:s.time+p.action.seconds,actors:{...s.actors,[actorId]:{...a,mana:a.mana-p.action.cost}},arcane:{...s.arcane,[actorId]:{...m,advanced:{...m.advanced,release:restored}}}};
    if(check(preview,option).reason)continue;
    seen.add(relay);if(!s.targets[id])growth.targets[id]=t;
    growth.choices.push({id,source:'combat',targetId:id,intent:'cultivate-arcane',tactic:'projection-restoration',motive:'survival',priority:20,repeat:true,done:false});
   }
  }
 }
 // A personally inscribed World may answer a recognized active magical
 // layer. The cue comes from the opponent's observed cast, not inspection
 // of their private circuits. Keep an already effective overwrite rather
 // than repeatedly exchanging it for another target.
 if(tactical&&!unpersonified(a)&&s.embodiedAscension===true&&awareness.threats.size&&!a.agency.goals.some(g=>!g.done&&s.targets[g.targetId]?.combat)){
  const actorId=q.actorId,m=s.arcane?.[actorId],w=m?.apex?.world,subject=w?.signature,rule=m?.apex?.personalWorlds?.[subject]?.layerLaw,old=w?.overwritten;
  if(rule&&w.until>s.time+6&&!(old&&arcaneLayerOverwriter(s,old.owner,old.form,arcaneLayer(s,old.owner,old.form,old.spell),actorId))){
   for(const [owner,cue] of awareness.threats){
    const contact=cue.arcaneLayerContact;if(!contact||contact.form!==rule.form)continue;
    const expression={owner,spell:contact.spell},t={location:a.location,progress:0,arcane:{law:m.law,kind:'overwrite-world-layer',subject,expression,seconds:6,dc:8}};
    const id='native-training-'+hash(['arcane',t]).slice(0,32),planning={...s,targets:{...s.targets,[id]:t}},p=planAction(planning,{...q,targetId:id,intent:'cultivate-arcane'},principal);
    if(p.reason)continue;
    if(!s.targets[id])growth.targets[id]=t;
    growth.choices.push({id,source:'combat',targetId:id,intent:'cultivate-arcane',tactic:'world-layer-overwrite',motive:'survival',priority:20,repeat:true,done:false});
   }
  }
 }
 // A suppressed mage may spend a turn contesting the specific known
 // inscription that blocks their own funded layer. No access to unknown
 // rival formulas or hypothetical future suppression is granted.
 if(tactical&&!unpersonified(a)&&s.embodiedAscension===true&&awareness.threats.size&&s.arcane?.[q.actorId]&&!a.agency.goals.some(g=>!g.done&&s.targets[g.targetId]?.combat)){
  const registered=targetEntries(s).filter(([,t])=>t.arcane?.kind==='resist-world-layer'&&!t.secret&&plainTraining(t,'arcane')).map(([id,target])=>[id,{key:'arcane',target}]);
  for(const [id,{key,target:t}] of [...registered,...Object.entries(contextualTraining(s,q.actorId))]){
   if(key!=='arcane'||t.arcane.kind!=='resist-world-layer'||!awareness.threats.has(t.arcane.expression.owner))continue;
   const planning={...s,targets:{...s.targets,[id]:t}},p=planAction(planning,{...q,targetId:id,intent:'cultivate-arcane'},principal);
   if(p.reason)continue;
   if(!s.targets[id])growth.targets[id]=t;
   growth.choices.push({id,source:'combat',targetId:id,intent:'cultivate-arcane',tactic:'world-layer-resistance',motive:'survival',priority:20,repeat:true,done:false});
  }
 }
 // A rival who was actually attacked through a projected outlet can
 // attempt to cut that observed tether. Do not search current opposing
 // positions or private learned forms: stale observations simply fail
 // the native counterspell's exact-point and locality checks.
 if(tactical&&!unpersonified(a)&&s.embodiedAscension===true&&s.arcane?.[q.actorId]&&!a.agency.goals.some(g=>!g.done&&s.targets[g.targetId]?.combat)){
  const m=s.arcane[q.actorId];
  for(const [owner,cue] of awareness.threats){
   const observed=cue.projectionContact;if(!observed)continue;
   const expression={owner,point:structuredClone(observed.point)},t={location:a.location,progress:0,arcane:{law:m.law,kind:'sever-projection',subject:observed.spell,expression,seconds:3,dc:8}};
   const id='native-training-'+hash(['arcane',t]).slice(0,32),planning={...s,targets:{...s.targets,[id]:t}};
   const p=planAction(planning,{...q,targetId:id,intent:'cultivate-arcane'},principal);
   if(p.reason)continue;
   if(!s.targets[id])growth.targets[id]=t;
   growth.choices.push({id,source:'combat',targetId:id,intent:'cultivate-arcane',tactic:'projection-severance',motive:'survival',priority:20,repeat:true,done:false});
  }
 }
 // A known lattice can restore a blocked application or strengthen a
 // contact that the runesmith saw fail. Quote the post-deployment cost.
 if(tactical&&!unpersonified(a)&&s.embodiedAscension===true&&awareness.threats.size&&s.runic?.[q.actorId]){
  const actorId=q.actorId;
  for(const {id,target,priority} of runicCombatPreparation(s,actorId,awareness,{
   openCombat,training:contextualTraining(s,actorId),plain:t=>plainTraining(t,'runic'),casts:nativeOptions,
   compose:option=>composeCombat(s,actorId,option,awareness),
   plan:(state,targetId,intent)=>planAction(state,{...q,targetId,intent},principal),
   alternative:(t,p)=>preparedCombatAlternative(awareness,t,p)
  })){
   if(!s.targets[id])growth.targets[id]=target;
   growth.choices.push({id,source:'combat',targetId:id,intent:'cultivate-runic',tactic:'lattice-restoration',motive:'survival',priority,repeat:true,done:false});
  }
 }
 // Contextual and registered native preparations share the same owner.
 // Only the selected target is committed; history never changes its eligibility.
 if(tactical&&!unpersonified(a)&&s.embodiedAscension===true&&awareness.threats.size){
  for(const [id,{target:t}] of Object.entries(contextualTraining(s,q.actorId))){
   const goal=reactiveNativeGoal(s,q.actorId,id,t,awareness);
   if(!goal)continue;
   growth.targets[id]=t;growth.choices.push(goal);
  }
 }
 // Independent peaceful actors can choose useful owned restorative stock
 // under the same self-care action as players. Keep livelihood reserves,
 // avoid wasting a dose, and let normal personality/goal ranking decide.
 if((!tactical||!awareness.threats.size)&&!strategic&&!held&&!unpersonified(a)){
  const h=a.living.health,missingHp=h.maxHp-h.hp,missingStamina=Number.isSafeInteger(h.stamina)?h.maxStamina-h.stamina:0;
  // A real native structural wound motivates self-rehabilitation. The
  // prepared native action owns all eligibility, price and elapsed time.
  if(h.hp>0&&h.injuries.length)for(const [id,{key,target:t}] of Object.entries(contextualTraining(s,q.actorId))){
   if(!['restore-meridian','restore-soul-anchor','restore-circuit','restore-lattice','restore-genesis-core','restore-nexus','restore-sacred-vessel','restore-firmament'].includes(t[key]?.kind)||!nativeWound(s,q.actorId,key,t[key].subject)||a.agency.goals.some(g=>!g.done&&g.targetId===id))continue;
   const intent='cultivate-'+key,planning={...s,targets:{...s.targets,[id]:t}};
   if(planAction(planning,{actorId:q.actorId,targetId:id,intent},principal).reason)continue;
   growth.targets[id]=t;growth.choices.push({id,source:'rehabilitation',targetId:id,intent,motive:'survival',priority:40,repeat:false,done:false});
  }
  if(h.hp>0&&(missingHp>0||missingStamina>0||h.injuries.length))for(const [item,n] of Object.entries(s.goods?.stocks?.[q.actorId]??{})){
   if(n<=(a.agency.livelihood?.stock?.[item]??0))continue;
   const kind=s.goods.items[item]?.kind,intent=kind==='food'?'eat':kind==='medicine'?'treat':null;if(!intent)continue;
   const id=(intent==='eat'?'eat-':'use-')+item,existing=s.targets[id],x=existing?null:contextualConsumption(s,q.actorId,item,intent),t=existing??x?.target,c=t?.healthCare;
   // Established remedies and individual crafted doses are just as real
   // as contextual stock-backed care. Preserve their authored use limits.
   if(!t?.portableItem||!c?.uses||c.kind!==intent||(c.food?.item??c.medicine?.item)!==item||a.agency.goals.some(g=>!g.done&&g.targetId===id&&g.intent===intent))continue;
   const food=intent==='eat',gain=food?c.food.stamina:c.hp,missing=food?missingStamina:missingHp,maximum=food?h.maxStamina:h.maxHp;
   const matchingInjury=c.remedy&&fieldRemedy(c,h);
   if(c.remedy&&!matchingInjury||!matchingInjury&&(!gain||missing<gain||missing<Math.ceil(maximum/2)))continue;
   if(x)growth.targets[id]=x.target;
   growth.choices.push({id,source:'rehabilitation',targetId:id,intent,motive:'survival',priority:matchingInjury?35:Math.floor(35*missing/maximum),repeat:true,done:false});
  }
 }
 if(ordinaryDecision&&!held&&!strategic)for(const {target,goal} of [...officeResponses(s,q.actorId),...civicResponses(s,q.actorId)]){
  if(target)growth.targets[goal.targetId]=target;
  growth.choices.push(goal);
 }
 const goals=[...rankedGoals(s,q.actorId,awareness,ordinaryDecision&&!strategic?growth.choices:[],growth.targets),...(!held&&!strategic?judicialPursuitGoals(s,q.actorId,routeToward):[]),...(ordinaryDecision&&!strategic?journeyProvisionGoals(s,q.actorId,routeToward):[]),...patronageGoals(s,q.actorId),...seaContinuityGoals(s,q.actorId),...estateGoals(s,q.actorId),...recruitmentGoals(s,q.actorId),...institutionalDutyGoals(s,q.actorId),...houseSuccessionGoals(s,q.actorId),...recognitionGoals(s,q.actorId),...institutionalContractGoals(s,q.actorId),...freightGoals(s,q.actorId,freightPressure(s,q.actorId)),...growth.choices].map(goal=>({goal,score:goalScore(s,q.actorId,goal,growth.targets?.[goal.targetId])+commitmentPriority(goal)+(wildPreferences?.get(goal.targetId)??0)})).sort((x,y)=>y.score-x.score||
  (x.goal[clinicalRank]??Number.MAX_SAFE_INTEGER)-(y.goal[clinicalRank]??Number.MAX_SAFE_INTEGER)||(x.goal.id<y.goal.id?-1:x.goal.id>y.goal.id?1:0));
 // The live survival turn takes the first feasible ranked choice.
 // A GM inspection can continue down that same list to quote local
 // alternatives, without changing its winner or planning remote work.
 let firstLocal;
 for(const {goal,score} of goals){
  // During this lesson omit only the automatic suggestion to ask for
  // that very lesson. No score bonus over duties or competing motives.
  if(activeLesson&&goal.source==='social-obligation'&&goal.inputs?.purpose==='request-mentorship'&&goal.inputs.target===activeLesson)continue;
  // Optional growth must be worthwhile compared with doing nothing; no individual trait is a gate.
  if(goal.motive==='growth'&&['research','native-development'].includes(goal.source)&&score<=0)continue;
  if(!runicRoutineRelevant(s,goal))continue;
  const invention=growth.invention?.targetId===goal.targetId?growth.invention:null;
  const contextualTarget=growth.targets[goal.targetId],t=s.targets[goal.targetId]??invention?.state.targets[goal.targetId]??contextualTarget;
  // A standing goal cannot offer, accept or give away a personal power.
  if(!t||t.context?.manifestationLink||formWorking(t.context?.manifestation))continue;
  if(tactical&&!tacticalAllowed(invention?.state??(contextualTarget?{...s,targets:{...s.targets,[goal.targetId]:contextualTarget}}:s),q.actorId,goal,awareness))continue;
  const destination=portableFieldAction(t)?a.location:targetLocation(s,t);
  if(firstLocal&&(destination!==a.location||!t.combat&&!t.beastUtility||
    !wildPreferences&&!goal[alliedReply]&&t.combat?.kind!=='team'))continue;
  // A survival goal may not invent a remote starting position to qualify.
  if(t.wildlifeInstinct&&destination!==a.location)continue;
  if(a.wildlife&&(!isPersonified(a)||!goal.source)&&t.combat?.kind==='strike'&&!wildlifeWillStrike(s,q.actorId,t.combat.opponent))continue;
  if(strategic&&(t.warfare||t.combat?.kind==='battlefield')&&destination!==a.location)continue;
  if(t.opportunity&&(!opportunityAvailable(s,a,t)||!opportunityIntent(t,goal.intent)))continue;
  const remote=destination!==a.location&&!remoteSoulAction(s,{...q,intent:goal.intent},t)&&!remoteArcaneAction(s,{...q,intent:goal.intent},t);
  // Travel on disclosed commercial or recognition opportunities without
  // simulating a distant vendor's stock or foreign official's whereabouts.
  if(remote&&(goal.source==='commerce'||goal.intent==='petition-recognition')){
   if(goal.intent==='petition-recognition'&&!recognitionPetitionReady(s,q.actorId,t))continue;
   const destinationCost=goal.source==='commerce'?t.goods.cost:t.political.cost;
   for(const targetId of routeToward(s,a,destination)){
    const step={...q,intent:'move',targetId},leg=planAction(s,step,principal);
    if(!leg.reason&&routineFits(a,goal,s.time+leg.action.seconds,true)&&a.mana-leg.action.cost>=destinationCost&&(!t.opportunity||leg.action.seconds+(t.political?.seconds??t.goods.seconds)<=t.opportunity.closesAt-s.time)){
     const candidate={goal,planned:leg,traveling:true,q:step};if(ordinaryDecision&&!strategic&&eligible(candidate))return candidate;consider(candidate);break;
    }
   }
   continue;
  }
  const hypothetical=remote?{...s,actors:{...s.actors,[q.actorId]:{...a,location:destination}}}:s;
  // A selected authored introductory goal or disclosed growth opportunity
  // may enroll an ordinary NPC just as it does a player. The same entry
  // law governs eligibility; never enroll remotely or on mere inspection.
  const entryKey=goal.intent==='attempt'&&genesisIntroduction(t,q.actorId)?'transmutation':goal.intent.startsWith('cultivate-')?goal.intent.slice(10):null;
  const entry=!remote&&!unpersonified(a)&&!invention&&!contextualTarget&&!goal.inputs&&(!goal.source||goal.source==='opportunity'&&goal.motive==='growth')&&['arcane','runic','martial','soul','dimensional','transmutation','covenant','mysticism'].includes(entryKey)&&!s[trainingOwners[entryKey]]?.[q.actorId]?nativeStudyEnrollment(s,q.actorId,t,entryKey):null;
  // A mentorship request can register its exact contextual lesson, but
  // neither registration nor the request performs study. Keep the proposed
  // target in a private planning state until the selected dialogue commits.
  const lessonId=goal.source==='social-obligation'&&goal.intent==='interact'&&goal.inputs?.purpose==='request-mentorship'?goal.inputs.target:undefined;
  const lessonTarget=!remote&&lessonId?.startsWith('native-training-')&&!s.targets[lessonId]?growth.targets[lessonId]:undefined;
  const lessonState=lessonTarget?{...s,targets:{...s.targets,[lessonId]:lessonTarget}}:undefined;
  const planning=entry?.state??invention?.state??lessonState??(contextualTarget?{...hypothetical,targets:{...hypothetical.targets,[goal.targetId]:contextualTarget}}:hypothetical);
  const application=goal.source==='native-development'&&growth.applications?.[goal.targetId];
  let intent=goal.intent,selected={...q,intent,targetId:goal.targetId,...(application?{inputs:application.inputs}:invention?.inputs?{inputs:invention.inputs}:goal.inputs?{inputs:goal.inputs}:{})},planned=application?.planned??planAction(planning,selected,principal);
  // A duty or personal objective is not a request to use a particular
  // formula. If the ordinary route fails, consider a personally proven
  // alternative while preserving the same goal, context and permissions.
  if(planned.reason&&!entry&&!remote&&ordinaryDecision&&!strategic&&intent==='attempt'&&!selected.inputs&&!invention&&!contextualTarget){
   const alternative=npcApplicationAlternative(s,q.actorId,goal.targetId,principal,applicationMethods());
   if(alternative){selected={...selected,inputs:alternative.inputs};planned=alternative.planned;}
  }
  if(ordinaryDecision&&!strategic&&!remote&&!entry&&!invention&&!contextualTarget&&intent==='attempt'&&!selected.inputs){
   const alternative=npcSpatialReturn(s,q,goal,principal,planned);
   if(alternative&&eligible(alternative))return alternative;
  }
  if(intent==='treat'&&planned.reason==='patient-consent-required'){
   intent='request-care';selected={...selected,intent};planned=planAction(hypothetical,selected,principal);
  }
  if(planned.reason){
   if(!ordinaryDecision&&tactical&&!strategic&&!remote&&intent==='attempt'&&!selected.inputs&&!invention&&!contextualTarget)
    for(const candidate of npcCombatAlternatives(s,q,goal,principal,awareness))consider(candidate);
   continue;
  }
  // Native training receipts and fresh contextual recovery use the same
  // actual funding and urgency check. Authored recovery goals remain intact.
  if(tactical&&s.embodiedAscension===true&&goal.source==='combat'&&goal.targetId.startsWith('native-training-')&&!awareness.recoveryApplications?.length){
   const d=recoveryDefinition(planning,q.actorId,t);
   if(d&&recoveryUrgency(planning,q.actorId,d,planned)<35)continue;
  }
  if(study?.choices.includes(goal)){
   if(goal.targetId.startsWith('fighting-practice-')){
    // A certain demonstration can prove a new form. A trivial exercise
    // has no training return and should not displace an actual ambition.
    if(planned.certain){
     const m=t.context.method;
     if(!m)continue;
     const known=fightingStyleView(s,id).fightingStyles?.find(x=>x.fact===m.fact);
     if(known?.moves.find(x=>x.move===m.move)?.proven&&!planned.context.check.method.x.win.length)continue;
    }
    if(a.living.health.stamina-planned.exertion.cost<a.living.health.maxStamina/4)continue;
   }
  }
  if(goal.source==='military'&&strategicAdjustment(s,q.actorId,goal,planned)<=0)continue;
  if(goal.source==='event'&&s.time+planned.action.seconds>goal.deadline)continue;
  if(!remote){
   const traveling=intent!==goal.intent;
   if(!routineFits(a,goal,s.time+planned.action.seconds,traveling))continue;
   const candidate={goal,planned,traveling,q:selected,contextualTarget,creationState:entry?.state??invention?.state??lessonState,nativeEnrollment:entry?.receipt,formulaShare:growth.shares?.[goal.targetId]};
   if(goal[rescueApproach]&&(traveling||s.time+planned.action.seconds>goal[rescueApproach].until))continue;
   if(goal[alliedReply]){
    if(s.time+planned.action.seconds>goal[alliedReply].until||traveling)continue;
    if(partnerChoice?.practised)candidate.practised=partnerChoice.practised;
   }
   if(ordinaryDecision&&!strategic&&eligible(candidate)){
    if(!review||!combatReply(candidate)||!wildPreferences&&!goal[alliedReply]&&planned.combat?.kind!=='team')return firstLocal??candidate;
    firstLocal??=candidate;
    review(candidate,score);
   }else consider(candidate);
   continue;
  }
  for(const targetId of routeToward(s,a,destination)){
   const step={...q,intent:'move',targetId},leg=planAction(s,step,principal);
   if(!leg.reason&&routineFits(a,goal,s.time+leg.action.seconds,true)&&a.mana-leg.action.cost>=planned.action.cost&&(!t.opportunity||leg.action.seconds+planned.action.seconds<=t.opportunity.closesAt-s.time)&&(goal.source!=='event'||leg.action.seconds+planned.action.seconds+(a.agency.routine?.interval??0)<=goal.deadline-s.time)){const candidate={goal,planned:leg,traveling:true,q:step};if(ordinaryDecision&&!strategic&&eligible(candidate))return candidate;consider(candidate);break;}
  }
 }
 if(firstLocal)return firstLocal;
 // An independently trained Covenant practitioner can request a new
 // cooperative strike against a witnessed foe. Drafting is its own paid
 // action and does not control, fund or predict the partner's decision.
 // Pending requests compete with other actions; never spam a new draft
 // for the same pact while a recent one is outstanding.
 if(openCombat&&steepEmbodiedLaw(s,q.actorId,'covenant')){
  const id=q.actorId,m=s.covenant[id],traits=a.agency.personality;
  // A mature practitioner may propose a jointly funded network contact.
  // Use only their own established integration and witnessed threats;
  // neither a draft nor this candidate selection grants a spirit's assent.
  const integrated=m.integration,n=s.covenantNetworks?.[integrated];
  const pendingNetwork=n&&a.agency.memory.some(e=>e.actorId===id&&s.time-e.time<=90&&e.targetId.startsWith('covenant-combat-')&&e.targetId.endsWith('-prepare')&&s.targets[e.targetId]?.progress>0&&s.targets[e.targetId.slice(0,-8)]?.covenantUse?.network===integrated&&s.targets[e.targetId.slice(0,-8)]?.context.uses===1);
  if(n?.owner===id&&!pendingNetwork&&m.cru>=28&&!Object.values(n.state?.permissions??{}).some(p=>p.until>s.time)){
   const requests=[];
   for(const opponent of responseOpponents(s,id,awareness))requests.push({network:integrated,mode:'network',opponent,tempo:'quick',investment:1});
   if([...awareness.threats.values()].some(cue=>cue.kind==='spiritual'))requests.push({network:integrated,mode:'network',investment:1});
   for(const request of requests){
    const x=covenantCombatPlan(s,id,request);if(!x)continue;
    const selected={...q,targetId:x.targetId,intent:'attempt'},planned=planAction(x.state,selected,principal);
    const goal={id:x.targetId,source:'combat',targetId:x.targetId,intent:'attempt',motive:'survival',priority:20,repeat:false,done:false,tactic:'cooperative-request'};
    if(planned.reason||!routineFits(a,goal,s.time+planned.action.seconds,false))continue;
    consider({goal,planned,traveling:false,q:selected,creationState:x.state});
   }
  }
  for(const [pact,b] of Object.entries(s.covenantPacts??{})){
   if(b.initiator!==id||b.state?.permission?.until>s.time||!b.state?.channeled||b.state.status!=='fulfilled'||!b.state.extended)continue;
   const pending=a.agency.memory.some(e=>e.actorId===id&&s.time-e.time<=90&&e.targetId.startsWith('covenant-combat-')&&e.targetId.endsWith('-prepare')&&s.targets[e.targetId]?.progress>0&&s.targets[e.targetId.slice(0,-8)]?.covenantUse?.pact===pact&&s.targets[e.targetId.slice(0,-8)]?.context.uses===1&&!(s.targets[e.targetId.slice(0,-8)].covenantUse.guardian&&s.targets[e.targetId.slice(0,-8)].progress>0));
   if(pending)continue;
   // Renew the same spent design by making a fresh proposal. An
   // independent response is required before the form can be deployed.
   const renewal=guardianRenewals(s,id,pact,awareness);
   const draft=renewal&&guardianProposal(s,id,renewal);
   if(draft){
    const selected={...q,targetId:draft.targetId,intent:'attempt'},planned=planAction(draft.state,selected,principal);
    const goal={id:draft.targetId,source:'combat',targetId:draft.targetId,intent:'attempt',motive:'survival',priority:20,repeat:false,done:false,tactic:'guardian-request'};
    if(!planned.reason&&routineFits(a,goal,s.time+planned.action.seconds,false))consider({goal,planned,traveling:false,q:selected,creationState:draft.state});
   }
   const remote=s.actors[b.spirit]?.location!==a.location;
   const modes=remote?['projection']:['cooperative',...(b.state.embodied?['embodiment']:[])];
   for(const mode of modes){
    const proof={cooperative:'coordination',projection:'projection',embodiment:'embodiment'}[mode];
    if(!m.proofs.includes(proof))continue;
    const load=cooperativeLoad(mode),nominal=load.cru;
    if(m.cru<nominal){
     // Drafting an exact request does not itself discharge CRU. A depleted
     // practitioner may seek consent if its own local replenishment is
     // feasible within the live pact. The spirit still decides separately,
     // and the actual funded application is checked again at delivery.
     const deficit=nominal-m.cru,deadline=b.state.until-12;
     const routes=[...targetEntries(s),...Object.entries(contextualTraining(s,id)).map(([key,v])=>[key,v.target])];
     const recoverable=routes.some(([key,t])=>{
      const d=recoveryDefinition(s,id,t);
      if(d?.resource!=='CRU'||d.system!=='covenant')return false;
      const planning=s.targets[key]?s:{...s,targets:{...s.targets,[key]:t}};
      const p=planAction(planning,{...q,intent:d.intent,targetId:key},principal);
      return !p.reason&&p.covenant?.gain>=deficit&&s.time+p.action.seconds<=deadline;
     });
     if(!recoverable)continue;
    }
    const requests=[],learnedForms=new Map();
    for(const opponent of responseOpponents(s,id,awareness)){
     const request={pact,mode,opponent,tempo:'quick',investment:1};
     requests.push(request);
     // Request one extra stream only after this pact, delivery and
     // opponent met real resistance. Never reuse or expand a prior grant.
     const last=awareness.history.find(e=>e.opponent===opponent);
     const previous=s.targets[last?.targetId],use=previous?.covenantUse;
     if(last?.outcome==='combat-countered'&&last.strikeContact?.delivered===0&&use?.pact===pact&&use.mode===mode&&
        !use.method&&!previous.combat.imbue&&previous.combat.outputCap===undefined&&previous.combat.damageKind==='spiritual'){
      const next=last.investment+1;
      if(next<=covenantInvestmentLimit(m)&&canRaisePactOffer(s,id,load,next)&&b.state.until>=s.time+12){
       const focused={...request,investment:next};
       requests.push(focused);learnedForms.set(focused,Math.floor((traits.diligence+traits.ambition)/8));
      }
     }
     if(remote||!withinContact(s,id,opponent)||!a.living.health.stamina)continue;
     for(const imbue of ['unarmed','weapon']){
      const item=s.goods?.equipment?.[id]?.weapon,skill=contactSkill(s,{combat:{imbue,weapon:imbue==='weapon'}},item);
      if(!skill)continue;
      const learned=covenantMovement(s,id,skill);
      if(learned){
       const styled={...request,imbue,style:learned.style};
       requests.push(styled);learnedForms.set(styled,learned.score);
      }
      if(closeTraining(s,id,skill).bonus>0)requests.push({...request,imbue});
     }
    }
    if([...awareness.threats.values()].some(cue=>cue.kind==='spiritual')){
     requests.push({pact,mode,investment:1});
     // One proposal for one prepaid guard. The spirit still chooses the
     // exact application independently, and a prior grant cannot expand.
     if(repeatedPressure(s,awareness,'spiritual').hits>=2&&covenantInvestmentLimit(m)>=2&&
        b.state.until>=s.time+12&&canRaisePactOffer(s,id,load,2)){
      const ward={pact,mode,investment:2};
      requests.push(ward);learnedForms.set(ward,Math.floor((traits.diligence+traits.caution)/8));
     }
    }
    for(const request of requests){
     const x=covenantCombatPlan(s,id,request);
     if(!x)continue;
     const selected={...q,targetId:x.targetId,intent:'attempt'},planned=planAction(x.state,selected,principal);
     const goal={id:x.targetId,source:'combat',targetId:x.targetId,intent:'attempt',motive:'survival',priority:20,repeat:false,done:false,tactic:'cooperative-request'};
     if(planned.reason||!routineFits(a,goal,s.time+planned.action.seconds,false))continue;
     const trained=request.imbue?closeTraining(s,id,contactSkill(s,x.state.targets[x.applicationId],s.goods?.equipment?.[id]?.weapon)).bonus:0;
     consider({goal,planned,traveling:false,q:selected,creationState:x.state},trained+(learnedForms.get(request)??0));
    }
   }
  }
 }
 // Survival, local movement and learned counters use the same candidate
 // planner as the full repertoire. Bounded and strategic scenes keep
 // their constraints; do not introduce unrestricted strikes into them.
 const survivalOptions=[],counters=[];
 const h=a.living?.health,threat=tactical&&awareness.threats.size>0;
 if(threat&&!unpersonified(a)){
  if(!held&&!strategic)survivalOptions.push(...npcSpatialExchanges(s,q.actorId));
  if(h.hp<=Math.floor(h.maxHp/4))for(const opponent of awareness.threats.keys())survivalOptions.push({control:{mode:'surrender',opponent}});
  if(s.embodiedAscension===true&&(Number.isSafeInteger(h.stamina)&&h.stamina<=Math.floor(h.maxStamina/4)||naturalRecovery(s,q.actorId,10,true)>0))survivalOptions.push({breathing:true});
  for(const opponent of awareness.threats.keys()){
   const blocked=setbacks(awareness,opponent).filter(x=>x.outcome==='combat-countered').length;
   if(blocked>=2)counters.push({control:{mode:'grapple',opponent}});
  }
 }
 // The selected candidate remains the one real planned transaction.
 // A composed target is only stored when this action actually commits.
 const plannedContext=(option)=>{
  const x=option.breathing?contextualBreathing(s,q.actorId):composeCombat(s,q.actorId,option,awareness);if(!x)return null;
  const contextualTarget=s.targets[x.id]?undefined:x.target,planning=contextualTarget?{...s,targets:{...s.targets,[x.id]:x.target}}:s;
  const goal={id:x.id,source:'combat',targetId:x.id,intent:'attempt',motive:'survival',priority:20,repeat:true,done:false};
  const selected={...q,targetId:x.id,intent:'attempt'},planned=planAction(planning,selected,principal);
  if(planned.reason||!routineFits(a,goal,s.time+planned.action.seconds,false)||!tacticalAllowed(planning,q.actorId,goal,awareness))return null;
  return {goal,planned,traveling:false,q:selected,contextualTarget};
 };
 // Keep bounded responses available even when another authorised
 // objective is viable. In open combat every action competes below.
 for(const option of survivalOptions){
  if(openCombat&&option.breathing)continue;
  const candidate=plannedContext(option);if(candidate)consider(candidate);
 }
 // Some otherworld practitioners have a wildlife body. Offer their
 // earned native replies without a human stance, weapon or free movement.
 if(threat&&unpersonified(a)&&!biologicalBeast(s,id)&&!strategic&&!held)
  for(const option of nativeOptions){
   const candidate=plannedContext(option);
   if(candidate&&['guard','strike'].includes(candidate.planned.combat?.kind))consider(candidate);
  }
 if(!openCombat&&best&&threat&&!unpersonified(a)){
  for(const option of styleChoices(s,id,[...nativeOptions.filter(x=>Object.values(x).some(v=>v&&typeof v==='object'&&v.opponent===undefined)),...counters])){
   const candidate=plannedContext(option);
   if(candidate&&['guard','control'].includes(candidate.planned.combat?.kind))consider(candidate);
  }
 }
 if((!best||openCombat)&&tactical&&!unpersonified(a)&&(threat||activeRecovery(s,q.actorId))){
  const options=threat?[{stance:'brace'},{stance:'evade'},...nativeOptions,...(openCombat?counters:[])]:[];
  if(openCombat&&threat&&repeatedPressure(s,awareness).sources>=2)options.push({stance:'hold'});
  if(activeRecovery(s,q.actorId)||threat&&(Number.isSafeInteger(h?.stamina)&&h.stamina<=Math.floor(h.maxStamina/4)||naturalRecovery(s,q.actorId,10,true)>0))options.push({breathing:true});

  // Only observed assailants, and only when the actor's own preferences
  // justify retaliation. Existing authored actions retain priority.
  const responders=responseOpponents(s,id,awareness);
  if(responders.length){
   const id=q.actorId,enhancements=[],equipped=equipmentView(s,id).equipment?.weapon;
   // Only personally established native effects; the same composition
   // and planner check current reserves, injury, windows and disclosure.
   for(const technique of Object.keys(s.martial?.[id]?.depth?.techniques??{}).sort())
    if(knownMartialReinforcement(s,id,technique))enhancements.push({technique});
   for(const {spell} of activeSustainedCircuits(s,id,s.arcane?.[id]))if(knownArcaneReinforcement(s,id,spell))enhancements.push({spell});
   const known=new Set();
   for(const [source,t] of targetEntries(s)){
    if(t.combat||!t.transmutationUse&&!t.soulAccess)continue;
    const native=knownBodilyNative(s,id,source);if(!native)continue;
    const signature=hash([native.key,t[native.key],t.context.seconds,t.context.cost,t.context.requiresKnowledge]);
    if(known.has(signature))continue;known.add(signature);enhancements.push({nativeApplication:source});
   }
   for(const opponent of responders){
    options.push({unarmed:{opponent,tempo:'quick'}},{unarmed:{opponent,tempo:'committed'}});
    // A stopped committed blow justifies considering a heavier one.
    // The actor still pays the slower tempo, exertion and recovery.
    if(openCombat&&steepEmbodiedLaw(s,id)&&withinContact(s,id,opponent)&&!activeRecovery(s,id)){
     const blocked=setbacks(awareness,opponent).find(e=>e.kind==='kinetic'&&e.outcome==='combat-countered');
     if(blocked&&s.targets[blocked.targetId]?.combat?.tempo==='committed'){
      if(blocked.method==='unarmed:unrestricted:committed')options.push({unarmed:{opponent,tempo:'heavy'}});
      else if(equipped?.channel==='kinetic'&&!equipped.system&&blocked.method==='weapon:'+s.targets[blocked.targetId].combat.weapon)
       options.push({weapon:{opponent,tempo:'heavy'}});
     }
    }
    // Consider misdirection after a witnessed failure. No hidden guard
    // or opponent attribute enters candidate generation.
    if(openCombat&&withinContact(s,id,opponent)&&!activeRecovery(s,id)&&
       !a.agency.memory.some(e=>e.actorId===id&&s.time-e.time<12&&s.targets[e.targetId]?.combat?.mode==='feint')&&
       setbacks(awareness,opponent).length){
     options.push({feint:{opponent,carrier:'unarmed'}});
     if(equipped)options.push({feint:{opponent,carrier:'weapon'}});
    }
    if(equipped?.channel==='kinetic'&&!equipped.system){
     for(const tempo of ['quick','committed'])options.push({weapon:{opponent,tempo}});
     if(equipped.technique)options.push({weapon:{opponent,tempo:'quick',powered:true}});
     for(const effect of enhancements)for(const tempo of ['quick','committed'])options.push({weapon:{opponent,tempo,...effect}});
    }
    for(const effect of enhancements)options.push({unarmed:{opponent,tempo:'quick',...effect}},{unarmed:{opponent,tempo:'committed',...effect}});
   }
  }

  // Reuse an actually known repeatable attack against a different observed
  // assailant. Do not copy target-bound injury, fatality or native permission;
  // composeCombat and the actual planner retain those gates.
  let retargets=0;
  for(const [template,t] of targetEntries(s)){
   if(!threat||template.startsWith('composed-combat-')||t.location!==a.location||t.secret||t.context?.actorId!==q.actorId||!t.combat?.repeatable)continue;
   if(t.combat.kind==='strike'&&!t.combat.fatal&&!t.combat.injury&&t.context.requiresKnowledge.every(k=>a.knowledge.includes(k))){
    for(const opponent of responders){
     if(opponent===t.combat.opponent||retargets>=16)continue;
     const candidate={template,opponent,tempo:t.combat.tempo??'committed',investment:1};
     if(composeCombat(s,q.actorId,candidate,awareness)){options.push(candidate);retargets++;}
    }
   }
   if(t.combat.kind!=='reposition')continue;
   const pos=a.combatCoordinates;if(!pos)continue;
   const end=t.combat.to,mid={x:(pos.x+end.x)/2,y:(pos.y+end.y)/2};
   if(openCombat)for(const to of closingPoints(s,q.actorId,t,awareness))options.push({movement:{template,to}});
   options.push({movement:{template,to:end}});
   if(Number.isSafeInteger(mid.x)&&Number.isSafeInteger(mid.y))options.push({movement:{template,to:mid}});
  }
  // Each concentrated direct release has a separately prepared ordinary
  // alternative. Keep target, channel, method, delivery and tempo fixed.
  // No pressure to conserve if that very alternative has been stopped.
  const ordinary=new Map();
  const contacts=contactChoices(s,id,options);
  const chained=combinationChoices(s,id,contacts,responders);
  for(const option of styleChoices(s,id,chained)){
   const candidate=plannedContext(option);if(!candidate)continue;
   const {planned}=candidate;
   let restraint=0;
   if(openCombat&&planned.combat.kind==='strike'&&planned.combat.offense){
    const [type,fields]=Object.entries(option)[0];
    if(fields?.investment){
     const key=JSON.stringify([type,{...fields,investment:1},option.style,option.imbue,option.combination]);
     if(fields.investment===1&&preparedCombatAlternative(awareness,planned.t,planned))ordinary.set(key,planned);
     else if(fields.investment>1&&ordinary.has(key)){
      const light=ordinary.get(key),id=q.actorId;
      const left=remainingReleases(s,id,light,planned);
      if(left<2){
       const saved=remainingReleases(s,id,light,light)-left;
       if(saved>0){
        const traits=a.agency.personality;
        restraint=Math.floor((traits.caution+traits.diligence)*Math.min(saved,2)/(left?12:6));
        candidate.reserveChoice={afterThis:left,afterOrdinary:left+saved};
       }
      }
     }
    }
   }
   // Contextual retaliation expresses the same personality-driven
   // preference that made it a candidate. A quick strike otherwise loses
   // to kinetic brace even for a maximally ambitious, uninjured defender.
   // Use own disposition and actual injury only; no hidden enemy strength.
   const hurt=Math.floor(100*(h.maxHp-h.hp)/h.maxHp);
   const retaliation=planned.combat?.kind==='strike'?Math.floor(Math.max(0,a.agency.personality.ambition-a.agency.personality.caution-hurt)/3):0;
   const reinforcement=option.unarmed||option.weapon?planned.combat?.reinforcement:null;
   // Value the practitioner's own prepared force/precision improvement,
   // never an opponent's private defences. The existing tactical score
   // still subtracts owned reserve pressure and preparation time.
   const gain=reinforcement&&!reinforcement.prepaid?Math.floor(Math.min(24,2*((reinforcement.addedForce??0)+(reinforcement.addedReflexes??0)))*a.agency.personality.ambition/100):0;
   // An actual owned weapon or focus can improve delivery. Let the
   // practitioner value that improvement rather than always selecting
   // the otherwise identical bare-handed or unfocused candidate first.
   // Existing reserve pressure includes equipment wear and activation.
   const weapon=planned.combat?.weapon;
   const weaponGain=weapon?Math.floor(Math.min(24,weapon.bonus+2*weapon.precision)*a.agency.personality.ambition/100):0;
   const training=planned.combat?.fighting?.bonus??0;
   // Coordination is a commitment. A tired or cautious fighter may
   // instead reset even with an opening and ample native reserves.
   const traits=a.agency.personality,link=planned.combat?.combination;
   const strain=h.stamina<=Math.floor(h.maxStamina/4)?50:0;
   const pressure=link?Math.floor((traits.ambition-2*traits.caution-hurt)/4)-strain:
    planned.combat?.feint?Math.floor((traits.diligence+traits.ambition)/3)-hurt-strain:0;
   consider(candidate,retaliation+gain+weaponGain+training+pressure-restraint);
  }
 }
 // Idle keepers may renew their range, answer an existing oath or
 // continue a trial. Do not supersede contact, training or survival.
 if(!best&&!contactAwareness&&!openCombat&&!held&&!pending&&!strategic&&a.wildlife){
  const beast=independentBeastAction(s,id);
  if(beast){
   const {option:o,target:contextualTarget}=beast,selected={...q,targetId:o.targetId,intent:o.intent};
   const goal={id:o.targetId,source:'native-development',targetId:o.targetId,intent:o.intent,motive:o.kind==='den-rest'?'survival':'duty',priority:55,repeat:false,done:false};
   const planned=planAction({...s,targets:{...s.targets,[o.targetId]:contextualTarget}},selected,principal);
   if(!planned.reason&&routineFits(a,goal,s.time+o.seconds,false)){
    planned.exertion.cost=o.stamina;
    const candidate={goal,planned,traveling:false,q:selected,contextualTarget,beast};
    if(eligible(candidate)){review?.(candidate,goal.priority);return candidate;}
   }
  }
 }
 // A practitioner can spend a full turn preparing for a witnessed fight.
 // Compare with an already feasible contact. Never automate an evolution,
 // loan, lesson or action in a reaction window on somebody else's clock.
 if(openCombat&&!contactAwareness&&!pending&&!activeRecovery(s,id)&&best?.planned.combat?.kind==='strike'&&
    !best.planned.combat.combination&&!best.planned.combat.feint&&best.goal.source==='combat'){
  const h=a.living.health,traits=a.agency.personality,effect=ancestralGift(a.living,s)?.effect;
  const ward=effect==='ward'&&[...awareness.threats.values()].some(x=>x.kind==='kinetic');
  const assault=effect==='might'&&best.planned.t.combat.damageKind==='kinetic'||
   effect==='resonance'&&best.planned.combat.offense&&best.planned.combat.offense.system!=='godhood';
  const interest=ward?traits.caution:assault?traits.ambition-traits.caution:0;
  if(interest>=60&&h.hp>h.maxHp/2&&h.stamina>=h.maxStamina/2&&!(s.ancestralGifts?.[id]?.until>s.time)){
   const ancestry=combatGiftPlan(s,id),offer=ancestry?.option;
   if(offer&&h.stamina-offer.stamina>=best.planned.exertion.cost){
    const {targetId,intent}=offer,selected={...q,targetId,intent};
    const contextualTarget=ancestry.target,planning={...s,targets:{...s.targets,[targetId]:contextualTarget}};
    const goal={id:targetId,targetId,intent,source:'combat',motive:'survival',priority:60,repeat:false,done:false};
    const planned=planAction(planning,selected,principal);
    if(!planned.reason&&planned.context?.routine&&!planned.exertion.cost&&routineFits(a,goal,s.time+planned.action.seconds,false)){
     planned.exertion.cost=offer.stamina;
     consider({goal,planned,traveling:false,q:selected,contextualTarget,ancestry},interest-offer.seconds);
    }
   }
  }
 }
 return best;
}
// Read-only duration of the exact registered ordinary action. The existing
// planner owns feasibility, costs and duration; no speculative resolve/RNG.
// Gameplay only calls this for its own explicitly authorised routine steps.
export function routineActionDuration(s,q,principal){
 if(!authorized(s,principal,q.actorId)||s.actors[q.actorId].agency)return {reason:'unauthorized'};
 if(q.inputs!==undefined&&!(q.intent==='interact'&&q.inputs?.purpose==='support-child'&&validDialogue(q.inputs))||q.campaignId!==s.campaignId||q.rulesVersion!==s.rulesVersion)return {reason:'scope'};
 const planned=planAction(s,q,principal);
 return planned.reason?{reason:planned.reason}:{seconds:planned.action.seconds};
}
// Scheduler only proposes a revision-bound request for an owned, due NPC.
// No clock jump, mutation, hidden RNG use or authority over player actors.
// Independent, self-contained routines may complete inside a player's elapsed
// interval. Never backdate the clock or replay passive daily owners.
// Only explicitly checked native actions can share resources at settlement;
// travel, combat and other noneligible actions retain their existing timing.
// Only newly created receipt identities and relative deadlines vary with the
// planning clock. Existing obligations, late payments and terms stay exact.
function relativeSocialPlan(p,s){
 if(!p)return p;
 const x={...p};
 if(p.loan?.kind==='issued')x.loan={...p.loan,id:'new',due:p.loan.due-s.time};
 if(p.commitment?.kind==='promised')x.commitment={...p.commitment,id:'new',due:p.commitment.due-s.time};
 if(p.mentorship?.kind==='accepted')x.mentorship={...p.mentorship,id:'new',until:p.mentorship.until-s.time};
 if(p.party?.kind==='accepted')x.party={...p.party,id:'new',revision:p.party.revision-s.revision};
 return x;
}
function settledSocialPlan(p,seconds){
 const x={...p};
 if(p.loan?.kind==='issued')x.loan={...p.loan,due:p.loan.due-seconds};
 if(p.commitment?.kind==='promised')x.commitment={...p.commitment,due:p.commitment.due-seconds};
 if(p.mentorship?.kind==='accepted')x.mentorship={...p.mentorship,until:p.mentorship.until-seconds};
 return x;
}
// A registered remote encounter can settle one ordinary combat action at
// the elapsed boundary. Do not reconstruct a fight, backdate recovery, or
// turn a player's absence into automatic victory. An involved actor may
// not perform a second overlapping action in that same interval.
function parallelEncounter(s,before,focusActor,actorId,selected,occupied,deferred){
 if(!before||!focusActor||!occupied||s.time<=before.time)return undefined;
 const {q,planned:p,goal}=selected,a=s.actors[actorId],prior=before.actors[actorId];
 const control=p.combat?.kind==='control';
 // A contextual restraint response must also have been independently
 // available at the beginning, under the very same composition contract.
 let original=before,t=before.targets[q.targetId];
 if(selected.contextualTarget){
  if(!control||!prior||!activeControl(before,actorId))return undefined;
  const x=composeCombat(before,actorId,{control:{mode:p.combat.mode,opponent:p.combat.opponent},
   ...(selected.contextualTarget.combat.style?{style:selected.contextualTarget.combat.style}:{})});
  if(!x||x.id!==q.targetId||JSON.stringify(x.target)!==JSON.stringify(selected.contextualTarget))return null;
  t=x.target;original={...before,targets:{...before.targets,[q.targetId]:t}};
 }
 if(!p.combat||q.intent!=='attempt'||!t||selected.creationState||!['strike','guard','recover','team','position','control','reposition'].includes(p.combat.kind)||p.combat.mount||!Object.keys(t).every(k=>['location','progress','context','combat'].includes(k)))return undefined;
 if(!prior?.agency?.routine||a.location===s.actors[focusActor]?.location||a.location===before.actors[focusActor]?.location||a.agency.militaryStrategy||p.combat.authoritySupport)return undefined;
 const local=state=>Object.keys(state.actors).filter(id=>state.actors[id].location===a.location).sort();
 const residents=local(s),previousResidents=local(before);
 // Registered group actions and support providers must remain inside the
 // same encounter. Compare the ordinary prepared group effect at both
 // boundaries; an expired opening or cover is not recreated by elapsed time.
 const group=p.combat.group, involved=[...new Set([actorId,p.combat.ally,p.combat.opponent,group?.opening,group?.cover].filter(id=>id!==undefined))].sort();
 if(involved.some(id=>!residents.includes(id)))return undefined;
 // Only wholly autonomous remote scenes are eligible. Retain the wider
 // reservation for physical control, movement and wildlife, which can
 // alter third-party support, restraint or witness records.
 if(residents.some(id=>!s.actors[id].agency||s.actors[id].controller!=='world'||partyAgreements(s,id).length||partyAgreements(before,id).length))return undefined;
 if(JSON.stringify(previousResidents)!==JSON.stringify(residents))return null;
 const complex=['control','reposition'].includes(p.combat.kind)||residents.some(id=>s.actors[id].wildlife||before.actors[id].wildlife||s.actors[id].combatHold||before.actors[id].combatHold);
 const participants=complex?residents:involved;
 // Unrelated residents retain their own available time. All direct
 // participants and consumed support providers still require stable plans.
 if(participants.some(id=>occupied.has(id)||JSON.stringify(before.actors[id])!==JSON.stringify(s.actors[id])))return null;
 const availableFrom=Math.max(before.time,prior.agency.routine.nextAt,goal.nextAt??0);
 if(availableFrom>=s.time)return null;
 for(const id of participants){const quiet=quietPeriod(before,id,s.time-before.time,{encounter:true});if(quiet.reason||quiet.boundary)return null;}
 const initial=planAction(original,q,a.controller);
 // A fresh wound identity and a newly prepared hold deadline are relative
 // to the committing revision and the contact time, respectively.
 const comparable=(x,at=s.time)=>{
  const combat=x.combat;
  if(combat?.physical)return {...x,combat:{...combat,physical:{...combat.physical,id:"fresh-wound"}}};
  if(combat?.kind==='control'&&combat.until!==undefined)return {...x,combat:{...combat,until:combat.until-at}};
  return x;
 };
 if(initial.reason||JSON.stringify(comparable(initial,before.time))!==JSON.stringify(comparable(p)))return null;
 const {pending,...routine}=a.agency.routine;
 const signature=hash([goal,q.intent,q.targetId,comparable({...p,a:undefined}),participants.map(id=>id===actorId?{...a,agency:{...a.agency,routine}}:s.actors[id])]);
 const earliest=pending?.through===before.time&&pending.signature===signature?pending.startedAt:availableFrom;
 const start=s.time-p.action.seconds;
 if(start<earliest){
  deferred?.set(actorId,{startedAt:earliest,through:s.time,signature,nextAt:routine.nextAt});
  return null;
 }
 return {start,encounter:participants};
}
// A lesson is one interval with separate participants. Background turn
// limits and the frequency of idle NPC decisions do not measure class time.
function studyTarget(s,targetId){
 const t=s.targets[targetId];
 if(!t||t.secret||t.opportunity)return;
 for(const key of Object.keys(trainingOwners))if(key!=='godhood'&&t[key]&&isNativePreparation(key,t[key].kind))return key;
}
function practiceStamp(s,id,targetId,key){
 const {progress,...terms}=s.targets[targetId];
 return hash([s.actors[id],terms,s[trainingOwners[key]]?.[id]]);
}
function pupilPlan(before,after,id,targetId,previous){
 const a=before.actors[id],routine=a?.agency?.routine,key=studyTarget(before,targetId);
 if(!key||!routine||!authorized(before,'world',id)||a.wildlife||a.possession||absentBody(a)||!populationAdult(before,id))return {stop:'unavailable'};
 if(a.location!==before.targets[targetId].location||after.actors[id]?.location!==a.location)return {stop:'away'};
 const stamp=practiceStamp(before,id,targetId,key);
 if(stamp!==practiceStamp(after,id,targetId,key))return {stop:'conditions-changed'};
 // Only a consecutive, unchanged choice can continue through the routine
 // timer. A real cooldown, changed location or interruption breaks it.
 const continuing=previous?.stamp===stamp&&previous.targetId===targetId;
 const start=continuing?before.time:Math.max(before.time,routine.nextAt);
 if(start>=after.time)return {stop:'not-due'};
 const intent='cultivate-'+key,request={actorId:id,intent,targetId};
 const initial=planAction(before,request,'world');
 if(initial.reason)return {stop:initial.reason};
 if(!initial.certain||!initial[key]?.sustainedRemaining||!nativePreparationYield(key,initial.t[key].kind,initial[key]))return {stop:'individual-resolution'};
 const quiet=quietPeriod(before,id,after.time-before.time);
 if(quiet.reason||quiet.boundary)return {stop:quiet.reason??'period-boundary'};
 const npc={actorId:id,intent:'npc-turn',targetId:id,campaignId:after.campaignId,rulesVersion:after.rulesVersion,expectedRevision:after.revision};
 const selected=selectNpc(after,npc,'world',undefined,undefined,undefined,targetId);
 if(!selected||selected.traveling||selected.q.intent!==intent||selected.q.targetId!==targetId||
    selected.goal.motive!=='growth'||!selected.goal.repeat||selected.creationState||selected.contextualTarget)return {stop:'other-choice'};
 const {planned,goal}=selected;
 const terms=p=>({...p,t:{...p.t,progress:0}});
 if(JSON.stringify(terms(initial))!==JSON.stringify(terms(planned)))return {stop:'conditions-changed'};
 const from=Math.max(start,goal.nextAt??0),unit=planned.action.seconds;
 if(from>=after.time||!unit)return {stop:'not-due'};
 const carry=continuing&&uint(previous.remainder)&&previous.remainder<unit?previous.remainder:0;
 const span=after.time-from+carry,count=Math.floor(span/unit);
 if(count<1)return {stop:'partial',stamp,remainder:span};
 const sessions=goal.cooldown?1:count;
 const extended=sustainPrepared(before,{...selected.q,inputs:{sustainedSessions:sessions}},planned,before.time+span,true,carry,from-carry);
 if(extended.reason)return {stop:extended.reason};
 const end=from-carry+extended.action.seconds;
 return {npc,selected:{...selected,planned:extended,immediateResponse:continuing},key,
  start:from-carry,end,remainder:span%unit,continuable:!goal.cooldown&&extended.action.sustained.stop==='requested'};
}
export function settlePractice(before,after,q,assignments){
 const key=studyTarget(before,q.targetId),location=before.actors[q.actorId].location;
 if(!key||q.intent!=='cultivate-'+key||after.time<=before.time||after.actors[q.actorId].location!==location||
    !after.history[q.requestId].result.success||before.targets[q.targetId].location!==location)return after;
 // Only a standing goal on this exact exercise qualifies automatically.
 // GM invitations can name different exercises. They confer no consent.
 const last=Object.values(before.history).find(h=>h.practice?.through===before.time&&h.practice.leader===q.actorId&&h.practice.exercise===q.targetId)?.practice;
 const roster=assignments??last?.roster??Object.fromEntries(Object.entries(before.actors).filter(([,a])=>
  a.location===location&&a.agency?.goals.some(g=>!g.done&&g.repeat&&g.motive==='growth'&&g.intent===q.intent&&g.targetId===q.targetId)
 ).map(([id])=>[id,q.targetId]));
 if(!assignments&&!last?.roster&&!Object.keys(roster).length)return after;
 const pupils=[],plans=[],snapshot=checkState(after,true);
 // All choices see the same state. Only pure, independently funded work
 // passes the native sustained planner, including single-unit exercises.
 for(const id of Object.keys(roster).sort()){
  const targetId=roster[id],row={actorId:id,targetId,sessions:0};pupils.push(row);
  if(before.actors[id]?.location!==location){row.stop='away';continue;}
  const p=pupilPlan(before,snapshot,id,targetId,last?.pupils.find(x=>x.actorId===id));
  if(p.stop)Object.assign(row,p);
  else plans.push({row,p});
 }
 let n=after;
 for(const {row,p} of plans){
  const {actorId:id,targetId}=row;
  let requestId='class-'+n.revision,i=0;
  while(Object.hasOwn(n.history,requestId))requestId='class-'+n.revision+'-'+ ++i;
  const request={...p.npc,requestId,expectedRevision:n.revision};
  p.selected.q={...p.selected.q,requestId,expectedRevision:n.revision};
  const out=resolveAction(n,request,'world',false,p.selected,true,undefined,p.start,p.end);
  if(out.result.status!=='committed')throw Error('class action rejected: '+out.result.reason);
  n=out.state;
  const {sessions,stop}=out.result.sustained;
  const plan=p.selected.planned,native=plan[p.key];
  const gain=nativePreparationYield(p.key,plan.t[p.key].kind,native).gain;
  const expenditure=nativeTrainingExpenditure(p.key,plan.t[p.key],plan);
  Object.assign(row,{requestId,sessions,stop,gain,expenditure});
  if(p.continuable)Object.assign(row,{stamp:practiceStamp(n,id,targetId,p.key),remainder:p.remainder});
 }
 // Private GM details stay outside the player receipt.
 n.history[q.requestId].practice={leader:q.actorId,exercise:q.targetId,through:n.time,...(assignments||last?.roster?{roster:{...roster}}:{}),...(assignments?{explicit:true}:{}),pupils};
 return n;
}
// An authorised wait owns one interval. The ordinary scheduler still owns
// encounters and coupled choices. These independent jobs may use the same
// seconds, including work by a person at the player's location. Only the
// selected goal can enter the calendar. Never shop for a faster alternative.
function simpleRoute(p,t){
 return p.travel&&!p.travel.evacuation&&!p.travel.journey&&!p.travel.burden&&!t.travel.rift&&!p.gateTravel&&!p.travel.mount&&!p.travel.relocation&&
  !p.travel.covenantPassage&&!p.travel.sacredTraversal&&!p.screen&&!p.interception&&!p.combat;
}
function fightingLesson(s,goal,t){
 return goal.source==='research'&&t.social?.kind==='request-knowledge'&&s.world?.facts?.[t.social.topic]?.method?.kind==='fighting';
}
function calendarWork(s,selected,focus){
 const {q,planned:p,traveling,contextualTarget,creationState,formulaShare,nativeEnrollment}=selected;
 if(selected.goal[clinicalTask]||creationState||formulaShare||nativeEnrollment||p.trainingMentorship||p.combat||p.exertion.other||!p.action.seconds)return false;
 // Private practice and reading resolve once on the existing clock.
 // No synthetic opposition, repeated success or shared teaching slot.
 const t=s.targets[q.targetId]??contextualTarget;if(!t)return false;
 // Only a freshly authorised solitary rest away from the player's scene
 // can run in parallel. Trials, court work and tactical goals stay outside.
 if(p.a.wildlife)return p.a.location!==focus.location&&selected.beast?.option.kind==='den-rest'&&
  selected.beast.target===contextualTarget&&t===contextualTarget&&q.intent==='rest'&&
  p.care?.ordinaryRest&&p.care.patientId===q.actorId;
 if(selected.goal.source==='research'){
  if(contextualTarget&&q.intent==='attempt'&&q.targetId.startsWith('fighting-practice-')&&p.context?.check&&
     !t.context.check.opponent&&!t.context.check.partner)return true;
  if(['equip','read'].includes(q.intent)&&t.portableItem&&t.goods?.kind===q.intent)return true;
 }
 if(contextualTarget&&(!q.intent.startsWith('cultivate-')||!q.targetId.startsWith('native-training-')))return false;
 const plain=(...keys)=>Object.keys(t).every(k=>k==='location'||k==='progress'||keys.includes(k));
 if(q.intent==='move')return plain('travel')&&simpleRoute(p,t)&&p.travel.to!==focus.location&&p.a.location!==focus.location&&
  !partyAgreements(s,q.actorId).length;
 if(traveling)return false;
 // A solo contextual task can unlock a known route or lesson during a
 // wait. Settle the worker's own attempt on this clock. Joint drills,
 // opposition, special effects and shared offers stay with encounters.
 if(q.intent==='attempt'&&p.context?.routine)return true;
 if(q.intent==='attempt')return plain('context')&&t.context?.actorId===q.actorId&&
  !t.context.check?.opponent&&!t.context.check?.partner&&Object.keys(t.context).every(k=>
   ['actorId','description','dc','cost','seconds','uses','requiresKnowledge','minimumAttribute','successFacts','requiresCompletion','check'].includes(k));
 // A distant official's own decision can finish during a wait. Local
 // decisions remain on the encounter path. The normal planner checks
 // authority, consent, terms and availability again at completion.
 if(p.politics)return p.a.location!==focus.location&&plain('political','opportunity');
 if(q.intent==='practice')return plain('nativePractice','opportunity');
 // A distant request can finish early enough for later practice. Reserve
 // the real teacher and let the normal interaction determine the answer.
 if(q.intent==='interact'&&fightingLesson(s,selected.goal,t))
  return p.a.location!==focus.location&&plain('social')&&!q.inputs&&p.social&&!p.social.interpreter&&
   !partyAgreements(s,q.actorId).length&&!partyAgreements(s,t.social.npc).length;
 if(q.intent==='interact')return plain('social')&&t.social?.kind==='greet'&&p.social&&!p.social.interpreter&&
  (!q.inputs||q.inputs.npcDecision===undefined&&['converse','ask','thank','apologise','request-mentorship','offer-friendship','repay-loan'].includes(q.inputs.purpose));
 if(q.intent==='treat')return p.care&&!p.care.clinic&&plain('healthCare');
 if(q.intent==='rest')return p.care?.ordinaryRest&&p.care.patientId===q.actorId&&plain('healthCare');
 if(q.intent.startsWith('cultivate-')){
  const key=q.intent.slice(10);
  // Discrete personal exercises, recovery and proof attempts each use
  // a fresh ordinary action. Never multiply an uncertain outcome.
  const kind=t[key]?.kind;
  if(selected.goal.readiness&&plain(key))return true;
  return plain(key,'affiliation','cultivationAid','sponsorshipAccess','opportunity')&&
   (p.certain&&p[key]?.sustainedRemaining>0||historicalKinds[key]?.has(kind)&&
    !['inscribe','charge-core','gather-essence','perceive-spirit'].includes(kind));
 }
 if(p.enterprise)return q.intent==='enterprise'&&plain('enterprise');
 if(p.profession)return ['work','qualify','apprentice'].includes(q.intent)&&plain('profession','affiliation','opportunity')&&
  !p.profession.mentorship&&!p.profession.hunt&&!p.profession.survey&&!p.profession.assessment&&!p.profession.p.beastTraining&&!p.profession.p.legacyHall;
 if(p.goods)return ['gather','buy','sell','craft'].includes(q.intent)&&plain('goods','affiliation')&&!t.goods.theft&&!t.goods.rift&&!t.goods.carcass&&!t.goods.creationSupply&&!t.goods.medicineSupply&&!p.goods.creation&&!p.goods.hunt&&!p.goods.commissionSale;
 return false;
}
function calendarRequest(s,actorId,wait=false){
 const prefix=wait?'passage-':'routine-';
 let requestId=prefix+s.revision,i=0;
 while(Object.hasOwn(s.history,requestId))requestId=prefix+s.revision+'-'+ ++i;
 return {requestId,campaignId:s.campaignId,expectedRevision:s.revision,actorId,intent:'npc-turn',targetId:actorId,rulesVersion:s.rulesVersion};
}
// Continuity requires the same worker, goal and quote. Counters on shared
// targets can change as others finish. The actual owner must still prepare
// the work again, including funds, availability and current prices.
function calendarQuote(s,goal,q,p,denRest=false){
 // A den offer is bound to the current revision. Compare the same actor
 // and recovery terms across cuts, never reuse a spent or stale offer.
 if(denRest){
  const targetId='den-rest';
  goal={...goal,id:targetId,targetId};q={...q,targetId};
 }
 const {pending,...routine}=p.a.agency.routine;
 const actor={...p.a,agency:{...p.a.agency,routine}};
 const key=q.intent.startsWith('cultivate-')?q.intent.slice(10):null;
 const terms=x=>({...x,uses:0});
 const t={...p.t,progress:0};
 if(t.profession)t.profession=terms(t.profession);
 if(t.goods)t.goods=terms(t.goods);
 // Surveying or renaming a jurisdiction alone cannot reset a journey
 // already in progress. Actual delay and the full cost remain in the quote.
 if(p.travel?.crossing){
  const {crossing,...travel}=p.travel;
  p={...p,travel};
 }
 return hash(['calendar',actor,goal,q.intent,q.targetId,key&&s[trainingOwners[key]]?.[q.actorId],
  {...p,a:undefined,t,...(p.social?{social:relativeSocialPlan(p.social,s)}:{}),...(p.profession?{profession:{...p.profession,p:terms(p.profession.p)}}:{}),
   ...(p.goods?{goods:{...p.goods,p:terms(p.goods.p)}}:{})},
  // Only an unchanged teacher and pupil may resume a partial request.
  ...(fightingLesson(s,goal,t)?[s.actors[t.social.npc]]:[])]);
}
function calendarStudy(s,selected,span,carried){
 const {q,goal,planned}=selected;
 if(!q.intent.startsWith('cultivate-')||planned.godhood?.kind==='draw-essence'||goal.motive!=='growth'||goal.cooldown||!(goal.repeat&&!goal.source||goal.source==='native-development'))return planned;
 const routine=planned.a.agency.routine,continuation=routine.study;
 const remaining=continuation?.targetId===q.targetId&&continuation.until>s.time?continuation.until-s.time+carried:routine.interval;
 const duration=Math.min(span+carried,remaining,30*86400);
 const request={...q,inputs:{sustainedSessions:readinessSessions(s,q,goal,planned,Math.floor(duration/planned.action.seconds))}};
 if(!validSustained(request))return planned;
 const next=sustainPrepared(s,request,planned,Math.min(Number.MAX_SAFE_INTEGER,s.time+duration),true,carried);
 return !next.reason&&next.action.sustained.sessions>1?next:planned;
}
// Internal cuts use the normal wait owner, so each change in supplies,
// weather, ecological pressure, machinery or event status has a real clock
// and revision. Only the outer request is a player decision. No queued
// choices survive the transaction, only checked unfinished routine time.
function runCalendar(start,request,principal,action,completeBy){
 const end=start.time+action.seconds,ready=new Map(),running=new Map(),managed=new Set(),reserved=new Map(),idle=new Set();
 let s=start,interruption,finished=0;
 const ids=Object.keys(s.actors).sort();
 for(const id of ids){
  const a=s.actors[id],routine=a.agency?.routine;
  if(!routine||routine.nextAt>=end||id===request.actorId||!authorized(s,'world',id)||a.agency.combatTactics&&!a.wildlife&&!steepEmbodiedLaw(s,id)||a.agency.militaryStrategy||a.possession||absentBody(a)||!populationAdult(s,id))continue;
  if(a.wildlife&&(a.location===s.actors[request.actorId].location||independentBeastAction(s,id)?.option.kind!=='den-rest'))continue;
  ready.set(id,Math.max(s.time,routine.nextAt));
 }
 while(s.time<end){
  const eventAt=nextWorldEventBoundary(s,end);
  let next=Math.min(end,eventAt);
  let view;
  for(const [id,at] of ready){
   if(at>s.time){next=Math.min(next,at);continue;}
   ready.delete(id);
   if(reserved.has(id))continue;
   idle.delete(id);
   const a=s.actors[id],routine=a.agency.routine;
   if(!due(a,s.time)||absentBody(a)||a.possession||activeControl(s,id)||activeRecovery(s,id))continue;
   view??=calendarView(s);
   const chosen=selectNpc(view,calendarRequest(s,id),'world');
   // Between encounters even a combat-trained practitioner can tend
   // their own depleted reserves. All other tactical choices stay on
   // the encounter scheduler, including any observed threat or pursuit.
   if(a.wildlife?chosen?.beast?.option.kind!=='den-rest':a.agency.combatTactics&&!chosen?.goal.readiness)continue;
   if(!chosen){
    idle.add(id);
    const reconsider=a.agency.goals.reduce((time,g)=>!g.done&&g.nextAt>s.time?Math.min(time,g.nextAt):time,Math.min(localOpportunityBoundary(view,id,end),nextPracticeRecovery(a,s.time),nextEstateBoundary(view,id),nextCourtBoundary(view,id),nextDiplomaticBoundary(view,id),nextDefenceBoundary(view,id),nextWarBoundary(view,id),nextSettlementBoundary(view,id),nextAnnalsBoundary(view,id)));
    if(reconsider<end){ready.set(id,reconsider);next=Math.min(next,reconsider);}
    managed.add(id);continue;
   }
   if(!calendarWork(view,chosen,s.actors[request.actorId]))continue;
   const {q,goal,planned}=chosen,denRest=!!a.wildlife,signature=calendarQuote(s,goal,q,planned,denRest),pending=routine.pending;
   const from=pending?.through===s.time&&pending.signature===signature?pending.startedAt:s.time;
   const carried=s.time-from;
   if(carried>=planned.action.seconds)continue;
   const plan=calendarStudy(view,chosen,end-s.time,carried),until=from+plan.action.seconds;
   if(!routineFits(a,goal,until,chosen.traveling))continue;
   // A cut between funded units should not charge the full rest interval
   // twice. Remember only the outside limit, never a future result or price.
   let studyUntil;
   if(until<=end&&end-from<routine.interval&&q.intent.startsWith('cultivate-')){
    const block=calendarStudy(view,chosen,Math.min(routine.interval,Number.MAX_SAFE_INTEGER-s.time),carried);
    if(block.action.seconds>plan.action.seconds)studyUntil=from+block.action.seconds;
   }
   const horizon=Math.min(end,until),quiet=quietPeriod(view,id,horizon-s.time);
   if(quiet.reason)continue;
   if(quiet.seconds<horizon-s.time){
    const at=s.time+quiet.seconds;ready.set(id,at);next=Math.min(next,at);managed.add(id);continue;
   }
   const other=planned.social?.npcId??planned.care?.patientId;
   const partner=other&&other!==id?other:undefined;
   if(partner){
    const b=s.actors[partner];
    if(partner===request.actorId||!b?.agency||b.location!==a.location||!authorized(s,'world',partner)||b.agency.combatTactics||b.agency.militaryStrategy||b.possession||absentBody(b)||activeControl(s,partner)||activeRecovery(s,partner))continue;
    const busy=running.get(partner)?.until??reserved.get(partner);
    if(busy){
     if(busy<end){ready.set(id,busy);next=Math.min(next,busy);}
     managed.add(id);continue;
    }
    const free=quietPeriod(view,partner,horizon-s.time);
    if(free.reason||free.seconds<horizon-s.time||carried&&!fightingLesson(s,goal,planned.t))continue;
    reserved.set(partner,until);managed.add(partner);ready.delete(partner);
   }
   managed.add(id);
   running.set(id,{from,until,signature,denRest,goal,intent:q.intent,targetId:q.targetId,inputs:q.inputs,plan,partner,studyUntil,traveling:chosen.traveling,contextualTarget:chosen.contextualTarget});
  }
  for(const slot of running.values())next=Math.min(next,slot.until);
  const remaining=next-s.time;
  const q=s===start?request:{...calendarRequest(s,request.actorId,true),intent:'wait',targetId:'wait-'+(remaining>3600?'period-':'')+remaining};
  const tick=resolveAction(s,q,principal,true,undefined,true,completeBy,undefined,undefined,false,false,undefined,undefined,{until:next,continuing:s!==start});
  if(tick.state===s){
   if(s===start)return tick;
   interruption=tick.result.reason;break;
  }
  s=tick.state;
  if(q!==request){
   const first=s.history[request.requestId].result;
   for(const field of ['worldEvents','machinery'])if(tick.result[field]?.length)
    (first[field]??=[]).push(...structuredClone(tick.result[field]));
  }
  if(s.time===eventAt)for(const id of idle){
   const a=s.actors[id];
   if(Object.entries(s.worldEvents??{}).some(([k,e])=>e.status==='open'&&e.openedAt===s.time&&a.knowledge.includes(s.worldEventLaws[k].fact)))ready.set(id,s.time);
  }
  // Stable actor ID order for tied completions. Re-quote after every
  // settlement so two workers cannot consume the same last wage or item.
  const done=[...running].filter(([,slot])=>slot.until===s.time).map(([id])=>id).sort();
  for(const id of done){
   const slot=running.get(id);running.delete(id);
   const a=s.actors[id],q=calendarRequest(s,id);
   if(slot.partner){
    reserved.delete(slot.partner);
    const other=s.actors[slot.partner];
    if(other.agency?.routine)ready.set(slot.partner,Math.max(s.time+1,other.agency.routine.nextAt));
    if(activeControl(s,slot.partner)||activeRecovery(s,slot.partner)||absentBody(other)||other.possession)continue;
   }
   if(!due(a,s.time)||absentBody(a)||a.possession||activeControl(s,id)||activeRecovery(s,id))continue;
   // Reconsider the complete choice at settlement. Any new commitment,
   // danger, change of location or different recovery terms voids the slot.
   const fresh=slot.denRest?selectNpc(s,q,'world'):undefined;
   if(slot.denRest&&(fresh?.beast?.option.kind!=='den-rest'||!calendarWork(s,fresh,s.actors[request.actorId])))continue;
   const work=fresh?.q??{...q,targetId:slot.targetId,intent:slot.intent,...(slot.inputs?{inputs:slot.inputs}:{})};
   const contextualTarget=s.targets[work.targetId]?undefined:fresh?.contextualTarget??slot.contextualTarget;
   const planning=!fresh&&contextualTarget?{...s,targets:{...s.targets,[work.targetId]:contextualTarget}}:s;
   const p=fresh?.planned??planAction(planning,work,'world');
   if(p.reason||calendarQuote(s,fresh?.goal??slot.goal,work,p,slot.denRest)!==slot.signature){
    // A rival took the last place, or the terms changed. Let the worker
    // reconsider at this instant without charging a failed preview.
    ready.set(id,s.time);continue;
   }
   const selected=fresh??{goal:slot.goal,q:work,traveling:slot.traveling,contextualTarget,planned:slot.plan.action.sustained?{...slot.plan,a:p.a,t:p.t}:p};
   const out=resolveAction(s,q,'world',false,selected,true,undefined,slot.from,s.time,false,false,undefined,undefined,{continuing:true});
   if(out.state===s)throw Error('calendar work rejected: '+out.result.reason);
   s=out.state;finished++;
   if(out.result.success&&(s.courtGovernment&&(validCourtInputs(work)||validDiplomaticInputs(work))||s.territorialDefence&&validDefenceInputs(work)||s.conquest&&validWarInputs(work)||s.geopolitics&&validSettlementInputs(work))){
    for(const other of idle){
     if(reserved.has(other)||running.has(other))continue;
     const at=validSettlementInputs(work)?settlementNotice(s,work.inputs,other):validWarInputs(work)?warNotice(s,work.inputs,other):validDefenceInputs(work)?defenceNotice(s,work.inputs,other):validDiplomaticInputs(work)?diplomaticNotice(s,work.inputs,other):courtNotice(s,work.inputs,other);
     if(at<end&&at<(ready.get(other)??Infinity))ready.set(other,at);
    }
   }
   const routine=s.actors[id].agency.routine;
   if(slot.studyUntil&&out.result.success){
    routine.nextAt=s.time;
    routine.study={targetId:slot.targetId,until:slot.studyUntil};
   }
   if(routine.nextAt<end)ready.set(id,routine.nextAt);
  }
  if(tick.result.waiting.period?.boundary){interruption='period-boundary';break;}
  // Leave the clock at a fully settled instant on unusually dense calendars.
  if(s.time<end&&finished>=8192){interruption='simulation-limit';break;}
 }
 for(const [id,slot] of running){
  const r=s.actors[id].agency.routine;
  if((!slot.partner||fightingLesson(s,slot.goal,slot.plan.t))&&slot.from<s.time&&r.nextAt<=slot.from)r.pending={startedAt:slot.from,through:s.time,signature:slot.signature,...(slot.denRest?{denRest:true}:{})};
 }
 const result=s.history[request.requestId].result;
 // A remote event must not disclose its start time through the duration
 // of the first internal cut. Preserve individual increments for accounting.
 if(result.elapsed!==s.time-start.time)result.waiting.passageSeconds=s.time-start.time;
 if(interruption==='period-boundary'||s.time===end&&action.period?.boundary){
  result.waiting.period={requested:waitDuration(request),boundary:true};interruption='period-boundary';
 }
 return {state:s,result,calendarActors:managed,interruption};
}
function calendarView(s){
 const view=validationView(s),rows=historyView(view,undefined,undefined,true);
 for(const [id,h] of Object.entries(s.history))collectRelationships(rows,id,h);
 return view;
}
function parallelRoutine(s,before,focusActor,actorId,selected,deferred,occupied){
 if(!before||!focusActor||s.time<=before.time)return undefined;
 const a=s.actors[actorId],prior=before.actors[actorId],{goal,planned:p,q}=selected;
 const nearby=a.location===s.actors[focusActor]?.location||a.location===before.actors[focusActor]?.location;
 // An initial one-second pause follows the encounter scheduler. It
 // may earn just that second towards a remote den rest, never a payment.
 if(selected.beast?.option.kind==='den-rest'&&deferred&&!nearby&&s.time===before.time+1&&
    s.revision===before.revision+1&&prior?.agency?.routine?.nextAt<=before.time&&
    Object.values(s.history).some(h=>h.result.revision===s.revision&&h.result.waiting)){
  const old=selectNpc(before,calendarRequest(before,actorId),'world');
  if(old?.beast?.option.kind!=='den-rest'||!calendarWork(before,old,before.actors[focusActor])||
     !calendarWork(s,selected,s.actors[focusActor]))return null;
  const quiet=quietPeriod(before,actorId,1),signature=calendarQuote(s,goal,q,p,true);
  if(!quiet.reason&&quiet.seconds===1&&calendarQuote(before,old.goal,old.q,old.planned,true)===signature)
   deferred.set(actorId,{startedAt:before.time,through:s.time,signature,nextAt:prior.agency.routine.nextAt,denRest:true});
  return null;
 }
 // A remote drill can occupy time already spent by the player only
 // when the NPC would independently have chosen the identical exercise
 // at the start. Recheck the whole plan, including effort and equipment.
 if(selected.contextualTarget&&goal.source==='research'&&q.targetId.startsWith('fighting-practice-')){
  if(!prior?.agency?.routine||nearby||JSON.stringify(prior)!==JSON.stringify(a))return undefined;
  const {nextAt,pending}=prior.agency.routine;
  const signature=calendarQuote(s,goal,q,p);
  const earliest=pending?.through===before.time&&pending.signature===signature?pending.startedAt:Math.max(before.time,nextAt);
  const start=s.time-p.action.seconds;
  if(start<earliest&&(!deferred||earliest>=s.time))return null;
  const quiet=quietPeriod(before,actorId,s.time-before.time);
  if(quiet.reason||quiet.boundary)return null;
  const old=selectNpc(before,calendarRequest(before,actorId),'world');
  if(old?.q.targetId!==q.targetId||JSON.stringify(old.planned)!==JSON.stringify(p))return null;
  // A short, checked interval can start a remote exercise. Defer only
  // its elapsed time. The next plan must still match at completion.
  if(start<earliest){
   deferred.set(actorId,{startedAt:earliest,through:s.time,signature,nextAt});
   return null;
  }
  return {parallelStart:start};
 }
 // A public helper shift has no scene participant or interaction with
 // the player. It can use the ordinary stable-work checks even nearby.
 if(goal[clinicalTask]||!prior||nearby&&!p.profession?.p.supportFor||a.wildlife||a.agency.combatTactics||a.agency.militaryStrategy||selected.creationState||selected.formulaShare||selected.contextualTarget)return undefined;
 if(!prior.agency.routine)return undefined;
 // A companion can independently choose a witnessed departure during this
 // very interval. Accept only the exact memory appended by a committed
 // concurrent leader movement, not arbitrary changes to the companion.
 let joinedDeparture;
 if(JSON.stringify(prior)!==JSON.stringify(a)){
  if(q.intent!=='move'||goal.source!=='expedition'||!occupied)return undefined;
  const m=a.agency.memory.at(-1),d=occupied.get(m?.actorId)?.departure;
  if(!d||m.outcome!=='party-departure'||m.targetId!==q.targetId||d.targetId!==q.targetId||m.revision!==d.revision)return undefined;
  if(!partyAgreements(s,actorId).some(x=>x.id===goal.id&&x.leader===m.actorId&&x.companion===actorId&&!x.beastBond))return null;
  if(JSON.stringify({...prior,agency:{...prior.agency,memory:[...prior.agency.memory,m]}})!==JSON.stringify(a))return null;
  joinedDeparture=d;
 }
 let availableFrom=Math.max(before.time,prior.agency.routine.nextAt,goal.nextAt??0,joinedDeparture?.startedAt??0);
 if(availableFrom>=s.time)return null;
 const t=before.targets[q.targetId];if(!t)return undefined;
 const key=q.intent.startsWith('cultivate-')?q.intent.slice(10):null;
 // A finite divine source can be shared, but its native plan must still
 // quote the same available gain at completion. The usage counter alone
 // is not a change to its definition. An offer is not recognition.
 const draw=key==='godhood'&&p.godhood?.kind==='draw-essence'&&Object.keys(t).every(k=>['location','progress','godhood'].includes(k));
 const offer=q.intent==='patronage'&&p.patronage?.p.kind==='offer-patronage'&&p.patronage.p.patron===actorId&&Object.keys(t).every(k=>['location','progress','patronage'].includes(k));
 // Ordinary affiliated work and institutional manufacturing use the same
 // membership, standing, objective, treasury and local depot checks as
 // personal work. Ecological harvest uses actual untracked population.
 // Already accepted freight may be delivered, but no new agreement is
 // inferred from elapsed time. Named cooperative activities require both
 // participants; combat and new offers stay on the ordinary path.
 const keys=(...allowed)=>Object.keys(t).every(k=>['location','progress',...allowed].includes(k));
 const job=p.profession&&['work','qualify','apprentice'].includes(q.intent)&&keys('profession','affiliation')&&!p.profession.hunt&&!p.profession.survey&&!p.profession.assessment&&!p.profession.p.beastTraining&&!p.profession.p.legacyHall;
 const trade=p.goods&&['buy','sell','gather','craft'].includes(q.intent)&&keys('goods','affiliation')&&!t.goods.theft&&!t.goods.rift&&!t.goods.carcass&&!t.goods.creationSupply&&!t.goods.medicineSupply&&!p.goods.creation&&!p.goods.hunt&&!p.goods.commissionSale;
 const freight=q.intent==='deliver-freight'&&p.organisation?.freight?.kind==='deliver-freight'&&keys('organisation');
 const move=q.intent==='move'&&keys('travel')&&simpleRoute(p,t)&&![before.actors[focusActor]?.location,s.actors[focusActor]?.location].includes(p.travel.to);
 const affiliatedPractice=q.intent==='practice'&&!!p.affiliation&&keys('affiliation');
 // A named lesson or treatment uses the existing agreement/consent owner.
 // A simple conversation has an actual independently prepared response.
 const treatment=q.intent==='treat'&&!p.care?.clinic&&p.care?.patientId!==actorId&&keys('healthCare');
 const purpose=q.inputs?.purpose;
 const dialoguePurposes=['converse','ask','thank','apologise','offer-friendship','request-loan','repay-loan','request-household-aid','request-service','promise-service','request-mentorship','invite-party','request-expedition'];
 const conversation=q.intent==='interact'&&p.social&&!p.social.interpreter&&keys('social')&&(!q.inputs&&['greet','request-knowledge','expedition-agreement'].includes(t.social?.kind)||dialoguePurposes.includes(purpose)&&q.inputs.npcDecision===undefined);
 const careRequest=q.intent==='request-care'&&p.social&&keys('healthCare')&&!q.inputs;
 const participant=p.trainingMentorship?.mentor??(job&&p.profession.mentorship?p.profession.p.mentor.actor:treatment?p.care.patientId:(conversation||careRequest)?p.social.npcId:null);
 const other=participant?s.actors[participant]:null,slot=participant?occupied?.get(participant):undefined;
 if(participant){
  const previous=before.actors[participant];
  // Both autonomous participants must have been present and available.
  // Never fold a player, a controlled actor, or an actual encounter into remote time.
  if(!other?.agency||!previous||participant===focusActor||other.location!==a.location||!other.living?.health.hp||activeControl(s,participant)||other.agency.combatTactics||other.agency.militaryStrategy)return undefined;
  if(slot?.calendar||slot?.departure||JSON.stringify(slot?.actor??previous)!==JSON.stringify(other)||partyAgreements(s,participant).length||partyAgreements(before,participant).length)return null;
  if(slot)availableFrom=Math.max(availableFrom,slot.through);
  const quiet=quietPeriod(before,participant,s.time-before.time);
  if(quiet.reason||quiet.boundary)return null;
 }
 if(joinedDeparture&&!move)return null;
 const economic=job||trade||freight||affiliatedPractice;
 if(economic||move){
  const agreements=partyAgreements(s,actorId),priorAgreements=partyAgreements(before,actorId);
  if(agreements.length||priorAgreements.length){
   // Ordinary members move independently, following actual witnessed routes.
   // Do not infer group movement, move a mount, or settle player-party travel.
   if(!move||JSON.stringify(agreements)!==JSON.stringify(priorAgreements)||agreements.some(x=>x.beastBond||[x.leader,x.companion].some(id=>id===focusActor||!s.actors[id]?.agency||s.actors[id]?.wildlife)))return undefined;
  }
 }
 const pure=q.intent==='practice'&&keys('nativePractice')||q.intent==='rest'&&p.care?.ordinaryRest&&p.care.patientId===actorId&&keys('healthCare')||key&&p.certain&&p[key]?.sustainedRemaining>0&&keys(key);
 if(!pure&&!draw&&!offer&&!economic&&!move&&!participant)return undefined;
 // Do not carry a harvesting interval across a daily ecology transition:
 // its cohort may have migrated, starved or reproduced in the meantime.
 if(p.goods?.harvest&&Math.floor(before.time/86400)!==Math.floor(s.time/86400))return null;
 // Usage counters are not changes to action definitions. Both original
 // and current owner preparation must succeed, with identical terms.
 // Settlement always consumes the current plan, never the earlier quote.
 const terms=x=>({...x,uses:0});
 const target=x=>draw||economic||move||participant?{...x,progress:0,...(job?{profession:terms(x.profession)}:{}),...(trade?{goods:terms(x.goods)}:{}),...(freight?{organisation:terms(x.organisation)}:{})}:x;
 const plan=(x,at=s)=>({...x,...(joinedDeparture?{a:prior}:{}),t:target(x.t),...(conversation?{social:relativeSocialPlan(x.social,at)}:{}),...(job?{profession:{...x.profession,p:terms(x.profession.p)}}:{}),...(freight?{organisation:{...x.organisation,p:terms(x.organisation.p)}}:{})});
 if(JSON.stringify(target(t))!==JSON.stringify(target(p.t)))return economic||move||participant?null:undefined;
 // An existing shipment is an accepted commitment, not permission to
 // invent a new cargo or wage. Its complete terms must be unchanged.
 if(freight){const org=t.organisation.id,k=t.organisation.shipment;
  if(JSON.stringify(before.organisations?.[org]?.logistics?.shipments[k])!==JSON.stringify(s.organisations?.[org]?.logistics?.shipments[k]))return null;
 }
 if(p.affiliation){const org=p.affiliation.id;
  if(JSON.stringify(before.organisations?.[org]?.members[actorId])!==JSON.stringify(s.organisations?.[org]?.members[actorId]))return null;
 }
 const initial=planAction(before,q,a.controller);
 if(initial.reason||JSON.stringify(plan(initial,before))!==JSON.stringify(plan(p)))return economic||move||participant?null:undefined;
 const ledger=key==='soul'?'souls':key==='godhood'?'divineFirmaments':key;
 const owned=x=>offer?[x.patronages?.[actorId],x.divinities?.[actorId]]:key?x[ledger]?.[actorId]:null;
 if(JSON.stringify(owned(before))!==JSON.stringify(owned(s)))return undefined;
 const quiet=quietPeriod(before,actorId,s.time-before.time);
 if(quiet.reason||quiet.boundary)return undefined;
 // Credit only intervals actually checked by this scheduler. A changed
 // actor, goal, target, native plan or a gap in observation breaks continuity.
 const routine=a.agency.routine,{pending,...base}=routine;
 const actor={...a,agency:{...a.agency,routine:base}};
 // A brief interval handled by the ordinary scheduler can lead directly
 // into a longer wait. Preserve the same checked request across both.
 const signature=fightingLesson(s,goal,p.t)?calendarQuote(s,goal,q,p):
  hash([actor,goal,q.intent,q.targetId,{...plan(p),a:undefined},owned(s),...(other?[other]:[])]);
 const earliest=!slot&&pending?.through===before.time&&pending.signature===signature?pending.startedAt:availableFrom;
 // Cooperative slots are allocated forward within the elapsed window.
 // Effects still settle on the authoritative current clock, never backdated.
 const start=s.time-p.action.seconds;
 if(start<earliest){
  if(earliest<s.time)deferred?.set(actorId,{startedAt:earliest,through:s.time,signature,nextAt:routine.nextAt});
  return null;
 }
 if(participant&&occupied)return {parallelStart:earliest,parallelEnd:earliest+p.action.seconds,participant};
 // Only private, stable study can expand inside this checked interval.
 // Never multiply a lesson, a shared draw or a previous turn's credit.
 return {parallelStart:start,...(pure&&key&&!draw&&!participant?{trainingFrom:availableFrom}:{})};
}
// If independent healers share a ward, give the next decision to the
// clinician with the most urgent feasible admission. Keep unrelated actors
// in their original positions. The healer still chooses their own action.
function orderWardStaff(s,ids,principal){
 const wards=new Map();
 for(let index=0;index<ids.length;index++){
  const id=ids[index],a=s.actors[id];
  if(!attendingClinics(s,id).some(([,t])=>t.healthCare.clinic.ward&&t.location===a.location))continue;
  const n=a.agency;
  if(n.militaryStrategy||n.personality.compassion+n.personality.diligence<100)continue;
  const step=clinicSteps(s,id,principal).find(x=>x.intent==='treat'&&willingClinician(n,x.patient));
  if(!step)continue;
  const c=s.targets[step.clinic].healthCare,room=c.clinic.ward;
  if(!room||!c.medicine.institution)continue;
  const key=JSON.stringify([a.location,c.medicine.institution,room]);
  if(!wards.has(key))wards.set(key,[]);
  const h=s.actors[step.patient].living.health;
  wards.get(key).push({index,id,urgency:step.urgency,latestStart:step.expiresAt-step.seconds,
   fraction:h.hp/h.maxHp,since:step.expiresAt-c.consentWindow});
 }
 for(const rows of wards.values()){
  if(rows.length<2)continue;
  const ordered=[...rows].sort(triageOrder);
  rows.forEach((x,i)=>{ids[x.index]=ordered[i].id;});
 }
}
function scheduledNpc(s,principal,{focusActor,completeBy,parallelBefore,parallelFocus,deferred,occupied,encounterOnly=false}={}){
 const focus=s.actors[focusActor],companions=focus?new Set(partyAgreements(s,focusActor).filter(p=>p.leader===focusActor).map(p=>p.companion)):null;
 // A companion separated by a witnessed departure is still relevant.
 // Do not move anyone, override willingness or bypass due/feasibility.
 const relevance=id=>!focus?0:companions.has(id)?2:s.actors[id].location===focus.location?1:0;
 // Scene priority is a bounded preference in the existing due order.
 // With a one-turn budget, sufficiently overdue distant actors must still
 // be able to act. No new queue, saved cursor or extra elapsed time.
 const dueOrder=id=>Math.min(s.time,s.actors[id].agency.routine.nextAt)-300*relevance(id);
 const replies=new Map();
 const ready=id=>{
  if(due(s.actors[id],s.time))return true;
  const reply=urgentResponse(s,id);
  if(reply)replies.set(id,reply);
  return !!reply;
 };
 const ids=Object.keys(s.actors).filter(id=>authorized(s,principal,id)&&!absentBody(s.actors[id])&&!s.actors[id].possession&&s.actors[id].agency?.routine&&populationAdult(s,id)&&ready(id)&&(!encounterOnly||focus&&s.actors[id].location===focus.location)).sort((a,b)=>dueOrder(a)-dueOrder(b)||relevance(b)-relevance(a)||(a<b?-1:a>b?1:0));
 orderWardStaff(s,ids,principal);
 let requestId=`routine-${s.revision}`,i=0;
 while(Object.hasOwn(s.history,requestId))requestId=`routine-${s.revision}-${++i}`;
 for(const actorId of ids){
  if(occupied?.get(actorId)?.encounter||occupied?.get(actorId)?.practice||occupied?.get(actorId)?.calendar)continue;
  const q={requestId,campaignId:s.campaignId,expectedRevision:s.revision,actorId,intent:'npc-turn',targetId:actorId,rulesVersion:s.rulesVersion};
  const reply=replies.get(actorId);
  const selected=selectNpc(s,q,principal,reply);
  if(reply&&!reply(selected))continue;
  // Do not change the NPC's chosen goal to fit an artificial time budget.
  // A goal that cannot finish before the boundary stays due for later play.
  if(selected){
   // During an actual player combat exchange, preserve the chosen NPC
   // response rather than substitute an unrelated serial world task.
   if(encounterOnly&&!selected.planned.combat&&selected.goal.source!=='combat'&&selected.goal.tactic!=='retreat'&&selected.goal.tactic!=='pursuit'&&!aftermathCare(s,actorId,selected,focusActor)){
    // A lawful handover completes the focused capture. The planner has
    // already checked authority, sentence, location and remaining hold.
    if(s.justiceActions?.[selected.q.targetId]?.kind!=='admit-custody'||activeControl(s,actorId)?.victim!==focusActor)continue;
   }
   const encounter=parallelEncounter(s,parallelBefore,parallelFocus,actorId,selected,occupied,deferred);
   if(encounter===null)continue;
   if(encounter!==undefined)return {q,selected,parallelStart:encounter.start,encounter:encounter.encounter};
   const slot=parallelRoutine(s,parallelBefore,parallelFocus,actorId,selected,deferred,occupied);
   if(slot===null)continue;
   if(slot!==undefined)return {q,selected,...slot};
   if(parallelBefore&&(selected.planned.profession?.p.supportFor||selected.planned.enterprise))continue;
   if(completeBy!==undefined&&s.time>=completeBy&&parallelBefore)continue;
   // A long chosen action must not block all other due actors. Keep it
   // unchanged and due, then look for a different actor whose own choice
   // actually fits. Never substitute a lower-ranked goal for this actor.
   if(completeBy!==undefined&&selected.planned.action.seconds>completeBy-s.time)continue;
   return {q,selected};
  }
 }
 return null;
}
// Keep the read-only scheduler API for other hosts. In ordinary gameplay,
// selection and resolution happen synchronously against the same state:
// reuse the chosen plan, not a second full-world scan or validation. The
// private resolver still checks the exact request, ownership and revision.
export function nextNpcTurn(s,principal,options){return scheduledNpc(checkState(s,true),principal,options)?.q??null;}
export function resolveScheduledNpcTurn(s,principal,options){
 const next=scheduledNpc(checkState(s,true),principal,options);
 if(!next)return null;
 // In explicitly coarse gameplay a chosen growth exercise may occupy one
 // ordinary routine interval as a sustained session. Do not select a new
 // motive, skip routine cooldowns, or assume repeatable external effects.
 const selected=next.selected,a=s.actors[next.q.actorId],{goal,planned}=selected;
 const remoteStudy=next.trainingFrom!==undefined;
 if((next.parallelStart===undefined||remoteStudy)&&options?.calendarPassage>3600&&uint(options.completeBy)&&!selected.traveling&&!selected.creationState&&goal.motive==='growth'&&(goal.repeat&&!goal.source||goal.source==='native-development')&&!goal.cooldown){
  // Parallel study uses the already checked quiet interval. Preparing it
  // against the next interval would borrow time from future player actions.
  const base=remoteStudy?options.parallelBefore:s;
  let span=Math.min(options.calendarPassage,a.agency.routine.interval,remoteStudy?s.time-next.trainingFrom:options.completeBy-s.time);
  if(!remoteStudy&&span>planned.action.seconds&&s.actors[options.calendarActor]){
   const playerWindow=quietPeriod(s,options.calendarActor,span);
   span=playerWindow.reason?0:Math.min(span,playerWindow.seconds);
  }
  const sessions=readinessSessions(base,selected.q,goal,planned,Math.floor(span/planned.action.seconds)),request={...selected.q,inputs:{sustainedSessions:sessions}};
  if(validSustained(request)){
   const extended=sustainPrepared(base,request,planned,base.time+span,true,0,remoteStudy?s.time-span:base.time);
   if(!extended.reason&&extended.action.sustained.sessions>1&&routineFits(a,goal,remoteStudy?s.time:s.time+extended.action.seconds,false)){
    selected.planned=extended;
    // Price and record one interval. A reserve or proof can end
    // practice early, leaving the rest of the window for recovery.
    if(remoteStudy){
     next.parallelStart=s.time-span;
     next.parallelEnd=next.parallelStart+extended.action.seconds;
    }
   }
  }
 }
 // The ordinary control planner prepares a new deadline from its start
 // clock. Concurrent contact settles now, not one further action later.
 if(next.parallelStart!==undefined&&planned.combat?.kind==='control'&&planned.combat.until!==undefined)selected.planned={...planned,combat:{...planned.combat,until:planned.combat.until-planned.action.seconds}};
 const out=resolveAction(s,next.q,principal,next.parallelStart===undefined&&!!(planned.care?.fieldAid||planned.travel?.evacuation||personalDefender(s,next.q.actorId)),selected,true,undefined,next.parallelStart,next.parallelEnd);
 if(next.encounter&&out.result.status==='committed')for(const id of next.encounter){
  options.occupied.set(id,{encounter:true,through:out.state.time,actor:out.state.actors[id]});
  options.deferred?.delete(id);
 }
 if(next.participant&&out.result.status==='committed'){
  options.occupied.set(next.participant,{through:next.parallelEnd,actor:out.state.actors[next.participant]});
  options.deferred?.delete(next.participant);
 }
 if(options?.occupied&&next.parallelStart!==undefined&&out.result.success&&out.result.movement&&out.result.departure){
  const r=out.result;
  options.occupied.set(next.q.actorId,{through:r.concurrent.completedAt,actor:out.state.actors[next.q.actorId],departure:{targetId:r.departure.targetId,revision:r.revision,startedAt:r.concurrent.startedAt}});
 }
 return out;
}
function parseCampaign(text,id,current,reading=false){
 const state=JSON.parse(text.replace(/^\uFEFF/,'')),read=checkState(state,reading);
 if(state.campaignId!==id)throw Error('campaign mismatch');
 const reason=current&&currentRulesReason(state);
 if(reason)throw Error(reason);
 return {state,read};
}
// Historical JSON remains inspectable for recovery only. Live transports
// always use the current decoder. Neither operation rewrites the source.
export function decode(text,id){return parseCampaign(text,id,false).state;}
export function decodeCurrent(text,id){return parseCampaign(text,id,true).state;}

export function eligibleGameplay(s,q,principal){
 return q&&typeof q==='object'&&Object.hasOwn(s.actors,q.actorId)&&(q.inputs?.npcDecision!==undefined?contextualDialogue(s,q,principal):s.actors[q.actorId].controller===principal)&&!s.actors[q.actorId].agency&&!['gm-register','gm-reveal','gm-populate','gm-expand','npc-turn'].includes(q.intent);
}
// Bind the trusted gameplay planner once. Only its first action can reuse the
// check of the opening state. The resolver cannot be retained, redirected at
// another actor or used for a second step. Subsequent states are checked anew.
export function createGameplayOperations(play,localResult){
 function opening(s,q,principal,options){
  if(s.campaignId!==q.campaignId)throw Error('campaign mismatch');
  let available=true;
  function first(completeBy){
   if(!available)throw Error('opening already closed');
   available=false;
   if(completeBy!==undefined&&!uint(completeBy))throw Error('invalid time ceiling');
   return resolveAction(s,q,principal,true,undefined,true,completeBy,undefined,undefined,false,false,undefined,undefined,options.worldTurns>0);
  }
  try{return play(s,q,principal,options,first);}
  finally{available=false;}
 }
 return {
  inMemory(s,q,principal,options){
   validate(s);
   return localResult(s,q,principal,opening(s,q,principal,options));
  },
  locked(path,q,principal,options,actorScope){
   return lockedTransaction(path,q,principal,undefined,s=>{
    // The host selects the root. Check its link on the same locked revision
    // as the action, including a replay of an already committed request.
    if(actorScope!==undefined&&!continuityActorAllowed(s,actorScope,q.actorId,principal))
     throw Object.assign(Error('host-scope'),{code:'HOST_SCOPE'});
    return localResult(s,q,principal,opening(s,q,principal,options));
   });
  },
  snapshot(text,q,principal,options){
   const s=decodeCurrent(text,q.campaignId);
   return {before:s,out:opening(s,q,principal,options)};
  }
 };
}

// Linux flock locks an open file description. Descriptor 3 in the short
// helper and fd here refer to the same description. The parent holds the
// guard until the synchronous transaction (including directory sync) ends.
// Competes with the same .guard used by standalone transaction workers.
export function withTransactionLock(path,operation){
 const fd=openSync(path+'.guard','a',0o600);
 try{
  const lock=spawnSync('flock',['-n','-E','75','3'],{stdio:['ignore','ignore','pipe',fd],encoding:'utf8'});
  if(lock.error)throw lock.error;
  if(lock.status===75)throw Object.assign(Error('transaction busy'),{code:'EEXIST'});
  if(lock.status!==0)throw Object.assign(Error(lock.stderr||'lock failed'),{code:'TRANSACTION_FAILED'});
  return operation();
 }finally{closeSync(fd);}
}
// Compatibility entry for callers that explicitly run an isolated worker.
export function transact(path,q,principal,options) {
 const worker=new URL('./transaction-worker.mjs',import.meta.url);
 const r=spawnSync('flock',['-n','-E','75',path+'.guard',process.execPath,worker.pathname,path],{input:JSON.stringify({q,principal,options}),encoding:'utf8',maxBuffer:16*1024*1024});
 if(r.status===75)throw Object.assign(Error('transaction busy'),{code:'EEXIST'});
 if(r.error) throw r.error;
 if(r.status!==0) throw Object.assign(Error(r.stderr||'transaction interrupted'),{code:'TRANSACTION_FAILED'});
 return JSON.parse(r.stdout);
}
export function lockedTransaction(path,q,principal,checkpoint=()=>{},operation=resolveCurrent) {
 const tmp=path+'.tmp';
 {
  const s=JSON.parse(readFileSync(path,'utf8'));validate(s);
  // The existing publication owner is always current-only. A caller
  // cannot choose a historical resolver or disable this restriction.
  const obsolete=currentRulesReason(s);
  if(obsolete)return {status:'rejected',reason:obsolete};
  const out=operation===resolveCurrent?withParsedHistory(s,()=>currentAction(s,q,principal,true)):operation(s,q,principal);
  const invalid=currentRulesReason(out.state);
  if(invalid)return {status:'rejected',reason:invalid};
  if(out.state!==s){
   const f=openSync(tmp,'w',0o600);
   try{writeFileSync(f,JSON.stringify(out.state));fsyncSync(f);}finally{closeSync(f);}
   checkpoint("before-rename");
   renameSync(tmp,path);
   const dir=openSync(dirname(path),'r');try{fsyncSync(dir);}finally{closeSync(dir);}
   checkpoint("after-sync");
  }
  return out.result;
 }
}
function authorized(s,principal,actorId) {
 return validId(principal) && Object.hasOwn(s.actors,actorId) && s.actors[actorId].controller===principal;
}
// Public, local ordinary opportunities for the narrator. The same planner
// checks all costs, access, stock, credentials and knowledge; no roll or
// reservations. Specialised actions retain their existing inspectors.
export function inspectLocalActions(s,actorId,principal){
 return inspectLocalActionsPrepared(checkState(s,true),actorId,principal);
}
function inspectLocalActionsPrepared(s,actorId,principal,preview){

 const npc=gmNativePractitioner(s,actorId,principal);
 if(!npc&&(!authorized(s,principal,actorId)||s.actors[actorId].agency))throw Error('unauthorized');
 const a=s.actors[actorId],options=[];
 for(const x of preview?(preview.clinicOptions??[]):clinicSteps(s,actorId,principal)){
  const item=s.goods.items[x.medicine??x.item].name;
  const name=(x.intent==='treat'?'Administer ':x.intent==='craft'?'Prepare ':x.intent==='buy'?'Buy ':'Gather ')+item+' for '+disclosedName(s,actorId,x.patient);
  options.push({...x,name,kind:'clinic'});
 }
 for(const {institution,option:x} of preview?(preview.medicalSupply??[]):medicalSupply(s,actorId,principal)){
  if(!x||options.some(y=>y.targetId===x.targetId&&y.intent===x.intent))continue;
  const name=({buy:'Buy ',gather:'Gather ',craft:'Prepare '})[x.intent]+s.goods.items[x.item].name+' for the dispensary';
  options.push({...x,name,institution,kind:'medical-supply'});
 }
 for(const x of preview?(preview.fieldAidOptions??[]):fieldAidOptions(s,actorId,principal)){
  const name='Use '+s.goods.items[x.medicine].name+' for '+disclosedName(s,actorId,x.patient);
  options.push({...x,name,kind:'field-aid',mana:0,stamina:x.expenditure.find(v=>v.resource==='stamina')?.amount??0});
 }
 for(const x of preview?(preview.evacuationOptions??[]):evacuationOptions(s,actorId,principal)){
  const name='Carry '+disclosedName(s,actorId,x.evacuation.patient)+(x.mount?' on '+disclosedName(s,actorId,x.mount.beast):'')+' to '+(s.world?.entities?.[x.to]?.name??x.to);
  options.push({...x,name,kind:'evacuation',mana:x.expenditure.find(v=>v.resource==='mana')?.amount??0,stamina:x.expenditure.find(v=>v.resource==='stamina')?.amount??0});
 }
 if(!npc&&a.combatHold){
  const hold=activeControl(s,actorId);
  if(hold?.role==='held'&&hold.acceptedSurrender&&!exposedInterval(s,actorId,s.time+1)){
   const stay={intent:'wait',targetId:'wait-1'},p=planAction(s,{actorId,...stay},principal);
   if(!p.reason)options.push({...stay,kind:'remain-in-custody',name:'Remain still',seconds:p.action.seconds,mana:0});
  }
 }
 if(npc||s.seedInfluence)for(const [body,person] of Object.entries(s.actors)){
  if(person.possession?.director!==actorId)continue;
  const {offer}=person.possession;
  const seed=s.targets[offer].patronage?.kind==='offer-seed';
  if(!npc&&!seed)continue;
  const actions=seed?Object.keys(s.targets).filter(k=>seedAllows(s,body,actorId,offer,k)):
    s.targets[offer].context.manifestationLink.possession.actions;
  for(const targetId of actions){
   const plan=planAction(s,{actorId:body,targetId,intent:'attempt'},principal,undefined,{director:actorId,body,offer,seed});
   if(!plan.reason)options.push({intent:'attempt',targetId,inputs:{possession:offer},kind:'possessed-action',
    body,name:plan.t.context.description,seconds:plan.action.seconds});
  }
 }
 const disclosedSurveys=new Set(localSurveyOptions(s,actorId).map(x=>x.targetId));
 for(const [targetId,t] of Object.entries(s.targets)){
  if(Object.hasOwn(t,'secret')||t.location!==a.location||t.combat&&!t.context?.manifestation?.draw||t.opportunity&&!a.knowledge.includes(t.opportunity.knowledge))continue;
  if(t.enterprise){
   for(const inputs of businessChoices(s,t,actorId)){
    const {kind}=inputs,intent='enterprise',q={actorId,targetId,intent,inputs};
    if(prepareEnterprise(s,q,t).reason)continue;
    const plan=planAction(s,q,principal);if(plan.reason)continue;
    const {coinDelta,vendor}=plan.enterprise;
    const label=kind==='stock'?'Supply '+plan.enterprise.item+' × '+plan.enterprise.quantity:
     {found:'Found',invest:'Buy 10% stake',lend:'Lend for 14 days · 1 copper interest',claim:'Claim dividend',recapitalise:'Contribute capital'}[kind];
    options.push({targetId,intent,inputs,coinDelta,seconds:plan.action.seconds,mana:0,name:(plan.enterprise.summary??label)+(t.enterprise.personal===true?'':' · '+s.world.entities[vendor].name)});
   }
   continue;
  }
  // An outstanding personal offer belongs in the local scene too.
  // The institutional catalogue owns its disclosure, costs and terms.
  if(!npc&&(t.political&&!t.political.vacancy&&['accept-succession','reject-succession'].includes(t.political.kind)||
    t.organisation&&['accept-recruitment','decline-recruitment'].includes(t.organisation.kind))){
   const [answer]=institutionalOptions(s,actorId,(targetId,intent)=>planAction(s,{actorId,targetId,intent},principal),targetId);
   if(answer){
    const role=answer.offeredRole??s.politics?.nominations[answer.organisation]?.leadRole;
    const title=s.organisations[answer.organisation].roles[role].title;
    options.push({...answer,kind:'institution-response',title,
     name:(answer.intent.startsWith('accept-')?'Accept':'Decline')+' · '+title+' · '+answer.name});
   }
   continue;
  }
  if(t.context?.manifestationLink||localArtTask(t)){
   if(t.context.actorId!==actorId)continue;
   const plan=planAction(s,{actorId,targetId,intent:'attempt'},principal);
   if(plan.reason)continue;
   const link=plan.context.manifestationLink,motion=plan.context.linkedMotion;
   const risk=motion?{motion:{trigger:link.result.kind==='channel'?'failure':'success',from:motion.plan.combat.from,
    to:motion.plan.combat.to,...(motion.body===actorId?{manaCost:motion.plan.action.cost,staminaCost:motion.plan.exertion.cost}:{})}}:{};
   options.push({targetId,intent:'attempt',name:t.context.description,seconds:plan.action.seconds,mana:plan.action.cost,
    ...(link?{kind:'manifestation-choice',manifestationLink:{...link.result,applications:link.applications,...link.control,...(link.result.controlState?{dc:plan.action.dc}:{}),...risk}}:
     {kind:t.context.manifestation.growth?'manifestation-growth':'manifestation-working',...accessQuote(plan)})});
   continue;
  }
  // Local observations with an ordinary personal context are discoverable
  // without announcing their success facts or revealing native applications.
  const observation=(t.context?.actorId===actorId||t.context?.sharedSurvey===true&&!t.context.riftSurvey&&!t.context.siteSurvey)&&Object.keys(t).every(k=>['location','progress','context','physical','opportunity'].includes(k))&&Object.keys(t.context).every(k=>['actorId','description','dc','cost','seconds','uses','requiresKnowledge','minimumAttribute','successFacts','sharedSurvey','requiresCompletion'].includes(k))&&t.context.successFacts.length>0&&t.context.successFacts.some(k=>!a.knowledge.includes(k));
  const survey=disclosedSurveys.has(targetId);
  const physicalWork=t.context?.actorId===actorId&&physicalTask(t);
  const contextualTask=physicalWork||t.context?.actorId===actorId&&!!t.context.check||t.opportunity?.intent==='attempt'&&(t.context?.actorId===actorId||t.context&&(t.context.requirements||t.context.reward||t.context.requiresCompletion||t.affiliation)&&!Object.hasOwn(t.context,'actorId'));
  const cooperative=!!t.covenantUse?.method&&t.context?.actorId===actorId;
  const training=t.martialTrial?.training===true&&t.context?.actorId===actorId;
  if(t.context&&!t.context.publicNotice&&!observation&&!survey&&!contextualTask&&!cooperative&&!training)continue;
  const templeAction=templeActionDisclosed(s,actorId,t);
  let intent,name;
  if(templeAction){intent='cultivate-mysticism';name=t.mysticism.kind.replaceAll('-',' ');}
  else if(t.context?.publicNotice||observation||survey||contextualTask||cooperative||training){intent='attempt';name=t.context.description;}
  else if(t.travel){intent='move';name=s.world?.entities?.[t.travel.to]?.name??t.travel.to;}
  else if(t.profession){intent=t.profession.kind;name=careerLabel(s,targetId)??(t.profession.supportFor?'Market assistance · '+s.world.entities[t.profession.employer].name:t.profession.profession+' — '+intent);}
  else if(t.goods&&(['buy','sell','appraise'].includes(t.goods.kind)||t.goods.kind==='gather'&&t.goods.requiresKnowledge?.length)&&!t.goods.institution){intent=t.goods.kind;name=(t.goods.theft?'Unlawful taking · ':'')+(s.goods?.items?.[t.goods.item]?.name??'');}
  else if(t.organisation?.kind==='relinquish-title'){intent='relinquish-title';name='Relinquish title · '+s.world.entities[t.organisation.id].name;}
  else if(t.healthCare?.kind==='rest'){intent='rest';name='Rest';}
  // The patient's own local care only. Carried remedies are listed below,
  // and a clinician's target must not disclose another person's condition.
  else if(t.healthCare?.kind==='treat'&&(t.healthCare.patient??actorId)===actorId&&
    Object.keys(t).every(k=>['location','progress','healthCare','affiliation','opportunity'].includes(k)))intent='treat';
  else continue;
  if(npc&&!templeAction&&!physicalWork&&!(survey&&t.context.riftSurvey)&&!registeredNpcLivelihood(s,actorId,intent,t))continue;
  let plan=planAction(s,{actorId,targetId,intent},principal),inputs;
  if(npc&&plan.reason&&intent==='attempt'&&t.context?.actorId===actorId){const alternative=npcApplicationAlternative(s,actorId,targetId,principal);if(alternative){plan=alternative.planned;inputs=alternative.inputs;}}
  if(plan.reason)continue;
  if(intent==='treat'){
   const {hp,injuryId,medicine}=plan.care;
   const injury=injuryId&&a.living.health.injuries.find(x=>x.id===injuryId);
   options.push({targetId,intent,kind:'self-treatment',name:injury?'Treat '+injury.description:medicine?s.goods.items[medicine.item].name:'Treat wounds',
    seconds:plan.action.seconds,mana:plan.action.cost,hpGain:hp,uses:t.healthCare.uses,
    ...(injury?{site:injury.site}:{}),...(medicine?{medicine:{...medicine}}:{})});
   continue;
  }
  // The disclosed local offer is the one the ordinary trade planner can
  // actually fulfil. Never quote a template lot or the undiscounted base price.
  const offeredItem=t.goods?.creationSupply||t.goods?.medicineSupply?Object.keys(plan.goods.success)[0]:undefined;
  const offered=offeredItem?s.goods.items[offeredItem]:undefined,dose=t.goods?.medicineSupply&&offeredItem?craftedMedicine(s,offeredItem):null;
  const lot=offered?{item:offeredItem,quality:offered.creationRecord.quality,grade:offered.creationRecord.grade,...finishedGradeView(s,offered.creationRecord,knownAppraisals(s,actorId)),properties:structuredClone(offered.creationRecord.properties),...(offered.material?{material:structuredClone(offered.material)}:{}),...(dose?{medicine:dose}:{})}:undefined;
  options.push({targetId,intent,name:offered?.name??name,seconds:plan.action.seconds,mana:plan.action.cost,...(plan.exertion.remainder!==undefined&&plan.exertion.cost?{stamina:plan.exertion.cost}:{}),...(plan.context?.check?{check:checkPreview(plan.context.check,plan.modifier)}:{}),...(inputs?{inputs:structuredClone(inputs)}:{}),...(npc&&intent==='attempt'||templeAction?{expenditure:combatExpenditure(plan)}:{}),
   ...(templeAction?{kind:'temple-service',site:t.mysticism.site,...(t.mysticism.subject?{service:t.mysticism.subject}:{}),...(plan.mysticism?.reserve?{templeReserveCost:plan.mysticism.reserve}:{}),...(t.mysticism.kind==='deliver-temple-service'?{fee:s.mysticismServices[t.mysticism.subject].fee}: {})}:{}),
   ...(observation||survey||contextualTask?{kind:observation?'observation':survey?'survey':'contextual-task',...(t.physical?.onFailure?{hazardous:true}:{}),...(t.opportunity?{closesAt:t.opportunity.closesAt}:{}),...(t.context.requirements?{requirements:structuredClone(t.context.requirements)}:{}),...(t.context.reward?{reward:structuredClone(t.context.reward)}:{}),...(t.affiliation?{institution:t.affiliation.id}:{})}:{}),
   ...(training?{kind:'training',technique:t.martialUse.technique,application:t.martialUse.application,intensity:t.martialTrial.intensity,...(t.physical?.onFailure?{hazardous:true}:{})}:{}),
   ...(t.travel?{destination:t.travel.to,...(plan.travel?.crossing?{crossing:plan.travel.crossing}:{}),...(plan.travel?.roadSecondsSaved?{roadSecondsSaved:plan.travel.roadSecondsSaved}:{}),...(plan.travel?.inspectionSeconds?{inspectionSeconds:plan.travel.inspectionSeconds}:{}),...(plan.travel?.journey?{journey:structuredClone(plan.travel.journey)}:{})}:{}),
   ...(t.goods?{quantity:t.goods.quantity,price:plan.goods?.quotedPrice??t.goods.price,...(lot?{lot}:{})}:{}),
   ...(t.profession?{profession:t.profession.profession,wage:t.profession.wage,fee:t.profession.fee}:{}),
  });
 }
 // The GM can choose a carried book for this independent reader. Use
 // the same authority and planner as the turn, including after travel.
 // Other player-only portable actions remain outside the NPC view.
 if(npc){
  for(const item of Object.keys(s.goods?.stocks[actorId]??{})){
   const targetId='read-'+item,intent='read',q={actorId,targetId,intent};
   const t=npcPortablePreparation(s,q);
   if(!t)continue;
   const planning=s.targets[targetId]?s:{...s,targets:{...s.targets,[targetId]:t}};
   const p=planAction(planning,q,principal);
   if(p.reason||!routineFits(a,q,s.time+p.action.seconds,false))continue;
   options.push({targetId,intent,name:s.goods.items[item].name,kind:'portable-item',item,seconds:p.action.seconds,mana:p.action.cost});
  }
  return {revision:s.revision,time:s.time,options};
 }
 // Carried-item actions remain available away from the place of
 // manufacture. Preview the same exact action planner; an unregistered
 // fitting exists only in this read-only proposal until committed.
 for(const x of storageOptions(s,actorId)){const q={actorId,targetId:x.targetId,intent:x.intent,inputs:x.inputs},planning={...s,targets:{...s.targets,[x.targetId]:x.target}};const p=planAction(planning,q,principal);if(!p.reason)options.push({targetId:x.targetId,intent:x.intent,inputs:x.inputs,name:x.name,kind:'portable-item',seconds:p.action.seconds,mana:p.action.cost});}
 for(const item of fieldItemView(s,actorId).portableItems??[]){
  const targetId=item.target,intent=item.intent;
  if(options.some(x=>x.targetId===targetId&&x.intent===intent))continue;
  const fitting=Object.hasOwn(s.targets,targetId)?null:contextualFitting(s,actorId,item.item,intent)??contextualConsumption(s,actorId,item.item,intent)??(intent==='read'?contextualReading(s,actorId,item.item):null);
  if(!Object.hasOwn(s.targets,targetId)&&(!fitting||fitting.targetId!==targetId))continue;
  const planning=fitting?{...s,targets:{...s.targets,[targetId]:fitting.target}}:s;
  const plan=planAction(planning,{actorId,targetId,intent},principal);
  if(plan.reason)continue;
  options.push({targetId,intent,name:item.name,kind:'portable-item',item:item.item,seconds:plan.action.seconds,mana:plan.action.cost});
 }
 return {revision:s.revision,time:s.time,options};
}
// Explicit read-only discovery of genuinely feasible personal
// continuation actions. Never enumerate another soul's offers or
// display undiscovered secret opportunities.
export function continuityOptions(s,a,principal){
 validate(s);return continuityOptionsPrepared(s,a,principal);
}
// A perspective requires a direct link from the selected actor. Authorise
// both identities against this one immutable read, then build only the
// destination's options, facts and record. No clock or identity change.
export function gameplayPerspectiveData(s,a,principal,destination){
 s=checkState(s,true);
 if(!authorized(s,principal,a)||s.actors[a].agency)throw Error('unauthorized');
 if(!continuityLinks(s,a,principal).some(link=>link.actorId===destination))throw Error('continuity-perspective');
 return {data:gameplaySceneDataPrepared(s,destination,principal),continuity:continuityOptionsPrepared(s,destination,principal)};
}
function continuityOptionsPrepared(s,a,principal){

 if(!authorized(s,principal,a)||s.actors[a].agency)throw Error('unauthorized');
 const actor=s.actors[a],options=[];
 for(const [targetId,t] of Object.entries(s.targets)){
  if(Object.hasOwn(t,'secret'))continue;
  const p=t.estate,q={actorId:a,targetId,intent:t.ascension?.mortal===a?'ascend':'patronage'};
  if(p?.owner===a&&p.kind==='bequeath')q.intent='bequeath';
  else if(p?.beneficiary===a&&p.kind==='inherit'&&p.knowledge&&actor.knowledge.includes(p.knowledge))q.intent='inherit';
  else if(q.intent!=='ascend'&&!seaSoulAction(s,q,t))continue;
  const plan=planAction(s,q,principal);
  if(plan.reason)continue;
  options.push({targetId,intent:q.intent,kind:t.patronage?.kind??t.estate?.kind??t.ascension?.mode,...(p&&targetId.startsWith('testament-')?{counterparty:disclosedName(s,a,p.kind==='inherit'?p.owner:p.beneficiary)}:{}),seconds:plan.action.seconds,cost:plan.action.cost});
 }
 return {actorId:a,options,links:continuityLinks(s,a,principal)};
}
// Identity scope is derived from validated persistent continuity links,
// not a caller-supplied actor list or mutable session privilege.
function continuityLinks(s,a,principal){
 const links=[];
 const add=(id,kind)=>{if(authorized(s,principal,id)&&!s.actors[id].agency&&!links.some(x=>x.actorId===id))links.push({actorId:id,kind});};
 for(const [id,d] of Object.entries(s.divinities??{})){if(d.mortal===a)add(id,'divine');if(id===a&&d.mortal)add(d.mortal,'mortal');}
 for(const [id,r] of Object.entries(s.reincarnations??{})){if(id===a)add(r.body,'incarnation');if(r.body===a)add(id,'previous-incarnation');}
 return links;
}
export function continuityActorAllowed(s,root,actorId,principal){
 if(!authorized(s,principal,root)||s.actors[root].agency||!authorized(s,principal,actorId)||s.actors[actorId].agency)return false;
 const seen=new Set(),pending=[root];
 while(pending.length){
  const a=pending.pop();if(seen.has(a))continue;if(a===actorId)return true;
  seen.add(a);for(const link of continuityLinks(s,a,principal))pending.push(link.actorId);
 }
 return false;
}
// Patronage options are read-only, planner-filtered local opportunities.
// Expose the actual proposed expenditure, not another patron's reserves,
// undisclosed blessing facts or a speculative future approval.
export function inspectPatronageActions(s,actorId,principal){
 validate(s);return inspectPatronageActionsPrepared(s,actorId,principal);
}
function inspectPatronageActionsPrepared(s,actorId,principal){
if(!authorized(s,principal,actorId)||s.actors[actorId].agency)throw Error('unauthorized');
 const options=[];
 for(const [targetId,t] of Object.entries(s.targets)){
  if(!t.patronage||Object.hasOwn(t,'secret')||t.location!==s.actors[actorId].location)continue;
  const intent=patronageIntent,plan=planAction(s,{actorId,targetId,intent},principal);
  if(plan.reason)continue;
  const p=plan.patronage;
  options.push({targetId,intent,kind:p.p.kind,patron:p.p.patron,seconds:plan.action.seconds,manaCost:plan.action.cost,dpCost:p.dp,deuCost:p.deu});
 }
 return {revision:s.revision,time:s.time,options};
}
// Explicit workshop inspection for the natural gameplay host. No new action
// type, material resolver, roll, discovery or reservation is introduced.
export function inspectWorkshop(s,actorId,principal,targetId,materials){
 validate(s);if(!authorized(s,principal,actorId)||s.actors[actorId].agency)throw Error('unauthorized');
 const a=s.actors[actorId],g=s.goods,inventory=goodsView(s,actorId).inventory??[],stock=g?.stocks[actorId]??{},known=ids=>(ids??[]).every(k=>a.knowledge.includes(k));
 const options=[],reproductions=localReproductions(s,actorId);
 const made=new Set(Object.values(g?.items??{}).flatMap(i=>i.creationRecord?.maker===actorId?[i.creationRecord.design]:[]));
 for(const [id,t] of Object.entries(s.targets)){
  const p=t.goods;
  const project=p?.kind==='craft'&&g.recipes[p.recipe]?.creation?.facility?.architecture;
  if(project&&s.architecture[project.site].owner!==actorId&&!p.institution)continue;
  if((id.startsWith('original-manuscript-')||id.startsWith('original-physical-')||id.startsWith('reproduce-'))||!p||!['craft','appraise'].includes(p.kind)||p.institution&&!project||t.secret||t.location!==a.location||!p.uses||!known(p.requiresKnowledge)||!known(t.context?.requiresKnowledge)||t.context?.actorId&&t.context.actorId!==actorId||t.opportunity&&(!opportunityAvailable(s,a,t)||!opportunityIntent(t,p.kind))||t.affiliation&&prepareAffiliation(s,t,actorId)?.reason)continue;
  if(p.kind==='appraise'){
   if(!stock[p.item]||a.knowledge.includes(p.appraisal.fact))continue;
   options.push({targetId:id,intent:p.kind,name:g.items[p.item].name});
  }else{
   const r=g.recipes[p.recipe];if(!known(r.creation?.knowledge))continue;
   const kind=g.items[Object.keys(r.outputs)[0]].kind;
   const method=r.creation?.manuscript?'manuscript':physicalMethod(r.creation,kind)?'physical':undefined;
   options.push({targetId:id,intent:p.kind,name:Object.keys(r.outputs).map(k=>g.items[k].name).join(' / '),
    ...(method?{creation:{kind,method,demonstrated:made.has(p.recipe)}}:{})});
  }
 }
 for(const x of reproductions)options.push({targetId:x.targetId,intent:'craft',name:g.items[x.id].name,inputs:x.inputs});
 const plots=architectureView(s,actorId,key=>!planAction(s,{actorId,targetId:key,intent:'craft'},principal).reason);
 const header={revision:s.revision,time:s.time,...(plots.length?{architecture:plots}:{})};
 if(targetId===undefined){
  // Only the author's own completed personal works can supply a reprint.
  // Keep the reference after a sale. Readers receive no private draft list.
  const supplies=inventory.flatMap(({item,name,quantity})=>{
   const leaves=writingCapacity(s,actorId,item);
   return leaves?[{item,name,quantity,leaves}]:[];
  });
  const works=[];
  for(const designId of made){
   const b=g.recipes[designId].creation.manuscript;
   if(!b?.stationery||!known(['fact-'+designId,...b.facts]))continue;
   const design={name:g.items[designId].name,stationery:b.stationery,sections:structuredClone(b.sections),...(b.parent?{parent:b.parent}:{})};
   works.push({designId,edition:b.edition??1,design});
  }
  return {...header,options,...(works.length||supplies.length?{writing:{supplies,works}}:{})};
 }
 const option=options.find(x=>x.targetId===targetId);
 if(!option)return {...header,ready:false,reason:'workshop-access'};
 const reproduction=reproductions.find(x=>x.targetId===targetId),copy=reproduction&&reproductionPlan(s,actorId,reproduction.inputs.reproduceDesign);if(reproduction&&!copy)return {...header,ready:false,reason:'design-reproduction'};
 const planning=copy?.state??s,p=planning.targets[targetId].goods,r=g.recipes[p.recipe];
 if(materials!==undefined&&(p.kind!=='craft'||!record(materials)||!Object.keys(materials).length||Object.keys(materials).length>32||Object.entries(materials).some(([k,v])=>!validId(k)||!validId(v)||!Object.hasOwn(stock,v)||!stock[v])))return {...header,ready:false,reason:'material-selection'};
 // All local designs use the same known, owned-lot allocator as original
 // designs and autonomous workers. Keep explicitly selected components.
 if(Object.entries(r?.creation?.alternatives??{}).some(([slot,rule])=>(Object.hasOwn(rule,'unit')||rule.component===true)&&!Object.hasOwn(materials??{},slot))){
  const selected=chooseNpcCreationMaterials(planning,r,actorId,actorId,{fixed:materials??{}});
  if(selected!==null)materials={...(materials??{}),...selected};
 }
 const data={...reproduction?.inputs,...(materials===undefined?{}:{materials:structuredClone(materials)})},inputs=Object.keys(data).length?{inputs:data}:{};
 const q={actorId,targetId,intent:option.intent,...inputs};
 const plan=planAction(planning,q,principal);
 const design=r?{slots:Object.entries(r.inputs).map(([slot,quantity])=>({slot,quantity,...(r.creation?.alternatives?.[slot]?{requirements:structuredClone(r.creation.alternatives[slot])}:{name:g.items[slot]?.name})})),tools:Object.entries(r.tools).map(([item,quantity])=>({item,name:g.items[item].name,quantity})),...(r.creation?{profession:r.creation.profession,skills:[...r.creation.skills]}:{})}:undefined;
 return {...header,...option,...inputs,...(design?{design,materials:inventory.filter(x=>x.material).map(({item,name,quantity,material})=>({item,name,quantity,material}))}:{}),ready:!plan.reason,...(plan.reason?{reason:plan.reason}:{seconds:plan.action.seconds,mana:plan.action.cost,...(r?.creation?designGrade(planning,actorId,p.recipe):{}),...workshopNativeQuote(planning,r,plan)})};
}
export function inspectOrganisationAction(s,actorId,principal,targetId,intent,inputs){
 validate(s);if(!authorized(s,principal,actorId)||s.actors[actorId].agency)throw Error('unauthorized');
 const t=s.targets[targetId],p=t?.organisation,actor=s.actors[actorId];
 if(!p||p.kind!==intent||t.secret||t.location!==actor.location||!(p.kind==='found'?actor.knowledge.includes(p.founding.knowledge):p.variable&&ownOrganisationMember(s,p.id,actorId)))return {ready:false,reason:'organisation-access'};
 const plan=planAction(s,{actorId,targetId,intent,inputs},principal);
 return plan.reason?{ready:false,reason:plan.reason}:{ready:true,revision:s.revision,targetId,intent,inputs:structuredClone(inputs),seconds:plan.action.seconds,mana:plan.action.cost,...(plan.organisation.founding?{capital:plan.organisation.founding.capital,fee:p.founding.fee}:{})};
}
function ownOrganisationMember(s,id,a){return Object.hasOwn(s.organisations[id].members,a);}
export function inspectCivicOrders(s,actorId,principal){
 validate(s);return inspectCivicOrdersPrepared(s,actorId,principal);
}
function inspectCivicOrdersPrepared(s,actorId,principal){
 if(!authorized(s,principal,actorId))throw Error('unauthorized');
 const plan=(targetId,intent)=>planAction(s,{actorId,targetId,intent},principal);
 // Command orders are authored to the actual commander, not a public
 // catalogue of enemy intentions. The ordinary planner checks authority,
 // location, resources, diplomacy, chronology and all native restrictions.
 const actor=s.actors[actorId],militaryOptions=Object.entries(s.targets).flatMap(([targetId,t])=>{
  const p=t.warfare;
  if(!p||t.context?.actorId!==actorId||t.location!==actor.location||Object.hasOwn(t,'secret'))return [];
  const order=plan(targetId,'attempt');if(order.reason)return [];
  const {travel}=order;
  return {targetId,intent:'attempt',kind:p.kind,description:t.context.description,seconds:order.action.seconds,...(travel?.crossing?{crossing:travel.crossing}:{}),...(travel?.inspectionSeconds?{inspectionSeconds:travel.inspectionSeconds}:{}),...(p.campaign?{campaign:p.campaign}:{}),...(p.unit?{unit:p.unit}:{}),...(p.count!==undefined?{count:p.count}:{}),...(p.amount!==undefined?{amount:p.amount}:{}),...(p.coins!==undefined?{coins:p.coins}:{})};
 });
 const judicialOptions=justiceOptions(s,actorId,q=>!Object.hasOwn(s.targets[q.targetId],'secret')&&!planAction(s,q,principal).reason);
 return {revision:s.revision,time:s.time,settlements:civilianView(s,actorId),options:civicOptions(s,actorId,targetId=>!Object.hasOwn(s.targets[targetId],'secret')&&!plan(targetId,'attempt').reason),institutionalOptions:institutionalOptions(s,actorId,plan),militaryOptions,judicialOptions,...organisationAdministration(s,actorId)};
}
function nonemptyView(key,rows){return rows.length?{[key]:rows}:{};}
function personalMethodView(s,a,system){
 const field=system==='soul'?'soulAccess':system==='dimensional'?'dimensionalUse':'transmutationUse',prefix=system==='soul'?'original-soul-':system==='dimensional'?'original-spatial-':'original-genesis-';
 return Object.entries(s.targets).filter(([id,t])=>id.startsWith(prefix)&&id.endsWith('-prove')&&t[field]?.personal===a).map(([id,t])=>{const method=id.slice(0,-6),proved=system==='soul'?soulMethodProven(s,a,method):system==='dimensional'?spatialMethodProven(s,a,method):genesisMethodProven(s,a,method),uses=new Set(Object.values(s.history).filter(x=>x.result?.success&&x.result.personalExpression?.actorId===a&&x.result.personalExpression.method===method&&x.result.personalExpression.practical).map(x=>x.result.personalExpression.targetId));const parent=s.world.entities[method].links.find(x=>x.kind==='entity'&&x.id.startsWith(prefix))?.id,evolved=!!parent&&(system==='soul'?soulSignatureEvolution(s,a,parent,t[field].focus,t[field].form):system==='dimensional'?spatialSignatureEvolution(s,a,parent,t[field].application,t[field].routing):signatureParent(s,a,parent,field,t[field].application==='cellular'?'perceive':t[field].application==='metamorphic'?'cellular':null));return {id:method,name:s.world.entities[method].name,stage:proved?(evolved?'Evolved':'Emerging'):'Foundation',...(evolved?{evolvesFrom:parent}:{}),...(system==='soul'?{facets:[...t[field].focus],...(t[field].form?{presence:t[field].form}:{})}:system==='dimensional'?{routing:[...t[field].routing],application:t[field].application}:{coupling:{...t[field].coupling},application:t[field].application}),practicalUses:uses.size};});
}
// A hold or a direct surrender identifies the other participant even
// when no ordinary combat target has been disclosed. Offer choices only
// for this live contact, using the same composition and paid action as play.
function controlResponses(s,a,principal,encounter,options){
 const hold=encounter.combatHold,offers=encounter.combatSurrenderOffers??[];
 const offer=(opponent,mode,description)=>{
  if(options.some(x=>x.ready&&x.kind==='control'&&x.mode===mode&&
   (x.inputs?.composition?.control?.opponent??s.targets[x.targetId]?.combat?.opponent)===opponent))return;
  const composition={control:{opponent,mode}},x=composeCombat(s,a,composition);
  if(!x)return;
  const quote=previewComposedAction(s,a,principal,composition,x);
  if(quote.ready)options.push({...quote,kind:'control',mode,description});
 };
 if(hold?.role==='held'){
  offer(hold.opponent,'escape','Try to break free');
  offer(hold.opponent,'surrender','Offer surrender');
 }
 for(const {opponent,until} of offers){
  if(until>=s.time+controlProfile('capture').seconds)offer(opponent,'capture','Accept surrender and restrain');
  offer(opponent,'spare','Accept surrender and let them go');
 }
 if(hold?.role==='holder'){
  offer(hold.opponent,'release','Release the hold');
  if(hold.phase==='bound')return;
  offer(hold.opponent,'maintain','Maintain the hold');
  if(hold.phase==='pinned')offer(hold.opponent,'capture','Attempt capture');
  else if(!hold.phase||hold.phase==='grappled')offer(hold.opponent,'pin','Try to pin');
 }
}
export function view(s,actorId,principal){
 return viewPrepared(checkState(s,true),actorId,principal);
}
function viewPrepared(s,actorId,principal){

 if(!authorized(s,principal,actorId)) throw Error('unauthorized');
 const a=s.actors[actorId];
 const breath=!a.agency?contextualBreathing(s,actorId):null;
 const combatState=breath&&!s.targets[breath.id]?{...s,targets:{...s.targets,[breath.id]:breath.target}}:s;
 const options=combatCatalogue(combatState,actorId,targetId=>planAction(combatState,{actorId,targetId,intent:'attempt'},principal));
 const encounter=a.living?{...combatView(s,actorId),...openingView(s,actorId)}:{};
 if(!a.agency&&(encounter.combatHold||encounter.combatSurrenderOffers))controlResponses(s,actorId,principal,encounter,options);
 const personalRecovery=!a.agency?Object.fromEntries(Object.entries(contextualTraining(s,actorId)).filter(([,x])=>recoveryDefinition(s,actorId,x.target)).map(([id,x])=>[id,x.target])):{};
 const recoveryState=Object.keys(personalRecovery).length?{...s,targets:{...s.targets,...personalRecovery}}:s;
 const recoveryOptions=recoveryCatalogue(recoveryState,actorId,(targetId,intent)=>planAction(recoveryState,{actorId,targetId,intent},principal));
 const genesisRestoration=genesisRestorationOptions(s,actorId,(targetId,intent)=>planAction(s,{actorId,targetId,intent},principal));
 const durability=intrinsicDurability(s,actorId),body=embodiedCapability(s,actorId);
 const inheritanceTraining=inheritanceTrainingView(s,actorId,(targetId,intent)=>planAction(s,{actorId,targetId,intent},principal));
 // Known frontier sites are not necessarily executable right now. Apply
 // the same planner used by the ordinary host to disclosed candidates,
 // retaining a known passage's unavailable status without exposing new facts.
 const explorationReason=(targetId,intent)=>planAction(s,{actorId,targetId,intent},principal).reason;
 const localSurveys=localSurveyOptions(s,actorId).filter(x=>!explorationReason(x.targetId,'attempt'));
 const passages=localPassageOptions(s,actorId).map(x=>{const reason=x.reason??explorationReason(x.targetId,'move');return reason?{...x,available:false,reason}:x;});
 const frontier=frontierOptions(s,actorId).filter(x=>!explorationReason(x.targetId,x.intent));
 const restricted=restrictedTitle(s,actorId);
 const manifestationGroups=restricted?[]:personalManifestations(s,actorId);
 const personalArts=restricted?[]:s.embodiedAscension?manifestationForms(manifestationGroups).filter(x=>x.foundation.form==='personal'):authoredArts(s,actorId);
 const control=a.possession,knownGrades=knownAppraisals(s,actorId);
 // Unidentified presences stay in the GM's scene context until the
 // observer investigates. Do not expose names or affiliations by proximity.
 const encounters=otherworldEncounters(s,actorId).filter(x=>x.fact||s.otherworld?.[actorId]?.accords?.[x.other]);
 const architecture=architectureView(s,actorId,key=>!planAction(s,{actorId,targetId:key,intent:'craft'},principal).reason);
 return {revision:s.revision,time:s.time,...(architecture.length?{architecture}:{}),...(encounters.length?{encounters}:{}),...giftStatus(s,actorId),...knownWorkGrades(s,actorId,knownGrades),...(control?{bodyControl:{name:s.targets[control.offer].patronage?.kind==='offer-seed'?'Divine seed':s.targets[control.offer].context.description,remaining:control.until-s.time}}:{}),...(manifestationGroups.length?{manifestationGroups}:{}),...(personalArts.length?{personalArts}:{}),...(body.system?{embodiedCapability:body}:{}),...(genesisRestoration.length?{genesisRestoration}:{}),...(inheritanceTraining.length?{inheritanceTraining}:{}),...(options.length?{combatOptions:options}:{}),...(recoveryOptions.length?{combatRecoveryOptions:recoveryOptions}:{}),...(durability.kinetic||durability.spiritual||durability.magical?{intrinsicDurability:durability}:{}),mana:a.mana,knowledge:[...a.knowledge],...(Object.hasOwn(a,"living")?{living:livingView(a.living,s),location:a.location,...careerView(s,actorId),...ordinarySkillView(s,actorId),...fightingStyleView(s,actorId),...skillRecognitionView(s,actorId),...audienceReputationView(s,actorId),...publishedRegisters(s,actorId),...assessmentView(s,actorId),...arenaView(s,actorId,targetId=>!planAction(s,{actorId,targetId,intent:'attempt'},principal).reason),...sponsorshipView(s,actorId),...circleView(s,actorId),...circleContestView(s,actorId),...goodsView(s,actorId,knownGrades),...fieldItemView(s,actorId),...organisationView(s,actorId),...politicsView(s,actorId),...justiceView(s,actorId),justiceOptions:justiceOptions(s,actorId,q=>!planAction(s,q,principal).reason),...eventView(s,actorId),...settlementView(s,actorId),...evolutionView(s,actorId),...instinctView(s,actorId),...fieldGuideView(s,actorId),...creatureTerritoryView(s,actorId),...dialogueView(s,actorId),...warfareView(s,actorId),...familyView(s,actorId),...lifecycleView(s,actorId),...divineView(s,actorId),...backgroundView(s,actorId),...immersionView(s,actorId),...martialView(s,actorId),...inheritanceView(s,actorId),...soulView(s,actorId),...nonemptyView('personalSoulExpressions',personalMethodView(s,actorId,'soul')),...arcaneView(s,actorId),...runicView(s,actorId),...dimensionalView(s,actorId),...nonemptyView('personalSpatialExpressions',personalMethodView(s,actorId,'dimensional')),...gateView(s,actorId),...transmutationView(s,actorId),...nonemptyView('personalGenesisExpressions',personalMethodView(s,actorId,'transmutation')),knownRealms:realmAtlasView(s,actorId),...nonemptyView('knownRifts',riftAtlasView(s,actorId)),...nonemptyView('researchOptions',currentResearchOptions(s,actorId,principal)),...nonemptyView('localSurveys',localSurveys),...nonemptyView('localPassages',passages),...nonemptyView('evacuationOptions',evacuationOptions(s,actorId,principal)),...nonemptyView('fieldAidOptions',fieldAidOptions(s,actorId,principal)),...clinicalView(s,actorId,principal),...nonemptyView('medicalSupply',medicalSupply(s,actorId,principal)),...nonemptyView('journeyOptions',journeyOptions(s,actorId,targetId=>explorationReason(targetId,'move'))),...nonemptyView('localNaturalRoutes',localNaturalRoutes(s,actorId,q=>!planAction(s,q,principal).reason)),...nonemptyView('frontierOptions',frontier),...nonemptyView('frontierEncounters',frontierEncounters(s,actorId)),...covenantView(s,actorId),...mysticismView(s,actorId),...godhoodView(s,actorId),...patronageView(s,actorId),...encounter,...nonemptyView('architectureWounds',architectureWoundView(s,actorId))}:{})};
}

 // One validated read for the gameplay host. The component inspectors keep
 // their existing authorization and knowledge checks, while direct public
 // calls still validate independently. No state or planning result is cached
 // between reads, and no caller can request an unvalidated projection.
export function gameplaySceneData(s,actorId,principal,options){
 return gameplaySceneDataPrepared(checkState(s,true),actorId,principal,options);
}
function gameplaySceneDataPrepared(s,actorId,principal,{local=false,scene,compositions}={}){
 if(local&&(!authorized(s,principal,actorId)||s.actors[actorId].agency))throw Error('unauthorized');
 const data={view:viewPrepared(s,actorId,principal),world:registryView(s,principal,actorId)};
 if(local){
  data.local=inspectLocalActionsPrepared(s,actorId,principal,data.view);
  if(scene==='training'||scene==='combat'){
   const ancestry=ancestralDevelopment(s,actorId).options
    .filter(x=>scene==='training'||['invoke','beastify','recede'].includes(x.kind))
    .map(({kind,description,intent,targetId,seconds,stamina})=>
     ({kind:'ancestry-'+kind,name:description,intent,targetId,seconds,stamina}));
   if(scene==='training'){
    for(const o of beastDevelopment(s,actorId)?.options??[]){
     ancestry.push({kind:'beast-'+o.kind,...(o.subject?{subject:o.subject}:{}),intent:o.intent,name:o.description,targetId:o.targetId,seconds:o.seconds,stamina:o.stamina,mana:o.cost});
    }
   }
   if(ancestry.length)data.ancestry=ancestry;
  }
  if(scene==='combat'){
   // Only try ordinary links on an opening the fighter can already see.
   // Never enumerate hidden opponents, guess an art, or volunteer a spirit.
   const offered=new Map();
   const quote=choice=>{
    const p=previewComposition(s,actorId,principal,choice,true);
    if(!p.ready||offered.has(p.targetId))return;
    const link=p.combination?.mode,kind=p.requiresIndependentPermission?'proposal':link?'combination':'composition';
    const movement=choice.style&&data.view.fightingStyles?.find(x=>x.fact===choice.style.fact)?.moves.find(x=>x.move===choice.style.move);
    const name=p.requiresIndependentPermission?'Request spirit cooperation':
     [link,movement?.name,p.description].filter(Boolean).join(' · ');
    offered.set(p.targetId,{...p,kind,name});
   };
   if(compositions!==undefined){
    if(!Array.isArray(compositions)||!compositions.every(validComposition))throw Error('invalid combat composition list');
    for(const choice of compositions)quote(choice);
   }
   for(const {opponent,tempo,from,mode} of data.view.combatOpenings??[]){
    for(const carrier of ['unarmed','weapon']){
     if(carrier==='weapon'&&!s.goods?.equipment?.[actorId]?.weapon)continue;
     quote({[carrier]:{opponent,tempo},combination:{from,mode}});
    }
   }
   data.compositions=[...offered.values()];
  }
  if(scene==='training'){
   data.training=nativeProgressionOptionsPrepared(s,actorId,principal);
   for(const x of practiceQuotes(s,actorId,principal)){
    const {dc,description,...option}=x;
    data.training.push({...option,name:description,kind:'fighting-practice'});
   }
   const records=restrictedTitle(s,actorId)?[]:personalManifestations(s,actorId);
   if(records.length)data.manifestations=records;
  }
  if(scene==='administration')data.administration=inspectCivicOrdersPrepared(s,actorId,principal);
  if(scene==='divine'){
   data.divineTraining=nativeProgressionOptionsPrepared(s,actorId,principal).filter(x=>x.intent==='cultivate-godhood'||x.discipline==='godhood');
   data.patronage=inspectPatronageActionsPrepared(s,actorId,principal);
   data.continuity=continuityOptionsPrepared(s,actorId,principal);
  }
 }
 return data;
}

// The state has been validated by the enclosing read. Never resolve a
// missing request, including when only a batch prefix was published.
function confirmedReceipt(s,q,principal){
 if(!q||!Object.hasOwn(s.history,q.requestId))throw Error('commit unconfirmed');
 const replay=resolveAction(s,q,principal,false,undefined,true,undefined,undefined,undefined,false,true);
 if(replay.state!==s||replay.result.status!=='committed')throw Error('commit unconfirmed');
 return replay.result;
}
function receiptContinuation(s,q,principal,receipt){
 const destination=receipt.divine?.divineId??receipt.patronage?.incarnation;
 if(destination&&continuityOptionsPrepared(s,q.actorId,principal).links.some(x=>x.actorId===destination))
  return {actorId:destination,kind:receipt.divine?'divine':'incarnation'};
}
// The provider's readback is a fresh snapshot. Its decoder has checked this
// exact state. An independent in-memory receipt query still validates below.
export function readGameplayReceipt(text,q,principal){
 const {state,read}=parseCampaign(text,q.campaignId,true,true);
 if(!eligibleGameplay(state,q,principal))throw Error('gameplay-scope');
 return {state,confirmation:preparedReceiptData(read,q,principal)};
}
export function gameplayReceiptData(s,q,principal){
 return preparedReceiptData(checkState(s,true),q,principal);
}
function preparedReceiptData(s,q,principal){
 if(!q||!Object.hasOwn(s.actors,q.actorId)||s.actors[q.actorId].agency)throw Error('commit unconfirmed');
 const receipt=confirmedReceipt(s,q,principal),actor=q.actorId;
 const data=gameplaySceneDataPrepared(s,actor,s.actors[actor].controller);
 return {receipt,data,continuation:receiptContinuation(s,q,principal,receipt)};
}

// One authenticated read of the journal for a whole GM batch. The original
// principal and full request fingerprint remain mandatory for every entry.
export function gmReceiptData(s,principal,commands){
 if(!gmAuthorized(s,principal))throw Error('unauthorized GM batch');
 validate(s);
 const obsolete=currentRulesReason(s);if(obsolete)throw Error(obsolete);
 return commands.map(({q,principal:owner,direct})=>{
  const receipt=confirmedReceipt(s,q,owner);
  return {receipt,...(direct?{}:{continuation:receiptContinuation(s,q,owner,receipt)})};
 });
}

import {spendHunterCounter,settlePartyProceeds,recordPartyExpense,recordHuntContribution,beastConditioningBonus} from './adventurer-contracts.mjs';
import {enforceDivineEdict} from './godhood-advanced.mjs';
function resolveCombatImpact(n,q,t,p,success){
 const kit=spendHunterCounter(n,q.actorId,p.kit);
 const b=p.opponent,guardTarget=n.actors[b].combatGuard?.targetId,guardReceipt=n.history[n.actors[b].combatGuard?.receipt]?.result,guardDefinition=n.targets[guardTarget],guardMethod=guardDefinition?.martialUse?.technique,weaponWear=spendEquipmentWear(n,p.weapon),activation=spendEquipmentActivation(n,p.weapon),hit=incomingCombat(n,p,success);let harm=null,death=null;
 const absorbed=p.counter&&hit?p.physical.onSuccess.damage-hit.onSuccess.damage-(hit.groupAbsorbed??0)-(hit.armor?.absorbed??0):0;
 if(guardMethod&&absorbed>0&&!guardDefinition.combat.redirect)witnessBladeConcept(n,b,guardMethod,'ward');
 // A real paid interception between personal expressions retains both
 // identities in the contact receipt. Capacity, absorption and recovery
 // remain with the existing guard and health owners.
 const attackMethod=t.martialUse?.technique,attackExpression=n.martialTechniques?.[attackMethod],defenceExpression=n.martialTechniques?.[guardMethod];
 const manifestationClash=absorbed>0&&p.counter?.system==='martial'&&attackExpression?.personalBlade===q.actorId&&defenceExpression?.personalBlade===b&&guardReceipt?.techniqueUse?.personalManifestation?{attacking:{actor:q.actorId,technique:attackMethod,name:attackExpression.name,application:t.martialUse.application},defending:{actor:b,technique:guardMethod,name:defenceExpression.name,application:guardDefinition.martialUse.application},intercepted:absorbed}:null;
 const captured=guardMethod&&p.counter?.against==='kinetic'&&!guardDefinition.combat.redirect?captureBladeForce(n,b,guardMethod,absorbed,p.counter.capacity):null;
 let reflection;
 // Return only actual intercepted force within the already paid exchange.
 // No recursive attacks, copied wounds, or additional resource payment.
 if(guardDefinition?.combat?.redirect===true&&p.counter?.against==='kinetic'&&absorbed>=2&&n.actors[q.actorId].living?.health.hp>0){
  const output=Math.floor(absorbed/2),physical={id:'reflection-'+n.revision+'-'+guardTarget,onSuccess:{damage:output,damageKind:'kinetic'}},returned=incomingCombat(n,{opponent:q.actorId,physical},true);
  const reflectedHarm=resolveIncomingDamage(n,q.actorId,{location:t.location,combatImpact:true},returned,true,{targetId:guardTarget}).health;
  reflection={output,damage:Math.max(0,-(reflectedHarm?.hpDelta??0)),...(reflectedHarm?.incapacitated?{incapacitated:true}:{})};
  if(reflection.damage>0)witnessBladeConcept(n,b,guardMethod,'redirection');
  observeCombat(n,q.actorId,b,guardTarget,true,reflectedHarm);
 }
 // A screen intercepts only the magical component. The full pre-screen
 // impact remains intact for guard, reflection and cover accounting.
 const kinetic=hit?.kineticPortion??0;
 const released=kinetic?{...hit,onSuccess:{...hit.onSuccess,damage:hit.onSuccess.damage-kinetic}}:hit;
 const refraction=hit?refractDomainContact(n,q.actorId,b,p.contact?.origin,released,p.committedContactMana??0):null;
 if(hit){const scene={location:t.location,combatImpact:true,...(t.combat.kind==='strike'&&t.soulAccess?.chorus?{chorusContact:{owner:q.actorId,id:t.soulAccess.chorus,...(t.soulAccess.chorusApplication?{application:t.soulAccess.chorusApplication}:{})}}:{}),...(p.committedContactMana?{committedContactMana:p.committedContactMana}:{}),...(p.committedContactSU?{committedContactSU:p.committedContactSU}:{}),...(p.committedBlade?{committedBlade:p.committedBlade}:{}),committedContactCRU:p.committedContactCRU??0,committedContactCovenantStrain:p.committedContactCovenantStrain??0,committedContactSacredUses:p.committedContactSacredUses??0,committedContactSanctificationUses:p.committedContactSanctificationUses??0,committedContactDivineUses:p.committedContactDivineUses??0,...(p.breach?{tacticalBreach:p.breach}:{}),...(p.nativeConcentration?{nativeConcentration:p.nativeConcentration}:{})};harm=resolveIncomingDamage(n,b,scene,refraction.physical,true,{dimensionalWard:p.ward,biologicalProtection:p.biological,targetId:q.targetId}).health;
  death=recordDeath(n,b,q.targetId,harm);if(death)removeWildDeath(n,b);const soul=retainSoul(n,b,death,p.committedContactSU??0);retainCovenantSpirit(n,b,death,soul);
 }
 const edict=enforceDivineEdict(n,q.actorId,b,p.weapon,t.combat.damageKind,success);
 observeCombat(n,b,q.actorId,q.targetId,success,harm,p.guard,t.arcaneUse?.projection&&p.contact?.origin?{spell:t.arcaneUse.projection===true?t.arcaneUse.spell:t.arcaneUse.projection,index:t.arcaneUse.outlet??0,point:p.contact.origin}:undefined);
 return {harm,report:{kind:'strike',...(p.anchorAim?{anchorAim:p.anchorAim}:{}),...(p.imbuement?{imbuement:{...p.imbuement}}:{}),...(manifestationClash?{manifestationClash}:{}),...(captured?{capturedForce:captured}:{}),...(p.releasedForce?{releasedForce:p.releasedForce}:{}),...(edict?{divineEdict:edict}:{}),opponent:b,hit:success,...(p.controlledOutput?{controlledOutput:{...p.controlledOutput}}:{}),...(p.controlledForce?{controlledForce:{...p.controlledForce,output:p.bodilyOutput}}:{}),...(p.reinforcement?{reinforcement:p.reinforcement}:{}),...(p.reinforcedControl?{reinforcedControl:p.reinforcedControl}:{}),...(p.contact?{contact:p.contact}:{}),...(kit?{hunterKit:kit}:{}),guard:p.guard,damage:Math.max(0,-(harm?.hpDelta??0)),...(reflection?{reflection}:{}),...(refraction?.screens?{domainRefraction:refraction.screens}:{}),...(p.weapon?{weapon:{item:p.weapon.item,bonus:p.weapon.bonus,precision:p.weapon.precision,...(p.weapon.bodilyForce?{bodilyForce:p.weapon.bodilyForce}:{}),...(weaponWear?{integrity:weaponWear}:{}),...(activation?{activation}:{})}}:{}),...(hit?.armor?{armor:hit.armor}:{}),...(p.opening?{opening:true}:{}),...(p.authorityContest?{authorityContest:p.authorityContest}:{}),...(p.domainContest?{domainContest:p.domainContest}:{}),...(p.authorityPressure?{authorityPressure:p.authorityPressure}:{}),...(p.authoritySupport?{authoritySupport:p.authoritySupport}:{}),...(p.counter?{counter:{system:p.counter.system,absorbed:hit?p.physical.onSuccess.damage-hit.onSuccess.damage-(hit.groupAbsorbed??0)-(hit.armor?.absorbed??0):0}}:{}),...(p.group?{coordination:{...p.group,absorbed:hit?.groupAbsorbed??0}}:{}),...(harm?.combatMitigation?{impact:{output:p.physical.onSuccess.damage,guardAndCover:p.physical.onSuccess.damage-hit.onSuccess.damage-(hit.armor?.absorbed??0),...(hit.armor?{equipmentAbsorbed:hit.armor.absorbed}:{}),nativeAbsorbed:harm.combatMitigation.absorbed+(refraction.screens??[]).reduce((sum,x)=>sum+x.absorbed,0),delivered:harm.combatMitigation.delivered,...(harm.combatMitigation.beforeFinalProtection?{beforeFinalProtection:harm.combatMitigation.beforeFinalProtection}:{}),excess:Math.max(0,harm.combatMitigation.delivered+harm.hpDelta)}}:{}),...(harm?.intrinsicProtection?{intrinsicProtection:harm.intrinsicProtection}:{}),...(harm?.manaBarrier?{manaBarrier:harm.manaBarrier}:{}),...(harm?.spiritualWard?{spiritualWard:harm.spiritualWard}:{}),...(harm?.dimensionalWard?{dimensionalWard:harm.dimensionalWard}:{}),...(harm?.covenantProtection?{covenantProtection:harm.covenantProtection}:{}),...(harm?.divineManifestation?{divineManifestation:harm.divineManifestation}:{}),...(harm?.sacredProtection?{sacredProtection:harm.sacredProtection}:{}),...(harm?.votiveContact?{votiveContact:harm.votiveContact}:{}),...(harm?.metamorphicRenewal?{metamorphicRenewal:harm.metamorphicRenewal}:{}),...(harm?.soulDamage?.chorus?{soulChorus:harm.soulDamage.chorus}:{}),...(harm?.biologicalProtection?{biologicalProtection:{absorbed:harm.biologicalProtection.absorbed,...(harm.biologicalProtection.adaptation?{adaptation:harm.biologicalProtection.adaptation}:{})}}:{}),...(harm?.evolvedProtection?{evolvedProtection:harm.evolvedProtection}:{}),...(harm?.architectureTrauma?{architectureTrauma:{system:harm.architectureTrauma.system,injury:true}}:{}),...(harm?.incapacitated?{incapacitated:true}:{}),...(harm?.injuryId?{injury:true}:{}),...(death?{fatal:true}:{})}};
}
// Shared incoming-damage resolution; actor-targeted strikes and ordinary hazards use identical health and native defense owners.
// Apply protections for a single channel. Multi-channel wards have one
// opportunity per contact, with priority for the native release. Permanent
// resistances still apply independently to each corresponding component.
function mitigateChannel(n,actorId,t,physical,success,{grand,dimensionalWard,biologicalProtection,patronageEffect},spent){
 const ancestral=ancestralWard(n,actorId,t,physical,success);
 const racial=racialProtection(n.actors[actorId].living,ancestral.plan,success,n,actorId);
 const evolved=evolvedProtection(n,actorId,racial.plan,success,!!ancestral.report);
 const body=physical?bodyProtection(n,actorId,t,evolved.plan,success):null;
 const apex=physical?apexProtection(n,actorId,t,body.plan,success):null;
 const heritage=physical?heritageProtection(n,actorId,t,apex.plan,success):null;
 const shielding=physical?shieldPhysical(n,actorId,t,heritage.plan,success):null;
 const supreme=physical?supremeProtection(n,actorId,t,shielding.plan,success):null;
 const integrity=physical?integrityProtection(n,actorId,t,supreme.plan,success):null;
 const formationEffect=grand?applyGrandAccess(n,grand,integrity?.plan,success):null;
 // Use the same channel-matched manifested structure for residual-aware
 // paid protections and the final intrinsic owner. Re-evaluate against the
 // actual contact state; spent/expired expressions never protect again.
 const contactStructure=t.combatImpact&&steepEmbodiedLaw(n,actorId)?()=>manifestationResistance(n,actorId,physical?.[success?'onSuccess':'onFailure']?.damageKind):undefined;
 const ward=spent?.ward?.report?{plan:formationEffect?.plan??integrity?.plan}:applyDimensionalWard(n,actorId,dimensionalWard,formationEffect?.plan??integrity?.plan,success,t,contactStructure);
 const biological=spent?.biological?.report?{plan:ward.plan}:applyBiologicalProtection(n,actorId,biologicalProtection,ward.plan,success,t,contactStructure);
 const divineProtection=applyPatronageEffect(n,patronageEffect,biological.plan,success);
 const resonant=spent?.resonant?.report?{plan:divineProtection.plan}:protectCovenantExposure(n,actorId,t,divineProtection.plan,success,contactStructure);
 const sacred=spent?.sacred?.report?{plan:resonant.plan}:protectSacredExposure(n,actorId,t,resonant.plan,success,contactStructure);
 const firmament=spent?.firmament?.report?{plan:sacred.plan}:protectDivineManifestation(n,actorId,t,sacred.plan,success,contactStructure);
 const spiritualWard=spent?.spiritualWard?.report?{plan:firmament.plan}:applySpiritualWard(n,actorId,t,firmament.plan,success,undefined,contactStructure);
 const manaBarrier=applyManaBarrier(n,actorId,t,spiritualWard.plan,success,undefined,contactStructure);
 const intrinsic=applyIntrinsicDurability(n,actorId,t,manaBarrier.plan,success,manifestationResistance(n,actorId,manaBarrier.plan?.[success?'onSuccess':'onFailure']?.damageKind));
 const transition=turnBodyForm(n,actorId,intrinsic.report,intrinsicDurability(n,actorId).kinetic,t.committedBlade);
 if(transition)intrinsic.report.transition=transition;
 return {ancestral,racial,evolved,body,apex,heritage,shielding,supreme,integrity,formationEffect,ward,biological,divineProtection,resonant,sacred,firmament,spiritualWard,manaBarrier,intrinsic};
}
function resolveIncomingDamage(n,actorId,t,physical,success,options={}){
 const {care,targetId}=options;
 const primary=mitigateChannel(n,actorId,t,physical,success,options);
 let {ancestral,racial,evolved,body,apex,heritage,shielding,supreme,integrity,formationEffect,ward,biological,divineProtection,resonant,sacred,firmament,spiritualWard,manaBarrier,intrinsic}=primary;
 let effectivePhysical=intrinsic.plan;
 const kinetic=t.combatImpact&&success?physical?.kineticPortion??0:0;
 let portions;
 if(kinetic){
  // No extra attack, execution, on-hit trigger or HP application. The
  // native component alone carries concentration and tactical breach.
  const impact={id:physical.id,onSuccess:{damage:kinetic,damageKind:'kinetic'}};
  const other=mitigateChannel(n,actorId,{...t,nativeConcentration:undefined,tacticalBreach:undefined},impact,true,options,primary);
  const carried=other.intrinsic.plan.onSuccess.damage,native=effectivePhysical.onSuccess.damage;
  portions={kinetic:carried,native};
  effectivePhysical={...effectivePhysical,onSuccess:{...effectivePhysical.onSuccess,damage:carried+native,...(!native?{damageKind:'kinetic'}:{})}};
  if(!ward.report)ward=other.ward;
  if(!biological.report)biological=other.biological;
  if(!resonant.report)resonant=other.resonant;
  if(!sacred.report)sacred=other.sacred;
  if(!firmament.report)firmament=other.firmament;
  if(!spiritualWard.report)spiritualWard=other.spiritualWard;
  body=other.body;shielding=other.shielding;
  if(!intrinsic.report)intrinsic=other.intrinsic;
  if(!evolved.report)evolved=other.evolved;
  if(!ancestral.report)ancestral=other.ancestral;
  if(!racial.report)racial=other.racial;
  if(!supreme?.absorbed)supreme=other.supreme;
  if(!heritage?.absorbed)heritage=other.heritage;
  if(!apex?.absorbed)apex=other.apex;
 }
 // A fully stopped combat impact cannot carry an authored wound through a
 // native protection that historically preserved injury tags on hazards.
 const key=success?'onSuccess':'onFailure',final=effectivePhysical?.[key];
 if(t.combatImpact&&final?.damage===0&&(final.injury||final.fatal))effectivePhysical={...effectivePhysical,[key]:{...final,injury:undefined,fatal:false}};
 const votive=care?{plan:effectivePhysical}:protectVotiveContact(n,actorId,t,effectivePhysical,success);effectivePhysical=votive.plan;
 const renewal=care?{plan:effectivePhysical}:replaceInjuredOrgan(n,actorId,effectivePhysical,success);effectivePhysical=renewal.plan;
 const health=care?applyCare(n,targetId,care):physical?applyPhysical(n.actors[actorId],effectivePhysical,success):null;
 if(health&&renewal.report)health.metamorphicRenewal=renewal.report;
 if(health&&votive.report)health.votiveContact=votive.report;
 // A sword cannot inflict soul pressure through an exhausted or stopped
 // spiritual payload. Restrict that aftermath to actual spiritual loss.
 const soulHealth=portions&&health?{...health,hpDelta:Math.max(-portions.native,health.hpDelta)}:health;
 const soulDamage=soulAfter(n,actorId,t,effectivePhysical,success,soulHealth);if(soulDamage)health.soulDamage=soulDamage;
 const trauma=applyArchitectureTrauma(n,actorId,t,effectivePhysical,success,health);if(trauma)health.architectureTrauma=trauma;
 if(health&&evolved.report)health.evolvedProtection=evolved.report;
 if(health&&ancestral.report)health.ancestralWard=ancestral.report;
 if(health&&racial.report)health.racialProtection=racial.report;
 if(health&&intrinsic.report)health.intrinsicProtection=intrinsic.report;
 if(health&&t.combatImpact){const incoming=(physical?.[key]?.damage??0)+kinetic,delivered=effectivePhysical?.[key]?.damage??0;health.combatMitigation={absorbed:Math.max(0,incoming-delivered),delivered,...(portions?{beforeFinalProtection:portions}:{})};}
 if(health&&resonant.report)health.covenantProtection=resonant.report;
 if(health&&sacred.report)health.sacredProtection=sacred.report;
 if(health&&firmament.report)health.divineManifestation=firmament.report;
 if(health&&spiritualWard.report)health.spiritualWard=spiritualWard.report;
 if(health&&manaBarrier.report)health.manaBarrier=manaBarrier.report;
 if(health&&biological.report)health.biologicalProtection=biological.report;
 if(health&&ward.report)health.dimensionalWard=ward.report;
 if(health&&supreme?.absorbed)health.supremeProtection=supreme.effects;
 if(physical&&n.martial?.[actorId]){const reactions=supremeAfter(n,actorId,t,effectivePhysical,success,health,martialCapacity(n,actorId));if(reactions.length)health.supremeReactions=reactions;}
 if(health&&integrity?.constitution){health.injuryPreventedBy=integrity.constitution;if(integrity.vitalDelta)health.integrityVitalDelta=integrity.vitalDelta;}
 if(health&&apex?.absorbed)health.apexAbsorbed=apex.absorbed;
 if(health&&heritage?.absorbed)health.heritageAbsorbed=heritage.absorbed;
 if(health&&body?.absorbed)health.bodyAbsorbed=body.absorbed;
 if(health&&shielding?.absorbed)health.qiAbsorbed=shielding.absorbed;
 return {health,formationEffect,divineProtection};
}
