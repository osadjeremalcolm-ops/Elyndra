// Private direction for one synchronous, authenticated GM wait. The ordinary
// request and its fingerprint remain unchanged. Never put directions on
// the player-facing result, an actor, or a worker's copy of the world.
const active=new WeakMap();

export function withPassage(s,request,passage,resolve){
 if(passage===undefined)return resolve();
 if(active.has(s))throw Error('nested GM passage');
 const plan={requestId:request.requestId,viewer:request.actorId,
  focus:new Set(passage.focus),reviewAfter:passage.reviewAfter,reviewOn:new Set(passage.reviewOn)};
 active.set(s,plan);
 try{
  const out=resolve();
  if(out.state!==s&&out.result.status==='committed'){
   const entry=out.state.history[request.requestId];
   entry.passage={viewer:request.actorId,...passage};
   entry.passageChanges=worldChanges(s,out.state);
  }
  return out;
 }finally{active.delete(s);}
}
export function passageFor(s,request){
 const plan=active.get(s);
 if(plan&&plan.requestId===request.requestId&&plan.viewer===request.actorId)return plan;
}

// Some daily owners change the world without emitting an NPC action.
// Persist only compact differences visible to the GM at this cut. An
// endpoint comparison cannot describe transient events or infer a cause.
const books=['lifecycles','families','kinship','organisations','civilianSettlements','settlementDevelopment',
 'politics','courtGovernment','diplomacy','geopolitics','territorialDefence','conquest','militaryUnits',
 'justiceCases','estateCharters','dynasticChronicles','legacyRecords','dimensionalRifts','biospheres',
 'creatureTerritories','spirits','covenantPacts','runicArtifacts','divineDomains','divineEssenceSources',
 'patronageFaith','mysticismRequests','martial','arcane','souls','runic','dimensional','transmutation',
 'covenant','mysticism','divineFirmaments','worldEvents'];
function worldChanges(before,after){
 const changes={};
 function compare(name,a,b){
  if(a===b)return;
  const rows=new Set([...Object.keys(a??{}),...Object.keys(b??{})]);
  const examples=[];
  let count=0;
  for(const key of rows){
   if(a?.[key]===b?.[key]||JSON.stringify(a?.[key])===JSON.stringify(b?.[key]))continue;
   count++;
   if(examples.length<3)examples.push(key);
  }
  if(count)changes[name]={count,examples};
 }
 for(const k of books)compare(k,before[k],after[k]);
 compare('balances',before.economy?.balances,after.economy?.balances);
 compare('stocks',before.goods?.stocks,after.goods?.stocks);
 compare('relationships',relationships(before),relationships(after));
 return changes;
}
const relationships=s=>Object.fromEntries(Object.entries(s.actors)
 .filter(([,a])=>a.agency).map(([id,a])=>[id,a.agency.relationships]));
