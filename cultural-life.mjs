// Continental traditions belong to particular communities at foundation.
// A custom is recorded practice. A hymn is a belief. Neither is a power grant.
import {regionAt} from './world-scope.mjs';
import {frontierCustomId,frontierMotif} from './frontier-customs.mjs';

const peoples={
 valedorn:{
  name:'The Bread Ferry',image:'Small loaves split down the middle and unfold into a fleet of boats',
  street:'Highmere smells of hot barley on the morning the river breaks its banks. Children race little boats of scored bread between the porch steps. Whoever catches one must take it back with something in it. A plum is friendly. A brass key has started more than one engagement.',
  finery:'The cut called She Came Back Wet flares from the hips like a river skirt. At court its train is dyed with a gradient of storm blue. In Reedwalk two colours of silt on a rescuer’s hem used to earn that name. River tailors now put the costly dye inside the pleats. A dancer decides who gets to see it.',
  court:'House Caerwyn seats a ferry pilot beside the victor at the spring lists. Aurevane heralds call the seat a royal gift. Thornefield boat families say a crown once paid for passage in the only currency it had left, a place beside its champion. The difference matters at the bridge charter hearings.',
  art:'In the old river schools a show of strength ends with the pupil lowering a brimful bowl into an elder’s hands. Tournament crowds pay to see the bowl break. A Martial student might shape a guard like the hollow of a rescued loaf. An Arcane rival might send out the boats one by one with a different kitchen window alight in each.',
  hymn:'In the Open Hearth winter play Aureth closes every oven in the world to find the last hungry child. A thief prises up a hearthstone and lets the heat out. The god hires her to keep the keys. Innkeepers leave one brick loose and feed the first stranger through the door.',
  other:'Some boat families sing a later verse in which Oswin of the Crossing carries the thief ashore. They seat the family patron beside Aureth and the nameless thief as the Three at Supper. Thornefield stewards dispute the stranger’s right to a bowl paid for from the estate.'
 },
 asteria:{
  name:'The Unfinished Dawn',image:'A stair of coloured glass opens in the air and a shaft of daylight takes the missing step',
  street:'At noon Luminspire’s steep lanes turn green, then gold, as glass shutters swing overhead. A missing pane lets one bar of plain sunlight reach the street. Schoolchildren chalk the place it falls. Food sellers move their benches to follow it, frying peppered curds in the shade.',
  finery:'An old portrait in Starwater Vale shows the sitter twice, once in profile and once refracted through a veil. Young lens grinders prize a face whose two images seem to share a secret. Ardent workshops sell matching glass lashes. Night students have made a fashion of a single bare eye rimmed with soot.',
  court:'House Velastra sponsors the First Reflection, an exhibition hung below the tower stair. A patent holder gets the bright side of a panel. The names of the people who ground the glass are legible from underneath. Workshop families have begun admitting visitors by the cellar door.',
  art:'Some teachers at the Astral Academy leave the last bar of an inscription on a second sheet so a pupil can dispute it. Public demonstrations imitate the gap. A Runic artist might leave an opening in the visible ornament while completing the underlying glyph. A spatial surveyor might make the gap itself the image of a known crossing.',
  hymn:'In the Seven Lights observance Nysara gives six sisters a star each. The youngest walks from window to window asking what the others saw. Her journey is the seventh light. The oldest observatories keep an empty chair for the person who will challenge the reading.',
  other:'Some apprentices address the seven as separate gods, each entitled to a night of darkness. In the glaziers’ comedy the youngest is a cleaner who noticed a scratch on the lens. Lamps go out during her song. The tower council and the night market disagree over who pays the lost hour.'
 },
 dravaryn:{
  name:'The Winter Guest',image:'A row of dark doorways turns on its hinges until the last opens into a kitchen of red coals',
  street:'In Ironwatch a passage can run through three kitchens before it sees daylight. Hosts put a wooden spoon across an empty chair to keep it for a traveller. An invitation to lift the spoon means stay through the thaw. On the high road the same gesture asks you to take the next watch.',
  finery:'Pass couriers sew tiny scales of polished bone beneath the jaw of a hood. Turning slowly to listen makes them catch firelight in sequence. A steady head and a rich speaking voice are celebrated in winter love songs. At the garrison the fashionable click of those scales drives the night watch mad.',
  court:'House Varkesh gives the first telling of a victory to the officers. In the second telling a kitchen singer names every household that fed the column and leaves a long pause where food was taken by force. Dravenhart provisioners and Kestrel medicine carriers both want the singer on their convoy.',
  art:'Veterans teach a recruit to recognise the weight of another person’s boots on snow. A Soul practitioner might give each answering voice a different footfall. A Genesis practitioner might pattern a changing hide after the many doorways of a winter house. Veterans disagree over borrowing the gait of a dead comrade.',
  hymn:'In a Hall of Remembered Names tale, Rurik of the Winter March reaches a feast held by the first dead. His own mother turns his bowl upside down. He has forgotten the name of the cook who fed his army. Memorial stews cool while the names of camp workers are spoken.',
  other:'Company widows tell of a cook who refused to be named so that deserters could come home to eat. Some keep a blank strip in the household roll. Others want the names restored so children can press claims for wages. Whether a patron hears an omitted name remains bitterly disputed.'
 },
 lythria:{
  name:'The Inward Sea',image:'Little waves climb the walls of an empty room and hang like washing from a line',
  street:'At Tidehaven a room is lent with a length of cord. Guests stretch it above the table and hang up one thing that has travelled with them. The host tells the story they imagine for it. A good lie wins a spoonful of bitter orange preserve. A correct guess can be painfully intimate.',
  finery:'Saltwind clothiers cut coats with a second, floating back. A practised wearer can turn into a breeze and hold the cloth still while everyone else flutters. Bank portraits favour that poise. In the shipyards a lover is praised for making both tails fly in different directions.',
  court:'House Merovar opens the sailing season beside a painted inland cart. In the old pageant ship and cart exchange wheels and sails. Coastal insurers pay to end the play at the wreck. Inland teamsters fund a final scene in which the cart hauls the drowning crew uphill.',
  art:'A harbour audience looks for the moment a personal form turns back towards its maker. A Covenant pair might disagree on which of them is returning. A mystic might frame granted light in the shape of a vacant upstairs room. Inland students sometimes turn their art towards the hills and accept the laughter.',
  hymn:'The Sanctuary sings that Thalor went looking for the first sailor lost at sea and found a whole town of people waiting at home. The god turned the sea inside out so each could see a lamp in the other’s window. Families still hang a second lamp facing into the room.',
  other:'The Pilots’ Table sets a place for Thalor, one for Nysara who shows the course and one for Aureth who receives the crew. Migrant cooks add patrons of their own. Some cantors call this a pantheon. Some call it the seating plan for a very good dinner.'
 },
 elaris:{
  name:'The Walking Orchard',image:'An orchard pulls its roots from the ground and walks away on delicate white toes',
  street:'In Silvergrove the youngest guest chooses which way the dining bench faces. A bench turned towards the trees invites callers to share a bowl of sour green broth. One facing the house invites family business. Children who want to keep playing have learnt to set it across the path.',
  finery:'Moonbough perfumers compose a fragrance in two halves. One is worn at the wrist and one behind the ear, so that the scent changes when a person signs or speaks with their hands. Young Ferncross dancers favour a clean, bitter resin that only warms into sweetness halfway through a reel.',
  court:'When House Ithilwyn hears a grove petition, a child carries a stool to the edge of the clearing for whatever might come out of the wood. Moonveil speakers will sometimes wait until nightfall. Greenward traders bring their own stools for families whose livelihood hangs on the harvest.',
  art:'Grove teachers disagree about the moment a form becomes beautiful. Some want the perfect leaf. Others wait for the hole where a caterpillar has eaten. A healer’s living mantle and an inscriber’s seal may carry that same bite. An independent spirit might recognise the eater and object to the story.',
  hymn:'A Living Root story tells of a gardener who taught an orchard to walk to escape a war. The war ended. The orchard kept walking. At the first blossom families carry grafts between neighbourhoods and ask the keeper of each garden where it would go if it had feet.',
  other:'In the timber camps the gardener is an exile who followed the trees, taking orders from a council of roots. Some sanctuary elders hear an account of the first pact. The camp version ends with a tree demanding to be paid. Spirit speakers have their own accounts and can refuse to perform either part.'
 }
};

