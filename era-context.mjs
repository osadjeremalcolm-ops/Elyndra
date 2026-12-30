// Private GM context. Supply routes, current field and sources, never an
// inferred stage, title, relationship, public discovery or future result.
import {flourishingAt} from './flourishing.mjs';
import {publicLifeContext} from './public-life.mjs';
import {wildResponse} from './flourishing-wild.mjs';
import {audienceReputationView} from './audience-reputation.mjs';

const methods={
 martial:'Vital circulation needs an awakened vessel. Judge earlier body work by its own tissues and proof.',
 arcane:'Check ignition, channels, available mana and stability before circulation or a second spell.',
 soul:'Meditation still depends on coherence, perception and the condition of the soul.',
 runic:'A conductor can shorten paid charging. The core, substrate and inscription still belong to their owners.',
 dimensional:'Check the surveyed coordinates, anchors and actual opening of the route before passage.',
 transmutation:'Metabolic conversion still needs compatible living tissue, supplies and room for strain.',
 covenant:'Resonance cannot speak for a spirit. Check each party, terms and the present bond.',
 mysticism:'A rite still needs its own sacred source, practice and patron conditions. Aether grants no divine office.'
};
const evidence='Date the account and check who could know it. Separate public standing from private motives. A past result does not decide a fixture or put anyone here.';
const development='Use the individual’s own upbringing and dated practice. A rising site supports paid work. Potential, fame and era alone give no rank or proof.';

export function developmentEra(s,id,discipline,location=s.actors[id].location){
 const field=flourishingAt(s,location);
 if(!field)return {};
 const paths=discipline?[discipline]:Object.keys(methods);
 return {era:{...field,location,paths:Object.fromEntries(paths.map(k=>[k,methods[k]])),
  environment:wildResponse(s,location),guidance:development}};
}

// An issue can appear outside a Golden Age. Keep its distribution separate
// from the climate of the observer's current world.
export function eraContext(s,id,{query=[],limit=2,full=false}={}){
 if(!full&&!s.flourishing&&!Object.keys(s.world?.entities??{}).some(key=>key.startsWith('public-')))return;
 const location=s.actors[id].location,field=flourishingAt(s,location);
 const notices=publicLifeContext(s,id,{query,limit});
 const reports=audienceReputationView(s,id).audienceReputation??[];
 // Distinguish a court account, its rebuttal and what has actually reached
 // town since play began. Do not export either list as a player-facing feed.
 const political=full?Object.entries(s.dynasticChronicles??{}).filter(([,x])=>x.site===location):[];
 const localNews=full?Object.entries(s.geopolitics?.annals??{}).filter(([,x])=>x.location===location||x.copies?.[location]<=s.time):[];
 const words=full?String(query).toLowerCase().match(/[\p{L}\d]{3,}/gu)??[]:[];
 const relevance=x=>words.reduce((score,w)=>score+Number(x.includes(w)),0);
 const accounts=political.map(([key,x])=>({key,...x})).sort((a,b)=>relevance((b.title+' '+b.period+' '+b.account).toLowerCase())-
  relevance((a.title+' '+a.period+' '+a.account).toLowerCase())).slice(0,limit);
 const arrivals=localNews.slice(-limit).map(([fact,x])=>({fact,kind:x.kind,known:s.actors[id].knowledge.includes(fact),
  at:x.location===location?x.at:x.copies[location],text:s.world.facts[fact]?.text}));
 if(!field&&!notices&&!reports.length&&!accounts.length&&!arrivals.length)return;
 const response=field?wildResponse(s,location):undefined;
 return { ...(field?{field,response}:{}),...(notices?{publicLife:notices}:{}),
  ...(accounts.length?{accounts}:{}),...(arrivals.length?{arrivals}:{}),
  ...(reports.length?{reputation:reports.slice(-limit)}:{}),
  ...(full&&field?{paths:{...methods},development,
   ecology:'Read actual stock, territory, witnesses and present density. A promising valley cannot supply a harvest, grant a beast ascent or commit a spirit to a pact.'}:{}),
  guidance:evidence};
}
