// Rankings belong to named publishers. A score is evidence of one printed
// result, never an authority over talent, aptitude, combat or a future bout.
import {calendarDate} from './immersion.mjs';
import {publicNoticeBatch} from './public-life.mjs';
import {registerDefinitions} from './starting-world-data.mjs';
import {publishedPrestige} from './institutional-recognition.mjs';
import {arenaView} from './academy-arena.mjs';
import {assessmentView} from './academy-assessments.mjs';
import {circleContestView} from './academy-circle-contests.mjs';
import {targetEntries} from './validation-targets.mjs';
import {identity,reported} from './story-subjects.mjs';

const only=(o,keys)=>o&&typeof o==='object'&&!Array.isArray(o)&&Object.keys(o).every(k=>keys.includes(k));
const label=t=>typeof t==='string'&&t.trim().length>0&&t.length<=500;
const slug=t=>typeof t==='string'&&/^[a-z][a-z0-9-]{0,44}$/.test(t);
const imprint=id=>typeof id==='string'&&/^public-([1-9]\d*)-([a-z][a-z0-9-]{0,44})$/.exec(id);
const factOf=(s,key)=>s.world.facts['fact-'+key];
const linked=(e,key)=>e.links.some(l=>l.kind==='entity'&&l.id===key);
const kinds=new Set(['reported-person','reported-beast','reported-spirit','person','beast','spirit','organisation','house','noble-house','academy','clan','guild','company','school','circle']);
const rankingFields=['series','basis','entries','previous','filedAt','era'];
function fail(){throw Error('invalid ranking or public evidence');}

// Rank equals one plus the number of higher scores. Ties share the place,
// with the original order on the return preserved for display.
function standings(entries){
 let rank=1;
 return entries.map((entry,i)=>{
  if(i&&entry.score!==entries[i-1].score)rank=i+1;
  return {...entry,rank};
 });
}
function textOf(s,x){
 const old=x.previous?factOf(s,x.previous).ranking.entries:undefined;
 const source=key=>s.world.entities[key].name+' ('+imprint(key)[1]+')';
 const common=x.entries.every(r=>r.source===x.entries[0].source);
 const entries=standings(x.entries).map(({rank,subject,score,source:key})=>{
  const debut=old&&!old.some(e=>e.subject===subject)?' — first appearance':'';
  return rank+'. '+s.world.entities[subject].name+' ('+score+')'+debut+(common?'':', '+source(key))+'.';
 });
 if(common)entries.push('From “'+source(x.entries[0].source)+'”.');
 return x.basis+' '+entries.join(' ');
}
function publicSheet(s,key){
 const date=imprint(key),entity=s.world.entities[key],f=factOf(s,key);
 if(!date||entity?.kind!=='event-notice'||f?.entityId!==key||f.discovery!=='narrative'||f.kind!=='fact'||
    f.sceneAt!==undefined||f.publicDate)fail();
 const prefix=entity.summary+' · '+date[1]+' · '+entity.name+'. ';
 const target='read-public-'+date[2],t=s.targets[target];
 if(!f.text.startsWith(prefix)||!t?.context?.publicNotice||t.secret||t.opportunity||
   !t.context.successFacts.includes('fact-'+key)||!linked(entity,t.location))fail();
 return {entity,f,year:Number(date[1]),body:f.text.slice(prefix.length),target};
}
function verifyRows(s,x,year,revision){
 if(!slug(x.series)||!label(x.basis)||!Array.isArray(x.entries)||x.entries.length<2||x.entries.length>10)fail();
 const seen=new Set();
 let last=Infinity;
 for(const row of x.entries){
  if(!only(row,['subject','source','score']))fail();
  const {subject,source,score}=row,e=s.world.entities[subject];
  if(!label(subject)||!kinds.has(e?.kind)||seen.has(subject)||!Number.isSafeInteger(score)||score<0||score>last)fail();
  seen.add(subject);last=score;
  const sheet=publicSheet(s,source);
  // The scorer's caption signs both the measure and the mark. A different
  // number elsewhere in a dispatch, an advert or a rumour will not do.
  if(sheet.year>year||sheet.f.ranking||sheet.f.revision>revision||!linked(sheet.entity,subject)||
    !sheet.body.startsWith(x.basis+' '))fail();
  const caption='. '+e.name+' (',returns='. '+sheet.body.slice(x.basis.length+1);
  if(!returns.includes(caption+score+').')||returns.indexOf(caption)!==returns.lastIndexOf(caption))fail();
 }
 if(x.previous!==undefined){
  const prior=publicSheet(s,x.previous),p=prior.f.ranking;
  if(prior.year>year||!p||p.series!==x.series||p.basis!==x.basis||p.era!==x.era||
    p.filedAt>x.filedAt||prior.f.revision>revision)fail();
 }
}
const citations=x=>[...(x.previous?[x.previous]:[]),...x.entries.flatMap(row=>[row.subject,row.source])];
// Recheck raw registrations and decoded saves, including the public caption.
// Validate against the calendar when filed so later era changes cannot rewrite it.
export function validateRanking(s,f,seen){
 const x=f.ranking,key=f.entityId,{entity,year,body}=publicSheet(s,key);
 if(!only(f,['revision','entityId','kind','discovery','text','ranking'])||factOf(s,key)!==f||
    !only(x,rankingFields)||!Number.isSafeInteger(x.filedAt)||x.filedAt<0||x.filedAt>s.time)fail();
 const now=calendarDate(s,'common',x.filedAt);
 if(!now||x.era!==now.era||year>now.year)fail();
 verifyRows(s,x,year,f.revision);
 const fork=JSON.stringify([x.era,x.series,x.previous??null]);
 if(seen?.has(fork)||citations(x).some(id=>!linked(entity,id))||body!==textOf(s,x))fail();
 seen?.add(fork);
 // A previous edition can be in this same world-building batch. Check
 // ancestry explicitly without relying on the order of JSON keys.
 const ancestors=new Set([key]);
 for(let prior=x.previous;prior;prior=factOf(s,prior)?.ranking?.previous){
  if(ancestors.has(prior))fail();
  ancestors.add(prior);
 }
}