// A neighbour can teach a piece of working knowledge. The listener still
// needs the relevant skill and a solvent employer for the single paid job.
const neighbourhoods={
 'highmere-reedwalk':['watch-the-bread-race',
  'In Reedwalk, swimming families and dry-land joiners stitch little bells into the high seams of a festival sash. A swimmer can be followed by ear even when spray hides the cloth. Sella Rill takes hers off to dance. She hates having every aunt in the street know where she is.',
  'Sella shows the patrol what to listen for during the bread race. One bell means a child in the shallows. A cluster of bells going quiet together marks the submerged arch where the race needs a lookout.'],
 'highmere-orchard-row':['balance-the-wedding-grain',
  'In Orchard Row two families empty their flour sacks into the same trough at a wedding. The bride or groom who gets there last kneads. At a halfling and human wedding the trough may be slung on ropes between two balconies. Neighbours come out to eat the burnt crusts.',
  'Merrin Vale keeps two columns in the wedding book. Flour given to the couple is weighed before mixing. Flour lent for the neighbours’ feast is reckoned in baked loaves owed back to the granary. Mixing the columns can leave a new household in debt.'],
 'luminspire-stonecourt':['inspect-the-shadow-stair',
  'In Stonecourt a dwarf master and her human lodgers once made a staircase of discarded lenses. The street below filled with pictures of the sky. Here a glint on the underside of a chin is a compliment to the wearer’s eye for glass. Toren Slate prefers the rough edge that still shows a maker’s grip.',
  'Toren teaches inspectors to walk the stair twice. The second walk is below it with the lamps out, where a cracked lens casts a second narrow sun. Students once painted false cracks to keep visitors from seeing whose names had been left off the panels.'],
 'ironwatch-hearthward':['assign-winter-beds',
  'In Hearthward an orc carver began carving family jokes into the undersides of shared spoons. Dwarf and human neighbours answered in kind. Newcomers have started carving their chosen names there instead. Vara Flint keeps a smooth spoon for guests who do not want to be found.',
  'Vara explains how the kitchen keeps beds for those without a household roll. Count smooth spoons after the second pot. Report only the number to the pass keepers. Some officers want the relief clerk to take names as well.'],
 'tidehaven-lanternquay':['audit-the-lamp-fund',
  'Lantern Quay holds a midnight fashion market. A goblin clothier developed raised stitching that can be admired by touch through a dark watch. Visitors learn to offer a cuff palm up before touching a stranger’s sleeve. Nim Cross wears a line of tiny crooked warehouses.',
  'Nim knows why the lamp fund’s books never seem to balance. Payments for outward lamps belong to the ship account. The inward lamps are supported by stallholders. A mirrored lamp can appear in both books but its wick is paid for once.'],
 'tidehaven-breakwater':['survey-the-wind-court',
  'At Breakwater a courtship portrait may show the shadow of a crest against a sail. Dragonkin sitters with uneven ridges made the double shadow fashionable. Neighbours without crests commission wire combs. Aren Voss wants to be drawn with the crooked surveyor’s fork that paid for the sitting.',
  'Aren teaches the wind court survey. Take the bearing from the stone plinth at noon, then mark the moving cloth separately. The old tide plans followed the sails. A costly claim now hangs on which line measures the public quay.'],
 'silvergrove-open-grove':['deliver-the-second-supper',
  'Open Grove families send the second supper to whoever kept watch through an illness. Some long-lived elves still send it to a house after the original carer has died. Lethia Fern favours finding the person actually keeping watch. Her own aunt has stopped inviting her to supper.',
  'Lethia keeps two relief lists. A leaf rubbing marks a household with an old claim. A fresh thumbprint or a mark chosen by the carer records this week’s watch. Check both lists before bringing the evening broth. No witness may volunteer a spirit’s service.']
};

