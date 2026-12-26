// Read-only and cheap on the hot combat and check paths. A gift always
// belongs to the body that paid for it. The end of a window is exclusive.
export function activeGift(s,id){
 const g=s.ancestralGifts?.[id];
 if(g?.until>s.time&&s.actors[id]?.living?.health?.hp&&!s.lifecycles?.[id]?.death)
  return {effect:g.effect,evolved:!g.learned&&(!!g.evolved||!!g.beastForm&&g.control===3),until:g.until,
   ...(g.beastForm?{beast:true,control:g.control??0,feralUntil:g.feralUntil}:{})};
}
export function giftCheck(s,id,skill,attribute,seconds){
 const g=activeGift(s,id);
 if(!g||g.until-s.time<=seconds)return 0;
 const applies=g.effect==='insight'?['observation','investigation','recall','tracking','perception'].includes(skill):
  g.effect==='might'&&['strength','constitution'].includes(attribute);
 return applies?(g.evolved?2:1):0;
}

// Contact at the closing instant is already outside the transformation.
// Recalling a story or using another temporary gift never restores anatomy.
export function beastified(s,id,seconds=0){
 const g=s.ancestralGifts?.[id];
 return !!g?.beastForm&&g.until>s.time+seconds&&!!activeGift(s,id);
}

// Loss of precision is mechanical. No choice of victim, dialogue, decision
// or action is ever generated for somebody by a transformation.
export function feralRush(s,id){
 const g=s.ancestralGifts?.[id];
 return g?.feralUntil>s.time&&beastified(s,id)?g.feralUntil-s.time:0;
}
