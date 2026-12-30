// A dated publication is an ordinary world entity. Date the edition, not
// the world action that later puts it in a reader’s hands. Links point to
// places, subjects and earlier sources, never to a new fame or power score.
import {calendarDate,localCalendarDate} from './immersion.mjs';
import {culturalPlaces} from './cultural-life.mjs';
import {targetsAt} from './validation-targets.mjs';
import {attitudes} from './audience-reputation.mjs';

const era='Golden Age of Cultivation';
const named=x=>typeof x==='string'&&x.trim().length>0;
const identity=x=>typeof x==='string'&&/^[a-z][a-z0-9-]{0,44}$/.test(x);
const publication=/^public-(\d+)-[a-z][a-z0-9-]*$/;
const makeBatch=()=>({entities:{},facts:{},targets:{}});
// A printed date is evidence of an announcement. It never resolves a
// fixture, creates an audience or interrupts an unrelated passage.
export function validPublicDate(s,f){
 const x=f.publicDate,place=s.world.entities[f.entityId],months=s.calendars?.[x?.calendar]?.months;
 return !!x&&typeof x==='object'&&!Array.isArray(x)&&Object.keys(x).length===5&&
  ['calendar','era','year','month','day'].every(k=>Object.hasOwn(x,k))&&named(x.calendar)&&named(x.era)&&
  x.era.length<=500&&Number.isSafeInteger(x.year)&&x.year>=Number(publication.exec(f.entityId)?.[1])&&
  Number.isSafeInteger(x.day)&&x.day>=1&&months?.some(m=>m.name===x.month&&m.days>=x.day)&&
  place?.kind==='event-notice'&&f.kind==='fact'&&f.discovery==='narrative';
}
function schedule(s,f,calendar,age,when){
 if(!when||typeof when!=='object'||Array.isArray(when)||Object.keys(when).some(k=>!['year','month','day'].includes(k)))throw Error('invalid announced date');
 const {year,month,day}=when;
 f.publicDate={calendar,era:age,year,month,day};
 const m=s.calendars?.[calendar]?.months?.find(x=>x.name===month);
 if(!m||!Number.isSafeInteger(year)||year<1||!Number.isSafeInteger(day)||day<1||day>m.days||f.kind!=='fact')throw Error('invalid announced date');
 f.text+=' Announced for '+day+' '+month+' '+year+'.';
}
function appointment(s,when){
 const {calendar,year,month,day}=when,now=calendarDate(s,calendar);
 const months=s.calendars[calendar].months;
 const index=m=>months.findIndex(x=>x.name===m);
 const gap=year-now.year||index(month)-index(now.month)||day-now.day;
 return {...when,status:when.era!==now.era?'earlier calendar':gap>0?'upcoming':gap<0?'past date':'today'};
}
function credit(s,b,fact,actor,audience,attitude){
 if(![actor,audience,attitude].every(named)||!Object.hasOwn(s.actors,actor)||
  !Object.hasOwn(s.world.entities,audience)||!Object.hasOwn(attitudes,attitude))throw Error('invalid public reputation');
 const f=b.facts[fact];
 b.entities[f.entityId].links.push({kind:'actor',id:actor});
 f.audienceReputation={actor,audience,attitude};
}
function edition(b,s,{id,year,location,name,source,text,links=[],kind='fact'},localEra){
 const key='public-'+year+'-'+id,fact='fact-'+key;
 const entity=k=>Object.hasOwn(s.world.entities,k)||Object.hasOwn(b.entities,k);
 if(!identity(id)||!entity(location)||entity(key)||Object.hasOwn(s.world.facts,fact)||
  ![name,source,text].every(named)||!['fact','belief','rumour'].includes(kind)||
  !Array.isArray(links)||links.some(k=>!named(k)||!entity(k)||!localEra&&Number(publication.exec(k)?.[1]??0)>year))
  throw Error('invalid public account');
 b.entities[key]={kind:'event-notice',name,summary:source,links:[...new Set([location,...links])].map(id=>({kind:'entity',id}))};
 const imprint=source+' · '+(localEra?localEra+' ':'')+year+' · '+name;
 b.facts[fact]={entityId:key,discovery:'narrative',kind,text:imprint+'. '+text};
 // A result sheet is not an introduction. Where it actually prints a
 // person's full name, the public caption can establish that identity
 // through the ordinary person-fact owner without exposing a biography.
 if(kind==='fact'){
  const printed=' '+(name+' '+text).replace(/[^\p{L}\p{M}\d]+/gu,' ')+' ';
  let index=0;
  for(const link of new Set(links)){
   const person=s.world.entities[link];
   if(person?.kind!=='person'||person.links.filter(l=>l.kind==='actor').length!==1||
      !printed.includes(' '+person.name.replace(/[^\p{L}\p{M}\d]+/gu,' ')+' '))continue;
   const caption=fact.replace('public-','public-c'+(++index)+'-');
   if(Object.hasOwn(s.world.facts,caption)||index>10)throw Error('invalid public caption');
   b.facts[caption]={entityId:link,discovery:'narrative',kind,text:imprint+' names '+person.name+'.'};
  }
 }
 return fact;
}
function post(b,s,id,location,description,successFacts){
 const key='read-public-'+id;
 if(Object.hasOwn(s.targets,key)||Object.hasOwn(b.targets,key))throw Error('occupied reading place');
 b.targets[key]={location,progress:0,context:{publicNotice:true,description,dc:1,cost:0,
  seconds:30+30*successFacts.length,uses:1,requiresKnowledge:[],
  successFacts:successFacts.flatMap(k=>[k,...Object.keys(b.facts).filter(name=>name!==k&&name.replace(/^fact-public-c\d+-/,'fact-public-')===k)])}};
}

