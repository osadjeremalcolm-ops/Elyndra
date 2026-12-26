// Possibilities for a GM, never assertions about a particular person's
// upbringing, memories, opinions, political ties or accomplishments.
export const personalPaths=Object.freeze(['martial','soul','arcane','runic','dimensional','transmutation','covenant','mysticism']);
const profiles={
 human:{
  origin:'Adaptable mortal communities. People carry their crafts and customs between climates, without a universal specialty.',
  ways:{dress:'In Highmere a cut cuff keeps the river silt off a ferryman’s sleeves. A court embroiderer can pick out the same cut in silver.',
   shelter:'Flood marks on the doors of river houses often outlast the family that cut them.',
   table:'A household’s means and the local market decide whether barley comes plain, fried crisp, or sweetened for guests.',
   arts:'The same crossing song can set a rowing pace or open a comedy in Windholm.'}},
 dwarf:{
  gift:{name:'Deepstone Brace',effect:'ward',evolution:'Mountain Mantle',route:'study'},
  origin:'Long-lived and resilient, with sight suited to dim spaces. Some Stonecourt families have a highland climbing lineage.',
  ways:{shelter:'An Asterian surveyor might leave one rough face on a dressed lintel, so the next owner can read the grain.',
   arts:'The angle of a workshop chime can mark where the ridge winds were strongest that year.'}},
 halfling:{
  gift:{name:'Measure by Ear',effect:'insight',evolution:'True Measure',route:'study'},
  origin:'Compact people with a variety of local adaptations, including river-crossing skills in some marsh families.',
  ways:{table:'Orchard Row households can settle a quarrel over measures by baking both shares in the same oven.',
   arts:'Children make the names of apple varieties into counting songs that double as a market calendar.'}},
 goblin:{
  gift:{name:'Lantern Sense',effect:'insight',evolution:'Night Reader',route:'study'},
  origin:'Compact people with low-light sight. The service passages of Lantern Quay reward both traits, given knowledge of the way.',
  ways:{dress:'Dock teams may sew bright glass inside a cuff so a raised arm doubles as a small signal light.',
   shelter:'Two thresholds at different heights can give a household a route home at either tide.'}},
 dragonkin:{
  gift:{name:'Tideglass Scales',effect:'ward',evolution:'Stillwater Mantle',route:'study'},
  origin:'Resilient, long-lived mortals. Ancestry conveys no authority over wild dragons.',
  ways:{arts:'A tide reader of the Breakwater Courtyards might cut the storm lines of a whole season into a single shell.',
   shelter:'In Tidehaven, a low inner roof can keep the rain from a neighbour’s chart while leaving the horizon clear.'}},
 elf:{
  gift:{name:'Rootsong',effect:'resonance',evolution:'High Elf',route:'grove'},
  names:['Fey'],origin:'Long-lived people with a deep sensitivity to living systems. The groves of Elaris offer several competing accounts of their oldest sanctuaries.',
  affinities:['arcane','covenant'],
  ways:{dress:'A silver leaf threaded on live silk turns with the wearer, showing a different face of the cloth at every step.',
   shelter:'A grove may train roots into stairs over generations. Disputes about pruning can be disputes about public access.',
   table:'In Moonbough, a host can serve shoots in a spiral that marks the orchard where each was gathered.',
   arts:'Silvergrove bow dances follow the wind through the canopy. Some teachers refuse to bind a beast even for its protection.'},
  expressions:{martial:'Move through a bow stance without snapping a hanging shoot.',
   arcane:'Separate the light a leaf reflects from the light that feeds it.',
   soul:'Hold one sense of self amid a grove full of waking minds.',
   runic:'Keep a glyph open as the living bark grows around it.',
   dimensional:'Trace a viable crossing between two changing crowns.',
   transmutation:'Study where a graft takes and where the host rejects it.',
   covenant:'Learn which invitation a grove spirit is free to decline.',
   mysticism:'Distinguish the shrine’s consecration from the life already present at its roots.'},
  horizon:'High Elf. Age and hard-won wisdom can deepen communion into direct influence over nature. A long life alone proves neither.'},
 orc:{
  gift:{name:'Asura’s Wrath',effect:'might',evolution:'Asura',route:'warband'},
  names:['Ogre'],origin:'Dense frame and resilient hide. The compact with Darijjk during the old war with the elves is remembered as the source of Asura’s Wrath.',
  affinities:['martial','transmutation'],
  ways:{dress:'A hide worn with the scar outside tells a hunting story. Ask who made the kill before praising the wearer.',
   shelter:'The lashings of a travelling warband’s hall can become a signal tower. Settled companies keep the same knots on stone gates.',
   table:'The first cut may go to the scout who found the trail. Ironwatch cooks have their own ideas about the custom.',
   arts:'An unarmed challenge can recite the history of a warband. Whether the last movement offers peace is a living political argument.'},
  horizon:'Asura. Experience, command of Wrath and leadership of a real following matter. A feud with an elf or membership in a warband is never automatic.'},
 builder:{
  gift:{name:'Living Inscription',effect:'resonance',evolution:'Walking Archive',route:'study'},
  names:['Construct'],origin:'A self-aware runic body descended from the work of an ancient rune master. Only Runic power can be cultivated. Any discipline can be studied as knowledge.',
  paths:['runic'],affinities:['runic'],sustenance:'self-sustaining',
  ways:{dress:'A visitor’s cut of coat can be explored by rewriting the lines of a shell.',
   shelter:'A reading room can travel to the reader, carrying the cases it drew from a moving library.',
   table:'A table may hold samples or a guest’s supper. A Builder needs no meal.',
   arts:'Researchers can preserve a dancer’s steps as changing geometry. The Glitch is a hostile sect, never an assumption of allegiance.'},
  expressions:{runic:'Translate the sequence that moves a shelf into a safe inscription on a separate plate.'}},
 beastfolk:{
  gift:{name:'Echo of Form',effect:'might'},
  origin:'Personification transforms a powerful beast into a largely humanoid person. Original gifts and a beast evolution path can coexist with personal disciplines.',
  ways:{dress:'A sleeve can open around a ridge of jade scales. The same tailor might fit a tail slit or leave a mane uncovered.',
   shelter:'A person may keep the sight lines of a former den even in a rented room.',
   table:'Shared meals often reflect the present household. An animal resemblance does not establish a diet.',
   arts:'A river dance may carry a remembered current or simply be a dance learned from a neighbour.'},
  expressions:{
   martial:'In a Reedwalk drill, turn a change of guard into a swimming stroke. Break the surface without a splash.',
   arcane:'Draw the same small light twice, once at eye height and once at the height of the old gaze.',
   soul:'Follow a remembered footfall until it belongs to the same self as the hand on the ground.',
   runic:'Leave room in a sleeve pattern for a change of girth. A line that closes too soon catches the moving arm.',
   dimensional:'Measure a familiar threshold from both postures before trusting it as a crossing.',
   transmutation:'Distinguish the shape that comes back of its own accord from a change that needs living material.',
   covenant:'Give the second call to a willing partner. Let the silence stand if there is no answer.',
   mysticism:'At an Elaris shrine, offer a vow that can still be kept in the old shape.'},
  horizon:'Beastification restores physical expression for a time. A familiar custom can steady the first rush. Use earned control and the present body.'}
};
export const seedProfile=()=>({name:'Demigod',origin:'A Divine Seed carried by a person or beast. The giver, gift and bond belong to the bearer’s history, independently of ancestry.',
 horizon:'Divine influence, revocation and backlash are consequential events. A seed never authorises the GM to speak for the player.'});
