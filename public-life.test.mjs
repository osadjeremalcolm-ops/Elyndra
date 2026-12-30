import test from 'node:test';
import assert from 'node:assert/strict';
import {currentFixture,decodeCurrent,resolve,view,worldView} from './engine.mjs';
import {ordinaryHuman} from './living-actor.mjs';
import {emptyWorld} from './world-registry.mjs';
import {publicLifeBatch,publicLifeContext,publicNoticeBatch} from './public-life.mjs';

const ward='era-polity-capital',cross='era-polity-village',player='a',star='flourishing-martial';
const request=(s,intent,fields)=>({campaignId:s.campaignId,expectedRevision:s.revision,
 requestId:'notice-'+s.revision+'-'+intent,rulesVersion:s.rulesVersion,intent,...fields});
function issue(s,inputs){
 const q=request(s,'gm-register',{inputs}),x=resolve(s,q,'gm');
 assert.equal(x.result.status,'committed',JSON.stringify(x.result));
 assert.deepEqual(resolve(x.state,q,'gm').result,x.result);
 assert.equal(x.state.time,s.time);
 return x.state;
}
function opening(year=316,era='Golden Age of Cultivation'){
 const s=currentFixture();
 s.world=emptyWorld('gm');
 Object.assign(s.actors.a,{location:ward,living:ordinaryHuman('Visitor')});
 s.actors[star]={...s.actors.a,living:ordinaryHuman('Nerai Voss'),controller:'second',knowledge:[]};
 const place=name=>({kind:'city',name,summary:name,links:[]});
 return issue(s,{calendars:{common:{name:'Common',era,year,day:0,second:0,weekday:0,weekdays:['Firstday'],
  months:[{name:'Frostwane',days:30,season:'winter'}]}},
  entities:{[ward]:place('Windholm Ward'),[cross]:place('Stoneridge Crossing'),'rg-nine':place('Nine Shallows'),
   ['person-'+star]:{kind:'person',name:'Nerai Voss',summary:'An independent athlete.',links:[{kind:'actor',id:star}]}}});
}
const read=(s,key)=>request(s,'attempt',{actorId:player,targetId:'read-public-'+key});
test('the dated public record has sources, credible limits and no forecast of the next cup result',()=>{
 const old=opening(100),history=publicLifeBatch(old);
 assert.deepEqual(Object.keys(history.facts),['fact-public-1-wells','fact-public-84-tithes']);
 assert.deepEqual(publicLifeBatch(opening(316,'Age of Heroes')),{});
 assert.equal(publicLifeContext(old,player),undefined);
 const s=opening(),prior=JSON.stringify(s),batch=publicLifeBatch(s);
 assert.equal(JSON.stringify(s),prior);
 assert.ok(Object.keys(batch.entities).length+Object.keys(batch.targets).length+Object.keys(batch.facts).length<=100);
 const n=issue(s,batch);
 assert.deepEqual(publicLifeBatch(n),{});
 assert.match(n.world.facts['fact-public-316-fans'].text,/draw pairs/i);
 assert.equal(n.world.entities['public-302-voss'].links.some(l=>l.kind==='actor'&&l.id===star),true);
 const ask=query=>publicLifeContext(n,player,{query}).discoverable;
 for(const word of ['Martial','Arcane','Soul','Runic','Dimensional','Living Transmutation','Spirit Covenant','Divine Mysticism'])
  assert.ok(ask(word).some(x=>x.text.includes(word)),word);
 assert.equal(ask('How did the Golden Age begin?')[0].year,1);
 assert.equal(ask('Three Fires')[0].fact,'fact-public-136-roads');
 assert.equal(ask('Yara Windholm')[0].fact,'fact-public-158-kitchen');
 assert.ok(ask('crossing cook')[0].cites.includes('fact-public-158-kitchen'));
 assert.equal(ask('Seli Oru')[0].year,311);
 assert.equal(ask('Nerai Voss')[0].targetId,'read-public-skyball');
 assert.equal(ask('regatta')[0].targetId,'read-public-regatta');
 assert.equal(ask('Nerai Voss')[0].local,true);
 assert.deepEqual(worldView(n,'player',player).facts,[]);
 assert.equal(view(n,player,'player').audienceReputation,undefined);
});

