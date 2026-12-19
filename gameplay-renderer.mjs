// LC-01 local visual rendering. Pure formatting of already authorised
// projections and confirmed receipts. No world access, rolls or writes.
// Stage art is selected only from the rank row in this authorised record.
import {attainedInsignia} from './attainment-art.mjs';
import {personalRecordSections} from './system-windows.mjs';
const text=x=>typeof x==='number'||typeof x==='string'||typeof x==='boolean'?String(x):'';
const esc=x=>text(x).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const motifs={
 martial:'M12 3V21M7 8L12 3L17 8M6 15L12 21L18 15M5 12H19',
 arcane:'M12 2A10 10 0 1 0 12 22A10 10 0 1 0 12 2M12 5A7 7 0 1 0 12 19A7 7 0 1 0 12 5',
 runic:'M3 3H21V21H3ZM7 17V7L17 17V7M7 12H17',
 soul:'M12 2C5 8 4 13 12 22C20 13 19 8 12 2ZM12 7V17',
 dimensional:'M12 2L22 8V16L12 22L2 16V8ZM2 8L12 14L22 8M12 14V22',
 transmutation:'M6 3C21 8 3 16 18 21M18 3C3 8 21 16 6 21M8 7H16M8 17H16',
 covenant:'M8 3A8 8 0 1 0 8 19A8 8 0 1 0 8 3M16 5A8 8 0 1 0 16 21A8 8 0 1 0 16 5',
 mysticism:'M12 2L15 9L22 12L15 15L12 22L9 15L2 12L9 9ZM12 7V17',
 godhood:'M12 2L21 7V17L12 22L3 17V7ZM12 6L17 12L12 18L7 12Z'
};
const pathFor={
 'martial-techniques':'martial',cultivation:'martial','arcane-spells':'arcane','arcane-principles':'arcane',arcaneCultivation:'arcane','spell-application':'arcane','runic-patterns':'runic',runicCultivation:'runic',soulCultivation:'soul',divinity:'godhood',patronage:'godhood'
};
const families={'combat-position':'military','combat-actions':'military','combat-defence':'military','combat-movement':'military','local-journey':'travel','administrative-orders':'noble',academy:'academy','academic-register':'academy',arena:'academy','arena-ranking':'academy','arena-update':'academy',military:'military','military-update':'military','combat-strike':'military','combat-exchange':'military','incoming-combat':'military','combat-area':'military',domain:'noble',treasury:'noble',politics:'noble','civic-update':'noble',religion:'temple',divinity:'temple',artifacts:'artisan',commissions:'artisan','inventory-change':'artisan',career:'artisan',skills:'artisan',exploration:'travel','realm-atlas':'travel','rift-atlas':'travel','natural-routes':'travel',party:'travel'};
// The fallback renderer consumes the same known lineage as native chat.
// It names actual edges, not a guessed relationship or inferred heir.
function renderLineage(lineage){
 if(!lineage?.edges?.length)return '';
 const nodes=new Map(lineage.nodes.map(n=>[n.id,n]));
 const branches=new Map(),links=[];
 // Join only confirmed biological co-parents of the same child. Social
 // relationships remain independent and retain their actual kind.
 for(const e of lineage.edges){
  if(!nodes.has(e.from)||!nodes.has(e.to))continue;
  const key=e.kind==='parent'?e.to:e;
  if(!branches.has(key))branches.set(key,{kind:e.kind,child:nodes.get(e.to),parents:[]});
  branches.get(key).parents.push(nodes.get(e.from));
 }
 const name=n=>'<strong>'+esc(n.name)+'</strong>';
 for(const {parents,child,kind} of branches.values()){
  const role=kind==='parent'?(parents.length===1?'Parent':'Parents'):kind.replaceAll('-',' ');
  links.push('<li'+(parents.length===2?' class="pair"':'')+'>'+parents.map(name).join('')+
   '<span>'+esc(role[0].toUpperCase()+role.slice(1))+' of</span>'+name(child)+'</li>');
 }
 return links.length?'<ul class="lineage" aria-label="Disclosed family relationships">'+links.join('')+'</ul>':'';
}
function renderRows(rows){return (rows??[]).filter(x=>text(x.value)!=='').map(x=>'<dt>'+esc(x.label)+'</dt><dd>'+esc(x.value)+(x.unit?' <small>'+esc(x.unit)+'</small>':'')+'</dd>').join('');}
// LC-01: combine only records already selected by the caller. The
// character is the header, not an extra status/resource panel. Tabs are
// local presentation; selecting one cannot request an engine action.
const profileSeal='<svg class="profile-seal" viewBox="0 0 72 72" aria-hidden="true"><g fill="none" stroke="currentColor"><path d="M36 2L65 19V53L36 70L7 53V19Z M36 9L59 22V50L36 63L13 50V22Z"/><circle cx="36" cy="36" r="19"/><path d="M36 14L42 30L58 36L42 42L36 58L30 42L14 36L30 30Z"/><path d="M36 25L47 36L36 47L25 36Z"/></g></svg>';
function renderSelected(windows,personalRecord){
 const character=windows.find(p=>p.kind==='character');
 if(!character)return windows.map(renderRecord).join('');
 const sections=personalRecord?.sections??personalRecordSections(windows.filter(w=>!['domain','treasury'].includes(w.kind)));
 const groups=sections.map(({title,records})=>({name:title,records:windows.filter(p=>records.includes(p.kind))})).filter(g=>g.records.length);
 const grouped=new Set(groups.flatMap(x=>x.records));
 // A basic identity has no gratuitous tabs or empty sections.
 if(!groups.length||!personalRecord&&groups.length===1&&groups[0].records.length===1)return windows.map(renderRecord).join('');
 const choices=groups.length>1?groups.map((g,i)=>'<input type="radio" name="personal-record" id="personal-record-'+i+'"'+(i===0?' checked':'')+'><label for="personal-record-'+i+'">'+esc(g.name)+'</label>').join(''):'';
 const body=groups.map(g=>'<div class="profile-leaf" aria-label="'+esc(g.name)+'">'+g.records.map(renderRecord).join('')+'</div>').join('');
 const profile='<section class="profile" aria-label="Personal record"><div class="profile-heading">'+profileSeal+'<p>THE LIVING CHRONICLE</p><h2>'+esc(character.title)+'</h2><div class="inscription" aria-hidden="true">◆</div></div><fieldset class="profile-book'+(groups.length===1?' single':'')+'"><legend>Personal record sections</legend>'+choices+'<div class="profile-body">'+body+'</div></fieldset></section>';
 return windows.map(p=>p===character?profile:grouped.has(p)?'':renderRecord(p)).join('');
}
function renderRecord(p){
 const native=pathFor[p.kind]??(Object.hasOwn(motifs,p.kind)?p.kind:null);
 const family=Object.hasOwn(families,p.kind)?families[p.kind]:native==='mysticism'||native==='godhood'?'temple':native==='runic'||native==='transmutation'?'artisan':native?'academy':'ordinary';
 const motif=attainedInsignia(p)||(native?'<svg class="motif" viewBox="0 0 24 24" aria-hidden="true"><path d="'+motifs[native]+'"/></svg>':'');
 const rows=renderRows(p.rows);
 const sections=(p.sections??[]).filter(x=>x.rows?.length).map(x=>'<details class="record-detail"><summary>'+esc(x.title)+'</summary><dl>'+renderRows(x.rows)+'</dl></details>').join('');
 const meters=(p.meters??[]).filter(x=>Number.isFinite(x.current)&&Number.isFinite(x.maximum)&&x.maximum>0).map(x=>'<div class="measure"><div><span>'+esc(x.label)+'</span><span>'+esc(x.current)+' / '+esc(x.maximum)+(x.unit?' '+esc(x.unit):'')+'</span></div><meter min="0" max="'+x.maximum+'" value="'+Math.max(0,Math.min(x.maximum,x.current))+'"></meter></div>').join('');
 // Ordinary spoken lines belong to narration, not a stat box. Only the
 // exact authorised reply is shown, without synthesising extra speech.
 if(p.kind==='dialogue')return p.dialogue?.reply?'<blockquote class="speech">'+esc(p.dialogue.reply)+'</blockquote>':'';
 const lineage=renderLineage(p.lineage);
 if(!rows&&!meters&&!lineage&&!sections&&p.tone!=='warning')return '';
 return '<section class="record '+family+(p.tone==='warning'?' warning':'')+'" data-kind="'+esc(p.kind)+'"><h2>'+motif+esc(p.title)+'</h2>'+(rows?'<dl>'+rows+'</dl>':'')+meters+lineage+sections+'</section>';
}
const css=`
.record .attainment{width:3.2rem;height:3.2rem;flex:none;vertical-align:middle;margin-right:.5rem}
:root{color-scheme:dark;background:#121120;color:#e8e2ec;font-family:system-ui,sans-serif}body{margin:0}main{max-width:46rem;margin:auto;padding:1.1rem}header{color:#cfb982;border-bottom:1px solid #8e7950;padding:.4rem 0 .9rem;letter-spacing:.16em;font-size:.78rem}header span{display:block;color:#b9b2c5;letter-spacing:0;margin-top:.4rem}.record{--accent:#c7ad77;background:#1a172b;border:1px solid #766446;border-radius:.65rem;margin:1rem 0;padding:1rem;overflow-wrap:anywhere}.record h2{display:flex;align-items:center;gap:.7rem;margin:0 0 .8rem;padding-bottom:.65rem;border-bottom:1px solid #68583f;color:var(--accent);font:600 1.18rem Georgia,serif}.academy{--accent:#c4b2ef}.military{--accent:#e0ad94;border-color:#946654}.noble{--accent:#e5c88d}.temple{--accent:#eee2bc}.artisan{--accent:#d3c09d}.travel{--accent:#b8c5ac}.warning h2{color:#efbbab}.motif{width:1.6rem;height:1.6rem;flex:none;fill:none;stroke:currentColor;stroke-width:1.2;stroke-linejoin:round}.record dl{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:.55rem 1rem;margin:0}.record dt{color:#bdb5cc}.record dd{margin:0;text-align:right;font-variant-numeric:tabular-nums}.record small{color:#bdb5cc}.measure{margin-top:.85rem}.measure div{display:flex;justify-content:space-between;gap:.6rem;font-size:.85rem}.measure meter{width:100%;height:.7rem;accent-color:var(--accent)}.lineage{list-style:none;padding:0;margin:.8rem 0 0}
.lineage li{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));justify-items:center;text-align:center;row-gap:0;padding:.8rem 0}
.lineage li+li{border-top:1px solid #534363}
.lineage strong,.lineage span{grid-column:1/-1;position:relative;overflow-wrap:anywhere}
.lineage strong{min-width:0;box-sizing:border-box;width:calc(50% - .4rem);padding:.55rem .3rem;color:#eddcbd;font:normal 1.03rem/1.3 Georgia,serif;background:#211b31;border:1px solid #766344}
.lineage .pair strong:nth-child(-n+2){grid-column:span 1;width:calc(100% - .8rem);margin-bottom:.75rem}
.lineage span{color:#c7ad77;font-size:.81rem;margin:.8rem 0;padding:.15rem .2rem}
.lineage span:before,.lineage span:after{position:absolute;content:"";height:.8rem;border-left:1px solid #b49a60;left:50%}
.lineage span:before{bottom:100%}.lineage span:after{top:100%}
.lineage .pair strong:nth-child(-n+2):after{position:absolute;content:"";left:50%;top:100%;width:calc(50% + .45rem);height:.75rem;border-bottom:1px solid #b49a60;border-left:1px solid #b49a60}
.lineage .pair strong:nth-child(2):after{transform:scaleX(-1);transform-origin:left}
.record-detail{border-top:1px solid #68583f;padding:.6rem 0;margin:.65rem 0 0}.record-detail dl{margin-top:.6rem}.speech{border-left:2px solid #9a855b;padding:.4rem 1rem;margin:1rem 0;color:#ede4d3;white-space:pre-wrap;overflow-wrap:anywhere}.notice{color:#d7b3a7}.meta{font-size:.82rem;color:#bdb5cc}.catalogue{font-size:.86rem;color:#c7becf}details{margin:1rem 0}summary{cursor:pointer;color:#d8c391}li{padding:.2rem 0}.profile{position:relative;overflow-wrap:anywhere;background:radial-gradient(ellipse at top,#282038 0,transparent 51%),#141220;border:1px solid #b49a60;outline:1px solid #645234;outline-offset:-5px;padding:1.15rem;margin:1rem 0;border-radius:.2rem}.profile:before,.profile:after{content:"";position:absolute;width:1.5rem;height:1.5rem;border-color:#b49a60;pointer-events:none}.profile:before{top:9px;left:9px;border-top:1px solid;border-left:1px solid;color:#b49a60}.profile:after{bottom:9px;right:9px;border-bottom:1px solid;border-right:1px solid;color:#b49a60}.profile-heading{text-align:center;color:#f0d9a4}.profile-heading p{font-size:.65rem;letter-spacing:.18em;color:#b49a60;margin:.6rem 0}.profile-heading h2{font:600 1.6rem Georgia,serif;margin:.4rem 0}.profile-seal{width:4rem;height:4rem;color:#b49a60}.inscription{display:flex;align-items:center;gap:.5rem;color:#b49a60;margin:.8rem 0;font-size:.6rem}.inscription:before,.inscription:after{content:"";height:1px;flex:1;background:#645234}.profile-book{border:0;margin:0;padding:0;min-width:0;display:flex;flex-wrap:wrap;gap:.35rem}.profile-book legend{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}.profile-book input{position:absolute;opacity:0;width:1px;height:1px}.profile-book label{display:grid;place-items:center;box-sizing:border-box;min-height:44px;flex:1 1 auto;text-align:center;font-size:.8rem;color:#c7b6d9;padding:.55rem .3rem;border-bottom:1px solid #645234;cursor:pointer}.profile-book input:checked+label{color:#f0d9a4;border-bottom:2px solid #b49a60;background:#211b31}.profile-book input:focus-visible+label{outline:2px solid #e1c98f;outline-offset:2px}.profile-body{width:100%;min-width:0}.profile-leaf{display:none}.profile-book.single .profile-leaf,.profile-book input:nth-of-type(1):checked~.profile-body .profile-leaf:nth-child(1),.profile-book input:nth-of-type(2):checked~.profile-body .profile-leaf:nth-child(2),.profile-book input:nth-of-type(3):checked~.profile-body .profile-leaf:nth-child(3),.profile-book input:nth-of-type(4):checked~.profile-body .profile-leaf:nth-child(4),.profile-book input:nth-of-type(5):checked~.profile-body .profile-leaf:nth-child(5){display:block}.profile .record{margin:.5rem 0;background:transparent;border:0;border-bottom:1px solid #645234;border-radius:0;padding:.6rem .2rem}.profile .record:last-child{border-bottom:0}.profile .record[data-kind="character"] h2{display:none}.profile .record-detail{margin:.5rem 0}.record{box-shadow:inset 0 0 0 3px #141220,inset 0 0 0 4px #645234}.profile .record{box-shadow:none}
.profile-heading h2{line-height:1.25;text-wrap:balance}.profile-book label{line-height:1.3}
.profile .record>dl{line-height:1.44;grid-template-columns:minmax(0,2fr) minmax(0,3fr)}
.profile [data-kind="history"] dl,.profile .record-detail dl{grid-template-columns:fit-content(37%) minmax(0,1fr)}
.profile [data-kind="history"] dd,.profile .record-detail dd{text-align:left;line-height:1.55}
.profile [data-kind="history"] dt{font:italic 1rem/1.55 Georgia,serif;color:#ddc48d}
.profile [data-kind="history"] dd+dt,.profile [data-kind="history"] dd~dd{border-top:1px solid #4d4156;padding-top:.75rem}
.profile .record-detail summary{padding:.65rem 0;min-height:1.5rem}
.profile .record dt{font-size:.91rem}
@media(max-width:480px){.profile{padding:1rem}.profile-book label{flex-basis:38%;font-size:.9rem}.profile .record>dl{gap:.6rem}.lineage .pair strong:nth-child(-n+2){width:calc(100% - .45rem)}.lineage strong{width:67%}.profile .record{padding:.55rem 0}.profile .record-detail dl{display:block}.profile .record-detail dd{margin:0 0 .55rem}}
@media(max-width:380px){main{padding:.75rem}.record{padding:.8rem}.record dl{gap:.55rem}.record h2{font-size:1.05rem}}
`;
function duration(seconds){return [Math.floor(seconds/86400)?Math.floor(seconds/86400)+'d':null,Math.floor(seconds%86400/3600)?Math.floor(seconds%86400/3600)+'h':null,Math.floor(seconds%3600/60)?Math.floor(seconds%3600/60)+'m':null,seconds%60?seconds%60+'s':null].filter(Boolean).join(' ')||'0s';}
function renderActivity(a,steps){
 const rows=[{label:'Actions completed',value:a.completed+' / '+a.requested},{label:'World time elapsed',value:duration(a.elapsed)},...(a.remaining!==undefined?[{label:'Authorised time remaining',value:duration(a.remaining)}]:[]),{label:'Stopped',value:a.stop.replaceAll('-',' ')}];
 if(a.totals&&steps.length===a.completed){rows.push({label:'Successful actions',value:a.totals.successful});if(a.totals.failed)rows.push({label:'Failed actions',value:a.totals.failed});}
 const totals=steps.length===a.completed&&a.totals?.rows.length?renderRecord({kind:'activity-totals',title:'Recorded activity changes',rows:a.totals.rows}):'';
 const details=steps.map(x=>'<div data-receipt-revision="'+esc(x.receiptRevision)+'">'+x.action.windows.map(renderRecord).join('')+'</div>').join('');
 return renderRecord({kind:'activity',title:'Activity record',rows})+totals+(details?'<details><summary>Action records</summary>'+details+'</details>':'');
}
// The caller can suppress a previously presented receipt by revision;
// this is presentation only. Reconciliation still returns the full JSON.
export function renderGameplay(result,{afterReceiptRevision=-1}={}){
 const committed=result?.status==='committed'&&result.current&&result.action;
 const current=committed?result.current:result?.status?.windows?result:null;
 if(!current&&!['rejected','unconfirmed'].includes(result?.status))throw Error('unsupported gameplay presentation');
 const already=committed&&Number.isSafeInteger(afterReceiptRevision)&&afterReceiptRevision>=result.receiptRevision;
 const pending=committed?result.activity?.actions.filter(x=>x.receiptRevision>afterReceiptRevision):null;
 const action=pending?.length?renderActivity(result.activity,pending):committed&&!result.activity&&!already?'<div data-receipt-revision="'+esc(result.receiptRevision)+'">'+result.action.windows.map(renderRecord).join('')+'</div>':'';
 const selected=current?.status?.windows??[];
 const available=current?.status?.available??[];
 const choices=current?.options??[];
 const body=current?action+renderSelected(selected,current.status?.personalRecord)+(!committed&&available.length?'<details class="catalogue"><summary>Available records</summary><ul>'+available.map(x=>'<li>'+esc(x.title)+'</li>').join('')+'</ul></details>':'')+(!committed&&choices.length?'<details class="catalogue"><summary>Local opportunities</summary><ul>'+choices.map(x=>'<li>'+esc(x.name??x.intent)+(x.expenditure?.length?x.expenditure.map(v=>v.amount+' '+v.resource+(v.owner!=='actor'?' ('+v.owner+')':'')):[x.dpCost>0?x.dpCost+' DP':null,x.deuCost>0?x.deuCost+' DEU':null,x.manaCost>0?x.manaCost+' mana':null]).filter(Boolean).map(v=>' · '+esc(v)).join('')+'</li>').join('')+'</ul></details>':''):'<p class="notice">'+(result.status==='unconfirmed'?'Outcome unconfirmed. Retain the original request and reconcile.':'Action rejected: '+esc(result.reason))+'</p>';
 return '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Elyndra · Field record</title><style>'+css+'</style></head><body><main><header>ELYNDRA · FIELD RECORD'+(current?'<span>'+esc(current.locationName??current.location)+' · Revision '+esc(current.revision)+'</span>':'')+'</header>'+body+'</main></body></html>';
}

