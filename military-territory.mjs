// A physical territory may outlast any individual campaign. Historical fronts
// retain their records; a single terminal front owns its present-day condition.
const own=(o,k)=>!!o&&Object.hasOwn(o,k);
// A peaceful cession closes the preceding front to new combat orders.
// If the recipient was not a party to that old war, the signed settlement
// carries possession forward without inventing another combatant.
function handover(s,id){
 if(!id||!s.geopolitics)return;
 let last;
 for(const x of Object.values(s.geopolitics.settlements??{})){
  if(x?.kind==='transfer'&&x.enacted!==undefined&&Array.isArray(x.handovers)&&x.handovers.includes(id)&&
    (!last||x.revision>last.revision))last=x;
 }
 return last;
}
export function currentFront(s,location){
 const fronts=s.militaryFronts??{},entries=Object.entries(fronts).filter(([,f])=>f?.location===location);
 const superseded=new Set(entries.map(([,f])=>f.supersedes).filter(Boolean));
 const terminal=entries.find(([k])=>!superseded.has(k));
 if(!terminal)return null;
 const [id,f]=terminal,h=handover(s,id);
 return h&&f.owner!==h.to?[id,{...f,owner:h.to}]:terminal;
}
export function ownerAt(s,location){
 const [id,f]=currentFront(s,location)??[],w=s.conquest?.wars[f?.campaign];
 if(handover(s,id))return Object.values(s.civilianSettlements??{}).find(c=>c.location===location)?.founder??f.owner;
 // A defending sovereign leaves the district's own government in place.
 if(w?.declared!==undefined){
  const local=location===s.civilianSettlements[w.home]?.location;
  if(f.owner===(local?w.from:w.to))return s.civilianSettlements[local?w.home:w.target].founder;
 }
 return f?.owner;
}
export function isCurrentFront(s,k){const f=s.militaryFronts?.[k];return !!f&&!handover(s,k)&&currentFront(s,f.location)?.[0]===k;}
export function newFront(s,k,v){
 const existing=currentFront(s,v.location);
 if(!existing){
  if(own(v,'supersedes'))throw Error('invalid predecessor front');
  return {...structuredClone(v),...(v.terrain==='fortified'?{fortification:100}:{}),revision:s.revision};
 }
 const [prior,f]=existing;
 if(v.supersedes!==prior||s.militaryCampaigns[f.campaign]?.status!=='ended'||f.campaign===v.campaign||v.owner!==f.owner||v.terrain!==f.terrain||s.militaryCampaigns[v.campaign]?.status!=='planned')throw Error('territorial continuity required');
 return {...structuredClone(v),...(v.terrain==='fortified'?{fortification:f.fortification??0}:{}),revision:s.revision};
}
export function validateTerritorialContinuity(s){
 const fronts=s.militaryFronts??{},wars=s.militaryCampaigns??{},successors=new Map(),roots=new Map();
 // A signed handover cannot redirect a foreign front or a live war.
 // A later war may legitimately have superseded the front in its receipt.
 for(const r of Object.values(s.geopolitics?.settlements??{})){
  if(r?.kind!=='transfer'||r.enacted===undefined)continue;
  const province=s.politicalGeography.provinces[r.province],places=new Set();
  if(!Array.isArray(r.handovers))throw Error('invalid territorial handover');
  for(const id of r.handovers){
   const f=fronts[id];
   if(!f||!province?.locations.includes(f.location)||places.has(f.location)||
      wars[f.campaign]?.status!=='ended'||s.conquest?.wars?.[f.campaign]?.declared>r.enacted)
    throw Error('invalid territorial handover');
   places.add(f.location);
  }
 }
 for(const [k,f] of Object.entries(fronts)){
  if(!own(f,'supersedes')){
   if(roots.has(f.location))throw Error('duplicate territorial root');
   roots.set(f.location,k);continue;
  }
  const prior=fronts[f.supersedes],originalOwner=f.occupations?.[0]?.from??f.owner;
  if(!own(fronts,f.supersedes)||f.supersedes===k||!prior||successors.has(f.supersedes)||prior.location!==f.location||prior.terrain!==f.terrain||prior.campaign===f.campaign||wars[prior.campaign]?.status!=='ended'||(handover(s,f.supersedes)?.to??prior.owner)!==originalOwner)throw Error('invalid territorial continuity');
  successors.set(f.supersedes,k);
 }
 const visited=new Set();
 for(const root of roots.values()){
  let k=root;
  while(k!==undefined){if(visited.has(k))throw Error('cyclic territory');visited.add(k);k=successors.get(k);}
 }
 if(visited.size!==Object.keys(fronts).length)throw Error('unrooted territorial chain');
}

