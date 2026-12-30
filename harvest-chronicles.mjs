// A crisis reconstructed across neighbouring archives. Each government
// retains its own source and dissent. The reader has to find the copies.
// Publication dates order the evidence, not a second series of live events.
import {calendarDate} from './immersion.mjs';
import {regionAt} from './world-scope.mjs';
import {chronicleConnected} from './national-chronicles.mjs';
import {publicNoticeBatch} from './public-life.mjs';

const records=[
 ['valedorn',218,'mill','The year of two harvests','Highmere excise rolls, mill 41',
 'At the second cutting the reed wheat stood taller than a rider. The river court sold its share before threshing. Twenty sacks filled the tithe boat. At Highmere the mill returned flour for eleven. The Crown impounded the millstones and sent the miller’s sons to guard the other crossings.',
 'A child’s bread tally','The family kept a stick with twenty shallow cuts and eleven deep ones. A granddaughter said her father had tried to warn the clerk that a sack of ears was a poor measure of bread. The court recorded no such warning.'],
 ['lythria',219,'freight','The nine missing sacks','Tidehaven harbour bench, freight appeal 62',
 'Tidehaven had insured the cargo from Highmere. Every seal was intact. The bench ordered the insurer to pay for lost flour and the shipper to pay for the full weight of the awns. The same boat appears twice in the quay book, first among famine losses and then among profitable voyages.',
 'The widow who owned the boat','Dockside players give both payments to a single widow. Two owners appear in the freight account. The second name is also the name of a ship.','mill'],
 ['elaris',220,'seed','A store for hungry roots','Silvergrove winter seed book, drawer seven',
 'Growers sowed the impounded grain beside old woodland wheat. The tall plants put their strength into roots after the first cutting. A root spirit refused a second clearing. The grove councils bought the crop for erosion control. Higher banks still carry the long white seed heads.',
 'The hill with no lease','The field songs say the spirit had already given the hill to the wild goats. The grove copy promises one undisturbed winter. There is a bite through the date.','mill'],
 ['dravaryn',221,'pass','The siege of the Last Oven','Ironwatch quartermaster, winter ration return',
 'A supply company delivered the contracted number of sacks at the northern pass. The watch broke the bakehouse lock after the third short ration. Eight days later a truce brought twenty-six drovers down alive. Their names survive because the company charged each for a lost blanket.',
 'The men outside the gate','In the company version the watch held the oven against hungry drovers. Soldiers’ families kept a door smeared with flour on its outer face and said the watch were the ones locked out.','freight'],
 ['asteria',223,'cup','A cup that showed its teeth','Luminspire proof hall, exhibit 14',
 'Mira Esken, a miller’s apprentice, brought the court a black glass cup with teeth along the rim. A clerk broke open the ears against the teeth before weighing. Three towers had to repeat their public assays after an examiner showed that their light spells counted empty husks.',
 'The omitted glassworkers','The school histories credit Esken alone. For the next thirty years the glassworkers struck two initials under every court cup. Neither belonged to her.','seed','pass'],
 ['era-polity',225,'scale','The road weights settlement','Counterfoil of the Three Fires road office',
 'The road office accepted Esken’s cup at the school gates. Every tenth cart had to leave a sample with a second keeper. Carriers could now appeal a grain levy without buying entry to a school. The sample box had two locks. The carriers kept one key.',
 'The other key','In the Crossing tale a carter stole the second key. The payment roll contains a small charge for a locksmith and a much larger one for recovering a mule.','cup'],
 ['valedorn',226,'redress','The millstones come home','Highmere court of arrears, discharge 41',
 'The stones came back in pieces. The miller received twelve years of ferry income in settlement. The next tournament purse included a prize for the quickest honest assay. Mill children still shake an empty sack when a mounted favourite enters the ring.',
 'A bargain with the ferrymen','A ferry ledger shows a new toll the following spring. The boatmen maintained that they paid the damages themselves. The warrant names the Crown.','mill','cup']
];

export function harvestChronicles(s){
 const date=calendarDate(s);
 if(date?.era!=='Golden Age of Cultivation'||date.year<218)return {};
 const out={dynasticChronicles:{},entities:{},facts:{},targets:{}},earlier={},seen={};
 const draft={...s,world:{...s.world,entities:{...s.world.entities}}};
 for(const [country,year,id,name,source,text,title,account,...refs] of records){
  const site=country+'-capital',org=country==='era-polity'?'era-polity-authority':country;
  if(year>date.year||!s.organisations?.[org]||!s.world.entities[site]||
    country==='era-polity'&&s.world.entities[site].name!=='Windholm Ward'||
    !chronicleConnected(s,{org,site})||s.flourishing?.except?.includes(regionAt(s,site)))continue;
  const key='harvest-'+id,base={org,site,period:'Golden Age of Cultivation '+year};
  const issue=publicNoticeBatch(draft,{id:key,location:site,year,name,source,text,
   links:[org,...refs.map(k=>earlier[k]).filter(Boolean)]},true);
  for(const k of ['entities','facts','targets'])Object.assign(out[k],issue[k]);
  Object.assign(draft.world.entities,issue.entities);
  earlier[id]=Object.keys(issue.entities)[0];
  out.dynasticChronicles[key]={...base,title:name,kind:'compact',account:source+'. '+text,...(seen[org]?{after:seen[org]}:{})};
  seen[org]=key;
  out.dynasticChronicles[key+'-retelling']={...base,title,kind:'tradition',disputes:key,account};
 }
 return Object.keys(out.entities).length?out:{};
}
