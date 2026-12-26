// Read-only and cheap on the hot combat and check paths. A gift always
// belongs to the body that paid for it. The end of a window is exclusive.
export function activeGift(s,id){
 const g=s.ancestralGifts?.[id];
 if(g?.until>s.time&&s.actors[id]?.living?.health?.hp&&!s.lifecycles?.[id]?.death)
  return {effect:g.effect,evolved:!!g.evolved&&!g.learned,until:g.until};
}
export function giftCheck(s,id,skill,attribute,seconds){
 const g=activeGift(s,id);
 if(!g||g.until-s.time<=seconds)return 0;
 const applies=g.effect==='insight'?['observation','investigation','recall','tracking','perception'].includes(skill):
  g.effect==='might'&&['strength','constitution'].includes(attribute);
 return applies?(g.evolved?2:1):0;
}