// An optional pair of coalitions partitions the existing organisation list.
// The original two-organisation campaign remains the default. Lead parties
// declare as before; each additional party must separately enter.
export function warGroups(w){return w?.coalitions??(w?.sides??[]).map(o=>[o]);}
export function warGroup(w,o){return warGroups(w).find(g=>g.includes(o));}
export function opposingSides(w,a,b){const g=warGroup(w,a),h=warGroup(w,b);return !!g&&!!h&&!g.includes(b);}
export function validCoalitions(w){
 if(!Array.isArray(w?.sides)||new Set(w.sides).size!==w.sides.length)return false;
 if(w.coalitions===undefined)return w.sides.length===2&&w.joined===undefined;
 const g=w.coalitions;
 if(!Array.isArray(g)||g.length!==2||!g.every(x=>Array.isArray(x)&&x.length>0)||w.sides.length<3||w.sides.length>32)return false;
 const flat=g.flat();if(flat.length!==w.sides.length||new Set(flat).size!==flat.length||flat.some(o=>!w.sides.includes(o)))return false;
 const joined=w.joined??[];
 return Array.isArray(joined)&&new Set(joined).size===joined.length&&joined.every(o=>flat.includes(o)&&!g.some(x=>x[0]===o));
}
const bilateral=(x,a,b)=>x.from===a&&x.to===b||x.from===b&&x.to===a;
export function militaryTreaty(s,a,b,kind){return Object.values(s.politics?.treaties??{}).some(x=>x.kind===kind&&x.status==='active'&&bilateral(x,a,b));}
export function militaryRivalry(s,a,b){return (s.politics?.rivalries??[]).some(x=>bilateral(x,a,b));}
export function militaryParticipant(w,o){const g=warGroup(w,o);return !!g&&(!w.coalitions||g[0]===o||(w.joined??[]).includes(o));}
function frontierService(s,w){
 return !!s.conquest&&Object.entries(s.conquest.wars).some(([k,r])=>r.declared!==undefined&&s.militaryCampaigns[k]===w);
}
export function militaryHostile(s,w,a,b){
 return w?.status==='active'&&opposingSides(w,a,b)&&militaryParticipant(w,a)&&militaryParticipant(w,b)&&!militaryTreaty(s,a,b,'truce')&&
  (frontierService(s,w)?militaryRivalry(s,w.coalitions?.[0][0]??w.sides[0],w.coalitions?.[1][0]??w.sides[1])&&
    !militaryTreaty(s,warGroup(w,a)[0],warGroup(w,b)[0],'truce'):militaryRivalry(s,a,b));
}
export function militaryEnemies(s,w,a){return (w?.sides??[]).filter(b=>militaryHostile(s,w,a,b));}
export function militaryAllied(s,w,a,b){
 const g=warGroup(w,a);if(!g||!g.includes(b)||!militaryParticipant(w,a)||!militaryParticipant(w,b))return false;
 return a===b||frontierService(s,w)||[a,b].every(o=>o===g[0]||militaryTreaty(s,o,g[0],'alliance'));
}
export function militaryCanDeclare(s,w,o){
 const g=warGroup(w,o);if(!g)return false;
 if(w.status==='planned'){
  const [a,b]=warGroups(w).map(x=>x[0]);return g[0]===o&&!militaryTreaty(s,a,b,'truce')&&
  (frontierService(s,w)?militaryRivalry(s,w.coalitions?.[0][0]??w.sides[0],w.coalitions?.[1][0]??w.sides[1])&&
    !militaryTreaty(s,warGroup(w,a)[0],warGroup(w,b)[0],'truce'):militaryRivalry(s,a,b));
 }
 return w.status==='active'&&!frontierService(s,w)&&!!w.coalitions&&!militaryParticipant(w,o)&&militaryTreaty(s,o,g[0],'alliance')&&w.sides.some(b=>opposingSides(w,o,b)&&militaryParticipant(w,b)&&militaryRivalry(s,o,b)&&!militaryTreaty(s,o,b,'truce'));
}
export function militaryPeace(s,w){
 if(w.coalitions)return !w.sides.some(a=>militaryEnemies(s,w,a).length);
 return militaryTreaty(s,w.sides[0],w.sides[1],'truce');
}