export const originExample=id=>Object.hasOwn(profiles,id)?structuredClone(profiles[id]):undefined;
const record=x=>x!==null&&typeof x==='object'&&!Array.isArray(x);
const phrase=x=>typeof x==='string'&&x.trim().length>0;
const phrases=x=>Array.isArray(x)&&x.length>0&&x.every(phrase)&&new Set(x).size===x.length;
const fields=(x,keys)=>record(x)&&Object.entries(x).every(([k,v])=>keys.includes(k)&&phrase(v));
// Authors choose an effect and a way to earn mastery. Prices, actual
// evidence, windows and strength stay with the engine.
function validGift(g){
 return record(g)&&Object.keys(g).every(k=>['name','effect','evolution','route'].includes(k))&&
  phrase(g.name)&&g.name.length<=80&&['might','resonance','ward','insight'].includes(g.effect)&&
  (!Object.hasOwn(g,'route')&&!Object.hasOwn(g,'evolution')||
   ['grove','warband','study'].includes(g.route)&&phrase(g.evolution)&&g.evolution.length<=80);
}
export function validPeople(p){
 if(!record(p)||!phrase(p.origin)||!Object.keys(p).every(k=>['origin','names','paths','affinities','sustenance','ways','horizon','expressions','gift'].includes(k)))return false;
 const paths=p.paths??personalPaths;
 return (!Object.hasOwn(p,'gift')||validGift(p.gift))&&
  (!Object.hasOwn(p,'names')||phrases(p.names))&&
  (!Object.hasOwn(p,'paths')||phrases(p.paths)&&p.paths.every(k=>personalPaths.includes(k)))&&
  (!Object.hasOwn(p,'affinities')||phrases(p.affinities)&&p.affinities.every(k=>paths.includes(k)))&&
  (!Object.hasOwn(p,'sustenance')||['food','self-sustaining'].includes(p.sustenance))&&
  (!Object.hasOwn(p,'ways')||fields(p.ways,['dress','shelter','table','arts']))&&
  (!Object.hasOwn(p,'expressions')||fields(p.expressions,paths))&&
  (!Object.hasOwn(p,'horizon')||phrase(p.horizon));
}

// An actual bond is an accepted transaction with a living patron. No
// ancestry, faith, shrine membership or ordinary blessing implies one.
export function divineSeed(s,actor){
 if(!s.divineSeeds||!s.actors[actor]?.living?.health.hp||s.lifecycles?.[actor]?.death)return;
 for(const [offer,status] of Object.entries(s.divineSeeds)){
  if(status!=='accepted')continue;
  const {recipient,patron,site}=s.targets[offer].patronage;
  if(recipient===actor&&s.patronages[patron].status==='recognised'&&s.actors[patron]?.living?.health.hp&&!s.lifecycles?.[patron]?.death)
   return {offer,patron,site};
 }
}