const cultureId=(place,subject)=>'fact-culture-'+place+'-'+subject;
function record(b,entityId,key,text,kind='fact'){
 const id=cultureId(entityId,key);
 b.facts[id]={entityId,kind,text,discovery:'narrative'};
 return id;
}
function share(b,npc,...keys){
 const a=b.actors[npc];
 for(const key of keys){a.knowledge.push(key);a.agency.shareable.push(key);}
}
function conversation(b,npc,key,topic){
 share(b,npc,topic);
 b.targets['ask-'+key]={location:b.actors[npc].location,progress:0,social:{npc,kind:'request-knowledge',topic,seconds:120}};
}
export function countryLife(b,id,king,heir){
 const p=peoples[id],street=record(b,id,'street',p.street),finery=record(b,id,'finery',p.finery);
 const court=record(b,id,'court',p.court);
 record(b,id,'art',p.art);
 b.targets['read-'+id+'-life']={location:id+'-capital',progress:0,context:{publicNotice:true,description:'Read the street almanac and its fashion column.',seconds:60,cost:0,dc:1,uses:1,requiresKnowledge:[],successFacts:[street,finery]}};
 share(b,king,street,court);share(b,heir,street,finery);
 conversation(b,heir,id+'-precedence',court);
}
export function academyLife(b,id,teacher,students){
 const street=cultureId(id,'street'),art=cultureId(id,'art');
 share(b,teacher,street);conversation(b,teacher,id+'-expression',art);
 for(const who of students)share(b,who,street,art);
}
export function faithLife(b,[order,id]){
 divineDebate(b,order);
 const org='power-'+order,p=peoples[id];
 conversation(b,org+'-leader',id+'-hymn',record(b,org,'hymn',p.hymn,'belief'));
 conversation(b,org+'-worker',id+'-other-telling',record(b,org,'telling',p.other,'belief'));
}
export function neighbourhoodLife(b,c,resident,employer){
 dressResident(b,resident,c.id);
 const [work,custom,instruction]=neighbourhoods[c.id],location=c.region+'-capital';
 const practice=record(b,c.id,'custom',custom),lesson=record(b,c.id,'practice',instruction);
 b.targets['read-'+c.id+'-customs'].context.successFacts.push(practice);
 share(b,resident,cultureId(c.region,'street'),practice);
 conversation(b,resident,c.id+'-practice',lesson);
 b.targets[work]={location,progress:0,profession:{kind:'work',profession:c.profession,minimumCP:0,cost:1,seconds:1800,dc:5,cp:1,uses:1,
  requiresSkills:[c.skill],requiresQualifications:[],requiresKnowledge:[lesson],wage:2,fee:0,employer,reputation:1,development:{skills:[c.skill],challenge:35}}};
}

