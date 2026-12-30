// The two interactive GM pages are separate from script-free player scenes.
// Only the explicit Seal button can submit, through the existing draft owner.
import {randomBytes} from 'node:crypto';
import {paths,insignia} from './attainment-art.mjs';
import {anatomyLabels} from './system-windows.mjs';

const style=`
:root{color-scheme:dark;font:16px/1.55 system-ui,sans-serif;color:#e7dfed;background:#141220}
*{box-sizing:border-box}body{margin:0;padding:clamp(12px,4vw,36px)}
main{position:relative;max-width:42rem;margin:auto;padding:clamp(18px,5vw,48px);border:1px solid #b49a60;outline:1px solid #645234;outline-offset:-6px;background:radial-gradient(ellipse at 50% 8%,#2c2341,transparent 64%),#181525}
.corner{position:absolute;top:8px;left:8px;width:46px;color:#b49a60}.b,.d{left:auto;right:8px;transform:scaleX(-1)}.c,.d{top:auto;bottom:8px}.c{transform:scaleY(-1)}.d{transform:scale(-1)}
header,.plate,footer{text-align:center}header{color:#b49a60;letter-spacing:.24em;font:small-caps 1rem Georgia,serif}header svg{display:block;margin:0 auto 10px;width:56px}header strong{font-size:1.4rem;letter-spacing:.38em}header small{display:block;font-size:.69rem;margin-top:6px}
h1,h2,.rank{font:normal 1.65rem/1.2 Georgia,serif;color:#f0d9a4;margin:.6em 0;letter-spacing:normal}h1{font-size:clamp(1.75rem,6vw,2.5rem)}
hr{border:0;overflow:visible;height:1px;margin:1.4rem 0;background:linear-gradient(90deg,transparent,#b49a60,transparent)}hr:after{content:"";display:block;margin:auto;width:9px;height:9px;background:#b49a60;transform:translateY(-4px) rotate(45deg);outline:3px double #645234}
p{color:#d1c6de}small,footer{font-size:.82rem;color:#c6b5d8}label{display:block;color:#e5ca92;font-size:.9rem;margin-top:1rem}
button,select,input,textarea{border:1px solid #766449;border-radius:5px;color:inherit;font:inherit;background:#141220;min-height:44px;padding:8px 10px;max-width:100%}
select,input,textarea{display:block;width:100%;margin:.32rem 0;color:#f3ecf6}textarea{resize:vertical}input[type=checkbox]{display:inline-block;width:auto;min-height:0;margin-right:.5rem;accent-color:#d1ab63}
button{cursor:pointer;color:#eccf92;background:#271e37}button:hover,button[aria-current=true]{background:#453451;border-color:#f0d9a4}button:disabled{opacity:.4;cursor:default}:focus-visible{outline:2px solid #d6b2f6;outline-offset:3px}
nav,.controls{display:flex;gap:7px;flex-wrap:wrap;justify-content:space-between;margin:1.2em 0}nav button{flex:1 1 9em;font-size:.88rem}.controls button{flex:1}
.attainment{width:min(196px,100%);margin-top:1.5rem}.rank{color:#ceb4eb;font-size:1.2rem}.plate h2{margin:0}.plate p{max-width:30em;margin:1em auto}
#seal{width:100%;background:#e2c17e;color:#21172b;font-weight:bold}#review{overflow-wrap:anywhere}#review h3{font:1.1rem Georgia,serif;color:#f0d9a4;border-bottom:1px solid #645234;padding-bottom:.5rem}
#review dl{display:grid;grid-template-columns:minmax(0,2fr) minmax(0,3fr);gap:.55em .9em;font-size:.94rem}#review dd{margin:0}#review dt{color:#c6b5d8}
#notice,#read{color:#f0d9a4}#problem{color:#ffd1bc}#problem:empty,#notice:empty{display:none}[aria-invalid=true]{border-color:#ed9b7e}
#progress{text-align:center;color:#d6b2f6;font-size:.8rem;letter-spacing:.1em}#leaves h2{margin-top:0}#leaves{scroll-margin-top:1.2rem}#read{display:block;text-align:center;padding:.8rem}
main{min-width:0;overflow-wrap:anywhere}header strong{padding-left:.38em}h1,h2{text-wrap:balance}
#review h3{display:flex;gap:.7rem;align-items:center;justify-content:space-between;margin:.8rem 0}
#review h3 button{font:normal .9rem system-ui,sans-serif;border:0;background:transparent;text-decoration:underline;text-underline-offset:.25em}
#review h3 button:hover{color:#fff3d0}#review dd{white-space:pre-wrap}
#fix{display:block;margin:.9rem auto;width:100%;border-color:#ed9b7e;color:#ffd1bc}
#ancestry,#instruction{border-left:1px solid #b49a60;padding-left:.85rem}
#instruction:empty{display:none}#stage,#discipline{min-width:0;text-overflow:ellipsis}
#art{display:grid;place-items:center}#caption{max-width:32em}.rank{letter-spacing:.04em}
#progress:focus{outline:none}#review h2{margin-top:1.25rem}
label small{display:block}#workplace:empty{display:none}
::placeholder{color:#bcb0cb;opacity:1}
@media(min-width:610px){nav{display:grid;grid-template-columns:repeat(5,minmax(0,1fr))}nav button{padding-inline:4px;line-height:1.35;text-wrap:balance}}
[hidden]{display:none!important}
@media(max-width:480px){
 body{padding:10px}main{padding:22px 19px}label{font-size:1rem}select{padding-right:1.1rem}
 .corner{width:34px}header svg{width:42px}header strong{font-size:1.2rem}header small{letter-spacing:.18em}
 h1{font-size:1.72rem}h2{font-size:1.45rem}hr{margin:1rem 0}nav button{flex-basis:43%;padding:7px 5px}
 #review dl{display:block}#review dt{font-size:.82rem}#review dd{margin-bottom:.65rem}
 .attainment{margin-top:1rem}#caption{font-size:.94rem}.rank{font-size:1.02rem}
}
@media(max-height:750px){.plate .attainment{width:min(164px,100%)}}
@media(min-width:580px){#leaves section{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));column-gap:1.1rem;align-items:start}#leaves :is(h2,p,label:has(textarea),label:has(#training),label:has(#job),label:has(#lineage),small){grid-column:1/-1}}

`;
const corner=cls=>`<svg aria-hidden="true" class="corner ${cls}" viewBox="0 0 50 50" fill="none" stroke="currentColor"><path d="M1 46V1H46M7 35V7H35M1 20L20 1M7 17Q24 28 17 7M10 10L29 29M13 20L20 13"/></svg>`;
function page(title,content,code,canSeal=false){
 const nonce=randomBytes(18).toString('base64');
 const policy=`default-src 'none'; style-src 'nonce-${nonce}'; script-src 'nonce-${nonce}'; ${canSeal?"connect-src 'self'; ":''}base-uri 'none'; form-action 'none'; frame-ancestors 'none'`;
 const html=`<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${title} · Elyndra</title><style nonce="${nonce}">${style}</style><body><main>
 ${['a','b','c','d'].map(corner).join('')}<header><svg viewBox="0 0 60 60" aria-hidden="true" stroke="currentColor" fill="none"><circle cx="30" cy="30" r="27"/><path d="M30 1L56 44H4ZM30 59L4 16H56ZM30 11L41 30 30 49 19 30Z"/></svg>
 <strong>ELYNDRA</strong><small>THE LIVING CHRONICLE</small><h1>${title}</h1></header><hr>
 ${content}<noscript>Local controls require JavaScript.</noscript></main><script nonce="${nonce}">"use strict";${code}</script></body></html>`;
 return {html,policy};
}
// The same catalogues may be embedded in script tags and chat code fences.
const data=value=>JSON.stringify(value).replaceAll('<','\\u003c').replaceAll('`','\\u0060');
function archiveControls(){
 const get=id=>document.getElementById(id),discipline=get('discipline'),stage=get('stage');
 function roman(n){
  let text='';
  for(const [value,glyph] of [[10,'X'],[9,'IX'],[5,'V'],[4,'IV'],[1,'I']])while(n>=value){text+=glyph;n-=value;}
  return text;
 }
 function label(path,i){return path[0]==='arcane'&&i===0?'Spark · 0':path[2]+' '+roman(i+(path[0]==='arcane'?0:1));}
 function show(i){
  const path=paths[discipline.selectedIndex];
  if(!path[3][i])return;
  stage.selectedIndex=i;
  get('art').innerHTML=insignia(path[0],i);
  get('rank').textContent=path[1]+' · '+label(path,i);
  get('title').textContent=path[3][i];
  get('caption').textContent=path[5];
  get('prev').disabled=i===0;get('next').disabled=i===path[3].length-1;
 }
 function reset(){
  const path=paths[discipline.selectedIndex];
  stage.replaceChildren(...path[3].map((name,i)=>new Option(label(path,i)+(path[0]==='arcane'&&!i?'':' · '+name),String(i))));
  show(0);
 }
 discipline.replaceChildren(...paths.map(([key,name])=>new Option(name,key)));
 discipline.onchange=reset;stage.onchange=()=>show(stage.selectedIndex);
 get('prev').onclick=()=>show(stage.selectedIndex-1);get('next').onclick=()=>show(stage.selectedIndex+1);
 reset();
}
export function renderAttainmentArchive(){
 return page('Archive of Attainment',`<footer>Design preview · No character progress is shown</footer>
 <label>Discipline<select id="discipline"></select></label>
 <div class="plate" aria-live="polite"><div id="art"></div><div class="rank" id="rank"></div><h2 id="title"></h2><p id="caption"></p></div>
 <label>Attainment<select id="stage"></select></label><div class="controls"><button id="prev">Previous</button><button id="next">Next</button></div>
 <footer>Each path follows its own laws. Godhood is a separate divine order.</footer>`,
 `const paths=${data(paths)};\n${insignia.toString()}\n(${archiveControls.toString()})();`);
}