// For later issues use gm-register as usual. A report may link back to the
// result, correction or rival account. Never charge a match or grant a
// victory by printing it. A rumour needs an actual telling, not an automatic
// factual notice at the board.
const civic=new Set(['city','town','village','settlement','location','estate','academy','archive','market','shop','guild','school','site','temple','shrine','court','district']);
function publicPlace(s,location){
 if(!named(location)||!civic.has(s.world?.entities[location]?.kind))return false;
 if(Object.values(s.civilianSettlements??{}).some(c=>c.location===location)||s.expandedSettlements?.[location]||
    Object.values(s.actors).some(a=>a.location===location))return true;
 return targetsAt(s,location,'context').some(([,t])=>t.context.publicNotice&&!t.secret&&!t.opportunity);
}
export function publicNoticeBatch(s,entry,continental=false){
 const fields=['id','year','location','name','source','text','links','kind','actor','audience','attitude','announced'];
 if(!entry||typeof entry!=='object'||Array.isArray(entry)||Object.keys(entry).some(k=>!fields.includes(k)))throw Error('invalid public issue');
 if(!publicPlace(s,entry.location))throw Error('invalid public place');
 const now=continental?calendarDate(s):localCalendarDate(s,entry.location),year=Object.hasOwn(entry,'year')?entry.year:now?.year;
 if(!now||!Number.isSafeInteger(year)||year<1||year>now.year)throw Error('invalid publication date or place');
 // An imported volume can predate a younger local calendar even when
 // its year number is larger. Only compare like-for-like year numbers.
 const b=makeBatch(),k=edition(b,s,{...entry,year},now.calendar==='common'?undefined:now.era);
 if(Object.hasOwn(entry,'announced')){
  if(entry.announced?.year<year)throw Error('announcement predates its issue');
  schedule(s,b.facts[k],now.calendar,now.era,entry.announced);
 }
 if(['actor','audience','attitude'].some(f=>Object.hasOwn(entry,f)))credit(s,b,k,entry.actor,entry.audience,entry.attitude);
 if(b.facts[k].kind==='fact')post(b,s,entry.id,entry.location,'Read '+entry.name+'.',[k]);
 return b;
}

