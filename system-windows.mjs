import {resourceSkills} from './resource-mastery.mjs';
import {ordinaryTier,skillStage} from './skill-practice.mjs';
import {movementStage} from './fighting-styles.mjs';
import {beastStages} from './beast-ranks.mjs';
import {monetaryRows} from './currency.mjs';
import {stageReached} from './personal-manifestations.mjs';
// Presentation consumes only authorised views and confirmed action receipts.
// No rolls, resource changes, inferred ranks or undisclosed talent.
const rec=x=>x!==null&&typeof x==='object'&&!Array.isArray(x),num=Number.isFinite;
const label=s=>typeof s==='string'?s.replaceAll('-',' '):s;
export const anatomyLabels=Object.freeze({'low-light-vision':'low-light vision','compact-frame':'compact frame','climb-rock':'rock climbing','swim-current':'swimming in currents'});
const anatomyName=k=>Object.hasOwn(anatomyLabels,k)?anatomyLabels[k]:label(k);
const signed=n=>n>0?'+'+n:String(n);
const list=x=>x?.length?x.map(label).join(' · '):undefined;
const amounts=o=>Object.entries(o??{}).map(([k,n])=>label(k)+': '+n).join(' · ')||undefined;
function gradeRows(x){
 if(!x?.gradeName)return x?.grade?[row('Grade',x.grade)]:[];
 return [row('Quality',x.qualityGrade,'/ 5'),
  row('Effect rank',x.gradeName+(x.provisional?' (provisional)':'')),
  row('Appraisal',x.appraisal?.reason??x.reason),row('Limited by',x.limitedBy)];
}
function row(label,value,unit){return {label,value,...(unit?{unit}:{})};}
function meter(label,current,maximum,unit){return num(current)&&num(maximum)?{label,current,maximum,...(unit?{unit}:{})}:null;}
const panel=(kind,title,rows=[],meters=[],extra={})=>({kind,title,rows:rows.filter(x=>x.value!==undefined&&x.value!==null),meters:meters.filter(Boolean),...extra});
const rank=(x)=>x?.name??(num(x?.number)?'Unawakened / not attained':undefined);
const maturityName={partial:'Partial',developing:'Developing',mature:'Mature',true:'True Manifestation'};
// The decision records what happened at evolution. A retained source may
// since have been passed on or surrendered for a different successor.
const originRows=origins=>origins.map(x=>row(x.surrender?'Surrendered':'Retained at evolution',
 [x.name,...x.applications].join(' · ')));
// The view already excludes expired forms. A technique may require
// several at once. Internal slot and form identifiers stay out of the prose.
export const missingFormCount=(art,response)=>response.when?.active?.filter(required=>
 !art.activeForms?.some(x=>x.slot===required.slot&&x.form===required.form)).length??0;
function formRows(x,at,draw=false){
 const rows=[row(draw?'Drawn from':'Active form',x.name)];
 if(x.appearance)rows.push(row('Form appearance',x.appearance));
 if(x.supported)rows.push(row('Maintained by','A willing partner'));
 if(x.referenceTitle)rows.push(row('Requires archived work',x.referenceTitle));
 if(x.equipmentName)rows.push(row('Manifested equipment',x.equipmentName));
 if(x.local)rows.push(row('Range','This location only'));
 if(num(x.capacity))rows.push(row('Refill capacity',x.capacity));
 if(num(x.spent))rows.push(row('Uses spent',x.spent));
 if(num(x.remaining))rows.push(row('Uses remaining',x.remaining));
 if(num(x.until)&&num(at))rows.push(row('Time remaining',Math.max(0,x.until-at),'s'));
 if(num(x.decay))rows.push(row('Time per use lost',x.decay,'s'));
 return rows;
}
const voluntaryRow=x=>row('Cooperation',x.voluntary?'Partner may withdraw':undefined);
const backlashRisk=x=>row(x.dismissed?'Death backlash when present':'Backlash if a linked bearer dies',x.backlash,'HP');
const anchorRows=(x,preview=false)=>[
 row(preview?'Proposed anchor':'Anchor',x.name),row('If destroyed','Manifestation resets'),
 ...(x.backlash?[row('Backlash on destruction',x.backlash,'HP')]:[])
];
const forgeRows=(x,preview=false)=>[
 row(preview?'Proposed creation':'Forged equipment',x.name),
 row(preview?'Components consumed on success':'Components consumed',x.components.join(' · ')),
 row(preview?'Permanent sacrifice on success':'Permanently surrendered',x.surrendered)
];
// The catalogue names works, never their contents. A copy and its
// source are separate objects, and neither proves the reader learned it.
const archiveActions={
 contribute:['Contribute original','Original contributed','Contribution failed'],
 copy:['Copy original','Copy made','Copy failed'],
 pirate:['Copy without permission','Unauthorised copy made','Unauthorised copy failed'],
 take:['Remove original','Original removed','Removal failed'],
 steal:['Steal original','Original stolen','Theft failed'],
 study:['Study contents','Manuscript studied','Study failed'],
 consult:['Consult for insight','Manuscript consulted','Consultation failed']
};
const archiveRights=(x,granted=false)=>[
 row(granted?'Archive rights granted':'Proposed archive rights',x.archive.map(k=>archiveActions[k][0]).join(' · ')),
 ...(x.workTitles?[row('Limited to',x.workTitles.join(' · '))]:[])
];
// Work effort is the sum of this practitioner's own recorded intervals.
// Keep it out of ordinary scene windows and away from other actors' views.
function professionalHistoryRows(h){
 if(!h?.attempts)return [];
 const hours=Math.floor(h.seconds/3600),minutes=Math.floor(h.seconds%3600/60),seconds=h.seconds%60;
 const duration=[hours&&hours+'h',minutes&&minutes+'m',seconds&&seconds+'s'].filter(Boolean).join(' ');
 const counts=[[h.paidShifts,'Paid shifts'],[h.lessons,'Lessons'],[h.exams,'Exams passed'],[h.crafts,'Pieces made'],[h.research,'Research']];
 return [row('Recorded attempts',h.attempts),...(duration?[row('Time spent',duration)]:[]),
  ...counts.filter(([v])=>v).map(([v,k])=>row(k,v))];
}
function archiveRows(x,success){
 const preview=success===undefined,rows=[row(archiveActions[x.kind][preview?0:success?1:2],x.title)];
 if(num(x.passages))rows.push(row('Passages',x.passages));
 if(num(x.bundles))rows.push(row(preview?'Paper bundles required':'Paper bundles spent',x.bundles));
 if(x.compared)rows.push(row('Compare with',x.compared.join(' · ')));
 if(x.selected)rows.push(row('Selected passages',x.selected.join(', ')));
 if(x.kind==='copy'||x.kind==='pirate')rows.push(row('Original','Remains in the archive'));
 if(x.kind==='consult'&&(preview||success))rows.push(row('Scope','Contextual insight only'));
 if(x.kind==='study'&&success&&num(x.learned))rows.push(row('Passages learned',x.learned));
 return rows;
}
function backlashRows(x,cause){
 if(!num(x.damage))return [];
 const rows=[row(cause,x.damage,'HP')];
 if(num(x.hpDelta)&&x.hpDelta!==-x.damage)rows.push(row('Health change',signed(x.hpDelta),'HP'));
 if(num(x.hp))rows.push(row('Health after backlash',x.hp,'HP'));
 if(x.incapacitated)rows.push(row('Condition','Incapacitated'));
 return rows;
}
const returnReason={expiry:'Form expired',release:'Form released',switch:'Form changed',disarm:'Disarmed',
 loss:'Loss of access',breakage:'Equipment broken',exhaustion:'Uses exhausted',return:'Recalled'};
// The same authorised effect/receipt supplies all eight native displays.
// Current effects are already paid; only initial receipts report spending.
function reinforcementRows(x){
 if(!x)return [];
 return [row('Native discipline',label(x.system)),row('Technique',label(x.technique)),row('Formula',label(x.spell)),row('Form',label(x.form)),row('Pact',label(x.pact)),row('Anchor',label(x.anchor)),row('Site or artifact',label(x.site)),row('Allocation',label(x.allocation?.focus)),row('Output setting',x.allocation?.output),row('Force bonus',x.addedForce),row('Movement bonus',x.addedSpeed),row('Acceleration bonus',x.addedAcceleration),row('Reflex bonus',x.addedReflexes),row('Resistance channel',label(x.channel)),row('Added resistance',x.addedResistance),row('Distance compression',x.compression)];
}
const reinforcementCosts=[['vitalCost','Vital Force'],['manaCost','Mana','MU'],['suCost','Soul units','SU'],['coherenceCost','Soul coherence'],['sruCost','Spatial resonance','SRU'],['gcuCost','Genesis charge','GCU'],['metabolicCost','Metabolic reserve'],['cruCost','Resonance','CRU'],['strainCost','Strain'],['chargeCost','Charge'],['integrityCost','Artifact integrity'],['formUses','Form uses'],['manifestationUses','Manifestation uses']];
const pair=(label,x,unit)=>meter(label,x?.current,x?.capacity,unit);
const principleMeters=v=>Object.entries(v.studyRequirements??{}).filter(([k,n])=>(v.study?.[k]??0)<n).map(([k,n])=>meter(label(k),v.study?.[k]??0,n));
// These thresholds belong to the next native advancement. A structure's
// lifetime total or a full reserve does not certify a successful proof.
const nextStructures=(title,groups)=>Object.entries(groups??{}).map(([group,x])=>
 row(title+' · '+label(group),x.current+' / '+x.required));