// The world-view route also carries private GM facts, history, the RNG seed
// and NPC references. Pass a positive selection of creation fields only.
function originCatalogue(view){
 const {locations,families,jobs,disciplines,ancestries,training}=view.characterOptions;
 // Work is a trade in a particular town. Earlier guild membership is
 // chosen separately, even if several guilds offer the same work.
 const names=new Map((view.institutions??[]).map(x=>[x.id,x.name]));
 const work=new Map();
 for(const {id,location,profession,skill} of jobs){
  const key=JSON.stringify([location,profession,skill]);
  if(!work.has(key))work.set(key,{location,profession,skill,employers:[]});
  work.get(key).employers.push({id,name:names.get(id)??id.replaceAll('-',' ')});
 }
 return {
  revision:view.revision,era:view.era,year:view.year,
  locations:locations.map(({id,name,region})=>({id,name,region})),
  families:families.map(({id,name,noble,cultivationCustom,parents})=>({id,name,noble,cultivationCustom,
   parents:parents.map(({id,name,location,race})=>({id,name,location,race}))})),
  jobs:[...work.values()],
  training:training.map(({location,discipline,law,kind,targetId,institution,family})=>({location,discipline,law,kind,targetId,institution,family})),
  disciplines,ancestries:ancestries.map(({id,name,adultYears,startingAgeLimit,paths,functions,subtypes})=>({
   id,name,adultYears,startingAgeLimit,paths,functions,
   subtypes:subtypes.map(({id,name,functions})=>({id,name,functions}))
  })),anatomyLabels
 };
}