// A local collection can sit beside the continental sheets. Only use a
// named archive, performer, country or academy where that record exists.
// The court has the score. A playbill has casting. Neither proves where
// someone is today or that they will take on a pupil.
export function publicLifeBatch(s){
 const now=calendarDate(s),e=s.world?.entities;
 if(!e||now?.era!==era||now.year<1||e['public-1-wells'])return {};
 const ward='era-polity-capital',cross='era-polity-village';
 const home=e[ward]?ward:Object.keys(e).find(k=>e[k].kind==='city');
 if(!home)return {};
 const city=e[home].name,wind=city==='Windholm Ward';
 const b=makeBatch(),published={};
 const record=(year,id,name,source,text,...refs)=>{
  if(year>now.year)return;
  const links=refs.map(k=>published[k]?.slice(5)??k).filter(k=>k&&(e[k]||Object.hasOwn(b.entities,k)));
  published[id]=edition(b,s,{year,id,name,source,text,location:home,links});
 };
 function shelf(id,description,records,location=home){
  const facts=records.map(k=>published[k]).filter(Boolean);
  if(facts.length&&e[location])post(b,s,id,location,description,facts);
 }

 record(1,'wells','The first year of the Awakening','Copper facsimile of the Nine Wells tally, face A',
  'The toll keepers cut a new date above the old marks. At four of nine wells, clouded assay glass cleared before sunrise for a third winter. The other five paid for imported lamp cores. The tally gives a date for the calendar. How long Aether had been rising is still disputed.','era-history-elyndra-world');
 record(84,'tithes','Why the lamps went dark','Mill court, appeal of the seven villages',
  'A collector used the Nine Wells return to triple the lamp tithe in seven villages. The court sent a Runic examiner to charge a core in each mill. Only two reached the collector’s measure. Five won repayment and one miller, already ruined, sold his wheel to pay the examiner.','wells');
 record(101,'books','The Renaissance of the open leaf','Catalogue of the first travelling book fair',
  'Three teaching houses sold 140 copies of a shared primer for the cost of paper and binding. They kept the advanced leaves under seal. A list of damaged copies names the six carriers who turned a single fair into a regular circuit.','continental-registers');
 record(251,'gauges','The Acceleration','Glassworkers’ reference table, second firing',
  'A trial at twenty old measuring stations shattered six Aether gauges. The guild blamed richer ground until a second firing exposed two thin bulbs. Four stations kept the heavier glass. Makers now scratch the thickness beside the reading.','tithes');
 record(316,'flourishing','The Great Flourishing','Opening leaf of the common almanac',
  'The first issue to use the name prints a map of places where new root beds could thrive beside a much shorter list of harvests actually weighed. Dealers who sold next year’s crop in advance are getting nervous. The margins are blank for local returns.','gauges','era-history-elyndra-world');
 shelf('ledgers','Read the almanac and its facsimiles of the older ledgers.',['wells','tithes','books','gauges','flourishing']);

 if(wind){
  // Surviving, dated evidence about the Three Fires. Respect the separate
  // road roll and wedding accounts of the flood in Windholm's chronicles.
  record(136,'roads','A road through two gates','Three Fires road copy, seal inspection',
   'On 18 Harvest, families meeting after the hill feuds pressed three seals into the road copy. Within a month a carter took back the wheels a school had seized for unpaid tuition. Its master could still bar him from lessons. The household copies are older and undated.','era-polity-authority','era-history-era-polity-region');
  record(158,'kitchen','The winter on the far bank','Regent Yara Windholm’s ferry account, leaf 11',
   'The storehouse seal survived the flood. Yara paid crews to ferry a kitchen to the grain. Twelve cauldrons crossed in four nights. The entry for grain carried across the river is blank. A grease stain covers the boat owner’s name.','roads',cross);
  record(163,'song','The crossing cook’s dowry','Wedding verses collected at Stoneridge Crossing',
   'Four singers gave the cook four surnames. All four sang that the boats were hers and that she made the regent feed the crews before paying them. Their verses are the source of the claim about ownership. The ferry account cannot settle it.','kitchen',cross);
  record(166,'reed','The extra column','Carriers’ copy of the new reed roll',
   'After the succession dispute a clerk matched twelve clay bell orders to eleven receipts and one hoofprint. Carriers forced the office to record the names of the hands that lifted each sack, the payment and the bank on which it fell due. The old blank forms went to pupils for sums.','kitchen','era-polity-service',cross);
  record(173,'copy','How a school proved its claim','Method examiners’ register, covers 8 and 9',
   'Two rival teachers deposited book covers with the names of their witnesses. One name occurs on both. A copied toll sheet settles the spelling. To this day a claimant can offer witnesses without surrendering the pages of a family method.','reed','era-polity-service','wh-open-shelf');
  shelf('roads','Compare the Three Fires road copy, winter accounts and school registers.',['roads','kitchen','song','reed','copy']);
  if(e[cross]?.name==='Stoneridge Crossing')shelf('crossing','Read the ferry roll beside the local wedding verses.',['kitchen','song','reed'],cross);
 }

 const team=city.split(' ')[0]+' Kites',captain=e['person-flourishing-martial']?'person-flourishing-martial':null;
 record(267,'skyball','Skyball and the Six Courts League','League charter, players’ edition',
  'Six clubs set a common rule for the sport. Five a side kick a weighted silk ball through either of two bronze hoops above the opposing end. The platforms hang on chains. A fallen runner climbs back from the net. Martial cloudstep is legal in the open division. On the street, a pair of baskets and a chalk line serve whole neighbourhoods.');
 record(302,'voss','Nerai Voss and the last kick','Cup final, judges’ slate and market petition',
  'The '+team+' beat the Salt Gulls 8–7. Captain Nerai Voss tapped the hoop twice with her heel after the winner. The orc retired that autumn. She turned down a handsome academy contract once the plans showed the food stalls marked for clearance. Vendors hung pairs of old boots from their awnings.','skyball',captain);
 if(published.voss&&captain&&e[captain].links.some(l=>l.kind==='actor'&&l.id==='flourishing-martial'))
  credit(s,b,published.voss,'flourishing-martial',home,'esteemed');
 record(315,'record','The league record belongs to the losing side','Six Courts scorebook, 9 Goldleaf',
  'Iven Marr of the Salt Gulls scored six times in a 7–6 defeat by the '+team+'. A seventh entry belongs to the reserve who wore his torn sash. Five clubs signed the correction. Marr’s supporters still embroider seven gulls on a sleeve.','voss');
 record(316,'fans','Crowd colours and the cup draw','Courtside, opening issue',
  'The draw pairs the '+team+' with the Salt Gulls again in Highsun. Ashi Pell, the Kites’ new keeper, sells more portrait cards than Marr at the south stalls. Children practise her one-handed catch of the chain on low washing lines.','record');
 if(published.fans&&s.calendars.common.months.some(m=>m.name==='Highsun'&&m.days>=12))
  schedule(s,b.facts[published.fans],'common',era,{year:316,month:'Highsun',day:12});
 shelf('skyball','Read the Skyball cup scores and the supporters’ sheet.',['skyball','voss','record','fans']);
 record(307,'oars','A race in somebody else’s boat','Open Oar Association, stewards’ book',
  'In the Borrowed Eight, crews draw fishing boats by lot, trade boats at the bend and bring home the other crew’s catch. The shortest time wins only if the fish survive. Racing champion Doro Rek lost a purse for landing a dead pike. Novice crews practise the turn with buckets of apples.');
 record(314,'shoals','A champion in the shallows','River sporting gazette, dispute docket 23',
  'Former fishmonger Rua Tal and her sisters won three regattas in one summer. Their green neckcloths sold out in two towns. Their fourth win was struck out after a dockhand found a live current spirit pacing the boat. A Spirit Covenant interpreter recorded its answer. It had been racing the fish.','oars');
 shelf('regatta','Read the regatta results, penalties and testimony.',['oars','shoals']);
 if(wind&&e['rg-nine']?.name==='Nine Shallows')shelf('ford','Read the sporting gazette beside the ford.',['oars','shoals'],'rg-nine');

 const lights=e['asteria-capital']?.name==='Luminspire';
 record(294,'glass','Iri Coldglass and the winter sun',lights?'Luminspire lamplighters’ wage roll':'Lamplighters’ winter wage roll',
  'A theatre manager paid Arcane illusionist Iri Coldglass for twelve winter nights. She hung a second sun in the snow above the cheaper seats. The crowd bought the balcony to watch it set from below. The wage roll carries a separate bill for the sweepers who cleared the real snow.','person-flourishing-arcane','asteria-capital');
 record(311,'chords','The singer who left a space','Twelve Cities, touring edition',
  'Seven-string player Seli Oru broke off her most popular song when a fan in a distant gallery sang the harmony her late brother used to take. On the next tour whole audiences took his part. Street musicians now quarrel over which three notes she leaves out.','glass');
 record(314,'shadow','The two faces of Aunt Copper','Broadside of the Copper Pot Players',
  'Five towns paid to see comic actress Dima Senn upstage a dragon by measuring its head for a soup pot. When a hand injury kept her behind the screen, her understudy Jo Ell played the body. Jo’s name was missing from the first run of bills. The second run gives her the larger portrait.','chords');
 record(315,'hem','The storm skirt','Dressmakers’ pattern exchange, winter leaf',
  'Designer Oma Fé sold a dance skirt that turns inside out in a spin, showing a school of bright fish against black silk. Apprentices made it famous by sewing a single fish under a work apron. Oma tried to collect a fee on each fish until a net mender sent her a bill for the sea.','shadow');
 shelf('stage','Read the music, theatre and fashion pages.',['glass','chords','shadow','hem']);
 if(lights)shelf('lamps','Read the lamplighters’ playbills and tour accounts.',['glass','chords'],'asteria-capital');

 const kiln=wind&&e['rg-plum']?.name==='Plum Kilns';
 record(269,'smith','Marks on the rescue chain','Lock works, board of inquiry',
  'When the old flood chain broke, three makers denied forging the failed link. The board paid two apprentices to prise apart the collar. Under it lay the same stamp on a good link and a bad one. Buyers began asking for a test under load alongside the maker’s mark.','reed');
 record(313,'baker','The argument over the burnt side',kiln?'Plum Kilns bakers’ circular':'Roadside bakers’ circular',
  'Tomi Arvel’s cart took the guild prize with a flat loaf baked on the smoking lid of a plum jar. His sister Bess printed the recipe after he called it a family secret. Travellers ask for the burnt side first to prove they have eaten at the original cart.','rg-plum');
 record(315,'forge','A smith on a sweet wrapper','Illustrated Trades, readers’ poll',
  'Rivet smith Jessa Ro won the readers’ medal with a folding bridge pin that two rescuers can pull under load. Confectioners put her face on barley sweets. She returned a box to the engraver with a note that the hammer in the picture would hit her thumb.','smith');
 shelf('trades','Read the makers’ inquiry, readers’ medal and bakers’ circular.',['smith','baker','forge']);
 if(kiln)shelf('kiln','Read the local bakers’ prize circular.',['baker'],'rg-plum');

 const lattice=wind&&e['era-polity-trad-lattice']?.name==='School of the Open Lattice';
 const living=wind&&e['era-polity-trad-living']?.name==='Living Architecture Fellowship';
 record(209,'trail','The pass with two mile counts',lattice?'School of the Open Lattice, survey plates':'Eastern survey plates',
  'Explorer San Mirel walked the upper pass twice and came back with two different lengths of rope paid out. A Dimensional survey showed that the shorter route existed only while the arch stood in shadow. Her guide Koto marked the waiting places on the second plate after two mule trains turned back.','books',lattice&&'era-polity-trad-lattice');
 record(256,'deer','The antlers that filled the ditch','North road tolls and winter road orders',
  'Twenty-six cartloads of cast antlers blocked a spring ditch. The herd had wintered around the same newly warm ravine for seven years. Hunters mistook the heap for proof of a population boom until a beast keeper put matching shed sets from successive years side by side. The road office moved the salt station uphill.','gauges');
 record(278,'breath','Who gets the last blanket','Field hospital grievance book',
  'After the ridge collapse, three families contested the burial roll. Soul practitioner Essi Tor identified a surviving voice below the slate. It took miners a night to reach the singer. The new roll has separate columns for a voice heard, a person recovered and a body identified.','trail');
 record(298,'root','A garden under red glass',living?'Living Architecture Fellowship, ward return':'Healers’ ward return',
  'Living Transmutation healer Aro Wen published the failures alongside the recoveries in a trial of river reed dressings. Seven patients developed fever after the crop was moved to richer soil. Growers now tie a strip of the bed cloth to each bale to show where it grew.','deer',living&&'era-polity-trad-living');
 record(310,'lanterns','Seats at the memorial','Temple relief committee, minority account',
  'Divine Mysticism celebrant Ulan Tek asked every survivor of the spring surge to name one unpaid rescuer. The list ran longer than the liturgy. When the patrons’ benches filled, the fish porters brought their own stools. The committee split over whose names to cut into the gate.','breath');
 record(315,'gates','Three crossings before breakfast','The Wayfarer, corrected expedition map',
  'Pilot Ysa Kern became famous for bringing two stranded families through three rifts before breakfast. Her best-selling map left out the eleven months her navigators spent waiting for the windows to coincide. Their names appear on the new edition in ink that shows through the paper in sunlight.','trail');
 // Some subjects have since entered the world as independent people.
 // Keep later personal history and private disputes outside their press.
 record(296,'search','An eighth set of tracks','Mountain rescue hearing, statement of the second crew',
  'Dovan Mel withdrew his count of seven after a second party found an eighth avalanche survivor. A petition asked the pass office to bar Soul practitioners from first searches. The crews voted instead to send two parties with separate lists.','breath','person-flourishing-soul','dravaryn-capital');
 record(303,'sap','The missing ten','Bitter sap, first edition and correction sheet',
  'Living Transmutation author Vey Yeshen printed a chart of their own response to bitter sap. A cheaper copy left out ten failed batches. Readers can identify it by the bright white strip where the stains on the original ran across the fold.','root','person-flourishing-transmutation','elaris-capital');
 record(305,'harbour','The lamp came down','Harbour shrine, winter register',
  'When Eran Tide completed the Divine Mysticism rites, the harbour lamp shone out over the breakwater. The light faded that winter. Families brought the shrine a list of missing sailors. The register distinguishes a name confirmed by two witnesses from a name kept in hope.','person-flourishing-mysticism','lythria-capital');
 record(307,'kettle','The kettle tax','Ferry passengers’ pocket guide',
  'Ketha Lin put a pair of Runic heat marks on the canal kettles. One changes when the water boils. The second records that it boiled even after it cools. Crews call the price of a replacement plate the kettle tax and lend one another their tools.','smith','person-flourishing-runic','lythria-capital');
 record(309,'beads','The price of a wider cart','Carters’ review, folded survey',
  'Dimensional surveyor Tomas Avel returned with one broken clay bead. The number on it identified the place his crossing caught a wagon axle. Merchants exhibited the other beads to sell shares in the road. Carters printed the broken one at actual size.','trail','person-flourishing-dimensional','asteria-capital');
 record(310,'duet','The banks answer each other','Ferry archive, last concert programme',
  'Six years after the flood, Orla Senn and the spirit Rain Under Leaves played the bells of opposite banks in a single duet. Both marked their Spirit Covenant agreement ended that year. Concert collectors know the second printing by a blank where the first printed the wrong pilot’s name.','person-flourishing-covenant','person-flourishing-spirit','flourishing-bell-accord','elaris-capital');
 shelf('expeditions','Inspect the corrected maps, herd returns and expedition accounts.',['trail','deer','beads','gates']);
 shelf('relief','Read the hospital, growers’ and temple records.',['breath','root','search','sap','lanterns']);
 shelf('river','Read the passenger guide, harbour register and river concert programme.',['harbour','kettle','duet']);
 for(const [cityId,records] of [['dravaryn',['breath','search']],['elaris',['root','sap','duet']],['lythria',['harbour','kettle']],['asteria',['trail','beads']]]){
  shelf(cityId,'Consult the district records and recent corrections.',records,cityId+'-capital');
 }
 return b;
}