function matrixRequirements(v){
 // Only a selected organ determines the second axis for organ restoration.
 // Show its requirements without assuming which organ the player will choose.
 return Object.entries(v.nextMatrix??{}).map(([axis,parts])=>row('Required · '+(axis==='targetOrgan'?'target organ':label(axis)),
  Object.entries(parts).map(([kind,n])=>n+' '+kind).join(' · ')));
}
const systems=[
 ['arcane','Arcane','circle','Circle',v=>[meter('Mana',v.mana,v.capacity,'MU'),meter('Stability',v.stability,v.maxStability)],v=>[row('Throughput',v.throughput),row('Control',v.control),row('Opened structures',v.structures?.length),...['release','domain','world'].flatMap(k=>{const x=k==='world'?v.apex?.world:v.advanced?.[k];return x?.spell?[row(label(k)+' manifestation',x.active?'Active':'Inactive'),row(label(k)+' formula',v.spells?.[x.spell]?.name??label(x.spell)),row(label(k)+' expires at',x.active?x.until:undefined)]:[];}),row('Bound realm formula',v.apex?.bond?v.spells?.[v.apex.bond]?.name??label(v.apex.bond):undefined),row('Personal law',v.apex?.personal? v.spells?.[v.apex.personal.spell]?.name??label(v.apex.personal.spell):undefined),row('Unified law',v.apex?.unified?v.spells?.[v.apex.unified]?.name??label(v.apex.unified):undefined)]],
 ['runic','Runic','order','Order',()=>[],v=>[
  ...(v.order?.nextStudy?[row('Next order · '+label(v.order.nextStudy.glyph),v.order.nextStudy.learned+' / '+v.order.nextStudy.required)]:[]),
  row('Known glyph studies',Object.keys(v.study??{}).length),row('Registered patterns',Object.keys(v.patterns??{}).length)]],
 ['soul','Soul','transformation','Transformation',v=>[meter('Soul units',v.su,v.capacity,'SU'),meter('Essence',v.essence,v.essenceCapacity),meter('Coherence',v.coherence,v.maxCoherence),...['perception','resonance','refinement'].map(k=>meter(label(k),v[k],v.studyRequirements?.[k]))],
  v=>v.nextAnatomy?[row('Next transformation · '+label(v.nextAnatomy.group),v.nextAnatomy.formed+' / '+v.nextAnatomy.required)]:[]],
 ['dimensional','Dimensional','attainment','Attainment',v=>[pair('Spatial resonance',v.resonance,'SRU'),meter('Strain',v.strain?.current,v.strain?.maximum),meter('Integrity',v.integrity?.current,v.integrity?.maximum),...principleMeters(v)],v=>nextStructures('Next lattice',v.nextLattice)],
 ['transmutation','Transmutation','stage','Stage',v=>[pair('Genesis charge',v.charge,'GCU'),pair('Metabolic reserve',v.metabolic),meter('Matrix',v.matrix?.open,v.matrix?.total),...principleMeters(v)],matrixRequirements],
 ['covenant','Covenant','grade','Grade',v=>[pair('Resonance',v.resonance,'CRU'),meter('Nexus',v.nexus?.open,v.nexus?.total),...principleMeters(v)],v=>nextStructures('Next nexus',v.nextNexus)],
 ['mysticism','Mysticism','consecration','Consecration',v=>[pair('Sacred charge',v.charge),meter('Liturgy: '+(v.liturgy?.rite??''),v.liturgy?.current,v.liturgy?.required)],v=>[row('Minimum charge for breakthrough',v.breakthroughCharge?.minimum)]],
 ['godhood','Divine Firmament','rank','Divine rank',v=>[pair('Divine essence',v.essence,'DEU'),meter('Firmament',v.firmament?.opened,v.firmament?.total),meter('Alignment: '+(v.alignment?.rank??''),v.alignment?.current,v.alignment?.required)],()=>[]]
];
// Occupations and workshop receipts expose the method names as they were
// at the time of practice. A failed craft has no item to carry them.
export function practisedMethodName(work,skill){
 if(work?.technique?.skill===skill)return work.technique.name;
 return (work?.creation?.methods??work?.methods)?.find(m=>m.skill===skill)?.name;
}
// The craft owner discloses the public name and any measured values.
// A proposal never predicts a change, even when quoting an earlier design.
function creationMethodRows(methods,preview=false){
 return (methods??[]).flatMap(m=>{
  if(!m.name)return [];
  const n=m.native,path=n?.system==='martial'?'Martial':systems.find(([k])=>k===n?.system)?.[1];
  const measured=!preview&&num(m.before)&&num(m.after);
  const property=m.property&&label(m.property)+(measured?' '+m.before+' → '+m.after:'');
  const technique=[num(m.mastery)?'Mastery '+m.mastery:null,property,path&&[path,label(n.application)].filter(Boolean).join(' ')].filter(Boolean);
  return [row(m.name,technique.join(' · ')||'Technique')];
 });
}
function approachRows(approach,created=false){
 if(!approach)return [];
 const terms=[label(approach.route)];
 if(approach.precision)terms.push('precision '+signed(approach.precision));
 if(approach.workmanship&&created)terms.push('workmanship '+signed(approach.workmanship));
 if(approach.extraCost)terms.push('effort +'+approach.extraCost+' MU');
 return [row(label(approach.key),terms.join(' · '))];
}
// Keep the raw workshop contract for ordinary inspections, plus a native
// read-only record for a ready proposal with disclosed professional methods.
export function withWorkshopRecord(quote){
 if(!quote.ready||quote.intent!=='craft'||!quote.methods?.length&&!quote.approach)return quote;
 const methods=[...approachRows(quote.approach),...creationMethodRows(quote.methods,true)];
 if(!methods.length)return quote;
 // Arcane and Runic mana are already in the action's total.
 const costs={vital:'Vital Force',su:'Soul units',charge:'Runic charge',wear:'Runic wear',sru:'Spatial resonance',
  spatialStrain:'Spatial strain',gcu:'Genesis charge',metabolic:'Metabolic reserve',regulatoryStrain:'Regulatory strain',
  cru:'Covenant resonance',covenantStrain:'Covenant strain',sacredCharge:'Sacred charge',manifestationUses:'Manifestation uses',deu:'Divine essence'};
 const rows=[row('Proposed work',quote.name??quote.inputs?.physicalDesign?.name),...methods,
  row('Duration',quote.seconds,'s'),row('Total mana',quote.mana??quote.manaCost,'MU')];
 for(const [k,title] of Object.entries(costs))if(quote.nativeWork?.[k]>0)rows.push(row(title,quote.nativeWork[k]));
 return {...quote,status:{windows:[panel('artifacts','Workshop quotation',rows)]}};
}
// Only an earned repertoire supplies the identity and available forms.
// Current effects still come from the active, unexpired release.
function beastManifestationPanel(power){
 const group=power.manifestationGroup,active=power.manifestation;
 const effects=active?[row('Active until',active.until),row('Natural '+active.channel+' damage bonus',active.attackBonus),
  row('Magical resistance',active.resistance,'%'),row('Environmental resistance',active.environment,'%')]:[];
 const sections=(group?.forms??[]).map(x=>({
  title:'Form · '+x.name,
  rows:[row('Anatomy',label(x.part)),row('Damage channel',label(x.channel)),
   row('Mana cost',x.cost),row('Activation',x.seconds,'s'),row('Duration',x.duration,'s'),
   row('Recovery',x.recovery,'s'),row('Recovery until',x.readyAt),
   row('Damage bonus on release',x.attackBonus),row('Magical resistance on release',x.resistance,'%'),
   row('Environmental resistance on release',x.environment,'%')].filter(r=>r.value!=null)
 }));
 return panel('beast-manifestation','Beast manifestation',[row('Manifestation',group?.name??active.name),
  row('Active form',active?.name),row('Status',active?'Active':'Inactive'),...effects],[],{sections});
}
export function statusWindows(v){
 const raw=baseStatusWindows(v);
 if(v.manifestationGroups?.length)disciplineDetails(raw.windows,v,{expanded:false});
 return raw;
}
function baseStatusWindows(v){
 const out=[],h=v.living?.health;
 if(v.living)out.push(panel('character',v.living.name,[row('Origin',label(v.living.origin)),row('Race',v.living.race?.name),row('Evolved form',v.ancestralForm),row('Gift control',v.giftControl),row('Gender',v.living.gender),row('Subtype',v.living.race?.subtypeName),row('Secondary ancestry',v.living.race?.mixedHeritage?.name),row('Inherited anatomy',anatomyName(v.living.race?.mixedHeritage?.expression)),row('Location',v.locationName??label(v.location)),row('Status',v.lifecycle?.status),row('Age',num(v.lifecycle?.ageSeconds)?Math.floor(v.lifecycle.ageSeconds/31536000):undefined,'years'),row('Birthday',v.lifecycle?.birthDate?`${v.lifecycle.birthDate.day} ${v.lifecycle.birthDate.month}, ${v.lifecycle.birthDate.year} (${v.lifecycle.birthDate.era})`:undefined),row('Attained lifespan expectancy',v.lifecycle?.longevity?.typicalLifespanYears,'years'),row('Mana',v.mana),row('Coins',v.coins),row('Injuries',h?.injuries?.length),...(v.genesisImplant?[row('Cultivated reserve',label(v.genesisImplant.organ)),row('Reserve condition',label(v.genesisImplant.status))]:[])],[meter('Health',h?.hp,h?.maxHp,'HP')]));
 // Full HP does not imply a healed injury. Report only the current
 // bearer's recorded site and limitations, never the source target ID.
 if(h?.injuries?.length)out.push(panel('injuries','Current injuries',h.injuries.map(x=>
  row(label(x.site),x.description+(x.blocks?.length?' · Blocks '+list(x.blocks):''))),[],{tone:'warning'}));
 // Live physical conditions come from the authorised combat view, not
 // a remembered attack receipt: expired or released holds disappear.
 if(v.combatOpenings?.length)out.push(panel('combat-openings','Openings',v.combatOpenings.map(x=>
  row(label(x.mode),label(x.opponent)+' · '+label(x.tempo)+' · '+x.remaining+'s'))));
 const hold=v.combatHold,surrender=v.combatSurrender,offers=v.combatSurrenderOffers??[],recovery=v.combatRecovery;
 if(hold||surrender||offers.length||recovery||v.bodyControl||v.giftActive||v.pledgeRemaining)out.push(panel('combat-condition','Physical condition',[
  ...(v.feralRemaining?[row('Feral rush',v.feralRemaining,'s')]:[]),
  ...(v.giftActive?[row(v.giftActive.name,v.giftActive.remaining,'s')]:[]),
  ...(v.pledgeRemaining?[row('Strength lent',v.pledgeRemaining,'s')]:[]),
  ...(v.bodyControl?[row('Bodily control',v.bodyControl.name),row('Control remaining',v.bodyControl.remaining,'s')]:[]),
  ...(hold?[row('Restraint',hold.phase==='bound'?(hold.role==='holder'?'Maintaining an intent binding':'Bound by manifested intent'):hold.role==='holder'?'Holding an opponent':hold.phase==='captured'?'Captured':hold.phase==='pinned'?'Pinned':'Grappled'),row('Custody',hold.acceptedSurrender?'Surrender accepted':undefined),row('Hold remaining',Math.max(0,hold.until-v.time),'s')]:[]),
  ...(surrender?[row('Surrender','Yielded'),row('Surrender remaining',Math.max(0,surrender.until-v.time),'s')]:[]),
  ...offers.flatMap(x=>[row('Surrender offered by',label(x.opponent)),row('Response remaining',Math.max(0,x.until-v.time),'s')]),
  ...(recovery?[row('Recovery',recovery.cause==='stagger'?'Staggered':'Recovering from exertion'),row('Recovery remaining',recovery.remaining,'s')]:[])
 ],[],{tone:v.feralRemaining||v.bodyControl||hold?.role==='held'||recovery?.cause==='stagger'?'warning':'neutral'}));
 if(v.manifestedResistance?.length)out.push(panel('manifested-resistance','Manifested structural reinforcement',v.manifestedResistance.flatMap(x=>[row('Foundation',label(x.foundation)),row(label(x.channel)+' resistance',x.resistance),row('Native reinforcement',x.percent!==undefined?'+'+x.percent+'%':undefined),row('Allocation',x.allocation?label(x.allocation.focus):undefined)])));
 if(v.combatReinforcement){const x=v.combatReinforcement;out.push(panel('sustained-reinforcement','Active native reinforcement',[...reinforcementRows(x),row('Remaining',num(v.time)?Math.max(0,x.until-v.time):undefined,'s'),row('Until',x.until)]));}
 for(const [key,title,field,rankLabel,meters,rows] of systems){
  const x=v[key];if(!rec(x))continue;
  out.push(panel(key,title,[row(rankLabel,key==='arcane'&&x.circle?.number===0&&!x.structures?.includes('core')?'Unawakened / not attained':rank(x[field])),row('Next',x[field]?.next),row('Assessed potential',typeof x.potential==='string'?x.potential:undefined),...rows(x)],meters(x)));
 }
 if(v.martial)out.push(panel('martial','Martial',[row('Awakening',typeof v.martial.awake==='boolean'?(v.martial.awake?'Awakened':'Unawakened'):undefined),row('Opened pathways',v.martial.open?.length),
  ...(v.martial.nextRefinement?[row('Meridians at next realm depth',v.martial.nextRefinement.current+' / '+v.martial.nextRefinement.required),
   row('Depth relative to foundation',v.martial.nextRefinement.depthPercent,'%')]:[]),row('Assessed potential',typeof v.martial.potential==='string'?v.martial.potential:undefined)],[]));
 if(v.martial?.mc01?.apex?.field?.until>v.time&&v.martial.mc01.apex.field.location===v.location)out.push(panel('martial-domain','Martial Domain',[row('Remaining',v.martial.mc01.apex.field.until-v.time,'s')]));
 if(v.beastPower)out.push(panel('beast-power','Beast power',[row('Current stage',v.beastPower.stage),row('Attainment',v.beastPower.attainment),row('Branch',v.beastPower.branch),row('Power assessment',v.beastPower.powerRank),row('Threat assessment',v.beastPower.threat?.rank),row('Assessment basis',v.beastPower.threat?.assessment),row('Native ability',v.beastPower.ability?.name),row('Mana cost',v.beastPower.ability?.cost),row('Recovery until',v.beastPower.ability?.readyAt)]));
 if(v.beastPower?.techniques?.length)out.push(panel('beast-techniques','Beast techniques',v.beastPower.techniques.map(p=>{
  const cost=p.expenditure.blocked?'insufficient stamina':p.expenditure.stamina?p.expenditure.stamina+' stamina':p.expenditure.mana+' mana';
  return row(p.name,p.damage+' '+p.channel+' · '+p.reach+' m · '+cost+' · '+p.seconds+'s · '+p.recovery+'s recovery'+(p.practice?' · practice '+p.practice.practice:''));
 })));
 if(v.beastPower?.nature){const n=v.beastPower.nature;out.push(panel('creature-nature',n.existence,[row('Manifestation anchor',n.anchor),...Object.entries(n.resistances).map(([k,v])=>row(k+' resistance',v,'%')),...Object.entries(n.vulnerabilities).map(([k,v])=>row(k+' vulnerability',v,'%'))]));}
 const utilities=v.beastPower?.utilities?.filter(x=>x.kind!=='manifest');
 if(utilities?.length)out.push(panel('beast-utilities','Natural utility powers',utilities.map(p=>row(p.name,p.kind==='rest'?p.hp+' HP':p.kind==='guard'?'30s '+p.mode:p.kind==='reposition'?p.distance+' m withdrawal':p.kind==='move'?p.seconds+'s flight':'Scent discovery'))));
 if(v.beastPower?.manifestationGroup||v.beastPower?.manifestation)out.push(beastManifestationPanel(v.beastPower));
 if(v.beastPower?.heritage){const h=v.beastPower.heritage;out.push(panel('beast-heritage',h.bloodline+' bloodline',[row('Constitution',h.constitution),row('Biological aptitude',h.aptitude),row('Capability trial bonus',h.talent),row('Inherited power',h.ability.name),row('Damage',h.ability.damage),row('Mana cost',h.ability.cost),row('Recovery until',h.ability.readyAt),...Object.entries(h.resistances).map(([k,n])=>row(k+' resistance',n,'%'))]));}
 if(v.covenant?.spiritEvolution){const e=v.covenant.spiritEvolution;out.push(panel('spirit-evolution',e.name??e.lineage,[row('Lineage',e.lineage),row('Attained form',e.name),row('Appearance',e.appearance),row('Assessed potential',e.potential),row('Bloodline',e.heritage?.bloodline),row('Constitution',e.heritage?.constitution),row('Added resonance capacity',e.reserveBonus,'CRU'),...Object.entries(e.resistance??{}).map(([k,n])=>row(k+' resistance',n,'%')),...e.abilities.map(a=>row(a.name,a.damage+' '+a.channel+' · '+a.cru+' CRU')),...(e.senses??[]).map(a=>row(a.name,'Environmental perception · '+a.cru+' CRU · '+a.seconds+'s')),...(e.work??[]).map(a=>row(a.name,'Route clearance · '+a.cru+' CRU · '+a.seconds+'s')),...(e.wards??[]).map(a=>row(a.name,a.capacity+' '+a.channel+' protection · '+a.cru+' CRU')),...(e.refinements??[]).map(a=>row(a.name,label(a.property)+' ceiling '+a.ceiling+' · '+a.cru+' CRU · '+a.seconds+'s')),...(e.restorations??[]).map(a=>row(a.name,[a.hp?a.hp+' HP':null,a.stamina?a.stamina+' stamina':null,a.surface?'Surface wounds':null,a.cru+' CRU'].filter(Boolean).join(' · ')))]));}
 if(v.biologicalForm)out.push(panel('biological-form',v.biologicalForm.name,[row('Natural attack bonus',v.biologicalForm.naturalAttackBonus),row('Kinetic resistance',v.biologicalForm.kineticResistance,'%'),row('Environmental resistance',v.biologicalForm.environmentResistance,'%'),row('Previous form',v.biologicalForm.previousForm),row('Natural ability',v.biologicalForm.ability?.name),row('Ability ready at',v.biologicalForm.ability?.readyAt)]));
 if(v.wildlifeSurvival)out.push(panel('wildlife-survival','Wildlife survival',[row('Hunger',v.wildlifeSurvival.hungry?'Hungry':'Fed'),row('Location',v.wildlifeSurvival.inRefuge?'Refuge':'Range'),row('Last meal at',v.wildlifeSurvival.lastMealAt)]));
 if(v.localNaturalRoutes?.length)out.push(panel('natural-routes','Known physical passages',v.localNaturalRoutes.flatMap(x=>[row('Destination',label(x.to)),row('Required anatomy',x.natural.map(label).join(', ')),row('Journey',x.seconds,'seconds'),row('Access',x.available?'Available':label(x.reason))]),[],{options:v.localNaturalRoutes.filter(x=>x.available).map(x=>({targetId:x.targetId,intent:'move'}))}));
 if(v.wildBorder)out.push(panel('wild-border',v.wildBorder.kingdom?'Wild kingdom':'Marked range',[
  row('Passage',v.wildBorder.safeConduct?'Safe conduct':v.wildBorder.warningSeconds?'Warning':'Marked boundary'),
  row('Warning',v.wildBorder.warningSeconds||undefined,'s'),row('Safe until',v.wildBorder.until)]));
 if(v.creatureTerritories?.length)out.push(panel('creature-territories','Known territorial accords',v.creatureTerritories.flatMap(x=>[row(x.name,x.safeConduct?'Safe conduct granted':x.peaceful?'Negotiable sanctuary':'Territorial warning'),row('Permission expires',x.until)]),[],{options:v.creatureTerritories.flatMap(x=>[...(x.request?[{targetId:x.request,intent:'interact'}]:[]),...(x.survey?[{targetId:x.survey,intent:'attempt'}]:[])])}));
 if(v.fieldGuide?.length)out.push(panel('field-guide','Known creature assessments',v.fieldGuide.map(x=>row(x.name,x.rank+' threat'+(x.powerRank?' · '+x.powerRank+' power':'')+' · '+x.niche))));
 if(v.divine)out.push(panel('divinity','Divine legacy',[row('Origin',label(v.divine.origin)),row('Divinity points',v.divine.dp,'DP'),row('Daily income',v.patronage?.rate?.total,'DP/day'),row('Recognition',v.patronage?.status),row('Lineage income',v.patronage?.rate?.lineage,'DP/day'),row('Territorial income',v.patronage?.rate?10*v.patronage.rate.territory:undefined,'DP/day'),row('Faith income',v.patronage?.rate?.faith,'DP/day'),row('Investment income',v.patronage?.rate?.investments?.total,'DP/day'),row('Accrued passive income',v.patronage?.passive,'DP'),row('Achievement income',v.patronage?.events,'DP'),row('Lifetime expenditure',v.patronage?.spent,'DP')]));
 if(v.inheritances?.length)out.push(panel('inheritance','Expressed inheritances',v.inheritances.map(x=>row(x.name,x.grade))));
 if(v.inheritanceTraining?.length)out.push(panel('inheritance-training','Available inherited training',v.inheritanceTraining.map(x=>row(x.label,x.targetId))));
 const ordinaryRest=(v.combatRecoveryOptions??[]).filter(x=>x.system==='ordinary'&&x.ready);
 if(ordinaryRest.length)out.push(panel('ordinary-recovery','Ordinary recovery',ordinaryRest.map(x=>row('Rest',[x.hpGain?'+'+x.hpGain+' HP':null,x.gain?'+'+x.gain+' mana':null,x.staminaGain?'+'+x.staminaGain+' stamina':null,x.seconds+'s'].filter(Boolean).join(' · '))),[],{options:ordinaryRest.map(x=>({targetId:x.targetId,intent:x.intent}))}));
 if(v.genesisRestoration?.length)out.push(panel('genesis-restoration','Genesis restoration',v.genesisRestoration.map(x=>row(x.organ?label(x.organ)+' · '+x.injuryId:'Tissue reconstruction',x.ready?x.gcu+' GCU · '+x.metabolic+' metabolic · '+x.substrate+' substrate':'Requirements not met')),[],{options:v.genesisRestoration.filter(x=>x.ready).map(x=>({targetId:x.targetId,intent:x.intent}))}));
 const nativeRecovery=(v.combatRecoveryOptions??[]).filter(x=>x.system!=='ordinary'&&x.ready);
 if(nativeRecovery.length)out.push(panel('native-recovery','Available native recovery',nativeRecovery.map(x=>row(label(x.kind)+(x.site?' · '+label(x.site):''),[
  x.hpGain?'+'+x.hpGain+' HP':x.possibleGain?'+'+x.possibleGain+' '+label(x.resource):null,
  x.possibleIntegrityGain?'+'+x.possibleIntegrityGain+' integrity':null,
  x.possibleStrainRelief?'-'+x.possibleStrainRelief+' strain':null,
  x.possibleChargeGain?'+'+x.possibleChargeGain+' GCU':null,
  x.vitalCost?x.vitalCost+' Vital Force':null,x.gcuCost?x.gcuCost+' GCU':null,x.metabolicCost?x.metabolicCost+' metabolic':null,
  x.strain?'+'+x.strain+' strain':null,x.material?x.material.amount+' '+label(x.material.item):null,
  x.reservoir?'from '+label(x.reservoir):null,x.manaCost?x.manaCost+' mana':null,x.seconds+'s'
 ].filter(Boolean).join(' · '))),[],{options:nativeRecovery.map(x=>({...x}))}));
 const nativeCombat=(v.combatOptions??[]).filter(x=>x.system&&x.ready);
 if(nativeCombat.length)out.push(panel('native-combat','Ready native combat applications',nativeCombat.map(x=>row(x.description,[x.delivery?x.delivery.amount+' '+label(x.delivery.kind):null,label(x.tempo),...(x.expenditure??[]).map(e=>e.amount+' '+label(e.resource))].filter(Boolean).join(' · '))),[],{options:nativeCombat.map(x=>({targetId:x.targetId,intent:'attempt',system:x.system,...(x.delivery?{delivery:x.delivery}:{}),...(x.funding?{funding:x.funding}:{}),...(x.renewalRequired?{renewalRequired:x.renewalRequired}:{})}))}));
 if(v.party?.length)out.push(panel('party','Travelling companions',v.party.flatMap(x=>[row(x.name,(x.beastBond?'Taming bond · ':'')+(x.together?(x.ready===false?'Recovering or unwilling':'Present'):'Separated')),...(x.rewardShare||x.expenseShare?[row('Reward share',x.rewardShare,'%'),row('Field expense share',x.expenseShare,'%')]:[])]),[],{options:v.party.flatMap(x=>[...(x.intent?[{targetId:x.targetId,intent:x.intent,inputs:x.inputs}]:[]),...(x.senseRequest?[x.senseRequest]:[])])}));
 if(v.partyExpenses?.length)out.push(panel('party-expenses','Unsettled field expenses',v.partyExpenses.map(x=>row(label(x.item),x.amount,'coins')),[],{options:v.partyExpenses.map(x=>({targetId:x.targetId,intent:x.intent,inputs:x.inputs}))}));
 if(v.localExpeditions?.length)out.push(panel('expeditions','Local expedition agreements',v.localExpeditions.flatMap(x=>[row(x.name,label(x.status)),row('Companion wage share',x.wageShare,'coins'),row('Companion expense share',x.feeShare,'coins'),...(x.personalCoinDelta!==undefined?[row('Your settled coin change',x.personalCoinDelta,'coins')]:[])]),[],{options:v.localExpeditions.filter(x=>x.intent).map(x=>({targetId:x.targetId,intent:x.intent,...(x.inputs?{inputs:x.inputs}:{})}))}));
 if(v.career?.length)out.push(panel('career','Professions',v.career.map(x=>row(label(x.profession)??'Profession',x.title))));
 if(v.inventory?.length)out.push(panel('inventory','Inventory',v.inventory.map(x=>row(x.name,x.quantity))));
 if(v.carriedLoad)out.push(panel('carried-load','Carried load',[row('Known mass',v.carriedLoad.knownKg,'kg'),row('Supported capacity',v.carriedLoad.capacityKg,'kg'),row('Unmeasured units',v.carriedLoad.unknownUnits),row('Overloaded',v.carriedLoad.overloaded?'Yes':'No')]));
 if(v.storage?.length)out.push(panel('storage','Storage equipment',v.storage.map(x=>row(x.name,x.kg?x.usedKg+' / '+x.kg+' kg':x.usedUnits+' / '+x.units)),[],{sections:v.storage.map(x=>section(x.name,x.contents.map(i=>row(i.name,i.quantity))))}));
 if(v.portableItems?.length)out.push(panel('portable-items','Carried item actions',v.portableItems.map(x=>row(x.name,label(x.intent)+(x.injury?' · '+x.injury:x.hp?' · '+x.hp+' HP':x.stamina?' · '+x.stamina+' stamina':'')))));
 if(v.worldEvents?.length)out.push(panel('events','Known world events',v.worldEvents.flatMap(x=>[row(x.name,x.status),...(x.survey?[row('Survey window closes',x.closesAt)]:[]),...(x.decision?[row('Diplomatic outcome',label(x.decision))]:[]),...(x.service?[row('Requested service',label(x.service)),row('Service wage',x.wage,'coins')]:[]),...(x.recovery?[row('Requested recovery',label(x.recovery)),row('Condition at opening',x.opening),row('Current condition',x.current)]:[])])));
 if(v.justiceCases?.length||v.justiceOptions?.length||v.judicialNotices?.length||v.judicialBounties?.length)out.push(panel('justice','Judicial record',[
  ...(v.judicialBounties??[]).flatMap(x=>[row('Known bounty · '+label(x.suspect),x.reward,'coins'),row('Funding',x.funded?'Available':'Unavailable')]),
  ...(v.judicialNotices??[]).flatMap(x=>[row('Published decision · '+label(x.jurisdiction),label(x.procedure)+' · '+x.status),row('Subject',label(x.suspect)),row('Judgment revision',x.revision),row('Published fine',x.fine,'coins')]),
  ...(v.justiceCases??[]).flatMap(x=>[
   row(label(x.law),x.overdue?'Overdue':x.status),row('Case',label(x.id)),
   row(x.collected?'Fine collected':x.status==='paid'?'Fine paid':'Fine',x.fine,'coins'),row('Relief',x.relief===undefined?undefined:x.relief?'Granted':'Denied'),
   row('Injured party',label(x.victim)),row('Attempted offense',x.attempted?'Yes':undefined),
   row('Custody',label(x.custodyStatus)),row('Custody term',x.custodySeconds,'seconds'),row('Custody ends',x.custodyUntil),
   row('Property returned',x.propertyReturned?'Yes':undefined),row('Restitution required',x.restitutionRequired?'Yes':undefined),
   ...(x.dueAt!==undefined&&x.status==='assessed'?[row('Payment deadline',x.dueAt)]:[])
  ]),
  ...(v.justiceOptions??[]).map(x=>row(x.description,x.seconds+'s'))
 ],[],{options:(v.justiceOptions??[]).map(x=>({targetId:x.targetId,intent:x.intent,...(x.inputs?{inputs:x.inputs}:{})}))}));
 return {revision:v.revision,time:v.time,...(v.date?{date:structuredClone(v.date)}:{}),windows:monetaryRows(out,v.currencyUnit)};
}
// LC-01 presentation selection. The older complete projection remains
// available to existing callers; the live host chooses only relevant records.
const cultivationKinds=new Set(['martial',...systems.map(x=>x[0]),'inheritance-training','native-combat','native-recovery','genesis-restoration','sustained-reinforcement','martial-techniques','arcane-principles','runic-glyphs','runic-patterns']);
// All specialised records consume the existing actor-scoped view. No raw
// foreign account, undisclosed route, opponent state or private NPC goal.
// A public view of the settlement is useful to a visitor. Only the
// existing treasury permission qualifies an actor to administer it.
function civicRecords(v,personal=false){
 const treasuries=v.institutionalTreasuries??[];
 const offices=new Set(treasuries.map(t=>t.id).filter(Boolean));
 const settlements=(v.civilianSettlements??[]).filter(x=>!personal||offices.has(x.owner));
 const out=[],add=(kind,title,rows)=>{const record=panel(kind,title,rows);if(record.rows.length)out.push(record);};
 add('domain','Settlement administration',settlements.flatMap(x=>[row(x.name,label(x.owner)),row('Residents',x.resident),row('Displaced',x.displaced),row('Infrastructure',x.infrastructure),row('Stability',x.stability),row('Confidence',x.governance?.confidence),row('Grievances',x.governance?.grievances),row('Food stock',x.food),row('Daily food requirement',x.need),row('Food reserve',x.foodReserveDays,'days'),row('Daily production',x.production),row('Net food per day',x.netFoodPerDay),row('Shortage days',x.shortageDays)]));
 add('treasury','Authorised fiscal records',[...treasuries.flatMap(x=>[row(x.name,x.coins,'coins'),row('Institutional reserve',x.reserveCoins,'coins'),row('Military budget',x.militaryFunds,'coins')]),...settlements.filter(x=>x.fiscal).flatMap(x=>[row(x.name,x.fiscal.coins,'coins'),row('Protected reserve',x.fiscal.reserveCoins,'coins'),row('Levy',x.fiscal.levyPercent,'%'),row('Daily cap',x.fiscal.dailyCap,'coins')])]);
 return out;
}
const skillName=(c,k)=>c?.techniques?.find(t=>t.skill===k)?.name??label(k);
const toolWearRows=wear=>(wear??[]).map(c=>row(label(c.item)+' integrity',c.remaining+'/'+c.maximum));
function professionalSkills(c,showExperience){
 const rows=[];
 // A known account can be studied before any successful application.
 // Neither the source fact nor a private method key belongs on the panel.
 for(const t of c.techniques??[]){
  const d=c.skillDegrees?.[t.skill];
  rows.push(row(t.name,[t.stage,d?.name,num(t.mastery)?t.mastery+' mastery':null].filter(Boolean).join(' · ')));
  if(showExperience&&d?.experience)rows.push(row('Unapplied skill experience',d.experience.available+' / '+d.experience.capacity,'SXP'));
 }
 for(const [k,d] of Object.entries(c.skillDegrees??{})){
  if(c.techniques?.some(t=>t.skill===k))continue;
  rows.push(row(label(k),d.name),row(label(k)+' mastery',d.mastery));
  if(showExperience&&d.experience)rows.push(row('Unapplied skill experience',d.experience.available+' / '+d.experience.capacity,'SXP'));
 }
 // Older projections may show a known skill without a degree.
 for(const [k,n] of Object.entries(c.mastery??{}))if(!Object.hasOwn(c.skillDegrees??{},k)&&!c.techniques?.some(t=>t.skill===k))rows.push(row(label(k)+' mastery',n));
 for(const k of c.qualifications??[])rows.push(row('Qualification',label(k)));
 for(const k of c.specialisations??[])rows.push(row('Specialisation',label(k)));
 return rows;
}
const distinctionRows=c=>(c.distinctions??[]).map(x=>row('Distinction',x.name??x.title??(typeof x==='string'?x:undefined)));
function specialisedRecords(v,academies,structures,grouped){
 const out=[],add=(kind,title,rows,extra={})=>{const p=panel(kind,title,rows,[],extra);if(p.rows.length||p.options?.length)out.push(p);};
 const options=(rows,intent)=>rows.map(x=>({targetId:x.targetId,intent:x.intent??intent,...(x.inputs?{inputs:x.inputs}:{})}));
 add('fighting-styles','Fighting styles',(v.fightingStyles??[]).flatMap(m=>m.moves.map(x=>
  row(m.name,[x.name,label(x.form),x.stage??movementStage(x.rank,x.proven),
   ...(x.foundation?.missing??[]).map(r=>'Needs '+(r.kind==='moves'?x.foundation.requiresMoves.find(y=>y.move===r.key).name:
    r.minimumStage?label(r.key)+' · '+r.minimumStage:
    label(r.key)+' '+r.current+'/'+r.minimum+(r.kind==='quality'?'%':'')))].join(' · ')))));
 add('skills','Skills and qualifications',[...(v.practicalSkills??[]).map(e=>row(label(e.skill)+' practice',skillStage(e.tier??e.bonus)+' · '+signed(e.bonus)+' · '+(e.next?e.practice+' / '+e.next:'complete'))),...(v.career??[]).flatMap(c=>[row(c.title,list(c.skills?.filter(k=>!c.techniques?.some(t=>t.skill===k)))),...professionalSkills(c,true)])]);
 add('skill-legacy','Exceptional skill and cultural legacy',[...(v.skillAttainments??[]).map(x=>row(label(x.skill),'Beyond conventional mastery')),...(v.skillEpithets??[]).map(x=>row(x.title,label(x.skill)+' · '+x.community))]);
 add('reputation','Known reputation',[...(v.career??[]).flatMap(c=>[row(c.title,c.reputation),...distinctionRows(c)]),...(v.audienceReputation??[]).flatMap(x=>[row(x.subject+' · '+x.audienceName,label(x.attitude)+' ('+x.kind+')'),row('Reported standing',x.text)])]);
 add('academy','Academy record',[...academies.flatMap(x=>[row(x.name,x.title),row('Standing',x.standing)]),...(v.academicAssessments??[]).flatMap(x=>[row(label(x.edition)+(x.track?' · '+label(x.track):''),x.success?'Passed':'Unsuccessful'),row('Assessed score',x.score)]),...(v.studentCircles??[]).flatMap(x=>[row(x.name,label(x.role)??'Disclosed circle'),row('Membership',x.members+' / '+x.capacity)])]);
 add('academic-register','Published academic results',(v.academicBoards??[]).flatMap(b=>[row('Edition',label(b.edition)),row('Subject',label(b.track)),row('Cohort',label(b.cohort)),row('Basis',b.basis),...b.entries.map(x=>row('#'+x.rank+' '+x.name,x.score))]));
 add('arena','Known arena contests',(v.arenaContests??[]).flatMap(x=>[row(x.participants.map(p=>p.name).join(' / '),label(x.status)),row('Winner',x.winner==='draw'?'Draw':x.participants.find(p=>p.id===x.winner)?.name)]),{options:options(v.arenaOptions??[],'attempt')});
 add('arena-ranking','Published arena standings',(v.arenaBoards??[]).flatMap(b=>[row('Season',label(b.season)),...b.entries.map(x=>row('#'+x.rank+' '+x.name,x.points,'points'))]));
 add('commerce','Commerce and exchange',[...(v.career??[]).filter(c=>['commerce','workshop-service'].includes(c.profession)).map(c=>row(c.title,c.reputation,'reputation')),...(v.settlements??[]).filter(x=>x.exchange).flatMap(x=>[row(x.name,label(x.type)),row('Available '+label(x.item),x.stock)])]);
 add('commissions','Workshop commissions',(v.commissions??[]).flatMap(x=>[row(label(x.id),label(x.status)),row('Agreed price',x.price,'coins'),row('Minimum quality',x.minimumQuality,'%')]));
 add('artifacts','Works and facilities',[
  ...(v.workGrades??[]).flatMap(x=>[row('Work',x.name),...gradeRows(x)]),
  ...(v.inventory??[]).filter(x=>x.creation||x.inscriptions?.length||x.integrity).flatMap(x=>[row(x.name,x.quantity),...gradeRows(x.creation),...creationMethodRows(x.creation?.methods)]),
  ...(v.facilities??[]).flatMap(x=>structures.has(x.item)?
   grouped?[]:[row('Facility',x.name),...gradeRows(x)]:[row('Facility',x.name),...gradeRows(x),row('Location',label(x.location))])]);
 add('research','Research opportunities',(v.researchOptions??[]).flatMap(x=>{
  const p=x.practice,c=p&&v.career?.find(c=>c.profession===p.profession);
  return [row(x.description,x.seconds,'seconds'),row('Mana cost',x.cost),row('Required tools',amounts(x.tools)),row('Required samples',amounts(x.samples)),
   ...(x.language?[row('Required linguistic competence',Object.entries(x.language.mastery).map(([k,n])=>label(k)+' '+n).join(' · ')),row('Comprehension',x.languageReady?'Ready':'Requires study')]:[]),
   ...(p?[row(label(p.profession)+' practice',p.skills.map(k=>skillName(c,k)).join(' · ')||undefined),row('Learning challenge',p.challenge),
    row('Practical skills',x.practiceReady===false?'Further training needed':x.practiceReady?'Ready':undefined)]:[])];
 }),{options:options((v.researchOptions??[]).filter(x=>x.languageReady!==false&&x.practiceReady!==false),'attempt')});
 add('interpreters','Local interpreters',(v.interpreterOptions??[]).flatMap(x=>[row('Speaker',x.speaker),row('Interpreter',x.interpreter),row('Duration',x.seconds,'seconds')]),{options:options(v.interpreterOptions??[],'interact')});
 add('realm-atlas','Known realms',(v.knownRealms??[]).flatMap(x=>[row(x.name,[x.stratum,x.category,...(x.categories??[])].map(label).filter(Boolean).join(' · ')),row('Aether',label(x.aether)),row('Fabric',label(x.fabric)),...(x.local?[row('Current realm','Present')]:[])]));
 add('rift-atlas','Known rifts',(v.knownRifts??[]).flatMap(x=>[row(x.name,label(x.schedule)),row('Origin',x.from?label(x.from.location):'Uncharted'),row('Destination',x.to?label(x.to.location):'Uncharted'),row('Window opens at',Object.hasOwn(x,'windowOpensAt')?x.windowOpensAt:x.opensAt),row('Window closes at',Object.hasOwn(x,'windowClosesAt')?x.windowClosesAt:x.closesAt),row('Next opening',x.nextOpensAt),row('Stability',x.stability,'%')]));
 add('journey-provisions','Expedition provisions',(v.journeyOptions??[]).flatMap(x=>[row('Destination',label(x.to)),row('Travel time',x.seconds,'seconds'),...(x.weather?[row('Weather',x.weather.condition),row('Visibility',label(x.weather.visibility)),row('Weather restriction',x.weather.closed?'Closed':undefined)]:[]),row('Fatigue',x.fatigue||undefined,'stamina'),row('Required supplies',amounts(x.supplies)),row('Missing supplies',amounts(x.missing)),row('Shelter',x.shelter?x.sheltered?'Carried':label(x.shelter)+' required for protection':undefined),row('Exposure damage',x.exposure,'HP'),row('Availability',x.available?'Ready':label(x.reason))]),{options:options((v.journeyOptions??[]).filter(x=>x.available),'move')});
 add('exploration','Exploration and local passages',[...(v.localSurveys??[]).map(x=>row(x.description,x.seconds,'seconds')),...(v.localPassages??[]).flatMap(x=>[row('Passage to '+label(x.to),x.available?'Available':label(x.reason)),row('Journey',x.seconds,'seconds')]),...(v.frontierOptions??[]).map(x=>row(label(x.intent)+(x.to?' · '+label(x.to):x.item?' · '+label(x.item):''),x.seconds,'seconds')),...(v.frontierEncounters??[]).map(x=>row(x.name,label(x.disposition)))],{options:[...options(v.localSurveys??[],'attempt'),...options((v.localPassages??[]).filter(x=>x.available),'move'),...options(v.frontierOptions??[])]});
 add('politics','Political relationships',[
  ...(v.treaties??[]).map(x=>row(label(x.from)+' / '+label(x.to),label(x.status))),
  ...(v.rivalries??[]).map(x=>row(label(x.from)+' / '+label(x.to),'Rivalry')),
  ...(v.nominations??[]).map(x=>row(label(x.org),'Succession nomination')),
  ...(v.recognitions??[]).flatMap(x=>[row(x.title,label(x.status)),row('Applicant',label(x.applicant)),row('Issuer',label(x.issuer))]),
  ...(v.institutionalPrestige??[]).flatMap(x=>[row(x.title,'Published edition '+x.revision),
   ...x.entries.map(e=>row(e.name,'Rank '+e.rank+' · '+e.score+' recognised objective'+(e.score===1?'':'s')))]),
  ...(v.institutionalContracts??[]).flatMap(x=>[
   row(x.title,label(x.status)),row('Opens at',x.status==='scheduled'?x.opensAt:undefined),
   row('Closes at',['scheduled','open'].includes(x.status)?x.closesAt:undefined),
   row('Published reward',x.reward,'coins'),row('Project funds remaining',x.projectFunds,'coins'),
   ...(x.entries??[]).flatMap(e=>[row(e.name,e.institution===x.winner?'Winner':e.entered?'Entered':'Not entered'),
    row(e.description,e.progress===undefined?undefined:e.progress+' / '+e.required)])
  ])
 ]);
 out.push(...civicRecords(v));
 add('military','Military dispatches',[...(v.military?.units??[]).flatMap(x=>[row(x.name,label(x.location)),row('Active',x.active),row('Reserve',x.reserve),row('Wounded',x.wounded),row('Morale',x.morale),row('Supplies',x.supplies),...(x.intel&&num(v.time)&&v.time-x.intel.time<259200?[row('Observed opposing formations',x.intel.formations),row('Observed native effects',x.intel.nativeSignals),row('Assessed supernatural pressure',label(x.intel.nativeThreat)),row('Attributed opposing institution',label(x.intel.nativeOpponent))]:[])]),...(v.military?.campaigns??[]).flatMap(x=>[row(x.name,label(x.status)),...(x.coalitions?x.coalitions.map((g,i)=>row('Coalition '+(i+1),g.filter(o=>o===g[0]||x.joined?.includes(o)).map(label).join(', '))):[]),...x.fronts.map(f=>row(label(f.location),label(f.terrain)))]),...(v.military?.depots??[]).map(x=>row('Depot '+label(x.id),amounts(x.stock)))]);
 add('agreements','Personal commitments',(v.socialObligations??[]).flatMap(x=>[row(x.kind?label(x.kind):'Agreement',label(x.status)),row('With',x.counterpartyName),row('Due at',x.due),row('Amount',x.amount??x.fee,'coins'),row('Service',label(x.target))]));
 add('religion','Faith and patronage',[...(v.faith?[row('Faith',typeof v.faith==='string'?label(v.faith):label(v.faith.patron))]:[]),...(v.patronage?[row('Recognised organisation',label(v.patronage.organisation)),row('Recognition',label(v.patronage.status)),row('Divinity income',v.patronage.rate?.total,'DP/day'),...(v.patronage.investments??[]).map(x=>row(label(x.kind),label(x.status))),...(v.patronage.shrines??[]).map(x=>row(label(x.id),label(x.status)))]:[]),...(v.patronageOffers??[]).map(x=>row('Offer from '+label(x.patron),label(x.organisation)))]);
 return out;
}
const sceneRecords={ordinary:['character'],dialogue:[],aftermath:['injuries','field-aid','battlefield-evacuation','triage','clinic','medical-supply','native-recovery','ordinary-recovery'],combat:['resources','injuries','field-aid','battlefield-evacuation','combat-position','combat-openings','combat-actions','native-combat','native-recovery','sustained-reinforcement'],exploration:['exploration','geography','settlement','architecture','local-journey','journey-provisions','natural-routes','party'],workshop:['commissions','artifacts','architecture'],training:['fighting-styles','martial','arcane','arcane-principles','runic','runic-glyphs','soul','dimensional','transmutation','covenant','mysticism','godhood','archive-access'],divine:['divinity','godhood','religion'],administration:['domain','geography','court','diplomacy','defence','war','annals','allegiance','settlement','architecture','estates','treasury','military','politics','justice','administrative-orders','capital-market','triage','medical-supply']};
const personalSections=[
 ['Identity',['character','history','affiliations','career','reputation','relationships']],
 ['Lineage',['family']],
 ['Abilities',['martial','arcane','runic','soul','dimensional','transmutation','covenant','mysticism','godhood','martial-techniques','arcane-spells','arcane-principles','runic-glyphs','runic-patterns','skills','fighting-styles','skill-legacy','beast-power','beast-techniques','beast-utilities','beast-manifestation']],
 ['Possessions',['inventory','equipment','storage','carried-load','runic-artifacts']],
 ['Estate',['domain','treasury']]
];
// One explicit personal-record request expands to already available
// projection kinds, never to engine actions or undisclosed facts.
// Section descriptors contain references to selected windows, not copies.
const personalKinds=new Set(personalSections.flatMap(([,kinds])=>kinds));
export function personalRecordSections(windows){
 return personalSections.map(([title,kinds])=>({title,records:kinds.filter(kind=>windows.some(w=>w.kind===kind))})).filter(x=>x.records.length);
}
const validSelection=x=>x===undefined||Array.isArray(x)&&x.length<=40&&x.every(k=>typeof k==='string');
// Only the already disclosed genealogy is available here. Keep actual
// parentage and social care separate, and never infer an edge from a shared
// house, surname or legitimacy label. The subject ID comes from the scoped
// gameplay projection, not an arbitrary actor search.
function knownLineage(v,actorId){
 if(!actorId||!v.living?.name||!v.kinship&&!v.socialParents?.length&&!v.socialChildren?.length)return undefined;
 const nodes=new Map([[actorId,{id:actorId,name:v.living.name,subject:true,...(v.kinship?{legitimacy:v.kinship.legitimacy}:{})}]]);
 for(const r of v.relatives??[])nodes.set(r.id,{id:r.id,name:r.name,legitimacy:r.legitimacy});
 for(const r of [...(v.socialParents??[]),...(v.socialChildren??[])])if(!nodes.has(r.id))nodes.set(r.id,{id:r.id,name:r.name});
 const edges=[],add=(from,to,kind)=>{if(nodes.has(from)&&nodes.has(to)&&!edges.some(e=>e.from===from&&e.to===to&&e.kind===kind))edges.push({from,to,kind});};
 for(const parent of v.kinship?.parents??[])add(parent,actorId,'parent');
 for(const r of v.relatives??[])for(const parent of r.parents??[])add(parent,r.id,'parent');
 for(const r of v.socialParents??[])add(r.id,actorId,r.kind);
 for(const r of v.socialChildren??[])add(actorId,r.id,r.kind);
 return {subject:actorId,nodes:[...nodes.values()],edges};
}
// Expand only already authorised records, with separate native anatomy,
// possessions and professional requirements. No generic rank conversion.
const section=(title,rows)=>({title,rows:rows.filter(x=>x.value!==undefined&&x.value!==null&&x.value!=='')});
function attachSections(all,kind,sections){
 const p=all.find(x=>x.kind===kind),shown=sections.filter(x=>x?.rows.length);
 if(p&&shown.length)p.sections=shown;
}
const formNames={
 personal:'Expression',blade:'Blade form',body:'Body form',concept:'Concept',projection:'Projection',release:'Release',
 domain:'Domain',world:'Personal World',vessel:'Identity vessel',chorus:'Personal Chorus',mark:'Spatial mark',
 aperture:'Pocket aperture',anatomy:'Body form',nursery:'Living graft nursery',guardian:'Joint guardian',
 procession:'Spirit procession',sacred:'Sacred form',votive:'Sacred votive',inscription:'Inscription',
 method:'Technique',benediction:'Benediction',communion:'Communion'
};
// Use only the rooms disclosed at this site. A room name, unlike a target
// or title ID, is part of the authorised description.
const roomUses={custom:'Specialised facility',quarters:'Living quarters',housing:'Housing',works:'Public works',market:'Market',
 workshop:'Workshop',production:'Production',training:'Training',hall:'Hall',road:'Road or bridge',rampart:'Defensive works'};
