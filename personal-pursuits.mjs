// Private decisions for new specialists. Each pursuit has a first move
// the owner can actually attempt. The result concerns that move alone.
// An aspiration cannot settle a contest, take property or bind a peer.
import {populationStream,drawPopulation} from './population.mjs';

// Key, suggested temperament, motive, work to attempt and the specific
// thing that can be learnt. A GM may supply a setting-specific alternative.
const pursuits=[
 ['menagerie','ambitious','growth','tracking',17,2400,
  'wants a menagerie of creatures that have killed kings. The first cage is for the creature that ate the last collector. Paying for tracks by the toe has attracted some ingenious frauds.',
  'Separate the strides of a single heavy animal from overlapping prints in the rubbings.',
  'Two hind feet share an old split claw. Someone turned one cast around to make the second trail.'],
 ['false-saint','ruthless','social','deception',16,900,
  'plans to sell a miracle. The first audience will be people desperate to hear their dead speak. The admission price is set at whatever a grieving household has left.',
  'Practise switching voices behind a screen without moving the cloth.',
  'A mouthful of air held in one cheek hides the breath between voices. The screen still betrays a turn of the head.'],
 ['escape','cautious','survival','investigation',14,2100,
  'has been rehearsing a disappearance. One more promotion would put a portrait on the wall where visitors could recognise it. Even a compliment can send this person home to pack.',
  'Search the local hiring notices for work that pays before a name is taken.',
  'The initials under the day labour notices are shift marks. Names are collected only at the end of the week.'],
 ['school','generous','aid','insight',13,1800,
  'intends to open a school where a master has to win a place by teaching the pupil everyone else turned away. The first person to sit the examination will be its founder.',
  'Find the earliest mistake repeated through the discarded examination books.',
  'Several pupils reversed the same diagram. The example was drawn facing the class.'],
 ['awakening','reckless','growth','concentration',18,1200,
  'is convinced that sleep costs a person a second life. The plan is to learn to train inside dreams. There is already a mattress in the practice yard.',
  'Keep count of a repeated motion through the first drift into sleep.',
  'The count breaks at the instant the imagined hand closes. The other hand keeps moving.'],
 ['cheap-seats','gregarious','social','observation',12,900,
  'wants the worst seats in the theatre to sell first. The idea is a play staged entirely among the audience, with the rich in their boxes watching the backs of everyone’s heads.',
  'Map the sight lines of a steep gallery using the steps outside the guild.',
  'At the third landing a performer can stand upright beneath the sight line of the top row.'],
 ['match','reckless','growth','footwork',17,720,
  'wants to win a challenge bout by never striking at all. At breakfast the boast was ten minutes. By supper it was three opponents and a blindfold.',
  'Cross a circle of loose tiles without letting the heels sound.',
  'The turn works on the ball of the foot until the third crossing, when the loose outside tile shifts.'],
 ['ransom','ruthless','growth','administration',16,2700,
  'intends to buy up rescue debts after the next calamity and collect in years of service. People with rare gifts will be offered the shortest contracts and the hardest terms.',
  'Trace the order in which a sample salvage claim would be paid.',
  'The claim for rescue is settled ahead of the claim for cargo. A missing witness can hold up both.'],
 ['first-home','generous','aid','survival',15,2700,
  'wants a chain of kitchens along the dangerous roads. Anyone who reaches one alive eats free. Last winter a stranger offered half a turnip and refused to give a name.',
  'Test which of the local windbreaks keeps a cooking fire alive after dark.',
  'Smoke curls low behind a double bend. A single wall sends it straight back into the cook’s face.'],
 ['ghosts','ambitious','growth','recall',16,1800,
  'means to defeat a long-dead master in public. The spectators can argue about the impossibility of it while the challenger tries to recover every move of the last recorded duel.',
  'Reconstruct the missing exchange between two conflicting accounts of the duel.',
  'Both witnesses saw the scabbard fall. One counted its impact as a second cut.'],
 ['wedding','gregarious','social','leadership',14,1500,
  'has promised to bring two estranged families to the same wedding. It is their own wedding. The proposed seating plan includes a river between the tables.',
  'Rehearse carrying the vows across a noisy square without shouting.',
  'Short phrases carry in the gap after the bells. The names must come first or the ending is lost.'],
 ['names','ruthless','social','investigation',17,2100,
  'keeps a private list of talented people who cannot afford a teacher. The plan is to pass every name to a rival school just before an entrance trial and demand a cut of the fees.',
  'Compare anonymous practice sheets for the same rare correction in different hands.',
  'The uneven spacing belongs to the copyist. There are two pupils behind the single hand.'],
 ['retirement','cautious','survival','administration',13,1200,
  'longs to buy a tiny bathhouse and ban all talk of cultivation before noon. The great obstacle is a weakness for betting on other people’s duels.',
  'Work out how many bathers it takes to pay for a day of fuel.',
  'The morning wash could cover the fuel if the same heat dries the towels. The evening trade is much less certain.'],
 ['burial','resolute','duty','recall',15,1800,
  'promised to carry an entire lost company home. There are no bodies left. Their names will be carried instead, sung in the order in which they used to march.',
  'Recover the gaps in a marching roll from the rhymes of its answering verse.',
  'The missing names fit the refrain in pairs. The second line was sung by the rear guard.'],
 ['hunt','reckless','growth','tactics',18,1500,
  'dreams of hunting a beast big enough to feed a city. The first sketch of the hunt included a banquet menu and no way for the hunting party to retreat.',
  'Test an escape formation against a quarry that doubles back on its own trail.',
  'The outside file can turn clear by abandoning the bait. The centre file has no such opening.'],
 ['crown','ambitious','growth','recall',17,1800,
  'wants a kingdom of one small island and exactly one subject, a childhood friend who laughed at the idea. The crown will be solid gold. The friend is quite free to say no.',
  'Compare three travellers’ descriptions of an island missing from the tax rolls.',
  'The three names refer to one island seen at different tides. It disappears entirely at the highest mark.'],
 ['refuge','generous','aid','observation',15,1200,
  'intends to make a place where a frightened apprentice can sleep without giving a master’s name. Visitors asking for a runaway will be sent on a very long walk.',
  'Find a route out of the neighbourhood unseen from the main entrance.',
  'A person walking beside a loaded cart can cross the open stretch during the change of shifts.'],
 ['inheritance','resolute','duty','investigation',16,3000,
  'swore to destroy the only surviving copy of a family technique. The difficult part is establishing which of several forgeries is the one worth burning.',
  'Check the copied diagrams for an error introduced after the original was bound.',
  'One diagram crosses a fold that was already torn before the ink dried. That copy came later.'],
 ['beast-song','gregarious','social','concentration',15,900,
  'wants to put on a concert with a chorus of wild beasts. So far the only volunteer is a neighbour who does a passable mating call and insists on top billing.',
  'Hold the lower note of the call while beating out a different rhythm.',
  'The call holds steady if the second beat is played with the heel instead of the palm.'],
 ['poison','ruthless','growth','insight',16,1200,
  'gets a particular pleasure from breaking up promising partnerships. Two people fighting over who deserves the credit are easy to hire separately for half the price.',
  'Identify which names keep vanishing between a draft prospectus and its final copy.',
  'The names disappear when a project changes sponsors. The order of the remaining names never changes.']
];
const affinity=(p,t)=>({ambitious:p.ambition,generous:p.compassion,ruthless:100-p.compassion,reckless:100-p.caution,
 cautious:p.caution,resolute:p.diligence,gregarious:p.sociability})[t];