// The GM's creation page can open this read-only record after publication.
// Never reuse a draft, prologue, private GM context or past action receipts.
export function renderOriginRecord(current){
 const {personalRecord,windows}=current?.status??{};
 if(!personalRecord||!Array.isArray(windows))throw Error('personal record unavailable');
 const keys=new Set(personalRecord.sections.flatMap(g=>g.records));
 const selected=windows.filter(w=>keys.has(w.kind));
 const date=current.date,clock=x=>String(x).padStart(2,'0');
 const when=date?[date.weekday,[date.day,date.month,date.year].join(' '),date.era,
  [date.hour,date.minute,date.second].map(clock).join(':')].filter(Boolean).join(' · '):null;
 const aspiration=current.facts?.find(f=>f.id==='fact-player-aspirations'&&f.kind==='fact');
 const context=[when,current.locationName??current.location?.replaceAll('-',' ')].filter(Boolean);
 return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
 <title>${esc(personalRecord.title)} · Elyndra</title><style>${css}
 .vow{border-left:1px solid #b49a60;color:#ebd7b4;padding:.5rem 1rem;font:italic 1.06rem/1.55 Georgia,serif}
 </style></head><body><main><header>ELYNDRA · PERSONAL RECORD<span>${context.map(esc).join(' · ')}</span></header>
 ${renderSelected(selected,personalRecord)}
 ${aspiration?'<p class="vow">'+esc(aspiration.text)+'</p>':''}
 </main></body></html>`;
}
