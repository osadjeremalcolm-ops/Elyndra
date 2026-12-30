import test from 'node:test';
import assert from 'node:assert/strict';
import {currentFixture,resolve,decodeCurrent,validate,worldView} from './engine.mjs';
import {emptyWorld,gmContext} from './world-registry.mjs';
import {ordinaryHuman} from './living-actor.mjs';
import {sourceAt,advanceSources} from './world-source.mjs';
import {flourishingAt} from './flourishing.mjs';
import {goldenPhase} from './golden-age.mjs';
import {resourceSkills} from './resource-mastery.mjs';
import {recoveryBounds} from './resource-yield.mjs';
import {turnBrief} from './turn-brief.mjs';
import {calendarDate} from './immersion.mjs';

const day=86400,era='Golden Age of Cultivation',world='elyndra-world';
const request=(s,inputs)=>({campaignId:s.campaignId,requestId:'issue-'+s.revision,
 rulesVersion:s.rulesVersion,intent:'gm-register',expectedRevision:s.revision,inputs});
function register(s,inputs){
 const out=resolve(s,request(s,inputs),'gm');
 assert.equal(out.result.status,'committed',out.result.detail);
 return out.state;
}
function village(year=316,age=era){
 const s=currentFixture();s.world=emptyWorld('gm');s.actors.a.living=ordinaryHuman('Reader');
 const entries={fern:'species',yard:'city',meadow:'wilderness',isle:'village',sky:'realm',[world]:'world',plain:'region',ridge:'region'};
 const types=Object.keys(entries);
 const entities=Object.fromEntries(types.map(k=>[k,{kind:entries[k],name:k,summary:'A local chart',links:[]}]));
 const facts=Object.fromEntries(types.map(k=>['fact-'+k,{entityId:k,kind:'fact',text:'The survey includes '+k+'.',discovery:'narrative'}]));
 const scope=(k,parent,locations)=>({kind:entries[k],resistance:2,fact:'fact-'+k,...(parent?{parent}:{}),...(locations?{locations}:{})});
 return register(s,{entities,facts,calendars:{common:{name:'Calendar',era:age,year,day:359,second:28800,weekday:0,weekdays:['First'],
  months:[{name:'Rain',days:360,season:'spring'}]}},
  wildSpecies:{fern:{family:'plant',fact:'fact-fern'}},biospheres:{plain:{capacity:60,populations:{fern:15}},ridge:{capacity:40,populations:{fern:20}}},
  worldScopes:{sky:scope('sky'),[world]:scope(world,'sky'),plain:scope('plain',world,['yard','meadow']),ridge:scope('ridge',world,['isle'])}});
}
const begin=(s,except=[])=>register(s,{greatFlourishing:{except}});
test('only an authorised opening activates a compatible world, once, without elapsed play or retroactive knowledge',()=>{
 const s=village(),original=JSON.stringify(s),q=request(s,{greatFlourishing:{}});
 assert.equal(flourishingAt(s,'yard'),null);
 assert.equal(resolve(s,q,'player').result.reason,'unauthorized');
 const out=resolve(s,q,'gm'),n=out.state;
 assert.equal(out.result.status,'committed',out.result.detail);
 assert.deepEqual(n.actors.a,s.actors.a);
 assert.equal(n.time,s.time);assert.equal(n.rng,s.rng);
 assert.equal(JSON.stringify(s),original);
 assert.equal(resolve(n,q,'gm').state,n);
 assert.equal(resolve(n,request(n,q.inputs),'gm').result.status,'rejected');
 assert.deepEqual(worldView(n,'player','a').facts,[]);
 assert.deepEqual(flourishingAt(decodeCurrent(JSON.stringify(n),n.campaignId),'yard'),flourishingAt(n,'yard'));
 assert.throws(()=>begin(village(316,'Age of Heroes')));
 assert.throws(()=>begin(s,['sky']));
 assert.throws(()=>begin(s,['plain','plain']));
 assert.throws(()=>begin(s,['other']));
});
test('potential leads actual density and settled localities differ. Ecology, withdrawals and surveyed sites still matter',()=>{
 const s=begin(village(),['ridge']),a=sourceAt(s,'yard'),b=sourceAt(s,'meadow');
 assert.ok(a.density>100&&a.equilibrium>a.density&&a.potential>a.equilibrium);
 assert.notDeepEqual(a,b);
 assert.equal(sourceAt(s,'isle').density,100);assert.equal(flourishingAt(s,'isle'),null);
 assert.equal(flourishingAt(s,'unknown'),null);
 const surveyed=register(s,{aetherSites:{meadow:{density:39,equilibrium:71,potential:109}}});
 assert.deepEqual(sourceAt(surveyed,'meadow'),{name:'Aether',density:39,equilibrium:71,potential:109,trend:'rising'});
 const depleted={...s,aether:{yard:{draw:160}}};
 const next={...depleted,time:day};advanceSources(depleted,next,()=>{});
 assert.ok(sourceAt(next,'yard').density<a.density);
 const later={...s,time:360*8*day};
 assert.ok(sourceAt(later,'yard').density>a.density);
 const damaged=structuredClone(s);damaged.worldScopes.plain.terrainIntegrity=30;
 assert.ok(sourceAt(damaged,'yard').density<a.density);
 damaged.worldScopes[world].annihilated=true;assert.equal(sourceAt(damaged,'yard').density,0);
});
test('the same pulse and paid improvements survive short, long and partitioned calendar settlement',()=>{
 const s=begin(village());s.aether={yard:{draw:95,density:63,roots:5,conduit:6,weave:13},meadow:{density:105,legacy:4}};
 const step=(start,days)=>{const next={...start,time:start.time+days*day};advanceSources(start,next,()=>{});return next;};
 const whole=step(s,2880);
 let parts=s;for(let n=0;n<2880;n+=9)parts=step(parts,9);
 assert.deepEqual(whole.aether,parts.aether);
 assert.deepEqual(sourceAt(whole,'yard'),sourceAt(parts,'yard'));
 assert.equal(whole.aether.yard.roots,5);
 assert.equal(whole.aether.yard.conduit,undefined);
 assert.equal(whole.aether.meadow.legacy,4);
});
test('local midnight, an independent calendar and a succession are respected immediately',()=>{
 const s=begin(village(315));
 assert.deepEqual([1,100,101,250,251,315,316].map(goldenPhase),['The Awakening','The Awakening','The Renaissance','The Renaissance','The Acceleration','The Acceleration','The Great Flourishing']);
 const turn={...s,time:16*3600};
 assert.equal(calendarDate(turn).year,316);
 assert.equal(flourishingAt(turn,'yard').phase,'The Great Flourishing');
 assert.equal(flourishingAt({...turn,time:turn.time-1},'yard').phase,'The Acceleration');
 const q={intent:'cultivate-martial',actorId:'a'},plan={t:{martial:{kind:'circulate'}}};
 assert.equal(new Map(recoveryBounds(s,q,plan,60,turn.time-180)).get('local-source'),2);
 const local=register(turn,{calendars:{'era-history-ridge':{...s.calendars.common,era:'A separate season'}}});
 assert.equal(flourishingAt(local,'isle'),null);
 const next=register(local,{calendarSuccessions:{common:{year:1,era:'After the rains',fact:'fact-plain'}}});
 assert.equal(flourishingAt(next,'yard'),null);validate(next);
});
test('private guidance for new and established characters respects their locations and earlier issues',()=>{
 const s=begin(village(),['ridge']),before=JSON.stringify(s);
 const read=selection=>gmContext(s,'gm','a',selection);
 for(const discipline of Object.keys(resourceSkills)){
  for(const subject of [{newCharacter:true,location:'meadow'},{actorId:'a'}]){
   const c=read({development:{...subject,discipline}}).development;
   assert.deepEqual(Object.keys(c.era.paths),[discipline]);assert.equal(c.era.location,subject.location??'yard');
  }
 }
 assert.equal(read({development:{newCharacter:true,location:'isle'}}).development.era,undefined);
 const e=read({era:{query:'Skyball'}}).era;
 assert.equal(Object.keys(e.paths).length,8);
 assert.ok(e.publicLife.discoverable.some(x=>x.targetId==='read-public-skyball'));
 assert.deepEqual(e.publicLife.known,[]);
 assert.equal(turnBrief(s,'a',{topics:['Skyball']}).privateGM.era.field.phase,e.field.phase);
 assert.throws(()=>gmContext(s,'player','a',{era:{}}),/unauthorized/);
 assert.throws(()=>read({era:{limit:99}}));assert.throws(()=>read({development:{newCharacter:true,location:'nowhere'}}));
 assert.equal(JSON.stringify(s),before);
});
test('an independent calendar can acquire dated town news without a change to its climate',()=>{
 const s=village(45,'The old city');
 const n=register(s,{publicIssue:{id:'runners',location:'yard',name:'Race day',text:'Three runners petitioned for a new start.',source:'Games stewards'}});
 const e=gmContext(n,'gm','a',{era:{query:'runners'}}).era;
 assert.equal(e.field,undefined);assert.equal(e.publicLife.discoverable[0].year,45);
 assert.equal(e.publicLife.discoverable[0].targetId,'read-public-runners');
 assert.deepEqual(s.actors.a.knowledge,n.actors.a.knowledge);
});
test('an announced fixture uses civil dates and never decides an outcome or grants attendance',()=>{
 const s=begin(village()),entry={id:'trial',location:'yard',name:'Skyball qualifiers',source:'Six Courts',
  text:'Three clubs have entered.',announced:{year:317,month:'Rain',day:1}};
 const x=register(s,{publicIssue:entry});
 const dates=state=>gmContext(state,'gm','a',{era:{query:'qualifiers'}}).era.publicLife;
 const match=state=>dates(state).discoverable.find(v=>v.name===entry.name);
 const at=time=>({...x,time});
 assert.equal(match(x).announced.status,'upcoming');assert.equal(dates(x).dates[0].known,false);
 assert.equal(match(at(16*3600)).announced.status,'today');
 assert.equal(match(at(16*3600+day)).announced.status,'past date');
 assert.equal(dates(at(16*3600+day)).dates,undefined);
 assert.equal(x.actors.a.knowledge.length,0);
 assert.throws(()=>register(s,{publicIssue:{...entry,announced:{...entry.announced,day:361}}}));
 assert.throws(()=>register(s,{publicIssue:{...entry,announced:{...entry.announced,year:315}}}));
});