const terms=x=>new Set(x.toLowerCase().normalize('NFD').replace(/\p{M}/gu,'')
 .match(/[\p{L}\d]+/gu)?.filter(k=>k.length>2||/^\d+$/.test(k)).map(k=>k.length>4?k.replace(/s$/,''):k));
const facets=[
 [/\b(sport\w*|league|athlete\w*|game\w*|match\w*|football|champion\w*)\b/i,/skyball|gull|kite|oar|regatta|cup final/i],
 [/\b(famous|celebr\w+|popular|star\w*|heroes|idol\w*|fan\w*)\b/i,/portrait|medal|prize|famous|popular|singer|champion|captain|illusionist|supporters/i],
 [/\b(begin\w*|start\w*|origin\w*|dawn|earliest|awakening)\b/i,/first year of the awakening/i],
 [/\b(golden age|cultivation era|ages? of cultivation)\b/i,/awakening|renaissance|acceleration|flourishing/i],
 [/\b(history|histor\w*|past|era\w*|age|annals)\b/i,/awakening|renaissance|acceleration|flourishing|three fires|regent|succession/i],
 [/\b(smith\w*|craft\w*|forge|forging|trade\w*)\b/i,/smith|chain broke|baker|dressmaker/i],
 [/\b(music\w*|song\w*|actor\w*|stage|actress\w*|play\w*|show\w*|entertain\w*|perform\w*|theatre)\b/i,/audience|playbill|theatre|troupe|singer|song/i],
 [/\b(explor\w*|adventur\w*|discovery|maps?)\b/i,/expedition|explorer|survey plates/i]
];
// Private retrieval only. A related source can contradict a known account.
// Reading or hearing that source remains a separate, attributed event.
export function publicLifeContext(s,actorId,{query='',limit=3}={}){
 const actor=s.actors?.[actorId];
 if(!actor||!s.world)return;
 const prompt=Array.isArray(query)?query.join(' '):query;
 if(typeof prompt!=='string'||!Number.isSafeInteger(limit)||limit<1||limit>40)throw Error('invalid public life query');
 const sites=culturalPlaces(s,actor.location),known=new Set(actor.knowledge),read=new Map();
 for(const [id,t] of targetsAt(s,actor.location,'context')){
  if(!t.context.publicNotice||t.secret||t.opportunity)continue;
  for(const k of t.context.successFacts)if(k.startsWith('fact-public-')&&!known.has(k))read.set(k,id);
 }
 const focus=terms(prompt),category=facets.filter(([rx])=>rx.test(prompt)),rows=[];
 for(const k of 'the and can did who how for this that you what like with about there have any would they her she our'.split(' '))focus.delete(k);
 const words=[...focus],overlap=x=>[...terms(x)].filter(k=>focus.has(k)).length;
 const pairs=words.slice(1).map((w,i)=>words[i]+' '+w);
 const day=Math.floor(s.time/86400);
 for(const [id,e] of Object.entries(s.world.entities)){
  if(e.kind!=='event-notice')continue;
  const match=publication.exec(id),fact='fact-'+id,f=s.world.facts[fact];
  if(!match||f?.entityId!==id||f.discovery!=='narrative'||f.sceneAt!==undefined)continue;
  const year=Number(match[1]),local=e.links.some(l=>l.kind==='entity'&&sites.has(l.id));
  const targetId=read.get(fact),held=known.has(fact);
  const text=f.text,name=e.name,source=e.summary;
  const subjects=e.links.filter(l=>l.kind==='entity'&&['person','spirit'].includes(s.world.entities[l.id]?.kind)).map(l=>l.id);
  const phrase=pairs.some(pair=>text.toLowerCase().includes(pair));
  const score=(phrase?12:0)+overlap(text)*3+overlap(name)*4+category.filter(([,rx])=>rx.test(text)).length*5+(focus.has(match[1])?15:0);
  const links=e.links.filter(l=>l.kind==='entity'&&publication.test(l.id)).map(l=>'fact-'+l.id);
  const announced=f.publicDate?appointment(s,f.publicDate):undefined;
  rows.push({row:{fact,year,kind:f.kind,name,source,text,local,...(announced?{announced}:{}),...(targetId?{targetId}:{}),...(subjects.length?{subjects}:{}),...(links.length?{cites:links}:{})},
   score,revision:f.revision,held,links});
 }
 if(!rows.length)return;
 const direct=new Map(rows.map(x=>[x.row.fact,x.score]));
 // Let a correction travel alongside the older claim, including when it
 // has a different headline. No private actor fact is pulled in by a link.
 for(const x of rows)for(const k of x.links)x.score=Math.max(x.score,(direct.get(k)??0)-1);
 // A reader asking about no particular subject gets a changing local
 // selection. Rotating the shelf never creates an event or consumes RNG.
 const featured=rows.filter(x=>x.row.targetId||x.row.local),pick=featured.length?featured[day%featured.length]:null;
 const priority=x=>x.score*8+(x.row.local?3:0)+(x.held?2:x.row.targetId?1:0)+(x===pick&&!x.score?2:0);
 rows.sort((a,b)=>priority(b)-priority(a)||b.row.year-a.row.year||b.revision-a.revision||a.row.fact.localeCompare(b.row.fact));
 const out={known:[],discoverable:[]};
 const dates=rows.filter(x=>x.row.announced&&(x.held||x.row.local||x.row.targetId)&&
  ['today','upcoming'].includes(x.row.announced.status)).slice(0,limit);
 if(dates.length)out.dates=dates.map(({row,held})=>({fact:row.fact,name:row.name,known:held,...row.announced}));
 for(const x of (rows[0].score?rows.filter(x=>x.score):rows).slice(0,limit))out[x.held?'known':'discoverable'].push(x.row);
 return out;
}
