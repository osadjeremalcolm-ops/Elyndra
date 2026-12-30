import {regionalBatches} from './regional-networks.mjs';
import {rankingBatches} from './ranking-lists.mjs';
import {combineRecords} from './story-subjects.mjs';
// One GM registration. Existing campaigns choose the opening explicitly.
// Preserve the normal validation, source facts and historical skill receipts.
import {vocationalHistory} from './vocational-history.mjs';
import {openFlourishing} from './golden-age.mjs';
import {practitionerBatch} from './flourishing-practitioners.mjs';
import {harvestChronicles} from './harvest-chronicles.mjs';
import {publicLifeBatch} from './public-life.mjs';

export function registerFlourishing(n,request,register,attain){
 const opening=openFlourishing(n,request);
 const {historicalAttainment, ...people}=practitionerBatch(n);
 let world;
 if(historicalAttainment){
  world=register(n,people);
  world.historicalAttainment=attain(historicalAttainment,world);
  const ids=Object.keys(people.actors).filter(id=>!n.checkProfiles?.[id]);
  if(ids.length){
   const checkProfiles=Object.fromEntries(ids.map(id=>[id,vocationalHistory(n,id).profile]));
   world.registered.checkProfiles=register(n,{checkProfiles}).registered.checkProfiles;
  }
 }
 for(const author of [publicLifeBatch,harvestChronicles]){
  const library=author(n);
  if(!Object.keys(library).length)continue;
  const records=register(n,library);
  if(!world)world=records;
  else for(const [k,v] of Object.entries(records.registered))(world.registered[k]??=[]).push(...v);
  if(records.dynasticChronicles)world.dynasticChronicles=records.dynasticChronicles;
 }
 world??={registered:{facts:[],targets:[]}};
 if(historicalAttainment)linkPublicLives(n,world);
 registerNetworks(n,register,world);
 world.greatFlourishing=opening;
 return {world,historicalAttainment};
}

// These are the new subjects' own named publications. They can share
// them without having to volunteer a private life story. Other readers
// still need the actual sheet or someone willing to tell them.
function linkPublicLives(s,world){
 for(const id of world.registered.actors){
  const a=s.actors[id],person='person-'+id;
  const credits=world.registered.facts.filter(key=>{
   const f=s.world.facts[key];
   return key.startsWith('fact-public-c')&&f.entityId===person;
  });
  if(!credits.length)continue;
  const articles=credits.map(key=>key.replace(/^fact-public-c\d+-/,'fact-public-'));
  const seen=[...new Set(articles.concat(credits))];
  a.knowledge.push(...seen.filter(k=>!a.knowledge.includes(k)));
  a.agency.shareable=articles;
  // A player may arrive before a public figure has checked the latest
  // account of their field. This competes normally with work and rest.
  const targetId=world.registered.targets.find(key=>{
   const t=s.targets[key],rows=t.context?.successFacts;
   return t.location===a.location&&t.context?.publicNotice&&rows.some(k=>articles.includes(k))&&rows.some(k=>!a.knowledge.includes(k));
  });
  if(targetId)a.agency.goals.push({id:'follow-coverage',intent:'attempt',targetId,motive:'social',
   priority:Math.floor(a.agency.personality.sociability/2),repeat:false,done:false});
 }
}

// Keep each district inside ordinary registration bounds. Editions may cite
// the resulting companies and people. Existing worlds can opt in separately.
export function registerNetworks(n,register,opening){
 const world=opening??{registered:{}};
 for(const author of [regionalBatches,rankingBatches]){
  for(const batch of author(n))combineRecords(world,register(n,batch));
 }
 if(!opening&&!world.registered.entities?.length)throw Error('no applicable regional additions');
 return world;
}