export function renderThreadOfOrigin(view){
 return originPage(view,true);
}

// A chat preview only prepares choices to send back in conversation. Keep
// the live seal handler and record link out of the document altogether.
export function renderOriginPreview(view){
 return originPage(view,false).html;
}

function originPage(view,hosted){
 if(view.filled!==true)throw Error('world-fill-required');
 return page('The Thread of Origin',`<p id="era" class="plate"></p>
 <p>Where will your thread enter the chronicle? Write what you know. Leave the rest to fate.</p>
 <label><input type="checkbox" id="randomise">Randomise all character choices</label>
 <nav id="tabs" aria-label="Origin sections"></nav><p id="progress" tabindex="-1"></p>
 <p id="problem" role="alert"></p><div id="leaves"></div>
 <div id="review"></div><button id="fix" hidden></button><p id="notice" role="status" tabindex="-1"></p>
 ${hosted?'<a id="read" href="/origin/record" hidden>Read the saved personal record</a>':''}
 <div class="controls"><button id="prev">Previous</button><button id="next">Next</button></div>
 ${hosted?'<button id="seal" hidden>Seal my origin</button><hr><footer>Only the seal creates a character. Browsing spends no time.</footer>':
 '<hr><footer>Local draft only. Send your choices in chat when ready. Nothing here creates a character.</footer>'}`,
 `(${originControls.toString()})(${data(originCatalogue(view))},${hosted?hostedSeal.toString():'null'});`,hosted);
}