// Resolve the actual local institution or region, including an estate,
// campus or a later GM-authored place. Do not infer a culture from a race.
export function culturalPlaces(s,location){
 const keys=new Set([location]);
 const place=s.world?.entities?.[location],region=regionAt(s,location);
 if(region)keys.add(region);
 for(const key of [...keys]){
  for(const l of s.world?.entities?.[key]?.links??[]){
   if(l.kind==='entity'&&['kingdom','region'].includes(s.world.entities[l.id]?.kind))keys.add(l.id);
  }
 }
 if(place||region)for(const [id,list] of Object.entries(s.birthRegions??{})){
  if(list.includes(location))for(const l of s.world.entities[id]?.links??[])if(l.kind==='entity')keys.add(l.id);
 }
 return keys;
}
export function localArt(s,location){
 for(const id of culturalPlaces(s,location)){
  const fact=cultureId(id,'street'),row=s.world?.facts?.[fact];
  if(Object.hasOwn(peoples,id)&&row?.entityId===id&&row.text===peoples[id].street&&row.kind==='fact'&&row.discovery==='narrative'){
   const {name,image}=peoples[id];return {fact,name,image};
  }
  const motif=frontierMotif(s,id);
  if(motif)return {fact:frontierCustomId(s,id),...motif};
 }
}

// Public knowledge can travel with a household. Never reconstruct an older
// world's past from a matching place name or give out a private telling.
export function homeCulture(s,id){
 return ['street','finery'].map(k=>cultureId(id,k)).filter(k=>{
  const f=s.world.facts[k];
  return f?.kind==='fact'&&f.discovery==='narrative'&&f.entityId===id&&
   s.targets['read-'+id+'-life']?.context?.publicNotice&&s.targets['read-'+id+'-life'].context.successFacts.includes(k);
 });
}

