// Earlier receipts from the continental setting. No annual yield is implied.
// These amounts recognise other holdings alongside the original till. They
// do not replace individual wages, settled bills or posted opening assets.
const platinum=1_000_000;
const regions=[
 // Treasury, exchange, academy and private household settlement in platinum.
 ['valedorn',4600,390,94,6,'grain rents and the river courts','licensed grain storage','training endowments in the river counties','the private paddocks at Highmere'],
 ['asteria',7250,920,415,12,'licensed tower districts and glass excise','finished lenses and inscription glass','bequests for expensive spatial research','the family lens patent'],
 ['dravaryn',1870,156,58,0.23,'pass dues and sales of salvage','convoy stores and winter pelts','veteran subscriptions','a retired hunting partnership'],
 ['lythria',14500,3120,275,38,'harbour dues and long-distance customs','harbour warehousing and cargo settlement','navigation charts licensed to distant ports','inherited shares in a private salt fleet'],
 ['elaris',3120,214,123,2,'licensed border fairs and cultivated orchards','licensed nursery stock','endowed gardens and healing instruction','the sale of a family orchard']
];
// The house and the individual have different sources and different risks.
const houses=[
 ['aurevane',620,8,'granary estates','the marriage settlement on the upper ford','Veteran stipends and winter grain advances'],
 ['thornefield',42,0.4,'ford rents and horse breeding','prize horses sold abroad','A rival bridge charter threatens toll income'],
 ['veyr',3.8,0.006,'tower patronage','a small personal observing allowance','Tower repairs have swallowed most liquid capital'],
 ['ardent',283,11,'artificer licences and glassworks','an early kiln patent','Pending patent litigation'],
 ['dravenhart',154,3,'fortress supply depots','a separate foundry inheritance','Winter transport obligations'],
 ['kestrel',27,0.17,'timber contracts','an apothecary partnership','Seasonal woodcutting advances'],
 ['solmere',2160,135,'maritime insurance and bill clearing','a private syndicate of deep-water underwriters','Wreck claims can fall due together'],
 ['velmar',370,5,'shipyards and salt leases','the sale of two dry docks','Shipwright retainers and berth renewals'],
 ['moonveil',7,0.034,'grove trusts','a book of hymns licensed to visiting choirs','Guardians must authorise access to sacred woods'],
 ['greenward',1.4,0.002,'cultivated herb gardens','a seasonal seed licence','New cuttings cannot be sold before rooting']
];
const institutions=[
 ['guild-merchants',1920,'Clearing fees on intercity letters of trade','Guarantees on unpaid drafts'],
 ['guild-adventurers',325,'Expedition charters and old salvage commissions','Compensation for missing parties'],
 ['guild-artificers',703,'Royalties on standard couplings and seals','Guild testing houses'],
 ['guild-alchemists',255,'Reagent auctions and formula licences','Spoilage and containment'],
 ['guild-scholars',15,'Copying rights and library endowments','Scribe pensions'],
 ['guild-mages',816,'Tower registrations and charter fees','Maintenance of public wards'],
 ['guild-healers',59,'Infirmary endowments','Charitable beds'],
 ['guild-warriors',112,'Past tournament shares and training contracts','Disabled veterans'],
 ['power-graincompact',754,'Regional grain clearing and storage licences','Warehouse leases'],
 ['power-tidecompact',1490,'Past carriage through a network of independent ports','Berth fees and wreck insurance'],
 ['power-mirror',35,'Subscriptions to instruction in lantern work','Public demonstrations'],
 ['power-lattice',202,'Licences for repeatable formation components','Tests on unstable latticework'],
 ['power-asharchive',4,'Past donations from private collectors','Preservation of the oldest leaves'],
 ['era-polity-authority',2880,'District dues of the Windholm Lineage Confederacy','Maintenance of the confederacy roads']
];
const privateEstates=[
 ['guild-merchants-leader',46_000_000,'Sale of an independent brokerage before taking office'],
 ['power-tidecompact-leader',7_900_000,'Private profits from the coastal freight partnership'],
 ['power-graincompact-leader',2_350_000,'A marriage portion in settled grain bills'],
 ['guild-artificers-leader',480_000,'Distribution of old die and mould royalties'],
 ['guild-healers-leader',27_000,'Proceeds from a former surgery'],
 ['guild-warriors-leader',3400,'Saved prizes from earlier competitions'],
 ['guild-scholars-leader',680,'Past copy editing fees'],
 ['merchant-glass-road',865,'Reserves from returning unbroken panes'],
 ['merchant-salt-road',271,'Closed accounts from the last salt season'],
 ['merchant-grain-road',157,'Retained proceeds from earlier grain lots']
];
// Working capital in rural partnerships sits between a market stall and a
// national clearing house. The operator's earlier pay belongs to them alone.
const rural=[
 ['valedorn',28_000,680_000,2730,'remount grazing'],
 ['asteria',315_000,8_650_000,8400,'export lens finishing'],
 ['dravaryn',7200,54_500,340,'winter sled transport'],
 ['lythria',1_700_000,32_000_000,17050,'pilotage and harbour soundings'],
 ['elaris',89_000,189_000,760,'seed cleaning'],
 ['windholm',16_700,314_000,1150,'upland cartage']
];
export function continentalCapital(s){
 const {balances,circulation}=s.economy,profiles={},streams={};
 const add=(id,capital,basis,other={})=>{
  if(!Object.hasOwn(balances,id))return;
  const actor=s.actors[id],firm=circulation?.enterprises?.firms[id];
  if(actor){
   if(actor.controller!=='world'||!actor.living?.health?.hp||actor.wildlife||s.lifecycles?.[id]?.death)return;
  }else if(!s.organisations?.[id]&&(!firm||firm.case||firm.offer||firm.request||firm.note||
   firm.terms||Object.keys(firm.holders).length))return;
  profiles[id]={basis,capital,...other};
 };
 const fund=(id,p,basis,obligations)=>add(id,Math.round(p*platinum),basis,{obligations});
 for(const [k,c,m,t,p,tax,exchange,school,privateSource] of regions){
  if(s.world.entities[k]?.kind!=='kingdom')continue;
  fund(k,c,'Accumulated public surplus from '+tax,'Civil works, protection and court expenditure');
  fund('market-'+k,m,'Exchange capital retained from '+exchange,'Settlement of accepted lots and storage leases');
  fund(k+'-academy',t,'Earlier receipts from '+school,'Instruction, facilities and bursaries');
  add(k+'-ruler',Math.round(p*platinum),'Personal settlement from '+privateSource,{access:'Public expenditure requires a separate treasury mandate'});
 }
 for(const [k,p,d,assets,source,obligations] of houses){
  if(s.world.entities['house-'+k]?.kind!=='noble-house')continue;
  add('house-'+k,Math.round(p*platinum),'Retained estate proceeds from '+assets,{assets,obligations});
  add(k+'-head',Math.round(d*platinum),'Private receipts from '+source);
 }
 for(const row of institutions)fund(...row);
 for(const row of privateEstates)add(...row);
 for(const [k,c,f,p,trade] of rural){
  const root='reach-'+k;
  add(root+'-clan',c,'Collective savings from earlier seasons of '+trade,{access:'The family decides contributions together'});
  add(root+'-company',f,'Settled invoices for '+trade,{obligations:'Tools, leases and the next seasonal payroll'});
  add(root+'-factor',p,'Private savings from earlier contracts in '+trade);
 }
 const estateTills=[830_000,98_000,15_000,2_600_000,317_000,35_000,12_000_000,920_000,4800,2800];
 for(const [index,[house]] of houses.entries()){
  const market='rg-'+house+'-estate-stores';
  if(profiles['house-'+house])add(market,estateTills[index],'Independent wholesale margin from earlier estate fairs',
   {obligations:'Supply purchases for the next market season'});
 }
 for(const [i,[k]] of regions.entries()){
  if(!profiles[k])continue;
  add('rg-'+k+'-capital-stores',[7,19,4,82,2][i]*platinum,'District wholesale balances from earlier market seasons');
  add(k+'-professor',[4850,31000,890,21000,2160][i],'Accumulated examination and tutorial fees');
  add(k+'-heir',[7200,12400,2300,54000,7800][i],'Private portion paid out before the present court term');
 }
 // Professional reserves use actual established work and vary independently
 // of native rank. Some teachers spent most of their fees keeping a school.
 for(const [id,actor] of Object.entries(s.actors)){
  if(!/^era-master-\d+$/.test(id))continue;
  const work=Object.keys(actor.career??{})[0];
  if(!work)continue;
  const n=Number(id.slice(11));
  const fee=[164,960,5300,18500,680,210,33000,1800][n%8];
  add(id,fee,'Earlier '+work.replaceAll('-',' ')+' fees remaining after professional expenses');
 }
 // Background contracts concern only off-screen rights. Ordinary freight,
 // local shop sales, training, employment and tax actions keep their owners.
 function term(key,from,to,amount,basis){
  if(profiles[from]&&profiles[to]&&circulation)streams[key]={from,to,amount,basis,everyDays:30,periods:12};
 }
 term('tidehaven-berths','power-tidecompact','market-lythria',1_500_000,'Reserved berths for the coastal pooling agreement');
 term('tidehaven-risk','market-lythria','house-solmere',440_000,'Underwriting the bonded cargo sheds');
 term('river-granaries','power-graincompact','house-aurevane',360_000,'Warehouse tenancy for the old granaries');
 term('lens-license','market-asteria','house-ardent',155_000,'Use of the sealed kiln design in the exchange halls');
 term('private-die','guild-artificers','guild-artificers-leader',4500,'Earlier licence for a privately designed press die');
 term('glass-pension','house-veyr','asteria-academy',5200,'Maintenance contribution to the endowed observing chair');
 term('remount-lease','reach-valedorn-company','reach-valedorn-clan',610,'Seasonal use of the lower paddock');
 term('seed-rent','reach-elaris-company','reach-elaris-clan',175,'Lease of the dry sorting loft');
 term('pilot-royalty','reach-lythria-company','reach-lythria-factor',320,'Licence for the older set of harbour soundings');
 return {profiles,streams};
}
