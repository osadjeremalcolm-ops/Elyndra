// Earlier lives of particular people in the continental setting. A new
// officeholder or a different member of a species inherits none of this.
import {establishedLives} from './established-lives.mjs';
import {restrictedTitle} from './families.mjs';
import {nativeAttainments} from './ancestry-evidence.mjs';

export function continentalBeasts(s){
 const facts={},beastHistory={};
 const histories=[
  ['dragon-veyrath',4,'pursuit',null,'Veyrath learned to follow the aurora across the high passes, turning a long pursuit into a single diving breath. Splitting a shelf of blue ice without burying the roost below it took far longer to master than breaking the shelf. The dragon still prefers to turn an intruder away from the nest before striking.'],
  ['treant-ithral',3,'shelter','ancient-grovekeeper','Ithral grew a second ring of roots under the old flood channels. Through the tremors of the submerged wood the grovekeeper learnt to keep the canopy alive even when a bank sheared away. A sound root bed matters more to Ithral than pursuit of a fleeing woodcutter.'],
  ['leviathan-nhalor',4,'shelter','worldtide-leviathan','Nhalor carries the pressure of the deep trench up through the shallows in a chamber behind the heart. The leviathan learnt to hold the returning tide against the reef, drawing it back through a single break in the rock. The beat of the surf matters more to this hunter than a clear sight of its prey.'],
  ['wildlife-ashglass',2,'shelter','monolith-basilisk','Deep seams of ore have grown through the basilisk’s cheek plates. It learnt to keep its mineral core still while bringing both eyes to bear. Breaking sight along a wet ledge costs it the advantage of that long gaze.'],
  ['wildlife-redspire',2,'pursuit','dreadspine-manticore','The Redspire hunter learnt to keep the venom in its tail stable through a folded dive. It can drive a spine between the plates of a cliff crab before spreading its wings. Close stone overhead denies it the turn it prefers.']
 ];
 for(const [id,band,branch,form,text] of histories){
  const actor=s.actors[id];
  if(!actor||s.beastAscents?.[id]||s.biologicalForms?.[id]||s.evolvedAbilities?.[id]||s.creatureBreaths?.[id])continue;
  const fact='fact-range-training-'+id;
  facts[fact]={entityId:'person-'+id,kind:'fact',discovery:'narrative',text};
  beastHistory[id]={fact,band,branch,...(form?{form}:{})};
 }
 return Object.keys(facts).length?{facts,beastHistory}:undefined;
}
const trade=(cp,mastery)=>({begin:true,cp,mastery,skills:Object.keys(mastery)});
const post=(text,specialties,career,path,years,name,appearance,focus)=>({text,specialties,career,
 ...(path?{training:{path,years,expression:[name,appearance],...(focus?{focus}:{})}}:{})});