function originControls(book,installSeal){
 const get=id=>document.getElementById(id),fields={},leaves=[],tabs=[],titles=[
  'Identity and blood','Homeland and lineage','Life before the story','The path of power','The unwritten soul'
 ];
 const fate=['random','Leave to fate'],none=['none','None'],pretty=s=>s.replaceAll('-',' '),named=x=>[x.id,x.name];
 const anatomyName=k=>Object.hasOwn(book.anatomyLabels,k)?book.anatomyLabels[k]:pretty(k);
 const node=(tag,root,text)=>{const el=document.createElement(tag);if(text)el.textContent=text;root.append(el);return el;};
 const val=id=>fields[id].control.value.trim();
 const active=id=>!fields[id].label.hidden;
 const show=(id,on)=>{fields[id].label.hidden=!on;};
 // Preserve an explicit choice even if a later field makes it unavailable.
 // A temporary conflict is reversible and can never silently submit a default.
 const conflicts=new Set();
 const options=(id,rows)=>{
  const {control:el,pick}=fields[id],was=pick?.value??el.value;
  if(pick&&!rows.some(([v])=>v===was)){
   conflicts.add(id);rows=[...rows,[was,pick.label+' · incompatible']];
  }else conflicts.delete(id);
  el.replaceChildren(...rows.map(([value,label])=>new Option(label,value)));
  if(rows.some(([v])=>v===was))el.value=was;
 };
 let section=0;
 const state={busy:false,submitted:false};
 get('era').textContent=[book.era,book.year].filter(x=>x!=null).join(' · ');
 titles.forEach((title,i)=>{
  const tab=node('button',get('tabs'),title);tab.onclick=()=>open(i);tabs.push(tab);
  const leaf=node('section',get('leaves'));node('h2',leaf,title);leaves.push(leaf);
 });
 function field(i,id,title,choices,help){
  const label=node('label',leaves[i],title);
  const prompt=choices==='notes'||choices==='age';
  const control=node(Array.isArray(choices)?'select':choices==='notes'?'textarea':'input',label);
  control.id=id;fields[id]={title,label,control,section:i};
  if(Array.isArray(choices))options(id,choices);
  else{
   if(choices==='age'){control.type='number';control.min='1';}
   else control.maxLength=choices==='notes'?500:80;
   control.placeholder=prompt&&help?help:'Leave to fate';
  }
  if(help&&!prompt){
   const hintId=id+'-hint';
   node('small',label,help).id=hintId;
   control.setAttribute('aria-describedby',hintId);
  }
  control.onchange=()=>{
   const value=val(id);
   if(Array.isArray(choices))fields[id].pick=['','random','none'].includes(value)?null:
    {value,label:control.selectedOptions[0].textContent};
   get('notice').textContent='';
   refresh();
  };
 }
 field(0,'playerName','Name');field(0,'gender','Gender');field(0,'playerAge','Age in years','age');
 field(0,'race','Primary ancestry',[fate,...book.ancestries.map(named)]);
 field(0,'subtype','Ancestral branch',[],'A chosen branch limits the compatible ancestry and birthplace.');
 field(0,'second','Additional ancestry',[none,...book.ancestries.map(named)]);
 field(0,'variant','Second branch',[]);field(0,'expression','Inherited physical trait',[]);
 const ageHint=node('p',leaves[0]);ageHint.id='ancestry';ageHint.setAttribute('aria-live','polite');
 field(1,'location','Starting settlement',[fate,...book.locations.map(x=>[x.id,x.name+' · '+pretty(x.region)])]);
 field(1,'upbringing','Childhood home',[['','Same as starting settlement'],fate,...book.locations.map(named)]);
 field(1,'lineage','Household',[]);
 field(1,'parent','Recorded parent',[]);field(1,'otherParent','Second recorded parent',[]);
 field(1,'title','Standing in the house',[['recognised','Recognised descendant'],['untitled','Untitled relative']]);
 field(1,'parentNames','Local parent names',null,'Enter one or two names. Separate two names with a comma.');
 const custom=node('p',leaves[1]);
 field(2,'origin','Background',[],'Scholars seek admission. A working history records real experience without promising a licence.');
 field(2,'job','Local work',[]);
 const workplace=node('small',fields.job.label);workplace.id='workplace';
 fields.job.control.setAttribute('aria-describedby','workplace');
 field(2,'years','Years of work','age','Two years by default');
 field(2,'priorInstitution','Earlier membership',[]);field(2,'priorPractice','Work experience',[fate,['routine','Routine'],['skilled','Skilled']]);
 field(2,'possessions','Opening supplies',[fate,none,['provisions','Local provisions']]);
 const disciplineChoices=book.disciplines.map(id=>[id,({transmutation:'Living Transmutation',covenant:'Spirit Covenant',mysticism:'Divine Mysticism'})[id]??id[0].toUpperCase()+id.slice(1)]);
 field(3,'discipline','Discipline',[fate,...disciplineChoices],
  'A discipline names a path to study. Attainment, access and inheritance depend on the established world.');
 field(3,'nativeLaw','Local tradition',[]);
 field(3,'nativeHistory','Prior training',[none,fate,['introductory','Introductory'],['experienced','Experienced']]);
 field(3,'training','Opening practice',[]);
 const trainingHint=node('p',leaves[3]);trainingHint.id='instruction';
 field(4,'traits','Temperament',null,'Separate traits with commas.');
 field(4,'speech','Speaking style');
 field(4,'autonomy','Dialogue choices',[['manual','I choose my words'],['mundane','Allow routine courtesies']]);
 field(4,'aspirations','Aspirations','notes','What do you hope for?');
 field(4,'contextRequest','Personal circumstances for the GM','notes','Optional requests about family, history or education');
 node('small',leaves[4],'Requests guide the GM. They grant no equipment, ranks or permissions.');
 const family=()=>book.families.find(f=>val('lineage')==='family:'+f.id);
 const ancestry=id=>book.ancestries.find(r=>r.id===val(id));
 const primary=()=>ancestry('race')??book.ancestries.find(r=>r.subtypes.some(x=>x.id===val('subtype')));
 const local=x=>val('location')==='random'||val('location')===x.location;
 const towns=new Map(book.locations.map(x=>[x.id,x.name]));
 const job=()=>val('origin')==='experienced-worker'?book.jobs[val('job')]:undefined;
 const startingTown=()=>val('location')==='random'?job()?.location??'random':val('location');
 function refresh(){
  const chosenRace=ancestry('race'),second=ancestry('second');
  const variants=chosenRace?chosenRace.subtypes:book.ancestries.flatMap(r=>r.subtypes);
  options('subtype',[['',chosenRace?'No specific branch':'Leave to fate'],...variants.map(named)]);
  show('subtype',variants.length>0||conflicts.has('subtype'));
  options('variant',[['','No specific branch'],...(second?.subtypes??[]).map(named)]);
  show('variant',second&&(second.subtypes.length||conflicts.has('variant')));
  const traits=(r,id)=>r?.subtypes.find(x=>x.id===val(id))?.functions??r?.functions??[];
  const race=primary(),abilities=traits(race,'subtype');
  const inherited=traits(second,'variant').filter(t=>!abilities.includes(t));
  options('expression',[['','No expression'],...inherited.map(t=>[t,anatomyName(t)])]);
  show('expression',second&&(inherited.length||conflicts.has('expression')));
  ageHint.textContent=race?race.name+' adulthood begins at '+race.adultYears+' years. Maximum starting age is '+race.startingAgeLimit+'. Family history may narrow this range.'+
   (abilities.length?' Natural traits include '+abilities.map(anatomyName).join(' and ')+'.':''):'Age and ancestry must fit the chosen family and background.';
  const families=book.families.filter(f=>f.parents.some(local));
  options('lineage',[fate,['none','No generated household'],['local','Local household'],...families.map(f=>['family:'+f.id,f.name])]);
  const f=family(),parents=f?.parents.filter(local)??[],parentLabel=p=>[p.id,p.name+' · '+pretty(p.race)];
  options('parent',[['','Family line'],...parents.map(parentLabel)]);
  options('otherParent',[['','No second parent'],...parents.filter(p=>p.id!==val('parent')).map(parentLabel)]);
  show('parent',f);show('otherParent',f&&val('parent')&&(parents.length>1||conflicts.has('otherParent')));show('title',f?.noble);
  show('parentNames',val('lineage')==='local');
  const titled=f?.noble&&val('title')==='recognised',restricted=titled&&f.cultivationCustom!=='permitted';
  custom.textContent=restricted?'This house restricts personal cultivation while you hold a title. Kinship remains if you relinquish it.':titled?'House custom permits cultivation under the discipline’s own laws.':f?'Recorded parents determine compatible ancestry and age.':'Choose a family already here or leave room for an ordinary local household.';
  const jobs=book.jobs.map((x,i)=>[String(i),towns.get(x.location)+' · '+pretty(x.profession)+' · '+pretty(x.skill)]).filter(([i])=>local(book.jobs[i]));
  options('origin',titled?[['noble-descendant','Recognised house descendant']]:[fate,['commoner','Ordinary resident'],['prospective-scholar','Prospective scholar'],...(jobs.length?[['experienced-worker','Experienced worker']]:[])]);
  const worker=val('origin')==='experienced-worker';
  options('job',[fate,...jobs]);
  const work=job(),town=startingTown();
  options('priorInstitution',[none,fate,...(work?.employers??[]).map(named)]);
  workplace.textContent=work&&!conflicts.has('job')?'Your work in '+pretty(work.profession)+' ('+pretty(work.skill)+') places you in '+towns.get(work.location)+'.':'';
  for(const k of ['job','years','priorInstitution','priorPractice'])show(k,worker);
  options('discipline',[fate,...disciplineChoices.filter(([id])=>id==='none'||!race?.paths||race.paths.includes(id))]);
  const chosen=val('discipline');
  const eligible=book.training.filter(t=>(town==='random'||t.location===town)&&t.discipline===chosen&&(!t.family||t.family===f?.id)&&(!t.institution||worker&&t.institution===val('priorInstitution')));
  const laws=[...new Set(eligible.map(t=>t.law))];
  options('nativeLaw',laws.map(k=>[k,pretty(k)]));
  const available=eligible.filter(t=>t.law===val('nativeLaw'));
  options('training',[['','Follow local instruction'],...available.map(t=>[t.targetId,pretty(t.kind)+' · '+pretty(t.targetId)])]);
  const canTrain=!restricted&&eligible.length&&(!race||!val('playerAge')||Number(val('playerAge'))>=race.adultYears);
  const studying=val('nativeHistory')!=='none';
  show('nativeHistory',canTrain||studying);
  show('nativeLaw',canTrain&&studying);
  show('training',canTrain&&['introductory','experienced'].includes(val('nativeHistory')));
  if(!canTrain&&studying)conflicts.add('nativeHistory');else conflicts.delete('nativeHistory');
  trainingHint.textContent=restricted?custom.textContent:canTrain?'Prior study uses local instruction. The engine checks age, resources and prerequisites.':'Select an available discipline and a compatible home to specify local training. You can describe other circumstances in the final section.';
  review();
 }
 const split=id=>val(id).split(',').map(x=>x.trim()).filter(Boolean);
 const traits=()=>[...new Set(split('traits'))];
 function selection(){
  if(get('randomise').checked)return {creation:{randomize:true}};
  const f=family(),c={origin:val('origin'),gender:val('gender')||'random',race:val('race'),discipline:val('discipline'),possessions:val('possessions')};
  for(const key of ['subtype','upbringing','aspirations','contextRequest'])if(active(key)&&val(key))c[key]=val(key);
  if(ancestry('second'))c.mixedHeritage={race:val('second'),...(val('variant')?{subtype:val('variant')}:{}),...(val('expression')?{expression:val('expression')}:{})};
  if(f){
   c[c.origin==='noble-descendant'?'house':'familyId']=f.id;
   if(val('parent'))c.parents=[val('parent'),...(active('otherParent')&&val('otherParent')?[val('otherParent')]:[])];
  }else c.family=val('lineage');
  if(active('parentNames')&&val('parentNames'))c.parentNames=split('parentNames');
  if(active('job')){
   if(job()){c.profession=job().profession;c.skill=job().skill;}
   if(val('years'))c.years=Number(val('years'));
   c.priorInstitution=val('priorInstitution');c.priorPractice=val('priorPractice');
  }
  if(active('nativeHistory')){
   c.nativeHistory=val('nativeHistory');
   if(c.nativeHistory!=='none')c.nativeLaw=val('nativeLaw');
   if(active('training')&&val('training'))c.nativeTraining=[val('training')];
  }
  c.persona={traits:val('traits')?traits():'random',speech:val('speech')||'random',autonomy:val('autonomy')};
  return {playerName:val('playerName')||'random',playerAge:val('playerAge')?Number(val('playerAge')):'random',location:startingTown(),creation:c};
 }
 function problem(){
  if(get('randomise').checked)return;
  for(const id of conflicts)if(active(id))return [id,'Your choice for '+fields[id].title.toLowerCase()+' no longer fits. Restore the earlier choices or select another option.'];
  if(primary()?.id===val('second'))return ['second','Choose a different additional ancestry or select None.'];
  const race=primary(),age=Number(val('playerAge'));
  if(fields.playerAge.control.validity?.badInput)return ['playerAge','Enter a whole age or clear the field to leave it to fate.'];
  if(val('playerAge')&&(!Number.isSafeInteger(age)||age<1||race&&age>race.startingAgeLimit))return ['playerAge','Choose a whole age within the starting range for this ancestry.'];
  if(active('years')){
   const years=Number(val('years')||2);
   if(fields.years.control.validity?.badInput||!Number.isSafeInteger(years)||years<2||age&&race&&age<race.adultYears+years)return ['years','Work history needs at least two full years after adulthood.'];
  }
  if(active('parentNames')&&val('parentNames')){
   const count=split('parentNames').length;
   if(count>2||!count||ancestry('second')&&count!==2)return ['parentNames','Enter one or two names. Mixed family ancestry needs two parents.'];
  }
  if(val('traits')&&!traits().length)return ['traits','Enter a trait or clear the field to leave temperament to fate.'];
 }
 function review(){
  if(state.busy||state.submitted)return;
  const all=get('randomise').checked,issue=problem(),review=get('review');
  const fix=get('fix');
  fix.hidden=!issue||section!==4;
  if(issue)fix.textContent='Review '+fields[issue[0]].title.toLowerCase();
  get('problem').textContent=issue?titles[fields[issue[0]].section]+' — '+issue[1]:'';
  for(const [id,f] of Object.entries(fields))f.control.setAttribute('aria-invalid',String(issue?.[0]===id));
  if(installSeal)get('seal').disabled=!!issue;
  if(section!==4)return;
  review.replaceChildren();
  if(all){
   review.textContent='All character choices are delegated to fate. Uncheck randomisation to return to your manual choices.';
   if(!installSeal)draft('Leave all character choices to fate.');
   return;
  }
  const lines=[];
  node('h2',review,'Review your origin');
  titles.forEach((title,i)=>{
   const heading=node('h3',review,title),edit=node('button',heading,'Edit');
   edit.setAttribute('aria-label','Edit '+title);
   edit.onclick=()=>go(i);
   const summary=node('dl',review);
   for(const [id,f] of Object.entries(fields)){
    if(f.section!==i||!active(id))continue;
    let value=f.control.selectedOptions?.[0]?.textContent||val(id)||(id==='years'?'2':['aspirations','contextRequest'].includes(id)?'None':'Leave to fate');
    if(id==='location'&&val(id)==='random'&&job())value=towns.get(startingTown())+' · from local work';
    if(id==='traits'&&traits().length)value=traits().join(', ');
    if(id==='parentNames'&&split(id).length)value=split(id).join(', ');
    node('dt',summary,f.title);node('dd',summary,value);
    if(!installSeal)lines.push(f.title+' — '+value);
   }
  });
  if(!installSeal&&!issue)draft(lines.join('\n'));
 }
 function draft(message){
  const box=node('textarea',node('label',get('review'),'Copy these choices into chat'));
  box.readOnly=true;box.rows=5;box.value=message;
  box.onfocus=()=>box.select();
 }
 function open(i){
  if(i<0||i>=leaves.length||state.busy||state.submitted)return;
  section=i;
  const last=i===leaves.length-1,all=get('randomise').checked;
  leaves.forEach((leaf,j)=>{leaf.hidden=all||j!==i;tabs[j].setAttribute('aria-current',String(j===i));});
  get('tabs').hidden=all;get('prev').disabled=!i;get('prev').hidden=all;
  get('progress').textContent=all?'FULL DELEGATION':'SECTION '+(i+1)+' OF '+leaves.length;
  get('next').hidden=last;get('review').hidden=!last;
  if(installSeal)get('seal').hidden=!last;
  refresh();
 }
 function go(i){
  if(state.submitted||state.busy)return;
  open(i);get('progress').focus?.({preventScroll:true});get('progress').scrollIntoView({block:'start'});
 }
 get('fix').onclick=()=>{
  const issue=problem();
  if(!issue)return;
  const f=fields[issue[0]];go(f.section);f.control.focus?.();
 };
 get('prev').onclick=()=>go(section-1);get('next').onclick=()=>go(section+1);
 get('randomise').onchange=()=>open(get('randomise').checked?4:0);
 get('leaves').oninput=review;
 if(installSeal)installSeal({get,fields,open,selection,book,state,ready:()=>section===4&&!problem()});
 open(0);
}