function choose(p,r,used){
 const options=pursuits.filter(x=>!used.has(x[0]));
 const score=x=>affinity(p,x[1])+drawPopulation(r,41);
 const pool=options.length?options:pursuits;
 const ranked=pool.map(x=>[score(x),x]).sort((a,b)=>b[0]-a[0]);
 const pick=ranked[0][1];used.add(pick[0]);return pick;
}
// A named practice can inform a technique without granting a new rank.
// Guard and stride expend the form through protection and movement. The
// alternative armament uses the native blade count and delivery law.
function signature(b,id,key,trait){
 const plan=b.historicalAttainment?.[id],art=plan?.manifestations?.[0]??plan?.personalArts?.[0];
 if(!art)return '';
 const d=art.design,system=art.system??art.discipline;
 const hunting=['hunt','menagerie'].includes(key),performer=['cheap-seats','wedding','beast-song'].includes(key);
 const dangerous=trait==='ruthless'||trait==='reckless';
 if(system==='martial'&&d.bodyForm){
  const weapon=hunting||['inheritance','ghosts','poison','ransom','names','false-saint'].includes(key);
  if(weapon){
   const [name,shape]=hunting?['The Iron Kennel','Long, backward-curving fangs grow along the knuckles.']:
    key==='ghosts'||key==='inheritance'?['The Dead Man’s Scabbard','Each draw leaves a shining sword in the other hand.']:
    key==='ransom'||key==='names'?['The Pawnbroker','A ring of gold coins splits into hooked half moons between the fingers.']:
    ['Barber’s Holiday','A fan of open razors springs out of the cuffs.'];
   art.design={name,manifestation:'blade',application:'strike',pathways:[]};
   return ' '+name+'. '+shape+' Each blade spent leaves a gap until the next raising.';
  }
  const fast=performer||dangerous||key==='escape';
  const [name,appearance]=fast?(performer?
   ['Flying Circus','A pair of red stilts kicks out under the heels. The poles shorten on landing and extend at the next stride.']:
   ['Jackrabbit','Two extra joints of white bone unfold behind each knee and kick the ground away.']):
   key==='refuge'||key==='first-home'?
   ['House of the Tortoise','A tiled shell plates the back and folds over the shoulders. Every hit knocks tiles loose.']:
   ['Battering Ram','Two brass horns grow out of the collarbones and curl down to cage the ribs. The outer turns crumble under repeated blows.'];
  d.name=name;d.bodyForm={focus:fast?'stride':'guard',appearance};
  return ' '+name+'. '+appearance;
 }
 if(system==='arcane'&&art.projection){
  const fire=d.components.includes('flame'),substance=fire?'fire':'light';
  const [name,shape]=performer?['The Fire Eater','A stage giant spits a lance of '+substance+' through its painted teeth.']:
   dangerous?['The Huntsman’s Thumb','A crossbow of '+substance+' spans the caster’s shoulders. The thumb trips the string.']:
   trait==='generous'?['Wake the Rooster','A copper rooster unfolds on the forearm. A shaft of '+substance+' shoots from its beak.']:
   ['The Needle Tower','The caster sights down a narrow tower of '+substance+' and fires through its highest window.'];
  art.projection.name=d.name=name;art.projection.appearance=shape;
  return ' '+name+'. '+shape;
 }
 if(system==='soul'&&art.design.responses?.[0]?.invoke){
  const t=b.targets[d.responses[0].invoke];
  const [name,shape]=key==='ghosts'?['Duel at the Graveside','A clay swordsman turns its head to follow the echo. Its arm copies the path of the returning pulse.']:dangerous?['The Wolf at the Door','A wolf’s head grows over the shoulder. Its ears turn toward the returning pulse.']:
   ['Bat Nursery','A cluster of white bats drops from the sleeves. The nearest folds its wings as the pulse comes home.'];
  d.name=name;d.appearance=shape;
  if(t?.context)t.context.description=d.principle;
  return ' '+name+'. '+shape;
 }
 if(system==='dimensional'&&art.kind==='spatial-mark'){
  d.name=key==='burial'?'The Last Muster':dangerous?'Smuggler’s Hatch':'Homecoming';
  d.appearance=key==='burial'?'A standard juts from the return point with a bootprint on either side.':
   dangerous?'A little brass trapdoor lies flush with the ground at the return point.':'A pair of dry shoes waits on the threshold of the return point.';
  return ' '+d.name+'. '+d.appearance;
 }
 if(system==='transmutation'&&d.organs){
  const organ=d.organs[0];
  return ' '+d.name+' draws on the integrated '+organ+'. The practitioner tests it on their own body before attempting a second change.';
 }
 if(system==='runic'&&d.glyphs){
  return d.glyphs.includes('light-illuminate')?' The pattern lights the plate from the edges in. A hairline crack breaks the outline.':
   ' The warming plate is laid under a cup of water so a novice can feel when the inscription has taken.';
 }
 return '';
}
export function shapeSpecialist(s,b,id,system,{seed,startAge,years,used=new Set()}){
 const a=b.actors[id],n=a.agency,p=n.personality,r=populationStream(seed,'pursuit-'+id);
 // Broaden the limited disposition of stock specialists without changing
 // the diligence used to price their real training.
 for(const k of ['caution','compassion','sociability'])p[k]=Math.round((p[k]+3*drawPopulation(r,101))/4);
 const [key,trait,motive,skill,dc,seconds,wish,action,result]=choose(p,r,used);
 const peer='seeded-native-'+system,other=s.actors[peer],friend=other&&a.knowledge.includes('fact-'+peer+'-guild-contact');
 const name=a.living.name,short=other?.living?.name,close=trait==='ruthless'?-30:trait==='generous'?37:drawPopulation(r,66)-25;
 let tie='';
 if(friend){
  // A one-sided opinion. No reciprocal friendship, consent or debt.
  n.relationships[peer]={trust:close,respect:drawPopulation(r,71),affection:close,fear:drawPopulation(r,20),
   resentment:Math.max(0,-close),loyalty:Math.max(0,close-5),dependence:0,compatibility:close};
  tie=close<0?' '+name+' would sooner abandon the plan than give '+short+' a share of the credit.':
   close>=25?' '+short+' is the first person '+name+' would trust with this.':' '+name+' is still deciding whether to tell '+short+'.';
 }
 const source='fact-'+id+'-outlook',finding='fact-'+id+'-'+key,target=id+'-'+key,entityId='person-'+id;
 b.facts[source]={entityId,kind:'fact',discovery:'narrative',text:name+' '+wish+tie+signature(b,id,key,trait)};
 a.knowledge.push(source);
 b.facts[finding]={entityId,kind:'fact',discovery:'resolved',text:result};
 b.targets[target]={location:a.location,progress:0,context:{actorId:id,description:action,dc,check:{skill},seconds,cost:0,uses:1,
  requiresKnowledge:[source],successFacts:[finding]}};
 const duty=n.goals.find(g=>g.id==='daily-duty');
 if(duty)duty.priority=42+drawPopulation(r,46);
 n.goals.push({id:'pursue-'+key,targetId:target,intent:'attempt',motive,priority:Math.round(affinity(p,trait)*.32)+drawPopulation(r,43),repeat:false,done:false,requiresKnowledge:source});
 const fact=b.facts['fact-'+id+'-biography'],place=s.world.entities[a.location]?.name;
 if(fact&&years>0){
  const path=({transmutation:'Living Transmutation',dimensional:'Dimensional',martial:'Martial',runic:'Runic',soul:'Soul',arcane:'Arcane'})[system];
  const where=place?' at '+place:'';
  fact.text=name+' began '+path+' study at '+startAge+'. After '+years+' years of practice, '+name+' took a guild post'+where+'. '+fact.text;
  b.entities[entityId].summary=fact.text;
 }
}