export const culturalRecord=k=>k.startsWith('fact-culture-')||k.startsWith('fact-era-history-')&&k.endsWith('-culture');
export function localTraditions(s,location){
 const places=culturalPlaces(s,location);
 for(const id of places){
  const parent=s.worldScopes?.[id]?.parent;
  if(parent)places.add(parent);
 }
 if(s.worldScopes?.['elyndra-world']&&[...places].some(k=>s.world.entities[k]?.kind==='kingdom'))places.add('elyndra-world');
 const local=new Set(places);
 for(const [id,e] of Object.entries(s.world?.entities??{})){
  // A link between two countries (or to a common world) cannot make a
  // neighbouring shore local. Only attach local records and communities.
  if(!['region','kingdom','world','realm'].includes(e.kind)&&e.links.some(l=>l.kind==='entity'&&places.has(l.id)&&
     (e.kind==='archive'||!['world','realm'].includes(s.worldScopes?.[l.id]?.kind))))local.add(id);
 }
 return local;
}

// Concise index for a trusted GM. Only the existing fact registry supplies text.
// A person may know a tradition, refuse to teach it, or privately disbelieve it.
export function culturalVoices(s,local,facts,people){
 const records=new Set(facts.filter(f=>culturalRecord(f.id)).map(f=>f.id));
 if(!records.size)return;
 const voices=[];
 for(const p of people){
  const remembered=p.knowledge.filter(k=>records.has(k));
  if(remembered.length)voices.push({actor:p.id,remembered,shareable:(p.shareable??[]).filter(k=>remembered.includes(k))});
 }
 const work=[],gatherings=[];
 for(const [target,t] of Object.entries(s.targets)){
  if(!local.has(t.location))continue;
  if(t.context?.publicNotice&&t.context.successFacts.every(k=>records.has(k))){
   // A regional account can be familiar from home while the telling is
   // only available to a person actually present at the demonstration.
   const facts=t.context.successFacts;
   const listeners=people.filter(p=>p.location===t.location&&!p.deceased&&facts.some(k=>!p.knowledge.includes(k)));
   if(listeners.length)gatherings.push({target,location:t.location,facts,listeners:listeners.map(p=>p.id)});
  }
  if(!t.profession?.uses)continue;
  const requires=t.profession.requiresKnowledge?.filter(k=>records.has(k));
  if(requires?.length)work.push({target,requires,profession:t.profession.profession,employer:t.profession.employer});
 }
 return {local:facts.filter(f=>records.has(f.id)&&local.has(f.entityId)).map(f=>f.id),voices,work,...(gatherings.length?{gatherings}:{})};
}

// A sitter's appearance belongs to that individual. Other people judge the
// same coat, voice or bearing differently. The profile confers no social roll.
const portraits={
 'highmere-reedwalk':['tall','medium','defined','moderate','A pale notch through one eyebrow and a very mobile mouth.','Close braids wrapped in unbleached thread.','A sleeveless coat with two shades of river blue inside its pleats. The bells unclip.','Carries across running water, drops to a murmur indoors.','striking','Works wet and needs to shed heavy cloth quickly.'],
 'highmere-orchard-row':['short','broad','ordinary','high','Full cheeks dusted with freckles, large grey eyes.','Curls pinned under a pressed square of linen.','A long oat-coloured waistcoat with a separate pocket for each of two reckonings.','Fast, clear and pitched upwards when disputing a sum.','pleasant','Dresses carefully for customers after mornings in a flour store.'],
 'luminspire-stonecourt':['average','slender','defined','low','A narrow jaw with a small star of white scar tissue.','Oiled hair parted with geometric precision.','A plain dark collar with a single unground disc angled to catch light below the chin.','A slow bass with a very dry laugh.','striking','Inspects overhead fittings and likes to leave the maker’s tools legible.'],
 'ironwatch-hearthward':['short','broad','muscular','moderate','Deep smile lines and one blunt tusk with a copper cap.','A shaved crown and two small silver studs.','A patched wool hood faced with bone scales that have been sewn down so they cannot click.','An unusually gentle contralto that cuts through conversation.','exceptional','Carries kitchen stores and often works beside sleepers.'],
 'tidehaven-lanternquay':['average','medium','ordinary','moderate','A high forehead and wide, expressive eyes.','A fine line of yellow clay at each temple.','Black quay silk. Raised warehouse roofs run along a broad cuff, with one roof left deliberately askew.','Quick consonants and a long pause before naming a price.','pleasant','Chooses clothes that can be recognised on an unlit quay.'],
 'tidehaven-breakwater':['tall','slender','slight','moderate','Two uneven ridges cast a forked shadow across the cheek.','A film of clear wax over the upper ridge.','A fitted sailcloth coat split for wind and a battered brass sight hanging from one shoulder.','Low, singsong and a little hoarse from salt air.','striking','Surveys in open wind and sits for portraits between tides.'],
 'silvergrove-open-grove':['average','broad','ordinary','high','Wide, dark brows over closely set green eyes.','A plait coiled at the nape, with a fresh leaf folded round the tie.','Loose sleeves fastened above the wrists. A resin bead warms against the pulse.','A soft level register with an abrupt, infectious laugh.','pleasant','Carries meals to people on watch and uses very little perfume in a sickroom.']
};
function dressResident(b,who,community){
 const [stature,frame,muscularity,bodyFat,features,grooming,dress,voice,beauty,lifestyle]=portraits[community];
 const presence={confidence:'ordinary',eloquence:'ordinary',composure:'ordinary',refinement:'ordinary',expression:'strong'};
 (b.appearanceProfiles??={})[who]={fact:'fact-'+who+'-biography',profile:{stature,frame,muscularity,bodyFat,features,grooming,dress,voice,beauty,presence,basis:{lifestyle}}};
}