function hostedSeal({get,fields,open,selection,book,state,ready}){
 const guidance={
  race:'Check the ancestry against the selected branch and recorded parents.',
  second:'Choose a compatible second ancestry or another starting settlement.',
  subtype:'This settlement has no compatible local ancestry. Check the branch, age and household or choose another home.',
  playerAge:'Check the age against ancestry, older siblings and recorded parents.',
  location:'Choose a settlement that fits this household and background.',
  parent:'Choose recorded parents living in the same starting settlement.',
  parentNames:'Check the number and names of local parents.',
  lineage:'This household does not fit the selected ancestry and age.',
  origin:'Choose a background compatible with the household and occupation.',
  years:'Check the years of work against the age of adulthood.',
  job:'This occupation is not available at the selected settlement.',
  discipline:'Choose a path open to your primary ancestry, another home or no starting discipline.',
  training:'Choose local instruction that fits your age, tradition, family and membership.'
 };
 function lock(on){
  state.busy=on;
  for(const f of Object.values(fields))f.control.disabled=on;
  get('randomise').disabled=get('seal').disabled=on;
 }
 get('seal').onclick=async()=>{
  if(state.busy||state.submitted||!ready())return;
  const request={intent:'gameplay-world-finalize',expectedRevision:book.revision,creationOptions:selection()};
  const notice=get('notice');
  lock(true);notice.textContent='Inscribing your origin…';
  try{
   const r=await fetch('/origin',{method:'POST',headers:{'Content-Type':'application/json'},credentials:'same-origin',body:JSON.stringify(request)});
   const reply=await r.json();
   if(r.ok&&Number.isSafeInteger(reply.revision)&&reply.actorId){
    state.submitted=true;notice.textContent='Origin sealed. Your personal record is ready.';
    for(const id of ['tabs','leaves','seal','prev','review','progress'])get(id).hidden=true;
    get('read').hidden=false;
   }else if(reply.status==='rejected'){
    lock(false);
    if(reply.reason==='world-draft-changed'){
     notice.textContent='The world has changed. Reopen the draft to review the updated choices.';
     lock(true);get('read').href='/origin';get('read').textContent='Open the updated world';get('read').hidden=false;
    }else{
     if(Object.hasOwn(guidance,reply.field)&&!get('randomise').checked){
      const f=fields[reply.field];open(f.section);
      notice.textContent='Your selections are still here.';
      f.control.setAttribute('aria-invalid','true');
      get('problem').textContent=guidance[reply.field];
      get('problem').scrollIntoView({block:'center'});
     }else notice.textContent='Check age, ancestry, family, work and training. Your selections are still here.';
    }
   }else throw Error('unconfirmed');
  }catch{
   state.submitted=true;notice.textContent='The result is unconfirmed. Check for a saved record before trying again.';
   get('read').textContent='Check for a saved character';get('read').hidden=false;
   return;
  }
  if(state.submitted)window.location.replace('/origin/record');
 };
}
