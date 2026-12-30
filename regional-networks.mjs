// Six districts with conflicting local interests. These are authors for
// existing owners, never a second copy of the political map or populace.
import {regionAt,terrainCondition,worldAnnihilated} from './world-scope.mjs';
import {jurisdictionAt} from './political-geography.mjs';
import {expandHistoricalHousehold} from './contextual-household.mjs';

const districts=[
 {
  id:'valedorn',village:'Sedge Cut',wilds:'The Floating Leas',people:164,road:5400,trail:2400,
  life:'A strip of wet turf comes loose at high water and carries the parish boundary downstream. On race days children row the finish posts back into line.',
  habitat:'Reedhart calve on rafts of roots. Riders tie seed bells to their stirrups so the dams hear a horse before it comes round a cut.',
  history:'After the short flour returns, the mills began paying by the load that reached the far bank. The chain ferries took to cutting horses loose in floods. A brass plate at the steps lists the animals saved and the price charged to each rider.',
  archive:'mill',near:'rg-grain',houses:['thornefield','aurevane'],powers:['bridgewardens','graincompact'],partner:'tidecompact',
  clan:['Clan Dunmarsh','Win back the right to inspect the chain before the first crossing.','Mella Dunmarsh','halfling',55,'Ferrymother','beast-training','handling',[58,85,63,70,42]],
  company:['Grey Pennon Remounts','Secure the spring relay contract by proving the weights at every change of horse.','Caden Lo','human',32,'Relay master','commerce','accounting',[83,78,39,45,70]],
  export:'highmere-grain',demand:'tidehaven-salt',
  motives:['Mella still pays the ferryman who cut a chestnut mare loose from the old chain. She wants the next inspection witnessed by a rider as well as a toll clerk.',
   'Caden lost his place in a relay over a short feed sack. He keeps two scales on his desk and will let a rival pick the one used.'],
  dispute:'The Dunmarsh want the crossing closed at the first loose turf. Grey Pennon pays a penalty for each late relay. Thornefield collects a toll either way.',
  claimant:['person','Baroness Linnet Breck','The first petition under the new baroness’s seal asks the Highmere court for a seat on the river bench. The petition bears a Grey Pennon witness mark.'],
  report:'The stable lads say Breck bought the winning grey from a grain factor the night before the trials. The ferrymother saw its old brand but cannot read it.'
 },{
  id:'asteria',village:'Larkglass',wilds:'The Second Dawn',people:121,road:7200,trail:3300,
  life:'A narrow street catches a second sunrise from the cliffs. Apprentices bring their worst lenses out to see which ones turn a white shirt green.',
  habitat:'A glasswing drake sometimes leaves the cliff at the second light. The shed scales stick to the eyes of the survey needles and send the needles hunting the sun.',
  history:'When the proof hall recalled its light measures, the lens workers cut one test pane in two. The tower held one half and the apprentices hid the other in a bakery. A bread stamp impressed in the hot edge still identifies the village piece.',
  archive:'cup',near:'rg-lens',houses:['veyr','ardent'],powers:['towerconclave','glassleague'],partner:'chartkeepers',
  clan:['Clan Issen','Get a second independent reading of each disputed tower measure.','Issa Issen','dwarf',87,'Keeper of the half pane','surveying','survey',[39,85,85,61,43]],
  company:['Burnt Loaf Works','Have the apprentices’ stamps recognised on exported sea lenses.','Tevin Toll','goblin',26,'Kiln speaker','workshop-service','inspection',[80,82,62,51,64]],
  export:'luminspire-glass',demand:'tidehaven-salt',
  motives:['Issa spent a winter proving a green cast came from the survey lamps. She offers the first look through every new lens to a child who has never seen the test colours.',
   'Tevin bought a kiln with three other apprentices. He can afford one more firing before they must sell the furnace door.'],
  dispute:'Issen surveyors want the flawed lenses retained for teaching. The Works would rather send the whole run back to the kiln before Ardent sees the marks.',
  claimant:['beast','Nine Suns','The cliff register gives this name to a glasswing with a gap in its left crown. The same gap appears in three silhouettes copied by the lens school.'],
  report:'Two cutters swear they saw nine images of the creature peel away in different directions. The lookout had just fitted a cracked sea lens.'
 },{
  id:'dravaryn',village:'Kilnfast',wilds:'The Grey Stair',people:132,road:9600,trail:3900,
  life:'Every third house has a bake oven with a door onto the street. The baker sleeps on the warm brick and throws a boot at anyone who forgets to close it.',
  habitat:'Frostmaw packs follow the hot springs beneath the scree. A line of steam across the snow can mark a den or a broken pipe.',
  history:'The Last Oven drovers brought their blanket bills home. Their families stitched copies into a single coverlet. Each winter a square goes to Ironwatch with the fuel petition and comes back with the clerk’s reply sewn on.',
  archive:'pass',near:'rg-winter',houses:['kestrel','dravenhart'],powers:['passkeepers','winterwatch'],partner:'herbalcompact',
  clan:['Clan Dornkett','Keep the first exchange of winter medicines outside the garrison levy.','Rilka Dornkett','orc',48,'Keeper of the ovens','civil-service','relief',[45,90,60,89,55]],
  company:['The Copper Sledges','Clear a second line of shelter stakes for escorted winter trains.','Bren Harrow','dwarf',62,'Sledge captain','field-service','patrol',[77,72,67,50,37]],
  export:'winter-moss',demand:'highmere-grain',
  motives:['Rilka turned her own oven over to a fever camp one winter. She wants a promise that the next relief train can cross even if the watch changes sides.',
   'Bren pays a widow’s share to the family of each lost driver. His convoy book has room for only one more such payment.'],
  dispute:'Dornkett relief crews have refused to paint military colours on the street ovens. The sledge captain needs a recognised flag to get stores past the pass guards.',
  claimant:['person','Varka of the Two Horns','Three independent hill companies address Varka as their warlord in a joint offer to escort the medicine trains. Ironwatch has docketed the offer without recognising a command.'],
  report:'A sledge runner claims the horn companies already answer a single call up in the Grey Stair. His sister says the horn was a warning of thin ice.'
 },{
  id:'lythria',village:'Keelrest',wilds:'The Singing Teeth',people:198,road:4800,trail:1800,
  life:'The bell tower stands in the sea. When the tide covers the steps a child on the roof of the net shed waves the bell rope ashore with a hook.',
  habitat:'Long flutes in the reef sound the falling tide. Tideclaw broods plug the holes with shells, leaving stretches of the channel silent.',
  history:'After the missing sacks appeal, the pilots began keeping a racing log separate from the freight book. A skipper could own a boat under two names but could only win the village cup once on the same tide.',
  archive:'freight',near:'rg-shoal',houses:['solmere','velmar'],powers:['chartkeepers','tidecompact'],partner:'glassleague',
  clan:['Clan Oarling','Recover the names of the reef pilots left off the insurers’ charts.','Nima Oarling','beastfolk',46,'Bell keeper','archive-service','interpretation',[46,77,72,60,71]],
  company:['Gannet Pilots','Survey a race channel that the small salt boats can use all year.','Laro Wick','human',36,'Pilot elder','surveying','survey',[89,82,47,65,56]],
  export:'tidehaven-salt',demand:'luminspire-glass',
  motives:['Nima can recite the names of the pilots lost here by the sound each flute makes. She has started putting them to paper as the holes silt up.',
   'Laro spent a whole season rowing rescues in a borrowed skiff. He will sell the name of his own boat if it buys a second pair of oars.'],
  dispute:'Oarling pilots want the old reef names read before each start. Gannet sells the right to name the buoys to the yards that pay for rescue boats.',
  claimant:['person','Esrel Mor','The Gannet race book credits Esrel Mor with a third crossing won on a falling tide after stepping a mast at sea. A clerk has entered a second crew’s protest below the result.'],
  report:'A boatbuilder insists Mor heard a tideclaw brood close the eastern flute before the starting bell. The course judge heard no change.'
 },{
  id:'elaris',village:'Fernstep',wilds:'White Hart Wood',people:145,road:6600,trail:3000,
  life:'The first step to every house is a living root. Elf joiners fit a loose tread around it each spring. Beastfolk runners come down with resin on their heels to show which paths have flowered.',
  habitat:'White bark closes over old cuts by moonrise. Thornstag rub their antlers against the bridges, and the bridges lean slowly towards the stronger herd.',
  history:'The winter seed book left a clearing in dispute. Elf gardeners and the Red Bough families exchanged foster guides so a child from either bank could speak for a closed path. Two carved hands at the ford face opposite ways.',
  archive:'seed',near:'rg-honey',houses:['moonveil','greenward'],powers:['grovekeepers','herbalcompact'],partner:'passkeepers',
  clan:['Red Bough Clan','Map the nursing grounds before Moonveil hears the path petition.','Tarsa Red Bough','beastfolk',51,'Ford speaker','field-service','patrol',[59,80,78,65,43]],
  company:['Lantern Seed Exchange','Secure a narrow harvest path for the winter medicine carriers.','Eirin Val','elf',116,'Garden delegate','alchemy','preparation',[73,88,44,71,62]],
  export:'moonleaf',demand:'winter-moss',
  motives:['Tarsa learnt the names of the roots from an elf foster aunt. She knows which bank will turn a rescue into a claim of ownership and chooses her witnesses carefully.',
   'Eirin once carried moonleaf north in a thornstag hide and came back with a letter for each of the gatherers. The families who wrote those letters still ask when the path will reopen.'],
  dispute:'Red Bough guides closed a root bridge after finding fawn tracks. The Exchange has winter orders from the northern passes. Greenward offered to post a keeper if the grove council will hear witnesses.',
  claimant:['person','The Hartwood Strider','The exchange records that name beside a request for a witness from White Hart Wood. A Red Bough cord hangs from the petition. The cord is also carried by foster guides.'],
  report:'A resin runner says a beastfolk man caught the falling span on one shoulder and held it while her brothers crossed. She called him the Hartwood Strider. She never saw who cut the ropes.'
 },{
  id:'windholm',village:'Rattle Ford',wilds:'The Ember Reeds',people:174,road:4500,trail:2100,
  life:'Children put the worn brass weights in baskets under the ford. The rattle travels upstream on cold nights and tells the watch when the water rises.',
  habitat:'In the hour before dawn the reeds send out sparks that settle on wet stone. A traveller who follows the brightest line may end up on last season’s road.',
  history:'When the Three Fires road office issued two keys for the sample chest, the weighers kept their spare on a chain in the stream. A bend in the brass once proved that a chest had been opened before the carriers arrived.',
  archive:'scale',near:'rg-nine',houses:['seeded-lineage'],powers:['rg-ford','seeded-tradition'],partner:'graincompact',
  clan:['Clan Kesh','Keep a second public copy of the road weights at the ford.','Hana Kesh','human',44,'Chain keeper','governance','administration',[48,83,68,71,51]],
  company:['Ashwheel Carriers','Replace the split sample chests before the next school convoy.','Orren Pell','halfling',49,'Cart reeve','workshop-service','inspection',[81,79,45,57,75]],
  export:'highmere-grain',demand:'luminspire-glass',
  motives:['Hana won a toll appeal by showing the deep marks on a brass key. She offers a lesson in reading the marks to any child who can sit through a weighing.',
   'Orren spent three nights on a ford with a wagon of damp flour. He keeps a dry loaf in every cart and wants the school wagons to travel before the morning rain.'],
  dispute:'Ashwheel wants sealed night deliveries to the schools. Kesh weighers insist that a carrier and a road keeper must both see the lid lifted.',
  claimant:['spirit','Little Brass','Ford children use the name for the voice that answers the weights. The bell house has collected seven verses and three different drawings of the singer.'],
  report:'An old weigher says Little Brass knows the sound of a false weight. One carrier swears the voice promised a hearing in return for a new bell.'
 }
];

