// Each focus belongs to an existing profession. Its first subject is the
// practical foundation. Other subjects describe an expert combination,
// never a new skill silently conferred on a generalist.
import {huntDesigns} from './hunt-crafting.mjs';

const fields=new Map();
function focus(trade,key,mastery,precision=2,workmanship=0){
 if(!fields.has(trade))fields.set(trade,new Map());
 fields.get(trade).set(key,{mastery,precision,workmanship});
}

focus('governance','court-administration',{administration:50});
focus('governance','treaty-negotiation',{diplomacy:40,administration:30},3);
focus('scholarship','source-criticism',{research:50});
focus('scholarship','research-instruction',{instruction:40,research:30},3);
focus('guild-service','guild-administration',{administration:50});
focus('guild-service','trade-assessment',{assessment:45});
focus('field-service','patrol-coordination',{patrol:45});
focus('commerce','account-reconciliation',{accounting:50});
focus('surveying','precision-surveying',{survey:45});
focus('workshop-service','fault-diagnosis',{inspection:45});
focus('civil-service','relief-coordination',{relief:45});
focus('ritual-service','ceremonial-direction',{ritual:50});
focus('archive-service','textual-interpretation',{interpretation:50});
focus('adventuring','expedition-scouting',{fieldcraft:45});
focus('adventuring','beast-tracking',{'monster-lore':40,fieldcraft:30},3);
focus('beast-training','behavioural-training',{handling:40});
focus('smithing','precision-forging',{forging:50},2,3);
focus('smithing','enchanted-metalwork',{enchantment:40,forging:30},2,4);
focus('smithing','beast-forging',{forging:30,'beast-forging':30},2,4);
focus('alchemy','medicinal-preparation',{preparation:50},2,3);
// Historical societies introduce these trades independently. Only bind a
// focus when the local trade actually teaches its corresponding subject.
focus('lineage-instruction','comparative-instruction',{'method-comparison':45});
focus('relic-conservation','manuscript-restoration',{'text-preservation':45});
focus('aether-engineering','apparatus-diagnostics',{'apparatus-inspection':45});
focus('method-research','method-evaluation',{'comparative-analysis':45});
focus('convoy-logistics','convoy-routing',{'supply-routing':45});
focus('territory-stewardship','migration-mapping',{'migration-records':45});
focus('sacred-jurisprudence','charter-arbitration',{'charter-interpretation':45});
focus('expedition-cartography','expedition-route-mapping',{'route-recording':45});
focus('shelter-logistics','refuge-provisioning',{'reserve-accounting':45});

focus('linguistics','imperial-palaeography',{'old-imperial-script':40,'old-imperial-speech':30},3);
focus('linguistics','imperial-oratory',{'old-imperial-speech':45});
focus('linguistics','hydraulic-translation',{'hydraulic-terminology':40,'old-imperial-script':30},3);
focus('linguistics','commercial-interpretation',{'trade-speech':45});
focus('linguistics','dravaryn-palaeography',{'dravaryn-script':45});
focus('linguistics','elaris-interpretation',{'elaris-speech':45});
focus('linguistics','nautical-translation',{'lythrian-nautical-terms':40,'trade-speech':30},3);

// These are ordinary extension inputs. A campaign can already have
// specialisations under the same name or an incomplete set of subjects.
export function standardFields(definitions){
 const extensions={};
 for(const [trade,options] of fields){
  if(!Object.hasOwn(definitions,trade)||!Array.isArray(definitions[trade]?.skills))continue;
  const d=definitions[trade],specialisations={};
  for(const [key,rule] of options){
   if(Object.hasOwn(d.specialisations??{},key)||!Object.keys(rule.mastery).every(k=>d.skills.includes(k)))continue;
   specialisations[key]=structuredClone(rule);
  }
  if(Object.keys(specialisations).length)extensions[trade]={specialisations};
 }
 return extensions;
}

export function standardDefinition(trade,key){
 const rule=fields.get(trade)?.get(key);
 return rule&&structuredClone(rule);
}

// Only specialised work in a known subject. Keep public preparation,
// a first paid introduction, custom methods and mandatory handling rules
// with their original owners. Never infer a focus from a job's name.
export function standardWork(p){
 if(p?.kind!=='work'||p.specialisation||p.supportFor||p.assessment||p.mentor||p.legacyHall||
    p.development?.method||p.development?.skills?.length!==1||!(p.development.challenge>=35))return;
 const skill=p.development.skills[0];
 if(!p.requiresSkills?.includes(skill)||p.skill&&p.skill!==skill)return;
 if(p.profession==='scholarship'&&skill==='research'&&p.employer?.endsWith('-academy'))return;
 if(p.profession==='smithing'&&skill==='beast-forging'&&p.requiresSkills.includes('forging'))return 'beast-forging';
 for(const [key,rule] of fields.get(p.profession)??[]){
  if(key!=='beast-forging'&&Object.keys(rule.mastery)[0]===skill)return key;
 }
}

// The recipe owner verifies the exact pattern and any independent
// route. Selecting a focus here cannot replace a credential or a tool.
const fieldFormulas=new Set(['brew-moonleaf','brew-wintermoss','brew-measured-moonleaf','brew-stonebreak-elixir','brew-venomclearing-tonic']);
export function standardFormula(id){return fieldFormulas.has(id);}
export function standardCreation(d,id){
 if(d?.specialisation||d?.methods||d?.manuscript?.stationery)return;
 if(fieldFormulas.has(id)&&(!d||d.profession==='alchemy'))return 'medicinal-preparation';
 if(d?.profession==='smithing'&&Object.hasOwn(huntDesigns,id))return 'beast-forging';
 if(!Array.isArray(d?.skills)||!(d.challenge>=35))return;
 if(d.profession==='alchemy'&&d.skills.includes('preparation')&&d.medicine)return 'medicinal-preparation';
 if(d.profession==='smithing'&&d.skills.includes('forging'))return d.skills.includes('enchantment')?'enchanted-metalwork':'precision-forging';
}