// These are proposed conventions in the Divine Heavens. Only the ordinary
// divine process can ratify a pantheon or change authority and resources.
const councils={
 hearth:['Aureth has set a cracked plate on the threshold of the proposed council. The host would give the first petition to a guest with no house to speak for them.','Veyra asks who will pay the cost of lodging every petitioner. The custodian would have each god take a turn as the guest who must ask for shelter.'],
 stars:['Nysara offers to hang the proposed council’s record between two dark mirrors so the last witness can amend the account even when the first has left.','Orien keeps a separate list of objections. The custodian wants a dissenting account recited whenever the assembly celebrates an apparent consensus.'],
 tides:['Thalor has sent the proposed council a chart with a place for every haven where a crew might be stranded, including the harbours of enemies.','Miren wants a seat kept empty for the shore that receives the wreck. In the custodian’s view a celebrated rescue can leave an island with a winter of hungry guests.']
};
function divineDebate(b,order){
 const council='pantheon-'+order;
 if(!Object.hasOwn(councils,order)||!b.divinePantheons?.[council])return;
 const [proposal,objection]=councils[order];
 conversation(b,'deity-'+order,council+'-proposal',record(b,council,'proposal',proposal));
 conversation(b,'custodian-'+order,council+'-objection',record(b,council,'objection',objection));
}

const legacies={
 thornefield:['At a Thornefield naming, any person who carried a child through water may speak before the eldest relative. One branch wants the right restricted to blood kin. A model ferry hangs over the hearing bench with the rescuers’ names painted below its waterline.',
 'Reconcile the record of those entitled to speak at a river naming with the rescuers’ roll.'],
 dravenhart:['Dravenhart cooks cut two broad heel slices from the winter loaf. One is for a defender and the other is for a civilian who kept a pass open. Some officers send both to the garrison. In the kitchens that is remembered as the double winter.',
 'Account for civilian service in the household’s winter roll alongside the garrison’s record.']
};
export function legacyPractice(slug){
 if(!Object.hasOwn(legacies,slug))return;
 const house='house-'+slug,[text,service]=legacies[slug];
 return {id:cultureId(house,'service'),record:{entityId:house,text,kind:'fact',discovery:'narrative'},service};
}

