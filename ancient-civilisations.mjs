// GM catalogue of attested remains and local readings. A scholar can teach
// the history of a distant empire without its frontier ever reaching here.
// The actual dig, its guardian, language checks, stock and practice gates
// remain with the original targets.
import {createHash} from 'node:crypto';
import {ruinExpeditions} from './starting-world-archaeology.mjs';
import {openTerritory} from './homeland-registry.mjs';
import {regionAt} from './world-scope.mjs';
import {frontierMotif} from './frontier-customs.mjs';

const empire='first-empire',astral='astral-civilisation',iron='iron-kings',
 serpent='serpent-dynasty',dragons='first-dragons',roots='rootbound-unknown';
const canon=[
 [empire,'The First Empire','Great works of magical infrastructure connected distant communities.',
  'Whose labour kept a waterway open after its builders had gone?'],
 [astral,'The Astral Civilization','Astral practitioners mastered dimensional magic.',
  'Which measurements describe the sky and which describe a passage?'],
 [iron,'The Iron Kings','The Iron Kings fashioned legendary constructs.',
  'When a workshop closed, who could answer for a construct that survived it?'],
 [serpent,'The Serpent Dynasty','The dynasty practised forbidden Soul arts.',
  'Which voices in a deposition belong to the witness and which to the court?'],
 [dragons,'The First Dragons','The First Dragons predate recorded human civilisation.',
  'How could a human chronicle date an event older than its own earliest witness?']
];
const associations={valedorn:empire,asteria:astral,dravaryn:iron,lythria:empire,elaris:roots};
const venues=new Set(['city','village','settlement','town','port','estate','academy','community']);
const own=(o,k)=>!!o&&Object.hasOwn(o,k);
const short=k=>createHash('sha256').update(k).digest('hex').slice(0,24);
const identity=k=>/^[a-z][a-z0-9-]{0,40}$/.test(k)?k:'site-'+short(k);
const resolved=(s,k,site)=>{
 const f=s.world.facts?.[k];
 return f?.kind==='fact'&&f.discovery==='resolved'&&f.entityId===site;
};
function produces(s,k,site,required,result){
 const t=s.targets?.[k],c=t?.context;
 return t?.location===site&&!t.secret&&c?.requiresKnowledge?.includes(required)&&c.successFacts?.includes(result);
}
// These are source identities. A spent target remains evidence of how a
// source was produced. Merely knowing a ruin's location is never a finding.
export function ancientTraces(s){
 const rows=[],e=s.world?.entities;
 if(!e)return rows;
 for(const [region] of ruinExpeditions){
  const ruin=region+'-ruin',chamber=ruin+'-chamber',capital=region+'-capital',stem='fact-'+chamber;
  const access=stem+'-access',evidence=stem+'-evidence',analysis=stem+'-interpretation';
  if(e[ruin]?.kind!=='ruin'||e[chamber]?.kind!=='ruin-chamber'||!resolved(s,access,chamber)||
     !resolved(s,evidence,chamber))continue;
  const issued=(suffix,site,need,result)=>['a','archaeologist-'+region].some(who=>
   produces(s,ruin+'-'+who+'-'+suffix,site,need,result));
  if(!issued('record',chamber,access,evidence))continue;
  const legacy=associations[region],name=e[chamber].name;
  rows.push({id:region+'-field-notes',site:chamber,fact:evidence,title:name+' · Field notes',legacy,kind:'ruin'});
  if(e[capital]&&resolved(s,analysis,chamber)&&issued('interpret',capital,evidence,analysis))
   rows.push({id:region+'-interpretation',site:capital,fact:analysis,title:name+' · Interpretation',legacy,kind:'legacy'});
 }
 const translation='fact-old-imperial-translation';
 if(e['valedorn-capital']&&resolved(s,translation,'valedorn-academy')&&
  produces(s,'translate-old-imperial-inscription','valedorn-capital','fact-old-imperial-inscription',translation))
  rows.push({id:'old-imperial-translation',site:'valedorn-capital',fact:translation,
   title:'Old Imperial waterway · Translation',legacy:empire,kind:'legacy'});
 for(const [source,v] of Object.entries(e)){
  const physical=v.kind==='ruin'&&source.startsWith('era-polity-')&&source.includes('-rem-');
  if(!physical&&!(v.kind==='archive'&&source.startsWith('origin-')))continue;
  const info='fact-'+source,fact=info+'-finding',survey=source+'-survey',t=s.targets?.[survey];
  const site=physical?source:t?.location;
  if(!site||!e[site]||!t?.context?.sharedSurvey||s.world.facts?.[info]?.entityId!==source)continue;
  if(resolved(s,fact,source)&&produces(s,survey,site,info,fact))
   rows.push({id:identity(source)+'-finding',site,fact,title:v.name+' · Survey',survey,legacy:identity(source),kind:'remnant'});
 }
 return rows;
}