const roomStates={planned:'Planned',building:'Under construction',complete:'Complete',damaged:'Damaged',ruined:'Ruined',blocked:'Blocked'};
const shiftTime=n=>n%3600===0?n/3600+' h':n%60===0?n/60+' min':n+' s';
function constructionPanel(plots,facilities){
 const rows=[],sections=[];
 for(const site of plots){
  rows.push(row(site.name,site.built*10+' m² built · '+site.planned*10+' m² planned · '+site.units*10+' m² total'));
  if(site.fee)rows.push(row('Site fee on first successful shift',site.fee,'coins'));
  for(const r of site.rooms){
   const pending=r.completed<r.shifts;
   sections.push(section((plots.length>1?site.name+' · ':'')+r.name+' · '+roomStates[r.status],[
    row('Purpose',r.purpose??roomUses[r.service]),row('Floor area',r.units*10,'m²'),
    row('Access',r.access==='public'?'Public':'Private'),
    row('Shifts completed',r.completed+' / '+r.shifts),
    ...(pending?[row('Next shift',r.available===undefined?undefined:r.available?'Available':'Unavailable'),
      row('Each shift',shiftTime(r.seconds)),
      row('Materials per shift',r.materials?.map(x=>x.quantity+' × '+x.name).join(' · ')),
      row('Requires',r.requires?.join(' · '))]:[]),
    row('Integrity',r.integrity?r.integrity.remaining+' / '+r.integrity.maximum:undefined),
    ...gradeRows(facilities.get(r.item)??r),row('Workmanship',r.quality,'%')
   ]));
  }
 }
 return panel('architecture','Sites and buildings',rows,[],{sections});
}
const expressionRow=(kind,name)=>({...row(kind,name),expression:true});
function disciplineDetails(all,v,{noble,expanded=true,patternsOnly}){
 const attach=(kind,sections)=>{if(expanded)attachSections(all,kind,sections);};
 const members=new Map();
 for(const x of v.manifestationGroups??v.personalArts??[]){
  if(!members.has(x.discipline))members.set(x.discipline,[]);
  members.get(x.discipline).push(x,...(x.expressions??[]));
 }
 // Native views carry the live reserves and demonstrations. Join them by
 // foundation, never by display name or by an ID from a different discipline.
 const details=new Map(),supplements=new Map();
 function native(path,form,id,name,rows){
  const records=members.get(path);
  const record=records?.find(x=>x.foundation.form===form&&id!==undefined&&
   (form==='inscription'?x.pattern:x.foundation.id)===id);
  if(record&&!(path==='runic'&&patternsOnly)){
   details.set(record,rows);
   return;
  }
  // Associated practice has its own evidence and may predate a form.
  if(records&&(['method','nursery','communion','benediction','votive','procession','body','blade','concept'].includes(form)||
     form==='inscription'&&!patternsOnly)){
   if(!supplements.has(path))supplements.set(path,[]);
   supplements.get(path).push(expressionRow(formNames[form],name),...rows);
   return;
  }
  return section(name,[row('Form',formNames[form]),...rows]);
 }
 const groups=(o,formed='open')=>Object.entries(o??{}).map(([k,x])=>row(label(k),num(x)?x:num(x[formed])&&num(x.total)?x[formed]+' / '+x.total:undefined));
 
 const timed=(title,x)=>x?section(title,[row('Status',typeof x.active==='boolean'?(x.active?'Active':'Inactive'):undefined),row('Remaining uses',x.remaining),row('Expires at',x.until)]):section(title,[]);
 const m=v.martial?.anatomy;
 if(v.martial)attach('martial',[...(v.martial.personalManifestations??[]).map(x=>
  native('martial',x.bodyForm?'body':x.concept?'concept':'blade',x.id,x.name,[row('Form maturity',x.stage),row('Practice',x.practice+' / '+x.benchmark),row('Status',x.active?'Active':'Inactive'),row(x.concept||x.bodyForm?'Deployments remaining':'Condensed blades remaining',x.remaining),row('Embodied focus',x.activeFocus??x.bodyForm?.focus),row('Stride trigger',x.bodyForm?.minimumAbsorption?x.bodyForm.minimumAbsorption+' extra damage absorbed':undefined),row('Blade capacity',x.maximumBlades),row('Deployment capacity',x.maximumDeployments),row('Concept',x.concept),row('Demonstrated',x.concept?(x.demonstrated?'Yes':'Not yet'):undefined),row('Activation Vital Force',x.activationCost),row('Duration seconds',x.duration),row('Expires at',x.until),...(x.developedApplications??[]).filter(p=>!members.get('martial')?.some(r=>r.shared&&r.foundation.id===p.id)).map(p=>row(p.name,p.demonstrated?'Demonstrated':p.proven?'Proven':p.practice+' / '+p.benchmark))])),
  section('Meridian anatomy',m?[row('Active forms',v.martial.manifestationControl?v.martial.manifestationControl.active+' / '+v.martial.manifestationControl.capacity:undefined),row('Meridians',num(m.meridians)&&num(m.totalMeridians)?m.meridians+' / '+m.totalMeridians:undefined),row('Gates',num(m.gates)&&num(m.totalGates)?m.gates+' / '+m.totalGates:undefined),row('Refined meridians',m.refined),...(m.dantians??[]).map(d=>row(d.name,d.formed?'Formed':'Unformed'))]:[])]);
 attach('arcane',[section('Opened magical structures',[row('Structures',list(v.arcane?.structures))]),timed('Sustained circuit',v.arcane?.intermediate?.sustained),timed('Parallel sustained circuit',v.arcane?.intermediate?.parallelSustained),...(v.arcane?.intermediate?.projections??[]).map(x=>native('arcane','projection',x.spell,x.name,[row('Status',x.active?'Active':'Inactive'),row('Position',x.point?`${x.point.x}, ${x.point.y}`:undefined),row('Demonstrated foundation casts',x.uses),row('Transformed form',x.division?.name),row('Secondary figure',x.echo?`${x.echo.x}, ${x.echo.y}`:undefined),...Object.entries(x.applications??{}).map(([id,n])=>row(v.arcane.spells?.[id]?.name??label(id),`${n} demonstrated casts`))])),...['release','domain'].flatMap(form=>Object.entries(form==='release'?v.arcane?.advanced?.personalReleases??{}:v.arcane?.advanced?.personalDomains??{}).map(([id,x])=>{
  const live=v.arcane.advanced[form],active=live?.active&&live.signature===id;
  return native('arcane',form,id,v.arcane.spells?.[id]?.name??label(id),[row('Status',active?'Active':'Inactive'),row('Expires at',active?live.until:undefined),row('Refinement',list(x.maturation)),
  ...(x.mode==='relay'?[
   row('Outlet formation',x.form),row('Demonstrated outlets',x.relayWitnesses.length+' / '+x.anchors.length),
   row('Live outlets',active?live.anchors?.map(p=>p.x+', '+p.y).join(' · '):undefined)]:[])]);
 })),...Object.entries(v.arcane?.apex?.personalWorlds??{}).map(([id,x])=>native('arcane','world',id,v.arcane.spells?.[id]?.name??label(id),[row('Domain lineage',v.arcane.spells?.[x.domain]?.name??label(x.domain)),row('Status',v.arcane.apex.world?.signature===id&&v.arcane.apex.world.active?'Active':'Inactive'),row('Developed applications',list((x.applications??[]).map(k=>v.arcane.spells?.[k]?.name??label(k)))),row('Demonstrated',list(x.witnessed.map(k=>v.arcane.spells?.[k]?.name??label(k)))),row('Refinement',list(x.maturation??[])),row('Conceptual law',x.layerLaw?.name),row('Layer',x.layerLaw?.form),row('Demonstrated overwrites',x.layerLaw?.uses),row('Expires at',v.arcane.apex.world?.signature===id&&v.arcane.apex.world.active?v.arcane.apex.world.until:undefined)]))]);
 attach('soul',[...(v.soul?.personalVessels??[]).map(x=>native('soul','vessel',x.method,x.name,[row('Architecture',x.presence?.embodied?'Embodied':x.embodied?'Embodiment learned':'Anchored'),row('Appearance',x.appearance),row('Status',x.presence?.active?'Active':'Inactive'),row('Recorded integrity',x.presence?.integrity),row('Recorded consciousness',x.presence?.consciousness),row('Restorations remaining',x.presence?.remaining),row('Witnessed restorations',x.restorations),row('Expires at',x.presence?.until)])),
  ...(v.soul?.personalChoruses??[]).map(x=>native('soul','chorus',x.id,x.name,[row('Appearance',x.appearance),row('Status',x.presence?.active?'Active':'Inactive'),row('Witnessed contacts',x.contacts),row('Transmissions',x.transmissions),row('Active links',x.presence?.active?x.presence.links.length:0),...Object.values(x.applications??{}).map(p=>row(p.name,(p.mode==='relay'?label(p.direction)+' relay · ':'')+p.contacts+' demonstrations'))])),
  ...(v.personalSoulExpressions??[]).map(x=>native('soul','method',x.id,x.name,[row('Practice stage',x.stage),row('Facets',list(x.facets)),row('Active presence required',label(x.presence)),row('Practical applications demonstrated',x.practicalUses)])),
  section('Soul anatomy',groups(v.soul?.anatomy,'formed')),
  section('Soul condition',[row('Integrity',v.soul?.integrity),row('Consciousness',v.soul?.consciousness),row('Authority',v.soul?.authority)]),...Object.entries(v.soul?.manifestations??{}).map(([k,x])=>timed(label(k),x))]);
 attach('dimensional',[...(v.dimensional?.pocket?.personalForm?[native('dimensional','aperture',v.dimensional.pocket.id,v.dimensional.pocket.personalForm.name,[row('Appearance',v.dimensional.pocket.personalForm.appearance),row('Architecture',v.dimensional.pocket.personalForm.interior?'Mobile and Inner World':'Mobile'),row('Status',v.dimensional.pocket.personalForm.presence?.active?'Active':'Inactive'),row('Current expression',v.dimensional.pocket.personalForm.presence?.mode),row('Remaining transfers',v.dimensional.pocket.personalForm.presence?.remaining),row('Witnessed transfers',v.dimensional.pocket.personalForm.transfers),row('Expires at',v.dimensional.pocket.personalForm.presence?.until)])]:[]),...(v.dimensional?.personalMarks??[]).map(x=>native('dimensional','mark',x.id,x.name,[
  row('Appearance',x.appearance),row('Exchanges',x.exchanges),row('Remaining exchanges',x.manifested?.active?x.manifested.remaining:undefined),
  ...Object.values(x.applications??{}).map(p=>row(p.name,(p.mode==='approach'?p.percent+'% approach':label(p.mode))+' · '+p.uses+' uses'))])),
  ...(v.personalSpatialExpressions??[]).map(x=>native('dimensional','method',x.id,x.name,[row('Practice stage',x.stage),row('Routing',list(x.routing)),row('Native application',label(x.application)),row('Practical applications demonstrated',x.practicalUses)])),
  section('Spatial lattice',groups(v.dimensional?.lattice)),
  section('Spatial architecture',[row('Anchor capacity',v.dimensional?.anchorCapacity),row('Load capacity',v.dimensional?.loadCapacity),row('Established anchors',list(v.dimensional?.anchors)),row('Pocket occupancy',v.dimensional?.pocket?.used),row('Pocket capacity',v.dimensional?.pocket?.capacity)]),...['boundary','sanctuary','authority'].map(k=>timed(label(k),v.dimensional?.[k]))]);
 attach('transmutation',[...(v.transmutation?.personalForms??[]).map(x=>native('transmutation','anatomy',x.id,x.name,[row('Anatomy',x.evolves?'Graft nursery':x.response==='ablative'?'Ablative living armor':x.expressionKind==='renewal-seed'?'Regenerative seed form':'Reserve-organ body'),row('Status',x.active?'Active':'Inactive'),row('Appearance',x.appearance),row('Plate response',x.active&&x.reserve==='critical'?'Only on a disabling hit':undefined),row(x.response==='ablative'?'Cultivated plate anatomy':'Cultivated organs',list(x.organs.map(label))),row(x.response==='ablative'?'Intact plates':'Expressed spare organs',list(x.spares.map(label))),row(x.response==='ablative'?'Witnessed ablation':'Witnessed replacement',list(x.witnessed.map(label))),...Object.values(x.applications??{}).map(p=>row(p.name,p.uses>0?'Demonstrated · '+p.uses:'Learned')), ...(x.active&&!x.evolves&&v.transmutation.activeManifestationPresence?.foundation===x.id?[row('Metabolic relief',v.transmutation.activeManifestationPresence.metabolicRelief),row('Regulatory strain relief',v.transmutation.activeManifestationPresence.strainRelief),row('Tissue reconstruction bonus',v.transmutation.activeManifestationPresence.tissuePercent? v.transmutation.activeManifestationPresence.tissuePercent+'%':undefined),row('Locomotion efficiency',v.transmutation.activeManifestationPresence.locomotionEfficiency+'%')]:[])])),
  ...(v.transmutation?.livingStructures??[]).filter(x=>x.nursery).map(x=>native('transmutation','nursery',x.id,x.nursery.name,[row('Site',x.id),row('Appearance',x.nursery.appearance),row('Cultivated reserve',list(x.nursery.spares.map(label))),row('Growth cycles',x.nursery.cycles),row('Foundation',x.nursery.foundation)])),
  ...(v.personalGenesisExpressions??[]).map(x=>native('transmutation','method',x.id,x.name,[row('Practice stage',x.stage),row('Native application',label(x.application)),row('Cellular node',label(x.coupling.node)),row('Metabolic channel',label(x.coupling.channel)),row('Practical applications demonstrated',x.practicalUses)])),
  section('Genesis matrix',groups(v.transmutation?.matrix?.axes)),
  section('Biological adaptations',[row('Strain',v.transmutation?.strain?.current),row('Strain limit',v.transmutation?.strain?.maximum),row('Modifications',list(v.transmutation?.modifications)),row('Integrated modifications',list(v.transmutation?.integrated)),row('Metamorphic form',label(v.transmutation?.metamorphosis?.kind))]),timed('Metamorphosis',v.transmutation?.metamorphosis),...(v.transmutation?.parallelAdaptation?[section('Parallel biological adaptation',[row('Response',label(v.transmutation.parallelAdaptation.mode)),row('Status',v.transmutation.parallelAdaptation.active?'Active':'Inactive'),row('Remaining uses',v.transmutation.parallelAdaptation.uses),row('Expires at',v.transmutation.parallelAdaptation.until)])]:[])]);
 attach('covenant',[...(v.covenant?.personalGuardians??[]).map(x=>native('covenant','guardian',x.target,x.name,[row('Protecting',x.protect==='spirit'?'Spirit':'Practitioner'),row('Appearance',x.appearance),row('Spirit',label(x.spirit)),row('Pact',label(x.pact)),row('Status',x.active?'Active':'Inactive'),row('Expression',x.mode==='projection'?'Distant projection':'Local cooperation'),row('Protection channel',label(x.channel)),row('Remaining contacts',x.remaining),row('Prepaid capacity',x.capacity)])),
  ...(v.covenant?.personalProcessions??[]).map(x=>native('covenant','procession',x.mission,x.name,[row('Status',x.active?'Active':'Inactive'),row('Witnessed crossings',x.crossings),row('Ward channel',label(x.ward)),row('Founding route',label(x.route)),row('Founding route demonstrations',x.routes[x.route]??0),...Array.from(new Map([...(x.applications??[]),...(x.approvedDesigns??[]).flatMap(d=>d.applications??[])].map(p=>[p.route,p])).values()).map(p=>row(p.name,(x.routes[p.route]??0)+' demonstrated crossings'))])),
  ...(v.covenant?.personalCommunions??[]).map(x=>native('covenant','communion',x.id,x.name,[row('Practice stage',x.stage),row('Spirit',label(x.spirit)),row('Facets',list(x.facets)),row('Voluntarily shared teachings',x.teachings)])),
  section('Covenant nexus',groups(v.covenant?.nexus?.groups)),
  section('Known pacts',(v.covenant?.pacts??[]).map(p=>row(label(p.id),p.overdue?'Overdue':label(p.state?.status)??'Not sealed'))),
  section('Resonance strain',[row('Current',v.covenant?.strain?.current),row('Limit',v.covenant?.strain?.maximum)])]);
 attach('mysticism',[...(v.mysticism?.manifestation?.personal?[native('mysticism','sacred',v.mysticism.manifestation.mission,v.mysticism.manifestation.personal.name,[row('Embodiment',v.mysticism.manifestation.personal.capability==='radiance'?'Sacred radiance':v.mysticism.manifestation.personal.capability==='bridge'?'Evolved sacred passage':'Sacred traversal embodiment'),row('Appearance',v.mysticism.manifestation.personal.appearance),row('Granted function',label(v.mysticism.manifestation.personal.capability)),row('Traveller',label(v.mysticism.manifestation.personal.traveller)),row('Radiance channel',v.mysticism.manifestation.personal.channel?label(v.mysticism.manifestation.personal.channel):undefined),row('Status',v.mysticism.manifestation.active?'Active':'Inactive'),row('Remaining uses',v.mysticism.manifestation.remaining),row('Expires at',v.mysticism.manifestation.until)])]:[]),...(v.mysticism?.personalVotives??[]).map(x=>native('mysticism','votive',x.mission,x.name,[row('Status',x.active?'Active':'Inactive'),...(x.applications??[]).map(p=>row(p.name,(x.demonstrated[p.mode]??0)+' demonstrations')),row('Last-contact sacrifices',x.demonstrated.sacrifice??0)])),
  ...(v.mysticism?.personalBenedictions??[]).map(x=>native('mysticism','benediction',x.id,x.name,[row('Practice stage',x.stage),row('Sacred site',label(x.site)),row('Concentration',x.focus),row('Demonstrations',x.demonstrations)])),...['manifestation','sanctification','domain','incarnation','sanctum'].filter(k=>k!=='manifestation'||!v.mysticism?.manifestation?.personal).map(k=>timed(label(k),v.mysticism?.[k]))]);
 attach('godhood',[...(v.godhood?.personalResonances??[]).map(x=>section(x.name,[row('Personal expression',x.stage),row('Essence investment',x.investment),row('Sources examined',x.sourcesExamined)])),
  section('Divine firmament',groups(v.godhood?.firmament?.groups,'opened')),
  section('Established domain',[row('Domain',label(v.godhood?.domain)),row('Reservoir balance',v.godhood?.reservoir?.balance,'DEU')]),timed('Manifestation',v.godhood?.manifestation)]);
 attach('arcane-spells',Object.values(v.arcane?.spells??{}).map(x=>section(x.name,[row('Formula status',x.proven?'Proven':'Unproven'),row('Minimum circle',x.minimum),row('Effective minimum',x.effectiveMinimum),row('Applications',list(x.applications)),row('Sustained circuit required',x.sustained?'Yes':undefined)])));
 attach('runic-patterns',[...(v.runic?.personalManifestations??[]).map(x=>native('runic','inscription',x.id,x.name,[row('Inscription stage',x.stage),row('Demonstrated',list(x.demonstrated)),row('Intended applications',list(x.applications)),row('Calibration',x.calibration),...(x.threshold?.mode==='return'?[row('Return threshold',x.threshold.active?(x.threshold.awaitingReturn?'Awaiting return':'Awaiting first crossing'):'Inactive'),row('Contacts left',x.threshold.remaining)]:[]),...(x.lattice?[row('Lattice',x.lattice.active?'Active':'Inactive'),row('Conduit',x.lattice.conduit?'Established':'Not established'),...(x.lattice.applications??[]).map(p=>row(p.name,p.demonstrated?.length?'Demonstrated: '+p.demonstrated.map(label).join(', '):'Coordinated; not yet demonstrated'))]:[])])),...Object.entries(v.runic?.patterns??{}).map(([k,x])=>section(label(k),[row('Applications',list(x.applications)),row('Glyph load',x.load),row('Nominal activation cost',x.mu,'MU'),row('Wear',x.wear)]))]);
 const balance=x=>!x.contest?'Source controls the form':
  ({source:'Source has stronger Soul output',aspect:'Other bearer has stronger Soul output',equal:'Soul output is equal'})[x.control];
 function authoredRows(art,relative,root){
  const risk=x=>x.controlState==='steady'?' · Full bodily control':x.controlState==='partial'?' · Partial bodily control':
   x.bodily?' · Movement at risk':'';
  const growth=art.passedOn?row('Status','Passed on'):art.sacrificedFor?row('Permanently sacrificed for',art.sacrificedFor):
   art.retiredBy?row('Surrendered for',relative(art.retiredBy)):art.refinementOnly?row('Growth','Refinement only'):null;
  const applicationName=k=>art.responses.find(r=>r.id===k)?.name;
  const techniques=art.retiredBy||art.sacrificedFor||art.passedOn||art.dismissed||art.suppressed||art.usurped?[]:art.responses.map(x=>{
   const w=x.when,missing=[];
   if(w?.stage&&!stageReached(art.maturity,w.stage))missing.push(maturityName[w.stage]);
   const inactive=missingFormCount(art,x);
   if(inactive)missing.push(inactive===1?'a specific active form':inactive+' additional active forms');
   for(const k of w?.mastered??[])if(!art.mastered?.includes(k))missing.push('mastery of '+applicationName(k));
   for(const k of w?.proven??[])if(!Object.hasOwn(art.demonstrations,k)&&!w.mastered?.includes(k))missing.push(applicationName(k));
   const uses=Object.hasOwn(art.demonstrations,x.id)?art.demonstrations[x.id]:0;
   const evidence=uses?uses+' successful '+(uses===1?'use':'uses'):'Untried';
   return row(x.name,missing.length?'Requires '+missing.join(' · '):art.mastered?.includes(x.id)?'Mastered · '+evidence:evidence);
  });
  return [row('Appearance',art.appearance),row('Principle',art.principle),
   row(root?'Manifestation maturity':'Expression maturity',maturityName[art.maturity]),row('Latest milestone',art.milestones?.at(-1)?.name),
   ...(art.anchor?anchorRows(art.anchor):[]),...(art.resets?[row('Manifestation resets',art.resets)]:[]),
   ...(art.archive??[]).map(x=>row('Archived manuscript',x.title+' · '+x.passages+(x.passages===1?' passage':' passages'))),
   ...(art.activeForms??[]).flatMap(x=>formRows(x,v.time)),
   ...(art.emptyForms??[]).map(x=>row('Empty reserve',x.name+' · 0 / '+x.capacity)),
   ...(art.reserve??[]).filter(x=>!art.activeForms?.some(y=>x.item===y.item)).map(x=>row('Held in reserve',x.name)),
   ...(art.legacy?[row('Generation',art.generation),row(art.generation?'Inherited applications':'Shared applications',list(art.legacy.map(x=>x.name)))]:[]),
   ...(art.usurped?[row('Status','Control lost')]:[]),
   ...(art.independent?[row('Form','Independent')]:[]),
   ...(art.origins?originRows(art.origins):[]),
   ...(art.tie?[row('Form',art.dismissed?'Dismissed':art.suppressed?'Suppressed':'Linked'),row('Control',balance(art.tie)),row('Reach',art.tie.reach),backlashRisk(art.tie),voluntaryRow(art.tie)]:[]),
   ...(art.aspects??[]).flatMap(x=>[row(x.name,x.dismissed?'Dismissed':(x.suppressed?'Suppressed · ':'')+balance(x)+risk(x)),backlashRisk(x),voluntaryRow(x)]),
   ...(art.evolves?[row(art.evolution==='replace'?'Replaced':'Evolved from',relative(art.evolves))]:[]),...(growth?[growth]:[]),...techniques];
 }
 // Keep detail inside the authorised discipline record. Never open an
 // extra scene panel or expose an unawakened or hidden path.
 if(expanded&&!noble)for(const x of v.resourceMastery??[]){
  const p=all.find(y=>y.kind===x.system);
  if(!p)continue;
  const q=x.quality;
  (p.sections??=[]).push(section('Resource quality',[
   row('Purity',q.purity+'%'),row('Density',q.density+'%'),row('Stability',q.stability+'%'),row('Affinity',q.affinity+'%'),
   row('Potency',q.potency+'%'),row('Throughput',q.throughput+'%'),row('Recovery',q.recovery+'%'),
   ...(x.energy?[row('Current flow',x.energy.flow+(x.energy.load?' · '+x.energy.load+'% load · settles in '+x.energy.settlesIn+'s':''))]:[]),
   ...(x.energy?.stability<q.stability?[row('Stability now',x.energy.stability+'%')]:[])]),
   section('Specialised practice',Object.values(x.skills).map(k=>
    row(k.label,(k.stage??skillStage(k.bonus))+(k.demonstrated>k.practiceBonus?' (demonstrated)':'')+
     (k.next?' · '+k.practice+' / '+k.next+(k.routineRate===25?' · drills 25%':''):' · complete')))));
 }
 for(const [path,records] of members){
  const root=records[0];
  let p=all.find(x=>x.kind===path);
  if(!p&&!noble&&records.some(x=>x.legacy)){
   const title=systems.find(x=>x[0]===path)?.[1]??'Martial';
   p=panel(path,title,[row('Native training','Not begun')]);all.push(p);
  }
  if(!p)continue;
  const relative=id=>records.find(x=>x.foundation.form==='personal'&&x.foundation.id===id)?.name;
  const rows=records.flatMap(art=>{
   const form=art.foundation.form,kind=art.shared?'Application':formNames[form]??'Expression';
   const heading=art===root?row('Foundation',kind):expressionRow(kind,art.name);
   if(form==='personal')return [heading,...authoredRows(art,relative,art===root)];
   const source=art.evolves??art.parent;
   const ancestor=source&&records.find(x=>x!==art&&(form==='inscription'?x.pattern:x.foundation.id)===source&&
    (form==='concept'?['blade','concept'].includes(x.foundation.form):x.foundation.form===form));
   return [heading,...(ancestor?[row('Evolved from',ancestor.name)]:[]),
    ...(details.get(art)??[row('Appearance',art.appearance),row('Form maturity',art.stage),row('Concept',art.effect),row('Focus',art.focus)]),
    row('Peak absorption',art.peakAbsorption),row('Traversal',art.traversed?'Demonstrated':undefined),
    row('Demonstrated',!details.has(art)&&art.witnessed===true?'Yes':undefined)];
  });
  (p.sections??=[]).push(section(root.name,[...rows,...(supplements.get(path)??[])]));
 }
}
function recordDetails(all,v,actorId,noble,patternsOnly){
 disciplineDetails(all,v,{noble,patternsOnly});
 const attach=(kind,sections)=>attachSections(all,kind,sections);
 const runes={...v.runic?.artifacts,...Object.fromEntries(Object.entries(v.portableRunes??{}).filter(([,x])=>actorId&&x.owner===actorId))};
 if(Object.keys(runes).length)all.push(panel('runic-artifacts','Owned Runic artifacts',Object.entries(runes).map(([k,x])=>row(label(k),x.proven?'Proven':'Unproven')),[],{sections:Object.entries(runes).map(([k,x])=>section(label(k),[row('Pattern',label(x.pattern)),row('Charge',x.charge),row('Charge capacity',x.capacity),row('Integrity',x.integrity),row('Grade',x.grade),row('Location',label(x.location))]))}));
 attach('inventory',(v.inventory??[]).map(x=>section(x.name,[row('Quantity',x.quantity,x.material?.unit),row('Mass per item',x.massKg,'kg'),...gradeRows(x.creation),...creationMethodRows(x.creation?.methods),row(x.creation?'Material grade':'Grade',x.material?.grade),row('Rarity',label(x.material?.rarity)),row('Form',label(x.material?.form)),row('Purity',x.material?.purity,'%'),row('Condition',x.material?.condition,'%'),row('Origin',x.material?.origin),row('Workmanship',x.creation?.quality,'%'),row('Time to consume',x.creation?.serving?.seconds,'s'),...(x.work?.transcript?[row('Copy',x.work.excerpt?'Extract':'Full transcript'),row('Edition',x.work.edition),row('Passages',x.work.passages),row('Reading time',x.work.readingSeconds,'s')]:[]),...(x.creation?.work?[row('Edition',x.creation.work.edition),row('Passages',x.creation.work.passages),row('Reading time',x.creation.work.readingSeconds,'s')]:[]),row('Integrity',x.integrity?x.integrity.remaining+' / '+x.integrity.maximum:undefined),...Object.entries(x.material?(x.material.properties??{}):(x.creation?.properties??x.functionalProperties??{})).map(([k,n])=>row(label(k),n)),row('Known traits',list(x.material?.traits))])));
 // Equipment on loan may be absent from ordinary stock. Use its
 // authorised form name in the equipment record as well.
 const gear=Object.entries(v.equipment??{});
 const gearName=item=>v.inventory?.find(i=>i.item===item)?.name??
  v.personalArts?.flatMap(x=>x.activeForms??[]).find(x=>x.item===item)?.equipmentName??label(item);
 const techniqueRows=x=>[row('Known technique',x.technique?.name),row('Activation mana',x.technique?.mana,'MU'),
  row('Remaining cooldown',x.technique?.remainingCooldown,'s')];
 const equipmentRows=x=>{
  const integrity=row('Integrity',x.integrity?x.integrity.remaining+' / '+x.integrity.maximum:undefined);
  if(!x.routes?.length)return [row('Delivery channel',label(x.channel)),row('Training load',x.massKg,'kg'),
   row('Capacity',x.capacity),integrity,...techniqueRows(x)];
  // Each route is an alternative delivery through the same object.
  // Present its own capacity and technique against one shared condition.
  return [integrity,...x.routes.flatMap(r=>[
   row('Delivery channel',label(r.channel)),row('Discipline',r.system==='martial'?'Martial':systems.find(([id])=>id===r.system)?.[1]),
   row('Capacity',r.capacity),row('Accuracy',r.accuracy),...techniqueRows(r)
  ])];
 };
 if(gear.length)all.push(panel('equipment','Equipped possessions',gear.map(([k,x])=>row(label(k),gearName(x.item))),[],
  {sections:gear.map(([k,x])=>section(label(k),equipmentRows(x)))}));
 attach('career',(v.career??[]).map(c=>section(c.title,[
  row('Primary skill',skillName(c,c.primarySkill)),...professionalSkills(c,false),row('Reputation',c.reputation),
  ...professionalHistoryRows(c.history),
  ...(c.completedCommissions?[row('Commissions delivered',c.completedCommissions)]:[]),
  ...(c.recognitions??[]).filter(x=>x!==c.title).map(x=>row('Recognition',x)),...distinctionRows(c)
 ])));
 attach('affiliations',(v.memberships??[]).map(x=>section(x.name,[row('Position',x.title),row('Role',label(x.role)),row('Standing',x.standing)])));
}
// Use the same planner-filtered choices already supplied to the scene. The
// presentation is read-only and does not resolve or create actions.
function contextualActivityRecords(all,v,localOptions,administration,noble){
 const add=(kind,title,rows,options=[],sections=[])=>{if(rows.some(x=>x.value!==undefined&&x.value!==null)||options.length)all.push(panel(kind,title,rows,[],{options,sections:sections.filter(x=>x.rows.length)}));};
 const point=p=>p&&num(p.x)&&num(p.y)?p.x+', '+p.y:undefined;
 const visits=[];
 // Only publicly available choices already checked for this bearer.
 for(const option of localOptions??[]){
  const link=option.manifestationLink,form=option.form??option.manifestationForm;
  const archive=link?.archive?.length&&['share','accept'].includes(link.kind)?[row('Archive',link.name),...archiveRights(link)]:
   form?.kind==='archive'?archiveRows(form.archive):form?.referenceTitle?[row('Requires archived work',form.referenceTitle)]:null;
  const rows=archive??((link?.backlash||link?.voluntary)&&['summon','embody','accept'].includes(link.kind)?
   [row('Proposed link',link.name),...(link.backlash?[backlashRisk(link)]:[]),...(link.voluntary?[voluntaryRow(link)]:[])]:
   form?.kind==='forge'?forgeRows(form,true):form?.kind==='anchor'?anchorRows(form,true):null);
  if(!rows)continue;
  const record=all.find(x=>x.kind===(link??option.manifestationAccess)?.discipline);
  if(record)(record.sections??=[]).push({title:option.name,rows});
  else if(archive&&!noble)visits.push({title:option.name,rows});
 }
 // A visitor without the owner's discipline can still see their own
 // invitation and eligible actions, without the owner's catalogue.
 if(visits.length)add('archive-access','Archive access',visits.map(x=>x.rows[0]),[],visits);
 const guard=v.combatGuard,pos=v.combatCoordinates;
 if(pos||guard||v.combatPosition||v.combatTeam)add('combat-position','Tactical position',[row('Position',point(pos)),row('Stance',label(guard?.mode)),row('Defence remaining',guard?Math.max(0,guard.until-v.time):undefined,'s'),row('Interception channel',label(guard?.counter?.against)),row('Interception scope',label(guard?.scope)),row('Interception capacity',guard?.reserve??guard?.counter?.capacity),row('Interceptions left',guard?.interceptions),row('Positioning',label(v.combatPosition?.mode)),row('Coordination',label(v.combatTeam?.mode))]);
 const ready=(v.combatOptions??[]).filter(x=>x.ready&&!x.system&&x.kind!=='recover');
 add('combat-actions','Available combat actions',ready.map(x=>row(x.description,label(x.tempo)??'Ready')),ready.map(x=>({targetId:x.targetId,intent:'attempt',...(x.inputs?{inputs:x.inputs}:{})})));
 const native=all.find(x=>x.kind==='native-combat');
 if(native)native.sections=(v.combatOptions??[]).filter(x=>x.system&&x.ready).map(x=>({title:x.description,rows:[row('Before-defence output',x.delivery?.kind==='output'||x.delivery?.kind==='aggregate-output'?x.delivery.amount:undefined),row('Counter capacity',x.delivery?.kind==='counter-capacity'?x.delivery.amount:undefined),row('Current funding ceiling',x.funding?.uses),row('Renewal required',x.renewalRequired?.map(label).join(' · ')),...(x.expenditure??[]).map(e=>row(label(e.resource),e.amount))].filter(r=>r.value!==undefined&&r.value!=='')}));
 const routes=(localOptions??[]).filter(x=>x.intent==='move'||['observation','survey','contextual-task'].includes(x.kind)||x.intent==='gather');
 const action=x=>({targetId:x.targetId,intent:x.intent,...(x.inputs?{inputs:x.inputs}:{})});
 const queue=v.clinicQueue??[],wards=v.clinicWards??[];
 const waiting={ready:'Ready','medicine-stock':'Dose needed','ward-full':'Waiting for a bed',
  'ward-observation':'Under observation','protected-stock':'Reserved supply'};
 const patient=(x,i)=>(i+1)+'. '+x.name;
 add('triage','Ward triage',[
  ...wards.map(x=>row(label(x.ward)+' · Beds free',x.available+' / '+x.beds)),
  ...queue.map((x,i)=>row(patient(x,i),label(x.urgency)+' · '+waiting[x.status]))
 ],[],[
  ...wards.map(x=>({title:label(x.ward),rows:[...(x.institution?[row('Institution',label(x.institution))]:[]),
   row('Under observation',x.occupied),...(x.nextFreeAt?[row('Next bed release',x.nextFreeAt-v.time,'s')]:[])]})),
  ...queue.map((x,i)=>({title:patient(x,i),rows:[row('Priority',label(x.urgency)),row('Status',waiting[x.status]),
   row('Treatment',x.seconds,'s'),row('Start within',x.latestStart-v.time,'s'),
   ...(x.capacity?[row('Ward',label(x.capacity.ward))]:[]),
   ...(x.status==='ward-full'&&x.canWait===false?[row('Consent','Expires before a bed opens')]:[])]}))
 ]);
 const clinical=(localOptions??[]).filter(x=>x.kind==='clinic');
 add('clinic','Hospital care',clinical.map(x=>row(x.name,x.seconds,'s')),clinical.map(action),
  clinical.map(x=>({title:x.name,rows:[row('Action',label(x.intent)),row('Consent remaining',x.expiresAt-v.time,'s'),
   ...(x.supplySeconds?[row('Time to obtain dose',x.supplySeconds,'s')]:[])]})));
 const supplies=v.medicalSupply??[],steps=(localOptions??[]).filter(x=>x.kind==='medical-supply');
 const title=x=>label(x.item)+(x.minimumPotency?' · potency '+x.minimumPotency+'+':'')+(x.source==='ward'?' · Ward':' · Dispatch');
 add('medical-supply','Dispensary',supplies.map(x=>row(title(x),x.missing?x.missing+' short':x.pending?'Awaiting courier':'In transit')),
  steps.map(action),supplies.map(x=>({title:title(x),rows:[row('Institution',label(x.institution)),row('Required',x.required),
   row('On hand',x.onHand),row('Awaiting courier',x.pending),row('In transit',x.transit),
   ...(x.emergency?[row('Priority','Emergency')]:[]),
   ...(x.option?[row(label(x.option.intent)+' '+label(x.option.item),x.option.seconds,'s'),
    ...(x.option.coin<0?[row('Treasury cost',-x.option.coin,'copper')]:[])]:x.missing?[row('Your next action','None available')]:[])]})));
 const aid=(localOptions??[]).filter(x=>x.kind==='field-aid');
 add('field-aid','Emergency treatment',aid.map(x=>row(x.name,x.seconds,'s')),aid.map(action),
  aid.map(x=>({title:x.name,rows:[...(x.urgency?[row('Priority',label(x.urgency))]:[]),row('Medicine',label(x.medicine)),row('Doses',1),row('Effort','Moderate')]})));
 const carries=routes.filter(x=>x.evacuation);
 add('battlefield-evacuation','Battlefield evacuation',carries.map(x=>row(x.name,x.seconds,'s')),carries.map(action),
  carries.map(x=>({title:x.name,rows:[...(x.urgency?[row('Priority',label(x.urgency))]:[]),...evacuationRows(x),...passageRows(x),row('Mana cost',x.mana)]})));
 add('local-journey','Known local opportunities',routes.map(x=>row(x.name,x.seconds,'s')),routes.map(action),routes.map(x=>({title:x.name,rows:[row('Journey or work time',x.seconds,'s'),...evacuationRows(x),...passageRows(x),row('Mana cost',x.mana),row('Closes at',x.closesAt),row('Tools',amounts(x.requirements?.tools)),row('Supplies',amounts(x.requirements?.supplies))].filter(r=>r.value!==undefined)})));
 const offers=(localOptions??[]).filter(x=>x.kind==='institution-response');
 add('institution-offers','Offers awaiting your reply',offers.map(x=>row(x.name,x.seconds,'s')),offers.map(action),
  offers.map(x=>({title:x.name,rows:[row('Duration',x.seconds,'s'),row('Mana cost',x.mana),row('Joining bonus',x.bonus,'coins'),row('Wage',x.wage,'coins')].filter(r=>r.value!==undefined)})));
 const orders=administration?[...administration.options,...administration.institutionalOptions,...administration.militaryOptions,...administration.judicialOptions]:[];
 if(v.currencyUnit==='copper'&&administration){
  const quotes=[...(administration.charters??[]).map(x=>({title:label(x.kind)+' charter',rows:[row('Required capital',x.minimumCapital,'coins'),row('Filing fee',x.fee,'coins')]})),...(administration.premisesMarket??[]).map(x=>({title:x.name,rows:[row('Seller',label(x.seller)),row('Asking price',x.price,'coins')]}))];
  if(quotes.length)add('capital-market','Local capital and property quotations',quotes.flatMap(x=>x.rows),[],quotes);
 }
 add('administrative-orders','Authorised local orders',orders.map(x=>row(x.description??x.name??label(x.kind??x.intent),x.seconds,'s')),orders.map(action),orders.map(x=>({title:x.description??x.name??label(x.kind??x.intent),rows:[row('Action',label(x.kind??x.intent)),row('Duration',x.seconds,'s'),...passageRows(x),row('Amount',x.amount),row('Coins',x.coins,'coins'),row('Wage',x.wage,'coins'),row('Price',x.price,'coins'),row('Tuition',x.tuition,'coins'),row('Mana cost',x.mana)].filter(r=>r.value!==undefined)})));
}
function registerRows(g){
 if(!g)return [];
 return [row('Civil seat',g.seat),row('Local administration',g.government),row('Office',g.office),
  row('Sovereign authority',g.sovereign),...g.neighbours.map(n=>row(n.place,n.government))];
}
function courtRows(c){
 const rows=[row(c.name,c.government),row('Proceedings',c.active?(c.binding?'Council consent required':'Advisory hearing'):'Suspended')];
 if(c.delegations?.length)rows.push(row('Represented institutions',c.delegations.join(' · ')));
 if(c.mandate)rows.push(row('Hearing appointment',label(c.mandate.status)));
 for(const p of c.petitions){
  rows.push(row(p.title+(p.district?' · '+p.district:'')+(p.own?' · yours':''),label(p.status)));
  if(p.remaining)rows.push(row('Hearing closes in',Math.ceil(p.remaining/3600),'hours'));
  if(p.decisionIn)rows.push(row('Deliberation remaining',Math.ceil(p.decisionIn/60),'min'));
  if(p.yes!==undefined)rows.push(row('Council',p.yes+' for · '+p.no+' against'),row('Public statements',p.support+' for · '+p.opposition+' against'));
 }
 if(c.records){
  rows.push(row('Public register',c.records.open?'Open':'Closed'));
  if(c.records.guide)rows.push(row('Personal extract',c.records.guide.place),...registerRows(c.records.guide));
 }
 return rows;
}
function evacuationRows(x){
 const e=x.evacuation;if(!e)return [];
 const j=x.journey,m=x.mount,c=m?.cargo;
 const rows=[row('Time to lift',e.liftSeconds,'s'),row('Body load allowance',e.bodyKg,'kg'),row('Stamina cost',x.stamina)];
 const unknown=c?.unknownUnits??e.unknownUnits;
 if(unknown!=='0')rows.push(row('Unweighed cargo',unknown,'units'));
 if(c)rows.push(row('Mounted cargo',c.knownKg+' / '+c.capacityKg+' kg'),row('Mount mana',m.cost));
 if(j)rows.push(row(m?'Supplies for three':'Supplies for both',amounts(j.supplies)),row('Carrier exposure',j.exposure,'HP'),row('Patient exposure',j.passengerExposure,'HP'));
 if(j&&m)rows.push(row('Mount stamina',m.stamina),row('Mount exposure',m.exposure,'HP'));
 if(x.gate)rows.push(row('Gate places',x.gate.travellers),row('Total gate fare',x.gate.fee,'coins'));
 if(e.rift)rows.push(row('Natural rift','Both travellers'));
 if(x.covenantPassage)rows.push(row('Spirit passage',x.covenantPassage.name),row('Crossings required',x.covenantPassage.travellers));
 if(x.sacredTraversal)rows.push(row('Sacred passage',x.sacredTraversal.name),row('Manifested uses required',x.sacredTraversal.travellers??1));
 return rows;
}
function passageRows(x){
 const c=x.crossing;
 return [...(c&&c.kind!=='domestic'?[row('Crossing',label(c.kind)),row('Destination jurisdiction',c.to)]:[]),
  ...(x.roadSecondsSaved?[row('Road maintenance saved',x.roadSecondsSaved,'s')]:[]),
  ...(x.inspectionSeconds?[row('Inspection included',x.inspectionSeconds,'s')]:[])];
}
export function contextualWindows(v,{noble=false,records,hidden,scene='ordinary',academies=[],actorId,localOptions,purchasingPower,administration,jurisdiction,community,estates,court,diplomacy,territory,defence,war,annals,settlementHearing}={}){
 if(!Object.hasOwn(sceneRecords,scene)||!validSelection(records)||!validSelection(hidden))throw Error('invalid record selection');
 const selected=records??[...sceneRecords[scene],'combat-condition','justice-condition','institution-offers'],personal=selected.includes('personal');
 const raw=baseStatusWindows(v),h=v.living?.health,base=raw.windows.find(x=>x.kind==='character'),all=raw.windows.filter(x=>x.kind!=='character'&&(!noble||!cultivationKinds.has(x.kind)));
 const plots=v.architecture?.filter(p=>p.location===v.location)??[];
 const structures=new Set(plots.flatMap(p=>p.rooms.map(r=>r.item).filter(Boolean)));
 if(plots.length)all.push(constructionPanel(plots,new Map((v.facilities??[]).filter(x=>structures.has(x.item)).map(x=>[x.item,x]))));
 if(settlementHearing?.length)all.push(panel('allegiance','Territorial hearing',settlementHearing.map(x=>row(x.label,x.value))));
 if(annals?.length)all.push(panel('annals','Public annals',annals.map(x=>row(x.label,x.value))));
 if(war?.length)all.push(panel('war','War and occupation',war.map(x=>row(x.label,x.value))));
 if(defence?.length)all.push(panel('defence','Territorial defence',defence.map(x=>row(x.label,x.value))));
 if(diplomacy?.length)all.push(panel('diplomacy','Foreign relations',diplomacy.map(x=>row(x.label,x.value))));
 if(court)all.push(panel('court',court.form,courtRows(court)));
 if(estates?.length)all.push(panel('estates','Landed houses',estates.flatMap(e=>{
  const a=e.account,w=e.notice;
  return [row(e.name,e.house+(e.office?' · '+e.office:'')),row('Liege',e.liege),
   ...(!e.active?[row('Charter','Suspended')]:[]),
   ...(w?.remaining?[row(w.name,w.paused?'Paused':w.remaining+' shifts · '+w.wage+' copper each')]:[]),
   ...(w?.maintainedUntil?[row(w.name,'Maintained')]:[]),
   ...(a?[row('Obligation',a.amount+' copper every '+a.termDays+' days'),row('Standing',a.standing),
    row('Terms due',a.due),row('Next term in',Math.ceil(a.nextSeconds/86400),'days'),
    row('Settled',a.paid+' paid · '+a.served+' served · '+a.remitted+' remitted')]:[]),
   ...(a?.offer?[row('Proposed terms',a.offer.rate+' copper · '+Math.ceil(a.offer.remainingSeconds/86400)+' days left')]:[]),
   ...(a?.relief?[row('Petition',label(a.relief.reason)+' · '+Math.ceil(a.relief.remainingSeconds/86400)+' days left')]:[])];
 })));
 if(community){
  const c=community,w=c.project;
  const rows=[row('Site',label(c.kind)),row('Local services',c.service),row('Condition',c.condition),
   row('Public roads',c.roads),row('Supplied public shops',c.outlets),
   ...(c.district?[row('Resident civilians',c.resident),row('Displaced',c.displaced),row('Housing places',c.capacity),
     ...(c.architecture?[row('From public housing',c.architecture.places||undefined),
      row('Sound market halls',c.architecture.markets||undefined),
      row('Qualifying civic buildings',c.architecture.improvements||undefined)]:[]),
     ...Object.entries(c.improvements).filter(([,value])=>value>0).map(([k,v])=>row(label(k),v)),
     ...(c.relief?[row('Scarcity markup reduction',c.relief,'points')]:[])]:[]),
   ...(w?[row('Public works',label(w.kind)),row('Shifts remaining',w.remaining),
    row('Next shift in',!w.paused&&w.nextShift>v.time?w.nextShift-v.time:undefined,'s'),row('Terms',w.paused?'Paused':w.wage?w.wage+' copper per hour':'Volunteer')]:[])];
  all.push(panel('settlement',c.district??'Local settlement',rows));
 }
 if(jurisdiction){
  const j=jurisdiction;
  const rows=j.kind==='unassigned'?[row('Civil jurisdiction','Unassigned')]:[
   row(label(j.kind).replace(/^./,c=>c.toUpperCase()),j.name),row('Sovereign authority',j.sovereign),
   ...(j.administration!==j.sovereign?[row('Administration',j.administration)]:[]),
   ...(j.seat?[row('Administrative seat','Here')]:[]),
   ...(j.occupied?[row('Occupying authority',j.controller)]:[]),
   ...(j.district?[row('Local district',j.district),row('Civic authority',j.civic)]:[]),
   ...(j.courts??[]).map(name=>row('Known court',name))];
  for(const note of territory??[])rows.push(row('Local conditions',note));
  all.push(panel('geography','Local jurisdiction',rows));
 }else if(v.worldSource&&selected.includes('geography'))all.push(panel('geography','Local environment',[],[],{sections:[sourceSection(v.worldSource)]}));
 if(base){
  const rows=base.rows.filter(x=>!['Mana','Coins','Injuries','Attained lifespan expectancy'].includes(x.label));
  if(!personal&&!selected.includes('career')&&!hidden?.includes('career'))for(const c of v.career??[])rows.push(row('Profession',c.title));
  for(const m of v.memberships??[])rows.push(row('Affiliation',m.name+' · '+m.title));
  for(const f of v.families??[])rows.push(row('Family',f.name));
  if(v.persona?.traits?.length)rows.push(row('Temperament',v.persona.traits.join(' · ')));
  if(h?.injuries?.length)rows.push(row('Condition',h.injuries.length===1?'1 recorded injury':h.injuries.length+' recorded injuries'));
  const portrait=[];
  if(personal&&!hidden?.includes('personal')){
   const {appearance:p,race}=v.living;
   if(race?.mixedHeritage?.subtypeName)rows.push(row('Secondary branch',race.mixedHeritage.subtypeName));
   if(race?.naturalCapabilities?.length)rows.push(row('Natural abilities',race.naturalCapabilities.map(anatomyName).join(' · ')));
   // Visible features only. Never project the private basis of appearance.
   if(p)portrait.push(row('Stature',label(p.stature)),row('Build',p.bodyType),row('Features',p.features),
    row('Grooming',p.grooming),row('Dress',p.dress),row('Voice',p.voice));
  }
  const visible=portrait.filter(r=>r.value);
  all.unshift(panel('character',base.title,rows,[],visible.length?{sections:[{title:'Appearance',rows:visible}]}:{}));
  all.push(panel('resources','Personal resources',[row('Coins',v.coins),...(!noble?[row('Mana',v.mana)]:[]),row('Injuries',h?.injuries?.length)],[meter('Health',h?.hp,h?.maxHp,'HP'),meter('Stamina',h?.stamina,h?.maxStamina)]));
 }
 if(purchasingPower){
  const {reserve,disposable,wages,offers,finances,career,strain,ventures,policy}=purchasingPower;
  const minutes=seconds=>Math.ceil(seconds/60)+' min';
  const sections=[
   {title:'Personal finances',rows:finances?[
    row('Set aside',finances.saved,'coins'),row('Change in purse and savings',signed(finances.change),'coins'),
    ...(finances.debt!=='0'?[row('Personal debts',finances.debt,'coins'),row('After debts',finances.afterDebt,'coins')]:[]),
    ...(finances.receivables!=='0'?[row('Loans to collect',finances.receivables,'coins')]:[]),
    ...(finances.earned!=='0'?[row('Pay earned',finances.earned,'coins')]:[]),
    ...(finances.dividends!=='0'?[row('Distributions collected',finances.dividends,'coins')]:[]),
    ...(finances.inherited!=='0'?[row('Inherited funds',finances.inherited,'coins')]:[]),
    ...(finances.support!=='0'?[row('Family gifts received',finances.support,'coins')]:[]),
    ...(career?.shifts?[row('Paid shifts',career.shifts)]:[]),
    ...(career?.qualified?[row('Skilled openings available',career.qualified)]:[]),
    ...(strain?.deficit?[row('Below reserve',strain.deficit,'coins'),row('Days below reserve',strain.daysBelowReserve)]:[]),
    ...(strain?.recoveries?[row('Times reserve restored',strain.recoveries)]:[])]:[]},
   {title:'Local public notices',rows:policy?[
    ...(policy.dutyPercent!==undefined?[row('Stall duty',policy.dutyPercent+'%')]:[]),
    ...(policy.routes?.length?[row('Import tariff',policy.tariffPercent+'%')]:[]),
    ...(policy.routes??[]).filter(x=>x.status!=='open').map(x=>row(x.item,label(x.status)+(x.organisation?' · '+x.organisation:''))),
    ...(policy.relief?[row('Relief remaining',policy.relief.remaining,'coins')]:[]),
    ...(policy.availableAid?[row('Available to you',policy.availableAid,'coins')]:[]),
    ...(policy.works?[row('Clean-up shifts',policy.works.remaining+' · '+policy.works.wage+' copper per hour')]:[]),
    ...(policy.influence?.offers?[row('Provision offers',policy.influence.offers)]:[]),
    ...(policy.influence?.sponsors?[row('Active sponsors',policy.influence.sponsors)]:[]),
    ...(policy.influence?.scandals?[row('Corruption findings',policy.influence.scandals)]:[])]:[]},
   {title:'Family requests',rows:(strain?.requests??[]).map(x=>row(x.from,x.amount,'coins'))},
   {title:'Business openings',rows:(ventures??[]).map(x=>row(x.name+' · '+x.item+' × '+x.quantity,x.capital+' copper to open'))},
   {title:'My investments',rows:(purchasingPower.holdings??[]).map(h=>row(h.name,[
    h.ownership?h.ownership+'% stake · '+h.earned+' copper earned':null,
    h.cash!==undefined?h.cash+' copper on hand · net '+h.operatingResult:null,
    h.outstanding?h.outstanding+' copper outstanding':null,h.stage?label(h.stage):h.arrears?'In arrears':null,
    h.transfer?(h.transfer.side==='buyer'?'Offered by ':'Offered to ')+h.transfer.counterparty+' · '+h.transfer.stake+'% for '+h.transfer.price+' copper':null,
    h.transfer?.businessDebt?'Business debt '+h.transfer.businessDebt+' copper':null].filter(Boolean).join(' · ')))},
   {title:'Workshop orders',rows:(purchasingPower.procurement??[]).map(o=>row(o.name+' · '+o.item+' × '+o.quantity,o.price,'coins'))},
   {title:'Freight offers · subject to demand on arrival',rows:(purchasingPower.freight??[]).map(o=>row(o.item+' × '+o.quantity+' → '+o.buyer,o.price,'coins'))},
   {title:'Local auctions',rows:(purchasingPower.auctions??[]).map(o=>row(o.name+' · '+o.item+' × '+o.quantity,o.price,'coins'))},
   {title:'Business offers',rows:(purchasingPower.capital??[]).map(o=>row(o.name,signed(o.coinDelta),'coins'))},
   {title:'Available work',rows:wages.map(w=>row(w.name+' · '+minutes(w.seconds),w.wage,'coins'))},
   {title:'Local prices',rows:offers.map(o=>row(o.name+' × '+o.quantity,o.price,'coins'))}
  ].filter(x=>x.rows.length);
  all.push(panel('economy','Money and local trade',[row('Purse',v.coins,'coins'),row('Suggested reserve',reserve,'coins'),row('Above reserve',disposable,'coins')],[],{sections}));
 }
 const martial=all.find(x=>x.kind==='martial');
 if(martial&&v.martial.realm){
  martial.rows.unshift(row('Realm',v.martial.realm.name),row('Next realm',v.martial.realm.next));
  martial.rows=martial.rows.filter(x=>x.value!==undefined&&x.value!==null);
  const conditioning=v.martial.conditioning;
  martial.meters=[...(conditioning?[meter(label(conditioning.tissue)+' conditioning',conditioning.current,conditioning.required)]:[]),meter('Vital Force',v.martial.vital,v.martial.capacity)].filter(Boolean);
 }
 if(v.memberships?.length)all.push(panel('affiliations','Institutional affiliations',v.memberships.flatMap(m=>[row(m.name,m.title),row('Standing',m.standing)])));
 // Keep a live confinement visible even when the judicial record is
 // closed. An official inspecting someone else's case is not confined.
 const custody=actorId&&v.justiceCases?.find(x=>x.suspect===actorId&&x.custodyStatus==='confined');
 if(custody)all.push(panel('justice-condition','In custody',[row('Case',label(custody.id)),row('Custody ends',custody.custodyUntil)],[],{tone:'warning'}));
 const lineage=knownLineage(v,actorId);
 if(v.families?.length||v.relatives?.length||v.socialParents?.length||v.socialChildren?.length||lineage?.edges.length)all.push(panel('family','Family record',[...(v.families??[]).flatMap(f=>[row('Family',f.name),...(f.title?[row('Legal standing',label(f.title))]:[]),...(f.cultivationCustom?[row('Cultivation custom',label(f.cultivationCustom))]:[])]),...(v.relatives??[]).map(r=>row(r.name,r.legitimacy)),...(v.socialParents??[]).map(r=>row(r.name,label(r.kind))),...(v.socialChildren??[]).map(r=>row(r.name,'Raised under your care'))],[],lineage?{lineage}:{}));
 if(v.background?.events?.length)all.push(panel('history','Personal chronicle',v.background.events.map(e=>row('Age '+Math.floor(e.ageSeconds/31536000),e.text))));
 if(v.personalBonds?.length||v.familyPlans?.length||v.familyDependents?.length)all.push(panel('relationships','Personal relationships',[...(v.personalBonds??[]).map(x=>row(x.name,label(x.kind??x.status))),...(v.familyPlans??[]).map(x=>row('Family agreement',label(x.status??x.kind))),...(v.familyDependents??[]).map(x=>row(x.name??'Dependent',label(x.status??x.kind)))]));
 if(!noble&&Object.keys(v.arcane?.spells??{}).length)all.push(panel('arcane-spells','Personal spell repertoire',Object.values(v.arcane.spells).flatMap(x=>[row(x.name,x.proven?'Proven':'Unproven'),row('Principles',x.components?.map(label).join(' · ')),row('Practice',x.requiredPractice===undefined?x.practice:x.practice+' / '+x.requiredPractice),row('Mana cost',x.mu,'MU'),row('Complexity',x.complexity),row('Casting time',x.seconds,'seconds')])));
 if(!noble&&v.martial?.techniqueMastery?.length)all.push(panel('martial-techniques','Applied technique mastery',v.martial.techniqueMastery.flatMap(x=>[row(label(x.technique)+' · '+label(x.application),x.stage),row('Demonstrated mastery',x.points),row('Next benchmark',x.next),row('Training experience',x.training?.experience),row('Inherited mastery',x.inherited)])));
 if(!noble&&Object.keys(v.arcane?.principles??{}).length)all.push(panel('arcane-principles','Studied magical principles',Object.entries(v.arcane.principles).map(([k,n])=>row(label(k),v.arcane.principleRequirements?.[k]===undefined?n:n+' / '+v.arcane.principleRequirements[k]))));
 if(!noble&&Object.keys(v.runic?.study??{}).length)all.push(panel('runic-glyphs','Glyph comprehension',Object.entries(v.runic.study).map(([k,n])=>row(label(k),v.runic.studyRequirements?.[k]===undefined?n:n+' / '+v.runic.studyRequirements[k]))));
 if(!noble&&Object.keys(v.runic?.patterns??{}).length)all.push(panel('runic-patterns','Inscription practice',Object.entries(v.runic.patterns).flatMap(([k,x])=>[row(label(k),x.requiredPractice===undefined?x.practice:x.practice+' / '+x.requiredPractice),row('Minimum order',x.minimum)])));
 all.push(...specialisedRecords(v,academies,structures,selected.includes('architecture')||hidden?.includes('architecture')));
 recordDetails(all,v,actorId,noble,!personal&&selected.includes('runic-patterns')&&!selected.includes('runic'));
 contextualActivityRecords(all,v,localOptions,administration,noble);
 const usable=all.filter(x=>x.rows.length||x.meters.length||x.sections?.length||x.options?.length||x.dialogue||x.lineage?.edges.length);
 const available=usable.map(x=>({kind:x.kind,title:x.title}));
 // Show a live condition by default even during dialogue or aftermath.
 // Explicit record selections retain their existing meaning.
 // Keep explicitly requested civic reports in full, outside the personal
 // book. Its Estate tab only includes the character's own responsibilities.
 const estate=personal?civicRecords(v,true):[];
 const windows=[],book=[];
 for(const source of usable){
  const kind=source.kind,explicit=selected.includes(kind),civic=kind==='domain'||kind==='treasury';
  if(hidden?.includes(kind)||hidden?.includes('personal')&&personalKinds.has(kind))continue;
  if(!explicit&&!(personal&&personalKinds.has(kind)))continue;
  const shown=civic&&!explicit?estate.find(p=>p.kind===kind):source;
  if(!shown)continue;
  windows.push(shown);
  if(personal&&!(civic&&explicit))book.push(shown);
 }
 // Disclose the local environment once, inside a selected record. Only
 // use the public measurements, never the underlying occupants or sources.
 if(v.worldSource&&!hidden?.includes('geography')){
  const geo=windows.find(w=>w.kind==='geography');
  const target=geo??windows.find(w=>Object.hasOwn(resourceSkills,w.kind));
  if(target&&(!geo||jurisdiction))(target.sections??=[]).push(sourceSection(v.worldSource));
 }
 const character=book.find(x=>x.kind==='character');
 return {revision:raw.revision,time:raw.time,...(raw.date?{date:raw.date}:{}),available,windows:monetaryRows(windows,v.currencyUnit),...(character?{personalRecord:{title:character.title,sections:personalRecordSections(book)}}:{})};
}
function sourceSection(x){
 return section('Local '+x.name,[row('Density',x.density+'% · '+x.trend),
  row('Potential',x.potential+'%'),row('Equilibrium',x.equilibrium+'%')]);
}
function skillWindow(x,r){
 const terms=Object.entries(x.parts).map(([k,n])=>label(k==='attribute'?x.attribute:k==='insight'?'prior-experience':k)+' '+signed(n)).join(' · ');
 const roll=r.roll===null?'Certain':r.roll+' '+signed(x.modifier)+' = '+r.total+(x.opposed?'':' vs '+r.dc);
 const learned=x.learning;
 const tier=learned&&ordinaryTier(learned.practice);
 const promotion=!learned?'':learned.bonus>(x.parts.practice??0)?
  ' · bonus now '+signed(learned.bonus)+' ('+skillStage(tier)+')':
  tier>ordinaryTier(learned.practice-learned.gained)?' · '+skillStage(tier):'';
 return panel('skill-check',x.opposed?'Opposed check':'Skill check',[
  ...(x.method?[row(x.method.name,x.method.step),row('Role',label(x.method.role)),row('Round',x.method.round),row('Method',label(x.method.status))]:[]),
  row(label(x.skill),roll),row('Modifier',terms),row('Outcome',x.outcome+(x.band===x.outcome?'':' · '+x.band)),
  ...(x.staminaDelta?[row('Stamina',signed(x.staminaDelta))]:[]),
  ...(learned?[row('Practice',signed(learned.gained)+promotion)]:[])
 ],[],learned&&num(learned.practice)?{practice:{skill:label(x.skill),current:learned.practice,...(num(learned.next)?{next:learned.next}:{})}}:{});
}
// A contested recovery, hold or escape has no hit flag. Report each
// participant's own outcome using only the projected exchange receipt.
function exchangeOutcome(x,success){
 if(x.interrupted)return 'Interrupted · '+label(x.interrupted);
 if(typeof x.hit==='boolean')return x.hit?'Contact made':'Missed';
 const completed=x.established??x.moved??success;
 if(typeof completed==='boolean')return completed?'Succeeded':'Failed';
}
function styleRows(c){
 const v=c?.style;
 return v?[row(v.name,v.technique+' · '+label(v.form)+' '+signed(v.bonus))]:[];
}
function fightingRows(c){
 const x=c.fighting;
 if(!x)return styleRows(c);
 const rows=x.bonus?[row('Fighting skill',label(x.skill)+' '+signed(x.bonus))]:[];
 if(c.combination){
  const {step,mode,bonus,effort}=c.combination;
  rows.push(row('Combination · '+step,label(mode)+' '+signed(bonus)+' · '+effort+' extra stamina'));
 }
 if(c.feint)rows.push(row('Feint',label(c.feint.carrier)+(c.established?' · Opening created':' · Read by opponent')));
 const v=c.imbuement;
 if(v)rows.push(row(label(v.application)+' · '+label(v.carrier),v.physical+' physical + '+v.native+' '+label(v.channel).toLowerCase()+' before defence'));
 rows.push(...styleRows(c));
 if(x.learning)rows.push(row(label(x.skill)+' practice',signed(x.learning.gained)+' · '+skillStage(ordinaryTier(x.learning.practice))+' · '+x.learning.practice+(x.learning.next?' / '+x.learning.next:'')));
 return rows;
}
function exchangeWindow(r,mechanicalTiming){
 const c=r.combat,x=c.exchange,y=x.reaction;
 const responses=x.reactions?.length>1?
  x.reactions.map(z=>row(label(z.actorId),[label(z.mode??z.kind),exchangeOutcome(z)].filter(Boolean).join(' · '))):
  [row('Opponent response',label(y.mode??y.kind)),row('Response outcome',exchangeOutcome(y))];
 return panel('combat-exchange','Combat exchange',[
  ...responses,mechanicalTiming?row(x.simultaneous?'Simultaneous contact':'Response after',y.at-x.startedAt,'s'):
   row('Timing',x.simultaneous?'Simultaneous contact':'Response during preparation'),
  row('Your action',exchangeOutcome(c,r.success)),...fightingRows(c),row('Exchange duration',mechanicalTiming?x.endedAt-x.startedAt:undefined,'s'),
  row('Incoming damage',y.kind==='strike'?y.damage:undefined,'HP'),row('Outgoing damage',c.damage,'HP'),
  row('Reflected damage received',c.reflection?.damage,'HP'),row('Injury',c.injury?'Inflicted':undefined),
  row('Opponent condition',c.fatal?'Fatal':c.incapacitated?'Incapacitated':undefined),
  row('Mana during response',y.ownManaDelta?signed(y.ownManaDelta):undefined),
  row('Stamina during response',y.ownStaminaDelta?signed(y.ownStaminaDelta):undefined),
  row('Soul during response',y.ownSoulDelta?signed(y.ownSoulDelta):undefined,'SU')
 ]);
}
// Preserve precise mechanics on the inspection path. A gameplay panel
// shows the order of contact without prescribing the length of the scene.
export function gameplayActionWindows(r){return actionWindows(r,{mechanicalTiming:false});}
export function actionWindows(r,{mechanicalTiming=true}={}){
 if(r.status!=='committed')throw Error('unconfirmed action');
 const out=[],rows=[];
 if(!r.npcAction){
  if(r.energyFlow)rows.push(row('Energy flow',r.energyFlow.flow+' · '+r.energyFlow.load+'% load'));
  const x=r.resourcePromotion??r.resourceFocus;
  if(x){
   const name=resourceSkills[x.system]?.[x.skill];
   if(r.resourcePromotion)rows.push(row('New proficiency',name+' · '+skillStage(x.bonus)));
   else rows.push(row('Practice focus',name));
  }
 }
 if(r.aetherWork&&!r.npcAction){
  const x=r.aetherWork,name={array:'Aether array',plant:'Aether planting',weave:'Aether weaving'}[x.kind];
  const change=(before,after)=>before===after?after+'%':before+'% → '+after+'%';
  if(r.success){
   rows.push(row(name,change(x.densityBefore,x.density)+' · '+x.trend));
   if(x.potentialBefore!==x.potential)rows.push(row('Local potential',change(x.potentialBefore,x.potential)));
  }else rows.push(row(name,'Unsuccessful'));
  if(x.wear)rows.push(row('Array durability',x.wear.broken?'Broken':x.wear.remaining+' / '+x.wear.maximum));
 }
 if(r.foundation?.modifier)rows.push(row('Technique foundations',signed(r.foundation.modifier)));
 if(r.civic&&r.success){
  const x=r.civic;
  if(x.kind==='recovery-prepare'){
   rows.push(row('Shelter routes',x.capacity+' places prepared'));
   if(x.lesson)rows.push(row('Drawing on',({workshop:'A practised exercise',archive:'A checked edition',
    inquiry:'A peer review',story:'A story compared with its source'})[x.lesson.kind]));
  }else if(x.kind.startsWith('service-')){
   rows.push(row('District work',x.kind==='service-prepare'?'Crew prepared':'Rounds completed'));
   if(x.stability!==x.stabilityBefore)rows.push(row('Stability',x.stabilityBefore+' → '+x.stability));
   if(x.assisted)rows.push(row('Help','Trained crew'));
   if(x.legacy)rows.push(row('Local practice','Five minutes saved'));
   if(x.guided)rows.push(row('Local guide','Two minutes saved'));
  }else if(x.kind.startsWith('memory-')){
   rows.push(row('Local history',({'memory-study':'Source studied','memory-tradition':'Disputed account heard',
    'memory-consult':'Copy consulted','memory-deposit':'Copy deposited'})[x.kind]));
  }else if(x.kind.startsWith('welcome-')){
   rows.push(row('Arrivals',({prepare:'Reception arranged',consult:'Local directions learned',
    rehouse:'Residents rehoused'})[x.kind.slice(8)]));
   if(x.resettled)rows.push(row('Settled',x.resettled));
   if(x.provisionsConsumed)rows.push(row('Provisions used',x.provisionsConsumed));
  }else if(x.kind.startsWith('migration-')){
   rows.push(row('Migration',({invite:'Room offered',petition:'Household petition lodged',hear:'Petition heard',
    decline:'Petition declined',withdraw:'Invitation withdrawn',dispatch:'Household journey completed'})[x.kind.slice(10)]));
   if(x.transfer){
    rows.push(row('People moved',x.transfer.relocated));
    rows.push(row('Provisions used',x.transfer.provisionsConsumed));
   }
  }else if(x.kind.startsWith('generation-')){
   rows.push(row('Living memory',({ask:'Story requested',tell:'Account offered',hear:'Account heard',
    decline:'Request declined',withdraw:'Account withdrawn',cancel:'Request withdrawn',
    refuse:'Invitation declined',compare:'Account compared with its source'})[x.kind.slice(11)]));
  }else if(x.kind.startsWith('legacy-')){
   rows.push(row(x.belief?'Disputed tradition':x.kind==='legacy-compare'?'Sources compared':'Local record',x.title));
  }else if(x.kind.startsWith('remembrance-')){
   rows.push(row('War memory',({pair:'Memorial proposed',second:'Memorial witnessed',
    withdraw:'Proposal withdrawn',hear:'Account heard'})[x.kind.slice(12)]));
  }else if(x.kind.startsWith('inquiry-')){
   rows.push(row('Field notes',({study:'Study recorded',offer:'Review invited',check:'Independent review completed',
    withdraw:'Review withdrawn'})[x.kind.slice(8)]));
   rows.push(row('Method',label(x.path)));
  }else if(x.kind.startsWith('steward-')){
   rows.push(row('Local practice',({offer:'Trial proposed',adopt:'Three shifts over fourteen days',
    withdraw:'Trial withdrawn',decline:'Trial declined'})[x.kind.slice(8)]));
  }else if(x.kind.startsWith('nation-')){
   rows.push(row('National history',({country:'Local account studied',lineage:'House sources compared',law:'Succession law studied',
    chronicle:x.belief?'Disputed account heard':'Chronicle studied',transition:'Handover traced',
    compare:'Regional accounts compared'})[x.kind.slice(7)]));
  }else if(x.kind.startsWith('archive-')){
   rows.push(row('Archive',({edit:'Draft lodged',check:'Transcription checked',withdraw:'Draft withdrawn',
    read:'Edition consulted',carry:'Copy delivered'})[x.kind.slice(8)]));
   if(x.form)rows.push(row('Practice',label(x.form)));
  }else if(x.kind.startsWith('homeland-')){
   rows.push(row('Homeland',({visit:'Local account learned',offer:'Visiting circle proposed',
    cancel:'Proposal withdrawn',host:'Visiting circle opened for 30 days',decline:'Proposal declined',
    endow:'Visiting circle given a permanent home'})[x.kind.slice(9)]));
  }else if(x.kind.startsWith('belong-')){
   rows.push(row('Recognition',({ask:'Sponsor sought',cancel:'Request withdrawn',vouch:'Sponsorship offered',
    retract:'Sponsorship withdrawn',accept:'Membership accepted',decline:'Membership declined',
    dissent:'Public duties declined',return:'Public duties resumed',leave:'Membership ended'})[x.kind.slice(7)]));
  }else if(x.kind.startsWith('workshop-')){
   rows.push(row('Workshop',({'workshop-prepare':'Demonstration prepared','workshop-attend':'Exercise practised',
    'workshop-pass':'Exercise passed on'})[x.kind]));
   rows.push(row('Practice',label(x.path)));
  }else rows.push(row('Civic life',({read:'Guest custom learned',sign:'Home registered',move:'Home transferred',
   leave:'Registration ended',host:'Guidance offered',close:'Offer closed',visit:'Local guide accepted',
   propose:'Visiting table proposed',cancel:'Proposal withdrawn',decline:'Proposal declined',
   second:'Visiting table opened',learn:'Visiting custom learned'})[x.kind.slice(7)]));
 }
 if(r.faith&&r.success){
  const x=r.faith;
  const [area,...act]=x.kind.split('-');
  rows.push(row(({rite:'Observance',council:'Sanctuary',gift:'Divine gift',seed:'Divine seed',prayer:'Prayer'})[area],label(act.join('-'))));
  if(x.path)rows.push(row('Practice',label(x.path)));
  if(x.deuSpent)rows.push(row('Divine energy',-x.deuSpent,'DEU'));
  if(x.charge!==undefined)rows.push(row('Seed reserve',x.charge,'sparks'));
  if(x.contest)rows.push(row('Control',x.contest.won?'Divine hold':'Bearer prevails'));
  if(x.kind==='seed-direct')rows.push(row('Permission','One guard'));
 }
 if(r.patronage?.backlash){
  const b=r.patronage.backlash;
  rows.push(row('Seed severance',b.hpDelta,'HP'),row('Reserve',b.manaDelta,'mana'));
  if(b.staminaDelta)rows.push(row('Backlash',b.staminaDelta,'stamina'));
 }
 if(r.otherworld&&r.success){
  const x=r.otherworld;
  if(x.kind==='trace')rows.push(row('Anchor',label(x.anchor)),row('Sustained by',x.need));
  if(x.kind==='bargain')rows.push(row('Personal truce','Agreed'));
  if(x.kind==='withdraw')rows.push(row('Personal truce','Ended'));
  if(x.kind==='expose')rows.push(row('Opening',label(x.path)));
  if(x.kind==='listen')rows.push(row('Local custom','Learned'));
  if(x.kind==='restore')rows.push(row('Anchor','Stabilised'));
  if(x.kind==='release')rows.push(row('Presence','Freely departed'));
  if(x.gift)rows.push(row('Shelter',x.gift));
  if(x.until)rows.push(row('Duration',x.until-x.at,'s'));
 }
 if(r.combat?.anchorAim)rows.push(row('Anchor opening',label(r.combat.anchorAim.path)));
 if(r.beastRise){
  const x=r.beastRise;
  if(x.kind==='prove'||x.kind==='attune')rows.push(row(beastStages[x.band]+' · '+label(x.route),r.success?'Proven':'Unproven'));
  if(x.kind==='rise')rows.push(row('Beast attainment',beastStages[x.band]),row('Branch',x.branch));
  if(x.kind==='court-crown')rows.push(row('Wild kingdom',x.confirmed?'Recognised':'Support lapsed'));
  else if(x.kind.startsWith('court-'))rows.push(row('Wild court',label(x.kind.slice(6))));
  if(x.restored)rows.push(row('Habitat restored',x.restored));
  if(x.kind.endsWith('-custom'))rows.push(row('Custom',x.kind==='share-custom'?'Offered':'Withheld'));
 }
 if(r.ancestry){
  const x=r.ancestry;
  if(x.kind==='personify')rows.push(row('Personification','Beastfolk'));
  if(x.kind==='recede')rows.push(row('Beastification','Released'));
  if(x.feralUntil>x.at)rows.push(row(x.grounded?'Feral rush · familiar rhythm':'Feral rush',x.feralUntil-x.at,'s'));
  if(x.until)rows.push(row(x.kind==='remember'?'Practised recall':x.kind==='beastify'?'Beastification':label(x.effect),x.until-x.at,'s'));
  if(x.form)rows.push(row('Evolved form',x.form));
  if(x.control)rows.push(row('Gift control',x.control+' / 3'));
  if(x.kind==='restore')rows.push(row('Habitat restored',x.restored));
  if(x.kind==='lend'||x.kind==='withdraw')rows.push(row('Pledge',x.kind==='lend'?'Strength lent':'Withdrawn'));
 }
 if(r.personalExpression){
  const x=r.personalExpression;
  rows.push(row('Personal expression',x.name),row('Application',x.application),row('Surrendered',x.replaced));
  if(r.success&&x.variation)rows.push(row('Appearance',x.variation.appearance));
  if(r.success&&x.origins)rows.push(...originRows(x.origins));
 }
 if(r.fusion)rows.push(row(r.success?'Combined working':'Attempted combination',r.fusion.parts.map(x=>x.name).join(' · ')));
 if(r.manifestationGrowth){
  const x=r.manifestationGrowth;
  rows.push(row('Personal expression',x.name),x.stage?row('Expression maturity',maturityName[x.stage]):row('Application mastered',x.application));
  if(x.appearance)rows.push(row('Appearance',x.appearance));
 }
 if(r.manifestationAccess){
  const x=r.manifestationAccess;
  if(!r.manifestationGrowth)rows.push(row('Enabled by',x.name));
  if(x.supported)rows.push(row('Cooperation','Partner present in the bond'));
  rows.push(row('Mana supplied here',x.suppliedMana,'MU'),row('Stamina saved',x.savedStamina));
 }
 if(r.manifestationForm){
  const x=r.manifestationForm;
  if(x.archive)rows.push(...archiveRows(x.archive,r.success));
  if(r.success&&x.forged)rows.push(...forgeRows(x.forged));
  if(r.success&&x.anchored)rows.push(...anchorRows(x.anchored));
  if(r.success&&x.stored)rows.push(row('Stored in reserve',x.stored));
  if(r.success&&x.reclaimed)rows.push(row('Reclaimed from reserve',x.reclaimed));
  if(r.success&&x.active)rows.push(...formRows(x.active,x.at));
  if(r.success&&x.replaced)rows.push(row('Replaced form',x.replaced));
  if(r.success&&x.ended)rows.push(row('Released form',x.ended));
  // An unsuccessful contact can still spend a finite use.
  for(const form of x.drawn??[])rows.push(...formRows(form,x.at,true));
  if(x.refilled)rows.push(row('Replenished',x.refilled.name),row('Uses restored',x.refilled.added),row('Uses remaining',x.refilled.remaining));
 }
 for(const x of r.manifestationReturns??[]){
  if(x.reason==='archive')rows.push(row('Manuscript returned',x.name));
  else rows.push(row('Equipment returned',x.name),row('Reason',returnReason[x.reason]));
 }
 if(r.manifestationBacklash)rows.push(...backlashRows(r.manifestationBacklash,'Death backlash'));
 for(const x of r.manifestationFractures??[]){
  rows.push(row('Anchor destroyed',x.anchor),row('Manifestation reset',x.name),...backlashRows(x,'Anchor backlash'));
 }
 if(r.manifestationLink){
  const x=r.manifestationLink;
  const decision={share:'Access offered',pass:'Succession offered',bequeath:'Bequest recorded',
   possess:'Bodily control seized',resist:'Bodily control reclaimed',relinquish:'Bodily control released',
   summon:'Body summoned',dismiss:'Body dismissed',recall:'Body recalled',compel:'Movement compelled',channel:'Control retained',
   embody:'Embodiment offered',suppress:'Form suppressed',restore:'Form restored',liberate:'Form granted independence',usurp:'Control of the art seized',
   accept:x.mode==='embody'?'Form linked':x.mode==='share'?'Access accepted':'Inheritance accepted',
   decline:'Offer declined',withdraw:'Permission withdrawn',release:x.voluntary?'Partner withdrew':'Access relinquished'};
  rows.push(row('Expression',x.name),row('Decision',decision[x.kind]));
  if(x.archive?.length&&['share','accept'].includes(x.kind))rows.push(...archiveRights(x,x.kind==='accept'));
  if(x.controlState)rows.push(row('Control',({steady:'Full control',partial:'Partial control',contested:'Contested'})[x.controlState]));
  if(x.controlBonus)rows.push(row('Control bonus',signed(x.controlBonus)));
  if(x.bodyName)rows.push(row('Body',x.bodyName));
  if(x.voluntary&&['embody','accept'].includes(x.kind))rows.push(voluntaryRow(x));
  if(x.backlash&&['summon','embody','accept'].includes(x.kind))rows.push(backlashRisk(x));
  if(x.bodily&&['summon','embody','accept'].includes(x.kind)){
   rows.push(row('Risk',x.controlSeconds?'Temporary possession':'Involuntary movement'));
   if(x.controlSeconds)rows.push(row('Control limit',x.controlSeconds,'s'));
  }
  if(x.contest&&['summon','embody','accept'].includes(x.kind))rows.push(row('Control','Contested by Soul output'),row('Reach',x.reach));
 }
 if(r.bodyControl)rows.push(row('Bodily control',r.success?'Possession':'Control lost'),row('Control limit',r.bodyControl.until-r.bodyControl.startedAt,'s'));
 if(r.possessedAction)rows.push(row('Bodily control','Acting under possession'));
 if(r.possession){
  const p=r.possession,m=p.movement;
  rows.push(row('Bodily control',r.success?'Compelled step':'Control lost'),row('Position reached',m.to.x+', '+m.to.y),
   row('Mana spent by body',p.manaCost,'MU'),row('Stamina spent by body',p.staminaCost));
  if(m.threshold&&!m.threshold.passThrough)rows.push(row('Movement','Stopped at a threshold'));
 }
 if(r.rehearsal?.gained&&!r.npcAction){
  const x=r.rehearsal;
  rows.push(row(label(x.skill)+' practice',signed(x.gained)+' · '+skillStage(ordinaryTier(x.practice))));
 }
 if(r.check)out.push(skillWindow(r.check,r));
 for(const x of r.gameplayResistance??[])out.push(skillWindow(x,x));
 if(r.combat?.intrinsicProtection?.manifestation){const x=r.combat.intrinsicProtection;rows.push(row('Manifested protection',label(x.manifestation.foundation)),row('Absorbed',x.absorbed));}
 if(r.combat?.manifestationMotion){const x=r.combat.manifestationMotion;rows.push(row('Manifested movement',label(x.foundation)),row('Movement time',x.seconds,'seconds'));}
 const aid=r.cultivationAid;
 if(aid?.name&&aid.amount)rows.push(row('Cultivation aid',aid.name+' × '+aid.amount));
 if(aid?.protection?.name)rows.push(row('Protection',aid.protection.name+' × '+aid.protection.amount));
 if(r.practiceRecovery){
  const {before,after}=r.practiceRecovery;
  rows.push(row('Practice efficiency',before===after?after+'%':before+'% → '+after+'%'));
 }
 if(r.sustained)rows.push(row('Sustained sessions',r.sustained.sessions+' / '+r.sustained.requested));
 if(num(r.manaDelta)&&r.manaDelta)rows.push(row('Mana',signed(r.manaDelta)));
 if(num(r.staminaDelta)&&r.staminaDelta)rows.push(row('Stamina',signed(r.staminaDelta)));
 if(r.health?.quarters)rows.push(row('From '+r.health.quarters.name,r.health.quarters.stamina,'stamina included'));
 if(num(r.maxStaminaDelta)&&r.maxStaminaDelta)rows.push(row('Stamina capacity',signed(r.maxStaminaDelta)));
 if(num(r.maxHpDelta)&&r.maxHpDelta)rows.push(row('Health capacity',signed(r.maxHpDelta),'HP'));
 if(num(r.health?.hpDelta)&&r.health.hpDelta&&!r.health.medicineConsumed)rows.push(row('Health',signed(r.health.hpDelta),'HP'));
 if(r.health?.treatedInjury&&!r.health.medicineConsumed)rows.push(row('Injury treated',label(r.health.treatedSite)??'Yes'));
 rows.push(...approachRows(r.occupation?.approach??r.inventory?.approach,!!r.inventory?.creation));
 if(num(r.occupation?.coinDelta)&&r.occupation.coinDelta)rows.push(row('Coins',signed(r.occupation.coinDelta)));
 if(r.occupation?.produced)rows.push(row('Made for employer',r.occupation.produced.name+' × '+r.occupation.produced.quantity));
 if(r.occupation?.bonus)rows.push(row('Premium included',r.occupation.bonus,'coins'));
 const delivery=r.inventory?.commission;
 if(delivery)out.push(panel('commission',delivery.status==='complete'?'Commission delivered':delivery.status==='cancelled'?'Commission cancelled':
  delivery.declinedItem?'Quality below agreement':r.inventory.kind==='craft'?'Order still open':'Commission placed',[
  row('Order',label(delivery.id)),row('Agreed price',delivery.price,'coins'),row('Minimum quality',delivery.minimumQuality,'%'),
  ...(delivery.declinedItem?[row('Finished quality',delivery.quality,'%')]:[]),
  ...(delivery.reputationDelta?[row('Professional reputation',signed(delivery.reputationDelta))]:[])
 ]));
 const work=r.occupation??r.discovery?.practice??(delivery?.status==='complete'?delivery:undefined);
 if(work?.title)rows.push(row('Professional title',work.title));
 for(const method of work?.newSpecialisations??[])rows.push(row('Specialisation',label(method)));
 for(const name of work?.newRecognitions??[])if(name!==work.title)rows.push(row('Recognition',name));
 if(r.occupation?.materials)for(const [item,n] of Object.entries(r.occupation.materials))rows.push(row(label(item),signed(n)));
 rows.push(...toolWearRows(r.occupation?.toolWear??r.discovery?.toolWear));
 const technique=r.occupation?.technique;
 if(technique&&r.success)rows.push(row(technique.learned?'Technique learned':'Technique practised',technique.name));
 if(r.occupation?.skill&&r.occupation.skill!==technique?.skill)rows.push(row('Skill',label(r.occupation.skill)));
 if(r.occupation?.qualification)rows.push(row('Qualification',label(r.occupation.qualification)));
 const learning=work?.mastery??r.inventory?.mastery??r.health?.mastery;
 const practisedName=k=>practisedMethodName(r.inventory??work,k)??label(k);
 if(learning)for(const [k,x] of Object.entries(learning)){
  if(x.after>x.before)rows.push({...row(practisedName(k)+' mastery',x.after),change:signed(x.after-x.before)});
  if(x.experience?.earned)rows.push(row(practisedName(k)+(r.success===false?' · learning from failure':' · experience'),signed(x.experience.earned),'SXP'));
 }
 for(const [skill,x] of Object.entries(work?.skillDegrees??{}))rows.push(row(practisedName(skill)+' · attained degree',x.after));
 if(r.discovery?.skillAttainment)rows.push(row('Exceptional skill attainment','Demonstrated'));
 const threshold=r.combat?.threshold;
 if(threshold?.signals?.some(x=>x.outbound))rows.push(row('Return threshold','Outward crossing recorded'));
 if(threshold?.returned)rows.push(row('Return threshold','Return crossing stopped'));
 if(r.combat?.soulChorus?.direction)rows.push(row('Soul relay',label(r.combat.soulChorus.direction)));
 if(r.movement)rows.push(row('Arrived',label(r.movement.to)),...passageRows(r.movement));if(r.movement?.sacredTraversal)rows.push(row('Sacred passage',r.movement.sacredTraversal.name),row('Remaining manifested uses',r.movement.sacredTraversal.remaining));
 if(r.fieldAid?.interrupted)rows.push(row('Field aid','Interrupted'),row('Medicine','Unspent'));
 if(r.evacuation?.interrupted)rows.push(row('Evacuation','Interrupted'),row('Cause',label(r.evacuation.interrupted)),row('Departure','Both remained at the scene'));
 if(r.movement?.evacuation){
  const x=r.movement.evacuation;
  if(x.rift)rows.push(row('Natural rift','Both travellers crossed'));
  if(r.transit)rows.push(row('Gate places spent',r.transit.travellers),row('Gate fare paid',-r.transit.coinDelta,'coins'),row('Places left',r.transit.remaining));
  if(r.movement.mount)rows.push(row('Mount mana',r.movement.mount.manaDelta));
  const spirits=r.movement.covenantPassage;
  if(spirits)rows.push(row('Spirit passage',spirits.name),row('Crossings spent',spirits.travellers),row('Crossings left',spirits.remaining));
  const passenger=r.movement.journey?.passenger;
  const beast=r.movement.journey?.animal;
  if(beast)rows.push(row('Mount stamina',beast.staminaDelta),row('Mount exposure',beast.health?.hpDelta??0,'HP'));
  if(passenger)rows.push(row('Patient exposure',passenger.health?.hpDelta??0,'HP'));
  if(x.handover)rows.push(row('Clinical handover',x.handover==='received'?'Received at clinic':'Healer unavailable'));
  rows.push(row('Evacuation','Companion arrived with carrier'),row('Body load allowance',x.bodyKg,'kg'),
   row('Time to lift',x.liftSeconds,'s'),row('Additional travel time',x.extraSeconds,'s'),row('Carrying effort',x.stamina,'stamina'));
  if(x.unknownUnits!=='0')rows.push(row('Unweighed cargo',x.unknownUnits,'units'));
 }
 if(r.movement?.mount?.cargo){const x=r.movement.mount.cargo;rows.push(row('Mounted cargo',x.knownKg+' / '+x.capacityKg+' kg'),row('Unmeasured cargo units',x.unknownUnits),row('Additional travel time',x.extraSeconds,'s'));}
 if(r.movement?.carriedLoad){const x=r.movement.carriedLoad;rows.push(row('Carried mass',x.knownKg,'kg'),row('Additional travel time',x.extraSeconds,'s'),row('Burden exertion',-x.stamina,'stamina'));}
 if(r.movement?.journey){const j=r.movement.journey;rows.push(row('Journey supplies consumed',amounts(j.supplies)));if(j.shelter)rows.push(row('Shelter',j.sheltered?'Protected':'Exposed'));if(j.shelterIntegrity)rows.push(row(label(j.shelter)+' integrity',j.shelterIntegrity.remaining+'/'+j.shelterIntegrity.maximum),row('Shelter protection',j.shelterProtection,'HP'));if(j.clothingProtection?.length)rows.push(...j.clothingProtection.map(x=>row(label(x.item)+' protection',x.prevented,'HP')));if(j.spiritProtection?.absorbed)rows.push(row('Spiritual environmental resistance',j.spiritProtection.absorbed,'HP'));if(j.health)rows.push(row('Exposure damage',j.health.hpDelta,'HP'));if(j.weather)rows.push(row('Weather',j.weather.condition),row('Visibility',label(j.weather.visibility)));if(j.fatigue)rows.push(row('Journey fatigue',-j.fatigue,'stamina'));}
 if(r.death)rows.push(row('Condition','Death recorded'));
 if(r.discovery?.learned?.length)rows.push(row('New facts',r.discovery.learned.length));
 if(r.discovery?.facility){const f=r.discovery.facility;rows.push(row('Facility',f.name),row('Integrity',f.remaining+' / '+f.maximum));}
 if(r.discovery?.supplies)rows.push(row('Supplies consumed',amounts(r.discovery.supplies)));
 if(r.discovery?.samples)rows.push(row('Samples consumed',amounts(r.discovery.samples)));
 if(r.discovery?.reward)rows.push(row('Task reward',r.discovery.reward.coins,'coins'));
 // Native applications expend their own resources, not another copy of mana.
 for(const [source,key,name,unit] of [[r.techniqueUse,'vitalDelta','Vital Force'],[r.soulUse,'suDelta','Soul units','SU'],[r.soulUse,'coherenceDelta','Soul coherence'],[r.runeUse,'chargeDelta','Runic charge'],[r.runeUse,'integrityDelta','Runic integrity'],[r.runeUse,'donorChargeDelta','Linked core charge'],[r.runeUse,'donorIntegrityDelta','Linked core integrity'],[r.runeUse?.latticeSupply,'chargeDelta','Manifestation core charge'],[r.runeUse?.latticeSupply,'integrityDelta','Manifestation core integrity']]){
  const delta=source?.[key];if(num(delta)&&delta)rows.push(row(name,signed(delta),unit));
 }
 if(rows.length||r.success===false)out.push(panel('action',r.success===false?'Attempt unsuccessful':'Action resolved',rows,[],{tone:r.success===false?'warning':'neutral',...(r.occupation||learning?{work:true}:{})}));
 // An ordinary attempt can also teach through a native law. Project only
 // that receipt's own amount and benchmark, never a rank inferred from it.
 if(r.martialConditioning?.trainingDelta){
  const x=r.martialConditioning;
  out.push(panel('cultivation','Martial conditioning',[row(label(x.tissue),signed(x.trainingDelta)),row('Conditioning',x.training+' / '+x.benchmark)]));
 }
 if(r.spiritualInsight?.gain){
  const x=r.spiritualInsight;
  out.push(panel('soulCultivation','Soul insight',[row(label(x.study),signed(x.gain)),row('Study',x.value+' / '+x.benchmark)]));
 }
 const expression=r.cultivation?.personalManifestation??r.techniqueUse?.personalManifestation;if(expression)out.push(panel('martial',(expression.bodyForm?'Body form':expression.concept?'Concept':'Blade form')+' · '+expression.name,[row('Maturity',expression.stage),row(expression.concept||expression.bodyForm?'Deployments remaining':'Condensed blades remaining',expression.remaining),row('Embodied focus',expression.activeFocus??expression.bodyForm?.focus),row('Concept',expression.concept),row('Developed application',expression.developedApplication?.name),row('Expires at',expression.until)]));
 if(r.martialMastery){const x=r.martialMastery;out.push(panel('martial-techniques','Technique refinement',[row('Technique',label(x.technique)),row('Application',label(x.application)),row('Mastery',x.stage),row('Mastery points',x.points),row('Practice gain',x.practice?.gain?signed(x.practice.gain):undefined),row('Training experience',x.practice?.experience),row('Learning from failure',x.practice?.learnedFromFailure?'Yes':undefined)]));}
 if(r.formulaInsight){const x=r.formulaInsight;out.push(panel('arcane-principles','Principle comprehension',[row('Principle',label(x.principle)),row('Understanding gained',signed(x.gain)),row('Study',x.study),row('Learning from failure',x.learnedFromFailure?'Yes':undefined)]));}
 for(const [kind,title,p] of [['runic-presence','Runic lattice presence',r.runeUse?.manifestationPresence],['soul-presence','Spiritual manifestation presence',r.soulUse?.manifestationPresence],['spatial-presence','Spatial manifestation presence',r.dimensional?.manifestationPresence],['genesis-presence','Living manifestation presence',r.transmutation?.manifestationPresence]])if(p)out.push(panel(kind,title,[row('Foundation',label(p.foundation)),row('Control',p.control),row('Native output','+'+p.outputPercent+'%'),row('Expires at',p.until)]));
 if(r.runeUse?.personalManifestation){const x=r.runeUse.personalManifestation;out.push(panel('runic-patterns','Personal inscription · '+x.name,[row('Maturity',x.stage),row('Demonstrated applications',list(x.demonstrated)),row('Intended applications',list(x.applications)),row('Integrity',x.integrity),row('Charge',x.charge)]));}
 if(r.glyphInsight){const x=r.glyphInsight;out.push(panel('runic-patterns','Glyph comprehension',[row('Glyph',label(x.glyph)),row('Understanding gained',signed(x.gain)),row('Study',x.study),row('Learning from failure',x.learnedFromFailure?'Yes':undefined)]));}
 if(r.nativeExchange){const x=r.nativeExchange,y=x.reaction;out.push(panel('native-exchange',r.fieldAid||r.health?.fieldAid?(x.interrupted?'Treatment interrupted':'Contested treatment'):
  r.evacuation||r.movement?.evacuation?(x.interrupted?'Evacuation interrupted':'Contested evacuation'):
  x.interrupted?'Native preparation interrupted':'Contested native action',[row('Responding opponent',label(y.actorId)),row('Response',label(y.kind)),row('Incoming damage',y.damage,'HP'),row('Time elapsed',mechanicalTiming?x.endedAt-x.startedAt:undefined,'s'),row('Outcome',x.interrupted?'Preparation interrupted':r.success?'Completed':'Unsuccessful')],[],{tone:x.interrupted?'warning':'neutral'}));}
 if(r.nativeEnrollment)out.push(panel('native-enrollment','Native study commenced',[row('Discipline',label(r.nativeEnrollment.discipline)),row('Academy',label(r.nativeEnrollment.academy)),row('Location',label(r.nativeEnrollment.location))]));
 if(r.spellUse)out.push(panel('spell-application','Arcane application',[row('Spell',label(r.spellUse.spell)),row('Outcome',r.success===false?'Unsuccessful':'Resolved'),row('Manifestation',label(r.spellUse.manifestation)),row('Personal foundation',label(r.spellUse.personalProjection??r.spellUse.personalRelease??r.spellUse.personalDomain??r.spellUse.personalWorld??r.spellUse.manifestationPresence?.foundation)),row('Active presence',r.spellUse.manifestationPresence?`+${r.spellUse.manifestationPresence.outputPercent}% native output`:undefined),row('Stability',r.spellUse.stability)],[],{tone:r.success===false?'warning':'neutral'}));
 if(r.divine)out.push(panel('divinity','Divine identity attained',[row('Origin',label(r.divine.origin)),row('Linked identity',label(r.divine.divineId))]));
 if(r.arena)out.push(panel('arena-update','Supervised contest',[row('Action',label(r.arena.kind)),row('Status',label(r.arena.status)),row('Scored damage',r.arena.damage),row('Winner',label(r.arena.winner)),row('Standing gained',r.arena.standingAwards?.[r.arena.actor])]));
 if(r.social?.party)out.push(panel('party-agreement',r.social.party.beastBond?'Taming bond':'Travelling agreement',[row('Decision',label(r.social.party.kind)),row('Companion',label(r.social.party.companion))]));
 if(r.social?.interpreter)out.push(panel('interpretation','Interpreted conversation',[row('Interpreter',label(r.social.interpreter.actor)),row('Decision',r.social.interpreter.accepted?label(r.social.outcome):'Interpreter declined')]));
 if(r.social?.expedition)out.push(panel('expedition-decision','Expedition agreement',[row('Companion',label(r.social.npcId)),row('Decision',label(r.social.outcome))]));
 if(r.commitment||r.social?.commitment){const c=r.commitment??r.social.commitment;out.push(panel('service-promise','Service commitment',[row('Status',label(c.kind)),row('Service',label(c.target)),row('Due at',c.due),row('Agreed fee',c.fee,'coins'),row('Payment settled',c.payment?.amount,'coins'),row('Late fulfilment',c.late===undefined?undefined:c.late?'Yes':'No')]));}
 if(r.social?.marriage){const m=r.social.marriage;out.push(panel('marriage','Marriage vows',[row('Custom',label(m.house)),row('Ceremony fee',m.fee,'coins')]));}
 if(r.social?.mentorship){const m=r.social.mentorship;out.push(panel('mentorship','Mentorship agreement',[row('Decision',label(m.kind)),row('Lesson',label(m.target)),row('Available until',m.until)]));}
 if(r.social?.familyPlan)out.push(panel('family-plan','Family agreement',[row('Decision',label(r.social.familyPlan.kind)),row('House',label(r.social.familyPlan.house))]));
 if(r.social?.bond){const b=r.social.bond;out.push(panel('family-bond','Personal bond',[row('Decision',label(b.kind)),row('Confirm by',b.until)]));}
 if(r.social?.support)out.push(panel(r.social.support.partyExpense?'party-expense':'household-support',r.social.support.partyExpense?'Field expense settled':r.social.support.dependent?'Parental provision':'Voluntary household aid',[row('Amount',r.social.support.amount,'coins')]));
 if(r.partyReward)out.push(panel('party-reward','Shared field reward',[row('Gross reward',r.partyReward.gross,'coins'),...r.partyReward.payments.map(x=>row(label(x.companion),x.amount,'coins')),row('Retained',r.partyReward.retained,'coins'),...(r.partyReward.unpaid??[]).map(x=>row('Unpaid '+label(x.companion),x.amount,'coins'))]));
 if(r.social?.exchange){const x=r.social.exchange;out.push(panel('personal-exchange',x.price?'Personal exchange':'Gift transferred',[row('Item',label(x.item)),row('Quantity',x.quantity),row('From',label(x.from)),row('To',label(x.to)),...(x.price?[row('Payment',x.price,'coins')]:[])]));}
 if(r.social?.loan){const l=r.social.loan;out.push(panel('social-obligation','Personal agreement',[row('Decision',label(l.kind)),row('Principal',l.amount,'coins'),row('Due at',l.due),row('Late settlement',l.late===undefined?undefined:l.late?'Yes':'No')]));}
 if(r.social?.dialogue)out.push(panel('dialogue','Conversation',[],[],{dialogue:structuredClone(r.social.dialogue)}));
 else if(r.social?.topic)out.push(panel('knowledge','Information shared',[row('Fact',r.social.topic)]));
 if(r.health?.foodConsumed)out.push(panel('food-consumed','Food consumed',[row('Item',label(r.health.foodConsumed.item)),row('Portions',r.health.foodConsumed.amount),row('Stamina recovered',r.health.staminaDelta,'stamina')]));
 if(r.health?.medicineConsumed)out.push(panel('field-medicine',r.health.clinic?(r.health.clinic.stabilised?'Stabilised at clinic':'Hospital treatment'):r.health.fieldAid?.stabilised?'Casualty stabilised':'Medicine used',[row('Patient',label(r.health.patientId)),row('Item',label(r.health.medicineConsumed.item)),row('HP recovered',r.health.hpDelta,'HP'),row('Injury treated',r.health.treatedInjury?label(r.health.treatedSite)??'Yes':undefined),
  ...(r.health.clinic?.ward?[row('Ward',label(r.health.clinic.ward)),row('Bed',r.health.clinic.bed),
   row('Observation',r.health.clinic.until-r.health.clinic.admittedAt-r.elapsed,'s')]:[])]));
 if(r.inventory?.storage){const x=r.inventory.storage;out.push(panel('stored-item',x.store?'Item stored':'Item retrieved',[row('Container',label(x.container)),row('Item',label(x.item)),row('Quantity',x.quantity),...(x.integrity?[row('Container integrity',x.integrity.remaining+'/'+x.integrity.maximum)]:[])]));}
 if(r.inventory?.huntContract)out.push(panel('hunt-contract','Verified hunt completed',[row('Creature',label(r.inventory.huntContract.creature)),row('Guild reward',r.inventory.coinDelta,'coins')]));
 if(r.occupation?.surveyReport)out.push(panel('survey-report','Field report accepted',[row('Survey',label(r.occupation.surveyReport.survey)),row('Sample',label(r.occupation.surveyReport.sample)),row('Reputation',r.occupation.reputation)]));
 if(r.occupation?.huntReport)out.push(panel('hunt-report','Hunt assessed',[row('Reputation',r.occupation.reputation)]));
 if(r.combat?.kind==='guard'){const x=r.combat;out.push(panel('combat-defence','Defensive stance',[...styleRows(x),row('Outcome',x.established?'Established':'Unsuccessful'),row('Stance',label(x.mode)),row('Expires at',x.until),row('Interception channel',label(x.counter?.against))]));}
 if(r.combat?.kind==='reposition'){const x=r.combat;out.push(panel('combat-movement','Tactical movement',[row('Outcome',x.moved?'Moved':'Unsuccessful'),row('Destination',x.moved&&x.to?x.to.x+', '+x.to.y:undefined),row('Distance',x.distance,'m'),row('Guard on arrival',x.guard?.established?x.guard.mode:undefined)]));}
 if(r.combat?.kind==='reinforce'){const x=r.combat.reinforcement;out.push(panel('sustained-reinforcement','Active native reinforcement',[row('Result',r.combat.established?'Established':'Failed'),row('Previous reinforcement',r.combat.replaced?label(r.combat.replaced.system)+' released':undefined),...reinforcementRows(x),...reinforcementCosts.filter(([key])=>num(x?.[key])&&x[key]>0).map(([key,name,unit])=>row(name+' spent',x[key],unit)),row('Until',r.combat.until)]));}
 // Geographic releases use the actual world-owner receipt. An empty
 // change list does not imply that unobserved terrain is undamaged.
 const terrain=r.techniqueUse?.terrainEffect??r.arcaneCultivation?.terrainEffect;
 if(terrain){const x=terrain;out.push(panel('terrain-consequence','Geographical consequence',[row('Scope',label(x.scope)),row('Effect',label(x.kind)),row('World destroyed',typeof x.annihilated==='boolean'?(x.annihilated?'Yes':'No'):undefined),row('Interceptions',x.defences?.length),row('Terrain change',x.changes?.length===0?'No recorded change':undefined),...(x.changes??[]).map(v=>row(label(v.region)+' integrity',v.before+' → '+v.after,'%')),...(x.habitat??[]).map(v=>row(label(v.region)+' habitat capacity',v.before+' → '+v.after))],(x.changes??[]).map(v=>meter(label(v.region)+' terrain',v.after,100,'%')),{tone:x.annihilated||x.changes?.some(v=>v.change<0)?'warning':'neutral'}));}
 if(r.combat?.kind==='control')out.push(panel('combat-control',r.combat.mode==='spare'?'Standing down':['sever-guard','devour-vital','bind-intent','displace-intent'].includes(r.combat.mode)?'Conceptual manifestation':'Physical control',[...fightingRows(r.combat),row('Action',r.combat.mode==='spare'?'Accept surrender without custody':label(r.combat.mode)),row('Result',r.combat.established?'Succeeded':'Failed'),row('Condition',r.combat.phase?label(r.combat.phase):undefined),row('Until',r.combat.until),row('Surrender accepted',r.combat.acceptedSurrender?'Yes':undefined),row('Weapon unready',r.combat.disarmed),row('Guard severed',r.combat.severedGuard?label(r.combat.severedGuard):undefined),row('Vital Force consumed',r.combat.vitalTransfer?.drained),row('Vital Force absorbed',r.combat.vitalTransfer?.absorbed),row('Vital Force dissipated',r.combat.vitalTransfer?.dissipated),row('Displacement',r.combat.displacement?.distance,'m'),row('Direction',r.combat.displacement?.direction)]));
 if(r.combat?.exchange)out.push(exchangeWindow(r,mechanicalTiming));
 // Plain strikes and area impacts have real receipts even without an
 // opponent reaction. Only report contact outcomes, not hidden defences.
 if(r.combat?.kind==='battlefield'){
  const x=r.combat;out.push(panel('native-battlefield','Supernatural battlefield contribution',[row('Application',label(x.mode)),row('Formation',label(x.unit)),row('Fortification site',x.mode==='breach'?label(x.front):undefined),row('Participation',x.independent?(['protect','empower'].includes(x.mode)?'Voluntary independent aid':'Independent intervention'):undefined),row('Outcome',x.hit?'Succeeded':'Failed'),row('Native discipline',label(x.power?.system)),row('Personnel affected',x.disrupted),row('Dead',x.dead),row('Wounded',x.wounded),row('Opposing ward absorption',x.absorbed),row('Fortification remaining',x.fortification),row('Expires at',x.until)],[],{tone:x.hit?'neutral':'warning'}));
 }
 if(r.combat?.kind==='strike'&&!r.combat.exchange){
  const x=r.combat;out.push(panel('combat-strike','Combat result',[row('Opponent',label(x.opponent)),...fightingRows(x),row('Outcome',x.interrupted?'Interrupted: '+label(x.interrupted):x.hit?'Contact made':'Missed'),row('Damage',x.damage,'HP'),row('Paid reinforcement control',x.reinforcedControl),row('Reflected damage received',x.reflection?.damage,'HP'),row('Injury',x.injury?'Inflicted':undefined),row('Condition',x.fatal?'Fatal':x.incapacitated?'Incapacitated':undefined)],[],{tone:x.hit?'neutral':'warning'}));
 }
 if(r.cultivation?.domain)out.push(panel('martial-domain','Martial Domain established',[row('Until',r.cultivation.domain.until),row('Vital Force spent',-r.cultivation.vitalDelta)]));
 if(r.combat?.domainContest){const x=r.combat.domainContest;out.push(panel('domain-contest','Domain clash',[row('Attacking field',label(x.attacking)),row('Defending field',label(x.defending)),row('Outcome',label(x.outcome))]));}
 if(r.combat?.controlledOutput){const x=r.combat.controlledOutput;out.push(panel('controlled-native-output','Controlled native release',[row('Prepared output',x.prepared),row('Selected limit',x.cap),row('Released output',x.output),row('Preparation','Full native expenditure retained')]));}
 if(r.combat?.manifestationClash){const x=r.combat.manifestationClash;out.push(panel('manifestation-clash','Manifestation clash',[row('Attacking expression',x.attacking.name),row('Defending expression',x.defending.name),row('Intercepted force',x.intercepted)]));}
 if(r.combat?.kind==='area'){
  const x=r.combat;out.push(panel('combat-area','Area combat result',x.impacts.flatMap(v=>[row(label(v.opponent),v.hit?'Contact made':'Missed'),row('Damage',v.damage,'HP'),row('Reflected damage received',v.reflection?.damage,'HP'),row('Injury',v.injury?'Inflicted':undefined),row('Condition',v.fatal?'Fatal':v.incapacitated?'Incapacitated':undefined)])));
 }
 if(r.gameplayService?.length)out.push(panel('service-fulfilled','Service completed',r.gameplayService.flatMap(x=>[row('Provider',x.name),row('Service',label(x.target)),row('Settlement',x.late?'Completed late':'Completed on time')]),[],{tone:'neutral'}));
 if(r.gameplayParty?.length){
  const change={'agreement-ended':'Travelling agreement ended','agreement-established':'Travelling agreement established',arrived:'Arrived',departed:'Departed'};
  const danger={struck:'Struck',wounded:'Wounded',incapacitated:'Incapacitated',killed:'Killed',protected:'Hit without harm',missed:'Attack missed',interrupted:'Attack interrupted',
   grappled:'Grappled',pinned:'Pinned',bound:'Bound',captured:'Captured',restrained:'Restrained',disarmed:'Disarmed',displaced:'Displaced','guard-broken':'Guard broken',drained:'Vital Force drained',resisted:'Resisted control'};
  const aftermath={
   'offered-surrender':'Offered surrender','received-offer':'Received an offer of surrender',
   'accepted-yield':'Accepted surrender without taking custody',spared:'Surrender accepted without custody',
   'accepted-custody':'Accepted surrender and took custody','yielded-custody':'Entered custody after surrender',
   'took-captive':'Took a captive','freed-captive':'Let someone go',released:'Released from restraint',
   escaped:'Broke free','lost-hold':'Lost their hold',treated:'Received treatment'
  };
  const alert=r.gameplayParty.some(x=>x.status==='combat');
  out.push(panel('party-change',alert?'Companion in danger':'Companion update',r.gameplayParty.map(x=>row(x.name,x.status==='combat'?danger[x.outcome]:x.status==='aftermath'?aftermath[x.outcome]:change[x.status])),[],{tone:alert?'warning':'neutral'}));
 }
 if(r.gameplayControl?.length)out.push(panel('incoming-control','Physical encounter',r.gameplayControl.flatMap(x=>[row('Action',x.mode==='spare'?'Surrender accepted without custody':label(x.mode)),row('Result',x.established?'Succeeded':'Failed'),row('Condition',x.phase?label(x.phase):undefined),row('Until',x.until),row('Surrender accepted',x.acceptedSurrender&&x.mode!=='spare'?'Yes':undefined),row('Weapon unready',x.disarmed),row('Guard severed',x.severedGuard?label(x.severedGuard):undefined),row('Vital Force lost',x.vitalTransfer?.drained),row('Displaced',x.displacement?.distance,'m'),row('Direction',x.displacement?.direction)]),[],{tone:r.gameplayControl.some(x=>!['spare','surrender','release'].includes(x.mode))?'warning':'neutral'}));
 if(r.gameplayIncoming?.length)out.push(panel('incoming-combat','Incoming attacks',r.gameplayIncoming.flatMap((x,i)=>[row('Attack '+(i+1),x.hit?'Contact made':'Missed'),row('Damage received',x.damage,'HP'),row('Returned damage',x.reflection?.damage,'HP'),row('Injury',x.injury?'Sustained':undefined),row('Condition',x.fatal?'Fatal':x.incapacitated?'Incapacitated':undefined)]),[],{tone:'warning'}));
 if(r.combat?.hunterKit)out.push(panel('hunter-kit',r.combat.hunterKit.name,[row('Channel',r.combat.hunterKit.channel),row('Consumed',r.combat.hunterKit.consumed)]));
 if(r.inventory&&r.manifestationForm?.archive?.kind!=='study'){
  const x=r.inventory,c=x.creation,m=x.appraisal?.material,build=x.architecture;
  const title=build?.name??c?.work?.title??c?.serving?.name??c?.mechanism?.name;
  const review=c?.work?.assessment??x.reading?.assessment;
  const result=build?(build.built?'Construction completed':r.success===false?'Construction setback':'Construction progress'):undefined;
  out.push(panel('inventory-change',result??(c?.facility?'Construction completed':c?'Creation completed':m?'Material appraised':x.reading?'Manuscript studied':'Inventory transaction'),[
   ...(build?[row('Site',build.site),row(roomUses[build.service],build.name),...(build.fee?[row('Site fee paid',build.fee,'coins')]:[]),row('Floor area',build.units*10,'m²'),
    row('Shifts completed',build.completed+' / '+build.shifts)]:[]),
   row('Action',label(x.kind)),...(x.reading?[row('Manuscript',x.reading.title??label(x.reading.item)),row('Edition',x.reading.edition),...(x.reading.excerpt?[row('Copy','Extract')]:[]),row('Passages learned',x.learned?.length??0)]:[]),row('Coins',num(x.coinDelta)&&x.coinDelta?signed(x.coinDelta):undefined),
   ...(x.tariff?[row('Import duty paid by buyer',x.tariff,'coins')]:[]),
   ...Object.entries(x.items??{}).filter(([,v])=>num(v)&&v!==0).map(([item,v])=>row(item===c?.item&&title?title:label(item),signed(v))),
   ...Object.entries(x.tools??{}).map(([property,tool])=>row(label(property),label(tool.item)+' · '+tool.value)),
   ...toolWearRows(x.toolWear),
   ...(review?[row('Evidence',Object.entries(review.accuracy).filter(([,v])=>v).map(([k,v])=>v+' '+k).join(' · ')),
    row('Original contributions',review.originalContributions||undefined),row('Linked depth',review.depth||undefined),
    row('Methods',review.teaching.methods||undefined)]:[]),
   ...(c?.mechanism?c.mechanism.stages.map((stage,i)=>row('Stage '+(i+1)+(stage.limiting?' · limiting':''),stage.capacity)):[]),
   ...(c?[...(title?[]:[row('Creation',label(c.item))]),...(c.work?[row('Edition',c.work.edition),row('Sections',c.work.sections),row('Passages',c.work.passages)]:[]),...(c.facility&&!build?[row('Site',label(c.facility.location))]:[]),row('Design',title?undefined:label(c.design)),...gradeRows(c),row('Workmanship',c.quality,'%'),...(r.success?creationMethodRows(c.methods):[]),...Object.entries(c.properties??{}).map(([k,v])=>row(label(k),v)),...Object.entries(c.contributors??{}).map(([slot,v])=>row('Contributor · '+label(slot),label(v.maker)))]:[]),
   ...(m?[row('Material',label(x.appraisal.item)),row('Category',label(m.category)),row('Grade',m.grade),row('Rarity',label(m.rarity)),row('Purity',m.purity,'%'),row('Condition',m.condition,'%'),row('Origin',label(m.origin)),row('Source',label(m.source)),...Object.entries(m.properties??{}).map(([k,v])=>row(label(k),v))]:[])
  ],[],{tone:r.success===false?'warning':'neutral'}));
 }
 if(r.trainingResistance){const x=r.trainingResistance;out.push(panel('training-resistance','Weighted conditioning',[row('Load',x.massKg,'kg'),row('Support capacity',x.capacityKg,'kg'),row('Relative load',x.loadPercent,'%'),row('Additional conditioning',x.extraConditioning),row('Additional stamina',x.extraStamina),...(x.condition??[]).map(c=>row(label(c.item)+' integrity',c.remaining+'/'+c.maximum))]));}
 for(const [key,title] of [['cultivation','Martial cultivation'],['arcaneCultivation','Arcane cultivation'],['runicCultivation','Runic cultivation'],['soulCultivation','Soul cultivation'],['dimensional','Dimensional cultivation'],['transmutation','Transmutation'],['covenant','Covenant'],['mysticism','Mysticism'],['godhood','Divine Firmament'],['patronage','Divine patronage']]){
  const x=r[key];if(!rec(x))continue;
  const changes=Object.entries(x).filter(([k,v])=>k.endsWith('Delta')&&num(v)&&v!==0).map(([k,v])=>row(label(k.replace(/Delta$/,'').replace(/([a-z])([A-Z])/g,'$1 $2')),signed(v)));
  if(x.subject&&(num(x.studyDelta)||num(x.practiceDelta)))changes.unshift(row('Subject',label(x.subject)));
  if(r.pursuitTransfer)changes.push(row('Included from experience',signed(r.pursuitTransfer.bonus)));
  // Draw a realm insignia only from this successful proof's own result.
  // A later character snapshot cannot establish the stage at this instant.
  if(key==='cultivation'&&x.kind==='prove'&&r.success===true&&x.success===true&&typeof x.realm?.name==='string')
   changes.push(row('Realm attained',x.realm.name));
  if(key==='mysticism'&&num(x.liturgyGain)&&x.liturgyGain)changes.push(row('Liturgy study',signed(x.liturgyGain)));
  if(key==='godhood'&&num(x.alignmentGain)&&x.alignmentGain)changes.push(row('Firmament alignment',signed(x.alignmentGain)));
  if(typeof x.kind==='string')changes.unshift(row('Action',label(x.kind)));
  if(key==='patronage'){
   if(x.dpSpent>0)changes.push(row('Divinity points spent',x.dpSpent,'DP'));
   if(x.deuSpent>0)changes.push(row('Divine essence spent',x.deuSpent,'DEU'));
   if(x.restoredRule&&x.edict)changes.push(row('Personal Edict',label(x.edict.id)),row('Selected rule','Founding rule'),row('Remaining enforcements',x.edict.remaining));
   else if(x.edict&&x.kind==='invoke-personal-edict')changes.push(row('Personal Edict',label(x.edict.id)),row('Selected application',label(x.edict.application)),row('Remaining enforcements',x.edict.remaining));
   if(x.learned)changes.push(row('Fact received',x.learned));
  }
  if(key==='godhood'){
   if(x.deuSpent>0)changes.push(row('Divine essence spent',x.deuSpent,'DEU'));
   if(x.contestedEdict){const d=x.contestedEdict;changes.push(row('Contested Edict',label(d.id)),row('Enforcements suppressed',d.suppressed),row('Remaining enforcements',d.remaining),row('Manifestation uses spent',x.manifestationUsesSpent));}
   if(x.deuGained>0)changes.push(row('Divine essence gained',x.deuGained,'DEU'));
   if(num(x.rank))changes.push(row('Firmament rank',x.rank));
   if(x.personalResonance){const p=x.personalResonance;changes.push(row('Personal expression',p.name),row('Divine source',label(p.source)),row('Observed essence',p.remaining,'DEU'),row('Source capacity',p.capacity,'DEU'));if(p.comparison)changes.push(row('Earlier observed source',label(p.comparison.source)),row('Earlier measured essence',p.comparison.observed,'DEU'),row('Difference between readings',p.comparison.delta,'DEU'));}
  }
  if(key==='mysticism'&&x.radiance)changes.push(row('Personal radiance',x.radiance.name),row('Remaining manifested uses',x.radiance.remaining));
  if(key==='mysticism'&&x.kind==='use-blessing'&&num(x.chargeSpent)){changes.push(row('Sacred charge spent',x.chargeSpent),row('Blessing consumed','Yes'));if(x.personalBenediction)changes.push(row('Personal expression',x.personalBenediction.name),row('Concentration',x.personalBenediction.focus));}
  if(key==='soulCultivation'&&x.chorusRelease){const z=x.chorusRelease;changes.push(row('Personal Chorus',label(z.id)),row('Manifestation',z.dismissed?'Dismissed':'Retuned'),row('Released links',z.released.length),row('Remaining links',z.remaining));}
  if(key==='soulCultivation'&&x.identityVessel)changes.push(row('Personal vessel',x.identityVessel.remaining?'Formed':'Spent'),row('Remaining restorations',x.identityVessel.remaining),row('Expires at',x.identityVessel.until));
  if(key==='soulCultivation'&&x.identityRestoration)changes.push(row('Soul integrity restored',x.identityRestoration.integrityDelta),row('Consciousness restored',x.identityRestoration.consciousnessDelta));
  if(key==='soulCultivation'&&x.ward?.severedLinks)changes.push(row('Hostile Chorus links severed',x.ward.severedLinks));
  if(key==='covenant'&&num(x.conductingGrade))changes.push(row('Network conducting grade',x.conductingGrade));
  if(key==='covenant'&&x.restoration){const h=x.restoration;changes.push(row('Recipient',label(h.patientId)),row('HP restored',h.hpDelta,'HP'),row('Stamina restored',h.staminaDelta,'stamina'),row('Surface injury treated',h.treatedInjury),row('Restoration outcome',label(h.reason)));}
  if(key==='dimensional'&&x.spatialExchange?.percent)changes.push(row('Spatial exchange',x.spatialExchange.percent+'% approach'),row('Remaining exchanges',x.spatialExchange.remaining));
  if(key==='transmutation'&&x.personalForm?.reserve==='critical')changes.push(row('Plate response','Only on a disabling hit'));
  if(key==='covenant'&&x.declinedGuardian)changes.push(row('Guardian declined',x.declinedGuardian.name));
  if(key==='covenant'&&x.guardian){changes.push(row('Joint guardian',x.guardian.name),row('Protecting',x.guardian.protect==='spirit'?'Spirit':'Practitioner'),row('Remaining contacts',x.guardian.remaining),row('Prepaid capacity',x.guardian.capacity));}
  if(key==='covenant'&&x.personalCommunion){changes.push(row('Personal communion',x.personalCommunion.name),row('Spirit',label(x.personalCommunion.spirit)),row('Teaching received',x.personalCommunion.fact));}
  if(key==='arcaneCultivation'&&r.success===true){
   if(x.rotatedRelease)changes.push(row('Relay turn',label(x.rotatedRelease.turn)),row('Outlet positions',x.rotatedRelease.anchors.map(p=>p.x+', '+p.y).join(' · ')));
   if(x.inscribedLayer)changes.push(row('Personal World law',x.inscribedLayer.name));
   if(x.overwrittenLayer)changes.push(row('Overwritten circuit',label(x.overwrittenLayer.spell)),row('Affected practitioner',label(x.overwrittenLayer.owner)),row('Original expiry',x.overwrittenLayer.until));
   if(x.domainScreen)changes.push(row('Personal Domain application',x.domainScreen.name));
   if(x.dismissedManifestation)changes.push(row('Manifestation dismissed',label(x.dismissedManifestation.form)),row('Formula',label(x.dismissedManifestation.spell)));
   if(x.severedReleaseOutlet)changes.push(row('Release outlet severed',x.severedReleaseOutlet.index+1),row('Foundation',label(x.severedReleaseOutlet.foundation)));
   if(x.restoredReleaseOutlet)changes.push(row('Release outlet restored',x.restoredReleaseOutlet.index+1),row('Foundation',label(x.restoredReleaseOutlet.foundation)));
   if(x.releasedWorldLayer)changes.push(row('Restored Arcane layer',label(x.releasedWorldLayer.spell)),row('Opposing World',label(x.releasedWorldLayer.foundation)));
   if(x.severedDomainScreen)changes.push(row('Severed Domain boundary',label(x.severedDomainScreen.foundation)),row('Domain owner',label(x.severedDomainScreen.owner)));
   if(x.dividedProjection)changes.push(row('Qualitative transformation',x.dividedProjection.name));
   if(x.severedProjection)changes.push(row('Severed projection',label(x.severedProjection.spell)),row('Projection owner',label(x.severedProjection.owner)));
   if(['ignite','advance-circle'].includes(x.kind))changes.push(row('Attained circle',rank(x.circle)));
   if(x.developedApplication)changes.push(row('Developed application',x.developedApplication.name),row('Personal foundation',label(x.developedApplication.parent)));
   if(x.maturedManifestation)changes.push(row('Personal foundation',x.maturedManifestation.name),row('Manifestation',label(x.maturedManifestation.form)),row('Refined capability',label(x.maturedManifestation.focus)));
   if(x.kind==='dismiss-world'&&x.apex?.world?.signature)changes.push(row('Personal World',label(x.apex.world.signature)),row('Manifestation','Dismissed'));
   const form={'raise-release':'release','raise-domain':'domain','raise-world':'world'}[x.kind];
   if(form){const active=form==='world'?x.apex?.world:x.advanced?.[form];if(active?.active)changes.push(row('Manifestation',label(form)),row('Expires at',active.until));}
  }
  if(r.success===true&&key==='dimensional'&&x.dismissedMark){const d=x.dismissedMark;changes.push(row('Personal spatial mark',label(d.id)),row('Released exchanges',d.released),row('Manifestation','Dismissed'));}
  if(r.success===true&&key==='dimensional'&&x.disruptedMark){const d=x.disruptedMark;changes.push(row('Disrupted manifestation',label(d.id)),row('Remaining spatial exchanges',d.remaining),row('Manifestation owner',label(d.owner)));}
  if(r.success===true&&key==='dimensional'&&x.freight){const f=x.freight;changes.push(row('Freight origin',label(f.from)),row('Freight destination',label(f.to)),row('Goods delivered',label(f.item)),row('Amount delivered',f.amount));}
  if(r.success===true&&key==='transmutation'&&x.dispatched){const d=x.dispatched;changes.push(row('Receiving institution',label(d.organisation)),row('Receiving depot',label(d.depot)),row('Goods delivered',label(d.item)),row('Amount delivered',d.amount));}
  if(r.success===true&&key==='transmutation'&&x.dismissedForm){const d=x.dismissedForm;changes.push(row('Personal form',d.name),row('Reserve organs withdrawn',d.discarded.length),row('Manifestation','Dismissed'));}
  if(r.success===true&&key==='transmutation'&&x.fieldCare){const c=x.fieldCare;changes.push(row('Formation',label(c.unit)),row('Wounded recovered',c.recovered));}
  if(key==='transmutation'&&x.consumed?.item&&num(x.consumed.amount))changes.push(row('Material consumed',x.consumed.amount+' '+label(x.consumed.item)));
  if(key==='runicCultivation'&&['charge-core','repair-artifact','transfer-charge','route-charge'].includes(x.kind)){changes.push(row('Artifact',label(x.site)),row('Source artifact',label(x.donor)));}
  if(key==='runicCultivation'&&Array.isArray(x.consumed))for(const item of x.consumed)if(typeof item==='string')changes.push(row('Material consumed',label(item)));
  if(key==='transmutation'&&x.implantedReserve){const z=x.implantedReserve;changes.push(row('Reserve implanted',label(z.organ)),row('Recipient',label(z.patient)),row('Living nursery',label(z.site)));}
  if(key==='transmutation'&&x.discardedReserve)changes.push(row('Implanted reserve','Discarded by recipient'));
  if(key==='transmutation'&&x.treatment){const t=x.treatment;changes.push(row('Patient',label(t.patient)),row('Patient health restored',t.hpDelta,'HP'),row('Injury restored',label(t.restoredInjury)));}
  if(changes.length)out.push(panel(key,title,changes));
 }
 if(r.transmutation?.scopeEffect){const x=r.transmutation.scopeEffect;out.push(panel('ecological-consequence','Ecological consequence',[row('Scope',label(x.scope)),row('Effect',label(x.kind)),row('Affected population',x.affected),row('Population before',x.populationBefore),row('Population after',x.populationAfter),row('Regions affected',x.regions?.length)]));}
 if(r.wildlifeMeal)out.push(panel('wildlife-meal','Foraging resolved',[row('Prey',label(r.wildlifeMeal.prey)),row('Consumed',r.wildlifeMeal.consumed)]));
 if(r.evolvedAbility)out.push(panel('natural-ability',r.evolvedAbility.name,[row('Natural ability',label(r.evolvedAbility.utility)),row('Recovery until',r.evolvedAbility.readyAt),row('Active until',r.evolvedAbility.until)]));
 if(r.evolution)out.push(panel('evolution',r.evolution.name,[row('Previous form',r.evolution.previousForm),row('Maximum health',signed(r.evolution.maxHpDelta),'HP'),row('Natural attack bonus',r.evolution.naturalAttackBonus)]));
 if(r.military?.settlement&&r.military.governance){const x=r.military;out.push(panel('civic-update','Settlement administration',[row('Settlement',label(x.settlement)),row('Action',label(x.kind)),row('Coins transferred',x.coinsTransferred,'coins'),row('Coins spent',x.coinsSpent,'coins'),row('Service',label(x.service)),row('Wage',x.wage,'coins'),row('Material consumed',x.consumed),row('Confidence',x.governance.confidence),row('Grievances',x.governance.grievances)]));}
 if(r.military&&!r.military.settlement){const x=r.military;out.push(panel('military-update','Military dispatch',[row('Order',label(x.kind)),
   ...(x.civilian?.shelter?.sheltered?[row('Sheltered',x.civilian.shelter.sheltered),row('Displaced',x.civilian.displaced)]:[]),
   ...(x.civilian?.defence?[row('Civilian damage prevented',x.civilian.defence.prevented),row('Guard provisions spent',x.civilian.defence.suppliesSpent)]:[]),
   row('Campaign',label(x.campaign)),row('Unit',label(x.unit)),row('Status',label(x.status)),row('Joined campaign',label(x.joined)),row('Observed opposing formations',x.intelligence?.formations),row('Observed native effects',x.intelligence?.nativeSignals),row('Assessed supernatural pressure',label(x.intelligence?.nativeThreat)),row('Attributed opposing institution',label(x.intelligence?.nativeOpponent)),row('Recruited',x.recruited),row('Treasury spent',x.coinsSpent,'coins'),row('Military budget remaining',x.militaryFunds,'coins'),row('Supplies transferred',x.transferred),row('Supplies consumed',x.suppliesSpent),row('Active personnel',x.active),row('Morale',x.morale),row('Remaining supplies',x.supplies),row('Location',label(x.location)),row('Wounded recovered',x.recovered),row('Engagement',typeof x.victory==='boolean'?(x.victory?'Victory':'Unsuccessful'):undefined),row('Formation routed',x.routed===true?'Yes':undefined)]));}
 if(r.cultivationCustom==='restricted')out.push(panel('house-custom','House custom',[row('Personal cultivation','Restricted while titled')]));
 if(r.legacy?.businesses?.length){
  out.push(panel('estate-business','Business inheritance',r.legacy.businesses.map(x=>row(x.name,[
   x.ownership?x.ownership+'% stake':null,x.earned&&x.earned!=='0'?x.earned+' copper earned':null,
   x.outstanding?x.outstanding+' copper owed to you':null].filter(Boolean).join(' · ')))));
 }
 if(r.finance){
  const x=r.finance;
  out.push(panel('business-update',x.name,[row('Decision',label(x.kind)),
   ...(x.item?[row(x.item,'× '+x.quantity)]:[]),...(x.coinDelta?[row('Coins',signed(x.coinDelta))]:[]),
   ...(x.counterparty?[row('Counterparty',x.counterparty)]:[]),
   ...(x.stake?[row('Stake',x.stake+'%'),row('Sale price',x.price,'coins')]:[]),
   ...(x.kind==='read-annals'?[row('Account',x.account)]:[]),
   ...(['invoke-protection','seal-transfer'].includes(x.kind)&&x.delivery?[row('Courier time',Math.ceil(x.delivery/60),'minutes')]:[]),
   ...(x.aid?[row('Defence aid',x.aid.amount,'copper')]:[]),
   ...(x.kind==='secure-hold'?[row('Garrison supplies spent',x.suppliesSpent)]:[]),
   ...(x.kind==='share-provisions'?[row('Provisions delivered',x.transferred)]:[]),
   ...(x.kind==='return-households'?[row('Residents housed',x.resettled),row('Provisions used',x.provisionsConsumed)]:[]),
   ...(x.kind==='repair-district'?[row('Infrastructure restored',x.rebuilt),row('Materials used',x.materialConsumed)]:[]),
   ...(['shelter-work','share-provisions','return-households','repair-district'].includes(x.kind)&&x.stabilityDelta?
    [row('Stability',signed(x.stabilityDelta))]:[]),
   ...(x.kind==='resettle-households'?[row('Resettled',x.resettled),row('Still displaced',x.displaced),row('Provisions used',x.provisionsConsumed)]:[]),
   ...(['commission-project','build-project'].includes(x.kind)?[row('Project',label(x.project)),
    row('Provisions used',x.provisionsConsumed),row('Shifts remaining',x.remaining),row('Completion',x.completed?'Finished':undefined),
    row('Housing places',x.capacity),row('Storage',x.storage),row('Productivity',x.productivity),
    row('Market squares',x.markets)]:[]),
   ...(x.guide?registerRows(x.guide):[]),
   ...(x.unit&&x.active!==undefined?[row('On duty',x.active),row('Company supplies',x.supplies),row('Training',x.training)]:[]),
   ...(x.militaryFunds!==undefined?[row('Military funds',x.militaryFunds,'copper')]:[]),
   ...(['support-defence','watch-defence'].includes(x.kind)?[row('Stability',signed(x.stabilityDelta)),row('Grievances',signed(x.grievanceDelta))]:[]),
   ...(x.endedWars?.length?[row('Campaigns ended',x.endedWars.length)]:[]),
   ...(x.kind==='file-petition'?[row('Delivery',x.delivery?'Dispatched':'Filed at seat'),row('Response window',7,'days')]:[]),
   ...(x.outcome&&x.subject?[row('Ruling',label(x.outcome))]:[]),
   ...(x.order&&x.subject?[row('Order',x.order.name??label(x.order.kind)),row('New duty',x.order.percent,'%'),
    row('Shifts authorised',x.order.shifts),row('Funding',x.order.contribution??x.order.amount,'copper')]:[]),
   ...(x.impact?[row('Civic confidence',signed(x.impact.confidenceDelta)),row('Grievances',signed(x.impact.grievanceDelta))]:[]),
   ...(['pay-estate','aid-estate'].includes(x.kind)?[row('Treasury transfer',x.amount,'copper')]:[]),
   ...(x.terms&&x.kind==='pay-estate'?[row('Terms paid',x.terms)]:[]),
   ...(x.kind==='remit-estate'?[row('Term forgiven',x.term)]:[]),
   ...(x.kind==='petition-estate'?[row('Grounds',label(x.grounds))]:[]),
   ...(['commission-service','estate-service'].includes(x.kind)?[row('Shifts remaining',x.remaining),
    row('Road service',x.completed?'Completed · one term settled':'Open')]:[]),
   ...(x.kind==='inspect-border'?[row('Inspection per crossing',x.inspectionSeconds,'s'),row('Expires at',x.expires)]:[]),
   ...(x.kind==='set-stall-duty'?[row('Stall duty',x.percent+'%')]:[]),
   ...(x.kind==='open-relief'?[row('Relief budget',x.amount,'coins')]:[]),
   ...(x.kind==='open-works'?[row('Shifts',x.shifts),row('Hourly pay',x.wage,'coins')]:[]),
   ...(x.kind==='work-project'?[row('District stability',x.stability)]:[]),
   ...(x.contribution?[row('Public contribution',x.contribution,'coins')]:[]),
   ...(x.delivered?[row('Provisions delivered',x.delivered)]:[]),
   ...(x.exposed!==undefined?[row('Audit',x.exposed?'Kickback exposed':'No kickback found')]:[]),
   ...(x.kind==='request-support'?[row('Requested',x.amount,'coins')]:[]),
   ...(x.saved!==undefined?[row('Set aside',x.saved,'coins')]:[]),
   ...(x.kind==='open-auction'?[row('Opening price',x.price,'coins')]:[]),
   ...(x.businessDebt?[row('Business debt',x.businessDebt,'coins')]:[]),
   ...(x.ownership!==undefined?[row('Ownership',x.ownership+'%')]:[]),
   ...(x.principal?[row('Principal',x.principal,'coins'),row('Interest',x.interest,'coins')]:[]),
   ...(x.outstanding?[row('Outstanding',x.outstanding,'coins')]:[]),
   ...(x.days||x.kind==='lend'?[row('Term',(x.days??14)+' days')]:[]),
   ...(x.recovered?[row('Debt settled in goods',x.recovered,'coins')]:[]),
   ...(x.loss?[row('Written off',x.loss,'coins')]:[]),...(x.stage?[row('Status',label(x.stage))]:[])]));
 }
 if(r.institution){const x=r.institution;out.push(panel('institution-update','Institutional record',[row('Institution',label(x.id)),row('Action',label(x.kind)),row('Role',label(x.role)),row('Coins',x.coinDelta?signed(x.coinDelta):undefined),row('Appointed role',label(x.appointedRole)),row('Budget transfer',x.amount,'coins'),row('Military budget remaining',x.militaryFunds,'coins'),row('Institutional capital',x.capital,'coins'),row('Filing fee',x.fee,'coins'),row('Facility',label(x.facility)),row('Property price',x.price,'coins'),row('Treasury change',x.treasuryDelta===undefined?undefined:signed(x.treasuryDelta),'coins')]));}
 if(r.political){const x=r.political;out.push(panel('political-update','Political record',[row('Institution',label(x.org)),row('Decision',label(x.kind)),row('Treaty',label(x.treaty)),row('Status',label(x.status)),row('Successor',label(x.successor)),row('Declined by',label(x.declined)),row('Reward',x.reward,'coins'),row('Project funds remaining',x.projectFunds,'coins')]));}
 if(r.justiceCustody?.kind==='departed-custody')out.push(panel('justice-custody','Custody departure',[row('Case',label(r.justiceCustody.caseId)),row('Status','Escaped custody'),row('Location',label(r.justiceCustody.location))]));
 if(r.justice)out.push(panel('justice','Judicial update',[row('Case',label(r.justice.caseId)),row('Procedure',label(r.justice.kind)),row('Status',r.justice.status),row('Injured party',label(r.justice.victim)),row('Attempted offense',r.justice.attempted?'Yes':undefined),row('Custody term',r.justice.custodySeconds,'seconds'),row('Custody ends',r.justice.custodyUntil),row('Fine',r.justice.fine,'coins'),row('Bounty paid',r.justice.bounty,'coins'),row('Restitution required',r.justice.restitutionRequired?'Yes':undefined),row('Returned property',label(r.justice.item)),row('Quantity returned',r.justice.quantity),row('Public confidence change',r.justice.civic?.confidenceDelta),row('Public grievances change',r.justice.civic?.grievanceDelta),row('Reporter',label(r.justice.reporter)),row('Recipient',label(r.justice.recipient)),...(r.justice.kind==='collect-fine'?[row('Collected from',label(r.justice.collectedFrom))]:[]),...(r.justice.dueAt!==undefined&&r.justice.status==='assessed'?[row('Payment deadline',r.justice.dueAt)]:[])]));
 if(r.institutionalContract){
  const c=r.institutionalContract;
  out.push(panel('contract-finish','Objective completed',[row('Institution',label(c.institution)),row('Institutional reward',c.reward,'coins')]));
 }
 for(const x of r.gameplayInstitutions??[]){
  if(x.decision)out.push(panel('institution-decision',x.decision,[row('Institution',x.name),row('Position',x.title)]));
  else out.push(panel('contract-change',x.title,[row('Status',label(x.status)),row('Opens at',x.opensAt),
   row('Closes at',x.closesAt),row('Published reward',x.reward,'coins'),row('Winner',x.winner)]));
 }
 if(r.gameplayJustice?.length){
  const titles={adjudicate:'Sentence assessed',pardon:'Pardon granted','grant-relief':'Relief granted','deny-relief':'Relief denied','collect-fine':'Fine collected','admit-custody':'Taken into custody','fine-due':'Fine due','custody-served':'Custody served'};
  for(const x of r.gameplayJustice)out.push(panel('personal-justice',titles[x.kind],[
   row('Case',label(x.caseId)),row(x.kind==='collect-fine'?'Coins taken':'Fine',x.fine,'coins'),
   row('Payment deadline',x.dueAt),row('Restitution required',x.restitutionRequired?'Yes':undefined),
   row('Custody term',x.custodySeconds,'seconds'),row('Custody ends',x.custodyUntil)
  ]));
 }
 for(const x of r.worldEvents??[])out.push(panel('event','World event',[row('Event',label(x.id)),row('Status',x.status)]));
 // The receipt's elapsed value is its own clock increment. The host
 // presents the whole committed exchange, including the earlier action.
 const exchange=r.combat?.exchange??r.nativeExchange;
 return {revision:r.revision,elapsed:exchange?exchange.endedAt-exchange.startedAt:r.waiting?.passageSeconds??r.elapsed,windows:monetaryRows(out,r.currencyUnit)};
}
