// A market practice, its neighbouring village's answer and an oral tradition.
// The ordinary notice can teach the practice. Only a speaker tells the tale.
// Descriptions of a manifestation in a song confer no power on the singer.
const frontierStories={
 'river marsh':[
  {key:'waterline',name:'Silver Cuff',image:'A band of braided silver reeds climbs a sleeve and settles at the flood line',
   practice:'Ferry crews sew silver reed into their cuffs at the height of the last flood. Courtiers pay to have the line set higher.',
   reply:'Grain porters wear theirs low to boast of how little cargo they got wet.',
   story:'In the ferrymen’s song, Old Nesh unstitched her sleeve and let a silver line race over the water to find a lost boat. Retired crews call a silver thread in a manifestation a promise to go out in flood. Their children ask who will crew the boat.'},
  {key:'seat',name:'Blue Seat',image:'A brushstroke of wet blue paint curves around an empty ferry seat',
   practice:'Boatwrights leave a seat unpainted for whoever keeps the landing clear of silt.',
   reply:'Young dredgers paint the seat bright blue after dark. They want a wage in place of an honorary ride.',
   story:'One tale says a river god hid among the dredgers until a ferry came for him. When a practitioner’s shadow rises like an empty boat, old pilots look for the god. The dredgers’ comic verse has him waiting still.'}
 ],
 'upland woodland':[
  {key:'fronds',name:'Last Frond',image:'Two fern tips plait themselves into a narrow dancing wreath',
   practice:'Herbalists braid the first and last fronds from a cutting into a wreath for the dance. A narrow wreath is admired as a sign of restraint.',
   reply:'Young growers have taken to dancing bareheaded since wealthy buyers began ordering tiny wreaths with cartloads of fern.',
   story:'Gardeners tell of a child who hid the last root from a hungry king. Some see her hand in a manifestation that curls shut like a fern. The oldest planting song calls the child a thief, and ends before the next spring.'},
  {key:'bark',name:'Bark Rubbing',image:'Black whorls of bark blur into a pattern of palm prints',
   practice:'Apothecaries stamp each bundle with a charcoal rubbing of the tree that shaded the harvest.',
   reply:'Foragers smudge the bark marks to keep outsiders from finding the beds. Their dappled handprints have caught on as a wedding decoration.',
   story:'A local tale gives the first grove keeper a cloak of moving bark. Young lovers paint its shifting marks as a wish to find one another. Some elders dread that pattern in a manifestation. In their telling the keeper was fleeing a suitor.'}
 ],
 'windswept plateau':[
  {key:'awning',name:'Borrowed Rain',image:'Bright strips of awning snap taut and rain shivers along the fringe',
   practice:'Caravan leaders court shelter keepers with bright scarves cut from old awnings. The prettiest fringe sounds like rain in a crosswind.',
   reply:'Night porters bind the fringe to keep the sleeping halls quiet. Visiting singers mistake the knots for a refusal.',
   story:'A pass ballad tells how a keeper hung strips of sky from her arms to show a caravan the lee of a ridge. Some wardens claim the streaming mantle as their ancestral sign. Young porters sing the names of the seamsters before hers.'},
  {key:'screen',name:'Mended Road',image:'Pack trains cast long shadows through the torn panels of a coloured screen',
   practice:'The first caravan home gives a shadow play with torn screens. Each gap is a stretch where the riders lost the road.',
   reply:'Children patch the gaps with coloured cloth and charge the drivers a verse about the people who brought them in.',
   story:'The ridge spirit in the play walks on a stair of horn tips. Some old guides call a stair rising in a traveller’s manifestation an invitation to climb. Students point out that the spirit descends to carry the last straggler home.'}
 ],
 'coastal heath':[
  {key:'glass',name:'Storm Glass',image:'Beads of storm glass roll from the throat across the shoulders',
   practice:'Net makers set a bead of storm glass at the throat of a wedding coat for each boat the couple hopes to own.',
   reply:'Young repair crews wear the beads across the shoulders to honour the people who carry wrecks ashore. Some boat owners call this a poor omen.',
   story:'Shore families tell of a bride who cast her necklace into the breakers. Old singers say a shining net rose from the foam to bring her husband home. In the repair crews’ version, she cut it open for a boatload of strangers. A luminous mesh can draw both songs from a crowd.'},
  {key:'dance',name:'Table Tide',image:'Each tap on a clay cup sends a ring of lantern light across the table',
   practice:'Tide watchers beat the day’s safe landing hours on hollow spars. Dance bands borrow the rhythms after supper.',
   reply:'Older fishers want the warning beat kept out of the dance. Young players answer it on clay cups so the sound carries only across a table.',
   story:'There is a story that the sea learnt to dance by listening under the quay. Some musicians hope to see its answering rings in their own manifestations. The oldest drummers say the rings mark where the last landing sank.'}
 ]
};
const practices=Object.values(frontierStories).flat();
const practiceId=(region,key)=>'fact-culture-'+region+'-custom-'+key;
export function frontierPractice(seed,index,terrain){
 // Independent of the streams that determine routes, residents and fauna.
 const variant=Math.imul(seed^(seed>>>16)^index,0x9e3779b9)>>>31;
 const {key,practice,reply,story}=frontierStories[terrain][variant];
 return {custom:practiceId('seeded-frontier-'+index,key),practice,reply,story};
}
// A public custom carries the visual reference. Do not infer it from terrain,
// ancestry or the existence of a private belief in an older campaign.
function recordedPractice(s,region){
 return practices.find(({key})=>{
  const f=s.world?.facts?.[practiceId(region,key)];
  return f?.kind==='fact'&&f.entityId===region&&f.discovery==='narrative';
 });
}
export function frontierCustomId(s,region){
 const row=recordedPractice(s,region);
 return row&&practiceId(region,row.key);
}
export function frontierMotif(s,region){
 const row=recordedPractice(s,region);
 return row&&{name:row.name,image:row.image};
}
