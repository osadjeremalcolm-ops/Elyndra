import {localArt} from './cultural-life.mjs';

// Only the imagery of a newly generated, already eligible practice belongs
// here. A journey or change of residence never rewrites an existing design.
export function regionalExpression(s,b,id,plan,discipline){
 const devotional=discipline==='mysticism'||discipline==='covenant';
 const entry=devotional?plan.personalArts?.at(-1):plan.manifestations?.[0]??plan.personalArts?.[0];
 if(!entry)return;
 const actor=b.actors[id],design=entry.design,place=actor.location;
 const events=b.backgrounds?.[id]?.events??[],arrival=events.find(e=>e.fact==='fact-'+id+'-arrival');
 if(arrival&&!(events.find(e=>e.fact===plan.fact)?.ageSeconds>arrival.ageSeconds))return;
 const art=localArt(s,place);
 if(!art){
  // An independent polity can have its own school or congregation with
  // no connection to the continental traditions or neighbouring frontier.
  if(!devotional)return;
  const group=Object.keys(b.organisations??{}).find(k=>b.organisations[k].members[id]&&actor.knowledge.includes('fact-'+k));
  const name=group&&b.entities[group]?.name;
  if(name&&name.length<=160)design.appearance=discipline==='mysticism'?
   'The letters of “'+name+'” appear one at a time in the granted light. The first letter stays lit until the last one fades.':
   'The speaker traces “'+name+'” in the air, leaving the final stroke open for the other voice.';
  return;
 }
 // Some practitioners keep their own imagery. This choice consumes no
 // world draws and takes no account of race, descent or native potential.
 let salt=0;
 for(const c of actor.living.name+plan.fact)salt=Math.imul(salt^c.charCodeAt(0),16777619);
 if((salt&3)===0)return;
 const {name,image,fact}=art;
 if(!actor.knowledge.includes(fact))actor.knowledge.push(fact);
 const reverse=(salt&4)!==0;
 const memory=b.facts[plan.fact];
 memory.text+=reverse?' Their practice turns the familiar “'+name+'” image backwards, beginning where the local version ends.':
  ' They rehearsed the outline of “'+name+'” until they could draw it with their eyes shut.';
 const scene=image+'. '+(reverse?'The image runs in reverse. ':'');
 if(discipline==='martial'){
  const guard=design.bodyForm.focus==='guard';
  design.name=name+(guard?' Guard':' Step');
  design.bodyForm.appearance=scene+(guard?'The outline closes over the ribs when the wearer braces.':'Each footfall leaves a new frame of the scene behind.');
 }else if(discipline==='arcane'){
  const light=design.components.includes('light');
  design.name=entry.projection.name=name+(light?' at Dawn':' at Dusk');
  entry.projection.appearance=scene+'The whole scene narrows to a single point of '+(light?'light.':'flame.');
 }else if(discipline==='runic'){
  // The native design stores the glyphs alone. The artisan's layout
  // survives in their account and never supplies a free working plate.
  design.name=name+(design.glyphs.includes('light-illuminate')?' Lantern':' Hearth');
  memory.text+=' In their drawings the space between the glyph strokes carries the image.';
 }else if(discipline==='dimensional'){
  design.name=name+' Meridian';
  design.appearance=scene+'The outline folds down to a dot at the survey point.';
 }else if(discipline==='transmutation'){
  design.name=name+' Mantle';
  design.appearance=scene+'Its lines move just beneath the skin with every pulse.';
 }else if(discipline==='soul'){
  design.name=name+(entry.kind==='chorus'?' in Chorus':' Echo');
  design.appearance=scene+(entry.kind==='chorus'?'Each voice takes up a different part of the rhythm.':'A second, fainter outline follows the returning pulse.');
 }else if(devotional){
  const sacred=discipline==='mysticism';
  design.name=name+(sacred?' Vigil':' in Two Voices');
  design.appearance=scene+(sacred?'The last flicker of granted light lingers at the threshold.':'One line remains unfinished until the other voice answers.');
 }
}