// Examples of public encounters, including travelling performances.
// Each is one community's version, never a universal racial prescription.
const examples={
 ferry:['The Second Hem',
  'River tailors turn a festival coat inside out. A fisher has stitched her flood route into the hem in blue cord. A courtier wears the same line in seed pearls. The children in the front row have spotted a dry crossing missing from both.'],
 graft:['The Bench That Blossoms',
  'An Elven orchard company sets a bench of living branches beside the dancers. A pear bowl passes from hand to hand. The last turn of the dance leaves a place for a tree spirit to join or walk away, a courtesy the orchard’s youngest keeper has fought to keep.'],
 mantle:['The Empty Mantle',
  'At an Orc road camp two wrestlers trace a hunt on a hide cloak stretched between poles. The one who held the gate wears it for the march. At the winter hall the cloak hangs above the cook who fed the hunters. Both parties call this the old way.'],
 stacks:['The Stair That Asks Twice',
  'Visiting Builders display a folding model of a runic library. Each stair remembers a question. A reader who disagrees can turn the stair and expose a second route, so that the next visitor finds two accounts on the same landing. Human binders have copied the hinge in paper.'],
 tracks:['Two Ways Through Rushes',
  'Beastfolk pathfinders lay two lines of rushes on the ground. One remembers a crossing on four feet, the other a crossing after personification. Children weave both lines into a mat. A guest who has walked only one way leaves the other edge loose.'],
 witness:['The Witness Behind the Screen',
  'In a shrine play a champion and a herald speak from behind the same silk screen. When the herald names a divine patron the drummer falls silent. In that pause the audience must decide whose voice they heard. The two singers exchange places for the second telling.'],
 'three-lights':['Three Lights at the Crossing',
  'In a Windholm shadow play a crossing keeper turns a kitchen ladle between three lanterns. The champion’s three magnificent seals collapse into one spoon. The musicians wait for the benches to supply a rhyme before the porter takes the road.']
};

export function publicTradition(id){
 if(!Object.hasOwn(examples,id))return;
 const [name,text]=examples[id];return {name,text};
}
const movements={
 mantle:['wrestling',240,15,'Change the lead leg through the turn of the hunt and catch the weight of the imagined cloak'],
 tracks:['footwork',180,15,'Cross the rushes with a low stride and return upright without stepping outside either path'],
 graft:['unarmed',180,12,'Carry a low guard around the empty seat and finish with a level palm']
};

// An exercise inspired by a tradition is open to a person who learned
// that account. These are optional practical interpretations. Neither
// ancestry nor simply entering the region grants the custom or a form.
const exercises={
 valedorn:['unarmed',120,12,'Lower an open guard as gently as the brimful bowl, then arrest the return palm'],
 asteria:['footwork',180,15,'Leave the last step of a square empty and recover through a different corner each time'],
 dravaryn:['footwork',180,15,'Alternate a heavy tread and a light one without giving away which foot will turn'],
 lythria:['wrestling',240,15,'Reverse a throwing entry and return to the first footprint on each side'],
 elaris:['unarmed',180,15,'Trace a guard around a missing leaf edge and close the gap with the other palm']
};
export function fightingExercises(s,fact){
 const f=s.world?.facts?.[fact],id=f?.entityId;
 if(f?.kind!=='fact'||f.discovery!=='narrative')return [];
 let choices;
 if(Object.hasOwn(peoples,id)&&fact===cultureId(id,'art')&&f.text===peoples[id].art)
  choices=[[peoples[id].name,...exercises[id]]];
 // Only the actual public description of a movement can suggest a drill.
 // An identically titled local variant may describe a different custom.
 if(fact.startsWith('fact-culture-gathering-'))for(const [key,exercise] of Object.entries(movements)){
  const [name,text]=examples[key];
  if(f.text===name+' · '+text)choices=[[name,...exercise]];
 }
 // Older campaign records identify the two courtyards together. Do not
 // import those institutions into other towns or grant a private lesson.
 if(fact==='fact-culture-depth-windholm-teacher-culture'&&s.world.entities[id]?.name==='Windholm Ward'&&
    f.text.includes('Reed-and-Stone Court')&&f.text.includes('Vermilion Step'))
  choices=[
   ['Reed-and-Stone', 'unarmed',120,12,'Return the second palm to the first mark without breaking the low stance'],
   ['Vermilion Step','footwork',180,15,'Reverse a demonstration mid-turn and land inside the same narrow circle']
  ];
 return (choices??[]).map(([name,skill,seconds,dc,cue])=>({tradition:fact,skill,seconds,dc,
  effort:skill==='wrestling'?'heavy':'moderate',description:name+' · '+cue}));
}