// Trusted GM publication. First post the public returns as ordinary factual
// publicIssue notices: “<basis> <printed name> (<score>). <account>”. Each
// return links to the named subject. Revisions cite the last issue explicitly.
export function rankingBatch(s,entry){
 if(!only(entry,['id','series','title','basis','source','location','entries','year','previous'])||
   !Array.isArray(entry.entries)||!label(entry.title)||!label(entry.source))fail();
 const now=calendarDate(s),{series,title,basis,source,location,id,year=now?.year,previous}=entry;
 if(!now)fail();
 const x={series,basis,entries:structuredClone(entry.entries).sort((a,b)=>b.score-a.score),
  filedAt:s.time,era:now.era,...(previous!==undefined?{previous}:{})};
 verifyRows(s,x,year,s.revision);
 for(const f of Object.values(s.world.facts)){
  const y=f.ranking;
  if(y?.series===series&&y.era===x.era&&y.previous===previous)fail();
 }
 const b=publicNoticeBatch(s,{id,name:title,year,source,location,text:textOf(s,x),links:citations(x)},true);
 b.facts['fact-public-'+year+'-'+id].ranking=x;
 b.targets['read-public-'+id].context.seconds=30+30*x.entries.length;
 return b;
}

// The private lookup can point to an unread edition. Knowing the table
// confers neither the cited report nor an acquaintance with the subject.
function actorOf(s,subject){
 const e=s.world.entities[subject];
 if(reported(e))return identity(s,subject);
 const actors=e?.links.filter(l=>l.kind==='actor')??[];
 return actors.length===1&&['person','spirit','beast'].includes(e.kind)?{actorId:actors[0].id}:{};
}
function history(s,a){
 const registers=[],requests=targetEntries(s,'social');
 for(const def of registerDefinitions){
  const {fact,id,title}=def,f=s.world.facts[fact];
  if(f?.entityId!=='continental-registers'||f.kind!=='fact'||!f.text.startsWith(title+'. '))continue;
  const known=a.knowledge.includes(fact),routes=[];
  for(const [targetId,t] of requests){
   if(t.secret||t.opportunity||t.social.kind!=='request-knowledge'||t.social.topic!==fact)continue;
   routes.push({location:t.location,targetId});
  }
  const local=routes.find(r=>r.location===a.location);
  // Use the actual historical imprint. A campaign can have a different
  // era, date or current accreditation from the original template.
  const basis=f.text.slice(title.length+2).split(' 1. ')[0];
  const entries=def.entries.map((e,i)=>{
   const subject=id==='youth'?'person-'+e.id:e.id;
   return {...e,rank:i+1,...(s.world.entities[subject]?.name===e.name?{subject,...actorOf(s,subject)}:{})};
  }).filter(e=>f.text.includes(e.rank+'. '+e.name));
  registers.push({fact,id,title,basis,known,routes,entries,...(!known&&local?{targetId:local.targetId}:{})});
 }
 return registers;
}
const words=t=>new Set(t.toLowerCase().match(/[\p{L}\d]{3,}/gu)?.filter(x=>!['the','and','for','with','who','are','from'].includes(x)).map(x=>x.replace(/s$/,'')));
export function rankingContext(s,actorId,{query='',limit=3}={}){
 const a=s.actors?.[actorId];
 if(!s.world||!a)return;
 const prompt=Array.isArray(query)?query.join(' '):query;
 if(typeof prompt!=='string'||!Number.isSafeInteger(limit)||limit<1||limit>40)throw Error('invalid rankings query');
 const registers=history(s,a),boards={};
 const arena=arenaView(s,actorId).arenaBoards,circles=circleContestView(s,actorId).circleBoards;
 if(arena)boards.arena=arena;
 if(circles)boards.circles=circles;
 const academic=assessmentView(s,actorId).academicBoards,prestige=publishedPrestige(s,actorId);
 if(academic)boards.academic=academic;
 if(prestige.length)boards.prestige=prestige;
 const known=new Set(a.knowledge),terms=words(prompt),rows=[];
 const merit=text=>[...words(text)].filter(k=>terms.has(k)).length;
 function route(key){
  const fact='fact-'+key,{entity,year,target}=publicSheet(s,key),location=s.targets[target].location;
  return {entity:key,fact,title:entity.name,source:entity.summary,year,location,known:known.has(fact),
   ...(!known.has(fact)&&location===a.location?{targetId:target}:{})};
 }
 for(const f of Object.values(s.world.facts)){
  const x=f.ranking;
  if(!x)continue;
  const head=route(f.entityId),before=x.previous?standings(factOf(s,x.previous).ranking.entries):[];
  let score=merit(f.text)+merit(head.title);
  const entries=standings(x.entries).map(row=>{
   const {subject,source}=row,e=s.world.entities[subject],old=before.find(r=>r.subject===subject);
   score+=merit(subject+' '+e.name)*4+merit(factOf(s,source).text);
   return {...row,name:e.name,...actorOf(s,subject),evidence:route(source),
    ...(x.previous?old?{previousRank:old.rank,change:old.rank-row.rank}:{newEntry:true}:{})};
  });
  if(/\b(genius\w*|prodig\w*|talent\w*|rising|debut\w*|newcomer\w*)\b/i.test(prompt)&&entries.some(e=>e.newEntry))score+=6;
  if(/\b(sports?|league|athlete\w*|champion\w*)\b/i.test(prompt)&&/skyball|staff division/i.test(f.text))score+=5;
  const previous=x.previous?route(x.previous):undefined;
  const edition={...head,series:x.series,era:x.era,basis:x.basis,...(previous?{previous}:{}),entries};
  rows.push({edition,score,revision:f.revision});
 }
 rows.sort((l,r)=>r.score-l.score||r.edition.year-l.edition.year||r.revision-l.revision||
  Number(!!r.edition.targetId)-Number(!!l.edition.targetId)||l.edition.entity.localeCompare(r.edition.entity));
 return {registers,boards,editions:rows.slice(0,limit).map(r=>r.edition)};
}