// These readings are independent public works, not transcriptions of
// concealed evidence. An uncertain attribution stays a belief.
const fixed={
 'valedorn-capital':[empire,'highmere-water-gauge','The water gauge',
  'In Highmere an open trough runs beside a model of a First Empire aqueduct. Children take turns being the keeper upstream. A quick lift of the gate fills the first basin and leaves three families downstream waiting for their share.'],
 'valedorn-academy':[empire,'imperial-level','A bridge for water',
  'A Highmere model of an imperial conduit has a high arch at the deepest point of the valley. Its water runs along the top. The pupils have to keep the fall of the channel almost imperceptible while the height of the piers changes beneath it.'],
 'asteria-capital':[astral,'luminspire-shade','The shadow on the square',
  'In a public lesson on the Astral Civilization, a mason steps onto a chalk arc each time a tower shadow touches a mark. By midday a whole class stands in a curve. Each pupil knows one instant of the day. Together they can read the instrument.'],
 'asteria-academy':[astral,'astral-second-sky','Two skies on one sheet',
  'An Astral exercise at Luminspire begins with two drawings of the same sky, made a road apart. The students turn the drawings until the stars agree. The remaining gap between the horizons is where the survey begins.'],
 'dravaryn-capital':[iron,'ironwatch-empty-palm','An empty palm',
  'For the Iron Kings lesson a smith closes a model hand round a cup. A child can make the fingers grip by pulling a cord. To set the cup down intact takes a different arrangement of tendons. The ironworkers pass the hand along with its palm open.'],
 'dravaryn-academy':[iron,'ironwatch-last-order','The last order',
  'At Ironwatch an exercise about the Iron Kings puts the commander on one side of a screen and the bridge keeper on the other. The keeper has to act on the last instruction received. Midway through the lesson the river changes course.'],
 'lythria-capital':[empire,'tidehaven-low-stair','The low stair',
  'In Tidehaven a model of an imperial landing has two stairways. The class puts a strip of blue silk at high water, then at low water. The lowest steps are worn smooth at the hour when the merchants above had already shut their doors.'],
 'lythria-academy':[astral,'lythria-sounding-line','A sky beneath the keel',
  'Navigation students compare an Astral sky diagram with its reflection in a basin. One student turns the basin. Another keeps the chart still. A wet thumb on the rim is the only mark that follows the vessel.'],
 'elaris-capital':[dragons,'silvergrove-first-shadow','The first shadow',
  'In Silvergrove a reader begins the history of the First Dragons by rolling the human annals closed. At the far end of the table she sets a single scale carved from bark. The space between the two is left for years the annals cannot count.'],
 'elaris-academy':[serpent,'grove-witness','The witness and the echo',
  'In a Silvergrove lesson on the forbidden Soul arts of the Serpent Dynasty, one pupil recounts a dream. Three others copy a single account of it. The archivist ties the copies together with one thread to show how many independent witnesses the room contains.'],
 'glassreach-haven':[astral,'glassreach-two-horizons','The horizon at home',
  'At Glassreach Haven the quartz readers compare an Astral orientation diagram with a local survey. They pin the first sheet to the edge of the table and turn the second towards the ridge. The lesson ends with a map of the basin that can still be used when the rift closes.']
};
const windholm={
 'era-polity-capital':[empire,'windholm-water-steps','The steps below the water',
  'In Windholm Ward the copyists tell a First Empire lesson with three bowls on the steps. A fine silver channel carries water down to the last one. Each pupil receives enough silver to mend a single joint. Before choosing, they have to ask the households below where the water stopped.'],
 'era-polity-village':[empire,'stoneridge-ford-line','The ford beneath the arch',
  'At Stoneridge Crossing the ford readers lay an imperial water bridge out in river stones. When the current changes, they mark the path of the person who must carry a replacement stone to the middle pier. That path is the first line on their copy of the plan.'],
 'era-polity-trad-lattice':[astral,'lattice-moving-frame','The moving frame',
  'Surveyors at the Open Lattice compare a traveller’s sketch with an Astral frame. The stars agree at the first stop. At the second, the rim of the frame clips the moon. The reader must decide which observation needs a new point of reference.'],
 'era-polity-trad-living':[serpent,'living-two-signatures','Two signatures',
  'In a lesson on the Serpent Dynasty the Living Architecture Fellowship sets two consent leaves side by side. Both carry the same hand. Only one records what the patient was told before the procedure. The healers leave space for the patient to speak again.']
};
const terrain={
 'Silver Cuff':[empire,'The high-water sleeve','A braided cuff marks the height of a flood on an imperial waterway model. The ferry hands ask who wrote down the lower line where the last boat could still land.'],
 'Blue Seat':[empire,'The empty seat','Boat crews leave one place empty in a class on imperial crossings. Its occupant is the person clearing silt out of the channel while the lesson takes place.'],
 'Last Frond':[dragons,'The last fern','In a reading about the First Dragons, an herbalist puts down a green fern and a stone bearing a fern print. The two leaves look alike. Only one can tell this year’s weather.'],
 'Bark Rubbing':[dragons,'The older leaf','A reader places a charcoal print of a fern between the first and last leaves of a chronicle. The First Dragons belong before the first leaf. The date of the print remains to be established.'],
 'Borrowed Rain':[iron,'The shelter hinge','At a lesson on the Iron Kings a caravan driver lends a broken awning hinge. The smith fits a new pin. The driver then asks who could have made the repair on the far side of the pass.'],
 'Mended Road':[iron,'The repair seam','Caravan families teach an Iron Kings lesson by stitching a repair into a curtain. The cloth has outlasted three sets of stitches. The group argues which maker to name on the tally.'],
 'Storm Glass':[astral,'The weather glass','Fisher families thread a bead beside every Astral star mark they could see through a storm. A blank place in the line might mean cloud, a lost watch or a night spent ashore.'],
 'Table Tide':[astral,'The turning table','Tide watchers put a star diagram from an Astral lesson beside their landing board. The night sky turns once while the water changes direction several times. A single mark on either board leaves the hour uncertain.']
};
// A satellite and its school know the same custom as the town. A reader
// crossing the frontier hears different witnesses to its history.
const responses={
 'Silver Cuff':[
  ['A porter’s cuff','A grain porter ties an imperial gauge line low on the wrist. The freight ledger counts only sacks delivered dry. The list of arrivals is longer.'],
  ['The bent arm','Students compare a First Empire ferry gauge with the silver threads on three sleeves. The threads agree once all three wearers straighten their arms.']
 ],
 'Blue Seat':[
  ['The dredger’s wage','A blue mark on an imperial ferry list honours the dredger who kept the channel clear. Young hands look for the same name on the pay roll.'],
  ['One place short','A school model of an imperial ferry has room for a dozen. The first eleven places have fares written beside them. Who kept the twelfth seat free?']
 ],
 'Last Frond':[
  ['The wreath maker’s hand','In a lesson about the First Dragons a grower puts a wreath beside a fern print. The wreath preserves what the maker chose to gather.'],
  ['Stone and stem','In a lesson on dating the First Dragons, pupils set the season of a fern cutting beside the date of a fern print’s discovery. Both dates fit the register. The age of the stone remains open.']
 ],
 'Bark Rubbing':[
  ['The rubbed edge','A gatherer smears one edge of a bark print in a lesson on the First Dragons. A reader has to reconstruct which marks were lost on purpose.'],
  ['Two copies of one leaf','In a lesson on evidence for the First Dragons, pupils take two rubbings from opposite ends of a fallen trunk. The whorls look unrelated until someone lays the edges together.']
 ],
 'Borrowed Rain':[
  ['Keeping the pass quiet','At a reading about the Iron Kings a night porter unties an awning fringe. The demonstration of an old hinge has to wait until the sleepers wake.'],
  ['Three repairs','In a study of workshops under the Iron Kings, the school hangs three awning pins from a model frame. Each fits the same hole. The class has to tell a workshop standard from the work of one smith.']
 ],
 'Mended Road':[
  ['The seamstress’s verse','In a shadow play on the Iron Kings the children patch a gap in the road. The next verse belongs to the family that showed the caravan a way home.'],
  ['The missing ridge','The class studying the Iron Kings copies a route from the patches on a caravan screen. A guide turns it over and shows where a much older road runs under the stitches.']
 ],
 'Storm Glass':[
  ['The repair crew’s beads','At a reading of an Astral watch list a repair crew sets a bead beside each name on the shore roll. Some hands stood watch on land.'],
  ['The missing night','An Astral survey teacher draws the same stars on two storm charts and covers one in a cloth. Pupils must say which observations could have been made from beneath the cloud.']
 ],
 'Table Tide':[
  ['The clay cup','In a lesson on the Astral calendar a young drummer taps the landing beat on a cup. An older fisher supplies the pause that the dance leaves out.'],
  ['The second landing','A class studying Astral timekeeping compares a boat log with a drum score. A second boat landed between two strokes. Its name appears only in the log.']
 ]
};
const realmLessons={
 'luminous-forest':['The shaded folio','Readers lay a leaf over a page in the glow of the forest. The newer ink fades from sight. Older pressure marks remain visible in the fibres when a reader tilts the page.'],
 'twilight-caverns':['A pace between echoes','The keepers clap once at the mouth of a gallery. Two echoes reach the class. The old route song counts the interval between them as part of a journey.'],
 'dense-matter':['The weight on the shelf','A survey class copies a weight from a visitor’s table beside the local measure. Before an old load list can be read here, both columns need their own standard.']
};
function localReading(s,site,e){
 if(own(fixed,site))return fixed[site];
 if(own(windholm,site)&&s.world.entities['era-polity']?.name==='Windholm Lineage Confederacy')return windholm[site];
 const region=regionAt(s,site),world=s.worldScopes?.[region]?.parent,realm=s.worldScopes?.[world]?.parent;
 const profile=s.worldScopes?.[realm]?.realmProfile;
 if(profile&&realm!=='elyndra-realm'){
  const [title,body]=realmLessons[profile.category]??['The two calendars','Readers place the old local tally beside a visitor’s calendar. The tally counts harvests between crossings. The calendar counts the days spent on the far shore.'];
  return [identity(realm),'realm-'+short(site),title,e.name+' · '+body];
 }
 const frontier=/^(seeded-frontier-\d+)-(town|satellite|school)$/.exec(site);
 if(frontier){
  const motif=frontierMotif(s,frontier[1])?.name,row=terrain[motif];
  if(row){
   const [title,body]=frontier[2]==='town'?row.slice(1):responses[motif][frontier[2]==='school'?1:0];
   return [row[0],identity(site),title,e.name+' · '+body];
  }
 }
 const regionId=region??e.links?.find(l=>l.kind==='entity'&&s.world.entities[l.id]?.kind==='region')?.id;
 const opening=regionId&&s.world.facts?.['fact-era-history-'+regionId];
 if(opening?.kind==='fact'&&opening.discovery==='narrative'&&opening.entityId==='era-history-'+regionId)
  return [identity(regionId),'opening-'+short(site),'Before the first entry',
   e.name+' keeps a local reckoning. A reader sets the first dated page beside a blank one and asks which traces a household might have left before any keeper began the register.'];
}
export function ancientVoices(s,site){
 const e=s.world?.entities?.[site];
 if(!e||!venues.has(e.kind)||s.civilianSettlements?.[site]?.location&&s.civilianSettlements[site].location!==site||
    !openTerritory(s,site))return [];
 const rows=[];
 function add([legacy,id,title,text],extra={}){
  rows.push({id,site,title,legacy,text,kind:canon.some(([k])=>k===legacy)?'legacy':'remnant',...extra});
 }
 const reading=localReading(s,site,e);
 if(reading)add(reading);
 if(reading===windholm['era-polity-capital'])
  add([serpent,'windholm-echo-leaf','The echo leaf',
   'The copying guild tells a story of a Serpent Dynasty scribe who heard his own testimony read back in his grandmother’s voice. The oldest surviving version gives the scribe a different name in every verse.'],{belief:true});
 if(site==='elaris-capital'&&s.world.entities['elaris-ruin']?.kind==='ruin')
  add([roots,'silvergrove-root-song','A root through the door',
   'Some singers put the First Dragons at the Rootbound Vault. The verse is younger than the song around it. Grove readers leave the name of the builder open.'],{belief:true});
 return rows;
}

