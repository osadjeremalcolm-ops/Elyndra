// GM only. These are details the person has lived with, not permissions
// to tell them to a listener. The separate motive/beyond records belong
// to the GM even when the character has never articulated them.
const technical=/\b(?:secret\w*|hidden|concealed|privat\w*|password|techniques?|methods?|bloodline|constitution|manifestation|awakening|vital force)\b/iu;

function excerpt(text,kind){
 // Population outlooks end with a short habitual response. Preserve it
 // even when the ambition preceding it is too long for the compact read.
 if(typeof text!=='string'||text.length>1200)return;
 const sentences=text.trim().split(/(?<=[.!?。！？])\s+/u);
 const [first,second]=sentences;
 if(!first)return;
 if(kind==='outlook'){
  const habit=sentences.at(-1);
  if(text.length<=160&&!technical.test(text))return text.trim();
  if(habit.length<=160&&!technical.test(habit))return habit;
 }
 if(technical.test(first))return;
 if(kind==='private-outlook'||kind==='conversation'){
  if(second&&!technical.test(second)&&first.length+second.length<160)return first+' '+second;
  if(kind==='private-outlook'&&second?.length<=160&&!technical.test(second))return second;
 }
 if(first.length<=160)return first;
}

// Probe only the five personal record keys. Never crawl exchange text,
// pick a linked bystander, or treat a newly learnt discovery as a trait.
export function portrayalSources(s,id){
 const a=s.actors?.[id],w=s.world,anchors=[];
 if(!a?.agency||a.controller!=='world'||!w?.facts||!w.entities)return anchors;
 for(const kind of ['private-outlook','outlook','conversation','life','earlier']){
  const key='fact-'+(kind==='life'||kind==='earlier'?kind+'-'+id:id+'-'+kind);
  const f=w.facts[key];
  if(f?.kind!=='fact'||f.discovery!=='narrative'||f.sceneAt!==undefined||
     f.method||f.passage||f.finding||!a.knowledge.includes(key))continue;
  const person=w.entities[f.entityId];
  if(person?.kind!=='person')continue;
  const owners=person.links.filter(link=>link.kind==='actor');
  if(owners.length!==1||owners[0].id!==id)continue;
  const text=excerpt(f.text,kind);
  if(text&&!anchors.some(row=>row.text===text))anchors.push({id:key,text});
  if(anchors.length===2)break;
 }
 return anchors;
}