// One historical collection in the Golden Age. The returns belong to
// local stewards, the tables to their publishers. A route to the second
// copy does not tell a visitor what the original actually said.
export function rankingBatches(s){
 const now=calendarDate(s),e=s.world?.entities;
 if(!e||now?.era!=='Golden Age of Cultivation'||now.year<316||e['public-316-lanterns-316'])return [];
 const cities=new Set(Object.values(s.actors).map(a=>a.location).filter(id=>e[id]?.kind==='city'));
 const home=cities.has('era-polity-capital')?'era-polity-capital':[...cities][0];
 if(!home)return [];
 const site=region=>cities.has(region+'-capital')?region+'-capital':home;
 const b={entities:{},facts:{},targets:{}},shadow={...s,world:{...s.world,entities:{...e},facts:{...s.world.facts}},targets:{...s.targets}};
 function append(batch){
  for(const section of ['entities','facts','targets']){
   Object.assign(b[section],batch[section]);
   Object.assign(section==='targets'?shadow.targets:shadow.world[section],batch[section]);
  }
 }
 const available=ids=>ids.filter(id=>Object.hasOwn(shadow.world.entities,id));
 function report(key,name,summary,region,kind='person',links=[]){
  const id='register-'+key;
  if(e[id])throw Error('occupied ranking subject');
  const anchors=available([...links,'reach-'+region+'-village',site(region)]);
  append({entities:{[id]:{kind:'reported-'+kind,name,summary,links:[...new Set(anchors)].map(id=>({kind:'entity',id}))}}});
  return id;
 }
 const rising=report('veyra','Veyra Tal','A young Dimensional surveyor. After three failed apprenticeships she took the path the other entrants had paid to have roped off. Her map marks a second gate under the first in the reflection on the water.','elaris','person',['reach-elaris-clan','reach-elaris-wilds']);
 const smith=report('torren','Torren Vask','A Runic lamplighter who challenges the surveyors to test their crossings in a headwind. His sister cleans the scorched glass after every trial.','dravaryn','person',['reach-dravaryn-company']);
 const light=report('ilva','Ilva Fen','An Arcane glassworker. Her signal passes through three colours so the receiving tower can tell her lamps from reflected light.','asteria','person',['reach-asteria-clan']);
 const youth='Under-twenty trials. Sealed lanterns delivered alight before the bell.';
 function table({id,year=316,series,title,source,basis,region,record,recorder,account,marks,links=[],previous}){
  const key=id+'-return',proof='public-'+year+'-'+key,subjects=marks.map(([k])=>k);
  const text=basis+' '+marks.map(([subject,n])=>shadow.world.entities[subject].name+' ('+n+').').join(' ')+' '+account;
  append(publicNoticeBatch(shadow,{id:key,year,location:site(region),name:record,source:recorder,text,
   links:[...subjects,...available(links)]},true));
  const entries=marks.map(([subject,score])=>({subject,score,source:proof}));
  append(rankingBatch(shadow,{id,year,series,title,source,basis,entries,location:home,...(previous?{previous}:{})}));
 }
 const trial={series:'young-lanterns',title:'Young Lanterns',source:'The Lamplighters’ Almanac',basis:youth,region:'elaris',recorder:'Ferry judges, wax seals counted at the landing'};
 table({...trial,id:'lanterns-315',year:315,record:'The night the river rose',marks:[[smith,8],[light,7]],
  account:'Torren Vask stitched Runic wicks into his sleeves. Two lanterns split on landing and were struck from his return. Ilva Fen put all seven on the bank without a crack.'});
 table({...trial,id:'lanterns-316',previous:'public-315-lanterns-315',record:'The gate in the water',marks:[[rising,12],[light,10],[smith,9]],
  links:['reach-elaris-clan','reach-elaris-wilds'],
  account:'Veyra Tal entered without a sponsor. She waited until the lower gate opened in the river’s reflection and brought the entire rack across at once. The Silvergrove press calls her a Dimensional genius. The ferry crews want to know how she will do it on a windy night.'});
 table({id:'returns-316',series:'pilots-choice',title:'The pilots’ choice',source:'Carriers’ Rate Book',basis:'Lantern trial. Repeat passages witnessed against the current.',region:'elaris',
  record:'The upstream receipts',recorder:'Night pilots, receipts from both banks',marks:[[smith,5],[light,4],[rising,1]],links:['public-316-lanterns-316-return'],
  account:'The pilots paid by the crossing. Torren Vask carried fewer lamps and came back five times. Veyra Tal crossed once. Her crew waited for the reflection to return until the toll keeper put out his own light.'});

 const striker=report('marr','Iven Marr','Salt Gulls striker. Supporters embroider seven gulls on their sleeves. The judges allow him six.','windholm','person',['public-315-record']);
 const captain=report('reki','Reki Sorn','The Kites captain leaves a loop of silk on the low hoop for younger players to try to reach.','windholm','person',['public-267-skyball']);
 table({id:'skyball-scorers',series:'six-courts',year:315,title:'Skyball scoring honours',source:'Six Courts League annual',basis:'Goals in a single open division match, corrected scorebook.',region:'windholm',
  record:'The torn sash',recorder:'Six Courts League, five club seals',marks:[[striker,6],[captain,5]],links:['public-315-record','public-267-skyball'],
  account:'The Salt Gulls lost 7–6. A clerk entered a reserve’s attempt in the wrong column. Marr kept the scoring record and Sorn took home the match purse.'});

 const fighter=report('vara','Vara Esh','A north road Martial challenger who fights with a hooked staff and pays travelling expenses by escorting pack trains.','dravaryn','person',['reach-dravaryn-company']);
 const guard=report('sen','Sen Orin','A toll gate guard who trained on the narrow walk above the sluice. Her school wants the next bout fought on wet boards.','valedorn','person',['reach-valedorn-clan']);
 table({id:'bridge-bouts',series:'bridge-court',title:'The bridge challengers',source:'North road school circuit',basis:'Martial staff division. Clean victories before the first fall.',region:'dravaryn',
  record:'The nine planks',recorder:'Ironwatch marshals’ counterfoils',marks:[[fighter,8],[guard,8]],links:['reach-dravaryn-company'],
  account:'The judges shared the purse. Vara Esh hooked the hem of Sen Orin’s coat, and the two landed in the snow together. The north school is collecting coin for a rematch.'});

 const healer=report('neru','Neru Tir','A Living Transmutation grower whose reed mats root in wet stone. Boatmen take cuttings wherever the banks cave in.','elaris','person',['reach-elaris-company']);
 const priest=report('irel','Irel Moss','A Divine Mysticism celebrant whose congregation marks each occupied shelter with a blue rope.','valedorn','person',['reach-valedorn-company']);
 const seeker=report('adon','Adon Hale','A Soul practitioner who listens from the bridge for the answer of a buried voice. His sister leads the digging crew.','dravaryn','person',['reach-dravaryn-village']);
 const singer=report('sol','Sol Ker','A Spirit Covenant interpreter who shares the ferry toll with a spirit of the shallows.','lythria','person',['reach-lythria-company']);
 const spirit=report('reed','Reed Behind Rain','A spirit of the shallows who taps twice under a ferry plank when the landing is unsafe. It prefers to be paid in painted stones.','lythria','spirit',[singer,'reach-lythria-wilds']);
 table({id:'winter-shelters',series:'shelter-roll',title:'The winter honours roll',source:'Four Banks relief committee',basis:'Nights on flood watch countersigned by a shelter keeper.',region:'lythria',
  record:'Four banks, one watch',recorder:'Tidehaven shelter ledgers',marks:[[healer,24],[spirit,23],[singer,18],[priest,16],[seeker,12]],
  account:'The Living Transmutation beds held all winter. Reed Behind Rain kept five watches after Sol Ker fell ill and the Spirit Covenant clerk insisted on a separate entry. The Divine Mysticism shrine signed only for its own beds. Adon Hale’s Soul searches upstream have no keeper’s signature.'});

 const drake=e['reach-asteria-claimant']?.kind==='reported-beast'?'reach-asteria-claimant':report('suns','Nine Suns','A glasswing drake with a gap in its left crown.','asteria','beast',['reach-asteria-wilds']);
 const cat=report('moth','Sable Moth','A ridge cat with a pale blaze shaped like an open moth. It follows the glass hares when the salt is put out.','asteria','beast',['reach-asteria-wilds']);
 table({id:'ridge-watch',series:'ridge-watch',title:'Beasts of the winter ridge',source:'Ridge watch field circular',basis:'Separate nights seen at the salt blocks by two wardens.',region:'asteria',
  record:'A wing against the second dawn',recorder:'Ridge wardens, paired sighting slips',marks:[[drake,11],[cat,7]],links:['reach-asteria-wilds','reach-asteria-village'],
  account:'A gap in the drake’s left crown showed against the light. It pushed aside the drift to flush glass hares from the blocks. The wardens cancelled a bounty when they found three sets of tracks were all its own.'});
 return [b];
}