// Read private evidence from the actor's own knowledge. Unresolved discoveries
// stay out of this summary even when a GM can also inspect the entire world.
export function privateDirection(s,id){
 const a=s.actors[id];
 if(!a?.agency||a.controller!=='world')return;
 const facts=[];
 for(const key of ['fact-life-'+id,'fact-earlier-'+id,'fact-'+id+'-outlook','fact-direction-'+id]){
  const f=s.world.facts[key];
  if(!a.knowledge.includes(key)||f?.kind!=='fact'||f.discovery!=='narrative'||
   !s.world.entities[f.entityId]?.links.some(l=>l.kind==='actor'&&l.id===id))continue;
  facts.push({id:key,text:f.text});
 }
 const moves=[];
 for(const g of a.agency.goals){
  if(!g.id.startsWith('pursue-')||!facts.some(x=>x.id===g.requiresKnowledge))continue;
  const c=s.targets[g.targetId]?.context;
  if(c?.actorId!==id)continue;
  const learnt=c.successFacts.filter(k=>a.knowledge.includes(k));
  moves.push({targetId:g.targetId,action:c.description,motive:g.motive,...(c.check?.skill?{skill:c.check.skill}:{}),outcome:learnt.length?'discovered':c.uses?'pending':'missed',learnt});
 }
 if(facts.length)return {facts,...(moves.length?{moves}:{})};
}