function keys(d){
 const root='reach-'+d.id,realm=d.id==='windholm'?'era-polity':d.id;
 return {root,capital:realm+'-capital',authority:d.id==='windholm'?'era-polity-authority':realm,
  village:root+'-village',wilds:root+'-wilds',clan:root+'-clan',company:root+'-company',
  district:root+'-district',claimant:root+'-claimant',speaker:root+'-speaker',factor:root+'-factor'};
}
const link=id=>({kind:'entity',id}),person=id=>({kind:'actor',id});
const entity=(kind,name,summary,links)=>({kind,name,summary,links});
const fact=(entityId,text,kind='fact')=>({entityId,text,kind,discovery:'narrative'});
function post(b,key,location,description,...successFacts){
 b.targets['read-'+key]={location,progress:0,context:{publicNotice:true,description,seconds:60,
  cost:0,dc:1,uses:1,requiresKnowledge:[],successFacts}};
}
function road(b,key,from,to,seconds){
 const walk=(location,to)=>({location,progress:0,travel:{to,cost:0,seconds,requires:['walk']}});
 b.targets[key]=walk(from,to);
 b.targets[key+'-return']=walk(to,from);
}
function institution(b,s,d,side){
 const {village,speaker,factor,clan,company,claimant,root}=keys(d),house=side==='clan';
 const org=house?clan:company,id=house?speaker:factor,other=house?factor:speaker;
 const [name,objective,who,race,age,title,profession,skill,traits]=d[side];
 const contract='fact-public-'+org,record='fact-'+id+'-biography',account='fact-'+org+'-fund',
  lead='fact-'+root+'-report',notice='fact-public-'+claimant,ledger='fact-public-'+root+'-petition';
 const job='work-'+org,power='power-'+d.powers[house?0:1],estate='house-'+d.houses[house?0:d.houses.length-1];
 const links=[link(village),link(house?company:clan),person(id)];
 for(const key of [power,estate,...(house?[]:['power-'+d.partner])])if(s.world.entities[key])links.push(link(key));
 b.entities[org]=entity(side,name,objective,links);
 const role=house?'Path retainer':'Contract hand',coins=house?68:84;
 b.facts[contract]=fact(org,name+' takes on local work. '+objective+' Service as a '+role.toLowerCase()+' confers no family or command rights.');
 b.facts[account]=fact(org,'The last local subscription set aside '+coins+' coins for '+name+' to pay for work and supplies.');
 b.accounts.push(org);
 b.accountEndowments[org]={coins,fact:account};
 b.stocks[org]={};
 b.organisations[org]={
  roles:{chief:{title,rank:2,permissions:['appoint','treasury','command']},affiliate:{title:role,rank:0,permissions:[]}},
  members:{[id]:{role:'chief'}},entryRole:'affiliate',open:true,entryFact:contract,
  objectives:{petition:{description:objective,required:house?18:24,progress:0}}
 };
 for(const kind of ['join','leave','invite-member']){
  b.targets[kind+'-'+org]={location:village,progress:0,organisation:{id:org,kind,seconds:300,cost:0,uses:60,
   ...(kind==='invite-member'?{variable:true}:{})}};
 }
 b.targets[job]={location:village,progress:0,profession:{kind:'work',profession,minimumCP:0,cost:1,seconds:3600,
  dc:10,cp:1,uses:house?36:48,requiresSkills:[skill],requiresQualifications:[],wage:1,fee:0,employer:org,
  reputation:1,development:{skills:[skill],challenge:55}},
  affiliation:{id:org,roles:['chief','affiliate'],standing:1,objective:'petition',progress:1}};
 post(b,org,village,'Read the service terms of '+name+'.',contract);

 const bio=who+' serves as '+title.toLowerCase()+' for '+name+' in '+d.village+
  (house?' and belongs to its recognised family line.':'.')+' '+d.motives[house?0:1];
 // Hearing a story does not confer knowledge of the other party's books,
 // and neither of these witnesses can certify the rumoured feat.
 const share=[record,contract,ledger,notice,house?lead:'fact-public-'+root+'-custom'];
 const personality=Object.fromEntries(['ambition','diligence','caution','compassion','sociability'].map((k,i)=>[k,traits[i]]));
 const relationship={trust:house?11:24,respect:house?38:26,affection:5,fear:0,resentment:house?16:9,
  loyalty:0,dependence:house?10:22,compatibility:8};
 for(const topic of share)b.targets['ask-'+id+'-'+topic]={location:village,progress:0,social:{npc:id,kind:'request-knowledge',topic,seconds:180}};
 if(house)b.families[org]={law:[],organisation:org,succession:{legitimacy:['recognised'],descendantOf:id}};
 return {id,name:who,age,race,story:bio,houses:house?[org]:[],knowledge:[...share.slice(1),account],shareable:share,
  traits:personality,relationships:{[other]:relationship},
  goals:[{id:'local-duty',intent:'work',targetId:job,motive:'duty',priority:65,repeat:true,done:false,cooldown:86400}],
  history:[{key:'office',age:age-2,text:who+' took the post of '+title.toLowerCase()+' after a term of service in '+d.village+'.'}],
  careers:{[profession]:{event:'office',skills:[skill],reputation:20,mastery:{[skill]:60}}}};
}
function districtBatch(s,d,region,archive){
 const {root,capital,authority,village,wilds,clan,company,district,claimant,factor}=keys(d);
 const b={entities:{},facts:{},accounts:[],accountEndowments:{},stocks:{},organisations:{},
  families:{},targets:{},civilianSettlements:{}};
 const ruler=d.id==='windholm'?'era-polity-leader':d.id+'-ruler',animal='wildlife-'+d.id;
 const seats=[region,authority,archive,d.near].filter(k=>k&&s.world.entities[k]).map(link);
 const wildlife=s.actors[animal]?.wildlife;
 const anchors=[wildlife?.species,'wild-'+d.id].filter(k=>k&&s.world.entities[k]).map(link);
 if(wildlife)anchors.push(person(animal));
 if(s.organisations[authority].members[ruler])seats.push(person(ruler));
 b.entities[village]=entity('village',d.village,d.life,[link(capital),link(wilds),link(clan),link(company),link(district),...seats]);
 b.entities[wilds]=entity('wilderness',d.wilds,d.habitat,[link(village),link(clan),link(capital),...anchors]);
 b.entities[district]=entity('civilian-district',d.village+' households',d.dispute,[link(village),link(clan),link(company)]);
 const [type,name,record]=d.claimant;
 b.entities[claimant]=entity('reported-'+type,name,record,[link(wilds),link(clan),link(company),link(village)]);
 const notice='fact-public-'+claimant,petition='fact-public-'+root+'-petition',custom='fact-public-'+root+'-custom';
 b.facts[notice]=fact(claimant,record);
 b.facts['fact-'+root+'-report']=fact(claimant,d.report,'rumour');
 b.facts[petition]=fact(district,d.dispute);
 b.facts[custom]=fact(village,archive?d.life+' '+d.history:d.life);
 post(b,root+'-petition',capital,'Read the competing petitions from '+d.village+'.',petition);
 post(b,root+'-custom',village,'Read the local account kept at '+d.village+'.',custom);
 post(b,root+'-record',village,'Examine the local record mentioning '+name+'.',notice);
 const range='fact-public-'+wilds;
 b.facts[range]=fact(wilds,d.habitat);
 post(b,wilds,wilds,'Inspect the trail marker at '+d.wilds+'.',range);
 road(b,root+'-road',capital,village,d.road);
 road(b,root+'-trail',village,wilds,d.trail);
 if(region)b.regionalLocations={[village]:region,[wilds]:region};
 const province=jurisdictionAt(s,capital)?.province;
 if(province)b.politicalGeography={version:1,extend:{[province]:[village,wilds]}};
 const members=['clan','company'].map(side=>institution(b,s,d,side));
 // A village's emergency reserves are separate from a carrier's shop.
 b.stocks[district]={'highmere-grain':d.people};
 b.civilianSettlements[district]={name:d.village+' households',location:village,founder:clan,
  food:'highmere-grain',population:d.people,storage:d.people*3,productivity:15,governance:true};
 b.stocks[company][d.export]=16;
 for(const [kind,item,price] of [['buy',d.export,2],['sell',d.demand,2]]){
  b.targets[kind+'-'+company]={location:village,progress:0,goods:{kind,item,vendor:company,quantity:1,price,cost:0,seconds:60,dc:0,uses:16}};
 }
 const batch=expandHistoricalHousehold(s,{...b,characters:{location:village,context:[petition],members}});
 batch.entities['person-'+factor].links.push(link(company));
 return batch;
}