export function continentalLives(s){
 const officials={
  'valedorn-ruler':post('Maerith knows where the river cuts into the towpath. She learned to audit a crossing by counting the horses still eating on the bank at dusk. A convincing pilot can lead her to overlook the ferryman who hired him.',
   ['investigation','recall','leadership','negotiation'],{commerce:trade(25,{accounting:72})}),
  'asteria-ruler':post('Theron reads the tolerances on a focusing tower before looking at its promised output. He has the patience to find a fault in a plan and little patience with a council that wants to start over.',
   ['magical-theory','investigation','concentration'],{scholarship:trade(37,{research:76})}),
  'dravaryn-ruler':post('Ragna learnt winter supply from the men who drove the last wagons over the pass. She asks what the pack animals ate before deciding how far a company could travel.',
   ['tactics','insight','intimidation','endurance'],{'civil-service':trade(35,{relief:75})}),
  'lythria-ruler':post('Cassian studied the shore beacons in a pilot’s workshop for six seasons. His own inscription separates the marks on cloudy glass. A merchant able to read it as quickly as he does has his undivided attention.',
   ['negotiation','observation','persuasion','deception'],{commerce:trade(40,{accounting:79}),'workshop-service':trade(26,{inspection:69})},
   'runic',6,'Lantern Beneath the Salt','A fine line of light follows the water mark.','material-resonance'),
  'elaris-ruler':post('Aeriel spent fourteen years practising a single difficult exercise at the grove edge. Follow one living presence among the voices of the canopy and let it go without disturbing the next. She finds this much harder when someone beside her is in pain.',
   ['perception','concentration','insight','persuasion'],{'civil-service':trade(28,{relief:68})},
   'soul',14,'One Leaf at Dusk','A single leaf floats against the fall of the others.'),
  'spirit-veilshade':post('Sileth learned to distinguish a living voice from a perfect echo by following the small hesitation between breath and sound. The shade has spent decades turning the exercise inward, letting its own call return through two shadows. A crowd speaking in unison can still draw it away from the ford.',
   ['perception','resistance','stealth','concentration'],{},'soul',38,'The Voice Behind the Veil','Two overlapping shadows pull apart at the first returning note.','resonance-control'),
  'guild-warriors-leader':post('Tomas drilled as the rear guard of a company that marched behind baggage carts. He learnt to plant a foot in a moving wheel rut and turn a charging opponent across it. In an open ring he is prone to giving ground too early.',
   ['footwork','wrestling','leadership','tactics'],{'field-service':trade(34,{patrol:74})},'martial',15,'The Last Axle','A wheel of dark spokes turns half a span with every shift of weight.'),
  'guild-adventurers-leader':post('Mara surveyed crossings with a loaded frame on her back. She practised the drop from wet stone onto a moving raft until she could steady the load with one foot still in the air. She hates making the jump blind.',
   ['balance','tracking','survival','observation'],{adventuring:trade(41,{fieldcraft:82,'monster-lore':66})},'martial',7,'Raft Runner','Pale ripples break under the leading foot.','motor-coordination'),
  'guild-mages-leader':post('Vesper taught controllable flame in a glass-roofed hall. A new spell had to reach the far wall without singeing any of the silk threads strung between the rafters. In bad light Vesper still searches for those threads.',
   ['magical-theory','concentration','observation','leadership'],{scholarship:trade(35,{instruction:74,research:82})},'arcane',16,'The Silk Gauntlet','A hundred red threads bend around one white flame.','magical-control'),
  'guild-artificers-leader':post('Riven traced the hairline seams of repaired observatory lenses in a cold workshop. The best diagram makes a bad join visible when the instrument is turned towards the dawn. Riven can be unfair to anyone who works by touch.',
   ['investigation','magical-theory','observation','concentration'],{'workshop-service':trade(40,{inspection:84})},'runic',12,'The Fault in the Lens','A ring of pinpricks glints at the rim.'),
  'guild-alchemists-leader':post('Merrin studied the difference between fresh and dried medicinal sap by regulating the response of a patch of skin on one wrist. A precise comparison still takes time and a clean sample.',
   ['healing','investigation','concentration'],{alchemy:trade(38,{preparation:81})},'transmutation',6,'The Amber Pulse','A bead of amber light runs along the wrist.'),
  'guild-healers-leader':post('Sera learnt to distinguish two faltering pulses with her hands on opposite sides of a sickroom partition. The exercise helps her decide where to look first. She still insists on speaking to a patient before reaching for a remedy.',
   ['healing','insight','observation','persuasion'],{'civil-service':trade(31,{relief:81})},'soul',5,'Second Heart in the Room','Two small beats of blue light drift apart.'),
  'guild-merchants-leader':post('Beatrice once priced salt by the weight a wet sack gained on the road inland. Her private tables allow for three kinds of rain and make no allowance for a generous seller.',
   ['negotiation','investigation','recall','insight'],{commerce:trade(48,{accounting:88})}),
  'guild-scholars-leader':post('Orla learnt to read the scraped lines under a fresh inscription by laying a thread along the grooves. She will travel for a damaged original even when the copy is excellent.',
   ['recall','concentration','investigation'],{scholarship:trade(38,{research:85,instruction:69})}),
  'power-winterwatch-leader':post('Ylva learnt to move in the gaps between the swings of a pass gate. Her short charge is most dangerous when the enemy has to file between the posts. A wide flank worries her.',
   ['polearms','footwork','tactics','endurance'],{},'martial',20,'The Closing Pass','Two iron shadows meet behind the leading shoulder.'),
  'power-bridgewardens-leader':post('Elric learnt to keep a shield line together on narrow wet boards. He still practises turning a blow aside without making his neighbour move a foot.',
   ['wrestling','balance','observation','leadership'],{},'martial',9,'Planks Under Rain','Bright rivets flare in two parallel lines.'),
  'asteria-professor':post('Selene began with inscriptions that showed apprentices the error in a tower survey. She can lay out a foundation in coloured light and delights in the moment a shy student finds a missing angle.',
   ['magical-theory','investigation','persuasion','concentration'],{'workshop-service':trade(25,{inspection:73})},'runic',17,'Tower Seen from Below','Fine lines converge overhead.'),
  'dravaryn-professor':post('Darius carried a litter before he led a patrol. He learnt how to brace for a downhill rush without shaking the patient and teaches the manoeuvre with a bowl of hot broth.',
   ['tactics','survival','endurance','healing'],{adventuring:trade(31,{fieldcraft:67,'monster-lore':81})},'martial',8,'The Empty Litter','A pair of ashwood rails floats level at the hips.'),
  'power-mirror-leader':post('Maelin practised directing a narrow flame through the gap between two mirrors. The reflection makes a fine classroom spectacle and a poor guide to distance.',
   ['magical-theory','perception','persuasion'],{},'arcane',7,'Mirror at Noon','The last glint arrives a breath after the first.'),
  'power-lattice-leader':post('Ivara learned to mark a staircase so a traveller could see the rising and falling flights from either end. She draws the sign with one hand behind her back to keep it simple.',
   ['balance','observation','investigation'],{},'runic',5,'The Stair at Dusk','A narrow seam traces the highest step.'),
  'power-towerconclave-leader':post('Soren trained to hold the outline of a tower base in mind while walking its circumference. The old trick is useful when a second wall has been built inside the first.',
   ['magical-theory','recall','observation'],{},'dimensional',3,'Turning Footing','A thin chalk line closes behind the heel.'),
  'power-herbalcompact-leader':post('Talia studied how to slow her own response to the bitter resins used to bind a salve. She never assumes the next pair of hands will tolerate the same mixture.',
   ['healing','observation','survival'],{alchemy:trade(24,{preparation:72})},'transmutation',4,'Green Under Skin','Fine veins turn the colour of crushed fern.')
 };
 for(const [id,p] of Object.entries(officials)){
  if(!s.actors[id]||!s.world.entities['person-'+id])delete officials[id];
  else if(p.training&&(restrictedTitle(s,id)||nativeAttainments(s,id).length))delete officials[id];
 }
 return officials;
}
export function continentalHistories(s,seed,era){
 const templates=new Set(Object.keys(s.actors).filter(k=>s.world.facts['fact-'+k+'-biography']));
 return establishedLives(s,{seed,era,templates,individuals:continentalLives(s)});
}
