// These are examples of peoples, never an individual's alignment, allegiance,
// enrolment, consent or knowledge. Regions may register original branches.
import {supernaturalForms} from './supernatural-creatures.mjs';
import {personalPaths} from './people-origins.mjs';
const profiles={
 djinn:{
  name:'Wake of the Third Wind',origin:'Djinn gather in the wind between two rift exits when a caravan has mistaken one horizon for another.',
  society:'In the sail courts of Glassreach, a pilot keeps a seat only while other crews still fly her colours.',
  custom:'A guest knots a loose ribbon to the mast. The host unties it before asking where the guest will go.',
  anchor:'wind-knot',sign:'Silk by the door pulls towards an empty corner.',need:'An open route for the trapped wind.',
  ability:'Roadfold Gust',channel:'magical',paths:['dimensional','arcane','covenant']},
 ifrit:{
  name:'Ifrit of the Clay Hearths',origin:'The heat left in Dravaryn’s abandoned war kilns sometimes takes a voice from a maker’s last breath.',
  society:'Hearth villages share a travelling fire. Some keep it for winter bread and others would return it to the armouries.',
  custom:'A potter breaks the first glazed cup and sets a shard in the threshold of every household that lent heat.',
  anchor:'kiln-heart',sign:'Unfired clay hardens around a single moving footprint.',need:'A fire that someone freely undertakes to keep.',
  ability:'White Pottery Rain',channel:'kinetic',paths:['runic','martial','arcane']},
 angel:{
  name:'Angels of the Falling Bell',origin:'A prayer that crosses a ruined divine territory can return as a winged witness carrying the sound of its answer.',
  society:'Roving choirs of witnesses keep separate rolls of temple service and debts to mortal petitioners. Their orders sometimes conflict.',
  custom:'At a hearing the youngest witness rings a cracked bell to give the last petitioner time to object.',
  anchor:'bell-feather',sign:'A bell sounds once in every nearby bowl of water.',need:'A living witness to hear an unanswered petition.',
  ability:'Daybreak Refrain',channel:'spiritual',paths:['mysticism','soul']},
 devil:{
  name:'Devils of the Red Margin',origin:'In the courts beneath Glassreach, an abandoned obligation can grow teeth and learn its creditor’s hand.',
  society:'Devil houses inherit the duty to keep bargains intelligible. A house can lose its seal for hiding a release clause.',
  custom:'Each party reads the other’s escape clause aloud before the wax warms.',
  anchor:'counterseal',sign:'A second impression appears beside an untouched seal.',need:'A counterpart willing to state the terms of the obligation.',
  ability:'Cut of the Counterseal',channel:'spiritual',paths:['runic','covenant','soul']},
 demon:{
  name:'Demons of the Split Husk',origin:'When hunger outlives its body in the rift wastes, it can build another out of cast shells and borrowed senses.',
  society:'Broods around the salt wells exchange spare senses. The keepers of the wells feud with hunters who sell those senses abroad.',
  custom:'At a feast each diner gives away the first scent of the meal. Keeping it is a declaration of famine.',
  anchor:'second-palate',sign:'The smell of supper vanishes before the steam cools.',need:'A source of sensation that leaves the donor whole.',
  ability:'Borrowed Maw',channel:'kinetic',paths:['transmutation','martial','soul']},
 ghost:{
  name:'The Uncounted Passage',origin:'A will can linger in the memory of a crossing when the ferryman’s list records a departure and no arrival.',
  society:'At the old Highmere fords, river ghosts elect a caller to match the voices on the banks. Some refuse the crossing.',
  custom:'Callers leave one beat of silence for a traveller who has forgotten their name.',
  anchor:'unanswered-name',sign:'Something on the far bank answers the wrong part of a roll call.',need:'A witness to the missing arrival.',
  ability:'Undertow of Names',channel:'spiritual',paths:['soul','arcane','covenant'],release:true,restore:true},
 undead:{
  name:'The Oathbound Dead',origin:'An oath-sigil can keep the duties of a mortal guard moving long after the guard’s death.',
  society:'The oldest vault companies count a watch by its change of guard. Some recognise the heirs of their first captains and others dispute the succession.',
  custom:'A relieving guard shows empty hands before repeating the unfinished portion of the watch.',
  anchor:'oath-sigil',sign:'A dead sentry turns to an empty relief post at each change of watch.',need:'A lawful answer to the last standing order.',
  ability:'Oathbrand',channel:'spiritual',paths:['runic','soul','mysticism'],release:true,restore:true},
 monster:{
  name:'The Many-Moulted',origin:'An unfinished change of living tissue can keep remaking the same limb after its maker leaves.',
  society:'Refuge houses around the old transmutation halls maintain gardens for incompatible appetites. Some residents choose to keep their new bodies.',
  custom:'Guests lay out tools in reach of every working limb before sitting down.',
  anchor:'growth-knot',sign:'The discarded skin grows the same crooked joint again.',need:'A stable pattern for the next moult.',
  ability:'Moult of Knives',channel:'kinetic',paths:['transmutation','runic','martial'],voice:false,release:true,restore:true},
 elemental:{
  name:'Ember Vent Elementals',origin:'Heat condenses into a mantle around a living core in Dravaryn’s volcanic seams.',
  society:'In an active basin, neighbouring mantles pass heat from vent to vent as the rock shifts.',
  custom:'A young mantle leaves a ring of cold stones where an older one can safely shed excess heat.',
  anchor:'core',sign:'The ash cools in rings around one pulse of white heat.',need:'A stable seam through which the core can vent.',
  ability:'Ember Mantle Flare',channel:'magical',paths:['arcane','covenant'],voice:false,restore:true},
 spirit:{
  name:'Kindred of the Near Places',origin:'A spirit may find a self in the repeated meeting of water, roots, memory and attention.',
  society:'At the edge of Elaris, visitors can petition the keepers of particular pools and groves. Each keeper answers for its own ground.',
  custom:'A visitor waits for the first disturbance to settle before making a second offering.',
  anchor:'essence',sign:'One detail in the landscape keeps answering the rhythm of a visitor’s movement.',need:'Space for its own nature to reassert itself.',
  ability:'Veil Echo',channel:'spiritual',paths:['covenant','soul','arcane'],restore:true}
};
for(const [kind,p] of Object.entries(profiles)){
 p.kind=kind;p.voice??=true;p.release??=false;p.restore??=false;
 Object.freeze(p.paths);Object.freeze(p);
}
export const otherworldOrigins=Object.freeze(profiles);
const known={'species-cinderwake-elemental':'elemental','species-veilshade-spirit-beast':'spirit','species-oathgrave-revenant':'undead'};
const text=['name','origin','society','custom','anchor','sign','need','ability'];
const flags=['voice','release','restore'];
const fields=[...text,...flags,'kind','paths','channel'];
export function validOtherworldProfile(p){
 return !!p&&typeof p==='object'&&!Array.isArray(p)&&Object.keys(p).every(k=>fields.includes(k))&&
  typeof p.kind==='string'&&Object.hasOwn(profiles,p.kind)&&flags.every(k=>typeof p[k]==='boolean')&&
  text.every(k=>typeof p[k]==='string'&&p[k].trim().length&&p[k].length<=600)&&
  ['kinetic','magical','spiritual'].includes(p.channel)&&Array.isArray(p.paths)&&p.paths.length>0&&p.paths.length<=3&&
  p.paths.every(k=>personalPaths.includes(k))&&new Set(p.paths).size===p.paths.length;
}
export function validOtherworldSpecies(species,d){
 if(!Object.hasOwn(d,'otherworld'))return true;
 const p=d.otherworld;
 return !Object.hasOwn(known,species)&&!['plant','frontier-producer'].includes(d.family)&&validOtherworldProfile(p)&&
  (!d.naturalAbility||p.ability===d.naturalAbility.name&&p.channel===d.naturalAbility.channel);
}
export function otherworldOrigin(s,id){
 const a=s.actors?.[id],species=a?.wildlife?.species,spirit=s.spirits?.[id];
 if(!a?.living)return;
 const registered=s.wildSpecies?.[species]?.otherworld;
 const origin=registered??(Object.hasOwn(known,species)?profiles[known[species]]:spirit?profiles.spirit:undefined);
 if(!origin)return;
 const profile={...origin,paths:[...origin.paths],individual:a.living.name};
 const form=s.biologicalForms?.[id]?.form;
 const active=supernaturalForms[form]??s.wildSpecies?.[species]?.evolutionForms?.[form];
 if(active?.species===species&&active?.ability){
  profile.ability=active.ability.name;
  profile.channel=active.ability.channel;
 }
 if(spirit){
  // A living Covenant spirit keeps its own attained methods. It has no
  // implied Veilshade attack, refuge, pact or allegiance.
  profile.name=a.living.name;
  profile.anchor=spirit.nature;
  profile.ability=s.covenant?.[id]?.spiritForm?.form??'Independent presence';
  profile.nature=spirit.nature;profile.axis=spirit.axis;
  const fact=s.world?.facts?.[spirit.fact];
  if(fact?.text)profile.origin=fact.text;
 }
 const vow='fact-'+id+'-loyalty',f=s.world?.facts?.[vow];
 if(f?.entityId==='person-'+id&&a.knowledge?.includes(vow))profile.loyalty=f.text;
 return profile;
}