test('each reader needs the right paper and place, reading costs time once and keeps other records private',()=>{
 const s=opening(),n=issue(s,publicLifeBatch(s)),q=read(n,'skyball');
 assert.notEqual(resolve(n,read(n,'ford'),'player').result.status,'committed');
 const {state:u,result:r}=resolve(n,q,'player');
 assert.equal(r.status,'committed',JSON.stringify(r));
 assert.equal(u.time,n.time+n.targets[q.targetId].context.seconds);
 assert.equal(u.rng,n.rng);
 const z=decodeCurrent(JSON.stringify(u),u.campaignId);
 assert.deepEqual(resolve(z,q,'player'),{state:z,result:r});
 assert.equal(resolve(z,read(z,'skyball'),'player').result.reason,'already-known');
 const a=publicLifeContext(z,player,{query:'Nerai Voss'}),b=publicLifeContext(z,star,{query:'Nerai Voss'});
 assert.equal(a.known[0].fact,'fact-public-302-voss');
 assert.equal(a.known[0].targetId,undefined);
 assert.deepEqual(b.known,[]);
 assert.deepEqual(worldView(z,'player',player).facts.map(x=>x.id),n.targets[q.targetId].context.successFacts);
 const fame=view(z,player,'player').audienceReputation;
 assert.equal(fame[0].subject,'Nerai Voss');assert.equal(fame[0].attitude,'esteemed');assert.equal(fame[0].audienceName,'Windholm Ward');
 assert.equal(view(z,star,'second').audienceReputation,undefined);
});

test('later coverage cites earlier editions without overwriting them or exporting a reader’s knowledge',()=>{
 const s=opening(),n=issue(s,publicLifeBatch(s)),z=resolve(n,read(n,'skyball'),'player').state;
 const review={id:'committee',name:'Petition from the losing side',location:ward,source:'Market committee minutes',
  text:'Three sellers disputed the captain’s account.',actor:star,audience:ward,attitude:'disputed',links:['public-302-voss']};
 const next=issue(z,{publicIssue:review});
 const query=publicLifeContext(next,player,{query:'Nerai Voss'});
 assert.equal(query.discoverable[0].fact,'fact-public-316-committee');
 assert.deepEqual(query.discoverable[0].cites,['fact-public-302-voss']);
 assert.equal(view(next,player,'player').audienceReputation[0].attitude,'esteemed');
 const correction=resolve(next,read(next,'committee'),'player').state;
 assert.equal(view(correction,player,'player').audienceReputation[0].attitude,'disputed');
 assert.deepEqual(correction.world.facts['fact-public-302-voss'],n.world.facts['fact-public-302-voss']);
 for(const change of [{year:317},{year:299},{location:'missing'},{links:['secret']},{attitude:'false'},{actor:'missing'},{actor:null},{extra:true}])
  assert.throws(()=>publicNoticeBatch(z,{...review,...change}),/invalid/);
 assert.throws(()=>publicNoticeBatch(next,review),/invalid|occupied/);
 for(const input of [{publicIssue:{...review,year:317}},{publicIssue:review,accounts:['a']},{publicIssue:{...review,attitude:'legendary'}}]){
  const r=resolve(z,request(z,'gm-register',{inputs:input}),'gm');
  assert.equal(r.result.reason,'world-definition');assert.equal(r.state.world.facts['fact-public-316-committee'],undefined);
 }
 const gossip=publicNoticeBatch(z,{...review,id:'market-gossip',kind:'rumour'});
 assert.deepEqual(gossip.targets,{});
 assert.equal(gossip.facts['fact-public-316-market-gossip'].kind,'rumour');
});

test('local papers follow the local calendar and a continental reprint keeps its original date',()=>{
 const s=opening(),entry={id:'local',name:'Last night at the court',location:ward,source:'Local records',text:'Both clubs filed a protest.'};
 s.worldScopes={here:{kind:'region',parent:'example',locations:[ward]}};
 s.calendars['era-history-here']={...s.calendars.common,era:'Age of Silver',year:34};
 assert.match(publicNoticeBatch(s,entry).facts['fact-public-34-local'].text,/Age of Silver 34/);
 assert.throws(()=>publicNoticeBatch(s,{...entry,year:35}),/date/);
 assert.throws(()=>publicNoticeBatch(s,{...entry,location:'person-'+star}),/place/);
 assert.throws(()=>publicNoticeBatch(s,{...entry,continental:true}),/issue/);
 assert.ok(publicNoticeBatch(s,{...entry,year:220},true).facts['fact-public-220-local']);
});
