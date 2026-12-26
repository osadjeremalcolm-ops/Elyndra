// Only directly consulted public sources qualify for editorial work.
// Reading an exhibit or hearing a retelling is a different kind of knowledge.
export function knownSources(s,id){
 const a=s.actors[id];
 return Object.entries(s.nationalStudies?.readers[id]??{}).flatMap(([fact,v])=>
  a?.knowledge?.includes(fact)&&s.world.facts[fact]?.kind==='fact'?[{fact,...v}]:[]);
}

// Links into the existing campaign archive. These references are for a GM
// or a reader who already knows the underlying document. Never search for
// a surname or infer kinship from a shared style of cultivation.
export function familySources(s,org){
 const ids=['fact-culture-'+org+'-court','fact-'+org+'-lineage'];
 if(org==='era-polity-authority')ids.push('fact-windholm-three-fires');
 const e=s.world?.entities?.[org];
 if(['noble-house','house'].includes(e?.kind))ids.push('fact-'+org);
 return ids.filter(k=>{
  const f=s.world?.facts?.[k];
  return f?.kind==='fact'&&f.discovery==='narrative'&&
   (f.entityId===org||org==='era-polity-authority'&&f.entityId==='era-polity'&&
     e?.links?.some(l=>l.kind==='entity'&&l.id===f.entityId));
 });
}