// GM index. Physical sites stay separate from the places where a history
// is studied. Accounts refer to their original facts and keep their gates.
export function ancientCivilisations(s){
 const records=new Map(),entities=s.world?.entities??{},facts=s.world?.facts??{};
 function register(id,name,summary,question,kind='civilisation'){
  const record={id,legacy:id,name,summary,question,kind,sites:[],traces:[],readings:[]};
  records.set(id,record);
  return record;
 }
 for(const row of canon)register(...row);
 for(const [region,id] of Object.entries(associations)){
  const site=region+'-ruin',ruin=entities[site];
  if(ruin?.kind!=='ruin')continue;
  if(id===roots)register(roots,'Unknown builders of the Rootbound Vault',ruin.summary,
   'Which traditions can be dated independently of the roots?','unknown');
  records.get(id).sites.push(site);
 }
 for(const t of ancientTraces(s)){
  if(t.kind==='remnant'){
   const e=entities[facts[t.fact].entityId];
   const r=register(t.legacy,e.name,e.summary,'What can a surviving trace establish about the community that made it?','remnant');
   const guardian=Object.entries(s.creatureTerritories??{}).find(([,v])=>v.location===t.site&&v.survey===t.survey);
   if(guardian)r.guardian=guardian[0];
  }
  const record=records.get(t.legacy);
  if(t.kind!=='legacy')record.sites.push(t.site);
  record.traces.push(t);
 }
 for(const [site,e] of Object.entries(entities)){
  if(e.kind==='archive'&&site.startsWith('origin-')&&!/-reception-\d+$/.test(site)){
   const account='fact-'+site+'-account',a=facts[account],id=identity(site);
   if(a?.entityId===site&&a.discovery==='narrative'){
    const r=records.get(id)??register(id,e.name,e.summary,'Who preserved the earliest account?','origin');
    Object.assign(r,{account,accountKind:a.kind});
   }
  }
  if(e.kind==='archive'&&site.startsWith('era-transition-')){
   const source='fact-'+site,shared=facts[source],successors=[];
   if(shared?.entityId!==site||shared.kind!=='fact'||shared.discovery!=='narrative')continue;
   for(const link of e.links??[]){
    const polity=link.id;
    if(link.kind!=='entity'||!polity.startsWith('era-polity-')||entities[polity]?.kind!=='kingdom')continue;
    const account=source+'-'+polity.slice('era-polity-'.length),f=facts[account];
    if(f?.entityId===polity&&f.kind==='fact'&&f.discovery==='narrative')successors.push({polity,account});
   }
   if(successors.length>=2){
    const r=register(site,e.name,e.summary,'Where do the successors disagree about their shared past?','predecessor');
    Object.assign(r,{source,successors});
   }
  }
  if(!venues.has(e.kind))continue;
  for(const v of ancientVoices(s,site)){
   if(v.legacy===roots&&!records.has(roots))continue;
   const r=records.get(v.legacy)??register(v.legacy,e.name+' · Local tradition',
    'A local historical practice survives in public teaching.',
    'How far back can the local record be compared with an independent one?','tradition');
   r.readings.push({site,id:v.id,belief:!!v.belief});
  }
 }
 return [...records.values()];
}