export function regionalBatches(s){
 if(!s.world?.entities||!s.goods?.items?.['highmere-grain'])return [];
 // Only draw for the new contacts, never advance the campaign RNG.
 const draft={...s},batches=[],sources=Object.keys(s.world.entities).filter(k=>/^public-\d+-harvest-/.test(k));
 for(const d of districts){
  const {capital,authority,village}=keys(d),seat=s.world.entities[capital];
  if(!seat||!s.organisations?.[authority]||s.world.entities[village]||
     d.id==='windholm'&&seat.name!=='Windholm Ward'||!s.goods.items[d.export]||!s.goods.items[d.demand]||
     ![d.clan,d.company].every(([,,,,,,job,skill])=>s.economy?.professions?.[job]?.skills.includes(skill)))continue;
  // Established provinces normally share a capital basin. At continental
  // genesis only the outlying wild region may yet have a physical scope.
  const region=regionAt(s,capital)??regionAt(s,'wild-'+d.id+'-site');
  if(region&&(s.flourishing?.except?.includes(region)||worldAnnihilated(s,region)||!terrainCondition(s,region)))continue;
  batches.push(districtBatch(draft,d,region,sources.find(k=>k.endsWith('-'+d.archive))));
 }
 return batches;
}

// GM lookup only. Follow live jurisdiction, membership and locations on
// each call. The initial signatories need not still be in office or nearby.
export function regionalContext(s,location){
 if(!location)return;
 const region=regionAt(s,location);
 for(const d of districts){
  const ids=keys(d),{capital,village,wilds,clan,company,district,root,claimant}=ids;
  if(!s.world?.entities?.[village]||![village,wilds,capital,d.near,'wild-'+d.id+'-site',clan,company,district,claimant].includes(location)&&
     (!region||region!==regionAt(s,village)))continue;
  const contacts=[...new Set([clan,company].flatMap(k=>Object.keys(s.organisations[k]?.members??{})))];
  return {...ids,contacts,jurisdiction:jurisdictionAt(s,village),petition:'fact-public-'+root+'-petition',
   record:'fact-public-'+claimant,report:'fact-'+root+'-report'};
 }
}
